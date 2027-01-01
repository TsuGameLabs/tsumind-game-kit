import 'package:flutter/foundation.dart';

import 'dong_bo.dart';
import 'kho_dam_may.dart';

/// Một người đã đăng nhập. [id] chỉ dùng để phân biệt tài khoản; không lưu, không gửi đi đâu.
class NguoiChoi {
  const NguoiChoi({required this.id, required this.tenHien});
  final String id;
  final String tenHien;
}

/// Một cách đăng nhập (Google; cách khác thêm sau). Chỉ dựng nút khi [sanSang].
abstract interface class CachDangNhap {
  String get ten;

  /// Sai khi bản build chưa có mã ứng dụng, hoặc nền tảng không hỗ trợ: không hiện nút chết.
  bool get sanSang;

  /// `null` khi người chơi tự đóng hộp chọn tài khoản.
  Future<NguoiChoi?> dangNhap();
  KhoDamMay kho(String idGame);
  Future<void> dangXuat();

  /// Thu hồi quyền đã cấp cho TsuMIND. Với Google, việc này áp cho MỌI trò chơi chung dự án Google Cloud.
  Future<void> thuHoi();
}

/// Tài khoản là tuỳ chọn: trò chơi chơi đủ khi chưa đăng nhập, và không tự mở hộp đăng nhập.
class TaiKhoan extends ChangeNotifier {
  TaiKhoan({required this.cach, required this.dongBo});

  final CachDangNhap cach;
  final DongBoTienDo dongBo;

  NguoiChoi? _nguoi;
  bool _dangLam = false;
  NguoiChoi? get nguoi => _nguoi;
  bool get dangLam => _dangLam;

  Future<T> _mot<T>(Future<T> Function() viec) async {
    if (_dangLam) throw StateError('đang làm việc khác');
    _dangLam = true;
    notifyListeners();
    try {
      return await viec();
    } finally {
      _dangLam = false;
      notifyListeners();
    }
  }

  Future<bool> dangNhap() => _mot(() async {
    if (!cach.sanSang) throw StateError('${cach.ten} chưa sẵn sàng');
    return (_nguoi = await cach.dangNhap() ?? _nguoi) != null;
  });

  Future<KetQuaDongBo> dongBoNgay({GiuBen? giu}) =>
      _mot(() => dongBo.chay(cach.kho(dongBo.idGame), taiKhoan: _canNguoi().id, giu: giu));

  Future<void> dangXuat() => _mot(() async {
    await cach.dangXuat();
    _nguoi = null;
  });

  /// Xoá tài khoản khỏi trò chơi: xoá bản trên đám mây TRƯỚC, lỗi thì ném ra và vẫn giữ phiên để thử lại, không báo
  /// là đã xoá. Tiến độ trên máy giữ nguyên; xoá tiến độ trên máy là nút riêng ở màn Cài đặt.
  Future<void> xoaTaiKhoan({bool thuHoiQuyen = false}) => _mot(() async {
    _canNguoi();
    await cach.kho(dongBo.idGame).xoa();
    await dongBo.quenDau();
    await (thuHoiQuyen ? cach.thuHoi() : cach.dangXuat());
    _nguoi = null;
  });

  NguoiChoi _canNguoi() => _nguoi ?? (throw StateError('chưa đăng nhập'));
}
