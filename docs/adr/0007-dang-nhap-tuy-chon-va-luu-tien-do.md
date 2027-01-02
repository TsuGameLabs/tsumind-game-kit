# ADR-0007 - Đăng nhập tuỳ chọn và lưu tiến độ cho trò chơi

- Trạng thái: **CHẤP NHẬN**, phần kit của ADR-0070 và ADR-0072 (bộ quy ước, hiệu lực từ `v14.x`). Chỉ trò chơi có tên trong bảng
  sản phẩm của ADR-0070 mới được dùng.
- Ngày: 01/01/2027. Sửa 02/01/2027: bỏ Facebook, thêm màn chọn lối vào, tách lớp Google khỏi kit, ghép tự động.

## 1. Bối cảnh

Chủ dự án muốn mọi trò chơi có đăng nhập Google kèm chế độ khách (02/01/2027), đủ cách xoá dữ liệu, không có máy chủ của TsuMIND.

## 2. Quyết định

1. Kit không chạm mạng. Kit giữ `PhienChoi` (khách hay tài khoản, khi nào sao lưu), định dạng bản sao lưu, hàm ghép kỷ lục và các màn.
   Lớp Google nằm ở gói riêng trong repo trò chơi, hiện thực `CachDangNhap` và `KhoDamMay`. Trò chơi không truyền `phien` thì không đổi gì.
2. Lần mở đầu có hai nút ngang hàng: đăng nhập Google, chơi với tư cách khách. Chọn khách thì không hỏi lại và không gọi Google.
3. Bản sao lưu nằm ở `drive.appdata` của người chơi, mang một mã ngẫu nhiên thay cho danh tính. Kit không biết email hay tên.
   Dữ liệu mỗi mã nằm riêng trên máy (`tk.<mã>.`); mã trên Drive khác mã đang dùng thì dừng, không ghi, không trộn.
4. Hai bên cùng đổi thì tự ghép theo từng kho (`KhoTienDo.ghep`), không hỏi giữ bản nào. Hàm ghép phải giao hoán, chạy lại không đổi kết quả,
   và ném `FormatException` khi trường nào sai; khi đó cả máy lẫn Drive giữ nguyên.
5. Không ghép khi đang trong ván. Sao lưu chạy khi mở app và khi xong ván.
6. Xoá bản trên Drive, ngắt kết nối, xoá dữ liệu trên máy là ba việc riêng. Xoá bản trên Drive để lại mã nhận kho kèm dấu `da_xoa`,
   trừ khi người chơi chọn xoá cả mã. Gặp dấu đó, hoặc bản trên Drive biến mất, thì mọi máy ngừng tự sao lưu
   cho tới khi người chơi bấm "Sao lưu ngay", để bản vừa xoá không tự sống lại từ máy khác.
7. Drive trống mà máy còn kho của một tài khoản thì hỏi người chơi dùng lại kho nào hay mở kho mới, nêu ngày dùng cuối của từng kho.
8. Lượt chơi có tài khoản mang dấu `tk`; thiếu dấu là lượt của khách, kể cả sau khi chép vào tài khoản.

## 3. Đã cân nhắc

- Cổng `id.tsumind.com`: TsuMIND phải giữ dữ liệu người chơi và trò chơi nối vào máy chủ của TsuMIND.
- Play Games Services: chỉ có trên Google Play; bản APK tải từ website không dựa vào được.
- Facebook: cần máy chủ và doanh nghiệp đã xác minh với Meta. Chưa làm.
- Hỏi người chơi giữ bản nào: chọn nhầm là mất tiến độ; ghép từng kho thì không phải chọn.

## 4. Việc phải xong trước khi phát hành

- Repo trò chơi nâng `.standards` lên bản có nó; khai `network-egress.json` và `.central-login-allow`.
- Lớp Google thật, thử trên điện thoại bằng APK ký khoá phát hành, rà độc lập.
- Trang quyền riêng tư nhắc Google Drive và cách xoá; tờ An toàn dữ liệu.
