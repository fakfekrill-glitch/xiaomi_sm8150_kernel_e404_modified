// SPDX-License-Identifier: GPL-2.0
/*
 * Frame Aware Scaling (FAS)
 * Copyright (c) 2026, deutereum <fawwazzuladhim700@gmail.com>.
 *
 * FAS is a short-term CPU frequency booster that act as a schedutil helper
 * to react with sudden frame changes.
 *
 * FAS is aware with the panel's current refresh rate so it won't 
 * waste power boosting on low refresh rates.
 */

#define pr_fmt(fmt) "fas: " fmt

#include <linux/kernel.h>
#include <linux/init.h>
#include <linux/cpufreq.h>
#include <linux/cpu.h>
#include <linux/ktime.h>
#include <linux/moduleparam.h>
#include <linux/slab.h>
#include <linux/input.h>
#include <linux/atomic.h>
#include <drm/drm_refresh_rate.h>

#ifdef CONFIG_E404_ATTRIBUTES
#include <linux/e404_attributes.h>
#endif

struct fas_cpu_sync {
	int cpu;
	unsigned int boost_min;
};

/*
 * Fixed boost window for input events, in ms.
 */
static unsigned int fas_input_boost_ms = 50;
module_param(fas_input_boost_ms, uint, 0644);
static bool fas_big_prime_boost = true;
module_param(fas_big_prime_boost, bool, 0644);
/* 0 = Battery, 1 = Balanced (default), 2 = Gaming */
static unsigned int fas_profile = 1;
module_param(fas_profile, uint, 0644);

#define FAS_ADAPTIVE_MULT    14
#define FAS_ADAPTIVE_MIN_MS  50
#define FAS_ADAPTIVE_MAX_MS  200

static DEFINE_PER_CPU(struct fas_cpu_sync, fas_sync_info);
static struct workqueue_struct *fas_wq;

static struct work_struct fas_input_boost_work;
static struct delayed_work fas_input_boost_rem;

static struct work_struct fas_cmdbatch_boost_work;
static struct delayed_work fas_cmdbatch_boost_rem;

static u64 fas_last_input_time;
static u64 fas_last_cmdbatch_time;
static unsigned int fas_active_fps;
static unsigned int fas_applied_profile = 1;
static bool fas_input_active;
static bool fas_cmdbatch_active;
static bool fas_big_boosted;

#define FAS_MIN_INPUT_INTERVAL (150 * USEC_PER_MSEC)

static int fas_adjust_notify(struct notifier_block *nb, unsigned long val,
			     void *data)
{
	struct cpufreq_policy *policy = data;
	unsigned int cpu = policy->cpu;
	unsigned int boost_min = per_cpu(fas_sync_info, cpu).boost_min;

	if (val != CPUFREQ_ADJUST || !boost_min)
		return NOTIFY_OK;

	if (!policy->governor ||
	    strcmp(policy->governor->name, "schedutil"))
		return NOTIFY_OK;

	cpufreq_verify_within_limits(policy, boost_min, UINT_MAX);

	return NOTIFY_OK;
}

static struct notifier_block fas_adjust_nb = {
	.notifier_call = fas_adjust_notify,
};

static inline void fas_update_policy_online(void)
{
	unsigned int i;

	get_online_cpus();
	for_each_online_cpu(i)
		cpufreq_update_policy(i);
	put_online_cpus();
}

