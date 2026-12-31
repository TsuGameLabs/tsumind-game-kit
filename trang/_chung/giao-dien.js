// Chế độ giao diện Sáng / Tối / Hệ thống của game.tsumind.com (ECOSYSTEM_IDENTITY.md mục 4.1).
// Nạp ĐỒNG BỘ trong <head>, sau <meta name="theme-color"> và trước stylesheet, để đặt data-theme trước khi vẽ.
// Không có JavaScript: trang ở Tối (giá trị trong HTML) và không có bộ chọn.
(function () {
  'use strict'
  var KHOA = 'tsudev-theme' // TMNC-EXCEPTION: khoá chung của hệ sinh thái, ECOSYSTEM_IDENTITY.md mục 4.1
  var NEN = { dark: '#0A0A0A', light: '#EEF1F5' }
  var CHE_DO = [
    ['light', 'Sáng', 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 1v3M12 20v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M1 12h3M20 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1'],
    ['dark', 'Tối', 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z'],
    ['system', 'Hệ thống', 'M3 4h18v12H3zM8 21h8M12 16v5']
  ]
  var goc = document.documentElement
  var may = window.matchMedia('(prefers-color-scheme: dark)')
  var chuan = function (v) { return v === 'warm' ? 'light' : v === 'light' || v === 'dark' ? v : 'system' }
  var doc = function () { try { return chuan(localStorage.getItem(KHOA)) } catch (e) { return 'system' } }
  var chon = doc()
  var nut = []

  var ap = function () {
    var nen = chon === 'system' ? (may.matches ? 'dark' : 'light') : chon
    goc.setAttribute('data-theme', nen)
    var meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', NEN[nen])
    nut.forEach(function (n) {
      var dang = n.value === chon
      n.setAttribute('aria-checked', String(dang))
      n.tabIndex = dang ? 0 : -1
    })
  }
  var dat = function (v) {
    chon = v
    try { localStorage.setItem(KHOA, v) } catch (e) { /* trình duyệt chặn lưu: vẫn đổi cho lượt xem này */ }
    ap()
  }
  ap()
  may.addEventListener('change', ap)
  window.addEventListener('storage', function (e) { if (e.key === KHOA || e.key === null) { chon = doc(); ap() } })

  document.addEventListener('DOMContentLoaded', function () {
    var chan = document.querySelector('.tsumind-chan-trang')
    if (!chan) return
    chan.removeAttribute('data-theme') // chân trang theo chế độ của trang
    var nhom = document.createElement('div')
    nhom.className = 'gt-giao-dien'
    nhom.setAttribute('role', 'radiogroup')
    nhom.setAttribute('aria-label', 'Giao diện')
    var SVG = 'http://www.w3.org/2000/svg'
    nut = CHE_DO.map(function (c) {
      var n = document.createElement('button')
      n.type = 'button'
      n.value = c[0]
      n.title = c[1]
      n.setAttribute('role', 'radio')
      n.setAttribute('aria-label', c[1])
      var hinh = document.createElementNS(SVG, 'svg')
      hinh.setAttribute('viewBox', '0 0 24 24')
      hinh.setAttribute('aria-hidden', 'true')
      var net = document.createElementNS(SVG, 'path')
      net.setAttribute('d', c[2])
      hinh.appendChild(net)
      n.appendChild(hinh)
      n.addEventListener('click', function () { dat(c[0]) })
      nhom.appendChild(n)
      return n
    })
    nhom.addEventListener('keydown', function (e) {
      var buoc = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
      if (!buoc) return
      e.preventDefault()
      var ke = nut[(nut.indexOf(document.activeElement) + buoc + nut.length) % nut.length]
      dat(ke.value)
      ke.focus()
    })
    chan.appendChild(nhom)
    ap()
  })
})()
