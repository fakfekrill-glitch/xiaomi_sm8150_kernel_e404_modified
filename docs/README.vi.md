<p align="center">
  <img src="../media/e404_banner.jpg" alt="E404 Kernel POCO X3 Pro vayu" width="100%" />
</p>

# Kernel E404 cho POCO X3 Pro (`vayu`)

Ngôn ngữ: [English](../README.md) | [Bahasa Indonesia](README.id.md) | [Bahasa Melayu](README.ms.md) | [中文](README.zh.md) | [日本語](README.ja.md) | [Русский](README.ru.md) | [Español](README.es.md) | [Português](README.pt.md) | [Türkçe](README.tr.md) | **Tiếng Việt** | [Deutsch](README.de.md) | [Français](README.fr.md)

Kernel Linux `4.14.356` tùy biến (hiển thị `4.19.404R`) cho POCO X3 Pro (`vayu`, Snapdragon 860 / `SM8150-AC`). Tích hợp ReSukiSU / BakaSU (`v1.0.0-7-gfa2d5e6d`, mã `35348`), SuSFS `v2.4.0` (tương thích BRENE `v0.0.79+` hoặc `susfs4ksu-module`), MGLRU, FAS, `process_madvise` (syscall `440`), `CONFIG_ZRAM_MULTI_COMP`, F2FS ATGC, UFS 3.1 WriteBooster, TCP BBRv3 (`fq_codel`, `cake`), sạc nhanh 7A / 33W+ và module BakaSU WebUI `v8.0`.

## Chọn file để flash

Chỉ hỗ trợ POCO X3 Pro (`vayu`). `AnyKernel3` kiểm tra `device.name1=vayu` và từ chối thiết bị khác.

| File | Dành cho ROM | Ghi chú |
|---|---|---|
| `RE404-VAYU-ResukiSU-SuSFS-BPF.zip` | AOSP Android 15, 16 và 17+ (đã kiểm thử trên crDroid 12.13 / Android 16) | Bật `CONFIG_ANDROID_16_BPF=y`. |
| `RE404-VAYU-ResukiSU-SuSFS-NON-BPF.zip` | AOSP Android 12, 13, 14, MIUI 12.5/13/14, HyperOS | Tương thích `netd` tiêu chuẩn. |
| `E404-Kernel-Module-WebUI.zip` | BakaSU / KernelSU Manager (`v8.0`) | Module WebUI `e404_cli` độc lập kèm `service.sh`, `/system/bin/e404` và `updateJson`. |

Cả hai bản ZIP kernel đều kèm WebUI `v8.0` trong `tools/`. Hãy flash `E404-Kernel-Module-WebUI.zip` nếu `/data` bị mã hóa hoặc khi chỉ cập nhật WebUI.

## Hướng dẫn cài đặt (`vayu`)

