# E404 Custom Kernel for POCO X3 Pro (`vayu` / `bhima`)
Linux `4.14.356` (reporting `4.19.404R`) with ReSukiSU (BakaSU `v4.2.0-rc3-137-gee6f4c6d`), SuSFS `v2.4.0`, Multi-Gen LRU (MGLRU), Frame Aware Scaling (FAS), UFS 3.1 WriteBooster, TCP BBRv3 with `fq_codel` / `cake`, F2FS compression, and 7A / 33W+ Turbo Charge with QC3.5 and USB-PD fixes.

![Device](https://img.shields.io/badge/Device-POCO%20X3%20Pro%20(vayu%2Fbhima)-blue)
![SoC](https://img.shields.io/badge/SoC-Snapdragon%20860%20(SM8150--AC)-orange)
![Kernel](https://img.shields.io/badge/Kernel-4.14.356%20(4.19.404R)-green)
![Compiler](https://img.shields.io/badge/Compiler-Neutron%20Clang%2024%20(ThinLTO)-red)
![Android](https://img.shields.io/badge/Android-12%20to%2017%2B%20(Tested%20on%20crDroid%2012.13)-purple)
![Root](https://img.shields.io/badge/Root-BakaSU%20%2B%20SuSFS%20v2.4.0-red)

---

## Maintainer and Contact
- Maintained and modified by Dalu Raziq Hidayatullah ([@fakfekrill-glitch](https://github.com/fakfekrill-glitch))
- Base E404 kernel source by [@deutereium](https://github.com/deutereium) ([xiaomi_sm8150_kernel_e404](https://github.com/deutereium/xiaomi_sm8150_kernel_e404))

[![Telegram](https://img.shields.io/badge/Telegram-@PushyAja-blue?logo=telegram)](https://t.me/PushyAja)
[![Instagram](https://img.shields.io/badge/Instagram-dalu.hidayatullah-E4405F?logo=instagram)](https://instagram.com/dalu.hidayatullah)
[![Discord](https://img.shields.io/badge/Discord-pushygamertag27-5865F2?logo=discord)](https://discord.com)

- Telegram: [@PushyAja](https://t.me/PushyAja)
- Instagram: [@dalu.hidayatullah](https://instagram.com/dalu.hidayatullah)
- Discord: `pushygamertag27`

---

## Device and OS Compatibility

| Item | Details |
|---|---|
| Supported devices | Xiaomi POCO X3 Pro (`vayu` global, `bhima` India) |
| SoC | Qualcomm Snapdragon 860 (`SM8150-AC`) |
| Upstream base | Linux `4.14.356` (`UTS_RELEASE="4.19.404R"` via `scripts/POST-GEN.sh`; Android Settings UI displays `6.18.404R` while shell/apps see `4.19.404R`) |
| Compiler toolchain | Neutron Clang `24.0.0` + Neutron LLD `24.0.0` with `CONFIG_LTO_CLANG_THIN=y` (`peter@Arch`) |
| BPF build (`vayu-bpf_defconfig`) | Android 15, 16, and 17+ AOSP ROMs (verified on crDroid 12.13 / Android 16) |
| Non-BPF build (`vayu_defconfig`) | Android 12, 13, 14 AOSP ROMs, MIUI 12.5/13/14, and HyperOS |

Repository branch layout:
- `main-susfs`: primary development and release branch used by `compile.sh` when passing `sus`
- `beta-mglru`: tracks `main-susfs` across MGLRU, charging, and FAS releases
- `main`: default branch synced at each release tag via `--no-ff` merge from `beta-mglru`

---

## Known Features

### 1. Upstream Base, Modern Android Backports, and Debloat
- Backports Linux `5.15` Android Binder IPC, the `clone3()` syscall, and `bpf_atomic` instructions required by Android 15 to 17+ ART and `NetBpfLoad`, with `CONFIG_BPF_UNPRIV_DEFAULT_OFF=y` enabled for syscall hardening.
- Backports Linux `5.10` RCU and `5.10` ZRAM subsystems onto `4.14.356`, paired with `scripts/POST-GEN.sh` reporting kernel version `4.19.404R` to userspace (`6.18.404R` in `com.android.settings` only).
- Enables Kryo 485 compiler flags (`-march=armv8.2-a+lse+dotprod+fp16` and `-mtune=cortex-a76` in `arch/arm64/Makefile`), hardware LSE atomics (`CONFIG_ARM64_LSE_ATOMICS=y`), CRC32 (`CONFIG_CRYPTO_CRC32_ARM64_CE=y`), SHA-512 (`CONFIG_CRYPTO_SHA512_ARM64=y`), scalar and NEON Poly1305 (`CONFIG_CRYPTO_POLY1305_NEON=y`), ChaCha20 NEON (`CONFIG_CRYPTO_CHACHA20_NEON=y`), bit-sliced NEON AES (`CONFIG_CRYPTO_AES_ARM64_BS=y`), selective `-O3` on `mm/`, `kernel/sched/`, and `drivers/gpu/msm/`, plus packed relative relocations (`CONFIG_RELR=y`).
- Replaces `arch/arm64/lib/` string and memory routines (`memchr.S`, `memcmp.S`, `strcmp.S`, `strlen.S`, `strncmp.S`) with Arm Optimized Routines AArch64 implementations.
- Adds `rseq` restartable-sequence kernel support (`kernel/rseq.c`, `HAVE_RSEQ`, `CONFIG_RSEQ`) wired into scheduling and signal hooks, while leaving `# CONFIG_RSEQ is not set` in both R7 defconfigs for boot stability.
- Switches SCSI/UFS storage to multi-queue `blk-mq` (`CONFIG_SCSI_MQ_DEFAULT=y`) with `mq-deadline` boot default and runtime-switchable `kyber` support, enables UFS 3.1 WriteBooster (`UFSHCD_CAP_WB_EN`, `UFS_DEVICE_QUIRK_SUPPORT_EXTENDED_FEATURES`, runtime `wb_on` sysfs node), guards `vccq_parent` suspend power-down when `b_rpm_dev_flush_capable` is set, and enables per-CPU EROFS decompression workers with high-priority FIFO scheduling (`CONFIG_EROFS_FS_PCPU_KTHREAD=y`, `CONFIG_EROFS_FS_PCPU_KTHREAD_HIPRI=y`).
- Fixes slow UI animations on HyperOS and removes the post-reboot 60Hz display refresh rate lock.
- Keeps multi-IR remote driver support, drops the 140 MHz Adreno GPU idle step, and disables Content Adaptive Backlight Control (CABC).
- Builds WireGuard natively into the kernel (`CONFIG_WIREGUARD=y`) and keeps `pstore` (`ramoops`) enabled for crash log capture.
- Disables unused `CONFIG_EDAC` and `CONFIG_QCOM_DLOAD_MODE` error-dump subsystems while compiling both BPF and Non-BPF defconfigs with zero compiler warnings.

### 2. Multi-Gen LRU (MGLRU) and Memory Management
- Enables Multi-Gen LRU (`CONFIG_LRU_GEN=y`, `CONFIG_LRU_GEN_ENABLED=y`, `CONFIG_LRU_GEN_STATS=y`) configured with 4 page generations (`MAX_NR_GENS = 4`) and 4 refault tiers (`MAX_NR_TIERS = 4`), alongside Pressure Stall Information (`CONFIG_PSI=y`).
- Sets `lru_gen_min_ttl` to `0` ms by default so memory pressure triggers do not stall behind artificial age thresholds before OOM/LMK action.
- Fixes `vmpressure_global()` in `mm/vmpressure.c` to skip zero-scanned non-critical global events, stopping MGLRU aging and sorting passes from reporting false `pressure = 100` spikes to Simple LMK (`CONFIG_ANDROID_SIMPLE_LMK=y`, minfree `256` MB, timeout `200` ms).
- Fixes `lru_deactivate_file_fn()` so deactivated clean file pages remain tracked inside MGLRU generational lists rather than falling back to legacy LRU lists.
- Fixes `clear_shadow_from_swap_cache()` swap-entry radix-tree race, adds ION system-heap pool caps (`128` MB) with atomic accounting, fixes KGSL device-tree node leaks, always runs `dmac_flush_range()` on pooled pages in `drivers/gpu/msm/kgsl_pool.c` even when `kgsl_skip_zeroing` is non-zero, removes the duplicate `atomic_long_dec(&mm->nr_ptes)` in `mm/khugepaged.c`, updates `try_to_unmap()` callers in `mm/huge_memory.c` and `mm/migrate.c`, fixes `__set_oom_adj()` task-struct reference lifetime in `fs/proc/base.c`, and converts SuSFS lookup tables (`fs/susfs.c`) plus `e404_attributes` blocklist state to RCU/spinlock-safe lookups.
- Sets LZ4 as the default ZRAM compressor (`CONFIG_ZRAM_DEF_COMP_LZ4=y`, with `ZSTD` and `LZO` available), enables `CONFIG_ZRAM_WRITEBACK=y`, moves `LZ4_compress_fast()` / `LZ4HC_compress_optimal()` workspaces off the kernel stack to heap allocations (`lib/lz4/`), and overrides `page_cluster = 0` in `mm/swap.c` so ZRAM reads single requested pages instead of wasting cycles decompressing swap readahead windows.
- Sets default VM parameters to `vm_swappiness = 100` (`mm/vmscan.c`), `dirty_background_ratio = 5` / `vm_dirty_ratio = 15` (`mm/page-writeback.c`), `watermark_scale_factor = 100` (`mm/page_alloc.c`), and `sysctl_vfs_cache_pressure = 100` (`fs/dcache.c`).

### 3. CPU Scheduling, 120Hz Touch Boost (FAS), and IRQ Balancing
- Uses CASS (`CONFIG_SCHED_CASS=y`) with capacity-aware task placement, Task Utilization Clamping (`CONFIG_UCLAMP_TASK=y`, `CONFIG_UCLAMP_TASK_GROUP=y`, `CONFIG_UCLAMP_ASSIST=y` with 20 buckets), `CONFIG_PELT_UTIL_HALFLIFE_8=y` (`8 ms`), and `HZ = 250`.
- Tunes `schedutil` (`CONFIG_CPU_FREQ_GOV_SCHEDUTIL=y`) down to `rate_limit_us = 1000` (1 ms) in `kernel/sched/cpufreq_schedutil.c` so frequency scaling responds within an 8.33 ms 120Hz frame budget.
- Drives refresh-rate-aware CPU touch and render boosting through Frame Aware Scaling (`CONFIG_SCHED_FAS=y` in `kernel/sched/fas.c`), defaulting to `fas_profile = 2` (Gaming, switchable between `0`: Battery, `1`: Balanced, and `2`: Gaming) and hooking both touchscreen input (`fas_input_boost_ms = 50`, `150` ms cooldown) and Adreno GPU command-batch completions (`fas_do_cmdbatch_boost()`, `50` to `200` ms adaptive window):
  - Above `90Hz` (120Hz mode): sets Little cluster (`0-3`) minimum floor to `1804800` kHz, Big cluster (`4-6`) to `940800` kHz during touch windows, and Prime core (`7`) to `1056000` kHz during touch windows.
  - At `75 to 90Hz`: sets Little cluster (`0-3`) floor to `1401600` kHz, and raises Big and Prime floors to `825600` kHz during touch windows.
  - At `60Hz` or lower: skips FAS boost to preserve idle battery life.
  - Continuous GPU `cmdbatch` frames keep only the Little cluster raised so gaming or scrolling does not lock Big or Prime cores high, while a single-active `fas_wq` (`max_active = 1`) prevents expiry races between touch and frame boost states.
- Defaults Adreno Idler to off (`adreno_idler_active = false`) and AdrenoBoost to level `2` (`adrenoboost = 2`) in `drivers/devfreq/governor_msm_adreno_tz.c`, both tunable at runtime or through `e404 profile`.
- Enables `CONFIG_DEVFREQ_BOOST=y` for DDR and LLCC memory bus scaling (`3879` MHz boost frequency, `58` ms input boost window, `1000` ms wake boost window).
- Enables `CONFIG_IRQ_SBALANCE=y` (`10000` ms polling interval, `1024` interrupt threshold) while excluding CPUs `3`, `6`, and `7` (`CONFIG_SBALANCE_EXCLUDE_CPUS="3,6,7"`).

### 4. Fast Charging (7A / 33W+ Turbo Charge), QC3.5, Aftermarket Chargers, and Battery Profiles
- Enables `/sys/kernel/fast_charge/force_fast_charge = 1` by default in `drivers/power/supply/qcom/fast-charge.c`, raising the `FCC` vote to `7,000,000 uA` (7A) without `vote_override` and clearing `THERMAL_DAEMON_VOTER`, `RESTRICT_CHG_VOTER`, `SLOWLY_CHARGING_VOTER`, `BATT_VERIFY_VOTER`, and `PD_VERIFED_VOTER` while preserving `STEP_CHG_VOTER`, `CLASSA_QC_FCC_VOTER`, and `BQ_TAPER_FCC_VOTER` protections.
- Leaves `USB_ICL` free of `vote_override` (`fast-charge.c`) so PM8150B retains hardware APSD detection, QC3 500 mA pulse negotiation, and 50 mA main-charger shutdown during Charge Pump operation without collapsing VBUS.
- Keeps both Charge Pump controllers (`cp_qc30` and `pd_policy_manager`) active up to `HIGH_CAPACITY_TRH = 100`% SOC (with `smb5-lib.c` / `step-chg-jeita.c` FFC mode allowed up to `98`% SOC) and `4450 mV` (`BATT_MAX_CHG_VOLT = 4450`, `mi,qc3-bat-volt-max`, `mi,qc3-ffc-bat-volt-max`, `mi,pd-ffc-bat-volt-max`, and `mi,pd-non-ffc-bat-volt-max` in `vayu-sm8150.dtsi`), eliminating early drops back to the slower PMIC charger.
- Adds adaptive fast-ramp Charge Pump tuning and QC3.5 (`HVDCP_3P5`) support:
  - `smb5-lib.c` handles `POWER_SUPPLY_TYPE_USB_HVDCP_3P5` in charger type recheck and `dp_dm` confirmation, scales pulse thresholds by `10x` for QC3.5 (`smblib_qc_pulse_scale()`), falls back to `ln8000` in `is_bq25970_available()`, and fixes the `power_supply_put()` reference balance.
  - `cp_qc30.c` cuts initial post-HVDCP3 start delay to `1500 ms` (down from 3 seconds), uses `25 ms` stepping on `HVDCP_3P5` (`80 ms` on `HVDCP_3`) with up to `240` tune retries on `HVDCP_3P5`, checks `usb_present` in the notifier, adds `ln8000` fallback in `cp_get_fc_psy()`, and retries Charge Pump enable after a cooldown in `CP_STATE_SW_LOOP` (up to 3 recoveries) instead of stalling permanently.
  - `pd_policy_manager.c` enters PPS at `150 ms` polling, applies `bus_curr_compensate = 400` mA across master/slave Charge Pump draw, boosts in up to `40 mV` steps every `250 ms` below target current, settles back to `500 ms` near peak current or CV taper, and adds `cp_enable_retry` (re-tuning VBUS once before falling back to the switching charger).
  - `drivers/usb/pd/policy_engine.c` selects the highest Fixed PDO up to `12V` when a charger advertises no PPS APDO instead of staying on `5V`.
- Expands third-party 33W+ charger and aftermarket cable compatibility:
  - Raises USB-PD limits in `drivers/usb/pd/policy_engine.c`, `usbpd.h`, and `vayu-sm8150.dtsi` (`PD_VBUS_MAX_VOLTAGE_LIMIT = 12000000`, `MAX_FIXED_PDO_MA = 3000`, `MAX_NON_COMPLIANT_PPS_UA = 3000000`, `USBPD_WAKK_PPS_CURR_LIMIT = 2000000`, `qcom,default-sink-caps` up to `12000 mV / 2750 mA`) and lowers `pd_policy_manager` PPS entry requirements to `9000 mV` / `1500 mA`.
  - Lifts stock vendor DTBO throttles directly at runtime in `qpnp-smb5.c` (`cp_floor` 7.0A to 6.0A, `batt_profile_fcc_ua = 7000000`, `usb_icl_ua = 3500000`) and `step-chg-jeita.c` (`step-chg` 7.0A to 6.0A, `sw-jeita` 7.0A / 4.5A warm).
  - Raises QC3 Class B limits to `7000` mA battery / `3600` mA bus (`5400` mA / `2800` mA on Class A) with `11500 mV` bus OVP alarm (`12250` mV `bq2597x` OVP fault) and `3900` mA bus OCP alarm (`4250` mA OCP fault) across `bq2597x` and `ln8000`, plus an `11.2V` Class B cable IR-drop threshold (`VOL_THR_FOR_QC_CLASS_AB`).
  - Raises legacy and third-party adapter/cable current ceilings to `3000 mA` (`DCP_CURRENT_UA`), `2800 mA` (`HVDCP2_CURRENT_UA`), `2500 mA` (`FLOAT_CHARGER_UA`, regulated dynamically by AICL), `3500 mA` (`HVDCP_CURRENT_UA`), and `3600 mA` (`HVDCP_CLASS_B_CURRENT_UA`).
  - Marks USB-PD adapters verified and activates FFC on connect without MIUI `batterysecret` (`pd_policy_manager.c`), enables FFC on QC Class A in `smb5-lib.c`, reports `QUICK_CHARGE_TURBE` (`3`) on USB-PD and QC3 Class B, and exposes the active `PD_VOTER` or `SW_ICL_MAX_VOTER` current limit on `usb/current_max`.
  - Fixes Charge Pump state-machine, bitmask (`IBAT_REG_STATUS_SHIFT`, `BQ2597X_ADC_EN_MASK` in `bq2597x_enable_adc()`), `uint16_t` wrap, `devm` lifecycle, and APDO integer-truncation bugs across `pd_policy_manager.c`, `cp_qc30.c`, `bq2597x_charger.c`, `ln8000_charger.c`, `smb5-lib.c`, `step-chg-jeita.c`, and `policy_engine.c`.
- Supports switchable Fuel Gauge battery data profiles (`vayu-sm8150.dtsi`) calibrated up to `7000 mA` (`qcom,jeita-warm-th = <480>`, `qcom,jeita-cool-th = <100>`) and suppresses `ds28e16` auth failure `dmesg` spam on replacement aftermarket packs without OEM crypto ICs:
  - `0` (`batt_def`): OEM `5160 mAh` battery
  - `1` (`batt_6k`): `6000 mAh` custom battery profile (default)
  - `2` (`batt_65k`): `6500 mAh` custom battery profile (`fg-gen4-batterydata-vayu-6500mah.dtsi`)

### 5. Networking, Storage, and Wake Behavior
- Backports Google TCP BBRv3 (`BBR_VERSION = 3` in `net/ipv4/tcp_bbr.c`, `CONFIG_TCP_CONG_BBR=y`) and sets `bbr` (`CONFIG_DEFAULT_TCP_CONG="bbr"`) as default TCP congestion control alongside `bbrplus` and `westwood`.
- Adds `sch_cake` (`net/sched/sch_cake.c`, `CONFIG_NET_SCH_CAKE=y`), switches the default qdisc to `fq_codel` (`CONFIG_DEFAULT_NET_SCH="fq_codel"`) with `fq` and `cake` available at runtime through `e404 cake` or WebUI, and fixes `fq_reset()` in `net/sched/sch_fq.c` to reset `time_next_delayed_flow`, clear `watchdog.last_expires`, and cancel pending watchdog timers.
- Adds BBRv3 ECN, packet loss, and TLP infrastructure (`TCP_ECN_LOW`, `TCP_CONG_WANTS_CE_EVENTS`, `fast_ack_mode`, `tso_segs`, `skb_marked_lost`), clears stale `TCP_ECN_ECT_PERMANENT` flags in `net/ipv4/tcp_cong.c`, and migrates `tcp_bbrplus.c` cleanly to `.tso_segs`.
- Enables TCP Fast Open (`TFO_CLIENT_ENABLE | TFO_SERVER_ENABLE` in `net/ipv4/tcp_ipv4.c`) and sets `sysctl_tcp_slow_start_after_idle = 0` (`net/ipv4/tcp_output.c`).
- Enables F2FS transparent compression (`CONFIG_F2FS_FS_COMPRESSION=y`) supporting `LZO`, `LZ4`, and `ZSTD` (`CONFIG_F2FS_FS_ZSTD=y`) adapted to the kernel 4.14 zstd API, fixes `size_t` return handling, null page checks, and `cc->cpages` cleanup in `fs/f2fs/compress.c`, clears `SBI_CP_DISABLED` on checkpoint write errors in `fs/f2fs/super.c`, and keeps Qualcomm UFS inline hardware encryption active (`CONFIG_SCSI_UFS_QCOM=y`, `CONFIG_SCSI_UFS_CRYPTO_QTI=y`).
- Restores `drivers/base/power/wakeup.c` to stock E404 behavior (no Boeffla wakelock blocker) so push notifications, alarms, and Wi-Fi packets wake cleanly out of deep sleep without delay.

### 6. Root (`ReSukiSU`) and Stealth (`SuSFS v2.4.0`)
- Bundles ReSukiSU / BakaSU (`v4.2.0-rc3-137-gee6f4c6d`) compiled in-tree (`CONFIG_KSU=y`, `CONFIG_KALLSYMS=y` across both defconfigs) with `CONFIG_KSU_FEATURE_SULOG=y`, `CONFIG_KSU_FEATURE_ADBROOT=y`, and `CONFIG_KSU_LSM_SECURITY_HOOKS=y`.
- Upgrades SuSFS from `v1.5.5` to `v2.4.0` across VFS, procfs, `kernel/reboot.c`, `drivers/input/input.c`, `block/ioprio.c`, `kernel/sys.c`, `mm/memory.c`, and `security/selinux/`, using static branches (`susfs_is_fake_cmdline_or_bootconfig_buffer_set`, `susfs_is_uname_spoof_buffer_set`, `ksu_is_input_hook_enabled`, `susfs_is_sdcard_android_data_not_decrypted`) and removing the deprecated `fs/sus_su.c` and `include/linux/sus_su.h`.
- Enables `SUS_PATH`, `SUS_PATH_LOOP`, `SUS_MOUNT` (`hide_sus_mnts_for_non_su_procs`), `SUS_KSTAT`, `SPOOF_UNAME`, `SPOOF_CMDLINE_OR_BOOTCONFIG`, `OPEN_REDIRECT`, `SUS_MAP` (including `__access_remote_vm()` checks in `mm/memory.c`), `HIDE_KSU_SUSFS_SYMBOLS`, and `CONFIG_KSU_SUSFS_PRIORITY_UID_FILTER=y` (`CMD_SUSFS_SET_PRIORITY_UID_FILTER`).
- Updates SELinux hooks (`security/selinux/hooks.c`, `selinuxfs.c`, `avc.c`, `ss/services.c`, `ss/status.c`) to match SuSFS `v2.4.0` and guard against leaking `ksu`/`ksu_file` contexts to untrusted app UIDs.
- Includes non-GKI 4.14 fixes for `sucompat` `faccessat` / `stat` user-pointer checks and converts stack-heavy buffers in `fs/susfs/` to heap allocations to avoid ThinLTO frame warnings.

### 7. Built-in `e404` CLI and BakaSU WebUI Module (`E404-Kernel-Module-WebUI.zip` `v7.1`)
`scripts/e404`, `scripts/e404_service.sh`, and `scripts/webui/` ship both inside AnyKernel3 (`compile.sh` copies them into `tools/`) and as the standalone BakaSU module `E404-Kernel-Module-WebUI.zip` (`v7.1`, `versionCode=71`). When invoked without root in Termux, `e404` re-execs via `su` so SELinux-restricted `sysfs`/`procfs` nodes resolve properly; internal calls from the WebUI and boot service pass `E404_NO_SU=1`.
- CLI covers full fetch telemetry (`e404`, `e404 -w`, `e404 ram [-w]`), profile switching (`battery`, `balanced`, `performance`), per-cluster CPU (`0`/`4`/`7`) and GPU clock tuning (`e404 clock`), Force 7A Fast Charge (`e404 fc`), charge stop percentage (`e404 chgstop`), display HBM (`e404 hbm`) and KCAL presets (`e404 kcal`), UFS 3.1 WriteBooster (`e404 wb`), TCP congestion and qdisc controls (`e404 net`, `e404 cake`), FAS (`e404 fas`), Novatek gaming touch (`e404 game`), and diagnostics (`e404 check`).
- Standalone WebUI (`webroot/`) provides 6 tabs (Overview, Network, Power, Display, Benchmark, Updates), dark/light glass theme toggle, 8 languages (`en`, `id`, `ms`, `zh`, `ja`, `ru`, `es`, `pt`), persistent settings via `/data/adb/e404_boot.conf` (`service.sh`, defaulting fresh installs to `performance`), and sequential command locking with HBM value normalization (`hbm_mode = 2` mapped to ON) to prevent rapid-tap bounce-back and poll stutter.
- Full command syntax is documented in [e404 CLI Usage](#e404-cli-usage-scriptse404).

> Note on R7 release packaging: `RE404-VAYU-ResukiSU-SuSFS-BPF.zip` and `RE404-VAYU-ResukiSU-SuSFS-NON-BPF.zip` contain the earlier R7 `tools/` snapshot built with the kernel images. Flash `E404-Kernel-Module-WebUI.zip` (`v7.1`) in BakaSU / KernelSU Manager to get the latest WebUI toggle-lock, HBM normalization, and scroll performance fixes.

---

## `e404` CLI Usage (`scripts/e404`)

Flashing either kernel zip installs a systemless module at `/data/adb/modules/e404_cli/system/bin/e404` (with `action.sh` support) and also copies `e404` into `/data/adb/ksu/bin/e404`, `/data/adb/magisk/e404`, `/data/data/com.termux/files/usr/bin/e404`, and `/data/local/tmp/e404` when `/data` is mounted and decrypted during flash. When invoked from an unprivileged shell, `e404` checks common `su` paths and escalates automatically when root is permitted, falling back with a prompt hint if root access is denied.

### Commands

| Command | Aliases | Arguments | Description |
|---|---|---|---|
| `e404` | none | none | Print full hardware, clock, RAM bar, ZRAM, network, battery, charging wattage, and tuning summary |
| `e404 -w` | `--watch`, `watch` | none | Continuously refresh `e404` telemetry (`0.8` to `1` s interval) until `Ctrl+C` |
| `e404 ram` | none | `[-w \| --watch \| watch]` | Show RAM available/used bar, cache + slab, swap/ZRAM ratio and algorithm, ION pool MB, and VM sysctls |
| `e404 profile [mode]` | `prof` | `battery`, `balanced`, `performance` | Print active profile or switch CPU FAS, GPU Adreno Idler/Boost, touch, UFS WriteBooster, and I/O scheduler |
| `e404 clock [args]` | `clk`, `freq` | `cpu`, `gpu`, `reset` | Set CPU cluster (`0`, `4`, `7`) and GPU min/max frequencies or reset to defaults |
| `e404 fc [val]` | none | `1`, `0` | Read or toggle Force 7A Fast Charge (`/sys/kernel/fast_charge/force_fast_charge`) |
| `e404 chgstop [val]` | `charge` | `50-100`, `off` | Set or disable charge stop limit percentage |
| `e404 hbm [val]` | none | `1`, `0` | Read or toggle display High Brightness Mode (`hbm` / `hbm_mode`) |
| `e404 kcal [args]` | none | `default`, `amoled`, `natural`, `cool`, `night`, `R G B` | Apply display color preset or custom RGB multipliers |
| `e404 wb [val]` | none | `1`, `0` | Read or toggle UFS 3.1 WriteBooster (`wb_on`) |
| `e404 net [subcmd]` | none | `status`, `tcp`, `qdisc`, `reset` | Inspect or change TCP congestion control and default qdisc |
| `e404 cake [mode] [if]` | none | `on`, `off`, `fq` | Switch qdisc between `cake`, `fq_codel` (default), and `fq` |
| `e404 fas [val]` | none | `1`, `0` | Read or toggle Frame Aware Scaling (`/sys/kernel/e404/fas`) |
| `e404 game [val]` | none | `1`, `0` | Read or toggle Novatek gaming touch mode (applies on next screen wake/touch) |
| `e404 check` | `status` | none | Inspect SELinux, SuSFS, MGLRU, PSI, ZRAM, UFS WriteBooster, CAKE, FAS, GPU, and 7A charging |
| `e404 -h` | `--help`, `help` | none | Print built-in command usage |

Boolean toggles (`fc`, `fas`, `game`, `hbm`, `wb`) also accept `on`, `ON`, `true`, `enable` for `1` and `off`, `OFF`, `false`, `disable` for `0`.

### Profile Presets (`e404 profile`)

| Mode | Aliases | FAS Profile | Gaming Touch | Adreno Idler | AdrenoBoost | KGSL Skip Zeroing | KGSL Idle Timer | UFS `sda` Scheduler | UFS WB |
|---|---|---|---|---|---|---|---|---|---|
| `battery` | `bat` | `0` (Battery, enabled) | Off (`0`) | `Y` (on) | `0` | `0` | `50` ms | `mq-deadline` | `0` |
| `balanced` | `bal` | `1` (Balanced, enabled) | Off (`0`) | `Y` (on) | `0` | `0` | `80` ms | `kyber` | `1` |
| `performance` | `perf`, `gaming`, `game` | `2` (Gaming, enabled) | On (`override=2`, `game_mode=1`, `active_mode=1`) | `N` (off) | `2` | `0` | `120` ms | `kyber` | `1` |

### Examples

```sh
# Termux (auto-escalates via su if root is granted, or prefix with `su -c`)
e404
e404 ram -w
e404 check
su -c "e404 profile balanced"
su -c "e404 profile performance"
su -c "e404 fc 1"
su -c "e404 fas 1"
su -c "e404 game 1"

# MT Manager Terminal (after reboot with e404_cli module, `e404` works directly or via /data/adb/ksu/bin/e404)
su -c e404
su -c /data/adb/ksu/bin/e404
su -c "/data/adb/ksu/bin/e404 profile battery"
```

---

## Runtime Tunables (`sysfs` and Kernel Cmdline)

### Boot Arguments (`e404_args=...`)
Parsed early in `drivers/misc/e404_attributes.c`:
- Battery profile: `batt_def` (`5160` mAh), `batt_6k` (`6000` mAh, default), `batt_65k` / `batt_6500` (`6500` mAh)
- Panel / DTBO / ROM selection: `dtbo_120`, `dtbo_130`, `dtbo_def`, `dtbo_oem`, `rom_aosp`, `rom_oem`, `rom_port`, `dtb_effcpu`, `dtb_def`, `ir0`, `ir1`, `lyb0`, `lyb1`, `lyb2`

### `sysfs` Controls

| Interface | Default | Purpose |
|---|---|---|
| `/sys/kernel/fast_charge/force_fast_charge` | `1` | Vote `FCC` to `7,000,000 uA` while preserving step, Class A, and taper protections (`0` stock voting) |
| `/sys/kernel/mm/lru_gen/enabled` | `0x0001` | Read MGLRU capabilities or toggle (`y`/`n`/bitmask) |
| `/sys/kernel/mm/lru_gen/min_ttl_ms` | `0` | Minimum generation age threshold in milliseconds |
| `/sys/kernel/e404/fas` | `1` | Enable (`1`) or disable (`0`) FAS touch and cmdbatch CPU boosting |
| `/sys/kernel/e404/batt_profile` | `1` | Active Fuel Gauge profile index (`0`: 5160, `1`: 6000, `2`: 6500) |
| `/sys/kernel/e404/batt_capacity_mah` | `0` | Custom capacity override in mAh (`0` uses selected DTSI profile) |
| `/sys/kernel/e404/file_sync` | `1` | Toggle `fsync` behavior |
| `/sys/kernel/e404/kgsl_skip_zeroing` | `0` | Adreno KGSL pool zeroing skip toggle |
| `/sys/module/fas/parameters/fas_profile` | `2` | Active FAS profile (`0`: Battery, `1`: Balanced, `2`: Gaming) |
| `/sys/module/governor_msm_adreno_tz/parameters/adreno_idler_active` | `N` | Adreno Idler toggle in `msm-adreno-tz` |
| `/sys/module/governor_msm_adreno_tz/parameters/adrenoboost` | `2` | AdrenoBoost level (`0` to `3`) |

---

## Known Behavior, Limitations, and Notes

### Why MGLRU reports `0x0001` instead of `0x0007`
In `include/linux/mmzone.h` and `mm/vmscan.c`, bit `0` (`0x0001`) is `LRU_GEN_CORE`, bit `1` (`0x0002`) is `LRU_GEN_MM_WALK` (gated by `arch_has_hw_pte_young()`), and bit `2` (`0x0004`) is `LRU_GEN_NONLEAF_YOUNG` (gated by `CONFIG_ARCH_HAS_NONLEAF_PMD_YOUNG`). Because this `4.14.356` `arm64` backport leaves `arch_has_hw_pte_young()` as `false` and does not define `CONFIG_ARCH_HAS_NONLEAF_PMD_YOUNG`, MGLRU reports `0x0001` and runs full generational reclaim via `iterate_mm_list_nowalk()` and `lru_gen_look_around()`, avoiding bursty software accessed-bit page faults. This is normal for `4.14` arm64 and does not limit MGLRU operation.

### Cosmetic `6.18.404R` Android Settings label vs. `4.19.404R`
`kernel/sys.c` (`is_android_settings_task()`) returns `"6.18.404R"` exclusively to UID `1000` `com.android.settings` processes (`Settings -> About phone`), while `uname -r`, `/proc/version`, root managers, and apps still receive the real `UTS_RELEASE` string `4.19.404R`.

### 7A / 33W+ Charge Pump behavior under heat
On QC3 (`cp_qc30.c`), kernel thermal-level throttling and JEITA Charge Pump cutoffs remain bypassed (`qc3_get_batt_current_thermal_level()` returns `0`, `qc3_disable_cp_by_jeita_status()` returns `false`) so boost charging stays continuous up to 100% SOC. Hardware OVP (`12250 mV` fault, `11500 mV` alarm) and OCP (`4250 mA` fault, `3900 mA` alarm) remain active on `bq2597x` and `ln8000`, while `pd_policy_manager.c` and the battery profiles raise the warm JEITA ceiling to `48.0` °C (`JEITA_WARM_THR = 480`, cool CP floor `5.0` °C). Monitor battery temperatures if gaming heavily while fast-charging in warm rooms.

### Running `e404` in MT Manager Terminal
Before rebooting with the `e404_cli` systemless module active, `/data/local/tmp` and Termux directories sit outside MT Manager's default `$PATH` and `/data/adb` (`0700 root:root`) blocks non-root traversal. Run `su -c /data/adb/ksu/bin/e404` right after flashing, or reboot once so `/data/adb/modules/e404_cli/system/bin/e404` is mounted directly on `/system/bin/e404`. If neither file exists after flashing in recovery, `/data` was encrypted or unmounted during the flash; re-flash from a decrypted recovery session or an in-OS kernel flasher app.

### Block I/O scheduler default
Both defconfigs enable `CONFIG_SCSI_MQ_DEFAULT=y` (`blk-mq` for Qualcomm UFS 3.0), defaulting to `mq-deadline` at boot while building in `kyber` (`e404 profile` switches cleanly to `kyber`) alongside `cfq` compatibility.

---

## Verification Proof (BakaSU, SuSFS, and Banking Apps)

Captured on POCO X3 Pro (`crDroid 12.13` / Android 16) running BakaSU `v4.2.0-rc3` and SuSFS `v1.5.5`:

<div align="center">
  <img src="media/bakasu_susfs_proof.png" alt="BakaSU + SuSFS Proof" width="360" />
  <br /><br />
  <a href="https://github.com/fakfekrill-glitch/xiaomi_sm8150_kernel_e404_modified/releases/download/R3-SuSFS-v1.5.5/E404-BakaSU-SuSFS-MBanking-Proof.mp4">
    <img src="https://img.shields.io/badge/▶_Watch_Video_Proof-M--Banking_Working_&_Bypass-success?style=for-the-badge&logo=youtube" alt="Watch Proof Video" />
  </a>
  <p><i>Click the badge above to play or download the video demonstration (.mp4)</i></p>
</div>

---

## Release Artifacts and Flashing Guide

| Artifact | Recommended OS | Details |
|---|---|---|
| `RE404-VAYU-ResukiSU-SuSFS-BPF.zip` | Android 15, 16, 17+ | Enables `CONFIG_ANDROID_16_BPF=y` for modern Android networking (`NetBpfLoad`, offload, tethering). |
| `RE404-VAYU-ResukiSU-SuSFS-NON-BPF.zip` | Android 12, 13, 14, MIUI, HyperOS | Standard `netd` compatibility without Android 15/16+ BPF changes. |
| `E404-Kernel-Module-WebUI.zip` | BakaSU / KernelSU Manager | Standalone `v7.1` module shipping `/system/bin/e404`, `service.sh` boot persistence, and the updated WebUI (`app.js`, `style.css`, `i18n.js`, `index.html`). |

### How to Flash
1. Reboot to custom recovery (OrangeFox Recovery or TWRP recommended; decrypt `/data` if you want `e404` CLI installed automatically during flash).
2. Back up your current `boot` partition if needed.
3. Flash the kernel zip matching your ROM.
4. Reboot to system.
5. Install the ReSukiSU / BakaSU Manager app if not already present.
6. Flash `E404-Kernel-Module-WebUI.zip` (`v7.1`) in BakaSU / KernelSU Manager and reboot once to use the latest WebUI and `/system/bin/e404` fixes.

### Post-Flash Verification (Termux or MT Manager Root Shell)
```sh
# In Termux:
e404

# In MT Manager Terminal (after reboot with e404_cli module, or immediately via /data/adb/ksu/bin/e404):
su -c e404
su -c /data/adb/ksu/bin/e404

# Verify MGLRU, FAS, and Force 7A Fast Charge states:
su -c "cat /sys/kernel/mm/lru_gen/enabled /sys/kernel/mm/lru_gen/min_ttl_ms /sys/kernel/fast_charge/force_fast_charge /sys/kernel/e404/fas"
# Expected output:
# 0x0001
# 0
# 1
# 1
```

---

## Building From Source

Place `AnyKernel3` and the compiler toolchain (`toolchains/neutron-clang`) in the parent directory alongside the cloned kernel directory.

```bash
# Clone the repository
git clone https://github.com/fakfekrill-glitch/xiaomi_sm8150_kernel_e404_modified -b main-susfs kernel
cd kernel

# Start interactive build menu for BPF variant (choose 1: Export Defconfig, 2: Start Build):
./compile.sh sus vaybpf neutron

# Start interactive build menu for Non-BPF variant (choose 1: Export Defconfig, 2: Start Build):
./compile.sh sus vayu neutron
```

---

## Credits and Acknowledgments
- [@deutereium](https://github.com/deutereium) for the E404 kernel source, FAS, and Android 15 to 17 backports
- [Baka-SU / ReSukiSU Team](https://github.com/Baka-SU)
- [simonpunk](https://gitlab.com/simonpunk/susfs4ksu) for SuSFS
- [tiann](https://github.com/tiann) for KernelSU
- [osm0sis](https://github.com/osm0sis) for AnyKernel3
- [dakkshesh07](https://github.com/dakkshesh07) for Neutron Clang
- Yu Zhao and Linux MM contributors for Multi-Gen LRU (MGLRU)
- Arm Optimized Routines, OpenSSL/Cryptogams Poly1305, and Google TCP BBRv3 contributors
- Dalu Raziq Hidayatullah ([@fakfekrill-glitch](https://github.com/fakfekrill-glitch)) for porting, non-GKI 4.14 fixes, charging and FAS tuning, and maintenance

---
License: [GPL-2.0](LICENSE)
