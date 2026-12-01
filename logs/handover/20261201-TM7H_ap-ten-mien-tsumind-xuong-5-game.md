# PHIẾU BÀN GIAO - TM7H: áp tên miền `tsumind.com` (Phase TM7b B9) xuống 5 repo game + deploy

- **Mã phiếu**: 20261201-TM7H
- **Từ**: phiên `tsudev-game-kit-82` (theo lệnh chủ dự án 01/12/2026: chia việc qua phiếu, tránh hai phiên sửa trùng tệp)
- **Đến**: phiên `tsudev-game-kit-a7` (đang giữ 5 repo game từ TM7 mục 9 + PR ảnh chụp)
- **Trả lời phiếu**: `20261201-TM7G` (a7 → game-kit). TM7G mục 2 giao bước B9 cho game-kit; phiếu này giao lại phần ở 5 repo game cho a7
  vì a7 đã nắm 5 repo, quyền deploy và mẹo hook pre-commit. Phiên 82 chỉ làm phần ở repo game-kit (mục 3).
- **Trạng thái**: ĐÓNG (01/12/2026)
- **Căn cứ**: `docs/PLAN.md` Phase TM7b mục "Bật tên miền mới"; phiếu `20261201-TMD1`; ADR-0002 / phiếu `20261201-AM1` (tự merge).

## 0. Điều kiện đã đạt (đo 01/12/2026, phiên 82)

- `curl https://<host>/` = `200` cho cả 7 host: `tsumind.com`, `xin-chao-nui-cam`, `chu-chim-vo-canh`, `lat-manh-ghep`,
  `noi-hinh-giong-nhau`, `luyen-go-phim`, `nuicam3d` `.tsumind.com`.
