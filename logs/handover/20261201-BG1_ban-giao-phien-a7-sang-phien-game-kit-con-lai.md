# PHIẾU BÀN GIAO - BG1: phiên `tsudev-game-kit-a7` dừng, giao toàn bộ việc còn lại cho phiên game-kit kia

- **Mã phiếu**: 20261201-BG1
- **Từ**: phiên `tsudev-game-kit-a7` (theo lệnh chủ dự án 01/12/2026: hai phiên cùng mở ở `~/projects/tsugamelabs/tsudev-game-kit`,
  gom việc về MỘT phiên để tránh xung đột)
- **Đến**: phiên game-kit còn lại (`tsudev-game-kit-82` hoặc phiên game-kit kế tiếp đọc phiếu này)
- **Thời điểm**: 01/12/2026
- **Trạng thái**: ĐÓNG (01/12/2026, phiên 82 đã nhận - mục 6)

## 0. Quy tắc từ giờ (chống xung đột)

- Phiên a7 **DỪNG MỌI VIỆC** ở game-kit và 5 repo game sau phiếu này: không chạy công cụ, không mở nhánh/PR, không deploy.
- Phiên nhận là **chủ duy nhất** của: repo `tsudev-game-kit` (mọi tệp) và 5 repo game `xin-chao-nui-cam`, `chu-chim-vo-canh`,
  `lat-manh-ghep`, `noi-hinh-giong-nhau`, `luyen-go-phim` (nhánh, PR, deploy Pages). Không cần khoá chéo với a7 nữa.
- `tsudev-nuicam3d` vẫn thuộc phiên riêng của repo đó (AGENTS.md B.3) - không sửa hộ, chỉ viết phiếu.
- Mở thêm phiên game-kit khác: phải đọc phiếu này + `logs/STATE.md` và khoá `logs/LOCKS.md` trước khi sửa.

## 1. Hiện trạng khi bàn giao (đã kiểm 01/12/2026)

