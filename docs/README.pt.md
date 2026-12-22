# Kernel personalizado E404 para POCO X3 Pro (`vayu`)

Idiomas: [English](../README.md) | [Bahasa Indonesia](README.id.md) | [Bahasa Melayu](README.ms.md) | [中文](README.zh.md) | [日本語](README.ja.md) | [Русский](README.ru.md) | [Español](README.es.md) | **Português** | [Türkçe](README.tr.md) | [Tiếng Việt](README.vi.md) | [Deutsch](README.de.md) | [Français](README.fr.md)

Kernel Linux `4.14.356` personalizado (reporta `4.19.404R`) para POCO X3 Pro (`vayu`, Qualcomm Snapdragon 860 / `SM8150-AC`). Traz ReSukiSU / BakaSU (`v1.0.0-7-gfa2d5e6d`, código `35348`), SuSFS `v2.4.0` (compatível com **BRENE `v0.0.79+`** ou `susfs4ksu-module`), Multi-Gen LRU (MGLRU), Frame Aware Scaling (FAS), UFS 3.1 WriteBooster, TCP BBRv3 com `fq_codel` e `cake`, compressão transparente F2FS, carga 7A / 33W+ com correções QC3.5 e USB-PD, e o módulo BakaSU WebUI `v7.9`.

## Qual arquivo instalar

Compatível somente com POCO X3 Pro (`vayu`). O `AnyKernel3` permite apenas `device.name1=vayu`.

| Arquivo | ROM compatível | Notas |
|---|---|---|
| `RE404-VAYU-ResukiSU-SuSFS-BPF.zip` | AOSP Android 15, 16 e 17+ (testado no crDroid 12.13 / Android 16) | Ativa `CONFIG_ANDROID_16_BPF=y` para `NetBpfLoad`, offload e roteamento. |
| `RE404-VAYU-ResukiSU-SuSFS-NON-BPF.zip` | AOSP Android 12, 13, 14, MIUI 12.5/13/14 e HyperOS | Compatibilidade padrão com `netd` sem alterações BPF do Android 15/16+. |
| `E404-Kernel-Module-WebUI.zip` | BakaSU / KernelSU Manager (`v7.9`) | Módulo WebUI `e404_cli` independente com `service.sh` e backend interno `/system/bin/e404`. |

Os dois zips do kernel já trazem o módulo WebUI `v7.9` em `tools/` e o instalam em `/data/adb/modules/e404_cli` quando `/data` está descriptografado no flash. Use `E404-Kernel-Module-WebUI.zip` no gerenciador se `/data` estava criptografado ou ao atualizar só a WebUI.

## Passo a passo de instalação (POCO X3 Pro `vayu`)

1. Confirme que o codinome é `vayu`, o bootloader está desbloqueado e OrangeFox ou TWRP está instalado.
2. Entre no recovery (**Volume Acima + Power**) e descriptografe `/data` se quiser instalar o `e404_cli` automaticamente.
3. Em **Backup**, salve uma cópia do `boot` (opcional: `dtbo`).
4. Em **Install**, escolha o zip da sua ROM (`BPF` para AOSP Android 15-17+, `NON-BPF` para Android 12-14, MIUI e HyperOS). Não apague `data` nem `system`.
5. Reinicie no Android e instale o BakaSU / ReSukiSU Manager se necessário.
6. Abra **WebUI** em `E404 Kernel Control & WebUI` (`v7.9`). Se não aparecer, instale `E404-Kernel-Module-WebUI.zip` e reinicie uma vez.
7. Na aba Tela, toque em **Testar** (**Exportar log** salva o relatório em `Download/`).

BRENE ou `susfs4ksu-module` (opcional):
O kernel traz **SuSFS `v2.4.0`**. Você pode usar **BRENE `v0.0.79+`** ou **`susfs4ksu-module`**, nunca os dois juntos. Para migrar de `susfs4ksu-module` para BRENE sem reflashear o kernel: remova o módulo antigo, reinicie, instale BRENE `v0.0.79+` e reinicie novamente.

