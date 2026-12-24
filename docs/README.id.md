<p align="center">
  <img src="../media/e404_banner.jpg" alt="E404 Kernel POCO X3 Pro vayu" width="100%" />
</p>

# E404 Custom Kernel untuk POCO X3 Pro (`vayu`)

Bahasa: [English](../README.md) | **Bahasa Indonesia** | [Bahasa Melayu](README.ms.md) | [中文](README.zh.md) | [日本語](README.ja.md) | [Русский](README.ru.md) | [Español](README.es.md) | [Português](README.pt.md) | [Türkçe](README.tr.md) | [Tiếng Việt](README.vi.md) | [Deutsch](README.de.md) | [Français](README.fr.md)

Kernel Linux `4.14.356` kustom (terbaca `4.19.404R`) untuk POCO X3 Pro (`vayu`, Qualcomm Snapdragon 860 / `SM8150-AC`). Paket ini membawa ReSukiSU / BakaSU (`v1.0.0-7-gfa2d5e6d`, kode versi `35348`), SuSFS `v2.4.0` (kompatibel dengan BRENE `v0.0.79+` atau `susfs4ksu-module`), MGLRU, FAS, `process_madvise` (syscall `440`), `CONFIG_ZRAM_MULTI_COMP`, F2FS ATGC, UFS 3.1 WriteBooster, TCP BBRv3 dengan `fq_codel` dan `cake`, charging 7A / 33W+ dengan perbaikan QC3.5 dan USB-PD, serta modul kontrol BakaSU WebUI `v8.2`.

## Pilih file untuk di-flash

Hanya POCO X3 Pro (`vayu`) yang didukung. Skrip `AnyKernel3` membatasi `device.name1=vayu` dan menolak codename lain.

| File | Untuk ROM | Catatan |
|---|---|---|
| `RE404-VAYU-ResukiSU-SuSFS-BPF.zip` | AOSP Android 15, 16, dan 17+ (teruji di crDroid 12.13 / Android 16) | Mengaktifkan `CONFIG_ANDROID_16_BPF=y` untuk `NetBpfLoad`, offload, dan tethering. |
| `RE404-VAYU-ResukiSU-SuSFS-NON-BPF.zip` | AOSP Android 12, 13, dan 14, MIUI 12.5/13/14, serta HyperOS | Kompatibel dengan `netd` standar tanpa perubahan BPF Android 15/16+. |
| `E404-Kernel-Module-WebUI.zip` | BakaSU / KernelSU Manager (`v8.2`) | Modul WebUI `e404_cli` mandiri dengan `service.sh`, backend internal `/system/bin/e404`, hot install BakaSU tanpa restart, dan `updateJson` ke `module_changelog.md`. |

Kedua zip kernel `R8.0` sudah menyertakan modul WebUI di folder `tools/` dan memasangnya ke `/data/adb/modules/e404_cli` saat `/data` terdekripsi waktu flash. Pasang `E404-Kernel-Module-WebUI.zip` (`v8.2`) lewat BakaSU / KernelSU Manager bila `/data` terkunci di recovery atau saat hanya update WebUI.

## Cara install step by step (POCO X3 Pro `vayu`)

### Persiapan
- Pastikan codename HP adalah `vayu` (`getprop ro.product.device` atau cek di recovery).
- Bootloader sudah unlock dan custom recovery (OrangeFox atau TWRP) sudah terpasang.
- Siapkan zip kernel sesuai ROM (`BPF` atau `NON-BPF`) serta `E404-Kernel-Module-WebUI.zip` (`v8.2`) sebagai cadangan.
- Sisakan baterai minimal 30% dan taruh file di penyimpanan internal, SD card, atau USB OTG.

### Langkah flash
1. Matikan HP, lalu tahan Volume Atas + Power sampai OrangeFox atau TWRP terbuka.
2. Masukkan PIN atau pola jika diminta supaya `/data` terbuka dan installer bisa menyalin `e404_cli`.
3. Buka Backup, pilih Boot (opsional DTBO), lalu geser untuk menyimpan cadangan.
4. Buka Install (atau Files di OrangeFox), pilih `RE404-VAYU-ResukiSU-SuSFS-BPF.zip` (Android 15-17+ AOSP) atau `RE404-VAYU-ResukiSU-SuSFS-NON-BPF.zip` (Android 12-14, MIUI, HyperOS).
5. Geser untuk flash dan tunggu sampai muncul `[done] E404 Kernel flash complete.`. Jangan wipe `data` atau `system`.
6. Pilih Reboot System. Boot pertama mungkin sedikit lebih lama.
7. Pasang BakaSU / ReSukiSU Manager terbaru bila perlu, lalu buka tab Modules.
8. Pastikan `E404 Kernel Control & WebUI` (`v8.2`) tampil dan tekan WebUI. Jika belum muncul, install `E404-Kernel-Module-WebUI.zip` dari tab tersebut (di BakaSU `v1.0.0+` langsung aktif tanpa restart).
9. Di tab Display WebUI, tekan Run check untuk mengecek SELinux, MGLRU, ZRAM, UFS WriteBooster, qdisc, FAS, DT2W, profil baterai, dan charging 7A.

