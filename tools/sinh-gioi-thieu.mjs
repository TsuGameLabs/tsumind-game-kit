#!/usr/bin/env node
// Dựng site trang giới thiệu trò chơi https://game.tsumind.com (ADR-0003): danh mục ở "/" + trang mỗi game ở "/<id>/",
// sinh từ danh-muc.json (game có trường "app"). Không mã chơi; JS chỉ có chân trang TsuMIND dùng chung,
// giao-dien.js (Sáng / Tối / Hệ thống) và chon-apk.js (chọn APK theo thiết bị).
//
// node tools/sinh-gioi-thieu.mjs --site <thư mục> [--apk <thư mục>] -> dựng site (xoá sạch thư mục đích trước); --apk chép tệp cài đã
//                                                        tải bằng tools/tai-apk.mjs --tai vào /tai/ (bắt buộc khi triển khai)
// node tools/sinh-gioi-thieu.mjs --lay-anh [--chi id] [--nguon <thư mục>] -> chép ảnh app + logo + og-image về trang/<id>/; bỏ ảnh
//                                                        không còn trong danh-muc.json
// node tools/sinh-gioi-thieu.mjs --check-anh          -> báo trang/<id>/ thiếu hoặc thừa ảnh so với danh-muc.json, thoát 1 nếu lệch
// node tools/sinh-gioi-thieu.mjs --in id              -> in HTML trang một game ra stdout (xem thử)
//
// Ảnh app: <repo>/app/tool/anh/<tep>.png (sinh bằng `cd app && flutter test --update-goldens tool/chup_anh_test.dart`),
// hoặc ảnh chụp màn hình thật <thư mục>/<id>/<tep>.png khi có --nguon. --lay-anh thu về WebP đúng khổ (app.huong, app.windows.anh) bằng Python Pillow (`python3 -I`).
import { appendFileSync, cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { KIEU_APK, dsTep, saiLech } from './tai-apk.mjs'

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

// Khổ ảnh chụp: điện thoại dọc (mặc định), điện thoại 'ngang' (app.huong), cửa sổ máy tính 'cua-so' (app.windows.anh).
const KHO = { doc: [540, 1170], ngang: [1170, 540], 'cua-so': [1200, 800] }
const boAnh = a => [
  { huong: a.huong ?? 'doc', anh: a.anh || [], ten: a.windows?.anh ? 'Ảnh chụp trên Android' : 'Ảnh chụp app' },
  { huong: 'cua-so', anh: a.windows?.anh || [], ten: 'Ảnh chụp trên Windows' }
].filter(b => b.anh.length)
const tepAnh = a => boAnh(a).flatMap(b => b.anh.map(x => ({ ...x, kho: KHO[b.huong] })))

const mb = byte => (byte / 1e6).toFixed(1).replace('.', ',') + ' MB'

// Khối tải APK. HTML tự đủ khi không có JavaScript (bản 64-bit + liên kết bản 32-bit); shared/chon-apk.js đổi theo thiết bị.
function khoiTai (g) {
  const a = g.app
  const tep = abi => {
    const t = a.apk.find(x => x.abi === abi)
    if (!t) throw new Error(`${g.id}: danh-muc.json thiếu APK ${abi}`)
    return { ...t, url: `/tai/${t.tep}` }
  }
  const t64 = tep('arm64-v8a')
  const t32 = tep('armeabi-v7a')
  const toiThieu = thoat(a.android_toi_thieu)
  const diaChi = `${SITE.mien}/${g.id}`
  return `<div class="gt-tai" data-tai-app data-android-toi-thieu="${toiThieu}" data-dia-chi="${diaChi}"${a.windows ? ` data-windows="${a.windows.tep ? 'da-co' : 'sap-co'}"` : ''} data-tep-64="${thoat(t64.url)}" data-mb-64="${mb(t64.byte)}" data-tep-32="${thoat(t32.url)}" data-mb-32="${mb(t32.byte)}">
          <a class="gt-nut" data-tai="chinh" href="${thoat(t64.url)}" download>Tải tệp APK</a>
          <p class="gt-ghi-chu">Android ${toiThieu} trở lên · phiên bản ${thoat(a.phien_ban)} · <span data-tai="mb">${mb(t64.byte)}</span></p>
          <p class="gt-tin" data-tai="tin" role="status" hidden></p>
          <p class="gt-tai-khac" data-tai="khac">Máy báo không cài được? <a href="${thoat(t32.url)}" download>Tải bản cho máy đời cũ, 32-bit (${mb(t32.byte)})</a></p>
          <p class="gt-tai-khac" data-tai="chep" hidden>Muốn chép tệp sang máy Android? <a href="${thoat(t64.url)}" download>Tải bản 64-bit (${mb(t64.byte)})</a> · <a href="${thoat(t32.url)}" download>Tải bản 32-bit (${mb(t32.byte)})</a></p>
        </div>`
}

function huongDanCai (g) {
  return `
    <section class="gt-cai" id="cach-cai">
      <h2>Cách cài trên máy Android</h2>
      <ol>
        <li>Bấm <strong>Tải tệp APK</strong>. Nếu trình duyệt hỏi có giữ tệp không, chọn tiếp tục tải.</li>
        <li>Mở tệp vừa tải từ thông báo, hoặc trong mục <strong>Tệp đã tải xuống</strong>.</li>
        <li>Nếu máy hỏi quyền cài ứng dụng từ nguồn này, bật quyền cho trình duyệt rồi quay lại.</li>
        <li>Bấm <strong>Cài đặt</strong>. Cài xong có thể tắt lại quyền ở bước 3.</li>
      </ol>
      <details>
        <summary>Máy báo không cài được</summary>
        <ul>
          <li>Báo ứng dụng không tương thích: thử tệp còn lại ở dòng dưới nút tải.</li>
          <li>Báo gói bị lỗi hoặc không phân tích được: tệp tải chưa xong, hãy xoá và tải lại.</li>
          <li>Bấm nút mà không tải: mở trang này bằng Chrome hoặc trình duyệt của máy, không mở trong ứng dụng nhắn tin.</li>
          <li>Kiểm tra máy còn đủ bộ nhớ trống và chạy Android ${thoat(g.app.android_toi_thieu)} trở lên.</li>
        </ul>
      </details>
      <details>
        <summary>Kiểm tra tệp (SHA-256)</summary>
        <ul>
${g.app.apk.map(t => `          <li>${thoat(t.tep)}<br /><code>${thoat(t.sha256)}</code></li>`).join('\n')}
        </ul>
      </details>
    </section>
`
}

// Khối tải và hướng dẫn cài bản Windows (ADR-0004, ADR-0005). Bộ cài chưa có chữ ký Authenticode nên nói thẳng cảnh báo SmartScreen
// (DISTRIBUTION_TRUST 1.1); không hướng dẫn tắt lớp bảo vệ nào của Windows.
const WINDOWS_TOI_THIEU = 'Windows 10 hoặc 11, 64-bit'

function khoiTaiWindows (g) {
  const [t] = g.app.windows.tep
  return `<div class="gt-tai">
          <a class="gt-nut" href="/tai/${thoat(t.tep)}" download>Tải bản cài cho Windows</a>
          <p class="gt-ghi-chu">${WINDOWS_TOI_THIEU} · phiên bản ${thoat(g.app.windows.phien_ban)} · ${mb(t.byte)}</p>
        </div>`
}

function huongDanCaiWindows (g) {
  const [t] = g.app.windows.tep
  return `
    <section class="gt-cai" id="cach-cai-windows">
      <h2>Cách cài trên Windows</h2>
      <ol>
        <li>Bấm <strong>Tải bản cài cho Windows</strong>.</li>
        <li>Mở tệp vừa tải trong thư mục <strong>Tải xuống</strong> rồi làm theo hướng dẫn. Không cần quyền quản trị.</li>
        <li>Mở ${thoat(g.ten)} từ menu Start.</li>
      </ol>
      <details>
        <summary>Windows hiện cảnh báo khi mở tệp</summary>
        <p>Bộ cài chưa có chữ ký số của nhà phát hành nên Windows SmartScreen có thể báo ứng dụng không xác định. Chỉ mở tệp tải từ
          ${SITE.mien} và có mã SHA-256 trùng với mã ở mục dưới; mã khác thì xoá tệp, đừng mở.</p>
      </details>
      <details>
        <summary>Kiểm tra tệp (SHA-256)</summary>
        <p>Mở PowerShell ở thư mục chứa tệp, chạy <code>Get-FileHash ${thoat(t.tep)}</code> rồi so với mã này:</p>
        <p><code>${thoat(t.sha256)}</code></p>
      </details>
      <details>
        <summary>Gỡ cài đặt</summary>
        <p>Vào Cài đặt của Windows, mục Ứng dụng, chọn ${thoat(g.ten)} rồi Gỡ cài đặt. Tiến độ luyện tập được giữ lại cho lần cài sau;
          muốn xoá thì vào Cài đặt trong ứng dụng, chọn Xoá tiến độ và kỷ lục trước khi gỡ.</p>
      </details>
    </section>
`
}

export function sinhTrang (g) {
  const a = g.app
  const url = mienCua(g) + '/'
  const ten = thoat(g.ten)
  const moTa = thoat(g.mo_ta)
  const daPhatHanh = a.trang_thai === 'da-phat-hanh'
  const coWin = a.windows?.trang_thai === 'da-phat-hanh' && a.windows.tep?.length > 0
  const nut = []
  if (daPhatHanh && a.play_url) nut.push(`<a class="gt-nut" href="${thoat(a.play_url)}" rel="noopener">Tải trên Google Play</a>`)
  const coApk = daPhatHanh && a.apk?.length > 0
  if (!daPhatHanh) nut.push(`<span class="gt-sap">Bản Android sắp ra mắt</span>`)
  const ghiChu = daPhatHanh
    ? `Android ${thoat(a.android_toi_thieu)} trở lên · phiên bản ${thoat(a.phien_ban)}`
    : `App cài đặt cho Android ${thoat(a.android_toi_thieu)} trở lên, chơi không cần mạng. Nút tải sẽ có ở đây khi bản đầu tiên phát hành.`
  const anh = boAnh(a).map((b, k) => `
    <section class="gt-anh${{ ngang: ' gt-anh--ngang', 'cua-so': ' gt-anh--ngang gt-anh--cua-so' }[b.huong] ?? ''}" aria-label="${b.ten}">
      <h2>${b.ten}</h2>
      <ul>
${b.anh.map((x, i) => `        <li>
          <figure>
            <img src="./anh/${thoat(x.tep)}" alt="${thoat(x.mo_ta)}" width="${KHO[b.huong][0]}" height="${KHO[b.huong][1]}" loading="${k === 0 && i < 2 ? 'eager' : 'lazy'}" decoding="async" />
            <figcaption>${thoat(x.mo_ta)}</figcaption>
          </figure>
        </li>`).join('\n')}
      </ul>
    </section>
`).join('')
  const tinhNang = (a.tinh_nang || []).map(([t, m]) => `        <li>
          <h3>${thoat(t)}</h3>
          <p>${thoat(m)}</p>
        </li>`).join('\n')
  const nenTang = (g.nen_tang || ['android']).map(n => ({ android: `Android ${a.android_toi_thieu}+`, windows: 'Windows 10/11' })[n] ?? n).filter(Boolean).join(' · ')
  const ld = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: g.ten,
    description: g.mo_ta,
    applicationCategory: 'GameApplication',
    operatingSystem: nenTang,
    inLanguage: 'vi',
    publisher: { '@type': 'Organization', name: 'TsuMIND' },
    ...(coApk && { softwareVersion: a.phien_ban, fileSize: mb(a.apk[0].byte), downloadUrl: `https://${SITE.mien}/tai/${a.apk[0].tep}` }),
    url
  }).replace(/</g, '\\u003c')
  return `<!doctype html>
<html lang="vi" data-theme="dark">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <!-- TỆP SINH từ danh-muc.json - sửa ở bộ sinh, không sửa tệp này. -->
  <title>${ten} | TsuMIND</title>
  <meta name="description" content="${moTa}" />
  <meta name="theme-color" content="#0A0A0A" />
  <script src="../shared/giao-dien.js"></script>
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
  <link rel="stylesheet" href="../shared/site.css" />
  <script defer src="../shared/tsumind-chan-trang.js"></script>${coApk || coWin ? `
  <link rel="stylesheet" href="../shared/chon-apk.css" />` : ''}${coApk ? `
  <script defer src="../shared/chon-apk.js"></script>` : ''}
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
${nut.length || !coApk ? `        <div class="gt-tai">
          ${nut.join('\n          ')}${coApk ? '' : `
          <p class="gt-ghi-chu">${ghiChu}</p>`}
        </div>
