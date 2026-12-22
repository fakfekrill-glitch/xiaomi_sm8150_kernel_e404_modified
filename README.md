# E404 Custom Kernel for POCO X3 Pro (`vayu`)

Languages: **English** | [Bahasa Indonesia](docs/README.id.md) | [Bahasa Melayu](docs/README.ms.md) | [中文](docs/README.zh.md) | [日本語](docs/README.ja.md) | [Русский](docs/README.ru.md) | [Español](docs/README.es.md) | [Português](docs/README.pt.md) | [Türkçe](docs/README.tr.md) | [Tiếng Việt](docs/README.vi.md) | [Deutsch](docs/README.de.md) | [Français](docs/README.fr.md)

Custom Linux `4.14.356` kernel (reporting `4.19.404R`) for the POCO X3 Pro (`vayu`, Qualcomm Snapdragon 860 / `SM8150-AC`). It ships with ReSukiSU / BakaSU (`v1.0.0-7-gfa2d5e6d`, version code `35348`), built-in SuSFS `v2.4.0` (works with either **BRENE `v0.0.79+`** or `susfs4ksu-module`), Multi-Gen LRU (MGLRU), Frame Aware Scaling (FAS), UFS 3.1 WriteBooster, TCP BBRv3 with `fq_codel` and `cake`, F2FS transparent compression, 7A / 33W+ charging with QC3.5 and USB-PD fixes, and the `v7.9` BakaSU WebUI control module.

