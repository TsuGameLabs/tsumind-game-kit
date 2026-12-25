#!/usr/bin/env node
// Đồng bộ khung dùng chung (game-kit/khung/) sang mọi repo trò chơi có "khung_dong_bo": true trong danh-muc.json.
// node tools/dong-bo-khung.mjs --check   -> liệt kê tệp lệch, thoát 1 nếu lệch (dùng trước phát hành game-kit)
// node tools/dong-bo-khung.mjs --apply   -> ghi đè tệp khung trong từng repo (sau đó commit ở từng repo)
// Tệp khung đã đổi tên / bỏ (danh-muc.json "khung_tep_bo") còn trong repo game: --check báo, --apply gỡ.
// Repo game đã gỡ web/ (không có web/, có app/pubspec.yaml - ADR-0003 mục 4.4): KHÔNG chép khung/web/** (kể cả client/public/).
// Chỉ đồng bộ tệp trong khung/. Tệp riêng từng game (README, CLAUDE.md, web/_headers, package.json) KHÔNG đụng tới.
import { chmodSync, copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, unlinkSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const KIT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const KHUNG = join(KIT, 'khung')
const GOC = resolve(KIT, '..')
const che = process.argv.includes('--apply') ? 'apply' : 'check'

const tepKhung = (function duyet (d, kq = []) {
  for (const t of readdirSync(d)) { const p = join(d, t); statSync(p).isDirectory() ? duyet(p, kq) : kq.push(relative(KHUNG, p)) }
  return kq
})(KHUNG)

const { games, khung_tep_bo: tepBo = [] } = JSON.parse(readFileSync(join(KIT, 'danh-muc.json'), 'utf8'))
let lech = 0
for (const g of games.filter(g => g.khung_dong_bo)) {
  const repo = join(GOC, g.thu_muc)
  if (!existsSync(repo)) { console.warn(`BỎ QUA ${g.id}: chưa có ${repo}`); continue }
  // SPA (Vite): web/ là bản build, nên shared/ còn phải có trong client/public/ để build ra đủ.
  const chiApp = !existsSync(join(repo, 'web')) && existsSync(join(repo, 'app', 'pubspec.yaml'))
  const cap = tepKhung.filter(t => !(chiApp && t.startsWith('web/'))).map(t => [t, t])
  if (g.kieu === 'spa-vite' && !chiApp) for (const t of tepKhung) if (t.startsWith('web/shared/')) cap.push([t, t.replace(/^web\//, 'client/public/')])
  for (const t of tepBo) {
    for (const tDich of [t, ...(g.kieu === 'spa-vite' && t.startsWith('web/shared/') ? [t.replace(/^web\//, 'client/public/')] : [])]) {
      const cu = join(repo, tDich)
      if (!existsSync(cu)) continue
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
if (che === 'check' && lech) process.exit(1)
