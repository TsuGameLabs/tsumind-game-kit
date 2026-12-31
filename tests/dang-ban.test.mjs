// tools/dang-ban.sh: hai kịch bản phát hành cùng đăng vào một bản phát hành (ADR-0005). `gh` giả lưu "release" vào thư mục tạm.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const GH = `#!/usr/bin/env bash
k="$KHO_GIA"; lenh="$2"; shift 5
co() { [ -d "$k/tep" ] || { echo "release not found" >&2; exit 1; }; }
case "$lenh" in
  view) co
    case "$2" in
      isDraft) cat "$k/nhap" ;;
      assets) ls "$k/tep" ;;
      body) cat "$k/ghi" ;;
      url) echo https://vi.du/ban ;;
    esac ;;
  create) mkdir -p "$k/tep"; echo false > "$k/nhap"
    while [ $# -gt 0 ]; do case "$1" in
      --draft) echo true > "$k/nhap" ;;
      --title) shift ;;
      --notes) shift; echo "$1" > "$k/ghi" ;;
      *) cp "$1" "$k/tep/" ;;
    esac; shift; done ;;
  upload) co; de=0
    for t in "$@"; do
      if [ "$t" = --clobber ]; then de=1; continue; fi
      if [ -e "$k/tep/$(basename "$t")" ] && [ $de = 0 ]; then echo "trùng" >&2; exit 1; fi
      cp "$t" "$k/tep/"
    done ;;
  download) co; cp "$k/tep/$2" "$4/" ;;
  edit) co; cp "$2" "$k/ghi" ;;
esac
`

function chuanBi () {
  const goc = mkdtempSync(join(tmpdir(), 'dang-ban-'))
  mkdirSync(join(goc, 'bin'))
  writeFileSync(join(goc, 'bin', 'gh'), GH)
  chmodSync(join(goc, 'bin', 'gh'), 0o755)
  const kho = join(goc, 'kho')
  mkdirSync(kho)
  return {
    kho,
    dang (ten, nhap = '--draft') {
      const tam = mkdtempSync(join(goc, 'tam-'))
      writeFileSync(join(tam, ten), ten)
      writeFileSync(join(tam, 'SHA256SUMS.txt'), `${'a'.repeat(64)}  ${ten}\n`)
      return spawnSync('bash', ['-c', 'set -euo pipefail; . "$1"; dang_ban a/b 1.2.0 "$2" "g 1.2.0" "ghi $3" "$4" "$4/$3"', '-',
        resolve(import.meta.dirname, '../tools/dang-ban.sh'), nhap, ten, tam],
      { encoding: 'utf8', env: { ...process.env, KHO_GIA: kho, PATH: `${join(goc, 'bin')}:${process.env.PATH}` } })
    }
  }
}

test('nền tảng thứ hai thêm vào cùng bản nháp: đủ tệp, SHA256SUMS và ghi chú gộp của cả hai', () => {
  const { kho, dang } = chuanBi()
  for (const t of ['g.apk', 'g.exe']) {
    const r = dang(t)
    assert.equal(r.status, 0, r.stderr)
    assert.match(r.stdout, /https:\/\/vi\.du\/ban/)
    assert.match(r.stdout, /Publish release/)
  }
  assert.deepEqual(readdirSync(join(kho, 'tep')).sort(), ['SHA256SUMS.txt', 'g.apk', 'g.exe'])
  assert.deepEqual(readFileSync(join(kho, 'tep/SHA256SUMS.txt'), 'utf8').trim().split('\n').map(d => d.split(/\s+/)[1]), ['g.apk', 'g.exe'])
  assert.match(readFileSync(join(kho, 'ghi'), 'utf8'), /ghi g\.apk[\s\S]*ghi g\.exe/)
})

test('không ghi đè tệp đã đăng; không thêm nháp vào bản đã công bố', () => {
  const { kho, dang } = chuanBi()
  assert.equal(dang('g.apk', '').status, 0)
  assert.match(dang('g.apk', '').stderr, /đã có g\.apk/)
  assert.match(dang('g.exe').stderr, /đã công bố/)
  assert.ok(!existsSync(join(kho, 'tep/g.exe')))
})
