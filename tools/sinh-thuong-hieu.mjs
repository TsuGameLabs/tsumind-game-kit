#!/usr/bin/env node
// Sinh bộ tài sản thương hiệu BẮT BUỘC (BRAND_ASSETS.md mục 12, ECOSYSTEM_IDENTITY.md mục 2.2) cho một repo game:
//   favicon.ico (16/24/32/48/64/128/256), favicon-16x16/32x32/96x96.png, apple-touch-icon.png (180, nền đặc),
//   android-chrome-192/512 + maskable, og-image.png (1200x630), site.webmanifest
// Nguồn: brand/nguon/ - bản 512 px ĐÃ QUA dây chuyền chính thức `tsumind-org/tsumind` packages/brand/build-assets.js
// (xem brand/NGUON.md). Chỉ THU NHỎ (LANCZOS3), không phóng to, không cắt tay.
//
// NGUỒN RIÊNG theo game (phiếu 20261113-04): nếu repo game có `brand/nguon/logo-goc.png` + `brand/nguon/mo-ta.json`
// thì mọi biểu tượng sinh từ logo đó (ô nền đặc bo góc 22% như biểu tượng ứng dụng, đệm 14%); thiếu thì rơi về con
// cú chung ở trên. mo-ta.json: { "vung": [x0, y0, x1, y1] (tỉ lệ - vùng chứa BIỂU TƯỢNG, loại dòng chữ tên game),
// "che_do": "giu-nen" }. Cách cắt giống `tsumind/packages/brand/build-eco-icons.js` hàm markTile (nền = trung vị 4 góc,
// điểm biểu tượng = lệch nền > 60). "xoa-nen" CHƯA hỗ trợ: logo game vẽ nét trắng/đen trên nền đặc, xoá nền làm mất
// biểu tượng ở một trong hai chế độ Sáng/Tối. Logo riêng còn sinh `brand/mark-512.png`, `brand/mark-128.webp`,
// `brand/mark-128.avif` (để trang chủ hệ sinh thái và trang game dùng chung một nguồn) và og-image ĐỦ CHỮ (logo gốc + tên).
//
// Dùng: node tools/sinh-thuong-hieu.mjs <id-game> [--check] [--dich <thư-mục-con>] [--tauri <thư-mục-icons>]
//   --dich: thư mục con trong repo game nhận tài sản (mặc định `web`; vd `public` cho repo vite tự quản).
//   --tauri: thư mục icon của Tauri (vd `src-tauri/icons`) - sinh 32/64/128/128@2x/icon.png + icon.ico + icon.icns.
//   cần sharp: `npm i --no-save sharp` trong game-kit, hoặc đặt SHARP_DIR tới node_modules có sharp.
import { createRequire } from 'node:module'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const KIT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const NGUON = join(KIT, 'brand', 'nguon')
const [gid, ...co] = process.argv.slice(2)
const kiem = co.includes('--check')
const iDich = co.indexOf('--dich')
const thuMucCon = iDich >= 0 ? co[iDich + 1] : 'web'
const iTauri = co.indexOf('--tauri')
const thuMucTauri = iTauri >= 0 ? co[iTauri + 1] : null
if (iTauri >= 0 && (!thuMucTauri || thuMucTauri.startsWith('--'))) { console.error('--tauri cần thư mục'); process.exit(2) }
if (!gid || !thuMucCon || thuMucCon.startsWith('--')) { console.error('Dùng: node tools/sinh-thuong-hieu.mjs <id-game> [--check] [--dich <thư-mục-con>]'); process.exit(2) }

const req = createRequire(import.meta.url)
let sharp
for (const thu of [() => req('sharp'), () => createRequire(join(process.env.SHARP_DIR || '', 'x'))('sharp')]) {
  try { sharp = thu(); break } catch {}
}
if (!sharp) { console.error('Thiếu sharp: chạy `npm i --no-save sharp` trong tsumind-game-kit hoặc đặt SHARP_DIR.'); process.exit(2) }

