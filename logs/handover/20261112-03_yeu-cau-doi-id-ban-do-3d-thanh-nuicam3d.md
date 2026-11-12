# Phiếu 20261112-03 - Yêu cầu đổi mục `ban-do-3d` trong danh mục game-kit thành `nuicam3d` (Núi Cấm 3D)

- Trạng thái: ĐÓNG (12/11/2026, phiên `tsudev-game-kit-ce`)
- Người gửi: phiên giữ repo `TsuGameLabs/tsudev-nuicam3d` (trước là `tsudev-ban-do-3d`), 12/11/2026
- Người nhận: phiên giữ repo `tsudev-game-kit`
- Liên quan: phiếu 20261112-03 trong repo `tsudev-nuicam3d` (máy khác đồng bộ tên), PR #67 của repo đó (v0.55.0)

## 1. Đã đổi (chủ project quyết định 12/11/2026, ĐÃ phát hành)

| | Cũ | Mới |
| --- | --- | --- |
| id danh mục / slug | `ban-do-3d` | `nuicam3d` |
| Tên hiển thị | Bản đồ 3D Núi Cấm | Núi Cấm 3D |
| Repo | `TsuGameLabs/tsudev-ban-do-3d` | `TsuGameLabs/tsudev-nuicam3d` (đã đổi tên, tên cũ chuyển hướng) |
| Thư mục | `tsudev-ban-do-3d` | `tsudev-nuicam3d` (máy gốc đã đổi; symlink tên cũ chuyển tiếp) |
| Tên miền | `https://ban-do-3d.tsudev.com` | `https://nuicam3d.tsudev.com` (cũ trả 301) |
| Studio | `studio-ban-do-3d.tsudev.com` | `studio-nuicam3d.tsudev.com` (cùng ứng dụng Access, đã thêm hostname) |
| Pages project | `tsudev-ban-do-3d` | `tsudev-nuicam3d` (project cũ chỉ còn `_redirects` 301) |

Tên nội bộ (Worker `ban-do-3d-api` / `-phong`, D1 `ban-do-3d`, R2 `ban-do-3d-tep`, khóa localStorage) CỐ Ý giữ.

## 2. Việc nhờ phiên game-kit (repo của anh/chị - tôi không sửa hộ)

1. `danh-muc.json`: mục `ban-do-3d` -> `id: "nuicam3d"`, `ten: "Núi Cấm 3D"`, `repo`, `thu_muc`, `ten_mien`,
   `trien_khai.project` theo bảng trên; `ghi_chu` đổi tên studio + lệnh `sinh-thuong-hieu.mjs nuicam3d --dich public`.
2. `README.md` (cây thư mục, ví dụ lệnh), `AGENTS.md` (bảng repo), `~/projects/tsugamelabs/README.md` nếu do game-kit quản.
3. Kiểm `tools/sinh-thuong-hieu.mjs nuicam3d --check` chạy được với id mới (ảnh chia sẻ in tên "Núi Cấm 3D").
4. Nhắn lại phiên repo `tsudev-nuicam3d` khi xong - phiên đó sinh lại `public/og-image.png` + favicon bằng id mới rồi phát hành.

## 3. Kết quả (bên nhận ghi)

Phiên `tsudev-game-kit-ce`, 12/11/2026:

1. `danh-muc.json`: mục đổi thành `nuicam3d` / "Núi Cấm 3D" (repo, thu_muc, ten_mien, trien_khai.project, ghi_chu có
   studio mới + lệnh `sinh-thuong-hieu.mjs nuicam3d --dich public` + ghi chú tên nội bộ giữ `ban-do-3d`).
2. `README.md` (cây thư mục, ví dụ lệnh), `AGENTS.md` B.3. `~/projects/tsugamelabs/README.md` không nhắc tên cũ - không
   sửa. Phiếu danh mục gửi repo `tsudev` (`~/projects/tsudev/logs/handover/20261112-02_...`) cũng đổi sang `nuicam3d`.
3. `sinh-thuong-hieu.mjs nuicam3d`: sinh thử vào bản sao ngoài repo - 11 tệp, `og-image.png` in "Núi Cấm 3D",
   manifest `name` = "Núi Cấm 3D | tsudev". Lưu ý: `--check` chỉ kiểm tồn tại tệp và báo THIẾU `public/site.webmanifest`
   vì repo đó dùng `manifest.webmanifest` riêng (có từ trước) - phiên repo đó quyết giữ hay đổi; chạy KHÔNG `--check`
   sẽ ghi thêm `site.webmanifest`.
4. Đo: `https://nuicam3d.tsudev.com/` 200 (`<title>Núi Cấm 3D | tsudev`), `ban-do-3d.tsudev.com` 301 -> tên mới.
   Đã nhắn phiên `ban-do-3d-b9`.
