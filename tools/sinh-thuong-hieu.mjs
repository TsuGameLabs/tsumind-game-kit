#!/usr/bin/env node
// Sinh bộ tài sản thương hiệu BẮT BUỘC (BRAND_ASSETS.md mục 12, ECOSYSTEM_IDENTITY.md mục 2.2) cho một repo game:
//   favicon.ico (16/24/32/48/64/128/256), favicon-16x16/32x32/96x96.png, apple-touch-icon.png (180, nền đặc),
//   android-chrome-192/512 + maskable, og-image.png (1200x630), site.webmanifest
// Nguồn: brand/nguon/ - bản 512 px ĐÃ QUA dây chuyền chính thức `tsudev-org/tsudev` packages/brand/build-assets.js
// (xem brand/NGUON.md). Chỉ THU NHỎ (LANCZOS3), không phóng to, không cắt tay.
//
// Dùng: node tools/sinh-thuong-hieu.mjs <id-game> [--check] [--dich <thư-mục-con>]
//   --dich: thư mục con trong repo game nhận tài sản (mặc định `web`; vd `public` cho repo vite tự quản).
//   cần sharp: `npm i --no-save sharp` trong game-kit, hoặc đặt SHARP_DIR tới node_modules có sharp.
import { createRequire } from 'node:module'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const KIT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const NGUON = join(KIT, 'brand', 'nguon')
const [gid, ...co] = process.argv.slice(2)
const kiem = co.includes('--check')
const iDich = co.indexOf('--dich')
const thuMucCon = iDich >= 0 ? co[iDich + 1] : 'web'
if (!gid || !thuMucCon || thuMucCon.startsWith('--')) { console.error('Dùng: node tools/sinh-thuong-hieu.mjs <id-game> [--check] [--dich <thư-mục-con>]'); process.exit(2) }

const req = createRequire(import.meta.url)
let sharp
for (const thu of [() => req('sharp'), () => createRequire(join(process.env.SHARP_DIR || '', 'x'))('sharp')]) {
  try { sharp = thu(); break } catch {}
}
if (!sharp) { console.error('Thiếu sharp: chạy `npm i --no-save sharp` trong tsudev-game-kit hoặc đặt SHARP_DIR.'); process.exit(2) }

const danhMuc = JSON.parse(readFileSync(join(KIT, 'danh-muc.json'), 'utf8'))
const g = danhMuc.games.find(x => x.id === gid)
if (!g) { console.error(`Không có ${gid} trong danh-muc.json`); process.exit(2) }
const REPO = resolve(KIT, '..', g.thu_muc)
const WEB = resolve(REPO, thuMucCon)
// Chặn ghi ra ngoài repo game (đường dẫn tuyệt đối, `..`).
if (WEB === REPO || !WEB.startsWith(REPO + sep)) { console.error(`--dich phải là thư mục con trong ${g.thu_muc}`); process.exit(2) }
if (!existsSync(WEB)) { console.error(`Không có thư mục ${g.thu_muc}/${thuMucCon}`); process.exit(2) }
const NHAN = relative(join(REPO, '..'), WEB).split(sep).join('/')