const danhMuc = JSON.parse(readFileSync(join(KIT, 'danh-muc.json'), 'utf8'))
const g = danhMuc.games.find(x => x.id === gid)
if (!g) { console.error(`Không có ${gid} trong danh-muc.json`); process.exit(2) }
const MIEN = danhMuc.mien.hien_hanh // một chỗ cấu hình tên miền (danh-muc.json "mien", phiếu TM7 B9)
const REPO = resolve(KIT, '..', g.thu_muc)
const WEB = resolve(REPO, thuMucCon)
// Chặn ghi ra ngoài repo game (đường dẫn tuyệt đối, `..`).
if (WEB === REPO || !WEB.startsWith(REPO + sep)) { console.error(`--dich phải là thư mục con trong ${g.thu_muc}`); process.exit(2) }
if (!existsSync(WEB)) { console.error(`Không có thư mục ${g.thu_muc}/${thuMucCon}`); process.exit(2) }
const NHAN = relative(join(REPO, '..'), WEB).split(sep).join('/')
const TAURI = thuMucTauri ? resolve(REPO, thuMucTauri) : null
if (TAURI && (!TAURI.startsWith(REPO + sep) || !existsSync(TAURI))) { console.error(`--tauri phải là thư mục có sẵn trong ${g.thu_muc}`); process.exit(2) }

