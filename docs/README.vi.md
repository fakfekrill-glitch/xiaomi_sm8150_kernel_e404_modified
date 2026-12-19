# Kernel tùy chỉnh E404 cho POCO X3 Pro (`vayu` / `bhima`)

Ngôn ngữ: [English](../README.md) | [Bahasa Indonesia](README.id.md) | [Bahasa Melayu](README.ms.md) | [中文](README.zh.md) | [日本語](README.ja.md) | [Русский](README.ru.md) | [Español](README.es.md) | [Português](README.pt.md) | [Türkçe](README.tr.md) | **Tiếng Việt** | [Deutsch](README.de.md) | [Français](README.fr.md)

Kernel Linux `4.14.356` tùy chỉnh (hiển thị `4.19.404R`) cho Qualcomm Snapdragon 860 (`SM8150-AC`). Tích hợp ReSukiSU / BakaSU (`v4.2.0-rc3-137-gee6f4c6d`), SuSFS `v2.4.0`, Multi-Gen LRU (MGLRU), Frame Aware Scaling (FAS), UFS 3.1 WriteBooster, TCP BBRv3 kèm `fq_codel` và `cake`, nén F2FS, sạc 7A / 33W+ đã sửa lỗi QC3.5 / USB-PD, cùng mô-đun điều khiển BakaSU WebUI `v7.7`.

## Chọn file để flash

| File | ROM phù hợp | Ghi chú |
|---|---|---|
| `RE404-VAYU-ResukiSU-SuSFS-BPF.zip` | AOSP Android 15, 16 và 17+ (đã test trên crDroid 12.13 / Android 16) | Bật `CONFIG_ANDROID_16_BPF=y` cho `NetBpfLoad`, offload và phát Wi-Fi. |
| `RE404-VAYU-ResukiSU-SuSFS-NON-BPF.zip` | AOSP Android 12, 13, 14, MIUI 12.5/13/14 và HyperOS | Tương thích `netd` chuẩn, không kèm thay đổi BPF của Android 15/16+. |
| `E404-Kernel-Module-WebUI.zip` | BakaSU / KernelSU Manager (`v7.7`) | Mô-đun WebUI `e404_cli` độc lập kèm `service.sh` và backend `/system/bin/e404`. |

Cả hai file zip kernel đều đóng gói sẵn WebUI `v7.7` trong `tools/` và cài vào `/data/adb/modules/e404_cli` khi `/data` đã được giải mã lúc flash. Nếu `/data` bị khóa trong recovery hoặc chỉ cần cập nhật WebUI, hãy flash `E404-Kernel-Module-WebUI.zip` trong trình quản lý.

## Các bước cài đặt

1. Vào custom recovery (OrangeFox hoặc TWRP).
2. Sao lưu phân vùng `boot` nếu muốn quay lại nhanh.
3. Flash file zip kernel đúng với ROM đang dùng.
4. Khởi động vào Android và cài ReSukiSU / BakaSU Manager nếu cần.
5. Mở nút **WebUI** trên `E404 Kernel Control & WebUI`. Nếu chưa có, flash `E404-Kernel-Module-WebUI.zip` (`v7.7`) rồi khởi động lại một lần.
6. Vào tab Màn hình, nhấn **Chạy kiểm tra** để xem trạng thái SELinux, MGLRU, ZRAM, WriteBooster, qdisc, FAS, DT2W và sạc 7A.

## Bảng điều khiển (BakaSU WebUI `v7.7`)

Đã bỏ cài đặt CLI cho Termux và các đường dẫn Termux để mọi tùy chỉnh nằm gọn trong mô-đun `e404_cli`. `/data/adb/modules/e404_cli/system/bin/e404` chỉ còn là backend root nội bộ cho WebUI và `service.sh` (`E404_NO_SU=1`).

6 tab chính:
- Tổng quan: biểu đồ trực tiếp CPU, GPU, RAM và pin, hồ sơ (`battery`, `balanced`, `performance`), giới hạn xung CPU (`0`/`4`/`7`) và GPU, FAS, cảm ứng game Novatek, cùng RAM & ZRAM (`lz4`, `zstd 1.5.7`, `lzo-rle`, `swappiness`, `page-cluster`, MGLRU `min_ttl_ms`).
- Mạng: TCP (`bbr`/BBRv3, `bbrplus`, `westwood`, `reno`), qdisc (`fq_codel`, `cake`, `fq`) và áp lại không cần bật chế độ máy bay.
- Pin & Nguồn: ép sạc nhanh 7A, giới hạn ngắt sạc (`50`-`100%`), UFS 3.1 WriteBooster và lưu vào `/data/adb/e404_boot.conf` (mặc định `performance`).
- Màn hình: HBM, DT2W, KCAL RGB / HSIC và kiểm tra kernel.
- Thử tải: test hạ xung CPU và GPU kèm biểu đồ.
- Cập nhật: ghi chú bản phát hành và commit mới của `main-susfs` trên GitHub.

Hỗ trợ giao diện tối/sáng, 12 ngôn ngữ (`en`, `id`, `ms`, `zh`, `ja`, `ru`, `es`, `pt`, `tr`, `vi`, `de`, `fr`), khóa lệnh tuần tự và chuẩn hóa `hbm_mode = 2`.

## Nhật ký thay đổi (từ `R7-SuSFS-v2.4.0` / `c7bed59f6`)

