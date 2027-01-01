import 'dart:convert';

import 'package:cryptography/cryptography.dart';

import '../kho_luu.dart';
import 'kho_dam_may.dart';

enum KetQuaDongBo {
  khongDoi,
  daGuiLen,

  /// Dữ liệu trên máy vừa bị thay: nơi gọi PHẢI dựng lại dịch vụ (`SoKyLuc`, ví, bộ sưu tập) rồi mới cho chơi tiếp,
  /// nếu không bản cũ trong bộ nhớ sẽ ghi đè bản vừa tải.
  daTaiVe,

  /// Hai bên cùng đổi: hỏi người chơi rồi gọi lại với [GiuBen].
  canChon,
}

enum GiuBen { mayNay, damMay }

/// Đồng bộ tiến độ một trò chơi giữa máy và [KhoDamMay].
///
/// So ba bên với lần đồng bộ trước: chỉ một bên đổi thì tự làm, cả hai cùng đổi thì không tự ghi đè.
class DongBoTienDo {
  DongBoTienDo({required this.noi, required this.idGame, Set<String>? tienTo}) : tienTo = tienTo ?? {idGame};

  final NoiLuu noi;
  final String idGame;

  /// Tiền tố khoá được mang đi. Có trò chơi lưu ví hoa, bộ sưu tập dưới tiền tố khác id của nó.
  final Set<String> tienTo;

  /// Của riêng từng máy: cài đặt, tuỳ chọn, âm thanh, bản hỏng giữ lại, dấu đồng bộ.
  static const _rieng = {'cai-dat', 'tuy-chon', 'am-thanh', 'dong-bo'};
  static const phienBan = 1;

  String get _khoaDau => '$idGame.dong-bo';

  bool _mangDi(String khoa) {
    final t = tienTo.where((t) => khoa.startsWith('$t.'));
    if (t.isEmpty || khoa.endsWith('.hong')) return false;
    return !_rieng.contains(khoa.substring(t.first.length + 1).split('.').first);
  }

  Map<String, String> _chup() {
    final tat = noi.tatCa();
    final khoa = tat.keys.where(_mangDi).toList()..sort();
    return {for (final k in khoa) k: tat[k]!};
  }

  String _dong(Map<String, String> du) => jsonEncode({'v': phienBan, 'game': idGame, 'du': du});

  Map<String, String> _mo(String tho) {
    final goc = jsonDecode(tho);
    if (goc is! Map<String, Object?> || goc['game'] != idGame) throw const FormatException('không phải bản tiến độ này');
    final v = goc['v'], du = goc['du'];
    if (v is! int || v > phienBan) throw const FormatException('bản tiến độ từ app mới hơn');
    if (du is! Map<String, Object?>) throw const FormatException('thiếu du');
    final khoa = du.keys.where((k) => _mangDi(k) && du[k] is String).toList()..sort();
    return {for (final k in khoa) k: du[k]! as String};
  }

  /// Gắn cả tài khoản: đổi tài khoản thì dấu cũ không khớp, nên không tự ghi đè tiến độ của tài khoản kia.
  Future<String> _dau(String taiKhoan, String noiDung) async =>
      base64Encode((await Sha256().hash(utf8.encode('$taiKhoan\n$noiDung'))).bytes);

  Future<KetQuaDongBo> chay(KhoDamMay kho, {required String taiKhoan, GiuBen? giu}) async {
    final may = _chup();
    final tho = await kho.doc();
    final xa = tho == null ? null : _mo(tho);
    final dMay = await _dau(taiKhoan, _dong(may));
    final dXa = xa == null ? null : await _dau(taiKhoan, _dong(xa));
    if (dMay == dXa) {
      await noi.ghi(_khoaDau, dMay);
      return KetQuaDongBo.khongDoi;
    }
    if (xa == null && may.isEmpty) return KetQuaDongBo.khongDoi;
    final truoc = noi.doc(_khoaDau);
    final chon =
        giu ??
        (xa == null || dXa == truoc
            ? GiuBen.mayNay
            : may.isEmpty || dMay == truoc
            ? GiuBen.damMay
            : null);
    if (chon == null) return KetQuaDongBo.canChon;
    if (chon == GiuBen.mayNay || xa == null) {
      await kho.ghi(_dong(may));
      await noi.ghi(_khoaDau, dMay);
      return KetQuaDongBo.daGuiLen;
    }
    // Dấu ghi sau cùng: đứt giữa chừng thì lần sau hỏi lại chứ không coi là đã khớp.
    await noi.xoa(_khoaDau);
    for (final e in xa.entries) {
      await noi.ghi(e.key, e.value);
    }
    for (final k in may.keys.where((k) => !xa.containsKey(k))) {
      await noi.xoa(k);
    }
    await noi.ghi(_khoaDau, dXa!);
    return KetQuaDongBo.daTaiVe;
  }

  Future<void> quenDau() => noi.xoa(_khoaDau);
}