static void fas_set_boost_min(unsigned int fps, bool boost_big_prime,
			      unsigned int prof)
{
	unsigned int i;

	for_each_possible_cpu(i) {
		struct fas_cpu_sync *s = &per_cpu(fas_sync_info, i);

		if (prof == 0) {
			/* Battery profile: Little-only mild floor */
			if (i <= 3)
				s->boost_min = (fps <= 90) ? 1171200 : 1401600;
			else
				s->boost_min = 0;
		} else if (prof >= 2) {
			/* Gaming profile: stronger Little + Big/Prime touch floors */
			if (fps <= 90) {
				if (i <= 3)
					s->boost_min = 1612800;
				else if (!boost_big_prime)
					s->boost_min = (i <= 6) ? 710400 : 0;
				else if (i <= 6)
					s->boost_min = 1056000;
				else
					s->boost_min = 1228800;
			} else {
				if (i <= 3)
					s->boost_min = 1804800;
				else if (!boost_big_prime)
					s->boost_min = (i <= 6) ? 825600 : 0;
				else if (i <= 6)
					s->boost_min = 1478400;
				else
					s->boost_min = 1612800;
			}
		} else if (fps <= 90) {
			/*
			 * Balanced 75-90Hz: Little 1.40 GHz; Big/Prime 825.6 MHz on touch
			 */
			if (i <= 3)
				s->boost_min = 1401600;
			else
				s->boost_min = boost_big_prime ? 825600 : 0;
		} else {
			/*
			 * Balanced 120Hz: maximize Little (1.80 GHz) and boost Big/Prime on touch
			 */
			if (i <= 3)
				s->boost_min = 1804800;
			else if (!boost_big_prime)
				s->boost_min = 0;
			else if (i <= 6)
				s->boost_min = 940800;
			else
				s->boost_min = 1056000;
		}
	}
}

static void fas_clear_boost_min(void)
{
	unsigned int i;

	for_each_possible_cpu(i)
		per_cpu(fas_sync_info, i).boost_min = 0;
}

static void fas_apply_boost(unsigned int fps)
{
	bool enabled = true;
	bool want_big;

#ifdef CONFIG_E404_ATTRIBUTES
	enabled = !!e404_data.fas;
#endif

	if (!enabled || (!fas_input_active && !fas_cmdbatch_active) || fps <= 60) {
		if (!fas_active_fps)
			return;
		fas_clear_boost_min();
		fas_active_fps = 0;
		fas_big_boosted = false;
		fas_update_policy_online();
		return;
	}

	/* Keep Big and Prime cores boosted only during touch windows, not every GPU batch */
	want_big = fas_input_active && READ_ONCE(fas_big_prime_boost);
	if (fps == fas_active_fps && want_big == fas_big_boosted &&
	    READ_ONCE(fas_profile) == fas_applied_profile)
		return;

	fas_active_fps = fps;
	fas_big_boosted = want_big;
	fas_applied_profile = READ_ONCE(fas_profile);
	fas_set_boost_min(fps, want_big, fas_applied_profile);
	fas_update_policy_online();
}

static void fas_do_input_boost_rem(struct work_struct *work)
{
	fas_input_active = false;
	fas_apply_boost(fas_active_fps);
}

static void fas_do_cmdbatch_boost_rem(struct work_struct *work)
{
	fas_cmdbatch_active = false;
	fas_last_cmdbatch_time = 0;
	fas_apply_boost(fas_active_fps);
}

static void fas_do_input_boost(struct work_struct *work)
{
	unsigned int fps = dsi_panel_get_refresh_rate();

	if (fps <= 60) {
		fas_input_active = false;
		fas_apply_boost(fps);
		return;
	}

	fas_input_active = true;
	fas_apply_boost(fps);
	mod_delayed_work(fas_wq, &fas_input_boost_rem,
			 msecs_to_jiffies(clamp_t(unsigned int,
						  READ_ONCE(fas_input_boost_ms),
						  10U, 500U)));
}

static void fas_do_cmdbatch_boost_work_fn(struct work_struct *work)
{
	unsigned int fps = dsi_panel_get_refresh_rate();
	u64 now = ktime_to_ms(ktime_get());
	u64 interval;
	unsigned int window_ms;

	if (fps <= 60) {
		fas_cmdbatch_active = false;
		fas_apply_boost(fps);
		return;
	}

	interval = fas_last_cmdbatch_time ?
		   now - fas_last_cmdbatch_time : 0;
	fas_last_cmdbatch_time = now;

	if (interval > 0 && interval < FAS_ADAPTIVE_MAX_MS) {
		window_ms = (unsigned int)(interval * FAS_ADAPTIVE_MULT / 10);
		window_ms = clamp_t(unsigned int, window_ms,
				    FAS_ADAPTIVE_MIN_MS,
				    FAS_ADAPTIVE_MAX_MS);
	} else {
		window_ms = FAS_ADAPTIVE_MIN_MS;
	}

	fas_cmdbatch_active = true;
	fas_apply_boost(fps);
	mod_delayed_work(fas_wq, &fas_cmdbatch_boost_rem,
			 msecs_to_jiffies(window_ms));
}

