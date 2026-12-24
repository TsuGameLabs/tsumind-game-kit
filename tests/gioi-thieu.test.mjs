// Trang giới thiệu sinh từ danh-muc.json phải đạt các luật của khung/tools/kiem-tra.mjs (head TsuMIND, không nội tuyến).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { sinhTrang, mienCua } from '../tools/sinh-gioi-thieu.mjs'

const DM = JSON.parse(readFileSync(new URL('../danh-muc.json', import.meta.url), 'utf8'))
const coApp = DM.games.filter(g => g.app)

test('ít nhất 5 game có trang giới thiệu app, mọi game có nen_tang', () => {
  assert.ok(coApp.length >= 5)
  for (const g of DM.games) assert.ok(Array.isArray(g.nen_tang) && g.nen_tang.length, g.id)
})

for (const g of coApp) {
  test(`${g.id}: trang đạt luật kiem-tra và không còn mã chơi`, () => {
    const h = sinhTrang(g)
    for (const mau of [/<title>[^<]*\| TsuMIND<\/title>/, /<meta name="description" content="[^"]{20,}"/, /<meta name="theme-color"/,
      /<link rel="canonical" href="https:\/\//, /<meta property="og:site_name" content="TsuMIND"/,
      /<meta property="og:image" content="https:\/\/[^"]+\/og-image\.png"/, /<meta name="twitter:card" content="summary_large_image"/,
      /<link rel="manifest"/, /shared\/tokens\.css/, /shared\/tsumind-chan-trang\.js/, /<html[^>]*lang="vi"/,
      /<html[^>]*data-theme="(light|dark)"/, /<body[^>]*data-platform="web"/]) assert.match(h, mau)
    for (const m of h.matchAll(/<script\b([^>]*)>/gi)) assert.ok(/\ssrc=/i.test(m[1]) || /application\/ld\+json/.test(m[1]), 'script nội tuyến')
    assert.doesNotMatch(h, /<style\b|\sstyle=["']|\son[a-z]+=["']/i)
    assert.doesNotMatch(h, /type="module"|app\.js|game\.js/, 'còn mã chơi trên trình duyệt')
    assert.ok(h.includes(mienCua(g) + '/'))
    assert.equal(g.app.trang_thai === 'sap-ra-mat', h.includes('Bản Android sắp ra mắt'))
    for (const x of g.app.anh) assert.ok(h.includes(`./anh/${x.tep}`))
  })
}
