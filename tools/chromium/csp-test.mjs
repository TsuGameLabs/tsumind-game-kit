// Dùng (từ ~/projects/tsugamelabs): [BASE=https://<nhan_mien>.<mien.hien_hanh>] [KICH_BAN=<abs>/kich-ban/<id>.mjs] [ANH=<png>] node <thư mục game-kit>/tools/chromium/csp-test.mjs <thư mục repo game> <cổng>
// Không BASE: chạy tools/serve.mjs của repo game (áp CSP từ web/_headers). In JSON {csp: vi phạm CSP, loi: lỗi console / pageerror / HTTP>=400}.
// Cần playwright-core (PLAYWRIGHT_DIR = thư mục node_modules có nó) + Chromium (CHROME = glob tới chrome).
// Chạy serve.mjs của repo (áp CSP từ _headers), mở Chromium headless, gom lỗi console / vi phạm CSP.
import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'
import { globSync } from 'node:fs'
const require = createRequire(process.env.PLAYWRIGHT_DIR || (process.env.HOME + '/projects/tsucontact/website/node_modules/'))
const { chromium } = require('playwright-core')

const [repo, port = '4300', url = '/'] = process.argv.slice(2)
const exe = globSync(process.env.CHROME || (process.env.HOME + '/.cache/ms-playwright/chromium-1254/chrome-linux*/chrome'))[0]
const srv = process.env.BASE ? { kill () {} } : spawn('node', ['tools/serve.mjs', 'web', port], { cwd: repo, stdio: ['ignore', 'pipe', 'inherit'] })
if (!process.env.BASE) await new Promise(r => srv.stdout.once('data', r))
const browser = await chromium.launch({ executablePath: exe, args: ['--autoplay-policy=no-user-gesture-required'] })
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
const loi = []
page.on("console", m => { if ((m.type() === "error" || m.type() === "warning") && !m.text().includes("Content Security Policy")) loi.push(`[console.${m.type()}] ${m.text()}`) })
page.on('pageerror', e => loi.push(`[pageerror] ${e.message}`))
page.on('requestfailed', r => loi.push(`[requestfailed] ${r.url()} ${r.failure()?.errorText}`))
page.on('response', r => { if (r.status() >= 400) loi.push(`[http ${r.status()}] ${r.url()}`) })
await page.addInitScript(() => {
  window.__csp = []
  document.addEventListener('securitypolicyviolation', e => window.__csp.push(`${e.violatedDirective} ${e.blockedURI} ${e.sourceFile}:${e.lineNumber} ${e.sample}`))
})
const base = process.env.BASE || `http://127.0.0.1:${port}`
await page.goto(base + url, { waitUntil: 'load' })
await page.waitForTimeout(1500)
const kichBan = process.env.KICH_BAN
if (kichBan) {
  const fn = (await import(kichBan)).default
  try { await fn(page, base) } catch (e) { loi.push(`[kịch bản] ${e.message.split('\n')[0]}`) }
}
await page.waitForTimeout(800)
const csp = await page.evaluate(() => window.__csp)
if (process.env.ANH) await page.screenshot({ path: process.env.ANH })
console.log(JSON.stringify({ repo, csp, loi }, null, 1))
await browser.close(); srv.kill()
