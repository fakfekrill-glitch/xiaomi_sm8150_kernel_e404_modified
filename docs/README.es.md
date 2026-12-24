<p align="center">
  <img src="../media/e404_banner.jpg" alt="E404 Kernel POCO X3 Pro vayu" width="100%" />
</p>

# Kernel E404 para POCO X3 Pro (`vayu`)

Idiomas: [English](../README.md) | [Bahasa Indonesia](README.id.md) | [Bahasa Melayu](README.ms.md) | [中文](README.zh.md) | [日本語](README.ja.md) | [Русский](README.ru.md) | **Español** | [Português](README.pt.md) | [Türkçe](README.tr.md) | [Tiếng Việt](README.vi.md) | [Deutsch](README.de.md) | [Français](README.fr.md)

Kernel Linux `4.14.356` personalizado (reporta `4.19.404R`) para POCO X3 Pro (`vayu`, Snapdragon 860 / `SM8150-AC`). Incluye ReSukiSU / BakaSU (`v1.0.0-7-gfa2d5e6d`, código `35348`), SuSFS `v2.4.0` (compatible con BRENE `v0.0.79+` o `susfs4ksu-module`), MGLRU, FAS, `process_madvise` (syscall `440`), `CONFIG_ZRAM_MULTI_COMP`, F2FS ATGC, UFS 3.1 WriteBooster, TCP BBRv3 (`fq_codel`, `cake`), carga 7A / 33W+ y el módulo BakaSU WebUI `v8.0`.

## Qué archivo flashear

Solo es compatible con POCO X3 Pro (`vayu`). `AnyKernel3` verifica `device.name1=vayu` y rechaza otros dispositivos.

| Archivo | Para qué ROM | Notas |
|---|---|---|
| `RE404-VAYU-ResukiSU-SuSFS-BPF.zip` | AOSP Android 15, 16 y 17+ (probado en crDroid 12.13 / Android 16) | Activa `CONFIG_ANDROID_16_BPF=y`. |
| `RE404-VAYU-ResukiSU-SuSFS-NON-BPF.zip` | AOSP Android 12, 13, 14, MIUI 12.5/13/14 y HyperOS | Compatibilidad con `netd` estándar. |
| `E404-Kernel-Module-WebUI.zip` | BakaSU / KernelSU Manager (`v8.0`) | Módulo WebUI `e404_cli` con `service.sh`, `/system/bin/e404` y `updateJson`. |

Ambos ZIP incluyen la WebUI `v8.0` en `tools/`. Flashea `E404-Kernel-Module-WebUI.zip` si `/data` estaba cifrado o para actualizar solo el módulo.

## Instalación paso a paso (`vayu`)

