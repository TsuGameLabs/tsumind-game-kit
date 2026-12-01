#!/usr/bin/env python3
"""Chèn nhận diện TsuMIND vào một repo game. Chạy lại an toàn (idempotent).

- <head> của web/index.html theo ECOSYSTEM_IDENTITY.md mục 2.2 (tiêu đề, mô tả, theme-color, canonical, Open Graph,
  icon, manifest) + token TsuMIND + chân trang TsuMIND (mục 4).
- Gỡ khối <head> cũ (dấu tsudev:dau) và tệp khung đã đổi tên (danh-muc.json "khung_tep_bo").  TMNC-EXCEPTION: tên dấu cũ
- Gạch ngang: em-dash / en-dash -> '-' (AGENTS.md mục 7.1).
python3 -I tools/chuan-hoa-tsumind.py <id-game>
"""
import json, re, shutil, sys  # noqa: F401
from html import escape
from pathlib import Path

KIT = Path(__file__).resolve().parent.parent
EM, EN = '\u2014', '\u2013'  # U+2014, U+2013 viết bằng mã thoát để tệp không chứa chính ký tự đó
VAN_BAN = {'.html', '.js', '.mjs', '.cjs', '.css', '.json', '.md', '.svg', '.txt', '.ts', '.tsx', '.yml', '.yaml', '.sh', '.py'}
BO_QUA = {'.git', 'node_modules', '.standards', 'dist'}

def tep_van_ban(goc: Path):
    for f in goc.rglob('*'):
        if f.is_file() and f.suffix.lower() in VAN_BAN and not (set(f.relative_to(goc).parts) & BO_QUA):
            yield f


def head_tsumind(g, tien_to, mien):
    ten, mo_ta = g['ten'], g['mo_ta']
    e = lambda s: escape(s, quote=True)
    return f'''    <!-- tsumind:dau - ECOSYSTEM_IDENTITY.md mục 2.2 (sinh bởi tsumind-game-kit/tools/chuan-hoa-tsumind.py) -->
    <title>{e(ten)} | TsuMIND</title>
    <meta name="description" content="{e(mo_ta)}" />
    <meta name="theme-color" content="#EEF4FB" />
    <link rel="canonical" href="{mien}/" />
    <meta property="og:site_name" content="TsuMIND" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="{e(ten)}" />
    <meta property="og:description" content="{e(mo_ta)}" />
    <meta property="og:image" content="{mien}/og-image.png" />
    <meta property="og:url" content="{mien}/" />
    <meta property="og:locale" content="vi_VN" />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="icon" href="{tien_to}favicon.ico" sizes="any" />
    <link rel="icon" type="image/png" sizes="96x96" href="{tien_to}favicon-96x96.png" />
    <link rel="apple-touch-icon" href="{tien_to}apple-touch-icon.png" />
    <link rel="manifest" href="{tien_to}site.webmanifest" />
    <link rel="stylesheet" href="{tien_to}shared/tokens.css" />
    <link rel="stylesheet" href="{tien_to}shared/tsumind-chan-trang.css" />
    <script defer src="{tien_to}shared/tsumind-chan-trang.js"></script>
    <!-- /tsumind:dau -->
'''


def sua_head(html: str, g, tien_to, mien) -> str:
    html = re.sub(r'[ \t]*<!-- (tsumind|tsudev):dau.*?<!-- /\1:dau -->\n', '', html, flags=re.S)  # TMNC-EXCEPTION: gỡ cả dấu cũ
    for mau in [r'<title>.*?</title>', r'<meta\s+name="(description|theme-color|twitter:[a-z]+)"[^>]*>',
                r'<meta\s+property="og:[a-z_:]+"[^>]*>', r'<link\s+rel="(icon|shortcut icon|apple-touch-icon|manifest|canonical)"[^>]*>']:
        html = re.sub(r'[ \t]*' + mau + r'[ \t]*\n?', '', html, flags=re.S | re.I)
    m = re.search(r'<meta[^>]+name="viewport"[^>]*>\n?', html) or re.search(r'<meta[^>]+charset[^>]*>\n?', html, re.I)
    assert m, 'không thấy meta viewport/charset'
    chen = html[:m.end()] + ('' if html[m.end() - 1] == '\n' else '\n') + head_tsumind(g, tien_to, mien) + html[m.end():]
    return re.sub(r'<html(?![^>]*\blang=)', '<html lang="vi"', chen, count=1)


def main(gid):
    dm = json.loads((KIT / 'danh-muc.json').read_text(encoding='utf-8'))
    g = next(x for x in dm['games'] if x['id'] == gid)
    mien = f"https://{g['nhan_mien']}.{g.get('mien', dm['mien']['hien_hanh'])}"  # một chỗ cấu hình (danh-muc.json "mien")
    repo = KIT.parent / g['thu_muc']
    spa = g['kieu'] == 'spa-vite'
    nk = []

    # 2. <head> TsuMIND
    trang = [(repo / 'web' / 'index.html', '/' if spa else './')]
    if spa:
        trang.append((repo / 'client' / 'index.html', '/'))
    for f, tt in trang:
        f.write_text(sua_head(f.read_text(encoding='utf-8'), g, tt, mien), encoding='utf-8')
        nk.append(f'<head> TsuMIND: {f.relative_to(repo)}')
    if spa:  # client build cần cùng tệp tĩnh trong public/
        pub = repo / 'client' / 'public'
        for ten in ['favicon.ico', 'favicon-16x16.png', 'favicon-32x32.png', 'favicon-96x96.png', 'apple-touch-icon.png',
                    'android-chrome-192x192.png', 'android-chrome-512x512.png', 'android-chrome-maskable-192x192.png',
                    'android-chrome-maskable-512x512.png', 'og-image.png', 'site.webmanifest']:
            shutil.copy2(repo / 'web' / ten, pub / ten)
        shutil.copytree(KIT / 'khung' / 'web' / 'shared', pub / 'shared', dirs_exist_ok=True)
    # Tệp khung đã đổi tên / bỏ: gỡ bản cũ còn sót trong repo game (web/ và client/public/ của SPA).
    for t in dm.get('khung_tep_bo', []):
        for cu in [repo / t] + ([repo / t.replace('web/', 'client/public/', 1)] if spa and t.startswith('web/shared/') else []):
            if cu.is_file():
                cu.unlink(); nk.append(f'gỡ tệp khung cũ: {cu.relative_to(repo)}')

    # 3. gạch ngang
    n = 0
    for f in tep_van_ban(repo):
        s = f.read_text(encoding='utf-8')
        if EM in s or EN in s:
            s2 = s.replace(f' {EM} ', ' - ').replace(EM, ' - ').replace(EN, '-')
            f.write_text(s2, encoding='utf-8'); n += 1
    if n:
        nk.append(f'thay em-dash/en-dash ở {n} tệp')
    print(json.dumps({'id': gid, 'nhat_ky': nk}, ensure_ascii=False))


if __name__ == '__main__':
    main(sys.argv[1])
