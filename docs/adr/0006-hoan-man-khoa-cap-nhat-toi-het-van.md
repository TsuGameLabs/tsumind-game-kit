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

Mã: `CongCapNhat.datBan`, `hoanToiDa` và widget `GiuVan` trong gói `tsumind_game_kit` 0.5.0. Test ở `test/cap_nhat_test.dart`.

## Lệch chuẩn

`APP_INTEGRITY.md` 2.2 ghi "có bản mới là khoá". Đây là điểm lệch có chủ ý, ghi ở `AGENTS.md` B.4 và đã đề xuất với bộ quy ước. Nếu bộ
quy ước không nhận thì đặt `hoanToiDa` về 0.

## Phương án đã loại

- Giữ ván trong bộ nhớ dưới màn khoá: cập nhật xong app khởi động lại nên ván vẫn mất.
- Hoãn không giới hạn: người chơi có thể ở bản cũ mãi.
