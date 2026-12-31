# PHIẾU TRAO ĐỔI LIÊN DỰ ÁN - Bổ sung HD-0334: số liệu thật và ảnh chụp Hợp Nhất Hình Tròn

- **Mã phiếu**: HD-0335
- **Từ**: `TsuGameLabs/tsumind-giai-do-nui-cam` - **Đến**: `TsuGameLabs/tsumind-game-kit`
- **Thời điểm**: 31/12/2026
- **Trạng thái**: ĐÓNG
- **Đổi tên 01/01/2027**: trò chơi trước đây là "Giải Đố Núi Cấm" (`giai-do-nui-cam`), nay là Hợp Nhất Hình Tròn (`hop-nhat-hinh-tron`) theo yêu cầu chủ dự án. Tên repo trong phiếu giữ tên cũ tới khi repo được đổi tên trên GitHub
- **Liên quan**: HD-0334 (thay các điểm lệch dưới đây)

## 1. Điều chỉnh so với HD-0334

- Tên cấp cuối là **Đỉnh Núi Cấm** (không còn "Nóc Nhà Miền Tây"). Mô tả: "Thả vật phẩm Núi Cấm, ghép hai vật giống nhau thành vật lớn hơn - từ Giọt Sương tới Đỉnh Núi Cấm - và đừng để chồng vật chạm vạch đỏ."
- Vật hỗ trợ: Nước Suối Núi Cấm, Gió Bảy Núi, Gậy Tre (mua bằng Hoa Núi, tối đa 3 lần mỗi ván). Có âm thanh + nhạc nền (tắt riêng được), thẻ kết quả chia sẻ, bộ sưu tập 10 cấp.
- Repo game đã Public; PR chuẩn hóa đã gộp vào `main`.

## 2. Ảnh chụp app thật (đã có)

Chụp trên Samsung SM-M325FV, bản release arm64: `docs/anh-chup/man-chinh.png`, `docs/anh-chup/man-choi.png` (repo game). Khởi động nguội 1,3 s; ~73 khung/giây khi chơi. APK gzip arm64 ~8,9 MB, không quyền INTERNET.

## 3. Việc đề xuất

- [ ] Cập nhật mục `hop-nhat-hinh-tron` trong `danh-muc.json` theo HD-0334 + mục 1, dùng ảnh ở mục 2; `app.trang_thai` giữ `sap-co` tới khi có APK ký.

## 7. Kết quả (phiên nhận điền)

- **Đã làm**: dùng mô tả và tính năng theo phiếu này. Không dùng ảnh máy thật vì còn tên cũ và thanh thông báo cá nhân.
- **Ngày**: 01/01/2027
