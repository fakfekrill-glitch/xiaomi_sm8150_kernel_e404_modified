# E404 Custom Kernel untuk POCO X3 Pro (`vayu` / `bhima`)

Bahasa: [English](../README.md) | [Bahasa Indonesia](README.id.md) | **Bahasa Melayu** | [中文](README.zh.md) | [日本語](README.ja.md) | [Русский](README.ru.md) | [Español](README.es.md) | [Português](README.pt.md) | [Türkçe](README.tr.md) | [Tiếng Việt](README.vi.md) | [Deutsch](README.de.md) | [Français](README.fr.md)

Kernel Linux `4.14.356` tersuai (dilaporkan sebagai `4.19.404R`) untuk Qualcomm Snapdragon 860 (`SM8150-AC`). Disertakan bersama ReSukiSU / BakaSU (`v4.2.0-rc3-137-gee6f4c6d`), SuSFS `v2.4.0`, Multi-Gen LRU (MGLRU), Frame Aware Scaling (FAS), UFS 3.1 WriteBooster, TCP BBRv3 dengan `fq_codel` dan `cake`, pemampatan telus F2FS, cas 7A / 33W+ dengan pembaikan QC3.5 dan USB-PD, serta modul kawalan BakaSU WebUI `v7.7`.

## Pilih fail untuk flash

| Fail | Untuk ROM | Nota |
|---|---|---|
| `RE404-VAYU-ResukiSU-SuSFS-BPF.zip` | AOSP Android 15, 16 dan 17+ (disahkan di crDroid 12.13 / Android 16) | Mengaktifkan `CONFIG_ANDROID_16_BPF=y` untuk `NetBpfLoad`, offload dan tethering. |
| `RE404-VAYU-ResukiSU-SuSFS-NON-BPF.zip` | AOSP Android 12, 13 dan 14, MIUI 12.5/13/14 serta HyperOS | Serasi dengan `netd` standard tanpa perubahan BPF Android 15/16+. |
| `E404-Kernel-Module-WebUI.zip` | BakaSU / KernelSU Manager (`v7.7`) | Modul WebUI `e404_cli` berasingan dengan `service.sh` dan backend dalaman `/system/bin/e404`. |

Kedua-dua zip kernel sudah membawa modul WebUI `v7.7` dalam `tools/` dan memasangnya ke `/data/adb/modules/e404_cli` jika `/data` dinyahsulit semasa flash. Flash `E404-Kernel-Module-WebUI.zip` dalam BakaSU / KernelSU Manager jika `/data` disulitkan dalam recovery atau ketika hanya mengemas kini WebUI.

## Langkah pemasangan

1. Masuk ke custom recovery (OrangeFox atau TWRP; nyahsulit `/data` jika mahu `e404_cli` dipasang semasa flash).
2. Sandarkan partition `boot` semasa untuk pemulihan pantas.
3. Flash zip kernel yang sepadan dengan ROM anda.
4. But semula ke Android dan pasang aplikasi ReSukiSU / BakaSU Manager jika perlu.
5. Tekan butang **WebUI** pada `E404 Kernel Control & WebUI` dalam BakaSU / KernelSU Manager. Jika tiada, flash `E404-Kernel-Module-WebUI.zip` (`v7.7`) di situ dan but semula sekali.
6. Di tab Paparan, tekan **Semak sekarang** untuk melihat status SELinux, MGLRU, ZRAM, UFS WriteBooster, qdisc, FAS, DT2W dan cas 7A.

## Panel kawalan (BakaSU WebUI `v7.7`)

Pemasangan CLI Termux dan laluan sandaran Termux sudah dibuang supaya semua tetapan berada dalam modul WebUI (`e404_cli`). `/data/adb/modules/e404_cli/system/bin/e404` kekal sebagai backend root dalaman untuk WebUI dan `service.sh` (`E404_NO_SU=1`).

Ringkasan 6 tab:
- Ringkasan: graf langsung CPU, GPU, RAM dan bateri, profil (`battery`, `balanced`, `performance`), had frekuensi CPU (`0`/`4`/`7`) dan GPU, FAS, sentuh gaming Novatek serta tetapan Memori & ZRAM (`lz4`, `zstd 1.5.7`, `lzo-rle`, `swappiness`, `page-cluster`, MGLRU `min_ttl_ms`).
- Rangkaian: kawalan kesesakan TCP (`bbr` / BBRv3, `bbrplus`, `westwood`, `reno`), disiplin baris gilir (`fq_codel`, `cake`, `fq`) dan sambung semula qdisc tanpa mod pesawat.
- Kuasa: Cas pantas 7A, had henti cas (`50` hingga `100%`), UFS 3.1 WriteBooster dan simpanan but `/data/adb/e404_boot.conf` (lalai `performance`).
- Paparan: HBM, Double Tap to Wake (`dt2w`), KCAL RGB dan HSIC serta semakan diagnostik.
- Ujian: ujian throttling CPU dan GPU dengan graf langsung.
- Kemas kini: nota keluaran dan commit terkini `main-susfs` dari GitHub.

Menyokong mod gelap dan cerah, 12 bahasa (`en`, `id`, `ms`, `zh`, `ja`, `ru`, `es`, `pt`, `tr`, `vi`, `de`, `fr`), kunci arahan berjujukan dan normalisasi `hbm_mode = 2`.

## Changelog (sejak `R7-SuSFS-v2.4.0` / `c7bed59f6`)

