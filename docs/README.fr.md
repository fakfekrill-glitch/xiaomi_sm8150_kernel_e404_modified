<p align="center">
  <img src="../media/e404_banner.jpg" alt="E404 Kernel POCO X3 Pro vayu" width="100%" />
</p>

# Noyau E404 pour POCO X3 Pro (`vayu`)

Langues : [English](../README.md) | [Bahasa Indonesia](README.id.md) | [Bahasa Melayu](README.ms.md) | [中文](README.zh.md) | [日本語](README.ja.md) | [Русский](README.ru.md) | [Español](README.es.md) | [Português](README.pt.md) | [Türkçe](README.tr.md) | [Tiếng Việt](README.vi.md) | [Deutsch](README.de.md) | **Français**

Noyau Linux `4.14.356` personnalisé (affiché `4.19.404R`) pour POCO X3 Pro (`vayu`, Snapdragon 860 / `SM8150-AC`). Inclut ReSukiSU / BakaSU (`v1.0.0-7-gfa2d5e6d`, code `35348`), SuSFS `v2.4.0` (compatible BRENE `v0.0.79+` ou `susfs4ksu-module`), MGLRU, FAS, `process_madvise` (appel système `440`), `CONFIG_ZRAM_MULTI_COMP`, F2FS ATGC, UFS 3.1 WriteBooster, TCP BBRv3 (`fq_codel`, `cake`), charge 7A / 33W+ et le module BakaSU WebUI `v8.0`.

## Quel fichier flasher

Seul le POCO X3 Pro (`vayu`) est pris en charge. `AnyKernel3` vérifie `device.name1=vayu` et rejette les autres noms de code.

| Fichier | ROM cible | Remarques |
|---|---|---|
| `RE404-VAYU-ResukiSU-SuSFS-BPF.zip` | Android 15, 16 et 17+ AOSP (vérifié sur crDroid 12.13 / Android 16) | Active `CONFIG_ANDROID_16_BPF=y`. |
| `RE404-VAYU-ResukiSU-SuSFS-NON-BPF.zip` | Android 12, 13, 14 AOSP, MIUI 12.5/13/14, HyperOS | Compatibilité `netd` standard. |
| `E404-Kernel-Module-WebUI.zip` | BakaSU / KernelSU Manager (`v8.0`) | Module WebUI `e404_cli` autonome avec `service.sh`, `/system/bin/e404` et `updateJson`. |

Les deux ZIPs noyau embarquent WebUI `v8.0` dans `tools/`. Flashez `E404-Kernel-Module-WebUI.zip` si `/data` est chiffré ou pour mettre à jour uniquement la WebUI.

## Installation (`vayu`)

