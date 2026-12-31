// Nhận diện thiết bị để đưa đúng tệp APK (trang /<id>/ của game.tsumind.com). Chạy hoàn toàn trên máy người xem: không gửi đi
// đâu, không lưu gì. Không có JavaScript thì trang vẫn còn hai liên kết tải (64-bit và 32-bit).
(function (goc) {
  'use strict'

  function soSanhPhienBan (a, b) {
    var x = String(a).split('.')
    var y = String(b).split('.')
    for (var i = 0; i < Math.max(x.length, y.length); i++) {
      var d = (parseInt(x[i], 10) || 0) - (parseInt(y[i], 10) || 0)
      if (d) return d
    }
    return 0
  }

  // Trình duyệt nhúng trong app nhắn tin / mạng xã hội thường chặn tải tệp.
  function trinhDuyetNhung (ua) {
    if (/Zalo/i.test(ua)) return 'Zalo'
    if (/FBAN|FBAV|FB_IAB|Messenger/i.test(ua)) return 'Facebook hoặc Messenger'
    if (/Instagram/i.test(ua)) return 'Instagram'
    if (/TikTok|musical_ly|BytedanceWebview/i.test(ua)) return 'TikTok'
    if (/; wv\)/.test(ua)) return 'một ứng dụng khác'
    return ''
  }

  // tt: { ua, platform, diemCham, uach: { platform, platformVersion, architecture, bitness } }
  // Kết quả: { he, phienBan, tep: '64' | '32', chac, nhung }. `he` là 'android' hoặc tên hệ không hỗ trợ.
  function phanLoai (tt) {
    var ua = tt.ua || ''
    var may = tt.platform || ''
    var ch = tt.uach || {}
    var android = /Android/i.test(ua) || ch.platform === 'Android'
    if (!android) {
      var he = 'thiết bị này'
      if (/iPhone|iPod/.test(ua)) he = 'iPhone'
      else if (/iPad/.test(ua) || (/Macintosh/.test(ua) && tt.diemCham > 1)) he = 'iPad'
      else if (/HarmonyOS|OpenHarmony/i.test(ua)) he = 'HarmonyOS'
      else if (/Windows/.test(ua)) he = 'Windows'
      else if (/CrOS/.test(ua)) he = 'ChromeOS'
      else if (/Macintosh|Mac OS X/.test(ua)) he = 'máy Mac'
      else if (/Linux|X11/.test(ua)) he = 'Linux'
      return { he: he, phienBan: '', tep: '64', chac: true, nhung: '' }
    }
    var m = /Android (\d+(?:\.\d+)*)/i.exec(ua)
    var phienBan = (ch.platform === 'Android' && ch.platformVersion) || (m ? m[1] : '')
    // Trình duyệt chạy 32-bit chứng tỏ máy cài được app 32-bit, nên bản 32-bit chắc chắn cài được (máy chỉ 64-bit không có
    // trình duyệt 32-bit). "Linux armv81" (số 1 ở cuối) là chuỗi cố định của trình duyệt, không nói gì về máy.
    var t32 = ch.bitness === '32' || /armv[67]l|armv8l/.test(may + ' ' + ua)
    var t64 = ch.bitness === '64' || /aarch64|arm64/i.test(may + ' ' + ua)
    var x86 = ch.architecture === 'x86' || /i686|x86/i.test(may + ' ' + ua)
    if (x86) return { he: 'android', phienBan: phienBan, tep: '64', chac: false, nhung: trinhDuyetNhung(ua) }
    return { he: 'android', phienBan: phienBan, tep: t32 ? '32' : '64', chac: t32 || t64, nhung: trinhDuyetNhung(ua) }
  }

  // Đổi kết quả nhận diện thành trạng thái trang. Tách khỏi DOM để kiểm thử được.
  // windows: 'da-co' | 'sap-co' khi trò chơi có cả bản Windows, bỏ trống khi chỉ có Android.
  function noiDung (kq, toiThieu, diaChi, windows) {
    if (kq.he === 'Windows' && windows) {
      return {
        kieu: windows === 'da-co' ? 'ho-tro' : 'khong-ho-tro',
        tin: (windows === 'da-co' ? 'Bạn đang dùng Windows: hãy chọn bản cài cho Windows ở ngay bên dưới.' : 'Bạn đang dùng Windows. Bản cài cho Windows sắp ra mắt.') +
          ' Bản Android dành cho điện thoại, máy tính bảng chạy Android ' + toiThieu + ' trở lên.',
        tep: '64',
        chepSang: true,
        anNut: true
      }
    }
    if (kq.he !== 'android') {
      var tin = kq.he === 'thiết bị này'
        ? 'Trò chơi hiện chỉ có bản cho điện thoại, máy tính bảng Android. Tệp cài đặt chưa được phổ biến đến thiết bị bạn đang dùng.'
        : 'Bạn đang dùng ' + kq.he + '. Tệp cài đặt chưa được phổ biến đến thiết bị này; trò chơi hiện chỉ có bản cho điện thoại, máy tính bảng Android.'
      return { kieu: 'khong-ho-tro', tin: tin + ' Để cài, hãy mở ' + diaChi + ' trên máy Android ' + toiThieu + ' trở lên.', tep: '64', chepSang: !/^(iPhone|iPad)$/.test(kq.he) }
    }
    if (kq.phienBan && soSanhPhienBan(kq.phienBan, toiThieu) < 0) {
      return { kieu: 'khong-ho-tro', tin: 'Máy của bạn chạy Android ' + kq.phienBan + '. Trò chơi cần Android ' + toiThieu + ' trở lên nên chưa có tệp cài đặt cho máy này.', tep: kq.tep, chepSang: false }
    }
    var loi = kq.nhung
      ? 'Bạn đang mở trang trong ' + kq.nhung + ', nơi thường chặn tải tệp. Nếu bấm nút mà không tải, hãy mở menu của trang và chọn "Mở bằng trình duyệt".'
      : kq.chac
        ? 'Đã chọn sẵn tệp phù hợp với máy của bạn.'
        : 'Đã chọn sẵn tệp phù hợp với hầu hết máy Android hiện nay.'
    return { kieu: kq.nhung ? 'luu-y' : 'ho-tro', tin: loi, tep: kq.tep, chepSang: false }
  }

  function ganTep (a, khoi, tep) {
    a.setAttribute('href', khoi.getAttribute('data-tep-' + tep))
  }

  function ve (khoi, kq) {
    var nd = noiDung(kq, khoi.getAttribute('data-android-toi-thieu'), khoi.getAttribute('data-dia-chi'), khoi.getAttribute('data-windows'))
    var chon = function (t) { return khoi.querySelector('[data-tai="' + t + '"]') }
    var chinh = chon('chinh')
    var khac = chon('khac')
    var tin = chon('tin')
    var doi = nd.tep === '64' ? '32' : '64'
    ganTep(chinh, khoi, nd.tep)
    chon('mb').textContent = khoi.getAttribute('data-mb-' + nd.tep)
    var lienKet = khac.querySelector('a')
    ganTep(lienKet, khoi, doi)
    lienKet.textContent = (doi === '32' ? 'Tải bản cho máy đời cũ, 32-bit (' : 'Tải bản 64-bit (') + khoi.getAttribute('data-mb-' + doi) + ')'
    tin.textContent = nd.tin
    tin.hidden = false
    khoi.setAttribute('data-kieu', nd.kieu)
    var khong = nd.kieu === 'khong-ho-tro' || nd.anNut === true
    chinh.hidden = khong
    khac.hidden = khong
    chon('chep').hidden = !(khong && nd.chepSang)
    // Máy không cài được và cũng không chép tệp đi được (iPhone, iPad, Android quá cũ): phần hướng dẫn cài chỉ gây rối.
    var cachCai = document.getElementById('cach-cai')
    if (cachCai) cachCai.hidden = khong && !nd.chepSang
  }

  goc.TsuTaiApp = { phanLoai: phanLoai, noiDung: noiDung }
  if (typeof document === 'undefined') return

  var khoi = document.querySelector('[data-tai-app]')
  if (!khoi) return
  var tt = { ua: navigator.userAgent, platform: navigator.platform, diemCham: navigator.maxTouchPoints || 0 }
  ve(khoi, phanLoai(tt))
  var uad = navigator.userAgentData
  if (uad && uad.platform === 'Android' && uad.getHighEntropyValues) {
    uad.getHighEntropyValues(['architecture', 'bitness', 'platformVersion']).then(function (v) {
      tt.uach = { platform: 'Android', platformVersion: v.platformVersion, architecture: v.architecture, bitness: v.bitness }
      ve(khoi, phanLoai(tt))
    }, function () { /* trình duyệt từ chối cho biết: giữ kết quả từ User-Agent */ })
  }
})(typeof window === 'undefined' ? globalThis : window)
