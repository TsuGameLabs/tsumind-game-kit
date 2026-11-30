// Kiểm thử lõi game dùng chung (khung/web/shared/tsumind-game-core.js). Chạy: node --test tests/*.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  nhanBietNenTang, apNenTang, taoKhoLuu, taoVongLap, tuTamDung, moKhoaAmThanh, taoDauVao
} from '../khung/web/shared/tsumind-game-core.js'

const media = (khop = []) => q => ({ matches: khop.includes(q) })

function khoGia () {
  const m = new Map()
  return { m, getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: k => m.delete(k) }
}

test('nhận biết nền tảng', () => {
  assert.deepEqual(nhanBietNenTang({ matchMedia: media() }), { kieu: 'web', dataPlatform: 'web', cam: false })
  assert.equal(nhanBietNenTang({ __TAURI_INTERNALS__: {}, matchMedia: media() }).dataPlatform, 'desktop')
  assert.equal(nhanBietNenTang({ Capacitor: { isNativePlatform: () => true } }).kieu, 'capacitor')
  assert.equal(nhanBietNenTang({ Capacitor: { isNativePlatform: () => false }, matchMedia: media() }).kieu, 'web')
  assert.equal(nhanBietNenTang({ matchMedia: media(['(display-mode: standalone)']) }).kieu, 'pwa')
  assert.equal(nhanBietNenTang({ matchMedia: media(['(pointer: coarse)']) }).cam, true)
  const thuoc = {}
  apNenTang({ kieu: 'tauri', dataPlatform: 'desktop', cam: false }, { body: { setAttribute: (k, v) => { thuoc[k] = v } } })
  assert.deepEqual(thuoc, { 'data-platform': 'desktop', 'data-runtime': 'tauri' })
})

test('kho lưu: mặc định, ghi/đọc, không chia sẻ tham chiếu', () => {
  const kho = khoGia()
  const s = taoKhoLuu({ khoa: 'g', phienBan: 1, macDinh: { diem: 0, ds: [] }, kho, gio: () => 42 })
  const a = s.doc()
  a.ds.push(1)
  assert.deepEqual(s.doc(), { diem: 0, ds: [] })
  assert.equal(s.ghi({ diem: 7, ds: [1] }), true)
  assert.deepEqual(JSON.parse(kho.m.get('g')), { v: 1, data: { diem: 7, ds: [1] }, luc: 42 })
  assert.deepEqual(s.doc(), { diem: 7, ds: [1] })
  s.xoa()
  assert.equal(kho.m.has('g'), false)
})

test('kho lưu: di trú, trường mới lấy mặc định', () => {
  const kho = khoGia()
  kho.setItem('g', JSON.stringify({ v: 1, data: { score: 5 } }))
  const s = taoKhoLuu({
    khoa: 'g', phienBan: 3, macDinh: { diem: 0, amLuong: 0.8, cap: 1 }, kho,
    diTru: { 1: d => ({ diem: d.score }), 2: d => ({ ...d, cap: 2 }) }
  })
  assert.deepEqual(s.doc(), { diem: 5, amLuong: 0.8, cap: 2 })
  const thieu = taoKhoLuu({ khoa: 'g', phienBan: 2, macDinh: {}, kho })
  assert.throws(() => thieu.doc(), /thiếu diTru\[1\]/)
})

test('kho lưu: dữ liệu hỏng được cất riêng; bản mới hơn thì chỉ đọc', () => {
  const kho = khoGia()
  kho.setItem('g', '{hỏng')
  const s = taoKhoLuu({ khoa: 'g', phienBan: 1, macDinh: { diem: 0 }, kho })
  assert.deepEqual(s.doc(), { diem: 0 })
  assert.equal(kho.m.get('g.hong'), '{hỏng')

  kho.setItem('g', JSON.stringify({ v: 9, data: { diem: 99 } }))
  assert.deepEqual(s.doc(), { diem: 0 })
  assert.equal(s.chiDoc, true)
  assert.equal(s.ghi({ diem: 1 }), false)
  assert.equal(JSON.parse(kho.m.get('g')).v, 9, 'không ghi đè tiến độ của bản mới hơn')
})

test('kho lưu: kho ném lỗi (hết hạn mức) không làm sập game', () => {
  const kho = { getItem: () => { throw new Error('x') }, setItem: () => { throw new Error('quota') }, removeItem: () => {} }
  const s = taoKhoLuu({ khoa: 'g', phienBan: 1, macDinh: { a: 1 }, kho })
  assert.deepEqual(s.doc(), { a: 1 })
  assert.equal(s.ghi({ a: 2 }), false)
  assert.throws(() => taoKhoLuu({ khoa: '', phienBan: 1, macDinh: {} }), TypeError)
})

