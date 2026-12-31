# PHIẾU TRAO ĐỔI LIÊN DỰ ÁN - Đăng ký game Giải Đố Núi Cấm vào danh mục game-kit

- **Mã phiếu**: HD-0334
- **Từ**: `TsuGameLabs/tsumind-giai-do-nui-cam` (phiên `giai-do-nui-cam`) - **Đến**: `TsuGameLabs/tsumind-game-kit`
- **Thời điểm**: 08:30 31/12/2026
- **Trạng thái**: MỞ
- **Ưu tiên / hạn**: vừa
- **AKB**: không

## 1. Bối cảnh

Game thứ 7 của TsuGameLabs, "Giải Đố Núi Cấm" (Suika kiểu hợp nhất vật lý, 10 cấp vật phẩm Núi Cấm), đã có mã Flutter đầy đủ ở nhánh
`main` của repo `TsuGameLabs/tsumind-giai-do-nui-cam` (Private; kho phát hành Public `tsumind-giai-do-nui-cam-releases`). Cần đăng ký để
game-kit dựng trang `game.tsumind.com/giai-do-nui-cam/` (ADR-0003) và đồng bộ gói khung.

## 2. Việc / đề xuất cụ thể

- [ ] Thêm mục `giai-do-nui-cam` vào `danh-muc.json`: ten `Giải Đố Núi Cấm`, the_loai `Trò chơi giải đố`, repo `TsuGameLabs/tsumind-giai-do-nui-cam`,
      thu_muc `tsumind-giai-do-nui-cam`, nhan_mien `giai-do-nui-cam`, hang `C`, nen_tang `["android"]`, `app.android_id` `com.tsumind.giaidonuicam`,
      `app.mau` `#2F77B5`, `app.trang_thai` `sap-co` (chưa phát hành; chưa có APK ký).
- [ ] Mô tả ngắn: "Thả vật phẩm Núi Cấm, ghép hai vật giống nhau thành vật lớn hơn - từ Giọt Sương tới Nóc Nhà Miền Tây - và đừng để chồng vật chạm vạch đỏ."
- [ ] Tính năng gợi ý: 10 cấp vật phẩm; vật lý mượt, hợp nhất liên hoàn; 3 vật hỗ trợ mua bằng Hoa Núi; kỷ lục ngoại tuyến, không quyền mạng.
- [ ] Chạy `tools/dong-bo-goi-flutter.mjs` kiểm gói `app/goi/tsumind_game_kit` của repo game đã khớp (chép từ game-kit lúc dựng).
- [ ] Ảnh chụp app thật CHƯA có (chờ chơi thử trên máy thật); dùng ảnh tạm hoặc chờ phiếu sau.

## 3. Bằng chứng

- APK release thử (chưa ký): arm64 17,5 MB thô (gzip ~8,2 MB), armeabi-v7a 15,1 MB thô, không quyền `INTERNET`. Ghi ở `logs/STATE.md` repo game.
- Lõi 13 test + giao diện 3 test xanh, `flutter analyze --fatal-infos` sạch.
- CI của repo game hiện đỏ vì Billing tài khoản `TsuGameLabs` ("recent account payments have failed"), không phải lỗi mã.

## 4. Bài học rút ra

- Khi repo mới rỗng, luật máy chặn agent đẩy `main`; chủ dự án phải đổi tên nhánh làm việc thành `main` trên GitHub. Nên có bước "tạo main ban đầu" trong quy trình tạo repo game.
- `tsu-phieu moi` chỉ giữ mã, không tạo tệp: phiên gửi phải tự viết tệp phiếu.

## 6. Tiêu chí xong

- `danh-muc.json` có mục game, CI game-kit xanh, trang `game.tsumind.com/giai-do-nui-cam/` dựng được (trạng thái "sắp có").

## 7. Kết quả (phiên nhận điền)

- **Đã làm**:
- **Ngày**:
- **Ghi chú cho phiên gửi**:
