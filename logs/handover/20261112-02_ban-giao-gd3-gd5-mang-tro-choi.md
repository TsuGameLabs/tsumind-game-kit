# Phiếu 20261112-02 - Bàn giao: phần còn lại của kế hoạch mảng trò chơi (GĐ3 - GĐ5)

- Trạng thái: MỞ
- Người gửi: phiên `tsudev-game-kit-2a`, đóng 12/11/2026 (chủ project đóng phiên để mở phiên mới)
- Người nhận: phiên kế tiếp giữ `~/projects/tsugamelabs/tsudev-game-kit` và 5 repo game
- Thay cho: phần CHƯA LÀM của phiếu `20261112-01` (phiếu đó đã ĐÓNG; đọc mục 0 và mục 3 của nó để biết bối cảnh, quy
  ước bắt buộc và kết quả GĐ1 - GĐ2).
- Phạm vi: như phiếu 01 (5 repo game + repo này). KHÔNG gồm `tsudev-ban-do-3d` (phiên riêng).

## 0. Đọc trước khi làm (bắt buộc)

1. `AGENTS.md` (Phần A -> `.standards/AGENTS.md`), `logs/STATE.md`, `README.md` (mục "Danh mục game", "Triển khai").
2. Phiếu `20261112-01` mục 0 (quy ước: CHỈ gạch nối ASCII `-`, ngày `DD/MM/YYYY`, Conventional Commits + dòng
   `Co-Authored-By` theo hướng dẫn phiên; khoá `logs/LOCKS.md` trước khi sửa và nhả ngay khi xong; `gh api user -q .login`
   phải là `tsudev-tsudev` trước mọi `gh` / push; token Cloudflare ở `~/.config/tsudev/cloudflare.env`, KHÔNG
   `wrangler login`, không in token).
3. Khung (`khung/`) là nguồn duy nhất của `web/shared/`, `tools/serve.mjs`, `tools/kiem-tra.mjs` trong repo game: sửa ở
   `khung/` -> `node tools/dong-bo-khung.mjs --apply` -> commit TỪNG repo game `chore(khung): đồng bộ từ tsudev-game-kit <sha>`.
4. Cổng mỗi repo game trước commit: `node tools/kiem-tra.mjs --day-du` + `bash scripts/check-standards.sh` (hook tự chạy).
   `kiem-tra` mục 4 nay CHẶN `'unsafe-inline'`, `<script>` / `<style>` / `style=""` / `on*=""` nội tuyến và chuỗi `style=""`
   trong JS nguồn: kiểu mới phải là lớp CSS, `el.style.x = ...` (CSSOM) thì được.

## 1. Trạng thái khi bàn giao (đã kiểm 12/11/2026)

- GĐ1 xong: CSP 5 game không còn `'unsafe-inline'`; 0 vi phạm khi chơi (máy dev + Pages).
- GĐ2 xong: 5 game chạy ở `https://<id>.tsudev.com` (Pages `tsudev-<id>`, production branch `main`, CNAME proxied,
  tên miền `active`); bản xem trước `https://xem-truoc.tsudev-<id>.pages.dev`. `danh-muc.json` có `trien_khai` (cả
  `ban-do-3d`).
- Mọi repo sạch, đã push; không khoá, không tiến trình nền, không monitor. Repo game KHÔNG có phiếu riêng mở.
- Bộ kiểm Chromium đã đưa vào repo: `tools/chromium/` (xem mục 3).

## 2. Việc tiếp theo (theo thứ tự)

### GĐ3 - Trang danh mục game ở tsudev.com (viết phiếu, KHÔNG sửa repo `tsudev`)

1. Repo `~/projects/tsudev` (org `tsudev-org`) có phiên riêng. Viết phiếu yêu cầu vào
   `~/projects/tsudev/logs/handover/20261112-0X_yeu-cau-danh-muc-tro-choi.md` (lấy số kế tiếp chưa dùng; mẫu định dạng:
   `20261109-06_yeu-cau-trang-san-pham-tsudev-com.md` của repo đó). Nội dung: 6 game từ `danh-muc.json` (`ten`,
   `the_loai`, `mo_ta`, `ten_mien`, og-image `https://<id>.tsudev.com/og-image.png`, `hang`); ban-do-3d có thêm studio
   (Access, không công khai - KHÔNG đưa link studio vào danh mục). Đề xuất: mục "Trò chơi" ở trang `/apps` + cột "Hệ
   sinh thái" của chân trang (cách đã làm cho `contact.tsudev.com`). Nhắc: trang danh mục chỉ LIÊN KẾT, không nhúng
   iframe (game đặt `X-Frame-Options: SAMEORIGIN`, `frame-ancestors 'self'`).
