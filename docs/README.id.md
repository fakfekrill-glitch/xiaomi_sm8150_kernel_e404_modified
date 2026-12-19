# E404 Custom Kernel untuk POCO X3 Pro (`vayu` / `bhima`)

Bahasa: [English](../README.md) | **Bahasa Indonesia** | [Bahasa Melayu](README.ms.md) | [中文](README.zh.md) | [日本語](README.ja.md) | [Русский](README.ru.md) | [Español](README.es.md) | [Português](README.pt.md) | [Türkçe](README.tr.md) | [Tiếng Việt](README.vi.md) | [Deutsch](README.de.md) | [Français](README.fr.md)

Kernel Linux `4.14.356` kustom (terbaca `4.19.404R`) untuk Qualcomm Snapdragon 860 (`SM8150-AC`). Paket ini membawa ReSukiSU / BakaSU (`v4.2.0-rc3-137-gee6f4c6d`), SuSFS `v2.4.0`, Multi-Gen LRU (MGLRU), Frame Aware Scaling (FAS), UFS 3.1 WriteBooster, TCP BBRv3 dengan `fq_codel` dan `cake`, kompresi transparan F2FS, charging 7A / 33W+ dengan perbaikan QC3.5 dan USB-PD, serta modul kontrol BakaSU WebUI `v7.7`.

## Pilih file untuk di-flash

| File | Untuk ROM | Catatan |
|---|---|---|
| `RE404-VAYU-ResukiSU-SuSFS-BPF.zip` | AOSP Android 15, 16, dan 17+ (teruji di crDroid 12.13 / Android 16) | Mengaktifkan `CONFIG_ANDROID_16_BPF=y` untuk `NetBpfLoad`, offload, dan tethering. |
| `RE404-VAYU-ResukiSU-SuSFS-NON-BPF.zip` | AOSP Android 12, 13, dan 14, MIUI 12.5/13/14, serta HyperOS | Kompatibel dengan `netd` standar tanpa perubahan BPF Android 15/16+. |
| `E404-Kernel-Module-WebUI.zip` | BakaSU / KernelSU Manager (`v7.7`) | Modul WebUI `e404_cli` mandiri dengan `service.sh` dan backend internal `/system/bin/e404`. |

Kedua zip kernel sudah menyertakan modul WebUI `v7.7` di folder `tools/` dan memasangnya ke `/data/adb/modules/e404_cli` saat `/data` sudah terdekripsi ketika flash. Flash `E404-Kernel-Module-WebUI.zip` lewat BakaSU / KernelSU Manager jika `/data` terkunci di recovery atau saat hanya ingin update WebUI.

## Cara pasang

1. Masuk ke custom recovery (OrangeFox atau TWRP; dekripsi `/data` kalau ingin `e404_cli` ikut terpasang).
2. Cadangkan partisi `boot` saat ini kalau butuh rollback cepat.
3. Flash zip kernel yang sesuai dengan ROM kamu.
4. Reboot ke Android dan pasang aplikasi ReSukiSU / BakaSU Manager jika belum ada.
5. Buka tombol **WebUI** pada modul `E404 Kernel Control & WebUI` di BakaSU / KernelSU Manager. Jika belum muncul, flash `E404-Kernel-Module-WebUI.zip` (`v7.7`) di sana lalu reboot sekali.
6. Di tab Layar, tekan **Cek sekarang** untuk melihat status SELinux, MGLRU, ZRAM, UFS WriteBooster, qdisc, FAS, DT2W, dan charging 7A.

## Panel kontrol (BakaSU WebUI `v7.7`)

Instalasi CLI Termux dan jalur fallback Termux sudah dihapus agar semua pengaturan terpusat di modul WebUI (`e404_cli`). `/data/adb/modules/e404_cli/system/bin/e404` tetap ada di dalam modul khusus sebagai backend root yang dipanggil WebUI dan `service.sh` (dengan `E404_NO_SU=1`).

Ringkasan 6 tab:
- Ringkasan: grafik live CPU, GPU, RAM, dan baterai, profil (`battery`, `balanced`, `performance`), batas frekuensi CPU (`0`/`4`/`7`) dan GPU, FAS, touch gaming Novatek, serta setelan Memori & ZRAM (`lz4`, `zstd 1.5.7`, `lzo-rle`, `swappiness`, `page-cluster`, MGLRU `min_ttl_ms`).
- Jaringan: kontrol kongesti TCP (`bbr` / BBRv3, `bbrplus`, `westwood`, `reno`), queue discipline (`fq_codel`, `cake`, `fq`), dan pasang ulang qdisc tanpa mode pesawat.
- Daya: Force 7A Fast Charge, batas stop charging (`50` sampai `100%`), UFS 3.1 WriteBooster, dan persistensi `/data/adb/e404_boot.conf` (default awal `performance`).
- Layar: High Brightness Mode (HBM), Double Tap to Wake (`dt2w`), preset dan slider KCAL RGB, slider KCAL HSIC (`hue`, `saturation`, `value`, `contrast`), serta tombol **Cek sekarang**.
- Benchmark: uji throttling CPU dan GPU langsung dari WebView dengan grafik live.
- Update: membaca catatan rilis dan commit terbaru `main-susfs` dari GitHub.

