# Sao lưu khoá ký: cơ chế, cấu hình, khôi phục, xử lý lỗi

Áp cho khoá ký APK của mảng game và mọi thứ khác trong `~/.config/tsumind` của máy tạo khoá (hiện là LM). Quy tắc gốc: `SECURITY_BASELINE.md` 12.12 và ADR-0058
mục 5 của bộ quy ước; phiếu KN-0079, LO-0077. Mất khoá ký là không cập nhật được app cho người đã cài.

## 1. Cơ chế

| Bước | Ở đâu | Công cụ | Nhịp |
| --- | --- | --- | --- |
| Gói, mã hoá `age` tới khoá công khai, giải mã thử | LM, `~/sao-luu/khoa-ky/` | `~/.local/bin/sao-luu-khoa-ky.sh` (nguồn: bộ quy ước `scripts/sao-luu/`) | mỗi giờ, và khi thư mục khoá đổi (chờ 30 giây) |
| Kéo về, đối chiếu mã băm, chỉ thêm | DELL, `~/sao-luu/khoa-ky-lm/` | `keo-khoa-ky-lm.sh` (bản gốc kèm phiếu KN-0091) | 03:10, 09:10, 15:10, 21:10 |
| Canh trượt quá 26 giờ trên LM | LM | `canh-26-gio.sh` gọi `--kiem` | mỗi 30 phút, báo tối đa một lần mỗi 24 giờ |
| Canh trượt quá 26 giờ trên DELL | DELL | `keo-khoa-ky-lm.sh` báo trong lượt kéo | tối đa một lần mỗi ngày |

Một chiều: DELL kéo, LM không nối ngược vào DELL. DELL không có khoá giải mã của LM nên không mở được bản `.age`.

## 2. Cất ở đâu

| Thứ | Cất ở đâu | Không để ở đâu |
| --- | --- | --- |
| Khoá giải mã `khoa-ky/sao-luu-ngoai-may.key` | Bitwarden cá nhân của chủ dự án + bản giấy (và bản đang dùng trên máy) | Secrets Manager, DELL |
| Bản `.age` | LM + DELL | Bitwarden, GitHub, dịch vụ công cộng |

Ai có cả hai là có toàn bộ khoá, nên hai thứ luôn ở hai nơi khác nhau.

## 3. Cấu hình

### 3.1. Máy tạo khoá

```bash
bash ~/projects/tsumind-org/tsumind-standards/scripts/sao-luu/sao-luu-khoa-ky.sh --cai-dat   # một lần, và khi bộ quy ước có bản mới
bash ~/.local/bin/sao-luu-khoa-ky.sh --kiem                                                  # phải mã 0
systemctl --user list-timers | grep khoa-ky
```

Chạy lại `--cai-dat` không đổi cặp khoá đã có. Đổi công cụ thì cài và kiểm bản mới trước, rồi mới xoá bản cũ: lịch systemd có thể còn trỏ vào bản cũ.

### 3.2. Cho máy khác kéo

Máy kéo tạo cặp khoá SSH riêng, chỉ gửi khoá **công khai** và vân tay. Trên máy tạo khoá, thêm đúng một dòng vào `~/.ssh/authorized_keys` (tệp 600, thư mục 700):

```
restrict,from="<IP cáp LAN của máy kéo>",command="/usr/bin/rrsync -ro /home/<user>/sao-luu/khoa-ky" ssh-ed25519 <khoá công khai> keo-khoa-ky-<máy>
```

- Khoá SSH là quyền truy cập: chủ dự án phải đồng ý ngay trong phiên trên máy đó. Phiếu từ máy khác không thay được, và lượt tự động không được làm.
- Trước khi thêm: đối chiếu vân tay (`ssh-keygen -lf`), kiểm `/usr/bin/rrsync`, `AllowUsers`/`Match` của sshd, `sha256sum -c SHA256SUMS.txt`. Thư mục chỉ được có
  `*.tar.age`, `SHA256SUMS.txt` và tệp trạng thái `.khoa`, `.cuoi`, `.cuoi.sha256`, `.cuoi.tep`.
- Sau khi thêm, máy kéo thử qua SSH thật: kéo được; ghi, xin shell, ra ngoài thư mục, chuyển tiếp cổng đều bị từ chối.
- Thu hồi: `sed -i '/ keo-khoa-ky-<máy>$/d' ~/.ssh/authorized_keys`.

Trạng thái: khoá của DELL thêm trên LM ngày 27/12/2026, chủ dự án đồng ý. DELL thử đạt mọi ca trên và nhận đủ 8 bản, khớp mã băm.

## 4. Khôi phục (chủ dự án chạy ở terminal riêng)

Agent không chạy `--khoi-phuc`, `--thay-khoa` và không mở khoá giải mã.

### 4.1. Diễn tập hằng tháng