### Pilihan BRENE atau susfs4ksu-module (opsional)
SuSFS `v2.4.0` sudah terpasang di kernel. Gunakan salah satu modul saja:
- BRENE `v0.0.79+` (mendukung SuSFS `2.2.0`, `2.3.0`, `2.4.0`, dan `2.4.0+`)
- `susfs4ksu-module`

Jangan aktifkan dua pengatur SuSFS sekaligus (jika memakai BRENE, matikan sakelar Manajer SUSFS bawaan BakaSU). Untuk pindah dari `susfs4ksu-module` ke BRENE, hapus modul lama, reboot, lalu install BRENE `v0.0.79+` dan reboot lagi.

### Step by step setting BRENE `v0.0.79+` (pengganti bawaan BakaSU)
Ikuti langkah ini kalau mau mengatur SuSFS lewat BRENE, bukan lewat menu bawaan BakaSU. Nama tab dan opsi di bawah mengikuti tampilan BRENE `v0.0.79` dengan SuSFS `v2.4.0`:

1. Matikan pengatur bawaan BakaSU terlebih dahulu. Buka BakaSU Manager, masuk ke menu **Konfigurasi SuSFS**, pilih tab **Status**, lalu matikan sakelar **Manajer SUSFS** agar tidak bentrok dengan BRENE.
2. Buka WebUI BRENE, lalu atur setiap tab sesuai tabel berikut:

