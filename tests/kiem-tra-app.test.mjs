import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const KIEM = resolve(import.meta.dirname, '../khung/tools/kiem-tra.mjs')

function chay (t, { version = '1.2.1+5', phienBan = '1.2.1', o = 'autocorrect: false,' } = {}) {
  const d = mkdtempSync(join(tmpdir(), 'kiem-app-'))
  t.after(() => rmSync(d, { recursive: true, force: true }))
  mkdirSync(join(d, 'app/lib'), { recursive: true })
  writeFileSync(join(d, 'app/pubspec.yaml'), `name: a\nversion: ${version}\n`)
  writeFileSync(join(d, 'app/lib/main.dart'), `const t = T(\n  phienBan: '${phienBan}',\n);\nfinal o = O(\n  ${o}\n);\n`)
  spawnSync('git', ['init', '-q'], { cwd: d })
  const kq = spawnSync('node', [KIEM], { cwd: d, encoding: 'utf8' })
  return { ma: kq.status, ra: kq.stdout + kq.stderr }
}

test('app: số phiên bản khớp và ô nhập thường thì đạt', t => {
  const { ma, ra } = chay(t)
  assert.equal(ma, 0, ra)
})

test('app: phienBan lệch pubspec thì trượt', t => {
  const { ma, ra } = chay(t, { phienBan: '1.2.0' })
  assert.equal(ma, 1)
  assert.match(ra, /phienBan '1\.2\.0' khác version 1\.2\.1/)
})

test('app: ô nhập tắt Telex/VNI thì trượt, có lý do hoặc nằm trong chú thích thì đạt', t => {
  for (const o of ['enableSuggestions: false,', 'keyboardType: TextInputType.visiblePassword,']) {
    const { ma, ra } = chay(t, { o })
    assert.equal(ma, 1)
    assert.match(ra, /main\.dart:5: .*Telex\/VNI/)
  }
  assert.equal(chay(t, { o: 'enableSuggestions: false, // khong-go-dau: mã kích hoạt' }).ma, 0)
  assert.equal(chay(t, { o: '// KHÔNG đặt `enableSuggestions: false`' }).ma, 0)
})