` : ''}${coApk ? `        ${khoiTai(g)}
` : ''}${coWin ? `        ${khoiTaiWindows(g)}
` : a.windows ? `        <div class="gt-tai">
          <span class="gt-sap">Bản Windows sắp ra mắt</span>
          <p class="gt-ghi-chu">Phần mềm cài đặt cho ${WINDOWS_TOI_THIEU}, chạy không cần mạng.</p>
        </div>
` : ''}      </div>
    </header>
${coApk ? huongDanCai(g) : ''}${coWin ? huongDanCaiWindows(g) : ''}${anh}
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
${coApk ? `          <dt>Dung lượng tải</dt><dd>${a.apk.map(t => mb(t.byte)).join(' hoặc ')}, tuỳ máy</dd>\n` : ''}${coWin ? `          <dt>Dung lượng bản Windows</dt><dd>${mb(a.windows.tep[0].byte)}</dd>\n` : ''}          <dt>Mạng</dt><dd>${thoat(a.mang || 'Chơi không cần mạng; chỉ dùng mạng để kiểm tra và tải bản cập nhật')}</dd>
          <dt>Ngôn ngữ</dt><dd>Tiếng Việt</dd>
        </dl>
      </section>
      <section>
        <h2>Quyền riêng tư</h2>
        <p>${thoat(a.rieng_tu || 'App chỉ kết nối tsumind.com và game.tsumind.com để kiểm tra và tải bản cập nhật.')}</p>
        <p>Điểm, kỷ lục và cài đặt chỉ lưu trên máy của bạn; ${a.windows ? 'gỡ app Android là xoá hết, gỡ bản Windows vẫn giữ lại (xoá được trong Cài đặt của ứng dụng)' : 'gỡ app là xoá hết'}.</p>${a.trang_rieng_tu ? `
        <p><a href="./quyen-rieng-tu/">Xem đầy đủ quyền riêng tư</a></p>` : ''}
      </section>
    </div>
  </main>
</body>
</html>
`
}