| Tab | Opsi | Setelan | Catatan |
|---|---|---|---|
| `HIDING` | Hide ADB socket | On | Menyembunyikan jejak socket ADB. |
| `HIDING` | Hide custom recovery | On | Menyembunyikan path TWRP dan OrangeFox. |
| `HIDING` | Hide KernelSU directories | On | Menyembunyikan folder KSU di `/storage/emulated/0/Android/`. |
| `HIDING` | Hide all app uids >= 10000 | On | Memakai `PRIORITY_UID_FILTER`; pasangkan dengan HMA-OSS di sisi userspace. |
| `HIDING` | Hide Vector Injection (Xposed Framework) | On | Aktifkan kalau memakai LSPosed atau Xposed. |
| `HIDING` | Hide OEM unlocking toggle | On | Menyembunyikan status toggle OEM unlocking. |
| `HIDING` (Advanced) | Hide suspicious PTYs | On | Menyembunyikan entri PTY yang mencurigakan. |
| `HIDING` (Advanced) | Hide `/data/local/tmp` paths | On | Biarkan kolom `EXCEPTIONS` kosong kecuali ada aplikasi yang bermasalah. |
| `SPOOFING` | Spoof uname | On | Memalsukan nilai `release` dan `version`. |
| `SPOOFING` | Spoof `/proc/cmdline` or `/proc/bootconfig` | Off | BRENE mencatat belum ada deteksi root aktif yang membutuhkan opsi ini. |
| `SPOOFING` (Property spoofing) | Spoof system properties | On | Menyesuaikan properti sistem tertentu. |
| `SPOOFING` (Property spoofing) | Spoof OS security patch level property | On | Menyesuaikan properti patch keamanan OS. |
| `SPOOFING` (Property spoofing) | Spoof vendor security patch level property | On | Menyesuaikan properti patch keamanan vendor. |
| `SPOOFING` | Spoof verified boot hash property | Kosong | Isi hanya jika setup Play Integrity atau keybox kamu memang memakai hash tertentu. |
| `SUSFS` (Built-in features) | Hide suspicious mounts for non-su processes | On | Mencegah zygote menyimpan cache sus mount dan menyembunyikannya dari proses non-su. |
| `SUSFS` (Built-in features) | AVC log spoofing | On | Menyamarkan tcontext `su` di log AVC; matikan sementara saat debugging masalah SELinux. |
| `SUSFS` (Built-in features) | SUSFS logs | Off | Matikan untuk harian; nyalakan hanya saat butuh mengumpulkan log. |
| `SUSFS` (Manual mode) | Spoof uname | Off | Biarkan `Kernel release` dan `Kernel version` tetap `default` agar tidak menimpa tab `SPOOFING`. |
| `KSU` (Features) | SU compat | On | Memungkinkan aplikasi root yang diizinkan memakai perintah `su`. |
| `KSU` (Features) | Kernel umount | On | Melepas mount modul otomatis untuk aplikasi non-root. |
| `KSU` (Features) | Hide SELinux modification | On | Menyaring hasil akses `/sys/fs/selinux` untuk UID aplikasi. |
| `KSU` (Manual mode) | `MOUNTS` | Kosong | Tambahkan path manual (misalnya `/system/etc/hosts`) hanya jika diperlukan. |
| `ROM` (Custom ROM) | Hide Gapps | Off | Biarkan mati kecuali memang dibutuhkan. |
| `ROM` (Custom ROM) | Hide Custom ROM paths | Off | Bisa membuat sebagian aplikasi error jika `umount` atau `SUS_PATH_UID_FILTER` belum disesuaikan. |
| `ROM` (Custom ROM) | Hide Custom ROM paths (Extended) | On | Penyembunyian path tambahan untuk custom ROM. |
| `ROM` (Custom ROM) | Hide LineageOS strings | On | Berguna pada ROM berbasis LineageOS. |
| `ROM` (Custom ROM) | Hide `/system/addon.d` | On | Menyembunyikan folder script backup OTA. |
| `ROM` (Custom ROM) | Spoof `/system/etc/hosts` | On | Menyamarkan file hosts kustom. |
| `ROM` (Custom ROM) | Spoof `/system/lib64/libstagefright.so` | On | Menyamarkan pustaka bawaan custom ROM. |
| `ROM` (Advanced) | Remove Custom ROM properties | Off | Biarkan mati kecuali ada aplikasi tertentu yang menandai properti ROM. |
| `ROM` (Advanced) | Remove Play Integrity Fix properties | Off | Biarkan mati jika memakai Play Integrity Fix. |
| `ROM` (Advanced) | Hide `framework-res.apk` (EXPERIMENTAL) | Off | Biarkan mati untuk menghindari masalah UI atau boot. |
| `ADVANCED` | BreZygisk Unmount | Off | Nyalakan hanya jika kamu memakai BreZygisk. |
| `ADVANCED` | Fix `/data/local/tmp` inconsistencies | On | Merapikan ketidakkonsistenan metadata `/data/local/tmp`. |
| `ADVANCED` | Remove suspicious directories in `/sdcard/Android` | Opsional | Isi satu nama paket per baris (misalnya `com.termux` atau `org.frknkrc44.hma_oss`) untuk menyembunyikan folder sisa aplikasi. |

3. Setelah mengisi kolom teks (`EXCEPTIONS`, `MOUNTS`, atau daftar paket di `ADVANCED`), tekan **APPLY** di bagian bawah tab tersebut.
4. Reboot HP sekali setelah semua setelan selesai.
5. Di BakaSU Manager, aktifkan unmount pada profil aplikasi untuk m-banking atau game online, lalu matikan USB debugging / rooted debugging di Developer Options saat tidak dipakai.

Tab `ANDROID` dan `INFO` tidak dibahas di sini karena yang terverifikasi pada BRENE `v0.0.79` hanya 6 tab di atas. Biarkan kedua tab itu pada setelan bawaannya kecuali kamu memang butuh opsi di dalamnya.

## Panel kontrol (BakaSU WebUI `v8.2`)

Semua pengaturan ada di modul WebUI `e404_cli`. Backend `/data/adb/modules/e404_cli/system/bin/e404` dipakai internal oleh WebUI dan `service.sh` (`E404_NO_SU=1`), tanpa pemasangan ke Termux atau `/data/local/tmp`.

### Deteksi otomatis kernel versi lama dan hot install
`module.prop` menyertakan `updateJson` (`module_update.json`) dengan `changelog` yang mengarah ke [module_changelog.md](../module_changelog.md), sehingga BakaSU Manager hanya menampilkan changelog modul (bukan seluruh README). `customize.sh` mengaktifkan `MODULE_HOT_INSTALL_REQUEST=true` dan membuat `skip_mount`, sehingga BakaSU `v1.0.0+` menukar modul langsung tanpa restart (tutup lalu buka ulang tab WebUI; manajer lama mengabaikan flag itu dan update saat reboot). `MODULE_HOT_RUN_SCRIPT` dibiarkan kosong agar setelan live tidak tertimpa.

