<p align="center">
  <img src="../media/e404_banner.jpg" alt="E404 Kernel POCO X3 Pro vayu" width="100%" />
</p>

# Kernel E404 para POCO X3 Pro (`vayu`)

Idiomas: [English](../README.md) | [Bahasa Indonesia](README.id.md) | [Bahasa Melayu](README.ms.md) | [中文](README.zh.md) | [日本語](README.ja.md) | [Русский](README.ru.md) | [Español](README.es.md) | **Português** | [Türkçe](README.tr.md) | [Tiếng Việt](README.vi.md) | [Deutsch](README.de.md) | [Français](README.fr.md)

Kernel Linux `4.14.356` personalizado (reporta `4.19.404R`) para POCO X3 Pro (`vayu`, Snapdragon 860 / `SM8150-AC`). Traz ReSukiSU / BakaSU (`v1.0.0-7-gfa2d5e6d`, código `35348`), SuSFS `v2.4.0` (compatível com BRENE `v0.0.79+` ou `susfs4ksu-module`), MGLRU, FAS, `process_madvise` (syscall `440`), `CONFIG_ZRAM_MULTI_COMP`, F2FS ATGC, UFS 3.1 WriteBooster, TCP BBRv3 (`fq_codel`, `cake`), carga 7A / 33W+ e o módulo BakaSU WebUI `v8.0`.

## Qual arquivo instalar

Compatível apenas com POCO X3 Pro (`vayu`). O `AnyKernel3` exige `device.name1=vayu` e recusa outros codinomes.

| Arquivo | Para qual ROM | Notas |
|---|---|---|
| `RE404-VAYU-ResukiSU-SuSFS-BPF.zip` | AOSP Android 15, 16 e 17+ (testado no crDroid 12.13 / Android 16) | Ativa `CONFIG_ANDROID_16_BPF=y`. |
| `RE404-VAYU-ResukiSU-SuSFS-NON-BPF.zip` | AOSP Android 12, 13, 14, MIUI 12.5/13/14 e HyperOS | Compatível com `netd` padrão. |
| `E404-Kernel-Module-WebUI.zip` | BakaSU / KernelSU Manager (`v8.0`) | Módulo WebUI `e404_cli` com `service.sh`, `/system/bin/e404` e `updateJson`. |

Ambos os ZIPs incluem a WebUI `v8.0` em `tools/`. Instale `E404-Kernel-Module-WebUI.zip` pelo gerenciador se `/data` estiver criptografado ou para atualizar só a WebUI.

## Instalação passo a passo (`vayu`)