// Trang quyền riêng tư của một game ở "/<id>/quyen-rieng-tu/" (app.trang_rieng_tu = ngày cập nhật DD/MM/YYYY). Cửa hàng và màn xin quyền
// của Google trỏ tới đây, nên chỉ ghi điều app thật sự làm; đổi app thì đổi trang trước. app.dang_nhap_google: có lối đăng nhập (ADR-0072).
export function sinhRiengTu (g) {
  const a = g.app
  const ten = thoat(g.ten)
  const url = `${mienCua(g)}/quyen-rieng-tu/`
  const moTa = `${ten} lưu gì trên máy, gửi gì qua mạng và cách xoá dữ liệu của bạn.`
  const google = a.dang_nhap_google
    ? `
      <section>
        <h2>Khi bạn đăng nhập bằng Google</h2>
        <p>Phần này áp dụng cho phiên bản có nút <strong>Đăng nhập bằng Google</strong>. Việc đăng nhập là tuỳ chọn, chơi với tư cách khách vẫn đủ tính năng.</p>
        <ul>
          <li><strong>Quyền xin:</strong> chỉ quyền đọc và ghi thư mục riêng của ứng dụng trong Google Drive của bạn (<code>drive.appdata</code>).
            App không xem được tệp khác trong Drive và không xin tên, email hay ảnh đại diện.</li>
          <li><strong>Gửi đi:</strong> tiến độ và kỷ lục của trò chơi này, kèm một mã ngẫu nhiên để không trộn dữ liệu giữa các tài khoản.
            App gửi thẳng tới Google Drive của bạn. TsuMIND không nhận và không xem được bản sao này.</li>
          <li><strong>Mục đích:</strong> giữ tiến độ khi bạn đổi máy hoặc cài lại trò chơi. Dữ liệu này không được bán, không chuyển cho bên khác,
            không dùng để quảng cáo.</li>
          <li><strong>Thời gian lưu:</strong> tới khi bạn xoá.</li>
        </ul>
        <p>${ten} dùng thông tin nhận từ API của Google đúng theo
          <a href="https://developers.google.com/terms/api-services-user-data-policy" rel="noopener">Chính sách dữ liệu người dùng của Dịch vụ API Google</a>,
          gồm cả các yêu cầu về Sử dụng có giới hạn.</p>
      </section>
      <section>
        <h2>Xoá bản sao lưu và ngắt kết nối Google</h2>
        <p>Mở Cài đặt của trò chơi, mục <strong>Tài khoản và dữ liệu</strong>:</p>
        <ul>
          <li><strong>Xoá bản sao lưu trên Drive</strong> xoá bản sao của trò chơi này và ngừng sao lưu.</li>
          <li><strong>Ngắt kết nối Google</strong> thu hồi quyền đã cấp cho trò chơi.</li>
          <li><strong>Đăng xuất</strong> ngừng sao lưu, bản trên Drive vẫn còn.</li>
        </ul>
        <p>Đã gỡ trò chơi? Mở Google Drive trên máy tính, vào Cài đặt, mục Quản lý ứng dụng, tìm trò chơi rồi xoá dữ liệu ứng dụng ẩn và ngắt kết nối.</p>
      </section>`
    : ''
  return `<!doctype html>
<html lang="vi" data-theme="dark">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <!-- TỆP SINH từ danh-muc.json - sửa ở bộ sinh, không sửa tệp này. -->
  <title>Quyền riêng tư của ${ten} | TsuMIND</title>
  <meta name="description" content="${moTa}" />
  <meta name="theme-color" content="#0A0A0A" />
  <script src="../../shared/giao-dien.js"></script>
  <link rel="canonical" href="${url}" />
  <meta property="og:site_name" content="TsuMIND" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="Quyền riêng tư của ${ten}" />
  <meta property="og:description" content="${moTa}" />
  <meta property="og:image" content="${mienCua(g)}/og-image.png" />
  <meta property="og:url" content="${url}" />
  <meta property="og:locale" content="vi_VN" />
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="icon" href="../../favicon.ico" sizes="any" />
  <link rel="icon" type="image/png" sizes="96x96" href="../../favicon-96x96.png" />
  <link rel="apple-touch-icon" href="../../apple-touch-icon.png" />
  <link rel="manifest" href="../../site.webmanifest" />
  <link rel="stylesheet" href="../../shared/tokens.css" />
  <link rel="stylesheet" href="../../shared/tsumind-chan-trang.css" />
  <link rel="stylesheet" href="../../shared/gioi-thieu.css" />
  <link rel="stylesheet" href="../../shared/site.css" />
  <script defer src="../../shared/tsumind-chan-trang.js"></script>
</head>
<body data-platform="web">
  <main class="gt">
    <header class="gt-dau gt-dau--danh-muc">
      <div>
        <p class="gt-ve"><a href="../">← ${ten}</a></p>
        <h1>Quyền riêng tư của ${ten}</h1>
        <p class="gt-mo-ta">Cập nhật ngày ${thoat(a.trang_rieng_tu)}</p>
      </div>
    </header>
    <div class="gt-van-ban">
      <section>
        <h2>Dữ liệu trên máy của bạn</h2>
        <p>Tiến độ, kỷ lục và cài đặt nằm trong vùng lưu riêng của app trên máy. App không gửi chúng cho TsuMIND. Ảnh kết quả chỉ rời máy khi bạn tự bấm chia sẻ.</p>
        <p>Muốn xoá thì gỡ app, hoặc vào cài đặt Android, mục Ứng dụng, chọn ${ten} rồi xoá dữ liệu.</p>
      </section>
      <section>
        <h2>Kết nối mạng</h2>
        <p>App kết nối <code>tsumind.com</code> và <code>game.tsumind.com</code> để kiểm tra và tải bản cập nhật. Yêu cầu này không kèm tiến độ, điểm hay mã định danh của bạn.
          Như mọi kết nối mạng, máy chủ thấy địa chỉ IP và thời điểm kết nối; cách xử lý nằm trong
          <a href="https://tsumind.com/privacy">chính sách quyền riêng tư của TsuMIND</a>.</p>
      </section>${google}
      <section>
        <h2>Trẻ em</h2>
        <p>Trò chơi không hỏi tên, tuổi hay thông tin liên hệ.${a.dang_nhap_google ? ' Người dưới 16 tuổi cần hỏi cha mẹ hoặc người giám hộ trước khi đăng nhập bằng Google.' : ''}</p>
      </section>
      <section>
        <h2>Liên hệ</h2>
        <p>Câu hỏi hoặc yêu cầu về dữ liệu cá nhân xin gửi tới <a href="mailto:privacy@tsumind.com">privacy@tsumind.com</a>. Khi trang này thay đổi, ngày cập nhật ở đầu trang đổi theo.</p>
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
            <span class="gt-the-nen-tang">${thoat((g.nen_tang || []).map(n => ({ android: 'Android', windows: 'Windows', web: 'Web' })[n] ?? n).filter(Boolean).join(' · '))}</span>
          </a>
        </li>`).join('\n')
  const moTa = thoat(SITE.mo_ta)
  return `<!doctype html>
<html lang="vi" data-theme="dark">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <!-- TỆP SINH từ danh-muc.json - sửa ở bộ sinh, không sửa tệp này. -->
  <title>${thoat(SITE.ten)} | TsuMIND</title>
  <meta name="description" content="${moTa}" />
  <meta name="theme-color" content="#0A0A0A" />
  <script src="./shared/giao-dien.js"></script>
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
  <link rel="stylesheet" href="./shared/site.css" />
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

// Pages trả trang chủ kèm mã 200 cho đường dẫn lạ khi site không có 404.html: liên kết /tai/ cũ sẽ tải về một tệp HTML đội tên .apk.
function sinh404 () {
  return `<!doctype html>