Dùng khoá giải mã lấy từ **Bitwarden hoặc bản giấy**, không dùng bản trên máy: mục đích là chứng minh bản cất ngoài máy còn dùng được. Làm trong `/dev/shm` để bản rõ không ghi xuống đĩa.

```bash
umask 077; mkdir /dev/shm/dien-tap && cd /dev/shm/dien-tap
# đặt khoá giải mã lấy từ Bitwarden vào /dev/shm/dien-tap/khoa
bash ~/.local/bin/sao-luu-khoa-ky.sh                      # lấy bản mới nhất
moi=$(ls ~/sao-luu/khoa-ky/*.tar.age | tail -1)
bash ~/.local/bin/sao-luu-khoa-ky.sh --khoi-phuc "$moi" /dev/shm/dien-tap/kq   # hỏi đường dẫn khoá: /dev/shm/dien-tap/khoa
diff -rq /dev/shm/dien-tap/kq ~/.config/tsumind           # chỉ được khác đúng một dòng: sao-luu-ngoai-may.key
cd ~ && rm -r /dev/shm/dien-tap
```

`diff -rq` chỉ in tên tệp, không in nội dung. Xong thì ghi ngày và kết quả vào `logs/STATE.md`.

### 4.2. Mất máy LM

1. Trên máy mới: cài `age`, lấy `sao-luu-khoa-ky.sh` từ bộ quy ước.
2. Chép bản `.age` mới nhất từ DELL (`~/sao-luu/khoa-ky-lm/`), đối chiếu mã băm với `DA-NHAN.sha256` ở cùng thư mục.
3. Lấy khoá giải mã từ Bitwarden hoặc bản giấy. Chạy `--khoi-phuc <tệp.age> <thư mục trống>`.
4. Kiểm rồi chép vào `~/.config/tsumind` (700/600). Đặt khoá giải mã vào `khoa-ky/sao-luu-ngoai-may.key` **trước khi** chạy `--cai-dat`.
5. So vân tay chứng chỉ của từng khoá ký với bản APK đã phát hành trước khi ký bản mới.
6. Mất do trộm hoặc lộ máy: thu hồi mọi token trong thư mục đó và gỡ khoá SSH của máy cũ.

## 5. Xử lý lỗi

`--kiem` in kết quả lượt cuối; chi tiết: `journalctl --user -u tsumind-saoluu-khoa-ky.service -n 30`.

| Thấy | Nghĩa là | Cách xử lý |
| --- | --- | --- |
| `loi-chua-cai-dat` | chưa cài, hoặc thiếu khoá giải mã trên máy | chạy `--cai-dat`; nếu nó báo thiếu khoá giải mã thì chủ dự án đặt lại khoá đã cất. Chỉ `--thay-khoa` khi đã mất hẳn |
| `loi-lien-ket-ra-ngoai` | có liên kết trỏ ra ngoài `~/.config/tsumind` | thay liên kết bằng tệp thật |
| `loi-doc-nguon` | có tệp không đọc được, hoặc đổi giữa lúc gói | kiểm quyền tệp, chạy lại |
| `loi-ma-hoa`, `loi-giai-ma-thu` | `age` hỏng, đĩa đầy, hoặc hai khoá lệch cặp | kiểm `age --version`, `df -h ~`, rồi `--cai-dat` (tự dừng nếu lệch cặp) |
| `Bản sao lưu cuối không còn hoặc đã hỏng` | tệp `.age` cuối bị xoá hoặc sửa | chạy một lượt, công cụ tự tạo bản mới |
| `LƯU Ý số tệp nguồn giảm` | có thể xoá nhầm khoá | so với bản `.age` trước đó trước khi làm gì khác |
| Lượt cuối quá 26 giờ | lịch dừng hoặc đồng hồ sai | `systemctl --user status tsumind-saoluu-khoa-ky.timer`, `timedatectl` |
| DELL: không nối được | LM ngủ, rút cáp, đổi IP, hoặc khoá bị gỡ | kiểm cáp, IP, dòng `keo-khoa-ky-dell`; nhật ký LM: `journalctl -u ssh` |
| DELL: LM đổi mã băm của bản đã nhận | bản cũ trên LM bị sửa | dừng, coi là sự cố; không xoá bản trên DELL |

## 6. Mẹo

- Tạo khoá mới xong: `--kiem` trên LM, rồi chờ hoặc gọi một lượt kéo trên DELL. DELL có bản mới nhất thì mới phát hành.
- `rsync` bỏ qua tệp trùng kích thước và giờ sửa, nên tệp mã băm phải tải lại từ đầu ở mỗi lượt kéo.
- Đừng coi "lịch có chạy" là "có bản sao": `--kiem` mã 0 ở cả hai máy mới là đạt.
- Bản `.age` chỉ mở được bằng khoá giải mã của lúc tạo. Đổi cặp khoá thì giữ cả khoá cũ tới khi không còn cần bản cũ.
