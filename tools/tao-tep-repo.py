#!/usr/bin/env python3
"""Sinh tệp riêng của một repo game tsudev theo bộ quy ước tsudev (v3.5.0).

python3 -I tools/tao-tep-repo.py <id-game> [--inline-script] [--ghi-de]
  Mặc định chỉ tạo tệp CHƯA có. --ghi-de ghi lại README, AGENTS.md, CLAUDE.md, NOTICE.md, LICENSE, package.json,
  web/_headers (KHÔNG bao giờ ghi đè logs/STATE.md, CHANGELOG.md đã có).
Sau đó: node tools/dong-bo-khung.mjs --apply, ./scripts/sync-standards.sh --ref <nhãn> ở repo game.
"""
import json, re, sys
from pathlib import Path

KIT = Path(__file__).resolve().parent.parent
GOC = KIT.parent
NAM = '2026'
HOM_NAY = '12/11/2026'


def ghi(p: Path, nd: str, de: bool):
    if p.exists() and not de:
        print(f'  giữ nguyên {p.relative_to(GOC)}')
        return
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(nd, encoding='utf-8')
    print(f'  ghi {p.relative_to(GOC)}')


def csp(inline: bool) -> str:
    script = "'self' 'unsafe-inline'" if inline else "'self'"
    return ("default-src 'self'; script-src " + script + "; style-src 'self' 'unsafe-inline'; "
            "img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self' data:; connect-src 'self'; "
            "worker-src 'self' blob:; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; "
            "frame-ancestors 'self'; upgrade-insecure-requests")


