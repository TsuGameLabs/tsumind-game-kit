<img src="khung/web/shared/logo-mark-128.webp" alt="TsuDEV" width="48" height="59" />

# tsudev-game-kit

Nền tảng chung của mảng trò chơi TsuDEV: danh mục game, khung dùng chung đồng bộ sang mọi repo game, công cụ sinh tài
sản thương hiệu và chèn nhận diện TsuDEV.

Một sản phẩm của [TsuDEV](https://tsudev.com).

- **Hạng sản phẩm**: C - công cụ nội bộ, ngoại tuyến (`AUTH_AND_ACCOUNT.md` mục 1). Không phát hành ra người dùng.
- **Repo**: `TsuGameLabs/tsumind-game-kit` (private).

## Kiến trúc

```
~/projects/tsugamelabs/                không gian làm việc (KHÔNG phải repo)
├─ tsudev-game-kit/                    TsuGameLabs/tsumind-game-kit         (repo này)
├─ tsudev-xin-chao-nui-cam/            TsuGameLabs/tsumind-xin-chao-nui-cam
├─ tsudev-chu-chim-vo-canh/            TsuGameLabs/tsumind-chu-chim-vo-canh
├─ tsudev-lat-manh-ghep/               TsuGameLabs/tsumind-lat-manh-ghep
├─ tsudev-noi-hinh-giong-nhau/         TsuGameLabs/tsumind-noi-hinh-giong-nhau
├─ tsudev-luyen-go-phim/               TsuGameLabs/tsumind-luyen-go-phim
└─ tsudev-nuicam3d/                    TsuGameLabs/tsumind-nuicam3d         (repo tự quản, phiên riêng)
```

1. **Mỗi game một repo private**, vòng đời riêng (phiên bản, phát hành, tên miền `<id>.tsudev.com`). Không monorepo:
   quyền truy cập, lịch sử, rủi ro rò rỉ cô lập theo từng game.
2. **Độc lập**: game không gọi API, không dùng chung DB / phiên / build với hệ thống nào khác; nơi khác tích hợp bằng
   LIÊN KẾT. Cổng kiểm `kiem-tra` chặn dấu vết hệ thống cũ quay lại.
3. **Webapp tĩnh, hạng C, dữ liệu D0** cho tới khi một game thật sự cần máy chủ (khi đó máy chủ thuộc repo game đó và
   game lên hạng A theo `AUTH_AND_ACCOUNT.md`).
4. **Hai tầng quy ước, đều đồng bộ một chiều**: bộ quy ước TsuDEV (`.standards/`, từ `tsumind-org/tsumind-standards`,
   ghim nhãn) và khung game (`khung/` của repo này, qua `tools/dong-bo-khung.mjs`).
5. **Bảo mật nhiều lớp**: org gói Free nên repo private KHÔNG có secret scanning, push protection, ruleset. Lớp chặn:
   hook pre-commit (gitleaks + `check-standards.sh` + `kiem-tra`) + CI (gitleaks binary ghim sha256) + CSP nghiêm.

## Nội dung

| Đường dẫn | Vai trò |
|---|---|
| `danh-muc.json` | Danh mục game - nguồn sự thật cho công cụ ở đây và trang danh mục ở tsudev.com. Trường: xem mục "Danh mục game" |
| `khung/` | Tệp chung chép sang mọi repo game: `web/shared/` (token TsuDEV, chân trang TsuDEV, style / hành vi chung, dấu hiệu, lõi game `tsudev-game-core.js`), `tools/serve.mjs`, `tools/kiem-tra.mjs`, `.githooks/pre-commit`, `.github/workflows/standards.yml`, `.gitignore`, `.gitattributes`, `.editorconfig`, `.prettierignore`, `SECURITY.md` |
| `tools/dong-bo-khung.mjs` | `--check` / `--apply` đồng bộ `khung/` -> các repo (`kieu: spa-vite` thêm `client/public/shared/`) |
| `tools/tao-tep-repo.py` | Sinh tệp riêng của repo game: README, AGENTS.md, CLAUDE.md, NOTICE, LICENSE, package.json, CSP, CHANGELOG, `logs/` |
| `tools/chuan-hoa-tsudev.py` | Chèn `<head>` TsuDEV (`ECOSYSTEM_IDENTITY.md` mục 2.2) + chân trang vào `web/index.html`, thay em-dash / en-dash |
| `tools/chromium/` | Kiểm bằng Chromium headless: `csp-test.mjs` (vi phạm CSP + lỗi console khi chơi theo `kich-ban/<id>.mjs`, máy dev hoặc tên miền thật), `so-style.mjs` (so computed style hai bản) - cần `playwright-core` |
| `tools/cloudflare.py` | Gọi Cloudflare API tài khoản tsudev bằng token ở `~/.config/tsudev/cloudflare.env` (không in token) |
| `tools/sinh-thuong-hieu.mjs` | Sinh favicon nhiều lớp, apple-touch, PWA + maskable, og-image 1200x630, manifest (cần `sharp`). Game có `brand/nguon/logo-goc.png` + `mo-ta.json` ⇒ sinh từ logo RIÊNG (thêm `brand/mark-*`, og-image đủ chữ); `--tauri src-tauri/icons` sinh icon bản cài |
| `tests/` | Kiểm thử lõi game: `node --test tests/*.test.mjs` |
| `docs/adr/` | Quyết định kiến trúc của mảng game (ADR-0001: web trước, sẵn sàng đóng gói) |
| `brand/nguon/` | Nguồn thương hiệu đã qua dây chuyền chính thức - xem `brand/NGUON.md` (kèm SHA-256) |

## Thêm một game mới

```bash
cd ~/projects/tsugamelabs
# 1. thêm mục vào tsudev-game-kit/danh-muc.json (thu_muc "tsudev-<id>", "khung_dong_bo": true)
mkdir -p tsudev-<id>/web && (cd tsudev-<id> && git init -b main)          # đặt game vào web/ (index.html ở gốc)
python3 -I tsudev-game-kit/tools/tao-tep-repo.py <id>                       # CSP chặt: không mã / kiểu nội tuyến
node tsudev-game-kit/tools/dong-bo-khung.mjs --apply
python3 -I tsudev-game-kit/tools/chuan-hoa-tsudev.py <id>
SHARP_DIR=<node_modules có sharp> node tsudev-game-kit/tools/sinh-thuong-hieu.mjs <id>
# repo tự quản (vd nuicam3d): ghi vào thư mục con khác `web/`
SHARP_DIR=<node_modules có sharp> node tsudev-game-kit/tools/sinh-thuong-hieu.mjs nuicam3d --dich public
cd tsudev-<id> && mkdir -p scripts && cp ../../tsudev-standards/tsudev-standards/scripts/sync-standards.sh scripts/ \
  && ./scripts/sync-standards.sh --ref <nhãn mới nhất>
npm run prepare && npm run kiem-tra && npm run check-standards
gh repo create TsuGameLabs/tsumind-<id> --private --source . --push \
  --description "<một câu tiếng Việt> | tsudev.com" --homepage https://tsudev.com
gh repo edit TsuGameLabs/tsumind-<id> --add-topic tsudev,game
```

## Hướng phát triển: web trước, sẵn sàng đóng gói (ADR-0001)

Game làm trên web (HTML / JS hoặc TypeScript + Vite, Canvas 2D / PixiJS, 3D bằng three.js) rồi đóng gói CÙNG bản
`web/` thành app: **Tauri 2** cho máy tính (thí điểm: `tsudev-luyen-go-phim/src-tauri/`), Capacitor cho điện thoại
khi cần. Game mới dùng lõi `web/shared/tsudev-game-core.js`:

```js
import { apNenTang, taoKhoLuu, taoVongLap, tuTamDung, taoDauVao, moKhoaAmThanh } from './shared/tsudev-game-core.js'

apNenTang()                                              // <body data-platform="web|desktop|mobile">
const luu = taoKhoLuu({ khoa: '<id>:tien-do', phienBan: 1, macDinh: { diemCao: 0 } })
const dv = taoDauVao({ nhay: ['Space', 'ArrowUp', 'cham', 'tay:0'] })
const vl = taoVongLap({ capNhat: buoc => { dv.capNhat(); /* logic */ }, ve: alpha => { /* vẽ */ } })
tuTamDung({ tamDung: vl.dung, tiepTuc: vl.batDau })
vl.batDau()
```

Điều kiện bắt buộc và đường lùi (Godot 4 cho game 3D nặng): `docs/adr/0001-web-truoc-san-sang-dong-goi.md`.

## Danh mục game (`danh-muc.json`)

| Trường | Ý nghĩa |
|---|---|
| `id` | Định danh ngắn, dùng cho tên repo `tsudev-<id>`, Pages project `tsudev-<id>`, tên miền `<id>.tsudev.com` |
| `ten`, `the_loai`, `mo_ta` | Tên hiển thị, thể loại, mô tả một đoạn (tiếng Việt) |
| `repo`, `thu_muc` | Repo GitHub; thư mục tính từ `~/projects/tsugamelabs/` |
| `kieu` | `tinh` (deploy thẳng `web/`), `spa-vite` (build `client/` rồi chép vào `web/`), `vite-three-workers` (repo tự quản) |
| `khung_dong_bo` | `true` thì `dong-bo-khung` chép `khung/` sang repo |
| `ten_mien` | Tên miền production |
| `trien_khai` | Có khi game ĐÃ chạy ở `ten_mien`: `{ "nen_tang", "project", "ngay" }` - ngày lần đầu lên production (DD/MM/YYYY) |
| `hang` | Hạng sản phẩm (`AUTH_AND_ACCOUNT.md` mục 1) |
| `ghi_chu` | Ghi chú riêng (tuỳ chọn) |

## Triển khai (Cloudflare Pages, tài khoản tsudev)

Game công khai, không Access, không Web Analytics / script bên thứ ba. Mỗi game một Pages project `tsudev-<id>`
(production branch `main`), tên miền `<id>.tsudev.com` (CNAME proxied -> `tsudev-<id>.pages.dev`).

```bash
set -a; . ~/.config/tsudev/cloudflare.env; set +a      # KHÔNG `wrangler login` (OAuth trên máy là tài khoản khác)
cd ~/projects/tsugamelabs/tsudev-<id>
node tools/kiem-tra.mjs --day-du                        # luyen-go-phim: build client + node tools/chep-ban-build.mjs trước
npx wrangler@4 pages deploy web --project-name tsudev-<id> --branch xem-truoc   # xem trước: xem-truoc.tsudev-<id>.pages.dev
npx wrangler@4 pages deploy web --project-name tsudev-<id> --branch main        # production
```

Bảo mật: `SECURITY.md`. Ghi công: `NOTICE.md`.