2. Nhắn phiên đó: `ListAgents` -> `SendMessage` (tên phiên dạng `tsudev-...`); không có phiên nào đang chạy thì chỉ để
   phiếu và ghi vào STATE repo này.

### GĐ4 - Màu cứng / biến hỏng -> token tsudev

Đã khảo sát (chưa sửa gì):

- **Lỗi thật, ưu tiên**: `tsudev-xin-chao-nui-cam/web/game.css` dùng biến của `theme.css` cũ đã mất khi tách repo:
  `--surface-bg` (x5), `--border-weak` (x4), `--surface-opaque` (x8), `--bg-muted`, `--text` (x3), `--muted` (x2),
  `--white` (x6), `--black` (x2), `--surface-shadow`. Hậu quả: các nút `.controls button` (Trò chơi mới, Lùi 1 bước,
  Dừng & Lưu điểm...) nền trong suốt + chữ trắng (từ `shared/ui-system.css`) = ô trắng trơn, không đọc được; `#undoBtn`
  nền `#fffbe6` chữ trắng. Lớp phủ bảng xếp hạng cũng lệch nửa màn hình (có từ trước).
  Hướng sửa: khai báo các biến cũ ở `:root` của `game.css` trỏ về token (vd `--surface-bg: var(--bg-surface)`,
  `--border-weak: var(--border)`, `--surface-opaque: var(--bg-surface)`, `--bg-muted: var(--bg-subtle)`,
  `--text: var(--text-primary)`, `--muted: var(--text-muted)`, `--white: #fff`, `--black: #000`,
  `--surface-shadow: 0 8px 24px rgb(0 0 0 / 8%)`) và cho `.controls button` `color: var(--text-primary)`.
  Liệt kê lại biến chưa định nghĩa: đoạn Python trong mục 3.
- **Token màu tsudev rỗng ở mọi game**: `shared/tokens.css` chỉ định nghĩa màu dưới `[data-theme="light|warm|dark"]`,
  `<html>` các game KHÔNG có `data-theme` => `var(--primary)`, `--ui-primary`... rỗng. Quy ước `DESIGN_SYSTEM.md`
  dòng 147: đặt `data-theme` trên `<html>`, `data-platform="web"` trên `<body>`. Đề xuất: xin-chao `light` (nền sáng),
  chu-chim / lat-manh-ghep / noi-hinh-giong-nhau `dark` (nền tối); luyen-go-phim có `ThemeContext` riêng (Tailwind
  `dark:`) - để `ThemeContext` đặt luôn `data-theme` theo chế độ của nó. Sửa trong `web/index.html` từng game (luyen:
  `client/index.html` / `ThemeContext` rồi build + `node tools/chep-ban-build.mjs`); cân nhắc cho
  `tools/chuan-hoa-tsudev.py` tự chèn. Chụp thử đã làm: đặt `data-theme` KHÔNG làm đổi hình ảnh hiện tại của các game
  (tức chưa phần tử nào thật sự ăn token màu) - an toàn để thêm.
- Sau đó mới chuyển màu viết cứng sang token khi trùng nghĩa / giá trị; màu thuộc đồ hoạ trò chơi thì giữ nguyên.
  Số màu cứng (ngoài `shared/`): xin-chao 71, chu-chim 45, lat 85, noi-hinh 39 (luyen dùng Tailwind - bỏ qua).
  Bộ chọn Sáng / Tối: CHỈ làm khi chủ project yêu cầu.
- Nghiệm thu mỗi game: `tools/chromium/so-style.mjs` (khác biệt chỉ ở chỗ cố ý sửa), `csp-test.mjs` + kịch bản chơi
  (0 lỗi), ảnh chụp trước / sau. Rồi deploy lại theo README "Triển khai" (xem trước `xem-truoc` -> `main`), kiểm lại
  trên tên miền thật.

### GĐ5 - HỎI chủ project (AskUserQuestion; không tự làm)

