# ADR-0002: Trò chơi TsuMIND phát hành bằng ứng dụng cài đặt, Android trước; bỏ chơi trực tiếp trên trình duyệt

- **Trạng thái**: ĐÃ CHẤP NHẬN
- **Ngày**: 25/12/2026
- **Người quyết định**: chủ dự án TsuMIND (yêu cầu trực tiếp ở phiên có người trên laptop LM, 25/12/2026; giao agent chọn phương án
  chuyên nghiệp, hiện đại, tối ưu nhất)
- **Thay thế**: [ADR-0001](0001-web-truoc-san-sang-dong-goi.md) (web trước, PWA + Tauri + Capacitor) cho mọi game hạng C; phần ADR-0001
  về nhóm 3D chuyển sang mục 3.5 dưới đây
- **Lệch bộ quy ước**: ADR-0009 bộ quy ước (Website → Windows → Android; trò chơi trình duyệt = website + PWA). Cần thêm dòng
  "TsuGameLabs - Android trước, bỏ bản chơi web" vào mục 4 ADR-0009; đã gửi phiên điều phối bằng phiếu kênh LK-0001 (mục 6)

## 1. Bối cảnh

- Giao diện chơi trên website của các game đang lỗi hiển thị (bố cục vỡ theo kích thước màn hình, bảng điều khiển chồng lên khung chơi).
  Mỗi game tự dựng DOM + CSS + Canvas riêng (`web/game.js` tới 4.694 dòng, `web/game.css` tới 2.280 dòng), nên sửa một chỗ không
  sửa được game khác.
- Chủ dự án yêu cầu (25/12/2026, nguyên ý): loại bỏ chơi trực tiếp trên trình duyệt; phát hành trò chơi bằng phần mềm/app chuyên nghiệp
  **gọn nhẹ, mạnh mẽ, đầy đủ, không giật lag**; **ưu tiên Android trước**; xây dựng hoàn thiện từng trò chơi.
- Danh mục (`danh-muc.json`): 4 game 2D casual hạng C (`xin-chao-nui-cam`, `chu-chim-vo-canh`, `lat-manh-ghep`,
  `noi-hinh-giong-nhau`), 1 game luyện tập có bản máy tính Tauri (`luyen-go-phim`), 1 game 3D thế giới mở hạng A (`nuicam3d`).
- Ràng buộc giữ nguyên từ ADR-0001: 0 đồng, dữ liệu D0, người chơi có trẻ em (không quảng cáo, không phân tích hành vi, không mạng).

## 2. Các phương án đã cân nhắc (cho game 2D trên Android)

| Phương án | Ưu | Nhược | Kết luận |
| --- | --- | --- | --- |
| A. Bọc web hiện có bằng WebView (Capacitor / Tauri mobile) | Không viết lại | Mang nguyên lỗi bố cục sang app; WebView trên máy Android tầm thấp giật khi GC JavaScript; bố cục DOM không hợp màn hình dọc | Loại |
| B. Kotlin + Jetpack Compose / Canvas gốc | APK nhỏ nhất (3-5 MB), nhanh nhất | Mỗi game viết hai lần nếu sau này có Windows; bộ quy ước chọn Flutter làm mặc định cho app điện thoại | Loại |
| C. **Flutter + Flame**, lõi luật chơi Dart thuần tách khỏi engine | Vẽ gốc bằng Impeller (không WebView), 60-120 khung hình/giây ổn định; tải về khoảng 8 MB mỗi ABI; một mã cho Android rồi Windows (Flutter desktop, ADR-0009 cho phép); cùng Flutter 3.50.3 với TsuLich nên CI và bài học dùng chung (`LANGUAGE_SELECTION.md` 5.2, 5.4) | Phải viết lại phần giao diện từng game (luật chơi chuyển gần như 1-1) | **Chọn** |
| D. Godot 4 | Có editor, mạnh cho 3D | APK từ 25 MB; GDScript ngoài danh sách ngôn ngữ của bộ quy ước; quá nặng cho game 2D nhỏ | Giữ cho 3D (mục 3.5) |
| E. Unity / Unreal | Mạnh | Có phí/điều khoản doanh thu, nặng, đóng | Loại |

## 3. Quyết định

### 3.1 Nền tảng và kênh

1. **Mọi game phát hành bằng ứng dụng cài đặt; Android là nền tảng đầu tiên.** Windows làm sau khi bản Android đạt cổng mục 3.4, từ
   cùng mã Flutter. iOS/macOS/Linux theo ADR-0009 mục 2.4 (dừng, chủ dự án ấn định).
2. **Bỏ chơi trên trình duyệt.** `https://<nhan_mien>.tsumind.com` vẫn tồn tại (ADR-0009: mỗi sản phẩm có website riêng) nhưng chỉ là
   **trang giới thiệu**: tên, mô tả, ảnh chụp app, cách chơi, nền tảng đang phát triển, nút tải khi đã phát hành, `/privacy`, `/terms`.
   Không còn mã chơi game trong `web/`. Trang giới thiệu dựng từ một mẫu chung trong `khung/` để mọi game cùng bố cục.
