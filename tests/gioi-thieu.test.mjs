// Site game.tsumind.com (ADR-0003) sinh từ danh-muc.json: đạt luật nhận diện TsuMIND của khung kiem-tra, không mã chơi,
// mọi tham chiếu cục bộ trỏ tới tệp có thật trong bản dựng.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createHash, generateKeyPairSync } from 'node:crypto'
import { existsSync, mkdtempSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { runInNewContext } from 'node:vm'
import { ABI, KIEU_APK, TRAN_BYTE, dsTep, ghimNenTang, saiLech, tenApk } from '../tools/tai-apk.mjs'
import { dungSite, mienCua, sinhDanhMuc, sinhRiengTu, sinhTrang } from '../tools/sinh-gioi-thieu.mjs'

const DM = JSON.parse(readFileSync(new URL('../danh-muc.json', import.meta.url), 'utf8'))
const coApp = DM.games.filter(g => g.app)
const NHAN_DIEN = [/<title>[^<]*\| TsuMIND<\/title>/, /<meta name="description" content="[^"]{20,}"/, /<meta name="theme-color"/,
  /<link rel="canonical" href="https:\/\/game\.tsumind\.com\//, /<meta property="og:site_name" content="TsuMIND"/,
  /<meta property="og:image" content="https:\/\/game\.tsumind\.com\/[^"]*og-image\.png"/, /<meta name="twitter:card" content="summary_large_image"/,
  /<link rel="manifest"/, /shared\/tokens\.css/, /shared\/tsumind-chan-trang\.js/, /<html[^>]*lang="vi"/,
  /<html[^>]*data-theme="(light|dark)"/, /<body[^>]*data-platform="web"/]

// Chủ dự án bỏ ba cụm này khỏi mọi nội dung người dùng thấy (01/01/2027).
const BA_CUM = /không\s+(có\s+)?tài\s+khoản|không\s+thu\s+thập|(mã\s+)?nguồn\s+mở|không\s+(có\s+)?quảng\s+cáo|miễn\s+phí|open[\s-]source|\bno ads\b/iu

