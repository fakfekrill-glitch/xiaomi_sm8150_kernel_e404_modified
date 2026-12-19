# Kernel personalizado E404 para POCO X3 Pro (`vayu` / `bhima`)

Idiomas: [English](../README.md) | [Bahasa Indonesia](README.id.md) | [Bahasa Melayu](README.ms.md) | [中文](README.zh.md) | [日本語](README.ja.md) | [Русский](README.ru.md) | **Español** | [Português](README.pt.md) | [Türkçe](README.tr.md) | [Tiếng Việt](README.vi.md) | [Deutsch](README.de.md) | [Français](README.fr.md)

Kernel Linux `4.14.356` personalizado (reporta `4.19.404R`) para Qualcomm Snapdragon 860 (`SM8150-AC`). Incluye ReSukiSU / BakaSU (`v4.2.0-rc3-137-gee6f4c6d`), SuSFS `v2.4.0`, Multi-Gen LRU (MGLRU), Frame Aware Scaling (FAS), UFS 3.1 WriteBooster, TCP BBRv3 con `fq_codel` y `cake`, compresión transparente F2FS, carga 7A / 33W+ con arreglos de QC3.5 y USB-PD, y el módulo BakaSU WebUI `v7.7`.

## Qué archivo flashear

| Archivo | ROM compatible | Notas |
|---|---|---|
| `RE404-VAYU-ResukiSU-SuSFS-BPF.zip` | AOSP Android 15, 16 y 17+ (probado en crDroid 12.13 / Android 16) | Activa `CONFIG_ANDROID_16_BPF=y` para `NetBpfLoad`, offload y anclaje. |
| `RE404-VAYU-ResukiSU-SuSFS-NON-BPF.zip` | AOSP Android 12, 13, 14, MIUI 12.5/13/14 y HyperOS | Compatibilidad estándar con `netd` sin cambios BPF de Android 15/16+. |
| `E404-Kernel-Module-WebUI.zip` | BakaSU / KernelSU Manager (`v7.7`) | Módulo WebUI `e404_cli` independiente con `service.sh` y backend interno `/system/bin/e404`. |

Ambos zip del kernel incluyen el módulo WebUI `v7.7` en `tools/` y lo instalan en `/data/adb/modules/e404_cli` si `/data` está descifrado durante el flasheo. Flashea `E404-Kernel-Module-WebUI.zip` desde el gestor si `/data` estaba cifrado o cuando solo quieras actualizar la WebUI.

## Instalación

1. Inicia en recovery personalizado (OrangeFox o TWRP).
2. Haz copia de seguridad de `boot` si quieres volver atrás rápido.
3. Flashea el zip del kernel correcto para tu ROM.
4. Reinicia a Android e instala ReSukiSU / BakaSU Manager si hace falta.
5. Pulsa **WebUI** en `E404 Kernel Control & WebUI`. Si no aparece, flashea `E404-Kernel-Module-WebUI.zip` (`v7.7`) y reinicia una vez.
6. En Pantalla, pulsa **Probar** para verificar SELinux, MGLRU, ZRAM, WriteBooster, qdisc, FAS, DT2W y carga 7A.

## Panel de control (BakaSU WebUI `v7.7`)

Se eliminó la instalación del CLI de Termux y sus rutas de respaldo para centralizar todo en el módulo `e404_cli`. `/data/adb/modules/e404_cli/system/bin/e404` queda dentro del módulo solo como backend root para la WebUI y `service.sh` (`E404_NO_SU=1`).

6 pestañas:
- Resumen: gráficas en vivo de CPU, GPU, RAM y batería, perfiles (`battery`, `balanced`, `performance`), límites de reloj CPU (`0`/`4`/`7`) y GPU, FAS, táctil gaming Novatek y Memoria & ZRAM (`lz4`, `zstd 1.5.7`, `lzo-rle`, `swappiness`, `page-cluster`, MGLRU `min_ttl_ms`).
- Red: control TCP (`bbr`/BBRv3, `bbrplus`, `westwood`, `reno`), qdisc (`fq_codel`, `cake`, `fq`) y recarga sin modo avión.
- Energía: carga rápida 7A, límite de carga (`50`-`100%`), UFS 3.1 WriteBooster y arranque persistente en `/data/adb/e404_boot.conf` (`performance` por defecto).
- Pantalla: HBM, DT2W, ajustes KCAL RGB y HSIC, y verificación del kernel.
- Test: pruebas de throttling de CPU y GPU con gráficas.
- Updates: notas de lanzamiento y commits recientes de `main-susfs` en GitHub.

Incluye modo oscuro/claro, 12 idiomas (`en`, `id`, `ms`, `zh`, `ja`, `ru`, `es`, `pt`, `tr`, `vi`, `de`, `fr`), cola secuencial de comandos y normalización de `hbm_mode = 2`.

## Cambios (desde `R7-SuSFS-v2.4.0` / `c7bed59f6`)

