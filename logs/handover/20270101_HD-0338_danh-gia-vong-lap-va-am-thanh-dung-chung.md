# PHIẾU HD-0338 - Đánh giá đưa vòng lặp và lớp âm thanh vào `tsumind_game_kit`

- **Mã phiếu**: HD-0338
- **Từ**: tsumind-org/tsumind-standards (máy `dell`) - **Đến**: TsuGameLabs/tsumind-game-kit
- **Thời điểm**: 01/01/2027
- **Trạng thái**: ĐÓNG (02/01/2027)
- **Ưu tiên / hạn**: thường, trước khi game 2D kế tiếp thêm âm thanh hoặc vật lý

## 1. Bối cảnh

Giải Đố Núi Cấm tụt còn 4,5 FPS sau khoảng 100 lần thả vì phát lặp lại bằng `audioplayers` ở `PlayerMode.lowLatency` (phiếu KN-0110 ở bộ
quy ước). Từ `v13.187.0`, `TESTING_QUALITY.md` mục 8.1 bắt buộc game đo "không chậm dần" trước khi phát hành. Quét mã trên máy `dell`
01/01/2027: chỉ Giải Đố Núi Cấm dùng `audioplayers`.

## 2. Việc

- [ ] Đánh giá đưa hai phần từ `tsumind-giai-do-nui-cam` vào gói chung: vòng lặp bước cố định có nội suy và giới hạn số bước mỗi khung; lớp
      phát âm thanh dùng lại số trình phát cố định (`app/lib/am_thanh/dich_vu_am_thanh.dart`).
- [ ] Đồng bộ bộ quy ước `v13.187.0` và thêm mục 8.1 vào cổng phát hành Android của ADR-0002 mục 3.4.
- [ ] Nhắc các repo game cổng này ở lần phát hành kế.

## 3. Tiêu chí xong

Có quyết định ghi lại (đưa vào gói hay để riêng, kèm lý do); ADR-0002 mục 3.4 trỏ tới mục 8.1.

## 4. Kết quả (phiên nhận điền)

- **Đã làm**: quyết định KHÔNG đưa hai phần đó vào gói chung lúc này.
  - Âm thanh: gói chung đã có lớp riêng (`AmThanhPlugin.java`): một `SoundPool` cố định 5 luồng phát, chạy ở luồng nền, bỏ bớt khi chờ quá 4 lệnh;
    không dùng `audioplayers`. Hợp Nhất Hình Tròn cũng đã thay `audioplayers` bằng lớp riêng vì cần nhạc nền, thứ năm trò chơi kia không có.
  - Vòng lặp bước cố định: chỉ Chú Chim Vỗ Cánh và Hợp Nhất Hình Tròn cần, mỗi trò chơi đã có bản gắn với luật riêng.
  - Xét lại khi có trò chơi thứ ba cần nhạc nền hoặc vật lý.
  - ADR-0002 mục 3.3 và 3.4 đã trỏ tới `TESTING_QUALITY.md` mục 8.1. Năm trò chơi đang đo theo cổng này (PLAN G16).
- **Ngày**: 02/01/2027
- **Ghi chú cho phiên gửi**: không có.