3. Kênh Android: Google Play (cập nhật do Play lo) + APK ký trên Release GitHub của repo công khai `TsuGameLabs/tsumind-<id>-releases`
   (ADR-0001 mục 4, giữ). Khoá ký phát hành chỉ ở Environment do chủ dự án duyệt tay (ADR-0022 2.2.1 bộ quy ước); agent không giữ,
   không tạo, không duyệt.

### 3.2 Công nghệ (game 2D)

| Lớp | Chọn | Ghi chú |
| --- | --- | --- |
| Ngôn ngữ, khung | Dart 3 + Flutter **3.50.3** (ghim, cùng TsuLich) | `analysis_options.yaml` bật `strict-casts`, `strict-inference`, `strict-raw-types`; cảnh báo = lỗi |
| Engine | Game theo lượt (lật thẻ, nối hình, ghép số) vẽ bằng widget Flutter + `CustomPainter`. Game thời gian thực ít thực thể (Chú Chim: một nhân vật, vài vách) dùng `Ticker` đồng bộ vsync + vật lý bước cố định 1/120 giây trong lõi Dart thuần + một `CustomPainter`; Flame (2D) chỉ khi game cần nhiều thực thể, va chạm phức tạp hoặc sprite sheet | Không thêm engine khi không cần: ít phụ thuộc, APK nhỏ, lõi test được không cần engine. Sửa 25/12/2026 khi làm G4: Flame không đem lại gì cho một màn vài thực thể |
| Lõi luật chơi | Gói Dart thuần `lib/loi/` không import Flutter; kiểm bằng `flutter test` (đơn vị) | Logic tách khỏi engine (`LANGUAGE_SELECTION.md` mục 5.2) |
| Khung dùng chung | Gói `tsumind_game_kit` ở `goi/tsumind_game_kit/` của repo này: chủ đề màu/chữ theo `DESIGN_SYSTEM.md`, màn mở đầu, thanh trên, hộp thoại tạm dừng/kết thúc, cài đặt (âm thanh, rung, giảm chuyển động), lưu tiến độ có phiên bản, âm thanh, phản hồi rung, nhận diện TsuMIND | Repo game riêng tư nên không dùng git dependency chéo repo trong CI: `tools/dong-bo-goi-flutter.mjs --apply` chép một chiều vào `app/goi/tsumind_game_kit/` (như khung web), `NGUON.txt` ghi commit |
| Dữ liệu | `shared_preferences` cho tiến độ/điểm (D0); có phiên bản + di trú | Không tài khoản, không đồng bộ |
| Quyền Android | `VIBRATE`; từ bản 1.1.1 thêm đúng ba quyền của cổng cập nhật (APP_INTEGRITY.md 2.1, 2.7): `INTERNET` (một GET bản kê ở `tsumind.com`, tải APK ở `game.tsumind.com`, không gửi dữ liệu người chơi), `REQUEST_INSTALL_PACKAGES`, `POST_NOTIFICATIONS`. Không quyền nào khác. `allowBackup="false"` | Kiểm trong CI bằng `aapt2 dump permissions`; `check-network-egress.sh` |

### 3.3 Chuẩn "gọn nhẹ, mạnh mẽ, đầy đủ, không giật lag" (cổng đo được)

