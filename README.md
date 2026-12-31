<img src="khung/web/shared/tsumind-symbol-128.webp" alt="TsuMIND" width="48" height="48" />

# tsumind-game-kit

Nền tảng chung của mảng trò chơi TsuMIND: danh mục game, khung dùng chung đồng bộ sang mọi repo game, công cụ sinh tài
sản thương hiệu và chèn nhận diện TsuMIND.

Một sản phẩm của [TsuMIND](https://tsumind.com) (thương hiệu trò chơi: TsuGameLabs).

- **Hạng sản phẩm**: C - công cụ nội bộ, ngoại tuyến (`AUTH_AND_ACCOUNT.md` mục 1). Không phát hành ra người dùng.
- **Repo**: `TsuGameLabs/tsumind-game-kit` (công khai, xem ADR-0005 mục 2.5).

## Kiến trúc

```
~/projects/TsuGameLabs/       không gian làm việc (KHÔNG phải repo); thư mục máy = "thu_muc" trong danh-muc.json
├─ <thu_muc game-kit>/        TsuGameLabs/tsumind-game-kit         (repo này)
├─ <thu_muc>/                 TsuGameLabs/tsumind-xin-chao-nui-cam
├─ <thu_muc>/                 TsuGameLabs/tsumind-chu-chim-vo-canh
├─ <thu_muc>/                 TsuGameLabs/tsumind-lat-manh-ghep
├─ <thu_muc>/                 TsuGameLabs/tsumind-noi-hinh-giong-nhau
├─ <thu_muc>/                 TsuGameLabs/tsumind-luyen-go-phim
└─ <thu_muc>/                 TsuGameLabs/tsumind-nuicam3d         (repo tự quản, phiên riêng)
```

Thư mục máy trùng tên repo trên GitHub (`~/projects/<owner>/<repo>`, ADR-0049) - công cụ luôn đọc `thu_muc`.

1. **Mỗi game một repo công khai**, vòng đời riêng (phiên bản, phát hành, tên miền `<nhan_mien>.<mien.hien_hanh>`).
   Không monorepo: quyền truy cập, lịch sử, phát hành cô lập theo từng game.
2. **Độc lập**: game không gọi API, không dùng chung DB / phiên / build với hệ thống nào khác; nơi khác tích hợp bằng
   LIÊN KẾT. Cổng kiểm `kiem-tra` chặn dấu vết hệ thống cũ quay lại.
3. **Webapp tĩnh, hạng C, dữ liệu D0** cho tới khi một game thật sự cần máy chủ (khi đó máy chủ thuộc repo game đó và
   game lên hạng A theo `AUTH_AND_ACCOUNT.md`).
4. **Hai tầng quy ước, đều đồng bộ một chiều**: bộ quy ước TsuMIND (`.standards/`, từ `tsumind-org/tsumind-standards`,
   ghim nhãn) và khung game (`khung/` của repo này, qua `tools/dong-bo-khung.mjs`).
5. **Bảo mật nhiều lớp**: repo công khai nên mọi thứ đã đẩy lên coi như ai cũng đọc được; secret scanning và push protection của
   GitHub đã bật. Lớp chặn trước khi đẩy: hook pre-commit (gitleaks + `check-standards.sh` + `kiem-tra`) + CI (gitleaks binary ghim sha256) + CSP nghiêm.

## Nội dung

| Đường dẫn | Vai trò |
|---|---|
| `danh-muc.json` | Danh mục game - nguồn sự thật cho công cụ ở đây và trang danh mục ở trang chủ hệ sinh thái. Trường: xem mục "Danh mục game" |
| `khung/` | Tệp chung chép sang mọi repo game: `web/shared/` (token TsuMIND, chân trang TsuMIND `tsumind-chan-trang.*`, style / hành vi chung, biểu tượng `tsumind-symbol-*.webp`, lõi game `tsumind-game-core.js`), `tools/serve.mjs`, `tools/kiem-tra.mjs`, `.githooks/pre-commit`, `.github/workflows/standards.yml`, `.gitignore`, `.gitattributes`, `.editorconfig`, `.prettierignore`, `SECURITY.md` |
| `tools/dong-bo-khung.mjs` | `--check` / `--apply` đồng bộ `khung/` -> các repo (`kieu: spa-vite` thêm `client/public/shared/`); gỡ tệp khung đã đổi tên (`khung_tep_bo`) |
| `tools/tao-tep-repo.py` | Sinh tệp riêng của repo game: README, AGENTS.md, CLAUDE.md, NOTICE, LICENSE, package.json, CSP, CHANGELOG, `logs/` |
| `tools/chuan-hoa-tsumind.py` | Chèn `<head>` TsuMIND (`ECOSYSTEM_IDENTITY.md` mục 2.2) + chân trang vào `web/index.html` (gỡ khối `<head>` cũ), thay em-dash / en-dash. Tên cũ còn một tệp chuyển tiếp tới TM11 |
| `tools/chromium/` | Kiểm bằng Chromium headless: `csp-test.mjs` (vi phạm CSP + lỗi console khi chơi theo `kich-ban/<id>.mjs`, máy dev hoặc tên miền thật), `so-style.mjs` (so computed style hai bản) - cần `playwright-core` |
| `tools/cloudflare.py` | Gọi Cloudflare API bằng token do `tsu-kv chay cloudflare-tsumind-pages -- ...` tiêm vào môi trường (ADR-0058; không đọc tệp, không in token, kiểm account ghim) |
| `tools/sinh-thuong-hieu.mjs` | Sinh favicon nhiều lớp, apple-touch, PWA + maskable, og-image 1200x630, manifest (cần `sharp`). Game có `brand/nguon/logo-goc.png` + `mo-ta.json` ⇒ sinh từ logo RIÊNG (thêm `brand/mark-*`, og-image đủ chữ); `--tauri src-tauri/icons` sinh icon bản cài |
| `tests/` | Kiểm thử lõi game + cấu hình tên miền: `node --test tests/*.test.mjs` |
| `docs/PHAT_HANH.md`, `docs/SAO_LUU_KHOA_KY.md` | Ký và phát hành APK; sao lưu, khôi phục khoá ký |
| `docs/adr/` | Quyết định kiến trúc của mảng game (ADR-0001: web trước, sẵn sàng đóng gói) |
| `brand/nguon/` | Nguồn thương hiệu dự phòng (bộ TsuMIND của bộ quy ước) - xem `brand/NGUON.md` (kèm SHA-256) |

## Thêm một game mới

```bash
cd ~/projects/TsuGameLabs
KIT=<thu_muc game-kit>; ID=<id>; DIR=<thu_muc game mới>
# 1. thêm mục vào $KIT/danh-muc.json ("thu_muc", "nhan_mien", "khung_dong_bo": true)
git clone --filter=blob:none https://github.com/TsuGameLabs/$DIR.git && mkdir -p $DIR/web   # repo Public tạo trên GitHub trước; đặt game vào web/
python3 -I $KIT/tools/tao-tep-repo.py $ID                     # CSP chặt: không mã / kiểu nội tuyến
node $KIT/tools/dong-bo-khung.mjs --apply
python3 -I $KIT/tools/chuan-hoa-tsumind.py $ID
SHARP_DIR=<node_modules có sharp> node $KIT/tools/sinh-thuong-hieu.mjs $ID
# repo tự quản (vd nuicam3d): ghi vào thư mục con khác `web/`
SHARP_DIR=<node_modules có sharp> node $KIT/tools/sinh-thuong-hieu.mjs nuicam3d --dich public
cd $DIR && mkdir -p scripts && cp ../$KIT/.standards/scripts/sync-standards.sh scripts/ \
  && ./scripts/sync-standards.sh --ref <nhãn mới nhất>
npm run prepare && npm run kiem-tra && npm run check-standards
gh repo create TsuGameLabs/tsumind-$ID --public --source . --push \
  --description "<một câu tiếng Việt> | <mien.hien_hanh>" --homepage https://<mien.hien_hanh>
gh repo edit TsuGameLabs/tsumind-$ID --add-topic tsumind,game
```

## Hướng phát triển: web trước, sẵn sàng đóng gói (ADR-0001)

Game làm trên web (HTML / JS hoặc TypeScript + Vite, Canvas 2D / PixiJS, 3D bằng three.js) rồi đóng gói CÙNG bản
`web/` thành app: **Tauri 2** cho máy tính (thí điểm: `src-tauri/` của repo `tsumind-luyen-go-phim`), Capacitor cho
điện thoại khi cần. Game mới dùng lõi `web/shared/tsumind-game-core.js`:

```js
import { apNenTang, taoKhoLuu, taoVongLap, tuTamDung, taoDauVao, moKhoaAmThanh } from './shared/tsumind-game-core.js'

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
| `mien` (gốc) | MỘT chỗ cấu hình tên miền: `hien_hanh` (đang phục vụ), `dich` (tên mới), `bat_dich_khi`. Chân trang khung (`MIEN_HE`) phải khớp `hien_hanh` - `tests/mien.test.mjs` kiểm |
| `khung_tep_bo` (gốc) | Tệp khung đã đổi tên / bỏ: `dong-bo-khung --apply` và `chuan-hoa-tsumind` gỡ khỏi repo game |
| `id` | Định danh ngắn, dùng cho tên repo `tsumind-<id>` |
| `ten`, `the_loai`, `mo_ta` | Tên hiển thị, thể loại, mô tả một đoạn (tiếng Việt) |
| `repo`, `thu_muc` | Repo GitHub; thư mục máy tính từ `~/projects/TsuGameLabs/` |
| `kieu` | `tinh` (deploy thẳng `web/`), `spa-vite` (build `client/` rồi chép vào `web/`), `vite-three-workers` (repo tự quản) |
| `khung_dong_bo` | `true` thì `dong-bo-khung` chép `khung/` sang repo |
| `nhan_mien` | Nhãn subdomain: trang production là `https://<nhan_mien>.<mien.hien_hanh>` |
| `mien` (tuỳ chọn) | Tên miền riêng của game, ghi đè `mien.hien_hanh` khi host `<nhan_mien>.<mien.hien_hanh>` chưa trả 200 (hiện không game nào dùng; 6/6 host `*.tsumind.com` trả 200 từ 01/12/2026) |
| `trien_khai` | Có khi game ĐÃ chạy: `{ "nen_tang", "project", "ngay" }` - `project` là tên Pages project đang chạy (hạ tầng, giữ nguyên - D-07), ngày lần đầu lên production (DD/MM/YYYY) |
| `hang` | Hạng sản phẩm (`AUTH_AND_ACCOUNT.md` mục 1) |
| `ghi_chu` | Ghi chú riêng (tuỳ chọn) |

### Site trò chơi `game.tsumind.com` (ADR-0003)

Mọi trang trò chơi ở **`https://game.tsumind.com/<id>/`**, danh mục ở `/`; một project Pages, dựng **từ repo này**:

```bash
python3 -I tools/sinh-tai-san-site.py                     # tài sản chung trang/_chung/ (favicon, og-image, _headers, manifest)
node tools/sinh-gioi-thieu.mjs --lay-anh [--chi <id>]     # ảnh app (app/tool/anh/*.png của repo game) -> trang/<id>/anh/*.webp; ảnh chụp thật: thêm --nguon <thư mục>
node tools/sinh-gioi-thieu.mjs --check-anh                # ảnh khớp danh-muc.json
node tools/tai-apk.mjs --cap-nhat <id> <phiên bản>        # ghim tệp cài của bản phát hành mới vào danh-muc.json (tên, byte, SHA-256)
node tools/tai-apk.mjs --tai dist/apk                     # tải mọi tệp đã ghim, sai SHA-256 thì dừng
node tools/sinh-gioi-thieu.mjs --site dist/game --apk dist/apk   # dựng site; bỏ --apk khi chỉ xem trang
```

| Trường `danh-muc.json` | Ý nghĩa |
| --- | --- |
| `site` | `mien` (`game.tsumind.com`), `ten`, `mo_ta` của trang danh mục |
| `nen_tang` | nơi phát hành: `android`, `windows`, `web` |
| `app.trang_thai` | `sap-ra-mat` (hiện "Bản Android sắp ra mắt") hoặc `da-phat-hanh` (cần `apk` hoặc `play_url`) |
| `app.android_id`, `phien_ban`, `android_toi_thieu`, `mau` | thông tin app, màu nhận diện (trùng `mauNhan` trong `main.dart`) |
| `app.apk[]` | `{abi, tep, byte, sha256}`, đủ `arm64-v8a` và `armeabi-v7a`; ghi bằng `tools/tai-apk.mjs --cap-nhat`, không gõ tay. Trang tải từ `/tai/<tep>` cùng tên miền; `trang/_chung/chon-apk.js` chọn tệp theo thiết bị |
| `app.mo_ta[]` | `{tep, byte, sha256}` - mô tả gói có chữ ký cho nút "Cập nhật ngay" (`docs/PHAT_HANH.md` 2.3); do `--cap-nhat` ghi, chỉ có từ bản đã ghim khoá updater |
| `app.anh[]` | `{tep, mo_ta}` - ảnh ở `trang/<id>/anh/` |
| `app.tinh_nang[]` | `[tiêu đề, mô tả]` |
| `app.windows` | bản Windows của game (ADR-0005), có `trang_thai`, `phien_ban` riêng; `tep[]` (một bộ cài `x64`) và `mo_ta[]` như của Android, `anh[]` khổ 1200x800 tên `windows-*`. Các trường còn lại của `app` là của Android |
| `app.huong` | khổ ảnh Android: bỏ trống (điện thoại dọc) hoặc `ngang` |

## Triển khai (Cloudflare Pages)

Game công khai, không Access, không Web Analytics / script bên thứ ba. Mỗi game một Pages project `trien_khai.project`
(production branch `main`), tên miền `<nhan_mien>.<mien.hien_hanh>` (CNAME proxied -> `<project>.pages.dev`). Khi
`mien.dich` phục vụ được: thêm custom domain mới vào CÙNG Pages project, giữ tên cũ (301) tới TM11.

```bash
set -a; . ~/.config/tsumind/cloudflare.env; set +a     # KHÔNG `wrangler login` (OAuth trên máy là tài khoản khác)
cd ~/projects/TsuGameLabs/<thu_muc>
node tools/kiem-tra.mjs --day-du                        # luyen-go-phim: build client + node tools/chep-ban-build.mjs trước
npx wrangler@4 pages deploy web --project-name <project> --branch xem-truoc   # xem trước: xem-truoc.<project>.pages.dev
npx wrangler@4 pages deploy web --project-name <project> --branch main        # production
```

Bảo mật: `SECURITY.md`. Ghi công: `NOTICE.md`.
