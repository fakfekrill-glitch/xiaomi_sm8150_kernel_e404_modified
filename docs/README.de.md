<p align="center">
  <img src="../media/e404_banner.jpg" alt="E404 Kernel POCO X3 Pro vayu" width="100%" />
</p>

# E404 Kernel für POCO X3 Pro (`vayu`)

Sprachen: [English](../README.md) | [Bahasa Indonesia](README.id.md) | [Bahasa Melayu](README.ms.md) | [中文](README.zh.md) | [日本語](README.ja.md) | [Русский](README.ru.md) | [Español](README.es.md) | [Português](README.pt.md) | [Türkçe](README.tr.md) | [Tiếng Việt](README.vi.md) | **Deutsch** | [Français](README.fr.md)

Eigener Linux-`4.14.356`-Kernel (meldet `4.19.404R`) für POCO X3 Pro (`vayu`, Snapdragon 860 / `SM8150-AC`). Enthält ReSukiSU / BakaSU (`v1.0.0-7-gfa2d5e6d`, Code `35348`), SuSFS `v2.4.0` (kompatibel mit BRENE `v0.0.79+` oder `susfs4ksu-module`), MGLRU, FAS, `process_madvise` (Syscall `440`), `CONFIG_ZRAM_MULTI_COMP`, F2FS ATGC, UFS 3.1 WriteBooster, TCP BBRv3 (`fq_codel`, `cake`), 7A / 33W+ Laden und das BakaSU-WebUI-Modul `v8.0`.

## Welche Datei flashen

Nur POCO X3 Pro (`vayu`) wird unterstützt. `AnyKernel3` prüft `device.name1=vayu` und lehnt andere Codenamen ab.

| Datei | Ziel-ROM | Hinweise |
|---|---|---|
| `RE404-VAYU-ResukiSU-SuSFS-BPF.zip` | Android 15, 16 und 17+ AOSP (geprüft auf crDroid 12.13 / Android 16) | Aktiviert `CONFIG_ANDROID_16_BPF=y`. |
| `RE404-VAYU-ResukiSU-SuSFS-NON-BPF.zip` | Android 12, 13, 14 AOSP, MIUI 12.5/13/14, HyperOS | Standard-`netd`-Kompatibilität. |
| `E404-Kernel-Module-WebUI.zip` | BakaSU / KernelSU Manager (`v8.0`) | Eigenständiges `e404_cli`-Modul mit `service.sh`, `/system/bin/e404` und `updateJson`. |

Beide Kernel-ZIPs enthalten WebUI `v8.0` unter `tools/`. Bei verschlüsseltem `/data` oder für ein reines WebUI-Update `E404-Kernel-Module-WebUI.zip` im Manager flashen.

## Installation (`vayu`)