Jika pengguna memasang `v8.2` di kernel lama (seperti `R7.x` atau bukan E404), WebUI memeriksa node `sysfs` yang tersedia:
- Menampilkan banner peringatan berisi daftar fitur yang tidak tersedia, lengkap dengan tombol ke tab Updates.
- Mematikan hanya kontrol yang tidak ada di kernel aktif (contohnya `ZRAM Recomp` dan `F2FS ATGC` pada `R7.x`), sementara fitur lama yang masih ada tetap jalan.
- Mengubah label header (`<R8` untuk E404 lama, `R8` untuk R8+) dan menandai ketidakcocokan kernel di tab Updates.
- Memisahkan pengecekan fitur inti kernel dari node opsional hardware/ROM (`KCAL`, `Vibrator mV`, `HBM`, `DT2W`, `UFS WriteBooster`, `Pause Charge`) agar node opsional yang hilang hanya mematikan kontrolnya sendiri tanpa memicu peringatan kernel lama pada `R8.0`.

### Tampilan dan responsivitas
Header memakai banner bergerak `E404` dengan warna yang senada dengan tema:
- Header hero melengkung penuh (`0 0 28px 28px`) memutar `scripts/webui/banner.mp4` (`806 KB`, `960x540`, `24fps`, `7.5s`, tanpa audio, crossfade maju `0.5s`) di atas `scripts/webui/banner.jpg` (`1120x630`, fallback instan dan poster), dengan scrim gelap serta tombol tema, bahasa, dan `Live` selebar `52px` di kanan. `E404_WebUI_Preview.html` menyematkan keduanya dalam base64.
- Video otomatis pause saat tab disembunyikan (`visibilitychange`), saat hero keluar layar (`IntersectionObserver`), saat benchmark CPU/GPU berjalan, dan disembunyikan saat `prefers-reduced-motion: reduce` aktif, ditambah tombol pause/play manual `44x44` di kiri atas hero (tersimpan di `localStorage`).
- Peringatan suhu baterai visual di Overview dan Power (`40.0 C` hangat, `43.0 C` tinggi) serta audit sysctl keamanan di `e404 check` / `Run check`.
- Polling adaptif (`2.5s` di Overview/Network/Power, `6s` di Display/Updates/Benchmark idle atau baterai di bawah `20%` tanpa cas) agar lebih hemat wakeup CPU dan log `ksu fd`.
- Grid aksi cepat 2x2 di bagian atas Beranda (`Cek sistem`, `Ekspor log`, `Update`, `Muat ulang`).
- Bilah navigasi bawah liquid-glass (`6` tab ikon dan label dengan indikator kapsul aktif) dan toast mengambang (`border-radius: 14px`) di atas bilah tersebut (total `2` permukaan `backdrop-filter`).
- Tema gelap arang hangat dengan aksen magenta sakura dan tema terang rose-alabaster yang serasi dengan banner, slider range kustom, baris 4 kolom untuk `page-cluster` (`0`-`3`), serta timeline commit vertikal di tab Update.
- Label tab bawah dan tombol diringkas di seluruh 12 bahasa (`289` key per bahasa) agar tidak terpotong di layar sempit.
- Optimisasi pengurangan stutter: `blur(8px) saturate(135%)` dibatasi 2 permukaan, posisi `translate3d` (`will-change: transform` hanya di dock bawah), `contain: layout paint style`, `touch-action: manipulation`, transisi tab `70ms`, cache `Intl.DateTimeFormat`, `chartCache` yang melewati gambar ulang SVG bila titik tidak berubah, dan cache `lastCompatKey`.