test('vòng lặp: số bước không phụ thuộc tần số màn hình, chặn khung quá dài', () => {
  for (const hz of [30, 60, 144]) {
    let cb = null
    let buoc = 0
    let alpha = -1
    const vl = taoVongLap({ buoc: 1 / 60, capNhat: () => { buoc++ }, ve: a => { alpha = a }, raf: f => { cb = f; return 1 }, huyRaf: () => {} })
    vl.batDau()
    for (let i = 0; i <= hz; i++) cb((i * 1000) / hz) // đúng 1 giây
    assert.ok(Math.abs(buoc - 60) <= 1, `${hz} Hz -> ${buoc} bước`)
    assert.ok(alpha >= 0 && alpha < 1)
    vl.dung()
    assert.equal(vl.dangChay, false)
  }
  let cb = null
  let buoc = 0
  const vl = taoVongLap({ capNhat: () => { buoc++ }, raf: f => { cb = f; return 1 }, huyRaf: () => {} })
  vl.batDau()
  cb(0)
  cb(60_000) // tab ngủ 60 giây
  assert.equal(buoc, 15, 'chỉ chạy bù tối đa 0,25 giây')
})

test('tự tạm dừng khi ẩn / mất focus', () => {
  const w = new EventTarget()
  const doc = Object.assign(new EventTarget(), { hidden: false })
  const ghi = []
  const go = tuTamDung({ w, doc, tamDung: () => ghi.push('dung'), tiepTuc: () => ghi.push('tiep') })
  w.dispatchEvent(new Event('blur'))
  doc.hidden = true
  doc.dispatchEvent(new Event('visibilitychange'))
  doc.hidden = false
  doc.dispatchEvent(new Event('visibilitychange'))
  w.dispatchEvent(new Event('focus'))
  assert.deepEqual(ghi, ['dung', 'tiep'])
  go()
  w.dispatchEvent(new Event('blur'))
  assert.deepEqual(ghi, ['dung', 'tiep'])
})

test('mở khoá âm thanh ở thao tác đầu rồi tự gỡ', async () => {
  const dich = new EventTarget()
  const ctx = { state: 'suspended', goi: 0, resume () { this.goi++; this.state = 'running'; return Promise.resolve() } }
  moKhoaAmThanh(ctx, dich)
  dich.dispatchEvent(new Event('pointerdown'))
  await new Promise(r => setImmediate(r))
  dich.dispatchEvent(new Event('keydown'))
  assert.equal(ctx.goi, 1)
})

test('đầu vào: phím, chạm, tay cầm, vừa nhấn / vừa nhả, bỏ qua ô nhập', () => {
  const dich = new EventTarget()
  let nutA = false
  const dv = taoDauVao({ nhay: ['Space', 'cham', 'tay:0'], trai: ['ArrowLeft'] }, {
    dich, layTayCam: () => [null, { connected: true, buttons: [{ pressed: nutA }] }]
  })
  const phim = (loai, code, target) => { const e = new Event(loai); e.code = code; if (target) Object.defineProperty(e, 'target', { value: target }); dich.dispatchEvent(e) }

  phim('keydown', 'Space')
  dv.capNhat()
  assert.equal(dv.vuaNhan('nhay'), true)
  dv.capNhat()
  assert.equal(dv.giu('nhay'), true)
  assert.equal(dv.vuaNhan('nhay'), false)
  phim('keyup', 'Space')
  dv.capNhat()
  assert.equal(dv.vuaNha('nhay'), true)

  dich.dispatchEvent(new Event('pointerdown'))
  dv.capNhat()
  assert.equal(dv.giu('nhay'), true)
  dich.dispatchEvent(new Event('pointerup'))
  nutA = true
  dv.capNhat()
  assert.equal(dv.giu('nhay'), true, 'tay cầm nút A')
  nutA = false

  phim('keydown', 'ArrowLeft', { tagName: 'INPUT' })
  dv.capNhat()
  assert.equal(dv.giu('trai'), false, 'gõ trong ô nhập không điều khiển game')
  phim('keydown', 'ArrowLeft')
  dich.dispatchEvent(new Event('blur'))
  dv.capNhat()
  assert.equal(dv.giu('trai'), false, 'mất focus thì thả mọi phím')
  dv.go()
  phim('keydown', 'Space')
  dv.capNhat()
  assert.equal(dv.giu('nhay'), false)
})
