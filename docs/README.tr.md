# POCO X3 Pro (`vayu` / `bhima`) için E404 Özel Kernel

Diller: [English](../README.md) | [Bahasa Indonesia](README.id.md) | [Bahasa Melayu](README.ms.md) | [中文](README.zh.md) | [日本語](README.ja.md) | [Русский](README.ru.md) | [Español](README.es.md) | [Português](README.pt.md) | **Türkçe** | [Tiếng Việt](README.vi.md) | [Deutsch](README.de.md) | [Français](README.fr.md)

Qualcomm Snapdragon 860 (`SM8150-AC`) için Linux `4.14.356` özel kernel (`4.19.404R` olarak görünür). ReSukiSU / BakaSU (`v4.2.0-rc3-137-gee6f4c6d`), SuSFS `v2.4.0`, Multi-Gen LRU (MGLRU), Frame Aware Scaling (FAS), UFS 3.1 WriteBooster, `fq_codel` ve `cake` ile TCP BBRv3, F2FS şeffaf sıkıştırma, QC3.5 / USB-PD düzeltmeli 7A / 33W+ şarj ve `v7.7` BakaSU WebUI modülünü içerir.

## Hangi dosya yüklenmeli

| Dosya | Uyumlu ROM | Notlar |
|---|---|---|
| `RE404-VAYU-ResukiSU-SuSFS-BPF.zip` | Android 15, 16 ve 17+ AOSP (crDroid 12.13 / Android 16'da doğrulandı) | `NetBpfLoad`, offload ve hotspot için `CONFIG_ANDROID_16_BPF=y` açar. |
| `RE404-VAYU-ResukiSU-SuSFS-NON-BPF.zip` | Android 12, 13, 14 AOSP, MIUI 12.5/13/14 ve HyperOS | Android 15/16+ BPF değişiklikleri olmadan standart `netd` uyumu. |
| `E404-Kernel-Module-WebUI.zip` | BakaSU / KernelSU Manager (`v7.7`) | `service.sh` ve dahili `/system/bin/e404` backend'li bağımsız `e404_cli` WebUI modülü. |

İki kernel zip'i de `tools/` altında `v7.7` WebUI modülünü taşır ve kurulumda `/data` çözülmüşse `/data/adb/modules/e404_cli` içine kurar. Recovery'de `/data` şifreliyse ya da sadece WebUI güncellenecekse `E404-Kernel-Module-WebUI.zip` dosyasını yöneticiden yükleyin.

## Kurulum adımları

1. Özel recovery açın (OrangeFox veya TWRP).
2. İsterseniz geri dönüş için mevcut `boot` bölümünü yedekleyin.
3. ROM'unuza uygun kernel zip dosyasını yükleyin.
4. Android'e dönüp gerekirse ReSukiSU / BakaSU Manager uygulamasını kurun.
5. `E404 Kernel Control & WebUI` altında **WebUI** düğmesine dokunun. Modül yoksa `E404-Kernel-Module-WebUI.zip` (`v7.7`) yükleyip bir kez yeniden başlatın.
6. Ekran sekmesinde **Kontrol et** düğmesine dokunarak SELinux, MGLRU, ZRAM, WriteBooster, qdisc, FAS, DT2W ve 7A şarj durumunu görün.

## Kontrol paneli (BakaSU WebUI `v7.7`)

Termux CLI kurulumu ve Termux yolları kaldırıldı; tüm ayarlar `e404_cli` WebUI modülünde toplandı. `/data/adb/modules/e404_cli/system/bin/e404` yalnızca WebUI ve `service.sh` tarafından çağrılan dahili root backend'idir (`E404_NO_SU=1`).

6 sekme:
- Özet: canlı CPU, GPU, RAM ve pil grafikleri, profiller (`battery`, `balanced`, `performance`), CPU (`0`/`4`/`7`) ve GPU frekans sınırları, FAS, Novatek oyun dokunmatiği ve Bellek / ZRAM (`lz4`, `zstd 1.5.7`, `lzo-rle`, `swappiness`, `page-cluster`, MGLRU `min_ttl_ms`).
- Ağ: TCP (`bbr`/BBRv3, `bbrplus`, `westwood`, `reno`), qdisc (`fq_codel`, `cake`, `fq`) ve uçak modu olmadan yeniden uygulama.
- Güç: 7A hızlı şarj, şarj durdurma sınırı (`50`-`100%`), UFS 3.1 WriteBooster ve `/data/adb/e404_boot.conf` açılış kaydı (varsayılan `performance`).
- Ekran: HBM, DT2W, KCAL RGB ve HSIC ayarları ve kernel kontrolü.
- Test: canlı grafikli CPU ve GPU throttling testleri.
- Güncelleme: GitHub sürüm notları ve son `main-susfs` commitleri.

Koyu/açık tema, 12 dil (`en`, `id`, `ms`, `zh`, `ja`, `ru`, `es`, `pt`, `tr`, `vi`, `de`, `fr`), sıralı komut kilidi ve `hbm_mode = 2` normalizasyonu desteklenir.

## Değişiklik günlüğü (`R7-SuSFS-v2.4.0` / `c7bed59f6` sonrası)

Bu değişiklikler yerel çalışma ağacında ve `v7.7` paketlerinde yer alır (henüz GitHub'da yeni etiket yok).

Kernel ve defconfig (`vayu-bpf_defconfig`, `vayu_defconfig`):
- Eski SQ G/Ç yedeği `cfq` yerine `noop` yapıldı (`CONFIG_IOSCHED_NOOP=y`, `CONFIG_DEFAULT_NOOP=y`, `block/Kconfig.iosched` içinde `select IOSCHED_NOOP`, `CFQ` kapalı). UFS `blk-mq` üzerinde kalıyor.
- `block/elevator.c` (`elevator_init`) içine NULL koruması eklendi.
- `CONFIG_SND_HRTIMER=y`, `CONFIG_HID_BATTERY_STRENGTH=y`, `CONFIG_USB_UAS=y` ve `CONFIG_USB_NET_RNDIS_HOST=y` açıldı; `CONFIG_DRM_MSM_REGISTER_LOGGING` kapatıldı.
- `vayu_defconfig` (Non-BPF) ile `CONFIG_USERFAULTFD=y` ve `CONFIG_KALLSYMS_BASE_RELATIVE=y` eşitlendi; ThinLTO (`CONFIG_LTO_CLANG_THIN=y`) iki sürümde de aktif.
- Testlerde bootloop yapan deneysel `memcpy.S`, `INIT_STACK_ALL_ZERO` ve F2FS/ZSTD `-O3` değişiklikleri geri alındı; `CONFIG_INIT_STACK_NONE=y` kaldı.
- `compile.sh` bitiş mesajı BakaSU WebUI'a yönlendirildi.

BakaSU WebUI (`v7.2` ile `v7.7` arası):
- Termux CLI kurulumu kaldırıldı; her şey `e404_cli` içinde.
- `lz4` -> `zstd 1.5.7` donması düzeltildi: canlı kullanım (`<= 256 MB`, `--boot` ile `<= 512 MB`) ve `MemAvailable >= kullanılan + 1024 MB` kontrol edilir, `swapoff` `timeout 12` ile sarılır, `-p` önceliği korunur, hatada geri alınır ve meşgulse `ZRAM_ALGO` sonraki açılışa kaydedilir (çıkış `2`).
- `zramBusy` çift tıklama koruması, `22000 ms` zaman aşımı, `lz4 -> zstd (reboot)` rozeti ve otomatik kayıtta sıra koruma eklendi.
- `style.css` koyu/açık liquid glass tasarımına geçirildi (`backdrop-filter` sadece başlık ve toast üzerinde), `>= 520px` ekranlarda 2 sütun CPU/GPU alanı, `44px` en küçük dokunma hedefi ve `prefers-reduced-motion: reduce` desteği eklendi.
- `safeGetStorage`/`safeSetStorage`, 10 sn polling watchdog, test sırasında polling duraklatma, `error`/`unhandledrejection`/`pagehide` temizliği ve çift grafik noktası düzeltmesi yapıldı.
- Polling `2000 ms` (`2 sn`), grafik penceresi 30 örnek (`60 sn`) olarak güncellendi; metinler sadeleştirildi ve `tr`, `vi`, `de`, `fr` dilleri eklendi (12 dil, her birinde `226` anahtar). `docs/` altında 12 dilde README eklendi.

## Özet özellikler ve notlar

- Taban: Linux `4.14.356` (`4.19.404R`; Ayarlar'da `6.18.404R`), Neutron Clang `24.0.0` + LLD + ThinLTO.
- Bellek/depolama: MGLRU (`0x0001`, 4.14 arm64 uyarlaması), Simple LMK, varsayılan LZ4 + `zstd 1.5.7`, `page_cluster = 0`, `swappiness = 100`, UFS 3.1 WriteBooster, EROFS HIPRI ve F2FS sıkıştırma.
- CPU/GPU ve şarj: CASS, `UCLAMP`, FAS (`2`), AdrenoBoost `2`, `force_fast_charge = 1` (`FCC 7A`), QC3.5, `12V / 3A`'ya kadar USB-PD, `5160`/`6000`/`6500 mAh` profilleri.
- Ağ ve Root: BBRv3, `fq_codel` + `sch_cake`, stok `wakeup.c`, dahili ReSukiSU / BakaSU ve SuSFS `v2.4.0`.
- `scripts/e404`, `sysfs` ve açılış argümanlarının tam listesi [İngilizce README](../README.md) içindedir.

## Kanıt (önceki R3 görüntüsü)

<div align="center">
  <img src="../media/bakasu_susfs_proof.png" alt="BakaSU + SuSFS" width="360" />
</div>

## Kaynaktan derleme

```bash
git clone https://github.com/fakfekrill-glitch/xiaomi_sm8150_kernel_e404_modified -b main-susfs kernel
cd kernel
./compile.sh sus vaybpf neutron   # BPF
./compile.sh sus vayu neutron     # Non-BPF
```

Geliştirici: Dalu Raziq Hidayatullah ([@fakfekrill-glitch](https://github.com/fakfekrill-glitch)) | Telegram [@PushyAja](https://t.me/PushyAja) | Lisans: [GPL-2.0](../COPYING).