## Painel de controle (BakaSU WebUI `v7.9`)

A instalação do CLI no Termux e os fallbacks do Termux foram removidos; todos os ajustes ficam no módulo `e404_cli`. `/data/adb/modules/e404_cli/system/bin/e404` permanece interno apenas como backend root para a WebUI e `service.sh` (`E404_NO_SU=1`).

6 abas:
- Resumo: gráficos ao vivo de CPU, GPU, RAM e bateria, perfis (`battery`, `balanced`, `performance`), limites CPU (`0`/`4`/`7`) e GPU, FAS, toque gamer Novatek e Memória & ZRAM (`lz4`, `zstd 1.5.7`, `lzo-rle`, `swappiness`, `page-cluster`, MGLRU `min_ttl_ms`) com taxa de compressão e RAM física de `mm_stat`.
- Rede: TCP (`bbr`/BBRv3, `bbrplus`, `westwood`, `reno`), qdisc (`fq_codel`, `cake`, `fq`) e recarga sem modo avião.
- Energia: carga rápida 7A, limite de carga (`50`-`100%`), UFS 3.1 WriteBooster, perfil de bateria (`5160`/`6000`/`6500 mAh`) + `batt_capacity_mah` manual (`0` automático), e `/data/adb/e404_boot.conf` (padrão `performance`).
- Tela: HBM, DT2W, KCAL RGB e HSIC, verificação do kernel, exportar log e painel avançado fechado (`kgsl_skip_zeroing`, `file_sync`).
- Teste: testes de throttling CPU e GPU com gráficos.
- Updates: notas de versão e commits recentes de `main-susfs` no GitHub.

Suporta modo escuro/claro, 12 idiomas (`en`, `id`, `ms`, `zh`, `ja`, `ru`, `es`, `pt`, `tr`, `vi`, `de`, `fr`, `245` chaves cada), fila não bloqueante e normalização de `hbm_mode = 2`.

## Changelog

### `R7.2-SuSFS-v2.4.0` (versão atual)
- Submódulo `KernelSU` atualizado para BakaSU **`v1.0.0-7-gfa2d5e6d`** (`35348`) e `static` removido de `inode_doinit_with_dentry` em `security/selinux/hooks.c` (linhas `243` e `1487`).
- Compatível com **BRENE `v0.0.79+`** ou `susfs4ksu-module` sobre o SuSFS `v2.4.0` embutido.
- `AnyKernel3/anykernel.sh`, `scripts/e404` e todos os README foram restritos apenas ao `vayu`.
- WebUI `v7.8`: correção hex/idle do UFS 3.1 WriteBooster, leitura sem fork de `e404_boot.conf`, pulo de `ip`/`tc` com aba Rede oculta, cache `byId()` e `requestAnimationFrame`.
- WebUI `v7.9`: perfil de bateria e `batt_capacity_mah`, taxa de compressão e RAM física do ZRAM (`mm_stat`), **Exportar log** (`e404 export_diag`), painel avançado fechado (`kgsl_skip_zeroing`, `file_sync`), `cmdChain` não bloqueante (`statePatch` + `scheduleTelemetrySync(80)`), cache `staticLists` e `content-visibility: auto`.

### `R7.1-SuSFS-v2.4.0` (`52b322bdf`)

Kernel e defconfigs (`vayu-bpf_defconfig`, `vayu_defconfig`):
- O fallback SQ de E/S mudou de `cfq` para `noop` (`CONFIG_IOSCHED_NOOP=y`, `CONFIG_DEFAULT_NOOP=y`, `select IOSCHED_NOOP` em `block/Kconfig.iosched`, `CFQ` desativado). O UFS segue em `blk-mq`.
- Adicionada guarda NULL em `block/elevator.c` (`elevator_init`).
- Ativados `CONFIG_SND_HRTIMER=y`, `CONFIG_HID_BATTERY_STRENGTH=y`, `CONFIG_USB_UAS=y` e `CONFIG_USB_NET_RNDIS_HOST=y`; desativado `CONFIG_DRM_MSM_REGISTER_LOGGING`.
- Sincronizados `CONFIG_USERFAULTFD=y` e `CONFIG_KALLSYMS_BASE_RELATIVE=y` no `vayu_defconfig` (Non-BPF) mantendo ThinLTO (`CONFIG_LTO_CLANG_THIN=y`) nas duas variantes.
- Revertidos `memcpy.S`, `INIT_STACK_ALL_ZERO` e `-O3` em F2FS/ZSTD que causaram bootloop nos testes; mantido `CONFIG_INIT_STACK_NONE=y`.
- Banner de `compile.sh` atualizado para apontar para a BakaSU WebUI.

