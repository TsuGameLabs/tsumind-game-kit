# PLAN.md - tsumind-game-kit

> Chu trình Phase: `.standards/docs/AGENT_PROTOCOL.md` mục 4.1-4.3. Mỗi ngữ cảnh làm MỘT Phase.

## Phase TM7 - Đổi tên TsuDEV → TsuMIND (phiếu `logs/handover/20261130-TM7_doi-ten-tsudev-tsumind.md`)

- [x] B0 / B11: bộ quy ước v10.7.0, URL GitHub `tsumind-org` / `TsuGameLabs/tsumind-*` (PR #10, phiên điều phối)
- [x] B1 kiểm kê, B2 `allowlist-legacy.txt`
- [x] B3 chữ hiển thị, B4 định danh mã + đổi tên tệp khung (`git mv`), B5 biểu tượng TsuMIND, B6 (không có đường dẫn máy cũ)
- [x] B7 CI `check-naming.sh` nghiêm
- [x] B8 / B10: không áp dụng (repo công cụ nội bộ, không có app ID / updater; Tauri của luyen-go-phim thuộc repo đó)
- [x] B9 phần làm ngay: tên miền gom về `danh-muc.json` `mien` + hằng `MIEN_HE` của chân trang (test khớp)

Nghiệm thu: `NAMING_LEGACY=full NAMING_STRICT=1 .standards/scripts/check-naming.sh` thoát 0, `check-standards.sh` +
`sync-standards.sh --check` đạt, `node --test tests/*.test.mjs` đạt, chạy thử khung mới trên bản sao 2 game (Chromium:
0 vi phạm CSP, 0 lỗi console, chân trang hiện cú TsuMIND).

## Phase TM7b - Phần chờ của TM7 (làm ngay khi điều kiện đạt, không chờ phiếu mới)

- [x] **Bật tên miền mới** - mở khoá khi `curl -sI https://<nhan_mien>.tsumind.com` trả `200` (TM4 zone + TM6):
      đổi `danh-muc.json` `mien.hien_hanh` → `tsumind.com` và `MIEN_HE` trong `khung/web/shared/tsumind-chan-trang.js`
      (test bắt lệch), thêm custom domain mới vào CÙNG Pages project (giữ tên cũ 301 tới TM11), `dong-bo-khung --apply`
      + `chuan-hoa-tsumind.py` + `sinh-thuong-hieu.mjs` (og-image in tên miền) cho từng game, deploy. Gỡ dòng
      `hien_hanh` khỏi `allowlist-legacy.txt`.
      - Kiểm 01/12/2026: `*.tsumind.com` (cả gốc `tsumind.com`) chưa phân giải DNS (curl `000`); `*.tsudev.com` 6/6 `200` ⇒ chưa bật.
      - 01/12/2026 (phiên 82, chủ dự án duyệt gắn hộ): đã gắn `<id>.tsumind.com` vào 5 Pages `tsudev-<id>` (API, `initializing`,
        giữ `*.tsudev.com`). API không tạo CNAME ⇒ phiếu `tsudev-standards` `20261201-TMD1-G1` (IaC zone). Chờ DNS → curl 200 → làm tiếp mục này.
      - 01/12/2026 (phiên 82): CNAME xong (TMD1-G1, phiên điều phối) ⇒ 5/5 `<id>.tsumind.com` + `tsumind.com/{apps,terms,privacy}` 200.
        Đã đổi ở game-kit: `mien.hien_hanh` = `tsumind.com`, `MIEN_HE`, link README/SECURITY, gỡ dòng allowlist `hien_hanh`;
        thêm trường `mien` riêng từng game (tuỳ chọn; nuicam3d đã bỏ ghi đè khi host mới trả 200 cùng ngày). CÒN: `dong-bo-khung --apply`
        + `chuan-hoa-tsumind.py <id>` + gỡ dòng allowlist canonical/og cũ + deploy 5 game - CHỜ phiên a7 báo xong 5 PR ảnh chụp
        (a7 nhờ không sửa khung/web/danh-muc ở 5 repo trong lúc đó). `--check` hiện lệch đúng 11 tệp (chân trang + SECURITY).
      - XONG 01/12/2026 (phiếu TM7H, a7 làm 5 repo game): xin-chao-nui-cam #11, chu-chim-vo-canh #11, lat-manh-ghep #11,
        noi-hinh-giong-nhau #11, luyen-go-phim #29; deploy 5 game. Phiên 82 kiểm lại: `--check` 0 lệch, canonical `<id>.tsumind.com`
        5/5, og-image 200 5/5, host cũ `*.tsudev.com` 200 5/5. Còn ngoài repo: zone `tsumind.com` tự chèn Cloudflare Web Analytics
        (RUM) ⇒ CSP chặn (2 vi phạm + 1 beacon lỗi mỗi game) - phiếu `tsudev-standards` `20261201-TMD1-G2`. Xong cùng ngày (projects-40: Config Rule `disable_rum` cả zone,
        PR `tsumind-infra`); phiên 82 đo lại `cloudflareinsights` = 0. Còn 1 vi phạm CSP có chủ đích: script inline JS Detections của
        Bot Fight Mode (chủ dự án chọn giữ Bot Fight Mode; CSP chặn, vô hại).
- [x] **Áp khung mới xuống 5 repo game** - thuộc phiếu TM7 của TỪNG repo game (mục "Từ game-kit" đã bổ sung):
      `dong-bo-khung --apply`, `chuan-hoa-tsumind.py <id>`, kiem-tra, deploy. Sau khi cả 5 xong: thêm bước
      `check-naming.sh` nghiêm vào `khung/.github/workflows/standards.yml` (thêm sớm thì CI game đỏ thường trực).
      - Kiểm 01/12/2026: 0/5 repo game đã áp (`main` cả 5 dừng ở B11, `dong-bo-khung --check` báo 108 tệp lệch); phiếu
        TM7 của 5 repo còn MỞ, chưa có phiên repo game nào chạy ⇒ chưa thêm `check-naming` nghiêm.
      - Xong 01/12/2026: phiên game-kit-a7 làm mục 9 ở 5 repo (xin-chao #8, chu-chim #8, lat-manh-ghep #8, noi-hinh #8,
        luyen-go-phim #26); `NAMING_STRICT=1` 5/5 thoát 0 ⇒ thêm bước nghiêm vào `khung/` CI + đồng bộ 5 repo. Deploy production
        5 game xong (phiên a7, sau khi chủ dự án cấp quyền Pages cho token): tiêu đề `| TsuMIND`, `shared/tsumind-*` 200.
        Khi bật miền mới: gỡ thêm dòng allowlist canonical/og `*.tsudev.com` trong `allowlist-legacy.txt` của từng game.
- [x] **Token thiết kế v4** - `khung/web/shared/tokens.css` đang là `v2.0.0`, bộ quy ước có `v4.0.0` (bảng màu TsuMIND,
      bỏ `data-theme="warm"`): nâng là thay đổi giao diện, cần soát từng game (`kiem-tra` đang cho `warm`). Việc riêng,
      không trộn vào PR đổi tên.
      - 01/12/2026 (phiên 82): `tokens.css` = v4.0.0 nguyên bản bộ quy ước, `kiem-tra` chỉ nhận `light|dark`; không game nào dùng
        `warm` ở `<html>`; luyen-go-phim đọc giá trị `theme` đã lưu khác `light|dark` thành `light`. Soát ảnh trước/sau 5 game:
        chỉ khác nhẹ chân trang/ô trung tính (game chủ yếu tự định màu), Chromium 0 CSP / 0 lỗi. PR game-kit #17, xin-chao/chu-chim/lat-manh-ghep/noi-hinh #13, luyen-go-phim #31 (merge).
        Deploy production 5 game 01/12/2026 (bản deploy trả `tokens v4.0.0`). `/shared/*` có `max-age=86400` ⇒ cache mép mạng
        (`cf-cache-status: HIT`) còn v2 tới khi hết hạn (<= 24 giờ, HTML `DYNAMIC` không bị); không purge (zone thuộc phiên điều phối).
        Ý tưởng sau: gắn `?v=<phiên bản khung>` vào link `shared/*` để đổi khung là hết cache ngay.
- [x] **Thư mục máy** - 24/12/2026: `~/projects/TsuGameLabs/tsumind-*` (ADR-0049), `thu_muc` và allowlist đã sửa.
- [ ] **Đường dẫn token** - đợt TM-L của phiên điều phối: `~/.config/tsudev` → `~/.config/tsumind`.
- [ ] **TM11** - gỡ phần song song: `tools/chuan-hoa-tsudev.py`, `khung_tep_bo`, nhánh `tsudev` trong regex
      `kiem-tra.mjs` / `chuan-hoa-tsumind.py`, đường dẫn token cũ trong `tools/cloudflare.py`.
- [ ] **Pages project** `tsudev-<id>` giữ nguyên tên (hạ tầng đang chạy, D-07) - chỉ đổi nếu phiên điều phối có quy
      trình chuyển hạ tầng.

## Phase TK1 - Token tầng 1 + deploy production 5 game qua CI (CHỜ ADR-0003 bộ quy ước)

Phiếu: `tsudev-standards` + `~/projects/logs/handover/20261201-TK1_*`. Chỉ bắt đầu khi ADR-0003 ĐÃ CHẤP NHẬN.

- [x] `tools/cloudflare.py`: thứ tự đọc `~/.config/tsumind/cloudflare-tsumind-pages.env` (tầng 1) → đường dẫn cũ; bỏ
      `tsumind-game-kit-cloudflare.env`; kiểm `CLOUDFLARE_ACCOUNT_ID` khớp giá trị ghim trong `danh-muc.json`.
- [ ] Workflow deploy production trong `khung/.github/workflows/` (Pages, `environment: production`, Environment secret,
      action ghim SHA), đồng bộ xuống 5 repo game bằng `dong-bo-khung`.
- [x] `tools/cloudflare.py` KHÔNG còn dự phòng `~/.config/tsumind/cloudflare.env` (token hạ tầng tsumind-infra, quyền rộng) và
      `~/.config/tsudev/cloudflare.env` (đã hết hạn): thiếu token tầng 1 ⇒ báo lỗi rõ, không tự lùi sang token khác.
      - XONG 01/12/2026 (làm sớm vì chỉ THU HẸP quyền): chỉ đọc tệp tầng 1 (hoặc `TSUMIND_CF_ENV` chỉ rõ), ghim account, chặn tệp
        mở quyền; kiểm: gọi thật 10 Pages + 4 ca lỗi thoát 2.
- [ ] `tsudev-nuicam3d/agents.sh` (phiếu nuicam3d `20261201-TK1`): bỏ tham chiếu `~/.config/tsudev/cloudflare.env`, dùng token đúng nhóm quyền.
- [ ] Kiểm chứng deploy 5/5 qua CI ⇒ báo phiên điều phối. Sau khi cả game-kit, nuicam3d và repo `tsudev` hết tham chiếu, phiên điều phối mới xoá `~/.config/tsudev/cloudflare.env`.

Tiêu chí nghiệm thu: 5 game deploy qua CI xanh, `curl` 200 5/5, máy agent không còn cần token ghi để deploy thường lệ.

## Phase G - Trò chơi thành app Android, bỏ chơi trên trình duyệt (ADR-0002, chủ dự án 25/12/2026)

Nguồn: [ADR-0002](adr/0002-tro-choi-la-app-android-truoc-bo-choi-tren-trinh-duyet.md). Mỗi Phase một PR nhánh `lm/` (hoặc `dell/`, `vp/` theo máy).

- [x] **G0** ADR-0002, ADR-0001 chuyển "ĐÃ THAY", kế hoạch G vào `docs/PLAN.md` của game-kit + 6 repo game; phiếu bộ quy ước LM-128 (25/12/2026).
- [x] **G1** Gói `goi/tsumind_game_kit` + CI (#24) và app **Lật Mảnh Ghép** (25/12/2026). Còn chung mọi app: khoá ký phát hành (chủ dự án).
- [ ] **G2** Site `game.tsumind.com` (ADR-0003): bộ dựng `--site` + tài sản `trang/` (PR này); workflow triển khai theo mẫu app-lich
      `trien-khai-web.yml` (chủ dự án đặt secret ở Environment `production`, rà làn C); chuyển hướng 301 (Single Redirect, ADR-0003 sửa 26/12/2026) từ `<id>.tsumind.com` /
      `<id>.tsudev.com`; gỡ `web/` khỏi repo game sau APK đầu tiên; phiếu bộ quy ước LM-129 (tên miền, ngân sách hiệu năng).
      26/12/2026: site + 301 (5 game) + gỡ `web/` (5 repo) + LM-129 XONG. DNS `luyen-go-phim`
      dựng lại 27/12/2026, 10/10 địa chỉ cũ 301 đạt. Còn (dọn dẹp, không gấp): gỡ 4 Pages cũ, đúng thứ tự ở `logs/STATE.md` 27/12/2026.
- [x] **G3** Nối Hình - **G4** Chú Chim Vỗ Cánh (Ticker + CustomPainter, không Flame) - **G5** Xin Chào Núi Cấm - **G6** Luyện Gõ Phím: app đã gộp 25/12/2026.
      Đã chạy 26/12/2026: `lat-manh-ghep` (`*.tsumind.com` + `*.tsudev.com` -> `game.tsumind.com/lat-manh-ghep/`, kiểm `curl` đạt).
- [x] **A1** Phát hành APK ký thật trên repo `-releases` (ADR-0003 mục 2.4): ký ngoại tuyến (`docs/PHAT_HANH.md`). 5/5 game v1.0.0 công khai
      26/12/2026 (lat-manh-ghep, luyen-go-phim, xin-chao-nui-cam, chu-chim-vo-canh, noi-hinh-giong-nhau); khoá ký sao lưu mã hoá (`~/.local/bin/sao-luu-khoa-ky.sh`, bản của bộ quy ước).
- [x] **G7** Phiếu cho phiên `tsumind-nuicam3d` (ADR-0003 mục 2.3): chỉ Android; đo bản web trên máy thật rồi chọn TWA hay làm thử Godot 4 có hạn. Đã gửi 25/12/2026 (`tsumind-nuicam3d` HD-TZZDR); phần làm thuộc repo đó.
- [x] **G8** Giao diện riêng cho từng game + rà cổng ADR-0002 mục 3.3/3.4, bản 1.1.0 (phiếu BG-0043, chủ dự án 27/12/2026).
      - 30/12/2026: 5 giao diện và gói chung đã gộp. Còn: chủ dự án ký + đăng 1.1.0, đo máy thật; agent đổi ảnh và APK trên site sau khi đăng.
- [ ] **G9** Luyện Gõ Phím phát triển SONG SONG Android và Windows (ADR-0005, chủ dự án 01/01/2027; thay "chỉ Windows" của ADR-0004), bản 1.2.1 chung (1.2.0 bỏ vì Android không gõ được dấu).
      App Android đã khôi phục ở repo game (#65), `main` xanh. 1.2.1 đã công bố và lên site 01/01/2027. Gõ dấu đạt trên SM-M325FV (Telex/VNI, Laban Key/Samsung). Còn: máy Windows thật.
- [x] **G10** Game thứ sáu **Hợp Nhất Hình Tròn** (tên cũ Giải Đố Núi Cấm, đổi theo yêu cầu chủ dự án 01/01/2027), id `hop-nhat-hinh-tron`.
      Đã đổi tên trong repo game (#7), thêm vào danh mục và trang giới thiệu (sắp ra mắt). Hai repo, thư mục và liên kết đã theo tên mới (01/01/2027). Hai khoá đã tạo và ghim
      (#13 repo game). `dell` đã rà và thử máy thật; chủ dự án đã ký, 1.0.0 lên trang 02/01/2027 (#87), 1.0.1 (#88) và 1.0.2 nối tiếp cùng ngày.
- [x] **G11** (gói 0.6.0, có từ 1.1.2 / 1.2.2) Từ phiếu LO-0126: cho game báo "đang bận" để hoãn màn khoá cập nhật tới hết ván; `phienBan` khớp `pubspec.yaml` đã có ở khung (#75).
- [x] **G12** (có ở cả 5 game: tệp `<id>-apk-choi-thu` của `android.yml`) `android.yml` mỗi game có thêm bản chơi thử không ghim vân tay: bản CI ký debug mà ghim vân tay thật thì tự khoá "Phiên bản không chính thức".
- [ ] **G13** Bộ hình và chuyển động mới cho 5 game, phát hành 1.2.0 (Luyện Gõ Phím 1.3.0). Đã phát hành và lên trang 02/01/2027; còn đo trên máy thật.
- [ ] **G14** Màn dừng khi app bị can thiệp (`APP_INTEGRITY.md` 2.3.1, bộ quy ước v13.199.0): CHỜ mô-đun chung `tsumind_ui` phát hành, repo không được tự viết mã dò.
- [ ] **G15** Hai lối vào "Đăng nhập bằng Google" và "Chơi với tư cách khách" cho mọi game (ADR-0072 của bộ quy ước, Phase TC0): làm tiếp từ PR nháp #82.
- [ ] **G16** Đạt cổng khung hình (`TESTING_QUALITY.md` 8.1: tối đa 0,1% khung trên 32 ms, không khung nào quá 51 ms) trước khi đăng 1.2.1 / 1.3.1.
      Chơi tay trên OPPO CPH1989 (60 Hz) 02/01/2027, khung trên 32 ms: Chú Chim Vỗ Cánh 1/4300 (dài nhất 51,5 ms), Xin Chào Núi Cấm 0/7047 (27,3 ms) ĐẠT,
      Lật Mảnh Ghép 19/3215, Nối Hình Giống Nhau 6/2756, Luyện Gõ Phím 11/1783 CHƯA ĐẠT. SM-M325FV (90 Hz): Chú Chim 0/8963 ĐẠT, bốn game còn lại chưa đo tay.
      Ba game chưa đạt đã sửa (PR #44, #44, #77 của từng repo), CHƯA đo lại.

Tiêu chí nghiệm thu mỗi game: cổng ADR-0002 mục 3.3 + 3.4 đạt, APK trên Release của repo `-releases`, trang giới thiệu có ảnh chụp app thật.
