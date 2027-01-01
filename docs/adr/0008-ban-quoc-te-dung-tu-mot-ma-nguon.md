# ADR-0008: Bản quốc tế là app riêng, dùng chung mã và chọn tiếng Anh bằng một cờ lúc dựng

- **Trạng thái**: Đề xuất - theo ADR-0069 và ADR-0072 của bộ quy ước; phần quảng cáo còn chờ phiếu #65
- **Ngày**: 01/01/2027
- **Người quyết**: chủ dự án (hướng phát hành), phiên LM (cách làm)

## Bối cảnh

Chủ dự án chốt: bản Việt Nam (APK ở `game.tsumind.com`) tiếng Việt, không quảng cáo; thêm một bản quốc tế tiếng Anh trên Google Play,
không phát hành ở Việt Nam, trò đầu tiên là Hợp Nhất Hình Tròn. Google Play cấm app tự tải và cài APK ngoài kho.

## Quyết định

1. Bản quốc tế là một app Flutter riêng ở thư mục `app-quoc-te/` của repo trò chơi, có `pubspec.yaml`, `pubspec.lock` và `android/`
   riêng (ADR-0069). Nó dùng lại mã trò chơi trong `app/` qua phụ thuộc đường dẫn; `app/` không phụ thuộc ngược lại.
2. `applicationId` là tên gói bản Việt Nam thêm `.global`. Không dùng `productFlavors`.
3. Cờ `--dart-define=TSU_BAN_QUOC_TE=true` chỉ chọn tiếng Anh và tắt cổng cập nhật; không có cờ thì bản Việt Nam y như cũ. App quốc tế
   từ chối chạy khi dựng thiếu cờ.
4. Chuỗi hiển thị viết `dich('tiếng Việt', 'English')`. Không dùng gói dịch: chỉ hai thứ tiếng và mỗi bản chỉ mang một.
5. Bản quốc tế không khai `REQUEST_INSTALL_PACKAGES`, `POST_NOTIFICATIONS` và hai thành phần của cổng cập nhật.
6. Chưa gắn SDK quảng cáo. Khi danh sách tên miền của SDK xong thì thêm bằng ADR của repo trò chơi, chỉ trong `app-quoc-te/`.
7. Đăng nhập Google của bản quốc tế dùng một dự án Google Cloud riêng (ADR-0072).

## Hệ quả

- Thêm chuỗi tiếng Việt ở màn chung mà quên bản tiếng Anh thì `ban_quoc_te_test.dart` đỏ.
- Mỗi game muốn có bản quốc tế phải dịch chuỗi riêng, đổi tên và có bước CI dựng, rà quyền bản đó.
