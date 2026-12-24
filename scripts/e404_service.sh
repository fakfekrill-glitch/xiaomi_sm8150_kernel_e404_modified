#!/system/bin/sh
# E404 Kernel Boot Persistence Service
# Defaults fresh installs to Performance and reapplies saved settings from /data/adb/e404_boot.conf.

MODDIR="${0%/*}"
CONF="/data/adb/e404_boot.conf"

_wait=0
while [ "$_wait" -lt 30 ]; do
    [ "$(getprop sys.boot_completed 2>/dev/null)" = "1" ] && break
    sleep 2
    _wait=$((_wait + 1))
done

E404_BIN=""
for _b in "$MODDIR/system/bin/e404" /data/adb/ksu/bin/e404 /system/bin/e404; do
    if [ -x "$_b" ]; then
        E404_BIN="$_b"
        break
    fi
done
[ -n "$E404_BIN" ] || exit 0

export E404_NO_SU=1

if [ ! -r "$CONF" ]; then
    /system/bin/sh "$E404_BIN" profile performance >/dev/null 2>&1 || true
    exit 0
fi

P_PROFILE="performance"
P_FAS=""
P_GAME=""
P_TCP=""
P_QDISC=""
P_FC=""
P_CHGSTOP=""
P_WB=""
P_HBM=""
P_DT2W=""
P_KCAL=""
P_KCAL_HSIC=""
P_ZRAM=""
P_SWAPPINESS=""
P_PAGE_CLUSTER=""
P_MGLRU_TTL=""
P_CPU0_MIN=""
P_CPU0_MAX=""
P_CPU4_MIN=""
P_CPU4_MAX=""
P_CPU7_MIN=""
P_CPU7_MAX=""
P_GPU_MIN=""
P_GPU_MAX=""
P_BATT_PROFILE=""
P_BATT_CAP_MAH=""
P_KGSL_ZERO=""
P_FILE_SYNC=""
P_BG_BLOCKLIST=""
P_IO_SCHED=""
P_IO_RA_KB=""
P_IO_NR_REQ=""
P_VIB_VMAX_MV=""
P_FAS_BOOST_MS=""
P_FAS_BIG_PRIME=""
P_F2FS_ATGC_EN=""
P_F2FS_ATGC_W=""

while IFS='=' read -r _k _v || [ -n "$_k" ]; do
    case "$_k" in
        ''|\#*) continue ;;
        PROFILE) P_PROFILE="$_v" ;;
        FAS) P_FAS="$_v" ;;
        GAME) P_GAME="$_v" ;;
        TCP_CC) P_TCP="$_v" ;;
        QDISC) P_QDISC="$_v" ;;
        FORCE_FC) P_FC="$_v" ;;
        CHG_STOP) P_CHGSTOP="$_v" ;;
        UFS_WB) P_WB="$_v" ;;
        HBM) P_HBM="$_v" ;;
        DT2W) P_DT2W="$_v" ;;
        KCAL_RGB) P_KCAL="$_v" ;;
        KCAL_HSIC) P_KCAL_HSIC="$_v" ;;
        ZRAM_ALGO) P_ZRAM="$_v" ;;
        SWAPPINESS) P_SWAPPINESS="$_v" ;;
        PAGE_CLUSTER) P_PAGE_CLUSTER="$_v" ;;
        MGLRU_TTL) P_MGLRU_TTL="$_v" ;;
        CPU0_MIN) P_CPU0_MIN="$_v" ;;
        CPU0_MAX) P_CPU0_MAX="$_v" ;;
        CPU4_MIN) P_CPU4_MIN="$_v" ;;
        CPU4_MAX) P_CPU4_MAX="$_v" ;;
        CPU7_MIN) P_CPU7_MIN="$_v" ;;
        CPU7_MAX) P_CPU7_MAX="$_v" ;;
        GPU_MIN) P_GPU_MIN="$_v" ;;
        GPU_MAX) P_GPU_MAX="$_v" ;;
        BATT_PROFILE) P_BATT_PROFILE="$_v" ;;
        BATT_CAP_MAH) P_BATT_CAP_MAH="$_v" ;;
        KGSL_SKIP_ZERO) P_KGSL_ZERO="$_v" ;;
        FILE_SYNC) P_FILE_SYNC="$_v" ;;
        BG_BLOCKLIST) P_BG_BLOCKLIST="$_v" ;;
        IO_SCHED) P_IO_SCHED="$_v" ;;
        IO_RA_KB) P_IO_RA_KB="$_v" ;;
        IO_NR_REQ) P_IO_NR_REQ="$_v" ;;
        VIB_VMAX_MV) P_VIB_VMAX_MV="$_v" ;;
        FAS_BOOST_MS) P_FAS_BOOST_MS="$_v" ;;
        FAS_BIG_PRIME) P_FAS_BIG_PRIME="$_v" ;;
        F2FS_ATGC_EN) P_F2FS_ATGC_EN="$_v" ;;
        F2FS_ATGC_W) P_F2FS_ATGC_W="$_v" ;;
    esac
