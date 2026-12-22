# Noyau personnalisé E404 pour POCO X3 Pro (`vayu`)

Langues : [English](../README.md) | [Bahasa Indonesia](README.id.md) | [Bahasa Melayu](README.ms.md) | [中文](README.zh.md) | [日本語](README.ja.md) | [Русский](README.ru.md) | [Español](README.es.md) | [Português](README.pt.md) | [Türkçe](README.tr.md) | [Tiếng Việt](README.vi.md) | [Deutsch](README.de.md) | **Français**

Noyau Linux `4.14.356` personnalisé (indiqué comme `4.19.404R`) pour POCO X3 Pro (`vayu`, Qualcomm Snapdragon 860 / `SM8150-AC`). Embarque ReSukiSU / BakaSU (`v1.0.0-7-gfa2d5e6d`, code `35348`), SuSFS `v2.4.0` (compatible avec **BRENE `v0.0.79+`** ou `susfs4ksu-module`), Multi-Gen LRU (MGLRU), Frame Aware Scaling (FAS), UFS 3.1 WriteBooster, TCP BBRv3 avec `fq_codel` et `cake`, compression transparente F2FS, charge 7A / 33W+ avec correctifs QC3.5 et USB-PD, et le module BakaSU WebUI `v7.9`.

## Quel fichier flasher

Seul le POCO X3 Pro (`vayu`) est pris en charge. `AnyKernel3` restreint l'installation à `device.name1=vayu`.

| Fichier | ROM compatible | Notes |
|---|---|---|
| `RE404-VAYU-ResukiSU-SuSFS-BPF.zip` | AOSP Android 15, 16 et 17+ (vérifié sur crDroid 12.13 / Android 16) | Active `CONFIG_ANDROID_16_BPF=y` pour `NetBpfLoad`, offload et partage. |
| `RE404-VAYU-ResukiSU-SuSFS-NON-BPF.zip` | AOSP Android 12, 13, 14, MIUI 12.5/13/14 et HyperOS | Compatibilité `netd` standard sans modifications BPF Android 15/16+. |
| `E404-Kernel-Module-WebUI.zip` | BakaSU / KernelSU Manager (`v7.9`) | Module WebUI `e404_cli` autonome avec `service.sh` et backend interne `/system/bin/e404`. |

Les deux ZIP du noyau incluent déjà le module WebUI `v7.9` sous `tools/` et l'installent dans `/data/adb/modules/e404_cli` si `/data` est déchiffré pendant le flash. Flashez `E404-Kernel-Module-WebUI.zip` depuis le gestionnaire si `/data` était chiffré ou pour mettre à jour uniquement la WebUI.

## Installation étape par étape (POCO X3 Pro `vayu`)

1. Vérifiez que le nom de code est `vayu`, que le bootloader est déverrouillé et qu'OrangeFox ou TWRP est installé.
2. Démarrez dans le recovery (**Volume Haut + Power**) et déchiffrez `/data` si besoin pour installer `e404_cli` automatiquement.
3. Dans **Backup**, sauvegardez `boot` (optionnel : `dtbo`).
4. Dans **Install**, choisissez le ZIP adapté à votre ROM (`BPF` pour AOSP Android 15-17+, `NON-BPF` pour Android 12-14, MIUI et HyperOS). Ne formatez ni `data` ni `system`.
5. Redémarrez sous Android et installez BakaSU / ReSukiSU Manager si nécessaire.
6. Ouvrez **WebUI** sur `E404 Kernel Control & WebUI` (`v7.9`). Si absent, installez `E404-Kernel-Module-WebUI.zip` puis redémarrez une fois.
7. Dans Écran, touchez **Vérifier** (**Exporter le log** enregistre le rapport dans `Download/`).

BRENE ou `susfs4ksu-module` (optionnel) :
Le noyau intègre **SuSFS `v2.4.0`**. Utilisez **BRENE `v0.0.79+`** ou **`susfs4ksu-module`**, jamais les deux ensemble. Pour passer de `susfs4ksu-module` à BRENE sans reflasher le noyau : désinstallez l'ancien module, redémarrez, installez BRENE `v0.0.79+` puis redémarrez.

