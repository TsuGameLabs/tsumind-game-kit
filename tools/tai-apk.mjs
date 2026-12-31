#!/usr/bin/env node
// Tệp cài (APK, bộ cài Windows) của site game.tsumind.com (ADR-0003 mục 2.4). Trang phục vụ tệp cài ngay trên tên miền của mình ở /tai/<tệp>; danh-muc.json
// ghim tên, dung lượng và SHA-256 của từng tệp nên tệp lạ hay tệp bị thay không lên được site.
//
// node tools/tai-apk.mjs --tai <thư mục>             -> tải mọi APK trong danh-muc.json về, kiểm dung lượng + SHA-256 (CI dùng)
// node tools/tai-apk.mjs --cap-nhat <id> <phiên bản> -> đọc bản phát hành v<phiên bản>, tải về đo, ghi app.apk + phien_ban vào danh-muc.json
// node tools/tai-apk.mjs --kiem-site <https://...>   -> tải lại từ site đang chạy, đối chiếu dung lượng + SHA-256 + kiểu tệp
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { GOI, tenMoTa } from './mo-ta-goi.mjs'

const GOC = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const TEP_DM = join(GOC, 'danh-muc.json')
export const TRAN_BYTE = 25 * 1024 * 1024 // giới hạn mỗi tệp của Cloudflare Pages
export const KIEU_APK = 'application/vnd.android.package-archive'
export const ABI = GOI.android.abi
export const tenApk = GOI.android.ten

const nguon = (org, id, phienBan, ten) => `https://github.com/${org}/tsumind-${id}-releases/releases/download/v${phienBan}/${ten}` // GHLINK-MAY: công cụ tải APK từ bản phát hành, người dùng không thấy
const bam = b => createHash('sha256').update(b).digest('hex')

export function dsApk (dm) {
  return dm.games.filter(g => g.app?.apk).flatMap(g => g.app.apk.map(t => ({ id: g.id, phienBan: g.app.phien_ban, ...t })))
}

// Mọi tệp phục vụ ở /tai/: tệp cài và mô tả gói có chữ ký (mo_ta, chỉ có từ bản đã ghim khoá updater). Bản Windows ở app.windows có số
// phiên bản riêng: hai nền tảng của một game có thể lên bản lệch ngày nhau (ADR-0005).
export function dsTep (dm) {
  const them = g => [
    ...(g.app.mo_ta || []).map(t => ({ id: g.id, phienBan: g.app.phien_ban, ...t })),
    ...[...(g.app.windows?.tep || []), ...(g.app.windows?.mo_ta || [])].map(t => ({ id: g.id, phienBan: g.app.windows.phien_ban, ...t }))
  ]
  return [...dsApk(dm), ...dm.games.filter(g => g.app).flatMap(them)]
}

// Lỗi của một tệp so với bản ghim; mảng rỗng là khớp.
export function saiLech (t, noiDung) {
  const loi = []
  if (noiDung.length !== t.byte) loi.push(`dung lượng ${noiDung.length}, ghim ${t.byte}`)
  if (bam(noiDung) !== t.sha256) loi.push('SHA-256 không khớp bản ghim')
  if (noiDung.length > TRAN_BYTE) loi.push('vượt 25 MiB (giới hạn mỗi tệp của Cloudflare Pages)')
  return loi
}

async function lay (url, lan = 4) {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(120000) })
      if (!r.ok) throw new Error(`HTTP ${r.status}`)
      return { noiDung: Buffer.from(await r.arrayBuffer()), kieu: r.headers.get('content-type') || '' }
    } catch (e) {
      if (i >= lan) throw new Error(`${url}: ${e.message}`)
      await new Promise(resolve => setTimeout(resolve, i * 5000))
    }
  }
}

// Tải và đối chiếu mọi tệp của một nền tảng. Có mô tả gói thì phải đủ mọi ABI và trỏ đúng tệp cài vừa đo.
async function layNenTang (org, id, phienBan, nenTang, tong, coTep) {
  const goi = []
  for (const abi of GOI[nenTang].abi) {
    const tep = GOI[nenTang].ten(id, phienBan, abi)
    const { noiDung } = await lay(nguon(org, id, phienBan, tep))
    const t = { abi, tep, byte: noiDung.length, sha256: bam(noiDung) }
    if (!tong.split('\n').some(d => d.trim().split(/\s+\*?/).join(' ') === `${t.sha256} ${tep}`)) throw new Error(`${tep}: không khớp SHA256SUMS.txt`)
    const loi = saiLech(t, noiDung)
    if (loi.length) throw new Error(`${tep}: ${loi.join('; ')}`)
    goi.push(t)
  }
  const moTa = []
  if (coTep.some(x => x.includes(`_update-${nenTang}-`))) {
    for (const t of goi) {
      const tep = tenMoTa(id, phienBan, t.abi, nenTang)
      const nd = (await lay(nguon(org, id, phienBan, tep))).noiDung
      const m = JSON.parse(nd.toString('utf8'))
      if (m.product !== id || m.version !== phienBan || m.platform !== nenTang || m.arch !== t.abi || m.asset !== t.tep || m.size !== t.byte || m.sha256 !== t.sha256) throw new Error(`${tep}: không khớp ${t.tep}`)
      const ky = (await lay(nguon(org, id, phienBan, tep + '.sig'))).noiDung
      for (const [ten, n] of [[tep, nd], [tep + '.sig', ky]]) moTa.push({ tep: ten, byte: n.length, sha256: bam(n) })
    }
  }
  return { goi, moTa }
}