function kiemHtml (h) {
  for (const mau of NHAN_DIEN) assert.match(h, mau)
  // Chế độ nền (ECOSYSTEM_IDENTITY.md 4.1): HTML gốc Tối, script đồng bộ nằm sau theme-color và trước stylesheet đầu tiên.
  assert.match(h, /<html[^>]*data-theme="dark"/)
  assert.match(h, /<meta name="theme-color" content="#0A0A0A" \/>\s*<script src="[^"]*shared\/giao-dien\.js"><\/script>/)
  assert.ok(h.indexOf('shared/giao-dien.js') < h.indexOf('rel="stylesheet"'))
  for (const m of h.matchAll(/<script\b([^>]*)>/gi)) assert.ok(/\ssrc=/i.test(m[1]) || /application\/ld\+json/.test(m[1]), 'script nội tuyến')
  assert.doesNotMatch(h, /<style\b|\sstyle=["']|\son[a-z]+=["']/i)
  assert.doesNotMatch(h, /type="module"|app\.js|game\.js/, 'còn mã chơi trên trình duyệt')
  assert.doesNotMatch(h, BA_CUM)
  assert.doesNotMatch(h, /"offers"/, 'giá 0 trong dữ liệu có cấu trúc hiện thành "Miễn phí" ở máy tìm kiếm')
}

test('gói Flutter chung và danh mục không dùng các cụm đã bỏ', () => {
  assert.doesNotMatch(JSON.stringify(DM), BA_CUM)
  const lib = new URL('../goi/tsumind_game_kit/lib/', import.meta.url)
  const tep = readdirSync(lib, { recursive: true }).filter(t => t.endsWith('.dart'))
  assert.ok(tep.length > 10)
  for (const t of tep) assert.doesNotMatch(readFileSync(new URL(t, lib), 'utf8'), BA_CUM, t)
})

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

test('trang quyền riêng tư: đạt luật nhận diện, phần Google chỉ có khi app có đăng nhập, trang game dẫn tới', () => {
  const co = coApp.filter(g => g.app.trang_rieng_tu)
  assert.ok(co.length >= 1)
  for (const g of co) {
    const h = sinhRiengTu(g)
    kiemHtml(h)
    assert.match(h, new RegExp(`<link rel="canonical" href="${mienCua(g)}/quyen-rieng-tu/"`))
    assert.match(h, /privacy@tsumind\.com/)
    assert.equal(/drive\.appdata/.test(h), g.app.dang_nhap_google === true)
    assert.match(sinhTrang(g), /href="\.\/quyen-rieng-tu\/"/)
  }
  const khong = sinhRiengTu({ ...co[0], app: { ...co[0].app, dang_nhap_google: undefined } })
  assert.doesNotMatch(khong, /Google/)
})

test('ảnh chụp đúng khổ theo hướng màn hình của app', () => {
  for (const g of coApp) {
    const ngang = g.app.huong === 'ngang'
    const h = sinhTrang(g)
    const cuaSo = Boolean(g.app.windows?.anh)
    assert.equal(h.includes('gt-anh--ngang'), ngang || cuaSo, g.id)
    assert.equal(h.includes('width="1200" height="800"'), cuaSo, g.id)
    assert.equal(h.includes('width="1170" height="540"'), ngang, g.id)
  }
})

test('app có quyền mạng thì trang không được nói là không xin quyền mạng', () => {
  const g = coApp.find(x => x.id === 'nuicam3d')
  const h = sinhTrang(g)
  assert.doesNotMatch(h, /không xin quyền truy cập mạng|hoàn toàn ngoại tuyến/)
  assert.match(h, /kiểm tra và tải bản cập nhật/)
})

function moGiaoDien (luu, mayToi) {
  const goc = {}; const meta = {}; const kho = new Map(luu ? [['tsudev-theme', luu]] : []) // TMNC-EXCEPTION: khoá chung, ECOSYSTEM_IDENTITY.md 4.1
  const nghe = []
  const may = { matches: mayToi, addEventListener: (_, f) => nghe.push(f) }
  runInNewContext(readFileSync(new URL('../trang/_chung/giao-dien.js', import.meta.url), 'utf8'), {
    window: { matchMedia: () => may, addEventListener () {} },
    localStorage: { getItem: k => kho.get(k) ?? null, setItem: (k, v) => kho.set(k, v) },
    document: { documentElement: { setAttribute: (k, v) => { goc[k] = v } }, querySelector: () => ({ setAttribute: (k, v) => { meta[k] = v } }), addEventListener () {} }
  })
  return { goc, meta, doiMay: v => { may.matches = v; nghe.forEach(f => f()) } }
}

test('chế độ giao diện: mặc định theo hệ thống và đổi ngay, lựa chọn đã lưu thắng, warm cũ thành Sáng', () => {
  const he = moGiaoDien(null, true)
  assert.equal(he.goc['data-theme'], 'dark')
  assert.equal(he.meta.content, '#0A0A0A')
  he.doiMay(false)
  assert.equal(he.goc['data-theme'], 'light')
  assert.equal(he.meta.content, '#EEF1F5')
  assert.equal(moGiaoDien('dark', false).goc['data-theme'], 'dark')
  assert.equal(moGiaoDien('light', true).goc['data-theme'], 'light')
  assert.equal(moGiaoDien('warm', true).goc['data-theme'], 'light')
})

test('dựng site: đủ tài sản, mọi tham chiếu cục bộ trong HTML trỏ tới tệp có thật', () => {
  const dich = mkdtempSync(join(tmpdir(), 'site-game-'))
  assert.deepEqual(dungSite(dich), [])
  const html = []
  const duyet = d => { for (const t of readdirSync(d)) { const p = join(d, t); statSync(p).isDirectory() ? duyet(p) : p.endsWith('.html') && html.push(p) } }
  duyet(dich)
  assert.equal(html.length, coApp.length + coApp.filter(g => g.app.trang_rieng_tu).length + 2) // danh mục + 404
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

test('không trang nào có liên kết hay địa chỉ dạng chữ tới GitHub (ADR-0046 bộ quy ước)', () => {
  const dich = mkdtempSync(join(tmpdir(), 'site-game-'))
  dungSite(dich)
  for (const f of ['index.html', '404.html', 'shared/chon-apk.js', ...coApp.map(g => `${g.id}/index.html`)]) {
    assert.doesNotMatch(readFileSync(join(dich, f), 'utf8'), /github|TsuGameLabs\/|tsumind-org\//i, f)
  }
})

test('APK: ghim đủ hai kiến trúc, đúng tên, dưới 25 MiB; nút tải trỏ /tai/ cùng tên miền', () => {
  for (const g of coApp.filter(x => x.app.trang_thai === 'da-phat-hanh')) {
    assert.deepEqual(g.app.apk.map(t => t.abi), ABI, g.id)
    const h = sinhTrang(g)
    for (const t of g.app.apk) {
      assert.equal(t.tep, tenApk(g.id, g.app.phien_ban, t.abi))
      assert.match(t.sha256, /^[0-9a-f]{64}$/)
      assert.ok(t.byte > 1e6 && t.byte <= TRAN_BYTE, t.tep)
      assert.ok(h.includes(`href="/tai/${t.tep}" download`), t.tep)
      assert.ok(h.includes(t.sha256))
    }
  }
})

test('dựng site có --apk: thiếu tệp hoặc sai SHA-256 thì báo lỗi, không chép vào site', () => {
  const nguon = mkdtempSync(join(tmpdir(), 'apk-'))
  const dich = mkdtempSync(join(tmpdir(), 'site-game-'))
  const [dau, ...conLai] = dsTep(DM)
  writeFileSync(join(nguon, dau.tep), Buffer.alloc(dau.byte))
  const loi = dungSite(dich, nguon)
  assert.equal(loi.length, 1 + conLai.length)
  assert.match(loi[0], /SHA-256/)
  assert.deepEqual(readdirSync(join(dich, 'tai')), [])
  assert.equal(saiLech(dau, Buffer.alloc(3)).length, 2)
})

// Game có cả Android và Windows (ADR-0005): thử bằng bản ghim giả để không phụ thuộc đã phát hành hay chưa.
const luyenGo = coApp.find(x => x.id === 'luyen-go-phim')
const TEP_WIN = 'tsumind-luyen-go-phim_1.2.0_windows-x64-setup.exe'
const winApp = w => ({ ...luyenGo, app: { ...luyenGo.app, windows: { ...luyenGo.app.windows, ...w } } })
const daCoWindows = winApp({ trang_thai: 'da-phat-hanh', phien_ban: '1.2.0', tep: [{ abi: 'x64', tep: TEP_WIN, byte: 12_300_000, sha256: 'a'.repeat(64) }] })
const chuaCoWindows = winApp({ trang_thai: 'sap-ra-mat', tep: undefined, mo_ta: undefined })

test('Luyện Gõ Phím song song hai nền tảng: thẻ ghi cả hai, trang luôn có APK và hai bộ ảnh', () => {
  assert.deepEqual(luyenGo.nen_tang, ['android', 'windows'])
  const the = sinhDanhMuc().split('<li>').find(x => x.includes('./luyen-go-phim/'))
  assert.match(the, /gt-the-nen-tang">Android[^<]*Windows</)
  for (const g of [chuaCoWindows, daCoWindows]) {
    const h = sinhTrang(g)
    kiemHtml(h)
    for (const t of g.app.apk) assert.ok(h.includes(`href="/tai/${t.tep}" download`), t.tep)
    assert.ok(h.includes('Ảnh chụp trên Android') && h.includes('Ảnh chụp trên Windows'))
    for (const x of g.app.windows.anh) assert.ok(h.includes(`./anh/${x.tep}`), x.tep)
    const id = [...h.matchAll(/\sid="([^"]+)"/g)].map(m => m[1])
    assert.equal(new Set(id).size, id.length, 'id trùng')
  }
  assert.match(sinhTrang(chuaCoWindows), /Bản Windows sắp ra mắt/)
  assert.match(sinhTrang(chuaCoWindows), /data-windows="sap-co"/)
})

test('bản Windows: nút tải cùng tên miền, có SHA-256 và nói rõ SmartScreen, không hướng dẫn tắt bảo vệ', () => {
  const h = sinhTrang(daCoWindows)
  assert.ok(h.includes(`href="/tai/${TEP_WIN}" download`))
  assert.ok(h.includes('a'.repeat(64)))
  assert.match(h, /SmartScreen/)
  assert.match(h, /data-windows="da-co"/)
  assert.doesNotMatch(h, /tắt SmartScreen|tắt Defender|sắp ra mắt|Vẫn chạy/i)
})

test('ghim từng nền tảng: ghim Windows không đụng bản Android và ngược lại; dsTep mang đúng số phiên bản của từng nền tảng', () => {
  const app = structuredClone(chuaCoWindows.app)
  const truoc = structuredClone({ v: app.phien_ban, apk: app.apk, mo_ta: app.mo_ta })
  const tep = [{ abi: 'x64', tep: TEP_WIN, byte: 1, sha256: 'b'.repeat(64) }]
  ghimNenTang(app, 'windows', '9.0.0', tep, [{ tep: 'm.json', byte: 1, sha256: 'c'.repeat(64) }])
  assert.deepEqual({ v: app.phien_ban, apk: app.apk, mo_ta: app.mo_ta }, truoc)
  assert.equal(app.windows.trang_thai, 'da-phat-hanh')
  assert.equal(app.windows.anh.length, luyenGo.app.windows.anh.length)
  const ds = dsTep({ games: [{ ...luyenGo, app }] })
  assert.deepEqual([...new Set(ds.filter(t => /windows|^m\.json/.test(t.tep)).map(t => t.phienBan))], ['9.0.0'])
  ghimNenTang(app, 'android', '9.1.0', [], [])
  assert.deepEqual([app.phien_ban, app.mo_ta, app.windows.phien_ban], ['9.1.0', undefined, '9.0.0'])
})

test('_headers: chỉ APK mang kiểu tệp Android, không đặt kiểu chung cho /tai/*', () => {
  const nguon = mkdtempSync(join(tmpdir(), 'apk-'))
  const dich = mkdtempSync(join(tmpdir(), 'site-game-'))
  dungSite(dich, nguon)
  const khoi = readFileSync(join(dich, '_headers'), 'utf8').split(/\n(?=\/)/).filter(k => k.includes(KIEU_APK))
  assert.equal(khoi.length, dsTep(DM).filter(t => t.tep.endsWith('.apk')).length)
  for (const k of khoi) assert.match(k, /^\/tai\/[^*\s]+\.apk\n/)
})

test('ký mô tả gói Windows: đúng tên, nền tảng, dung lượng, SHA-256; chạy lại bằng khoá khác khoá ghim thì dừng', () => {
  const d = mkdtempSync(join(tmpdir(), 'ky-win-'))
  const { privateKey, publicKey } = generateKeyPairSync('ed25519')
  const pem = join(d, 'k.pem')
  writeFileSync(pem, privateKey.export({ type: 'pkcs8', format: 'pem' }), { mode: 0o600 })
  const ghim = 'luyen-go-phim-updater-1:' + publicKey.export({ type: 'spki', format: 'der' }).subarray(-32).toString('base64url')
  const goi = Buffer.from('MZ thử')
  writeFileSync(join(d, TEP_WIN), goi)
  const ky = g => spawnSync(process.execPath, [new URL('../tools/mo-ta-goi.mjs', import.meta.url).pathname, '--ky-windows', 'luyen-go-phim', '1.2.0', d, pem, g], { encoding: 'utf8' })
  const r = ky(ghim)
  assert.equal(r.status, 0, r.stderr)
  const m = JSON.parse(readFileSync(join(d, 'tsumind-luyen-go-phim_1.2.0_update-windows-x64.json'), 'utf8'))
  assert.equal(`${m.product} ${m.version} ${m.platform} ${m.arch} ${m.asset} ${m.size}`, `luyen-go-phim 1.2.0 windows x64 ${TEP_WIN} ${goi.length}`)
  assert.equal(m.sha256, createHash('sha256').update(goi).digest('hex'))
  assert.ok(existsSync(join(d, 'tsumind-luyen-go-phim_1.2.0_update-windows-x64.json.sig')))
  assert.notEqual(ky('luyen-go-phim-updater-1:' + 'A'.repeat(43)).status, 0)
})

const nguCanh = {}
runInNewContext(readFileSync(new URL('../trang/_chung/chon-apk.js', import.meta.url), 'utf8'), nguCanh)
const { phanLoai, noiDung } = nguCanh.TsuTaiApp
const AND = v => `Mozilla/5.0 (Linux; Android ${v}) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36`
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15'
const BANG = [
  // [tên, đầu vào, tệp, kiểu, chữ phải có]
  ['Chrome mới không cho biết kiến trúc', { ua: AND('10; K'), platform: 'Linux armv81' }, '64', 'ho-tro', /hầu hết máy/],
  ['máy 64-bit', { ua: AND('14; Pixel 8'), platform: 'Linux aarch64' }, '64', 'ho-tro', /phù hợp với máy của bạn/],
  ['máy 32-bit', { ua: AND('8.1.0; SM-J260G'), platform: 'Linux armv7l' }, '32', 'ho-tro', /phù hợp với máy của bạn/],
  ['trình duyệt 32-bit trên nhân 64-bit', { ua: AND('9; SM-A105F'), platform: 'Linux armv8l' }, '32', 'ho-tro', /phù hợp/],
  ['client hints báo 32-bit', { ua: AND('10; K'), platform: 'Linux armv81', uach: { platform: 'Android', platformVersion: '11.0.0', bitness: '32' } }, '32', 'ho-tro', /phù hợp/],
  ['Android 7.0 vừa đủ', { ua: AND('7.0; X'), platform: 'Linux aarch64' }, '64', 'ho-tro', /phù hợp/],
  ['Android 6 quá cũ', { ua: AND('6.0.1; X'), platform: 'Linux armv7l' }, '32', 'khong-ho-tro', /Android 6\.0\.1.*cần Android 7\.0/],
  ['Zalo', { ua: AND('13; X; wv') + ' Zalo android/123', platform: 'Linux aarch64' }, '64', 'luu-y', /trong Zalo/],
  ['iPhone', { ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', platform: 'iPhone' }, '64', 'khong-ho-tro', /iPhone.*chưa được phổ biến/],
  ['iPad giả máy Mac', { ua: MAC, platform: 'MacIntel', diemCham: 5 }, '64', 'khong-ho-tro', /iPad/],
  ['máy Mac', { ua: MAC, platform: 'MacIntel', diemCham: 0 }, '64', 'khong-ho-tro', /máy Mac/],
  ['Windows', { ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/143.0.0.0', platform: 'Win32' }, '64', 'khong-ho-tro', /Windows/],
  ['Linux', { ua: 'Mozilla/5.0 (X11; Linux x86_64) Chrome/143.0.0.0', platform: 'Linux x86_64' }, '64', 'khong-ho-tro', /Linux/],
  ['HarmonyOS không có Android', { ua: 'Mozilla/5.0 (Phone; OpenHarmony 5.0) ArkWeb/4.1', platform: '' }, '64', 'khong-ho-tro', /HarmonyOS/],
  ['không rõ thiết bị', { ua: '' }, '64', 'khong-ho-tro', /chưa được phổ biến/]
]
for (const [ten, tt, tep, kieu, chu] of BANG) {
  test(`chọn APK theo thiết bị: ${ten}`, () => {
    const nd = noiDung(phanLoai(tt), '7.0', 'game.tsumind.com/x')
    assert.equal(nd.tep, tep)
    assert.equal(nd.kieu, kieu)
    assert.match(nd.tin, chu)
  })
}