static inline void fas_queue_input_boost(void)
{
	if (work_pending(&fas_input_boost_work))
		return;

	queue_work(fas_wq, &fas_input_boost_work);
}

static inline void fas_queue_cmdbatch_boost(void)
{
	if (work_pending(&fas_cmdbatch_boost_work))
		return;

	queue_work(fas_wq, &fas_cmdbatch_boost_work);
}

static void fas_input_event(struct input_handle *handle,
			    unsigned int type, unsigned int code, int value)
{
	u64 now = ktime_to_us(ktime_get());

	if (now - fas_last_input_time < FAS_MIN_INPUT_INTERVAL)
		return;

	fas_last_input_time = now;
	fas_queue_input_boost();
}

static int fas_input_connect(struct input_handler *handler,
			     struct input_dev *dev,
			     const struct input_device_id *id)
{
	struct input_handle *handle;
	int error;

	handle = kzalloc(sizeof(struct input_handle), GFP_KERNEL);
	if (!handle)
		return -ENOMEM;

	handle->dev = dev;
	handle->handler = handler;
	handle->name = "fas";

	error = input_register_handle(handle);
	if (error)
		goto err2;

	error = input_open_device(handle);
	if (error)
		goto err1;

	return 0;
err1:
	input_unregister_handle(handle);
err2:
	kfree(handle);
	return error;
}

static void fas_input_disconnect(struct input_handle *handle)
{
	input_close_device(handle);
	input_unregister_handle(handle);
	kfree(handle);
}

static const struct input_device_id fas_ids[] = {
	{
		.flags = INPUT_DEVICE_ID_MATCH_EVBIT |
			 INPUT_DEVICE_ID_MATCH_ABSBIT,
		.evbit = { BIT_MASK(EV_ABS) },
		.absbit = { [BIT_WORD(ABS_MT_POSITION_X)] =
			BIT_MASK(ABS_MT_POSITION_X) |
			BIT_MASK(ABS_MT_POSITION_Y) },
	},
	{
		.flags = INPUT_DEVICE_ID_MATCH_KEYBIT |
			 INPUT_DEVICE_ID_MATCH_ABSBIT,
		.keybit = { [BIT_WORD(BTN_TOUCH)] = BIT_MASK(BTN_TOUCH) },
		.absbit = { [BIT_WORD(ABS_X)] =
			BIT_MASK(ABS_X) | BIT_MASK(ABS_Y) },
	},
	{
		.flags = INPUT_DEVICE_ID_MATCH_EVBIT,
		.evbit = { BIT_MASK(EV_KEY) },
	},
	{ },
};

static struct input_handler fas_input_handler = {
	.event		= fas_input_event,
	.connect	= fas_input_connect,
	.disconnect	= fas_input_disconnect,
	.name		= "fas",
	.id_table	= fas_ids,
};

void fas_do_cmdbatch_boost(void)
{
	if (dsi_panel_get_refresh_rate() <= 60)
		return;

	fas_queue_cmdbatch_boost();
}

static int fas_init(void)
{
	fas_wq = alloc_workqueue("fas_wq", WQ_HIGHPRI, 1);
	if (!fas_wq)
		return -EFAULT;

	INIT_WORK(&fas_input_boost_work, fas_do_input_boost);
	INIT_DELAYED_WORK(&fas_input_boost_rem, fas_do_input_boost_rem);

	INIT_WORK(&fas_cmdbatch_boost_work, fas_do_cmdbatch_boost_work_fn);
	INIT_DELAYED_WORK(&fas_cmdbatch_boost_rem, fas_do_cmdbatch_boost_rem);

	cpufreq_register_notifier(&fas_adjust_nb, CPUFREQ_POLICY_NOTIFIER);

	return input_register_handler(&fas_input_handler);
}
late_initcall(fas_init);