1. Codenamen `vayu`, entsperrten Bootloader, OrangeFox/TWRP und mindestens 30% Akku prüfen.
2. Ins Recovery starten (Lauter + Ein/Aus), `/data` entschlüsseln und Boot sichern.
3. Passendes ZIP flashen, bis `[done] E404 Kernel flash complete.` erscheint (kein Wipe von `data`/`system`), dann neu starten.
4. In BakaSU / ReSukiSU Manager unter Modules -> `E404 Kernel Control & WebUI` (`v8.0`) -> WebUI öffnen.
5. Nur BRENE `v0.0.79+` oder `susfs4ksu-module` nutzen, nie beide zugleich (bei BRENE den integrierten SuSFS-Schalter in BakaSU ausschalten). Die Schritt-für-Schritt-Tabelle für BRENE steht in [README.md](../README.md#step-by-step-brene-v0079-setup-instead-of-bakasu-built-in).

## Steuerfeld (BakaSU WebUI `v8.0`)

`module.prop` enthält `updateJson` (`module_update.json`), damit BakaSU die Update-Schaltfläche anzeigt. Läuft WebUI `v8.0` auf einem älteren Kernel (`R7.x` oder kein E404), prüft sie die echten `sysfs`-Knoten:
- Blendet ein Warnbanner mit den fehlenden Optionen und einem Sprung zum Updates-Tab ein.
- Deaktiviert nur nicht vorhandene Regler (etwa `ZRAM Recomp` und `F2FS ATGC` unter `R7.x`).
- Passt das Header-Label an (`<R8` / `R8`) und meldet die Abweichung im Updates-Tab.

6 Tabs decken Overview, Network, Power (Standardprofil `5160 mAh`, I/O, F2FS ATGC, Ladepause, Backup/Restore), Display (HBM, DT2W, Vibration `vmax_mv`, KCAL, Diagnose, erweiterte Optionen), Benchmark und Updates (statisches `update.json` + GitHub-API-Fallback) ab. `v8.0` nutzt einen abgerundeten Banner-Header (`scripts/webui/banner.jpg`, `1120x630`), ein 2x2-Schnellzugriffsraster, eine untere Liquid-Glass-Leiste (`2` `backdrop-filter`-Flächen), dunkles Anthrazit-Sakura und helles Rosé-Alabaster sowie gekürzte Beschriftungen in 12 Sprachen (`285` Schlüssel).

## Änderungen (`R8.0-SuSFS-v2.4.0`)

- `process_madvise` (Syscall `440`), `CONFIG_ZRAM_MULTI_COMP=y` und F2FS ATGC umgesetzt.
- Standard-Akkuprofil auf `0` (`5160 mAh`) geändert und `soc_scale_msoc` in `qpnp-fg-gen4.c` auf `100%` begrenzt.
- Fehlenden `susfs_add_sus_type()`-Aufruf im `flex_array`-Zweig von `KernelSU/kernel/selinux/sepolicy.c` ergänzt und `handle_selinux_setprocattr()` in `security/selinux/hooks.c` auf alle `attr`-Zugriffe erweitert; `ksu` und `ksu_file` werden von `app_zygote` abgewiesen.
- Kein Wakelock-Blocker, damit Benachrichtigungen pünktlich ankommen.
- ASCII-Banner für Flashing und CLI auf reines `E404` ohne `R6`/`R7`/`R8` bereinigt; alle READMEs zeigen oben `media/e404_banner.jpg` (`1600x900`).
- WebUI `v8.0` neu gestaltet mit Banner-Header, unterer Liquid-Glass-Navigation, 2x2-Aktionen, Sakura-Dunkel / Rosé-Hell-Themes, vertikaler Commit-Zeitleiste, 4-spaltigem `page-cluster`, kurzen Labels in 12 Sprachen und Ruckel-Optimierungen (`blur(8px) saturate(135%)`, `translate3d`, `contain: layout paint style`, `chartCache`, `lastCompatKey`).
- WebUI `v8.0` und GitHub-Actions-Workflow aktualisiert.
- Fehlwarnung vor altem Kernel unter `R8.0` behoben: KCAL nutzt nun `/sys/module/msm_drm/parameters` (Fallback `msm_kcal_compat`), `qti_haptics/parameters/vmax_mv_override` ergänzt (`Auto` bei `0`), optionale Knoten von den Kernprüfungen getrennt.
- WebUI `v8.2` verweist BakaSU auf `module_changelog.md`, ergänzt eine manuelle Pause für `banner.mp4`, Akkutemperatur-Warnungen (`40.0 C` / `43.0 C`), `SecCtl`-Ausgabe, adaptives Polling, `0600`-Rechte für `e404_boot.conf`, `apply_ksu_susfs_patch.sh` sowie den CI-Filter `detect-changes` (`289` Schlüssel).
- WebUI `v8.1` ergänzt einen stummen Video-Banner-Loop (`scripts/webui/banner.mp4`, `806 KB`, `960x540`, `24fps`, `7.5s`, Fallback `banner.jpg`, automatische Pause und `prefers-reduced-motion`) sowie BakaSU-Hot-Install ohne Neustart (`MODULE_HOT_INSTALL_REQUEST=true`, `skip_mount`, `versionCode=81`, Tag `WebUI-v8.1`). Unter `R8.0` reicht ein Update von `E404-Kernel-Module-WebUI.zip`.
- Beide Kernel-ZIPs von `31.85 MB` auf `15.82 MB` (`-50.3%`) verkleinert, indem doppelte `*-Image`/`*-dtb`-Kopien entfernt und 5 auf `vayu` ungenutzte AnyKernel3-Binaries ausgeschlossen wurden.

Vollständiges Changelog, Backend-Befehle, `sysfs` und Bauanleitung stehen in [README.md](../README.md).

Maintainer: Dalu Raziq Hidayatullah ([@fakfekrill-glitch](https://github.com/fakfekrill-glitch)) | Lizenz [GPL-2.0](../COPYING)
