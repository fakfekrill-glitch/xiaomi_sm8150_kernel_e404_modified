(function () {
  "use strict";

  const E404_FIND_SHELL = [
    'export E404_NO_SU=1',
    'E404_BIN=""',
    'for _b in /data/adb/modules/e404_cli/system/bin/e404 /data/adb/ksu/bin/e404 /system/bin/e404; do',
    '  [ -x "$_b" ] && E404_BIN="$_b" && break',
    "done",
  ].join("\n");

  const STATIC_CMD = [
    "rv() { _v=\"\"; [ -r \"$1\" ] && { IFS= read -r _v < \"$1\" || [ -n \"$_v\" ]; } 2>/dev/null; printf '%s=%s\\n' \"$2\" \"$_v\"; }",
    "kv() { printf '%s=%s\\n' \"$1\" \"$2\"; }",
    "kv model \"$(getprop ro.product.marketname 2>/dev/null || getprop ro.product.model 2>/dev/null || echo 'POCO X3 Pro')\"",
    "kv device \"$(getprop ro.product.device 2>/dev/null || echo 'vayu')\"",
    "kv android \"$(getprop ro.build.version.release 2>/dev/null)\"",
    "kv kernel \"$(uname -r 2>/dev/null)\"",
    "for p in 0 4 7; do",
    "  d=\"/sys/devices/system/cpu/cpufreq/policy$p\"",
    "  rv \"$d/scaling_available_frequencies\" \"cpu${p}_avail\"",
    "  rv \"$d/cpuinfo_min_freq\" \"cpu${p}_hw_min\"",
    "  rv \"$d/cpuinfo_max_freq\" \"cpu${p}_hw_max\"",
    "done",
    "rv /sys/class/kgsl/kgsl-3d0/gpu_available_frequencies gpu_avail",
    "rv /proc/sys/net/ipv4/tcp_available_congestion_control tcp_avail",
    "CAKE_ST=unknown",
    "if grep -qE '[[:space:]]cake_qdisc_ops([[:space:]]|$)' /proc/kallsyms 2>/dev/null; then CAKE_ST=builtin; elif grep -qE '[[:space:]]register_qdisc([[:space:]]|$)' /proc/kallsyms 2>/dev/null; then CAKE_ST=missing; fi",
    "kv cake_st \"$CAKE_ST\"",
    "CPU_TZ=\"\"; GPU_TZ=\"\"",
    "for _tz in /sys/class/thermal/thermal_zone*; do",
    "  [ -r \"$_tz/type\" ] || continue",
    "  IFS= read -r _tt < \"$_tz/type\" 2>/dev/null || true",
    "  case \"$_tt\" in",
    "    cpu-1-7-usr|cpuss-0-usr) [ -z \"$CPU_TZ\" ] && CPU_TZ=\"$_tz/temp\" ;;",
    "    gpuss-0-usr) [ -z \"$GPU_TZ\" ] && GPU_TZ=\"$_tz/temp\" ;;",
    "  esac",
    "  [ -n \"$CPU_TZ\" ] && [ -n \"$GPU_TZ\" ] && break",
    "done",
    "kv _cpu_tz \"$CPU_TZ\"",
    "kv _gpu_tz \"$GPU_TZ\"",
    "UFS_DIR=\"\"",
    "for _d in /sys/devices/platform/soc/1d84000.ufshc /sys/devices/platform/soc/*ufshc* /sys/bus/platform/drivers/ufshcd-qcom/*ufshc* /sys/bus/platform/devices/*ufshc* /sys/devices/platform/*ufshc* /sys/class/scsi_host/host*/device; do [ -e \"$_d/wb_on\" ] && UFS_DIR=\"$_d\" && break; done",
    "kv _ufs_dir \"$UFS_DIR\"",
    "HBM_NODE=\"\"",
    "for _h in /sys/class/drm/card0-DSI-1/hbm /sys/class/backlight/panel0-backlight/hbm_mode /sys/devices/platform/soc/soc:qcom,dsi-display-primary/hbm /sys/devices/platform/soc/soc:qcom,dsi-display*/hbm /sys/class/drm/card*-DSI-*/hbm /sys/class/backlight/*/hbm_mode; do [ -e \"$_h\" ] && HBM_NODE=\"$_h\" && break; done",
    "kv _hbm_node \"$HBM_NODE\"",
    "TC_BIN=\"\"",
    "for _t in /system/bin/tc /vendor/bin/tc; do [ -x \"$_t\" ] && TC_BIN=\"$_t\" && break; done",
    "kv _tc_bin \"$TC_BIN\"",
    "kv mod_ver \"$(sed -n 's/^version=//p' /data/adb/modules/e404_cli/module.prop 2>/dev/null | head -n 1)\"",
    "kv mod_code \"$(sed -n 's/^versionCode=//p' /data/adb/modules/e404_cli/module.prop 2>/dev/null | head -n 1)\"",
    "kv k_variant \"$([ -e /proc/sys/vm/unprivileged_userfaultfd ] && echo BPF || echo NON-BPF)\"",
    "kv k_build \"$(sed -n 's/.*\\(#[0-9].*\\)/\\1/p' /proc/version 2>/dev/null | head -n 1)\"",
    "VIB_NODE=\"\"",
    "for _vn in /sys/class/leds/vibrator/vmax_mv /sys/devices/platform/soc/*vibrator*/leds/vibrator/vmax_mv /sys/devices/platform/soc/*vib*/leds/vibrator/vmax_mv /sys/class/timed_output/vibrator/vmax_mv /sys/module/qti_haptics/parameters/vmax_mv_override; do [ -e \"$_vn\" ] && VIB_NODE=\"$_vn\" && break; done",
    "kv _vib_node \"$VIB_NODE\"",
    "KCAL_DIR=\"\"",
    "for _kd in /sys/module/msm_drm/parameters /sys/module/msm_kcal_compat/parameters; do [ -e \"$_kd/kcal_red\" ] && KCAL_DIR=\"$_kd\" && break; done",
    "kv _kcal_dir \"$KCAL_DIR\"",
    "F2FS_DIR=\"\"",
    "_fdev=$(awk '$2 == \"/data\" && $3 == \"f2fs\" { print $1; exit }' /proc/mounts 2>/dev/null)",
    "if [ -n \"$_fdev\" ]; then _freal=$(readlink -f \"$_fdev\" 2>/dev/null || echo \"$_fdev\"); _fb=\"${_freal##*/}\"; [ -d \"/sys/fs/f2fs/$_fb\" ] && F2FS_DIR=\"/sys/fs/f2fs/$_fb\"; fi",
    "if [ -z \"$F2FS_DIR\" ]; then for _fd in /sys/fs/f2fs/*; do [ -e \"$_fd/atgc_enable\" ] && F2FS_DIR=\"$_fd\" && break; done; fi",
    "kv _f2fs_dir \"$F2FS_DIR\"",
    "kv e404_dir_avail \"$([ -d /sys/kernel/e404 ] && echo 1 || echo 0)\"",
    "kv e404_fas_avail \"$([ -e /sys/kernel/e404/fas ] && echo 1 || echo 0)\"",
    "kv e404_game_avail \"$([ -d /sys/kernel/e404/lyb ] && echo 1 || echo 0)\"",
    "kv fas_bp_avail \"$([ -e /sys/module/fas/parameters/fas_big_prime_boost ] && echo 1 || echo 0)\"",
    "kv fas_ms_avail \"$([ -e /sys/module/fas/parameters/fas_input_boost_ms ] && echo 1 || echo 0)\"",
    "kv zram_recomp_avail \"$([ -e /sys/block/zram0/recompress ] && echo 1 || echo 0)\"",
    "kv f2fs_atgc_avail \"$([ -n \"$F2FS_DIR\" ] && [ -e \"$F2FS_DIR/atgc_enable\" ] && echo 1 || echo 0)\"",
    "kv fc_avail \"$([ -e /sys/kernel/fast_charge/force_fast_charge ] && echo 1 || echo 0)\"",
    "kv pausechg_avail \"$([ -e /sys/class/power_supply/battery/input_suspend ] && echo 1 || echo 0)\"",
    "kv wb_node_avail \"$([ -n \"$UFS_DIR\" ] && echo 1 || echo 0)\"",
    "kv io_avail \"$([ -e /sys/block/sda/queue/scheduler ] && echo 1 || echo 0)\"",
    "kv batt_prof_avail \"$([ -e /sys/kernel/e404/batt_profile ] && echo 1 || echo 0)\"",
    "kv batt_cap_avail \"$([ -e /sys/kernel/e404/batt_capacity_mah ] && echo 1 || echo 0)\"",
    "kv hbm_avail \"$([ -n \"$HBM_NODE\" ] && echo 1 || echo 0)\"",
    "kv dt2w_avail \"$([ -e /sys/touchpanel/double_tap ] && echo 1 || echo 0)\"",
    "kv vib_avail \"$([ -n \"$VIB_NODE\" ] && echo 1 || echo 0)\"",
    "kv kcal_avail \"$([ -n \"$KCAL_DIR\" ] && echo 1 || echo 0)\"",
    "kv kgsl_zero_avail \"$([ -e /sys/kernel/e404/kgsl_skip_zeroing ] && echo 1 || echo 0)\"",
    "kv fsync_avail \"$([ -e /sys/kernel/e404/file_sync ] && echo 1 || echo 0)\"",
    "kv bg_block_avail \"$([ -e /sys/kernel/e404/bg_blocklist ] && echo 1 || echo 0)\"",
    "kv mglru_ttl_avail \"$([ -e /sys/kernel/mm/lru_gen/min_ttl_ms ] && echo 1 || echo 0)\"",
  ].join("\n");

  function buildPollCmd(includeNetTools) {
    const s = staticMeta;
    const lines = [
      "rv() { _v=\"\"; [ -r \"$1\" ] && { IFS= read -r _v < \"$1\" || [ -n \"$_v\" ]; } 2>/dev/null; printf '%s=%s\\n' \"$2\" \"$_v\"; }",
      "kv() { printf '%s=%s\\n' \"$1\" \"$2\"; }",
      "SE=\"Unknown\"; [ -r /sys/fs/selinux/enforce ] && { IFS= read -r _se < /sys/fs/selinux/enforce || true; [ \"$_se\" = '1' ] && SE=Enforcing || SE=Permissive; }; kv selinux \"$SE\"",
      "UP=\"\"; [ -r /proc/uptime ] && { IFS= read -r _u _ < /proc/uptime || true; UP=${_u%%.*}; }; kv uptime \"$UP\"",
      "ST=\"\"; [ -r /proc/stat ] && { IFS= read -r ST < /proc/stat || true; }; kv stat0 \"$ST\"",
      "for p in 0 4 7; do d=\"/sys/devices/system/cpu/cpufreq/policy$p\"; rv \"$d/scaling_cur_freq\" \"cpu$p\"; rv \"$d/scaling_min_freq\" \"cpu${p}_min\"; rv \"$d/scaling_max_freq\" \"cpu${p}_max\"; done",
      "rv /sys/class/kgsl/kgsl-3d0/gpuclk gpu_clk",
      "rv /sys/class/kgsl/kgsl-3d0/max_gpuclk gpu_max",
      "rv /sys/class/kgsl/kgsl-3d0/min_clock_mhz gpu_min_mhz",
      "rv /sys/class/kgsl/kgsl-3d0/max_clock_mhz gpu_max_mhz",
      "rv /sys/class/kgsl/kgsl-3d0/max_pwrlevel gpu_max_pl",
      "rv /sys/class/kgsl/kgsl-3d0/gpu_busy_percentage gpu_busy",
      "rv /sys/module/governor_msm_adreno_tz/parameters/adreno_idler_active gpu_idler",
      "rv /sys/module/governor_msm_adreno_tz/parameters/adrenoboost gpu_boost",
      s._cpu_tz ? "rv \"" + s._cpu_tz + "\" cpu_temp" : "kv cpu_temp \"\"",
      s._gpu_tz ? "rv \"" + s._gpu_tz + "\" gpu_temp" : "kv gpu_temp \"\"",
      "rv /sys/kernel/e404/fas fas",
      "rv /sys/module/fas/parameters/fas_profile fas_prof",
      "rv /sys/module/fas/parameters/fas_input_boost_ms fas_ms",
      "rv /sys/module/fas/parameters/fas_big_prime_boost fas_bp",
      "rv /sys/kernel/e404/lyb/override game_ov",
      "rv /sys/kernel/e404/lyb/touch_game_mode game_gm",
      "rv /sys/kernel/e404/bg_blocklist bg_block",
      "MEM_TOT=0; MEM_AVAIL=\"\"; MEM_FREE=0",
      "if [ -r /proc/meminfo ]; then while read -r _k _v _; do case \"$_k\" in MemTotal:) MEM_TOT=$_v ;; MemAvailable:) MEM_AVAIL=$_v ;; MemFree:) MEM_FREE=$_v ;; esac; [ -n \"$MEM_AVAIL\" ] && [ \"$MEM_TOT\" -gt 0 ] 2>/dev/null && break; done < /proc/meminfo; fi",
      "[ -z \"$MEM_AVAIL\" ] && MEM_AVAIL=$MEM_FREE",
      "kv mem_tot \"$MEM_TOT\"",
      "kv mem_avail \"$MEM_AVAIL\"",
      "rv /sys/block/zram0/comp_algorithm zram_algo",
      "rv /sys/block/zram0/mm_stat zram_mm",
      "rv /sys/block/zram0/recomp_algorithm zram_recomp_algo",
      "rv /sys/block/zram0/recomp_stat zram_recomp_stat",
      "rv /sys/block/sda/queue/scheduler io_sched",
      "rv /sys/block/sda/queue/read_ahead_kb io_ra",
      "rv /sys/block/sda/queue/nr_requests io_nr",
      "rv /sys/kernel/mm/lru_gen/enabled mglru",
      "rv /sys/class/power_supply/battery/input_suspend pausechg",
      s._vib_node ? "rv \"" + s._vib_node + "\" vib_mv" : "kv vib_mv \"\"",
      s._f2fs_dir ? "rv \"" + s._f2fs_dir + "/atgc_enable\" atgc_en" : "kv atgc_en \"\"",
      s._f2fs_dir ? "rv \"" + s._f2fs_dir + "/atgc_age_weight\" atgc_w" : "kv atgc_w \"\"",
      "rv /sys/class/power_supply/battery/capacity bat_cap",
      "rv /sys/class/power_supply/battery/status bat_stat",
      "rv /sys/class/power_supply/battery/health bat_hlth",
      "rv /sys/class/power_supply/battery/temp bat_temp",
      "rv /sys/class/power_supply/battery/voltage_now bat_volt",
      "rv /sys/class/power_supply/battery/current_now bat_curr",
      "rv /sys/class/power_supply/usb/online usb_onl",
      "rv /sys/class/power_supply/usb/real_type usb_type",
      "rv /sys/class/power_supply/usb/quick_charge_type usb_qc",
      "rv /sys/class/power_supply/usb/current_max usb_icl",
      "rv /sys/class/power_supply/usb/voltage_now usb_volt",
      "UCUR=\"\"; [ -r /sys/class/power_supply/usb/input_current_now ] && { IFS= read -r UCUR < /sys/class/power_supply/usb/input_current_now || true; }; [ -z \"$UCUR\" ] && [ -r /sys/class/power_supply/usb/current_now ] && { IFS= read -r UCUR < /sys/class/power_supply/usb/current_now || true; }; kv usb_curr \"$UCUR\"",
      "rv /sys/kernel/fast_charge/force_fast_charge fc",
      "rv /sys/kernel/e404/batt_profile batt_profile",
      "rv /sys/kernel/e404/batt_capacity_mah batt_cap_mah",
      "rv /sys/kernel/e404/kgsl_skip_zeroing kgsl_zero",
      "rv /sys/kernel/e404/file_sync file_sync",
      "SDIR=/data/local/tmp; [ -d /data/adb ] && SDIR=/data/adb",
      "rv \"$SDIR/e404_chgstop.limit\" chgstop",
      // Parse e404_boot.conf in-shell to avoid spawning sed/head on every poll.
      "BC=0; BZ=\"\"; BW=\"\"; BBP=\"\"; BBC=\"\"; BKZ=\"\"; BFS=\"\"",
      "if [ -s /data/adb/e404_boot.conf ]; then BC=1; while IFS='=' read -r _bk _bv || [ -n \"$_bk\" ]; do case \"$_bk\" in ZRAM_ALGO) BZ=$_bv ;; UFS_WB) BW=$_bv ;; BATT_PROFILE) BBP=$_bv ;; BATT_CAP_MAH) BBC=$_bv ;; KGSL_SKIP_ZERO) BKZ=$_bv ;; FILE_SYNC) BFS=$_bv ;; esac; done < /data/adb/e404_boot.conf; fi",
      "kv boot_conf \"$BC\"",
      "kv boot_zram \"$BZ\"",
      "kv boot_wb \"$BW\"",
      "kv boot_batt_prof \"$BBP\"",
      "kv boot_batt_cap \"$BBC\"",
      "kv boot_kgsl_zero \"$BKZ\"",
      "kv boot_fsync \"$BFS\"",
    ];
    if (s._ufs_dir) {
      lines.push(
        "rv \"" + s._ufs_dir + "/wb_on\" wb_on",
        "rv \"" + s._ufs_dir + "/wb_avail_buf\" wb_avail",
        "rv \"" + s._ufs_dir + "/wb_cur_buf\" wb_cur",
        "rv \"" + s._ufs_dir + "/wb_life_time_est\" wb_life"
      );
    } else {
      lines.push(
        "UFS_DIR=\"\"",
        "for _d in /sys/devices/platform/soc/1d84000.ufshc /sys/devices/platform/soc/*ufshc* /sys/bus/platform/drivers/ufshcd-qcom/*ufshc* /sys/bus/platform/devices/*ufshc* /sys/devices/platform/*ufshc* /sys/class/scsi_host/host*/device; do [ -e \"$_d/wb_on\" ] && UFS_DIR=\"$_d\" && break; done",
        "kv _ufs_dir \"$UFS_DIR\"",
        "if [ -n \"$UFS_DIR\" ]; then rv \"$UFS_DIR/wb_on\" wb_on; rv \"$UFS_DIR/wb_avail_buf\" wb_avail; rv \"$UFS_DIR/wb_cur_buf\" wb_cur; rv \"$UFS_DIR/wb_life_time_est\" wb_life; else kv wb_on \"\"; fi"
      );
    }
    if (s._hbm_node) lines.push("rv \"" + s._hbm_node + "\" hbm");
    else lines.push("kv hbm \"\"");
    lines.push(
      "rv /sys/touchpanel/double_tap dt2w",
      "rv /proc/sys/vm/swappiness vm_swap",
      "rv /proc/sys/vm/page-cluster vm_pc",
      "rv /sys/kernel/mm/lru_gen/min_ttl_ms mglru_ttl",
      "KDIR=\"" + (s._kcal_dir || "/sys/module/msm_drm/parameters") + "\"",
      "if [ -r \"$KDIR/kcal_red\" ]; then IFS= read -r _kr < \"$KDIR/kcal_red\" || true; IFS= read -r _kg < \"$KDIR/kcal_green\" || true; IFS= read -r _kb < \"$KDIR/kcal_blue\" || true; IFS= read -r _kh < \"$KDIR/kcal_hue\" || true; IFS= read -r _ks < \"$KDIR/kcal_sat\" || true; IFS= read -r _kv < \"$KDIR/kcal_val\" || true; IFS= read -r _kc < \"$KDIR/kcal_cont\" || true; kv kcal \"${_kr}/${_kg}/${_kb}\"; kv kcal_hsic \"${_kh:-0}/${_ks:-255}/${_kv:-255}/${_kc:-255}\"; fi",
      "rv /proc/sys/net/ipv4/tcp_congestion_control tcp_cc",
      "rv /proc/sys/net/core/default_qdisc qdisc_def"
    );
    if (includeNetTools) {
      lines.push(
        "IFACE=$(ip route get 1.1.1.1 2>/dev/null | sed -n 's/.* dev \\([^ ]*\\) .*/\\1/p' | head -n 1)",
        "[ -z \"$IFACE\" ] && [ -e /sys/class/net/wlan0 ] && IFACE=wlan0",
        "[ -z \"$IFACE\" ] && [ -e /sys/class/net/rmnet_data0 ] && IFACE=rmnet_data0",
        "[ -z \"$IFACE\" ] && IFACE=wlan0",
        "kv iface \"$IFACE\"",
        "IP4=$(ip -4 addr show dev \"$IFACE\" 2>/dev/null | sed -n 's/.*inet \\([0-9.]*\\).*/\\1/p' | head -n 1)",
        "kv ip4 \"$IP4\"",
        s._tc_bin ? "NET_RAW=$(\"" + s._tc_bin + "\" qdisc show dev \"$IFACE\" 2>/dev/null | tr '\\n' '|')" : "NET_RAW=\"\"",
        "[ -z \"$NET_RAW\" ] && NET_RAW=$(ip -o link show dev \"$IFACE\" 2>/dev/null | head -n 1)",
        "kv net_raw \"$NET_RAW\""
      );
    }
    return lines.join("\n");
  }

  const PREVIEW_MOCK = {
    model: "POCO X3 Pro",
    device: "vayu",
    android: "16",
    kernel: "4.19.404R",
    selinux: "Enforcing",
    uptime: "4320",
    cpuPct: "14%",
    cpu0: "1324800",
    cpu0_avail: "1171200 1248000 1344000 1420800 1516800 1612800 1708800 1804800",
    cpu0_min: "1171200",
    cpu0_max: "1804800",
    cpu0_hw_min: "1171200",
    cpu0_hw_max: "1804800",
    cpu4: "1804800",
    cpu4_avail: "825600 940800 1056000 1171200 1382400 1478400 1574400 1670400 1766400 1862400 1958400 2054400 2150400 2246400 2419200",
    cpu4_min: "825600",
    cpu4_max: "2419200",
    cpu4_hw_min: "825600",
    cpu4_hw_max: "2419200",
    cpu7: "2419200",
    cpu7_avail: "844800 960000 1075200 1190400 1305600 1401600 1516800 1632000 1747200 1862400 1977600 2073600 2169600 2265600 2361600 2457600 2553600 2649600 2745600 2841600 2956800",
    cpu7_min: "844800",
    cpu7_max: "2956800",
    cpu7_hw_min: "844800",
    cpu7_hw_max: "2956800",
    cpu_temp: "41200",
    gpu_clk: "499200000",
    gpu_max: "585000000",
    gpu_avail: "585000000 499200000 427000000 345000000 257000000",
    gpu_min_mhz: "257",
    gpu_max_mhz: "585",
    gpu_max_pl: "0",
    gpu_busy: "24%",
    gpu_temp: "38600",
    gpu_idler: "N",
    gpu_boost: "2",
    fas: "1",
    fas_prof: "2",
    fas_ms: "50",
    fas_bp: "Y",
    game_ov: "2",
    game_gm: "1",
    bg_block: "com.lazada.android,com.tokopedia.tkpd",
    mem_tot: "7646208",
    mem_avail: "4820000",
    zram_algo: "lzo-rle [lz4] zstd",
    zram_mm: "390000000 135000000 148000000",
    zram_recomp_avail: "1",
    zram_recomp_algo: "lz4 [zstd]",
    zram_recomp_stat: "14820 19450000 940",
    io_sched: "[none] kyber mq-deadline",
    io_ra: "512",
    io_nr: "128",
    f2fs_atgc_avail: "1",
    e404_dir_avail: "1",
    e404_fas_avail: "1",
    e404_game_avail: "1",
    fas_bp_avail: "1",
    fas_ms_avail: "1",
    fc_avail: "1",
    pausechg_avail: "1",
    wb_node_avail: "1",
    io_avail: "1",
    batt_prof_avail: "1",
    batt_cap_avail: "1",
    hbm_avail: "1",
    dt2w_avail: "1",
    vib_avail: "1",
    kcal_avail: "1",
    _kcal_dir: "/sys/module/msm_drm/parameters",
    kgsl_zero_avail: "1",
    fsync_avail: "1",
    bg_block_avail: "1",
    mglru_ttl_avail: "1",
    atgc_en: "1",
    atgc_w: "60",
    pausechg: "0",
    vib_mv: "2800",
    _vib_node: "/sys/class/leds/vibrator/vmax_mv",
    mglru: "0x0001",
    bat_cap: "82",
    bat_stat: "Discharging",
    bat_hlth: "Good",
    bat_temp: "334",
    bat_volt: "4120000",
    bat_curr: "-480000",
    usb_onl: "0",
    usb_type: "Unknown",
    usb_qc: "0",
    fc: "1",
    chgstop: "",
    batt_profile: "0",
    batt_cap_mah: "0",
    kgsl_zero: "0",
    file_sync: "1",
    boot_conf: "0",
    wb_on: "1",
    wb_avail: "10",
    wb_cur: "2",
    wb_life: "0x01",
    hbm: "0",
    dt2w: "1",
    vm_swap: "100",
    vm_pc: "0",
    mglru_ttl: "0",
    kcal: "256/256/256",
    kcal_hsic: "0/255/255/255",
    tcp_cc: "bbr",
    tcp_avail: "reno bbr bbrplus westwood",
    qdisc_def: "fq_codel",
    cake_st: "builtin",
    iface: "wlan0",
    ip4: "192.168.1.42",
    mod_ver: "v8.2",
    mod_code: "82",
    k_variant: "BPF",
    k_build: "Neutron Clang 24.0.0",
    net_raw: "qdisc mq 0: root|qdisc fq_codel 0: parent :1",
  };

  const E404_LOCAL_RELEASE = "R8";
  const GH_OWNER = "fakfekrill-glitch";
  const GH_REPO = "xiaomi_sm8150_kernel_e404_modified";
  const GH_BRANCH = "main-susfs";
  const GH_UPDATE_JSON_URL = "https://raw.githubusercontent.com/" + GH_OWNER + "/" + GH_REPO + "/" + GH_BRANCH + "/update.json";
  const GH_RELEASES_API = "https://api.github.com/repos/" + GH_OWNER + "/" + GH_REPO + "/releases?per_page=8";
  const GH_COMMITS_API = "https://api.github.com/repos/" + GH_OWNER + "/" + GH_REPO + "/commits?sha=" + GH_BRANCH + "&per_page=8";
  const GH_CACHE_KEY = "e404_gh_updates_v2";
  const GH_CACHE_TTL_MS = 30 * 60 * 1000;

  function safeGetStorage(key) {
    try {
      return localStorage.getItem(key);
    } catch (_) {
      return null;
    }
  }

  function safeSetStorage(key, val) {
    try {
      localStorage.setItem(key, val);
    } catch (_) {}
  }

  const elCache = new Map();
  function byId(id) {
    let el = elCache.get(id);
    if (!el || !el.isConnected) {
      el = document.getElementById(id);
      if (el) elCache.set(id, el);
    }
    return el;
  }

  function setText(el, val) {
    if (el && el.textContent !== val) el.textContent = val;
  }

  // Kernel UFS WB sysfs prints 0x%08X hex; decimal radix returns 0 on "0x...".
  function parseNumAuto(raw) {
    if (raw === undefined || raw === null) return NaN;
    const str = String(raw).trim();
    if (!str) return NaN;
    if (/^0[xX][0-9a-fA-F]+$/.test(str)) return parseInt(str, 16);
    if (/^-?\d+$/.test(str)) return parseInt(str, 10);
    return NaN;
  }

  function formatWbHex(raw) {
    const n = parseNumAuto(raw);
    if (Number.isNaN(n)) return "--";
    return "0x" + n.toString(16).toUpperCase().padStart(2, "0");
  }

  let cbSeq = 0;
  let lang = "en";
  let theme = "dark";
  let liveEnabled = true;
  let autoSaveBoot = safeGetStorage("e404_autosave_boot") !== "0";
  let pollTimer = null;
  let pollStartedAt = 0;
  let toastTimer = null;
  let bootSaveTimer = null;
  let syncTimer = null;
  let glintTimer = null;
  let prevCpu = null;
  let currentState = {};
  let staticMeta = null;
  let pollInFlight = false;
  let activeCmdCount = 0;
  let zramBusy = false;
  let diagBusy = false;
  let recompBusy = false;
  let mutationEpoch = 0;
  let cmdChain = Promise.resolve();
  let kcalDirty = false;
  let hsicDirty = false;
  let memDirty = false;
  let clocksDirty = false;
  let battCapDirty = false;
  let fasMsDirty = false;
  let ioDirty = false;
  let atgcDirty = false;
  let vibDirty = false;
  let bgBlockDirty = false;
  let lastSyncedKcal = "";
  let lastSyncedHsic = "";
  let lastSyncedPc = "0";
  let lastSyncedBattCap = "";
  let lastSyncedBgBlock = null;
  let selectedIoSched = "";
  let previewTick = 0;
  let activateTabFn = null;
  let lastRenderedVariant = "";
  const controlLocks = new Map();
  const staticLists = {};

  const updatesState = {
    status: "idle",
    releases: [],
    commits: [],
    commitsStatus: "idle",
    commitsError: "",
    feedSource: "",
    fetchedAt: 0,
    error: "",
    fromCache: false,
  };

  const MAX_LIVE_POINTS = 30;
  const liveHistory = { cpu: [], gpu: [], chg: [] };

  const benchState = {
    cpu: {
      running: false,
      samples: [],
      workers: [],
      workerUrls: [],
      opsTotal: 0,
      fallbackTimer: null,
      tickTimer: null,
      elapsed: 0,
      duration: 60,
      lastTickTime: 0,
      lastOpsSnapshot: 0,
      peakClock: 0,
      peakTemp: 0,
      logs: [],
      status: "idle",
    },
    gpu: {
      running: false,
      samples: [],
      rafId: 0,
      tickTimer: null,
      glRes: null,
      backend: "WebGL",
      passes: 0,
      lastPasses: 0,
      pixels: 0,
      lastPixels: 0,
      elapsed: 0,
      duration: 60,
      lastTickTime: 0,
      peakClock: 0,
      peakTemp: 0,
      logs: [],
      status: "idle",
    },
  };

  const MOON_SVG = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"/></svg>';
  const SUN_SVG = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>';

  const hasBridge = () => typeof window.ksu === "object" && typeof window.ksu.exec === "function";

  function triggerGlassGlint() {
    const chrome = document.querySelector(".liquid-chrome");
    if (!chrome) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    chrome.classList.remove("glass-glint");
    if (glintTimer) clearTimeout(glintTimer);
    requestAnimationFrame(() => {
      chrome.classList.add("glass-glint");
      glintTimer = setTimeout(() => {
        chrome.classList.remove("glass-glint");
      }, 360);
    });
  }

  function applyTheme(nextTheme) {
    theme = nextTheme === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", theme);
    safeSetStorage("e404_theme", theme);
    const meta = document.getElementById("meta-color-scheme");
    if (meta) meta.setAttribute("content", theme === "light" ? "light dark" : "dark light");

    const btn = document.getElementById("btn-theme");
    const icon = document.getElementById("theme-icon");
    const lbl = document.getElementById("theme-label");
    if (btn) {
      btn.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
      btn.setAttribute("aria-label", theme === "dark" ? t("themeToLight") : t("themeToDark"));
    }
    if (icon) icon.innerHTML = theme === "dark" ? MOON_SVG : SUN_SVG;
    if (lbl) lbl.textContent = theme === "dark" ? t("themeDarkShort") : t("themeLightShort");
  }

  function t(key) {
    const dict = window.E404_I18N || {};
    return (dict[lang] && dict[lang][key]) || (dict.en && dict.en[key]) || key;
  }

  function detectInitialLang() {
    const saved = safeGetStorage("e404_lang");
    const dict = window.E404_I18N || {};
    if (saved && dict[saved]) return saved;
    const nav = (navigator.language || "en").toLowerCase();
    const base = nav.split("-")[0];
    if (dict[base]) return base;
    return "en";
  }

  function applyTranslations() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key) el.textContent = t(key);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (key) el.setAttribute("placeholder", t(key));
    });
    renderHeroVidBtn();
    const liveBtn = document.getElementById("btn-live");
    if (liveBtn) liveBtn.textContent = liveEnabled ? t("liveOn") : t("liveOff");
    const refBtn = document.getElementById("btn-refresh");
    if (refBtn) {
      refBtn.setAttribute("aria-label", t("refresh"));
      refBtn.setAttribute("title", t("refresh"));
    }
    applyTheme(theme);
    renderState(currentState, true);
    updateCpuBenchUI();
    updateGpuBenchUI();
    renderUpdatesUI();
  }

  function showToast(message, tone = "info") {
    const toast = document.getElementById("status-toast");
    if (!toast) return;
    if (toastTimer) clearTimeout(toastTimer);
    toast.hidden = false;
    toast.setAttribute("data-tone", tone);
    toast.textContent = "";
    requestAnimationFrame(() => {
      toast.textContent = message;
    });
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 3400);
  }

  function execShell(cmd, timeoutMs = 6000) {
    return new Promise((resolve) => {
      if (!hasBridge()) {
        resolve({ errno: 1, stdout: "", stderr: "No KSU bridge" });
        return;
      }
      const cbName = "__e404Cb" + ++cbSeq;
      let done = false;
      const timer = setTimeout(() => {
        if (done) return;
        done = true;
        delete window[cbName];
        resolve({ errno: 124, stdout: "", stderr: "Command timeout" });
      }, timeoutMs);

      window[cbName] = (code, stdout, stderr) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        delete window[cbName];
        resolve({ errno: Number(code) || 0, stdout: String(stdout || ""), stderr: String(stderr || "") });
      };

      try {
        window.ksu.exec(cmd, cbName);
      } catch (err) {
        if (done) return;
        done = true;
        clearTimeout(timer);
        delete window[cbName];
        resolve({ errno: 1, stdout: "", stderr: String(err && err.message ? err.message : err) });
      }
    });
  }

  function parseKv(raw) {
    const out = {};
    String(raw || "")
      .split(/\r?\n/)
      .forEach((line) => {
        const idx = line.indexOf("=");
        if (idx > 0) {
          out[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
        }
      });
    return out;
  }

  function computeCpuPct(statLine) {
    if (!statLine) return "--%";
    const parts = statLine.trim().split(/\s+/).slice(1).map(Number);
    if (parts.length < 4 || parts.some(Number.isNaN)) return "--%";
    const total = parts.reduce((a, b) => a + b, 0);
    const idle = (parts[3] || 0) + (parts[4] || 0);
    if (!prevCpu) {
      prevCpu = { total, idle };
      return "0%";
    }
    const dt = total - prevCpu.total;
    const di = idle - prevCpu.idle;
    prevCpu = { total, idle };
    if (dt <= 0) return "0%";
    const pct = Math.max(0, Math.min(100, Math.round(((dt - di) * 100) / dt)));
    return pct + "%";
  }

  function extractBracketed(str) {
    if (!str) return "N/A";
    const m = /\[([^\]]+)\]/.exec(str);
    return m ? m[1] : str.trim().split(/\s+/)[0] || "N/A";
  }

  function formatUptime(secStr) {
    const s = parseInt(secStr, 10);
    if (Number.isNaN(s) || s < 0) return "N/A";
    const d = Math.floor(s / 86400);
    const h = Math.floor((s % 86400) / 3600);
    const m = Math.floor((s % 3600) / 60);
    if (d > 0) return d + "d " + h + "h " + m + "m";
    if (h > 0) return h + "h " + m + "m";
    return m + "m";
  }

  function khzToMhz(val) {
    const n = parseInt(val, 10);
    return Number.isNaN(n) ? "--" : String(Math.round(n / 1000));
  }

  function hzToMhz(val) {
    const n = parseInt(val, 10);
    return Number.isNaN(n) ? "--" : String(Math.round(n / 1000000));
  }

  function formatTempC(raw) {
    const n = parseFloat(raw);
    if (Number.isNaN(n)) return null;
    if (n > 1000) return n / 1000;
    if (n > 200) return n / 10;
    return n;
  }

  function svgEl(tag, attrs) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.keys(attrs).forEach((k) => el.setAttribute(k, String(attrs[k])));
    return el;
  }

  const chartCache = new Map();
  let lastCompatKey = "";
  let activePanelId = "panel-overview";

  function setAttr(el, name, val) {
    if (!el) return;
    const s = String(val);
    if (el.getAttribute(name) !== s) el.setAttribute(name, s);
  }

  function drawLiveLineChart(svgId, points, maxVal, strokeVar) {
    let cached = chartCache.get(svgId);
    const svg = cached ? cached.svg : byId(svgId);
    if (!svg) return;

    const w = 320;
    const h = 84;
    const padY = 6;
    const innerH = h - padY * 2;
    const ceil = Math.max(1, maxVal);

    if (!cached) {
      svg.textContent = "";
      const gradId = "grad-" + svgId;
      const defs = svgEl("defs", {});
      const grad = svgEl("linearGradient", { id: gradId, x1: "0", y1: "0", x2: "0", y2: "1" });
      grad.appendChild(svgEl("stop", { offset: "0%", "stop-color": strokeVar, "stop-opacity": "0.26" }));
      grad.appendChild(svgEl("stop", { offset: "100%", "stop-color": strokeVar, "stop-opacity": "0.01" }));
      defs.appendChild(grad);
      svg.appendChild(defs);
      [0.25, 0.5, 0.75].forEach((frac) => {
        const y = (padY + innerH * frac).toFixed(1);
        svg.appendChild(
          svgEl("line", {
            x1: 0,
            y1: y,
            x2: w,
            y2: y,
            stroke: "var(--chart-grid)",
            "stroke-width": 1,
            "stroke-dasharray": "3 3",
          })
        );
      });
      const area = svgEl("polygon", { class: "chart-area", points: "", fill: "url(#" + gradId + ")" });
      const line = svgEl("polyline", {
        class: "chart-line",
        points: "",
        fill: "none",
        stroke: strokeVar,
        "stroke-width": "2.2",
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
      });
      const dot = svgEl("circle", { class: "chart-dot", cx: 0, cy: 0, r: "3.2", fill: strokeVar, visibility: "hidden" });
      svg.appendChild(area);
      svg.appendChild(line);
      svg.appendChild(dot);
      cached = { svg, area, line, dot };
      chartCache.set(svgId, cached);
    }

    if (!points || points.length === 0) {
      setAttr(cached.area, "points", "");
      setAttr(cached.line, "points", "");
      setAttr(cached.dot, "visibility", "hidden");
      return;
    }

    const len = points.length;
    const sig = ceil + "|" + len + "|" + points[0] + "|" + points[len - 1];
    if (cached.lastSig === sig && len > 2) {
      let sum = 0;
      for (let i = 0; i < len; i += 1) sum += points[i];
      if (cached.lastSum === sum) return;
      cached.lastSum = sum;
    } else {
      let sum = 0;
      for (let i = 0; i < len; i += 1) sum += points[i];
      cached.lastSum = sum;
    }
    cached.lastSig = sig;
    const denom = MAX_LIVE_POINTS - 1;
    const offset = MAX_LIVE_POINTS - len;
    let linePts = "";
    let firstX = 0;
    let lastX = 0;
    let lastY = 0;
    for (let i = 0; i < len; i += 1) {
      const x = len === 1 ? w : ((i + offset) / denom) * w;
      const norm = Math.max(0, Math.min(1, points[i] / ceil));
      const y = padY + innerH * (1 - norm);
      const xs = x.toFixed(1);
      const ys = y.toFixed(1);
      if (i === 0) firstX = xs;
      if (i === len - 1) {
        lastX = xs;
        lastY = ys;
      }
      linePts += (i === 0 ? "" : " ") + xs + "," + ys;
    }

    setAttr(cached.area, "points", len >= 2 ? firstX + "," + (h - padY) + " " + linePts + " " + lastX + "," + (h - padY) : "");
    setAttr(cached.line, "points", linePts);
    setAttr(cached.dot, "cx", lastX);
    setAttr(cached.dot, "cy", lastY);
    setAttr(cached.dot, "visibility", "visible");
  }

  function drawThrottleChart(svgId, samples) {
    const svg = document.getElementById(svgId);
    if (!svg) return;
    svg.textContent = "";

    const w = 320;
    const h = 116;
    const padY = 6;
    const innerH = h - padY * 2;

    [0, 0.2, 0.4, 0.6].forEach((dropFrac) => {
      const y = (padY + innerH * dropFrac).toFixed(1);
      svg.appendChild(
        svgEl("line", {
          x1: 0,
          y1: y,
          x2: w,
          y2: y,
          stroke: "var(--chart-grid)",
          "stroke-width": 1,
          "stroke-dasharray": "3 3",
        })
      );
    });

    if (!samples || samples.length === 0) return;

    const peak = Math.max(0.01, ...samples.map((d) => d.val));
    const slots = Math.max(30, samples.length);
    const step = w / slots;
    const barW = Math.max(2, step - 1.5);

    samples.forEach((d, idx) => {
      const pct = Math.max(0, Math.min(100, Math.round((d.val / peak) * 100)));
      const barH = Math.max(3, (pct / 100) * innerH);
      const x = (idx * step + 0.5).toFixed(1);
      const y = (padY + innerH - barH).toFixed(1);
      let color = "var(--chart-gpu)";
      if (pct < 70) color = "var(--chart-bad)";
      else if (pct < 85) color = "var(--chart-chg)";
      svg.appendChild(
        svgEl("rect", {
          x,
          y,
          width: barW.toFixed(1),
          height: barH.toFixed(1),
          rx: "1.5",
          fill: color,
        })
      );
    });
  }

  function renderLiveChartsOnly(s) {
    const overviewPanel = byId("panel-overview");
    if (overviewPanel && overviewPanel.hidden) return;
    const gpuMaxMhz = parseInt(s._gpuHwMax, 10)
      ? Math.round(parseInt(s._gpuHwMax, 10) / 1000000)
      : parseInt(s.gpu_max, 10)
        ? Math.round(parseInt(s.gpu_max, 10) / 1000000)
        : 585;
    drawLiveLineChart("svg-chart-cpu", liveHistory.cpu, 100, "var(--chart-cpu)");
    drawLiveLineChart("svg-chart-gpu", liveHistory.gpu, gpuMaxMhz, "var(--chart-gpu)");
    const chgCeil = Math.max(10, Math.ceil(Math.max(...liveHistory.chg, 5) * 1.2));
    drawLiveLineChart("svg-chart-chg", liveHistory.chg, chgCeil, "var(--chart-chg)");

    const cpuTemp = formatTempC(s.cpu_temp);
    const gpuTemp = formatTempC(s.gpu_temp);
    const cpuMaxMhz = parseInt(s.cpu7_max, 10) ? Math.round(parseInt(s.cpu7_max, 10) / 1000) : 2957;
    setText(byId("val-cpu-temp"), cpuTemp !== null ? cpuTemp.toFixed(1) + " C" : "-- C");
    setText(byId("meta-chart-cpu"), "0 - 100% | Prime max " + cpuMaxMhz + " MHz");
    setText(byId("val-gpu-temp"), gpuTemp !== null ? gpuTemp.toFixed(1) + " C" : "-- C");
    setText(byId("meta-chart-gpu"), "0 - " + gpuMaxMhz + " MHz");
    setText(byId("meta-chart-chg"), "0W - " + chgCeil + "W");
  }

  function recordTelemetryCharts(s) {
    const cpuPctNum = parseInt(String(s.cpuPct || "0").replace(/[^0-9]/g, ""), 10) || 0;
    const gpuClkMhz = parseInt(s.gpu_clk, 10) ? Math.round(parseInt(s.gpu_clk, 10) / 1000000) : 0;
    const gpuMaxMhz = parseInt(s.gpu_max, 10) ? Math.round(parseInt(s.gpu_max, 10) / 1000000) : 585;

    let wattMag = 0;
    let signedWatt = 0;
    const usbOnline = s.usb_onl === "1" || s.bat_stat === "Charging";
    if (usbOnline && s.usb_volt && s.usb_curr) {
      const uv = parseInt(s.usb_volt, 10) / 1000;
      const uc = Math.abs(parseInt(s.usb_curr, 10)) / 1000;
      if (uv > 0 && uc > 0) {
        wattMag = Number(((uv * uc) / 1000000).toFixed(1));
        signedWatt = wattMag;
      }
    }
    if (wattMag === 0 && s.bat_volt && s.bat_curr) {
      const bv = parseInt(s.bat_volt, 10) / 1000;
      const bc = Math.abs(parseInt(s.bat_curr, 10)) / 1000;
      if (bv > 0 && bc > 0) {
        wattMag = Number(((bv * bc) / 1000000).toFixed(1));
        signedWatt = usbOnline ? wattMag : -wattMag;
      }
    }

    liveHistory.cpu.push(cpuPctNum);
    liveHistory.gpu.push(gpuClkMhz);
    liveHistory.chg.push(wattMag);
    if (liveHistory.cpu.length > MAX_LIVE_POINTS) liveHistory.cpu.shift();
    if (liveHistory.gpu.length > MAX_LIVE_POINTS) liveHistory.gpu.shift();
    if (liveHistory.chg.length > MAX_LIVE_POINTS) liveHistory.chg.shift();

    const overviewPanel = byId("panel-overview");
    if (overviewPanel && overviewPanel.hidden) return;

    drawLiveLineChart("svg-chart-cpu", liveHistory.cpu, 100, "var(--chart-cpu)");
    drawLiveLineChart("svg-chart-gpu", liveHistory.gpu, gpuMaxMhz, "var(--chart-gpu)");
    const chgCeil = Math.max(10, Math.ceil(Math.max(...liveHistory.chg, 5) * 1.2));
    drawLiveLineChart("svg-chart-chg", liveHistory.chg, chgCeil, "var(--chart-chg)");

    const cpuTemp = formatTempC(s.cpu_temp);
    const gpuTemp = formatTempC(s.gpu_temp);
    const cpuMaxMhz = parseInt(s.cpu7_max, 10) ? Math.round(parseInt(s.cpu7_max, 10) / 1000) : 2957;
    setText(byId("val-cpu-temp"), cpuTemp !== null ? cpuTemp.toFixed(1) + " C" : "-- C");
    setText(byId("meta-chart-cpu"), "0 - 100% | Prime max " + cpuMaxMhz + " MHz");
    setText(byId("val-gpu-temp"), gpuTemp !== null ? gpuTemp.toFixed(1) + " C" : "-- C");
    setText(byId("meta-chart-gpu"), "0 - " + gpuMaxMhz + " MHz");
    setText(byId("val-bat-watt"), (signedWatt > 0 ? "+" : "") + signedWatt.toFixed(1) + " W");
    setText(byId("meta-chart-chg"), "0W - " + chgCeil + "W");
  }

  function formatTcpLabel(algo) {
    const map = {
      bbr: "BBRv3",
      bbrplus: "BBRPlus",
      westwood: "Westwood+",
      reno: "Reno",
    };
    return map[String(algo || "").toLowerCase()] || String(algo || "N/A");
  }

  const LOCK_TTL_MS = 2800;

  function lockControl(key, value, ttlMs = LOCK_TTL_MS) {
    controlLocks.set(key, { value: String(value), until: Date.now() + ttlMs });
  }

  function resolveLocked(key, rawValue) {
    const entry = controlLocks.get(key);
    if (!entry) return rawValue;
    if (Date.now() > entry.until || String(rawValue) === entry.value) {
      controlLocks.delete(key);
      return rawValue;
    }
    return entry.value;
  }

  function isHbmOn(val) {
    const n = parseInt(val, 10);
    return !Number.isNaN(n) && n > 0;
  }

  function setSwitchState(id, isOn) {
    const btn = byId(id);
    if (!btn) return;
    const nextStr = isOn ? "true" : "false";
    if (btn.getAttribute("aria-checked") === nextStr) return;
    btn.setAttribute("aria-checked", nextStr);
    const txt = btn.querySelector(".switch-state-sr");
    if (txt) txt.textContent = isOn ? t("stateOn") : t("stateOff");
  }

  function isFeatAvail(s, flag) {
    if (!hasBridge()) return true;
    if (!s || s[flag] === undefined || s[flag] === "") return true;
    return s[flag] === "1";
  }

  function setControlDisabled(el, disabled, titleText) {
    if (!el) return;
    el.disabled = Boolean(disabled);
    if (disabled) {
      el.setAttribute("aria-disabled", "true");
      if (titleText) el.setAttribute("title", titleText);
    } else {
      el.removeAttribute("aria-disabled");
      if (titleText) el.removeAttribute("title");
    }
  }

  function getKernelCompat(s) {
    if (!hasBridge() || !s || !staticMeta || Object.keys(staticMeta).length === 0) {
      return { isE404: true, isR8: true, missingCoreLabels: [], missingLabels: [] };
    }
    const isE404 = s.e404_dir_avail === "1" || s.e404_fas_avail === "1" || s.batt_prof_avail === "1";
    const missingCore = [];
    const missing = [];
    // Core kernel-version features trigger the older-kernel warning; hardware/ROM nodes only disable their own control.
    // Fitur inti versi kernel memicu peringatan kernel lama; node hardware/ROM hanya mematikan kontrolnya sendiri.
    const coreChecks = [
      ["zram_recomp_avail", "ZRAM Recomp"],
      ["f2fs_atgc_avail", "F2FS ATGC"],
      ["e404_fas_avail", "FAS"],
      ["e404_game_avail", "Gaming Touch"],
      ["fas_bp_avail", "FAS Big/Prime"],
      ["fas_ms_avail", "FAS Boost ms"],
      ["fc_avail", "Fast Charge"],
      ["io_avail", "I/O Queue"],
      ["batt_prof_avail", "Battery Profile"],
      ["batt_cap_avail", "Custom mAh"],
      ["kgsl_zero_avail", "KGSL Zeroing"],
      ["fsync_avail", "file_sync"],
      ["bg_block_avail", "BG Blocklist"],
      ["mglru_ttl_avail", "MGLRU TTL"],
    ];
    const optionalChecks = [
      ["pausechg_avail", "Pause Charge"],
      ["wb_node_avail", "UFS WriteBooster"],
      ["hbm_avail", "HBM"],
      ["dt2w_avail", "DT2W"],
      ["vib_avail", "Vibrator mV"],
      ["kcal_avail", "KCAL"],
    ];
    coreChecks.forEach(([flag, label]) => {
      if (s[flag] === "0") {
        missingCore.push(label);
        missing.push(label);
      }
    });
    optionalChecks.forEach(([flag, label]) => {
      if (s[flag] === "0") missing.push(label);
    });
    const isR8 = isE404 && s.zram_recomp_avail === "1" && s.f2fs_atgc_avail === "1";
    return { isE404, isR8, missingCoreLabels: missingCore, missingLabels: missing };
  }

  function renderState(s, skipChartRecord = false) {
    if (!s || Object.keys(s).length === 0) return;

    const previewBanner = byId("preview-banner");
    const chipRoot = byId("chip-root");
    if (hasBridge()) {
      if (previewBanner) previewBanner.hidden = true;
      setText(chipRoot, t("rootReady"));
      if (chipRoot) chipRoot.setAttribute("data-tone", "ok");
    } else {
      if (previewBanner) previewBanner.hidden = false;
      setText(chipRoot, t("rootMissing"));
      if (chipRoot) chipRoot.setAttribute("data-tone", "warn");
    }

    setText(byId("device-subtitle"), (s.model || "POCO X3 Pro") + " (" + (s.device || "vayu") + ") - Android " + (s.android || "?"));
    const chipSel = byId("chip-selinux");
    setText(chipSel, "SELinux: " + (s.selinux || "Unknown"));
    if (chipSel) chipSel.setAttribute("data-tone", s.selinux === "Enforcing" ? "ok" : "warn");
    setText(byId("chip-uptime"), "Up: " + formatUptime(s.uptime));
    setText(byId("kernel-ver-badge"), s.kernel || "4.19.404R");

    const compat = getKernelCompat(s);
    const compatKey = (hasBridge() ? "1" : "0") + "|" + lang + "|" + (compat.isE404 ? "1" : "0") + "|" + (compat.isR8 ? "1" : "0") + "|" + compat.missingCoreLabels.join(",") + "|" + compat.missingLabels.join(",");
    if (compatKey !== lastCompatKey) {
      lastCompatKey = compatKey;
      const tipDis = t("compatDisabledToast");
      const verTag = byId("brand-ver-tag");
      if (verTag) {
        if (!hasBridge()) setText(verTag, "v8.2");
        else if (compat.isR8) setText(verTag, "R8");
        else if (compat.isE404) setText(verTag, "<R8");
        else setText(verTag, "v8.2");
      }
      const compatBanner = byId("compat-banner");
      if (compatBanner) {
        const showCompat = hasBridge() && (!compat.isE404 || !compat.isR8 || compat.missingCoreLabels.length > 0);
        compatBanner.hidden = !showCompat;
        if (showCompat) {
          const bannerList = compat.missingCoreLabels.length > 0 ? compat.missingCoreLabels : compat.missingLabels;
          setText(byId("compat-banner-title"), compat.isE404 ? t("compatOldTitle") : t("compatNonE404Title"));
          setText(
            byId("compat-banner-desc"),
            formatTemplate(t("compatBannerDesc"), { list: bannerList.join(", ") })
          );
        }
      }

      const canFas = isFeatAvail(s, "e404_fas_avail");
      const canGame = isFeatAvail(s, "e404_game_avail");
      const canFasBp = isFeatAvail(s, "fas_bp_avail");
      const canFasMs = isFeatAvail(s, "fas_ms_avail");
      const canFc = isFeatAvail(s, "fc_avail");
      const canPauseChg = isFeatAvail(s, "pausechg_avail");
      const canWb = isFeatAvail(s, "wb_node_avail");
      const canIo = isFeatAvail(s, "io_avail");
      const canBattProf = isFeatAvail(s, "batt_prof_avail");
      const canBattCap = isFeatAvail(s, "batt_cap_avail");
      const canHbm = isFeatAvail(s, "hbm_avail");
      const canDt2w = isFeatAvail(s, "dt2w_avail");
      const canKcal = isFeatAvail(s, "kcal_avail");
      const canKgslZero = isFeatAvail(s, "kgsl_zero_avail");
      const canFsync = isFeatAvail(s, "fsync_avail");
      const canBgBlock = isFeatAvail(s, "bg_block_avail");
      const canMglruTtl = isFeatAvail(s, "mglru_ttl_avail");

      setControlDisabled(byId("sw-fas"), !canFas, tipDis);
      setControlDisabled(byId("sw-game"), !canGame, tipDis);
      setControlDisabled(byId("sw-fas-bp"), !canFasBp, tipDis);
      setControlDisabled(byId("rng-fas-ms"), !canFasMs, tipDis);
      (staticLists.profileBtns || []).forEach((btn) => setControlDisabled(btn, !canFas && !canGame, tipDis));
      setControlDisabled(byId("rng-mglru-ttl"), !canMglruTtl, tipDis);
      setControlDisabled(byId("sw-fc"), !canFc, tipDis);
      setControlDisabled(byId("sw-pausechg"), !canPauseChg, tipDis);
      setControlDisabled(byId("rng-chgstop"), !canPauseChg, tipDis);
      setControlDisabled(byId("btn-chgstop-dec"), !canPauseChg, tipDis);
      setControlDisabled(byId("btn-chgstop-inc"), !canPauseChg, tipDis);
      setControlDisabled(byId("btn-chgstop-apply"), !canPauseChg, tipDis);
      setControlDisabled(byId("btn-chgstop-off"), !canPauseChg, tipDis);
      setControlDisabled(byId("sw-wb"), !canWb, tipDis);
      setControlDisabled(byId("sel-io-ra"), !canIo, tipDis);
      setControlDisabled(byId("sel-io-nr"), !canIo, tipDis);
      setControlDisabled(byId("btn-io-apply"), !canIo, tipDis);
      (staticLists.battProfBtns || []).forEach((btn) => setControlDisabled(btn, !canBattProf, tipDis));
      setControlDisabled(byId("inp-batt-cap"), !canBattCap, tipDis);
      setControlDisabled(byId("btn-batt-cap-apply"), !canBattCap, tipDis);
      setControlDisabled(byId("btn-batt-cap-auto"), !canBattCap, tipDis);
      setControlDisabled(byId("sw-hbm"), !canHbm, tipDis);
      setControlDisabled(byId("sw-dt2w"), !canDt2w, tipDis);
      (staticLists.kcalBtns || []).forEach((btn) => setControlDisabled(btn, !canKcal, tipDis));
      (staticLists.kcalInputs || []).forEach((el) => setControlDisabled(el, !canKcal, tipDis));
      setControlDisabled(byId("btn-kcal-apply"), !canKcal, tipDis);
      setControlDisabled(byId("btn-kcal-hsic-apply"), !canKcal, tipDis);
      setControlDisabled(byId("sw-kgsl-zero"), !canKgslZero, tipDis);
      setControlDisabled(byId("sw-fsync"), !canFsync, tipDis);
      setControlDisabled(byId("inp-bg-block"), !canBgBlock, tipDis);
      setControlDisabled(byId("btn-bg-block-apply"), !canBgBlock, tipDis);
      setControlDisabled(byId("btn-bg-block-clear"), !canBgBlock, tipDis);
    }

    const bStat = s.bat_stat || "--";
    const currMa = s.bat_curr ? Math.round(parseInt(s.bat_curr, 10) / 1000) : "--";
    if (!skipChartRecord) recordTelemetryCharts(s);

    setText(byId("val-cpu-usage"), s.cpuPct || computeCpuPct(s.stat0));
    setText(byId("val-cpu-freqs"), khzToMhz(s.cpu0) + " / " + khzToMhz(s.cpu4) + " / " + khzToMhz(s.cpu7) + " MHz");

    setText(byId("val-gpu-clk"), hzToMhz(s.gpu_clk) + " MHz");
    setText(
      byId("val-gpu-meta"),
      t("busyShort") + " " + (s.gpu_busy || "--") + " | Idler " + (s.gpu_idler || "-") + " | " + t("boostShort") + " " + (s.gpu_boost || "0")
    );

    const totMb = Math.round((parseInt(s.mem_tot, 10) || 0) / 1024);
    const availMb = Math.round((parseInt(s.mem_avail, 10) || 0) / 1024);
    const usedMb = Math.max(0, totMb - availMb);
    const pct = totMb > 0 ? Math.min(100, Math.round((usedMb * 100) / totMb)) : 0;
    setText(byId("val-ram-used"), usedMb + " / " + totMb + " MB (" + pct + "%)");
    const barRam = byId("bar-ram");
    const pctW = pct + "%";
    if (barRam && barRam.style.width !== pctW) barRam.style.width = pctW;

    let zramUsedMb = "0";
    let zramComprMb = "0";
    let zramRatio = "--";
    let zramRamPart = "";
    if (s.zram_mm) {
      const cols = s.zram_mm.trim().split(/\s+/);
      const origB = parseInt(cols[0], 10) || 0;
      const comprB = parseInt(cols[1], 10) || 0;
      zramUsedMb = String(Math.round(origB / 1048576));
      zramComprMb = String(Math.round(comprB / 1048576));
      if (origB > 0 && comprB > 0) zramRatio = (origB / comprB).toFixed(1) + "x";
      if (cols.length >= 3 && /^\d+$/.test(cols[2])) {
        zramRamPart = " | " + Math.round((parseInt(cols[2], 10) || 0) / 1048576) + " MB " + t("zramRamWord");
      }
    }
    const zramAlgo = extractBracketed(s.zram_algo);
    const zramMeta = zramRatio !== "--" ? zramRatio + zramRamPart + ", " + zramAlgo : zramAlgo;
    setText(
      byId("val-ram-detail"),
      t("availShort") + " " + availMb + " MB | ZRAM " + zramUsedMb + " MB (" + zramMeta + ") | MGLRU " + (s.mglru || "--")
    );
    setText(
      byId("val-zram-stat"),
      "ZRAM (" + zramAlgo + "): " + zramUsedMb + " -> " + zramComprMb + " MB | " + zramRatio + zramRamPart
    );
    const recompAvail = s.zram_recomp_avail === "1";
    const recompEl = byId("val-zram-recomp");
    const btnRecompIdle = byId("btn-zram-recomp-idle");
    const btnRecompHuge = byId("btn-zram-recomp-huge");
    if (recompAvail) {
      const rAlgo = extractBracketed(s.zram_recomp_algo || "none") || "none";
      const rCols = String(s.zram_recomp_stat || "0 0 0").trim().split(/\s+/);
      const rPages = parseInt(rCols[0], 10) || 0;
      const rSavedMb = ((parseInt(rCols[1], 10) || 0) / 1048576).toFixed(1);
      setText(recompEl, "Recomp (" + rAlgo + "): " + rPages + " pages | saved " + rSavedMb + " MB");
    } else {
      setText(recompEl, t("zramRecompUnavailable"));
    }
    setControlDisabled(btnRecompIdle, !recompAvail || recompBusy, !recompAvail ? t("zramRecompUnavailable") : "");
    setControlDisabled(btnRecompHuge, !recompAvail || recompBusy, !recompAvail ? t("zramRecompUnavailable") : "");

    const cap = s.bat_cap || "--";
    const tempNum = s.bat_temp ? parseInt(s.bat_temp, 10) / 10 : NaN;
    const tempC = !Number.isNaN(tempNum) ? tempNum.toFixed(1) : "--";
    const voltMv = s.bat_volt ? Math.round(parseInt(s.bat_volt, 10) / 1000) : "--";
    setText(byId("val-bat-main"), cap + "% (" + bStat + ")");
    setText(byId("val-bat-detail"), voltMv + " mV | " + currMa + " mA");
    const batTempTone = !Number.isNaN(tempNum) ? (tempNum >= 43 ? "danger" : tempNum >= 40 ? "warn" : "ok") : "neutral";
    const badgeBatTemp = byId("badge-bat-temp");
    if (badgeBatTemp) {
      setText(badgeBatTemp, tempC + " C");
      if (badgeBatTemp.getAttribute("data-tone") !== batTempTone) badgeBatTemp.setAttribute("data-tone", batTempTone);
    }
    const alertBatTemp = byId("alert-bat-temp");
    if (alertBatTemp) {
      const showTempAlert = batTempTone === "warn" || batTempTone === "danger";
      alertBatTemp.hidden = !showTempAlert;
      if (showTempAlert) {
        if (alertBatTemp.getAttribute("data-tone") !== batTempTone) alertBatTemp.setAttribute("data-tone", batTempTone);
        const tpl = batTempTone === "danger" ? t("batTempDanger") : t("batTempWarn");
        setText(alertBatTemp, formatTemplate(tpl, { temp: tempC }));
      }
    }
    const wantPollMs = getDesiredPollIntervalMs();
    if (liveEnabled && hasBridge() && !document.hidden && wantPollMs !== activePollMs) {
      startPolling();
    }

    const effProf = resolveLocked("fas_prof", s.fas_prof);
    let prof = "custom";
    if (effProf === "2") prof = "performance";
    else if (effProf === "0") prof = "battery";
    else if (effProf === "1") prof = "balanced";
    setText(byId("badge-profile"), prof.toUpperCase());
    (staticLists.profileBtns || []).forEach((btn) => {
      const want = btn.getAttribute("data-profile") === prof ? "true" : "false";
      if (btn.getAttribute("aria-pressed") !== want) btn.setAttribute("aria-pressed", want);
    });

    const anyManualClk = renderClusterClockControls(s);
    const clkBadge = byId("badge-clk-mode");
    if (clkBadge) {
      setText(clkBadge, anyManualClk ? t("clkModeManual") : t("clkModeAuto"));
      clkBadge.setAttribute("data-tone", anyManualClk ? "ok" : "neutral");
    }

    setSwitchState("sw-fas", resolveLocked("fas", s.fas) === "1");
    const gameRaw = s.game_ov === "2" || s.game_gm === "1" ? "1" : "0";
    setSwitchState("sw-game", resolveLocked("game", gameRaw) === "1");
    const fasBpRaw = String(resolveLocked("fas_bp", s.fas_bp !== undefined ? s.fas_bp : "Y")).toUpperCase();
    setSwitchState("sw-fas-bp", fasBpRaw === "Y" || fasBpRaw === "1");
    if (!fasMsDirty) {
      const effMs = String(Math.max(0, Math.min(250, parseInt(resolveLocked("fas_ms", s.fas_ms || "50"), 10) || 50)));
      const rngMs = byId("rng-fas-ms");
      if (rngMs && document.activeElement !== rngMs) rngMs.value = effMs;
      setText(byId("num-fas-ms"), effMs + "ms");
    }

    setText(byId("val-net-iface"), s.iface || "wlan0");
    setText(byId("val-net-ip"), s.ip4 || t("disconnected"));
    setText(byId("val-net-tcp"), formatTcpLabel(s.tcp_cc));
    setText(byId("val-net-qdisc"), s.qdisc_def || "N/A");

    const cakeBadge = byId("badge-cake");
    if (s.cake_st === "builtin" || s.qdisc_def === "cake") {
      setText(cakeBadge, t("cakeBuiltin"));
      cakeBadge.setAttribute("data-tone", "ok");
    } else if (s.cake_st === "missing") {
      setText(cakeBadge, t("cakeMissing"));
      cakeBadge.setAttribute("data-tone", "warn");
    } else {
      setText(cakeBadge, t("cakeMasked"));
      cakeBadge.setAttribute("data-tone", "neutral");
    }

    setText(byId("val-net-raw"), (s.net_raw || "").replace(/\|/g, "\n") || "N/A");

    const tcpGroup = byId("tcp-algo-group");
    const availStr = (s.tcp_avail || "bbr bbrplus westwood reno").trim();
    const availAlgos = availStr.split(/\s+/).filter(Boolean);
    const activeAlgo = resolveLocked("tcp_cc", s.tcp_cc || "");
    if (tcpGroup.dataset.avail !== availStr) {
      tcpGroup.textContent = "";
      tcpGroup.dataset.avail = availStr;
      availAlgos.forEach((algo) => {
        if (!/^[a-zA-Z0-9_-]+$/.test(algo)) return;
        const b = document.createElement("button");
        b.type = "button";
        b.className = "pill-btn";
        b.setAttribute("data-tcp", algo);
        b.textContent = formatTcpLabel(algo);
        b.setAttribute("aria-pressed", algo === activeAlgo ? "true" : "false");
        b.addEventListener("click", () => {
          tcpGroup.querySelectorAll("[data-tcp]").forEach((btn) => {
            btn.setAttribute("aria-pressed", btn.getAttribute("data-tcp") === algo ? "true" : "false");
          });
          runE404Command("net tcp " + algo, "TCP: " + formatTcpLabel(algo), { key: "tcp_cc", value: algo });
        });
        tcpGroup.appendChild(b);
      });
    } else {
      tcpGroup.querySelectorAll("[data-tcp]").forEach((b) => {
        const want = b.getAttribute("data-tcp") === activeAlgo ? "true" : "false";
        if (b.getAttribute("aria-pressed") !== want) b.setAttribute("aria-pressed", want);
      });
    }

    const activeQdisc = resolveLocked("qdisc_def", s.qdisc_def || "");
    (staticLists.qdiscBtns || []).forEach((btn) => {
      const want = btn.getAttribute("data-qdisc") === activeQdisc ? "true" : "false";
      if (btn.getAttribute("aria-pressed") !== want) btn.setAttribute("aria-pressed", want);
    });

    const qcMap = { "3": "Turbo", "2": "Flash", "1": "Fast", "0": "Standard" };
    const usbOnline = s.usb_onl === "1" || bStat === "Charging";
    const qcBadge = byId("badge-qc");
    setText(qcBadge, usbOnline ? qcMap[s.usb_qc] || "Charging" : t("unplugged"));
    if (qcBadge) qcBadge.setAttribute("data-tone", usbOnline ? "ok" : "neutral");
    let wattsText = "";
    if (s.usb_volt && s.usb_curr) {
      const uv = parseInt(s.usb_volt, 10) / 1000;
      const uc = Math.abs(parseInt(s.usb_curr, 10)) / 1000;
      if (uv > 0 && uc > 0) wattsText = ((uv * uc) / 1000000).toFixed(1) + "W USB";
    }
    const iclText = s.usb_icl ? Math.round(parseInt(s.usb_icl, 10) / 1000) + " mA ICL" : "";
    setText(
      byId("val-chg-summary"),
      usbOnline ? [s.usb_type || "USB", iclText, wattsText].filter(Boolean).join(" | ") : t("unplugged") + " (" + currMa + " mA)"
    );

    setSwitchState("sw-fc", resolveLocked("fc", s.fc) === "1");
    setSwitchState("sw-pausechg", resolveLocked("pausechg", s.pausechg || "0") === "1");

    const ioGroup = byId("io-sched-group");
    const rawSched = String(s.io_sched || "").trim();
    const curSched = resolveLocked("io_sched", extractBracketed(rawSched) || "");
    const availScheds = rawSched
      .split(/\s+/)
      .map((tok) => tok.replace(/^\[|\]$/g, ""))
      .filter((tok) => tok && /^[a-zA-Z0-9_-]+$/.test(tok));
    const ioRaVal = String(resolveLocked("io_ra", s.io_ra || "512"));
    const ioNrVal = String(resolveLocked("io_nr", s.io_nr || "128"));
    setText(byId("val-io-badge"), (curSched || "--") + " | " + ioRaVal + "KB | q" + ioNrVal);
    if (ioGroup) {
      const sig = availScheds.join(" ");
      if (ioGroup.dataset.avail !== sig && availScheds.length) {
        ioGroup.textContent = "";
        ioGroup.dataset.avail = sig;
        availScheds.forEach((alg) => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "pill-btn";
          b.setAttribute("data-io-sched", alg);
          b.textContent = alg;
          b.setAttribute("aria-pressed", alg === curSched ? "true" : "false");
          b.addEventListener("click", () => {
            selectedIoSched = alg;
            ioDirty = true;
            ioGroup.querySelectorAll("[data-io-sched]").forEach((btn) => {
              btn.setAttribute("aria-pressed", btn.getAttribute("data-io-sched") === alg ? "true" : "false");
            });
          });
          ioGroup.appendChild(b);
        });
      } else if (!ioDirty) {
        selectedIoSched = curSched;
        ioGroup.querySelectorAll("[data-io-sched]").forEach((b) => {
          const want = b.getAttribute("data-io-sched") === curSched ? "true" : "false";
          if (b.getAttribute("aria-pressed") !== want) b.setAttribute("aria-pressed", want);
        });
      }
    }
    if (!ioDirty) {
      const selRa = byId("sel-io-ra");
      const selNr = byId("sel-io-nr");
      if (selRa && document.activeElement !== selRa && [...selRa.options].some((o) => o.value === ioRaVal)) selRa.value = ioRaVal;
      if (selNr && document.activeElement !== selNr && [...selNr.options].some((o) => o.value === ioNrVal)) selNr.value = ioNrVal;
    }

    const atgcAvail = s.f2fs_atgc_avail === "1";
    const swAtgc = byId("sw-atgc");
    const rngAtgcW = byId("rng-atgc-w");
    const btnAtgcApply = byId("btn-atgc-apply");
    const tipDis = t("compatDisabledToast");
    setControlDisabled(swAtgc, !atgcAvail, !atgcAvail ? tipDis : "");
    setControlDisabled(rngAtgcW, !atgcAvail, !atgcAvail ? tipDis : "");
    setControlDisabled(btnAtgcApply, !atgcAvail, !atgcAvail ? tipDis : "");
    if (atgcAvail) {
      setSwitchState("sw-atgc", resolveLocked("atgc_en", s.atgc_en || "0") === "1");
      if (!atgcDirty) {
        const wVal = String(Math.max(0, Math.min(100, parseInt(resolveLocked("atgc_w", s.atgc_w || "60"), 10) || 60)));
        if (rngAtgcW && document.activeElement !== rngAtgcW) rngAtgcW.value = wVal;
        setText(byId("num-atgc-w"), wVal);
      }
    } else {
      setSwitchState("sw-atgc", false);
    }

    const chgStopBadge = byId("val-chgstop-badge");
    setText(chgStopBadge, s.chgstop ? s.chgstop + "%" : t("stateOff"));
    if (chgStopBadge) chgStopBadge.setAttribute("data-tone", s.chgstop ? "ok" : "neutral");

    // ufshcd.c clears wb_on during idle clock downscaling, so honor saved boot intent.
    const wbLock = resolveLocked("wb_on", s.wb_on);
    const effBootWb = resolveLocked("boot_wb", s.boot_wb);
    const wbIdlePaused = wbLock === "0" && !controlLocks.has("wb_on") && effBootWb === "1";
    setSwitchState("sw-wb", wbLock === "1" || wbIdlePaused);
    const availNum = parseNumAuto(s.wb_avail);
    const curNum = parseNumAuto(s.wb_cur);
    const availPct = !Number.isNaN(availNum) ? Math.min(100, availNum * 10) + "%" : "";
    const availBuf = !Number.isNaN(availNum) ? availNum + " (" + availPct + ")" : "--";
    const curText = !Number.isNaN(curNum) ? String(curNum) : "--";
    const lifeText = s.wb_life ? formatWbHex(s.wb_life) : "--";
    const idleTag = wbIdlePaused ? " (idle)" : s.wb_on === "" && hasBridge() ? " (N/A)" : "";
    setText(byId("val-ufs-meta"), t("availShort") + ": " + availBuf + idleTag + " | Cur: " + curText + " | Life: " + lifeText);

    const effBattProf = resolveLocked("batt_profile", s.batt_profile !== undefined && s.batt_profile !== "" ? s.batt_profile : "1");
    (staticLists.battProfBtns || []).forEach((btn) => {
      const want = btn.getAttribute("data-batt-prof") === effBattProf ? "true" : "false";
      if (btn.getAttribute("aria-pressed") !== want) btn.setAttribute("aria-pressed", want);
    });
    const effBattCap = resolveLocked("batt_cap_mah", s.batt_cap_mah !== undefined && s.batt_cap_mah !== "" ? s.batt_cap_mah : "0");
    const profMah = effBattProf === "0" ? "5160" : effBattProf === "2" ? "6500" : "6000";
    const capNum = parseInt(effBattCap, 10) || 0;
    setText(byId("badge-batt-prof"), profMah + " mAh | " + (capNum > 0 ? capNum + " mAh" : "Auto"));
    if (!battCapDirty && effBattCap !== lastSyncedBattCap) {
      const inpCap = byId("inp-batt-cap");
      if (inpCap && document.activeElement !== inpCap) inpCap.value = String(capNum);
      lastSyncedBattCap = effBattCap;
    }

    const bootBadge = byId("badge-boot-state");
    setText(bootBadge, s.boot_conf === "1" ? t("bootConfigured") : t("bootEmpty"));
    if (bootBadge) bootBadge.setAttribute("data-tone", s.boot_conf === "1" ? "ok" : "neutral");
    setSwitchState("sw-autosave", autoSaveBoot);

    const activeZram = extractBracketed(s.zram_algo);
    const dispZram = resolveLocked("zram_algo", activeZram);
    (staticLists.zramBtns || []).forEach((btn) => {
      const z = btn.getAttribute("data-zram");
      const want = z === dispZram ? "true" : "false";
      if (btn.getAttribute("aria-pressed") !== want) btn.setAttribute("aria-pressed", want);
    });
    const vmSwap = s.vm_swap || "100";
    const vmPc = s.vm_pc || "0";
    const vmTtl = s.mglru_ttl || "0";
    const queuedZram = s.boot_zram && s.boot_zram !== dispZram && /^(lz4|zstd|lzo|lzo-rle)$/.test(s.boot_zram) ? s.boot_zram : "";
    setText(byId("val-mem-badge"), (queuedZram ? dispZram + " -> " + queuedZram + " (" + t("zramRebootWord") + ")" : (dispZram || "lz4")) + " | swap " + vmSwap);
    if (!memDirty) {
      const rngSw = byId("rng-swappiness");
      const numSw = byId("num-swappiness");
      if (rngSw && document.activeElement !== rngSw && rngSw.value !== vmSwap) rngSw.value = vmSwap;
      setText(numSw, vmSwap);
      const rngTtl = byId("rng-mglru-ttl");
      const numTtl = byId("num-mglru-ttl");
      if (rngTtl && document.activeElement !== rngTtl && rngTtl.value !== vmTtl) rngTtl.value = vmTtl;
      setText(numTtl, vmTtl + "ms");
      lastSyncedPc = vmPc;
      (staticLists.pcBtns || []).forEach((btn) => {
        const want = btn.getAttribute("data-pc") === vmPc ? "true" : "false";
        if (btn.getAttribute("aria-pressed") !== want) btn.setAttribute("aria-pressed", want);
      });
    }

    setSwitchState("sw-hbm", isHbmOn(resolveLocked("hbm", s.hbm)));
    setSwitchState("sw-dt2w", resolveLocked("dt2w", s.dt2w) === "1");

    const vibNodePresent = isFeatAvail(s, "vib_avail") && Boolean(s._vib_node || !hasBridge());
    const rngVib = byId("rng-vib");
    const btnVib = byId("btn-vib-apply");
    setControlDisabled(rngVib, !vibNodePresent, !vibNodePresent ? t("compatDisabledToast") : "");
    setControlDisabled(btnVib, !vibNodePresent, !vibNodePresent ? t("compatDisabledToast") : "");
    if (vibNodePresent && s.vib_mv !== undefined && s.vib_mv !== "") {
      const vibParsed = parseInt(resolveLocked("vib_mv", s.vib_mv), 10);
      if (vibParsed > 0) {
        const vibVal = String(Math.max(1504, Math.min(3544, vibParsed)));
        setText(byId("val-vib-badge"), vibVal + " mV");
        if (!vibDirty) {
          if (rngVib && document.activeElement !== rngVib) rngVib.value = vibVal;
          setText(byId("num-vib"), vibVal);
        }
      } else {
        setText(byId("val-vib-badge"), "Auto");
      }
    } else {
      setText(byId("val-vib-badge"), vibNodePresent ? "-- mV" : "N/A");
    }

    const bgVal = s.bg_block !== undefined ? String(resolveLocked("bg_block", s.bg_block)) : "";
    if (!bgBlockDirty && bgVal !== lastSyncedBgBlock) {
      const inpBg = byId("inp-bg-block");
      if (inpBg && document.activeElement !== inpBg) inpBg.value = bgVal;
      lastSyncedBgBlock = bgVal;
    }

    const effKgslZero = resolveLocked("kgsl_zero", s.kgsl_zero !== undefined && s.kgsl_zero !== "" ? s.kgsl_zero : "0");
    const effFsync = resolveLocked("file_sync", s.file_sync !== undefined && s.file_sync !== "" ? s.file_sync : "1");
    setSwitchState("sw-kgsl-zero", effKgslZero === "1");
    setSwitchState("sw-fsync", effFsync !== "0");
    const advBadge = byId("badge-adv-state");
    const advCustom = effKgslZero === "1" || effFsync === "0";
    setText(advBadge, advCustom ? t("clkModeManual") : t("clkModeAuto"));
    if (advBadge) advBadge.setAttribute("data-tone", advCustom ? "warn" : "neutral");

    const kcalText = s.kcal || "256/256/256";
    setText(byId("val-kcal-badge"), kcalText);
    if (!kcalDirty && kcalText !== lastSyncedKcal) {
      const rgb = kcalText.split("/").map((v) => parseInt(v, 10));
      if (rgb.length === 3 && rgb.every((v) => !Number.isNaN(v))) {
        syncRgbInputs(rgb[0], rgb[1], rgb[2], true);
        lastSyncedKcal = kcalText;
      }
    }
    const hsicText = s.kcal_hsic || "0/255/255/255";
    if (!hsicDirty && hsicText !== lastSyncedHsic) {
      const hs = hsicText.split("/").map((v) => parseInt(v, 10));
      if (hs.length === 4 && hs.every((v) => !Number.isNaN(v))) {
        [["hue", hs[0], 0, 1536], ["sat", hs[1], 128, 383], ["val", hs[2], 128, 383], ["cont", hs[3], 128, 383]].forEach(([k, val, mn, mx]) => {
          const rng = byId("rng-kcal-" + k);
          const num = byId("num-kcal-" + k);
          const c = Math.max(mn, Math.min(mx, val));
          if (rng && document.activeElement !== rng) rng.value = String(c);
          setText(num, String(rng ? rng.value : c));
        });
        lastSyncedHsic = hsicText;
      }
    }
    renderUpdatesStatusCards(s);
  }

  function syncRgbInputs(r, g, b, onlyIfUnchanged) {
    const map = [
      ["r", r],
      ["g", g],
      ["b", b],
    ];
    map.forEach(([ch, val]) => {
      const clamped = Math.max(35, Math.min(256, val));
      const rng = byId("rng-kcal-" + ch);
      const num = byId("num-kcal-" + ch);
      if (rng && (!onlyIfUnchanged || document.activeElement !== rng)) {
        rng.value = String(clamped);
      }
      setText(num, String(rng ? rng.value : clamped));
    });
  }

  function getPreviewSample() {
    previewTick += 1;
    const wave = Math.sin(previewTick * 0.55);
    const wave2 = Math.cos(previewTick * 0.35);
    const s = Object.assign({}, PREVIEW_MOCK);
    s.cpuPct = Math.max(6, Math.min(96, Math.round(18 + wave * 9 + (previewTick % 3) * 3))) + "%";
    s.cpu7 = String(Math.round(2150000 + wave * 350000));
    s.cpu_temp = String(Math.round(40500 + wave2 * 1400));
    s.gpu_clk = String(Math.round(310000000 + Math.abs(wave2) * 140000000));
    s.gpu_busy = Math.round(15 + Math.abs(wave) * 18) + "%";
    s.gpu_temp = String(Math.round(38000 + wave * 1200));
    s.bat_curr = String(Math.round(-440000 - Math.abs(wave) * 120000));
    return s;
  }

  async function refreshTelemetry(force = false) {
    if (!hasBridge()) {
      if (liveHistory.cpu.length === 0) {
        for (let i = 0; i < 12; i += 1) {
          currentState = getPreviewSample();
          recordTelemetryCharts(currentState);
        }
      }
      currentState = getPreviewSample();
      renderState(currentState);
      return;
    }
    // Escape a stuck poll if the Android WebView drops a callback.
    // Lepas poll macet jika WebView Android menjatuhkan callback.
    if (!force && ((pollInFlight && Date.now() - pollStartedAt < 10000) || activeCmdCount > 0)) return;
    if (!force && (benchState.cpu.running || benchState.gpu.running)) return;
    pollInFlight = true;
    pollStartedAt = Date.now();
    const reqEpoch = mutationEpoch;
    try {
      if (!staticMeta) {
        const sRes = await execShell(STATIC_CMD);
        if (sRes.errno === 0 && sRes.stdout) {
          staticMeta = parseKv(sRes.stdout);
        } else {
          staticMeta = {};
        }
      }
      const netPanel = byId("panel-network");
      const netVisible = netPanel && !netPanel.hidden;
      const includeNet = Boolean(netVisible || !currentState.iface);
      const res = await execShell(buildPollCmd(includeNet));
      if (reqEpoch !== mutationEpoch) return;
      if (res.errno === 0 && res.stdout) {
        const parsed = parseKv(res.stdout);
        if (parsed._ufs_dir && !staticMeta._ufs_dir) staticMeta._ufs_dir = parsed._ufs_dir;
        if (parsed.hbm !== undefined && parsed.hbm !== "") {
          parsed.hbm = isHbmOn(parsed.hbm) ? "1" : "0";
        }
        const merged = Object.assign({}, currentState, staticMeta, parsed);
        merged.cpuPct = computeCpuPct(merged.stat0);
        currentState = merged;
        renderState(currentState);
      }
    } catch (_) {
      // Keep UI alive if a sysfs read or bridge call throws.
    } finally {
      pollInFlight = false;
    }
  }

  function parseSortedFreqs(raw, isGpuHz) {
    if (!raw) return [];
    const seen = new Set();
    const out = [];
    String(raw)
      .trim()
      .split(/\s+/)
      .forEach((tok) => {
        const n = parseInt(tok, 10);
        if (!n || n <= 0) return;
        const val = isGpuHz ? Math.floor(n / 1000000) : n;
        if (!seen.has(val)) {
          seen.add(val);
          out.push(val);
        }
      });
    out.sort((a, b) => a - b);
    return out;
  }

  function nearestFreqInList(target, list) {
    if (!list.length) return target;
    let best = list[0];
    let diff = Math.abs(best - target);
    for (let i = 1; i < list.length; i += 1) {
      const d = Math.abs(list[i] - target);
      if (d < diff) {
        diff = d;
        best = list[i];
      }
    }
    return best;
  }

  function syncClusterSelectPair(idPrefix, list, curMin, curMax, hwMin, hwMax, unitMhz) {
    const selMin = document.getElementById("sel-clk-" + idPrefix + "-min");
    const selMax = document.getElementById("sel-clk-" + idPrefix + "-max");
    const readout = document.getElementById("val-clk-" + idPrefix);
    const minText = unitMhz ? String(curMin) : khzToMhz(curMin);
    const maxText = unitMhz ? String(curMax) : khzToMhz(curMax);
    if (readout) readout.textContent = minText + " - " + maxText + " MHz";
    if (!selMin || !selMax || list.length === 0) return false;

    const sig = list.join(",");
    if (selMin.dataset.opts !== sig) {
      selMin.textContent = "";
      selMax.textContent = "";
      list.forEach((val) => {
        const lbl = (unitMhz ? val : Math.round(val / 1000)) + " MHz";
        const o1 = document.createElement("option");
        o1.value = String(val);
        o1.textContent = lbl;
        const o2 = document.createElement("option");
        o2.value = String(val);
        o2.textContent = lbl;
        selMin.appendChild(o1);
        selMax.appendChild(o2);
      });
      selMin.dataset.opts = sig;
      selMax.dataset.opts = sig;
    }

    if (!clocksDirty) {
      selMin.value = String(nearestFreqInList(curMin, list));
      selMax.value = String(nearestFreqInList(curMax, list));
    }
    return curMin !== hwMin || curMax !== hwMax;
  }

  function renderClusterClockControls(s) {
    let anyManual = false;
    const cpuConfigs = [
      { id: "cpu0", availKey: "cpu0_avail", minKey: "cpu0_min", maxKey: "cpu0_max", hwMinKey: "cpu0_hw_min", hwMaxKey: "cpu0_hw_max", fallbackAvail: PREVIEW_MOCK.cpu0_avail },
      { id: "cpu4", availKey: "cpu4_avail", minKey: "cpu4_min", maxKey: "cpu4_max", hwMinKey: "cpu4_hw_min", hwMaxKey: "cpu4_hw_max", fallbackAvail: PREVIEW_MOCK.cpu4_avail },
      { id: "cpu7", availKey: "cpu7_avail", minKey: "cpu7_min", maxKey: "cpu7_max", hwMinKey: "cpu7_hw_min", hwMaxKey: "cpu7_hw_max", fallbackAvail: PREVIEW_MOCK.cpu7_avail },
    ];
    cpuConfigs.forEach((cfg) => {
      const list = parseSortedFreqs(s[cfg.availKey] || (!hasBridge() ? cfg.fallbackAvail : ""), false);
      if (!list.length) return;
      const hwMin = parseInt(s[cfg.hwMinKey], 10) || list[0];
      const hwMax = parseInt(s[cfg.hwMaxKey], 10) || list[list.length - 1];
      const curMin = parseInt(s[cfg.minKey], 10) || hwMin;
      const curMax = parseInt(s[cfg.maxKey], 10) || hwMax;
      if (syncClusterSelectPair(cfg.id, list, curMin, curMax, hwMin, hwMax, false)) anyManual = true;
    });

    const gpuList = parseSortedFreqs(s.gpu_avail || (!hasBridge() ? PREVIEW_MOCK.gpu_avail : ""), true);
    if (gpuList.length) {
      const gHwMin = gpuList[0];
      const gHwMax = gpuList[gpuList.length - 1];
      const gDesc = [...gpuList].reverse();
      const plIdx = parseInt(s.gpu_max_pl, 10);
      const capPl = !Number.isNaN(plIdx) && gDesc[plIdx] ? gDesc[plIdx] : gHwMax;
      const capTherm = parseInt(s.gpu_max_mhz, 10) || gHwMax;
      const gCurMin = parseInt(s.gpu_min_mhz, 10) || gHwMin;
      const gCurMax = Math.min(capPl, capTherm);
      s._gpuEffMin = gCurMin;
      s._gpuEffMax = gCurMax;
      s._gpuHwMin = gHwMin;
      s._gpuHwMax = gHwMax;
      if (syncClusterSelectPair("gpu", gpuList, gCurMin, gCurMax, gHwMin, gHwMax, true)) anyManual = true;
    }
    return anyManual;
  }

  function buildBootConfLines(s) {
    let prof = "";
    if (s.fas_prof === "2") prof = "performance";
    else if (s.fas_prof === "0") prof = "battery";
    else if (s.fas_prof === "1") prof = "balanced";

    const lines = [];
    if (prof) lines.push("PROFILE=" + prof);
    if (s.fas === "0" || s.fas === "1") lines.push("FAS=" + s.fas);
    lines.push("GAME=" + (s.game_ov === "2" || s.game_gm === "1" ? "1" : "0"));
    ["cpu0", "cpu4", "cpu7"].forEach((id) => {
      const mn = parseInt(s[id + "_min"], 10);
      const mx = parseInt(s[id + "_max"], 10);
      const hmn = parseInt(s[id + "_hw_min"], 10);
      const hmx = parseInt(s[id + "_hw_max"], 10);
      if (mn > 0 && mx >= mn && (!hmn || !hmx || mn !== hmn || mx !== hmx)) {
        const up = id.toUpperCase();
        lines.push(up + "_MIN=" + mn);
        lines.push(up + "_MAX=" + mx);
      }
    });
    if (s._gpuEffMin > 0 && s._gpuEffMax >= s._gpuEffMin && (s._gpuEffMin !== s._gpuHwMin || s._gpuEffMax !== s._gpuHwMax)) {
      lines.push("GPU_MIN=" + s._gpuEffMin);
      lines.push("GPU_MAX=" + s._gpuEffMax);
    }
    if (s.tcp_cc && /^[a-zA-Z0-9_-]+$/.test(s.tcp_cc)) lines.push("TCP_CC=" + s.tcp_cc);
    if (s.qdisc_def && /^(fq_codel|cake|fq)$/.test(s.qdisc_def)) lines.push("QDISC=" + s.qdisc_def);
    if (s.fc === "0" || s.fc === "1") lines.push("FORCE_FC=" + s.fc);
    if (s.chgstop && /^(?:[5-9][0-9]|100)$/.test(s.chgstop)) lines.push("CHG_STOP=" + s.chgstop);
    const effBootWb = resolveLocked("boot_wb", s.boot_wb);
    if (effBootWb === "0" || effBootWb === "1") lines.push("UFS_WB=" + effBootWb);
    else if (s.wb_on === "0" || s.wb_on === "1") lines.push("UFS_WB=" + s.wb_on);
    if (s.hbm !== undefined && s.hbm !== "") lines.push("HBM=" + (isHbmOn(s.hbm) ? "1" : "0"));
    if (s.dt2w === "0" || s.dt2w === "1") lines.push("DT2W=" + s.dt2w);
    const activeZram = extractBracketed(s.zram_algo);
    const bootZram = s.boot_zram && /^(lz4|zstd|lzo|lzo-rle)$/.test(s.boot_zram) ? s.boot_zram : "";
    if (bootZram && bootZram !== activeZram) lines.push("ZRAM_ALGO=" + bootZram);
    else if (activeZram && /^(lz4|zstd|lzo|lzo-rle)$/.test(activeZram)) lines.push("ZRAM_ALGO=" + activeZram);
    if (s.vm_swap !== undefined && /^\d{1,3}$/.test(s.vm_swap)) lines.push("SWAPPINESS=" + s.vm_swap);
    if (s.vm_pc !== undefined && /^[0-3]$/.test(s.vm_pc)) lines.push("PAGE_CLUSTER=" + s.vm_pc);
    if (s.mglru_ttl !== undefined && /^\d{1,5}$/.test(s.mglru_ttl)) lines.push("MGLRU_TTL=" + s.mglru_ttl);
    if (s.kcal && /^\d{1,3}\/\d{1,3}\/\d{1,3}$/.test(s.kcal)) lines.push("KCAL_RGB=" + s.kcal);
    if (s.kcal_hsic && /^\d{1,4}\/\d{1,3}\/\d{1,3}\/\d{1,3}$/.test(s.kcal_hsic)) lines.push("KCAL_HSIC=" + s.kcal_hsic);
    if (s.batt_profile === "0" || s.batt_profile === "1" || s.batt_profile === "2") lines.push("BATT_PROFILE=" + s.batt_profile);
    if (s.batt_cap_mah !== undefined && /^\d{1,5}$/.test(s.batt_cap_mah)) {
      const cap = parseInt(s.batt_cap_mah, 10);
      if (cap === 0 || (cap >= 2000 && cap <= 10000)) lines.push("BATT_CAP_MAH=" + cap);
    }
    if (s.kgsl_zero === "0" || s.kgsl_zero === "1") lines.push("KGSL_SKIP_ZERO=" + s.kgsl_zero);
    if (s.file_sync === "0" || s.file_sync === "1") lines.push("FILE_SYNC=" + s.file_sync);
    if (s.bg_block !== undefined) {
      const cleanBg = String(s.bg_block).trim();
      if (!cleanBg) lines.push("BG_BLOCKLIST=__EMPTY__");
      else if (cleanBg.length <= 255 && /^[a-zA-Z0-9._,-]+$/.test(cleanBg)) lines.push("BG_BLOCKLIST=" + cleanBg);
    }
    const ioSchedActive = extractBracketed(s.io_sched || "");
    if (ioSchedActive && /^[a-zA-Z0-9_-]+$/.test(ioSchedActive)) lines.push("IO_SCHED=" + ioSchedActive);
    if (s.io_ra && /^\d{2,4}$/.test(String(s.io_ra))) lines.push("IO_RA_KB=" + s.io_ra);
    if (s.io_nr && /^\d{2,4}$/.test(String(s.io_nr))) lines.push("IO_NR_REQ=" + s.io_nr);
    if (s.vib_mv && /^\d{4}$/.test(String(s.vib_mv))) lines.push("VIB_VMAX_MV=" + s.vib_mv);
    if (s.fas_ms !== undefined && /^\d{1,3}$/.test(String(s.fas_ms))) lines.push("FAS_BOOST_MS=" + s.fas_ms);
    if (s.fas_bp !== undefined && s.fas_bp !== "") {
      const bpUp = String(s.fas_bp).toUpperCase();
      if (bpUp === "Y" || bpUp === "1") lines.push("FAS_BIG_PRIME=1");
      else if (bpUp === "N" || bpUp === "0") lines.push("FAS_BIG_PRIME=0");
    }
    if (s.f2fs_atgc_avail === "1") {
      if (s.atgc_en === "0" || s.atgc_en === "1") lines.push("F2FS_ATGC_EN=" + s.atgc_en);
      if (s.atgc_w !== undefined && /^\d{1,3}$/.test(String(s.atgc_w))) lines.push("F2FS_ATGC_W=" + s.atgc_w);
    }
    return lines.join("\\n");
  }

  async function saveBootConfig(silent) {
    if (!hasBridge()) {
      if (!silent) showToast(t("readonlyMsg"), "error");
      return;
    }
    const content = buildBootConfLines(currentState);
    const cmd = "mkdir -p /data/adb && printf '" + content + "\\n' > /data/adb/e404_boot.conf && chmod 0644 /data/adb/e404_boot.conf";
    const res = await execShell(cmd);
    if (res.errno === 0) {
      currentState.boot_conf = "1";
      renderState(currentState, true);
      if (!silent) showToast(t("bootSavedMsg"), "ok");
    } else if (!silent) {
      showToast(res.stderr || t("cmdFailed"), "error");
    }
  }

  async function clearBootConfig() {
    if (!hasBridge()) {
      showToast(t("readonlyMsg"), "error");
      return;
    }
    const res = await execShell("rm -f /data/adb/e404_boot.conf");
    if (res.errno === 0) {
      currentState.boot_conf = "0";
      currentState.boot_wb = "";
      controlLocks.delete("boot_wb");
      renderState(currentState, true);
      showToast(t("bootClearedMsg"), "ok");
    } else {
      showToast(res.stderr || t("cmdFailed"), "error");
    }
  }

  function scheduleAutoBootSave() {
    if (bootSaveTimer) clearTimeout(bootSaveTimer);
    bootSaveTimer = setTimeout(() => {
      bootSaveTimer = null;
      saveBootConfig(true);
    }, 300);
  }

  // Coalesce post-write telemetry polls outside cmdChain so rapid taps never wait on polls.
  function scheduleTelemetrySync(delayMs = 80) {
    if (syncTimer) clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      syncTimer = null;
      if (activeCmdCount > 0) {
        scheduleTelemetrySync(60);
        return;
      }
      refreshTelemetry(true);
    }, delayMs);
  }

  function runE404Command(args, label, lockSpec, opts) {
    if (!hasBridge()) {
      renderState(currentState);
      showToast(t("readonlyMsg"), "error");
      return Promise.resolve();
    }
    const timeoutMs = (opts && opts.timeoutMs) || 6000;
    const onDone = opts && typeof opts.onDone === "function" ? opts.onDone : null;
    const skipRefresh = Boolean(opts && opts.skipRefresh);
    const skipAutoSave = Boolean(opts && opts.skipAutoSave);
    const statePatch = opts && opts.statePatch && typeof opts.statePatch === "object" ? opts.statePatch : null;
    mutationEpoch += 1;
    const myEpoch = mutationEpoch;
    if (lockSpec && lockSpec.key) {
      lockControl(lockSpec.key, lockSpec.value);
    }
    const task = async () => {
      activeCmdCount += 1;
      try {
        const cmd = E404_FIND_SHELL + "\n" + '[ -n "$E404_BIN" ] || { echo "e404 binary missing" >&2; exit 1; }\n' + '"$E404_BIN" ' + args;
        const res = await execShell(cmd, timeoutMs);
        const out = (res.stdout || res.stderr || "").trim();
        if (onDone) onDone(res);
        if (res.errno === 0) {
          if (statePatch) Object.assign(currentState, statePatch);
          const prettyOut = out.replace(/TCP Congestion:\s*bbr\b/gi, "TCP Congestion: BBRv3");
          showToast(prettyOut || label + ": " + t("appliedMsg"), "ok");
          if (autoSaveBoot && !skipAutoSave) scheduleAutoBootSave();
          if (myEpoch === mutationEpoch && !skipRefresh) scheduleTelemetrySync(80);
        } else if (res.errno === 2) {
          if (lockSpec && lockSpec.key) controlLocks.delete(lockSpec.key);
          showToast(out || label + ": " + t("zramQueuedMsg"), "ok");
          if (!skipRefresh) scheduleTelemetrySync(40);
        } else {
          if (lockSpec && lockSpec.key) controlLocks.delete(lockSpec.key);
          showToast(out || t("cmdFailed"), "error");
          if (!skipRefresh) scheduleTelemetrySync(0);
        }
      } finally {
        activeCmdCount = Math.max(0, activeCmdCount - 1);
      }
    };
    cmdChain = cmdChain.then(task, task);
    return cmdChain;
  }

  /* CPU & GPU Throttling Benchmark Engines */
  const CPU_WORKER_SRC = [
    "let active = true;",
    "self.onmessage = (e) => { if (e.data === 'stop') active = false; };",
    "function runSlice() {",
    "  if (!active) return;",
    "  let x = 0x12345678, y = 1.00013;",
    "  for (let i = 0; i < 200000; i++) {",
    "    x = (Math.imul(x ^ i, 2654435761) + (x >>> 13)) | 0;",
    "    y = y * 1.0000001 + (x & 7) * 0.00001;",
    "    if (y > 1e6) y = 1.00013;",
    "  }",
    "  self.postMessage(200000);",
    "  if (active) setTimeout(runSlice, 0);",
    "}",
    "runSlice();",
  ].join("\n");

  function getBenchStatusBadgeText(st) {
    if (st === "running") return t("benchStatusRunning");
    if (st === "completed") return t("benchStatusDone");
    if (st === "stopped") return t("benchStatusStopped");
    if (st === "error") return t("benchStatusError");
    return t("benchStatusIdle");
  }

  function updateCpuBenchUI() {
    syncHeroVideo();
    const b = benchState.cpu;
    const badge = document.getElementById("badge-cpu-bench");
    const toggleBtn = document.getElementById("btn-cpu-bench-toggle");
    if (badge) {
      badge.textContent = b.running
        ? getBenchStatusBadgeText("running") + " (" + b.elapsed + (b.duration > 0 ? "/" + b.duration : "") + "s)"
        : getBenchStatusBadgeText(b.status);
      badge.setAttribute("data-tone", b.running ? "ok" : b.status === "completed" ? "ok" : "neutral");
    }
    if (toggleBtn) {
      toggleBtn.textContent = b.running ? t("stopCpuBench") : t("startCpuBench");
      toggleBtn.className = b.running ? "ios-btn ios-btn-danger" : "ios-btn ios-btn-primary";
    }

    drawThrottleChart("svg-bench-cpu", b.samples);
    document.getElementById("meta-bench-cpu-start").textContent = "0s";
    document.getElementById("meta-bench-cpu-end").textContent = b.elapsed + "s";

    const logEl = document.getElementById("cpu-bench-text");
    if (b.samples.length === 0) {
      document.getElementById("val-cpu-bench-pct").textContent = "--%";
      document.getElementById("val-cpu-bench-max").textContent = "--";
      document.getElementById("val-cpu-bench-avg").textContent = "--";
      document.getElementById("val-cpu-bench-min").textContent = "--";
      document.getElementById("val-cpu-bench-stat").textContent = "--";
      logEl.textContent = t("cpuBenchIdleText");
      return;
    }

    const vals = b.samples.map((s) => s.val);
    const maxV = Math.max(...vals);
    const minV = Math.min(...vals);
    const avgV = vals.reduce((a, c) => a + c, 0) / vals.length;
    const curPct = Math.round((vals[vals.length - 1] / maxV) * 100);
    const avgPct = Math.round((avgV / maxV) * 100);
    const dropPct = Math.max(0, 100 - avgPct);
    const last = b.samples[b.samples.length - 1];

    document.getElementById("val-cpu-bench-pct").textContent = curPct + "%";
    document.getElementById("val-cpu-bench-max").textContent = maxV.toFixed(1) + " MOps/s";
    document.getElementById("val-cpu-bench-avg").textContent = avgV.toFixed(1) + " MOps/s (" + avgPct + "%)";
    document.getElementById("val-cpu-bench-min").textContent = minV.toFixed(1) + " MOps/s";
    document.getElementById("val-cpu-bench-stat").textContent =
      "-" + dropPct + "% | " + (last.mhz || "--") + " MHz" + (b.peakTemp > 0 ? " | " + b.peakTemp.toFixed(1) + " C" : "");

    const summaryHead =
      t("benchSummaryHead") +
      ": " +
      getBenchStatusBadgeText(b.status) +
      " | " +
      b.elapsed +
      "s | " +
      avgPct +
      "% " +
      t("benchAvgWord") +
      " (" +
      t("benchDropWord") +
      " " +
      dropPct +
      "%) | " +
      t("benchPeakWord") +
      " " +
      (b.peakClock || "--") +
      " MHz";
    logEl.textContent = summaryHead + "\n" + b.logs.slice(-6).join("\n");
  }

  function stopCpuBench(statusReason) {
    const b = benchState.cpu;
    if (!b.running && statusReason !== "reset") return;
    b.running = false;
    if (b.tickTimer) {
      clearInterval(b.tickTimer);
      b.tickTimer = null;
    }
    if (b.fallbackTimer) {
      clearTimeout(b.fallbackTimer);
      b.fallbackTimer = null;
    }
    b.workers.forEach((w) => {
      try {
        w.postMessage("stop");
        w.terminate();
      } catch (_) {}
    });
    b.workers = [];
    b.workerUrls.forEach((u) => {
      try {
        URL.revokeObjectURL(u);
      } catch (_) {}
    });
    b.workerUrls = [];
    if (statusReason === "reset") {
      b.samples = [];
      b.logs = [];
      b.elapsed = 0;
      b.peakClock = 0;
      b.peakTemp = 0;
      b.status = "idle";
    } else {
      b.status = statusReason || "stopped";
    }
    updateCpuBenchUI();
  }

  function startCpuBench() {
    if (benchState.gpu.running) stopGpuBench("stopped");
    const b = benchState.cpu;
    stopCpuBench("reset");

    const threads = Math.max(1, Math.min(8, parseInt(document.getElementById("sel-cpu-threads").value, 10) || 8));
    b.duration = Math.max(0, parseInt(document.getElementById("sel-cpu-dur").value, 10) || 0);
    b.running = true;
    b.status = "running";
    b.opsTotal = 0;
    b.lastOpsSnapshot = 0;
    b.lastTickTime = performance.now();

    let workerOk = false;
    try {
      const blob = new Blob([CPU_WORKER_SRC], { type: "application/javascript" });
      for (let i = 0; i < threads; i += 1) {
        const url = URL.createObjectURL(blob);
        const w = new Worker(url);
        w.onmessage = (ev) => {
          b.opsTotal += Number(ev.data) || 0;
        };
        w.onerror = () => {};
        b.workers.push(w);
        b.workerUrls.push(url);
      }
      workerOk = b.workers.length > 0;
    } catch (_) {
      workerOk = false;
    }

    if (!workerOk) {
      const runFallback = () => {
        if (!b.running) return;
        let x = 0x12345678;
        const start = performance.now();
        let ops = 0;
        while (performance.now() - start < 8) {
          for (let i = 0; i < 40000; i += 1) {
            x = (Math.imul(x ^ i, 2654435761) + (x >>> 13)) | 0;
          }
          ops += 40000;
        }
        b.opsTotal += ops + (x & 0);
        b.fallbackTimer = setTimeout(runFallback, 2);
      };
      runFallback();
    }

    b.tickTimer = setInterval(async () => {
      if (!b.running) return;
      const now = performance.now();
      const dt = Math.max(0.2, (now - b.lastTickTime) / 1000);
      const deltaOps = Math.max(0, b.opsTotal - b.lastOpsSnapshot);
      b.lastOpsSnapshot = b.opsTotal;
      b.lastTickTime = now;
      b.elapsed += 1;

      if (hasBridge()) await refreshTelemetry();
      const primeMhz = parseInt(currentState.cpu7, 10) ? Math.round(parseInt(currentState.cpu7, 10) / 1000) : 0;
      const cTemp = formatTempC(currentState.cpu_temp) || 0;
      if (primeMhz > b.peakClock) b.peakClock = primeMhz;
      if (cTemp > b.peakTemp) b.peakTemp = cTemp;

      const mops = Math.max(0.1, Number((deltaOps / dt / 1000000).toFixed(1)));
      b.samples.push({ sec: b.elapsed, val: mops, mhz: primeMhz, temp: cTemp });
      if (b.samples.length > 180) b.samples.shift();

      const peak = Math.max(...b.samples.map((s) => s.val));
      const pct = Math.round((mops / peak) * 100);
      b.logs.push(
        String(b.elapsed).padStart(2, "0") +
          "s | " +
          mops.toFixed(1) +
          " MOps/s (" +
          pct +
          "%) | " +
          (primeMhz || "--") +
          " MHz" +
          (cTemp > 0 ? " | " + cTemp.toFixed(1) + "C" : "")
      );

      updateCpuBenchUI();
      if (b.duration > 0 && b.elapsed >= b.duration) {
        stopCpuBench("completed");
      }
    }, 1000);

    updateCpuBenchUI();
  }

  function initWebGlBench(canvas, heavy) {
    const gl = canvas.getContext("webgl2", { powerPreference: "high-performance", antialias: false }) ||
      canvas.getContext("webgl", { powerPreference: "high-performance", antialias: false });
    if (!gl) return null;

    const vsSrc = "attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }";
    const iters = heavy ? 56 : 26;
    const fsSrc = [
      "precision highp float;",
      "uniform float u_t;",
      "void main() {",
      "  vec2 uv = gl_FragCoord.xy / 256.0;",
      "  vec3 acc = vec3(0.0);",
      "  for (int i = 0; i < " + iters + "; i++) {",
      "    float fi = float(i) * 0.17 + u_t;",
      "    uv = vec2(sin(uv.x * 3.1 + fi) + cos(uv.y * 2.7), cos(uv.y * 3.3 - fi) - sin(uv.x * 2.3));",
      "    acc += abs(vec3(uv.x, uv.y, uv.x * uv.y)) * 0.02;",
      "  }",
      "  gl_FragColor = vec4(fract(acc), 1.0);",
      "}",
    ].join("\n");

    function compile(type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    }
    const vs = compile(gl.VERTEX_SHADER, vsSrc);
    const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return null;

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.useProgram(prog);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uTime = gl.getUniformLocation(prog, "u_t");
    return { mode: "webgl", gl, prog, buf, vs, fs, uTime, iters, pxPerPass: 256 * 256 };
  }

  function initGpuBench(canvas, heavy) {
    const glRes = initWebGlBench(canvas, heavy);
    if (glRes) return glRes;
    const fbCanvas = document.createElement("canvas");
    fbCanvas.width = 128;
    fbCanvas.height = 128;
    const ctx2d = fbCanvas.getContext("2d");
    if (!ctx2d) return null;
    const img = ctx2d.createImageData(128, 128);
    return { mode: "canvas2d", ctx2d, img, iters: heavy ? 8 : 4, pxPerPass: 128 * 128 };
  }

  function updateGpuBenchUI() {
    syncHeroVideo();
    const b = benchState.gpu;
    const badge = document.getElementById("badge-gpu-bench");
    const toggleBtn = document.getElementById("btn-gpu-bench-toggle");
    if (badge) {
      badge.textContent = b.running
        ? getBenchStatusBadgeText("running") + " (" + b.elapsed + (b.duration > 0 ? "/" + b.duration : "") + "s)"
        : getBenchStatusBadgeText(b.status);
      badge.setAttribute("data-tone", b.running ? "ok" : b.status === "completed" ? "ok" : b.status === "error" ? "warn" : "neutral");
    }
    if (toggleBtn) {
      toggleBtn.textContent = b.running ? t("stopGpuBench") : t("startGpuBench");
      toggleBtn.className = b.running ? "ios-btn ios-btn-danger" : "ios-btn ios-btn-primary";
    }

    drawThrottleChart("svg-bench-gpu", b.samples);
    document.getElementById("meta-bench-gpu-start").textContent = "0s";
    document.getElementById("meta-bench-gpu-end").textContent = b.elapsed + "s";

    const logEl = document.getElementById("gpu-bench-text");
    if (b.samples.length === 0) {
      document.getElementById("val-gpu-bench-pct").textContent = "--%";
      document.getElementById("val-gpu-bench-max").textContent = "--";
      document.getElementById("val-gpu-bench-avg").textContent = "--";
      document.getElementById("val-gpu-bench-min").textContent = "--";
      document.getElementById("val-gpu-bench-stat").textContent = "--";
      if (b.status === "error") logEl.textContent = t("gpuBenchNoGl");
      else logEl.textContent = t("gpuBenchIdleText");
      return;
    }

    const vals = b.samples.map((s) => s.val);
    const maxV = Math.max(...vals);
    const minV = Math.min(...vals);
    const avgV = vals.reduce((a, c) => a + c, 0) / vals.length;
    const curPct = Math.round((vals[vals.length - 1] / maxV) * 100);
    const avgPct = Math.round((avgV / maxV) * 100);
    const dropPct = Math.max(0, 100 - avgPct);
    const last = b.samples[b.samples.length - 1];

    document.getElementById("val-gpu-bench-pct").textContent = curPct + "%";
    document.getElementById("val-gpu-bench-max").textContent = maxV.toFixed(1) + " MPix/s";
    document.getElementById("val-gpu-bench-avg").textContent = avgV.toFixed(1) + " MPix/s (" + avgPct + "%)";
    document.getElementById("val-gpu-bench-min").textContent = minV.toFixed(1) + " MPix/s";
    document.getElementById("val-gpu-bench-stat").textContent =
      (last.mhz || "--") + " MHz | -" + dropPct + "%" + (b.peakTemp > 0 ? " | " + b.peakTemp.toFixed(1) + " C" : "");

    const summaryHead =
      t("benchSummaryHead") +
      ": " +
      getBenchStatusBadgeText(b.status) +
      " | " +
      b.elapsed +
      "s | " +
      avgPct +
      "% " +
      t("benchAvgWord") +
      " (" +
      t("benchDropWord") +
      " " +
      dropPct +
      "%) | " +
      t("benchPeakWord") +
      " " +
      (b.peakClock || "--") +
      " MHz | " +
      (b.backend || "WebGL");
    logEl.textContent = summaryHead + "\n" + b.logs.slice(-6).join("\n");
  }

  function stopGpuBench(statusReason) {
    const b = benchState.gpu;
    if (!b.running && statusReason !== "reset") return;
    b.running = false;
    if (b.rafId) {
      cancelAnimationFrame(b.rafId);
      b.rafId = 0;
    }
    if (b.tickTimer) {
      clearInterval(b.tickTimer);
      b.tickTimer = null;
    }
    if (b.glRes && b.glRes.mode === "webgl" && b.glRes.gl) {
      const { gl, prog, buf, vs, fs } = b.glRes;
      try {
        gl.deleteBuffer(buf);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        gl.deleteProgram(prog);
      } catch (_) {}
    }
    b.glRes = null;
    if (statusReason === "reset") {
      b.samples = [];
      b.logs = [];
      b.elapsed = 0;
      b.passes = 0;
      b.lastPasses = 0;
      b.pixels = 0;
      b.lastPixels = 0;
      b.backend = "WebGL";
      b.peakClock = 0;
      b.peakTemp = 0;
      b.status = "idle";
    } else {
      b.status = statusReason || "stopped";
    }
    updateGpuBenchUI();
  }

  function startGpuBench() {
    if (benchState.cpu.running) stopCpuBench("stopped");
    const b = benchState.gpu;
    stopGpuBench("reset");

    const canvas = document.getElementById("gl-bench-canvas");
    const heavy = document.getElementById("sel-gpu-load").value === "heavy";
    b.duration = Math.max(0, parseInt(document.getElementById("sel-gpu-dur").value, 10) || 0);
    const gpuRes = canvas ? initGpuBench(canvas, heavy) : null;

    b.running = true;
    b.status = "running";
    b.passes = 0;
    b.lastPasses = 0;
    b.pixels = 0;
    b.lastPixels = 0;
    b.lastTickTime = performance.now();
    b.glRes = gpuRes;

    if (!gpuRes) {
      b.running = false;
      b.status = "error";
      updateGpuBenchUI();
      showToast(t("gpuBenchNoGl"), "error");
      return;
    }

    b.backend = gpuRes.mode === "canvas2d" ? "Canvas2D" : "WebGL";
    const drawPassesPerFrame = heavy ? 4 : 2;
    const renderLoop = (tNow) => {
      if (!b.running || !b.glRes) return;
      if (b.glRes.mode === "webgl") {
        const { gl, uTime, pxPerPass } = b.glRes;
        gl.viewport(0, 0, 256, 256);
        for (let i = 0; i < drawPassesPerFrame; i += 1) {
          gl.uniform1f(uTime, (tNow * 0.001 + i * 0.13) % 100);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
        b.passes += drawPassesPerFrame;
        b.pixels += drawPassesPerFrame * pxPerPass;
      } else {
        const { ctx2d, img, iters, pxPerPass } = b.glRes;
        const data = img.data;
        const phase = (tNow * 0.002) % 100;
        for (let p = 0; p < drawPassesPerFrame; p += 1) {
          const shift = phase + p * 0.37;
          for (let y = 0, idx = 0; y < 128; y += 1) {
            for (let x = 0; x < 128; x += 1, idx += 4) {
              let v = Math.sin(x * 0.07 + shift) + Math.cos(y * 0.08 - shift);
              for (let k = 1; k < iters; k += 1) {
                v = Math.sin(v * 1.4 + shift + k * 0.19);
              }
              const c = ((v * 0.5 + 0.5) * 255) & 255;
              data[idx] = c;
              data[idx + 1] = (c * 3) & 255;
              data[idx + 2] = 255 - c;
              data[idx + 3] = 255;
            }
          }
          ctx2d.putImageData(img, 0, 0);
        }
        b.passes += drawPassesPerFrame;
        b.pixels += drawPassesPerFrame * pxPerPass;
      }
      b.rafId = requestAnimationFrame(renderLoop);
    };
    b.rafId = requestAnimationFrame(renderLoop);

    b.tickTimer = setInterval(async () => {
      if (!b.running) return;
      const now = performance.now();
      const dt = Math.max(0.2, (now - b.lastTickTime) / 1000);
      const deltaPixels = Math.max(0, b.pixels - b.lastPixels);
      b.lastPasses = b.passes;
      b.lastPixels = b.pixels;
      b.lastTickTime = now;
      b.elapsed += 1;

      if (hasBridge()) await refreshTelemetry();
      const gpuMhz = parseInt(currentState.gpu_clk, 10) ? Math.round(parseInt(currentState.gpu_clk, 10) / 1000000) : 0;
      const gTemp = formatTempC(currentState.gpu_temp) || 0;
      if (gpuMhz > b.peakClock) b.peakClock = gpuMhz;
      if (gTemp > b.peakTemp) b.peakTemp = gTemp;

      const mpix = Math.max(0.1, Number((deltaPixels / dt / 1000000).toFixed(1)));
      b.samples.push({ sec: b.elapsed, val: mpix, mhz: gpuMhz, temp: gTemp });
      if (b.samples.length > 180) b.samples.shift();

      const peak = Math.max(...b.samples.map((s) => s.val));
      const pct = Math.round((mpix / peak) * 100);
      b.logs.push(
        String(b.elapsed).padStart(2, "0") +
          "s | " +
          mpix.toFixed(1) +
          " MPix/s (" +
          pct +
          "%) | " +
          (gpuMhz || "--") +
          " MHz | " +
          (currentState.gpu_busy || "--") +
          (gTemp > 0 ? " | " + gTemp.toFixed(1) + "C" : "")
      );

      updateGpuBenchUI();
      if (b.duration > 0 && b.elapsed >= b.duration) {
        stopGpuBench("completed");
      }
    }, 1000);

    updateGpuBenchUI();
  }

  function isSafeHttpsUrl(u) {
    return typeof u === "string" && /^https:\/\/[^\s]+$/i.test(u);
  }

  function formatTemplate(tpl, vars) {
    let out = String(tpl || "");
    Object.keys(vars || {}).forEach((k) => {
      out = out.split("{" + k + "}").join(String(vars[k]));
    });
    return out;
  }

  function parseReleaseVersionParts(str) {
    if (!str) return null;
    const raw = String(str);
    let m = /\bR(\d+(?:\.\d+)*)/i.exec(raw);
    if (!m) m = /(?:^|[^a-zA-Z0-9])v(\d+(?:\.\d+)*)/i.exec(raw);
    if (!m) m = /^(\d+(?:\.\d+)*)$/.exec(raw.trim());
    if (!m) return null;
    const parts = m[1].split(".").map((n) => parseInt(n, 10));
    if (parts.some(Number.isNaN)) return null;
    while (parts.length > 1 && parts[parts.length - 1] === 0) parts.pop();
    return parts;
  }

  function compareReleaseVersions(aParts, bParts) {
    if (!aParts || !bParts) return null;
    const len = Math.max(aParts.length, bParts.length);
    for (let i = 0; i < len; i += 1) {
      const av = aParts[i] || 0;
      const bv = bParts[i] || 0;
      if (av > bv) return 1;
      if (av < bv) return -1;
    }
    return 0;
  }

  function getInstalledKernelInfo(s) {
    const st = s && Object.keys(s).length ? s : PREVIEW_MOCK;
    const kernelRel = st.kernel || "4.19.404R";
    const modVer = st.mod_ver || "";
    const compat = getKernelCompat(st);
    if (hasBridge() && staticMeta && Object.keys(staticMeta).length > 0) {
      if (!compat.isE404) {
        const label = t("compatKernelOther");
        return {
          tag: label,
          display: label + " (" + kernelRel + ")",
          variant: st.k_variant || "",
          modVer,
          tuple: null,
          compat,
        };
      }
      if (!compat.isR8) {
        const label = t("compatKernelLegacy");
        return {
          tag: label,
          display: label + " (" + kernelRel + ")",
          variant: st.k_variant || "",
          modVer,
          tuple: [7, 0],
          compat,
        };
      }
      return {
        tag: "R8",
        display: "E404 R8 (" + kernelRel + ")",
        variant: st.k_variant || "",
        modVer,
        tuple: [8, 0],
        compat,
      };
    }
    const parsedMod = parseReleaseVersionParts(modVer);
    const rTag = parsedMod ? "R" + parsedMod.join(".") : E404_LOCAL_RELEASE;
    const tuple = parsedMod || parseReleaseVersionParts(E404_LOCAL_RELEASE);
    return {
      tag: rTag,
      display: "E404 " + rTag + " (" + kernelRel + ")",
      variant: st.k_variant || "",
      modVer,
      tuple,
      compat,
    };
  }

  const dateFmtCache = new Map();

  function formatShortDate(iso) {
    if (!iso) return "--";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso).slice(0, 10);
    const key = "d:" + (lang || "en");
    try {
      let fmt = dateFmtCache.get(key);
      if (!fmt) {
        fmt = new Intl.DateTimeFormat(lang || "en", { year: "numeric", month: "short", day: "numeric" });
        dateFmtCache.set(key, fmt);
      }
      return fmt.format(d);
    } catch (_) {
      return d.toISOString().slice(0, 10);
    }
  }

  function formatShortTime(ts) {
    if (!ts) return "--";
    const d = new Date(ts);
    if (Number.isNaN(d.getTime())) return "--";
    const key = "t:" + (lang || "en");
    try {
      let fmt = dateFmtCache.get(key);
      if (!fmt) {
        fmt = new Intl.DateTimeFormat(lang || "en", { dateStyle: "short", timeStyle: "short" });
        dateFmtCache.set(key, fmt);
      }
      return fmt.format(d);
    } catch (_) {
      return d.toISOString().slice(0, 16).replace("T", " ");
    }
  }

  function formatMiB(bytes) {
    const n = Number(bytes) || 0;
    return n > 0 ? (n / 1048576).toFixed(1) + " MiB" : "--";
  }

  function appendInlineFormatted(parent, text) {
    const tokenRe = /(`[^`]+`|\*\*[^*]+\*\*)/g;
    let last = 0;
    let m;
    while ((m = tokenRe.exec(text)) !== null) {
      if (m.index > last) parent.appendChild(document.createTextNode(text.slice(last, m.index)));
      const tok = m[0];
      if (tok.startsWith("`") && tok.endsWith("`")) {
        const code = document.createElement("code");
        code.className = "mono cl-code";
        code.textContent = tok.slice(1, -1);
        parent.appendChild(code);
      } else if (tok.startsWith("**") && tok.endsWith("**")) {
        const strong = document.createElement("strong");
        strong.textContent = tok.slice(2, -2);
        parent.appendChild(strong);
      }
      last = tokenRe.lastIndex;
    }
    if (last < text.length) parent.appendChild(document.createTextNode(text.slice(last)));
  }

  function renderChangelogMarkdown(container, rawText) {
    container.textContent = "";
    const text = String(rawText || "").replace(/\r\n/g, "\n").trim();
    if (!text) {
      const empty = document.createElement("p");
      empty.textContent = "--";
      container.appendChild(empty);
      return;
    }
    const lines = text.split("\n");
    let ul = null;
    let inFence = false;
    let fenceBuf = [];
    let tableRows = [];

    function flushList() {
      if (ul) {
        container.appendChild(ul);
        ul = null;
      }
    }

    function flushTable() {
      if (!tableRows.length) return;
      const wrap = document.createElement("div");
      wrap.className = "cl-table-wrap";
      const tbl = document.createElement("table");
      tbl.className = "cl-table";
      const nonSep = tableRows.filter((row) => !row.every((c) => /^:?-+:?$/.test(c.trim())));
      nonSep.forEach((cells, rIdx) => {
        const tr = document.createElement("tr");
        cells.forEach((cell) => {
          const td = document.createElement(rIdx === 0 ? "th" : "td");
          appendInlineFormatted(td, cell.trim());
          tr.appendChild(td);
        });
        tbl.appendChild(tr);
      });
      if (nonSep.length) {
        wrap.appendChild(tbl);
        container.appendChild(wrap);
      }
      tableRows = [];
    }

    lines.forEach((line) => {
      const trimmed = line.trim();
      if (trimmed.startsWith("```")) {
        flushList();
        flushTable();
        if (inFence) {
          const pre = document.createElement("pre");
          pre.className = "code-well mono";
          pre.textContent = fenceBuf.join("\n");
          container.appendChild(pre);
          fenceBuf = [];
          inFence = false;
        } else {
          inFence = true;
        }
        return;
      }
      if (inFence) {
        fenceBuf.push(line);
        return;
      }
      if (/^\|.*\|$/.test(trimmed)) {
        flushList();
        const cols = trimmed.slice(1, -1).split("|");
        tableRows.push(cols);
        return;
      }
      flushTable();
      if (!trimmed) {
        flushList();
        return;
      }
      if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
        flushList();
        return;
      }
      const hm = /^(#{1,4})\s+(.*)$/.exec(trimmed);
      if (hm) {
        flushList();
        const h = document.createElement(hm[1].length <= 2 ? "h4" : "h5");
        appendInlineFormatted(h, hm[2]);
        container.appendChild(h);
        return;
      }
      const lm = /^\s*[-*+]\s+(.*)$/.exec(line);
      if (lm) {
        if (!ul) ul = document.createElement("ul");
        const li = document.createElement("li");
        appendInlineFormatted(li, lm[1]);
        ul.appendChild(li);
        return;
      }
      flushList();
      if (trimmed.startsWith("<!--") && trimmed.endsWith("-->")) return;
      const p = document.createElement("p");
      appendInlineFormatted(p, trimmed);
      container.appendChild(p);
    });

    if (inFence && fenceBuf.length) {
      const pre = document.createElement("pre");
      pre.className = "code-well mono";
      pre.textContent = fenceBuf.join("\n");
      container.appendChild(pre);
    }
    flushList();
    flushTable();
  }

  function trimReleasesForCache(arr) {
    if (!Array.isArray(arr)) return [];
    return arr.slice(0, 8).map((r) => ({
      tag_name: r.tag_name || "",
      name: r.name || r.tag_name || "",
      published_at: r.published_at || r.created_at || "",
      html_url: r.html_url || "",
      body: r.body || "",
      prerelease: !!r.prerelease,
      author: r.author ? { login: r.author.login || "" } : null,
      assets: Array.isArray(r.assets)
        ? r.assets.map((a) => ({
            name: a.name || "",
            size: Number(a.size) || 0,
            sha256: typeof a.sha256 === "string" ? a.sha256 : "",
            download_count: Number(a.download_count) || 0,
            browser_download_url: a.browser_download_url || "",
          }))
        : [],
    }));
  }

  function trimCommitsForCache(arr) {
    if (!Array.isArray(arr)) return [];
    return arr.slice(0, 8).map((c) => ({
      sha: c.sha || "",
      html_url: c.html_url || "",
      commit: {
        message: (c.commit && c.commit.message) || "",
        author: {
          name: (c.commit && c.commit.author && c.commit.author.name) || "",
          date: (c.commit && c.commit.author && c.commit.author.date) || "",
        },
      },
    }));
  }

  function loadGithubCache() {
    try {
      const raw = localStorage.getItem(GH_CACHE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.fetchedAt || !Array.isArray(parsed.releases)) return false;
      updatesState.releases = parsed.releases;
      updatesState.commits = Array.isArray(parsed.commits) ? parsed.commits : [];
      updatesState.fetchedAt = parsed.fetchedAt;
      updatesState.fromCache = true;
      updatesState.status = parsed.releases.length ? "ready" : "empty";
      updatesState.commitsStatus = updatesState.commits.length ? "ready" : "empty";
      return true;
    } catch (_) {
      return false;
    }
  }

  function saveGithubCache() {
    try {
      localStorage.setItem(
        GH_CACHE_KEY,
        JSON.stringify({
          fetchedAt: updatesState.fetchedAt,
          releases: updatesState.releases,
          commits: updatesState.commits,
        })
      );
    } catch (_) {}
  }

  async function fetchGithubJson(url) {
    const controller = typeof AbortController === "function" ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 9000) : null;
    try {
      const resp = await fetch(url, controller ? { signal: controller.signal } : undefined);
      if (!resp.ok) {
        let msg = "HTTP " + resp.status;
        if (resp.status === 403) msg += " (rate limited)";
        throw new Error(msg);
      }
      return await resp.json();
    } catch (err) {
      if (hasBridge() && (url === GH_UPDATE_JSON_URL || url === GH_RELEASES_API || url === GH_COMMITS_API)) {
        const shellCmd = [
          'CURL_BIN=""',
          "for _c in /system/bin/curl /vendor/bin/curl; do",
          '  [ -x "$_c" ] && CURL_BIN="$_c" && break',
          "done",
          '[ -n "$CURL_BIN" ] || { command -v curl >/dev/null 2>&1 && CURL_BIN=curl; }',
          '[ -n "$CURL_BIN" ] || exit 127',
          '"$CURL_BIN" -fsSL --max-time 8 -H "Accept: application/vnd.github+json" "' + url + '"',
        ].join("\n");
        const res = await execShell(shellCmd, 9500);
        if (res.errno === 0 && res.stdout) {
          return JSON.parse(res.stdout);
        }
      }
      throw err;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  function computeVersionComparison(inst) {
    if (!updatesState.releases.length) {
      return { kind: updatesState.status === "error" ? "error" : "empty", latestRel: null, latestTag: "--" };
    }
    const latestRel = updatesState.releases[0];
    const latestTag = latestRel.tag_name || latestRel.name || "--";
    const latestTuple = parseReleaseVersionParts(latestTag) || parseReleaseVersionParts(latestRel.name || "");
    const cmp = compareReleaseVersions(latestTuple, inst.tuple);
    if (cmp === 1) return { kind: "available", latestRel, latestTag };
    if (cmp === 0) return { kind: "up_to_date", latestRel, latestTag };
    if (cmp === -1) return { kind: "ahead", latestRel, latestTag };
    return { kind: "unknown", latestRel, latestTag };
  }

  function renderReleaseAssets(container, wrap, assets, variant) {
    container.textContent = "";
    const zips = (assets || []).filter((a) => isSafeHttpsUrl(a.browser_download_url));
    if (!zips.length) {
      wrap.hidden = true;
      return;
    }
    wrap.hidden = false;
    zips.forEach((a) => {
      const upper = (a.name || "").toUpperCase();
      const isNonBpf = upper.includes("NON-BPF") || upper.includes("NONBPF");
      const isBpf = !isNonBpf && upper.includes("BPF");
      const isMatch = (variant === "BPF" && isBpf) || (variant === "NON-BPF" && isNonBpf);

      const row = document.createElement("div");
      row.className = "asset-row";
      row.setAttribute("data-match", isMatch ? "true" : "false");

      const meta = document.createElement("div");
      meta.className = "asset-meta";

      const title = document.createElement("span");
      title.className = "asset-name mono";
      title.textContent = a.name || "kernel.zip";
      meta.appendChild(title);

      const subParts = [formatMiB(a.size)];
      if (a.download_count > 0) subParts.push(a.download_count + " " + t("updDownloadsCount"));
      if (isMatch && variant) subParts.push(formatTemplate(t("updMatchBadge"), { var: variant }));
      const sub = document.createElement("span");
      sub.className = "asset-sub mono";
      sub.textContent = subParts.join(" | ");
      meta.appendChild(sub);

      const actions = document.createElement("div");
      actions.className = "asset-actions";

      const dl = document.createElement("a");
      dl.href = a.browser_download_url;
      dl.target = "_blank";
      dl.rel = "noopener noreferrer";
      dl.className = "ios-btn " + (isMatch ? "ios-btn-primary" : "ios-btn-secondary") + " link-btn asset-dl-btn";
      dl.textContent = t("updDownloadBtn");
      actions.appendChild(dl);

      if (a.sha256 && /^[a-fA-F0-9]{64}$/.test(a.sha256)) {
        const copyBtn = document.createElement("button");
        copyBtn.type = "button";
        copyBtn.className = "ios-btn ios-btn-secondary";
        copyBtn.textContent = t("updCopyShaBtn");
        copyBtn.addEventListener("click", () => {
          const sha = a.sha256;
          if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
            navigator.clipboard.writeText(sha).then(
              () => showToast(t("updShaCopied"), "ok"),
              () => fallbackCopyText(sha)
            );
          } else {
            fallbackCopyText(sha);
          }
        });
        actions.appendChild(copyBtn);
      }

      row.appendChild(meta);
      row.appendChild(actions);
      container.appendChild(row);
    });
  }

  function fallbackCopyText(text) {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      showToast(t("updShaCopied"), "ok");
    } catch (_) {
      showToast(text.slice(0, 16) + "...", "info");
    }
  }

  function renderUpdatesStatusCards(s) {
    const inst = getInstalledKernelInfo(s);
    if (inst.variant && inst.variant !== lastRenderedVariant && updatesState.releases.length) {
      lastRenderedVariant = inst.variant;
      renderUpdatesUI();
      return;
    }
    if (inst.variant) lastRenderedVariant = inst.variant;
    const comp = computeVersionComparison(inst);
    const badgeOv = document.getElementById("badge-ov-update");
    const ovMain = document.getElementById("val-ov-update-main");
    const ovSub = document.getElementById("val-ov-update-sub");
    const badgeUpd = document.getElementById("badge-upd-status");
    const valInst = document.getElementById("val-upd-installed");
    const valVar = document.getElementById("val-upd-variant");
    const valLat = document.getElementById("val-upd-latest");
    const valChk = document.getElementById("val-upd-checked");
    const verdictEl = document.getElementById("val-upd-verdict");
    const alertBanner = document.getElementById("update-alert-banner");
    const tabDot = document.getElementById("tab-update-dot");

    if (valInst) valInst.textContent = inst.display;
    if (valVar) {
      valVar.textContent = [inst.variant, inst.modVer ? "Mod " + inst.modVer : ""].filter(Boolean).join(" | ") || "--";
    }

    let badgeText = t("updBadgeChecking");
    let badgeTone = "neutral";
    let verdictMsg = t("updLoadingText");
    let latestCell = "--";
    let checkedCell = updatesState.fetchedAt ? formatShortTime(updatesState.fetchedAt) : "--";

    if (updatesState.status === "loading" && !updatesState.releases.length) {
      badgeText = t("updBadgeChecking");
      badgeTone = "neutral";
      verdictMsg = t("updLoadingText");
    } else if (updatesState.status === "error" && !updatesState.releases.length) {
      badgeText = t("updBadgeError");
      badgeTone = "warn";
      verdictMsg = formatTemplate(t("updVerdictError"), { err: updatesState.error || "Network error" });
    } else if (comp.kind === "empty") {
      badgeText = t("updBadgeEmpty");
      badgeTone = "neutral";
      verdictMsg = t("updEmptyDesc");
    } else if (comp.latestRel) {
      latestCell = comp.latestTag;
      checkedCell =
        formatShortDate(comp.latestRel.published_at) +
        (updatesState.fetchedAt ? " | " + formatShortTime(updatesState.fetchedAt) : "");

      if (comp.kind === "available") {
        badgeText = t("updBadgeAvailable");
        badgeTone = "warn";
        verdictMsg = formatTemplate(t("updVerdictAvailable"), { latest: comp.latestTag, installed: inst.tag });
      } else if (comp.kind === "up_to_date") {
        badgeText = t("updBadgeUpToDate");
        badgeTone = "ok";
        verdictMsg = formatTemplate(t("updVerdictUpToDate"), { latest: comp.latestTag, installed: inst.tag });
      } else if (comp.kind === "ahead") {
        badgeText = t("updBadgeAhead");
        badgeTone = "ok";
        verdictMsg = formatTemplate(t("updVerdictAhead"), { latest: comp.latestTag, installed: inst.tag });
      } else {
        badgeText = comp.latestTag;
        badgeTone = "neutral";
        verdictMsg = formatTemplate(t("updVerdictNoTag"), { latest: comp.latestTag, installed: inst.tag });
      }

      if (updatesState.fromCache && updatesState.fetchedAt) {
        verdictMsg += " " + formatTemplate(t("updCachedNote"), { time: formatShortTime(updatesState.fetchedAt) });
      }
      if (updatesState.feedSource === "static") verdictMsg += " " + t("updFeedStaticNote");
      else if (updatesState.feedSource === "api") verdictMsg += " " + t("updFeedApiNote");
    }

    if (hasBridge() && inst.compat && !inst.compat.isR8) {
      verdictMsg += " " + formatTemplate(t("updKernelMismatch"), { mod: inst.modVer || "v8.2", kernel: inst.tag });
    }

    if (valLat) valLat.textContent = latestCell;
    if (valChk) valChk.textContent = checkedCell;
    if (verdictEl) verdictEl.textContent = verdictMsg;

    [badgeOv, badgeUpd].forEach((b) => {
      if (!b) return;
      b.textContent = badgeText;
      b.setAttribute("data-tone", badgeTone);
    });

    if (ovMain) {
      ovMain.textContent =
        t("updInstalledPrefix") +
        ": " +
        inst.tag +
        " | " +
        t("updGithubPrefix") +
        ": " +
        (comp.latestRel ? comp.latestTag : badgeText);
    }
    if (ovSub) ovSub.textContent = verdictMsg;

    const updSelected = document.getElementById("tab-updates")?.getAttribute("aria-selected") === "true";
    const kernelOutdated = hasBridge() && inst.compat && !inst.compat.isR8;
    const showAlert = (comp.kind === "available" && !!comp.latestRel) || kernelOutdated;
    if (tabDot) tabDot.hidden = !showAlert;
    if (alertBanner) {
      alertBanner.hidden = !(showAlert && !updSelected);
      if (showAlert) {
        const at = document.getElementById("update-alert-title");
        const ad = document.getElementById("update-alert-desc");
        if (at) at.textContent = t("updBannerTitle") + ": " + comp.latestTag;
        if (ad) {
          ad.textContent =
            (comp.latestRel.name && comp.latestRel.name !== comp.latestTag ? comp.latestRel.name + " | " : "") +
            formatShortDate(comp.latestRel.published_at);
        }
      }
    }
  }

  function renderUpdatesUI() {
    const inst = getInstalledKernelInfo(currentState);
    renderUpdatesStatusCards(currentState);

    const loadingEl = document.getElementById("upd-loading");
    const errorEl = document.getElementById("upd-error");
    const emptyEl = document.getElementById("upd-empty");
    const latestCard = document.getElementById("upd-latest-card");
    const histWrap = document.getElementById("upd-history-wrap");
    const histList = document.getElementById("upd-history-list");
    const countEl = document.getElementById("val-upd-rel-count");
    const checkBtn = document.getElementById("btn-check-updates");
    const retryBtn = document.getElementById("btn-upd-retry");

    const isFetching = updatesState.status === "loading";
    if (checkBtn) checkBtn.disabled = isFetching;
    if (retryBtn) retryBtn.disabled = isFetching;

    const hasRel = updatesState.releases.length > 0;
    if (loadingEl) loadingEl.hidden = !(isFetching && !hasRel);
    if (errorEl) errorEl.hidden = !(updatesState.status === "error" && !hasRel);
    if (emptyEl) emptyEl.hidden = !(updatesState.status === "empty" && !hasRel);
    if (latestCard) latestCard.hidden = !hasRel;

    if (updatesState.status === "error" && !hasRel) {
      const errDetail = document.getElementById("val-upd-error-detail");
      if (errDetail) {
        errDetail.textContent = formatTemplate(t("updVerdictError"), { err: updatesState.error || "Network error" });
      }
    }

    if (countEl) {
      countEl.textContent = hasRel ? updatesState.releases.length + " " + t("updReleasesCountWord") : "--";
    }

    if (hasRel) {
      const top = updatesState.releases[0];
      document.getElementById("val-rel-name").textContent = top.name || top.tag_name || "Release";
      document.getElementById("val-rel-tag").textContent = top.tag_name || "--";
      document.getElementById("val-rel-tag").setAttribute("data-tone", top.prerelease ? "warn" : "ok");
      const metaParts = [formatShortDate(top.published_at)];
      if (top.author && top.author.login) metaParts.push("@" + top.author.login);
      document.getElementById("val-rel-meta").textContent = metaParts.join(" | ");
      renderReleaseAssets(
        document.getElementById("upd-rel-assets"),
        document.getElementById("upd-assets-wrap"),
        top.assets,
        inst.variant
      );
      renderChangelogMarkdown(document.getElementById("upd-rel-body"), top.body);

      const linkEl = document.getElementById("link-gh-releases");
      if (linkEl && isSafeHttpsUrl(top.html_url)) linkEl.href = top.html_url;

      const older = updatesState.releases.slice(1);
      if (histWrap && histList) {
        histList.textContent = "";
        histWrap.hidden = older.length === 0;
        older.forEach((rel) => {
          const det = document.createElement("details");
          det.className = "release-accordion";
          const sum = document.createElement("summary");

          const titleSpan = document.createElement("span");
          titleSpan.textContent = (rel.tag_name || "Release") + (rel.name && rel.name !== rel.tag_name ? " - " + rel.name : "");
          const dateSpan = document.createElement("span");
          dateSpan.className = "mono quiet-badge";
          dateSpan.textContent = formatShortDate(rel.published_at);
          sum.appendChild(titleSpan);
          sum.appendChild(dateSpan);

          const bodyWrap = document.createElement("div");
          bodyWrap.className = "release-acc-body";
          if (rel.assets && rel.assets.length) {
            const aw = document.createElement("div");
            aw.className = "release-assets-block";
            const al = document.createElement("div");
            al.className = "asset-list";
            aw.appendChild(al);
            renderReleaseAssets(al, aw, rel.assets, inst.variant);
            if (!aw.hidden) bodyWrap.appendChild(aw);
          }
          const prose = document.createElement("div");
          prose.className = "changelog-prose";
          renderChangelogMarkdown(prose, rel.body);
          bodyWrap.appendChild(prose);

          det.appendChild(sum);
          det.appendChild(bodyWrap);
          histList.appendChild(det);
        });
      }
    } else if (histWrap) {
      histWrap.hidden = true;
    }

    const comStatus = document.getElementById("val-commits-status");
    const comList = document.getElementById("upd-commits-list");
    if (comList && comStatus) {
      comList.textContent = "";
      if (updatesState.commitsStatus === "loading" && !updatesState.commits.length) {
        comStatus.hidden = false;
        comStatus.textContent = t("updCommitsLoading");
      } else if (updatesState.commitsStatus === "error" && !updatesState.commits.length) {
        comStatus.hidden = false;
        comStatus.textContent = t("updCommitsError") + (updatesState.commitsError ? " (" + updatesState.commitsError + ")" : "");
      } else if (!updatesState.commits.length) {
        comStatus.hidden = false;
        comStatus.textContent = t("updCommitsEmpty");
      } else {
        comStatus.hidden = true;
        updatesState.commits.forEach((c) => {
          const row = document.createElement("div");
          row.className = "commit-row";
          const copy = document.createElement("div");
          copy.className = "commit-copy";

          const rawMsg = (c.commit && c.commit.message) || "";
          const subject = rawMsg.split("\n")[0].trim() || "Commit";
          const msgEl = document.createElement("span");
          msgEl.className = "commit-msg";
          msgEl.textContent = subject;
          copy.appendChild(msgEl);

          const authorName = (c.commit && c.commit.author && c.commit.author.name) || "";
          const cDate = (c.commit && c.commit.author && c.commit.author.date) || "";
          const metaEl = document.createElement("span");
          metaEl.className = "commit-meta mono";
          metaEl.textContent = [authorName, formatShortDate(cDate)].filter(Boolean).join(" | ");
          copy.appendChild(metaEl);

          row.appendChild(copy);
          const shortSha = String(c.sha || "").slice(0, 7) || "commit";
          const shaHref = isSafeHttpsUrl(c.html_url)
            ? c.html_url
            : "https://github.com/" + GH_OWNER + "/" + GH_REPO + "/commits/" + GH_BRANCH;
          const link = document.createElement("a");
          link.href = shaHref;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          link.className = "commit-sha mono";
          link.textContent = shortSha;
          row.appendChild(link);
          comList.appendChild(row);
        });
      }
    }
  }

  async function checkGithubUpdates(force) {
    if (updatesState.status === "loading") return;
    if (!force && loadGithubCache() && Date.now() - updatesState.fetchedAt < GH_CACHE_TTL_MS) {
      renderUpdatesUI();
      return;
    }

    const hadCache = updatesState.releases.length > 0;
    updatesState.status = "loading";
    updatesState.commitsStatus = updatesState.commits.length ? "ready" : "loading";
    updatesState.error = "";
    updatesState.commitsError = "";
    renderUpdatesUI();

    const staticFeedPromise = fetchGithubJson(GH_UPDATE_JSON_URL).then((data) => {
      if (data && Array.isArray(data.releases)) return { source: "static", releases: data.releases };
      throw new Error("Invalid update.json");
    }).catch(async () => {
      const apiData = await fetchGithubJson(GH_RELEASES_API);
      return { source: "api", releases: apiData };
    });

    const [relRes, comRes] = await Promise.allSettled([
      staticFeedPromise,
      fetchGithubJson(GH_COMMITS_API),
    ]);

    let fetchedAny = false;
    if (relRes.status === "fulfilled" && relRes.value && Array.isArray(relRes.value.releases)) {
      updatesState.releases = trimReleasesForCache(relRes.value.releases);
      updatesState.feedSource = relRes.value.source || "api";
      updatesState.status = updatesState.releases.length ? "ready" : "empty";
      updatesState.error = "";
      updatesState.fromCache = false;
      fetchedAny = true;
    } else {
      const errMsg =
        relRes.status === "rejected" && relRes.reason
          ? String(relRes.reason.message || relRes.reason)
          : "HTTP error";
      updatesState.error = errMsg;
      updatesState.status = hadCache ? "ready" : "error";
      updatesState.fromCache = hadCache;
    }

    if (comRes.status === "fulfilled" && Array.isArray(comRes.value)) {
      updatesState.commits = trimCommitsForCache(comRes.value);
      updatesState.commitsStatus = updatesState.commits.length ? "ready" : "empty";
      updatesState.commitsError = "";
      fetchedAny = true;
    } else {
      updatesState.commitsError =
        comRes.status === "rejected" && comRes.reason
          ? String(comRes.reason.message || comRes.reason)
          : "";
      updatesState.commitsStatus = updatesState.commits.length ? "ready" : "error";
    }

    if (fetchedAny) {
      updatesState.fetchedAt = Date.now();
      saveGithubCache();
    }
    renderUpdatesUI();

    if (force) {
      if (relRes.status === "fulfilled") {
        const comp = computeVersionComparison(getInstalledKernelInfo(currentState));
        showToast(
          comp.kind === "available" ? t("updBadgeAvailable") + ": " + comp.latestTag : t("updGithubPrefix") + ": " + comp.latestTag,
          comp.kind === "available" ? "info" : "ok"
        );
      } else {
        showToast(t("updErrorHead") + ": " + updatesState.error, "error");
      }
    }
  }

  function setupTabs() {
    const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
    function activateTab(tab, focusTab) {
      tabs.forEach((tb) => {
        const selected = tb === tab;
        tb.setAttribute("aria-selected", selected ? "true" : "false");
        tb.setAttribute("tabindex", selected ? "0" : "-1");
        const ctrlId = tb.getAttribute("aria-controls");
        const panel = byId(ctrlId);
        if (panel) {
          panel.hidden = !selected;
          if (selected) {
            activePanelId = ctrlId || "panel-overview";
            panel.classList.remove("panel-animate");
            requestAnimationFrame(() => panel.classList.add("panel-animate"));
          }
        }
      });
      triggerGlassGlint();
      renderState(currentState, true);
      if (tab && tab.id === "tab-overview") {
        renderLiveChartsOnly(currentState);
      } else if (tab && tab.id === "tab-network" && hasBridge()) {
        refreshTelemetry(true);
      }
      startPolling();
      if (focusTab) tab.focus();
    }
    activateTabFn = activateTab;

    tabs.forEach((tab, idx) => {
      tab.addEventListener("click", () => activateTab(tab, false));
      tab.addEventListener("keydown", (e) => {
        let next = -1;
        if (e.key === "ArrowRight") next = (idx + 1) % tabs.length;
        else if (e.key === "ArrowLeft") next = (idx - 1 + tabs.length) % tabs.length;
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = tabs.length - 1;
        if (next >= 0) {
          e.preventDefault();
          activateTab(tabs[next], true);
        }
      });
    });
  }

  function bindEvents() {
    document.getElementById("btn-theme").addEventListener("click", () => {
      applyTheme(theme === "dark" ? "light" : "dark");
      triggerGlassGlint();
    });

    const langSel = document.getElementById("lang-select");
    langSel.value = lang;
    langSel.addEventListener("change", () => {
      lang = langSel.value;
      safeSetStorage("e404_lang", lang);
      applyTranslations();
    });

    const liveBtn = document.getElementById("btn-live");
    liveBtn.addEventListener("click", () => {
      liveEnabled = !liveEnabled;
      liveBtn.setAttribute("aria-pressed", liveEnabled ? "true" : "false");
      liveBtn.textContent = liveEnabled ? t("liveOn") : t("liveOff");
      startPolling();
    });

    document.getElementById("btn-refresh").addEventListener("click", () => refreshTelemetry(true));

    const profCodeMap = { battery: "0", balanced: "1", performance: "2" };
    (staticLists.profileBtns || []).forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = btn.getAttribute("data-profile");
        if (p) {
          staticLists.profileBtns.forEach((b) => b.setAttribute("aria-pressed", b === btn ? "true" : "false"));
          setText(byId("badge-profile"), p.toUpperCase());
          const fpVal = profCodeMap[p];
          const pwb = p === "battery" ? "0" : "1";
          runE404Command("profile " + p, p, fpVal ? { key: "fas_prof", value: fpVal } : null, {
            statePatch: { fas_prof: fpVal, fas: "1", boot_wb: pwb, wb_on: pwb },
            onDone: (res) => {
              if (res.errno === 0) {
                currentState.boot_wb = pwb;
                lockControl("boot_wb", pwb);
              }
            },
          });
        }
      });
    });

    byId("sw-fas").addEventListener("click", () => {
      const next = byId("sw-fas").getAttribute("aria-checked") !== "true";
      const val = next ? "1" : "0";
      setSwitchState("sw-fas", next);
      runE404Command("fas " + val, "FAS", { key: "fas", value: val }, { statePatch: { fas: val } });
    });

    byId("sw-game").addEventListener("click", () => {
      const next = byId("sw-game").getAttribute("aria-checked") !== "true";
      const val = next ? "1" : "0";
      setSwitchState("sw-game", next);
      runE404Command("game " + val, "Game Touch", { key: "game", value: val }, {
        statePatch: { game_ov: next ? "2" : "0", game_gm: val },
      });
    });

    byId("sw-fas-bp").addEventListener("click", () => {
      const next = byId("sw-fas-bp").getAttribute("aria-checked") !== "true";
      const val = next ? "1" : "0";
      const letter = next ? "Y" : "N";
      setSwitchState("sw-fas-bp", next);
      runE404Command("fastune big_prime " + val, "FAS Big/Prime", { key: "fas_bp", value: letter }, {
        statePatch: { fas_bp: letter },
      });
    });

    const rngFasMs = byId("rng-fas-ms");
    if (rngFasMs) {
      rngFasMs.addEventListener("input", () => {
        fasMsDirty = true;
        setText(byId("num-fas-ms"), rngFasMs.value + "ms");
      });
      rngFasMs.addEventListener("change", () => {
        const ms = String(Math.max(0, Math.min(250, parseInt(rngFasMs.value, 10) || 0)));
        fasMsDirty = false;
        runE404Command("fastune boost_ms " + ms, "FAS boost ms", { key: "fas_ms", value: ms }, {
          statePatch: { fas_ms: ms },
        });
      });
    }

    function runZramRecomp(mode) {
      if (recompBusy || currentState.zram_recomp_avail !== "1") return;
      recompBusy = true;
      const bIdle = byId("btn-zram-recomp-idle");
      const bHuge = byId("btn-zram-recomp-huge");
      if (bIdle) bIdle.disabled = true;
      if (bHuge) bHuge.disabled = true;
      runE404Command("zram_recomp " + mode, "ZRAM recompress", null, {
        timeoutMs: 25000,
        skipAutoSave: true,
      }).finally(() => {
        recompBusy = false;
        if (bIdle) bIdle.disabled = currentState.zram_recomp_avail !== "1";
        if (bHuge) bHuge.disabled = currentState.zram_recomp_avail !== "1";
      });
    }
    byId("btn-zram-recomp-idle").addEventListener("click", () => runZramRecomp("idle"));
    byId("btn-zram-recomp-huge").addEventListener("click", () => runZramRecomp("huge"));

    (staticLists.qdiscBtns || []).forEach((btn) => {
      btn.addEventListener("click", () => {
        const q = btn.getAttribute("data-qdisc");
        if (q) {
          staticLists.qdiscBtns.forEach((b) => b.setAttribute("aria-pressed", b === btn ? "true" : "false"));
          runE404Command("net qdisc " + q, "Qdisc: " + q, { key: "qdisc_def", value: q }, { statePatch: { qdisc_def: q } });
        }
      });
    });

    byId("btn-net-reset").addEventListener("click", () => {
      runE404Command("net reset", "Network Reset");
    });

    byId("sw-fc").addEventListener("click", () => {
      const next = byId("sw-fc").getAttribute("aria-checked") !== "true";
      const val = next ? "1" : "0";
      setSwitchState("sw-fc", next);
      runE404Command("fc " + val, "Fast Charge", { key: "fc", value: val }, { statePatch: { fc: val } });
    });

    byId("sw-pausechg").addEventListener("click", () => {
      const next = byId("sw-pausechg").getAttribute("aria-checked") !== "true";
      const val = next ? "1" : "0";
      setSwitchState("sw-pausechg", next);
      runE404Command("pausechg " + val, "Pause Charging", { key: "pausechg", value: val }, {
        skipAutoSave: true,
        statePatch: { pausechg: val },
      });
    });

    const selIoRa = byId("sel-io-ra");
    const selIoNr = byId("sel-io-nr");
    if (selIoRa) selIoRa.addEventListener("change", () => { ioDirty = true; });
    if (selIoNr) selIoNr.addEventListener("change", () => { ioDirty = true; });
    byId("btn-io-apply").addEventListener("click", () => {
      const ra = selIoRa ? selIoRa.value : "512";
      const nr = selIoNr ? selIoNr.value : "128";
      const sched = selectedIoSched || extractBracketed(currentState.io_sched || "");
      ioDirty = false;
      if (sched && /^[a-zA-Z0-9_-]+$/.test(sched)) {
        runE404Command("io sched " + sched, "I/O Scheduler", { key: "io_sched", value: sched }, {
          skipRefresh: true,
          skipAutoSave: true,
          statePatch: { io_sched: "[" + sched + "]" },
        });
      }
      runE404Command("io ra " + ra, "Read-ahead", { key: "io_ra", value: ra }, {
        skipRefresh: true,
        skipAutoSave: true,
        statePatch: { io_ra: ra },
      });
      runE404Command("io nr " + nr, "Queue depth", { key: "io_nr", value: nr }, {
        statePatch: { io_nr: nr },
      });
    });

    byId("sw-atgc").addEventListener("click", () => {
      if (currentState.f2fs_atgc_avail !== "1") return;
      const next = byId("sw-atgc").getAttribute("aria-checked") !== "true";
      const val = next ? "1" : "0";
      setSwitchState("sw-atgc", next);
      runE404Command("f2fs_atgc enable " + val, "F2FS ATGC", { key: "atgc_en", value: val }, {
        statePatch: { atgc_en: val },
      });
    });
    const rngAtgcW = byId("rng-atgc-w");
    if (rngAtgcW) {
      rngAtgcW.addEventListener("input", () => {
        atgcDirty = true;
        setText(byId("num-atgc-w"), rngAtgcW.value);
      });
    }
    byId("btn-atgc-apply").addEventListener("click", () => {
      if (currentState.f2fs_atgc_avail !== "1") return;
      const w = String(Math.max(0, Math.min(100, parseInt(rngAtgcW ? rngAtgcW.value : "60", 10) || 60)));
      atgcDirty = false;
      runE404Command("f2fs_atgc weight " + w, "F2FS ATGC weight", { key: "atgc_w", value: w }, {
        statePatch: { atgc_w: w },
      });
    });

    const rngChg = document.getElementById("rng-chgstop");
    const outChg = document.getElementById("val-chgstop-target");
    function updateChgSlider(val) {
      const clamped = Math.max(50, Math.min(100, val));
      rngChg.value = String(clamped);
      rngChg.setAttribute("aria-valuetext", clamped + "%");
      outChg.textContent = clamped + "%";
    }
    rngChg.addEventListener("input", () => updateChgSlider(parseInt(rngChg.value, 10) || 85));
    document.getElementById("btn-chgstop-dec").addEventListener("click", () => updateChgSlider((parseInt(rngChg.value, 10) || 85) - 5));
    document.getElementById("btn-chgstop-inc").addEventListener("click", () => updateChgSlider((parseInt(rngChg.value, 10) || 85) + 5));
    document.getElementById("btn-chgstop-apply").addEventListener("click", () => {
      const lim = Math.max(50, Math.min(100, parseInt(rngChg.value, 10) || 85));
      runE404Command("chgstop " + lim, "Charge Stop " + lim + "%");
    });
    document.getElementById("btn-chgstop-off").addEventListener("click", () => {
      runE404Command("chgstop off", "Charge Stop Off");
    });

    byId("sw-wb").addEventListener("click", () => {
      const next = byId("sw-wb").getAttribute("aria-checked") !== "true";
      const val = next ? "1" : "0";
      setSwitchState("sw-wb", next);
      runE404Command("wb " + val, "UFS WriteBooster", { key: "wb_on", value: val }, {
        statePatch: { boot_wb: val, wb_on: val },
        onDone: (res) => {
          if (res.errno === 0) {
            currentState.boot_wb = val;
            currentState.wb_on = val;
            lockControl("boot_wb", val);
          }
        },
      });
    });

    (staticLists.battProfBtns || []).forEach((btn) => {
      btn.addEventListener("click", () => {
        const bp = btn.getAttribute("data-batt-prof");
        if (!/^[012]$/.test(bp || "")) return;
        staticLists.battProfBtns.forEach((b) => b.setAttribute("aria-pressed", b === btn ? "true" : "false"));
        runE404Command("batt profile " + bp, "Battery profile", { key: "batt_profile", value: bp }, {
          statePatch: { batt_profile: bp },
        });
      });
    });

    const inpBattCap = byId("inp-batt-cap");
    if (inpBattCap) {
      inpBattCap.addEventListener("input", () => {
        battCapDirty = true;
      });
    }
    byId("btn-batt-cap-apply").addEventListener("click", () => {
      const raw = inpBattCap ? inpBattCap.value.trim() : "";
      if (!/^\d+$/.test(raw)) {
        showToast(t("battCapInvalid"), "error");
        return;
      }
      const cap = parseInt(raw, 10);
      if (cap !== 0 && (cap < 2000 || cap > 10000)) {
        showToast(t("battCapInvalid"), "error");
        return;
      }
      battCapDirty = false;
      lastSyncedBattCap = String(cap);
      runE404Command("batt cap " + cap, "Battery mAh", { key: "batt_cap_mah", value: String(cap) }, {
        statePatch: { batt_cap_mah: String(cap) },
      });
    });
    byId("btn-batt-cap-auto").addEventListener("click", () => {
      battCapDirty = false;
      lastSyncedBattCap = "0";
      if (inpBattCap) inpBattCap.value = "0";
      runE404Command("batt cap 0", "Battery mAh Auto", { key: "batt_cap_mah", value: "0" }, {
        statePatch: { batt_cap_mah: "0" },
      });
    });

    byId("sw-autosave").addEventListener("click", () => {
      autoSaveBoot = !autoSaveBoot;
      safeSetStorage("e404_autosave_boot", autoSaveBoot ? "1" : "0");
      setSwitchState("sw-autosave", autoSaveBoot);
    });
    byId("btn-boot-save").addEventListener("click", () => saveBootConfig(false));
    byId("btn-boot-clear").addEventListener("click", clearBootConfig);
    byId("btn-boot-backup").addEventListener("click", () => {
      runE404Command("backup", "Backup config", null, { skipRefresh: true, skipAutoSave: true });
    });
    byId("btn-boot-restore").addEventListener("click", () => {
      runE404Command("restore", "Restore config", null, { skipAutoSave: true });
    });

    const rngVib = byId("rng-vib");
    if (rngVib) {
      rngVib.addEventListener("input", () => {
        vibDirty = true;
        setText(byId("num-vib"), rngVib.value);
      });
    }
    byId("btn-vib-apply").addEventListener("click", () => {
      const mv = parseInt(rngVib ? rngVib.value : "2800", 10);
      if (Number.isNaN(mv) || mv < 1504 || mv > 3544) {
        showToast(t("vibInvalid"), "error");
        return;
      }
      vibDirty = false;
      runE404Command("vib " + mv, "Vibrator vmax_mv", { key: "vib_mv", value: String(mv) }, {
        statePatch: { vib_mv: String(mv) },
      });
    });

    const inpBgBlock = byId("inp-bg-block");
    if (inpBgBlock) {
      inpBgBlock.addEventListener("input", () => { bgBlockDirty = true; });
    }
    byId("btn-bg-block-apply").addEventListener("click", () => {
      const raw = inpBgBlock ? inpBgBlock.value.trim() : "";
      if (!raw) {
        bgBlockDirty = false;
        lastSyncedBgBlock = "";
        runE404Command("bgblock clear", "Background blocklist", { key: "bg_block", value: "" }, {
          statePatch: { bg_block: "" },
        });
        return;
      }
      if (raw.length > 255 || !/^[a-zA-Z0-9._,-]+$/.test(raw)) {
        showToast(t("cmdFailed"), "error");
        return;
      }
      bgBlockDirty = false;
      lastSyncedBgBlock = raw;
      runE404Command("bgblock " + raw, "Background blocklist", { key: "bg_block", value: raw }, {
        statePatch: { bg_block: raw },
      });
    });
    byId("btn-bg-block-clear").addEventListener("click", () => {
      bgBlockDirty = false;
      lastSyncedBgBlock = "";
      if (inpBgBlock) inpBgBlock.value = "";
      runE404Command("bgblock clear", "Background blocklist", { key: "bg_block", value: "" }, {
        statePatch: { bg_block: "" },
      });
    });

    byId("sw-hbm").addEventListener("click", () => {
      const next = byId("sw-hbm").getAttribute("aria-checked") !== "true";
      const val = next ? "1" : "0";
      setSwitchState("sw-hbm", next);
      runE404Command("hbm " + val, "Display HBM", { key: "hbm", value: val }, { statePatch: { hbm: val } });
    });

    byId("sw-dt2w").addEventListener("click", () => {
      const next = byId("sw-dt2w").getAttribute("aria-checked") !== "true";
      const val = next ? "1" : "0";
      setSwitchState("sw-dt2w", next);
      runE404Command("dt2w " + val, "DT2W", { key: "dt2w", value: val }, { statePatch: { dt2w: val } });
    });

    byId("sw-kgsl-zero").addEventListener("click", () => {
      const next = byId("sw-kgsl-zero").getAttribute("aria-checked") !== "true";
      const val = next ? "1" : "0";
      setSwitchState("sw-kgsl-zero", next);
      runE404Command("kgsl_zero " + val, "KGSL skip zeroing", { key: "kgsl_zero", value: val }, { statePatch: { kgsl_zero: val } });
    });

    byId("sw-fsync").addEventListener("click", () => {
      const next = byId("sw-fsync").getAttribute("aria-checked") !== "true";
      const val = next ? "1" : "0";
      setSwitchState("sw-fsync", next);
      runE404Command("fsync " + val, "file_sync", { key: "file_sync", value: val }, { statePatch: { file_sync: val } });
    });

    (staticLists.zramBtns || []).forEach((btn) => {
      btn.addEventListener("click", () => {
        if (zramBusy) return;
        const algo = btn.getAttribute("data-zram");
        if (!algo) return;
        const zramBtns = staticLists.zramBtns;
        // Guard only ZRAM buttons during switch so other controls stay responsive.
        // Batasi hanya tombol ZRAM saat switching agar kontrol lain tetap responsif.
        zramBusy = true;
        zramBtns.forEach((b) => {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
          b.style.opacity = b === btn ? "1" : "0.6";
        });
        runE404Command("mem zram " + algo, "ZRAM: " + algo, { key: "zram_algo", value: algo }, {
          timeoutMs: 22000,
          onDone: (res) => {
            zramBusy = false;
            zramBtns.forEach((b) => { b.style.opacity = ""; });
            if (res.errno === 0) {
              currentState.boot_zram = algo;
            } else if (res.errno === 2) {
              currentState.boot_zram = algo;
              currentState.boot_conf = "1";
            }
          },
        }).finally(() => {
          zramBusy = false;
          zramBtns.forEach((b) => { b.style.opacity = ""; });
        });
      });
    });

    const rngSw = document.getElementById("rng-swappiness");
    const numSw = document.getElementById("num-swappiness");
    rngSw.addEventListener("input", () => {
      memDirty = true;
      numSw.textContent = rngSw.value;
    });
    const rngTtl = document.getElementById("rng-mglru-ttl");
    const numTtl = document.getElementById("num-mglru-ttl");
    rngTtl.addEventListener("input", () => {
      memDirty = true;
      numTtl.textContent = rngTtl.value + "ms";
    });
    (staticLists.pcBtns || []).forEach((btn) => {
      btn.addEventListener("click", () => {
        const pc = btn.getAttribute("data-pc");
        if (pc === null) return;
        memDirty = true;
        lastSyncedPc = pc;
        staticLists.pcBtns.forEach((b) => b.setAttribute("aria-pressed", b === btn ? "true" : "false"));
      });
    });
    document.getElementById("btn-mem-apply").addEventListener("click", () => {
      const sw = Math.max(0, Math.min(200, parseInt(rngSw.value, 10) || 0));
      const ttl = Math.max(0, Math.min(60000, parseInt(rngTtl.value, 10) || 0));
      const pc = /^[0-3]$/.test(lastSyncedPc) ? lastSyncedPc : "0";
      memDirty = false;
      runE404Command("mem swappiness " + sw, "Swappiness", null, { skipRefresh: true, skipAutoSave: true });
      if (isFeatAvail(currentState, "mglru_ttl_avail")) {
        runE404Command("mem page_cluster " + pc, "Page Cluster", null, { skipRefresh: true, skipAutoSave: true });
        runE404Command("mem mglru_ttl " + ttl, "MGLRU TTL");
      } else {
        runE404Command("mem page_cluster " + pc, "Page Cluster");
      }
    });

    ["hue", "sat", "val", "cont"].forEach((k) => {
      const rng = document.getElementById("rng-kcal-" + k);
      const num = document.getElementById("num-kcal-" + k);
      if (!rng || !num) return;
      rng.addEventListener("input", () => {
        hsicDirty = true;
        num.textContent = rng.value;
      });
    });
    document.getElementById("btn-kcal-hsic-apply").addEventListener("click", () => {
      const h = Math.max(0, Math.min(1536, parseInt(document.getElementById("rng-kcal-hue").value, 10) || 0));
      const sa = Math.max(128, Math.min(383, parseInt(document.getElementById("rng-kcal-sat").value, 10) || 255));
      const va = Math.max(128, Math.min(383, parseInt(document.getElementById("rng-kcal-val").value, 10) || 255));
      const co = Math.max(128, Math.min(383, parseInt(document.getElementById("rng-kcal-cont").value, 10) || 255));
      hsicDirty = false;
      lastSyncedHsic = "";
      runE404Command("kcal hsic " + h + " " + sa + " " + va + " " + co, "KCAL HSIC");
    });

    document.querySelectorAll(".kcal-preset").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = btn.getAttribute("data-preset");
        if (p) {
          kcalDirty = false;
          lastSyncedKcal = "";
          runE404Command("kcal " + p, "KCAL: " + p);
        }
      });
    });

    ["r", "g", "b"].forEach((ch) => {
      const rng = document.getElementById("rng-kcal-" + ch);
      const num = document.getElementById("num-kcal-" + ch);
      rng.addEventListener("input", () => {
        kcalDirty = true;
        num.textContent = rng.value;
      });
    });

    document.querySelectorAll(".rgb-step").forEach((btn) => {
      btn.addEventListener("click", () => {
        const ch = btn.getAttribute("data-ch");
        const delta = parseInt(btn.getAttribute("data-delta"), 10) || 0;
        const rng = document.getElementById("rng-kcal-" + ch);
        const num = document.getElementById("num-kcal-" + ch);
        const next = Math.max(35, Math.min(256, (parseInt(rng.value, 10) || 256) + delta));
        kcalDirty = true;
        rng.value = String(next);
        num.textContent = String(next);
      });
    });

    document.getElementById("btn-kcal-apply").addEventListener("click", () => {
      const r = Math.max(35, Math.min(256, parseInt(document.getElementById("rng-kcal-r").value, 10) || 256));
      const g = Math.max(35, Math.min(256, parseInt(document.getElementById("rng-kcal-g").value, 10) || 256));
      const b = Math.max(35, Math.min(256, parseInt(document.getElementById("rng-kcal-b").value, 10) || 256));
      kcalDirty = false;
      lastSyncedKcal = "";
      runE404Command("kcal " + r + " " + g + " " + b, "KCAL RGB");
    });

    ["cpu0", "cpu4", "cpu7", "gpu"].forEach((id) => {
      const selMin = document.getElementById("sel-clk-" + id + "-min");
      const selMax = document.getElementById("sel-clk-" + id + "-max");
      if (!selMin || !selMax) return;
      selMin.addEventListener("change", () => {
        clocksDirty = true;
        if (parseInt(selMin.value, 10) > parseInt(selMax.value, 10)) {
          selMax.value = selMin.value;
        }
      });
      selMax.addEventListener("change", () => {
        clocksDirty = true;
        if (parseInt(selMax.value, 10) < parseInt(selMin.value, 10)) {
          selMin.value = selMax.value;
        }
      });
    });

    document.getElementById("btn-clk-apply").addEventListener("click", () => {
      const vals = ["cpu0", "cpu4", "cpu7", "gpu"].flatMap((id) => [
        document.getElementById("sel-clk-" + id + "-min").value,
        document.getElementById("sel-clk-" + id + "-max").value,
      ]);
      if (vals.some((v) => !/^\d+$/.test(v))) return;
      clocksDirty = false;
      runE404Command("clock set " + vals.join(" "), "Clocks");
    });

    document.getElementById("btn-clk-reset").addEventListener("click", () => {
      clocksDirty = false;
      runE404Command("clock reset", "Clocks Default");
    });

    byId("btn-run-check").addEventListener("click", async () => {
      const outEl = byId("diag-output");
      outEl.removeAttribute("data-i18n");
      if (!hasBridge()) {
        outEl.textContent = t("readonlyMsg");
        return;
      }
      const cmd = E404_FIND_SHELL + "\n" + '[ -n "$E404_BIN" ] && "$E404_BIN" check';
      const res = await execShell(cmd);
      const clean = (res.stdout || res.stderr || t("cmdFailed")).replace(/\x1b\[[0-9;]*m/g, "").trim();
      outEl.textContent = clean;
    });

    byId("btn-export-diag").addEventListener("click", async () => {
      if (diagBusy) return;
      const outEl = byId("diag-output");
      if (!hasBridge()) {
        showToast(t("readonlyMsg"), "error");
        return;
      }
      diagBusy = true;
      try {
        const cmd = E404_FIND_SHELL + "\n" + '[ -n "$E404_BIN" ] && "$E404_BIN" export_diag';
        const res = await execShell(cmd, 12000);
        const clean = (res.stdout || res.stderr || t("cmdFailed")).trim();
        outEl.removeAttribute("data-i18n");
        outEl.textContent = clean;
        showToast(res.errno === 0 ? clean || t("exportDiagDone") : clean || t("cmdFailed"), res.errno === 0 ? "ok" : "error");
      } finally {
        diagBusy = false;
      }
    });

    document.getElementById("btn-cpu-bench-toggle").addEventListener("click", () => {
      if (benchState.cpu.running) stopCpuBench("stopped");
      else startCpuBench();
    });
    document.getElementById("btn-cpu-bench-reset").addEventListener("click", () => stopCpuBench("reset"));

    document.getElementById("btn-gpu-bench-toggle").addEventListener("click", () => {
      if (benchState.gpu.running) stopGpuBench("stopped");
      else startGpuBench();
    });
    document.getElementById("btn-gpu-bench-reset").addEventListener("click", () => stopGpuBench("reset"));

    function openUpdatesTab() {
      const updTab = document.getElementById("tab-updates");
      if (updTab && activateTabFn) {
        activateTabFn(updTab, false);
        const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
      }
    }
    document.getElementById("btn-banner-open-updates").addEventListener("click", openUpdatesTab);
    const btnCompatUpd = document.getElementById("btn-compat-open-updates");
    if (btnCompatUpd) btnCompatUpd.addEventListener("click", openUpdatesTab);
    document.getElementById("btn-ov-open-updates").addEventListener("click", openUpdatesTab);
    const btnQaUpdates = byId("btn-qa-updates");
    if (btnQaUpdates) btnQaUpdates.addEventListener("click", openUpdatesTab);
    const btnQaCheck = byId("btn-qa-check");
    if (btnQaCheck) {
      btnQaCheck.addEventListener("click", () => {
        const dispTab = byId("tab-display");
        if (dispTab && activateTabFn) activateTabFn(dispTab, false);
        const runBtn = byId("btn-run-check");
        if (runBtn) runBtn.click();
        const diag = byId("diag-output");
        if (diag && typeof diag.scrollIntoView === "function") {
          const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          diag.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
        }
      });
    }
    const btnQaExport = byId("btn-qa-export");
    if (btnQaExport) {
      btnQaExport.addEventListener("click", () => {
        const expBtn = byId("btn-export-diag");
        if (expBtn) expBtn.click();
      });
    }
    document.getElementById("btn-check-updates").addEventListener("click", () => checkGithubUpdates(true));
    document.getElementById("btn-upd-retry").addEventListener("click", () => checkGithubUpdates(true));
  }

  let activePollMs = 0;

  function getDesiredPollIntervalMs() {
    const batPct = parseInt(currentState.bat_cap, 10);
    const lowBatDischarging = !Number.isNaN(batPct) && batPct > 0 && batPct < 20 && currentState.bat_stat !== "Charging";
    const calmTab = activePanelId === "panel-display" || activePanelId === "panel-updates" || (activePanelId === "panel-benchmark" && !benchState.cpu.running && !benchState.gpu.running);
    return lowBatDischarging || calmTab ? 6000 : 2500;
  }

  function startPolling() {
    const wantMs = getDesiredPollIntervalMs();
    if (!liveEnabled || !hasBridge() || document.hidden) {
      if (pollTimer) {
        clearInterval(pollTimer);
        pollTimer = null;
      }
      activePollMs = 0;
      return;
    }
    if (pollTimer && activePollMs === wantMs) return;
    if (pollTimer) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
    activePollMs = wantMs;
    pollTimer = setInterval(() => refreshTelemetry(false), wantMs);
  }

  window.addEventListener("error", () => {
    pollInFlight = false;
  });

  window.addEventListener("unhandledrejection", (ev) => {
    pollInFlight = false;
    if (ev && typeof ev.preventDefault === "function") ev.preventDefault();
  });

  window.addEventListener("pagehide", () => {
    if (pollTimer) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
    if (toastTimer) clearTimeout(toastTimer);
    if (bootSaveTimer) clearTimeout(bootSaveTimer);
    if (syncTimer) clearTimeout(syncTimer);
    if (glintTimer) clearTimeout(glintTimer);
    if (benchState.cpu.running) stopCpuBench("stopped");
    if (benchState.gpu.running) stopGpuBench("stopped");
    const vid = byId("hero-video");
    if (vid) { try { vid.pause(); } catch (_) {} }
  });

  let heroVideoVisible = true;
  let heroReducedMotion = false;
  let heroUserPaused = false;

  function renderHeroVidBtn() {
    const btn = byId("btn-hero-vid");
    const icon = byId("icon-hero-vid");
    if (!btn) return;
    const paused = Boolean(heroUserPaused);
    btn.setAttribute("aria-pressed", paused ? "true" : "false");
    const lbl = paused ? t("videoPlayAria") : t("videoPauseAria");
    btn.setAttribute("aria-label", lbl);
    btn.setAttribute("title", lbl);
    if (icon) {
      icon.innerHTML = paused
        ? '<polygon points="7 5 19 12 7 19 7 5"/>'
        : '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>';
    }
  }

  function syncHeroVideo() {
    const vid = byId("hero-video");
    if (!vid) return;
    const benchBusy = Boolean((benchState.cpu && benchState.cpu.running) || (benchState.gpu && benchState.gpu.running));
    const shouldPlay = !document.hidden && heroVideoVisible && !heroReducedMotion && !heroUserPaused && !benchBusy;
    if (shouldPlay) {
      try {
        vid.muted = true;
        const p = vid.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
      } catch (_) {}
      if (!heroReducedMotion && vid.readyState >= 2) vid.classList.add("is-playing");
    } else {
      try {
        vid.pause();
      } catch (_) {}
      if (heroReducedMotion || heroUserPaused) vid.classList.remove("is-playing");
    }
  }

  function setupHeroVideo() {
    const vid = byId("hero-video");
    if (!vid) return;
    vid.muted = true;
    heroUserPaused = safeGetStorage("e404_video_paused") === "1";
    const mql = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    heroReducedMotion = Boolean(mql && mql.matches);
    const markReady = () => {
      if (!heroReducedMotion && !heroUserPaused && vid.readyState >= 2) vid.classList.add("is-playing");
    };
    vid.addEventListener("loadeddata", markReady);
    vid.addEventListener("playing", markReady);
    vid.addEventListener("error", () => {
      vid.classList.remove("is-playing");
    });
    const vidBtn = byId("btn-hero-vid");
    if (vidBtn) {
      vidBtn.addEventListener("click", () => {
        heroUserPaused = !heroUserPaused;
        safeSetStorage("e404_video_paused", heroUserPaused ? "1" : "0");
        renderHeroVidBtn();
        syncHeroVideo();
      });
    }
    if (mql) {
      const onMotion = (ev) => {
        heroReducedMotion = Boolean(ev.matches);
        if (heroReducedMotion) vid.classList.remove("is-playing");
        else markReady();
        syncHeroVideo();
      };
      if (typeof mql.addEventListener === "function") mql.addEventListener("change", onMotion);
      else if (typeof mql.addListener === "function") mql.addListener(onMotion);
    }
    const heroEl = vid.closest(".vector-hero");
    if (heroEl && typeof IntersectionObserver === "function") {
      const io = new IntersectionObserver((entries) => {
        heroVideoVisible = Boolean(entries[0] && entries[0].isIntersecting);
        syncHeroVideo();
      }, { threshold: 0.05 });
      io.observe(heroEl);
    }
    renderHeroVidBtn();
    syncHeroVideo();
  }

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && liveEnabled && hasBridge()) {
      refreshTelemetry(true);
    }
    startPolling();
    syncHeroVideo();
  });

  document.addEventListener("DOMContentLoaded", () => {
    if (typeof window.ksu === "object" && typeof window.ksu.enableInsets === "function") {
      try {
        window.ksu.enableInsets(true);
      } catch (_) {}
    }
    lang = detectInitialLang();
    const savedTheme = safeGetStorage("e404_theme");
    theme = savedTheme === "light" || savedTheme === "dark" ? savedTheme : "dark";
    staticLists.profileBtns = Array.from(document.querySelectorAll("[data-profile]"));
    staticLists.zramBtns = Array.from(document.querySelectorAll(".zram-btn"));
    staticLists.qdiscBtns = Array.from(document.querySelectorAll(".qdisc-btn"));
    staticLists.pcBtns = Array.from(document.querySelectorAll(".pc-btn"));
    staticLists.battProfBtns = Array.from(document.querySelectorAll(".batt-prof-btn"));
    staticLists.kcalBtns = Array.from(document.querySelectorAll(".kcal-preset, .rgb-step"));
    staticLists.kcalInputs = ["r", "g", "b", "hue", "sat", "val", "cont"].map((k) => document.getElementById("rng-kcal-" + k)).filter(Boolean);
    setupTabs();
    bindEvents();
    applyTranslations();
    loadGithubCache();
    renderUpdatesUI();
    refreshTelemetry();
    updateCpuBenchUI();
    updateGpuBenchUI();
    setupHeroVideo();
    startPolling();
    checkGithubUpdates(false);
  });
})();
