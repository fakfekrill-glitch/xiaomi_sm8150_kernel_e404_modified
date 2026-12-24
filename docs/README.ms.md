<p align="center">
  <img src="../media/e404_banner.jpg" alt="E404 Kernel POCO X3 Pro vayu" width="100%" />
</p>

# E404 Custom Kernel untuk POCO X3 Pro (`vayu`)

Bahasa: [English](../README.md) | [Bahasa Indonesia](README.id.md) | **Bahasa Melayu** | [中文](README.zh.md) | [日本語](README.ja.md) | [Русский](README.ru.md) | [Español](README.es.md) | [Português](README.pt.md) | [Türkçe](README.tr.md) | [Tiếng Việt](README.vi.md) | [Deutsch](README.de.md) | [Français](README.fr.md)

Kernel Linux `4.14.356` tersuai (dilaporkan `4.19.404R`) untuk POCO X3 Pro (`vayu`, Snapdragon 860 / `SM8150-AC`). Disertakan bersama ReSukiSU / BakaSU (`v1.0.0-7-gfa2d5e6d`, kod versi `35348`), SuSFS `v2.4.0` (serasi dengan BRENE `v0.0.79+` atau `susfs4ksu-module`), MGLRU, FAS, `process_madvise` (syscall `440`), `CONFIG_ZRAM_MULTI_COMP`, F2FS ATGC, UFS 3.1 WriteBooster, TCP BBRv3 (`fq_codel`, `cake`), cas 7A / 33W+, serta modul BakaSU WebUI `v8.0`.

## Pilih fail untuk dipasang

Hanya POCO X3 Pro (`vayu`) disokong. `AnyKernel3` menyemak `device.name1=vayu` dan menolak codename lain.

| Fail | Untuk ROM | Nota |
|---|---|---|
| `RE404-VAYU-ResukiSU-SuSFS-BPF.zip` | AOSP Android 15, 16, dan 17+ (diuji pada crDroid 12.13 / Android 16) | Mengaktifkan `CONFIG_ANDROID_16_BPF=y` untuk `NetBpfLoad` dan tethering. |
| `RE404-VAYU-ResukiSU-SuSFS-NON-BPF.zip` | AOSP Android 12, 13, 14, MIUI 12.5/13/14, HyperOS | Keserasian `netd` standard tanpa perubahan BPF Android 15/16+. |
| `E404-Kernel-Module-WebUI.zip` | BakaSU / KernelSU Manager (`v8.0`) | Modul WebUI `e404_cli` berasingan dengan `service.sh`, backend `/system/bin/e404`, dan `updateJson`. |

Kedua-dua zip kernel membawa modul WebUI `v8.0` dalam `tools/`. Flash `E404-Kernel-Module-WebUI.zip` dalam pengurus jika `/data` disulitkan di recovery atau ketika hanya mengemas kini WebUI.

## Pemasangan langkah demi langkah (`vayu`)

