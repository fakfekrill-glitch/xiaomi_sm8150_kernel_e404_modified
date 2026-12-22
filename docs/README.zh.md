# E404 定制内核（POCO X3 Pro `vayu`）

语言: [English](../README.md) | [Bahasa Indonesia](README.id.md) | [Bahasa Melayu](README.ms.md) | **中文** | [日本語](README.ja.md) | [Русский](README.ru.md) | [Español](README.es.md) | [Português](README.pt.md) | [Türkçe](README.tr.md) | [Tiếng Việt](README.vi.md) | [Deutsch](README.de.md) | [Français](README.fr.md)

面向 POCO X3 Pro（`vayu`，高通骁龙 860 / `SM8150-AC`）的 Linux `4.14.356` 定制内核（`uname -r` 报告 `4.19.404R`）。集成 ReSukiSU / BakaSU (`v1.0.0-7-gfa2d5e6d`，版本代码 `35348`)、SuSFS `v2.4.0`（支持 **BRENE `v0.0.79+`** 或 `susfs4ksu-module`）、Multi-Gen LRU (MGLRU)、Frame Aware Scaling (FAS)、UFS 3.1 WriteBooster、TCP BBRv3（默认 `fq_codel`，内置 `cake`）、F2FS 透明压缩、7A / 33W+ 充电及 QC3.5 / USB-PD 修复，以及 `v7.9` BakaSU WebUI 控制模块。

## 刷入哪个文件

仅支持 POCO X3 Pro (`vayu`)，`AnyKernel3` 限定 `device.name1=vayu` 并拒绝其他机型代号。

| 文件 | 适用 ROM | 说明 |
|---|---|---|
| `RE404-VAYU-ResukiSU-SuSFS-BPF.zip` | Android 15、16、17+ AOSP（已在 crDroid 12.13 / Android 16 验证） | 启用 `CONFIG_ANDROID_16_BPF=y`，适配 `NetBpfLoad`、offload 和热点共享。 |
| `RE404-VAYU-ResukiSU-SuSFS-NON-BPF.zip` | Android 12、13、14 AOSP、MIUI 12.5/13/14、HyperOS | 保持标准 `netd` 兼容性，不含 Android 15/16+ BPF 改动。 |
| `E404-Kernel-Module-WebUI.zip` | BakaSU / KernelSU 管理器 (`v7.9`) | 独立的 `e404_cli` WebUI 模块，含 `service.sh` 与内置 `/system/bin/e404` 后端。 |

两个内核 zip 的 `tools/` 已打包 `v7.9` WebUI 模块，刷入时若 `/data` 已解密会自动安装到 `/data/adb/modules/e404_cli`。若 Recovery 中 `/data` 未解密或只想更新 WebUI，请在管理器内单独刷入 `E404-Kernel-Module-WebUI.zip`。

## 分步安装指南（POCO X3 Pro `vayu`）

1. 确认设备代号为 `vayu`，已解锁 Bootloader 并刷入第三方 Recovery（OrangeFox 或 TWRP）。
2. 关机后按住 **音量上 + 电源键** 进入 Recovery；如需同步安装模块请先输入密码解密 `/data`。
3. 在 **Backup** 中备份当前 `boot` 分区（可选 `dtbo`），方便回退。
4. 在 **Install** 中选择匹配 ROM 的内核 zip（Android 15-17+ AOSP 选 `BPF`，Android 12-14/MIUI/HyperOS 选 `NON-BPF`）。不要清除 `data` 或 `system`。
5. 刷入后点击 **Reboot System**，进入系统并按需安装 BakaSU / ReSukiSU 管理器。
6. 打开 `E404 Kernel Control & WebUI` (`v7.9`) 的 **WebUI**；若未看到模块，请在管理器中刷入 `E404-Kernel-Module-WebUI.zip` 后重启一次。
7. 在“显示”页点击 **运行检查** 核对状态；需要排查问题时可点击 **导出日志** 保存至 `Download/`。

BRENE 与 `susfs4ksu-module`（可选）：
内核内置 **SuSFS `v2.4.0`**，可搭配 **BRENE `v0.0.79+`** 或 **`susfs4ksu-module`**（切勿同时安装）。从 `susfs4ksu-module` 切换到 BRENE 无需重刷内核：先卸载旧模块并重启，再刷入 BRENE `v0.0.79+` 并重启即可。

## 控制面板（BakaSU WebUI `v7.9`）