done < "$CONF"

case "$P_PROFILE" in
    battery|balanced|performance)
        /system/bin/sh "$E404_BIN" profile "$P_PROFILE" >/dev/null 2>&1 || true
        ;;
esac

case "$P_FAS" in
    0|1) /system/bin/sh "$E404_BIN" fas "$P_FAS" >/dev/null 2>&1 || true ;;
esac

case "$P_GAME" in
    0|1) /system/bin/sh "$E404_BIN" game "$P_GAME" >/dev/null 2>&1 || true ;;
esac

apply_cpu_boot() {
    _pol="$1"
    _cmin="$2"
    _cmax="$3"
    case "$_cmin:$_cmax" in
        *:[!0-9]*|[!0-9]*:*) return 0 ;;
    esac
    [ -n "$_cmin" ] && [ -n "$_cmax" ] && [ "$_cmin" -gt 0 ] 2>/dev/null && [ "$_cmax" -ge "$_cmin" ] 2>/dev/null || return 0
    /system/bin/sh "$E404_BIN" clock cpu "$_pol" "$_cmin" "$_cmax" >/dev/null 2>&1 || true
}

apply_cpu_boot 0 "$P_CPU0_MIN" "$P_CPU0_MAX"
apply_cpu_boot 4 "$P_CPU4_MIN" "$P_CPU4_MAX"
apply_cpu_boot 7 "$P_CPU7_MIN" "$P_CPU7_MAX"

if [ -n "$P_GPU_MIN" ] && [ -n "$P_GPU_MAX" ]; then
    case "$P_GPU_MIN:$P_GPU_MAX" in
        *:[!0-9]*|[!0-9]*:*) ;;
        *)
            if [ "$P_GPU_MIN" -gt 0 ] 2>/dev/null && [ "$P_GPU_MAX" -ge "$P_GPU_MIN" ] 2>/dev/null; then
                /system/bin/sh "$E404_BIN" clock gpu "$P_GPU_MIN" "$P_GPU_MAX" >/dev/null 2>&1 || true
            fi
            ;;
    esac
fi

case "$P_TCP" in
    ''|*[!a-zA-Z0-9_-]*) ;;
    *) /system/bin/sh "$E404_BIN" net tcp "$P_TCP" >/dev/null 2>&1 || true ;;
esac

case "$P_QDISC" in
    fq_codel|cake|fq)
        /system/bin/sh "$E404_BIN" net qdisc "$P_QDISC" >/dev/null 2>&1 || true
        ;;
esac

case "$P_FC" in
    0|1) /system/bin/sh "$E404_BIN" fc "$P_FC" >/dev/null 2>&1 || true ;;
esac

case "$P_CHGSTOP" in
    off|0)
        /system/bin/sh "$E404_BIN" chgstop off >/dev/null 2>&1 || true
        ;;
    ''|*[!0-9]*) ;;
    *)
        if [ "$P_CHGSTOP" -ge 50 ] && [ "$P_CHGSTOP" -le 100 ]; then
            /system/bin/sh "$E404_BIN" chgstop "$P_CHGSTOP" >/dev/null 2>&1 || true
        fi
        ;;
esac

case "$P_WB" in
    0|1) /system/bin/sh "$E404_BIN" wb "$P_WB" >/dev/null 2>&1 || true ;;
esac

case "$P_HBM" in
    0|1) /system/bin/sh "$E404_BIN" hbm "$P_HBM" >/dev/null 2>&1 || true ;;
esac

case "$P_DT2W" in
    0|1) /system/bin/sh "$E404_BIN" dt2w "$P_DT2W" >/dev/null 2>&1 || true ;;
esac

case "$P_ZRAM" in
    lz4|zstd|lzo|lzo-rle)
        /system/bin/sh "$E404_BIN" mem zram "$P_ZRAM" --boot >/dev/null 2>&1 || true
        ;;
esac

case "$P_SWAPPINESS" in
    ''|*[!0-9]*) ;;
    *) /system/bin/sh "$E404_BIN" mem swappiness "$P_SWAPPINESS" >/dev/null 2>&1 || true ;;
esac

