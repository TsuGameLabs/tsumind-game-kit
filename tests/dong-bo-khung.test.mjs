// node --test tests/dong-bo-khung.test.mjs - dựng cây ~/projects giả, chạy đúng công cụ thật.
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const CONG_CU = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'tools', 'dong-bo-khung.mjs')

function dung (t, tep) {
  const goc = mkdtempSync(join(tmpdir(), 'dong-bo-khung-'))
  t.after(() => rmSync(goc, { recursive: true, force: true }))
  const ghi = (d, nd) => { mkdirSync(dirname(join(goc, d)), { recursive: true }); writeFileSync(join(goc, d), nd) }
  ghi('kit/khung/web/shared/a.css', 'a')
  ghi('kit/khung/SECURITY.md', 's')
  ghi('kit/danh-muc.json', JSON.stringify({ games: [{ id: 'g', thu_muc: 'g', kieu: 'spa-vite', khung_dong_bo: true }], khung_tep_bo: ['web/shared/cu.css'] }))
  mkdirSync(join(goc, 'kit/tools'))
  copyFileSync(CONG_CU, join(goc, 'kit/tools/dong-bo-khung.mjs'))
  ghi('g/.gitignore', 'node_modules/\ndist/\nclient/public/shared/cu.css\n')
  ghi('g/SECURITY.md', 's')
  for (const [d, nd] of Object.entries(tep)) ghi(`g/${d}`, nd)
  execFileSync('git', ['init', '-q', join(goc, 'g')])
  const chay = (...co) => spawnSync(process.execPath, [join(goc, 'kit/tools/dong-bo-khung.mjs'), ...co], { encoding: 'utf8' })
  return { goc, chay }
}

test('client/ chỉ còn tệp bị git bỏ qua: không lệch, không ghi thêm', t => {
  const { goc, chay } = dung(t, { 'app/pubspec.yaml': 'n', 'client/dist/x.js': 'x', 'client/public/shared/cu.css': 'c' })
  const r = chay('--check')
  assert.equal(r.status, 0, r.stdout + r.stderr)
  chay('--apply')
  assert.equal(existsSync(join(goc, 'g/client/public/shared/a.css')), false)
})

test('client/ còn mã thật: vẫn báo lệch rồi --apply sửa được', t => {
  const { chay } = dung(t, { 'app/pubspec.yaml': 'n', 'client/src/main.ts': 'm' })
  const r = chay('--check')
  assert.equal(r.status, 1)
  assert.match(r.stdout, /LỆCH g\/client\/public\/shared\/a\.css/)
  chay('--apply')
  assert.equal(chay('--check').status, 0)
})

test('repo còn web/ và tệp khung đã bỏ: vẫn báo LỆCH và THỪA', t => {
  const { chay } = dung(t, { 'web/index.html': 'i', 'web/shared/cu.css': 'c' })
  const r = chay('--check')
  assert.equal(r.status, 1)
  assert.match(r.stdout, /LỆCH g\/web\/shared\/a\.css/)
  assert.match(r.stdout, /THỪA g\/web\/shared\/cu\.css/)
})

test('chưa có repo của game: báo BỎ QUA và thoát khác 0', t => {
  const { goc, chay } = dung(t, {})
  rmSync(join(goc, 'g'), { recursive: true })
  const r = chay('--apply')
  assert.equal(r.status, 1)
  assert.match(r.stderr, /BỎ QUA g/)
})
