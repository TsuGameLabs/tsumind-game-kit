#!/usr/bin/env python3
"""Gọi Cloudflare API cho tài khoản TsuMIND - không in, không ghi token.

Token lấy từ kho (ADR-0058 bộ quy ước): `tsu-kv` tiêm CLOUDFLARE_API_TOKEN + CLOUDFLARE_ACCOUNT_ID vào môi trường lệnh con, không có
tệp token trên máy. Mặc định dùng bó `cloudflare-tsumind-pages` (tầng 1, chỉ quyền Cloudflare Pages Edit).
- KHÔNG tự lùi sang token khác: thiếu biến ⇒ báo lỗi, thoát 2. Việc zone, DNS, Access thuộc phiên được giao, gọi đúng bó của việc đó.
- Kiểm account khớp ACCOUNT_GHIM (chống ghi nhầm tài khoản).
- KHÔNG `wrangler login`: phiên OAuth chung trên máy có thể là tài khoản khác.
`{acc}` trong đường dẫn được thay bằng account id.

  K='tsu-kv --tai-khoan may-agent-ghi chay cloudflare-tsumind-pages --'
  $K python3 -I tools/cloudflare.py GET  '/accounts/{acc}/pages/projects'
  $K python3 -I tools/cloudflare.py POST '/accounts/{acc}/pages/projects' '{"name":"tsumind-x","production_branch":"main"}'

Dùng như module: sys.path.insert(0, '<kit>/tools'); from cloudflare import call
"""
import json, os, sys, urllib.error, urllib.request

LENH_KHO = 'tsu-kv --tai-khoan may-agent-ghi chay cloudflare-tsumind-pages -- <lệnh>'
# Account Cloudflare TsuMIND chứa 5 Pages game (không phải bí mật; ghim để token sai tài khoản thì dừng trước khi ghi).
ACCOUNT_GHIM = '9541f44e84433a32b013ec31bae14848'


class LoiToken(RuntimeError):
    pass


def _env():
    token, acc = os.environ.get('CLOUDFLARE_API_TOKEN'), os.environ.get('CLOUDFLARE_ACCOUNT_ID')
    if not token or not acc:
        raise LoiToken(f'Thiếu CLOUDFLARE_API_TOKEN hoặc CLOUDFLARE_ACCOUNT_ID trong môi trường - chạy qua kho: {LENH_KHO}')
    if acc != ACCOUNT_GHIM:
        raise LoiToken('CLOUDFLARE_ACCOUNT_ID khác account ghim của game-kit - dừng để tránh ghi nhầm tài khoản.')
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