Estos cambios están en el árbol local y en las compilaciones `v7.7` (aún sin nuevo tag en GitHub).

Kernel y defconfigs (`vayu-bpf_defconfig`, `vayu_defconfig`):
- El respaldo SQ de E/S pasó de `cfq` a `noop` (`CONFIG_IOSCHED_NOOP=y`, `CONFIG_DEFAULT_NOOP=y`, `select IOSCHED_NOOP` en `block/Kconfig.iosched`, `CFQ` desactivado). UFS sigue en `blk-mq`.
- Se añadió guarda NULL en `block/elevator.c` (`elevator_init`).
- Se activaron `CONFIG_SND_HRTIMER=y`, `CONFIG_HID_BATTERY_STRENGTH=y`, `CONFIG_USB_UAS=y` y `CONFIG_USB_NET_RNDIS_HOST=y`; se desactivó `CONFIG_DRM_MSM_REGISTER_LOGGING`.
- Se sincronizaron `CONFIG_USERFAULTFD=y` y `CONFIG_KALLSYMS_BASE_RELATIVE=y` en `vayu_defconfig` (Non-BPF) manteniendo ThinLTO (`CONFIG_LTO_CLANG_THIN=y`) en ambas variantes.
- Se revirtieron `memcpy.S`, `INIT_STACK_ALL_ZERO` y `-O3` en F2FS/ZSTD porque causaron reinicios en bucle durante las pruebas; queda `CONFIG_INIT_STACK_NONE=y`.
- El aviso final de `compile.sh` ahora apunta a BakaSU WebUI.

BakaSU WebUI (`v7.2` a `v7.7`):
- Se quitó el soporte de instalación en Termux; todo vive en `e404_cli`.
- Arreglo al cambiar de `lz4` a `zstd 1.5.7`: valida uso (`<= 256 MB` en vivo, `<= 512 MB` en `--boot`) y `MemAvailable >= usado + 1024 MB`, envuelve `swapoff` con `timeout 12`, conserva prioridad `-p`, revierte si falla y guarda `ZRAM_ALGO` para el próximo reinicio cuando está ocupado (código `2`).
- Protección `zramBusy`, timeout de `22000 ms`, indicador `lz4 -> zstd (reboot)` y conservación de la cola al autoguardar.
- Rediseño de `style.css` en estilo liquid glass (oscuro/claro), `backdrop-filter` solo en cabecera y toast, 2 columnas CPU/GPU desde `520px`, botones `>= 44px` y soporte `prefers-reduced-motion: reduce`.
- Añadidos `safeGetStorage`/`safeSetStorage`, watchdog de 10 s, pausa durante benchmarks, limpieza en `error`/`unhandledrejection`/`pagehide` y arreglo de puntos duplicados en gráficas.
- Sondeo ajustado a `2000 ms` (`2s`) con ventana de 30 muestras (`60s`), textos revisados en todos los idiomas y 4 nuevos idiomas (`tr`, `vi`, `de`, `fr`: 12 en total, `226` claves cada uno), más README traducidos en `docs/`.

## Base técnica y notas

- Base: Linux `4.14.356` (`4.19.404R`; Ajustes muestra `6.18.404R`), Neutron Clang `24.0.0` + LLD + ThinLTO.
- Memoria/almacenamiento: MGLRU (`0x0001` en este backport arm64 4.14), Simple LMK, LZ4 predeterminado + `zstd 1.5.7`, `page_cluster = 0`, `swappiness = 100`, UFS 3.1 WriteBooster, EROFS HIPRI y compresión F2FS.
- CPU/GPU y carga: CASS, `UCLAMP`, FAS (`2`), AdrenoBoost `2`, `force_fast_charge = 1` (`FCC 7A`), QC3.5, USB-PD hasta `12V / 3A`, perfiles `5160`/`6000`/`6500 mAh`.
- Red y Root: BBRv3, `fq_codel` + `sch_cake`, `wakeup.c` original, ReSukiSU / BakaSU y SuSFS `v2.4.0`.
- Consulta la referencia completa de `scripts/e404`, `sysfs` y argumentos de arranque en el [README en inglés](../README.md).

## Prueba (captura R3 anterior)

<div align="center">
  <img src="../media/bakasu_susfs_proof.png" alt="Prueba BakaSU + SuSFS" width="360" />
</div>

## Compilar desde fuente

```bash
git clone https://github.com/fakfekrill-glitch/xiaomi_sm8150_kernel_e404_modified -b main-susfs kernel
cd kernel
./compile.sh sus vaybpf neutron   # BPF
./compile.sh sus vayu neutron     # Non-BPF
```

Mantenedor: Dalu Raziq Hidayatullah ([@fakfekrill-glitch](https://github.com/fakfekrill-glitch)) | Telegram [@PushyAja](https://t.me/PushyAja) | Licencia: [GPL-2.0](../COPYING).
