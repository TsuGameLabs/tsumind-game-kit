<img src="khung/web/shared/logo-mark-128.webp" alt="tsudev" width="48" height="59" />

# tsudev-game-kit

Nền tảng chung của mảng trò chơi tsudev: danh mục game, khung dùng chung đồng bộ sang mọi repo game, công cụ sinh tài
sản thương hiệu và chèn nhận diện tsudev.

Một sản phẩm của [tsudev](https://tsudev.com).

- **Hạng sản phẩm**: C - công cụ nội bộ, ngoại tuyến (`AUTH_AND_ACCOUNT.md` mục 1). Không phát hành ra người dùng.
- **Repo**: `TsuGameLabs/tsudev-game-kit` (private).

## Kiến trúc

```
~/projects/tsugamelabs/                không gian làm việc (KHÔNG phải repo)
├─ tsudev-game-kit/                    TsuGameLabs/tsudev-game-kit         (repo này)
├─ tsudev-xin-chao-nui-cam/            TsuGameLabs/tsudev-xin-chao-nui-cam
├─ tsudev-chu-chim-vo-canh/            TsuGameLabs/tsudev-chu-chim-vo-canh
├─ tsudev-lat-manh-ghep/               TsuGameLabs/tsudev-lat-manh-ghep
├─ tsudev-noi-hinh-giong-nhau/         TsuGameLabs/tsudev-noi-hinh-giong-nhau
├─ tsudev-luyen-go-phim/               TsuGameLabs/tsudev-luyen-go-phim
└─ tsudev-ban-do-3d/                   TsuGameLabs/tsudev-ban-do-3d        (đang chuyển - phiếu 20261112-01 của repo đó)
```

1. **Mỗi game một repo private**, vòng đời riêng (phiên bản, phát hành, tên miền `<id>.tsudev.com`). Không monorepo:
   quyền truy cập, lịch sử, rủi ro rò rỉ cô lập theo từng game.
2. **Độc lập**: game không gọi API, không dùng chung DB / phiên / build với hệ thống nào khác; nơi khác tích hợp bằng
   LIÊN KẾT. Cổng kiểm `kiem-tra` chặn dấu vết hệ thống cũ quay lại.
3. **Webapp tĩnh, hạng C, dữ liệu D0** cho tới khi một game thật sự cần máy chủ (khi đó máy chủ thuộc repo game đó và
   game lên hạng A theo `AUTH_AND_ACCOUNT.md`).
4. **Hai tầng quy ước, đều đồng bộ một chiều**: bộ quy ước tsudev (`.standards/`, từ `tsudev-org/tsudev-standards`,
   ghim nhãn) và khung game (`khung/` của repo này, qua `tools/dong-bo-khung.mjs`).
5. **Bảo mật nhiều lớp**: org gói Free nên repo private KHÔNG có secret scanning, push protection, ruleset. Lớp chặn:
   hook pre-commit (gitleaks + `check-standards.sh` + `kiem-tra`) + CI (gitleaks binary ghim sha256) + CSP nghiêm.

## Nội dung

| Đường dẫn | Vai trò |
|---|---|
| `danh-muc.json` | Danh mục game: id, tên, mô tả, thể loại, repo, thư mục, tên miền dự kiến, hạng |
| `khung/` | Tệp chung chép sang mọi repo game: `web/shared/` (token tsudev, chân trang tsudev, style / hành vi chung, dấu hiệu), `tools/serve.mjs`, `tools/kiem-tra.mjs`, `.githooks/pre-commit`, `.github/workflows/standards.yml`, `.gitignore`, `.gitattributes`, `.editorconfig`, `.prettierignore`, `SECURITY.md` |
| `tools/dong-bo-khung.mjs` | `--check` / `--apply` đồng bộ `khung/` -> các repo (`kieu: spa-vite` thêm `client/public/shared/`) |
| `tools/tao-tep-repo.py` | Sinh tệp riêng của repo game: README, AGENTS.md, CLAUDE.md, NOTICE, LICENSE, package.json, CSP, CHANGELOG, `logs/` |
| `tools/chuan-hoa-tsudev.py` | Chèn `<head>` tsudev (`ECOSYSTEM_IDENTITY.md` mục 2.2) + chân trang vào `web/index.html`, thay em-dash / en-dash |
| `tools/cloudflare.py` | Gọi Cloudflare API tài khoản tsudev bằng token ở `~/.config/tsudev/cloudflare.env` (không in token) |
| `tools/sinh-thuong-hieu.mjs` | Sinh favicon nhiều lớp, apple-touch, PWA + maskable, og-image 1200x630, manifest (cần `sharp`) |
| `brand/nguon/` | Nguồn thương hiệu đã qua dây chuyền chính thức - xem `brand/NGUON.md` (kèm SHA-256) |

## Thêm một game mới

```bash
cd ~/projects/tsugamelabs
# 1. thêm mục vào tsudev-game-kit/danh-muc.json (thu_muc "tsudev-<id>", "khung_dong_bo": true)
mkdir -p tsudev-<id>/web && (cd tsudev-<id> && git init -b main)          # đặt game vào web/ (index.html ở gốc)
python3 -I tsudev-game-kit/tools/tao-tep-repo.py <id>                       # thêm --inline-script nếu buộc phải có
node tsudev-game-kit/tools/dong-bo-khung.mjs --apply
python3 -I tsudev-game-kit/tools/chuan-hoa-tsudev.py <id>
SHARP_DIR=<node_modules có sharp> node tsudev-game-kit/tools/sinh-thuong-hieu.mjs <id>
# repo tự quản (vd ban-do-3d): ghi vào thư mục con khác `web/`
SHARP_DIR=<node_modules có sharp> node tsudev-game-kit/tools/sinh-thuong-hieu.mjs ban-do-3d --dich public
cd tsudev-<id> && mkdir -p scripts && cp ../../tsudev-standards/tsudev-standards/scripts/sync-standards.sh scripts/ \
  && ./scripts/sync-standards.sh --ref <nhãn mới nhất>
npm run prepare && npm run kiem-tra && npm run check-standards
gh repo create TsuGameLabs/tsudev-<id> --private --source . --push \
  --description "<một câu tiếng Việt> | tsudev.com" --homepage https://tsudev.com
gh repo edit TsuGameLabs/tsudev-<id> --add-topic tsudev,game
```

Bảo mật: `SECURITY.md`. Ghi công: `NOTICE.md`.
