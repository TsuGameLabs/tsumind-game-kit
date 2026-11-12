# Phiếu 20261112-01 - Bàn giao: hoàn thiện mảng trò chơi tsudev (TsuGameLabs)

- Trạng thái: ĐÓNG (12/11/2026 - GĐ1, GĐ2 xong; GĐ3 - GĐ5 chuyển sang phiếu `20261112-02`)
- Người gửi: phiên tsugamelabs (mở tại `~/projects`), đóng 12/11/2026 15:50
- Người nhận: phiên kế tiếp giữ `~/projects/tsugamelabs/tsudev-game-kit` và 5 repo game
- Phạm vi: `tsudev-game-kit`, `tsudev-xin-chao-nui-cam`, `tsudev-chu-chim-vo-canh`, `tsudev-lat-manh-ghep`,
  `tsudev-noi-hinh-giong-nhau`, `tsudev-luyen-go-phim`. KHÔNG gồm `tsudev-ban-do-3d` (repo tự quản, có phiên riêng).

## 0. Đọc trước khi làm

1. `AGENTS.md` repo này (Phần A -> `.standards/AGENTS.md`), `logs/STATE.md`, `README.md`, `danh-muc.json`.
2. Quy ước bắt buộc (cổng kiểm chặn khi vi phạm):
   - CHỈ gạch nối ASCII `-`, cấm em-dash / en-dash ở MỌI nơi (mã, tài liệu, commit, câu trả lời).
   - Ngày `DD/MM/YYYY`. Conventional Commits, kết thúc commit bằng dòng `Co-Authored-By` theo hướng dẫn của phiên.
   - Khoá tệp vào `logs/LOCKS.md` trước khi sửa, sửa xong xoá dòng khoá ngay.
3. Trước MỌI lệnh `gh` / `git push`: `gh api user -q .login` phải là `tsudev-tsudev` (tài khoản gh dùng chung giữa các
   phiên - không `gh auth switch`).
4. Khung chung (`khung/`) là NGUỒN DUY NHẤT của `web/shared/`, `tools/serve.mjs`, `tools/kiem-tra.mjs`, hook, CI. Sửa ở
   `khung/` rồi `node tools/dong-bo-khung.mjs --apply`; KHÔNG sửa trực tiếp các tệp đó trong repo game.
5. Cổng của mỗi repo game: `node tools/kiem-tra.mjs --day-du` + `bash scripts/check-standards.sh`; hook pre-commit tự chạy
   cả gitleaks. Repo game có phiên khác đang mở -> không sửa hộ, viết phiếu vào `logs/handover/` của repo đó.
6. Bộ phân loại quyền chặn: xoá nhánh / force-push / xoá ref trên GitHub, dùng thông tin đăng nhập của tài khoản khác.
   KHÔNG lách - soạn lệnh `! ...` cho chủ project tự chạy.
7. Cloudflare: token tài khoản tsudev ở `~/.config/tsudev/cloudflare.env` (chmod 600). Dùng
   `python3 -I tools/cloudflare.py <METHOD> <path> [json]` hoặc `set -a; . ~/.config/tsudev/cloudflare.env; set +a`
   trước `npx wrangler ...`. KHÔNG `wrangler login` (OAuth trên máy là tài khoản Cloudflare khác, các phiên khác đang dùng).
   Không in token ra màn hình / log.
   Token hết hạn 12/11/2027 23:59 (giờ VN; đã gia hạn 12/11/2026) - kiểm `python3 -I tools/cloudflare.py GET /user/tokens/verify` đầu phiên; hết hạn thì
   nhờ chủ project gia hạn / tạo lại (quyền: Pages, Workers Scripts, D1, R2, Access Apps Edit, Account Settings Read;
   Zone tsudev.com: DNS Edit, Workers Routes Edit, Zone Read; User Details Read).

## 1. Trạng thái khi bàn giao (đã kiểm)

- 6 repo ở org `TsuGameLabs`, lịch sử git sạch (1 commit gốc / repo, đã force-push), Actions chạy được, CI đạt 6/6.
  Không còn nhánh / tag thừa (nhánh Dependabot lịch sử cũ đã xoá). Còn: tham chiếu commit cũ của PR #1-#4 đã đóng ở
  `tsudev-luyen-go-phim` - chỉ GitHub Support xoá được (tuỳ chủ project, không chặn việc gì).
