# Phát hành: secret Cloudflare cho `game.tsumind.com` và APK ký ngoại tuyến (ADR-0003)

Hai việc dưới đây CHỈ chủ dự án làm (D-06 bộ quy ước: agent không chạm khoá riêng, không tạo khoá ký phát hành; Zero Secret
Exposure: giá trị secret không đi qua phiên agent). Chạy lệnh ở **terminal riêng**, không gõ qua `!` trong phiên agent, để giá trị
không nằm trong hội thoại.

## 1. Secret Cloudflare cho site `game.tsumind.com`

Environment `production` của repo này đã có (chỉ nhánh `main` nhận secret - tạo 25/12/2026). Cần 2 secret:
`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`.

### 1.1. Tạo token riêng cho repo này (không dùng lại token của sản phẩm khác)

1. Đăng nhập <https://dash.cloudflare.com> bằng tài khoản giữ zone `tsumind.com` (tài khoản có các project Pages game hiện tại).
2. Góc phải trên: biểu tượng người -> **My Profile** -> **API Tokens** -> **Create Token** -> **Create Custom Token** -> **Get started**.
3. **Token name**: `tsumind-game-kit-pages`.
4. **Permissions** (3 dòng, bấm "+ Add more" để thêm dòng):

   | Nhóm | Mục | Quyền |
   | --- | --- | --- |
   | Account | Cloudflare Pages | Edit |
   | Zone | DNS | Edit |
   | Zone | Zone | Read |

5. **Account Resources**: Include -> chọn đúng tài khoản ở bước 1.
6. **Zone Resources**: Include -> Specific zone -> `tsumind.com` (KHÔNG chọn All zones).
7. **Client IP Address Filtering**: để trống (runner GitHub đổi IP). **TTL**: tuỳ chọn, ví dụ hết hạn sau 1 năm và ghi lịch xoay.
8. **Continue to summary** -> **Create Token** -> bấm **Copy**. Token chỉ hiện MỘT lần.
9. Lưu ngay vào Bitwarden: mục mới "Cloudflare - tsumind-game-kit-pages", dán token vào trường mật khẩu.

### 1.2. Lấy Account ID

Trang chủ dashboard -> **Workers & Pages** (hoặc mở zone `tsumind.com` -> **Overview**): cột phải có **Account ID** -> **Click to copy**.
Lưu cùng mục Bitwarden ở trên (trường ghi chú).

### 1.3. Đặt vào GitHub (terminal riêng)

```bash
gh secret set CLOUDFLARE_API_TOKEN  --env production -R TsuGameLabs/tsumind-game-kit   # dán token khi được hỏi (không hiện)
gh secret set CLOUDFLARE_ACCOUNT_ID --env production -R TsuGameLabs/tsumind-game-kit   # dán Account ID
gh secret list --env production -R TsuGameLabs/tsumind-game-kit                         # chỉ thấy TÊN + ngày, không thấy giá trị
```

Dán xong nhấn Enter một lần. Có đủ 2 secret thì mọi lượt gộp vào `main` đổi danh mục/ảnh/bộ sinh tự triển khai qua
`.github/workflows/trien-khai-site.yml` (chạy tay: Actions -> Triển khai game.tsumind.com -> Run workflow). Lỗi hay gặp nhất là dán kèm dấu xuống dòng hoặc khoảng trắng: workflow triển khai có bước kiểm dạng
secret trước khi gọi Cloudflare (mẫu app-lich) và báo đúng lỗi này.

## 2. Khoá ký APK và phát hành (ký ngoại tuyến)

Vì sao không ký trong CI: repo game công khai (ADR-0005 mục 2.5), khoá để trong secret thì một workflow bị sửa hay một action bị chiếm
là lộ khoá, mà khoá ký APK mất hoặc lộ thì không thay được cho người đã cài. Nên khoá chỉ nằm trên máy chủ dự án; CI dựng và kiểm APK, kịch bản ký lại rồi đăng.

### 2.0. Sao lưu mã hoá khoá ký + token (BẮT BUỘC trước khi tạo khoá mới - cài một lần mỗi máy)

Khoá ký và token trên một máy phải luôn có bản mã hoá ở nơi khác (`SECURITY_BASELINE.md` 12.12 điểm 6, ADR-0058 mục 5). Công cụ dùng chung cho cả máy,
nằm ở bộ quy ước (`scripts/sao-luu/sao-luu-khoa-ky.sh`) và chạy từ bản cài `~/.local/bin/sao-luu-khoa-ky.sh`. Repo này không giữ bản riêng (LO-0077).