## Panneau de contrôle (BakaSU WebUI `v7.9`)

L'installation CLI Termux et les chemins de secours Termux ont été retirés; tous les réglages vivent dans le module `e404_cli`. `/data/adb/modules/e404_cli/system/bin/e404` reste strictement interne comme backend root pour la WebUI et `service.sh` (`E404_NO_SU=1`).

6 onglets :
- Aperçu : graphiques en direct CPU, GPU, RAM et batterie, profils (`battery`, `balanced`, `performance`), limites CPU (`0`/`4`/`7`) et GPU, FAS, tactile jeu Novatek, et RAM & ZRAM (`lz4`, `zstd 1.5.7`, `lzo-rle`, `swappiness`, `page-cluster`, MGLRU `min_ttl_ms`) avec taux de compression et RAM physique depuis `mm_stat`.
- Réseau : TCP (`bbr`/BBRv3, `bbrplus`, `westwood`, `reno`), qdisc (`fq_codel`, `cake`, `fq`) et rechargement sans mode avion.
- Énergie : charge rapide 7A, limite de charge (`50`-`100%`), UFS 3.1 WriteBooster, profil batterie (`5160`/`6000`/`6500 mAh`) + `batt_capacity_mah` perso (`0` auto), et `/data/adb/e404_boot.conf` (`performance` par défaut).
- Écran : HBM, DT2W, réglages KCAL RGB/HSIC, diagnostic du noyau, export de log et section avancée repliée (`kgsl_skip_zeroing`, `file_sync`).
- Test : tests de throttling CPU et GPU avec graphiques.
- Mises à jour : notes de version et commits récents de `main-susfs` sur GitHub.

Thème sombre/clair, 12 langues (`en`, `id`, `ms`, `zh`, `ja`, `ru`, `es`, `pt`, `tr`, `vi`, `de`, `fr`, `245` clés chacune), file non bloquante et normalisation de `hbm_mode = 2`.

## Journal des modifications

### `R7.2-SuSFS-v2.4.0` (version actuelle)
- Sous-module `KernelSU` mis à jour vers BakaSU **`v1.0.0-7-gfa2d5e6d`** (`35348`) et retrait de `static` sur `inode_doinit_with_dentry` dans `security/selinux/hooks.c` (lignes `243` et `1487`).
- Compatibilité confirmée avec **BRENE `v0.0.79+`** et `susfs4ksu-module` sur SuSFS `v2.4.0`.
- `AnyKernel3/anykernel.sh`, `scripts/e404` et tous les README sont limités à `vayu` uniquement.
- WebUI `v7.8` : correctif hex/idle UFS 3.1 WriteBooster, lecture sans fork de `e404_boot.conf`, `ip`/`tc` ignorés hors onglet Réseau, cache `byId()` et `requestAnimationFrame`.
- WebUI `v7.9` : profil batterie et `batt_capacity_mah`, taux et RAM ZRAM (`mm_stat`), **Exporter le log** (`e404 export_diag`), réglages avancés repliés (`kgsl_skip_zeroing`, `file_sync`), `cmdChain` non bloquant (`statePatch` + `scheduleTelemetrySync(80)`), cache `staticLists` et `content-visibility: auto`.

### `R7.1-SuSFS-v2.4.0` (`52b322bdf`)

Noyau et defconfigs (`vayu-bpf_defconfig`, `vayu_defconfig`) :
- Repli SQ E/S basculé de `cfq` vers `noop` (`CONFIG_IOSCHED_NOOP=y`, `CONFIG_DEFAULT_NOOP=y`, `select IOSCHED_NOOP` dans `block/Kconfig.iosched`, `CFQ` désactivé). L'UFS reste sur `blk-mq`.
- Garde NULL ajoutée dans `block/elevator.c` (`elevator_init`).
- Activation de `CONFIG_SND_HRTIMER=y`, `CONFIG_HID_BATTERY_STRENGTH=y`, `CONFIG_USB_UAS=y` et `CONFIG_USB_NET_RNDIS_HOST=y`; désactivation de `CONFIG_DRM_MSM_REGISTER_LOGGING`.
- Synchronisation de `CONFIG_USERFAULTFD=y` et `CONFIG_KALLSYMS_BASE_RELATIVE=y` sur `vayu_defconfig` (Non-BPF) tout en gardant ThinLTO (`CONFIG_LTO_CLANG_THIN=y`) sur les deux variantes.
- Annulation des changements expérimentaux `memcpy.S`, `INIT_STACK_ALL_ZERO` et `-O3` F2FS/ZSTD ayant causé des boucles de démarrage; `CONFIG_INIT_STACK_NONE=y` est conservé.
- Bannière de fin de `compile.sh` orientée vers BakaSU WebUI.

