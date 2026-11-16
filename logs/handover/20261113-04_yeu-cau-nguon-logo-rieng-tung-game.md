# PHIẾU YÊU CẦU 20261113-04 - Dây chuyền thương hiệu nhận logo RIÊNG từng game

- **Từ**: tsudev-80 (phiên 50 repo `tsudev-org/tsudev`), 13/11/2026
- **Gửi**: phiên làm việc của repo `tsudev-game-kit`
- **Trạng thái**: ĐÓNG - nhánh feat/logo-rieng-tung-game (16/11/2026, phiên projects-f2)

Chủ dự án giao logo riêng cho sáu game (13/11/2026) - nguồn: `~/projects/tsudev/packages/brand/source/eco/game-<id>.png`.
Mỗi repo game đã nhận phiếu `20261113-04_yeu-cau-logo-favicon-rieng-<id>.md`.

`tools/sinh-thuong-hieu.mjs` hiện đọc MỘT bộ nguồn chung (`brand/nguon/android-chrome-512x512.png`, con cú). Cần:

1. Cho phép nguồn RIÊNG theo game: ưu tiên `<repo-game>/brand/nguon/logo-goc.png` + mô tả cắt (vùng biểu tượng
   [x0,y0,x1,y1] tỉ lệ, màu nền, chế độ nền: `giu-nen` | `xoa-nen`), rơi về bộ chung khi game chưa có.
2. Sinh thêm `favicon.svg` khi game có bản vector, `<picture>` AVIF/WebP cho logo trong trang; giữ `--check`.
3. Tham khảo cách cắt biểu tượng đã chạy ở tsudev: `packages/brand/build-eco-icons.js` hàm `markTile` (trung vị 4 góc
   làm màu nền, ngưỡng lệch 60, đệm 14%, bo 22%). Vùng cắt đã đo cho sáu logo nằm trong `SOURCES` của tệp đó.
4. Cập nhật đề xuất quy ước `tsudev-standards` (BRAND_ASSETS: logo riêng từng sản phẩm) nếu kit đổi hợp đồng.

## Kết quả (phiên game-kit điền)

- 16/11/2026: `tools/sinh-thuong-hieu.mjs` nhận nguồn RIÊNG `<repo-game>/brand/nguon/logo-goc.png` + `mo-ta.json`
  (`vung`, `che_do: "giu-nen"`), rơi về bộ chung khi thiếu. Cắt biểu tượng đúng thuật toán `markTile` của tsudev
  (trung vị 4 góc, ngưỡng 60, đệm 14%, bo 22%); maskable nền tràn, biểu tượng ~56% (vùng an toàn 80%);
  apple-touch vuông nền đặc; og-image ĐỦ CHỮ (logo gốc + tên + mô tả); thêm `brand/mark-512.png`, `mark-128.webp`,
  `mark-128.avif`; `--tauri <thư-mục>` sinh 32/64/128/128@2x/icon.png + .ico + .icns (khối PNG ic07-ic10).
- `xoa-nen` KHÔNG làm: logo game vẽ nét trắng/đen trên nền đặc - xoá nền làm mất biểu tượng ở một chế độ.
- `favicon.svg` KHÔNG làm: máy dev không có vtracer/potrace (agent không được cài binary); ICO nhiều lớp + PNG đủ cỡ.
- Áp cho 5 game (xin-chao, chu-chim, lat-manh-ghep, noi-hinh, luyen-go-phim + icon Tauri). nuicam3d để phiên đang
  làm repo đó (phiếu gửi kèm).