def main():
    gid = sys.argv[1]
    inline = '--inline-script' in sys.argv
    de = '--ghi-de' in sys.argv
    g = next(x for x in json.loads((KIT / 'danh-muc.json').read_text(encoding='utf-8'))['games'] if x['id'] == gid)
    repo = GOC / g['thu_muc']
    ten_repo = g['thu_muc']
    spa = g['kieu'] == 'spa-vite'
    mit = (repo / 'client').exists() and spa  # luyen-go-phim: fork MIT

    ghi(repo / 'web' / '_headers', f"""# Tiêu đề bảo mật (Cloudflare Pages); tools/serve.mjs áp cùng khối "/*" ở máy dev.
# Không thêm unsafe-eval, không nạp tài nguyên ngoài. HSTS theo SECURITY_BASELINE.md mục 7.2.{chr(10) + "# NỢ: 'unsafe-inline' ở script-src vì game còn <script> nội tuyến - xem logs/STATE.md." if inline else ''}
/*
  Content-Security-Policy: {csp(inline)}
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  Cross-Origin-Opener-Policy: same-origin
  X-Frame-Options: SAMEORIGIN

/shared/*
  Cache-Control: public, max-age=86400
""", de)

    scripts = {
        'dev': 'node tools/serve.mjs web 4100',
        'kiem-tra': 'node tools/kiem-tra.mjs --day-du',
        'check-standards': './scripts/check-standards.sh',
        'prepare': 'git config core.hooksPath .githooks',
    }
    if spa:
        scripts.update({'client:dev': 'npm --prefix client run dev',
                        'build': 'npm --prefix client ci && npm --prefix client run build && node tools/chep-ban-build.mjs'})
    ghi(repo / 'package.json', json.dumps({
        'name': f'@tsudev/{gid}', 'version': '0.1.0', 'private': True, 'type': 'module',
        'description': g['mo_ta'], 'homepage': 'https://tsudev.com', 'author': 'tsudev',
        'license': 'MIT' if mit else 'UNLICENSED', 'engines': {'node': '>=22'}, 'scripts': scripts,
    }, ensure_ascii=False, indent=2) + '\n', de)

    if mit:
        lic = (repo / 'LICENSE').read_text(encoding='utf-8')
        lic = re.sub(r'\nCopyright \(c\) [^\n]*TsuGameLabs[^\n]*', '', lic)
        if 'tsudev' not in lic:
            lic = lic.replace('Copyright (c) 2025 Daniel-wambua', f'Copyright (c) 2025 Daniel-wambua\nCopyright (c) {NAM} tsudev (bản sửa đổi)')
        (repo / 'LICENSE').write_text(lic, encoding='utf-8')
    else:
        ghi(repo / 'LICENSE', f"""Copyright (c) {NAM} tsudev. Mọi quyền được bảo lưu.

Mã nguồn, hình ảnh, âm thanh và mọi tài nguyên trong kho này là tài sản riêng của tsudev
(https://tsudev.com), chưa được cấp phép công khai. Không được sao chép, phân phối, sửa đổi hay sử dụng cho
mục đích thương mại khi chưa có văn bản cho phép của tsudev.
""", de)

    ghi(repo / 'NOTICE.md', f"""# Ghi công và tài nguyên của bên thứ ba

- `web/shared/tokens.css`: design token tsudev, bản sinh từ `tsudev-org/tsudev-standards` (`tokens/tokens.css`).
- `web/favicon*`, `web/apple-touch-icon.png`, `web/android-chrome-*`, `web/og-image.png`, `web/shared/logo-mark-*.webp`:
  tài sản thương hiệu tsudev, sinh bởi `TsuGameLabs/tsudev-game-kit` (`tools/sinh-thuong-hieu.mjs`) từ bản đã qua dây
  chuyền chính thức `tsudev-org/tsudev` (`packages/brand/build-assets.js`). Chữ trên ảnh chia sẻ: phông Be Vietnam
  Pro (SIL Open Font License 1.1).
""" + ("""- Mã nguồn ứng dụng phát triển từ dự án mã nguồn mở của Daniel-wambua, giấy phép MIT (xem `LICENSE`; giữ nguyên
  dòng bản quyền gốc khi phân phối). Phụ thuộc npm: xem `client/package-lock.json`.
""" if mit else ''), de)

    chay_spa = """
npm run client:dev    # mã nguồn React/Vite trong client/ (cổng 5173)
npm run build         # npm ci + build client/ rồi chép bản build vào web/""" if spa else ''
    ghi(repo / 'README.md', f"""<img src="web/shared/logo-mark-128.webp" alt="tsudev" width="48" height="59" />

# {g['ten']}

{g['mo_ta']}

Một sản phẩm của [tsudev](https://tsudev.com).

- **Hạng sản phẩm**: C - ngoại tuyến (`AUTH_AND_ACCOUNT.md` mục 1): mở ra là chơi, không tài khoản, không máy chủ.
- **Thể loại**: {g['the_loai']}
- **Tên miền dự kiến**: `{g['ten_mien']}` (chưa trỏ DNS - xem `logs/STATE.md`)
- **Repo**: `{g['repo']}` (private) - danh mục chung ở `TsuGameLabs/tsudev-game-kit`.

## Chạy trong 5 phút

Yêu cầu: Node >= 22, `gitleaks` (hook pre-commit bắt buộc), bash.

```bash
npm run prepare       # bật hook .githooks/pre-commit (một lần sau khi clone)
npm run dev           # http://127.0.0.1:4100/ - áp đúng CSP của web/_headers
npm run kiem-tra      # cổng kiểm game: tham chiếu, CSP, nhận diện tsudev, tài sản bắt buộc, gitleaks
npm run check-standards   # cổng kiểm quy ước tsudev{chay_spa}
```

## Cấu trúc

```
web/                 gốc phục vụ - deploy thẳng thư mục này (Cloudflare Pages)
web/_headers         CSP + tiêu đề bảo mật
web/shared/          token tsudev, chân trang tsudev, style chung game (đồng bộ từ tsudev-game-kit - đừng sửa tại đây){chr(10) + 'client/              mã nguồn React + Vite + Tailwind' if spa else ''}
docs/                tài liệu riêng của repo
logs/                STATE.md, LOCKS.md, handover/ - phối hợp giữa các phiên
.standards/          bản sao CHỈ-ĐỌC bộ quy ước tsudev
tools/, .githooks/   công cụ + hook (đồng bộ từ tsudev-game-kit)
```

## Phát hành

Pages project riêng cho game; deploy `web/` từ đúng `origin/main` sau khi `npm run kiem-tra` và
`npm run check-standards` đạt. Phiên bản và CHANGELOG theo `.standards/docs/VERSIONING.md`.

Bảo mật: `SECURITY.md`. Ghi công: `NOTICE.md`. Giấy phép: `LICENSE`.
""", de)

    ghi(repo / 'AGENTS.md', f"""# AGENTS.md - {ten_repo}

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
| Quy tắc `.gitignore` | `.standards/docs/GITIGNORE_POLICY.md` |
| Nhánh, commit, PR, phát hành | `.standards/docs/GIT_WORKFLOW.md` |
| Giao diện và token | `.standards/docs/DESIGN_SYSTEM.md` |
| Logo, favicon, icon ứng dụng | `.standards/docs/BRAND_ASSETS.md` |
| tsudev.com, siêu dữ liệu, chân trang | `.standards/docs/ECOSYSTEM_IDENTITY.md` |
| Cấu trúc thư mục | `.standards/docs/PROJECT_STRUCTURE.md` |
| Khả năng truy cập | `.standards/docs/ACCESSIBILITY.md` |
| Kiểm thử và chất lượng mã | `.standards/docs/TESTING_QUALITY.md` |
| Phiên bản và CHANGELOG | `.standards/docs/VERSIONING.md` |

`MUST NOT` sửa bất kỳ file nào trong `.standards/`. Cần đổi quy ước thì mở đề
xuất tại repo `tsudev-standards` theo `.standards/docs/SYNC.md` mục 1.

## Phần B - Riêng của repo này

### B.1. Repo này là gì

- **Loại**: website (game web tĩnh, chạy trọn trong trình duyệt)
- **Stack**: {'React 18 + Vite + Tailwind (client/), bản build tĩnh trong web/' if spa else 'HTML + CSS + JavaScript thuần (canvas / DOM), không bước build'}
- **Hạng sản phẩm**: C - ngoại tuyến. **Mức phân loại dữ liệu cao nhất**: D0 (không dữ liệu cá nhân; điểm chỉ ở `localStorage`)
- **Hình trạng thư mục**: A - ứng dụng đơn, với `web/` là gốc phục vụ (xem B.4)
- **Người liên hệ khi có sự cố**: chủ project tsudev

### B.2. Chạy trong 5 phút

```bash
npm run prepare && npm run dev     # http://127.0.0.1:4100/
npm run kiem-tra && npm run check-standards
```

### B.3. Ranh giới sở hữu file

| Vùng | Chủ sở hữu |
| --- | --- |
| `web/` (trừ `web/shared/`){', `client/`' if spa else ''}, `docs/`, `logs/` | phiên làm việc của repo này |
| `web/shared/`, `tools/serve.mjs`, `tools/kiem-tra.mjs`, `.githooks/`, `.github/workflows/standards.yml`, `.gitignore`, `.gitattributes`, `.editorconfig`, `SECURITY.md` | `TsuGameLabs/tsudev-game-kit` (khung/) - sửa ở đó rồi `dong-bo-khung --apply` |
| `web/favicon*`, `web/apple-touch-icon.png`, `web/android-chrome-*`, `web/og-image.png`, `web/site.webmanifest` | sinh bởi `tsudev-game-kit/tools/sinh-thuong-hieu.mjs` - không sửa tay |
| `.standards/`, `scripts/*-standards.sh`, `.standards-version` | `tsudev-org/tsudev-standards` - chỉ đồng bộ |

### B.4. Điểm lệch chuẩn đã biết

| Lệch ở đâu | Vì sao | Kế hoạch |
| --- | --- | --- |
| Repo ở org `TsuGameLabs`, không ở `tsudev-org` (`AGENTS.md` mục 4) | Chủ project chọn org riêng cho mảng game (chat 12/11/2026) | Giữ; ghi nhận ở `tsudev-game-kit/README.md` |
| Gốc phục vụ là `web/`, không phải `src/` (`PROJECT_STRUCTURE.md` mục 1) | Game tĩnh deploy thẳng thư mục, không bước build{'; mã nguồn SPA ở client/' if spa else ''} | Giữ cho tới khi game cần bước build |
| Giao diện game còn màu riêng ngoài token (`DESIGN_SYSTEM.md`) | Mã kế thừa; token tsudev đã nạp, nút chung (`shared/ui-system.css`) đã nối token | Chuyển dần màu cứng sang token - việc trong `logs/STATE.md` |
| Chưa có bộ chọn giao diện Sáng / Ấm / Tối (`ECOSYSTEM_IDENTITY.md` mục 4.1, SHOULD) | Game có nền riêng; chân trang dùng chế độ Tối cố định | Đánh giá khi làm lại giao diện |{chr(10) + "| CSP còn `'unsafe-inline'` ở `script-src` | Game còn `<script>` nội tuyến trong `index.html` | Tách ra tệp `.js` rồi bỏ - việc trong `logs/STATE.md` |" if inline else ''}

### B.5. Việc riêng của repo cần biết trước khi sửa

- Game ĐỘC LẬP: không gọi API của hệ thống khác, không dùng chung DB / phiên / build; nơi khác tích hợp bằng LIÊN KẾT.
- Không tải tài nguyên ngoài (CDN, phông web, analytics). Không thu dữ liệu cá nhân.
- Đồ hoạ, âm thanh, tên gọi phải là của riêng mình: không dùng tên, nhân vật, hình ảnh, âm nhạc của trò chơi
  thương mại khác (cơ chế chơi theo thể loại thì được).{chr(10) + '- `web/` là bản build: sửa `client/` rồi `npm run build`, đừng sửa tay `web/assets/`. `client/public/` giữ bản sao `shared/` + tài sản thương hiệu để build ra đủ.' if spa else ''}
- GitHub: trước `gh` / push chạy `gh api user -q .login` (tài khoản `gh` dùng chung giữa các phiên).
""", de)

    ghi(repo / 'CLAUDE.md', f"""# CLAUDE.md - {ten_repo}

Đọc [`AGENTS.md`](AGENTS.md) (Phần A trỏ về `.standards/AGENTS.md`, Phần B là riêng repo), rồi `logs/STATE.md` và
phiếu MỞ mới nhất trong `logs/handover/`. Khoá file vào `logs/LOCKS.md` trước khi sửa.
""", de)

    ghi(repo / 'CHANGELOG.md', f"""# Nhật ký thay đổi

Định dạng theo `.standards/docs/VERSIONING.md` mục 3.

## [Chưa phát hành]

### Thêm
- Repo độc lập trong hệ sinh thái tsudev ({HOM_NAY}): bộ quy ước tsudev v3.5.0, nhận diện tsudev (siêu dữ liệu,
  chân trang, token, bộ favicon / og-image / manifest), CSP, cổng kiểm `kiem-tra` + CI + hook gitleaks.
""", False)

    logs = repo / 'logs'
    (logs / 'handover').mkdir(parents=True, exist_ok=True)
    (logs / 'handover' / '.gitkeep').touch()
    no = [f'- [ ] Chốt tên miền (đề xuất `{g["ten_mien"]}`), tạo Pages project, deploy `web/`; cập nhật canonical / og:url nếu khác.',
          '- [ ] Đưa game vào trang danh mục sản phẩm ở tsudev.com (cần phiên repo `tsudev`).',
          '- [ ] Chuyển màu cứng trong CSS của game sang token tsudev (`DESIGN_SYSTEM.md`).']
    if inline:
        no.append("- [ ] Tách `<script>` nội tuyến khỏi `web/index.html` rồi bỏ `'unsafe-inline'` khỏi `script-src` trong `web/_headers`.")
    if spa:
        no.append('- [ ] Nâng `react-router-dom` 6 -> 7 để vá 2 lỗi mức trung bình (`npm audit --omit=dev`), kiểm lại điều hướng.')
    if gid == 'chu-chim-vo-canh':
        no.append('- [ ] Bản sắc riêng (nhân vật, chướng ngại vật, tên màn) để không gợi tới trò chơi thương mại cùng thể loại.')
    ghi(logs / 'STATE.md', f"""# STATE.md - Trạng thái project

> Agent đọc file này ở đầu mỗi phiên và cập nhật ở cuối mỗi phiên.
> Quy trình: `.standards/docs/AGENT_PROTOCOL.md`.

## Hàng đợi task (làm từ trên xuống)

{chr(10).join(no)}

## Đang thực hiện

| Task | Agent | Bắt đầu |
| --- | --- | --- |

## Đã hoàn thành (mới nhất trên cùng)

- {HOM_NAY} - Dựng repo độc lập trong hệ sinh thái tsudev, chuẩn hoá theo bộ quy ước tsudev v3.5.0 (xem `CHANGELOG.md`).

## Quyết định quan trọng

> Quyết định kiến trúc lớn thì viết ADR riêng theo `docs/templates/ADR.md` và chỉ
> ghi một dòng tham chiếu ở đây.

- {HOM_NAY} - Game thuộc hệ sinh thái tsudev, repo private ở org `TsuGameLabs`; hạng C, dữ liệu D0; nơi khác tích hợp
  bằng liên kết. Khung dùng chung đồng bộ một chiều từ `TsuGameLabs/tsudev-game-kit`.

## Sự cố bảo mật

> Ghi theo `.standards/docs/SECURITY_BASELINE.md` mục 9. Để trống nếu chưa có.

- (chưa có)
""", False)
    ghi(logs / 'LOCKS.md', """# LOCKS.md - File đang bị khóa

> KIỂM TRA FILE NÀY TRƯỚC KHI SỬA BẤT KỲ FILE NÀO.
> Định dạng: `<đường dẫn> | <agent hoặc nhiệm vụ> | <HH:mm DD/MM/YYYY>`
> Sửa xong file thì XÓA NGAY dòng khóa của mình, không đợi cuối phiên.
> File đang bị người khác khóa: TUYỆT ĐỐI không sửa - gửi phiếu bàn giao thay thế.

(trống - không file nào đang khóa)
""", False)


if __name__ == '__main__':
    main()
