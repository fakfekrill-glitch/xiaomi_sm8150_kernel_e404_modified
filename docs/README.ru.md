# Кастомное ядро E404 для POCO X3 Pro (`vayu`)

Языки: [English](../README.md) | [Bahasa Indonesia](README.id.md) | [Bahasa Melayu](README.ms.md) | [中文](README.zh.md) | [日本語](README.ja.md) | **Русский** | [Español](README.es.md) | [Português](README.pt.md) | [Türkçe](README.tr.md) | [Tiếng Việt](README.vi.md) | [Deutsch](README.de.md) | [Français](README.fr.md)

Кастомное ядро Linux `4.14.356` (в системе `4.19.404R`) для POCO X3 Pro (`vayu`, Qualcomm Snapdragon 860 / `SM8150-AC`). Включает ReSukiSU / BakaSU (`v1.0.0-7-gfa2d5e6d`, код `35348`), SuSFS `v2.4.0` (работает с **BRENE `v0.0.79+`** или `susfs4ksu-module`), Multi-Gen LRU (MGLRU), Frame Aware Scaling (FAS), UFS 3.1 WriteBooster, TCP BBRv3 с `fq_codel` и `cake`, прозрачное сжатие F2FS, зарядку 7A / 33W+ с правками QC3.5 и USB-PD, а также модуль BakaSU WebUI `v7.9`.

## Какой файл прошивать

Поддерживается только POCO X3 Pro (`vayu`). `AnyKernel3` ограничивает установку параметром `device.name1=vayu`.

| Файл | Для каких ROM | Примечание |
|---|---|---|
| `RE404-VAYU-ResukiSU-SuSFS-BPF.zip` | AOSP Android 15, 16 и 17+ (проверено на crDroid 12.13 / Android 16) | Включает `CONFIG_ANDROID_16_BPF=y` для `NetBpfLoad`, offload и модема. |
| `RE404-VAYU-ResukiSU-SuSFS-NON-BPF.zip` | AOSP Android 12, 13, 14, MIUI 12.5/13/14 и HyperOS | Стандартный `netd` без BPF-правок Android 15/16+. |
| `E404-Kernel-Module-WebUI.zip` | BakaSU / KernelSU Manager (`v7.9`) | Отдельный модуль `e404_cli` с `service.sh` и внутренним бэкендом `/system/bin/e404`. |

Оба zip ядра уже содержат модуль WebUI `v7.9` в `tools/` и ставят его в `/data/adb/modules/e404_cli`, если раздел `/data` расшифрован при прошивке. Если `/data` был зашифрован или нужно обновить только WebUI, прошейте `E404-Kernel-Module-WebUI.zip` в менеджере.

## Пошаговая установка (POCO X3 Pro `vayu`)

1. Убедитесь, что кодовое имя устройства `vayu`, загрузчик разблокирован, а OrangeFox или TWRP уже установлены.
2. Загрузитесь в рекавери (**Громкость + и Питание**); при необходимости введите PIN для расшифровки `/data`.
3. В **Backup** сохраните текущий раздел `boot` (при желании и `dtbo`).
4. В **Install** выберите подходящий zip (`BPF` для AOSP Android 15-17+, `NON-BPF` для Android 12-14, MIUI и HyperOS). Не делайте wipe `data` или `system`.
5. Перезагрузитесь в Android и при необходимости установите BakaSU / ReSukiSU Manager.
6. Откройте **WebUI** у модуля `E404 Kernel Control & WebUI` (`v7.9`). Если модуля нет, прошейте `E404-Kernel-Module-WebUI.zip` и перезагрузитесь.
7. На вкладке Экран нажмите **Проверить** (кнопка **Экспорт лога** сохранит отчёт в `Download/`).

Выбор BRENE или `susfs4ksu-module` (по желанию):
В ядре встроен **SuSFS `v2.4.0`**. Можно поставить либо **BRENE `v0.0.79+`**, либо **`susfs4ksu-module`**, но не оба сразу. Переход с `susfs4ksu-module` на BRENE не требует перепрошивки ядра: удалите старый модуль, перезагрузитесь, поставьте BRENE `v0.0.79+`, снова перезагрузитесь.

