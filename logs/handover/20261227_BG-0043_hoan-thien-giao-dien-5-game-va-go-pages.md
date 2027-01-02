# PHIẾU BÀN GIAO - Hoàn thiện giao diện 5 game Android và gỡ 4 Pages cũ

- **Mã phiếu**: BG-0043
- **Từ**: phiên game-kit máy `lm` - **Đến**: phiên game-kit kế tiếp, máy `lm`
- **Thời điểm**: 27/12/2026
- **Trạng thái**: ĐÓNG (02/01/2027)
- **Nhánh git**: không có việc dở; 5 repo game ở `main`, không có tệp chưa commit

## 1. Việc đã làm xong

- 5 game (`lat-manh-ghep`, `noi-hinh-giong-nhau`, `xin-chao-nui-cam`, `chu-chim-vo-canh`, `luyen-go-phim`) có APK 1.0.0 đã ký, công khai ở
  repo `-releases`; `game.tsumind.com/<id>/` có nút tải; đã gỡ `web/`.
- 10 địa chỉ cũ (5 game x `tsumind.com`, `tsudev.com`) đều 301 về `game.tsumind.com/<id>/`, kiểm 27/12/2026. <!-- TMNC-EXCEPTION: tên miền cũ đang chuyển hướng (D-07) -->
- Quy tắc 301: `0e73666b…` (zone `tsumind.com`), `a3901ee5…` (zone `tsudev.com`). Không cần sửa trong phiếu này. <!-- TMNC-EXCEPTION: zone cũ đang chuyển hướng (D-07) -->
- `luyen-go-phim`: Pages đã xoá, DNS `AAAA 100::` proxied. 4 game kia: CNAME proxied trỏ `tsudev-<id>.pages.dev`, Pages còn gắn 2 tên miền. <!-- TMNC-EXCEPTION: tên Pages cũ (D-07) -->
- `trangWeb` của 4 game đã trỏ trang mới trên `main`, CHƯA có trong APK 1.0.0. `luyen-go-phim` chưa đổi.
- Sao lưu khoá ký: `bash ~/.local/bin/sao-luu-khoa-ky.sh --kiem` (LO-0077). Chủ dự án CHƯA xác nhận đã cất khoá giải mã; bản `.age` không để ở Bitwarden.

## 2. Việc dang dở + bước tiếp theo CỤ THỂ

### Phần A - Gỡ tên miền khỏi 4 Pages cũ (làm trước, từng game một)

Thứ tự: `noi-hinh-giong-nhau`, `lat-manh-ghep`, `xin-chao-nui-cam`, `chu-chim-vo-canh`. KHÔNG đụng `nuicam3d`, `studio-nuicam3d`, `phong-nuicam3d`.

- [ ] A0. Lưu bản ghi DNS và danh sách tên miền Pages hiện tại của 4 game ra tệp ngoài repo để lùi được.
- [ ] A1. Gỡ 2 tên miền: `DELETE /accounts/{acc}/pages/projects/tsudev-<id>/domains/<ten-mien>`. Cần quyền Pages Edit: bó <!-- TMNC-EXCEPTION: tên Pages cũ (D-07) -->
      `cloudflare-tsumind-pages`, dùng qua `tsu-kv --tai-khoan may-agent-ghi chay cloudflare-tsumind-pages -- <lệnh>`.
- [ ] A2. NGAY sau đó đọc lại DNS: CNAME có thể đã bị Cloudflare xoá (đã xảy ra với `luyen-go-phim`). Mất thì `POST`, còn thì `PUT` thành
      `AAAA <id> -> 100::`, `proxied: true`, `ttl: 1`, ở cả 2 zone.
- [ ] A3. Chờ >= 60 giây rồi kiểm 3 lượt cách nhau 60 giây, cả 2 tên miền: 301 đúng một lần tới `https://game.tsumind.com/<id>/`, thử thêm đường
      dẫn con. Trượt: gắn lại tên miền vào Pages, trả CNAME cũ, dừng và báo chủ dự án.
