<p align="center">
  <img src="../media/e404_banner.jpg" alt="E404 Kernel POCO X3 Pro vayu" width="100%" />
</p>

# POCO X3 Pro (`vayu`) için E404 Özel Çekirdek

Diller: [English](../README.md) | [Bahasa Indonesia](README.id.md) | [Bahasa Melayu](README.ms.md) | [中文](README.zh.md) | [日本語](README.ja.md) | [Русский](README.ru.md) | [Español](README.es.md) | [Português](README.pt.md) | **Türkçe** | [Tiếng Việt](README.vi.md) | [Deutsch](README.de.md) | [Français](README.fr.md)

POCO X3 Pro (`vayu`, Snapdragon 860 / `SM8150-AC`) için özel Linux `4.14.356` çekirdeği (`4.19.404R` olarak görünür). ReSukiSU / BakaSU (`v1.0.0-7-gfa2d5e6d`, kod `35348`), SuSFS `v2.4.0` (BRENE `v0.0.79+` veya `susfs4ksu-module` uyumlu), MGLRU, FAS, `process_madvise` (syscall `440`), `CONFIG_ZRAM_MULTI_COMP`, F2FS ATGC, UFS 3.1 WriteBooster, TCP BBRv3 (`fq_codel`, `cake`), 7A / 33W+ şarj ve BakaSU WebUI `v8.0` modülünü içerir.

## Hangi dosya kurulmalı

Sadece POCO X3 Pro (`vayu`) desteklenir. `AnyKernel3`, `device.name1=vayu` kontrolü yapar ve diğer kod adlarını reddeder.

