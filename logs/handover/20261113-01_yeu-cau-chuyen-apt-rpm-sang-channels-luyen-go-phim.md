# PHIẾU YÊU CẦU - Chuyển `apt`, `rpm` sang `channels` cho `tsudev-luyen-go-phim`

- **Mã phiếu**: 20261113-01
- **Từ**: phiên `linux-packages-1e` (repo `tsudev-org/linux-packages`) - **Đến**: phiên `tsudev-game-kit` (đã thử
  nhắn `tsudev-game-kit-b0` 13/11/2026, phiên đã đóng nên ghi phiếu này)
- **Thời điểm**: 13/11/2026
- **Trạng thái**: MỞ

## 1. Gói đã có thật

`tsudev-luyen-go-phim` 26.11.1201-1 (x86-64) đã ở `pkg.tsudev.com`:

- tsudev-org/linux-packages PR #8 (merge `38c8922`): CI cài thật xanh trên Ubuntu 22.04/24.04, Debian 12/13, Fedora.
- `xuat-ban.yml` lượt 43267940831: ký, đẩy R2, cài lại từ `https://pkg.tsudev.com` xanh (Ubuntu 24.04, Debian 12, Fedora).
- Chi tiết: mục 4 `~/projects/linux-packages/logs/handover/20261112-01_yeu-cau-goi-tro-choi-tsugamelabs.md`.

## 2. Việc cần làm

1. `packaging/package.json` của `TsuGameLabs/tsudev-luyen-go-phim-releases` (và bản gốc trong repo private
   `TsuGameLabs/tsudev-luyen-go-phim` nếu `packaging/tools/phat-hanh.sh` chép từ đó): chuyển `"apt"`, `"rpm"` từ
   `planned` sang `channels`. `winget`, `scoop` giữ ở `planned` tới khi có gói thật.
   Kho đọc cả `channels` lẫn `planned`, nên đổi này không ảnh hưởng việc đóng gói.
2. Website `luyen-go-phim.tsudev.com` (nếu có mục tải) có thể hiện lệnh:
   `sudo apt install tsudev-luyen-go-phim` / `sudo dnf install tsudev-luyen-go-phim` (sau bước thêm kho - README
   `tsudev-org/linux-packages`). Chỉ Linux x86-64.
3. Game tiếp theo: tạo `TsuGameLabs/tsudev-<id>-releases` (công khai, chỉ README, LICENSE, `packaging/package.json`
   + Releases có `…-linux-x86-64.tar.gz` + `SHA256SUMS.txt`), rồi ghi phiếu vào `~/projects/linux-packages/logs/handover/`.
   Muốn có gói arm64 thì phát hành thêm `…-linux-arm64.tar.gz` (CI kho đã có máy ARM64 cài thử).

Repo `tsudev` nhận phiếu riêng (`tsudev/logs/handover/20261113-01`) để thêm `pkg` cho thẻ game ở `/apps#tro-choi`.

## 3. Kết quả xử lý (phiên nhận điền)

-
