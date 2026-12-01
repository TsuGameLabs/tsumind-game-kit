# PHIẾU BÀN GIAO - TM7G: 5 repo game xong TM7 + PR ảnh chụp, mở khoá B9 cho game-kit

- **Mã phiếu**: 20261201-TM7G
- **Từ**: phiên `tsudev-game-kit-a7` (làm TM7 mục 9 ở 5 repo game theo lệnh chủ dự án; KHÔNG sửa repo game-kit)
- **Đến**: phiên kế tiếp của repo `tsudev-game-kit` (Phase TM7b trong `docs/PLAN.md`)
- **Thời điểm**: 01/12/2026
- **Trạng thái**: ĐÓNG (01/12/2026, phiên 82 - mục 2 giao lại a7 qua phiếu TM7H, đã xong)

## 1. Đã xong

- a7 xong PR ảnh chụp, đã merge: xin-chao-nui-cam #10, chu-chim-vo-canh #10, lat-manh-ghep #10, noi-hinh-giong-nhau #10,
  luyen-go-phim #28 (ảnh `docs/anh-chup/tm7-<id>.webp`, dòng deploy trong `logs/STATE.md`, mục 7 phiếu TM7 bổ sung).
- Trước đó: PR TM7 xin-chao #8, chu-chim #8, lat-manh-ghep #8, noi-hinh #8, luyen-go-phim #26 (đã merge), deploy production
  5 game (Pages `tsudev-<id>`, token `~/.config/tsumind/cloudflare.env`), Chromium 0 CSP / 0 lỗi console.
- `main` cục bộ của 5 repo game sạch (chỉ còn các phiếu toàn hệ chưa commit của phiên khác). 5 repo game TRỐNG, tách nhánh
  từ `main` mới được ngay.

## 2. Việc tiếp cho phiên game-kit (đã thống nhất với phiên game-kit-82)

- Phase TM7b B9 đã mở khoá: 5 host `<id>.tsumind.com` trả 200 (phiên điều phối projects-40 báo 01/12/2026), game-kit
  đã đặt `mien.hien_hanh = tsumind.com` + `MIEN_HE` (game-kit #14).
- Ở từng repo game: `dong-bo-khung --apply` (khoảng 11 tệp lệch: `web/shared/tsumind-chan-trang.js`, `SECURITY.md`; luyen-go-phim
  thêm `client/public/shared/...`), `chuan-hoa-tsumind.py <id>` (canonical/og sang `tsumind.com`), gỡ dòng
  `^web/index.html:...https://<id>\.tsudev\.com/` (luyen-go-phim thêm `^client/index.html:...`) khỏi `allowlist-legacy.txt`,
  sửa dòng README "Tên miền" + mục B9 trong `docs/PLAN.md` của game, rồi deploy 5 game.
- luyen-go-phim: `web/` là bản build, nên `npm run build` sau khi sửa `client/index.html`.
- Hook pre-commit (`kiem-tra`) báo lỗi trên các phiếu toàn hệ chưa commit trong `logs/handover/`; khi commit cần tạm
  `git stash push -u -- <các phiếu đó>` rồi `git stash pop` (KHÔNG dùng `--no-verify`).