### Ringkasan 6 tab
- Overview: grafik CPU, GPU, RAM, dan baterai, grid aksi cepat 2x2, profil (`battery`, `balanced`, `performance`), batas clock CPU (`0`/`4`/`7`) dan GPU, FAS (`fas`, `fas_input_boost_ms`, `fas_big_prime_boost`), Novatek gaming touch, serta Memory & ZRAM (`lz4`, `zstd 1.5.7`, `lzo-rle`, recompress idle/huge, `swappiness`, `page-cluster`, MGLRU `min_ttl_ms`) dari `mm_stat`.
- Network: TCP congestion (`bbr` / BBRv3, `bbrplus`, `westwood`, `reno`), qdisc (`fq_codel`, `cake`, `fq`), dan reset antarmuka.
- Power: Force 7A Fast Charge, pause charging (`input_suspend`, reset saat reboot), batas stop charging (`50`-`100%`), UFS 3.1 WriteBooster, I/O (`scheduler`, `read_ahead_kb`, `nr_requests`), F2FS ATGC, profil baterai (`5160` default / `6000` / `6500 mAh`) + `batt_capacity_mah` kustom (`0` otomatis), dan persistensi `/data/adb/e404_boot.conf` dengan backup/restore (default awal `performance`).
- Display: HBM, DT2W, voltase getar (`vmax_mv`, `1504`-`3544 mV`), preset dan slider KCAL RGB/HSIC, Run check, Export log, serta panel lanjutan tertutup (`kgsl_skip_zeroing`, `file_sync`, `bg_blocklist`).
- Benchmark: uji throttling CPU dan GPU lewat browser.
- Updates: membaca feed statis `update.json` (fallback ke API GitHub), tombol salin SHA-256, dan commit terbaru `main-susfs` dalam tampilan timeline vertikal.

Mendukung mode gelap/terang dan 12 bahasa (`289` key per bahasa).

## Changelog terbaru

### `WebUI-v8.2` (modul WebUI mandiri dan CI)

- `module_update.json` sekarang mengarahkan `changelog` ke [module_changelog.md](../module_changelog.md) supaya popup Update di BakaSU hanya menampilkan changelog modul, bukan seluruh README.
- Menambahkan tombol pause/play manual `44x44` untuk `banner.mp4` di kiri atas hero (disimpan di `localStorage`), memperkuat kontras scrim bawah hero, dan menambah gaya pill `danger` di mode gelap/terang.
- Menambahkan badge dan peringatan suhu baterai (`40.0 C` hangat, `43.0 C` tinggi) di Overview dan Power, serta baris `SecCtl` (`unpriv_bpf_disabled`, `kptr_restrict`, `dmesg_restrict`, `perf_event_paranoid`, `ptrace_scope`) pada `e404 check` dan `Run check`.
- Memakai polling adaptif (`2.5s` tab aktif, `6s` Display/Updates/Benchmark idle atau baterai di bawah `20%` tanpa cas) dan memperketat izin `/data/adb/e404_boot.conf` ke `0600` (backup `Download/` tetap `0644`).
- Menambahkan `scripts/apply_ksu_susfs_patch.sh` di `compile.sh` dan `.github/workflows/build.yml` agar fix `susfs_add_sus_type()` Linux 4.14 ikut terpasang pada clone baru dan CI tanpa menyentuh upstream `Baka-SU/BakaSU`.
- Menambahkan cek paritas `i18n.js` 12 bahasa (`289` key) dan job `detect-changes` di `.github/workflows/build.yml` agar push docs/WebUI tidak memicu build ulang kernel.

### `WebUI-v8.1` (modul WebUI mandiri)

Pengguna yang sudah memakai `R8.0-SuSFS-v2.4.0` tidak perlu flash ulang zip kernel; cukup update `E404-Kernel-Module-WebUI.zip` lewat BakaSU Manager.

- Menambahkan banner hero video loop tanpa suara `scripts/webui/banner.mp4` (`806 KB`, `960x540`, `24fps`, `7.5s`, H.264 Main L3.1, crossfade maju `0.5s`) di atas `scripts/webui/banner.jpg` sebagai fallback instan.
- Video otomatis pause saat tab tersembunyi, saat header keluar layar, saat benchmark CPU/GPU berjalan, dan disembunyikan saat `prefers-reduced-motion: reduce` aktif.
- Mengaktifkan hot install BakaSU `v1.0.0+` (`MODULE_HOT_INSTALL_REQUEST=true`) dan `skip_mount` di `customize.sh` (disamakan juga di `AnyKernel3/anykernel.sh` dan `.github/workflows/build.yml`) agar update modul langsung aktif tanpa restart.
- `MODULE_HOT_RUN_SCRIPT` dibiarkan kosong agar update tidak menimpa setelan kernel live; tutup lalu buka ulang tab WebUI sesudah update.
- Menaikkan `module.prop` dan `module_update.json` ke `v8.1` (`versionCode=81`) pada tag rilis `WebUI-v8.1`.

### `R8.0-SuSFS-v2.4.0` (rilis kernel)

