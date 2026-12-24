# E404 Kernel Control & WebUI Changelog

## v8.2 (latest)
- BakaSU Update popup now reads `module_changelog.md` instead of the full `README.md`.
- Added manual pause/play button in the hero top-left corner for `banner.mp4` (saved in `localStorage`).
- Added visual battery temperature warnings in Overview and Power (`40.0 C` warning, `43.0 C` high) with `danger` pill styling in dark and light themes.
- Added security sysctl checks to `e404 check` and `Run check` (`unpriv_bpf_disabled`, `kptr_restrict`, `dmesg_restrict`, `perf_event_paranoid`, `ptrace_scope`).
- Adjusted polling interval to reduce wakeup overhead and `ksu fd` log noise (`2.5s` on Overview/Network/Power, `6s` on Display/Updates/idle Benchmark or when battery is below `20%` and discharging).
- Tightened `/data/adb/e404_boot.conf` permissions to `0600` (backups in `Download/` remain `0644`).
- Strengthened hero bottom scrim contrast behind the title over bright video frames.
- Synced 4 new localized labels across all 12 languages (`289` keys each).

## v8.1
- Replaced static hero background with muted looping `banner.mp4` (`806 KB`, `960x540`, `24fps`, `7.5s`, H.264 Main L3.1, `0.5s` forward crossfade loop) over `banner.jpg` fallback.
- Enabled automatic pause on hidden tab, scrolled off-screen hero, active CPU/GPU benchmark, and `prefers-reduced-motion: reduce`.
- Enabled BakaSU `v1.0.0+` hot install (`MODULE_HOT_INSTALL_REQUEST=true`) and `skip_mount` so updates apply without rebooting.

## v8.0
- Redesigned WebUI with rounded banner hero, `52px` aligned right-edge controls, 2x2 quick-action grid, liquid-glass 6-tab bottom dock, sakura-magenta dark and rose-alabaster light themes, custom range sliders, 4-column `page-cluster` selector, and vertical commit timeline.
- Added live old-kernel capability probing (`coreChecks` vs `optionalChecks`), fixed KCAL path (`/sys/module/msm_drm/parameters` with `msm_kcal_compat` fallback), and added `qti_haptics/parameters/vmax_mv_override` fallback (`Auto` at `0`).
- Added controls for `bgblock`, `io`, `vib`, `fastune`, `pausechg`, `zram_recomp`, `f2fs_atgc`, boot config backup/restore, and static `update.json` feed.
- Added stutter reductions (`blur(8px) saturate(135%)` on 2 surfaces, `translate3d`, `contain: layout paint style`, `70ms` tab transitions, cached `Intl.DateTimeFormat`, `chartCache`, `lastCompatKey`).

## v7.9
- Added battery profile selector, live `batt_capacity_mah` override, ZRAM ratio/RAM readout from `mm_stat`, Export log diagnostics, and collapsed Advanced kernel tweaks panel.

## v7.8
- Fixed UFS 3.1 WriteBooster hex parsing and race locking, switched config reads to POSIX shell, skipped `ip`/`tc` polling off the Network tab, and added optimistic UI updates.
