# ADR-0004: Luyện Gõ Phím chỉ phát hành cho Windows, dừng bản Android

- **Trạng thái**: ĐÃ THAY MỘT PHẦN bởi [ADR-0005](0005-luyen-go-phim-song-song-windows-va-android.md) (01/01/2027): mục 2.1, 2.3 và mọi chỗ nói
  dừng Android hết hiệu lực; phần kỹ thuật của bản Windows (2.2, 2.4-2.6) vẫn dùng
- **Ngày**: 31/12/2026
- **Người quyết định**: chủ dự án TsuMIND (yêu cầu trực tiếp 31/12/2026: trò chơi này chỉ xây dựng và phát triển thành phần mềm cài
  đặt trên Windows, loại bỏ bản Android); chi tiết kỹ thuật do agent chọn theo uỷ quyền
- **Bổ sung**: [ADR-0002](0002-tro-choi-la-app-android-truoc-bo-choi-tren-trinh-duyet.md),
  [ADR-0003](0003-mot-ten-mien-game-tsumind-com-va-phat-hanh-apk.md). Bốn game còn lại vẫn chỉ Android

## 1. Bối cảnh

Luyện gõ mười ngón cần bàn phím thật. Trên điện thoại, bàn phím ảo che màn hình và không tập được đặt ngón.

## 2. Quyết định

1. **Một nền tảng**: Windows 10/11 64-bit, dựng bằng Flutter từ cùng mã, bộ cài Inno Setup theo người dùng, không cần quyền quản trị.
   Chương trình ở `%LOCALAPPDATA%\Programs\TsuMIND\LuyenGoPhim`, dữ liệu ở `%APPDATA%\TsuMIND\LuyenGoPhim`, gỡ cài giữ dữ liệu.
2. **Bản Windows đầu tiên là 1.2.0**, cao hơn bản Android cuối 1.1.1.
3. **Kênh bản kê riêng `windows`**. Kênh `github` (Android) giữ nguyên ở 1.1.1: nâng nó là khoá app Android đang cài mà không có gói để
   cập nhật. Vì vậy APK 1.1.1 và mô tả gói vẫn được phục vụ ở `/tai/` (`app.luu_tru` trong `danh-muc.json`), không hiện trên trang.
4. **Cập nhật im lặng** như Android: mô tả gói ký Ed25519, kiểm dung lượng và SHA-256, chạy bộ cài im lặng, tự mở lại. Dùng lại khoá
   updater đã có của game.
5. **Chưa ký Authenticode**: chưa có chứng chỉ. Trang tải nói rõ SmartScreen có thể cảnh báo và công bố SHA-256
   (`DISTRIBUTION_TRUST.md` 1.1). Có chứng chỉ thì thêm bước ký trước khi tạo mô tả gói.
6. **CI dựng bộ cài trên máy Windows của GitHub**, cài thử, mở thử, cập nhật thử, gỡ thử; chủ dự án ký mô tả gói và đăng bằng
   `tools/phat-hanh-windows.sh`. Khoá không lên GitHub, giống APK.

## 3. Phương án đã loại

- Giữ cả hai nền tảng: hai bộ giao diện và hai quy trình phát hành cho một công cụ chỉ hợp với bàn phím thật.
- Dùng chung kênh `github`: app Android 1.1.1 sẽ bị khoá chờ một bản không tồn tại.
- Microsoft Store: tránh được SmartScreen nhưng cần tài khoản nhà phát hành; xét lại khi có.

## 4. Hệ quả

- Gói `goi/tsumind_game_kit` 0.4.0 và khung chạy được cho cả Android và Windows; `platforms` trong `app-integrity.json` quyết định kênh.
- Người đang dùng bản Android 1.1.1 vẫn chơi được nhưng không có bản mới. Thẻ và bản phát hành Android cũ giữ nguyên.
- CI đã chạy bộ cài thật trên Windows Server 2025; chưa thử trên máy người dùng: lần đầu phát hành, chủ dự án cài thử trước khi công bố (`docs/PHAT_HANH.md` mục 2.4).