## Панель управления (BakaSU WebUI `v7.9`)

Установка CLI для Termux и запасные пути Termux удалены, все настройки собраны в модуле `e404_cli`. `/data/adb/modules/e404_cli/system/bin/e404` остаётся внутри модуля как root-бэкенд для WebUI и `service.sh` (`E404_NO_SU=1`).

6 вкладок:
- Обзор: живые графики CPU, GPU, ОЗУ и батареи, профили (`battery`, `balanced`, `performance`), лимиты частот CPU (`0`/`4`/`7`) и GPU, FAS, игровой тач Novatek и параметры Память и ZRAM (`lz4`, `zstd 1.5.7`, `lzo-rle`, `swappiness`, `page-cluster`, MGLRU `min_ttl_ms`) с коэффициентом сжатия и занятой ОЗУ из `mm_stat`.
- Сеть: TCP (`bbr`/BBRv3, `bbrplus`, `westwood`, `reno`), планировщик очереди (`fq_codel`, `cake`, `fq`) и перезапуск qdisc без авиарежима.
- Питание: Force 7A, порог остановки зарядки (`50`-`100%`), UFS 3.1 WriteBooster, профиль батареи (`5160`/`6000`/`6500 mAh`) и ручной `batt_capacity_mah` (`0` возвращает измеренное значение), а также `/data/adb/e404_boot.conf` (по умолчанию `performance`).
- Экран: HBM, DT2W, пресеты и ползунки KCAL RGB/HSIC, проверка ядра, экспорт лога и свёрнутый раздел расширенных твиков (`kgsl_skip_zeroing`, `file_sync`).
- Тест: тест троттлинга CPU и GPU с графиками.
- Обновления: релизы и свежие коммиты `main-susfs` с GitHub.

Поддерживает тёмную и светлую темы, 12 языков (`en`, `id`, `ms`, `zh`, `ja`, `ru`, `es`, `pt`, `tr`, `vi`, `de`, `fr`, по `245` ключей), неблокирующую очередь команд и нормализацию `hbm_mode = 2`.

## Список изменений

### `R7.2-SuSFS-v2.4.0` (актуальный релиз)
- Сабмодуль `KernelSU` обновлён до BakaSU **`v1.0.0-7-gfa2d5e6d`** (`35348`); убрано `static` у `inode_doinit_with_dentry` в `security/selinux/hooks.c` (строки `243` и `1487`).
- Подтверждена работа с **BRENE `v0.0.79+`** и `susfs4ksu-module` поверх встроенного SuSFS `v2.4.0`.
- `AnyKernel3/anykernel.sh`, `scripts/e404` и все README ограничены только `vayu`.
- WebUI `v7.8`: исправлен разбор hex/idle для UFS 3.1 WriteBooster, чтение `e404_boot.conf` без fork, пропуск `ip`/`tc` вне вкладки Сеть, кэш `byId()` и `requestAnimationFrame`.
- WebUI `v7.9`: профиль батареи и `batt_capacity_mah`, коэффициент сжатия и ОЗУ ZRAM из `mm_stat`, **Экспорт лога** (`e404 export_diag`), свёрнутая панель (`kgsl_skip_zeroing`, `file_sync`), неблокирующий `cmdChain` (`statePatch` + `scheduleTelemetrySync(80)`), кэш `staticLists` и `content-visibility: auto`.

### `R7.1-SuSFS-v2.4.0` (`52b322bdf`)

Ядро и defconfig (`vayu-bpf_defconfig`, `vayu_defconfig`):
- Резервный SQ I/O-планировщик переключён с `cfq` на `noop` (`CONFIG_IOSCHED_NOOP=y`, `CONFIG_DEFAULT_NOOP=y`, `select IOSCHED_NOOP` в `block/Kconfig.iosched`, `CFQ` выключен). UFS работает через `blk-mq`.
- Добавлена проверка NULL в `block/elevator.c` (`elevator_init`).
- Включены `CONFIG_SND_HRTIMER=y`, `CONFIG_HID_BATTERY_STRENGTH=y`, `CONFIG_USB_UAS=y`, `CONFIG_USB_NET_RNDIS_HOST=y`; выключен `CONFIG_DRM_MSM_REGISTER_LOGGING`.
- В `vayu_defconfig` (Non-BPF) синхронизированы `CONFIG_USERFAULTFD=y` и `CONFIG_KALLSYMS_BASE_RELATIVE=y`; ThinLTO (`CONFIG_LTO_CLANG_THIN=y`) сохранён на обоих вариантах.
- Откатаны экспериментальные изменения `memcpy.S`, `INIT_STACK_ALL_ZERO` и `-O3` для F2FS/ZSTD, вызывавшие бутлуп; оставлен `CONFIG_INIT_STACK_NONE=y`.
- Баннер `compile.sh` перенаправлен на BakaSU WebUI.

