import 'dart:convert';
import 'dart:typed_data';

import 'package:flutter_test/flutter_test.dart';
import 'package:tsumind_game_kit/tsumind_game_kit.dart';

class KhoGia implements KhoDamMay {
  String? du;
  bool hong = false;
  @override
  Future<String?> doc() async => du;
  @override
  Future<void> ghi(String n) async => du = n;
  @override
  Future<void> xoa() async => hong ? throw const LoiDamMay(500) : du = null;
}

class CachGia implements CachDangNhap {
  CachGia(this.k, {this.sanSang = true});
  final KhoGia k;
  final viec = <String>[];
  @override
  final bool sanSang;
  @override
  String get ten => 'Giả';
  @override
  Future<NguoiChoi?> dangNhap() async => const NguoiChoi(id: 'a', tenHien: 'A');
  @override
  KhoDamMay kho(String idGame) => k;
  @override
  Future<void> dangXuat() async => viec.add('xuat');
  @override
  Future<void> thuHoi() async => viec.add('thu-hoi');
}

void main() {
  DongBoTienDo db(NoiLuuBoNho n) => DongBoTienDo(noi: n, idGame: 'g');
  NoiLuuBoNho may(String v) => NoiLuuBoNho()..du['g.ky-luc.du-lieu'] = v;

  group('DongBoTienDo', () {
    test('chỉ mang tiến độ của trò chơi, không mang cài đặt và bản hỏng', () async {
      final n = may('1')..du.addAll({'g.cai-dat.du-lieu': 'x', 'g.ky-luc.hong': 'x', 'khac.ky-luc.du-lieu': 'x', 'gg.a': 'x'});
      final k = KhoGia();
      expect(await db(n).chay(k, taiKhoan: 'a'), KetQuaDongBo.daGuiLen);
      expect((jsonDecode(k.du!) as Map<String, Object?>)['du'], {'g.ky-luc.du-lieu': '1'});
      expect(await db(n).chay(k, taiKhoan: 'a'), KetQuaDongBo.khongDoi);
    });

    test('máy mới tải về; đổi một bên thì theo bên đổi', () async {
      final k = KhoGia(), a = may('1'), b = NoiLuuBoNho();
      await db(a).chay(k, taiKhoan: 'a');
      expect(await db(b).chay(k, taiKhoan: 'a'), KetQuaDongBo.daTaiVe);
      expect(b.du['g.ky-luc.du-lieu'], '1');
      b.du['g.ky-luc.du-lieu'] = '2';
      expect(await db(b).chay(k, taiKhoan: 'a'), KetQuaDongBo.daGuiLen);
      expect(await db(a).chay(k, taiKhoan: 'a'), KetQuaDongBo.daTaiVe);
      expect(a.du['g.ky-luc.du-lieu'], '2');
    });

    test('hai bên cùng đổi: hỏi, không ghi đè; chọn bên nào theo bên đó', () async {
      final k = KhoGia(), a = may('1'), b = may('2')..du['g.hoa.du-lieu'] = '9';
      await db(a).chay(k, taiKhoan: 'a');
      final truoc = k.du;
      expect(await db(b).chay(k, taiKhoan: 'a'), KetQuaDongBo.canChon);
      expect(k.du, truoc);
      expect(b.du['g.ky-luc.du-lieu'], '2');
      expect(await db(b).chay(k, taiKhoan: 'a', giu: GiuBen.damMay), KetQuaDongBo.daTaiVe);
      expect(b.du['g.ky-luc.du-lieu'], '1');
      expect(b.du.containsKey('g.hoa.du-lieu'), isFalse);
    });

    test('đổi tài khoản: không tự ghi đè tiến độ của tài khoản kia', () async {
      final n = may('1'), k1 = KhoGia(), k2 = KhoGia();
      await db(n).chay(k1, taiKhoan: 'a');
      await db(may('2')).chay(k2, taiKhoan: 'b');
      expect(await db(n).chay(k2, taiKhoan: 'b'), KetQuaDongBo.canChon);
    });

    test('bản đám mây hỏng, của trò chơi khác hay từ app mới hơn: báo lỗi, không đụng dữ liệu', () async {
      for (final x in ['{', '{"v":1,"game":"khac","du":{}}', '{"v":9,"game":"g","du":{}}']) {
        final n = may('1'), k = KhoGia()..du = x;
        await expectLater(db(n).chay(k, taiKhoan: 'a'), throwsFormatException);
        expect(n.du, {'g.ky-luc.du-lieu': '1'});
        expect(k.du, x);
      }
    });
  });

  group('TaiKhoan', () {
    test('xoá: mất bản đám mây, giữ tiến độ trên máy', () async {
      final n = may('1'), c = CachGia(KhoGia());
      final t = TaiKhoan(cach: c, dongBo: db(n));
      await t.dangNhap();
      await t.dongBoNgay();
      await t.xoaTaiKhoan(thuHoiQuyen: true);
      expect(c.k.du, isNull);
      expect(c.viec, ['thu-hoi']);
      expect(t.nguoi, isNull);
      expect(n.du, {'g.ky-luc.du-lieu': '1'});
    });

    test('xoá đám mây lỗi: không báo đã xoá, còn phiên để thử lại', () async {
      final c = CachGia(KhoGia()..hong = true);
      final t = TaiKhoan(cach: c, dongBo: db(may('1')));
      await t.dangNhap();
      await expectLater(t.xoaTaiKhoan(), throwsA(isA<LoiDamMay>()));
      expect(t.nguoi, isNotNull);
      expect(t.dangLam, isFalse);
      expect(c.viec, isEmpty);
    });

    test('chưa sẵn sàng hoặc chưa đăng nhập thì từ chối', () async {
      final t = TaiKhoan(cach: CachGia(KhoGia(), sanSang: false), dongBo: db(may('1')));
      await expectLater(t.dangNhap(), throwsStateError);
      await expectLater(t.dongBoNgay(), throwsStateError);
    });
  });

  group('KhoDriveRieng', () {
    late List<(String, Uri, Map<String, String>, String)> goi;
    KhoDriveRieng kho(List<String> id, {int ma = 200}) {
      goi = [];
      return KhoDriveRieng(
        idGame: 'g',
        layThe: () async => 'the',
        goi: (c, u, d, t) async {
          goi.add((c, u, d, t == null ? '' : utf8.decode(t)));
          final tim = c == 'GET' && u.path == '/drive/v3/files';
          final than = tim ? jsonEncode({'files': [for (final i in id) {'id': i}]}) : 'nd';
          return (ma: tim ? 200 : ma, than: Uint8List.fromList(utf8.encode(than)));
        },
      );
    }

    test('chỉ đọc trong appDataFolder, thẻ nằm ở tiêu đề', () async {
      expect(await kho([]).doc(), isNull);
      expect(goi.single.$2.queryParameters['spaces'], 'appDataFolder');
      expect(goi.single.$3['authorization'], 'Bearer the');
      expect(goi.single.$2.toString(), isNot(contains('Bearer')));
      expect(await kho(['1', '2']).doc(), 'nd');
      expect(goi.last.$2.path, '/drive/v3/files/1');
    });

    test('chưa có thì tạo trong appDataFolder, có rồi thì sửa', () async {
      await kho([]).ghi('{}');
      expect(goi.last.$1, 'POST');
      expect(goi.last.$4, contains('"parents":["appDataFolder"]'));
      await kho(['1']).ghi('{}');
      expect((goi.last.$1, goi.last.$4), ('PATCH', '{}'));
    });

    test('xoá mọi bản trùng; 404 là đã xoá; lỗi khác thì ném', () async {
      await kho(['1', '2'], ma: 404).xoa();
      expect(goi.where((g) => g.$1 == 'DELETE').length, 2);
      await expectLater(kho(['1'], ma: 401).xoa(), throwsA(isA<LoiDamMay>().having((e) => e.hetPhien, 'hetPhien', isTrue)));
    });
  });
}
