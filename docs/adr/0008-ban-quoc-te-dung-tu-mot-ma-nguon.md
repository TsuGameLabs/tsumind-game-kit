# ADR-0008: Bản quốc tế dựng từ cùng mã nguồn, chọn bằng một cờ lúc dựng

- **Trạng thái**: Đề xuất - chờ bộ quy ước nhận bản tiếng Anh và quảng cáo có thưởng (phiếu #65)
- **Ngày**: 01/01/2027
- **Người quyết**: chủ dự án (hướng phát hành), phiên LM (cách làm)

## Bối cảnh

Chủ dự án chốt: bản Việt Nam (APK ở `game.tsumind.com`) tiếng Việt, không quảng cáo; thêm một bản quốc tế tiếng Anh trên Google Play,
không phát hành ở Việt Nam, trò đầu tiên là Hợp Nhất Hình Tròn. Google Play cấm app tự tải và cài APK ngoài kho.

## Quyết định

1. Một mã nguồn. Cờ `--dart-define=TSU_BAN_QUOC_TE=true` bật bản quốc tế; không có cờ thì bản Việt Nam y như cũ.
2. Chuỗi hiển thị viết `dich('tiếng Việt', 'English')`. Không dùng gói dịch: chỉ hai thứ tiếng và mỗi bản chỉ mang một.
3. Bản quốc tế không dựng cổng cập nhật; manifest gỡ `INTERNET`, `REQUEST_INSTALL_PACKAGES`, `POST_NOTIFICATIONS` và hai thành phần của cổng.
4. `build.gradle.kts` của game đọc cùng cờ đó để chọn `applicationId` và nhãn. Không dùng `productFlavors`: nó đổi tên tệp APK, làm gãy
   công cụ ký và CI của bản Việt Nam.
5. Chưa gắn SDK quảng cáo. Khi bộ quy ước cho phép thì thêm bằng ADR riêng, chỉ trong bản quốc tế.

## Hệ quả

- Thêm chuỗi tiếng Việt ở màn chung mà quên bản tiếng Anh thì `ban_quoc_te_test.dart` đỏ.
- Mỗi game muốn có bản quốc tế phải dịch chuỗi riêng, đổi tên và có bước CI dựng, rà quyền bản đó.
