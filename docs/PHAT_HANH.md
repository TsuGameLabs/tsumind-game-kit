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

Vì sao không ký trong CI: org TsuGameLabs ở gói GitHub miễn phí, repo riêng tư không đặt được người duyệt bắt buộc cho Environment
(HTTP 422, đo 25/12/2026). Khoá trong secret không có người duyệt thì workflow nào chạy trên `main` cũng ký được - trái ADR-0022 mục
2.2.1. Nên khoá chỉ nằm trên máy chủ dự án; CI dựng và kiểm APK, kịch bản ký lại rồi đăng.

### 2.0. Sao lưu mã hoá khoá ký + token (BẮT BUỘC trước khi tạo khoá mới - cài một lần mỗi máy)

Khoá ký và token trên một máy phải luôn có bản mã hoá ở nơi khác (`SECURITY_BASELINE.md` 12.12 điểm 6, ADR-0058 mục 5). Công cụ dùng chung cho cả máy,
nằm ở bộ quy ước (`scripts/sao-luu/sao-luu-khoa-ky.sh`) và chạy từ bản cài `~/.local/bin/sao-luu-khoa-ky.sh`. Repo này không giữ bản riêng (LO-0077).

- Gói toàn bộ `~/.config/tsumind` (trừ khoá giải mã sao lưu), mã hoá `age` tới khoá CÔNG KHAI `khoa-ky/sao-luu-ngoai-may.pub`, giải mã thử
  (so mã băm, không ghi bản rõ), để ở `~/sao-luu/khoa-ky/` (700/600). Lịch systemd của người dùng: mỗi giờ + ngay khi `ky-apk/` đổi;
  không đổi gì và bản cuối còn nguyên thì không tạo bản mới. Không in giá trị bí mật.
- **Khoá giải mã và bản `.age` ở hai nơi khác nhau**, vì ai có cả hai là có toàn bộ khoá:

| Thứ | Cất ở đâu | Không để ở đâu |
| --- | --- | --- |
| Khoá giải mã `sao-luu-ngoai-may.key` | Bitwarden cá nhân của chủ dự án + một bản giấy (và bản đang dùng trên máy) | Secrets Manager, máy khác đang giữ bản `.age` |
| Bản `.age` | `~/sao-luu/khoa-ky/` + một máy khác của hệ kéo về, chỉ đọc, một chiều (KN-0079) | Bitwarden, GitHub, dịch vụ công cộng |

- Ai chạy: agent được chạy `--cai-dat`, lượt sao lưu và `--kiem`. `--thay-khoa`, `--khoi-phuc` và việc cất khoá giải mã là của chủ dự án.
- Khôi phục: `bash ~/.local/bin/sao-luu-khoa-ky.sh --khoi-phuc <tệp.age> <thư mục trống>`. Diễn tập khôi phục hằng tháng.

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

Xong thì báo agent: agent đổi `da-phat-hanh` + `apk_url` cho 3 game (site tự triển khai).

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
tạo `SHA256SUMS.txt`, tạo repo `-releases` công khai nếu chưa có, đăng Release `v<phiên bản>`. Sau đó báo agent đổi `app.trang_thai`
sang `da-phat-hanh` + `apk_url` trong `danh-muc.json` (nút tải hiện trên `game.tsumind.com/<id>/`).

Tăng phiên bản: sửa `version:` trong `app/pubspec.yaml` của repo game (`1.0.1+2`: tên + versionCode tăng dần) qua PR như mọi thay đổi.