1. Confirma el nombre `vayu`, bootloader desbloqueado, OrangeFox/TWRP y al menos 30% de batería.
2. Entra en recovery (Volumen Arriba + Encendido), descifra `/data` y haz copia de Boot.
3. Flashea el ZIP adecuado hasta ver `[done] E404 Kernel flash complete.` sin borrar `data` ni `system`, luego reinicia.
4. Abre BakaSU / ReSukiSU Manager, pestaña Modules -> `E404 Kernel Control & WebUI` (`v8.0`) -> WebUI.
5. Usa BRENE `v0.0.79+` o `susfs4ksu-module`, nunca ambos a la vez (con BRENE apaga el gestor SuSFS integrado en BakaSU). Consulta la tabla paso a paso de BRENE en [README.md](../README.md#step-by-step-brene-v0079-setup-instead-of-bakasu-built-in).

## Panel de control (BakaSU WebUI `v8.0`)

`module.prop` incluye `updateJson` (`module_update.json`) para mostrar el botón de actualización en BakaSU. Si actualizas la WebUI a `v8.0` sobre un kernel antiguo (`R7.x` o no E404), la app comprueba los nodos `sysfs` reales:
- Muestra un aviso con la lista de funciones no disponibles y un acceso a la pestaña Updates.
- Desactiva solo los controles que faltan en ese kernel (por ejemplo `ZRAM Recomp` y `F2FS ATGC` en `R7.x`).
- Ajusta la etiqueta del encabezado (`<R8` / `R8`) e informa del desfase de versión en Updates.

Incluye 6 pestañas (Overview, Network, Power con perfil `5160 mAh` por defecto, Display con vibración `vmax_mv` y opciones avanzadas, Benchmark y Updates con `update.json` estático + respaldo de API de GitHub). La `v8.0` estrena cabecera redondeada con banner (`scripts/webui/banner.jpg`, `1120x630`), cuadrícula rápida 2x2, barra inferior liquid-glass (`2` superficies `backdrop-filter`), tema oscuro carbón-sakura y claro rosa alabastro, y etiquetas cortas en 12 idiomas (`285` claves).

## Novedades (`R8.0-SuSFS-v2.4.0`)

- Backport de `process_madvise` (syscall `440`), `CONFIG_ZRAM_MULTI_COMP=y` y F2FS ATGC.
- Perfil de batería predeterminado en `0` (`5160 mAh`) y límite `soc_scale_msoc` al `100%` en `qpnp-fg-gen4.c`.
- Corrección de `susfs_add_sus_type()` en la rama `flex_array` de `KernelSU/kernel/selinux/sepolicy.c` y cobertura total de `handle_selinux_setprocattr()` en `security/selinux/hooks.c`; `ksu` y `ksu_file` quedan rechazados desde `app_zygote`.
- Sin bloqueador de wakelocks para evitar retrasos en notificaciones.
- Banners ASCII de flasheo y CLI limpios con solo `E404` (sin `R6`/`R7`/`R8`); los README usan la imagen `media/e404_banner.jpg` (`1600x900`).
- Rediseño de WebUI `v8.0` con hero de banner, barra inferior liquid-glass, acciones 2x2, temas carbón-sakura y rosa alabastro, línea temporal de commits, fila `page-cluster` de 4 columnas, etiquetas cortas en 12 idiomas y reducción de tirones (`blur(8px) saturate(135%)`, `translate3d`, `contain: layout paint style`, `chartCache`, `lastCompatKey`).
- WebUI `v8.0` y flujo CI de GitHub Actions actualizados.
- Corregido el falso aviso de kernel antiguo en `R8.0`: la ruta KCAL ahora usa `/sys/module/msm_drm/parameters` (con respaldo `msm_kcal_compat`), se agregó `qti_haptics/parameters/vmax_mv_override` (`Auto` en `0`) y los nodos opcionales se separaron de las comprobaciones base.
- WebUI `v8.2` apunta el aviso de actualización de BakaSU a `module_changelog.md`, añade botón de pausa para `banner.mp4`, alertas de temperatura de batería (`40.0 C` / `43.0 C`), auditoría `SecCtl`, sondeo adaptativo, permisos `0600` en `e404_boot.conf`, `apply_ksu_susfs_patch.sh` y filtro CI `detect-changes` (`289` claves).
- WebUI `v8.1` añade banner de vídeo en bucle sin audio (`scripts/webui/banner.mp4`, `806 KB`, `960x540`, `24fps`, `7.5s`, respaldo `banner.jpg`, pausa automática y `prefers-reduced-motion`) e instalación en caliente de BakaSU sin reiniciar (`MODULE_HOT_INSTALL_REQUEST=true`, `skip_mount`, `versionCode=81`, etiqueta `WebUI-v8.1`). Si ya usas `R8.0`, solo actualiza `E404-Kernel-Module-WebUI.zip`.
- Reducidos ambos ZIP del kernel de `31.85 MB` a `15.82 MB` (`-50.3%`) al eliminar copias duplicadas `*-Image`/`*-dtb` y excluir 5 binarios de AnyKernel3 no usados en `vayu`.

Consulta [README.md](../README.md) para el historial completo, comandos, sysfs y compilación.

Mantenedor: Dalu Raziq Hidayatullah ([@fakfekrill-glitch](https://github.com/fakfekrill-glitch)) | Licencia [GPL-2.0](../COPYING)