- Dấu vết hệ thống cũ (`ubnd|xanuicam|kiosk|...`) = 0 (mục 8 của `kiem-tra.mjs` chặn).
- `tsudev-luyen-go-phim`: react-router 7.18, vite 8, tailwindcss 3.4.19, ESLint 8 đã gỡ; `npm audit` 0; Dependabot 0 mở.
- `kiem-tra.mjs` (khung): trong bản build bỏ qua `http://localhost` trần (react-router 7 dùng làm URL gốc, không gọi mạng).
- `sinh-thuong-hieu.mjs` có `--dich <thư-mục-con>` (ban-do-3d dùng `--dich public`).
- `tools/cloudflare.py` (mới): gọi Cloudflare API bằng token tsudev.
- ban-do-3d: đã chuyển hẳn sang tài khoản Cloudflare tsudev (phiếu 20261112-02 trong repo đó, v0.51.0):
  `ban-do-3d.tsudev.com`, `studio-ban-do-3d.tsudev.com` (Access team `purple-cake-8f2a.cloudflareaccess.com`, đã kiểm chặn
  đúng), `phong-ban-do-3d.tsudev.com`. Phiếu 02 của repo đó ĐÃ ĐÓNG (v0.52.0): Worker / D1 / R2 cũ đã xoá ở tài khoản cũ, chỉ giữ 2 project 301 + Access cũ. Bản xuất D1 + R2 ở
  `~/backup-ban-do-3d-20261112/` (có email / IP - KHÔNG đưa vào repo).
- 5 game CHƯA deploy ở đâu. `canonical` / `og:url` đang trỏ tên miền đề xuất `https://<id>.tsudev.com` (chưa tồn tại).

## 2. Việc tiếp theo (làm theo thứ tự; mỗi giai đoạn xong thì cập nhật STATE + CHANGELOG từng repo, commit, push)

### Giai đoạn 1 - Bỏ `'unsafe-inline'` khỏi CSP (`web/_headers`)

Hiện trạng đo 12/11/2026:

| Repo | script-src | style-src | Nguồn gây ra |
| --- | --- | --- | --- |
| xin-chao-nui-cam | unsafe-inline | unsafe-inline | 1 thẻ `<script>` inline; 4 thuộc tính `style="` |
| chu-chim-vo-canh | - | unsafe-inline | (rà) |
| lat-manh-ghep | unsafe-inline | unsafe-inline | 2 thẻ `<script>` inline; 45 `style="` (HTML + chuỗi JS) |
| noi-hinh-giong-nhau | unsafe-inline | unsafe-inline | 1 thẻ `<script>` inline; 22 `style="` |
| luyen-go-phim | - | unsafe-inline | React / framer-motion đặt style qua CSSOM (được phép); rà thẻ `<style>` / thuộc tính |

Cách làm: thẻ `<script>` inline -> tệp `.js` riêng (`tools/tao-tep-repo.py --inline-script` đã có sẵn một phần);
`style="..."` trong HTML / `innerHTML` / `setAttribute('style')` -> lớp CSS; `el.style.x = ...` (CSSOM) KHÔNG bị CSP
chặn, giữ nguyên. Sau đó bỏ `'unsafe-inline'`.
Nghiệm thu: `kiem-tra --day-du` đạt; Chromium headless (playwright-core, `CHROME=~/.cache/ms-playwright/chromium-1254/
chrome-linux*/chrome`) chạy từng game + thao tác chơi, KHÔNG có lỗi console / vi phạm CSP. Lưu ý: `_headers` chỉ có hiệu
lực trên Pages - máy chủ `tools/serve.mjs` có áp CSP không thì kiểm trước; nếu không, kiểm CSP thật ở bản xem trước Pages
(giai đoạn 2) trước khi lên production. Cân nhắc thêm vào `kiem-tra.mjs` (khung) một luật cấm `'unsafe-inline'`.

