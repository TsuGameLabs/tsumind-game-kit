# STATE.md - Trạng thái project

> **Phiên kế tiếp (phiếu toàn hệ 20261117-P2):** đọc `~/projects/logs/handover/20261117-P2_ke-hoach-phan-phoi-tin-cay-da-nen-tang.md` hàng 11 (`tsugamelabs`) ở mục 3
> + `.standards/docs/DISTRIBUTION_TRUST.md` (chuẩn v3.7.0) + `.standards/docs/VERSIONING.md` mục 2. Khuôn thẻ/tên tệp mới chỉ áp
> cho bản phát hành KẾ TIẾP, đọc mục 2.4 (updater đã cài) trước khi đổi.

> Agent đọc file này ở đầu mỗi phiên và cập nhật ở cuối mỗi phiên.
> Quy trình: `.standards/docs/AGENT_PROTOCOL.md`.

## Hàng đợi task (làm từ trên xuống)

- [ ] **Bản 1.2.0 / 1.3.0 (LM, 02/01/2027)**: đã ký và công bố Lật, Nối, Núi Cấm, Chim 1.2.0 và Luyện Gõ Phím 1.3.0 (Android + Windows). Có bộ hình mới:
  "Thiên nhiên Việt Nam" (Lật), "Chợ nổi miền Tây" (Nối), vách đá mềm (Chim), hiệu ứng ghép (Núi Cấm), phím nổi (Luyện Gõ Phím); gói chung 0.6.0.
  1.1.2 / 1.2.2 đã công bố cùng ngày nhưng KHÔNG đưa lên trang, thay bằng bản này. Máy ảo GitHub (`thu-may-ao.yml`): cả 5 đạt, riêng Núi Cấm và Chim
  đạt bằng Skia vì máy ảo sập khi dùng Impeller (bản cũ cũng vậy). CHƯA thử trên máy thật, chưa thử Windows thật.
  ĐÃ LÊN TRANG 02/01/2027 (PR #86, `a903598`): tệp tải về khớp SHA-256, bản kê `versions.json` ghi 1.2.0 và 1.3.0 (Android, Windows).
  1.2.1 / 1.3.1 đã ký thử, CHƯA đăng: số đo điện thoại thật ở PLAN G16, ba game phải đo lại. Còn thử Windows thật.
  Bộ quy ước v14.2.0 (ADR-0072) buộc có hai lối vào trước lần phát hành kế, trừ bản vá lỗi nghiêm trọng: chủ dự án ĐÃ CHỐT 02/01/2027: 1.2.1 / 1.3.1 là bản vá, đăng ngay khi đo đạt G16; đăng nhập làm ở bản kế (PLAN G15).
- [x] **BG-0043 (phiếu ĐÓNG 02/01/2027, còn A5: chủ dự án xoá 4 Pages cũ)**: gỡ tên miền khỏi 4 Pages cũ, rà cổng ADR-0002 mục 3.4, làm lại giao diện 5 game, bản 1.1.0.
  01/01/2027 (LM): 1.1.1 đã lên trang và bản kê ghi 1.1.1 cho cả 5 game. CHỦ DỰ ÁN ĐỔI HƯỚNG 01/01/2027: Luyện Gõ Phím SONG SONG Android + Windows (ADR-0005),
  repo công khai là chủ ý, game mới tên Hợp Nhất Hình Tròn (PLAN G9, G10). Bản Windows: repo game #64, gói chung 0.4.0,
  `tools/phat-hanh-windows.sh`, bản kê kênh `windows`. CI Windows cài, mở, cập nhật, gỡ đạt. Repo game `main` `08cc2b0` xanh cả Android và Windows. 1.2.0 KHÔNG đăng (Android không gõ được dấu: `enableSuggestions: false` bị bàn phím coi là ô mật khẩu), thay bằng 1.2.1.
  1.2.1 ĐÃ CÔNG BỐ 01/01/2027 cho cả hai nền tảng (chủ dự án cho phép agent tự ký lượt này). Laban Key trên máy ảo Android 11: Telex ra "yêu sáu chiều"; bản lỗi để nguyên "yeeu".
  Đạt trên SM-M325FV (Android 13) với APK đã phát hành: Telex và VNI, Laban Key và bàn phím Samsung, bài Từ. CHƯA thử: 5 loại bài còn lại, máy Windows thật. Khung có nhóm kiểm 9 chặn lỗi này (#75, phiếu DELL: kênh #47).
  Hợp Nhất Hình Tròn: `dell` giữ repo và thử máy thật, 1.0.2 (vật thả thẳng đứng lăn xuống, hộp kết quả mở mượt hơn) đã ký trên `lm` (máy `dell` không có tệp khoá) và đăng 02/01/2027, đã ghim APK vào danh mục. Núi Cấm 3D: nháp 0.94.0 đã ký, chờ phiên `tsumind-nuicam3d` thử máy thật.
  Runner `dell` ngừng nhận việc: đã xoá biến `CI_RUNNER` (trước là `tsu-ci`) ở game-kit,
  noi-hinh-giong-nhau, luyen-go-phim; ba game kia vẫn `tsu-ci`.
  Đọc `logs/handover/20261227_BG-0043_hoan-thien-giao-dien-5-game-va-go-pages.md`.
  30/12/2026 (LM): phần A (A0-A4), B1, B2, C1-C6 XONG. 5 giao diện 1.1.0 đã gộp vào `main` từng repo; gói chung #53. 4 game đã gỡ khỏi Pages,
  DNS `AAAA 100::` proxied, 301 đạt 3 lượt 4/4. APK 1.1.0: quyền và kích thước đạt, versionCode 1002/2002 > 1001/2001 (đọc từ APK 1.0.0 trên site).
  Giả lập Android 7.0: 5 game chạy bản phát hành, 0 lỗi. AVD riêng `tsugame_a24`, `tsugame_a36`. Khởi động lạnh Chú Chim 2,8 giây trên giả lập
  (LM thiếu RAM, chưa kết luận): đo game này trước trên máy thật.
  Dọn build: ~5,3 GB (30/12/2026, 6 repo).
  30/12/2026 (LM, chủ dự án giao rà sâu từng game): 1.1.0 nhận thêm tính năng, âm thanh, sửa đồng hồ Lật Mảnh Ghép và kỷ lục 0 điểm. ĐÃ GỘP: game-kit #58,
  xin-chao #27, lat #27, noi-hinh #27, chu-chim #27, luyen-go-phim #57; `android.yml` trên `main` đạt cả 5 => SẴN SÀNG KÝ. Giả lập Android 7.0: 800 thao tác/game, 0 lỗi.
  WEB-0055 (`tsumind-org/tsumind`): ảnh thật đã nhận và thay vào nhánh này (`--lay-anh --nguon ~/.local/state/tsumind/anh-game-1.1.0`). Sửa thêm trước khi ký:
  luyen-go-phim #58 (viền tiêu điểm bàn phím rời, mốc sao). Để bản sau: `moHuongDan` của gói chung thêm `barrierLabel` tiếng Việt (nay đọc "Scrim"),
  4 game kia thêm `defaultFocusHighlightEnabled=false` vào `NormalTheme` như #58. Ghim 1.1.0 xong thì nhắn phiên website làm phần C.
  30/12/2026 (LM): chủ dự án ĐÃ ĐĂNG 1.1.0 cả 5 game (mã băm + chứng chỉ khớp 1.0.0); ghim vào site ở PR #57. TIẾP: cổng cập nhật APP_INTEGRITY (INTERNET) làm thành 1.1.1.
  30/12/2026 (LM): ĐANG LÀM cổng cập nhật 1.1.1 (nhánh `lm/feat/cong-cap-nhat` ở game-kit và 5 repo game): gói chung 0.3.0 (`goi/.../lib/src/cap_nhat`,
  Java `CapNhat`/`TrungChuyenActivity`/`SauCapNhatReceiver`), `app-integrity.json` + `network-egress.json` mỗi game, quyền INTERNET/REQUEST_INSTALL_PACKAGES/POST_NOTIFICATIONS.
  Khoá bản kê `tsu-versions-2026b` ghim sẵn. CHỦ DỰ ÁN CÒN PHẢI: (1) tạo khoá ký mô tả gói RIÊNG từng game rồi ghim `TSU_UPDATER_KEY` (rỗng thì app chỉ có "Tải thủ công");
  (2) quyết định ADR-0056 phương án B (chặn trình gỡ lỗi/Frida/Xposed) - chuẩn hiện hành mục 0.1/I7 đang CẤM, nên 1.1.1 chưa làm; (3) ký + đăng 1.1.1 và mô tả gói `.json` + `.sig`.
  SAU ĐÓ nhắn phiên website đăng ký 5 mã vào bản kê và nâng `latest`.
  31/12/2026 (LM): phần phát hành mô tả gói đã viết: chủ dự án chạy `tools/tao-khoa-updater.sh` (terminal riêng) và gửi 5 dòng công khai; agent ghim `TSU_UPDATER_KEY`
  ở `android.yml` từng game; `ky-phat-hanh-apk.sh` tự ký + đăng `.json`/`.sig` (`docs/PHAT_HANH.md` 2.3). Đã thử trên máy ảo Android 16: rời app khi tải, HOME ở màn xác nhận,
  hết 60 giây, bấm lại, cài xong, thông báo mở lại. CHƯA thử: máy thật, tải thật qua mạng. Sửa: trần gói 20 MiB (10 MiB cũ sẽ từ chối mọi APK thô thật).
  31/12/2026 (LM): ĐÃ GỘP cổng cập nhật: game-kit #60, xin-chao/lat/noi-hinh/chu-chim #29, luyen-go-phim #60 (`main` đều ở 1.1.1+3). QUYẾT ĐỊNH (chủ dự án ủy quyền chọn):
  1.1.1 KHÔNG có ADR-0056 phương án B; xét lại ở bản riêng khi ADR được duyệt. TIẾP: (1) chủ dự án chạy `bash tools/tao-khoa-updater.sh`, gửi 5 dòng công khai;
  (2) agent ghim `TSU_UPDATER_KEY` qua PR từng game; (3) chủ dự án ký + đăng 1.1.1; (4) agent `tai-apk.mjs --cap-nhat` rồi nhắn phiên website nâng `latest`.
  31/12/2026 (LM): (1) XONG: chủ dự án đã tạo và sao lưu 5 khoá `<id>-updater-1`; (2) ghim khoá công khai ở PR `lm/ci/ghim-khoa-updater` của 5 game; kèm sửa trợ năng
  (nhãn "Đóng hướng dẫn", bỏ viền tiêu điểm bàn phím rời ở 4 game). CÒN: (3) chủ dự án ký + đăng 1.1.1; (4) như trên.
  (đã xong) CHỦ DỰ ÁN: ký + đăng 1.1.0 (`bash tools/ky-phat-hanh-apk.sh <id> --thu`, rồi bỏ `--thu`); xoá 4 Pages `tsudev-<id>`; đo máy thật.
  SAU KHI ĐĂNG: ảnh và mô tả mới đã sẵn ở nhánh `lm/feat/anh-moi-1.1.0` (PR nháp, KHÔNG gộp trước); agent chạy thêm trên nhánh đó
  `node tools/tai-apk.mjs --cap-nhat <id> 1.1.0` cho 5 game rồi gộp. Không đổi ảnh trước khi APK 1.1.0 lên site: ảnh mới mà cho tải bản cũ là sai với người dùng.
- [ ] **Phase G (ADR-0002 + ADR-0003, chủ dự án 25/12/2026)**: app Android 5 game ĐÃ GỘP; còn G2 site `game.tsumind.com` (PR trang-gioi-thieu-app),
  A1 APK ký thật (khoá do chủ dự án), G7 phiếu Núi Cấm 3D. Xem `docs/PLAN.md` Phase G.
  Triển khai `game.tsumind.com` (PR trien-khai-game-tsumind-com): lượt đầu TỰ tạo project Pages `tsumind-game`, gắn tên miền và tạo bản
  ghi DNS `game` trên zone `tsumind.com`. Đo âm 25/12/2026: Environment `production` THỰC THI chính sách chỉ `main` dù gói Free
  (job từ nhánh khác bị từ chối, không nhận secret).
  RỦI RO ĐÃ CHẤP NHẬN (rà làn C PR #27): gói Free không có branch protection cho `main` (403), nên người có quyền ghi đẩy thẳng
  được workflow đã sửa lên `main` và đọc secret. Giới hạn thiệt hại: token chỉ Pages Edit + DNS Edit + Zone Read, chỉ zone
  `tsumind.com`. Lớp chặn thật cần nâng gói Team hoặc chuyển repo public - chủ dự án quyết.
  26/12/2026 (LM): A1 Lật Mảnh Ghép XONG - `TsuGameLabs/tsumind-lat-manh-ghep-releases` v1.0.0 công khai (arm64-v8a + armeabi-v7a +
  SHA256SUMS, kiểm ẩn danh khớp), khoá ký SHA-256 `E0:9D:0C:A4:C3:07:89:6D:C6:62:9A:2C:D9:DB:AC:ED:16:B5:CE:6A:E6:63:8B:7F:2D:8E:03:FB:A7:6D:7D:46`;
  trang đổi `da-phat-hanh` + `apk_url` (PR #31).
  26/12/2026 (LM): 301 `lat-manh-ghep.tsumind.com` + `.tsudev.com` -> `game.tsumind.com/lat-manh-ghep/` CHẠY (curl: giữ đường dẫn con +
  truy vấn, 1 lần chuyển, `/.well-known/` chừa ra). Single Redirect: zone `tsumind.com` ruleset `4b245abd…` quy tắc `0e73666b…`; zone
  `tsudev.com` quy tắc `a3901ee5…` đặt trước quy tắc chung `37444c77…` (không sửa quy tắc chung). Lùi: xoá 2 quy tắc đó. Project Pages `tsudev-lat-manh-ghep` GIỮ (gỡ sau 12 tháng, chủ dự án).
  Bước tiếp: gỡ `web/` khỏi repo `tsumind-lat-manh-ghep` (ADR-0003 mục 4.4); chờ thông tin máy cho lỗi "không hỗ trợ" khi tải APK.
  26/12/2026 (LM, CUỐI PHIÊN): PR #33 khung chấp nhận repo chỉ còn app (đã gộp); `tsumind-lat-manh-ghep` PR #20 gỡ `web/` (CI đạt, chờ
  gộp). CHỜ chủ dự án: gộp #32 + #34 (game-kit; #34 sửa khung client/public/shared + SECURITY.md + `--chi`, sau đó mỗi repo game
  `dong-bo-khung --apply --chi <id>`), #20 (lat-manh-ghep), infra #39 (LO-0073); `tsu-kv dat-khoa may-agent-ghi`; thông tin máy cho lỗi
  "không hỗ trợ" khi tải APK (APK đã kiểm hợp lệ: minSdk 24, v2+v3, căn 16 KB, MIME đúng - nghi chọn nhầm armeabi-v7a trên máy
  chỉ 64-bit hoặc mở link trong trình duyệt của app chat). CHƯA ÁP, chờ chủ dự án xác nhận ở phiên game-kit: quyết định chuyển lời từ phiên
  luyen-go-phim 26/12/2026 "chưa có người chơi thật" - bỏ điều kiện "sau APK đầu tiên" của ADR-0003 mục 4.4 (301 + gỡ `web/` ngay cho
  noi-hinh/chu-chim/xin-chao), bỏ giữ Pages 12 tháng, bỏ bản cầu nối; giữ cổng chất lượng + ký ngoại tuyến (luyen-go-phim PR #43).
  26/12/2026 (phiên luyen-go-phim, token riêng): 301 `luyen-go-phim.tsumind.com` + `.tsudev.com` -> `game.tsumind.com/luyen-go-phim/`: host
  thêm vào `0e73666b…` (tsumind.com) và `a3901ee5…` (tsudev.com); quy tắc mới đặt trước mỗi quy tắc đó cho 4 đường SPA cũ
  `/test` `/books` `/dashboard` `/leaderboard` về `/luyen-go-phim/`: `444f30fb…` (tsumind.com), `f0f12281…` (tsudev.com). Bulk Redirects tạm
  đã gỡ. Lùi: xoá `444f30fb…`/`f0f12281…` + bỏ host khỏi 2 quy tắc chung của game-kit.
  26/12/2026 (LM): token chuyển hướng hạn 25/01/2027, đã ghi sổ hạn (`so-han.py`). Quyền ruleset là nhóm hạ tầng nhạy: ngoại lệ chủ dự án
  giao 26/12/2026. Cài `tsu-kv` + `bws` 2.1.0 (`cai-kv.sh`, mã băm khớp ghim); CHỜ chủ dự án `tsu-kv dat-khoa may-agent-ghi` (terminal
  riêng) để dùng token gốc `cloudflare-tsumind-tao-token` trong kho. Phiếu `tsumind-org/tsumind-infra` LO-0073 (PR infra #39): quy tắc chung
  `37444c77…` mẫu `https://*` làm `http://<sp>.tsudev.com` 301 về chính nó (14 host); kèm báo 2 quy tắc game-kit (giữ, không ref `tsumind_`).
  26/12/2026 (LM, chủ dự án uỷ quyền gộp): `tsumind-lat-manh-ghep` #20 gỡ `web/` ĐÃ GỘP. G7 phiếu đã gửi (HD-TZZDR), LM-129 đã gửi.
  26/12/2026 (LM, chủ dự án xác nhận + uỷ quyền): ADR-0003 sửa (#37, #38) - bỏ điều kiện "sau APK đầu tiên" và mốc giữ Pages 12 tháng.
  301 thêm `xin-chao-nui-cam`, `chu-chim-vo-canh`, `noi-hinh-giong-nhau` vào quy tắc `0e73666b…` (tsumind.com) + `a3901ee5…` (tsudev.com)
  (kiểm `curl` 12/12: 301 một lần, giữ đường dẫn + truy vấn; lùi: bỏ 3 host khỏi 2 quy tắc). Gỡ `web/` 3 repo (#21 mỗi repo, đã gộp);
  đồng bộ khung `730d0e5` xuống 5 repo (đã gộp, `--check` 0 lệch). Windows luyen-go-phim -> v26.12.2601 (định danh tsumind).
  Phiên luyen-go-phim (chủ dự án uỷ quyền) sửa vòng lặp http:// của quy tắc chung `37444c77…` (tsudev.com, ruleset v12): đích
  `"*://*.tsudev.com/*"` -> `"https://${2}.tsumind.com/${3}"`; 14 host http+https 301 một lần; lùi: đặt lại biểu thức cũ.
  CÒN (chủ dự án): ký + đăng APK 3 game (`docs/PHAT_HANH.md` mục 2) -> agent đổi `da-phat-hanh` + `apk_url`; gỡ Pages `tsudev-<id>` (5 game
  đã 301; ADR-0032). Ghi chú: `trangWeb` trong app vẫn hiện `<id>.tsumind.com` (301 đúng) - đổi sang `game.tsumind.com/<id>/` ở bản app sau.
  26/12/2026 (LM): sao lưu khoá ký - phát hiện khoá APK tạo trên LM chỉ có 1 bản (sao lưu hệ chỉ DELL -> LM). PR #40: `tools/sao-luu-khoa-ky.sh`
  (age khoá công khai, timer mỗi giờ + khi `ky-apk/` đổi, `--kiem`); `age` 1.1.1 cài ở `~/.local/bin` (gói Ubuntu, mã băm khớp). Phiếu
  `tsumind-standards` KN-0079 (PR #585): quy tắc >= 2 nơi ngoài máy + việc DELL kéo bản `.age` qua SSH chỉ đọc. Bỏ `windows_url` luyen-go-phim
  (ngừng Tauri, luyen-go-phim PR #51). Agent bị chặn đọc `~/.config/tsumind` (cả `find`/`du`) => tạo khoá, ký, sao lưu do chủ dự án chạy.
  ! CHỦ DỰ ÁN (terminal riêng, `docs/PHAT_HANH.md` mục 2.0 + 2.0.1): `sao-luu-khoa-ky.sh --cai-dat` -> Bitwarden + giấy -> tạo khoá 3 game ->
  ký + đăng 3 game. ! Xoá Pages `tsudev-<id>` (5 game) - lệnh xoá Pages bị cấm với agent.
  26/12/2026 (LM): chủ dự án đã chạy `--cai-dat`, tạo khoá + ký + đăng 3 game: v1.0.0 công khai (arm64-v8a + armeabi-v7a + SHA256SUMS,
  agent tải ẩn danh, `sha256sum -c` + `apksigner verify` khớp). Chứng chỉ SHA-256: xin-chao-nui-cam `5dab112e…1ad5`, chu-chim-vo-canh
  `ed392584…dbca9`, noi-hinh-giong-nhau `07625c00…2f45`. 5/5 game `da-phat-hanh`. `.path` sao lưu dính start-limit khi tạo khoá (6 lượt/20 s)
  -> thêm chờ 30 s + StartLimitBurst 30 (đã áp vào unit máy này). (Chỗ cất: xem dòng LO-0077 dưới.)
  27/12/2026 (LM): LO-0077 XONG - bỏ `tools/sao-luu-khoa-ky.sh`, dùng bản của bộ quy ước ở `~/.local/bin/` (đã cài trên LM, `--kiem` mã 0).
  `tao-khoa-ky-apk.sh` không tạo khoá khi sao lưu chưa cài hoặc đang trượt. ! CHỦ DỰ ÁN: khoá giải mã -> Bitwarden cá nhân + giấy; bản `.age` KHÔNG
  để ở Bitwarden mà để máy DELL kéo. Khoá kéo chỉ đọc đã thêm trên LM (chủ dự án đồng ý 27/12/2026), DELL nhận đủ 8 bản.
  LM có bộ canh trượt 26 giờ. Hướng dẫn: `docs/SAO_LUU_KHOA_KY.md`. ! CHỦ DỰ ÁN: diễn tập khôi phục lần đầu (mục 4.1).
  27/12/2026 (LM): SỰ CỐ DNS ĐÃ XỬ LÝ. Gỡ Pages `tsudev-luyen-go-phim` xoá luôn CNAME => 2 tên miền luyen-go-phim không phân giải, 301 chết.
  Đã tạo `AAAA luyen-go-phim -> 100::` proxied ở 2 zone. 4 game kia GIỮ CNAME trỏ Pages. Kiểm `curl` 3 lượt cách 60 s: 10/10 địa chỉ 301.
  LỖI CỦA PHIÊN NÀY: đã đổi 8 bản ghi của 4 game sang AAAA khi Pages còn gắn tên miền => khoảng vài phút hiện lại bản web cũ (Cloudflare
  đưa thẳng vào Pages, bỏ qua quy tắc của zone); script kiểm ngay sau khi ghi nên báo đạt nhầm. Đã trả về CNAME. Bài học: kiểm lại sau >= 60 s.
  ĐÍNH CHÍNH: Pages xin-chao-nui-cam + chu-chim-vo-canh CHƯA xoá (ghi sai 26/12 vì chỉ đọc trang 1/2 của API). Còn 4 Pages cũ.
  Gỡ 4 Pages (không gấp, từng game): chủ dự án gỡ tên miền khỏi Pages TRƯỚC -> tạo ngay `AAAA 100::` proxied 2 zone -> kiểm 301 -> xoá project.
  Ngoại lệ ADR-0031 mục 2.3 (token con DNS, chủ dự án đồng ý 27/12/2026): `tsumind-game-kit-dns-edit-20261227` id `9d11f97c62c118f0f70de6ba995cac8f`
  và `...-lui` id `e0ab5e5109ba510cdf8932d484466fd8`, DNS Write 2 zone, hạn 1 ngày, cả hai ĐÃ THU HỒI ngay sau khi dùng.
  README 4 repo game + `trangWeb` -> game.tsumind.com (#22, có hiệu lực từ bản APK sau). LM đã có access token `may-agent-ghi`.
  25/12/2026 (LM, PR #23): G0 ADR-0002 + kế hoạch. Bước tiếp: G1 gói `goi/tsumind_game_kit` + app Lật Mảnh Ghép.
- [x] 24/12/2026: thư mục máy theo ADR-0049 (`~/projects/TsuGameLabs/tsumind-*`), sửa `thu_muc` để công cụ không còn cần vỏ `tsugamelabs`.
- [ ] Phase TM7b (`docs/PLAN.md`): bật `tsumind.com` khi đích trả 200; 5 repo game áp khung mới (phiếu TM7 của từng
  repo, mục 9); sau đó thêm `check-naming` nghiêm vào `khung/` CI; token thiết kế v4 (việc riêng); TM-L; TM11.
  Kiểm 01/12/2026: `tsumind.com` chưa có DNS; 0/5 repo game đã áp khung ⇒ cả hai điều kiện CHƯA đạt, không đổi mã.
  Bước tiếp: phiên của từng repo game làm phiếu TM7 mục 9, rồi phiên này kiểm lại (`curl` + `dong-bo-khung --check`).
  Cập nhật 01/12/2026: 5 repo game đã áp khung (phiên a7) + `check-naming` nghiêm vào `khung/` CI. Còn: bật miền khi
  DNS có (gỡ dòng allowlist canonical/og `*.tsudev.com` của từng game); token v4 (PR riêng). 5 game đã deploy.
  01/12/2026 (phiên 82): 5 Pages đã gắn `<id>.tsumind.com` (chờ CNAME - phiếu `tsudev-standards` 20261201-TMD1-G1).
  Bước tiếp: khi `curl -sI https://<id>.tsumind.com` = 200 ⇒ đổi `mien.hien_hanh`, `MIEN_HE`, đồng bộ + deploy 5 game.
  01/12/2026 (phiên 82): 5 host 200 ⇒ game-kit đã đổi `hien_hanh`/`MIEN_HE` (nuicam3d host mới cũng 200 ⇒ bỏ ghi đè; studio-nuicam3d chờ Access).
  Bước tiếp: khi a7 nhắn xong 5 PR ảnh chụp ⇒ áp khung + chuẩn hoá + gỡ allowlist canonical/og + deploy 5 game.
  01/12/2026: PR #14 merge (squash `217011c`, repo tắt merge commit). TM7H xong: 5 game đã ở `*.tsumind.com` (canonical/og),
  deploy + kiểm 5/5. Đóng TM7G/TMD1/TM7H. RUM zone đã tắt (TMD1-G2 xong; còn 1 vi phạm CSP JSD của Bot Fight Mode,
  chủ dự án chọn giữ). Còn: token v4; TM-L; TM11.
  01/12/2026: phiếu BG1 - phiên a7 dừng, 82 là chủ duy nhất game-kit + 5 repo game. Dọn sổ sách 5 game: B7 [x] + đóng TMD1.
  01/12/2026: token thiết kế v4 xong + deploy 5 game (cache `/shared/*` <= 24 giờ). Còn TM7b: TM-L, TM11 (chờ điều phối), Pages giữ tên.
  5 game còn: email TM10; luyen-go-phim B8/B10 (chờ TM9 `pkg.tsumind.com`).
  01/12/2026 (kiểm lại): TM-L CHƯA chạy (thư mục máy vẫn `tsudev-*`, `~/.config/tsudev` còn) ⇒ TM-L/TM11/Pages vẫn chờ điều phối,
  game-kit không tự đổi tên thư mục (mục 0.6). Khi TM-L xong: sửa `thu_muc` trong `danh-muc.json` + gỡ dòng allowlist.
- [ ] Token Cloudflare game-kit - CHỜ ADR-0003 (phiếu `tsudev-standards` `20261201-TK1`, chủ dự án chốt hướng 01/12/2026):
  token theo (tài khoản × nhóm quyền), KHÔNG tạo token riêng game-kit (quyền Pages chỉ cấp theo cả account, tách theo dự án
  không cô lập được gì). Đích: deploy production 5 game qua CI (GitHub Environment `production`), máy agent dùng
  `~/.config/tsumind/cloudflare-tsumind-pages.env` (chủ dự án TẠO 01/12/2026: Account API token, chỉ Pages Edit, `active` qua
  `accounts/<id>/tokens/verify`, hết hạn 31/12/2026 - xoay trước ngày đó; token người dùng tạo trước đó đã thay + xoá; thấy cả Pages la-ban/tramon ⇒ xác nhận quyền Pages theo cả account). Khi ADR chấp nhận: sửa thứ tự đọc trong `tools/cloudflare.py` (đang
  `tsumind-game-kit-cloudflare.env` → `cloudflare.env` → đường dẫn cũ) + ghim `CLOUDFLARE_ACCOUNT_ID` trong repo để kiểm khớp.
> Phiếu 20261112-02 đã ĐÓNG (kết quả ở mục 4 của phiếu). Không còn phiếu MỞ của repo này.

- [ ] ADR-0001 kênh cài: luyen-go-phim đã phát hành công khai v26.11.1201 (`TsuGameLabs/tsudev-luyen-go-phim-releases`).
  Chờ `linux-packages` thêm `products.json` + CI cài thử (phiếu `~/projects/linux-packages/logs/handover/20261112-01_*.md`
  mục 4), rồi luyen-go-phim chuyển `apt` / `rpm` sang `channels`; repo `tsudev` thêm trường `pkg` cho thẻ game.
- [ ] ADR-0001: sau khi thí điểm có kênh cài, làm công cụ sinh `src-tauri/` cho mọi game từ `danh-muc.json` (bài học
  bắt buộc: `productName` ASCII, `dangerousDisableAssetCspModification: true` - xem README luyen-go-phim).
- [ ] Game mới dùng `web/shared/tsumind-game-core.js` ngay từ đầu; game cũ chuyển dần (lưu trữ, vòng lặp, đầu vào).
- [ ] Chờ `tsudev-standards` duyệt phiếu `20261112-01_de-xuat-logo-rieng-tung-san-pham.md` (đã bổ sung mục trò chơi):
  khi phát hành thì đồng bộ quy ước, làm logo / og-image riêng cho từng game, bỏ `sinh-thuong-hieu.mjs`, gỡ B.4.

## Đang thực hiện

| Task | Agent | Bắt đầu |
| --- | --- | --- |

## Đã hoàn thành (mới nhất trên cùng)

- 01/12/2026 - Phase TM7 (phiếu 20261130-TM7) xong ở repo này: TsuDEV → TsuMIND (chữ, mã, tệp khung `tsumind-*`,
  biểu tượng cú TsuMIND, `chuan-hoa-tsumind.py`), tên miền gom về `danh-muc.json` `mien`, CI `check-naming` nghiêm.
  213 → 0 dòng ngoài `logs/` + CHANGELOG (33 dòng còn lại có chủ đích: allowlist / TMNC-EXCEPTION). B11 do phiên
  điều phối làm (PR #10). Khung mới chạy thử trên bản sao 2 game: Chromium 0 CSP / 0 lỗi console.

- 13/11/2026 - Bản cài đầu tiên của mảng game: luyen-go-phim v26.11.1201 ở repo CÔNG KHAI chỉ chứa Releases (phương án A,
  chủ dự án tạo repo); kiểm ẩn danh + `dung_kho.plan_product` đạt, kết quả ghi vào phiếu `linux-packages` 20261112-01.

- 12/11/2026 - `tsudev.com/apps#tro-choi` lên production (phiên `tsudev` deploy theo phiếu 20261112-03 mục 4, đã curl
  kiểm). Workflow `desktop.yml` của luyen-go-phim chạy được: Linux deb / rpm / AppImage + Windows NSIS (2,6 MB).

- 12/11/2026 - ADR-0001 web trước, sẵn sàng đóng gói (chủ project giao phiên chọn phương án): lõi
  `khung/web/shared/tsumind-game-core.js` + 9 kiểm thử (CI chạy), đồng bộ 5 game; thí điểm Tauri 2 ở luyen-go-phim
  (`src-tauri/`, deb / rpm 3,4 MiB, chạy thử WebKitGTK hiển thị đủ; PR luyen-go-phim #5, workflow `desktop.yml`).
  Production 5 game đã deploy lại với lõi mới. Phiếu kênh phân phối gửi repo `tsudev` (20261112-03).

- 12/11/2026 - Phiếu 20261112-03 ĐÓNG: `ban-do-3d` -> `nuicam3d` (Núi Cấm 3D) trong danh mục, README, AGENTS; sinh thử
  thương hiệu id mới đạt.
- 12/11/2026 - Phiếu 20261112-02 ĐÓNG: GĐ3 phiếu danh mục gửi repo `tsudev`; GĐ4 `data-theme` / `data-platform` 5 game,
  xin-chao nút header + lớp phủ, `kiem-tra` chặn tái phát; GĐ5 chu-chim bản sắc Núi Cấm, xin-chao hình nền, noi-hinh gỡ
  `sdk/`, xoá 2 thư mục backup, bổ sung đề xuất thương hiệu ở `tsudev-standards`. 5 game đã deploy production.
- 12/11/2026 - Bàn giao: phiếu 01 ĐÓNG, phần còn lại ở phiếu 02; bộ kiểm Chromium đưa vào `tools/chromium/`.
- 12/11/2026 - Phiếu 20261112-01 GĐ2: 5 game lên `https://<id>.tsudev.com` (Pages `tsudev-<id>`, CNAME proxied);
  `danh-muc.json` thêm `trien_khai`; README mục "Danh mục game" + "Triển khai".
- 12/11/2026 - Phiếu 20261112-01 GĐ1: CSP 5 game bỏ `'unsafe-inline'` (script inline -> tệp `.js`, `style=""` -> lớp CSS,
  luyen-go-phim gỡ `react-hot-toast` không dùng); Chromium headless chơi thử 0 vi phạm CSP / 0 lỗi console, computed
  style khớp bản cũ; `kiem-tra` (khung) chặn tái phát.
- 12/11/2026 - ban-do-3d hoàn tất phiếu 20261112-01/02 của repo đó: đổi tên, chuẩn tsudev, chuyển hạ tầng sang tài
  khoản Cloudflare tsudev (D1 + R2 đối chiếu khớp, Access studio đã kiểm). `danh-muc.json` cập nhật ghi chú.
- 12/11/2026 - Lịch sử sạch đã force-push 6 repo, CI chạy được ở TsuGameLabs; luyen-go-phim nâng phụ thuộc (audit 0,
  Dependabot 0); `kiem-tra` bỏ qua `http://localhost` trần trong bản build; `sinh-thuong-hieu --dich`; `tools/cloudflare.py`.
- 12/11/2026 - Chuẩn hoá theo bộ quy ước tsudev v3.5.0: đổi tên repo `tsudev-*`, `.standards/`, nhận diện tsudev,
  khung `web/shared/`, CI + hook; gỡ toàn bộ mã / tài nguyên / tài liệu của hệ thống bên ngoài tsudev.
- 12/11/2026 - Dựng 5 repo game độc lập + repo này trong org `TsuGameLabs`.

## Quyết định quan trọng

> Quyết định kiến trúc lớn thì viết ADR riêng theo `docs/templates/ADR.md` và chỉ
> ghi một dòng tham chiếu ở đây.

- 12/11/2026 - ADR-0001 (`docs/adr/0001-web-truoc-san-sang-dong-goi.md`): web trước, đóng gói Tauri 2 / Capacitor.
- 12/11/2026 - Chủ project: mỗi dự án / game có đặc trưng, phong cách, giao diện riêng (chân thực, chuyên nghiệp).
- 12/11/2026 - Chủ project: chấp nhận báo cáo CSP do Cloudflare JS Detections chèn script trên `*.tsudev.com`.
- 12/11/2026 - Mảng game thuộc hệ sinh thái tsudev, repo ở org `TsuGameLabs` (công khai từ 12/2026) (không ở `tsudev-org`), tên
  `tsudev-<id>`; mỗi game một repo; khung chung đồng bộ một chiều từ repo này.
- 12/11/2026 - Lịch sử git của các repo game bắt đầu lại từ một commit sạch (không mang lịch sử, mã hay tài liệu của
  nguồn cũ).

## Sự cố bảo mật

> Ghi theo `.standards/docs/SECURITY_BASELINE.md` mục 9. Để trống nếu chưa có.

- (chưa có)