<html lang="vi" data-theme="dark">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex" />
  <title>Không tìm thấy trang | TsuMIND</title>
  <meta name="theme-color" content="#0A0A0A" />
  <script src="/shared/giao-dien.js"></script>
  <link rel="icon" href="/favicon.ico" sizes="any" />
  <link rel="stylesheet" href="/shared/tokens.css" />
  <link rel="stylesheet" href="/shared/tsumind-chan-trang.css" />
  <link rel="stylesheet" href="/shared/gioi-thieu.css" />
  <link rel="stylesheet" href="/shared/site.css" />
  <script defer src="/shared/tsumind-chan-trang.js"></script>
</head>
<body data-platform="web">
  <main class="gt">
    <header class="gt-dau gt-dau--danh-muc">
      <div>
        <h1>Không tìm thấy trang</h1>
        <p class="gt-mo-ta">Địa chỉ này không còn hoặc đã đổi. Nếu bạn đang tải trò chơi, hãy mở lại trang của trò chơi để lấy bản mới nhất.</p>
        <div class="gt-tai"><a class="gt-nut" href="/">Xem mọi trò chơi</a></div>
      </div>
    </header>
  </main>
</body>
</html>
`
}

const TAI_SAN_GOC = ['favicon.ico', 'favicon-96x96.png', 'apple-touch-icon.png', 'android-chrome-192x192.png', 'android-chrome-512x512.png',
  'android-chrome-maskable-192x192.png', 'android-chrome-maskable-512x512.png']

// Dựng toàn site vào `dich`; có `thuMucApk` thì chép và kiểm lại APK. Trả về danh sách lỗi (thiếu tài sản).
export function dungSite (dich, thuMucApk) {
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
  for (const t of ['chon-apk.js', 'chon-apk.css', 'giao-dien.js', 'site.css']) cpSync(join(TRANG, '_chung', t), join(dich, 'shared', t))
  writeFileSync(join(dich, '404.html'), sinh404())
  if (thuMucApk) {
    mkdirSync(join(dich, 'tai'), { recursive: true })
    for (const t of dsTep(DM)) {
      const nguon = join(thuMucApk, t.tep)
      const lech = existsSync(nguon) ? saiLech(t, readFileSync(nguon)) : ['thiếu tệp']
      if (lech.length) loi.push(`tai/${t.tep}: ${lech.join('; ')}`)
      else cpSync(nguon, join(dich, 'tai', t.tep))
    }
    // Pages nối các giá trị khi nhiều luật trùng một đường dẫn, nên kiểu tệp ghi riêng cho từng APK thay vì đặt ở /tai/*.
    appendFileSync(join(dich, '_headers'), dsTep(DM).filter(t => t.tep.endsWith('.apk')).map(t => `/tai/${t.tep}\n  Content-Type: ${KIEU_APK}\n`).join(''))
  }
  writeFileSync(join(dich, 'index.html'), sinhDanhMuc())
  for (const g of DM.games.filter(x => x.app)) {
    const nguon = join(TRANG, g.id)
    for (const t of ['logo.png', 'og-image.png', ...tepAnh(g.app).map(x => `anh/${x.tep}`)]) {
      if (!existsSync(join(nguon, t))) loi.push(`trang/${g.id}/${t}: thiếu (node tools/sinh-gioi-thieu.mjs --lay-anh --chi ${g.id})`)
    }
    mkdirSync(join(dich, g.id), { recursive: true })
    if (existsSync(nguon)) cpSync(nguon, join(dich, g.id), { recursive: true })
    writeFileSync(join(dich, g.id, 'index.html'), sinhTrang(g))
    if (g.app.trang_rieng_tu) {
      mkdirSync(join(dich, g.id, 'quyen-rieng-tu'), { recursive: true })
      writeFileSync(join(dich, g.id, 'quyen-rieng-tu/index.html'), sinhRiengTu(g))
    }
  }
  return loi
}

// Chép ảnh app (PNG -> WebP), logo 512 và og-image từ repo game về trang/<id>/.
function layAnh (g, nguonThat) {
  const repo = join(THU_MUC_ORG, g.thu_muc)
  const dich = join(TRANG, g.id)
  mkdirSync(join(dich, 'anh'), { recursive: true })
  const nguonAnh = nguonThat ? join(nguonThat, g.id) : join(repo, 'app/tool/anh')
  const ds = tepAnh(g.app)
  for (const x of ds) {
    const png = join(nguonAnh, x.tep.replace(/\.webp$/, '.png'))
    if (!existsSync(png)) { console.error(`${g.id}: thiếu ${png}` + (nguonThat ? '' : ' - chạy chup_anh_test.dart ở app/ của repo đó')); process.exitCode = 1; continue }
    execFileSync('python3', ['-I', '-c', 'import sys\nfrom PIL import Image\nImage.open(sys.argv[1]).convert("RGB").resize((int(sys.argv[3]),int(sys.argv[4])),Image.LANCZOS).save(sys.argv[2],"WEBP",quality=80,method=6)', png, join(dich, 'anh', x.tep), ...x.kho.map(String)])
  }
  for (const t of readdirSync(join(dich, 'anh'))) if (!ds.some(x => x.tep === t)) rmSync(join(dich, 'anh', t))
  // Logo + og-image: repo còn web/ ⇒ web/; spa-vite ⇒ client/public/; nuicam3d ⇒ public/. Repo đã gỡ web/ (ADR-0003 mục 4.4) mà không còn nguồn nào ⇒
  // giữ bản đã có ở trang/<id>/ và BÁO (không lặng lẽ bỏ qua); chưa có bản nào ⇒ lỗi, thoát 1.
  const tim = t => ['web', 'client/public', 'public'].map(d => join(repo, d, t)).find(f => existsSync(f))
  const tai = [
    ['android-chrome-512x512.png', 'logo.png', (nguon, dichTep) => execFileSync('python3', ['-I', '-c', 'import sys\nfrom PIL import Image\nImage.open(sys.argv[1]).convert("RGBA").resize((256,256),Image.LANCZOS).save(sys.argv[2],optimize=True)', nguon, dichTep])],
    ['og-image.png', 'og-image.png', (nguon, dichTep) => cpSync(nguon, dichTep)]
  ]
  for (const [tenNguon, tenDich, chep] of tai) {
    const nguon = tim(tenNguon)
    const dichTep = join(dich, tenDich)
    // Logo hiển thị 128 px: thu về 256 px (đủ cho màn mật độ cao), nhẹ hơn ~5 lần bản 512.
    if (nguon) chep(nguon, dichTep)
    else if (existsSync(dichTep)) console.warn(`${g.id}: không thấy ${tenNguon} ở web/, client/public/ hay public/ của repo - GIỮ trang/${g.id}/${tenDich} đã có`)
    else { console.error(`${g.id}: thiếu ${tenNguon} (web/, client/public/ hoặc public/ của repo) và chưa có trang/${g.id}/${tenDich}`); process.exitCode = 1 }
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
    if (thamSo.includes('--apk') && !lay('--apk')) { console.error('--apk cần đường dẫn thư mục'); process.exit(2) }
    const loi = dungSite(resolve(lay('--site')), lay('--apk') && resolve(lay('--apk')))
    for (const l of loi) console.error('THIẾU ' + l)
    if (loi.length) process.exit(1)
    if (!lay('--apk')) console.warn('LƯU Ý: không có --apk nên nút tải trỏ tới tệp chưa có trong bản dựng (chỉ để xem thử)')
    console.log(`sinh-gioi-thieu: đã dựng site ${SITE.mien} vào ${lay('--site')}`)
    return
  }
  if (thamSo.includes('--lay-anh')) {
    if (thamSo.includes('--nguon') && !lay('--nguon')) { console.error('--nguon cần đường dẫn thư mục'); process.exit(2) }
    for (const g of DM.games.filter(x => x.app && (!lay('--chi') || x.id === lay('--chi')))) layAnh(g, lay('--nguon') && resolve(lay('--nguon')))
    return
  }
  if (thamSo.includes('--check-anh')) {
    let lech = 0
    for (const g of DM.games.filter(x => x.app)) {
      const ds = tepAnh(g.app)
      for (const x of ds) if (!existsSync(join(TRANG, g.id, 'anh', x.tep))) { console.log(`${g.id}: thiếu trang/${g.id}/anh/${x.tep}`); lech++ }
      const thua = existsSync(join(TRANG, g.id, 'anh')) ? readdirSync(join(TRANG, g.id, 'anh')).filter(t => !ds.some(x => x.tep === t)) : []
      for (const t of thua) { console.log(`${g.id}: ảnh thừa trang/${g.id}/anh/${t} (không có trong danh-muc.json)`); lech++ }
    }
    if (lech) process.exit(1)
    console.log('sinh-gioi-thieu: ảnh khớp danh-muc.json')
    return
  }
  console.error('Dùng: --site <thư mục> [--apk <thư mục>] | --lay-anh [--chi id] [--nguon <thư mục>] | --check-anh | --in id')
  process.exit(2)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main()
