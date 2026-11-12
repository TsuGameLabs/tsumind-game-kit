#!/usr/bin/env python3
"""Gọi Cloudflare API cho tài khoản tsudev - không in, không ghi token.

Token + account: ~/.config/tsudev/cloudflare.env (CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID; chmod 600, ngoài repo).
KHÔNG `wrangler login`: phiên wrangler OAuth trên máy là tài khoản Cloudflare khác (của hệ thống ngoài tsudev).
`{acc}` trong đường dẫn được thay bằng account id.

  python3 -I tools/cloudflare.py GET  '/accounts/{acc}/pages/projects'
  python3 -I tools/cloudflare.py POST '/accounts/{acc}/pages/projects' '{"name":"tsudev-x","production_branch":"main"}'
  python3 -I tools/cloudflare.py GET  '/zones?name=tsudev.com'

Dùng như module: sys.path.insert(0, '<kit>/tools'); from cloudflare import call
"""
import json, os, sys, urllib.error, urllib.request

TEP = os.path.expanduser('~/.config/tsudev/cloudflare.env')


def _env():
    d = {}
    with open(TEP, encoding='utf-8') as f:
        for dong in f:
            if '=' in dong and not dong.lstrip().startswith('#'):
                k, v = dong.strip().split('=', 1)
                d[k] = v
    return d['CLOUDFLARE_API_TOKEN'], d['CLOUDFLARE_ACCOUNT_ID']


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
    print(json.dumps(call(sys.argv[1].upper(), sys.argv[2], json.loads(sys.argv[3]) if len(sys.argv) > 3 else None),
                     ensure_ascii=False, indent=1))