1. **Cloudflare "JavaScript Detections" (Bot Fight Mode) của vùng `tsudev.com`** chèn một `<script>` nội tuyến vào mọi
   trang HTML; CSP chặt chặn => 1 báo cáo CSP / trang ở cả 5 game (game không ảnh hưởng; `pages.dev` không bị).
   `contact.tsudev.com` cũng bị; `ban-do-3d` tránh nhờ CSP có nonce do Pages Function sinh (Cloudflare tự gắn nonce đó
   cho script của nó). Lựa chọn: (a) tắt JS Detections cả vùng (ảnh hưởng mọi site tsudev - cần chủ project và phiên
   repo `tsudev` đồng ý), (b) thêm `functions/_middleware.js` sinh nonce mỗi game (game không còn "tĩnh thuần", cần sửa
   `serve.mjs` / `kiem-tra` cho khớp), (c) chấp nhận. Token hiện KHÔNG có quyền đọc / sửa cài đặt bot.
2. `chu-chim-vo-canh`: bản sắc riêng (lối chơi đang rất gần một trò chơi nổi tiếng) - hỏi hướng nhân vật / cơ chế / đồ
   hoạ trước khi sửa (bộ sinh tài nguyên: `tools/sinh-tai-nguyen.py` trong repo đó).
3. Thời hạn giữ `~/backup-games-20260730/` và `~/backup-ban-do-3d-20261112/` (có email / IP - không đưa vào repo).
4. Có viết phiếu cho `tsudev-standards` đề xuất dây chuyền thương hiệu nhận thư mục đích tuỳ ý không.
5. Lỗi có sẵn cần quyết hướng: xin-chao - tuỳ chọn "Hiển thị hình nền toàn cảnh" / "Độ mờ nền" không còn tác dụng
   (ảnh `assets/toan-canh-nui-cam.opt.webp` vẫn còn - khôi phục hay gỡ tuỳ chọn); noi-hinh - `web/sdk/example.html`
   404 `sdk/levels.json`, `sdk/assets/tileset.svg` (sửa đường dẫn hay bỏ trang ví dụ SDK khỏi bản deploy).

## 3. Công cụ & mẹo đã kiểm chứng

- `tools/chromium/csp-test.mjs` (chạy từ `~/projects/tsugamelabs`):
  `KICH_BAN=$PWD/tsudev-game-kit/tools/chromium/kich-ban/<id>.mjs node tsudev-game-kit/tools/chromium/csp-test.mjs tsudev-<id> 4301`
  (thêm `BASE=https://<id>.tsudev.com` để kiểm bản đã deploy, `ANH=/đường/dẫn.png` để chụp). Kết quả mong đợi:
  `"csp": []`, `"loi": []`. Cần `PLAYWRIGHT_DIR` (mặc định `~/projects/tsudev-contact/website/node_modules/`) và
  `CHROME` (mặc định Chromium 1254 của `~/.cache/ms-playwright`).
- `tools/chromium/so-style.mjs <bản-cũ> <bản-mới>`: bản cũ lấy bằng
  `mkdir -p <tmp>/<repo> && git -C <repo> archive HEAD web tools | tar -x -C <tmp>/<repo>`. Thêm `RONG=400` cho di động.
  Dòng `box-shadow` của `#splashPlay` (xin-chao) là hoạt ảnh - bỏ qua.
- Kịch bản: noi-hinh dùng `$eval(sel, e => e.click())` vì nút nằm trong panel ẩn; lat-manh-ghep có API thử
  `window.__latm` (`finalizeGame`, `untrapUI`...).
- Biến CSS dùng mà không định nghĩa (đổi danh sách repo tuỳ ý):
  `python3 -I -c` với regex `var\(\s*(--[\w-]+)` trên `web/**/*.css` trừ các tên có `(--x)\s*:` hoặc `setProperty('--x'` -
  phiên trước đã chạy và ra kết quả ở GĐ4.
- Cloudflare: `python3 -I tools/cloudflare.py GET '/accounts/{acc}/pages/projects'`; tên miền:
  `.../pages/projects/tsudev-<id>/domains/<id>.tsudev.com` (status `pending` vài phút sau khi gắn là bình thường;
  `PATCH` cùng đường dẫn để kiểm lại). `wrangler@4` qua `npx --yes`, sau khi `set -a; . ~/.config/tsudev/cloudflare.env; set +a`.

## 4. Kết quả (bên nhận ghi)

(chưa có)
