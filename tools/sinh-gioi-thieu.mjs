#!/usr/bin/env node
// Dựng site trang giới thiệu trò chơi https://game.tsumind.com (ADR-0003): danh mục ở "/" + trang mỗi game ở "/<id>/",
// sinh từ danh-muc.json (game có trường "app"). Chỉ HTML + CSS, không mã chơi, không JS riêng (chân trang TsuMIND dùng chung).
//
// node tools/sinh-gioi-thieu.mjs --site <thư mục>     -> dựng site (xoá sạch thư mục đích trước)
// node tools/sinh-gioi-thieu.mjs --lay-anh [--chi id] -> chép ảnh app + logo + og-image từ repo game về trang/<id>/
// node tools/sinh-gioi-thieu.mjs --check-anh          -> báo trang/<id>/ thiếu hoặc thừa ảnh so với danh-muc.json, thoát 1 nếu lệch
// node tools/sinh-gioi-thieu.mjs --in id              -> in HTML trang một game ra stdout (xem thử)
//
// Ảnh app: <repo>/app/tool/anh/<tep>.png (sinh bằng `cd app && flutter test --update-goldens tool/chup_anh_test.dart`),
// --lay-anh thu về WebP 540x1170 bằng Python Pillow (`python3 -I`).
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const GOC = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const DM = JSON.parse(readFileSync(join(GOC, 'danh-muc.json'), 'utf8'))
const THU_MUC_ORG = resolve(GOC, '..')
const SITE = DM.site
const TRANG = join(GOC, 'trang')

const thoat = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// URL gốc trang của một game trên site chung (không có '/' cuối).
export function mienCua (g) {
  return `https://${SITE.mien}/${g.id}`
}

export function sinhTrang (g) {
  const a = g.app
  const url = mienCua(g) + '/'
  const ten = thoat(g.ten)
  const moTa = thoat(g.mo_ta)
  const daPhatHanh = a.trang_thai === 'da-phat-hanh'
  const nut = []
  if (daPhatHanh && a.play_url) nut.push(`<a class="gt-nut" href="${thoat(a.play_url)}" rel="noopener">Tải trên Google Play</a>`)
  if (daPhatHanh && a.apk_url) nut.push(`<a class="gt-nut gt-nut--phu" href="${thoat(a.apk_url)}" rel="noopener">Tải tệp APK</a>`)
  if (!daPhatHanh) nut.push('<span class="gt-sap">Bản Android sắp ra mắt</span>')
  if (a.windows_url) nut.push(`<a class="gt-nut gt-nut--phu" href="${thoat(a.windows_url)}" rel="noopener">Tải bản Windows</a>`)
  const ghiChu = daPhatHanh
    ? `Android ${thoat(a.android_toi_thieu)} trở lên · phiên bản ${thoat(a.phien_ban)}`
    : 'Trò chơi chuyển sang app cài đặt gọn nhẹ, mượt và chơi không cần mạng. Bản chơi trên trình duyệt đã ngừng.'
  const anh = (a.anh || []).map((x, i) => `        <li>
          <figure>
            <img src="./anh/${thoat(x.tep)}" alt="${thoat(x.mo_ta)}" width="540" height="1170" loading="${i < 2 ? 'eager' : 'lazy'}" decoding="async" />
            <figcaption>${thoat(x.mo_ta)}</figcaption>
          </figure>
        </li>`).join('\n')
  const tinhNang = (a.tinh_nang || []).map(([t, m]) => `        <li>
          <h3>${thoat(t)}</h3>
          <p>${thoat(m)}</p>
        </li>`).join('\n')
  const nenTang = (g.nen_tang || ['android']).map(n => ({ android: `Android ${a.android_toi_thieu}+`, windows: 'Windows 10/11' })[n] || n).join(' · ')
  const ld = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: g.ten,
    description: g.mo_ta,
    applicationCategory: 'GameApplication',
    operatingSystem: nenTang,
    inLanguage: 'vi',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'VND' },
    publisher: { '@type': 'Organization', name: 'TsuMIND' },
    url
  }).replace(/</g, '\\u003c')
  return `<!doctype html>
<html lang="vi" data-theme="light">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <!-- TỆP SINH bởi TsuGameLabs/tsumind-game-kit tools/sinh-gioi-thieu.mjs từ danh-muc.json (ADR-0003). -->
  <title>${ten} | TsuMIND</title>
  <meta name="description" content="${moTa}" />
  <meta name="theme-color" content="${thoat(a.mau)}" />
  <link rel="canonical" href="${url}" />
  <meta property="og:site_name" content="TsuMIND" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${ten}" />
  <meta property="og:description" content="${moTa}" />
  <meta property="og:image" content="${mienCua(g)}/og-image.png" />
  <meta property="og:url" content="${url}" />
  <meta property="og:locale" content="vi_VN" />
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="icon" href="../favicon.ico" sizes="any" />
  <link rel="icon" type="image/png" sizes="96x96" href="../favicon-96x96.png" />
  <link rel="apple-touch-icon" href="../apple-touch-icon.png" />
  <link rel="manifest" href="../site.webmanifest" />
  <link rel="stylesheet" href="../shared/tokens.css" />
  <link rel="stylesheet" href="../shared/tsumind-chan-trang.css" />
  <link rel="stylesheet" href="../shared/gioi-thieu.css" />
  <script defer src="../shared/tsumind-chan-trang.js"></script>
  <script type="application/ld+json">${ld}</script>
</head>
<body data-platform="web">
  <main class="gt">
    <header class="gt-dau">
      <img class="gt-logo" src="./logo.png" alt="" width="128" height="128" />
      <div>
        <p class="gt-ve"><a href="../">← Mọi trò chơi TsuMIND</a></p>
        <p class="gt-the-loai">${thoat(g.the_loai)} · TsuGameLabs</p>
        <h1>${ten}</h1>
        <p class="gt-mo-ta">${moTa}</p>
        <div class="gt-tai">
          ${nut.join('\n          ')}
          <p class="gt-ghi-chu">${ghiChu}</p>
        </div>
      </div>
    </header>
${anh ? `
    <section class="gt-anh" aria-label="Ảnh chụp app">
      <h2>Ảnh chụp app</h2>
      <ul>
