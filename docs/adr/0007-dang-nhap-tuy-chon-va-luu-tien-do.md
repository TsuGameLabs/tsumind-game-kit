# ADR-0007 - Đăng nhập tuỳ chọn và lưu tiến độ cho trò chơi

- Trạng thái: **ĐỀ XUẤT**. Chưa được đưa vào trò chơi phát hành khi bộ quy ước chưa sửa (mục 4).
- Ngày: 01/01/2027

## 1. Bối cảnh

Chủ dự án muốn mọi trò chơi có đăng nhập Google và Facebook, kèm đủ nghĩa vụ xoá tài khoản (01/01/2027).

## 2. Quyết định đề xuất

1. Trò chơi vẫn chơi đủ khi không đăng nhập. Không tự mở hộp đăng nhập; nút nằm ở màn Cài đặt.
2. **Google**: tiến độ lưu ở vùng dữ liệu riêng của app trong Google Drive của chính người chơi (`drive.appdata`). Không qua máy chủ
   TsuMIND, TsuMIND không giữ bản nào.
3. **Facebook**: cần máy chủ để lưu tiến độ và để nhận yêu cầu xoá từ Meta. Làm sau, khi có doanh nghiệp đã xác minh với Meta. Trước lúc đó không hiện nút.
4. Hai bên cùng đổi thì hỏi người chơi giữ bản nào, không tự ghi đè.
5. Xoá tài khoản: xoá bản trên Drive trước; lỗi thì báo lỗi và cho thử lại. Tiến độ trên máy xoá bằng nút riêng.
   Thu hồi quyền Google áp cho mọi trò chơi chung dự án Google Cloud nên là lựa chọn riêng, có nói rõ.

## 3. Đã cân nhắc

- Cổng `id.tsumind.com`: một tài khoản cho cả hệ, nhưng TsuMIND phải giữ dữ liệu người chơi và trò chơi nối vào máy chủ của TsuMIND.
- Play Games Services: chỉ có trên Google Play; bản APK tải từ website không dựa vào được.

## 4. Việc phải xong trước khi phát hành

- Bộ quy ước cho phép: `AUTH_AND_ACCOUNT.md` mục 2 và 3, ADR-0008 mục 2.1 và 2.2.
- Chủ dự án tạo dự án Google Cloud và mã ứng dụng Android cho từng tên gói, theo vân tay khoá phát hành.
- Lớp Google thật cho `CachDangNhap`, các màn giao diện, thử trên điện thoại.
- Trang xoá tài khoản và trang quyền riêng tư ở `game.tsumind.com`; khai lại `network-egress.json` và tờ An toàn dữ liệu.