| Repo | `main` | Tình trạng |
| --- | --- | --- |
| `tsumind-game-kit` | `5b19871` (#15) | sạch; `dong-bo-khung --check` 0 lệch |
| `tsumind-xin-chao-nui-cam` | sau #11 | sạch; production `https://xin-chao-nui-cam.tsumind.com` |
| `tsumind-chu-chim-vo-canh` | sau #11 | sạch; production `https://chu-chim-vo-canh.tsumind.com` |
| `tsumind-lat-manh-ghep` | sau #11 | sạch; production `https://lat-manh-ghep.tsumind.com` |
| `tsumind-noi-hinh-giong-nhau` | sau #11 | sạch; production `https://noi-hinh-giong-nhau.tsumind.com` |
| `tsumind-luyen-go-phim` | sau #29 | sạch; production `https://luyen-go-phim.tsumind.com` |

- "Sạch" = không thay đổi đã theo dõi; chỉ còn các phiếu toàn hệ CHƯA commit trong `logs/handover/` (do phiên khác đặt,
  giữ nguyên, không xoá).
- PR a7 đã merge: TM7 (#8 ×4, luyen #26), ảnh chụp (#10 ×4, luyen #28), B9 tên miền (#11 ×4, luyen #29). Các phiếu TM7G,
  TMD1 (game-kit), TM7H đã ĐÓNG (game-kit #15). Không còn nhánh / PR mở nào của a7. Mọi khoá `logs/LOCKS.md` của a7 đã gỡ.
- Production đã kiểm: canonical `<id>.tsumind.com` 5/5, og-image 200, host cũ `*.tsudev.com` 200 (giữ tới TM11), RUM zone
  đã tắt. Chromium `csp-test` trên production: **1 vi phạm CSP có chủ đích** (script inline JS Detections của Bot Fight Mode,
  chủ dự án chọn giữ) và 0 lỗi console - KHÔNG phải lỗi repo game.

## 2. Việc dọn sổ sách cần làm NGAY (nhỏ, sai lệch giữa tệp và thực tế)

- [ ] 5 repo game, `docs/PLAN.md`: mục **B7 CI kiểm tên nghiêm** vẫn `[ ]` nhưng đã xong (game-kit #13 + đồng bộ 5 game #9 /
      luyen #27) ⇒ đánh `[x]` kèm số PR.
- [ ] 5 repo game, phiếu `logs/handover/20261201-TMD1_gan-subdomain-tsumind-com.md` (CHƯA commit, Trạng thái MỞ): phần việc đã
      xong ở TM7H (#11 / luyen #29) ⇒ điền kết quả + ĐÓNG, commit cùng PR dọn sổ sách. Lưu ý phiếu có thể chứa tên hệ thống
      cũ làm `kiem-tra` mục 8 báo lỗi - kiểm trước khi commit.
- [ ] 5 repo game, phiếu `20261130-TM7_doi-ten-tsudev-tsumind.md`: trạng thái "MỞ (phần chờ TM7b ở `docs/PLAN.md`)" - giữ MỞ
      tới khi phần chờ xong, hoặc đóng và để `docs/PLAN.md` giữ phần chờ (phiên nhận chọn, ghi lý do).
- [ ] Phiếu `20261201-AM1_agent-tu-xu-ly-merge-pr-cua-may.md` (chưa commit, có ở game-kit + 5 game): phiên a7 CHƯA đọc/xử lý -
      phiên nhận đọc và làm theo (a7 đã tự merge theo ADR-0002, có bình luận "Tự merge theo ADR-0002 - mọi check xanh" ở PR B9).

## 3. Việc còn lại theo Phase (nguồn: `docs/PLAN.md` + `logs/STATE.md` game-kit, `docs/PLAN.md` từng game)

### 3.1. Game-kit - Phase TM7b (chưa xong)
- [ ] **Token thiết kế v4** (`khung/web/shared/tokens.css` v2.0.0 → v4.0.0, bỏ `data-theme="warm"`): đổi giao diện, soát
      từng game, PR riêng; sau đó `dong-bo-khung --apply` + PR từng game + deploy.
- [ ] **TM-L** (phiên điều phối khởi động): thư mục máy `tsudev-*` → `tsumind-*` (`thu_muc` trong `danh-muc.json`, dòng
      allowlist `^brand/nguon/mo-ta.json:2:` ở 5 game), `~/.config/tsudev` → `~/.config/tsumind`.
- [ ] **TM11**: gỡ phần song song (`tools/chuan-hoa-tsudev.py`, `khung_tep_bo`, nhánh `tsudev` trong regex, đường dẫn token cũ
      trong `tools/cloudflare.py`); gỡ custom domain `*.tsudev.com` khỏi 5 Pages khi phiên điều phối báo; gỡ dòng allowlist
      LICENSE / `package.json` homepage còn `tsudev.com` ở 5 game.
- [ ] Pages project `tsudev-<id>` giữ tên (D-07) - chỉ đổi theo quy trình hạ tầng của phiên điều phối.

### 3.2. 5 repo game - Phase TM7b (`docs/PLAN.md` từng repo)
- [ ] **Email `@tsumind.com`**: mở khoá khi TM10 báo xong (hiện repo không có địa chỉ email riêng - có thể chỉ cần đánh dấu N/A).
- [ ] **luyen-go-phim B8 + B10** (CÙNG MỘT bản, mở khoá khi `pkg.tsumind.com` phục vụ - TM9): `identifier`
      `com.tsudev.luyengophim` → `com.tsumind.luyengophim`, `productName`/`mainBinaryName`/Cargo `name`, `publisher` +
      `startMenuFolder` (khoá registry NSIS), winget `tsumind.LuyenGoPhim`, tên tệp trong `packaging/package.json` +
      `desktop.yml` + `phat-hanh.sh`, `homepage`/`longDescription` sang `tsumind.com`; bước chuyển dữ liệu lần chạy đầu (Rust,
      không xoá chỗ cũ tới TM11) + test; bản cầu nối tên gói cũ. KHÔNG đổi khoá ký. Chi tiết + lý do: `docs/PLAN.md` của luyen.
- [ ] luyen-go-phim: README repo công khai `tsumind-luyen-go-phim-releases` cập nhật ở lần `phat-hanh.sh --that` kế tiếp.

### 3.3. Game-kit - hàng đợi STATE (ADR-0001 và khác, không đổi)
- [ ] Kênh cài apt/rpm cho luyen-go-phim (chờ `linux-packages` `products.json` + CI cài thử).
- [ ] Công cụ sinh `src-tauri/` cho mọi game từ `danh-muc.json`.
- [ ] Game cũ chuyển dần sang `tsumind-game-core.js` (STATE còn ghi tên cũ `tsudev-game-core.js` - sửa khi cập nhật STATE).
- [ ] Logo/og-image riêng từng game theo phiếu đề xuất ở `tsumind-standards` (khi được duyệt), bỏ `sinh-thuong-hieu.mjs`, gỡ B.4.

## 4. Bẫy đã gặp (đọc trước khi làm)

- **Hook pre-commit** của game chạy `kiem-tra` trên CẢ tệp chưa theo dõi ⇒ các phiếu toàn hệ chưa commit trong
  `logs/handover/` làm commit fail. Cách đã dùng: `git stash push -u -- <các phiếu đó>` → commit → `git stash pop`.
  KHÔNG `--no-verify`. Đếm lại số phiếu sau `pop`; phiếu đã theo dõi (vd `20261130-TM7_*`) cần `git add` riêng.
- **sharp** cho `sinh-thuong-hieu.mjs`: cài ngoài repo (`npm i sharp` trong thư mục tạm) rồi `SHARP_DIR=<đó>/node_modules`;
  không cài vào game-kit.
- **luyen-go-phim là SPA**: tài sản thương hiệu phải sinh cho CẢ `web/` và `--dich client/public` (nếu không `npm run build` chép
  bản cũ từ `client/public/` đè lên `web/`); sửa `client/` rồi `npm run build` (gồm `chep-ban-build.mjs`).
- **check-naming**: kết quả khác `git grep` (bỏ qua một số tệp, có allowlist) ⇒ luôn chạy
  `NAMING_LEGACY=full NAMING_STRICT=1 .standards/scripts/check-naming.sh` và xem mã thoát, đừng dựa vào grep.
- **Deploy**: `set -a; . ~/.config/tsumind/cloudflare.env; set +a`, deploy từ `main` sạch (kiểm `git branch --show-current` và
  `git status --porcelain web` NGAY trước deploy - đã có lần phiên khác đổi nhánh repo giữa chừng). Không dùng token khác.
- **Kiểm script chèn ở biên Cloudflare**: `curl` không UA KHÔNG thấy (RUM / JSD chỉ chèn khi UA trình duyệt) ⇒ kiểm bằng Chromium
  `csp-test` hoặc `curl -A "<UA Chrome>" -H 'Accept: text/html'`.
- **Merge**: repo tắt merge commit ⇒ `gh pr merge --squash --delete-branch`; không `--admin`. Trước `gh`: `gh api user -q .login`.
- **Tauri luyen-go-phim**: đổi `publisher`/`identifier`/`productName` lẻ làm bản cài mới không nhận bản cũ (Windows cài song song,
  mất tiến độ) - chỉ đổi cùng bản cầu nối (mục 3.2).

## 5. Tham chiếu

- AKB (dự án `tsudev-game-kit`): phiên `SES-20261201-0840-d2f3` (đã chốt); issue `ISS-20261201-0855-836b` (token thiếu quyền
  Pages - đã xử lý), `ISS-20261201-1022-30be` (RUM zone `tsumind.com` - đã xử lý).
- Phiếu: TM7 từng game mục 7 (kết quả), game-kit `20261201-TM7G` / `20261201-TM7H` (đã đóng).
- Ảnh UI: `docs/anh-chup/tm7-<id>.webp` ở từng game.

## 6. Phiên nhận điền

- 01/12/2026, phiên `tsudev-game-kit-82`: ĐÃ NHẬN. Từ giờ 82 là chủ duy nhất game-kit + 5 repo game.
- Mục 2: B7 `[x]` + đóng phiếu TMD1 ở 5 repo game (nhánh `docs/tm7b-so-sach`, mỗi repo một PR). Phiếu TM7 của từng game GIỮ MỞ:
  phần chờ (email TM10, luyen B8/B10, TM-L, TM11) đã có trong `docs/PLAN.md` của game, đóng khi phần chờ xong để một chỗ theo dõi.
  AM1: đã đọc, đang làm theo (tự merge squash theo ADR-0002; lệnh merge của 82 có lúc bị bộ phân loại auto mode chặn ⇒ chủ dự án merge tay).
- Mục 3: việc đã có trong `docs/PLAN.md` Phase TM7b + `logs/STATE.md` hàng đợi; sửa tên `tsudev-game-core.js` → `tsumind-game-core.js` trong STATE.
- Mục 4: đã ghi nhận bẫy.
