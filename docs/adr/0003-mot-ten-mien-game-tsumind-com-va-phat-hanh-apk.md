# ADR-0003: Một tên miền `game.tsumind.com/<id>/` cho mọi trang trò chơi; APK phát hành trên GitHub Releases trước, Google Play sau

- **Trạng thái**: ĐÃ CHẤP NHẬN
- **Ngày**: 25/12/2026
- **Người quyết định**: chủ dự án TsuMIND (trả lời trực tiếp 4 câu hỏi ở phiên có người trên laptop LM, 25/12/2026; giao agent chọn
  phương án cho Núi Cấm 3D)
- **Bổ sung**: [ADR-0002](0002-tro-choi-la-app-android-truoc-bo-choi-tren-trinh-duyet.md) (giữ nguyên quyết định app Android trước)
- **Lệch bộ quy ước**: quy tắc tên miền sản phẩm của bộ quy ước (`ECOSYSTEM_IDENTITY.md`: mỗi sản phẩm một tên miền phụ). Đã gửi
  phiên điều phối bằng phiếu kênh LK-0001 LM-129 (mục 6)

## 1. Bối cảnh

Sau ADR-0002, trang web của mỗi game chỉ còn là trang giới thiệu tĩnh sinh từ `danh-muc.json` (`tools/sinh-gioi-thieu.mjs`). Nhưng
hạ tầng vẫn như thời còn chơi trên web: 6 tên miền phụ `<id>.tsumind.com`, 6 project Cloudflare Pages `tsudev-<id>`, 6 bản `_headers`, <!-- TMNC-EXCEPTION: tên project Pages / tên miền cũ đang chạy, cần chuyển hướng (D-07) -->
6 lượt triển khai. Một trang tĩnh vài chục KB không cần 6 bộ hạ tầng.

## 2. Quyết định

### 2.1. Tên miền

- Mọi trang trò chơi ở **`https://game.tsumind.com/<id>/`**; `https://game.tsumind.com/` là danh mục mọi game. Một project Pages
  `tsumind-game`, dựng **từ game-kit** (nơi đã có `danh-muc.json`, bộ sinh, CSS, ảnh): `node tools/sinh-gioi-thieu.mjs --site <thư mục>`.
- Repo game không còn `web/` để triển khai: chỉ còn `app/` (mã app) và ảnh chụp app. Ảnh + logo + `og-image` của mỗi game nằm ở
  `trang/<id>/` trong game-kit (chép một chiều bằng `--lay-anh`, nguồn là `app/tool/chup_anh_test.dart` của repo game).
- Tên miền phụ cũ `<id>.tsumind.com` và `<id>.tsudev.com` chuyển hướng **301 vĩnh viễn** sang `game.tsumind.com/<id>/` (giữ đường <!-- TMNC-EXCEPTION: tên project Pages / tên miền cũ đang chạy, cần chuyển hướng (D-07) -->
  dẫn con) bằng Cloudflare Bulk Redirects, giữ tối thiểu 12 tháng. Project Pages cũ chỉ gỡ sau khi chuyển hướng đã chạy và kiểm
  bằng `curl -I` (việc của chủ dự án, ADR-0032: không xoá tài nguyên khi chưa có lối lui).
- **Cơ chế chuyển hướng (sửa 26/12/2026)**: dùng **Single Redirect** theo zone thay cho Bulk Redirects. Zone `tsudev.com` đã có <!-- TMNC-EXCEPTION: tên miền / tên Pages cũ đang chuyển hướng (D-07) -->
  quy tắc chung `<sp>.tsudev.com -> <sp>.tsumind.com` (phiên điều phối, TM7) và Single Redirect chạy TRƯỚC Bulk Redirects, nên Bulk <!-- TMNC-EXCEPTION: tên miền / tên Pages cũ đang chuyển hướng (D-07) -->
  không bao giờ tới lượt. Game-kit giữ một quy tắc riêng mỗi zone (`tsumind-game-kit: <id>...`), đặt trước quy tắc chung ở `tsudev.com`, <!-- TMNC-EXCEPTION: tên miền / tên Pages cũ đang chuyển hướng (D-07) -->
  đích `wildcard_replace(full_uri, "*://*.<zone>/*", "https://game.tsumind.com/${2}/${3}")` (giữ đường dẫn con + truy vấn, chừa
  `/.well-known/`). Thêm game: thêm host vào `http.host in {...}` của cả hai quy tắc. Token: `cloudflare-tsumind-game-redirect.env`.