Các thay đổi đang nằm trong cây mã nguồn cục bộ và bản `v7.7` (chưa gắn tag mới trên GitHub).

Kernel và defconfig (`vayu-bpf_defconfig`, `vayu_defconfig`):
- Đổi scheduler I/O SQ dự phòng từ `cfq` sang `noop` (`CONFIG_IOSCHED_NOOP=y`, `CONFIG_DEFAULT_NOOP=y`, `select IOSCHED_NOOP` trong `block/Kconfig.iosched`, tắt `CFQ`). UFS vẫn dùng `blk-mq`.
- Thêm kiểm tra NULL trong `block/elevator.c` (`elevator_init`).
- Bật `CONFIG_SND_HRTIMER=y`, `CONFIG_HID_BATTERY_STRENGTH=y`, `CONFIG_USB_UAS=y` và `CONFIG_USB_NET_RNDIS_HOST=y`; tắt `CONFIG_DRM_MSM_REGISTER_LOGGING`.
- Đồng bộ `CONFIG_USERFAULTFD=y` và `CONFIG_KALLSYMS_BASE_RELATIVE=y` sang `vayu_defconfig` (Non-BPF), giữ nguyên ThinLTO (`CONFIG_LTO_CLANG_THIN=y`) ở cả hai bản.
- Hoàn tác các thay đổi thử nghiệm `memcpy.S`, `INIT_STACK_ALL_ZERO` và `-O3` F2FS/ZSTD từng gây bootloop khi thử; giữ `CONFIG_INIT_STACK_NONE=y`.
- Thông báo hoàn tất của `compile.sh` đã trỏ sang BakaSU WebUI.

BakaSU WebUI (`v7.2` đến `v7.7`):
- Gỡ bỏ cài đặt CLI Termux; toàn bộ tùy chỉnh nằm trong `e404_cli`.
- Sửa lỗi đơ khi đổi `lz4` sang `zstd 1.5.7`: kiểm tra dung lượng (`<= 256 MB` trực tiếp, `<= 512 MB` lúc `--boot`) và `MemAvailable >= đã dùng + 1024 MB`, bọc `swapoff` bằng `timeout 12`, giữ ưu tiên `-p`, hoàn tác nếu lỗi và lưu `ZRAM_ALGO` cho lần khởi động sau khi bận (mã thoát `2`).
- Thêm khóa bấm đúp `zramBusy`, timeout `22000 ms`, nhãn `lz4 -> zstd (reboot)` và giữ nguyên hàng đợi khi tự lưu.
- Thiết kế lại `style.css` theo phong cách liquid glass tối/sáng (`backdrop-filter` chỉ ở thanh đầu và toast), lưới 2 cột CPU/GPU từ `520px`, vùng bấm `>= 44px` và hỗ trợ `prefers-reduced-motion: reduce`.
- Thêm `safeGetStorage`/`safeSetStorage`, watchdog 10 giây, tạm dừng poll khi chạy thử tải, dọn dẹp ở `error`/`unhandledrejection`/`pagehide` và sửa trùng điểm trên biểu đồ.
- Đổi chu kỳ lấy mẫu thành `2000 ms` (`2 giây`) với cửa sổ 30 điểm (`60 giây`), viết lại câu chữ tự nhiên hơn, thêm `tr`, `vi`, `de`, `fr` (tổng 12 ngôn ngữ, mỗi ngôn ngữ `226` khóa) và bổ sung README dịch trong `docs/`.

## Thông số chính và lưu ý

- Nền tảng: Linux `4.14.356` (`4.19.404R`; Cài đặt hiện `6.18.404R`), Neutron Clang `24.0.0` + LLD + ThinLTO.
- Bộ nhớ/lưu trữ: MGLRU (`0x0001` trên backport arm64 4.14), Simple LMK, mặc định LZ4 kèm `zstd 1.5.7`, `page_cluster = 0`, `swappiness = 100`, UFS 3.1 WriteBooster, EROFS HIPRI và nén F2FS.
- CPU/GPU và sạc: CASS, `UCLAMP`, FAS (`2`), AdrenoBoost `2`, `force_fast_charge = 1` (`FCC 7A`), QC3.5, USB-PD tới `12V / 3A`, cấu hình pin `5160`/`6000`/`6500 mAh`.
- Mạng và Root: BBRv3, `fq_codel` + `sch_cake`, `wakeup.c` gốc, ReSukiSU / BakaSU và SuSFS `v2.4.0`.
- Bảng lệnh `scripts/e404`, `sysfs` và tham số boot đầy đủ nằm trong [README tiếng Anh](../README.md).

## Bằng chứng (ảnh R3 trước đó)

<div align="center">
  <img src="../media/bakasu_susfs_proof.png" alt="BakaSU + SuSFS" width="360" />
</div>

## Tự biên dịch

```bash
git clone https://github.com/fakfekrill-glitch/xiaomi_sm8150_kernel_e404_modified -b main-susfs kernel
cd kernel
./compile.sh sus vaybpf neutron   # BPF
./compile.sh sus vayu neutron     # Non-BPF
```

Người duy trì: Dalu Raziq Hidayatullah ([@fakfekrill-glitch](https://github.com/fakfekrill-glitch)) | Telegram [@PushyAja](https://t.me/PushyAja) | Giấy phép: [GPL-2.0](../COPYING).
