<p align="center">
  <img src="../media/e404_banner.jpg" alt="E404 Kernel POCO X3 Pro vayu" width="100%" />
</p>

# E404 自定义内核（POCO X3 Pro `vayu`）

语言：[English](../README.md) | [Bahasa Indonesia](README.id.md) | [Bahasa Melayu](README.ms.md) | **中文** | [日本語](README.ja.md) | [Русский](README.ru.md) | [Español](README.es.md) | [Português](README.pt.md) | [Türkçe](README.tr.md) | [Tiếng Việt](README.vi.md) | [Deutsch](README.de.md) | [Français](README.fr.md)

适用于 POCO X3 Pro（`vayu`，骁龙 860 / `SM8150-AC`）的 Linux `4.14.356` 自定义内核（显示 `4.19.404R`）。集成 ReSukiSU / BakaSU（`v1.0.0-7-gfa2d5e6d`，版本代码 `35348`）、SuSFS `v2.4.0`（支持 BRENE `v0.0.79+` 或 `susfs4ksu-module`）、MGLRU、FAS、`process_madvise`（syscall `440`）、`CONFIG_ZRAM_MULTI_COMP`、F2FS ATGC、UFS 3.1 WriteBooster、TCP BBRv3（`fq_codel`、`cake`）、7A / 33W+ 快充修复以及 BakaSU WebUI `v8.0` 模块。

## 文件选择

仅支持 POCO X3 Pro（`vayu`），`AnyKernel3` 会检查 `device.name1=vayu` 并拒绝其他代号。

| 文件 | 适用系统 | 说明 |
|---|---|---|
| `RE404-VAYU-ResukiSU-SuSFS-BPF.zip` | Android 15、16、17+ AOSP（已在 crDroid 12.13 / Android 16 验证） | 启用 `CONFIG_ANDROID_16_BPF=y`。 |
| `RE404-VAYU-ResukiSU-SuSFS-NON-BPF.zip` | Android 12、13、14 AOSP、MIUI 12.5/13/14 与 HyperOS | 兼容标准 `netd`。 |
| `E404-Kernel-Module-WebUI.zip` | BakaSU / KernelSU Manager（`v8.0`） | 独立 `e404_cli` WebUI 模块，含 `service.sh`、内部 `/system/bin/e404` 和 `updateJson`。 |

两个内核 ZIP 的 `tools/` 目录已内置 WebUI `v8.0`。如果 recovery 无法解密 `/data`，或只需更新 WebUI，可在管理器中单独刷入 `E404-Kernel-Module-WebUI.zip`。

## 刷入步骤（`vayu`）