已移除 Termux CLI 安装和 Termux 路径回退，所有设置集中在 `e404_cli` WebUI 模块中。`/data/adb/modules/e404_cli/system/bin/e404` 仅作为 WebUI 和 `service.sh` 调用的内部 root 后端（`E404_NO_SU=1`）。

6 个标签页：
- 概览：CPU、GPU、内存和电池实时曲线，调校档位（`battery`、`balanced`、`performance`），CPU (`0`/`4`/`7`) 与 GPU 频率上下限，FAS、Novatek 游戏触控，以及内存与 ZRAM 设置（`lz4`、`zstd 1.5.7`、`lzo-rle`、`swappiness`、`page-cluster`、MGLRU `min_ttl_ms`）及 `mm_stat` 实时压缩比与物理内存占用。
- 网络：TCP 拥塞控制（`bbr` / BBRv3、`bbrplus`、`westwood`、`reno`）、队列算法（`fq_codel`、`cake`、`fq`）与无飞行模式重载 qdisc。
- 电源：强制 7A 快充、充电上限（`50%`-`100%`）、UFS 3.1 WriteBooster、电池配置（`5160`/`6000`/`6500 mAh`）与自定义 `batt_capacity_mah` 覆盖（`0` 恢复学习值），以及 `/data/adb/e404_boot.conf` 开机应用（默认 `performance`）。
- 显示：HBM 高亮度、双击亮屏（`dt2w`）、KCAL RGB 与 HSIC 调节、内核检查、导出日志，以及默认折叠的高级内核选项（`kgsl_skip_zeroing`、`file_sync`）。
- 跑分：WebView 内 CPU 与 GPU 降频测试及实时图表。
- 更新：读取 GitHub Releases 与 `main-susfs` 最近提交。

支持深浅主题、12 种语言（`en`、`id`、`ms`、`zh`、`ja`、`ru`、`es`、`pt`、`tr`、`vi`、`de`、`fr`，每语种 `245` 条）、非阻塞命令调度和 `hbm_mode = 2` 归一化。

## 更新日志

### `R7.2-SuSFS-v2.4.0`（当前版本）
- `KernelSU` 子模块更新至 BakaSU **`v1.0.0-7-gfa2d5e6d`** (`35348`)，移除 `security/selinux/hooks.c`（第 `243`、`1487` 行）中 `inode_doinit_with_dentry` 的 `static`，双配置零警告编译通过。
- 确认兼容 **BRENE `v0.0.79+`** 及 `susfs4ksu-module`（内核内置 SuSFS `v2.4.0`）。
- 将 `AnyKernel3/anykernel.sh`、`scripts/e404` 和全部 README 限定为仅支持 `vayu`。
- WebUI `v7.8`：修复 UFS 3.1 WriteBooster 十六进制解析与 idle 状态同步、零 fork 解析 `e404_boot.conf`、隐藏网络页时跳过 `ip`/`tc` 轮询、`byId()` 缓存与 `requestAnimationFrame`。
- WebUI `v7.9`：新增电池配置与实时 `batt_capacity_mah` 覆盖、`mm_stat` ZRAM 压缩比与物理内存显示、导出日志 (`e404 export_diag`)、默认折叠的高级开关面板 (`kgsl_skip_zeroing`、`file_sync`)；改为非阻塞 `cmdChain` (`statePatch` + 合并轮询 `80ms`)、静态按钮列表缓存及 `content-visibility: auto`。

### `R7.1-SuSFS-v2.4.0` (`52b322bdf`)

内核与配置（`vayu-bpf_defconfig`、`vayu_defconfig`）：
- 将旧版 SQ I/O 回退由 `cfq` 切换为 `noop`（`CONFIG_IOSCHED_NOOP=y`、`CONFIG_DEFAULT_NOOP=y`、`block/Kconfig.iosched` 增加 `select IOSCHED_NOOP`，关闭 `CONFIG_IOSCHED_CFQ` 与 `CONFIG_CFQ_GROUP_IOSCHED`）。UFS 继续使用 `blk-mq`（`mq-deadline` 与 `kyber`）。
- 在 `block/elevator.c` (`elevator_init`) 添加 NULL 防护，避免找不到 SQ 调度器时崩机。
- 开启 `CONFIG_SND_HRTIMER=y`、`CONFIG_HID_BATTERY_STRENGTH=y`、`CONFIG_USB_UAS=y`、`CONFIG_USB_NET_RNDIS_HOST=y`，关闭 `CONFIG_DRM_MSM_REGISTER_LOGGING`。
- 为 `vayu_defconfig`（Non-BPF）同步 `CONFIG_USERFAULTFD=y` 和 `CONFIG_KALLSYMS_BASE_RELATIVE=y`，两端保持 ThinLTO (`CONFIG_LTO_CLANG_THIN=y`)。
- 回退了测试中引发重启的 `memcpy.S`、`INIT_STACK_ALL_ZERO` 与 F2FS/ZSTD `-O3` 改动，维持 `CONFIG_INIT_STACK_NONE=y`。
- `compile.sh` 结束提示改为指向 BakaSU WebUI。

