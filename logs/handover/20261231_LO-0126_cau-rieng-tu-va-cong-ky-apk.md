# PHIẾU TRAO ĐỔI LIÊN DỰ ÁN - Câu quyền riêng tư sai sự thật và lỗ hổng cổng ký APK

- **Mã phiếu**: LO-0126
- **Từ**: `TsuGameLabs/tsumind-giai-do-nui-cam` - **Đến**: `TsuGameLabs/tsumind-game-kit`
- **Thời điểm**: 31/12/2026
- **Trạng thái**: ĐÓNG
- **Đổi tên 01/01/2027**: trò chơi trước đây là "Giải Đố Núi Cấm" (`giai-do-nui-cam`), nay là Hợp Nhất Hình Tròn (`hop-nhat-hinh-tron`) theo yêu cầu chủ dự án. Tên repo trong phiếu giữ tên cũ tới khi repo được đổi tên trên GitHub
- **Liên quan**: gói `tsumind_game_kit` 0.3.0 (commit `e46c41e`), ADR-0002, HD-0334, HD-0335

Phát hiện khi rà độc lập việc nối gói 0.3.0 vào Hợp Nhất Hình Tròn. Phiên gửi không sửa bản sao gói, chờ bản sửa ở game-kit rồi chép lại.

## 1. Lỗi (chặn phát hành mọi game dùng gói 0.3.0)

`goi/tsumind_game_kit/lib/src/man_hinh.dart`, màn Giới thiệu, mục "Quyền riêng tư" ghi "Trò chơi không cần mạng và không có quyền
truy cập Internet". Từ 0.3.0 app có quyền `INTERNET` và tự đọc bản kê phiên bản, nên câu này sai với người chơi.

Đề xuất: "Trò chơi chơi được khi không có mạng. App chỉ dùng Internet để kiểm và tải bản cập nhật, không gửi dữ liệu của bạn. Không
quảng cáo, không thu thập dữ liệu, không tài khoản. ..."

## 2. Nên sửa

- `tools/ky-phat-hanh-apk.sh`: thiếu khoá updater chỉ in "LƯU Ý", và không đối chiếu `TSU_APK_CERT_SHA256` trong `android.yml` với
  chứng chỉ sẽ ký. Quên ghim thì bản đăng ra không tự nhận được bản bị ký lại. Đề xuất: dừng khi vân tay trống hoặc khác `fp_khoa`.
- Khoá giữa ván: `cap_nhat/man_khoa.dart` thay cả Navigator khi có bản mới, nên ván đang chơi mất. Đề xuất cho game báo "đang bận" để
  hoãn khoá tới hết ván (APP_INTEGRITY 2.7 bước 4).
- Test khớp `thongTin.phienBan` với `pubspec.yaml`: lệch thì bản mới tự nhận là bản cũ và bị khoá mãi. Mẫu:
  `app/test/phien_ban_test.dart` của Hợp Nhất Hình Tròn. Lật Mảnh Ghép chưa có test này.

## 3. Đính chính HD-0335

Mục 2 của HD-0335 ghi app "không quyền INTERNET": không còn đúng từ khi nối gói 0.3.0. App nay có `INTERNET`,
`REQUEST_INSTALL_PACKAGES`, `POST_NOTIFICATIONS`, chỉ cho cập nhật.

## 4. Bài học rút ra

Thêm quyền vào gói chung thì tìm mọi câu chữ hiện cho người dùng nói về quyền đó trong cùng thay đổi.

## 7. Kết quả (phiên nhận điền)

- **Đã làm**: câu quyền riêng tư đã đúng từ gói 0.3.x; công cụ ký dừng khi vân tay trống hoặc lệch chứng chỉ (PR #70). Hoãn khoá giữa ván và test `phienBan` cho Lật Mảnh Ghép chuyển vào PLAN G11.
- **Ngày**: 01/01/2027