${anh}
      </ul>
    </section>
` : ''}
    <section class="gt-tinh-nang">
      <h2>Có gì trong app</h2>
      <ul>
${tinhNang}
      </ul>
    </section>

    <div class="gt-thong-tin">
      <section>
        <h2>Thông tin</h2>
        <dl>
          <dt>Nền tảng</dt><dd>${thoat(nenTang)}</dd>
          <dt>Dung lượng tải</dt><dd>khoảng ${thoat(a.dung_luong || '8 MB')}</dd>
          <dt>Giá</dt><dd>Miễn phí, không quảng cáo</dd>
          <dt>Mạng</dt><dd>Không cần - chơi hoàn toàn ngoại tuyến</dd>
          <dt>Ngôn ngữ</dt><dd>Tiếng Việt</dd>
        </dl>
      </section>
      <section>
        <h2>Quyền riêng tư</h2>
        <p>App không xin quyền truy cập mạng, không có tài khoản, không quảng cáo và không thu thập dữ liệu cá nhân.</p>
        <p>Điểm, kỷ lục và cài đặt chỉ lưu trên máy của bạn; gỡ app là xoá hết.</p>
      </section>
    </div>
  </main>
</body>
</html>
`
}

// Trang danh mục "/": một thẻ cho mỗi game có app.
export function sinhDanhMuc () {
  const url = `https://${SITE.mien}/`
  const the = DM.games.filter(g => g.app).map(g => `        <li>
          <a class="gt-the" href="./${thoat(g.id)}/">
            <img src="./${thoat(g.id)}/logo.png" alt="" width="96" height="96" />
            <span class="gt-the-ten">${thoat(g.ten)}</span>
            <span class="gt-the-loai">${thoat(g.the_loai)}</span>
            <span class="gt-the-mo-ta">${thoat(g.mo_ta)}</span>
            <span class="gt-the-nen-tang">${thoat((g.nen_tang || []).map(n => ({ android: 'Android', windows: 'Windows', web: 'Web' })[n] || n).join(' · '))}</span>
          </a>
        </li>`).join('\n')
  const moTa = thoat(SITE.mo_ta)
  return `<!doctype html>
<html lang="vi" data-theme="light">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <!-- TỆP SINH bởi TsuGameLabs/tsumind-game-kit tools/sinh-gioi-thieu.mjs từ danh-muc.json (ADR-0003). -->
  <title>${thoat(SITE.ten)} | TsuMIND</title>
  <meta name="description" content="${moTa}" />
  <meta name="theme-color" content="#1F4E8C" />
  <link rel="canonical" href="${url}" />
  <meta property="og:site_name" content="TsuMIND" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${thoat(SITE.ten)}" />
  <meta property="og:description" content="${moTa}" />
  <meta property="og:image" content="${url}og-image.png" />
  <meta property="og:url" content="${url}" />
  <meta property="og:locale" content="vi_VN" />
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="icon" href="./favicon.ico" sizes="any" />
  <link rel="icon" type="image/png" sizes="96x96" href="./favicon-96x96.png" />
  <link rel="apple-touch-icon" href="./apple-touch-icon.png" />
  <link rel="manifest" href="./site.webmanifest" />
  <link rel="stylesheet" href="./shared/tokens.css" />
  <link rel="stylesheet" href="./shared/tsumind-chan-trang.css" />
  <link rel="stylesheet" href="./shared/gioi-thieu.css" />
  <script defer src="./shared/tsumind-chan-trang.js"></script>
</head>
<body data-platform="web">
  <main class="gt">
    <header class="gt-dau gt-dau--danh-muc">
      <div>
        <p class="gt-the-loai">TsuGameLabs · TsuMIND</p>
        <h1>${thoat(SITE.ten)}</h1>
        <p class="gt-mo-ta">${moTa}</p>
      </div>
    </header>
    <section class="gt-danh-muc" aria-label="Danh sách trò chơi">
      <ul>
${the}
      </ul>
    </section>
  </main>
</body>
</html>
`
}

