#!/usr/bin/env node
// Đồng bộ gói Flutter dùng chung goi/tsumind_game_kit/ sang app/goi/tsumind_game_kit/ của mọi repo game đã có app/pubspec.yaml
// (ADR-0002). Không dùng git dependency chéo repo: mỗi repo game tự dựng được đúng bản đã ghim, chép một chiều như khung web.
// node tools/dong-bo-goi-flutter.mjs --check   -> liệt kê tệp lệch/thừa, thoát 1 nếu lệch
// node tools/dong-bo-goi-flutter.mjs --apply   -> ghi đè + gỡ tệp thừa trong bản sao (sau đó commit ở từng repo game)
// Bỏ qua tệp sinh ra (.dart_tool/, build/, pubspec.lock, .flutter-plugins*). Ghi NGUON.txt = commit game-kit đã chép.
import { execFileSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const KIT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const NGUON = join(KIT, 'goi', 'tsumind_game_kit')
const GOC = resolve(KIT, '..')
const che = process.argv.includes('--apply') ? 'apply' : 'check'
// --chi <id>: chỉ một repo game (nhánh của repo đó đang mở, các repo khác không bị đụng).
const chi = process.argv.includes('--chi') ? process.argv[process.argv.indexOf('--chi') + 1] : null
const BO = /^(\.dart_tool|build)(\/|$)|^pubspec\.lock$|^\.flutter-plugins|^NGUON\.txt$/

const duyet = (goc, d = goc, kq = []) => {
  if (!existsSync(d)) return kq
  for (const t of readdirSync(d)) {
    const p = join(d, t)
    const r = relative(goc, p)
    if (BO.test(r)) continue
    statSync(p).isDirectory() ? duyet(goc, p, kq) : kq.push(r)
  }
  return kq
}

const tepNguon = duyet(NGUON)
const commit = (() => {
  try { return execFileSync('git', ['-C', KIT, 'log', '-1', '--format=%H', '--', 'goi/tsumind_game_kit'], { encoding: 'utf8' }).trim() } catch { return 'khong-ro' }
})()
const { games } = JSON.parse(readFileSync(join(KIT, 'danh-muc.json'), 'utf8'))
if (process.argv.includes('--chi') && !games.some(g => g.id === chi)) { console.error(`--chi: không có game "${chi ?? ''}"`); process.exit(2) }
let lech = 0
let soRepo = 0
for (const g of games) {
  if (chi && g.id !== chi) continue
  const repo = join(GOC, g.thu_muc)
  if (!existsSync(join(repo, 'app', 'pubspec.yaml'))) continue
  soRepo++
  const dich = join(repo, 'app', 'goi', 'tsumind_game_kit')
  for (const t of duyet(dich)) {
    if (tepNguon.includes(t)) continue
    lech++
    console.log(`${che === 'apply' ? 'GỠ  ' : 'THỪA'} ${g.id}/app/goi/tsumind_game_kit/${t}`)
    if (che === 'apply') rmSync(join(dich, t))
  }
  for (const t of tepNguon) {
    const a = join(NGUON, t)
    const b = join(dich, t)
    if (existsSync(b) && readFileSync(a).equals(readFileSync(b))) continue
    lech++
    console.log(`${che === 'apply' ? 'GHI ' : 'LỆCH'} ${g.id}/app/goi/tsumind_game_kit/${t}`)
    if (che === 'apply') { mkdirSync(dirname(b), { recursive: true }); copyFileSync(a, b) }
  }
  if (che === 'apply') writeFileSync(join(dich, 'NGUON.txt'), `Chép từ TsuGameLabs/tsumind-game-kit goi/tsumind_game_kit @ ${commit}\nKHÔNG sửa ở đây: sửa ở game-kit rồi chạy tools/dong-bo-goi-flutter.mjs --apply\n`)
}
console.log(`dong-bo-goi-flutter: ${soRepo} repo có app/, ${lech} tệp ${che === 'apply' ? 'đã ghi/gỡ' : 'lệch'}`)
if (che === 'check' && lech) process.exit(1)