BakaSU WebUI (`v7.2` a `v7.7`):
- Instalação CLI do Termux removida; controle concentrado no `e404_cli`.
- Correção na troca `lz4` para `zstd 1.5.7`: valida uso (`<= 256 MB` ao vivo, `<= 512 MB` em `--boot`) e `MemAvailable >= usado + 1024 MB`, usa `timeout 12` no `swapoff`, preserva prioridade `-p`, faz rollback se falhar e agenda `ZRAM_ALGO` para o próximo boot quando ocupada (saída `2`).
- Trava `zramBusy`, timeout de `22000 ms`, selo `lz4 -> zstd (reboot)` e preservação da fila no auto-save.
- Novo `style.css` liquid glass (escuro/claro), `backdrop-filter` só no topo e toast, 2 colunas CPU/GPU em `>= 520px`, alvos `>= 44px` e `prefers-reduced-motion: reduce`.
- `safeGetStorage`/`safeSetStorage`, watchdog de 10 s, pausa em benchmarks, limpeza em `error`/`unhandledrejection`/`pagehide` e fim de pontos duplicados nos gráficos.
- Leitura ajustada para `2000 ms` (`2s`) com janela de 30 amostras (`60s`), textos revisados e 4 novos idiomas (`tr`, `vi`, `de`, `fr`; total 12 idiomas, `226` chaves cada), além dos README traduzidos em `docs/`.

## Resumo técnico e notas

- Base: Linux `4.14.356` (`4.19.404R`; Ajustes exibe `6.18.404R`), Neutron Clang `24.0.0` + LLD + ThinLTO.
- Memória/armazenamento: MGLRU (`0x0001` no backport arm64 4.14), Simple LMK, LZ4 padrão + `zstd 1.5.7`, `page_cluster = 0`, `swappiness = 100`, UFS 3.1 WriteBooster, EROFS HIPRI e compressão F2FS.
- CPU/GPU e carga: CASS, `UCLAMP`, FAS (`2`), AdrenoBoost `2`, `force_fast_charge = 1` (`FCC 7A`), QC3.5, USB-PD até `12V / 3A`, perfis `5160`/`6000`/`6500 mAh`.
- Rede e Root: BBRv3, `fq_codel` + `sch_cake`, `wakeup.c` original, ReSukiSU / BakaSU `v1.0.0-7-gfa2d5e6d` (`35348`) e SuSFS `v2.4.0` (**BRENE `v0.0.79+`** ou `susfs4ksu-module`).
- A referência completa de `scripts/e404`, `sysfs` e boot args está no [README em inglês](../README.md).

## Prova (captura R3 anterior)

<div align="center">
  <img src="../media/bakasu_susfs_proof.png" alt="Prova BakaSU + SuSFS" width="360" />
</div>

## Compilar do código-fonte

```bash
git clone https://github.com/fakfekrill-glitch/xiaomi_sm8150_kernel_e404_modified -b main-susfs kernel
cd kernel
./compile.sh sus vaybpf neutron   # BPF
./compile.sh sus vayu neutron     # Non-BPF
```

Mantenedor: Dalu Raziq Hidayatullah ([@fakfekrill-glitch](https://github.com/fakfekrill-glitch)) | Telegram [@PushyAja](https://t.me/PushyAja) | Licença: [GPL-2.0](../COPYING).