Mendukung mode gelap dan terang, 12 bahasa (`en`, `id`, `ms`, `zh`, `ja`, `ru`, `es`, `pt`, `tr`, `vi`, `de`, `fr`), penguncian perintah berurutan, dan normalisasi `hbm_mode = 2`.

## Changelog (sejak `R7-SuSFS-v2.4.0` / `c7bed59f6`)

Perubahan ini sudah ada di working tree dan paket `v7.7` (belum dibuat tag baru di GitHub).

Kernel dan defconfig (`vayu-bpf_defconfig`, `vayu_defconfig`):
- Fallback I/O SQ lama diubah dari `cfq` ke `noop` (`CONFIG_IOSCHED_NOOP=y`, `CONFIG_DEFAULT_NOOP=y`, `select IOSCHED_NOOP` di `block/Kconfig.iosched`; `CONFIG_IOSCHED_CFQ` dan `CONFIG_CFQ_GROUP_IOSCHED` dimatikan). UFS tetap memakai `blk-mq` (`mq-deadline` dan `kyber`).
- Menambahkan proteksi NULL di `block/elevator.c` (`elevator_init`) agar boot tidak crash saat scheduler SQ kosong.
- Mengaktifkan `CONFIG_SND_HRTIMER=y`, `CONFIG_HID_BATTERY_STRENGTH=y`, `CONFIG_USB_UAS=y`, dan `CONFIG_USB_NET_RNDIS_HOST=y`, serta mematikan `CONFIG_DRM_MSM_REGISTER_LOGGING`.
- Menyelaraskan `CONFIG_USERFAULTFD=y` dan `CONFIG_KALLSYMS_BASE_RELATIVE=y` di `vayu_defconfig` (Non-BPF) sambil mempertahankan ThinLTO (`CONFIG_LTO_CLANG_THIN=y`) di kedua varian.
- Mengembalikan perubahan eksperimental `memcpy.S`, `INIT_STACK_ALL_ZERO`, dan `-O3` F2FS/ZSTD yang memicu bootloop saat pengujian; `CONFIG_INIT_STACK_NONE=y` tetap dipakai.
- Banner selesai build di `compile.sh` diarahkan ke BakaSU WebUI.

BakaSU WebUI (`v7.2` sampai `v7.7`):
- Dukungan instalasi CLI Termux dihapus; semua pengaturan dipindah ke modul WebUI `e404_cli`.
- Perbaikan ganti kompresor ZRAM live (`lz4` ke `zstd 1.5.7`): cek batas aman (`<= 256 MB` interaktif, `<= 512 MB` saat `--boot`) dan `MemAvailable >= terpakai + 1024 MB`, bungkus `swapoff` dengan `timeout 12`, jaga prioritas swap (`-p`), rollback jika gagal, dan antrekan `ZRAM_ALGO` ke reboot berikutnya jika memori sibuk (exit `2`).
- Menambahkan guard klik ganda `zramBusy`, timeout `22000 ms` untuk `mem zram`, badge `lz4 -> zstd (reboot)`, dan pelestarian antrean ZRAM saat auto-save di `app.js`.
- Rombak `style.css` ke tampilan dark obsidian dan light silver liquid glass (`backdrop-filter` hanya di header dan toast), grid CPU/GPU 2 kolom di `>= 520px`, target sentuh minimal `44px`, dan dukungan `prefers-reduced-motion: reduce`.
- Menambahkan `safeGetStorage`/`safeSetStorage`, watchdog poll 10 detik (`pollStartedAt`), jeda polling saat benchmark, cleanup `error`/`unhandledrejection`/`pagehide`, serta perbaikan duplikasi titik grafik saat ganti tab, tema, atau bahasa.
- Interval polling diubah ke `2000 ms` (`2s`) dengan jendela grafik 30 sampel (`60s`) dan semua teks UI disamakan dengan kode.
- Perbaikan kalimat di semua bahasa agar natural dan tanpa filler, ditambah 4 bahasa baru: `tr`, `vi`, `de`, dan `fr` (total 12 bahasa, `226` key per bahasa).
- Menambahkan terjemahan README untuk 12 bahasa di folder `docs/`.

