#!/usr/bin/env bash
# Tạo khoá ký phát hành APK cho từng game (ADR-0003 mục 2.4, D-06 bộ quy ước: CHỈ chủ dự án chạy, agent không tạo/không giữ khoá).
#
# Chạy ở TERMINAL RIÊNG của chủ dự án (không qua `!` trong phiên agent), một lần cho mỗi game:
#   bash tools/tao-khoa-ky-apk.sh                 # mọi game có app trong danh-muc.json
#   bash tools/tao-khoa-ky-apk.sh lat-manh-ghep   # một game
#
# Mỗi game sinh 2 tệp trong ~/.config/tsumind/ky-apk/ (thư mục 700, tệp 600; agent bị chặn đọc vùng này):
#   <id>.jks       kho khoá PKCS12, RSA 4096, hạn 10000 ngày, alias = <id>
#   <id>.matkhau   mật khẩu ngẫu nhiên 32 byte (hex)
# Mật khẩu KHÔNG bao giờ nằm trên dòng lệnh (keytool đọc bằng -storepass:file), không in ra màn hình.
# KHÔNG BAO GIỜ ghi đè khoá đã có: mất khoá = không cập nhật được app cho người đã cài.
#
# TRƯỚC KHI CHẠY: máy phải cài công cụ sao lưu của bộ quy ước (~/.local/bin/sao-luu-khoa-ky.sh, docs/PHAT_HANH.md mục 2.0). Chưa cài thì dừng,
# không tạo khoá. Tạo xong thì tự sao lưu mã hoá.
set -euo pipefail
umask 077

GOC="$(cd "$(dirname "$0")/.." && pwd)"
KHO="$HOME/.config/tsumind/ky-apk"
KEYTOOL="$(command -v keytool || echo "$HOME/tools/jdk-21/bin/keytool")"
[ -x "$KEYTOOL" ] || { echo "Không thấy keytool (cần JDK 17+; LM: ~/tools/jdk-21)." >&2; exit 2; }
command -v openssl >/dev/null || { echo "Cần openssl." >&2; exit 2; }

if [ $# -gt 0 ]; then ds=("$@"); else
  mapfile -t ds < <(python3 -I -c 'import json,sys; print("\n".join(g["id"] for g in json.load(open(sys.argv[1]))["games"] if g.get("app")))' "$GOC/danh-muc.json")
fi

# SECURITY_BASELINE 12.12 điểm 6: có đường sao lưu chạy được rồi mới tạo khoá.
SAO_LUU="$HOME/.local/bin/sao-luu-khoa-ky.sh"
if [ ! -x "$SAO_LUU" ] || ! bash "$SAO_LUU"; then
  echo "Sao lưu mã hoá chưa cài hoặc đang trượt - KHÔNG tạo khoá. Xem docs/PHAT_HANH.md mục 2.0." >&2; exit 2
fi

mkdir -p "$KHO" && chmod 700 "$KHO"
for id in "${ds[@]}"; do
  [[ "$id" =~ ^[a-z0-9-]+$ ]] || { echo "Mã game lạ: $id" >&2; exit 2; }
  jks="$KHO/$id.jks"; mk="$KHO/$id.matkhau"
  if [ -e "$jks" ] || [ -e "$mk" ]; then echo "$id: ĐÃ CÓ khoá - giữ nguyên, không tạo lại."; continue; fi
  openssl rand -hex 32 | tr -d '\n' > "$mk"
  "$KEYTOOL" -genkeypair -keystore "$jks" -storetype PKCS12 -storepass:file "$mk" -keypass:file "$mk" \
    -alias "$id" -keyalg RSA -keysize 4096 -validity 10000 -dname "CN=TsuMIND $id, O=TsuGameLabs, C=VN" >/dev/null 2>&1
  chmod 600 "$jks" "$mk"
  fp=$("$KEYTOOL" -list -v -keystore "$jks" -storepass:file "$mk" -alias "$id" 2>/dev/null | awk -F': ' '/SHA256:/{print $2; exit}')
  echo "$id: đã tạo khoá. Dấu vân tay SHA-256 (công khai, ghi vào phiếu/README được): $fp"
done
echo
# Sao lưu ngay khoá vừa tạo (lịch .path cũng tự chạy khi thư mục ky-apk đổi).
bash "$SAO_LUU" || { echo "Sao lưu TRƯỢT - KHÔNG phát hành bằng khoá mới tới khi: bash $SAO_LUU --kiem trả mã 0." >&2; exit 1; }
echo "VIỆC TIẾP THEO (bắt buộc): bản .age mới nhất ở ~/sao-luu/khoa-ky/ phải có trên máy khác của hệ trước khi phát hành."
echo "KHÔNG để bản .age trong Bitwarden: khoá giải mã đã ở đó (docs/PHAT_HANH.md mục 2.0)."
echo "Ký và đăng bản phát hành: bash tools/ky-phat-hanh-apk.sh <id>"