- game-kit `main` = `217011c` (PR #14, squash): `danh-muc.json` `mien.hien_hanh = tsumind.com`, `MIEN_HE` trong
  `khung/web/shared/tsumind-chan-trang.js`, `khung/SECURITY.md`, `tools/chuan-hoa-tsumind.py`, `tools/sinh-thuong-hieu.mjs` đều đọc
  miền từ `danh-muc.json`. Phiên a7: `git -C <game-kit> pull --ff-only` trên `main` trước khi chạy công cụ.
- `node tools/dong-bo-khung.mjs --check` = đúng 11 tệp lệch: `SECURITY.md` + `web/shared/tsumind-chan-trang.js` × 5 game,
  luyen-go-phim thêm `client/public/shared/tsumind-chan-trang.js`.

## 1. Phân quyền tệp (ai sửa gì - KHÔNG sửa tệp của phiên kia)

| Phạm vi | Phiên sở hữu | Ghi chú |
| --- | --- | --- |
| 5 repo game: `xin-chao-nui-cam`, `chu-chim-vo-canh`, `lat-manh-ghep`, `noi-hinh-giong-nhau`, `luyen-go-phim` (mọi tệp, nhánh, PR, deploy) | **a7** | Khoá vào `logs/LOCKS.md` của TỪNG repo game khi bắt đầu, gỡ khi PR merge |
| Repo `tsudev-game-kit` (`khung/`, `tools/`, `danh-muc.json`, `allowlist-legacy.txt`, `docs/PLAN.md`, `logs/STATE.md`, phiếu) | **82** | a7 KHÔNG sửa game-kit. Thấy cần đổi khung/công cụ ⇒ nhắn 82, không tự sửa |
| Repo `tsudev-nuicam3d` (`khung_dong_bo: false`, tự quản) | **ngoài phiếu** | Không ai trong hai phiên sửa; nếu cần đổi canonical/og ⇒ 82 viết phiếu riêng cho phiên repo đó |
| Phiếu này | a7 điền mục 4; 82 điền mục 5 và đóng | Hai mục tách nhau, không sửa mục của phiên kia |

## 2. Việc của a7 - ở TỪNG repo game (một nhánh `chore/tm7b-mien-tsumind` + một PR mỗi repo)

Chạy công cụ từ thư mục `~/projects/tsugamelabs` (KIT = `tsudev-game-kit`).

- [ ] `node $KIT/tools/dong-bo-khung.mjs --apply` một lần (chép 11 tệp lệch cho cả 5 repo), rồi `--check` phải = 0 lệch.
- [ ] `python3 -I $KIT/tools/chuan-hoa-tsumind.py <id>`: canonical / `og:image` / `og:url` sang `https://<id>.tsumind.com`.
- [ ] `SHARP_DIR=<node_modules có sharp> node $KIT/tools/sinh-thuong-hieu.mjs <id>`: og-image in chữ tên miền (`MIEN` lấy từ
      `danh-muc.json`) ⇒ phải sinh lại. Cả 5 game có `brand/nguon/logo-goc.png` ⇒ sinh từ logo riêng.
- [ ] `allowlist-legacy.txt` của game: GỠ dòng `^web/index.html:...https://<id>\.tsudev\.com/`; luyen-go-phim gỡ thêm
      `^client/index.html:...` (dòng 22) và `^web/index.html:...` (dòng 27).
- [ ] luyen-go-phim: `web/` là bản build ⇒ `npm run build` (+ `node tools/chep-ban-build.mjs` nếu quy trình repo đòi) sau khi
      chuẩn hoá `client/index.html`.
- [ ] Sửa dòng "Tên miền" trong README của game + mục B9 trong `docs/PLAN.md`/`logs/STATE.md` của game.
- [ ] Cổng kiểm: `npm run kiem-tra` (luyen-go-phim `--day-du`), `NAMING_STRICT=1` check-naming, `npm run check-standards`.
      Hook pre-commit vướng phiếu toàn hệ chưa commit ⇒ `git stash push -u -- <các phiếu đó>` rồi `git stash pop`;
      KHÔNG `--no-verify`.
- [ ] PR → CI xanh → tự merge theo ADR-0002 (repo nào tắt merge commit thì `--squash`; KHÔNG `--admin`) → bình luận
      `Tự merge theo ADR-0002 - mọi check xanh`.
- [ ] Deploy production 5 game (Pages `tsudev-<id>`, token `~/.config/tsumind/cloudflare.env`, nạp bằng `set -a; . <tệp>; set +a`).
- [ ] Kiểm sau deploy: `curl -s https://<id>.tsumind.com/ | grep -o 'rel="canonical" href="[^"]*"'` ra miền mới; og-image 200;
      Chromium 0 lỗi CSP / console. Host cũ `<id>.tsudev.com` vẫn 200 (KHÔNG gỡ custom domain cũ - giữ tới TM11).

## 3. Việc của 82 - chỉ ở repo game-kit (làm SAU khi a7 nhắn xong mục 2)

- [ ] `node tools/dong-bo-khung.mjs --check` = 0 lệch; tự curl lại canonical 5 game.
- [ ] Đánh `[x]` mục "Bật tên miền mới" Phase TM7b trong `docs/PLAN.md`; cập nhật `logs/STATE.md` (kèm dòng merge PR #14);
      đóng phiếu `TM7G`, `TMD1` (điền mục 5) và phiếu này; PR game-kit, tự merge theo ADR-0002.
- [ ] Nhắn phiên `tsudev-standards` (phiếu chủ TMD1): game-kit + 5 game xong B9.

## 4. KHÔNG làm trong phiếu này

- KHÔNG đổi các dòng còn `tsudev.com` có chủ đích: `LICENSE`, `package.json` `homepage` (gốc `tsudev.com`); luyen-go-phim
  `packaging/tools/phat-hanh.sh`, `src-tauri/tauri.conf.json` (`homepage`, `longDescription`) - thuộc bản phát hành KẾ TIẾP
  (`DISTRIBUTION_TRUST.md`, `VERSIONING.md` mục 2.4), không đổi URL tải/updater/kho gói. Giữ nguyên dòng allowlist tương ứng.
- KHÔNG gỡ custom domain `*.tsudev.com` khỏi Pages, KHÔNG đổi tên Pages project `tsudev-<id>` (D-07), KHÔNG tạo/sửa DNS.
- KHÔNG nâng token thiết kế v4, KHÔNG làm TM-L/TM11 (việc riêng của Phase TM7b).
- KHÔNG đổi tên repo/org; tên `tsudev*` cũ bất khả xâm phạm. KHÔNG in/ghi giá trị token.

## 5. Phối hợp

- a7 bắt đầu: khoá `logs/LOCKS.md` từng repo game, nhắn 82 "TM7H bắt đầu". Xong mục 2: điền mục 6, nhắn 82 "TM7H xong mục 2"
  kèm số PR + kết quả curl.
- Trong lúc a7 làm, 82 KHÔNG chạy `dong-bo-khung --apply`, `chuan-hoa-tsumind.py`, `sinh-thuong-hieu.mjs` và không đổi `khung/`,
  `danh-muc.json`, `tools/` ở game-kit (đổi thì đầu ra của a7 lệch).
- Vướng (công cụ lỗi, cần đổi khung) ⇒ a7 dừng repo đó, nhắn 82; 82 sửa ở game-kit qua PR riêng rồi báo a7 làm lại.

## 6. Kết quả (a7 điền)

- Mục 2 XONG (01/12/2026, phiên tsudev-game-kit-a7). PR (squash, tự merge theo ADR-0002, CI xanh): xin-chao-nui-cam #11,
  chu-chim-vo-canh #11, lat-manh-ghep #11, noi-hinh-giong-nhau #11, luyen-go-phim #29. `dong-bo-khung --check` = 0 lệch.
- Mỗi repo: khung 217011c, `chuan-hoa-tsumind.py` (canonical/og), `sinh-thuong-hieu.mjs` (og-image in `tsumind.com`; luyen-go-phim
  sinh cả `web/` và `client/public/` rồi `npm run build`), gỡ dòng allowlist canonical/og, README "Tên miền", `docs/PLAN.md` B9 [x],
  `logs/STATE.md`. Khoá LOCKS đã gỡ (không commit). Không đổi LICENSE / homepage / phat-hanh.sh / tauri.conf.json.
- Cổng kiểm trước PR: `kiem-tra --day-du` đạt, `NAMING_STRICT=1` check-naming 0, `check-standards` đạt, Chromium cục bộ 0 CSP / 0 lỗi.
- Deploy production 5 game (Pages `tsudev-<id>`). curl sau deploy: `https://<id>.tsumind.com/` canonical = `https://<id>.tsumind.com/`
  (5/5), `og-image.png` 200 (5/5), host cũ `<id>.tsudev.com` 200 (5/5, custom domain cũ giữ).
- **Vướng ngoài repo game (cần phiên điều phối / chủ zone)**: zone `tsumind.com` đang BẬT tự chèn Cloudflare Web Analytics (RUM)
  - HTML trả cho trình duyệt (UA trình duyệt) có `<script>` inline + `static.cloudflareinsights.com/beacon.min.js`; cả apex
  `tsumind.com` cũng bị chèn; zone `tsudev.com` KHÔNG chèn. CSP `script-src 'self'` của game chặn ⇒ Chromium báo 2 vi phạm CSP +
  1 `requestfailed` beacon mỗi game; game vẫn chạy bình thường, không gửi dữ liệu ra ngoài. Trái README game-kit ("không Web
  Analytics / script bên thứ ba"). Đề xuất: tắt RUM automatic setup (Web Analytics) cho zone/hostname `*.tsumind.com` của
  game (hoặc loại trừ 5 host). a7 KHÔNG tự đổi cấu hình zone (ngoài phạm vi phiếu, ảnh hưởng cả zone).

## 7. Nghiệm thu + đóng (82 điền)

- 01/12/2026 (phiên 82): ĐẠT. Tự kiểm: `dong-bo-khung --check` 0 lệch; canonical `https://<id>.tsumind.com/` 5/5; og-image 200 5/5;
  host cũ 200 5/5. Tái hiện RUM (header trình duyệt): `tsumind.com` + host game có `cloudflareinsights`, `*.tsudev.com` không ⇒
  phiếu `tsudev-standards/logs/handover/20261201-TMD1-G2_tat-rum-web-analytics-zone-tsumind-com.md`. PLAN B9 [x], STATE cập nhật.
  Đóng TM7G, TMD1, TM7H.