## Ringkasan fitur inti

- Basis: Linux `4.14.356` (`UTS_RELEASE="4.19.404R"`, `com.android.settings` menampilkan `6.18.404R`), Neutron Clang `24.0.0` + LLD + ThinLTO, `-march=armv8.2-a+lse+dotprod+fp16 -mtune=cortex-a76`.
- Backport: Android Binder, `clone3()`, dan `bpf_atomic` dari Linux `5.15`; RCU dan ZRAM dari Linux `5.10`; rutinitas AArch64 (`memchr`, `memcmp`, `strcmp`, `strlen`, `strncmp`) dari Arm Optimized Routines; WireGuard bawaan.
- Memori & storage: MGLRU (`0x0001` pada backport 4.14 arm64), Simple LMK, perbaikan `vmpressure_global()`, LZ4 default dengan `zstd 1.5.7` dan `lzo-rle`, `page_cluster = 0`, `swappiness = 100`, UFS 3.1 WriteBooster, EROFS HIPRI per-CPU, dan kompresi transparan F2FS.
- CPU/GPU: CASS, `UCLAMP` (20 bucket), `PELT` `8 ms`, `HZ = 250`, FAS (`fas_profile = 2`), AdrenoBoost `2`, Adreno Idler default mati, `DEVFREQ_BOOST`, dan `IRQ_SBALANCE`.
- Fast charging: `force_fast_charge = 1` (`FCC 7A`, batas thermal/daemon dibuka sambil tetap menjaga step, Class A, dan taper), QC3.5 (`10x` pulse scaling), PD PPS & Fixed PDO hingga `12V / 3A`, serta profil baterai `5160` / `6000` (default) / `6500 mAh`.
- Jaringan: TCP BBRv3 default (`bbrplus` dan `westwood` tersedia), `fq_codel` default dengan `sch_cake` bawaan, `wakeup.c` dibiarkan stok agar notifikasi tidak tertunda.
- Root & stealth: ReSukiSU / BakaSU in-tree dan SuSFS `v2.4.0` dengan static branch serta pembaruan hook SELinux.

## Catatan penting

- MGLRU tampil `0x0001` karena backport arm64 4.14 membiarkan `arch_has_hw_pte_young()` bernilai `false` dan tanpa `CONFIG_ARCH_HAS_NONLEAF_PMD_YOUNG`; reclaim generasi tetap berjalan lewat `iterate_mm_list_nowalk()` dan `lru_gen_look_around()`.
- Label `6.18.404R` hanya dikembalikan ke UID `1000` `com.android.settings`; `uname -r`, `/proc/version`, dan aplikasi lain tetap membaca `4.19.404R`.
- Pantau suhu baterai saat bermain game sambil charging 7A di ruangan panas; proteksi OVP (`12250 mV`) dan OCP (`4250 mA`) perangkat keras tetap aktif di `bq2597x` dan `ln8000`.
- Referensi lengkap perintah internal `scripts/e404`, `sysfs`, dan boot args tersedia di [README Inggris](../README.md).

## Bukti (tangkapan R3 sebelumnya)

<div align="center">
  <img src="../media/bakasu_susfs_proof.png" alt="Bukti BakaSU + SuSFS" width="360" />
  <br /><br />
  <a href="https://github.com/fakfekrill-glitch/xiaomi_sm8150_kernel_e404_modified/releases/download/R3-SuSFS-v1.5.5/E404-BakaSU-SuSFS-MBanking-Proof.mp4">
    <img src="https://img.shields.io/badge/▶_Watch_Video_Proof-M--Banking_Working_&_Bypass-success?style=for-the-badge&logo=youtube" alt="Video Bukti" />
  </a>
</div>

## Build dari source

```bash
git clone https://github.com/fakfekrill-glitch/xiaomi_sm8150_kernel_e404_modified -b main-susfs kernel
cd kernel
./compile.sh sus vaybpf neutron   # varian BPF
./compile.sh sus vayu neutron     # varian Non-BPF
```

## Maintainer dan lisensi

Dalu Raziq Hidayatullah ([@fakfekrill-glitch](https://github.com/fakfekrill-glitch)) | Telegram [@PushyAja](https://t.me/PushyAja) | Instagram [@dalu.hidayatullah](https://instagram.com/dalu.hidayatullah) | Discord `pushygamertag27`.
Lisensi: [GPL-2.0](../COPYING).