case "$P_PAGE_CLUSTER" in
    0|1|2|3) /system/bin/sh "$E404_BIN" mem page_cluster "$P_PAGE_CLUSTER" >/dev/null 2>&1 || true ;;
esac

case "$P_MGLRU_TTL" in
    ''|*[!0-9]*) ;;
    *) /system/bin/sh "$E404_BIN" mem mglru_ttl "$P_MGLRU_TTL" >/dev/null 2>&1 || true ;;
esac

if [ -n "$P_KCAL_HSIC" ]; then
    _old_ifs="$IFS"
    IFS=/
    set -- $P_KCAL_HSIC
    IFS="$_old_ifs"
    if [ "$#" -eq 4 ]; then
        /system/bin/sh "$E404_BIN" kcal hsic "$1" "$2" "$3" "$4" >/dev/null 2>&1 || true
    fi
fi

if [ -n "$P_KCAL" ]; then
    _old_ifs="$IFS"
    IFS=/
    set -- $P_KCAL
    IFS="$_old_ifs"
    if [ "$#" -eq 3 ]; then
        /system/bin/sh "$E404_BIN" kcal "$1" "$2" "$3" >/dev/null 2>&1 || true
    fi
fi

# Apply battery and advanced overrides after profile so saved values win.
case "$P_BATT_PROFILE" in
    0|1|2) /system/bin/sh "$E404_BIN" batt profile "$P_BATT_PROFILE" >/dev/null 2>&1 || true ;;
esac

case "$P_BATT_CAP_MAH" in
    0) /system/bin/sh "$E404_BIN" batt cap 0 >/dev/null 2>&1 || true ;;
    ''|*[!0-9]*) ;;
    *)
        if [ "$P_BATT_CAP_MAH" -ge 2000 ] && [ "$P_BATT_CAP_MAH" -le 10000 ]; then
            /system/bin/sh "$E404_BIN" batt cap "$P_BATT_CAP_MAH" >/dev/null 2>&1 || true
        fi
        ;;
esac

case "$P_KGSL_ZERO" in
    0|1) /system/bin/sh "$E404_BIN" kgsl_zero "$P_KGSL_ZERO" >/dev/null 2>&1 || true ;;
esac

case "$P_FILE_SYNC" in
    0|1) /system/bin/sh "$E404_BIN" fsync "$P_FILE_SYNC" >/dev/null 2>&1 || true ;;
esac

if [ "$P_BG_BLOCKLIST" = "__EMPTY__" ]; then
    /system/bin/sh "$E404_BIN" bgblock clear >/dev/null 2>&1 || true
elif [ -n "$P_BG_BLOCKLIST" ]; then
    /system/bin/sh "$E404_BIN" bgblock "$P_BG_BLOCKLIST" >/dev/null 2>&1 || true
fi

case "$P_IO_SCHED" in
    ''|*[!a-zA-Z0-9_-]*) ;;
    *) /system/bin/sh "$E404_BIN" io sched "$P_IO_SCHED" >/dev/null 2>&1 || true ;;
esac

case "$P_IO_RA_KB" in
    ''|*[!0-9]*) ;;
    *) /system/bin/sh "$E404_BIN" io ra "$P_IO_RA_KB" >/dev/null 2>&1 || true ;;
esac

case "$P_IO_NR_REQ" in
    ''|*[!0-9]*) ;;
    *) /system/bin/sh "$E404_BIN" io nr "$P_IO_NR_REQ" >/dev/null 2>&1 || true ;;
esac

case "$P_VIB_VMAX_MV" in
    ''|*[!0-9]*) ;;
    *) /system/bin/sh "$E404_BIN" vib "$P_VIB_VMAX_MV" >/dev/null 2>&1 || true ;;
esac

case "$P_FAS_BOOST_MS" in
    ''|*[!0-9]*) ;;
    *) /system/bin/sh "$E404_BIN" fastune boost_ms "$P_FAS_BOOST_MS" >/dev/null 2>&1 || true ;;
esac

case "$P_FAS_BIG_PRIME" in
    0|1) /system/bin/sh "$E404_BIN" fastune big_prime "$P_FAS_BIG_PRIME" >/dev/null 2>&1 || true ;;
esac

case "$P_F2FS_ATGC_EN" in
    0|1) /system/bin/sh "$E404_BIN" f2fs_atgc enable "$P_F2FS_ATGC_EN" >/dev/null 2>&1 || true ;;
esac

case "$P_F2FS_ATGC_W" in
    ''|*[!0-9]*) ;;
    *) /system/bin/sh "$E404_BIN" f2fs_atgc weight "$P_F2FS_ATGC_W" >/dev/null 2>&1 || true ;;
esac