const TAI_SAN_GOC = ['favicon.ico', 'favicon-96x96.png', 'apple-touch-icon.png', 'android-chrome-192x192.png', 'android-chrome-512x512.png',
  'android-chrome-maskable-192x192.png', 'android-chrome-maskable-512x512.png']

// Dựng toàn site vào `dich`. Trả về danh sách lỗi (thiếu tài sản).
export function dungSite (dich) {
  const loi = []
  rmSync(dich, { recursive: true, force: true })
  mkdirSync(join(dich, 'shared'), { recursive: true })
  for (const t of ['tokens.css', 'tsumind-chan-trang.css', 'tsumind-chan-trang.js', 'gioi-thieu.css', 'tsumind-symbol-64.webp', 'tsumind-symbol-128.webp']) {
    cpSync(join(GOC, 'khung/web/shared', t), join(dich, 'shared', t))
  }
  for (const t of [...TAI_SAN_GOC, 'og-image.png', '_headers', 'site.webmanifest']) {
    const nguon = join(TRANG, '_chung', t)
    if (existsSync(nguon)) cpSync(nguon, join(dich, t))
    else loi.push(`trang/_chung/${t}: thiếu`)
  }
  writeFileSync(join(dich, 'index.html'), sinhDanhMuc())
  for (const g of DM.games.filter(x => x.app)) {
    const nguon = join(TRANG, g.id)
    for (const t of ['logo.png', 'og-image.png', ...(g.app.anh || []).map(x => `anh/${x.tep}`)]) {
      if (!existsSync(join(nguon, t))) loi.push(`trang/${g.id}/${t}: thiếu (node tools/sinh-gioi-thieu.mjs --lay-anh --chi ${g.id})`)
    }
    mkdirSync(join(dich, g.id), { recursive: true })
    if (existsSync(nguon)) cpSync(nguon, join(dich, g.id), { recursive: true })
    writeFileSync(join(dich, g.id, 'index.html'), sinhTrang(g))
  }
  return loi
}