1. Confirme `vayu`, bootloader desbloqueado, OrangeFox/TWRP e pelo menos 30% de bateria.
2. Entre no recovery (Volume Mais + Liga/Desliga), descriptografe `/data` e faça backup do Boot.
3. Instale o ZIP correspondente até aparecer `[done] E404 Kernel flash complete.` (não limpe `data` nem `system`) e reinicie.
4. No BakaSU / ReSukiSU Manager, abra Modules -> `E404 Kernel Control & WebUI` (`v8.0`) -> WebUI.
5. Use apenas BRENE `v0.0.79+` ou `susfs4ksu-module`, nunca os dois juntos (com BRENE, desligue o gerenciador SuSFS interno do BakaSU). Veja a tabela passo a passo do BRENE em [README.md](../README.md#step-by-step-brene-v0079-setup-instead-of-bakasu-built-in).

## Painel de controle (BakaSU WebUI `v8.0`)

`module.prop` traz `updateJson` (`module_update.json`) para habilitar o botão de atualização no BakaSU. Se a WebUI `v8.0` rodar em um kernel antigo (`R7.x` ou não E404), ela verifica os nós `sysfs` reais:
- Mostra um aviso listando os recursos indisponíveis e um botão para a aba Updates.
- Desativa apenas os controles ausentes (por exemplo `ZRAM Recomp` e `F2FS ATGC` no `R7.x`).
- Ajusta a marca no topo (`<R8` / `R8`) e sinaliza a diferença de versão em Updates.

6 abas cobrem Overview, Network, Power (perfil padrão `5160 mAh`, I/O, F2FS ATGC, pausa de carga, backup/restore), Display (HBM, DT2W, vibração `vmax_mv`, KCAL, diagnósticos e ajustes avançados), Benchmark e Updates (`update.json` estático + fallback API GitHub). A `v8.0` traz cabeçalho arredondado com banner (`scripts/webui/banner.jpg`, `1120x630`), grade rápida 2x2, barra inferior liquid-glass (`2` superfícies `backdrop-filter`), temas escuro carvão-sakura e claro rosa alabastro, e rótulos curtos em 12 idiomas (`285` chaves).

## Novidades (`R8.0-SuSFS-v2.4.0`)

- Backport de `process_madvise` (syscall `440`), `CONFIG_ZRAM_MULTI_COMP=y` e F2FS ATGC.
- Perfil padrão da bateria alterado para `0` (`5160 mAh`) e limite de `soc_scale_msoc` em `100%` no `qpnp-fg-gen4.c`.
- Correção de `susfs_add_sus_type()` no ramo `flex_array` de `KernelSU/kernel/selinux/sepolicy.c` e rota completa em `handle_selinux_setprocattr()` (`security/selinux/hooks.c`); `ksu` e `ksu_file` são rejeitados pelo `app_zygote`.
- Sem bloqueador de wakelock para evitar atrasos em notificações.
- Banners ASCII de flash e CLI limpos mostrando apenas `E404` (sem `R6`/`R7`/`R8`); os READMEs exibem `media/e404_banner.jpg` (`1600x900`).
- Redesign da WebUI `v8.0` com hero de banner, barra inferior liquid-glass, grade 2x2, temas carvão-sakura e rosa alabastro, linha do tempo de commits, `page-cluster` em 4 colunas, rótulos curtos em 12 idiomas e otimizações contra travamentos (`blur(8px) saturate(135%)`, `translate3d`, `contain: layout paint style`, `chartCache`, `lastCompatKey`).
- WebUI `v8.0` e workflow de CI atualizados.
- Corrigido o falso aviso de kernel antigo no `R8.0`: caminho KCAL alterado para `/sys/module/msm_drm/parameters` (fallback `msm_kcal_compat`), adicionado fallback `qti_haptics/parameters/vmax_mv_override` (`Auto` em `0`) e nós opcionais separados das checagens principais.
- A WebUI `v8.2` aponta o changelog do BakaSU para `module_changelog.md`, adiciona botão de pausa em `banner.mp4`, alertas de temperatura da bateria (`40.0 C` / `43.0 C`), checagem `SecCtl`, polling adaptativo, permissão `0600` em `e404_boot.conf`, `apply_ksu_susfs_patch.sh` e filtro CI `detect-changes` (`289` chaves).
- A WebUI `v8.1` adiciona banner de vídeo em loop sem áudio (`scripts/webui/banner.mp4`, `806 KB`, `960x540`, `24fps`, `7.5s`, fallback `banner.jpg`, pausa automática e `prefers-reduced-motion`) e hot install do BakaSU sem reiniciar (`MODULE_HOT_INSTALL_REQUEST=true`, `skip_mount`, `versionCode=81`, tag `WebUI-v8.1`). Quem já usa `R8.0` só precisa atualizar `E404-Kernel-Module-WebUI.zip`.
- Ambos os ZIPs do kernel foram reduzidos de `31.85 MB` para `15.82 MB` (`-50.3%`), removendo cópias duplicadas `*-Image`/`*-dtb` e excluindo 5 binários do AnyKernel3 não usados no `vayu`.

Veja [README.md](../README.md) para histórico completo, comandos, sysfs e compilação.

Mantenedor: Dalu Raziq Hidayatullah ([@fakfekrill-glitch](https://github.com/fakfekrill-glitch)) | Licença [GPL-2.0](../COPYING)
