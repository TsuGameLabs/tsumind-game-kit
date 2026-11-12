# STATE.md - Trạng thái project

> Agent đọc file này ở đầu mỗi phiên và cập nhật ở cuối mỗi phiên.
> Quy trình: `.standards/docs/AGENT_PROTOCOL.md`.

## Hàng đợi task (làm từ trên xuống)

- [ ] Theo dõi phiếu `20261112-01` ở `tsudev-ban-do-3d` (`logs/handover/`): khi xong, đặt `khung_dong_bo` cho
  ban-do-3d theo kết quả và cập nhật `danh-muc.json`.
- [ ] Chủ project chốt tên miền các game (đề xuất `<id>.tsudev.com` trong `danh-muc.json`); có thật thì cập nhật
  canonical / og:url bằng `tools/chuan-hoa-tsudev.py` + sinh lại og-image.
- [ ] Trang danh mục game ở tsudev.com (`/apps`): gửi phiếu cho phiên repo `tsudev` kèm `danh-muc.json`.
- [ ] Đề xuất ở `tsudev-standards`: dây chuyền thương hiệu nhận thư mục đích tuỳ ý (để bỏ `sinh-thuong-hieu.mjs`).

## Đang thực hiện

| Task | Agent | Bắt đầu |
| --- | --- | --- |

## Đã hoàn thành (mới nhất trên cùng)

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
