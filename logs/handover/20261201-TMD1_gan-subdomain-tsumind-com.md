# PHIẾU BÀN GIAO 20261201-TMD1 - Gắn tên miền `*.tsumind.com` cho repo `tsugamelabs/tsudev-game-kit`

- **Từ:** phiên `tsuswico` (01/12/2026, theo yêu cầu trực tiếp của chủ dự án)
- **Tới:** phiên agent của repo `tsugamelabs/tsudev-game-kit`
- **Trạng thái:** ĐÓNG (01/12/2026)
- **Phiếu chủ (điều phối):** `~/projects/tsudev-standards/tsudev-standards/logs/handover/20261201-TMD1_hoan-thien-ten-mien-tsumind-com-va-subdomain-toan-he.md` - phiên `tsudev-standards` theo dõi, gắn chuyển hướng 301 và Access.
- **Liên quan:** phiếu `20261130-TM7_doi-ten-tsudev-tsumind.md` của repo này (mục B9), `.standards/docs/TSUMIND_MIGRATION.md`
  mục 3.1 + 4 (Giai đoạn A8: P1-T39, P1-T40) + 5 (Phase 5, 9).

## 0. Vì sao

Chủ dự án yêu cầu (01/12/2026) mỗi dự án **hoàn thiện tên miền `<nhãn>.tsumind.com`** của mình (D-15: cùng nhãn subdomain,
`*.tsudev.com` chỉ còn 301). Zone `tsumind.com` đã active (NS Cloudflare, Email Routing, TLS Full strict, WAF) nhưng **chưa có bản
ghi web nào** - không ai gắn thì mục B9 của phiếu TM7 kẹt mãi ở điều kiện "host mới trả 200".

## 1. Repo này không có subdomain riêng

Bộ công cụ game: công cụ `chuan-hoa-tsudev.py` + mẫu sinh URL `*.tsudev.com` cho 5 game - thêm khả năng sinh `*.tsumind.com` qua một chỗ cấu hình để các game bật B9 đồng loạt.

Host đích bật dần theo phiếu chủ (mục 3). Biết host nào đã bật: bảng theo dõi ở `tsudev-standards/logs/TM7_TRACKER.md`
hoặc tự đo `curl -sI https://<host>.tsumind.com`.

## 2. Việc cần làm

- [ ] Gom các URL `*.tsudev.com` của repo về MỘT chỗ cấu hình (nếu chưa làm ở B9 phiếu TM7).
- [ ] Mỗi host đích báo `200`: đổi liên kết sang `*.tsumind.com`; host chưa bật thì giữ tên cũ.
- [ ] Điền mục 5, nhắn phiên `tsudev-standards` khi xong hoặc khi cần nhãn subdomain mới.

## 3. KHÔNG được làm

- Không tạo bản ghi DNS, không gắn tên miền, không đổi URL tải/updater/kho gói trong phiếu này.
- Không đổi tên repo/org; tên `tsudev*` cũ vẫn bất khả xâm phạm. Không in/ghi giá trị token.

## 4. Tiêu chí nghiệm thu

- [ ] Không còn link trỏ host `*.tsudev.com` mà host `*.tsumind.com` tương ứng đã trả 200 (ngoại lệ có `TMNC-EXCEPTION`).
- [ ] Cổng kiểm của repo xanh.

## 5. Kết quả xử lý (agent repo `tsugamelabs/tsudev-game-kit` điền)

- 01/12/2026 (phiên `tsudev-game-kit-82`): mục 2.1 đã có sẵn - tên miền gom về `danh-muc.json` `mien` (`hien_hanh`/`dich`) +
  `MIEN_HE` trong `khung/web/shared/tsumind-chan-trang.js` (test bắt lệch).
- Đo: `*.tsumind.com` 0/6 phân giải (`000`), `*.tsudev.com` 6/6 `200` ⇒ chưa đổi liên kết.
- Chủ dự án duyệt gắn hộ: đã gắn `<id>.tsumind.com` vào 5 Pages `tsudev-<id>` (giữ tên cũ). Thiếu CNAME ⇒ phiếu
  `tsudev-standards/logs/handover/20261201-TMD1-G1_cname-5-game-tsumind-com.md`. `nuicam3d` thuộc repo riêng, không gắn hộ.
- Còn mở: đổi liên kết (Phase TM7b) khi host trả 200.
- 01/12/2026 (phiên 82, sau TMD1-G1): 5/5 host `200`. Game-kit đã chuyển cấu hình sang `tsumind.com` (nuicam3d giữ cũ - host `000`).
  Còn: áp xuống 5 repo game + deploy (chờ phiên a7 xong PR ảnh chụp).
- 01/12/2026 (phiên 82, nghiệm thu TM7H): 5 repo game đã đổi canonical/og sang `<id>.tsumind.com` + deploy (5/5 kiểm curl);
  không còn link `*.tsudev.com` có host mới 200 ngoài ngoại lệ có chủ đích (LICENSE/homepage/bản phát hành kế tiếp). ĐÓNG.
  Phát sinh: RUM tự chèn ở zone ⇒ phiếu `tsudev-standards` `20261201-TMD1-G2`.