- **Ngoại lệ Núi Cấm 3D**: nếu bản 3D còn chạy trên web (mục 2.3), nó giữ tên miền riêng (Vite base, route Workers và studio quản trị
  không đặt được dưới đường dẫn con); trang giới thiệu của nó vẫn ở `game.tsumind.com/nuicam3d/`.

Phương án đã loại: `tsumind.com/game/<id>/` (gắn vào repo trang chủ của phiên khác, phụ thuộc chéo); giữ tên miền phụ riêng (6 bộ hạ
tầng cho 6 trang tĩnh).

### 2.2. Bỏ hẳn chơi trên trình duyệt (khẳng định ADR-0002)

5 game hạng C không có bản chơi web nào, kể cả demo: một mã nguồn Flutter duy nhất. Flutter web bị loại vì nặng (2-5 MB engine) và
khởi động chậm trên máy yếu - đúng thứ ADR-0002 muốn bỏ.

### 2.3. Núi Cấm 3D: chỉ Android, đo trước rồi chọn (agent chọn theo uỷ quyền)

- **Bỏ khỏi phạm vi**: Windows, macOS, Linux, Steam, App Store, Microsoft Store. Đóng băng `native/` (Tauri) - giữ trong lịch sử git,
  không phát triển tiếp. Studio quản trị giữ là web (công cụ, không phải trò chơi).
- **Không viết lại bằng Godot ngay**: repo có 626 commit, đường dựng địa hình thật (DEM, OpenStreetMap, ảnh vệ tinh), studio và
  backend Workers; viết lại là rủi ro lớn khi chưa có số đo nào về bản hiện tại trên Android.
- **Bước 1 - đo** bản build hiện tại trên Android tầm trung (Chrome, máy thật): khung hình p95, khung > 50 ms, khởi động tới cảnh
  đầu, bộ nhớ. **Đạt** (≥ 30 khung hình/giây ổn định, khởi động ≤ 5 giây, bộ nhớ ≤ 600 MB) ⇒ đóng gói APK bằng TWA (Bubblewrap) qua
  CI, dùng lại toàn bộ mã. **Không đạt** ⇒ **bước 2**: làm thử Godot 4 có hạn (2 tuần: địa hình + camera + một điểm tham quan, đo cùng
  tiêu chí); chỉ khi bản thử đạt mới quyết định viết lại.
- Repo có phiên riêng: game-kit chỉ gửi phiếu (`logs/handover/` của repo đó), không sửa mã hộ.

### 2.4. Phát hành APK

- **Giai đoạn A1**: APK ký khoá phát hành, đăng trên Release của repo công khai `TsuGameLabs/tsumind-<id>-releases` (tách ABI, kèm
  SHA-256). Khoá ký chỉ chủ dự án nắm, ở Environment duyệt tay (ADR-0022 bộ quy ước). Trang giới thiệu đổi `app.trang_thai` sang
  `da-phat-hanh` + `apk_url`.
- **Ký ngoại tuyến (sửa 25/12/2026)**: org TsuGameLabs ở gói GitHub miễn phí, repo riêng tư không đặt được người duyệt bắt buộc cho
  Environment (HTTP 422). Khoá trong secret không có người duyệt thì mọi workflow trên `main` ký được, trái ADR-0022 mục 2.2.1. Nên khoá
  KHÔNG lên GitHub: CI dựng APK, chủ dự án chạy `tools/ky-phat-hanh-apk.sh` (ký lại bằng khoá ở `~/.config/tsumind/ky-apk/`, kiểm vân
  tay, đăng); khoá tạo bằng `tools/tao-khoa-ky-apk.sh`. Hướng dẫn: `docs/PHAT_HANH.md`.
