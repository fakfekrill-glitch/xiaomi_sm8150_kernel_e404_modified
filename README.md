<p align="center">
  <img src="media/e404_banner.jpg" alt="E404 Kernel POCO X3 Pro vayu" width="100%" />
</p>

# E404 Custom Kernel for POCO X3 Pro (`vayu`)

Languages: **English** | [Bahasa Indonesia](docs/README.id.md) | [Bahasa Melayu](docs/README.ms.md) | [中文](docs/README.zh.md) | [日本語](docs/README.ja.md) | [Русский](docs/README.ru.md) | [Español](docs/README.es.md) | [Português](docs/README.pt.md) | [Türkçe](docs/README.tr.md) | [Tiếng Việt](docs/README.vi.md) | [Deutsch](docs/README.de.md) | [Français](docs/README.fr.md)

Custom Linux `4.14.356` kernel (reporting `4.19.404R`) for the POCO X3 Pro (`vayu`, Qualcomm Snapdragon 860 / `SM8150-AC`). It ships with ReSukiSU / BakaSU (`v1.0.0-7-gfa2d5e6d`, version code `35348`), built-in SuSFS `v2.4.0` (compatible with BRENE `v0.0.79+` or `susfs4ksu-module`), Multi-Gen LRU (MGLRU), Frame Aware Scaling (FAS), `process_madvise` (syscall `440`), `CONFIG_ZRAM_MULTI_COMP` secondary recompression, F2FS ATGC, UFS 3.1 WriteBooster, TCP BBRv3 with `fq_codel` and `cake`, 7A / 33W+ charging with QC3.5 and USB-PD fixes, and the `v8.2` BakaSU WebUI control module.