| Tiêu chí | Ngưỡng |
| --- | --- |
| Kích thước | APK tách ABI (`arm64-v8a`, `armeabi-v7a`): dung lượng **tải** (nén gzip, gần với Play/trình duyệt) ≤ 10 MiB; APK thô ≤ 20 MiB. Số đo 25/12/2026 (Lật Mảnh Ghép): engine `libflutter.so` 11,3 MB lưu không nén (Android ≥ 6.0) nên thô 16,8 MB, tải 7,9 MB. Dựng `--obfuscate --split-debug-info`; AAB cho Play |
| Khởi động lạnh | ≤ 2 giây tới màn chơi trên máy tầm trung (Android 10+, 4 GB RAM) |
| Khung hình | Theo `.standards/docs/TESTING_QUALITY.md` mục 8.1 (sửa 02/01/2027, phiếu kênh #69): trong lúc chơi không khung nào > 51 ms, tối đa 0,1% số khung > 32 ms, không chậm dần; đo trên điện thoại thật bằng bản phát hành |
| Hỗ trợ | `minSdk` 24 (Android 7.0), `targetSdk` theo mức Play hiện hành (36); dọc là chính, xoay ngang không vỡ bố cục; màn 4,7-7 inch và máy tính bảng |
| Đầy đủ | Màn mở đầu, chọn cấp/chặng, hướng dẫn cách chơi lần đầu, tạm dừng/tiếp tục (tự tạm dừng khi rời app), kết quả + sao, kỷ lục, cài đặt âm thanh/rung, giới thiệu + quyền riêng tư; toàn bộ tiếng Việt (ADR-0021) |
| Tiếp cận | Vùng chạm ≥ 48 dp, tương phản đạt WCAG AA, tôn trọng "giảm chuyển động" và cỡ chữ hệ thống |
| Kiểm thử | Đơn vị cho lõi luật chơi (phủ mọi luật), widget test cho luồng màn chính; CI dựng APK ở mọi PR |

### 3.4 Cổng phát hành Android

CI xanh (phân tích, test, dựng APK/AAB, kiểm quyền, kiểm kích thước) + chơi thử trên máy thật đạt mục 3.3, gồm phép đo `TESTING_QUALITY.md` 8.1 + trang giới thiệu
có ảnh chụp app thật + `app-integrity.json` khai `platforms: ["android"]`. Ghi ngày đạt vào `docs/ARCHITECTURE.md` của repo game.

### 3.5 Game 3D (`nuicam3d`) và game luyện tập (`luyen-go-phim`)

- `nuicam3d` do phiên riêng của repo đó làm (AGENTS.md B.3). Hướng: đánh giá Godot 4 xuất Android (đường lui đã ghi ở ADR-0001 mục 5)
  so với giữ three.js trong vỏ gốc, bằng số đo khung hình trên máy Android tầm trung; quyết định ghi ADR trong repo đó.
- `luyen-go-phim` đã có bản Windows (Tauri). Bản Android viết bằng Flutter theo mục 3.2 sau bốn game hạng C; bàn phím ảo và bàn phím
  rời đều phải chạy. Bản chơi web của nó cũng chuyển thành trang giới thiệu.

### 3.6 Thứ tự làm

| Phase | Việc |
| --- | --- |
| G0 | ADR này, kế hoạch G1-G7 vào `docs/PLAN.md` của game-kit và từng repo game; phiếu gửi bộ quy ước |
| G1 | Gói `tsumind_game_kit` + app Android **Lật Mảnh Ghép** hoàn chỉnh (game theo lượt đơn giản nhất, làm mẫu) |
| G2 | Mẫu trang giới thiệu trong `khung/`, thay bản chơi web của cả 6 game; `danh-muc.json` thêm trường nền tảng; deploy chỉ qua CI |
| G3 | App Android **Nối Hình Giống Nhau** |
| G4 | App Android **Chú Chim Vỗ Cánh** (thời gian thực: `Ticker` + bước cố định + `CustomPainter`, xem mục 3) |
| G5 | App Android **Xin Chào Núi Cấm** |
| G6 | App Android **Luyện Gõ Phím** |
| G7 | Phiếu cho phiên `nuicam3d` (mục 3.5) |

## 4. Hệ quả

- (+) Một khung giao diện dùng chung cho mọi game: lỗi bố cục sửa một lần ở gói, không còn 6 bộ CSS riêng.
- (+) Vẽ gốc, không WebView: hết giật do GC JavaScript, chạy được không mạng, không quyền mạng.
- (-) Sàn kích thước của engine Flutter khoảng 11 MB không nén mỗi ABI; game nhỏ vẫn tải khoảng 8 MB.
- (+) Cùng stack và CI với TsuLich: bài học Flutter/Android dùng chung.
- (-) Mất "mở link là chơi". Người chơi phải cài app; bù lại bằng trang giới thiệu rõ ràng và APK nhỏ.
- (-) Phải viết lại giao diện từng game; luật chơi chuyển gần như 1-1 từ `web/` (giữ bản web trong lịch sử git để đối chiếu).
- (-) Khung đồng bộ web (`khung/web/shared/`) và `tsumind-game-core.js` dừng phát triển khi game cuối chuyển xong; giữ tới lúc đó.

## 5. Đường lùi

Một game không đạt mục 3.3 sau khi đã tối ưu (đo bằng `--profile` trên máy thật) ⇒ riêng game đó chuyển sang Flame đầy đủ hoặc Godot 4;
các game khác không ảnh hưởng vì mỗi game một repo. Gói `tsumind_game_kit` không phụ thuộc Flame, nên bỏ Flame ở một game không đụng gói.

## 6. Việc phát sinh ngoài repo

- [ ] Phiên điều phối: thêm dòng TsuGameLabs vào ADR-0009 mục 4 (phiếu LK-0001 LM-128).
- [ ] `tsumind.com/apps`: thẻ game đổi từ "Chơi ngay" sang trang giới thiệu + nền tảng Android (phiếu `WEB` khi G2 xong).

## Cập nhật 30/12/2026 - cổng cập nhật (bản 1.1.1)

Điều kiện "không `INTERNET`" ở mục 3.4 đổi theo APP_INTEGRITY.md (cổng phiên bản `MUST`, chủ dự án yêu cầu trực tiếp ngày 30/12/2026): game kiểm bản kê có chữ ký, khoá bản cũ, cập nhật một chạm bằng mô tả gói ký. Mạng chỉ đi hai đường E1 (bản kê `tsumind.com`) và tải APK (`game.tsumind.com`); dữ liệu chơi vẫn chỉ ở thiết bị. Mã nằm ở gói chung `goi/` (mô-đun `cap_nhat`), không ở từng game.