- [ ] A4. Đạt mới sang game kế. Xong 4 game: thu hồi token con, xác nhận token không còn trong danh sách, ghi STATE.
- [ ] A5. Xoá 4 project Pages: việc của CHỦ DỰ ÁN (lệnh xoá Pages bị cấm trong cấu hình quyền; không gọi API để đi vòng).

Token DNS: ADR-0031 mục 2.3 cấm phiên thường tạo token con DNS. Chủ dự án đã cho ngoại lệ ở phiên trước, nhưng phiếu không mang uỷ quyền: phiên
mới cần lời đồng ý của chủ dự án NGAY TRONG phiên mình. Khi có: token con `DNS Write`, chỉ 2 zone, hạn 1 ngày, giá trị chỉ trong bộ nhớ tiến
trình, thu hồi trong khối `finally`.

### Phần B - Rà cổng chất lượng của bản 1.0.0

Chưa tìm thấy bằng chứng cổng ADR-0002 mục 3.4 đã đạt trước khi phát hành: 5 repo không có `docs/ARCHITECTURE.md` ghi ngày đạt, không có
`app-integrity.json`, ô "Cổng phát hành" trong `docs/PLAN.md` còn trống. Đừng tích ô theo suy đoán.

- [ ] B1. Đối chiếu từng ô còn trống trong `docs/PLAN.md` của 5 repo với mã và CI; tích ô nào kèm bằng chứng ô đó.
- [ ] B2. Chạy app thật trên giả lập: `~/Android/Sdk/emulator`, `~/Android/Sdk/platform-tools/adb`, `~/tools/flutter`. Máy có sẵn AVD
      `tsulich_a36_x86_64` của TsuLich: tạo AVD riêng cho game, không sửa AVD đó. Android 7.0 là mức thấp nhất phải chạy.
- [ ] B3. Đo khởi động lạnh, khung hình (`--profile`), cỡ chữ hệ thống 1,3 và 2,0, giảm chuyển động, màn 4,7 inch, máy tính bảng, xoay ngang,
      TalkBack. Khung hình trên giả lập chỉ để tham khảo; số chính thức cần máy thật của chủ dự án.

### Phần C - Rà soát và làm lại giao diện từng game

Nhận xét ban đầu, chỉ từ ảnh ở `trang/<id>/anh/` (chưa chạy app, phải kiểm lại ở B2).

**Chung**: màn mở đầu của 5 game gần như một khuôn: nền xám nhạt, logo, đoạn mô tả, chồng nút viền, 3 biểu tượng nhỏ ở dưới. Trái quyết định của
chủ dự án 12/11/2026 "mỗi game có đặc trưng, phong cách, giao diện riêng". Phần trên màn hình trống; mô tả kiểu trang giới thiệu nằm trong game.