export function ghimNenTang (app, nenTang, phienBan, goi, moTa) {
  const muc = nenTang === 'windows' ? (app.windows ??= {}) : app
  delete muc.mo_ta
  Object.assign(muc, { trang_thai: 'da-phat-hanh', phien_ban: phienBan, [nenTang === 'windows' ? 'tep' : 'apk']: goi, ...(moTa.length && { mo_ta: moTa }) })
}

async function main () {
  const [che, a, b] = process.argv.slice(2)
  const dm = JSON.parse(readFileSync(TEP_DM, 'utf8'))
  if (che === '--tai' && a) {
    const dich = resolve(a)
    mkdirSync(dich, { recursive: true })
    for (const t of dsTep(dm)) {
      const { noiDung } = await lay(nguon(dm.org, t.id, t.phienBan, t.tep))
      const loi = saiLech(t, noiDung)
      if (loi.length) throw new Error(`${t.tep}: ${loi.join('; ')}`)
      writeFileSync(join(dich, t.tep), noiDung)
      console.log(`khớp ${t.tep}`)
    }
    return
  }
  if (che === '--kiem-site' && a) {
    let hong = 0
    for (const t of dsTep(dm)) {
      let loi
      // Bản triển khai mới có thể cần ít giây mới tới tên miền: thử lại trước khi kết luận.
      for (let i = 1; i <= 5; i++) {
        try {
          const { noiDung, kieu } = await lay(`${a.replace(/\/$/, '')}/tai/${t.tep}`, 1)
          loi = saiLech(t, noiDung)
          if (t.tep.endsWith('.apk') && !kieu.startsWith(KIEU_APK)) loi.push(`kiểu tệp '${kieu}'`)
        } catch (e) { loi = [e.message] }
        if (!loi.length) break
        if (i < 5) await new Promise(resolve => setTimeout(resolve, 10000))
      }
      console.log(loi.length ? `TRƯỢT ${t.tep}: ${loi.join('; ')}` : `ĐẠT ${t.tep}`)
      if (loi.length) hong++
    }
    if (hong) process.exitCode = 1
    return
  }
  if (che === '--cap-nhat' && a && /^\d+\.\d+\.\d+$/.test(b || '')) {
    const g = dm.games.find(x => x.id === a && x.app)
    if (!g) throw new Error(`không có game '${a}' có trường app`)
    const r = await fetch(`https://api.github.com/repos/${dm.org}/tsumind-${a}-releases/releases/tags/v${b}`, { signal: AbortSignal.timeout(60000) })
    if (!r.ok) throw new Error(`đọc bản phát hành: HTTP ${r.status}`)
    const coTep = (await r.json()).assets.map(x => x.name)
    const tong = (await lay(nguon(dm.org, a, b, 'SHA256SUMS.txt'))).noiDung.toString('utf8')
    // Bản phát hành có nền tảng nào thì ghim nền tảng đó; nền tảng chưa có giữ nguyên bản đang ghim.
    const daGhim = []
    for (const nenTang of g.nen_tang.filter(n => GOI[n])) {
      if (!GOI[nenTang].abi.some(abi => coTep.includes(GOI[nenTang].ten(a, b, abi)))) { console.log(`${nenTang}: v${b} chưa có tệp, giữ nguyên`); continue }
      const { goi, moTa } = await layNenTang(dm.org, a, b, nenTang, tong, coTep)
      ghimNenTang(g.app, nenTang, b, goi, moTa)
      daGhim.push(nenTang + (moTa.length ? '' : ' (KHÔNG có mô tả gói: app chỉ Tải thủ công)'))
    }
    if (!daGhim.length) throw new Error(`v${b} không có tệp cài nào của ${a}`)
    writeFileSync(TEP_DM, JSON.stringify(dm, null, 2) + '\n')
    console.log(`đã ghi ${a} ${b} vào danh-muc.json: ${daGhim.join(', ')}`)
    return
  }
  console.error('Dùng: --tai <thư mục> | --cap-nhat <id> <phiên bản x.y.z> | --kiem-site <https://...>')
  process.exitCode = 2
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(e => { console.error('LỖI ' + e.message); process.exitCode = 1 })
}
