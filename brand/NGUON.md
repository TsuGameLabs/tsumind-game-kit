# Nguồn tài sản thương hiệu

**Từ 01/12/2026 (TM7): bộ dự phòng là bộ TsuMIND của bộ quy ước** - xem mục cuối. Bảng dưới là lịch sử bộ cũ.

Bản ĐÃ QUA dây chuyền chính thức `tsumind-org/tsumind` (`packages/brand/build-assets.js`), lấy từ
`apps/frontend-main/public/` tại commit `dcdbccf0ce68b6388a1de946f228acb219153ab6` (12/11/2026). `tools/sinh-thuong-hieu.mjs`
chỉ THU NHỎ từ các bản này (LANCZOS3), không phóng to, không cắt tay (`BRAND_ASSETS.md` mục 7).

Khi repo `tsumind` sinh lại bộ thương hiệu: chép lại đúng các tệp dưới, cập nhật bảng băm, chạy lại
`sinh-thuong-hieu.mjs` cho mọi game.

| Tệp | Nguồn | SHA-256 |
| --- | --- | --- |
| `android-chrome-512x512.png` | `public/android-chrome-512x512.png` | `a58874834e660423b6171daecb8249cab42e87d73deb808903a1ef56dac3fc2e` |
| `android-chrome-maskable-512x512.png` | `public/android-chrome-maskable-512x512.png` | `80b52e1f0655c6a526a7ffeb348f172bd5ae1797a9a7595220df956cb2062291` |
| `logo-mark.png` (đã gỡ) | `public/brand/logo-mark.png` | `4cb423dc6a3e8d978f80ec7805109c2c4bdaf0a24578dbd6fb2d4a05d0817198` |
| `BeVietnamPro-Bold.ttf` | phông Be Vietnam Pro (SIL OFL 1.1, `BeVietnamPro-OFL.txt`), bản trong `tsumind-org/tsutramon` `assets/brand/fonts/` | `7f738fe5c43c8872807b20e2d30d42163618de8a4daf7f48a939adac32c16847` |
| `BeVietnamPro-Regular.ttf` | phông Be Vietnam Pro (SIL OFL 1.1, `BeVietnamPro-OFL.txt`), bản trong `tsumind-org/tsutramon` `assets/brand/fonts/` | `cd1ef6e9d7db28ad5cdb88a65ccbe693870e60d340b791f349d248342b4fe4c3` |

Bản sao cũ `khung/web/shared/logo-mark-64.webp`, `logo-mark-128.webp` (đã gỡ ở TM7): `public/brand/` cùng commit.

## Logo riêng từng game (từ 16/11/2026, phiếu 20261113-04)

Bộ trên chỉ còn là nguồn DỰ PHÒNG cho game chưa có logo riêng. Game có `brand/nguon/logo-goc.png` (bản chủ dự án
giao, không sửa) + `brand/nguon/mo-ta.json` (`vung` biểu tượng, `che_do: "giu-nen"`) thì `sinh-thuong-hieu.mjs` sinh
mọi biểu tượng từ logo đó. Thay logo = thay `logo-goc.png` (+ chỉnh `vung` nếu bố cục khác) rồi chạy lại script.

## Bộ TsuMIND (từ 01/12/2026, phiếu TM7 B5)

Chép nguyên từ `tsumind-org/tsumind-standards` `assets/brand/tsumind/dist/` (bộ quy ước v10.7.0, commit dist
`57697533a351b7dcf4aac2a32ab6f775746a078f`; `BRAND_ASSETS.md` mục 16). Không sửa tay; đổi bộ thì chép lại + cập nhật băm.

| Tệp | Nguồn (`dist/`) | SHA-256 |
| --- | --- | --- |
| `brand/nguon/android-chrome-512x512.png` | `favicon/android-chrome-512x512.png` | `348c7696ba32a0aef55d7c3061a0540179fe8d32079c221a5b5f59195999638b` |
| `brand/nguon/android-chrome-maskable-512x512.png` | `favicon/maskable-512x512.png` | `009cbe83e0eafdf41448882d6ffdb287d94c19ac9dff44d940b333570fc9a958` |
| `brand/nguon/tsumind-symbol-512.png` | `symbol/tsumind-symbol-512.png` (thay `logo-mark.png` trên og-image dự phòng) | `bcee0afbb6b1cfdd092267575888ee8e759425af85a1e58df4e95eaaa995f3a4` |
| `khung/web/shared/tsumind-symbol-64.webp` | `symbol/tsumind-symbol-64.webp` (chân trang) | `c7e6648c4acfdbcfb896c916e0fbcfaacf676209ab3f37e24cfa4cbdac949abb` |
| `khung/web/shared/tsumind-symbol-128.webp` | `symbol/tsumind-symbol-128.webp` (README) | `097b82bc315051c250f0a3d8b3a7421198957f40a8cdf9f520a0bf73ce5c5d94` |
