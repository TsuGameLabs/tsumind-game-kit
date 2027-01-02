# Nhật ký thay đổi

Định dạng theo `.standards/docs/VERSIONING.md` mục 3.

## [Chưa phát hành]

### Thêm

- Gói Flutter chung 0.8.0: phiên chơi có chế độ khách và đăng nhập tuỳ chọn, màn chọn lối vào, mục "Tài khoản và dữ liệu" trong Cài đặt, tự ghép
  bản sao lưu (`PhienChoi`, `KhoTienDo`, `SoKyLuc.ghep`; ADR-0007). Kit không gọi mạng; chưa trò chơi nào dùng.
- Trang Hợp Nhất Hình Tròn nói rõ việc sao lưu Google Drive và dẫn tới chính sách riêng (`app.dang_nhap_google`, `app.rieng_tu_url`).
- Trang `game.tsumind.com/nuicam3d/` cho app Núi Cấm 3D (sắp ra mắt). Bộ sinh trang nhận trò chơi nằm ngang (`app.huong`) và app có dùng mạng
  (`app.mang`, `app.rieng_tu`).
- Site trò chơi có bộ chọn giao diện Sáng / Tối / Hệ thống ở chân trang, mặc định theo hệ thống.
- Gói Flutter chung có bộ âm thanh riêng (7 tiếng, tự tổng hợp bằng `tools/sinh-am-thanh.py`, không lấy từ nguồn ngoài) phát qua `SoundPool` của Android:
  `AmThanh`, `PhanHoi.tieng`. `moTamDung` nhận `ghiChu`; `moKetQua` nhận `sao: null` cho lượt không chấm sao.
- Tải APK ngay trên `game.tsumind.com/tai/` thay cho liên kết GitHub; trang chọn tệp 64-bit hay 32-bit theo thiết bị, báo rõ khi thiết bị không cài
  được, kèm hướng dẫn cài và SHA-256. `tools/tai-apk.mjs` ghim, tải và kiểm tệp; CI kiểm lại tệp trên site sau khi triển khai. Thêm trang `404.html`.

### Sửa
- Mục Quyền riêng tư ở trang trò chơi và màn Giới thiệu chỉ mô tả nơi lưu tiến độ và kết nối mạng, bỏ "không tài khoản", "không thu thập dữ liệu".
- Trang trò chơi và màn Giới thiệu của gói Flutter chung viết lại lời giới thiệu, bỏ dòng Giá; nút giấy phép đổi thành "Giấy phép phần mềm".
- Gói Flutter chung: lượt chơi 0 điểm không còn được báo "Kỷ lục mới!" và không vào bảng kỷ lục.
- Gói Flutter chung: màu nhấn chế độ Tối đạt 4,5:1; hộp hướng dẫn, tạm dừng, kết quả không tràn ở cỡ chữ 2,0; biểu tượng thanh trạng thái
  đọc được trên AppBar trong suốt. `dong-bo-goi-flutter.mjs` thêm `--chi <id>`.

- Trang trò chơi ghi đúng dung lượng tải (trước ghi 8 MB, thật 14-18 MB); Luyện Gõ Phím không còn ghi Windows vì chưa có bản tải.

### Sửa
- Gói Flutter chung: màu nhấn chế độ Tối đạt 4,5:1; hộp hướng dẫn, tạm dừng, kết quả không tràn ở cỡ chữ 2,0; biểu tượng thanh trạng thái
  đọc được trên AppBar trong suốt. `dong-bo-goi-flutter.mjs` thêm `--chi <id>`.

- `khung/.github/workflows/standards.yml`: nhận phần chọn máy chạy CI dự phòng (ADR-0064) đã có ở các repo app, để lần đồng bộ khung sau không xoá mất.
  Ghim Node `26.15.0` (bản liền trước chuẩn 26.15.1, còn được phép) thay cho `24`.
- `tools/dong-bo-khung.mjs`: xét repo còn `web/`, `client/` hay không theo git, không theo thư mục trên đĩa. Thư mục `client/` chỉ còn tệp bị bỏ qua
  từ bản dựng cũ không còn làm `--check` báo lệch nhầm, `--apply` không còn chép khung vào đó (LM-138). Thêm `tests/dong-bo-khung.test.mjs`.

### Thêm

- `docs/SAO_LUU_KHOA_KY.md`: cơ chế, cấu hình cho máy khác kéo, diễn tập khôi phục, xử lý lỗi của sao lưu khoá ký (KN-0079).

### Thay đổi