1. Pastikan codename ialah `vayu`, bootloader dibuka, dan OrangeFox/TWRP dipasang dengan bateri sekurang-kurangnya 30%.
2. Masuk recovery (Volume Atas + Power), nyahsulit `/data`, dan simpan sandaran Boot.
3. Pasang `RE404-VAYU-ResukiSU-SuSFS-BPF.zip` (Android 15-17+ AOSP) atau `RE404-VAYU-ResukiSU-SuSFS-NON-BPF.zip` (Android 12-14, MIUI, HyperOS).
4. Tunggu `[done] E404 Kernel flash complete.` tanpa memadam `data` atau `system`, kemudian but semula.
5. Buka tab Modules di BakaSU / ReSukiSU Manager dan tekan WebUI pada `E404 Kernel Control & WebUI` (`v8.0`). Pasang zip modul secara manual jika belum tersenarai.
6. Gunakan BRENE `v0.0.79+` atau `susfs4ksu-module` sahaja pada satu masa (jangan aktifkan pengurus SuSFS terbina dalam BakaSU serentak dengan BRENE). Untuk panduan tetapan langkah demi langkah BRENE, rujuk jadual di [README.md](../README.md#step-by-step-brene-v0079-setup-instead-of-bakasu-built-in).

## Panel kawalan (BakaSU WebUI `v8.0`)

`module.prop` menyertakan `updateJson` (`module_update.json`) supaya butang kemas kini muncul dalam BakaSU. Apabila WebUI `v8.0` berjalan pada kernel lama (seperti `R7.x` atau bukan E404), ia menyemak nod `sysfs` sebenar:
- Memaparkan sepanduk amaran dengan senarai kawalan yang dinyahaktifkan dan pautan ke tab Updates.
- Menyahaktifkan hanya kawalan yang tiada pada kernel semasa (contohnya `ZRAM Recomp` dan `F2FS ATGC` pada `R7.x`).
- Menukar tag tajuk (`<R8` / `R8`) dan memaparkan nota ketidakserasian dalam tab Updates.

6 tab merangkumi Overview (CPU/GPU/RAM/bateri, profil, clock, FAS, ZRAM multi-comp), Network (BBRv3, `fq_codel`/`cake`/`fq`), Power (7A, pause charging, had cas, WriteBooster, I/O, F2FS ATGC, profil bateri lalai `5160 mAh`, sandaran/pulih config), Display (HBM, DT2W, getaran `vmax_mv`, KCAL, Run check, Export log, tetapan lanjutan), Benchmark, dan Updates (`update.json` statik + sandaran API GitHub). Antara muka `v8.0` menggunakan hero banner melengkung (`scripts/webui/banner.jpg`, `1120x630`), grid tindakan pantas 2x2, bar navigasi bawah liquid-glass (`2` permukaan `backdrop-filter`), tema gelap arang hangat dengan aksen magenta sakura dan tema terang rose-alabaster, serta label ringkas dalam 12 bahasa (`285` kunci setiap bahasa).

## Perubahan utama (`R8.0-SuSFS-v2.4.0`)

- Backport `process_madvise` (syscall `440`), `CONFIG_ZRAM_MULTI_COMP=y`, dan F2FS ATGC (`atgc_enable=1`).
- Profil bateri lalai ditetapkan ke `0` (`5160 mAh`) dan had `soc_scale_msoc` `100%` dalam `qpnp-fg-gen4.c`.
- Pembaikan `susfs_add_sus_type()` dalam `KernelSU/kernel/selinux/sepolicy.c` dan laluan `handle_selinux_setprocattr()` dalam `security/selinux/hooks.c`; kedua-dua konteks `ksu` dan `ksu_file` ditolak pada `app_zygote`.
- Tiada wakelock blocker supaya notifikasi tidak lewat.
- Banner ASCII flash dan CLI dibersihkan kepada `E404` sahaja tanpa label `R6`/`R7`/`R8`; bahagian atas README menggunakan banner grafik `media/e404_banner.jpg` (`1600x900`).
- WebUI `v8.0` direka semula dengan hero banner (`scripts/webui/banner.jpg`), bar navigasi bawah liquid-glass, grid 2x2, tema gelap magenta sakura / terang rose-alabaster, timeline commit menegak, baris `page-cluster` 4 lajur, label ringkas 12 bahasa, serta pengurangan stutter (`blur(8px) saturate(135%)`, `translate3d`, `contain: layout paint style`, `chartCache`, `lastCompatKey`).
- WebUI `v8.0` menambah `bgblock`, `io`, `vib`, `fastune`, `pausechg`, `zram_recomp`, `f2fs_atgc`, backup/restore, pengesanan kernel lama, dan CI GitHub Actions.
- Membaiki amaran palsu kernel lama pada `R8.0` (laluan KCAL ke `/sys/module/msm_drm/parameters` dengan sandaran `msm_kcal_compat`, sandaran `qti_haptics/parameters/vmax_mv_override`, serta pengasingan nod pilihan hardware/ROM daripada semakan teras).
- WebUI `v8.2` mengarahkan popup kemas kini BakaSU ke `module_changelog.md`, menambah butang jeda/main video `banner.mp4`, amaran suhu bateri (`40.0 C` / `43.0 C`), semakan `SecCtl`, polling adaptif, `chmod 0600` pada `e404_boot.conf`, skrip `apply_ksu_susfs_patch.sh`, serta penapis CI `detect-changes` (`289` kunci).
- WebUI `v8.1` menambah video banner gelung tanpa audio (`scripts/webui/banner.mp4`, `806 KB`, `960x540`, `24fps`, `7.5s`, sandaran `banner.jpg`, pause automatik & `prefers-reduced-motion`) serta hot install BakaSU tanpa restart (`MODULE_HOT_INSTALL_REQUEST=true`, `skip_mount`, `versionCode=81`, tag `WebUI-v8.1`). Pengguna `R8.0` hanya perlu mengemas kini `E404-Kernel-Module-WebUI.zip`.
- Saiz kedua-dua zip kernel dikurangkan daripada `31.85 MB` kepada `15.82 MB` (`-50.3%`) dengan membuang salinan pendua `*-Image`/`*-dtb` dan mengecualikan 5 binari AnyKernel3 yang tidak dipakai pada `vayu`.

Rujuk [README.md](../README.md) untuk sejarah penuh, arahan backend, jadual `sysfs`, dan panduan binaan.

Maintainer: Dalu Raziq Hidayatullah ([@fakfekrill-glitch](https://github.com/fakfekrill-glitch)) | Lesen [GPL-2.0](../COPYING)
