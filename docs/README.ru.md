<p align="center">
  <img src="../media/e404_banner.jpg" alt="E404 Kernel POCO X3 Pro vayu" width="100%" />
</p>

# Ядро E404 для POCO X3 Pro (`vayu`)

Языки: [English](../README.md) | [Bahasa Indonesia](README.id.md) | [Bahasa Melayu](README.ms.md) | [中文](README.zh.md) | [日本語](README.ja.md) | **Русский** | [Español](README.es.md) | [Português](README.pt.md) | [Türkçe](README.tr.md) | [Tiếng Việt](README.vi.md) | [Deutsch](README.de.md) | [Français](README.fr.md)

Кастомное ядро Linux `4.14.356` (отображается как `4.19.404R`) для POCO X3 Pro (`vayu`, Snapdragon 860 / `SM8150-AC`). Включает ReSukiSU / BakaSU (`v1.0.0-7-gfa2d5e6d`, код `35348`), SuSFS `v2.4.0` (совместимо с BRENE `v0.0.79+` или `susfs4ksu-module`), MGLRU, FAS, `process_madvise` (syscall `440`), `CONFIG_ZRAM_MULTI_COMP`, F2FS ATGC, UFS 3.1 WriteBooster, TCP BBRv3 (`fq_codel`, `cake`), зарядку 7A / 33W+ и модуль BakaSU WebUI `v8.0`.

## Выбор файла

Поддерживается только POCO X3 Pro (`vayu`). `AnyKernel3` проверяет `device.name1=vayu` и отклоняет другие модели.

| Файл | Для каких ROM | Примечание |
|---|---|---|
| `RE404-VAYU-ResukiSU-SuSFS-BPF.zip` | Android 15, 16 и 17+ AOSP (проверено на crDroid 12.13 / Android 16) | Включен `CONFIG_ANDROID_16_BPF=y`. |
| `RE404-VAYU-ResukiSU-SuSFS-NON-BPF.zip` | Android 12, 13, 14 AOSP, MIUI 12.5/13/14, HyperOS | Совместимость со стандартным `netd`. |
| `E404-Kernel-Module-WebUI.zip` | BakaSU / KernelSU Manager (`v8.0`) | Отдельный модуль `e404_cli` с `service.sh`, `/system/bin/e404` и `updateJson`. |

Оба ZIP ядра содержат WebUI `v8.0` в `tools/`. Прошейте `E404-Kernel-Module-WebUI.zip` вручную, если `/data` был зашифрован в recovery или нужно обновить только WebUI.

## Установка (`vayu`)