- `tools/cloudflare.py` lấy token từ kho qua `tsu-kv chay <bó> -- ...` (ADR-0058), không còn đọc tệp token; bỏ biến `TSUMIND_CF_ENV`, việc cần quyền khác
  thì gọi đúng bó của việc đó.
- Sao lưu khoá ký dùng công cụ chung của bộ quy ước ở `~/.local/bin/sao-luu-khoa-ky.sh`; bỏ `tools/sao-luu-khoa-ky.sh` vì có bốn lỗi báo đạt nhầm
  (LO-0077). `tools/tao-khoa-ky-apk.sh` dừng khi sao lưu chưa cài hoặc đang trượt. `docs/PHAT_HANH.md`: khoá giải mã và bản `.age` ở hai nơi khác nhau.

### Thêm

- Triển khai `game.tsumind.com` qua CI (ADR-0003): `.github/workflows/trien-khai-site.yml` chép từ `tsumind-org/app-lich`
  `trien-khai-web.yml` (đã qua hai lượt rà độc lập): chờ CI xanh trên đúng commit, Environment `production` chỉ nhánh `main`, kiểm
  dạng secret trước khi gọi Cloudflare, test + dựng site bằng bộ sinh, wrangler ghim chính xác ở gói riêng `tools/trien-khai`, tự tạo
  project Pages `tsumind-game`, gắn tên miền + bản ghi DNS. `.nvmrc` 26.15.0.

### Thêm

- Phát hành APK ký ngoại tuyến (ADR-0003 mục 2.4): `tools/tao-khoa-ky-apk.sh` (khoá PKCS12 RSA 4096 mỗi game, mật khẩu ngẫu nhiên
  trong tệp 600, không ghi đè), `tools/ky-phat-hanh-apk.sh` (APK của đúng commit `main` -> ký lại v2/v3 -> kiểm vân tay -> SHA256SUMS ->
  Release ở repo `-releases`; `--thu`, `--nhap`); `docs/PHAT_HANH.md` (tạo token Cloudflare + đặt secret, tạo khoá, phát hành).
  Environment `production` (chỉ `main`) đã tạo cho triển khai `game.tsumind.com`.

### Thêm

- Site trò chơi `game.tsumind.com` (ADR-0003): `tools/sinh-gioi-thieu.mjs --site` dựng danh mục `/` + trang `/<id>/` (chỉ HTML + CSS,
  JSON-LD `SoftwareApplication`) từ `danh-muc.json` (thêm `site`, `nen_tang` cho mọi game, `app` cho 5 game); `--lay-anh` / `--check-anh`
  cho ảnh app ở `trang/<id>/`; `tools/sinh-tai-san-site.py` sinh tài sản chung (favicon 11 KB, og-image, manifest, `_headers` CSP
  `default-src 'none'`); `khung/web/shared/gioi-thieu.css`; `khung/tools/kiem-tra.mjs` cho phép không gian tên `schema.org`; 19 test.

### Thay đổi

- Gói Flutter `goi/tsumind_game_kit` 0.1.0 (ADR-0002, Phase G1): chủ đề TsuMIND Sáng/Tối, kho lưu có phiên bản + di trú,
  cài đặt (âm thanh, rung, giảm chuyển động), kỷ lục + mở khoá cấp, màn mở đầu/cài đặt/giới thiệu, hướng dẫn, hộp thoại tạm
  dừng/kết quả, tự tạm dừng khi rời app; 13 test. `tools/dong-bo-goi-flutter.mjs` chép gói vào `app/goi/` của repo game;
  workflow `goi-flutter.yml` (phân tích `--fatal-infos` + test).
- `danh-muc.json`: `thu_muc` trùng tên repo (`tsumind-<id>`), thư mục máy ở `~/projects/TsuGameLabs/` (ADR-0049, 24/12/2026);
  thêm game mới thì tạo repo Private trên GitHub rồi clone, không `git init`.
- `tools/cloudflare.py`: chỉ dùng token Pages tầng 1 `cloudflare-tsumind-pages.env` (ADR-0003); bỏ dự phòng token hạ tầng
  quyền rộng và token cũ đã hết hạn; ghim account; chặn tệp token mở quyền; thiếu/sai ⇒ báo lỗi, thoát 2.
- TM7 - đổi tên TsuDEV → TsuMIND (01/12/2026): chữ hiển thị, định danh mã, tệp khung `tsumind-chan-trang.{js,css}`,
  `tsumind-game-core.js`, công cụ `tools/chuan-hoa-tsumind.py` (tên cũ còn tệp chuyển tiếp tới TM11), chân trang dùng
  biểu tượng cú TsuMIND (`tsumind-symbol-*.webp`), bộ thương hiệu dự phòng `brand/nguon/` lấy từ bộ quy ước v10.7.0.