| Game | Thấy trong ảnh | Hướng đề xuất |
| --- | --- | --- |
| Lật Mảnh Ghép | Bàn thẻ khá tốt; trống nhiều trên và dưới bàn; chọn cấp là lưới ô trắng, cấp khoá quá mờ | Bàn thẻ co giãn lấp chỗ trống; nền và mặt lưng thẻ theo chủ đề; mở đầu có vài thẻ tự lật; chọn cấp kiểu mảnh ghép nối dần |
| Nối Hình | Ô nhỏ so với màn hình; chọn cấp trùng khuôn Lật Mảnh Ghép; vài hình gần giống nhau về dáng | Ô lớn nhất có thể (>= 48 dp khi vừa màn); đường nối sáng chạy theo hướng, ô tan khi khớp; lộ trình cấp riêng; hình phân biệt được khi mù màu |
| Xin Chào Núi Cấm | Chất liệu riêng tốt nhất nhưng màn mở đầu không dùng; ô nhỏ nên khó đọc chữ trong ảnh; ô bộ sưu tập bị khoá là hình xám trơn | Phong cảnh Núi Cấm làm nền mở đầu; khu chơi lớn hơn; ảnh ô nhỏ bỏ chữ; ghép có nảy và hạt sáng; ô khoá là bóng hình biểu tượng |
| Chú Chim Vỗ Cánh | Cảnh chơi có 3 thời điểm trong ngày nhưng mở đầu trống trơn; vách đá là cột thẳng có nắp, dễ gợi tới khuôn ống nước của game bay có sẵn | Mở đầu là cảnh Núi Cấm có chim bay; vẽ vách đá tự nhiên, măng đá, dây leo để có hình dáng riêng; chim nhiều khung vỗ cánh, nghiêng theo vận tốc |
| Luyện Gõ Phím | Rõ ràng, đúng tính chất công cụ; vùng dưới văn bản trống; dấu đỏ tại chỗ gõ dễ lẫn giữa con trỏ và lỗi | Phong cách bàn phím: phím nổi, phản hồi khi gõ; tách màu con trỏ và lỗi; tận dụng chỗ trống; giữ ít chuyển động để không phân tâm |

- [ ] C1. Chụp mọi màn của từng app (kể cả tạm dừng, kết quả, hướng dẫn, cài đặt, chế độ Tối), ghi bảng lỗi có mức ưu tiên vào một Phase mới ở
      `docs/PLAN.md` từng repo; kế hoạch chung ở Phase G8 `docs/PLAN.md` của game-kit.
- [ ] C2. Gói chung `goi/tsumind_game_kit`: giữ phần kỹ thuật (cài đặt, lưu trữ, kỷ lục, tiếp cận), để mỗi game tự dựng màn mở đầu, nút, nền, chuyển
      màn. Sửa ở `goi/` rồi `node tools/dong-bo-goi-flutter.mjs`; không sửa bản chép `app/goi/`.
- [ ] C3. Làm trọn MỘT game trước (đề xuất Xin Chào Núi Cấm, có sẵn chất liệu), chụp ảnh trước/sau cho chủ dự án xem, rồi làm 4 game còn lại.
- [ ] C4. Mỗi game một PR giao diện, có test giao diện cho luồng chính, CI xanh rồi mới gộp.
- [ ] C5. `luyen-go-phim`: đổi `trangWeb` sang `game.tsumind.com/luyen-go-phim/`; xem lại 4 PR Dependabot #15-#18 cho `/client` (kiểm thư mục còn
      không; đã gỡ thì đóng).
- [ ] C6. Nâng `app/pubspec.yaml` lên `1.1.0+2`; kiểm versionCode của từng ABI lớn hơn bản 1.0.0 để cài đè được. Cập nhật CHANGELOG.
- [ ] C7. Chép ảnh mới bằng `node tools/sinh-gioi-thieu.mjs --lay-anh`, cập nhật `danh-muc.json` (phiên bản, dung lượng, tính năng), gộp, kiểm site.
- [ ] C8. CHỦ DỰ ÁN ký và đăng: `bash tools/ky-phat-hanh-apk.sh <id> --thu`, rồi chạy lại không có `--thu`. Agent tải ẩn danh, kiểm mã băm và chứng
      chỉ ký trùng bản 1.0.0.

Giới hạn thiết kế: 60 khung hình/giây; tôn trọng giảm chuyển động; vùng chạm >= 48 dp; tương phản WCAG AA; APK tải <= 10 MiB mỗi ABI; không quyền
mạng; toàn bộ tiếng Việt; đồ hoạ và âm thanh tự làm, không mô phỏng hình ảnh hay bố cục của một trò chơi có sẵn.

## 3. File liên quan / đang khóa

