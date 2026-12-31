#!/usr/bin/env bash
# Tạo khoá updater RIÊNG từng game (APP_INTEGRITY 2.7.1): ký mô tả gói cho nút "Cập nhật ngay". CHỈ chủ dự án chạy, ở TERMINAL RIÊNG.
#
#   bash tools/tao-khoa-updater.sh                 # mọi game có app trong danh-muc.json
#   bash tools/tao-khoa-updater.sh lat-manh-ghep   # một game
#
# Mỗi game sinh ~/.config/tsumind/ky-apk/<id>.updater.pem (Ed25519, tệp 600; agent bị chặn đọc vùng này), cùng chỗ khoá ký APK nên
# được sao lưu mã hoá chung. Không bao giờ ghi đè khoá đã có. Cuối cùng in chuỗi CÔNG KHAI "<kid>:<khoá>": gửi cho agent để ghim vào
# app (TSU_UPDATER_KEY trong .github/workflows/android.yml hoặc windows.yml của game) TRƯỚC khi ký bản phát hành.
set -euo pipefail
umask 077

GOC="$(cd "$(dirname "$0")/.." && pwd)"
KHO="$HOME/.config/tsumind/ky-apk"
command -v openssl >/dev/null || { echo "Cần openssl." >&2; exit 2; }
command -v node >/dev/null || { echo "Cần node." >&2; exit 2; }
if [ $# -gt 0 ]; then ds=("$@"); else
  mapfile -t ds < <(python3 -I -c 'import json,sys; print("\n".join(g["id"] for g in json.load(open(sys.argv[1]))["games"] if g.get("app")))' "$GOC/danh-muc.json")
fi
for id in "${ds[@]}"; do [[ "$id" =~ ^[a-z0-9-]+$ ]] || { echo "Mã game lạ: $id" >&2; exit 2; }; done

SAO_LUU="$HOME/.local/bin/sao-luu-khoa-ky.sh"
if [ ! -x "$SAO_LUU" ] || ! bash "$SAO_LUU"; then
  echo "Sao lưu mã hoá chưa cài hoặc đang trượt - KHÔNG tạo khoá. Xem docs/PHAT_HANH.md mục 2.0." >&2; exit 2
fi
mkdir -p "$KHO" && chmod 700 "$KHO"
for id in "${ds[@]}"; do
  pem="$KHO/$id.updater.pem"
  if [ -e "$pem" ]; then echo "$id: ĐÃ CÓ khoá updater - giữ nguyên."; continue; fi
  openssl genpkey -algorithm ed25519 -out "$pem"
  chmod 600 "$pem"
done
bash "$SAO_LUU" || { echo "Sao lưu TRƯỢT - KHÔNG dùng khoá mới tới khi: bash $SAO_LUU --kiem trả mã 0." >&2; exit 1; }
echo
echo "Chuỗi CÔNG KHAI, gửi cho agent để ghim vào app:"
for id in "${ds[@]}"; do node "$GOC/tools/mo-ta-goi.mjs" --cong-khai "$id-updater-1" "$KHO/$id.updater.pem"; done
