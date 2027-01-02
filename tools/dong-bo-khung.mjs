#!/usr/bin/env node
// Đồng bộ khung dùng chung (game-kit/khung/) sang mọi repo trò chơi có "khung_dong_bo": true trong danh-muc.json.
// node tools/dong-bo-khung.mjs --check   -> liệt kê tệp lệch, thoát 1 nếu lệch (dùng trước phát hành game-kit)
// node tools/dong-bo-khung.mjs --apply   -> ghi đè tệp khung trong từng repo (sau đó commit ở từng repo)
// Thêm --chi <id> để chỉ kiểm / ghi một game (phiên của từng repo đồng bộ riêng repo mình, không đụng repo khác).
// Tệp khung đã đổi tên / bỏ (danh-muc.json "khung_tep_bo") còn trong repo game: --check báo, --apply gỡ.
// Repo game đã gỡ web/ (không có web/, có app/pubspec.yaml - ADR-0003 mục 4.4): KHÔNG chép khung/web/** vào web/; spa-vite còn
// client/ (vd. dựng bản máy tính Tauri) vẫn nhận web/shared/ -> client/public/shared/.
// Repo còn web/ hay client/ không: xét theo git (tệp theo dõi hoặc tệp mới chưa bị bỏ qua), không theo thư mục trên đĩa - thư mục
// client/ chỉ còn dist, node_modules từ bản dựng cũ từng làm --check báo lệch nhầm (LM-138).
// Chỉ đồng bộ tệp trong khung/. Tệp riêng từng game (README, CLAUDE.md, web/_headers, package.json) KHÔNG đụng tới.
import { execFileSync } from 'node:child_process'
import { chmodSync, copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, unlinkSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const KIT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const KHUNG = join(KIT, 'khung')
const GOC = resolve(KIT, '..')
const che = process.argv.includes('--apply') ? 'apply' : 'check'
const iChi = process.argv.indexOf('--chi')
const chi = iChi > -1 ? process.argv[iChi + 1] : null
if (iChi > -1 && !chi) { console.error('Dùng: --chi <id>'); process.exit(2) }

const tepKhung = (function duyet (d, kq = []) {
  for (const t of readdirSync(d)) { const p = join(d, t); statSync(p).isDirectory() ? duyet(p, kq) : kq.push(relative(KHUNG, p)) }
  return kq
})(KHUNG)

// Tệp của repo theo git, bỏ tệp bị .gitignore và tệp đã xoá trên đĩa. Không phải repo git thì dừng, không đoán.
function tepCuaRepo (repo) {
  const ra = execFileSync('git', ['-C', repo, 'ls-files', '-z', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  return ra.split('\0').filter(t => t && existsSync(join(repo, t)))
}

const { games, khung_tep_bo: tepBo = [] } = JSON.parse(readFileSync(join(KIT, 'danh-muc.json'), 'utf8'))
let lech = 0
let boQua = 0
const chon = games.filter(g => g.khung_dong_bo && (!chi || g.id === chi))
if (chi && !chon.length) { console.error(`Không có game '${chi}' với khung_dong_bo: true trong danh-muc.json`); process.exit(2) }
for (const g of chon) {
  const repo = join(GOC, g.thu_muc)
  if (!existsSync(repo)) { console.warn(`BỎ QUA ${g.id}: chưa có ${repo}`); boQua++; continue }
  // SPA (Vite): web/ là bản build, nên shared/ còn phải có trong client/public/ để build ra đủ.
  const tepRepo = tepCuaRepo(repo)
  const chiApp = !tepRepo.some(t => t.startsWith('web/')) && existsSync(join(repo, 'app', 'pubspec.yaml'))
  const cap = tepKhung.filter(t => !(chiApp && t.startsWith('web/'))).map(t => [t, t])
  const coClient = tepRepo.some(t => t.startsWith('client/'))
  if (g.kieu === 'spa-vite' && (!chiApp || coClient)) for (const t of tepKhung) if (t.startsWith('web/shared/')) cap.push([t, t.replace(/^web\//, 'client/public/')])
  for (const t of tepBo) {
    for (const tDich of [t, ...(g.kieu === 'spa-vite' && t.startsWith('web/shared/') ? [t.replace(/^web\//, 'client/public/')] : [])]) {
      const cu = join(repo, tDich)
      if (!existsSync(cu) || (tDich.startsWith('client/') && !coClient) || (tDich.startsWith('web/') && chiApp)) continue
      lech++
      console.log(`${che === 'apply' ? 'GỠ  ' : 'THỪA'} ${g.id}/${tDich}`)
      if (che === 'apply') unlinkSync(cu)
    }
  }
  for (const [t, tDich] of cap) {
    const nguon = join(KHUNG, t)
    const dich = join(repo, tDich)
    if (existsSync(dich) && readFileSync(dich).equals(readFileSync(nguon))) continue
    lech++
    console.log(`${che === 'apply' ? 'GHI ' : 'LỆCH'} ${g.id}/${tDich}`)
    if (che === 'apply') {
      mkdirSync(dirname(dich), { recursive: true })
      copyFileSync(nguon, dich)
      chmodSync(dich, statSync(nguon).mode)
    }
  }
}
console.log(`dong-bo-khung: ${lech} tệp ${che === 'apply' ? 'đã ghi' : 'lệch'}`)
if ((che === 'check' && lech) || boQua) process.exit(1)