// Chép ảnh app (PNG -> WebP 540x1170), logo 512 và og-image từ repo game về trang/<id>/.
function layAnh (g) {
  const repo = join(THU_MUC_ORG, g.thu_muc)
  const dich = join(TRANG, g.id)
  mkdirSync(join(dich, 'anh'), { recursive: true })
  const nguonAnh = join(repo, 'app/tool/anh')
  for (const x of g.app.anh || []) {
    const png = join(nguonAnh, x.tep.replace(/\.webp$/, '.png'))
    if (!existsSync(png)) { console.log(`${g.id}: thiếu ${png} - chạy chup_anh_test.dart ở app/ của repo đó`); continue }
    execFileSync('python3', ['-I', '-c', 'import sys\nfrom PIL import Image\nImage.open(sys.argv[1]).convert("RGB").resize((540,1170),Image.LANCZOS).save(sys.argv[2],"WEBP",quality=80,method=6)', png, join(dich, 'anh', x.tep)])
  }
  // Logo + og-image: repo còn web/ ⇒ web/; spa-vite ⇒ client/public/. Repo đã gỡ web/ (ADR-0003 mục 4.4) mà không còn nguồn nào ⇒
  // giữ bản đã có ở trang/<id>/ và BÁO (không lặng lẽ bỏ qua); chưa có bản nào ⇒ lỗi, thoát 1.
  const tim = t => ['web', 'client/public'].map(d => join(repo, d, t)).find(f => existsSync(f))
  const tai = [
    ['android-chrome-512x512.png', 'logo.png', (nguon, dichTep) => execFileSync('python3', ['-I', '-c', 'import sys\nfrom PIL import Image\nImage.open(sys.argv[1]).convert("RGBA").resize((256,256),Image.LANCZOS).save(sys.argv[2],optimize=True)', nguon, dichTep])],
    ['og-image.png', 'og-image.png', (nguon, dichTep) => cpSync(nguon, dichTep)]
  ]
  for (const [tenNguon, tenDich, chep] of tai) {
    const nguon = tim(tenNguon)
    const dichTep = join(dich, tenDich)
    // Logo hiển thị 128 px: thu về 256 px (đủ cho màn mật độ cao), nhẹ hơn ~5 lần bản 512.
    if (nguon) chep(nguon, dichTep)
    else if (existsSync(dichTep)) console.warn(`${g.id}: không thấy ${tenNguon} ở web/ hay client/public/ của repo - GIỮ trang/${g.id}/${tenDich} đã có`)
    else { console.error(`${g.id}: thiếu ${tenNguon} (web/ hoặc client/public/ của repo) và chưa có trang/${g.id}/${tenDich}`); process.exitCode = 1 }
  }
  console.log(`${g.id}: đã lấy ảnh về trang/${g.id}/`)
}

function main () {
  const thamSo = process.argv.slice(2)
  const lay = (ten) => { const i = thamSo.indexOf(ten); return i >= 0 ? thamSo[i + 1] : null }
  if (lay('--in')) {
    const g = DM.games.find(x => x.id === lay('--in'))
    if (!g?.app) { console.error('không có game hoặc thiếu trường app'); process.exit(2) }
    process.stdout.write(sinhTrang(g))
    return
  }
  if (lay('--site')) {
    const loi = dungSite(resolve(lay('--site')))
    for (const l of loi) console.error('THIẾU ' + l)
    if (loi.length) process.exit(1)
    console.log(`sinh-gioi-thieu: đã dựng site ${SITE.mien} vào ${lay('--site')}`)
    return
  }
  if (thamSo.includes('--lay-anh')) {
    for (const g of DM.games.filter(x => x.app && (!lay('--chi') || x.id === lay('--chi')))) layAnh(g)
    return
  }
  if (thamSo.includes('--check-anh')) {
    let lech = 0
    for (const g of DM.games.filter(x => x.app)) {
      for (const x of g.app.anh || []) if (!existsSync(join(TRANG, g.id, 'anh', x.tep))) { console.log(`${g.id}: thiếu trang/${g.id}/anh/${x.tep}`); lech++ }
      const thua = existsSync(join(TRANG, g.id, 'anh')) ? readdirSync(join(TRANG, g.id, 'anh')).filter(t => !(g.app.anh || []).some(x => x.tep === t)) : []
      for (const t of thua) { console.log(`${g.id}: ảnh thừa trang/${g.id}/anh/${t} (không có trong danh-muc.json)`); lech++ }
    }
    if (lech) process.exit(1)
    console.log('sinh-gioi-thieu: ảnh khớp danh-muc.json')
    return
  }
  console.error('Dùng: --site <thư mục> | --lay-anh [--chi id] | --check-anh | --in id')
  process.exit(2)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main()
