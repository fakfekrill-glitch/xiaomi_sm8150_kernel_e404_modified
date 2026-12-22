# POCO X3 Pro (`vayu`) 用 E404 カスタムカーネル

言語: [English](../README.md) | [Bahasa Indonesia](README.id.md) | [Bahasa Melayu](README.ms.md) | [中文](README.zh.md) | **日本語** | [Русский](README.ru.md) | [Español](README.es.md) | [Português](README.pt.md) | [Türkçe](README.tr.md) | [Tiếng Việt](README.vi.md) | [Deutsch](README.de.md) | [Français](README.fr.md)

POCO X3 Pro (`vayu`、Snapdragon 860 / `SM8150-AC`) 向け Linux `4.14.356` カスタムカーネル（表記 `4.19.404R`）。ReSukiSU / BakaSU (`v1.0.0-7-gfa2d5e6d`、コード `35348`)、SuSFS `v2.4.0`（**BRENE `v0.0.79+`** または `susfs4ksu-module` 対応）、MGLRU、Frame Aware Scaling (FAS)、UFS 3.1 WriteBooster、TCP BBRv3（既定 `fq_codel`、`cake` 内蔵）、F2FS 圧縮、QC3.5 / USB-PD 修正入り 7A / 33W+ 充電、および `v7.9` BakaSU WebUI モジュールを含みます。

## 書き込むファイル

POCO X3 Pro (`vayu`) 専用です。`AnyKernel3` は `device.name1=vayu` のみを許可します。

| ファイル | 対象 ROM | 備考 |
|---|---|---|
| `RE404-VAYU-ResukiSU-SuSFS-BPF.zip` | Android 15・16・17+ AOSP（crDroid 12.13 / Android 16 で確認） | `CONFIG_ANDROID_16_BPF=y` を有効化（`NetBpfLoad`・offload・テザリング）。 |
| `RE404-VAYU-ResukiSU-SuSFS-NON-BPF.zip` | Android 12・13・14 AOSP、MIUI 12.5/13/14、HyperOS | Android 15/16+ BPF 変更なしの標準 `netd` 互換。 |
| `E404-Kernel-Module-WebUI.zip` | BakaSU / KernelSU Manager (`v7.9`) | `service.sh` と内部 `/system/bin/e404` を備えた単体 `e404_cli` WebUI モジュール。 |

両カーネル ZIP の `tools/` には `v7.9` WebUI モジュールが同梱されており、リカバリで `/data` を復号していれば自動導入されます。暗号化状態だった場合や WebUI のみ更新する場合は `E404-Kernel-Module-WebUI.zip` をマネージャーで導入してください。

## 導入手順（POCO X3 Pro `vayu`）

1. 端末コードネームが `vayu` であり、ブートローダー解除とカスタムリカバリ（OrangeFox / TWRP）導入済みであることを確認します。
2. **音量上 + 電源**でリカバリを起動し、必要なら PIN を入れて `/data` を復号します。
3. **Backup** で現行 `boot`（任意で `dtbo`）をバックアップします。
4. ROM に一致するカーネル ZIP（Android 15-17+ AOSP は `BPF`、Android 12-14/MIUI/HyperOS は `NON-BPF`）を書き込みます。`data` や `system` は消去しません。
5. 再起動後、必要なら BakaSU / ReSukiSU Manager を導入します。
6. `E404 Kernel Control & WebUI` (`v7.9`) の **WebUI** を開きます。見当たらなければ `E404-Kernel-Module-WebUI.zip` を入れて一度再起動します。
7. 画面タブの **チェック実行** で状態を確認します（不具合調査には **ログ出力** が `Download/` へ保存します）。

BRENE または `susfs4ksu-module`（任意）:
カーネル内蔵の **SuSFS `v2.4.0`** は **BRENE `v0.0.79+`** と **`susfs4ksu-module`** のどちらか一方と組み合わせて使えます（併用不可）。`susfs4ksu-module` から BRENE へ切り替える際は、旧モジュール削除→再起動→BRENE `v0.0.79+` 導入→再起動の順で行います（カーネル再書き込み不要）。

## コントロールパネル（BakaSU WebUI `v7.9`）