BakaSU WebUI (`v7.2` à `v7.7`) :
- Installation CLI Termux supprimée; tout passe par `e404_cli`.
- Gel lors du passage de `lz4` à `zstd 1.5.7` corrigé : vérifie l'usage (`<= 256 Mo` en direct, `<= 512 Mo` avec `--boot`) et `MemAvailable >= utilisé + 1024 Mo`, encadre `swapoff` par `timeout 12`, conserve la priorité `-p`, revient en arrière en cas d'erreur et met `ZRAM_ALGO` en attente pour le prochain boot si occupé (code `2`).
- Verrou anti double appui `zramBusy`, timeout `22000 ms`, badge `lz4 -> zstd (reboot)` et maintien de la file lors de la sauvegarde auto.
- Refonte de `style.css` en verre liquide (sombre/clair), `backdrop-filter` limité à l'en-tête et au toast, grille 2 colonnes CPU/GPU dès `520px`, cibles tactiles `>= 44px` et `prefers-reduced-motion: reduce`.
- Ajout de `safeGetStorage`/`safeSetStorage`, watchdog de 10 s, pause pendant les tests, nettoyage sur `error`/`unhandledrejection`/`pagehide` et correction des doublons dans les graphiques.
- Relevé fixé à `2000 ms` (`2 s`) sur 30 points (`60 s`), textes revus et ajout de `tr`, `vi`, `de`, `fr` (12 langues, `226` clés chacune) plus les README traduits dans `docs/`.

## Spécifications clés et notes

- Base : Linux `4.14.356` (`4.19.404R`; Paramètres affiche `6.18.404R`), Neutron Clang `24.0.0` + LLD + ThinLTO.
- Mémoire/stockage : MGLRU (`0x0001` sur ce portage arm64 4.14), Simple LMK, LZ4 par défaut + `zstd 1.5.7`, `page_cluster = 0`, `swappiness = 100`, UFS 3.1 WriteBooster, EROFS HIPRI et compression F2FS.
- CPU/GPU et charge : CASS, `UCLAMP`, FAS (`2`), AdrenoBoost `2`, `force_fast_charge = 1` (`FCC 7A`), QC3.5, USB-PD jusqu'à `12V / 3A`, profils batterie `5160`/`6000`/`6500 mAh`.
- Réseau et Root : BBRv3, `fq_codel` + `sch_cake`, `wakeup.c` d'origine, ReSukiSU / BakaSU `v1.0.0-7-gfa2d5e6d` (`35348`) et SuSFS `v2.4.0` (**BRENE `v0.0.79+`** ou `susfs4ksu-module`).
- La référence complète des commandes `scripts/e404`, `sysfs` et options de démarrage figure dans le [README anglais](../README.md).

## Preuve (capture R3 précédente)

<div align="center">
  <img src="../media/bakasu_susfs_proof.png" alt="BakaSU + SuSFS" width="360" />
</div>

## Compiler depuis les sources

```bash
git clone https://github.com/fakfekrill-glitch/xiaomi_sm8150_kernel_e404_modified -b main-susfs kernel
cd kernel
./compile.sh sus vaybpf neutron   # BPF
./compile.sh sus vayu neutron     # Non-BPF
```

Mainteneur : Dalu Raziq Hidayatullah ([@fakfekrill-glitch](https://github.com/fakfekrill-glitch)) | Telegram [@PushyAja](https://t.me/PushyAja) | Licence : [GPL-2.0](../COPYING).