Cơ chế, nơi cất, cấu hình cho máy khác kéo, diễn tập khôi phục, xử lý lỗi: **[`SAO_LUU_KHOA_KY.md`](SAO_LUU_KHOA_KY.md)**. Hai điều phải nhớ khi phát hành:

- Khoá giải mã (Bitwarden cá nhân + giấy) và bản `.age` (máy DELL kéo về) ở hai nơi khác nhau.
- Chỉ phát hành bằng khoá mới khi `--kiem` mã 0 trên máy này **và** DELL đã có bản `.age` mới nhất.

```bash
bash ~/projects/tsumind-org/tsumind-standards/scripts/sao-luu/sao-luu-khoa-ky.sh --cai-dat   # một lần mỗi máy, và khi bộ quy ước có bản mới
bash ~/.local/bin/sao-luu-khoa-ky.sh --kiem   # mã 0 = lượt cuối đạt trong 26 giờ và bản cuối còn nguyên
```

`age` không cần `sudo`: `apt-get download age && dpkg -x age_*.deb x && install -m 755 x/usr/bin/age* ~/.local/bin/` (gói Ubuntu đã ký,
mã băm khớp chỉ mục apt; LM đã cài 1.1.1 ngày 26/12/2026).

### 2.0.1. Chuỗi lệnh cho 3 game chưa phát hành (xin-chao-nui-cam, chu-chim-vo-canh, noi-hinh-giong-nhau)

```bash
bash ~/.local/bin/sao-luu-khoa-ky.sh --kiem                                # phải mã 0; chưa cài thì xem mục 2.0
bash tools/tao-khoa-ky-apk.sh xin-chao-nui-cam chu-chim-vo-canh noi-hinh-giong-nhau   # tự sao lưu ngay sau khi tạo
for id in xin-chao-nui-cam chu-chim-vo-canh noi-hinh-giong-nhau; do bash tools/ky-phat-hanh-apk.sh $id --thu || break; done
for id in xin-chao-nui-cam chu-chim-vo-canh noi-hinh-giong-nhau; do bash tools/ky-phat-hanh-apk.sh $id; done
bash ~/.local/bin/sao-luu-khoa-ky.sh --kiem                                # mã 0, rồi kiểm máy khác đã kéo bản .age mới nhất
```

Xong thì báo agent: agent chạy `node tools/tai-apk.mjs --cap-nhat <id> <phiên bản>` cho 3 game rồi mở PR (gộp là site tự triển khai).

### 2.1. Tạo khoá (một lần, terminal riêng, ở thư mục repo này)

```bash
bash tools/tao-khoa-ky-apk.sh          # 5 game có app; hoặc: bash tools/tao-khoa-ky-apk.sh lat-manh-ghep
```

Sinh `~/.config/tsumind/ky-apk/<id>.jks` + `<id>.matkhau` (thư mục 700, tệp 600; mật khẩu ngẫu nhiên, không hiện ra màn hình, không
nằm trên dòng lệnh). Không bao giờ ghi đè khoá đã có. Kịch bản không tạo khoá khi sao lưu mã hoá (mục 2.0) chưa cài hoặc đang trượt, và tự sao lưu ngay
sau khi tạo: mất khoá là không cập nhật được app cho người đã cài. Không chép rời 2 tệp này vào Bitwarden: khôi phục từ bản `.age` (ADR-0058 mục 5).

### 2.2. Phát hành một game

```bash
bash tools/ky-phat-hanh-apk.sh lat-manh-ghep --thu    # thử: tải APK của main, ký, kiểm chữ ký - không đăng
bash tools/ky-phat-hanh-apk.sh lat-manh-ghep --nhap   # đăng bản NHÁP lên TsuGameLabs/tsumind-lat-manh-ghep-releases
bash tools/ky-phat-hanh-apk.sh lat-manh-ghep          # đăng công khai
```

Kịch bản lấy APK từ lượt `android.yml` thành công của đúng commit đang ở `main`, ký lại (chữ ký v2 + v3), kiểm dấu vân tay khớp khoá,
tạo `SHA256SUMS.txt`, tạo repo `-releases` công khai nếu chưa có, đăng Release `v<phiên bản>`. Sau đó agent ghim bản mới vào
`danh-muc.json` rồi mở PR (đo tệp thật, đối chiếu `SHA256SUMS.txt`, tự đổi `app.trang_thai`, `phien_ban`, `apk`):

```bash
node tools/tai-apk.mjs --cap-nhat lat-manh-ghep 1.1.0
```

