<p align="center">
  <img src="../media/e404_banner.jpg" alt="E404 Kernel POCO X3 Pro vayu" width="100%" />
</p>

# E404 カスタムカーネル（POCO X3 Pro `vayu`）

言語：[English](../README.md) | [Bahasa Indonesia](README.id.md) | [Bahasa Melayu](README.ms.md) | [中文](README.zh.md) | **日本語** | [Русский](README.ru.md) | [Español](README.es.md) | [Português](README.pt.md) | [Türkçe](README.tr.md) | [Tiếng Việt](README.vi.md) | [Deutsch](README.de.md) | [Français](README.fr.md)

POCO X3 Pro（`vayu`、Snapdragon 860 / `SM8150-AC`）向け Linux `4.14.356` カスタムカーネル（表記 `4.19.404R`）。ReSukiSU / BakaSU（`v1.0.0-7-gfa2d5e6d`、コード `35348`）、SuSFS `v2.4.0`（BRENE `v0.0.79+` または `susfs4ksu-module` 対応）、MGLRU、FAS、`process_madvise`（syscall `440`）、`CONFIG_ZRAM_MULTI_COMP`、F2FS ATGC、UFS 3.1 WriteBooster、TCP BBRv3（`fq_codel`、`cake`）、7A / 33W+ 充電修正、BakaSU WebUI `v8.0` を同梱します。

## 導入ファイルの選び方

対応機種は POCO X3 Pro（`vayu`）のみです。`AnyKernel3` は `device.name1=vayu` を検証し、他コードネームを拒否します。

| ファイル | 対象 ROM | 備考 |
|---|---|---|
| `RE404-VAYU-ResukiSU-SuSFS-BPF.zip` | Android 15/16/17+ AOSP（crDroid 12.13 / Android 16 で検証） | `CONFIG_ANDROID_16_BPF=y` 有効。 |
| `RE404-VAYU-ResukiSU-SuSFS-NON-BPF.zip` | Android 12/13/14 AOSP、MIUI 12.5/13/14、HyperOS | 標準 `netd` 互換。 |
| `E404-Kernel-Module-WebUI.zip` | BakaSU / KernelSU Manager（`v8.0`） | `service.sh`、内部 `/system/bin/e404`、`updateJson` 付きの単体モジュール。 |

両カーネル ZIP に WebUI `v8.0` が同梱されています。`/data` が暗号化されていた場合や WebUI 単体更新時は `E404-Kernel-Module-WebUI.zip` をマネージャーで導入してください。

## 導入手順（`vayu`）