| Đường dẫn | Lý do | Còn khóa? |
| --- | --- | --- |
| `goi/tsumind_game_kit/lib/src/man_hinh.dart`, `ung_dung.dart`, `chu_de.dart` | khuôn giao diện chung | không |
| `<repo game>/app/lib/giao_dien/` | giao diện riêng | không |
| `<repo game>/app/tool/chup_anh_test.dart` | chụp ảnh app | không |
| `docs/adr/0002-*.md` mục 3.3, 3.4; `docs/adr/0003-*.md` | cổng chất lượng, tên miền | không |

## 4. Phân việc

- Agent tự làm khi chủ dự án giao ở phiên mới: sửa mã, PR, gộp khi CI xanh, triển khai site qua CI, Phần A0-A4.
- Chủ dự án: ký/đăng APK, xoá project Pages, Bitwarden, thử trên máy thật. Agent không đọc vùng khoá của máy, không tạo hay dùng khoá ký.

## 5. Cảnh báo và quyết định quan trọng

- Đổi sang AAAA khi Pages còn gắn tên miền làm web cũ hiện lại, bỏ qua 301 (đã xảy ra 27/12/2026). Phải gỡ tên miền TRƯỚC.
- Kiểm ngay sau khi đổi DNS cho kết quả đạt giả vì thay đổi chưa lan hết.
- API `/pages/projects` chia trang (10 mỗi trang, 18 project): đọc đủ mọi trang, hoặc hỏi thẳng từng project.
- Đợi CI xanh rồi mới gộp: repo không có branch protection nên GitHub không chặn (đã gộp nhầm #37 khi CI đỏ).
- Trước khi sửa repo nào: chạy kiểm một máy trong repo đó (ADR-0055 bộ quy ước mục 2.1 điểm 4).
- `tsumind-standards` do máy khác giữ: chỉ gửi phiếu. Máy DELL làm phiếu KN-0079.
- `nuicam3d` không thuộc phiếu này (repo và phiên riêng, HD-TZZDR).

## 6. Trạng thái cổng kiểm

- CI game-kit #45 xanh. `dong-bo-khung --check` 0 lệch ở lần chạy 26/12/2026 (chạy lại khi mở phiên).

## 7. Kết quả xử lý (agent nhận điền sau khi thực hiện)

Cập nhật 30/12/2026 (máy lm). Phần của agent xong trừ C7, chờ APK 1.1.0 được ký và đăng:
- Phần A: A0-A4 xong 29/12/2026 (3 lượt kiểm 4/4 địa chỉ 301 đúng, token con thu hồi). Còn A5: chủ dự án xoá 4 project Pages.
- Phần B: B1 tích ô có bằng chứng ở 5 repo. B2 đạt: bản phát hành của 5 game chạy trên giả lập Android 7.0, 0 lỗi. B3: cỡ chữ 1,3 và 2,0, giảm
  chuyển động, 4,7 inch, máy tính bảng, ngang có test giao diện; khởi động lạnh, 60 khung hình/giây, TalkBack CHƯA kết luận, cần máy thật.
- Phần C: C1-C6 xong, đã gộp: xin-chao #23, lat-manh-ghep #26, noi-hinh #26, chu-chim #26, luyen-go-phim #56, gói chung game-kit #53. Chủ dự án uỷ
  quyền duyệt giao diện 29/12/2026. C7 làm cùng lúc ghim APK 1.1.0 (cách làm ở `logs/STATE.md`). C8: chủ dự án ký và đăng.
- Giới hạn: Nối Hình cấp 7-8 trên máy hẹp có ô khoảng 43-47 dp, dưới 48 dp. Không khoá tệp ở `LOCKS.md` của 4 repo game làm sau trước khi sửa (sót).

Đóng 02/01/2027: C7 và C8 xong, các bản từ 1.1.0 tới 1.2.0 / 1.3.0 đã ký, đăng và lên site. Phần còn lại theo dõi ở chỗ khác:
- Khung hình trên máy thật: PLAN G16.
- A5, xoá 4 project Pages cũ: việc của chủ dự án.