// Token tsudev v3.5.0 (tokens/tokens.css) - không tự đặt màu.
const TOKEN = { sang: { nen: '#EEF4FB', chu: '#1C2B3A', phu: '#44607C', link: '#1D4ED8' }, toi: { nen: '#0F1B2D' } }
const toi = readFileSync(join(KIT, 'khung', 'web', 'shared', 'tokens.css'), 'utf8').match(/\[data-theme="dark"\]\s*\{[^}]*--bg-base:\s*(#[0-9A-Fa-f]{6})/)
if (toi) TOKEN.toi.nen = toi[1]

const icon512 = join(NGUON, 'android-chrome-512x512.png')
const maskable512 = join(NGUON, 'android-chrome-maskable-512x512.png')
const png = (src, n, nen) => {
  let p = sharp(src).resize(n, n, { kernel: 'lanczos3', fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
  if (nen) p = p.flatten({ background: nen })
  return p.png({ compressionLevel: 9 }).toBuffer()
}

// ICO nhiều lớp: mỗi lớp là PNG nhúng (hợp lệ từ Windows Vista, mọi trình duyệt hiện đại).
async function ico (co) {
  const anh = await Promise.all(co.map(n => png(icon512, n)))
  const dau = Buffer.alloc(6 + 16 * co.length)
  dau.writeUInt16LE(0, 0); dau.writeUInt16LE(1, 2); dau.writeUInt16LE(co.length, 4)
  let viTri = dau.length
  co.forEach((n, i) => {
    const o = 6 + 16 * i
    dau.writeUInt8(n >= 256 ? 0 : n, o); dau.writeUInt8(n >= 256 ? 0 : n, o + 1)
    dau.writeUInt8(0, o + 2); dau.writeUInt8(0, o + 3)
    dau.writeUInt16LE(1, o + 4); dau.writeUInt16LE(32, o + 6)
    dau.writeUInt32LE(anh[i].length, o + 8); dau.writeUInt32LE(viTri, o + 12)
    viTri += anh[i].length
  })
  return Buffer.concat([dau, ...anh])
}

const chu = (text, co, mau, dam = true) => sharp({
  text: {
    text: `<span foreground="${mau}">${text.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span>`,
    font: `Be Vietnam Pro ${dam ? 'Bold' : 'Regular'} ${co}`,
    fontfile: join(NGUON, dam ? 'BeVietnamPro-Bold.ttf' : 'BeVietnamPro-Regular.ttf'),
    rgba: true, dpi: 72, width: 1000, wrap: 'word'
  }
}).png().toBuffer()

async function ogImage () {
  const W = 1200; const H = 630
  const dau = await sharp(join(NGUON, 'logo-mark.png')).resize({ height: 150, kernel: 'lanczos3' }).png().toBuffer()
  const ten = await chu(g.ten, 76, TOKEN.sang.chu)
  const tenCao = (await sharp(ten).metadata()).height
  const moTa = await chu(g.mo_ta.length > 150 ? g.mo_ta.slice(0, 147).replace(/\s+\S*$/, '') + '...' : g.mo_ta, 30, TOKEN.sang.phu, false)
  const hieu = await chu('tsudev.com', 30, TOKEN.sang.link)
  const tren = 96
  return sharp({ create: { width: W, height: H, channels: 4, background: TOKEN.sang.nen } })
    .composite([
      { input: dau, left: 96, top: tren },
      { input: ten, left: 100, top: tren + 180 },
      { input: moTa, left: 100, top: tren + 196 + tenCao },
      { input: hieu, left: 100, top: H - 84 }
    ]).png({ compressionLevel: 9, palette: true }).toBuffer()
}

const manifest = () => Buffer.from(JSON.stringify({
  name: `${g.ten} | tsudev`,
  short_name: g.ten.length > 12 ? g.ten.split(' ').slice(0, 3).join(' ') : g.ten,
  description: g.mo_ta,
  lang: 'vi',
  start_url: './',
  scope: './',
  display: 'standalone',
  theme_color: TOKEN.sang.nen,
  background_color: TOKEN.sang.nen,
  icons: [
    { src: 'android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
    { src: 'android-chrome-512x512.png', sizes: '512x512', type: 'image/png' },
    { src: 'android-chrome-maskable-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
    { src: 'android-chrome-maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
  ]
}, null, 2) + '\n')

const ra = {
  'favicon.ico': () => ico([16, 24, 32, 48, 64, 128, 256]),
  'favicon-16x16.png': () => png(icon512, 16),
  'favicon-32x32.png': () => png(icon512, 32),
  'favicon-96x96.png': () => png(icon512, 96),
  'apple-touch-icon.png': () => png(icon512, 180, TOKEN.sang.nen),
  'android-chrome-192x192.png': () => png(icon512, 192),
  'android-chrome-512x512.png': () => sharp(icon512).png({ compressionLevel: 9 }).toBuffer(),
  'android-chrome-maskable-192x192.png': () => png(maskable512, 192),
  'android-chrome-maskable-512x512.png': () => sharp(maskable512).png({ compressionLevel: 9 }).toBuffer(),
  'og-image.png': ogImage,
  'site.webmanifest': manifest
}

let thieu = 0
for (const [ten, sinh] of Object.entries(ra)) {
  const dich = join(WEB, ten)
  if (kiem) { if (!existsSync(dich)) { console.log(`THIẾU ${NHAN}/${ten}`); thieu++ } continue }
  writeFileSync(dich, await sinh())
  console.log(`ghi ${NHAN}/${ten}`)
}
if (kiem && thieu) process.exit(1)
