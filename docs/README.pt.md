# Kernel personalizado E404 para POCO X3 Pro (`vayu` / `bhima`)

Idiomas: [English](../README.md) | [Bahasa Indonesia](README.id.md) | [Bahasa Melayu](README.ms.md) | [中文](README.zh.md) | [日本語](README.ja.md) | [Русский](README.ru.md) | [Español](README.es.md) | **Português** | [Türkçe](README.tr.md) | [Tiếng Việt](README.vi.md) | [Deutsch](README.de.md) | [Français](README.fr.md)

Kernel Linux `4.14.356` personalizado (reporta `4.19.404R`) para Qualcomm Snapdragon 860 (`SM8150-AC`). Traz ReSukiSU / BakaSU (`v4.2.0-rc3-137-gee6f4c6d`), SuSFS `v2.4.0`, Multi-Gen LRU (MGLRU), Frame Aware Scaling (FAS), UFS 3.1 WriteBooster, TCP BBRv3 com `fq_codel` e `cake`, compressão transparente F2FS, carga 7A / 33W+ com correções QC3.5 e USB-PD, e o módulo BakaSU WebUI `v7.7`.

## Qual arquivo instalar

| Arquivo | ROM compatível | Notas |
|---|---|---|
| `RE404-VAYU-ResukiSU-SuSFS-BPF.zip` | AOSP Android 15, 16 e 17+ (testado no crDroid 12.13 / Android 16) | Ativa `CONFIG_ANDROID_16_BPF=y` para `NetBpfLoad`, offload e roteamento. |
| `RE404-VAYU-ResukiSU-SuSFS-NON-BPF.zip` | AOSP Android 12, 13, 14, MIUI 12.5/13/14 e HyperOS | Compatibilidade padrão com `netd` sem alterações BPF do Android 15/16+. |
| `E404-Kernel-Module-WebUI.zip` | BakaSU / KernelSU Manager (`v7.7`) | Módulo WebUI `e404_cli` independente com `service.sh` e backend interno `/system/bin/e404`. |

Os dois zips do kernel já trazem o módulo WebUI `v7.7` em `tools/` e o instalam em `/data/adb/modules/e404_cli` quando `/data` está descriptografado no flash. Use `E404-Kernel-Module-WebUI.zip` no gerenciador se `/data` estava criptografado ou ao atualizar só a WebUI.

## Passos de instalação

1. Entre no recovery customizado (OrangeFox ou TWRP).
2. Faça backup do `boot` se quiser retorno rápido.
3. Instale o zip correspondente à sua ROM.
4. Reinicie no Android e instale o ReSukiSU / BakaSU Manager se necessário.
5. Abra **WebUI** em `E404 Kernel Control & WebUI`. Se não aparecer, instale `E404-Kernel-Module-WebUI.zip` (`v7.7`) e reinicie uma vez.
6. Na aba Tela, toque em **Testar** para checar SELinux, MGLRU, ZRAM, WriteBooster, qdisc, FAS, DT2W e carga 7A.

## Painel de controle (BakaSU WebUI `v7.7`)

A instalação do CLI no Termux e os fallbacks do Termux foram removidos; todos os ajustes ficam no módulo `e404_cli`. `/data/adb/modules/e404_cli/system/bin/e404` permanece interno apenas como backend root para a WebUI e `service.sh` (`E404_NO_SU=1`).

6 abas:
- Resumo: gráficos ao vivo de CPU, GPU, RAM e bateria, perfis (`battery`, `balanced`, `performance`), limites CPU (`0`/`4`/`7`) e GPU, FAS, toque gamer Novatek e Memória & ZRAM (`lz4`, `zstd 1.5.7`, `lzo-rle`, `swappiness`, `page-cluster`, MGLRU `min_ttl_ms`).
- Rede: TCP (`bbr`/BBRv3, `bbrplus`, `westwood`, `reno`), qdisc (`fq_codel`, `cake`, `fq`) e recarga sem modo avião.
- Energia: carga rápida 7A, limite de carga (`50`-`100%`), UFS 3.1 WriteBooster e `/data/adb/e404_boot.conf` (padrão `performance`).
- Tela: HBM, DT2W, KCAL RGB e HSIC e verificação do kernel.
- Teste: testes de throttling CPU e GPU com gráficos.
- Updates: notas de versão e commits recentes de `main-susfs` no GitHub.

Suporta modo escuro/claro, 12 idiomas (`en`, `id`, `ms`, `zh`, `ja`, `ru`, `es`, `pt`, `tr`, `vi`, `de`, `fr`), fila sequencial de comandos e normalização de `hbm_mode = 2`.

## Changelog (desde `R7-SuSFS-v2.4.0` / `c7bed59f6`)

Essas mudanças estão na árvore local e nos pacotes `v7.7` (ainda sem nova tag no GitHub).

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
- Rede e Root: BBRv3, `fq_codel` + `sch_cake`, `wakeup.c` original, ReSukiSU / BakaSU e SuSFS `v2.4.0`.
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
