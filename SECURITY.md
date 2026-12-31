# Chính sách bảo mật

Repo này thuộc hệ sinh thái [TsuMIND](https://tsumind.com) và tuân theo chính sách chung tại
[`.standards/SECURITY.md`](.standards/SECURITY.md) cùng chuẩn
[`.standards/docs/SECURITY_BASELINE.md`](.standards/docs/SECURITY_BASELINE.md).

## Báo lỗ hổng

KHÔNG mở issue công khai. Báo riêng qua GitHub Security Advisory của repo (tab Security -> Report a vulnerability),
hoặc kênh nêu trong `.standards/SECURITY.md`. Kèm mô tả, bước tái hiện, phạm vi ảnh hưởng.

## Riêng các game TsuMIND

- Repo công cụ nội bộ, hạng C, dữ liệu D0. Các repo game dùng khung ở đây: webapp tĩnh, không máy chủ, không tài khoản,
  điểm chỉ ở `localStorage` của người chơi.
- Không tải tài nguyên từ máy chủ ngoài (CDN, phông web, analytics); mọi tệp đi kèm repo.
- CSP nghiêm trong `web/_headers`: không `unsafe-eval`, không nới CSP để chữa lỗi.
- Bí mật không bao giờ vào repo. Repo công khai: mọi thứ đã đẩy lên coi như đã lộ, phải thu hồi chứ không chỉ xoá. GitHub đã bật secret scanning
  và push protection; lớp chặn của mình là hook `.githooks/pre-commit` + CI (gitleaks binary ghim sha256, không chấp nhận `gitleaks:allow`).
- Phụ thuộc npm (nếu có) ghim bằng lockfile, cài bằng `npm ci`; `npm audit` trước phát hành.