BakaSU WebUI (`v7.2` до `v7.7`):
- Удалена установка CLI в Termux; управление полностью в `e404_cli`.
- Исправлено зависание при смене `lz4` на `zstd 1.5.7`: проверка объёма (`<= 256 МБ` вживую, `<= 512 МБ` на `--boot`) и `MemAvailable >= занято + 1024 МБ`, `timeout 12` для `swapoff`, сохранение приоритета `-p`, откат при сбое и отложенное сохранение `ZRAM_ALGO` до перезагрузки (код выхода `2`).
- Добавлены защита от двойного нажатия `zramBusy`, таймаут `22000 мс`, метка `lz4 -> zstd (reboot)` и сохранение очереди при автосохранении.
- Обновлён `style.css` в стиле liquid glass (тёмный обсидиан / светлое серебро), `backdrop-filter` только на шапке и toast, 2 колонки CPU/GPU при `>= 520px`, зоны нажатия `>= 44px` и поддержка `prefers-reduced-motion: reduce`.
- Добавлены `safeGetStorage`/`safeSetStorage`, сторожевой таймер опроса 10 с, пауза опроса во время тестов, очистка `error`/`unhandledrejection`/`pagehide` и убраны дублирующиеся точки графиков.
- Опрос переведён на `2000 мс` (`2с`) с окном 30 точек (`60с`), добавлены языки `tr`, `vi`, `de`, `fr` (всего 12 языков по `226` ключей) и переводы README в `docs/`.

## Основные параметры и заметки

- База: Linux `4.14.356` (`4.19.404R`, в Настройках `6.18.404R`), Neutron Clang `24.0.0` + LLD + ThinLTO.
- Память/хранилище: MGLRU (`0x0001` на бэкпорте arm64 4.14), Simple LMK, LZ4 по умолчанию + `zstd 1.5.7`, `page_cluster = 0`, `swappiness = 100`, UFS 3.1 WriteBooster, EROFS HIPRI, сжатие F2FS.
- CPU/GPU и зарядка: CASS, `UCLAMP`, FAS (`2`), AdrenoBoost `2`, `force_fast_charge = 1` (`FCC 7A`), QC3.5, USB-PD до `12V / 3A`, профили батареи `5160`/`6000`/`6500 mAh`.
- Сеть и Root: BBRv3, `fq_codel` + `sch_cake`, стоковый `wakeup.c`, встроенные ReSukiSU / BakaSU `v1.0.0-7-gfa2d5e6d` (`35348`) и SuSFS `v2.4.0` (**BRENE `v0.0.79+`** или `susfs4ksu-module`).
- Полная таблица команд `scripts/e404`, `sysfs` и аргументов загрузки находится в [английском README](../README.md).

## Подтверждение (ранний снимок R3)

<div align="center">
  <img src="../media/bakasu_susfs_proof.png" alt="BakaSU + SuSFS" width="360" />
</div>

## Сборка из исходников

```bash
git clone https://github.com/fakfekrill-glitch/xiaomi_sm8150_kernel_e404_modified -b main-susfs kernel
cd kernel
./compile.sh sus vaybpf neutron   # BPF
./compile.sh sus vayu neutron     # Non-BPF
```

Мейнтейнер: Dalu Raziq Hidayatullah ([@fakfekrill-glitch](https://github.com/fakfekrill-glitch)) | Telegram [@PushyAja](https://t.me/PushyAja) | Лицензия: [GPL-2.0](../COPYING).
