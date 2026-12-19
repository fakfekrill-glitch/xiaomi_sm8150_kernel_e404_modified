# E404 Custom-Kernel für POCO X3 Pro (`vayu` / `bhima`)

Sprachen: [English](../README.md) | [Bahasa Indonesia](README.id.md) | [Bahasa Melayu](README.ms.md) | [中文](README.zh.md) | [日本語](README.ja.md) | [Русский](README.ru.md) | [Español](README.es.md) | [Português](README.pt.md) | [Türkçe](README.tr.md) | [Tiếng Việt](README.vi.md) | **Deutsch** | [Français](README.fr.md)

Eigener Linux-`4.14.356`-Kernel (meldet `4.19.404R`) für Qualcomm Snapdragon 860 (`SM8150-AC`). Enthält ReSukiSU / BakaSU (`v4.2.0-rc3-137-gee6f4c6d`), SuSFS `v2.4.0`, Multi-Gen LRU (MGLRU), Frame Aware Scaling (FAS), UFS 3.1 WriteBooster, TCP BBRv3 mit `fq_codel` und `cake`, F2FS-Kompression, 7A / 33W+ Laden mit QC3.5- und USB-PD-Korrekturen sowie das `v7.7`-Modul BakaSU WebUI.

## Welche Datei flashen

| Datei | Für welche ROM | Hinweis |
|---|---|---|
| `RE404-VAYU-ResukiSU-SuSFS-BPF.zip` | AOSP Android 15, 16 und 17+ (getestet auf crDroid 12.13 / Android 16) | Aktiviert `CONFIG_ANDROID_16_BPF=y` für `NetBpfLoad`, Offload und Tethering. |
| `RE404-VAYU-ResukiSU-SuSFS-NON-BPF.zip` | AOSP Android 12, 13, 14, MIUI 12.5/13/14 und HyperOS | Standard-`netd`-Kompatibilität ohne Android-15/16+-BPF-Änderungen. |
| `E404-Kernel-Module-WebUI.zip` | BakaSU / KernelSU Manager (`v7.7`) | Eigenständiges `e404_cli`-WebUI-Modul mit `service.sh` und internem `/system/bin/e404`. |

Beide Kernel-ZIPs bringen das `v7.7`-WebUI-Modul unter `tools/` mit und installieren es nach `/data/adb/modules/e404_cli`, sobald `/data` beim Flashen entschlüsselt ist. Bei verschlüsseltem `/data` oder für ein reines WebUI-Update `E404-Kernel-Module-WebUI.zip` im Manager flashen.

## Installation

1. Custom Recovery öffnen (OrangeFox oder TWRP).
2. Optional die aktuelle `boot`-Partition sichern.
3. Das passende Kernel-ZIP für die installierte ROM flashen.
4. Android starten und bei Bedarf ReSukiSU / BakaSU Manager installieren.
5. Bei `E404 Kernel Control & WebUI` auf **WebUI** tippen. Fehlt das Modul, `E404-Kernel-Module-WebUI.zip` (`v7.7`) installieren und einmal neu starten.
6. Unter Display auf **Prüfen** tippen, um SELinux, MGLRU, ZRAM, WriteBooster, qdisc, FAS, DT2W und 7A-Laden zu kontrollieren.

## Steuerfeld (BakaSU WebUI `v7.7`)

Termux-CLI-Installation und Termux-Fallback-Pfade wurden entfernt; alle Einstellungen liegen im `e404_cli`-Modul. `/data/adb/modules/e404_cli/system/bin/e404` dient intern als Root-Backend für WebUI und `service.sh` (`E404_NO_SU=1`).

6 Tabs:
- Übersicht: Live-Graphen für CPU, GPU, RAM und Akku, Profile (`battery`, `balanced`, `performance`), CPU- (`0`/`4`/`7`) und GPU-Taktgrenzen, FAS, Novatek Gaming-Touch sowie RAM & ZRAM (`lz4`, `zstd 1.5.7`, `lzo-rle`, `swappiness`, `page-cluster`, MGLRU `min_ttl_ms`).
- Netz: TCP (`bbr`/BBRv3, `bbrplus`, `westwood`, `reno`), qdisc (`fq_codel`, `cake`, `fq`) und Neuzuweisung ohne Flugmodus.
- Akku: 7A-Schnellladen, Ladelimit (`50`-`100%`), UFS 3.1 WriteBooster und Boot-Speicherung in `/data/adb/e404_boot.conf` (Standard `performance`).
- Display: HBM, DT2W, KCAL RGB/HSIC und Kernel-Prüfung.
- Test: CPU- und GPU-Drosseltests mit Live-Grafik.
- Updates: Release-Notizen und letzte `main-susfs`-Commits von GitHub.

Dunkles/helles Design, 12 Sprachen (`en`, `id`, `ms`, `zh`, `ja`, `ru`, `es`, `pt`, `tr`, `vi`, `de`, `fr`), serielle Befehlssperre und `hbm_mode = 2`-Normalisierung.

## Änderungsprotokoll (seit `R7-SuSFS-v2.4.0` / `c7bed59f6`)

