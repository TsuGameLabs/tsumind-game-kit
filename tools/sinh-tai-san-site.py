#!/usr/bin/env python3
"""Sinh bộ tài sản chung của site game.tsumind.com (ADR-0003) vào trang/_chung/.

Nguồn: brand/nguon/ (bản 512 px đã qua dây chuyền chính thức tsumind-org/tsumind, xem brand/NGUON.md). Chỉ THU NHỎ
(LANCZOS), không phóng to, không cắt tay. Chạy: python3 -I tools/sinh-tai-san-site.py (cần Pillow).
"""
import json
import pathlib
import sys

from PIL import Image, ImageDraw, ImageFont

GOC = pathlib.Path(__file__).resolve().parent.parent
NGUON = GOC / "brand" / "nguon"
DICH = GOC / "trang" / "_chung"
DM = json.loads((GOC / "danh-muc.json").read_text(encoding="utf-8"))
SITE = DM["site"]
NEN = (238, 241, 245)  # --bg-base sáng của token TsuMIND
CHU = (20, 33, 61)


def thu(anh: Image.Image, co: int) -> Image.Image:
    assert co <= anh.width, "không phóng to"
    return anh.resize((co, co), Image.LANCZOS)


def main() -> int:
    DICH.mkdir(parents=True, exist_ok=True)
    goc = Image.open(NGUON / "android-chrome-512x512.png").convert("RGBA")
    mk = Image.open(NGUON / "android-chrome-maskable-512x512.png").convert("RGBA")
    for co in (192, 512):
        thu(goc, co).save(DICH / f"android-chrome-{co}x{co}.png", optimize=True)
        thu(mk, co).save(DICH / f"android-chrome-maskable-{co}x{co}.png", optimize=True)
    thu(goc, 96).save(DICH / "favicon-96x96.png", optimize=True)
    nen = Image.new("RGBA", (180, 180), NEN + (255,))
    nen.alpha_composite(thu(goc, 180))
    nen.convert("RGB").save(DICH / "apple-touch-icon.png", optimize=True)
    # Trình duyệt chỉ dùng 16-48 px từ .ico; các cỡ lớn đã có PNG riêng (bản 256 làm tệp nặng ~200 KB).
    goc.save(DICH / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])

    og = Image.new("RGB", (1200, 630), NEN)
    og.paste(thu(goc, 320), (90, 155), thu(goc, 320))
    dam = ImageFont.truetype(str(NGUON / "BeVietnamPro-Bold.ttf"), 64)
    thuong = ImageFont.truetype(str(NGUON / "BeVietnamPro-Regular.ttf"), 30)
    v = ImageDraw.Draw(og)
    v.text((470, 220), SITE["ten"], font=dam, fill=CHU)
    v.text((470, 310), "App Android gọn nhẹ, chơi không cần mạng", font=thuong, fill=(70, 84, 110))
    v.text((470, 360), SITE["mien"], font=thuong, fill=(31, 78, 140))
    og.save(DICH / "og-image.png", optimize=True)

    (DICH / "site.webmanifest").write_text(json.dumps({
        "name": SITE["ten"] + " | TsuMIND",
        "short_name": "Trò chơi TsuMIND",
        "lang": "vi",
        "start_url": "/",
        "scope": "/",
        "display": "browser",
        "background_color": "#EEF1F5",
        "theme_color": "#1F4E8C",
        "icons": [
            {"src": "/android-chrome-192x192.png", "sizes": "192x192", "type": "image/png"},
            {"src": "/android-chrome-512x512.png", "sizes": "512x512", "type": "image/png"},
            {"src": "/android-chrome-maskable-192x192.png", "sizes": "192x192", "type": "image/png", "purpose": "maskable"},
            {"src": "/android-chrome-maskable-512x512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"},
        ],
    }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    (DICH / "_headers").write_text(
        "# Tiêu đề bảo mật site game.tsumind.com (Cloudflare Pages). Site tĩnh, không mã chơi: CSP chặt nhất có thể.\n"
        "# Không thêm unsafe-inline / unsafe-eval, không nạp tài nguyên ngoài. HSTS theo SECURITY_BASELINE.md mục 7.2.\n"
        "/*\n"
        "  Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; "
        "manifest-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; upgrade-insecure-requests\n"
        "  Strict-Transport-Security: max-age=31536000; includeSubDomains\n"
        "  X-Content-Type-Options: nosniff\n"
        "  Referrer-Policy: strict-origin-when-cross-origin\n"
        "  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()\n"
        "  Cross-Origin-Opener-Policy: same-origin\n"
        "  X-Frame-Options: DENY\n"
        "/shared/*\n"
        "  Cache-Control: public, max-age=86400\n"
        "/*/anh/*\n"
        "  Cache-Control: public, max-age=604800\n"
        "/tai/*\n"
        "  Content-Type: application/vnd.android.package-archive\n"
        "  Content-Disposition: attachment\n"
        "  Cache-Control: public, max-age=86400\n"
        "  X-Robots-Tag: noindex\n",
        encoding="utf-8")
    print("sinh-tai-san-site: đã ghi", ", ".join(sorted(p.name for p in DICH.iterdir())))
    return 0


if __name__ == "__main__":
    sys.exit(main())
