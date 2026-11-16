# Nguồn tài sản thương hiệu

Bản ĐÃ QUA dây chuyền chính thức `tsudev-org/tsudev` (`packages/brand/build-assets.js`), lấy từ
`apps/frontend-main/public/` tại commit `dcdbccf0ce68b6388a1de946f228acb219153ab6` (12/11/2026). `tools/sinh-thuong-hieu.mjs`
chỉ THU NHỎ từ các bản này (LANCZOS3), không phóng to, không cắt tay (`BRAND_ASSETS.md` mục 7).

Khi repo `tsudev` sinh lại bộ thương hiệu: chép lại đúng các tệp dưới, cập nhật bảng băm, chạy lại
`sinh-thuong-hieu.mjs` cho mọi game.

| Tệp | Nguồn | SHA-256 |
| --- | --- | --- |
| `android-chrome-512x512.png` | `public/android-chrome-512x512.png` | `a58874834e660423b6171daecb8249cab42e87d73deb808903a1ef56dac3fc2e` |
| `android-chrome-maskable-512x512.png` | `public/android-chrome-maskable-512x512.png` | `80b52e1f0655c6a526a7ffeb348f172bd5ae1797a9a7595220df956cb2062291` |
| `logo-mark.png` | `public/brand/logo-mark.png` | `4cb423dc6a3e8d978f80ec7805109c2c4bdaf0a24578dbd6fb2d4a05d0817198` |
| `BeVietnamPro-Bold.ttf` | phông Be Vietnam Pro (SIL OFL 1.1, `BeVietnamPro-OFL.txt`), bản trong `tsudev-org/tsudev-trafficmonitor` `assets/brand/fonts/` | `7f738fe5c43c8872807b20e2d30d42163618de8a4daf7f48a939adac32c16847` |
| `BeVietnamPro-Regular.ttf` | phông Be Vietnam Pro (SIL OFL 1.1, `BeVietnamPro-OFL.txt`), bản trong `tsudev-org/tsudev-trafficmonitor` `assets/brand/fonts/` | `cd1ef6e9d7db28ad5cdb88a65ccbe693870e60d340b791f349d248342b4fe4c3` |

Bản sao `khung/web/shared/logo-mark-64.webp`, `logo-mark-128.webp`: `public/brand/` cùng commit.

## Logo riêng từng game (từ 16/11/2026, phiếu 20261113-04)

Bộ trên chỉ còn là nguồn DỰ PHÒNG cho game chưa có logo riêng. Game có `brand/nguon/logo-goc.png` (bản chủ dự án
giao, không sửa) + `brand/nguon/mo-ta.json` (`vung` biểu tượng, `che_do: "giu-nen"`) thì `sinh-thuong-hieu.mjs` sinh
mọi biểu tượng từ logo đó. Thay logo = thay `logo-goc.png` (+ chỉnh `vung` nếu bố cục khác) rồi chạy lại script.
