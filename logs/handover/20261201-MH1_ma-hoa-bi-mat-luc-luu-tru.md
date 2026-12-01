# Phiếu MH1 - Mã hoá dữ liệu bí mật lúc lưu trữ (tsugamelabs/tsudev-game-kit)

- **Từ**: phiên điều phối tsumind-standards, 01/12/2026 (chủ dự án ủy quyền phát phiếu)
- **Phiếu gốc**: `~/projects/tsudev-standards/tsudev-standards/logs/handover/20261201-MH1_ma-hoa-du-lieu-bi-mat-luc-luu-tru-toan-he.md` (nhóm A-D, quy trình 6 bước, điều cấm). Mẫu đã làm: tsufiles PR #165 / XK1.
- **Nhóm áp dụng**: B

## 1. Tài sản phát hiện (khảo sát CHỈ siêu dữ liệu 01/12/2026)

- Phiếu gộp cho game-kit + 5 game + nuicam3d (game-kit tự điều phối như TK1): token Cloudflare `.env` - kiểm KEY=VALUE, 600/700, không bản rõ trên ổ Windows/đám mây.
- Bản clone trùng `tsugamelabs/tsudev-ban-do-3d`, `ban-do-3d` (trùng nuicam3d): kiểm không chứa `.env`/khoá thừa.

## 2. Việc cần làm

1. Kiểm kê lại bằng `python3 ~/.claude/hooks/noleak-inspect.py <tệp>` (bản đã sửa #135) - KHÔNG đọc nội dung tệp bí mật.
2. Khoá ký phát hành (nhóm A): mã hoá lại bằng `age` với CÙNG khoá - **KHÔNG BAO GIỜ xoay khoá ký/updater**. Ký thử một tệp mẫu
   và kiểm chữ ký bằng khoá công khai TRƯỚC khi `shred -u` bản rõ. Mật khẩu không nằm cùng thư mục với khoá.
3. Tệp `.env`/token (nhóm B): đúng `KEY=VALUE`, quyền 600, thư mục 700, chỉ trên ổ Linux.
4. Sao lưu (nhóm C): chỉ `.age`; bản rõ đã có `.age` tương ứng (kiểm giải mã được) thì `shred -u`.
5. Dữ liệu người dùng (nhóm D): quyền 600, không bản rõ ngoài máy.
6. Cần `age`/`minisign`: máy chưa cài - chủ dự án chạy `sudo apt install age minisign` (đã ghi STATE điều phối).

## 3. Tiêu chí xong

- Không còn khoá/bí mật bản rõ ngoài chuẩn 12.2; mọi tệp RAW_TOKEN đã KEY=VALUE; ký thử đạt; ghi kết quả + ngày giờ vào mục 4.
- Phát hiện nguy cơ lộ mới: phiếu XK theo `.standards/docs/templates/XOAY_KHOA.md`, báo chủ dự án.

## 4. Kết quả (agent repo điền)

Phiên tsudev-game-kit-3a, 01/12/2026, chỉ siêu dữ liệu (`find -printf`, `stat`, `noleak-inspect`), không đọc nội dung tệp bí mật.
Trạng thái: **HOÀN THÀNH - đạt, không phát sinh phiếu XK**.

- **Repo** (game-kit + 5 game + nuicam3d): 0 tệp dạng bí mật (`.env*`, `.dev.vars*`, `*.pem|key|jks|keystore|p12|pfx|jwk|age`,
  `*secret*`, `id_*`), kể cả tệp không theo dõi; workflow không tham chiếu `secrets.*`/khoá ký Tauri ⇒ nhóm A, C, D: không có tài sản.
- **"Clone trùng"**: `tsugamelabs/tsudev-ban-do-3d` và `~/projects/ban-do-3d` là **symlink** tới `tsugamelabs/tsudev-nuicam3d`
  (cùng inode) - không phải bản sao, không có dữ liệu thừa. Giữ symlink tới TM-L/TM11 (đường dẫn cũ còn được tham chiếu).
- **Token nhóm B mà nhóm game dùng** - đều `KEY=VALUE`, `600`, trên ổ Linux, thư mục `~/.config/tsumind` và `~/.config/tsudev` `700`:
  `~/.config/tsumind/cloudflare-tsumind-pages.env` (tầng 1, Account API token, hết hạn 31/12/2026), `~/.config/tsumind/cloudflare.env`,
  `~/.config/tsudev/cloudflare.env` (dự phòng cũ trong `tools/cloudflare.py`), `~/.config/tsudev/cloudflare-access.env`.
  `~/.config/tsumind/tsumind-game-kit-cloudflare.env` không tồn tại (đường dẫn cũ trong mã, Phase TK1 gỡ).
- **Ổ Windows**: tìm có giới hạn (`/mnt/e/tsudev-sao-luu`, Desktop/Downloads, sâu 6) không thấy `.env`/khoá của nhóm game.
- **Còn lại (không thuộc MH1)** - đính chính theo phiên điều phối 01/12/2026:
  - `~/.config/tsumind/cloudflare.env` là token HẠ TẦNG của `tsumind-infra` (zone, DNS, rulesets, Access, custom domain; hết hạn
    01/03/2027), KHÔNG trùng vai trò tầng 1 ⇒ giữ, TK1 xếp tầng. Hệ quả cho game-kit: `tools/cloudflare.py` đang lấy token này làm
    dự phòng thứ 2 ⇒ deploy game có thể chạy bằng token quyền rộng - Phase TK1 bỏ dự phòng, chỉ dùng token Pages tầng 1.
  - `~/.config/tsudev/cloudflare.env` ĐÃ HẾT HẠN nhưng còn được tham chiếu (`tools/cloudflare.py` game-kit, `agents.sh` nuicam3d,
    `scripts/cloudflare-access-console.sh` repo tsudev) ⇒ xoá tệp CHỈ sau khi cả 3 nơi chuyển token mới.
  - `~/.config/tsudev/keys/*` thuộc phiếu MH1 repo `tsudev` (nhóm A, không xoay).
