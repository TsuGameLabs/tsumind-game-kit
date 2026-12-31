#!/usr/bin/env node
// Mô tả gói có chữ ký cho cập nhật một chạm (APP_INTEGRITY 2.7.1). Mỗi APK hoặc bộ cài Windows kèm một tệp
//   tsumind-<id>_<phiên bản>_update-<android|windows>-<abi>.json   và   <tệp đó>.sig
// ký Ed25519 bằng khoá updater RIÊNG từng game. App chỉ cài gói có mô tả đúng chữ ký của khoá đã ghim lúc dựng.
//
// CHỈ chủ dự án chạy (được gọi từ tools/ky-phat-hanh-apk.sh, tools/phat-hanh-windows.sh, tools/tao-khoa-updater.sh); agent không đọc khoá riêng.
// node tools/mo-ta-goi.mjs --cong-khai <kid> <khoá.pem>                              -> in chuỗi ghim "<kid>:<base64url>" (công khai)
// node tools/mo-ta-goi.mjs --ky <id> <phiên bản> <thư mục APK> <khoá.pem> <chuỗi ghim> -> ghi .json + .sig cạnh APK, tự kiểm lại
// node tools/mo-ta-goi.mjs --ky-windows <cùng tham số>                                -> như trên cho bộ cài Windows x64
import { createHash, createPrivateKey, createPublicKey, sign, verify } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

// Các gói của một bản, theo nền tảng (ADR-0004: Windows một gói x64).
export const GOI = {
  android: { abi: ['arm64-v8a', 'armeabi-v7a'], ten: (id, phienBan, abi) => `tsumind-${id}-${phienBan}-${abi}.apk` },
  windows: { abi: ['x64'], ten: (id, phienBan, abi) => `tsumind-${id}_${phienBan}_windows-${abi}-setup.exe` }
}
export const tenMoTa = (id, phienBan, abi, nenTang = 'android') => `tsumind-${id}_${phienBan}_update-${nenTang}-${abi}.json`
const b64 = b => Buffer.from(b).toString('base64url')

function docKhoa (tep) {
  const k = createPrivateKey(readFileSync(tep))
  if (k.asymmetricKeyType !== 'ed25519') throw new Error('khoá updater phải là Ed25519')
  return k
}
const congKhai = k => createPublicKey(k).export({ format: 'jwk' }).x

export function noiDungMoTa ({ id, phienBan, abi, tep, byte, sha256, nenTang = 'android' }) {
  return Buffer.from(JSON.stringify({ v: 1, product: id, platform: nenTang, arch: abi, version: phienBan, asset: tep, size: byte, sha256 }) + '\n')
}

// Chữ ký tách, cùng định dạng chữ ký của bản kê: base64url(header)..base64url(chữ ký trên "header.nội dung").
export function kyTach (noiDung, khoa, kid) {
  const dau = b64(JSON.stringify({ alg: 'EdDSA', kid }))
  return `${dau}..${b64(sign(null, Buffer.from(`${dau}.${b64(noiDung)}`), khoa))}`
}

export function kiemTach (noiDung, chuKy, ghim) {
  const [kid, x] = ghim.split(':')
  const phan = chuKy.trim().split('.')
  if (phan.length !== 3 || phan[1] !== '') return false
  const dau = JSON.parse(Buffer.from(phan[0], 'base64url').toString('utf8'))
  if (dau.alg !== 'EdDSA' || dau.kid !== kid) return false
  const k = createPublicKey({ key: { kty: 'OKP', crv: 'Ed25519', x }, format: 'jwk' })
  return verify(null, Buffer.from(`${phan[0]}.${b64(noiDung)}`), k, Buffer.from(phan[2], 'base64url'))
}

function main () {
  const [che, ...a] = process.argv.slice(2)
  if (che === '--cong-khai' && a.length === 2 && /^[a-z0-9-]+$/.test(a[0])) return console.log(`${a[0]}:${congKhai(docKhoa(a[1]))}`)
  if ((che === '--ky' || che === '--ky-windows') && a.length === 5 && /^\d+\.\d+\.\d+$/.test(a[1])) {
    const [id, phienBan, thuMuc, tepKhoa, ghim] = a
    const nenTang = che === '--ky' ? 'android' : 'windows'
    const kid = ghim.split(':')[0]
    const khoa = docKhoa(tepKhoa)
    // 2.7.1: khoá công khai suy ra từ khoá riêng phải trùng khoá đã ghim trong app, lệch thì dừng phát hành.
    if (`${kid}:${congKhai(khoa)}` !== ghim) throw new Error('khoá updater trên máy KHÔNG khớp khoá đã ghim trong app - dừng')
    for (const abi of GOI[nenTang].abi) {
      const tep = GOI[nenTang].ten(id, phienBan, abi)
      const apk = readFileSync(join(thuMuc, tep))
      const nd = noiDungMoTa({ id, phienBan, abi, tep, nenTang, byte: apk.length, sha256: createHash('sha256').update(apk).digest('hex') })
      const ky = kyTach(nd, khoa, kid)
      if (!kiemTach(nd, ky, ghim)) throw new Error(`${tep}: tự kiểm chữ ký trượt`)
      const ra = join(thuMuc, tenMoTa(id, phienBan, abi, nenTang))
      writeFileSync(ra, nd, { mode: 0o644 })
      writeFileSync(ra + '.sig', ky, { mode: 0o644 })
      console.log(`đã ký ${tenMoTa(id, phienBan, abi, nenTang)}`)
    }
    return
  }
  console.error('Dùng: --cong-khai <kid> <khoá.pem> | --ky|--ky-windows <id> <x.y.z> <thư mục tệp cài> <khoá.pem> <kid:khoá công khai>')
  process.exitCode = 2
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main() } catch (e) { console.error('LỖI ' + e.message); process.exitCode = 1 }
}