| Dosya | Uygun ROM | Notlar |
|---|---|---|
| `RE404-VAYU-ResukiSU-SuSFS-BPF.zip` | Android 15, 16 ve 17+ AOSP (crDroid 12.13 / Android 16'da doğrulandı) | `CONFIG_ANDROID_16_BPF=y` etkin. |
| `RE404-VAYU-ResukiSU-SuSFS-NON-BPF.zip` | Android 12, 13, 14 AOSP, MIUI 12.5/13/14, HyperOS | Standart `netd` uyumluluğu. |
| `E404-Kernel-Module-WebUI.zip` | BakaSU / KernelSU Manager (`v8.0`) | `service.sh`, dahili `/system/bin/e404` ve `updateJson` içeren bağımsız WebUI modülü. |

Her iki çekirdek ZIP dosyası WebUI `v8.0` modülünü `tools/` altında barındırır. `/data` şifreliyse veya yalnızca WebUI güncellenecekse modül ZIP dosyasını yöneticiden kurun.

## Kurulum adımları (`vayu`)

1. Kod adının `vayu` olduğunu, bootloader kilidinin açık olduğunu, OrangeFox/TWRP kurulumunu ve en az %30 şarjı doğrulayın.
2. Recovery moduna girin (Ses Açma + Güç), `/data` şifresini açın ve Boot yedeği alın.
3. Uygun ZIP dosyasını `[done] E404 Kernel flash complete.` görünene kadar kurun (`data` veya `system` silmeyin) ve yeniden başlatın.
4. BakaSU / ReSukiSU Manager içinde Modules -> `E404 Kernel Control & WebUI` (`v8.0`) -> WebUI yolunu izleyin.
5. Aynı anda yalnızca BRENE `v0.0.79+` veya `susfs4ksu-module` kullanın (BRENE kullanırken BakaSU yerleşik SuSFS anahtarını kapalı tutun). Adım adım BRENE ayar tablosu için [README.md](../README.md#step-by-step-brene-v0079-setup-instead-of-bakasu-built-in) dosyasına bakın.

## Kontrol paneli (BakaSU WebUI `v8.0`)

`module.prop` dosyası `updateJson` (`module_update.json`) içerir; böylece BakaSU güncelleme düğmesini gösterir. Eski bir çekirdekte (`R7.x` veya E404 dışı) WebUI `v8.0` açıldığında gerçek `sysfs` düğümleri taranır:
- Kullanılamayan ayarları listeleyen bir uyarı bandı ve Updates sekmesi kısayolu gösterilir.
- Yalnızca eksik kontroller devre dışı bırakılır (örneğin `R7.x` üzerinde `ZRAM Recomp` ve `F2FS ATGC`).
- Başlık etiketi (`<R8` / `R8`) güncellenir ve Updates sekmesinde sürüm uyumsuzluğu bildirilir.

6 sekme; Overview, Network, Power (varsayılan `5160 mAh` pil profili, I/O, F2FS ATGC, şarj duraklatma, yedekleme/geri yükleme), Display (HBM, DT2W, titreşim `vmax_mv`, KCAL, tanılama, gelişmiş ayarlar), Benchmark ve Updates (statik `update.json` + GitHub API yedeği) bölümlerini kapsar. `v8.0`; bannerlı yuvarlatılmış üst alan (`scripts/webui/banner.jpg`, `1120x630`), 2x2 hızlı işlem ızgarası, altta sabit liquid-glass gezinme çubuğu (`2` `backdrop-filter` yüzeyi), sıcak kömür-sakura koyu / gül alabaster açık temalar ve 12 dilde kısa etiketlerle (`285` anahtar) gelir.

## Yenilikler (`R8.0-SuSFS-v2.4.0`)

- `process_madvise` (syscall `440`), `CONFIG_ZRAM_MULTI_COMP=y` ve F2FS ATGC eklendi.
- Varsayılan pil profili `0` (`5160 mAh`) yapıldı ve `qpnp-fg-gen4.c` içinde `soc_scale_msoc` `%100` ile sınırlandı.
- `KernelSU/kernel/selinux/sepolicy.c` içindeki `flex_array` dalına `susfs_add_sus_type()` eklendi ve `security/selinux/hooks.c` içindeki `handle_selinux_setprocattr()` tüm `attr` yazmalarını kapsayacak şekilde güncellendi; `ksu` ve `ksu_file` bağlamları `app_zygote` tarafından reddediliyor.
- Bildirim gecikmesini önlemek için wakelock engelleyici eklenmedi.
- Flaşlama ve CLI ASCII afişleri `R6`/`R7`/`R8` etiketi olmadan yalnızca `E404` olarak sadeleştirildi; README üstünde `media/e404_banner.jpg` (`1600x900`) bannerı kullanılıyor.
- WebUI `v8.0` yenilendi: bannerlı üst alan, alt liquid-glass çubuk, 2x2 işlemler, sakura koyu / gül açık temalar, dikey commit zaman çizelgesi, 4 sütunlu `page-cluster`, 12 dilde kısa etiketler ve takılma azaltma (`blur(8px) saturate(135%)`, `translate3d`, `contain: layout paint style`, `chartCache`, `lastCompatKey`).
- WebUI `v8.0` ve GitHub Actions CI güncellendi.
- `R8.0` üzerindeki hatalı eski çekirdek uyarısı giderildi: KCAL yolu `/sys/module/msm_drm/parameters` (yedek `msm_kcal_compat`) yapıldı, `qti_haptics/parameters/vmax_mv_override` yedeği eklendi (`0` iken `Auto`) ve isteğe bağlı düğümler çekirdek kontrollerinden ayrıldı.
- WebUI `v8.2`, BakaSU güncelleme penceresini `module_changelog.md` dosyasına yönlendirir, `banner.mp4` duraklatma düğmesi, pil sıcaklığı uyarıları (`40.0 C` / `43.0 C`), `SecCtl` denetimi, uyarlanabilir sorgulama, `e404_boot.conf` için `0600` izni, `apply_ksu_susfs_patch.sh` ve CI `detect-changes` filtresi ekler (`289` anahtar).
- WebUI `v8.1`, sessiz döngüsel video banner (`scripts/webui/banner.mp4`, `806 KB`, `960x540`, `24fps`, `7.5s`, yedek `banner.jpg`, otomatik duraklatma ve `prefers-reduced-motion`) ve yeniden başlatmadan BakaSU sıcak kurulumunu (`MODULE_HOT_INSTALL_REQUEST=true`, `skip_mount`, `versionCode=81`, etiket `WebUI-v8.1`) ekler. `R8.0` kuruluysa yalnızca `E404-Kernel-Module-WebUI.zip` dosyasını güncelleyin.
- Yinelenen `*-Image`/`*-dtb` kopyaları kaldırılıp `vayu` üzerinde kullanılmayan 5 AnyKernel3 ikilisi hariç tutularak her iki çekirdek ZIP boyutu `31.85 MB` yerine `15.82 MB` (`-50.3%`) oldu.

Tam geçmiş, komutlar, sysfs ve derleme talimatları için [README.md](../README.md) dosyasına bakın.

Bakımcı: Dalu Raziq Hidayatullah ([@fakfekrill-glitch](https://github.com/fakfekrill-glitch)) | Lisans [GPL-2.0](../COPYING)