1. Vérifiez le nom `vayu`, bootloader déverrouillé, OrangeFox/TWRP et au moins 30% de batterie.
2. Démarrez en recovery (Volume Haut + Alimentation), déchiffrez `/data` et sauvegardez Boot.
3. Flashez le ZIP adapté jusqu'à `[done] E404 Kernel flash complete.` (sans effacer `data` ni `system`), puis redémarrez.
4. Dans BakaSU / ReSukiSU Manager, ouvrez Modules -> `E404 Kernel Control & WebUI` (`v8.0`) -> WebUI.
5. Utilisez soit BRENE `v0.0.79+`, soit `susfs4ksu-module`, jamais les deux (avec BRENE, désactivez le gestionnaire SuSFS intégré à BakaSU). Le tableau de réglage BRENE étape par étape se trouve dans [README.md](../README.md#step-by-step-brene-v0079-setup-instead-of-bakasu-built-in).

## Panneau de contrôle (BakaSU WebUI `v8.0`)

`module.prop` inclut désormais `updateJson` (`module_update.json`) pour activer le bouton de mise à jour dans BakaSU. Si la WebUI `v8.0` tourne sur un noyau plus ancien (`R7.x` ou non E404), elle sonde les nœuds `sysfs` réels :
- Affiche une bannière d'alerte listant les commandes indisponibles avec un bouton vers Updates.
- Désactive uniquement les contrôles absents (par exemple `ZRAM Recomp` et `F2FS ATGC` sous `R7.x`).
- Adapte l'étiquette d'en-tête (`<R8` / `R8`) et signale l'écart de version dans Updates.

6 onglets couvrent Overview, Network, Power (profil batterie `5160 mAh` par défaut, I/O, F2FS ATGC, pause de charge, sauvegarde/restauration), Display (HBM, DT2W, vibration `vmax_mv`, KCAL, diagnostics, réglages avancés), Benchmark et Updates (`update.json` statique + secours API GitHub). La `v8.0` adopte un en-tête arrondi avec bannière (`scripts/webui/banner.jpg`, `1120x630`), une grille rapide 2x2, une barre inférieure liquid-glass (`2` surfaces `backdrop-filter`), des thèmes sombre charbon-sakura et clair rose albâtre, ainsi que des libellés courts en 12 langues (`285` clés).

## Nouveautés (`R8.0-SuSFS-v2.4.0`)

- Ajout de `process_madvise` (appel système `440`), `CONFIG_ZRAM_MULTI_COMP=y` et F2FS ATGC.
- Profil batterie par défaut réglé sur `0` (`5160 mAh`) et `soc_scale_msoc` plafonné à `100%` dans `qpnp-fg-gen4.c`.
- Correction de `susfs_add_sus_type()` dans la branche `flex_array` de `KernelSU/kernel/selinux/sepolicy.c` et redirection complète de `handle_selinux_setprocattr()` dans `security/selinux/hooks.c` ; `ksu` et `ksu_file` sont rejetés par `app_zygote`.
- Aucun bloqueur de wakelock afin d'éviter les retards de notifications.
- Bannières ASCII de flash et CLI nettoyées pour afficher uniquement `E404` sans `R6`/`R7`/`R8` ; les README affichent `media/e404_banner.jpg` (`1600x900`).
- Refonte WebUI `v8.0` avec bannière en haut, barre inférieure liquid-glass, grille 2x2, thèmes charbon-sakura et rose albâtre, chronologie de commits verticale, `page-cluster` sur 4 colonnes, libellés courts en 12 langues et optimisations anti-saccades (`blur(8px) saturate(135%)`, `translate3d`, `contain: layout paint style`, `chartCache`, `lastCompatKey`).
- WebUI `v8.0` et workflow GitHub Actions mis à jour.
- Fausse alerte d'ancien noyau corrigée sur `R8.0` : chemin KCAL passé à `/sys/module/msm_drm/parameters` (secours `msm_kcal_compat`), ajout de `qti_haptics/parameters/vmax_mv_override` (`Auto` à `0`) et séparation des nœuds optionnels des vérifications principales.
- WebUI `v8.2` pointe la boîte de mise à jour BakaSU vers `module_changelog.md`, ajoute la pause manuelle pour `banner.mp4`, les alertes de température batterie (`40.0 C` / `43.0 C`), le contrôle `SecCtl`, le polling adaptatif, les droits `0600` sur `e404_boot.conf`, `apply_ksu_susfs_patch.sh` et le filtre CI `detect-changes` (`289` clés).
- WebUI `v8.1` ajoute une bannière vidéo en boucle sans son (`scripts/webui/banner.mp4`, `806 KB`, `960x540`, `24fps`, `7.5s`, secours `banner.jpg`, pause automatique et `prefers-reduced-motion`) ainsi que l'installation à chaud BakaSU sans redémarrage (`MODULE_HOT_INSTALL_REQUEST=true`, `skip_mount`, `versionCode=81`, tag `WebUI-v8.1`). Sous `R8.0`, il suffit de mettre à jour `E404-Kernel-Module-WebUI.zip`.
- Taille des deux ZIPs noyau réduite de `31.85 MB` à `15.82 MB` (`-50.3%`) en supprimant les doublons `*-Image`/`*-dtb` et en excluant 5 binaires AnyKernel3 inutilisés sur `vayu`.

Historique complet, commandes internes, `sysfs` et compilation dans [README.md](../README.md).

Mainteneur : Dalu Raziq Hidayatullah ([@fakfekrill-glitch](https://github.com/fakfekrill-glitch)) | Licence [GPL-2.0](../COPYING)
