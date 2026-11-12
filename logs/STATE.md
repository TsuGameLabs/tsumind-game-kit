# STATE.md - Trạng thái project

> Agent đọc file này ở đầu mỗi phiên và cập nhật ở cuối mỗi phiên.
> Quy trình: `.standards/docs/AGENT_PROTOCOL.md`.

## Hàng đợi task (làm từ trên xuống)

> Chi tiết, cách làm và tiêu chí nghiệm thu: phiếu MỞ `logs/handover/20261112-02_ban-giao-gd3-gd5-mang-tro-choi.md`
> (bối cảnh + quy ước bắt buộc: phiếu đã đóng `20261112-01` mục 0).

- [ ] GĐ3 - Trang danh mục game ở tsudev.com: phiếu cho phiên repo `tsudev` (sau GĐ2).
- [ ] GĐ4 - Biến CSS hỏng / màu cứng -> token tsudev: TRƯỚC HẾT sửa nút header trắng trơn của xin-chao (biến `theme.css`
  cũ đã mất) và đặt `data-theme` trên `<html>` các game (token màu đang rỗng). Chi tiết: phiếu 02 GĐ4.
- [ ] GĐ5 - Hỏi chủ project: bản sắc riêng `chu-chim-vo-canh`; thời hạn giữ `~/backup-games-20260730/` và
  `~/backup-ban-do-3d-20261112/`; đề xuất dây chuyền thương hiệu ở `tsudev-standards`; Cloudflare JS Detections
  chèn script nội tuyến bị CSP chặn trên `*.tsudev.com`; 2 lỗi có sẵn (phiếu 02 GĐ5).

## Đang thực hiện

| Task | Agent | Bắt đầu |
| --- | --- | --- |

## Đã hoàn thành (mới nhất trên cùng)

- 12/11/2026 - Bàn giao: phiếu 01 ĐÓNG, phần còn lại ở phiếu 02; bộ kiểm Chromium đưa vào `tools/chromium/`.
- 12/11/2026 - Phiếu 20261112-01 GĐ2: 5 game lên `https://<id>.tsudev.com` (Pages `tsudev-<id>`, CNAME proxied);
  `danh-muc.json` thêm `trien_khai`; README mục "Danh mục game" + "Triển khai".
- 12/11/2026 - Phiếu 20261112-01 GĐ1: CSP 5 game bỏ `'unsafe-inline'` (script inline -> tệp `.js`, `style=""` -> lớp CSS,
  luyen-go-phim gỡ `react-hot-toast` không dùng); Chromium headless chơi thử 0 vi phạm CSP / 0 lỗi console, computed
  style khớp bản cũ; `kiem-tra` (khung) chặn tái phát.
- 12/11/2026 - ban-do-3d hoàn tất phiếu 20261112-01/02 của repo đó: đổi tên, chuẩn tsudev, chuyển hạ tầng sang tài
  khoản Cloudflare tsudev (D1 + R2 đối chiếu khớp, Access studio đã kiểm). `danh-muc.json` cập nhật ghi chú.
- 12/11/2026 - Lịch sử sạch đã force-push 6 repo, CI chạy được ở TsuGameLabs; luyen-go-phim nâng phụ thuộc (audit 0,
  Dependabot 0); `kiem-tra` bỏ qua `http://localhost` trần trong bản build; `sinh-thuong-hieu --dich`; `tools/cloudflare.py`.
- 12/11/2026 - Chuẩn hoá theo bộ quy ước tsudev v3.5.0: đổi tên repo `tsudev-*`, `.standards/`, nhận diện tsudev,
  khung `web/shared/`, CI + hook; gỡ toàn bộ mã / tài nguyên / tài liệu của hệ thống bên ngoài tsudev.
- 12/11/2026 - Dựng 5 repo game độc lập + repo này trong org `TsuGameLabs`.

## Quyết định quan trọng

> Quyết định kiến trúc lớn thì viết ADR riêng theo `docs/templates/ADR.md` và chỉ
> ghi một dòng tham chiếu ở đây.

- 12/11/2026 - Mảng game thuộc hệ sinh thái tsudev, repo private ở org `TsuGameLabs` (không ở `tsudev-org`), tên
  `tsudev-<id>`; mỗi game một repo; khung chung đồng bộ một chiều từ repo này.
- 12/11/2026 - Lịch sử git của các repo game bắt đầu lại từ một commit sạch (không mang lịch sử, mã hay tài liệu của
  nguồn cũ).

## Sự cố bảo mật

> Ghi theo `.standards/docs/SECURITY_BASELINE.md` mục 9. Để trống nếu chưa có.

- (chưa có)
