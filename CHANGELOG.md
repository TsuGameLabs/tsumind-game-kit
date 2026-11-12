# Nhật ký thay đổi

Định dạng theo `.standards/docs/VERSIONING.md` mục 3.

## [Chưa phát hành]

### Bảo mật
- `kiem-tra` (khung): bắt buộc `<html data-theme="light|warm|dark">` và `<body data-platform="web">` - thiếu thì mọi
  token màu tsudev rỗng (12/11/2026).
- `kiem-tra` (khung): chặn `'unsafe-inline'` trong CSP của `web/_headers`, `<script>` / `<style>` / `style=""` /
  `on*=""` nội tuyến trong HTML và chuỗi `style=""` trong mã nguồn JS (bản build bỏ qua) (12/11/2026).
- `tao-tep-repo.py`: CSP sinh ra luôn không có `'unsafe-inline'`; bỏ tuỳ chọn `--inline-script` (12/11/2026).

### Thêm
- ADR-0001 (`docs/adr/0001-web-truoc-san-sang-dong-goi.md`): game làm trên web trước, thiết kế sẵn để đóng gói (PWA,
  Tauri 2 cho máy tính, Capacitor cho điện thoại) (12/11/2026).
- `khung/web/shared/tsudev-game-core.js`: lõi dùng chung - nhận biết nền tảng (`data-platform` web / desktop /
  mobile), kho lưu có phiên bản + di trú, vòng lặp bước cố định, tự tạm dừng, mở khoá âm thanh, đầu vào hợp nhất
  (bàn phím / chạm / tay cầm). Kiểm thử `tests/game-core.test.mjs`, chạy trong CI (12/11/2026).
- `tools/chromium/`: kiểm CSP / lỗi console khi chơi và so computed style bằng Chromium headless (12/11/2026).
- `tools/cloudflare.py`: gọi Cloudflare API tài khoản tsudev (deploy Pages, DNS) - token đọc từ
  `~/.config/tsudev/cloudflare.env`, không in ra (12/11/2026).
- Danh mục game, khung dùng chung (`khung/`), công cụ đồng bộ khung, sinh tệp repo, chèn nhận diện tsudev, sinh tài
  sản thương hiệu (12/11/2026).

### Thay đổi
- `danh-muc.json`: `ban-do-3d` đổi thành `nuicam3d` (Núi Cấm 3D, `nuicam3d.tsudev.com`) theo phiếu 20261112-03 (12/11/2026).
- `danh-muc.json`: mô tả `chu-chim-vo-canh` theo bản sắc Núi Cấm mới (12/11/2026).
- `sinh-thuong-hieu.mjs`: tuỳ chọn `--dich <thư-mục-con>` (mặc định `web`), chặn ghi ra ngoài repo game; ghi chú
  `ban-do-3d` trong `danh-muc.json` cập nhật sau khi phiếu 20261112-01 hoàn tất (12/11/2026).

### Sửa
- `kiem-tra`: trong bản build bỏ qua `http://localhost` trần (không cổng, không đường dẫn) - thư viện dùng làm URL gốc
  để phân tích đường dẫn, không gọi mạng; mã nguồn vẫn bắt mọi dạng (12/11/2026).