- `danh-muc.json`: tên miền gom về MỘT chỗ (`mien.hien_hanh` / `mien.dich`, mỗi game `nhan_mien` thay `ten_mien`);
  `khung_tep_bo` liệt kê tệp khung đã đổi tên để `dong-bo-khung --apply` và `chuan-hoa-tsumind` gỡ khỏi repo game.
- `tools/cloudflare.py` đọc token ở `~/.config/tsumind/` (đường dẫn cũ là dự phòng); `tools/chromium/` sửa đường dẫn
  `playwright-core` gãy sau khi repo liên hệ đổi tên.
- Token thiết kế TsuMIND v4.0.0 (`khung/web/shared/tokens.css`, lấy nguyên từ bộ quy ước v10.7.0): bảng màu TsuMIND, bóng đổ
  trung tính, thêm `--accent` / `--glow` / `--icon-*` / `--radius-control` / `--font-display`; bỏ chủ đề `warm` - `kiem-tra`
  chỉ nhận `<html data-theme="light|dark">` (01/12/2026).

### Bảo mật
- CI chạy `check-naming.sh` chế độ nghiêm (`NAMING_LEGACY=full NAMING_STRICT=1`) + `tests/mien.test.mjs` (chân trang
  khớp cấu hình tên miền, không rải URL) (01/12/2026).

### Bảo mật
- `kiem-tra` (khung): bắt buộc `<html data-theme="light|warm|dark">` và `<body data-platform="web">` - thiếu thì mọi
  token màu tsudev rỗng (12/11/2026).
- `kiem-tra` (khung): chặn `'unsafe-inline'` trong CSP của `web/_headers`, `<script>` / `<style>` / `style=""` /
  `on*=""` nội tuyến trong HTML và chuỗi `style=""` trong mã nguồn JS (bản build bỏ qua) (12/11/2026).
- `tao-tep-repo.py`: CSP sinh ra luôn không có `'unsafe-inline'`; bỏ tuỳ chọn `--inline-script` (12/11/2026).

### Thêm
- ADR-0001 (`docs/adr/0001-web-truoc-san-sang-dong-goi.md`): game làm trên web trước, thiết kế sẵn để đóng gói (PWA,
  Tauri 2 cho máy tính, Capacitor cho điện thoại) (12/11/2026).
- `khung/web/shared/tsudev-game-core.js`: lõi dùng chung - nhận biết nền tảng (`data-platform` web / desktop /
  mobile), kho lưu có phiên bản + di trú, vòng lặp bước cố định, tự tạm dừng, mở khoá âm thanh, đầu vào hợp nhất
  (bàn phím / chạm / tay cầm). Kiểm thử `tests/game-core.test.mjs`, chạy trong CI (12/11/2026).
- `tools/chromium/`: kiểm CSP / lỗi console khi chơi và so computed style bằng Chromium headless (12/11/2026).
- `tools/cloudflare.py`: gọi Cloudflare API tài khoản tsudev (deploy Pages, DNS) - token đọc từ
  `~/.config/tsudev/cloudflare.env`, không in ra (12/11/2026).
- Danh mục game, khung dùng chung (`khung/`), công cụ đồng bộ khung, sinh tệp repo, chèn nhận diện tsudev, sinh tài
  sản thương hiệu (12/11/2026).

### Thay đổi
- `danh-muc.json`: `ban-do-3d` đổi thành `nuicam3d` (Núi Cấm 3D, `nuicam3d.tsudev.com`) theo phiếu 20261112-03 (12/11/2026).
- `danh-muc.json`: mô tả `chu-chim-vo-canh` theo bản sắc Núi Cấm mới (12/11/2026).
- `sinh-thuong-hieu.mjs`: tuỳ chọn `--dich <thư-mục-con>` (mặc định `web`), chặn ghi ra ngoài repo game; ghi chú
  `ban-do-3d` trong `danh-muc.json` cập nhật sau khi phiếu 20261112-01 hoàn tất (12/11/2026).

### Sửa
- `kiem-tra`: trong bản build bỏ qua `http://localhost` trần (không cổng, không đường dẫn) - thư viện dùng làm URL gốc
  để phân tích đường dẫn, không gọi mạng; mã nguồn vẫn bắt mọi dạng (12/11/2026).
