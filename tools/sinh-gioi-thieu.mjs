#!/usr/bin/env node
// Sinh trang giới thiệu app (web/index.html) cho mọi game có trường "app" trong danh-muc.json (ADR-0002 Phase G2).
// Trang chỉ HTML + CSS (shared/gioi-thieu.css), không mã chơi, đạt cổng kiem-tra của khung (head TsuMIND, không nội tuyến).
//
// node tools/sinh-gioi-thieu.mjs --check            -> báo repo có web/index.html lệch bản sinh, thoát 1 nếu lệch
// node tools/sinh-gioi-thieu.mjs --apply [--chi id] -> ghi web/index.html (rồi commit ở từng repo)
// node tools/sinh-gioi-thieu.mjs --in id            -> in HTML ra stdout (xem thử)
//
// Ảnh chụp: <repo>/web/anh/<tep> (danh-muc app.anh), sinh từ app bằng `flutter test --update-goldens tool/chup_anh_test.dart`.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const GOC = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const DM = JSON.parse(readFileSync(join(GOC, 'danh-muc.json'), 'utf8'))
const THU_MUC_ORG = resolve(GOC, '..')

const thoat = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export function mienCua (g) {
  return `https://${g.nhan_mien}.${g.mien || DM.mien.hien_hanh}`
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
  <!-- TỆP SINH bởi TsuGameLabs/tsumind-game-kit tools/sinh-gioi-thieu.mjs từ danh-muc.json - sửa ở game-kit rồi sinh lại. -->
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
  <link rel="icon" href="./favicon.ico" sizes="any" />
  <link rel="icon" type="image/png" sizes="96x96" href="./favicon-96x96.png" />
  <link rel="apple-touch-icon" href="./apple-touch-icon.png" />
  <link rel="manifest" href="./site.webmanifest" />
  <link rel="stylesheet" href="./shared/tokens.css" />
  <link rel="stylesheet" href="./shared/tsumind-chan-trang.css" />
  <link rel="stylesheet" href="./shared/gioi-thieu.css" />
  <script defer src="./shared/tsumind-chan-trang.js"></script>
  <script type="application/ld+json">${ld}</script>
</head>
<body data-platform="web">
  <main class="gt">
    <header class="gt-dau">
      <img class="gt-logo" src="./android-chrome-512x512.png" alt="" width="128" height="128" />
      <div>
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

function main () {
  const thamSo = process.argv.slice(2)
  const iIn = thamSo.indexOf('--in')
  if (iIn >= 0) {
    const g = DM.games.find(x => x.id === thamSo[iIn + 1])
    if (!g?.app) { console.error('không có game hoặc thiếu trường app'); process.exit(2) }
    process.stdout.write(sinhTrang(g))
    return
  }
  const ghi = thamSo.includes('--apply')
  const iChi = thamSo.indexOf('--chi')
  const chi = iChi >= 0 ? thamSo[iChi + 1] : null
  let lech = 0
  for (const g of DM.games) {
    if (!g.app || (chi && g.id !== chi)) continue
    const repo = join(THU_MUC_ORG, g.thu_muc)
    if (!existsSync(join(repo, 'web'))) { console.log(`bỏ qua ${g.id}: chưa clone ${repo}`); continue }
    for (const x of g.app.anh || []) {
      if (!existsSync(join(repo, 'web', 'anh', x.tep))) { console.log(`${g.id}: THIẾU ảnh web/anh/${x.tep}`); lech++ }
    }
    const dich = join(repo, 'web', 'index.html')
    const moi = sinhTrang(g)
    const cu = existsSync(dich) ? readFileSync(dich, 'utf8') : ''
    if (cu === moi) continue
    if (ghi) { writeFileSync(dich, moi); console.log(`${g.id}: đã ghi web/index.html`) } else { console.log(`${g.id}: web/index.html lệch bản sinh`); lech++ }
  }
  if (!ghi && lech) process.exit(1)
  console.log(`sinh-gioi-thieu: ${ghi ? 'xong' : 'khớp'}`)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main()
