#!/usr/bin/env python3
"""Gọi Cloudflare API cho tài khoản TsuMIND - không in, không ghi token.

Token (ADR-0003 bộ quy ước, tầng 1): CHỈ `~/.config/tsumind/cloudflare-tsumind-pages.env` - Account API token, chỉ quyền
Cloudflare Pages Edit, khoá CLOUDFLARE_API_TOKEN + CLOUDFLARE_ACCOUNT_ID, quyền tệp 600.
- KHÔNG tự lùi sang token khác: thiếu tệp ⇒ báo lỗi, thoát 2. Token hạ tầng (`~/.config/tsumind/cloudflare.env`: zone, DNS,
  Access...) thuộc phiên điều phối/`tsumind-infra`; muốn dùng tệp khác phải chỉ RÕ bằng biến TSUMIND_CF_ENV=<đường dẫn>.
- Kiểm account của token khớp ACCOUNT_GHIM (chống ghi nhầm tài khoản) và tệp không mở quyền cho nhóm/người khác.
- KHÔNG `wrangler login`: phiên OAuth chung trên máy có thể là tài khoản khác.
`{acc}` trong đường dẫn được thay bằng account id.

  python3 -I tools/cloudflare.py GET  '/accounts/{acc}/pages/projects'
  python3 -I tools/cloudflare.py POST '/accounts/{acc}/pages/projects' '{"name":"tsumind-x","production_branch":"main"}'
  TSUMIND_CF_ENV=<tệp token zone> python3 -I tools/cloudflare.py GET '/zones?name=tsumind.com'   # chỉ phiên được giao việc zone

Dùng như module: sys.path.insert(0, '<kit>/tools'); from cloudflare import call
"""
import json, os, stat, sys, urllib.error, urllib.request

TEP_MAC_DINH = os.path.expanduser('~/.config/tsumind/cloudflare-tsumind-pages.env')
# Account Cloudflare TsuMIND chứa 5 Pages game (không phải bí mật; ghim để token sai tài khoản thì dừng trước khi ghi).
ACCOUNT_GHIM = '9541f44e84433a32b013ec31bae14848'


class LoiToken(RuntimeError):
    pass


def _env():
    tep = os.path.expanduser(os.environ.get('TSUMIND_CF_ENV') or TEP_MAC_DINH)
    if not os.path.isfile(tep):
        raise LoiToken(f'Thiếu {tep} (CLOUDFLARE_API_TOKEN + CLOUDFLARE_ACCOUNT_ID, quyền 600) - chủ dự án tạo theo ADR-0003; '
                       'KHÔNG tự lùi sang token khác.')
    if os.stat(tep).st_mode & (stat.S_IRWXG | stat.S_IRWXO):
        raise LoiToken(f'{tep} mở quyền cho nhóm/người khác - chạy: chmod 600 {tep}')
    d = {}
    with open(tep, encoding='utf-8') as f:
        for dong in f:
            if '=' in dong and not dong.lstrip().startswith('#'):
                k, v = dong.strip().split('=', 1)
                d[k] = v
    token, acc = d.get('CLOUDFLARE_API_TOKEN'), d.get('CLOUDFLARE_ACCOUNT_ID')
    if not token or not acc:
        raise LoiToken(f'{tep} thiếu CLOUDFLARE_API_TOKEN hoặc CLOUDFLARE_ACCOUNT_ID (định dạng KEY=VALUE).')
    if acc != ACCOUNT_GHIM:
        raise LoiToken(f'CLOUDFLARE_ACCOUNT_ID trong {tep} khác account ghim của game-kit - dừng để tránh ghi nhầm tài khoản.')
    return token, acc


def call(method, path, body=None):
    token, acc = _env()
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request('https://api.cloudflare.com/client/v4' + path.replace('{acc}', acc), data=data,
                                 method=method, headers={'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(req, timeout=60) as f:
            return json.load(f)
    except urllib.error.HTTPError as e:
        try:
            return json.load(e)
        except ValueError:
            return {'success': False, 'errors': [{'code': e.code, 'message': e.reason}]}


if __name__ == '__main__':
    if len(sys.argv) < 3:
        print(__doc__); sys.exit(2)
    try:
        kq = call(sys.argv[1].upper(), sys.argv[2], json.loads(sys.argv[3]) if len(sys.argv) > 3 else None)
    except LoiToken as e:
        print('✗', e, file=sys.stderr); sys.exit(2)
    print(json.dumps(kq, ensure_ascii=False, indent=1))