### Giai đoạn 2 - Đưa 5 game lên `https://<id>.tsudev.com` (Cloudflare Pages, tài khoản tsudev)

Mỗi game:
1. Tạo Pages project `tsudev-<id>` (production branch `main`): `tools/cloudflare.py POST '/accounts/{acc}/pages/projects'
   '{"name":"tsudev-<id>","production_branch":"main"}'`. Kiểm tên `*.pages.dev` trả về đúng, không có hậu tố.
2. Deploy thư mục `web/` (luyen-go-phim: `web/` là bản build đã chép - build lại bằng `npm ci && npm run build` trong
   `client/` + `node tools/chep-ban-build.mjs` nếu mã đổi): `npx wrangler pages deploy web --project-name tsudev-<id>
   --branch main` (sau khi nạp `cloudflare.env`). Xem trước trên `<hash>.tsudev-<id>.pages.dev` trước.
3. Tên miền: CNAME `<id>` -> `tsudev-<id>.pages.dev` (proxied) trong vùng `tsudev.com` (kiểm chưa có bản ghi trùng), rồi
   `POST /accounts/{acc}/pages/projects/tsudev-<id>/domains {"name":"<id>.tsudev.com"}`; chờ `active`.
4. Nghiệm thu: 200 ở tên miền; header CSP / HSTS / nosniff / X-Frame-Options đúng `_headers`; `_redirects` (luyen) chạy
   đường dẫn sâu (`/test`, `/books`...); og-image / favicon / manifest 200; Chromium chơi thử không lỗi.
5. Ghi `danh-muc.json` (thêm trường trạng thái, vd `"trien_khai": "12/11/2026"` hoặc tương đương - cập nhật luôn mô tả
   trường trong README) và STATE của repo game.
Không cần Access (game công khai, hạng C). Không bật Web Analytics / script bên thứ ba (CSP + quy ước cấm tải ngoài).

### Giai đoạn 3 - Trang danh mục game ở tsudev.com

Sau giai đoạn 2. Repo `tsudev` (org `tsudev-org`) có phiên riêng: viết phiếu vào `~/projects/tsudev/logs/handover/` kèm
`danh-muc.json` (tên, mô tả, tên miền, og-image) và nhắn phiên đó (ListAgents -> SendMessage). Không sửa repo `tsudev`.

### Giai đoạn 4 - Màu cứng -> token tsudev

CSS của các game còn màu viết cứng (`AGENTS.md` B.4 từng repo). Chuyển sang biến trong `web/shared/tokens.css`
(`.standards/docs/DESIGN_SYSTEM.md`), giữ nguyên hình ảnh trò chơi khi không có token tương ứng. Bộ chọn Sáng / Ấm / Tối:
chỉ làm khi chủ project yêu cầu.

### Giai đoạn 5 - Cần chủ project quyết (HỎI, không tự làm)

- `chu-chim-vo-canh`: cần bản sắc riêng - lối chơi đang rất gần một trò chơi nổi tiếng. Hỏi hướng thiết kế (nhân vật,
  cơ chế, đồ hoạ) trước khi sửa. Bộ sinh tài nguyên gốc: `tools/sinh-tai-nguyen.py` trong repo đó.
- Thời hạn giữ thư mục sao lưu ngoài git: `~/backup-games-20260730/` (bản game gốc trước khi tách) và
  `~/backup-ban-do-3d-20261112/` (dữ liệu người chơi - email / IP). Xoá khi chủ project đồng ý.
- Đề xuất ở `tsudev-standards`: dây chuyền thương hiệu nhận thư mục đích tuỳ ý (để bỏ `sinh-thuong-hieu.mjs`) - viết phiếu
  cho phiên repo đó nếu chủ project muốn.

## 3. Kết quả (bên nhận ghi)

Bên nhận: phiên `tsudev-game-kit-2a`, 12/11/2026.

### GĐ1 - xong 12/11/2026