![Device](https://img.shields.io/badge/Device-POCO%20X3%20Pro%20(vayu)-blue)
![SoC](https://img.shields.io/badge/SoC-Snapdragon%20860%20(SM8150--AC)-orange)
![Kernel](https://img.shields.io/badge/Kernel-4.14.356%20(4.19.404R)-green)
![Compiler](https://img.shields.io/badge/Compiler-Neutron%20Clang%2024%20(ThinLTO)-red)
![Android](https://img.shields.io/badge/Android-12%20to%2017%2B%20(crDroid%2012.13)-purple)
![Root](https://img.shields.io/badge/Root-BakaSU%20v1.0.0%20%2B%20SuSFS%20v2.4.0%20%2F%20BRENE-red)

## Which file to flash

Only POCO X3 Pro (`vayu`) is supported. `AnyKernel3` enforces `device.name1=vayu` and rejects other codenames.

| File | Use it on | Notes |
|---|---|---|
| `RE404-VAYU-ResukiSU-SuSFS-BPF.zip` | Android 15, 16, and 17+ AOSP ROMs (verified on crDroid 12.13 / Android 16) | Enables `CONFIG_ANDROID_16_BPF=y` for `NetBpfLoad`, offload, and tethering. |
| `RE404-VAYU-ResukiSU-SuSFS-NON-BPF.zip` | Android 12, 13, and 14 AOSP ROMs, MIUI 12.5/13/14, and HyperOS | Standard `netd` compatibility without Android 15/16+ BPF changes. |
| `E404-Kernel-Module-WebUI.zip` | BakaSU / KernelSU Manager (`v7.9`) | Standalone `e404_cli` WebUI module with boot persistence (`service.sh`) and internal `/system/bin/e404` backend. |

Both kernel zips already bundle the `v7.9` WebUI module under `tools/` and install it to `/data/adb/modules/e404_cli` when `/data` is decrypted during flash. Flash `E404-Kernel-Module-WebUI.zip` inside BakaSU / KernelSU Manager if `/data` was encrypted in recovery or when updating only the WebUI.

## Step-by-step installation (POCO X3 Pro `vayu`)

### Before you start
- Confirm your phone codename is `vayu` (`getprop ro.product.device` or check in recovery).
- Make sure the bootloader is unlocked and a custom recovery (OrangeFox or TWRP) is installed.
- Download the matching kernel zip (`BPF` or `NON-BPF`), plus `E404-Kernel-Module-WebUI.zip` (`v7.9`) in case recovery cannot decrypt `/data`.
- Keep at least 30% battery and copy the files to internal storage, an SD card, or USB OTG.

### Flashing steps
1. Power off the phone, then hold **Volume Up + Power** until OrangeFox or TWRP opens.
2. Enter your lock screen PIN or pattern if prompted so `/data` decrypts (this lets the kernel zip auto-install `e404_cli`).
3. Open **Backup**, select **Boot** (and optionally **DTBO**), and swipe to save a rollback copy.
4. Open **Install** (or **Files** in OrangeFox) and select the zip matching your ROM (`RE404-VAYU-ResukiSU-SuSFS-BPF.zip` for Android 15-17+ AOSP, or `RE404-VAYU-ResukiSU-SuSFS-NON-BPF.zip` for Android 12-14, MIUI, and HyperOS).
5. Swipe to flash and wait until `[done] E404 Kernel R7 flash complete.` appears. Do not wipe `data` or `system`.
6. Tap **Reboot System**. First boot can take slightly longer than normal.
7. Install the latest BakaSU / ReSukiSU Manager app if needed, then open the **Modules** tab.
8. Confirm `E404 Kernel Control & WebUI` (`v7.9`) is listed and tap **WebUI**. If it is missing (for example because `/data` was encrypted during flash), tap **Install**, pick `E404-Kernel-Module-WebUI.zip`, and reboot once.
9. In the WebUI **Display** tab, tap **Run check** to verify SELinux, MGLRU, ZRAM, UFS WriteBooster, qdisc, FAS, DT2W, battery profile, and 7A charging state. Use **Export log** to save a diagnostics file to `Download/`.

### Choosing BRENE or susfs4ksu-module (optional)
The kernel already has **SuSFS `v2.4.0`** compiled in. You can pair it with either userspace module:
- **BRENE `v0.0.79+`** (supports SuSFS `2.2.0`, `2.3.0`, `2.4.0`, and `2.4.0+`)
- **`susfs4ksu-module`**

Do not install both modules at the same time. To switch from `susfs4ksu-module` to BRENE without re-flashing the kernel:
1. Open BakaSU Manager, go to **Modules**, uninstall `susfs4ksu-module`, and reboot.
2. Install the BRENE `v0.0.79+` zip in BakaSU Manager and reboot again.

### Quick rollback
If something goes wrong or a ROM update refuses to boot, return to OrangeFox or TWRP, open **Restore**, pick your backed-up `Boot` image, swipe to restore, and reboot.

## Control panel (BakaSU WebUI `v7.9`)

We dropped Termux CLI installation and Termux path fallbacks so every setting lives in the BakaSU / KernelSU WebUI module (`e404_cli`). `/data/adb/modules/e404_cli/system/bin/e404` stays inside the module strictly as the root backend called by the WebUI and `service.sh` (with `E404_NO_SU=1`). Kernel zips no longer copy binaries into Termux, Magisk, `/data/adb/ksu/bin`, or `/data/local/tmp`.

What the 6 tabs cover:
- Overview shows live CPU, GPU, RAM, and battery graphs, profile switching (`battery`, `balanced`, `performance`), per-cluster CPU (`0`/`4`/`7`) and GPU frequency limits, FAS, Novatek gaming touch, and Memory & ZRAM tuning (`lz4`, `zstd 1.5.7`, `lzo-rle`, `swappiness`, `page-cluster`, MGLRU `min_ttl_ms`) with live compression ratio and physical RAM usage from `mm_stat`.
- Network manages TCP congestion control (`bbr` / BBRv3, `bbrplus`, `westwood`, `reno`), queue discipline (`fq_codel`, `cake`, `fq`), and interface reattachment.
- Power controls Force 7A Fast Charge, charge stop limit (`50` to `100%`), UFS 3.1 WriteBooster, battery profile (`5160` / `6000` / `6500 mAh`) plus custom `batt_capacity_mah` override (`0` restores learned capacity), and `/data/adb/e404_boot.conf` boot persistence (fresh installs default to `performance`).
- Display holds High Brightness Mode (HBM), Double Tap to Wake (`dt2w`), KCAL RGB presets and sliders, KCAL HSIC sliders (`hue`, `saturation`, `value`, `contrast`), **Run check**, **Export log**, and a collapsed **Advanced kernel tweaks** panel (`kgsl_skip_zeroing`, `file_sync`).
- Benchmark runs browser-based CPU and GPU throttling checks with live charts.
- Updates reads release notes and recent `main-susfs` commits from GitHub.

The interface supports dark and light modes, 12 languages (`en`, `id`, `ms`, `zh`, `ja`, `ru`, `es`, `pt`, `tr`, `vi`, `de`, `fr`, `245` keys each), sequential non-blocking command dispatch, and `hbm_mode = 2` normalization.

## Changelog

### `R7.2-SuSFS-v2.4.0` (current release)

Kernel and packaging:
- Updated the `KernelSU` submodule from `ee6f4c6d` to BakaSU **`v1.0.0-7-gfa2d5e6d`** (`versionCode 35348`, `4648` commits).
- Removed `static` from `inode_doinit_with_dentry` in `security/selinux/hooks.c` (lines `243` and `1487`) so BakaSU `v1.0.0` compiles cleanly with zero warnings or errors on both BPF and Non-BPF defconfigs.
- Confirmed compatibility with **BRENE `v0.0.79+`** alongside `susfs4ksu-module` on top of in-kernel SuSFS `v2.4.0`.
- Restricted `AnyKernel3/anykernel.sh`, `scripts/e404`, and all READMEs to target `vayu` only.

BakaSU WebUI (`v7.8` and `v7.9`):
- `v7.8`: fixed UFS 3.1 WriteBooster hex parsing (`0x0000000A`), `UFS_DIR` fallback retry, `boot_wb` idle handling and race locking; replaced `sed`/`head` config reads with zero-fork POSIX shell parsing; skipped `ip`/`tc` polling when the Network tab is hidden; added `byId()` caching, `btn-mem-apply` batching, and `requestAnimationFrame` transitions.
- `v7.9`: added Battery profile (`5160`/`6000`/`6500 mAh` boot-probe selector) and live `batt_capacity_mah` override (`0` auto or `2000-10000 mAh`), real ZRAM compression ratio and physical RAM readout from `/sys/block/zram0/mm_stat`, **Export log** diagnostics (`e404 export_diag` saving to `/sdcard/Download/e404_diag_<timestamp>.txt`), and a collapsed **Advanced kernel tweaks** panel (`kgsl_skip_zeroing`, `file_sync`) with safety warnings.
- `v7.9` responsiveness: moved post-write telemetry sync outside `cmdChain` using optimistic `statePatch` and a single coalesced `scheduleTelemetrySync(80)` poll (instant `0ms` rollback on error), cached static button lists (`staticLists`), trimmed auto-save debounce to `300ms`, tightened CSS transitions to `60-90ms`, and applied `content-visibility: auto` on below-the-fold Updates history.
- Updated `i18n.js` across all 12 languages (`245` keys each) and synced all 12 READMEs under `docs/`.

### `R7.1-SuSFS-v2.4.0` (`52b322bdf`)

Kernel and defconfigs (`vayu-bpf_defconfig`, `vayu_defconfig`):
- Switched legacy SQ I/O fallback from `cfq` to `noop` (`CONFIG_IOSCHED_NOOP=y`, `CONFIG_DEFAULT_NOOP=y`, `select IOSCHED_NOOP` in `block/Kconfig.iosched`, disabled `CONFIG_IOSCHED_CFQ` and `CONFIG_CFQ_GROUP_IOSCHED`). UFS still runs on `blk-mq` (`mq-deadline` and `kyber`).
- Added a NULL guard in `block/elevator.c` (`elevator_init`) so boot does not crash if no SQ scheduler is returned.
- Enabled `CONFIG_SND_HRTIMER=y`, `CONFIG_HID_BATTERY_STRENGTH=y`, `CONFIG_USB_UAS=y`, and `CONFIG_USB_NET_RNDIS_HOST=y`, and disabled `CONFIG_DRM_MSM_REGISTER_LOGGING`.
- Synced `CONFIG_USERFAULTFD=y` and `CONFIG_KALLSYMS_BASE_RELATIVE=y` to `vayu_defconfig` (Non-BPF) while keeping ThinLTO (`CONFIG_LTO_CLANG_THIN=y`) active on both variants.
- Reverted experimental `memcpy.S`, `INIT_STACK_ALL_ZERO`, and F2FS/ZSTD `-O3` changes that caused bootloops during testing; kept `CONFIG_INIT_STACK_NONE=y`.
- Updated the `compile.sh` completion banner to point to BakaSU WebUI instead of Termux CLI.

BakaSU WebUI (`v7.2` to `v7.7`):
- Removed Termux CLI installation and Termux fallback paths so all settings live in the `e404_cli` WebUI module (`scripts/e404` stays strictly internal as the root backend).
- Fixed live ZRAM compressor switching (`lz4` to `zstd 1.5.7`): checks live usage (`<= 256 MB` interactive, `<= 512 MB` with `--boot`) and `MemAvailable >= used + 1024 MB`, wraps `swapoff` in `timeout 12`, preserves swap priority (`-p`), rolls back on error, and queues `ZRAM_ALGO` for the next boot when memory is busy (returning exit `2`).
- Added `zramBusy` double-tap guard, `22000 ms` timeout on `mem zram`, deferred badge (`lz4 -> zstd (reboot)`), and queue preservation across auto-saves in `app.js`.
- Reworked `style.css` into a dark obsidian and light silver liquid-glass layout with `backdrop-filter` limited to the header and toast, 2-column CPU/GPU telemetry bay at `>= 520px`, `44px` minimum tap targets, and `prefers-reduced-motion: reduce` support.
- Added `safeGetStorage`/`safeSetStorage`, `pollStartedAt` 10-second watchdog, polling pause during benchmarks, `error`/`unhandledrejection`/`pagehide` cleanup, and eliminated duplicate chart points when switching tabs, themes, or languages.
- Changed live polling to `2000 ms` (`2s`) with a 30-sample (`60s`) chart window and updated all UI copy to match.
- Rewrote copy across all languages to remove stiff wording and filler, and added `tr` (Turkish), `vi` (Vietnamese), `de` (German), and `fr` (French) for 12 languages total (`226` keys each).
- Added localized README files matching all 12 WebUI languages under `docs/`.

<details>
<summary>Internal backend reference (<code>scripts/e404</code>)</summary>

`scripts/e404` is invoked by the WebUI and `service.sh` rather than installed for Termux.

| Command | Aliases | Arguments | Purpose |
|---|---|---|---|
| `e404` | none | none | Print hardware, clock, RAM, ZRAM, network, battery, charging wattage, and tuning summary |
| `e404 -w` | `--watch`, `watch` | none | Refresh telemetry every `0.8` to `1` s |
| `e404 ram` | none | `[-w \| --watch \| watch]` | Show RAM bar, cache + slab, swap/ZRAM ratio and compressor, ION pool, and VM sysctls |
| `e404 profile [mode]` | `prof` | `battery`, `balanced`, `performance` | Print or apply profile preset |
| `e404 clock [args]` | `clk`, `freq` | `cpu`, `gpu`, `reset` | Set CPU cluster (`0`, `4`, `7`) and GPU min/max frequencies or reset to defaults |
| `e404 mem [subcmd]` | none | `zram`, `swappiness`, `page_cluster`, `mglru_ttl` | Switch ZRAM compressor (checks free RAM before `swapoff`) or tune VM and MGLRU TTL |
| `e404 fc [val]` | none | `1`, `0` | Read or toggle Force 7A Fast Charge |
| `e404 chgstop [val]` | `charge` | `50-100`, `off` | Set or disable charge stop limit percentage |
| `e404 hbm [val]` | none | `1`, `0` | Read or toggle display HBM (`hbm` / `hbm_mode`) |
| `e404 dt2w [val]` | none | `1`, `0` | Read or toggle Double Tap to Wake (`/sys/touchpanel/double_tap`) |
| `e404 kcal [args]` | none | `default`, `amoled`, `natural`, `cool`, `night`, `R G B`, `hsic H S V C` | Set KCAL preset, RGB (`20-256`), or HSIC (`hue 0-1536`, `sat/val/cont 128-383`) |
| `e404 wb [val]` | none | `1`, `0` | Read or toggle UFS 3.1 WriteBooster (`wb_on`) |
| `e404 net [subcmd]` | none | `status`, `tcp`, `qdisc`, `reset` | Inspect or set TCP congestion control and default qdisc |
| `e404 cake [mode] [if]` | none | `on`, `off`, `fq` | Switch qdisc between `cake`, `fq_codel` (default), and `fq` |
| `e404 fas [val]` | none | `1`, `0` | Read or toggle Frame Aware Scaling (`/sys/kernel/e404/fas`) |
| `e404 game [val]` | none | `1`, `0` | Read or toggle Novatek gaming touch mode |
| `e404 batt [subcmd]` | `battery` | `profile <0\|1\|2>`, `cap <0\|2000-10000>` | Read or set battery profile or live `charge_full` capacity override |
| `e404 kgsl_zero [val]` | `kgsl` | `1`, `0` | Read or toggle `/sys/kernel/e404/kgsl_skip_zeroing` |
| `e404 fsync [val]` | `file_sync` | `1`, `0` | Read or toggle `/sys/kernel/e404/file_sync` |
| `e404 export_diag` | `diag` | none | Save diagnostics report (`uname -a`, check, boot config, `dmesg` tail) to `Download/` |
| `e404 check` | `status` | none | Inspect SELinux, SuSFS, MGLRU, PSI, ZRAM, VM settings, UFS WriteBooster, CAKE, DT2W, FAS, GPU, battery, and charging |

Boolean toggles (`fc`, `fas`, `game`, `hbm`, `dt2w`, `wb`) also accept `on`, `ON`, `true`, `enable` for `1` and `off`, `OFF`, `false`, `disable` for `0`.

Profile presets (`e404 profile`):

| Mode | Aliases | FAS profile | Gaming touch | Adreno Idler | AdrenoBoost | KGSL skip zeroing | KGSL idle timer | UFS `sda` scheduler | UFS WB |
|---|---|---|---|---|---|---|---|---|---|
| `battery` | `bat` | `0` (Battery) | Off (`0`) | `Y` (on) | `0` | `0` | `50` ms | `mq-deadline` | `0` |
| `balanced` | `bal` | `1` (Balanced) | Off (`0`) | `Y` (on) | `0` | `0` | `80` ms | `kyber` | `1` |
| `performance` | `perf`, `gaming`, `game` | `2` (Gaming) | On (`override=2`, `game_mode=1`, `active_mode=1`) | `N` (off) | `2` | `0` | `120` ms | `kyber` | `1` |

</details>

## What changed under the hood

### Compatibility and compiler setup

| Item | Details |
|---|---|
| Devices | Xiaomi POCO X3 Pro (`vayu` only) |
| SoC | Qualcomm Snapdragon 860 (`SM8150-AC`) |
| Base | Linux `4.14.356` (`UTS_RELEASE="4.19.404R"` via `scripts/POST-GEN.sh`; `com.android.settings` shows `6.18.404R`) |
| Toolchain | Neutron Clang `24.0.0` + Neutron LLD `24.0.0`, `CONFIG_LTO_CLANG_THIN=y` (`peter@Arch`) |
| Build flags | `-march=armv8.2-a+lse+dotprod+fp16`, `-mtune=cortex-a76`, `CONFIG_RELR=y`, selective `-O3` on `mm/`, `kernel/sched/`, and `drivers/gpu/msm/` |

- Backports Linux `5.15` Android Binder IPC, `clone3()`, and `bpf_atomic` with `CONFIG_BPF_UNPRIV_DEFAULT_OFF=y`, plus Linux `5.10` RCU and ZRAM subsystems.
- Replaces `arch/arm64/lib/` routines (`memchr.S`, `memcmp.S`, `strcmp.S`, `strlen.S`, and `strncmp.S`) with Arm Optimized Routines AArch64 implementations.
- Enables Kryo 485 hardware LSE atomics and crypto (`CRC32`, `SHA-512`, scalar and NEON `Poly1305`, `ChaCha20 NEON`, bit-sliced `AES NEON`).
- Includes `kernel/rseq.c` (`HAVE_RSEQ`, `CONFIG_RSEQ`) wired into scheduler and signal paths, while keeping `# CONFIG_RSEQ is not set` in both R7 defconfigs for boot stability.
- Syncs `CONFIG_USERFAULTFD=y` and `CONFIG_KALLSYMS_BASE_RELATIVE=y` to `vayu_defconfig` (Non-BPF), enables `CONFIG_SND_HRTIMER=y`, `CONFIG_HID_BATTERY_STRENGTH=y`, `CONFIG_USB_UAS=y`, and `CONFIG_USB_NET_RNDIS_HOST=y`, and keeps WireGuard (`CONFIG_WIREGUARD=y`, already matching `wireguard-linux-compat v1.0.20220627`), multi-IR, and `pstore` (`ramoops`) built in.
- Disables unused `CONFIG_EDAC`, `CONFIG_QCOM_DLOAD_MODE`, legacy `CONFIG_IOSCHED_CFQ`, and `CONFIG_DRM_MSM_REGISTER_LOGGING`, compiling both defconfigs with zero warnings.
- Fixes slow UI animations on HyperOS, removes the post-reboot 60Hz lock, drops the 140 MHz Adreno idle step, and turns off Content Adaptive Backlight Control (CABC).

### Memory, MGLRU, and storage

- Enables MGLRU (`CONFIG_LRU_GEN=y`, `MAX_NR_GENS = 4`, `MAX_NR_TIERS = 4`, `lru_gen_min_ttl = 0` ms) with `CONFIG_PSI=y` and Simple LMK (`256` MB minfree, `200` ms timeout).
- Fixes `vmpressure_global()` in `mm/vmpressure.c` to skip zero-scanned non-critical global events so aging passes stop sending false `pressure = 100` spikes to Simple LMK, and keeps deactivated clean file pages inside MGLRU lists in `lru_deactivate_file_fn()`.
- Fixes the `clear_shadow_from_swap_cache()` radix-tree race, caps ION system-heap pools at `128` MB with atomic accounting, fixes KGSL DT leaks, always runs `dmac_flush_range()` on pooled pages in `drivers/gpu/msm/kgsl_pool.c` even when `kgsl_skip_zeroing` is non-zero, removes the duplicate `atomic_long_dec(&mm->nr_ptes)` in `mm/khugepaged.c`, updates `try_to_unmap()` callers in `mm/huge_memory.c` and `mm/migrate.c`, fixes `__set_oom_adj()` task-struct lifetime in `fs/proc/base.c`, and moves `e404_attributes` and SuSFS lookup tables to RCU/spinlock-safe paths.
- Sets LZ4 as the default ZRAM compressor (`CONFIG_ZRAM_DEF_COMP_LZ4=y`, with `zstd` `1.5.7` and `lzo` built in), enables `CONFIG_ZRAM_WRITEBACK=y`, moves LZ4 workspaces off the stack (`lib/lz4/`), and sets `page_cluster = 0`, `vm_swappiness = 100`, `dirty_background_ratio = 5`, `vm_dirty_ratio = 15`, `watermark_scale_factor = 100`, and `sysctl_vfs_cache_pressure = 100`.
- Runs SCSI/UFS on `blk-mq` (`CONFIG_SCSI_MQ_DEFAULT=y`) with `mq-deadline` and `kyber`, enables UFS 3.1 WriteBooster (`UFSHCD_CAP_WB_EN`, `UFS_DEVICE_QUIRK_SUPPORT_EXTENDED_FEATURES`, runtime `wb_on`), guards `vccq_parent` suspend shutoff when `b_rpm_dev_flush_capable` is set, and runs per-CPU high-priority EROFS decompression workers (`CONFIG_EROFS_FS_PCPU_KTHREAD_HIPRI=y`).
- Enables F2FS transparent compression (`LZO`, `LZ4`, `ZSTD`), fixes `size_t` return handling, null-page checks, and `cc->cpages` cleanup in `fs/f2fs/compress.c`, clears `SBI_CP_DISABLED` on checkpoint write failure in `fs/f2fs/super.c`, and keeps UFS inline hardware encryption active (`CONFIG_SCSI_UFS_CRYPTO_QTI=y`).

### CPU scheduling, GPU, and IRQ balancing

- Uses CASS (`CONFIG_SCHED_CASS=y`), `UCLAMP` (`20` buckets, `CONFIG_UCLAMP_ASSIST=y`), `CONFIG_PELT_UTIL_HALFLIFE_8=y` (`8` ms), `HZ = 250`, and `schedutil` with `rate_limit_us = 1000` (`1` ms).
- Drives refresh-rate-aware touch and GPU render boosting through Frame Aware Scaling (`CONFIG_SCHED_FAS=y` in `kernel/sched/fas.c`), defaulting to `fas_profile = 2` (Gaming; switchable to `0` Battery or `1` Balanced), with `50` ms touch boost (`150` ms cooldown) and `50` to `200` ms adaptive `cmdbatch` boost:
  - Above `90Hz`: Little (`0-3`) floor `1804800` kHz, Big (`4-6`) floor `940800` kHz on touch, Prime (`7`) floor `1056000` kHz on touch.
  - At `75` to `90Hz`: Little floor `1401600` kHz, Big and Prime floors `825600` kHz on touch.
  - At `60Hz` or lower: skips FAS boost to save idle power.
  - Continuous GPU `cmdbatch` activity raises only the Little cluster, using a single-active `fas_wq` (`max_active = 1`) to avoid expiry races.
- Defaults Adreno Idler to off (`adreno_idler_active = false`) and AdrenoBoost to `2` in `drivers/devfreq/governor_msm_adreno_tz.c`.
- Enables `CONFIG_DEVFREQ_BOOST=y` for DDR/LLCC scaling (`3879` MHz, `58` ms input boost, `1000` ms wake boost) and `CONFIG_IRQ_SBALANCE=y` (`10000` ms poll, `1024` threshold, excluding CPUs `3,6,7`).

### Fast charging (7A / 33W+, QC3.5, USB-PD, battery profiles)

- Defaults `/sys/kernel/fast_charge/force_fast_charge` to `1` in `drivers/power/supply/qcom/fast-charge.c`, voting `FCC` to `7,000,000 uA` without `vote_override` and clearing `THERMAL_DAEMON_VOTER`, `RESTRICT_CHG_VOTER`, `SLOWLY_CHARGING_VOTER`, `BATT_VERIFY_VOTER`, and `PD_VERIFED_VOTER` while keeping `STEP_CHG_VOTER`, `CLASSA_QC_FCC_VOTER`, and `BQ_TAPER_FCC_VOTER` active.
- Leaves `USB_ICL` free of `vote_override` so PM8150B keeps hardware APSD detection, QC3 500 mA pulse negotiation, and 50 mA main-charger shutdown during Charge Pump operation.
- Keeps `cp_qc30` and `pd_policy_manager` active up to `HIGH_CAPACITY_TRH = 100%` SOC (`FFC` allowed up to `98%`) and `4450 mV` (`BATT_MAX_CHG_VOLT = 4450`).
- Adds QC3.5 (`POWER_SUPPLY_TYPE_USB_HVDCP_3P5`) handling in `smb5-lib.c` (`smblib_qc_pulse_scale()` `10x` pulse scaling) and `cp_qc30.c` (`25 ms` stepping, up to `240` tune retries, `usb_present` notifier check, `ln8000` fallback, and up to 3 cooldown recoveries in `CP_STATE_SW_LOOP`).
- Cuts QC3 initial start delay to `1500 ms` (`80 ms` pre-ramp stepping, `200 ms` active tune ticks), runs PD PPS polling at `150 ms` entry / `250 ms` boost (`40 mV` steps, `400 mA` bus current compensation, `500 ms` taper), adds `cp_enable_retry` VBUS re-tuning in `pd_policy_manager.c`, and selects the highest Fixed PDO up to `12V` when no PPS APDO is advertised in `drivers/usb/pd/policy_engine.c`.
- Lifts vendor DTBO and adapter limits (`qpnp-smb5.c`, `step-chg-jeita.c`, `policy_engine.c`, `usbpd.h`, `vayu-sm8150.dtsi`) for third-party 33W+ chargers and cables: USB-PD up to `12V / 3A`, QC3 Class B `7000 mA` battery / `3600 mA` bus (`11500 mV` alarm, `12250 mV` fault, `3900 mA` alarm, `4250 mA` fault across `bq2597x` and `ln8000`), `DCP 3000 mA`, `HVDCP2 2800 mA`, `FLOAT 2500 mA`, `HVDCP 3500 mA`, `HVDCP_CLASS_B 3600 mA`, and `FFC` without MIUI `batterysecret`.
- Fixes `bq2597x_enable_adc()` (`BQ2597X_ADC_EN_MASK`), `IBAT_REG_STATUS_SHIFT`, `power_supply_put()` refcount balance, `uint16_t` wrap, `devm` lifecycle, and APDO truncation bugs.
- Offers switchable Fuel Gauge profiles (`batt_def` `5160 mAh`, `batt_6k` `6000 mAh` default, `batt_65k` `6500 mAh`) with `ds28e16` auth failure log spam suppressed on aftermarket packs.

### Networking and wake behavior

- Defaults to Google TCP BBRv3 (`BBR_VERSION = 3` in `net/ipv4/tcp_bbr.c`, `CONFIG_DEFAULT_TCP_CONG="bbr"`) with `bbrplus` and `westwood` built in, `TCP Fast Open` (`TFO_CLIENT_ENABLE | TFO_SERVER_ENABLE`), and `sysctl_tcp_slow_start_after_idle = 0`.
- Adds `sch_cake` (`CONFIG_NET_SCH_CAKE=y`), sets `CONFIG_DEFAULT_NET_SCH="fq_codel"`, and fixes `fq_reset()` in `net/sched/sch_fq.c` to reset `time_next_delayed_flow`, clear `watchdog.last_expires`, and cancel pending watchdog timers.
- Adds BBRv3 ECN/loss/TLP hooks, clears stale `TCP_ECN_ECT_PERMANENT` flags in `net/ipv4/tcp_cong.c`, and migrates `tcp_bbrplus.c` to `.tso_segs`.
- Keeps `drivers/base/power/wakeup.c` stock (no Boeffla wakelock blocker) so notifications, alarms, and Wi-Fi wake without delay.

### Root (ReSukiSU) and stealth (SuSFS `v2.4.0`)

- Compiles ReSukiSU / BakaSU (`v1.0.0-7-gfa2d5e6d`, `35348`) in-tree (`CONFIG_KSU=y`, `CONFIG_KALLSYMS=y`) with `CONFIG_KSU_FEATURE_SULOG=y`, `CONFIG_KSU_FEATURE_ADBROOT=y`, and `CONFIG_KSU_LSM_SECURITY_HOOKS=y`.
- Upgrades SuSFS from `v1.5.5` to `v2.4.0` using static branches, removes deprecated `fs/sus_su.c` and `include/linux/sus_su.h`, enables `SUS_PATH`, `SUS_PATH_LOOP`, `SUS_MOUNT` (`hide_sus_mnts_for_non_su_procs`), `SUS_KSTAT`, `SPOOF_UNAME`, `SPOOF_CMDLINE_OR_BOOTCONFIG`, `OPEN_REDIRECT`, `SUS_MAP` (including `__access_remote_vm()` checks in `mm/memory.c`), `HIDE_KSU_SUSFS_SYMBOLS`, and `CONFIG_KSU_SUSFS_PRIORITY_UID_FILTER=y`.
- Compatible with either **BRENE `v0.0.79+`** or `susfs4ksu-module` in userspace (use one module at a time, never both together).
- Updates SELinux hooks (`hooks.c`, `selinuxfs.c`, `avc.c`, `ss/services.c`, `ss/status.c`) for SuSFS `v2.4.0` to stop leaking `ksu`/`ksu_file` contexts to untrusted app UIDs.
- Keeps non-GKI 4.14 `sucompat` pointer checks and heap-allocated `fs/susfs/` buffers to avoid ThinLTO frame warnings.

## Runtime `sysfs` and boot arguments

Boot arguments (`e404_args=...`, parsed in `drivers/misc/e404_attributes.c`):
- Battery profile: `batt_def` (`5160` mAh), `batt_6k` (`6000` mAh, default), `batt_65k` / `batt_6500` (`6500` mAh)
- Panel, DTBO, and ROM flags: `dtbo_120`, `dtbo_130`, `dtbo_def`, `dtbo_oem`, `rom_aosp`, `rom_oem`, `rom_port`, `dtb_effcpu`, `dtb_def`, `ir0`, `ir1`, `lyb0`, `lyb1`, `lyb2`

| Node | Default | Effect |
|---|---|---|
| `/sys/kernel/fast_charge/force_fast_charge` | `1` | Vote `FCC` to `7,000,000 uA` while keeping step, Class A, and taper protections |
| `/sys/kernel/mm/lru_gen/enabled` | `0x0001` | MGLRU capability mask / toggle |
| `/sys/kernel/mm/lru_gen/min_ttl_ms` | `0` | Minimum generation age in ms |
| `/sys/kernel/e404/fas` | `1` | Enable or disable FAS touch and `cmdbatch` boost |
| `/sys/kernel/e404/batt_profile` | `1` | Fuel Gauge profile (`0`: 5160, `1`: 6000, `2`: 6500) |
| `/sys/kernel/e404/batt_capacity_mah` | `0` | Custom capacity override in mAh (`0` uses DTSI profile) |
| `/sys/kernel/e404/file_sync` | `1` | Toggle `fsync` behavior |
| `/sys/kernel/e404/kgsl_skip_zeroing` | `0` | KGSL pool zeroing skip toggle |
| `/sys/module/fas/parameters/fas_profile` | `2` | FAS profile (`0`: Battery, `1`: Balanced, `2`: Gaming) |
| `/sys/module/governor_msm_adreno_tz/parameters/adreno_idler_active` | `N` | Adreno Idler toggle |
| `/sys/module/governor_msm_adreno_tz/parameters/adrenoboost` | `2` | AdrenoBoost level (`0` to `3`) |
| `/sys/touchpanel/double_tap` | driver default | Double Tap to Wake on Novatek panel |

## Known behavior and notes

- MGLRU reports `0x0001` instead of `0x0007` because bit `0` (`0x0001`) is `LRU_GEN_CORE`, bit `1` (`0x0002`) requires `arch_has_hw_pte_young()`, and bit `2` (`0x0004`) requires `CONFIG_ARCH_HAS_NONLEAF_PMD_YOUNG` (`include/linux/mmzone.h` and `mm/vmscan.c`). This `4.14.356` arm64 backport leaves `arch_has_hw_pte_young()` as `false` and omits `CONFIG_ARCH_HAS_NONLEAF_PMD_YOUNG`, so MGLRU runs generational reclaim through `iterate_mm_list_nowalk()` and `lru_gen_look_around()`.
- `is_android_settings_task()` in `kernel/sys.c` returns `"6.18.404R"` only to UID `1000` `com.android.settings` (`Settings -> About phone`). `uname -r`, `/proc/version`, root managers, and all other apps still see `4.19.404R`.
- QC3 bypasses kernel thermal-level throttling and JEITA Charge Pump cutoffs (`cp_qc30.c`) so charging stays active up to `100%` SOC. Hardware OVP (`12250 mV` fault, `11500 mV` alarm) and OCP (`4250 mA` fault, `3900 mA` alarm) remain active on `bq2597x` and `ln8000`, with PD warm JEITA raised to `48.0` °C (`cool` floor `5.0` °C). Watch battery temperature if gaming while charging in warm rooms.
- Both defconfigs run UFS on `blk-mq` (`CONFIG_SCSI_MQ_DEFAULT=y`) with legacy `CONFIG_IOSCHED_CFQ` disabled. `mq-deadline` and `kyber` stay available (`e404 profile` sets `kyber` for Balanced and Performance).

## Proof (earlier R3 capture)

Captured on POCO X3 Pro (`crDroid 12.13` / Android 16) running BakaSU `v4.2.0-rc3` and SuSFS `v1.5.5`:

<div align="center">
  <img src="media/bakasu_susfs_proof.png" alt="BakaSU + SuSFS Proof" width="360" />
  <br /><br />
  <a href="https://github.com/fakfekrill-glitch/xiaomi_sm8150_kernel_e404_modified/releases/download/R3-SuSFS-v1.5.5/E404-BakaSU-SuSFS-MBanking-Proof.mp4">
    <img src="https://img.shields.io/badge/▶_Watch_Video_Proof-M--Banking_Working_&_Bypass-success?style=for-the-badge&logo=youtube" alt="Watch Proof Video" />
  </a>
  <p><i>Video demonstration (.mp4) from the R3-SuSFS-v1.5.5 release</i></p>
</div>

## Building from source

Place `AnyKernel3` and `toolchains/neutron-clang` in the parent directory next to the cloned kernel directory.

```bash
git clone https://github.com/fakfekrill-glitch/xiaomi_sm8150_kernel_e404_modified -b main-susfs kernel
cd kernel

# BPF variant (interactive menu: 1 = Export Defconfig, 2 = Start Build)
./compile.sh sus vaybpf neutron

# Non-BPF variant
./compile.sh sus vayu neutron
```

Branch layout:
- `main-susfs`: primary development and release branch (`compile.sh sus`)
- `beta-mglru`: tracks `main-susfs`
- `main`: default branch synced at each release tag via `--no-ff` merge from `beta-mglru`

## Maintainer and credits

- Dalu Raziq Hidayatullah ([@fakfekrill-glitch](https://github.com/fakfekrill-glitch)): porting, non-GKI 4.14 fixes, charging/FAS tuning, WebUI module, and maintenance
- Contact: Telegram [@PushyAja](https://t.me/PushyAja), Instagram [@dalu.hidayatullah](https://instagram.com/dalu.hidayatullah), Discord `pushygamertag27`
- Base source: [@deutereium](https://github.com/deutereium) ([xiaomi_sm8150_kernel_e404](https://github.com/deutereium/xiaomi_sm8150_kernel_e404))
- Upstream projects: [Baka-SU / ReSukiSU](https://github.com/Baka-SU), [simonpunk / susfs4ksu](https://gitlab.com/simonpunk/susfs4ksu), [tiann / KernelSU](https://github.com/tiann), [osm0sis / AnyKernel3](https://github.com/osm0sis), [dakkshesh07 / Neutron Clang](https://github.com/dakkshesh07), Yu Zhao and Linux MM contributors (MGLRU), Arm Optimized Routines, OpenSSL/Cryptogams Poly1305, and Google TCP BBRv3

License: [GPL-2.0](COPYING)