- Backport `process_madvise` (syscall `440`, native dan compat) untuk `MADV_COLD` dan `MADV_WILLNEED`.
- Menambahkan `CONFIG_ZRAM_MULTI_COMP=y` (`recomp_algorithm`, `recompress` mode `idle`/`huge`/`all`, `recomp_stat`) dengan default kompresor sekunder `zstd`.
- Menambahkan F2FS ATGC (`atgc_enable=1`, `atgc_age_weight=60`, `atgc_age_threshold=604800`).
- Profil baterai default diubah ke `0` (`5160 mAh` bawaan `vayu`), plus pembatasan `soc_scale_msoc` di `qpnp-fg-gen4.c` agar mentok di `100%` dan menghormati override `batt_capacity_mah`.
- Memperbaiki panggilan `susfs_add_sus_type()` di cabang `flex_array` Linux 4.14 pada `KernelSU/kernel/selinux/sepolicy.c` dan meneruskan seluruh `setprocattr` di `security/selinux/hooks.c` ke `susfs_selinux_setprocattr()` untuk `UID >= 10000`. Teruji di Duck Detector: konteks `ksu` dan `ksu_file` ditolak `app_zygote`, beda timing hilang, dampak SELinux turun ke `Medium`.
- Tanpa wakelock blocker / deep sleep agresif agar notifikasi dan alarm tidak telat.
- Membersihkan banner ASCII saat flashing dan CLI (`compile.sh`, `AnyKernel3/banner`, `AnyKernel3/anykernel.sh`, `scripts/e404`) menjadi `E404` polos tanpa label `R6`/`R7`/`R8`.
- Mengganti blok ASCII paling atas di `README.md` dan 11 file `docs/README.*.md` dengan banner grafis `media/e404_banner.jpg` (`1600x900`), serta menambahkan panduan step by step BRENE `v0.0.79+`.
- WebUI `v8.0`: merombak tampilan dengan hero banner melengkung (`scripts/webui/banner.jpg`, `1120x630`), kontrol kanan `52px`, grid aksi cepat 2x2, dock navigasi bawah liquid-glass 6 tab, toast di atas dock (`2` permukaan `backdrop-filter`), tema gelap arang hangat + magenta sakura dan tema terang rose-alabaster, slider kustom, grid 4 kolom `page-cluster` (`0`-`3`), timeline commit vertikal, serta banner base64 di `E404_WebUI_Preview.html`.
- WebUI `v8.0`: meringkas label 12 bahasa (`285` key per bahasa) dan menerapkan optimisasi anti-stutter (`blur(8px) saturate(135%)`, `translate3d`, `contain: layout paint style`, `touch-action: manipulation`, transisi tab `70ms`, cache `Intl.DateTimeFormat`, `chartCache`, `lastCompatKey`).
- WebUI `v8.0`: kontrol `bgblock`, `io`, `vib`, `fastune`, `pausechg`, `zram_recomp`, `f2fs_atgc`, backup/restore config, deteksi otomatis kernel lama, `module_update.json` (`updateJson`), serta `update.json` + GitHub Actions CI.
- Memperbaiki false positive `Kernel versi lama terdeteksi` pada `R8.0`: path KCAL diubah ke `/sys/module/msm_drm/parameters` (fallback `msm_kcal_compat`) di `app.js` dan `scripts/e404`, menambahkan fallback vibrator `/sys/module/qti_haptics/parameters/vmax_mv_override` (tampil `Auto` saat `0`), serta memisahkan node opsional hardware/ROM dari pengecekan inti kernel.
- Memperkecil kedua zip kernel dari `31.85 MB` menjadi `15.82 MB` (`-50.3%`) di `compile.sh` dan `.github/workflows/build.yml` dengan menghapus copy duplikat `*-Image`/`*-dtb` serta mengecualikan 5 binary AnyKernel3 yang tidak terpakai di `vayu` (`snapshotupdater_static`, `httools_static`, `lptools_static`, `fec`, `magiskpolicy`). Pengguna yang sudah di `R8.0` cukup update `E404-Kernel-Module-WebUI.zip`.

Lihat [README.md](../README.md) untuk riwayat rilis `R7.2` dan `R7.1`, daftar perintah internal, sysfs, catatan teknis, dan panduan build.

## Maintainer

Dalu Raziq Hidayatullah ([@fakfekrill-glitch](https://github.com/fakfekrill-glitch)) | Telegram [@PushyAja](https://t.me/PushyAja) | Lisensi [GPL-2.0](../COPYING)