1. 确认代号为 `vayu`，已解锁 Bootloader 并安装 OrangeFox 或 TWRP，电量保持 30% 以上。
2. 关机后按住音量上 + 电源键进入 recovery，解密 `/data` 并备份 Boot。
3. 刷入与 ROM 匹配的内核 ZIP，等待出现 `[done] E404 Kernel flash complete.`，不要清除 `data` 或 `system`。
4. 重启后打开 BakaSU / ReSukiSU Manager，在模块页打开 `E404 Kernel Control & WebUI`（`v8.0`）的 WebUI。
5. BRENE `v0.0.79+` 与 `susfs4ksu-module` 仅选其一安装；使用 BRENE 时关闭 BakaSU 内置 SuSFS 开关以免冲突。BRENE 逐步设置表见 [README.md](../README.md#step-by-step-brene-v0079-setup-instead-of-bakasu-built-in)。

## 控制面板（BakaSU WebUI `v8.0`）

`module.prop` 已加入 `updateJson`（`module_update.json`），BakaSU 管理器可直接提示模块更新。若用户在旧内核（例如 `R7.x` 或非 E404）上把 WebUI 更新到 `v8.0`，WebUI 会检测实际 `sysfs` 节点：
- 顶部显示警告横幅，列出当前内核不可用的选项并提供跳转更新页的按钮。
- 仅禁用缺失的控件（如 `R7.x` 上禁用 `ZRAM Recomp` 和 `F2FS ATGC`），现有功能保持可用。
- 自动调整标题标记（`<R8` / `R8`），并在更新页提醒内核与模块版本不一致。

6 个标签页涵盖概览（CPU/GPU/RAM/电池监控、配置、频率、FAS、ZRAM 二次压缩）、网络（BBRv3、`fq_codel`/`cake`/`fq`）、电源（7A 快充、暂停充电、充电上限、WriteBooster、I/O、F2FS ATGC、默认 `5160 mAh` 电池配置、备份/恢复）、显示（HBM、DT2W、震动 `vmax_mv`、KCAL、检查、导出日志、高级选项）、性能测试与更新（静态 `update.json` + GitHub API 回退）。`v8.0` 采用圆角横幅顶栏（`scripts/webui/banner.jpg`，`1120x630`）、2x2 快捷操作网格、底部液态玻璃导航栏（共 `2` 处 `backdrop-filter`）、暖炭黑樱粉暗色与玫瑰浅色主题，以及 12 种语言的精简标签（每种 `285` 条）。

## 更新日志（`R8.0-SuSFS-v2.4.0`）

- 移植 `process_madvise`（syscall `440`）、`CONFIG_ZRAM_MULTI_COMP=y` 和 F2FS ATGC（默认开启）。
- 默认电池配置改为 `0`（`5160 mAh`），并在 `qpnp-fg-gen4.c` 中将 SOC 上限限制在 `100%`。
- 修复 `KernelSU/kernel/selinux/sepolicy.c` 的 `flex_array` 分支缺少 `susfs_add_sus_type()` 的问题，并扩展 `security/selinux/hooks.c` 中 `handle_selinux_setprocattr()` 覆盖全部 `attr` 写入；Duck Detector 下 `ksu` 与 `ksu_file` 均已被 `app_zygote` 拒绝。
- 不添加唤醒锁拦截，避免通知延迟。
- 清理 `compile.sh`、`AnyKernel3/banner`、`AnyKernel3/anykernel.sh` 和 `scripts/e404` 中的 ASCII 横幅，仅显示 `E404`；所有 README 顶部改用 `media/e404_banner.jpg`（`1600x900`）横幅图。
- WebUI `v8.0` 重构为横幅顶栏 + 底部液态玻璃导航、2x2 快捷操作、樱粉暗色 / 玫瑰浅色主题、纵向提交时间轴、单行 4 列 `page-cluster`、12 语言精简标签，并优化滚动与切换卡顿（`blur(8px) saturate(135%)`、`translate3d`、`contain: layout paint style`、`chartCache`、`lastCompatKey`）。
- WebUI `v8.0` 新增 `bgblock`、`io`、`vib`、`fastune`、`pausechg`、`zram_recomp`、`f2fs_atgc`、配置备份/恢复、旧内核自动检测、`module_update.json` 以及 GitHub Actions 工作流。
- 修复 `R8.0` 误报旧内核的问题：KCAL 路径改为 `/sys/module/msm_drm/parameters`（回退 `msm_kcal_compat`），增加 `qti_haptics/parameters/vmax_mv_override` 回退（值为 `0` 显示 `Auto`），并将硬件/ROM 可选节点与核心版本检测分离。
- WebUI `v8.2` 将 BakaSU 更新弹窗指向 `module_changelog.md`，新增 `banner.mp4` 手动暂停按钮、电池温度提醒（`40.0 C` / `43.0 C`）、`SecCtl` 检查、自适应轮询、`e404_boot.conf` `0600` 权限、`apply_ksu_susfs_patch.sh` 与 CI `detect-changes` 过滤（`289` 键）。
- WebUI `v8.1` 新增静音循环视频横幅（`scripts/webui/banner.mp4`，`806 KB`，`960x540`，`24fps`，`7.5s`，`banner.jpg` 作为静态回退，自动暂停及 `prefers-reduced-motion` 支持）和 BakaSU 热安装（`MODULE_HOT_INSTALL_REQUEST=true`、`skip_mount`、`versionCode=81`、标签 `WebUI-v8.1`），更新无需重启；已在 `R8.0` 上的用户只需更新 `E404-Kernel-Module-WebUI.zip`。
- 两个内核 ZIP 从 `31.85 MB` 精简至 `15.82 MB`（`-50.3%`）：移除重复的 `*-Image`/`*-dtb`，打包时排除 `vayu` 未使用的 5 个 AnyKernel3 二进制文件。

完整历史、命令表、sysfs 与编译说明请查看 [README.md](../README.md)。

维护者：Dalu Raziq Hidayatullah（[@fakfekrill-glitch](https://github.com/fakfekrill-glitch)） | 许可 [GPL-2.0](../COPYING)