1. Kiểm tra mã máy `vayu`, đã mở khóa bootloader, có OrangeFox/TWRP và pin tối thiểu 30%.
2. Vào recovery (Tăng âm lượng + Nguồn), giải mã `/data` và sao lưu Boot.
3. Flash file ZIP tương ứng cho tới khi hiện `[done] E404 Kernel flash complete.` (không xóa `data` hay `system`), sau đó khởi động lại.
4. Mở BakaSU / ReSukiSU Manager, vào Modules -> `E404 Kernel Control & WebUI` (`v8.0`) -> WebUI.
5. Chỉ dùng một trong hai: BRENE `v0.0.79+` hoặc `susfs4ksu-module` (khi dùng BRENE, tắt công tắc SuSFS tích hợp trong BakaSU). Xem bảng thiết lập từng bước cho BRENE tại [README.md](../README.md#step-by-step-brene-v0079-setup-instead-of-bakasu-built-in).

## Bảng điều khiển (BakaSU WebUI `v8.0`)

`module.prop` đã thêm `updateJson` (`module_update.json`) để hiện nút cập nhật trong BakaSU. Nếu cập nhật WebUI lên `v8.0` trên kernel cũ (`R7.x` hoặc không phải E404), giao diện sẽ tự kiểm tra node `sysfs` thực tế:
- Hiện cảnh báo liệt kê các mục không khả dụng kèm nút mở tab Updates.
- Chỉ vô hiệu hóa các mục thiếu trên kernel đang chạy (ví dụ `ZRAM Recomp` và `F2FS ATGC` trên `R7.x`).
- Đổi nhãn tiêu đề (`<R8` / `R8`) và báo lệch phiên bản ở tab Updates.

6 tab gồm Overview, Network, Power (hồ sơ pin mặc định `5160 mAh`, I/O, F2FS ATGC, tạm dừng sạc, sao lưu/khôi phục), Display (HBM, DT2W, rung `vmax_mv`, KCAL, kiểm tra, xuất log, tùy chỉnh nâng cao), Benchmark và Updates (`update.json` tĩnh + dự phòng API GitHub). Bản `v8.0` có hero banner bo góc (`scripts/webui/banner.jpg`, `1120x630`), lưới thao tác nhanh 2x2, thanh điều hướng đáy liquid-glass (`2` bề mặt `backdrop-filter`), giao diện tối than ấm sakura và sáng hồng nhạt, cùng nhãn rút gọn cho 12 ngôn ngữ (`285` khóa).

## Thay đổi chính (`R8.0-SuSFS-v2.4.0`)

- Backport `process_madvise` (syscall `440`), `CONFIG_ZRAM_MULTI_COMP=y` và F2FS ATGC.
- Đổi hồ sơ pin mặc định về `0` (`5160 mAh`) và giới hạn `soc_scale_msoc` ở `100%` trong `qpnp-fg-gen4.c`.
- Sửa thiếu `susfs_add_sus_type()` trong nhánh `flex_array` của `KernelSU/kernel/selinux/sepolicy.c` và mở rộng `handle_selinux_setprocattr()` trong `security/selinux/hooks.c`; cả hai ngữ cảnh `ksu` và `ksu_file` đều bị `app_zygote` từ chối.
- Không thêm bộ chặn wakelock để tránh trễ thông báo.
- Làm gọn banner ASCII khi flash và CLI chỉ còn `E404` (bỏ nhãn `R6`/`R7`/`R8`); phần đầu README dùng ảnh banner `media/e404_banner.jpg` (`1600x900`).
- Thiết kế lại WebUI `v8.0` với hero banner, thanh đáy liquid-glass, lưới 2x2, chủ đề tối sakura / sáng hồng nhạt, dòng thời gian commit dọc, `page-cluster` 4 cột, nhãn ngắn 12 ngôn ngữ và tối ưu giảm giật (`blur(8px) saturate(135%)`, `translate3d`, `contain: layout paint style`, `chartCache`, `lastCompatKey`).
- Cập nhật WebUI `v8.0` và GitHub Actions CI.
- Sửa lỗi báo nhầm kernel cũ trên `R8.0`: đổi đường dẫn KCAL sang `/sys/module/msm_drm/parameters` (dự phòng `msm_kcal_compat`), thêm dự phòng `qti_haptics/parameters/vmax_mv_override` (hiện `Auto` khi bằng `0`) và tách các node tùy chọn khỏi kiểm tra lõi.
- WebUI `v8.2` trỏ hộp cập nhật BakaSU tới `module_changelog.md`, thêm nút tạm dừng `banner.mp4`, cảnh báo nhiệt độ pin (`40.0 C` / `43.0 C`), kiểm tra `SecCtl`, polling thích ứng, quyền `0600` cho `e404_boot.conf`, `apply_ksu_susfs_patch.sh` và bộ lọc CI `detect-changes` (`289` khóa).
- WebUI `v8.1` thêm banner video lặp không tiếng (`scripts/webui/banner.mp4`, `806 KB`, `960x540`, `24fps`, `7.5s`, dự phòng `banner.jpg`, tự tạm dừng và hỗ trợ `prefers-reduced-motion`) cùng cài nóng BakaSU không cần khởi động lại (`MODULE_HOT_INSTALL_REQUEST=true`, `skip_mount`, `versionCode=81`, tag `WebUI-v8.1`). Nếu đã ở `R8.0`, chỉ cần cập nhật `E404-Kernel-Module-WebUI.zip`.
- Giảm cả hai bản ZIP kernel từ `31.85 MB` xuống `15.82 MB` (`-50.3%`) bằng cách bỏ bản sao trùng `*-Image`/`*-dtb` và loại trừ 5 binary AnyKernel3 không dùng trên `vayu`.

Xem [README.md](../README.md) để đọc lịch sử đầy đủ, lệnh backend, sysfs và cách biên dịch.

Người duy trì: Dalu Raziq Hidayatullah ([@fakfekrill-glitch](https://github.com/fakfekrill-glitch)) | Giấy phép [GPL-2.0](../COPYING)