Diese Änderungen liegen im lokalen Arbeitsbaum und in den `v7.7`-Paketen (noch kein neues GitHub-Tag).

Kernel und Defconfigs (`vayu-bpf_defconfig`, `vayu_defconfig`):
- Legacy-SQ-I/O-Fallback von `cfq` auf `noop` umgestellt (`CONFIG_IOSCHED_NOOP=y`, `CONFIG_DEFAULT_NOOP=y`, `select IOSCHED_NOOP` in `block/Kconfig.iosched`, `CFQ` deaktiviert). UFS läuft weiter über `blk-mq`.
- NULL-Schutz in `block/elevator.c` (`elevator_init`) ergänzt.
- `CONFIG_SND_HRTIMER=y`, `CONFIG_HID_BATTERY_STRENGTH=y`, `CONFIG_USB_UAS=y` und `CONFIG_USB_NET_RNDIS_HOST=y` aktiviert; `CONFIG_DRM_MSM_REGISTER_LOGGING` deaktiviert.
- `CONFIG_USERFAULTFD=y` und `CONFIG_KALLSYMS_BASE_RELATIVE=y` nach `vayu_defconfig` (Non-BPF) übernommen; ThinLTO (`CONFIG_LTO_CLANG_THIN=y`) bleibt in beiden Varianten aktiv.
- Experimentelle Änderungen an `memcpy.S`, `INIT_STACK_ALL_ZERO` und F2FS/ZSTD-`-O3` zurückgenommen (verursachten Bootloops im Test); `CONFIG_INIT_STACK_NONE=y` bleibt gesetzt.
- Abschlussbanner in `compile.sh` verweist nun auf BakaSU WebUI.

BakaSU WebUI (`v7.2` bis `v7.7`):
- Termux-CLI-Installation entfernt; Steuerung nur über `e404_cli`.
- Einfrieren beim Wechsel von `lz4` auf `zstd 1.5.7` behoben: prüft Nutzung (`<= 256 MB` live, `<= 512 MB` mit `--boot`) und `MemAvailable >= belegt + 1024 MB`, nutzt `timeout 12` für `swapoff`, bewahrt `-p`-Priorität, rollt bei Fehlern zurück und merkt `ZRAM_ALGO` bei vollem Speicher für den nächsten Start vor (Exit-Code `2`).
- `zramBusy`-Sperre, `22000 ms`-Timeout, Hinweis `lz4 -> zstd (reboot)` und Erhalt der Warteschlange beim Auto-Speichern.
- `style.css` als Liquid-Glass-Oberfläche (dunkel/hell) neu aufgebaut (`backdrop-filter` nur bei Header und Toast), 2-spaltiges CPU/GPU-Raster ab `520px`, Touch-Ziele `>= 44px` und `prefers-reduced-motion: reduce`.
- `safeGetStorage`/`safeSetStorage`, 10-s-Watchdog, Poll-Pause bei Tests, Bereinigung bei `error`/`unhandledrejection`/`pagehide` und keine doppelten Diagrammpunkte mehr.
- Poll-Intervall auf `2000 ms` (`2 s`) mit 30-Punkte-Fenster (`60 s`) geändert, Texte überarbeitet und `tr`, `vi`, `de`, `fr` ergänzt (12 Sprachen, je `226` Schlüssel) samt übersetzten READMEs in `docs/`.

## Eckdaten und Hinweise

- Basis: Linux `4.14.356` (`4.19.404R`; Einstellungen zeigen `6.18.404R`), Neutron Clang `24.0.0` + LLD + ThinLTO.
- Speicher/Storage: MGLRU (`0x0001` in diesem 4.14-arm64-Backport), Simple LMK, LZ4-Standard + `zstd 1.5.7`, `page_cluster = 0`, `swappiness = 100`, UFS 3.1 WriteBooster, EROFS HIPRI und F2FS-Kompression.
- CPU/GPU und Laden: CASS, `UCLAMP`, FAS (`2`), AdrenoBoost `2`, `force_fast_charge = 1` (`FCC 7A`), QC3.5, USB-PD bis `12V / 3A`, Akkuprofile `5160`/`6000`/`6500 mAh`.
- Netz und Root: BBRv3, `fq_codel` + `sch_cake`, originales `wakeup.c`, ReSukiSU / BakaSU und SuSFS `v2.4.0`.
- Vollständige Referenz zu `scripts/e404`, `sysfs` und Boot-Argumenten steht im [englischen README](../README.md).

## Nachweis (ältere R3-Aufnahme)

<div align="center">
  <img src="../media/bakasu_susfs_proof.png" alt="BakaSU + SuSFS" width="360" />
</div>

## Aus dem Quelltext bauen

```bash
git clone https://github.com/fakfekrill-glitch/xiaomi_sm8150_kernel_e404_modified -b main-susfs kernel
cd kernel
./compile.sh sus vaybpf neutron   # BPF
./compile.sh sus vayu neutron     # Non-BPF
```

Betreuer: Dalu Raziq Hidayatullah ([@fakfekrill-glitch](https://github.com/fakfekrill-glitch)) | Telegram [@PushyAja](https://t.me/PushyAja) | Lizenz: [GPL-2.0](../COPYING).