![Device](https://img.shields.io/badge/Device-POCO%20X3%20Pro%20(vayu)-blue)
![SoC](https://img.shields.io/badge/SoC-Snapdragon%20860%20(SM8150--AC)-orange)
![Kernel](https://img.shields.io/badge/Kernel-4.14.356%20(4.19.404R)-green)
![Compiler](https://img.shields.io/badge/Compiler-Neutron%20Clang%2024%20(ThinLTO)-red)
![Android](https://img.shields.io/badge/Android-12%20to%2017%2B%20(crDroid%2012.13)-purple)
![Root](https://img.shields.io/badge/Root-BakaSU%20v1.0.0%20%2B%20SuSFS%20v2.4.0%20%2F%20BRENE-red)

## Which file to flash

Only POCO X3 Pro (`vayu`) is supported. `AnyKernel3` checks `device.name1=vayu` and rejects other codenames.

| File | Use it on | Notes |
|---|---|---|
| `RE404-VAYU-ResukiSU-SuSFS-BPF.zip` | Android 15, 16, and 17+ AOSP ROMs (verified on crDroid 12.13 / Android 16) | Enables `CONFIG_ANDROID_16_BPF=y` for `NetBpfLoad`, offload, and tethering. |
| `RE404-VAYU-ResukiSU-SuSFS-NON-BPF.zip` | Android 12, 13, and 14 AOSP ROMs, MIUI 12.5/13/14, and HyperOS | Standard `netd` compatibility without Android 15/16+ BPF changes. |
| `E404-Kernel-Module-WebUI.zip` | BakaSU / KernelSU Manager (`v8.2`) | Standalone `e404_cli` WebUI module with boot persistence (`service.sh`), internal `/system/bin/e404` backend, BakaSU hot install (no reboot), and `updateJson` pointing to `module_changelog.md`. |

Both `R8.0` kernel zips include the WebUI module under `tools/` and install it to `/data/adb/modules/e404_cli` when `/data` is decrypted during flash. Install `E404-Kernel-Module-WebUI.zip` (`v8.2`) from BakaSU / KernelSU Manager if `/data` was encrypted in recovery or when updating only the WebUI.

## Step-by-step installation (POCO X3 Pro `vayu`)

### Before you start
- Confirm your phone codename is `vayu` (`getprop ro.product.device` or check in recovery).
- Make sure the bootloader is unlocked and a custom recovery (OrangeFox or TWRP) is installed.
- Download the matching kernel zip (`BPF` or `NON-BPF`), plus `E404-Kernel-Module-WebUI.zip` (`v8.2`) in case recovery cannot decrypt `/data`.
- Keep at least 30% battery and copy the files to internal storage, an SD card, or USB OTG.

### Flashing steps
1. Power off the phone, then hold Volume Up + Power until OrangeFox or TWRP opens.
2. Enter your lock screen PIN or pattern if prompted so `/data` decrypts and the installer can copy `e404_cli`.
3. Open Backup, select Boot (and optionally DTBO), and swipe to save a rollback copy.
4. Open Install (or Files in OrangeFox) and pick `RE404-VAYU-ResukiSU-SuSFS-BPF.zip` for Android 15 to 17+ AOSP, or `RE404-VAYU-ResukiSU-SuSFS-NON-BPF.zip` for Android 12 to 14, MIUI, and HyperOS.
5. Swipe to flash and wait until `[done] E404 Kernel flash complete.` appears. Do not wipe `data` or `system`.
6. Tap Reboot System. First boot can take slightly longer than normal.
7. Install the latest BakaSU / ReSukiSU Manager app if needed, then open the Modules tab.
8. Confirm `E404 Kernel Control & WebUI` (`v8.2`) is listed and tap WebUI. If it is missing (for example because `/data` was encrypted during flash), tap Install and pick `E404-Kernel-Module-WebUI.zip` (BakaSU `v1.0.0+` applies it right away without rebooting; older managers reboot once).
9. In the WebUI Display tab, tap Run check to verify SELinux, MGLRU, ZRAM, UFS WriteBooster, qdisc, FAS, DT2W, battery profile, and 7A charging state. Use Export log to save a diagnostics file to `Download/`.

### Choosing BRENE or susfs4ksu-module (optional)
The kernel already compiles SuSFS `v2.4.0` in. Pair it with one userspace module only:
- BRENE `v0.0.79+` (supports SuSFS `2.2.0`, `2.3.0`, `2.4.0`, and `2.4.0+`)
- `susfs4ksu-module`

Do not enable both managers at the same time (if using BRENE, keep BakaSU's built-in SuSFS manager toggle off). To switch from `susfs4ksu-module` to BRENE without re-flashing the kernel:
1. Open BakaSU Manager, go to Modules, uninstall `susfs4ksu-module`, and reboot.
2. Install the BRENE `v0.0.79+` zip in BakaSU Manager and reboot again.

### Step-by-step BRENE `v0.0.79+` setup (instead of BakaSU built-in)
Use this setup if you prefer managing SuSFS through BRENE instead of BakaSU's built-in panel. Settings below match the tabs visible in BRENE `v0.0.79` with SuSFS `v2.4.0`:

1. Turn off BakaSU's built-in manager first. Open BakaSU Manager, go to **Konfigurasi SuSFS** (SuSFS Configuration), open the **Status** tab, and turn **Manajer SUSFS** off so it does not conflict with BRENE.
2. Open the BRENE WebUI, then go through each tab below:

| Tab | Setting | Value | Notes |
|---|---|---|---|
| `HIDING` | Hide ADB socket | On | Hides ADB socket traces. |
| `HIDING` | Hide custom recovery | On | Covers TWRP and OrangeFox paths. |
| `HIDING` | Hide KernelSU directories | On | Hides KSU folders under `/storage/emulated/0/Android/`. |
| `HIDING` | Hide all app uids >= 10000 | On | Uses `PRIORITY_UID_FILTER`; pair with HMA-OSS on the userspace side. |
| `HIDING` | Hide Vector Injection (Xposed Framework) | On | Turn on if you use LSPosed or Xposed. |
| `HIDING` | Hide OEM unlocking toggle | On | Hides the OEM unlock toggle state. |
| `HIDING` (Advanced) | Hide suspicious PTYs | On | Hides suspicious PTY entries. |
| `HIDING` (Advanced) | Hide `/data/local/tmp` paths | On | Leave `EXCEPTIONS` empty unless an app breaks. |
| `SPOOFING` | Spoof uname | On | Spoofs `release` and `version`. |
| `SPOOFING` | Spoof `/proc/cmdline` or `/proc/bootconfig` | Off | BRENE notes no current root check needs this. |
| `SPOOFING` (Property spoofing) | Spoof system properties | On | Masks flagged system properties. |
| `SPOOFING` (Property spoofing) | Spoof OS security patch level property | On | Aligns OS patch level property. |
| `SPOOFING` (Property spoofing) | Spoof vendor security patch level property | On | Aligns vendor patch level property. |
| `SPOOFING` | Spoof verified boot hash property | Blank | Fill this only if your Play Integrity or keybox setup requires a specific hash. |
| `SUSFS` (Built-in features) | Hide suspicious mounts for non-su processes | On | Prevents zygote from caching sus mounts and hides them from non-su processes. |
| `SUSFS` (Built-in features) | AVC log spoofing | On | Masks `su` tcontext in AVC logs; turn off temporarily while debugging SELinux issues. |
| `SUSFS` (Built-in features) | SUSFS logs | Off | Keep off for daily use; enable only when collecting debug logs. |
| `SUSFS` (Manual mode) | Spoof uname | Off | Leave `Kernel release` and `Kernel version` at `default` so it does not override the `SPOOFING` tab. |
| `KSU` (Features) | SU compat | On | Lets authorized root apps call `su`. |
| `KSU` (Features) | Kernel umount | On | Unmounts modules automatically for non-root apps. |
| `KSU` (Features) | Hide SELinux modification | On | Sanitizes `/sys/fs/selinux` access results for app UIDs. |
| `KSU` (Manual mode) | `MOUNTS` | Empty | Add extra paths (such as `/system/etc/hosts`) only when needed. |
| `ROM` (Custom ROM) | Hide Gapps | Off | Leave off unless you specifically need it. |
| `ROM` (Custom ROM) | Hide Custom ROM paths | Off | Can break apps unless `umount` is adjusted or `SUS_PATH_UID_FILTER` is configured. |
| `ROM` (Custom ROM) | Hide Custom ROM paths (Extended) | On | Extended path hiding for custom ROMs. |
| `ROM` (Custom ROM) | Hide LineageOS strings | On | Helpful on LineageOS-based ROMs. |
| `ROM` (Custom ROM) | Hide `/system/addon.d` | On | Hides OTA survival script directory. |
| `ROM` (Custom ROM) | Spoof `/system/etc/hosts` | On | Masks custom hosts files. |
| `ROM` (Custom ROM) | Spoof `/system/lib64/libstagefright.so` | On | Masks modified custom ROM library. |
| `ROM` (Advanced) | Remove Custom ROM properties | Off | Keep off unless a specific app flags those properties. |
| `ROM` (Advanced) | Remove Play Integrity Fix properties | Off | Leave off if you rely on Play Integrity Fix. |
| `ROM` (Advanced) | Hide `framework-res.apk` (EXPERIMENTAL) | Off | Leave off to avoid UI or boot issues. |
| `ADVANCED` | BreZygisk Unmount | Off | Turn on only if you use BreZygisk. |
| `ADVANCED` | Fix `/data/local/tmp` inconsistencies | On | Fixes inconsistent `/data/local/tmp` metadata. |
| `ADVANCED` | Remove suspicious directories in `/sdcard/Android` | Optional | Enter one package name per line (for example `com.termux` or `org.frknkrc44.hma_oss`) to hide leftover folders. |

3. After changing text fields (`EXCEPTIONS`, `MOUNTS`, or package names under `ADVANCED`), tap **APPLY** at the bottom of that tab.
4. Reboot once after finishing the setup.
5. In BakaSU Manager, turn on unmount in the app profile for banking apps or online games, and keep Developer Options USB debugging or rooted debugging off when not needed.

The `ANDROID` and `INFO` tabs are not listed here because only the 6 tabs above were verified on BRENE `v0.0.79`. Leave those two tabs at their defaults unless you need a specific option inside them.

### Quick rollback
If something goes wrong or a ROM update refuses to boot, return to OrangeFox or TWRP, open Restore, pick your backed-up Boot image, swipe to restore, and reboot.

## Control panel (BakaSU WebUI `v8.2`)

Every setting lives in the BakaSU / KernelSU WebUI module (`e404_cli`). `/data/adb/modules/e404_cli/system/bin/e404` stays inside the module strictly as the root backend called by the WebUI and `service.sh` (with `E404_NO_SU=1`). Kernel zips do not copy binaries into Termux, Magisk, `/data/adb/ksu/bin`, or `/data/local/tmp`.

### Automatic old-kernel detection and hot install
`module.prop` sets `updateJson` pointing to `module_update.json`, whose `changelog` field points to [module_changelog.md](module_changelog.md) so BakaSU Manager displays only the WebUI module changelog instead of this full README. `customize.sh` sets `MODULE_HOT_INSTALL_REQUEST=true` and writes `skip_mount`, so BakaSU `v1.0.0+` swaps the updated module in place without a reboot (reopen the WebUI tab; older managers ignore the flag and update on reboot). `MODULE_HOT_RUN_SCRIPT` stays unset so live kernel tweaks are left untouched.

If a user installs `v8.2` on an older kernel (such as `R7.x` or a non-E404 kernel), the WebUI probes the live `sysfs` nodes instead of trusting `uname -r`:
- Shows a warning banner listing the unavailable controls, with a button that opens the Updates tab.
- Disables only the controls missing from the running kernel (for example `ZRAM Recomp` and `F2FS ATGC` on `R7.x`), while older controls that exist keep working.
- Adjusts the header tag (`<R8` on older E404, `R8` on R8+, `v8.2` in preview or non-E404) and flags kernel mismatches in the Updates tab instead of reporting them as up to date.
- Splits probes into core kernel-version checks and optional hardware/ROM nodes (`KCAL`, `Vibrator mV`, `HBM`, `DT2W`, `UFS WriteBooster`, `Pause Charge`) so missing optional nodes disable only their own control without triggering the older-kernel warning on `R8.0`.

### Visual layout and responsiveness
The hero layout replaces the earlier top tab bar and matches the custom `E404` artwork:
- Edge-to-edge rounded hero (`0 0 28px 28px`) displaying `scripts/webui/banner.mp4` (`806 KB`, `960x540`, `24fps`, `7.5s`, muted H.264 Main L3.1 with a `0.5s` forward crossfade loop) over `scripts/webui/banner.jpg` (`1120x630`, instant fallback and poster), behind a dark gradient scrim with aligned right-edge `52px` theme, language, and `Live` controls. `E404_WebUI_Preview.html` embeds both `banner.jpg` and `banner.mp4` as base64 data URIs.
- Automatic video pausing when the tab is hidden (`visibilitychange`), when the header scrolls out of view (`IntersectionObserver`), while CPU or GPU benchmarks run, and when `prefers-reduced-motion: reduce` is enabled (video element hidden), plus a top-left `44x44` manual pause/play button saved in `localStorage`.
- Visual battery temperature badges in Overview and warning banners in Power (`40.0 C` warning, `43.0 C` high) with `danger` pill styling in both themes.
- Adaptive polling (`2.5s` on Overview/Network/Power, `6s` on Display/Updates/idle Benchmark or below `20%` discharging) to reduce CPU wakeups and `ksu fd` log noise.
- 2x2 outlined quick-action grid at the top of Overview (`Run check`, `Export log`, `Updates`, `Refresh`).
- Fixed liquid-glass bottom navigation bar (`6` icon and label tabs with an active pill) and a floating toast (`border-radius: 14px`) above the dock (`2` `backdrop-filter` surfaces total).
- Warm charcoal dark theme with a sakura-magenta accent and a rose-alabaster light theme tuned to the banner, custom range sliders, a single-row 4-column `page-cluster` (`0` to `3`) selector, and a vertical commit timeline in Updates.
- Shortened bottom-nav and control labels across all 12 languages (`en`, `id`, `ms`, `zh`, `ja`, `ru`, `es`, `pt`, `tr`, `vi`, `de`, `fr`, `289` keys each).
- Render optimizations to reduce scroll and tab stutter on phones: `blur(8px) saturate(135%)` limited to 2 surfaces, `translate3d` positioning (`will-change: transform` on the bottom dock only), `contain: layout paint style`, `touch-action: manipulation`, `70ms` tab transition, cached `Intl.DateTimeFormat` instances, `chartCache` with signature-based SVG redraw skipping, and `lastCompatKey` gating for compatibility checks.

### What the 6 tabs cover
- Overview shows live CPU, GPU, RAM, and battery graphs, the 2x2 quick-action grid, profile switching (`battery`, `balanced`, `performance`), per-cluster CPU (`0`/`4`/`7`) and GPU frequency limits, FAS (`fas`, `fas_input_boost_ms`, `fas_big_prime_boost`), Novatek gaming touch, and Memory & ZRAM tuning (`lz4`, `zstd 1.5.7`, `lzo-rle`, secondary recompression for idle/huge pages, `swappiness`, `page-cluster`, MGLRU `min_ttl_ms`) with live compression ratio and physical RAM usage from `mm_stat`.
- Network manages TCP congestion control (`bbr` / BBRv3, `bbrplus`, `westwood`, `reno`), queue discipline (`fq_codel`, `cake`, `fq`), and interface reattachment.
- Power controls Force 7A Fast Charge, pause charging (`input_suspend`, resets on reboot), charge stop limit (`50` to `100%`), UFS 3.1 WriteBooster, Storage I/O (`scheduler`, `read_ahead_kb`, `nr_requests`), F2FS ATGC (`atgc_enable`, `atgc_age_weight`), battery profile (`5160` default / `6000` / `6500 mAh`) plus custom `batt_capacity_mah` override (`0` restores learned capacity), and `/data/adb/e404_boot.conf` boot persistence with backup and restore (fresh installs default to `performance`).
- Display holds High Brightness Mode (HBM), Double Tap to Wake (`dt2w`), vibrator voltage (`vmax_mv`, `1504` to `3544 mV`), KCAL RGB presets and sliders, KCAL HSIC sliders (`hue`, `saturation`, `value`, `contrast`), Run check, Export log, and a collapsed Advanced kernel tweaks panel (`kgsl_skip_zeroing`, `file_sync`, `bg_blocklist`).
- Benchmark runs browser-based CPU and GPU throttling checks with live charts.
- Updates reads release notes from static `update.json` (with GitHub API fallback), shows SHA-256 copy buttons, and lists recent `main-susfs` commits in a vertical timeline.

The interface supports dark and light modes, 12 languages (`289` keys each), sequential non-blocking command dispatch, and `hbm_mode = 2` normalization.

## Changelog

### `WebUI-v8.2` (standalone WebUI module and CI)

- Pointed `module_update.json` `changelog` to [module_changelog.md](module_changelog.md) so BakaSU Manager shows only the WebUI module changelog instead of the full README.
- Added a top-left `44x44` manual pause/play button for `banner.mp4` (persisted in `localStorage`), strengthened hero bottom scrim contrast, and added `danger` pill styling in both themes.
- Added battery temperature warning badges and Power-tab notices (`40.0 C` warning, `43.0 C` high), plus `SecCtl` sysctl output (`unpriv_bpf_disabled`, `kptr_restrict`, `dmesg_restrict`, `perf_event_paranoid`, `ptrace_scope`) in `e404 check` and `Run check`.
- Switched telemetry polling to adaptive intervals (`2.5s` active tabs, `6s` Display/Updates/idle Benchmark or below `20%` discharging) and tightened `/data/adb/e404_boot.conf` permissions to `0600` (`Download/` backups stay `0644`).
- Added `scripts/apply_ksu_susfs_patch.sh` (invoked by `compile.sh` and `.github/workflows/build.yml`) to keep the Linux 4.14 `flex_array` `susfs_add_sus_type()` fix applied without modifying the upstream `Baka-SU/BakaSU` submodule.
- Added `i18n.js` 12-language key-parity verification (`289` keys each) and a `detect-changes` job in `.github/workflows/build.yml` so docs/WebUI-only pushes skip full kernel rebuilds.

### `WebUI-v8.1` (standalone WebUI module)

Users already running `R8.0-SuSFS-v2.4.0` do not need to re-flash the kernel zip; update `E404-Kernel-Module-WebUI.zip` from BakaSU Manager instead.

- Added muted looping hero video `scripts/webui/banner.mp4` (`806 KB`, `960x540`, `24fps`, `7.5s`, H.264 Main L3.1, audio stripped, `0.5s` forward crossfade loop) over `scripts/webui/banner.jpg` as instant poster/fallback.
- Added automatic pausing when the tab is hidden, when the header scrolls out of view, during CPU or GPU benchmarks, and when `prefers-reduced-motion: reduce` is active (hidden completely).
- Enabled BakaSU `v1.0.0+` hot install (`MODULE_HOT_INSTALL_REQUEST=true`) and `skip_mount` in `customize.sh` (and synced `AnyKernel3/anykernel.sh` and `.github/workflows/build.yml`) so module updates apply without rebooting.
- Left `MODULE_HOT_RUN_SCRIPT` unset so installing an update does not overwrite live kernel tweaks; reopen the WebUI tab after installing.
- Bumped `module.prop` and `module_update.json` to `v8.1` (`versionCode=81`), pointing to the `WebUI-v8.1` release tag so kernel CI builds on `R*` tags are not triggered unnecessarily.
- Updated `E404_WebUI_Preview.html` to embed both `banner.jpg` and `banner.mp4` for offline browser preview.

### `R8.0-SuSFS-v2.4.0` (kernel release)

Kernel and SELinux:
- Backported `process_madvise` (syscall `440`, native and compat) supporting `MADV_COLD` and `MADV_WILLNEED` via `do_madvise()`.
- Implemented `CONFIG_ZRAM_MULTI_COMP=y` (`recomp_algorithm`, `recompress` for `idle`/`huge`/`all` with threshold, and `recomp_stat`), auto-defaulting secondary compression to `zstd` when primary is not `zstd`.
- Implemented F2FS ATGC (`atgc`/`noatgc` mount option default on, `atgc_enable`, `atgc_age_weight` default `60`, `atgc_age_threshold` default `604800`s, age-weighted `get_cb_cost()`).
- Fixed default battery profile in `drivers/misc/e404_attributes.c` to `0` (`5160 mAh` stock `vayu`) and clamped `qpnp-fg-gen4.c` `soc_scale_msoc` at `FULL_CAPACITY` (`100%`) plus `CHARGE_COUNTER` / `CHARGE_COUNTER_SHADOW` when `batt_capacity_mah` is set.
- Fixed missing `susfs_add_sus_type()` call in the Linux 4.14 `flex_array` branch of `KernelSU/kernel/selinux/sepolicy.c` (lines `936` to `938`).
- Updated `handle_selinux_setprocattr()` in `security/selinux/hooks.c` (lines `6591` to `6596`) to route all `attr` writes (`current`, `fscreate`, `exec`, `keycreate`, `sockcreate`) through `susfs_selinux_setprocattr()` for `UID >= 10000` when `ksu_selinux_hide_running` is active. Verified on Duck Detector: both KernelSU contexts (`ksu` and `ksu_file`) are rejected by `app_zygote`, timing side-channel mismatch is gone, and SELinux impact dropped from `High` to `Medium`.
- Kept `drivers/base/power/wakeup.c` stock (no wakelock blocker or aggressive deep sleep) so notifications and alarms arrive on time.
- Cleaned up flashing and CLI ASCII banners (`compile.sh`, `AnyKernel3/banner`, `AnyKernel3/anykernel.sh`, `scripts/e404`) to display plain `E404` without `R6`/`R7`/`R8` version tags baked into the art.
- Replaced the top ASCII block in `README.md` and all 11 `docs/README.*.md` files with the custom `media/e404_banner.jpg` graphic banner (`1600x900`), and added the BRENE `v0.0.79+` setup table.

BakaSU WebUI (`v8.0`) and CI:
- Redesigned the interface with a rounded edge-to-edge hero displaying `scripts/webui/banner.jpg` (`1120x630`), dark scrim, aligned `52px` right-edge controls (`theme`, `lang`, `Live`), a 2x2 quick-action grid, and a base64-inlined banner in `E404_WebUI_Preview.html`.
- Moved navigation to a fixed liquid-glass bottom dock (`6` icon and label tabs with active pill) and placed the `14px`-radius toast above the dock (`2` `backdrop-filter` surfaces total).
- Matched dark mode (warm charcoal with sakura-magenta accent) and light mode (rose-alabaster) to the banner, added custom range sliders, set `page-cluster` (`0` to `3`) to a single 4-column row, and formatted Updates commits as a vertical timeline.
- Shortened bottom-nav and control labels across all 12 languages (`285` keys each) to avoid wrapping on narrow screens.
- Trimmed stutter with `blur(8px) saturate(135%)` capped to 2 surfaces, `translate3d`, `will-change: transform` on the bottom dock only, `contain: layout paint style`, `touch-action: manipulation`, `70ms` tab transitions, cached `Intl.DateTimeFormat`, `chartCache` SVG redraw skipping, and `lastCompatKey` gating.
- Added controls for `bgblock`, `io` (`sched`/`ra`/`nr`), vibrator `vmax_mv` (`1504` to `3544 mV`), `fastune` (`boost_ms`, `big_prime`), `pausechg` (`input_suspend`, not persisted across reboot), `zram_recomp`, `f2fs_atgc`, and boot config backup/restore.
- Added live kernel capability probing (`STATIC_CMD`) that detects older kernels (`R7.x` or non-E404), shows a warning banner for missing core features, and disables only the controls missing from the running kernel.
- Fixed false `Older kernel detected` warnings on `R8.0`: switched KCAL lookup to `/sys/module/msm_drm/parameters` (with `msm_kcal_compat` fallback) in both `app.js` and `scripts/e404`, added `/sys/module/qti_haptics/parameters/vmax_mv_override` fallback (displaying `Auto` at `0`), and separated optional hardware/ROM nodes from core kernel checks.
- Cut both kernel zip sizes from `31.85 MB` to `15.82 MB` (`-50.3%`) in `compile.sh` and `.github/workflows/build.yml` by dropping duplicate `${TARGET}-Image`/`${TARGET}-dtb` copies (same CRC-32 as `Image`/`dtb`) and excluding 5 AnyKernel3 binaries unused on `vayu` (`snapshotupdater_static`, `httools_static`, `lptools_static`, `fec`, `magiskpolicy`). Users already on `R8.0` only need to update `E404-Kernel-Module-WebUI.zip`.
- Added `module_update.json` and `updateJson` in `module.prop` so BakaSU Manager surfaces the Update button for `e404_cli`.
- Updated `Updates` tab to read static `update.json` first with GitHub API fallback and SHA-256 copy buttons.
- Added `scripts/gen_update_json.py` and `.github/workflows/build.yml` (unignored `.github/workflows/` in `.gitignore`) matching the exact native BakaSU module zip layout.

### `R7.2-SuSFS-v2.4.0` (`fd0449d59`)

Kernel and packaging:
- Updated the `KernelSU` submodule from `ee6f4c6d` to BakaSU `v1.0.0-7-gfa2d5e6d` (`versionCode 35348`).
- Removed `static` from `inode_doinit_with_dentry` in `security/selinux/hooks.c` so BakaSU `v1.0.0` compiles cleanly on both BPF and Non-BPF defconfigs.
- Verified compatibility with BRENE `v0.0.79+` alongside `susfs4ksu-module` on top of in-kernel SuSFS `v2.4.0`.
- Restricted `AnyKernel3/anykernel.sh`, `scripts/e404`, and all READMEs to `vayu` only.

BakaSU WebUI (`v7.8` and `v7.9`):
- `v7.8`: fixed UFS 3.1 WriteBooster hex parsing (`0x0000000A`), `UFS_DIR` fallback retry, `boot_wb` idle handling and race locking; replaced `sed`/`head` config reads with zero-fork POSIX shell parsing; skipped `ip`/`tc` polling when the Network tab is hidden; added `byId()` caching, `btn-mem-apply` batching, and `requestAnimationFrame` transitions.
- `v7.9`: added battery profile selector and live `batt_capacity_mah` override, ZRAM compression ratio and physical RAM readout from `mm_stat`, Export log diagnostics, and the collapsed Advanced kernel tweaks panel (`kgsl_skip_zeroing`, `file_sync`).
- Moved post-write telemetry sync outside `cmdChain` using optimistic `statePatch` and a single coalesced `scheduleTelemetrySync(80)` poll.

### `R7.1-SuSFS-v2.4.0` (`52b322bdf`)

- Switched legacy SQ I/O fallback from `cfq` to `noop` (`CONFIG_IOSCHED_NOOP=y`) with a NULL guard in `block/elevator.c`. UFS runs on `blk-mq` (`mq-deadline` and `kyber`).
- Enabled `CONFIG_SND_HRTIMER=y`, `CONFIG_HID_BATTERY_STRENGTH=y`, `CONFIG_USB_UAS=y`, and `CONFIG_USB_NET_RNDIS_HOST=y`; disabled `CONFIG_DRM_MSM_REGISTER_LOGGING`.
- Synced `CONFIG_USERFAULTFD=y` and `CONFIG_KALLSYMS_BASE_RELATIVE=y` to `vayu_defconfig` while keeping ThinLTO active on both variants.
- Reverted experimental `memcpy.S`, `INIT_STACK_ALL_ZERO`, and F2FS/ZSTD `-O3` changes that caused bootloops during testing.
- Removed Termux CLI installation and Termux path fallbacks so all settings live in the `e404_cli` WebUI module.
- Fixed live ZRAM compressor switching (`lz4` to `zstd 1.5.7`) with free-RAM checks, `timeout 12` around `swapoff`, rollback on failure, and reboot queueing when memory is busy.
- Reworked `style.css` into dark obsidian and light silver themes (`2` `backdrop-filter` surfaces, `44px` tap targets, `prefers-reduced-motion` support) across 12 languages.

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
| `e404 mem [subcmd]` | none | `zram`, `swappiness`, `page_cluster`, `mglru_ttl` | Switch ZRAM compressor or tune VM and MGLRU TTL |
| `e404 zram_recomp [mode]` | none | `status`, `idle`, `huge`, `all` | Trigger secondary ZRAM recompression (`R8+`) |
| `e404 fc [val]` | none | `1`, `0` | Read or toggle Force 7A Fast Charge |
| `e404 pausechg [val]` | none | `1`, `0` | Toggle `input_suspend` bypass (not saved to boot config) |
| `e404 chgstop [val]` | `charge` | `50-100`, `off` | Set or disable charge stop limit percentage |
| `e404 hbm [val]` | none | `1`, `0` | Read or toggle display HBM (`hbm` / `hbm_mode`) |
| `e404 dt2w [val]` | none | `1`, `0` | Read or toggle Double Tap to Wake (`/sys/touchpanel/double_tap`) |
| `e404 vib [val]` | none | `1504-3544` | Read or set LDO vibrator voltage in mV |
| `e404 kcal [args]` | none | `default`, `amoled`, `natural`, `cool`, `night`, `R G B`, `hsic H S V C` | Set KCAL preset, RGB (`35-256`), or HSIC (`hue 0-1536`, `sat/val/cont 128-383`) |
| `e404 wb [val]` | none | `1`, `0` | Read or toggle UFS 3.1 WriteBooster (`wb_on`) |
| `e404 io [subcmd]` | none | `sched`, `ra`, `nr` | Tune `/sys/block/sda` scheduler, read-ahead KB, and queue depth |
| `e404 f2fs_atgc [subcmd]` | none | `enable`, `weight`, `threshold` | Control F2FS ATGC victim scoring (`R8+`) |
| `e404 net [subcmd]` | none | `status`, `tcp`, `qdisc`, `reset` | Inspect or set TCP congestion control and default qdisc |
| `e404 cake [mode] [if]` | none | `on`, `off`, `fq` | Switch qdisc between `cake`, `fq_codel` (default), and `fq` |
| `e404 fas [val]` | none | `1`, `0` | Read or toggle Frame Aware Scaling (`/sys/kernel/e404/fas`) |
| `e404 fastune [subcmd]` | none | `boost_ms`, `big_prime` | Adjust FAS input boost duration and Big/Prime boost |
| `e404 game [val]` | none | `1`, `0` | Read or toggle Novatek gaming touch mode |
| `e404 batt [subcmd]` | `battery` | `profile <0\|1\|2>`, `cap <0\|2000-10000>` | Read or set battery profile or live `charge_full` capacity override |
| `e404 bgblock [arg]` | none | `show`, `clear`, `csv` | Manage background comm blocklist |
| `e404 kgsl_zero [val]` | `kgsl` | `1`, `0` | Read or toggle `/sys/kernel/e404/kgsl_skip_zeroing` |
| `e404 fsync [val]` | `file_sync` | `1`, `0` | Read or toggle `/sys/kernel/e404/file_sync` |
| `e404 backup` / `restore` | none | none | Back up or restore `/data/adb/e404_boot.conf` |
| `e404 export_diag` | `diag` | none | Save diagnostics report to `Download/` |
| `e404 check` | `status` | none | Inspect SELinux, SuSFS, MGLRU, PSI, ZRAM, VM settings, UFS WriteBooster, CAKE, DT2W, FAS, GPU, battery, and charging |

</details>

## Runtime `sysfs` and boot arguments

Boot arguments (`e404_args=...`, parsed in `drivers/misc/e404_attributes.c`):
- Battery profile flags: `batt_def` (`5160` mAh, default), `batt_6k` (`6000` mAh), `batt_65k` / `batt_6500` (`6500` mAh)
- Panel, DTBO, and ROM flags: `dtbo_120`, `dtbo_130`, `dtbo_def`, `dtbo_oem`, `rom_aosp`, `rom_oem`, `rom_port`, `dtb_effcpu`, `dtb_def`, `ir0`, `ir1`, `lyb0`, `lyb1`, `lyb2`

| Node | Default | Effect |
|---|---|---|
| `/sys/kernel/fast_charge/force_fast_charge` | `1` | Vote `FCC` to `7,000,000 uA` while keeping step, Class A, and taper protections |
| `/sys/kernel/mm/lru_gen/enabled` | `0x0001` | MGLRU capability mask / toggle |
| `/sys/kernel/mm/lru_gen/min_ttl_ms` | `0` | Minimum generation age in ms |
| `/sys/block/zram0/recomp_algorithm` | `zstd` | Secondary ZRAM compressor (`CONFIG_ZRAM_MULTI_COMP=y`) |
| `/sys/block/zram0/recompress` | idle trigger | Write `type=idle\|huge\|all` and optional `threshold=<bytes>` |
| `/sys/fs/f2fs/<dev>/atgc_enable` | `1` | Toggle F2FS ATGC victim scoring (`atgc_age_weight=60`, `atgc_age_threshold=604800`) |
| `/sys/kernel/e404/fas` | `1` | Enable or disable FAS touch and `cmdbatch` boost |
| `/sys/kernel/e404/batt_profile` | `0` | Fuel Gauge profile (`0`: 5160, `1`: 6000, `2`: 6500) |
| `/sys/kernel/e404/batt_capacity_mah` | `0` | Custom capacity override in mAh (`0` uses learned capacity) |
| `/sys/kernel/e404/file_sync` | `1` | Toggle `fsync` behavior |
| `/sys/kernel/e404/kgsl_skip_zeroing` | `0` | KGSL pool zeroing skip toggle |
| `/sys/module/fas/parameters/fas_profile` | `2` | FAS profile (`0`: Battery, `1`: Balanced, `2`: Gaming) |
| `/sys/module/governor_msm_adreno_tz/parameters/adreno_idler_active` | `N` | Adreno Idler toggle |
| `/sys/module/governor_msm_adreno_tz/parameters/adrenoboost` | `2` | AdrenoBoost level (`0` to `3`) |
| `/sys/touchpanel/double_tap` | driver default | Double Tap to Wake on Novatek panel |

## Known behavior and notes

- MGLRU reports `0x0001` instead of `0x0007` because bit `0` (`0x0001`) is `LRU_GEN_CORE`, bit `1` (`0x0002`) requires `arch_has_hw_pte_young()`, and bit `2` (`0x0004`) requires `CONFIG_ARCH_HAS_NONLEAF_PMD_YOUNG`. This `4.14.356` arm64 backport leaves `arch_has_hw_pte_young()` as `false` and runs generational reclaim via `iterate_mm_list_nowalk()` and `lru_gen_look_around()`.
- `is_android_settings_task()` in `kernel/sys.c` returns `"6.18.404R"` only to UID `1000` `com.android.settings`. `uname -r`, `/proc/version`, root managers, and all other apps still see `4.19.404R`.
- Battery readings like `5220 / 5160 mAh` reflect the fuel gauge's learned `charge_full` value on a healthy cell (`qpnp-fg-gen4.c` now clamps SOC to `100%` and honors `batt_capacity_mah` overrides).
- If Duck Detector still flags `ADB root` in SELinux while both KernelSU contexts (`ksu` and `ksu_file`) are rejected, that domain typically comes from the custom ROM's base sepolicy (for example LineageOS-based ROMs) rather than `CONFIG_KSU_FEATURE_ADBROOT=y`, which reuses `u:r:ksu:s0`.
- `CONFIG_ZSMALLOC_STAT` remains disabled because it selects `CONFIG_DEBUG_FS`, which stays off for SuSFS stealth.
- QC3 bypasses kernel thermal-level throttling and JEITA Charge Pump cutoffs (`cp_qc30.c`) up to `100%` SOC. Hardware OVP (`12250 mV` fault, `11500 mV` alarm) and OCP (`4250 mA` fault, `3900 mA` alarm) stay active on `bq2597x` and `ln8000`. Watch battery temperature when gaming while charging in warm rooms.

## Proof (earlier R3 capture)

Captured on POCO X3 Pro (`crDroid 12.13` / Android 16) running BakaSU `v4.2.0-rc3` and SuSFS `v1.5.5`:

<div align="center">
  <img src="media/bakasu_susfs_proof.png" alt="BakaSU + SuSFS Proof" width="360" />
  <br /><br />
  <a href="https://github.com/fakfekrill-glitch/xiaomi_sm8150_kernel_e404_modified/releases/download/R3-SuSFS-v1.5.5/E404-BakaSU-SuSFS-MBanking-Proof.mp4">
    <img src="https://img.shields.io/badge/Watch_Video_Proof-M--Banking_Working_&_Bypass-success?style=for-the-badge&logo=youtube" alt="Watch Proof Video" />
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
