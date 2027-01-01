# ADR-0006 - Hoãn màn khoá cập nhật tới hết ván

- **Trạng thái**: CHẤP NHẬN (01/01/2027)
- **Nguồn**: phiếu LO-0126 mục 2, PLAN G11. Phiên `lm` chọn phương án theo ủy quyền của chủ dự án.

## Bối cảnh

Màn khoá cập nhật gỡ cả cây game (`APP_INTEGRITY.md` 2.2.1). Lượt kiểm chạy mỗi 6 giờ và khi app quay lại từ nền, nên người đang chơi
có thể mất ván và mất kết quả chưa ghi.

## Quyết định

1. Có bản mới khi đang giữa ván thì chờ hết ván mới khoá, **tối đa 10 phút** kể từ lúc biết có bản mới. Hết hạn thì khoá, kể cả khi
   đang chơi hay vừa quay lại từ nền.
2. Hết ván nghĩa là kỷ lục đã ghi và hộp kết quả đã đóng. Chơi lại, về màn chính hay rời màn chơi đều khoá ngay.
3. Mở app mà bản kê đệm đã báo có bản mới thì vẫn khoá ngay. Đã khoá thì không mở lại được bằng cách báo bận.
4. "Phiên bản không chính thức" khoá ngay, không hoãn.
5. Xin Chào Núi Cấm tự lưu ván nên chỉ hoãn lúc đang diễn nước đi cuối và ghi kết quả.

6. Trước khi khoá: ghi kết quả và tiến độ xuống máy, chờ tối đa 3 giây; lỗi hoặc quá giờ thì vẫn khoá. Lúc chờ không chạm được.
7. Hạn 10 phút đo bằng đồng hồ máy tính cả lúc ngủ (`CLOCK_BOOTTIME`, `GetTickCount64`), nên chỉnh giờ hay xuống nền không kéo dài được.
   Có thêm bản mới hơn nữa vẫn giữ hạn cũ. Đang hoãn thì ván mới không được tính.
8. Bản đang chạy thấp hơn `min` của bản kê: không hoãn.

Điểm 6-8 có từ gói 0.6.0, theo `APP_INTEGRITY.md` 2.2.3 (bộ quy ước v13.197.0, chủ dự án đồng ý 01/01/2027, kênh #55).

Mã: `CongCapNhat.datBan`, `hoanToiDa` và widget `GiuVan` trong gói `tsumind_game_kit` 0.5.0. Test ở `test/cap_nhat_test.dart`.

## Lệch chuẩn

Bản quy ước repo đang dùng chưa có mục 2.2.3, nên điểm lệch còn ghi ở `AGENTS.md` B.4 tới khi repo lên v13.197.0.

## Phương án đã loại

- Giữ ván trong bộ nhớ dưới màn khoá: cập nhật xong app khởi động lại nên ván vẫn mất.
- Hoãn không giới hạn: người chơi có thể ở bản cũ mãi.