Termux CLI の導入とフォールバック経路を廃止し、設定はすべて `e404_cli` WebUI モジュールへ統一しました。`/data/adb/modules/e404_cli/system/bin/e404` は WebUI と `service.sh` から呼ばれる内部 root バックエンドです（`E404_NO_SU=1`）。

6 タブ構成:
- 概要: CPU/GPU/RAM/電池グラフ、プロファイル（`battery`/`balanced`/`performance`）、クラスタ別 CPU (`0`/`4`/`7`)・GPU 周波数上限、FAS、Novatek ゲームタッチ、メモリ & ZRAM（`lz4`/`zstd 1.5.7`/`lzo-rle`、`swappiness`、`page-cluster`、MGLRU `min_ttl_ms`、`mm_stat` 圧縮率と実 RAM 表示）。
- 通信: TCP 輻輳制御（`bbr`/BBRv3、`bbrplus`、`westwood`、`reno`）、qdisc（`fq_codel`、`cake`、`fq`）、機内モードなしの qdisc 再適用。
- 電源: 7A 急速充電、充電停止上限（`50`-`100%`）、UFS 3.1 WriteBooster、電池プロファイル（`5160`/`6000`/`6500 mAh`）と手動 `batt_capacity_mah`（`0` で自動）、`/data/adb/e404_boot.conf` 起動時適用（初期値 `performance`）。
- 画面: HBM、DT2W、KCAL RGB/HSIC 調整、カーネルチェック、ログ出力、既定閉の高度な設定（`kgsl_skip_zeroing`、`file_sync`）。
- 計測: WebView 上の CPU/GPU スロットリングテスト。
- 更新: GitHub リリースノートと `main-susfs` の最新コミット表示。

ダーク/ライトテーマ、12 言語（`en`, `id`, `ms`, `zh`, `ja`, `ru`, `es`, `pt`, `tr`, `vi`, `de`, `fr`、各 `245` キー）、非ブロッキング実行、`hbm_mode = 2` 正規化に対応。

## 更新履歴

### `R7.2-SuSFS-v2.4.0`（最新）
- `KernelSU` サブモジュールを BakaSU **`v1.0.0-7-gfa2d5e6d`** (`35348`) へ更新し、`security/selinux/hooks.c`（`243`/`1487` 行）の `inode_doinit_with_dentry` から `static` を除去。
- 内蔵 SuSFS `v2.4.0` 上での **BRENE `v0.0.79+`** および `susfs4ksu-module` 動作を確認。
- `AnyKernel3/anykernel.sh`・`scripts/e404`・全 README の対応対象を `vayu` のみに限定。
- WebUI `v7.8`: WriteBooster hex/idle 処理修正、`e404_boot.conf` のゼロ fork 読み込み、非表示時の `ip`/`tc` 省略、`byId()` キャッシュ、`requestAnimationFrame`。
- WebUI `v7.9`: 電池プロファイル・`batt_capacity_mah`、`mm_stat` ZRAM 圧縮比/実 RAM 表示、ログ出力 (`e404 export_diag`)、既定閉の高度な設定 (`kgsl_skip_zeroing`/`file_sync`)、非ブロッキング `cmdChain` (`statePatch` + `scheduleTelemetrySync(80)`)、`staticLists` キャッシュ、`content-visibility: auto`。

### `R7.1-SuSFS-v2.4.0` (`52b322bdf`)

カーネルと defconfig（`vayu-bpf_defconfig`, `vayu_defconfig`）:
- 旧 SQ I/O フォールバックを `cfq` から `noop` に変更（`CONFIG_IOSCHED_NOOP=y`、`CONFIG_DEFAULT_NOOP=y`、`block/Kconfig.iosched` に `select IOSCHED_NOOP`、`CFQ` 無効化）。UFS は引き続き `blk-mq`。
- `block/elevator.c` (`elevator_init`) に NULL ガードを追加。
- `CONFIG_SND_HRTIMER=y`、`CONFIG_HID_BATTERY_STRENGTH=y`、`CONFIG_USB_UAS=y`、`CONFIG_USB_NET_RNDIS_HOST=y` を有効化し、`CONFIG_DRM_MSM_REGISTER_LOGGING` を無効化。
- `vayu_defconfig` (Non-BPF) に `CONFIG_USERFAULTFD=y` と `CONFIG_KALLSYMS_BASE_RELATIVE=y` を同期。両構成とも ThinLTO (`CONFIG_LTO_CLANG_THIN=y`) を維持。
- 検証でブートループを起こした実験的な `memcpy.S`・`INIT_STACK_ALL_ZERO`・F2FS/ZSTD `-O3` を取り消し、`CONFIG_INIT_STACK_NONE=y` に戻しました。
- `compile.sh` 完了表示を BakaSU WebUI 案内に更新。

BakaSU WebUI（`v7.2` から `v7.7`）:
- Termux CLI 導入を削除し、`e404_cli` モジュールに一本化。
- `lz4` から `zstd 1.5.7` への切替フリーズを修正。使用量（対話時 `<= 256 MB`、`--boot` 時 `<= 512 MB`）と `MemAvailable >= 使用量 + 1024 MB` を検査し、`swapoff` に `timeout 12` と `-p` 優先度保持・失敗時ロールバック・次回起動待ち `ZRAM_ALGO` 保存（終了コード `2`）を追加。
- `zramBusy` 二重押し抑止、`22000 ms` タイムアウト、`lz4 -> zstd (reboot)` 表示、自動保存時の予約維持を実装。
- `style.css` を液状ガラス調（ダーク/ライト）へ刷新。`backdrop-filter` はヘッダーとトーストの 2 箇所に限定し、`>= 520px` で CPU/GPU を 2 列配置、最小タップ領域 `44px`、`prefers-reduced-motion: reduce` に対応。
- `safeGetStorage`/`safeSetStorage`、10 秒 poll ウォッチドッグ、計測中 poll 停止、`error`/`unhandledrejection`/`pagehide` 後始末、切替時のグラフ重複記録を修正。
- 取得間隔を `2000 ms`（2 秒）・30 点（60 秒窓）に変更し、全言語の文言を実態へ整合。
- `tr`・`vi`・`de`・`fr` を追加（計 12 言語、各 `226` キー）。`docs/` に 12 言語版 README を追加。

## 主な仕様と注意点

- ベース: Linux `4.14.356`（表記 `4.19.404R`、設定アプリは `6.18.404R`）、Neutron Clang `24.0.0` + LLD + ThinLTO。
- メモリ・ストレージ: MGLRU（4.14 arm64 移植のため `0x0001` 表示）、Simple LMK、既定 LZ4 + `zstd 1.5.7`、`page_cluster = 0`、`swappiness = 100`、UFS 3.1 WriteBooster、EROFS HIPRI、F2FS 圧縮。
- 性能・充電: CASS、`UCLAMP`、FAS（既定 `2`）、AdrenoBoost `2`、`force_fast_charge = 1`（`FCC 7A`）、QC3.5、USB-PD 最大 `12V / 3A`、`5160`/`6000`/`6500 mAh` 電池プロファイル。
- 通信・Root: 既定 BBRv3、`fq_codel` と `sch_cake`、`wakeup.c` は純正維持、ReSukiSU / BakaSU `v1.0.0-7-gfa2d5e6d` (`35348`) と SuSFS `v2.4.0`（**BRENE `v0.0.79+`** / `susfs4ksu-module` 対応）。
- `scripts/e404`・`sysfs`・起動引数の詳細は [英語 README](../README.md) を参照してください。

## 動作証跡（以前の R3）

<div align="center">
  <img src="../media/bakasu_susfs_proof.png" alt="BakaSU + SuSFS" width="360" />
</div>

## ビルド方法

```bash
git clone https://github.com/fakfekrill-glitch/xiaomi_sm8150_kernel_e404_modified -b main-susfs kernel
cd kernel
./compile.sh sus vaybpf neutron   # BPF
./compile.sh sus vayu neutron     # Non-BPF
```

メンテナー: Dalu Raziq Hidayatullah ([@fakfekrill-glitch](https://github.com/fakfekrill-glitch)) | Telegram [@PushyAja](https://t.me/PushyAja) | ライセンス: [GPL-2.0](../COPYING)。
