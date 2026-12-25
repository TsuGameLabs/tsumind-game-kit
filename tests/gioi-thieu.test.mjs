// Site game.tsumind.com (ADR-0003) sinh từ danh-muc.json: đạt luật nhận diện TsuMIND của khung kiem-tra, không mã chơi,
// mọi tham chiếu cục bộ trỏ tới tệp có thật trong bản dựng.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, mkdtempSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { dungSite, mienCua, sinhDanhMuc, sinhTrang } from '../tools/sinh-gioi-thieu.mjs'

const DM = JSON.parse(readFileSync(new URL('../danh-muc.json', import.meta.url), 'utf8'))
const coApp = DM.games.filter(g => g.app)
const NHAN_DIEN = [/<title>[^<]*\| TsuMIND<\/title>/, /<meta name="description" content="[^"]{20,}"/, /<meta name="theme-color"/,
  /<link rel="canonical" href="https:\/\/game\.tsumind\.com\//, /<meta property="og:site_name" content="TsuMIND"/,
  /<meta property="og:image" content="https:\/\/game\.tsumind\.com\/[^"]*og-image\.png"/, /<meta name="twitter:card" content="summary_large_image"/,
  /<link rel="manifest"/, /shared\/tokens\.css/, /shared\/tsumind-chan-trang\.js/, /<html[^>]*lang="vi"/,
  /<html[^>]*data-theme="(light|dark)"/, /<body[^>]*data-platform="web"/]

function kiemHtml (h) {
  for (const mau of NHAN_DIEN) assert.match(h, mau)
  for (const m of h.matchAll(/<script\b([^>]*)>/gi)) assert.ok(/\ssrc=/i.test(m[1]) || /application\/ld\+json/.test(m[1]), 'script nội tuyến')
  assert.doesNotMatch(h, /<style\b|\sstyle=["']|\son[a-z]+=["']/i)
  assert.doesNotMatch(h, /type="module"|app\.js|game\.js/, 'còn mã chơi trên trình duyệt')
}

test('danh mục: ít nhất 5 game có app, mọi game có nen_tang, site là game.tsumind.com', () => {
  assert.equal(DM.site.mien, 'game.tsumind.com')
  assert.ok(coApp.length >= 5)
  for (const g of DM.games) assert.ok(Array.isArray(g.nen_tang) && g.nen_tang.length, g.id)
  kiemHtml(sinhDanhMuc())
  for (const g of coApp) assert.ok(sinhDanhMuc().includes(`href="./${g.id}/"`))
})

for (const g of coApp) {
  test(`${g.id}: trang đạt luật nhận diện, canonical đúng đường dẫn, không mã chơi`, () => {
    const h = sinhTrang(g)
    kiemHtml(h)
    assert.equal(mienCua(g), `https://game.tsumind.com/${g.id}`)
    assert.ok(h.includes(`<link rel="canonical" href="https://game.tsumind.com/${g.id}/" />`))
    assert.equal(g.app.trang_thai === 'sap-ra-mat', h.includes('Bản Android sắp ra mắt'))
    for (const x of g.app.anh) assert.ok(h.includes(`./anh/${x.tep}`))
  })
}

test('dựng site: đủ tài sản, mọi tham chiếu cục bộ trong HTML trỏ tới tệp có thật', () => {
  const dich = mkdtempSync(join(tmpdir(), 'site-game-'))
  assert.deepEqual(dungSite(dich), [])
  const html = []
  const duyet = d => { for (const t of readdirSync(d)) { const p = join(d, t); statSync(p).isDirectory() ? duyet(p) : p.endsWith('.html') && html.push(p) } }
  duyet(dich)
  assert.equal(html.length, coApp.length + 1)
  for (const f of html) {
    const h = readFileSync(f, 'utf8')
    for (const m of h.matchAll(/(?:src|href)="(\.{1,2}\/[^"#?]*)"/g)) {
      const dichDen = resolve(dirname(f), m[1])
      assert.ok(existsSync(m[1].endsWith('/') ? join(dichDen, 'index.html') : dichDen), `${f}: ${m[1]}`)
    }
  }
  const csp = readFileSync(join(dich, '_headers'), 'utf8').split('\n').find(d => /^\s*Content-Security-Policy:/.test(d))
  assert.match(csp, /default-src 'none'/)
  assert.doesNotMatch(csp, /unsafe-(inline|eval)/)
})
