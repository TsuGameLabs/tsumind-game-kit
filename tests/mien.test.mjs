// Kiểm cấu hình tên miền một chỗ (phiếu TM7 B9): danh-muc.json "mien" là nguồn sự thật; chân trang khung phải khớp.
// Chạy: node --test tests/*.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const doc = p => readFileSync(new URL(p, import.meta.url), 'utf8')
const dm = JSON.parse(doc('../danh-muc.json'))
const chanTrang = doc('../khung/web/shared/tsumind-chan-trang.js')

test('danh-muc.json có cấu hình tên miền hợp lệ', () => {
  for (const k of ['hien_hanh', 'dich']) assert.match(dm.mien[k], /^[a-z0-9-]+(\.[a-z0-9-]+)+$/)
  for (const g of dm.games) {
    assert.match(g.nhan_mien, /^[a-z0-9-]+$/, `${g.id}: nhan_mien`)
    assert.equal(g.ten_mien, undefined, `${g.id}: bỏ ten_mien, dùng nhan_mien + mien.hien_hanh`)
    if (g.mien !== undefined) {
      assert.match(g.mien, /^[a-z0-9-]+(\.[a-z0-9-]+)+$/, `${g.id}: mien`)
      assert.equal(g.khung_dong_bo, false, `${g.id}: game đồng bộ khung phải dùng mien.hien_hanh (chân trang MIEN_HE)`)
    }
  }
})

test('chân trang khung dùng đúng mien.hien_hanh, không rải tên miền', () => {
  const m = chanTrang.match(/var MIEN_HE = '([^']+)'/)
  assert.ok(m, 'thiếu hằng MIEN_HE')
  assert.equal(m[1], dm.mien.hien_hanh)
  const khac = [...chanTrang.matchAll(/https:\/\/[a-z0-9.-]+/g)].map(x => x[0])
  assert.deepEqual(khac, [], 'URL phải ghép từ MIEN_HE')
})

test('khung_tep_bo không trùng tệp khung hiện có', () => {
  for (const t of dm.khung_tep_bo) {
    assert.throws(() => readFileSync(new URL('../khung/' + t, import.meta.url)), `${t} vẫn còn trong khung/`)
  }
})