- **Tải ngay trên website (sửa 29/12/2026)**: trang giới thiệu không dẫn sang GitHub nữa (`PRODUCT_POLICY.md` 3.10, ADR-0046 bộ quy
  ước). CI tải APK đã ký từ repo `-releases`, đối chiếu SHA-256 ghim ở `app.apk` (thay `apk_url`, `dung_luong`), phục vụ tại
  `game.tsumind.com/tai/<tệp>`. `chon-apk.js` chọn arm64-v8a hoặc armeabi-v7a theo thiết bị, báo rõ khi thiết bị không cài được;
  trình duyệt thường không cho biết kiến trúc nên mặc định arm64-v8a và luôn có liên kết bản 32-bit.
- **Giai đoạn A2**: Google Play khi qua cổng: có người chơi thật, 2 tuần không lỗi nghiêm trọng, chính sách quyền riêng tư ở
  `game.tsumind.com/<id>/` (đã có mục Quyền riêng tư), AAB ký.
- **Giai đoạn B** (nền tảng khác): chỉ khi có nhu cầu đo được, mỗi nền tảng một ADR.

## 3. Hệ quả

- (+) 1 project Pages, 1 CSP, 1 luồng triển khai CI, 1 bản ghi DNS thay cho 6; trang danh mục chung; đổi mẫu một lần cho mọi game.
- (+) Repo game nhẹ hẳn (không còn `web/`, khung web, `tools/` web, cổng `kiem-tra` web).
- (-) Liên kết cũ phụ thuộc chuyển hướng 301 trong 12 tháng; tên miền phụ cũ phải giữ trong DNS tới khi gỡ.
- (-) Ảnh app phải chép về game-kit sau mỗi lần đổi giao diện (`--lay-anh`), có thể lệch nếu quên - `--check` báo lệch.

## 4. Thực hiện (Phase G2, thay kế hoạch G2 cũ "trang ở từng repo")

1. Bộ sinh `--site`: danh mục + trang từng game, tài sản dùng chung một lần, `canonical` `https://game.tsumind.com/<id>/`. (PR này)
2. Đóng các PR "trang giới thiệu ở từng repo" (#18 của 4 repo): thay bằng site tập trung.
3. Workflow triển khai `game.tsumind.com` theo mẫu `tsumind-org/app-lich` `trien-khai-web.yml` (Environment `production` chỉ nhánh
   `main`, secret riêng của repo, kiểm dạng secret, tự tạo project, gắn tên miền) - Phase sau, cần chủ dự án đặt secret, qua rà làn C.
4. Chuyển hướng 301 (Single Redirect - xem ghi chú sửa ở mục 2.1) rồi gỡ `web/` khỏi repo game - sau khi có APK đầu tiên (không để người dùng mất chỗ chơi).
   **Sửa 26/12/2026 (chủ dự án xác nhận ở phiên game-kit, quyết định gốc từ phiên luyen-go-phim PR #43)**: chưa có người chơi thật
   nên BỎ điều kiện "sau khi có APK đầu tiên": mọi game (trừ ngoại lệ Núi Cấm 3D) chuyển 301 + gỡ `web/` ngay, trang hiện "sắp ra
   mắt" tới khi có APK. Bỏ luôn mốc giữ Pages cũ 12 tháng (mục 2.1, mục 3): gỡ project Pages `tsudev-<id>` khi 301 đã kiểm `curl` <!-- TMNC-EXCEPTION: tên miền / tên Pages cũ đang chuyển hướng (D-07) -->
   (vẫn là việc chủ dự án, ADR-0032). Giữ nguyên: cổng chất lượng ADR-0002 mục 3.3 + 3.4 và ký APK ngoại tuyến (`docs/PHAT_HANH.md`).
5. Phiếu Núi Cấm 3D (mục 2.3) và phiếu bộ quy ước LM-129.

## 5. Lựa chọn còn mở

- Tên project Pages cuối cùng (`tsumind-game`) và việc có đặt `game.tsumind.com` dưới Cloudflare Access trước khi công bố hay không.