- `tools/serve.mjs` CÓ áp CSP từ `_headers` (khối `/*`) nên kiểm CSP thật được ở máy dev. Kiểm bằng Chromium headless
  (playwright-core) với `securitypolicyviolation` + console + `pageerror`, chơi thử từng game (bấm ô / thẻ / canvas, mở
  mọi hộp thoại, lưu / khôi phục, đổi chủ đề, điều hướng SPA): 0 vi phạm, 0 lỗi console ở cả 5 game và
  `noi-hinh-giong-nhau/sdk/example.html`. So computed style mọi phần tử bản cũ / bản mới (1280px và 400px): 0 khác biệt.
- xin-chao-nui-cam: script splash -> `splash-fallback.js`; `style=""` -> lớp; khối `<style>` + `preload` ảnh nền bị
  bỏ vì là mã chết (không CSS nào dùng `var(--wallpaper-*)` - `theme.css` cũ không còn).
- chu-chim-vo-canh: không có mã / kiểu nội tuyến, chỉ bỏ ở `style-src`.
- lat-manh-ghep: `<style>` -> `game.css` (vị trí cũ) + `game-sau.css` (sau `shared/*.css`, giữ thứ tự tầng);
  `src/game.js` nạp thẳng bằng `<script type="module">`; `#btnNextLevel` hiện bằng `display = 'inline-block'`
  (trước dùng `''` để gỡ `style="display:none"`).
- noi-hinh-giong-nhau: `style=""` (HTML + chuỗi `innerHTML`) -> `game-sau.css`.
- luyen-go-phim: nguồn duy nhất là `react-hot-toast` (goober chèn `<style>`), mà Toaster không được gọi ở đâu ->
  gỡ hẳn, build lại; `npm audit` 0.
- `kiem-tra.mjs` (khung) mục 4 chặn tái phát; `tao-tep-repo.py` bỏ `--inline-script`.
- Lỗi CÓ SẴN phát hiện khi kiểm (không do GĐ1, chưa sửa): xin-chao-nui-cam - tuỳ chọn "Hiển thị hình nền toàn cảnh" /
  "Độ mờ nền" không còn tác dụng (ảnh nền không được vẽ); noi-hinh-giong-nhau - `sdk/example.html` 404
  `sdk/levels.json`, `sdk/assets/tileset.svg` (trang ví dụ SDK hỏng, có thể bỏ khỏi bản deploy).

### GĐ2 - xong 12/11/2026

- 5 Pages project `tsudev-<id>` (không hậu tố), deploy xem trước nhánh `xem-truoc` rồi `main`; CNAME proxied +
  tên miền tuỳ chỉnh `active`. Đo: 200, CSP / HSTS / nosniff / X-Frame-Options đúng, og-image / favicon / manifest /
  apple-touch 200, canonical + og:url đúng, luyen `/test` `/books` `/dashboard` `/leaderboard` 200. Chơi thử Chromium:
  0 lỗi console.
- CẦN CHỦ PROJECT QUYẾT: vùng `tsudev.com` bật Cloudflare "JavaScript Detections" (Bot Fight Mode), chèn một
  `<script>` nội tuyến vào mọi trang HTML; CSP chặt chặn nó (1 báo cáo CSP / trang, game không ảnh hưởng). Cùng hiện
  tượng ở `contact.tsudev.com`; `ban-do-3d` tránh nhờ nonce do Pages Function sinh. Lựa chọn: (a) tắt JS Detections
  cả vùng, (b) thêm `functions/_middleware.js` sinh nonce cho từng game, (c) chấp nhận. Token hiện không có quyền bot.
- `danh-muc.json`: trường `trien_khai` (cả `ban-do-3d`); README mô tả trường + quy trình deploy.

### Chưa làm - đã chuyển sang phiếu `20261112-02_ban-giao-gd3-gd5-mang-tro-choi.md`

- GĐ3: phiếu cho phiên repo `tsudev` (danh mục game ở tsudev.com) - chưa viết.
- GĐ4: đã khảo sát (xem STATE). Hướng đề xuất: đặt `data-theme` trên `<html>` (+ `data-platform="web"` trên `<body>`,
  `DESIGN_SYSTEM.md` dòng 147), ánh xạ biến cũ của xin-chao sang token, `.controls button` thêm `color` chữ tối.
- GĐ5: hỏi chủ project (kèm câu hỏi JS Detections ở trên). Lỗi có sẵn: xem GĐ1.