// Token TsuMIND (bản khung/web/shared/tokens.css) (tokens/tokens.css) - không tự đặt màu.
const TOKEN = { sang: { nen: '#EEF4FB', chu: '#1C2B3A', phu: '#44607C', link: '#1D4ED8' }, toi: { nen: '#0F1B2D' } }
const toi = readFileSync(join(KIT, 'khung', 'web', 'shared', 'tokens.css'), 'utf8').match(/\[data-theme="dark"\]\s*\{[^}]*--bg-base:\s*(#[0-9A-Fa-f]{6})/)
if (toi) TOKEN.toi.nen = toi[1]

// --- Nguồn: logo RIÊNG của game (nếu có) hoặc bộ chung ---
const NGUON_RIENG = join(REPO, 'brand', 'nguon')
const logoGoc = join(NGUON_RIENG, 'logo-goc.png')
const rieng = existsSync(logoGoc)
let icon512 = join(NGUON, 'android-chrome-512x512.png')
let maskable512 = join(NGUON, 'android-chrome-maskable-512x512.png')
let nenRieng = null
let vuongDac = null

// Biểu tượng cắt sát từ vùng khai báo + màu nền gốc (xem markTile ở tsumind/packages/brand/build-eco-icons.js).
async function catBieuTuong (buf, vung) {
  const { data, info } = await sharp(buf).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width: W, height: H } = info
  const at = (x, y) => { const i = (y * W + x) * 3; return [data[i], data[i + 1], data[i + 2]] }
  const goc = [at(2, 2), at(W - 3, 2), at(2, H - 3), at(W - 3, H - 3)]
  const nen = [0, 1, 2].map(c => goc.map(p => p[c]).sort((a, b) => a - b)[1])
  let x0 = W; let y0 = H; let x1 = -1; let y1 = -1
  for (let y = Math.floor(vung[1] * H); y < Math.ceil(vung[3] * H); y++) {
    for (let x = Math.floor(vung[0] * W); x < Math.ceil(vung[2] * W); x++) {
      const p = at(x, y)
      if (Math.abs(p[0] - nen[0]) + Math.abs(p[1] - nen[1]) + Math.abs(p[2] - nen[2]) > 60) {
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y
      }
    }
  }
  if (x1 < 0) throw new Error('logo-goc: không thấy biểu tượng trong "vung" của mo-ta.json')
  const w = x1 - x0 + 1; const h = y1 - y0 + 1
  const mark = await sharp(buf).removeAlpha().extract({ left: x0, top: y0, width: w, height: h }).png().toBuffer()
  return { mark, w, h, nen }
}
// Ô vuông nền đặc, biểu tượng chiếm (1 - 2*dem) cạnh; bo góc `bo` (0 = vuông, cho apple-touch/maskable).
async function oVuong ({ mark, w, h, nen }, canh, dem, bo) {
  const lon = canh * 4
  const k = (lon * (1 - 2 * dem)) / Math.max(w, h)
  const mw = Math.max(1, Math.round(w * k)); const mh = Math.max(1, Math.round(h * k))
  const m = await sharp(mark).resize(mw, mh, { kernel: 'lanczos3' }).png().toBuffer()
  let o = await sharp({ create: { width: lon, height: lon, channels: 4, background: { r: nen[0], g: nen[1], b: nen[2], alpha: 1 } } })
    .composite([{ input: m, left: Math.round((lon - mw) / 2), top: Math.round((lon - mh) / 2) }]).png().toBuffer()
  if (bo > 0) {
    const r = Math.round(lon * bo)
    o = await sharp(o).composite([{ input: Buffer.from(`<svg width="${lon}" height="${lon}"><rect width="${lon}" height="${lon}" rx="${r}" ry="${r}"/></svg>`), blend: 'dest-in' }]).png().toBuffer()
  }
  return sharp(o).resize(canh, canh, { kernel: 'lanczos3' }).png({ compressionLevel: 9 }).toBuffer()
}

if (rieng) {
  const moTaTep = join(NGUON_RIENG, 'mo-ta.json')
  if (!existsSync(moTaTep)) { console.error(`Có ${g.thu_muc}/brand/nguon/logo-goc.png nhưng thiếu mo-ta.json`); process.exit(2) }
  const md = JSON.parse(readFileSync(moTaTep, 'utf8'))
  if ((md.che_do || 'giu-nen') !== 'giu-nen') { console.error('mo-ta.json: chỉ hỗ trợ che_do "giu-nen"'); process.exit(2) }
  if (!Array.isArray(md.vung) || md.vung.length !== 4) { console.error('mo-ta.json: "vung" phải là [x0, y0, x1, y1]'); process.exit(2) }
  const bt = await catBieuTuong(readFileSync(logoGoc), md.vung)
  nenRieng = '#' + bt.nen.map(c => c.toString(16).padStart(2, '0')).join('')
  icon512 = await oVuong(bt, 512, 0.14, 0.22)
  // maskable: vùng an toàn là hình tròn 80% ⇒ biểu tượng chiếm ~56% cạnh, nền tràn viền, không bo.
  maskable512 = await oVuong(bt, 512, 0.22, 0)
  vuongDac = await oVuong(bt, 512, 0.14, 0)
}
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
  if (rieng) {
    // Bản ĐỦ CHỮ: logo gốc (có tên game) cao 630 bên trái, tên + mô tả bên phải, nền = nền logo.
    const logo = await sharp(logoGoc).removeAlpha().resize({ height: H, width: 560, fit: 'inside', kernel: 'lanczos3' }).png().toBuffer()
    const lm = await sharp(logo).metadata()
    const toiNen = parseInt(nenRieng.slice(1, 3), 16) * 0.299 + parseInt(nenRieng.slice(3, 5), 16) * 0.587 + parseInt(nenRieng.slice(5, 7), 16) * 0.114 < 128
    const mauChu = toiNen ? '#FFFFFF' : '#111827'; const mauPhu = toiNen ? '#E5E7EB' : '#374151'
    const trai = lm.width + 48
    const ten = await sharp({ text: { text: `<span foreground="${mauChu}">${g.ten.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span>`, font: 'Be Vietnam Pro Bold 60', fontfile: join(NGUON, 'BeVietnamPro-Bold.ttf'), rgba: true, dpi: 72, width: W - trai - 56, wrap: 'word' } }).png().toBuffer()
    const tenCao = (await sharp(ten).metadata()).height
    const mt = g.mo_ta.length > 130 ? g.mo_ta.slice(0, 127).replace(/\s+\S*$/, '') + '...' : g.mo_ta
    const moTa = await sharp({ text: { text: `<span foreground="${mauPhu}">${mt.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span>`, font: 'Be Vietnam Pro Regular 28', fontfile: join(NGUON, 'BeVietnamPro-Regular.ttf'), rgba: true, dpi: 72, width: W - trai - 56, wrap: 'word' } }).png().toBuffer()
    const hieu = await sharp({ text: { text: `<span foreground="${mauPhu}">${MIEN}</span>`, font: 'Be Vietnam Pro Bold 28', fontfile: join(NGUON, 'BeVietnamPro-Bold.ttf'), rgba: true, dpi: 72 } }).png().toBuffer()
    return sharp({ create: { width: W, height: H, channels: 4, background: nenRieng } })
      .composite([
        { input: logo, left: 24, top: Math.round((H - lm.height) / 2) },
        { input: ten, left: trai, top: 150 },
        { input: moTa, left: trai, top: 150 + tenCao + 24 },
        { input: hieu, left: trai, top: H - 90 }
      ]).png({ compressionLevel: 9 }).toBuffer()
  }
  const dau = await sharp(join(NGUON, 'tsumind-symbol-512.png')).resize({ height: 150, kernel: 'lanczos3' }).png().toBuffer()
  const ten = await chu(g.ten, 76, TOKEN.sang.chu)
  const tenCao = (await sharp(ten).metadata()).height
  const moTa = await chu(g.mo_ta.length > 150 ? g.mo_ta.slice(0, 147).replace(/\s+\S*$/, '') + '...' : g.mo_ta, 30, TOKEN.sang.phu, false)
  const hieu = await chu(MIEN, 30, TOKEN.sang.link)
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
  name: `${g.ten} | TsuMIND`,
  short_name: g.ten.length > 12 ? g.ten.split(' ').slice(0, 3).join(' ') : g.ten,
  description: g.mo_ta,
  lang: 'vi',
  start_url: './',
  scope: './',
  display: 'standalone',
  theme_color: nenRieng || TOKEN.sang.nen,
  background_color: nenRieng || TOKEN.sang.nen,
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
  // iOS tự bo góc ⇒ logo riêng dùng ô vuông nền đặc không bo.
  'apple-touch-icon.png': () => rieng ? png(vuongDac, 180) : png(icon512, 180, TOKEN.sang.nen),
  'android-chrome-192x192.png': () => png(icon512, 192),
  'android-chrome-512x512.png': () => sharp(icon512).png({ compressionLevel: 9 }).toBuffer(),
  'android-chrome-maskable-192x192.png': () => png(maskable512, 192),
  'android-chrome-maskable-512x512.png': () => sharp(maskable512).png({ compressionLevel: 9 }).toBuffer(),
  'og-image.png': ogImage,
  'site.webmanifest': manifest
}
if (rieng) {
  ra['brand/mark-512.png'] = async () => icon512
  ra['brand/mark-128.webp'] = () => sharp(icon512).resize(128, 128, { kernel: 'lanczos3' }).webp({ quality: 90, alphaQuality: 100 }).toBuffer()
  ra['brand/mark-128.avif'] = () => sharp(icon512).resize(128, 128, { kernel: 'lanczos3' }).avif({ quality: 70 }).toBuffer()
}