1. コードネームが `vayu`、BL アンロック済み、OrangeFox/TWRP 導入済み、バッテリー残量 30% 以上を確認します。
2. 電源オフから音量上 + 電源で recovery に入り、`/data` を復号して Boot をバックアップします。
3. ROM に合う ZIP を導入し、`[done] E404 Kernel flash complete.` を確認してから再起動します（`data`/`system` のワイプ不要）。
4. BakaSU / ReSukiSU Manager の Modules タブから `E404 Kernel Control & WebUI`（`v8.0`）の WebUI を開きます。
5. BRENE `v0.0.79+` と `susfs4ksu-module` は併用せず、片方のみ有効にしてください（BRENE 使用時は BakaSU 内蔵 SuSFS 管理をオフ）。BRENE の項目別設定手順は [README.md](../README.md#step-by-step-brene-v0079-setup-instead-of-bakasu-built-in) を参照してください。

## コントロールパネル（BakaSU WebUI `v8.0`）

`module.prop` に `updateJson`（`module_update.json`）を追加し、BakaSU 側の更新ボタンに対応しました。古いカーネル（`R7.x` や非 E404）のまま WebUI だけ `v8.0` に更新した場合、実際の `sysfs` ノードを検証して自動対応します。
- 非対応項目の一覧と Updates タブへのボタン付き警告バナーを表示します。
- 欠けている項目の操作のみ無効化し（例: `R7.x` の `ZRAM Recomp` と `F2FS ATGC`）、既存の機能はそのまま使えます。
- ヘッダータグ（`<R8` / `R8`）を切り替え、Updates タブでバージョン不一致を通知します。

6 タブ構成で、概要、ネットワーク、電源（初期値 `5160 mAh`、I/O、F2FS ATGC、充電一時停止、設定バックアップ/復元）、表示（HBM、DT2W、振動 `vmax_mv`、KCAL、診断、高度な設定）、ベンチマーク、更新（静的 `update.json` + GitHub API フォールバック）を扱います。`v8.0` はバナー背景の角丸ヒーロー（`scripts/webui/banner.jpg`、`1120x630`）、2x2 クイック操作、下部リキッドグラスナビ（`backdrop-filter` 合計 `2` 箇所）、チャコール+サクラマゼンタ暗色/ローズアラバスター明色テーマ、12 言語（各 `285` キー）の短縮ラベルを採用しています。

## 更新内容（`R8.0-SuSFS-v2.4.0`）

- `process_madvise`（syscall `440`）、`CONFIG_ZRAM_MULTI_COMP=y`、F2FS ATGC を実装。
- 電池プロファイル既定値を `0`（`5160 mAh`）へ修正し、`qpnp-fg-gen4.c` の SOC 表示上限を `100%` に制限。
- `KernelSU/kernel/selinux/sepolicy.c` の `flex_array` 分岐に `susfs_add_sus_type()` を追加し、`security/selinux/hooks.c` の `handle_selinux_setprocattr()` で全 `attr` 書き込みを保護。Duck Detector 上で `ksu` と `ksu_file` が `app_zygote` により拒否されることを確認。
- 通知遅延を防ぐため wakelock blocker は未導入。
- `compile.sh`、`AnyKernel3/banner`、`AnyKernel3/anykernel.sh`、`scripts/e404` の ASCII バナーを `E404` のみに統一し、全 README 上部を `media/e404_banner.jpg`（`1600x900`）に差し替え。
- WebUI `v8.0` の UI を刷新（バナーヒーロー、下部グラスナビ、2x2 操作、サクラマゼンタ暗色/ローズ明色、縦タイムライン、`page-cluster` 4 列、12 言語短縮ラベル）し、描画負荷を削減（`blur(8px) saturate(135%)`、`translate3d`、`contain: layout paint style`、`chartCache`、`lastCompatKey`）。
- WebUI `v8.0` と GitHub Actions ビルド設定を追加。
- `R8.0` で旧カーネル警告が誤表示される不具合を修正（KCAL パスを `/sys/module/msm_drm/parameters` へ変更、`qti_haptics/parameters/vmax_mv_override` フォールバック追加、任意ノードと必須判定を分離）。
- WebUI `v8.2` では BakaSU 更新表示を `module_changelog.md` に変更し、`banner.mp4` の手動停止ボタン、電池温度警告（`40.0 C` / `43.0 C`）、`SecCtl` チェック、適応型ポーリング、`e404_boot.conf` の `0600` 化、`apply_ksu_susfs_patch.sh`、CI の `detect-changes` を追加（`289` キー）。
- WebUI `v8.1` で無音ループ動画バナー（`scripts/webui/banner.mp4`、`806 KB`、`960x540`、`24fps`、`7.5s`、`banner.jpg` フォールバック、自動一時停止と `prefers-reduced-motion` 対応）と BakaSU ホットインストール（`MODULE_HOT_INSTALL_REQUEST=true`、`skip_mount`、`versionCode=81`、タグ `WebUI-v8.1`）に対応し、再起動不要で更新できます。`R8.0` 導入済みならモジュール更新のみです。
- 重複 `*-Image`/`*-dtb` の削除と `vayu` 未使用の AnyKernel3 バイナリ 5 本の除外により、両カーネル ZIP を `31.85 MB` から `15.82 MB`（`-50.3%`）へ縮小。

詳細履歴・sysfs・ビルド方法は [README.md](../README.md) を参照してください。

メンテナー: Dalu Raziq Hidayatullah ([@fakfekrill-glitch](https://github.com/fakfekrill-glitch)) | ライセンス [GPL-2.0](../COPYING)
