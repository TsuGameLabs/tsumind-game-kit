// Dùng: [RONG=400] [CHO=ms] node tools/chromium/so-style.mjs <repo-cũ> <repo-mới> [đường-dẫn] - so computed style MỌI phần tử giữa hai bản (vd bản `git archive HEAD` và bản đang sửa).
import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'
import { globSync } from 'node:fs'
const require = createRequire(process.env.PLAYWRIGHT_DIR || (process.env.HOME + '/projects/tsudev-contact/website/node_modules/'))
const { chromium } = require('playwright-core')
const [goc, moi, url = '/'] = process.argv.slice(2)
const exe = globSync(process.env.CHROME || (process.env.HOME + '/.cache/ms-playwright/chromium-1254/chrome-linux*/chrome'))[0]
const browser = await chromium.launch({ executablePath: exe })
async function chup (repo, port) {
  const srv = spawn('node', ['tools/serve.mjs', 'web', String(port)], { cwd: repo, stdio: ['ignore', 'pipe', 'inherit'] })
  await new Promise(r => srv.stdout.once('data', r))
  const page = await browser.newPage({ viewport: { width: Number(process.env.RONG || 1280), height: 800 } })
  await page.goto(`http://127.0.0.1:${port}${url}`, { waitUntil: 'load' })
  await page.waitForTimeout(Number(process.env.CHO || 1500))
  const kq = await page.evaluate(() => {
    const out = {}
    const bo = new Set(['transition', 'transition-property', 'animation', 'animation-name'])
    const duong = el => { const p = []; for (let e = el; e && e !== document.documentElement; e = e.parentElement) { const i = e.id ? '#' + e.id : e.tagName.toLowerCase() + ':' + [...e.parentElement.children].filter(x => !['SCRIPT','STYLE','LINK'].includes(x.tagName)).indexOf(e); p.unshift(i) } return p.join('>') }
    for (const el of document.querySelectorAll('body *')) {
      if (['SCRIPT', 'STYLE', 'LINK'].includes(el.tagName)) continue
      const cs = getComputedStyle(el); const o = {}
      for (const k of cs) if (!bo.has(k) && !k.startsWith('--')) o[k] = cs.getPropertyValue(k)
      out[duong(el)] = o
    }
    return out
  })
  await page.close(); srv.kill(); return kq
}
const a = await chup(goc, 4391), b = await chup(moi, 4392)
let n = 0
for (const k of Object.keys(a)) {
  if (!b[k]) { console.log('THIẾU', k); n++; continue }
  for (const p of Object.keys(a[k])) if (a[k][p] !== b[k][p]) { console.log(k, p, JSON.stringify(a[k][p]), '->', JSON.stringify(b[k][p])); n++ }
}
for (const k of Object.keys(b)) if (!a[k]) { console.log('THÊM', k); n++ }
console.log('khác biệt:', n, '/', Object.keys(a).length, 'phần tử')
await browser.close()