BakaSU WebUI（`v7.2` 至 `v7.7`）：
- 移除 Termux CLI 安装逻辑，统一由 `e404_cli` 模块管理。
- 修复 `lz4` 热切换 `zstd 1.5.7` 卡死：检测已用 ZRAM（交互 `<= 256 MB`，开机 `<= 512 MB`）及 `MemAvailable >= 已用 + 1024 MB`，`swapoff` 套用 `timeout 12`，保留 swap 优先级（`-p`），失败自动回滚，繁忙时写入 `ZRAM_ALGO` 留待下次重启（退出码 `2`）。
- `app.js` 新增 `zramBusy` 防连点、`22000 ms` 超时、`lz4 -> zstd (reboot)` 提示以及自动保存时保留排队算法。
- 重构 `style.css` 深色黑曜石 / 浅色液态玻璃视觉，仅顶栏与 Toast 使用 `backdrop-filter`，`>= 520px` 下 CPU/GPU 双栏并排，最小触控尺寸 `44px`，兼容 `prefers-reduced-motion: reduce`。
- 增加 `safeGetStorage`/`safeSetStorage`、10 秒轮询看门狗、跑分期间暂停轮询、`error`/`unhandledrejection`/`pagehide` 清理，修复切页/换主题/换语言时的重复采样点。
- 轮询间隔调整为 `2000 ms`（2 秒），30 个采样点对应近 60 秒曲线，并同步修正界面文案。
- 全语种去冗余润色，新增土耳其语 `tr`、越南语 `vi`、德语 `de`、法语 `fr`（共 12 语种，每语种 `226` 条）。
- 新增 `docs/` 下 12 语种对应 README。

## 核心特性与说明

- 基础：Linux `4.14.356`（报告 `4.19.404R`，系统设置显示 `6.18.404R`），Neutron Clang `24.0.0` + LLD + ThinLTO。
- 内存与存储：MGLRU（4.14 arm64 移植显示 `0x0001` 属正常行为）、Simple LMK、默认 LZ4 并内置 `zstd 1.5.7`、`page_cluster = 0`、`swappiness = 100`、UFS 3.1 WriteBooster、EROFS HIPRI 与 F2FS 压缩。
- 调度与充电：CASS、`UCLAMP`、FAS（默认档位 `2`）、AdrenoBoost `2`、`force_fast_charge = 1`（`7A` 投票，保留 step/Class A/taper）、QC3.5、USB-PD 最高 `12V / 3A` 与 `5160`/`6000`/`6500 mAh` 电池配置。
- 网络与 Root：默认 BBRv3、`fq_codel` 与内置 `sch_cake`；保留原厂 `wakeup.c`；内置 ReSukiSU / BakaSU `v1.0.0-7-gfa2d5e6d` (`35348`) 与 SuSFS `v2.4.0`（支持 **BRENE `v0.0.79+`** 或 `susfs4ksu-module`）。
- 完整 `scripts/e404` 命令表、`sysfs` 节点和启动参数见 [英文 README](../README.md)。

## 实测截图（早期 R3）

<div align="center">
  <img src="../media/bakasu_susfs_proof.png" alt="BakaSU + SuSFS 实测" width="360" />
</div>

## 从源码构建

```bash
git clone https://github.com/fakfekrill-glitch/xiaomi_sm8150_kernel_e404_modified -b main-susfs kernel
cd kernel
./compile.sh sus vaybpf neutron   # BPF 版本
./compile.sh sus vayu neutron     # Non-BPF 版本
```

维护者：Dalu Raziq Hidayatullah ([@fakfekrill-glitch](https://github.com/fakfekrill-glitch)) | Telegram [@PushyAja](https://t.me/PushyAja) | 协议：[GPL-2.0](../COPYING)。