// ICNS: mỗi khối là PNG nhúng (ic07 128, ic08 256, ic09 512, ic10 1024) - macOS 10.7+.
async function icns () {
  const khoi = []
  for (const [loai, n] of [['ic07', 128], ['ic08', 256], ['ic09', 512], ['ic10', 1024]]) {
    const anh = n > 512 ? await sharp(icon512).resize(n, n, { kernel: 'lanczos3' }).png().toBuffer() : await png(icon512, n)
    const d = Buffer.alloc(8); d.write(loai, 0, 'ascii'); d.writeUInt32BE(anh.length + 8, 4)
    khoi.push(d, anh)
  }
  const than = Buffer.concat(khoi)
  const dau = Buffer.alloc(8); dau.write('icns', 0, 'ascii'); dau.writeUInt32BE(than.length + 8, 4)
  return Buffer.concat([dau, than])
}
const raTauri = TAURI ? {
  '32x32.png': () => png(icon512, 32),
  '64x64.png': () => png(icon512, 64),
  '128x128.png': () => png(icon512, 128),
  '128x128@2x.png': () => png(icon512, 256),
  'icon.png': () => sharp(icon512).png({ compressionLevel: 9 }).toBuffer(),
  'icon.ico': () => ico([16, 24, 32, 48, 64, 128, 256]),
  'icon.icns': icns
} : {}

let thieu = 0
const viec = [
  ...Object.entries(ra).map(([ten, sinh]) => [WEB, NHAN, ten, sinh]),
  ...Object.entries(raTauri).map(([ten, sinh]) => [TAURI, relative(join(REPO, '..'), TAURI).split(sep).join('/'), ten, sinh])
]
for (const [goc, nhan, ten, sinh] of viec) {
  const dich = join(goc, ten)
  if (kiem) { if (!existsSync(dich)) { console.log(`THIẾU ${nhan}/${ten}`); thieu++ } continue }
  mkdirSync(dirname(dich), { recursive: true })
  writeFileSync(dich, await sinh())
  console.log(`ghi ${nhan}/${ten}`)
}
if (!kiem) console.log(rieng ? `nguồn: logo riêng ${g.thu_muc}/brand/nguon/logo-goc.png (nền ${nenRieng})` : 'nguồn: bộ chung TsuMIND (game chưa có brand/nguon/logo-goc.png)')
if (kiem && thieu) process.exit(1)