Gộp vào `main` thì CI tải đúng các tệp đã ghim, đặt ở `game.tsumind.com/tai/` và sau khi triển khai tải lại từng tệp để so SHA-256.
Người dùng tải ngay trên website, không qua GitHub. Mỗi tệp không quá 25 MiB (giới hạn của Cloudflare Pages); vượt thì công cụ báo lỗi.
Bản cũ rời khỏi website khi ghim bản mới.

### 2.3. Khoá updater cho nút "Cập nhật ngay" (một lần mỗi game, TRƯỚC khi ký bản đầu có cổng cập nhật)

App chỉ tự cài bản mới khi mô tả gói của bản đó có chữ ký của khoá updater riêng game, ghim trong app lúc dựng (APP_INTEGRITY 2.7.1).
Chưa ghim thì app vẫn khoá bản cũ nhưng chỉ cho "Tải thủ công". Khoá này khác khoá ký APK và khác khoá bản kê.

```bash
bash tools/tao-khoa-updater.sh        # terminal riêng: tạo ~/.config/tsumind/ky-apk/<id>.updater.pem, tự sao lưu, in chuỗi công khai
```

Gửi 5 dòng công khai `<id>-updater-1:<khoá>` cho agent. Agent ghim vào `TSU_UPDATER_KEY` ở `android.yml` của từng game qua PR; gộp xong mới
chạy `ky-phat-hanh-apk.sh`. Kịch bản ký tự tạo `tsumind-<id>_<bản>_update-android-<abi>.json` + `.sig`, đối chiếu khoá trên máy với khoá ghim
trong app (lệch thì dừng) và đăng cùng APK; `tai-apk.mjs --cap-nhat` ghim chúng vào `app.mo_ta` để site phục vụ ở `/tai/`.

### 2.3.1. Thử trên máy ảo trước khi ký

`gh workflow run thu-may-ao.yml --ref main`: cài bản release của 5 game từ `main`, mở, bấm ngẫu nhiên 600 lần, rồi chạy bản giả số cũ để màn "Cần cập
nhật ứng dụng" hiện thật. Ảnh và nhật ký nằm ở artifact. Dòng "máy ảo sập" là tiến trình emulator của runner chết, không phải app thoát. Đạt ở đây không
thay cho thử trên máy thật.

### 2.4. Phát hành game có cả Android và Windows (Luyện Gõ Phím, ADR-0005)

Một phiên bản là MỘT bản phát hành `v<phiên bản>` chứa cả APK và bộ cài. Hai kịch bản chạy thứ tự nào cũng được: cái đầu tạo bản phát hành,
cái sau thêm tệp của mình và gộp `SHA256SUMS.txt`. Terminal riêng, sau khi `android.yml` và `windows.yml` trên `main` của repo game đều xanh:

```bash
bash tools/ky-phat-hanh-apk.sh luyen-go-phim --nhap && bash tools/phat-hanh-windows.sh luyen-go-phim --nhap
```

Cuối lệnh in ra địa chỉ bản nháp. Cài thử APK và bộ cài từ đó, đạt thì bấm bút chì (Edit) rồi **Publish release**. Vá riêng một nền tảng: vẫn
tăng số phiên bản chung, chỉ đăng tệp nền tảng đó; `tai-apk.mjs --cap-nhat` và `nang-latest.sh` giữ nguyên nền tảng không có tệp.

Riêng bản Windows:

Không cần khoá ký APK; dùng khoá updater đã có ở mục 2.3. Terminal riêng, sau khi `windows.yml` trên `main` của repo game đã xanh:

```bash
bash tools/phat-hanh-windows.sh luyen-go-phim --thu    # thử: tải bộ cài của main, ký mô tả gói, tự kiểm - không đăng
bash tools/phat-hanh-windows.sh luyen-go-phim --nhap   # đăng bản NHÁP: tải về một máy Windows thật, cài và chạy thử
```

Cài thử đạt thì bấm **Publish release** ở bản nháp trên GitHub, rồi báo agent chạy `node tools/tai-apk.mjs --cap-nhat luyen-go-phim <bản>` và mở PR.
Muốn đăng thẳng không qua nháp: chạy lệnh trên không kèm cờ nào. Bộ cài chưa có chữ ký Authenticode nên SmartScreen có thể cảnh báo.

Tăng phiên bản: sửa `version:` trong `app/pubspec.yaml` của repo game (`1.0.1+2`: tên + versionCode tăng dần) qua PR như mọi thay đổi.
