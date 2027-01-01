# AGENTS.md - tsumind-game-kit

> **ĐỌC FILE NÀY ĐẦU TIÊN trong mọi phiên làm việc mới.**

## Phần A - Quy ước chung của hệ sinh thái (KHÔNG SỬA Ở ĐÂY)

Toàn bộ quy ước chung nằm trong bản sao chỉ-đọc tại
[`.standards/AGENTS.md`](.standards/AGENTS.md). `MUST` đọc file đó trước.

Bản quy ước repo này đang dùng: xem [`.standards-version`](.standards-version).

| Cần gì | Đọc file nào |
| --- | --- |
| Điểm vào, nguyên tắc chung | `.standards/AGENTS.md` |
| Quy trình phiên, khóa file, bàn giao | `.standards/docs/AGENT_PROTOCOL.md` |
| Bảo mật bắt buộc | `.standards/docs/SECURITY_BASELINE.md` |
| Nhánh, commit, PR, phát hành | `.standards/docs/GIT_WORKFLOW.md` |
| Giao diện và token | `.standards/docs/DESIGN_SYSTEM.md` |
| Logo, favicon, icon ứng dụng | `.standards/docs/BRAND_ASSETS.md` |
| Trang chủ hệ sinh thái, siêu dữ liệu, chân trang | `.standards/docs/ECOSYSTEM_IDENTITY.md` |
| Cấu trúc thư mục | `.standards/docs/PROJECT_STRUCTURE.md` |
| Đồng bộ quy ước xuống repo con | `.standards/docs/SYNC.md` |

`MUST NOT` sửa bất kỳ file nào trong `.standards/`. Cần đổi quy ước thì mở đề
xuất tại repo `tsumind-standards` theo `.standards/docs/SYNC.md` mục 1.

## Phần B - Riêng của repo này

### B.1. Repo này là gì

- **Loại**: thư viện / bộ công cụ nội bộ (không phát hành ra người dùng)
- **Stack**: Node >= 22 thuần (không phụ thuộc npm, trừ `sharp` cài `--no-save` cho `sinh-thuong-hieu.mjs`), Python 3 thuần
- **Mức phân loại dữ liệu cao nhất**: D0
- **Người liên hệ khi có sự cố**: chủ project TsuMIND

### B.2. Chạy trong 5 phút

```bash
node tools/dong-bo-khung.mjs --check        # khung đã đồng bộ tới mọi repo game chưa
./scripts/check-standards.sh                # cổng kiểm quy ước TsuMIND
```

### B.3. Ranh giới sở hữu file

| Vùng | Chủ sở hữu |
| --- | --- |
| `khung/`, `goi/` (gói Flutter dùng chung, ADR-0002), `tools/`, `danh-muc.json`, `brand/` | phiên làm việc của repo này |
| Bản sao gói Flutter `app/goi/tsumind_game_kit/` trong repo game | KHÔNG sửa ở repo game - sửa `goi/` rồi `node tools/dong-bo-goi-flutter.mjs --apply` |
| Bản sao khung trong từng repo game | KHÔNG sửa ở repo game - sửa `khung/` rồi `--apply`, commit ở TỪNG repo game |
| `TsuGameLabs/tsumind-nuicam3d` (trước là id `ban-do-3d`) | phiên riêng của repo đó: không đồng bộ khung, không sửa hộ - viết phiếu vào `logs/handover/` của nó |

### B.4. Điểm lệch chuẩn đã biết

| Lệch ở đâu | Vì sao | Kế hoạch |
| --- | --- | --- |
| Repo ở org `TsuGameLabs`, không ở `tsumind-org` (`AGENTS.md` mục 4) | Chủ project chọn org riêng cho mảng game (chat 12/11/2026) | Giữ |
| Tài sản thương hiệu sinh bằng công cụ riêng (`tools/sinh-thuong-hieu.mjs`), không chạy thẳng `packages/brand/build-assets.js` | Dây chuyền chính thức chỉ ghi vào `apps/*/public/` của repo `tsumind`; ở đây chỉ THU NHỎ từ đầu ra của nó (`brand/NGUON.md`) | Đề xuất cho dây chuyền chính thức nhận thư mục đích tuỳ ý thì bỏ công cụ riêng |
| Màn khoá cập nhật chờ hết ván, tối đa 10 phút (bản quy ước đang dùng, `APP_INTEGRITY.md` 2.2, ghi có bản mới là khoá) | Khoá giữa ván làm mất ván và kết quả chưa ghi (ADR-0006, LO-0126) | Bộ quy ước v13.197.0 đã nhận (mục 2.2.3); xoá dòng này khi repo lên bản đó |

### B.5. Việc riêng của repo cần biết trước khi sửa

- Sửa khung: sửa `khung/`, chạy `node tools/dong-bo-khung.mjs --apply`, commit ở TỪNG repo game
  (`chore(khung): đồng bộ từ tsumind-game-kit <sha>`). Trước khi commit repo này: `--check` sạch.
- Không thêm phụ thuộc npm vào khung (repo game không có `node_modules` ở gốc).
- Không đưa vào repo bất kỳ mã, tài nguyên, dữ liệu, tài liệu nào của hệ thống bên ngoài TsuMIND.
- Khoá ký: đọc `docs/SAO_LUU_KHOA_KY.md` trước khi đụng tới khoá hay công cụ sao lưu. Agent chỉ chạy `--cai-dat`, lượt sao lưu, `--kiem`.
- GitHub: trước `gh` / push chạy `gh api user -q .login` (tài khoản `gh` dùng chung giữa các phiên).
