#!/usr/bin/env python3
"""Chèn nhận diện tsudev vào một repo game. Chạy lại an toàn (idempotent).

- <head> của web/index.html theo ECOSYSTEM_IDENTITY.md mục 2.2 (tiêu đề, mô tả, theme-color, canonical, Open Graph,
  icon, manifest) + token tsudev + chân trang tsudev (mục 4).
- Gạch ngang: em-dash / en-dash -> '-' (AGENTS.md mục 7.1).
python3 -I tools/chuan-hoa-tsudev.py <id-game>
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


def head_tsudev(g, tien_to):
    ten, mo_ta, mien = g['ten'], g['mo_ta'], g['ten_mien']
    e = lambda s: escape(s, quote=True)
    return f'''    <!-- tsudev:dau - ECOSYSTEM_IDENTITY.md mục 2.2 (sinh bởi tsudev-game-kit/tools/chuan-hoa-tsudev.py) -->
    <title>{e(ten)} | TsuDEV</title>
    <meta name="description" content="{e(mo_ta)}" />
    <meta name="theme-color" content="#EEF4FB" />
    <link rel="canonical" href="{mien}/" />
    <meta property="og:site_name" content="TsuDEV" />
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
    <link rel="stylesheet" href="{tien_to}shared/tsudev-chan-trang.css" />
    <script defer src="{tien_to}shared/tsudev-chan-trang.js"></script>
    <!-- /tsudev:dau -->
'''


def sua_head(html: str, g, tien_to) -> str:
    html = re.sub(r'[ \t]*<!-- tsudev:dau.*?<!-- /tsudev:dau -->\n', '', html, flags=re.S)
    for mau in [r'<title>.*?</title>', r'<meta\s+name="(description|theme-color|twitter:[a-z]+)"[^>]*>',
                r'<meta\s+property="og:[a-z_:]+"[^>]*>', r'<link\s+rel="(icon|shortcut icon|apple-touch-icon|manifest|canonical)"[^>]*>']:
        html = re.sub(r'[ \t]*' + mau + r'[ \t]*\n?', '', html, flags=re.S | re.I)
    m = re.search(r'<meta[^>]+name="viewport"[^>]*>\n?', html) or re.search(r'<meta[^>]+charset[^>]*>\n?', html, re.I)
    assert m, 'không thấy meta viewport/charset'
    chen = html[:m.end()] + ('' if html[m.end() - 1] == '\n' else '\n') + head_tsudev(g, tien_to) + html[m.end():]
    return re.sub(r'<html(?![^>]*\blang=)', '<html lang="vi"', chen, count=1)


def main(gid):
    dm = json.loads((KIT / 'danh-muc.json').read_text(encoding='utf-8'))
    g = next(x for x in dm['games'] if x['id'] == gid)
    repo = KIT.parent / g['thu_muc']
    spa = g['kieu'] == 'spa-vite'
    nk = []

    # 2. <head> tsudev
    trang = [(repo / 'web' / 'index.html', '/' if spa else './')]
    if spa:
        trang.append((repo / 'client' / 'index.html', '/'))
    for f, tt in trang:
        f.write_text(sua_head(f.read_text(encoding='utf-8'), g, tt), encoding='utf-8')
        nk.append(f'<head> tsudev: {f.relative_to(repo)}')
    if spa:  # client build cần cùng tệp tĩnh trong public/
        pub = repo / 'client' / 'public'
        for ten in ['favicon.ico', 'favicon-16x16.png', 'favicon-32x32.png', 'favicon-96x96.png', 'apple-touch-icon.png',
                    'android-chrome-192x192.png', 'android-chrome-512x512.png', 'android-chrome-maskable-192x192.png',
                    'android-chrome-maskable-512x512.png', 'og-image.png', 'site.webmanifest']:
            shutil.copy2(repo / 'web' / ten, pub / ten)
        shutil.copytree(KIT / 'khung' / 'web' / 'shared', pub / 'shared', dirs_exist_ok=True)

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