1. Проверьте кодовое имя `vayu`, разблокированный загрузчик, OrangeFox/TWRP и заряд от 30%.
2. Загрузитесь в recovery (Громкость Вверх + Питание), расшифруйте `/data` и сделайте резервную копию Boot.
3. Прошейте подходящий ZIP ядра до сообщения `[done] E404 Kernel flash complete.` (не стирайте `data` и `system`) и перезагрузитесь.
4. Откройте BakaSU / ReSukiSU Manager, вкладка Modules -> `E404 Kernel Control & WebUI` (`v8.0`) -> WebUI.
5. Используйте либо BRENE `v0.0.79+`, либо `susfs4ksu-module`, но не вместе (при BRENE выключите встроенный переключатель SuSFS в BakaSU). Пошаговая таблица настройки BRENE находится в [README.md](../README.md#step-by-step-brene-v0079-setup-instead-of-bakasu-built-in).

## Панель управления (BakaSU WebUI `v8.0`)

В `module.prop` добавлен `updateJson` (`module_update.json`) для кнопки обновления в BakaSU. Если модуль обновлен до `v8.0` поверх старого ядра (`R7.x` или не E404), WebUI проверяет реальные узлы `sysfs`:
- Показывает предупреждение со списком недоступных функций и кнопкой перехода на вкладку Updates.
- Отключает только отсутствующие в ядре элементы (например, `ZRAM Recomp` и `F2FS ATGC` на `R7.x`), оставляя остальные рабочими.
- Меняет метку в шапке (`<R8` / `R8`) и предупреждает о несоответствии версий во вкладке Updates.

Доступны 6 вкладок: Overview, Network, Power (профиль батареи по умолчанию `5160 mAh`, I/O, F2FS ATGC, пауза зарядки, резервная копия конфига), Display (HBM, DT2W, вибрация `vmax_mv`, KCAL, проверки, экспорт лога, расширенные настройки), Benchmark и Updates (статический `update.json` + резервный GitHub API). В `v8.0` добавлены скругленная шапка с баннером (`scripts/webui/banner.jpg`, `1120x630`), сетка быстрых действий 2x2, нижняя стеклянная навигация (`2` поверхности `backdrop-filter`), темная угольно-сакуровая и светлая розовая темы, а также укороченные подписи для 12 языков (`285` ключей).

## Изменения (`R8.0-SuSFS-v2.4.0`)

- Добавлены `process_madvise` (syscall `440`), `CONFIG_ZRAM_MULTI_COMP=y` и F2FS ATGC.
- Профиль батареи по умолчанию изменен на `0` (`5160 mAh`), добавлено ограничение `soc_scale_msoc` до `100%` в `qpnp-fg-gen4.c`.
- Исправлены вызов `susfs_add_sus_type()` в ветке `flex_array` файла `KernelSU/kernel/selinux/sepolicy.c` и перехват `handle_selinux_setprocattr()` в `security/selinux/hooks.c`; оба контекста `ksu` и `ksu_file` отклоняются в `app_zygote`.
- Блокировщик wakelock не добавляется, чтобы не задерживать уведомления.
- ASCII-баннеры прошивки и CLI (`compile.sh`, `AnyKernel3/banner`, `AnyKernel3/anykernel.sh`, `scripts/e404`) очищены до `E404` без меток `R6`/`R7`/`R8`; вверху всех README используется графика `media/e404_banner.jpg` (`1600x900`).
- Обновлен дизайн WebUI `v8.0`: шапка-баннер, нижняя панель навигации, сетка 2x2, вертикальная лента коммитов, `page-cluster` в 4 столбца, укороченные метки на 12 языках и оптимизация плавности (`blur(8px) saturate(135%)`, `translate3d`, `contain: layout paint style`, `chartCache`, `lastCompatKey`).
- WebUI `v8.0` и workflow GitHub Actions обновлены.
- Исправлено ложное предупреждение о старом ядре на `R8.0`: путь KCAL переведен на `/sys/module/msm_drm/parameters` (с откатом к `msm_kcal_compat`), добавлен резервный путь `qti_haptics/parameters/vmax_mv_override` (`Auto` при `0`), а необязательные узлы отделены от проверки ядра.
- WebUI `v8.2` переключает окно обновления BakaSU на `module_changelog.md`, добавляет кнопку паузы `banner.mp4`, предупреждения о температуре батареи (`40.0 C` / `43.0 C`), проверку `SecCtl`, адаптивный опрос, права `0600` на `e404_boot.conf`, скрипт `apply_ksu_susfs_patch.sh` и фильтр CI `detect-changes` (`289` ключей).
- WebUI `v8.1` добавляет зацикленный видео-баннер без звука (`scripts/webui/banner.mp4`, `806 KB`, `960x540`, `24fps`, `7.5s`, запасной `banner.jpg`, автопауза и `prefers-reduced-motion`) и горячую установку BakaSU без перезагрузки (`MODULE_HOT_INSTALL_REQUEST=true`, `skip_mount`, `versionCode=81`, тег `WebUI-v8.1`). На `R8.0` достаточно обновить `E404-Kernel-Module-WebUI.zip`.
- Размер обоих ZIP ядра уменьшен с `31.85 MB` до `15.82 MB` (`-50.3%`) за счет удаления дублей `*-Image`/`*-dtb` и исключения 5 бинарников AnyKernel3, не используемых на `vayu`.

Полный список изменений, команд и инструкция сборки находятся в [README.md](../README.md).

Мейнтейнер: Dalu Raziq Hidayatullah ([@fakfekrill-glitch](https://github.com/fakfekrill-glitch)) | Лицензия [GPL-2.0](../COPYING)