Perubahan ini berada dalam working tree dan binaan `v7.7` semasa (belum ditag di GitHub).

Kernel dan defconfig (`vayu-bpf_defconfig`, `vayu_defconfig`):
- Fallback I/O SQ lama ditukar dari `cfq` ke `noop` (`CONFIG_IOSCHED_NOOP=y`, `CONFIG_DEFAULT_NOOP=y`, `select IOSCHED_NOOP` dalam `block/Kconfig.iosched`; `CONFIG_IOSCHED_CFQ` dan `CONFIG_CFQ_GROUP_IOSCHED` dimatikan). UFS masih berjalan di atas `blk-mq`.
- Menambah semakan NULL dalam `block/elevator.c` (`elevator_init`) untuk elak crash jika tiada penjadual SQ dikembalikan.
- Mengaktifkan `CONFIG_SND_HRTIMER=y`, `CONFIG_HID_BATTERY_STRENGTH=y`, `CONFIG_USB_UAS=y` dan `CONFIG_USB_NET_RNDIS_HOST=y`, serta mematikan `CONFIG_DRM_MSM_REGISTER_LOGGING`.
- Menyelaraskan `CONFIG_USERFAULTFD=y` dan `CONFIG_KALLSYMS_BASE_RELATIVE=y` pada `vayu_defconfig` (Non-BPF) sambil mengekalkan ThinLTO (`CONFIG_LTO_CLANG_THIN=y`).
- Membatalkan perubahan eksperimen `memcpy.S`, `INIT_STACK_ALL_ZERO` dan `-O3` F2FS/ZSTD yang menyebabkan bootloop semasa ujian; `CONFIG_INIT_STACK_NONE=y` dikekalkan.
- Banner `compile.sh` kini merujuk BakaSU WebUI.

BakaSU WebUI (`v7.2` hingga `v7.7`):
- Pemasangan CLI Termux dibuang sepenuhnya; semua kawalan kekal di modul `e404_cli`.
- Penukaran pemampat ZRAM secara langsung (`lz4` ke `zstd 1.5.7`) diperbaiki: semak had `<= 256 MB` (`<= 512 MB` semasa `--boot`) dan `MemAvailable >= guna + 1024 MB`, guna `timeout 12` untuk `swapoff`, kekalkan keutamaan swap (`-p`), rollback jika gagal, dan simpan `ZRAM_ALGO` untuk but semula seterusnya jika memori sibuk.
- Menambah kawalan tekan berganda `zramBusy`, timeout `22000 ms`, badge `lz4 -> zstd (reboot)` dan simpanan baris gilir dalam auto-save.
- Antara muka `style.css` dikemas kini ke gaya dark obsidian / light silver liquid glass (`backdrop-filter` terhad kepada header dan toast), susunan 2 lajur CPU/GPU pada `>= 520px`, sasaran sentuh `44px` dan sokongan `prefers-reduced-motion: reduce`.
- Menambah `safeGetStorage`/`safeSetStorage`, watchdog poll 10 saat, jeda bacaan semasa ujian, pembersihan `error`/`unhandledrejection`/`pagehide` dan membaiki titik graf berganda.
- Bacaan langsung ditukar ke `2000 ms` (`2s`) dengan tetingkap graf 30 sampel (`60s`), semua teks UI diselaraskan dengan kod, dan 4 bahasa ditambah (`tr`, `vi`, `de`, `fr`; jumlah 12 bahasa, `226` kunci setiap satu).
- Fail README terjemahan ditambah untuk 12 bahasa di `docs/`.

## Ciri teras dan nota

- Asas: Linux `4.14.356` (`4.19.404R`; Tetapan menunjukkan `6.18.404R`), Neutron Clang `24.0.0` + LLD + ThinLTO.
- Memori & storan: MGLRU (`0x0001` pada backport arm64 4.14), Simple LMK, LZ4 lalai + `zstd 1.5.7`, `page_cluster = 0`, `swappiness = 100`, UFS 3.1 WriteBooster, EROFS HIPRI dan F2FS compression.
- Prestasi & cas: CASS, `UCLAMP`, FAS (`fas_profile = 2`), AdrenoBoost `2`, `force_fast_charge = 1` (`FCC 7A`), QC3.5, USB-PD hingga `12V / 3A`, profil bateri `5160`/`6000`/`6500 mAh`.
- Rangkaian & root: BBRv3 lalai, `fq_codel` dan `sch_cake`, `wakeup.c` asal, ReSukiSU / BakaSU in-tree serta SuSFS `v2.4.0`.
- Rujukan `scripts/e404`, `sysfs` dan hujah but penuh ada di [README Bahasa Inggeris](../README.md).

## Bukti (tangkapan R3 terdahulu)

<div align="center">
  <img src="../media/bakasu_susfs_proof.png" alt="Bukti BakaSU + SuSFS" width="360" />
</div>

## Bina dari kod sumber

```bash
git clone https://github.com/fakfekrill-glitch/xiaomi_sm8150_kernel_e404_modified -b main-susfs kernel
cd kernel
./compile.sh sus vaybpf neutron   # varian BPF
./compile.sh sus vayu neutron     # varian Non-BPF
```

Dalu Raziq Hidayatullah ([@fakfekrill-glitch](https://github.com/fakfekrill-glitch)) | Telegram [@PushyAja](https://t.me/PushyAja) | Lesen: [GPL-2.0](../COPYING).
