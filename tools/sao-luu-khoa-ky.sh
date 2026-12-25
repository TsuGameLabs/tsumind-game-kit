#!/usr/bin/env bash
# Sao lưu MÃ HOÁ mọi khoá ký + token của máy này (~/.config/tsumind) để luôn có ít nhất 2 nơi ngoài bản gốc
# (SECURITY_BASELINE mục 12.3: khoá ký phát hành MUST có bản sao lưu mã hoá ngoài máy; ADR-0040/0042: khoá ký MUST NOT chỉ ở một máy).
#
# Mô hình (age theo khoá công khai, X25519):
#   - Mã hoá tới NGƯỜI NHẬN công khai (`sao-luu-ngoai-may.pub`): máy tự sao lưu theo lịch mà không cần ai gõ mật khẩu.
#   - Khoá GIẢI MÃ (`sao-luu-ngoai-may.key`) chỉ dùng khi khôi phục; chủ dự án cất ngoài máy: Bitwarden (tệp đính kèm) + bản giấy.
#   - Bản .age đặt ở ~/sao-luu/khoa-ky/ (700) để máy khác KÉO về (DELL, phiếu kèm theo) và đính kèm Bitwarden. Không đẩy lên GitHub.
#   - Agent KHÔNG chạy kịch bản này (agent bị chặn đọc ~/.config/tsumind). Chủ dự án chạy --cai-dat MỘT lần ở terminal riêng;
#     sau đó timer systemd của người dùng tự chạy mỗi giờ + ngay khi ~/.config/tsumind/ky-apk đổi. Không in giá trị bí mật nào.
#
#   bash tools/sao-luu-khoa-ky.sh --cai-dat   # một lần: tạo cặp khoá sao lưu (nếu chưa có), cài timer, sao lưu lượt đầu
#   bash tools/sao-luu-khoa-ky.sh             # một lượt: bỏ qua nếu không có gì đổi; có đổi thì mã hoá, giải mã thử, ghi trạng thái
#   bash tools/sao-luu-khoa-ky.sh --kiem      # mã 0 khi lượt cuối đạt trong 26 giờ (agent đọc được: chỉ siêu dữ liệu)
#   bash tools/sao-luu-khoa-ky.sh --khoi-phuc <tệp.age> <thư mục đích>   # khôi phục (cần khoá giải mã)
set -euo pipefail
umask 077

NGUON="$HOME/.config/tsumind"
KD="$NGUON/khoa-ky"
KEY="$KD/sao-luu-ngoai-may.key"
PUB="$KD/sao-luu-ngoai-may.pub"
THEM="$KD/sao-luu-nguoi-nhan-them.txt"   # tuỳ chọn: thêm người nhận (vd. khoá age của máy DELL), mỗi dòng một khoá age1...
RA="$HOME/sao-luu/khoa-ky"
TT_DIR="$HOME/.local/state/tsumind"
TT="$TT_DIR/sao-luu-khoa-ky.trang-thai"
GIU=60
MAY="$(git config --global tsumind.may 2>/dev/null || hostname -s)"
export PATH="$HOME/.local/bin:$PATH"

can() { command -v "$1" >/dev/null || { echo "Thiếu $1 (age: apt-get download age && dpkg -x, hoặc sudo apt install age)." >&2; exit 2; }; }
ghi_tt() { mkdir -p "$TT_DIR"; printf 'thoi_diem=%s\nket_qua=%s\ntep=%s\nmay=%s\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$1" "${2:-}" "$MAY" > "$TT.tmp" && mv "$TT.tmp" "$TT"; }

dong_goi() {  # tar tất định của ~/.config/tsumind, trừ khoá giải mã sao lưu
  tar --sort=name --owner=0 --group=0 --numeric-owner --mtime='2000-01-01 00:00Z' \
    --exclude="./khoa-ky/$(basename "$KEY")" -C "$NGUON" -cf - .
}

chay() {
  can age; can sha256sum
  [ -r "$PUB" ] && [ -r "$KEY" ] || { ghi_tt "loi-chua-cai-dat"; echo "Chưa cài: bash $0 --cai-dat" >&2; exit 2; }
  mkdir -p "$RA" && chmod 700 "$RA"
  sha=$(dong_goi | sha256sum | cut -d' ' -f1)
  if [ -f "$RA/.cuoi.sha256" ] && [ "$(cat "$RA/.cuoi.sha256")" = "$sha" ]; then
    ghi_tt "dat-khong-doi" "$(cat "$RA/.cuoi.tep" 2>/dev/null)"; echo "Không có gì đổi - giữ bản $(cat "$RA/.cuoi.tep" 2>/dev/null)."; return 0
  fi
  nn=(-R "$PUB"); [ -s "$THEM" ] && nn+=(-R "$THEM")
  tep="config-tsumind-$MAY-$(date -u +%Y%m%dT%H%M%SZ)-${sha:0:8}.tar.age"
  dong_goi | age "${nn[@]}" -o "$RA/.$tep.tmp"
  # Giải mã thử: phải ra đúng gói vừa mã hoá (so mã băm, không ghi bản rõ ra đĩa).
  sha_thu=$(age -d -i "$KEY" "$RA/.$tep.tmp" | sha256sum | cut -d' ' -f1)
  [ "$sha_thu" = "$sha" ] || { rm -f "$RA/.$tep.tmp"; ghi_tt "loi-giai-ma-thu"; echo "Giải mã thử KHÔNG khớp - không giữ bản này." >&2; exit 1; }
  chmod 600 "$RA/.$tep.tmp" && mv "$RA/.$tep.tmp" "$RA/$tep"
  echo "$sha" > "$RA/.cuoi.sha256"; echo "$tep" > "$RA/.cuoi.tep"
  ( cd "$RA" && sha256sum ./*.tar.age | sed 's| \./| |' > SHA256SUMS.txt )
  ls -1t "$RA"/config-tsumind-*.tar.age 2>/dev/null | tail -n +$((GIU + 1)) | xargs -r rm -f
  ghi_tt "dat" "$tep"
  echo "Đã sao lưu: $RA/$tep ($(stat -c %s "$RA/$tep") byte, giải mã thử khớp)."
}

kiem() {
  [ -r "$TT" ] || { echo "Chưa có lượt sao lưu nào (chủ dự án chạy --cai-dat)."; exit 1; }
  kq=$(awk -F= '/^ket_qua=/{print $2}' "$TT"); td=$(awk -F= '/^thoi_diem=/{print $2}' "$TT")
  tuoi=$(( $(date -u +%s) - $(date -u -d "$td" +%s) ))
  echo "sao-luu-khoa-ky: $kq, $((tuoi / 3600)) giờ trước, tệp $(awk -F= '/^tep=/{print $2}' "$TT")"
  case "$kq" in dat|dat-khong-doi) [ "$tuoi" -le $((26 * 3600)) ] ;; *) exit 1 ;; esac
}

cai_dat() {
  can age; can age-keygen
  mkdir -p "$KD" && chmod 700 "$KD"
  if [ -e "$KEY" ]; then echo "Đã có cặp khoá sao lưu - giữ nguyên."; else
    age-keygen -o "$KEY" 2>/dev/null; chmod 600 "$KEY"
    age-keygen -y "$KEY" > "$PUB"; chmod 644 "$PUB"
    echo "Đã tạo cặp khoá sao lưu. Khoá CÔNG KHAI (ghi vào phiếu/tài liệu được): $(cat "$PUB")"
  fi
  goc="$(cd "$(dirname "$0")/.." && pwd)"; dv="$HOME/.config/systemd/user"; mkdir -p "$dv"
  cat > "$dv/tsumind-saoluu-khoa-ky.service" <<EOF
[Unit]
Description=TsuMIND - sao lưu mã hoá khoá ký + token (~/.config/tsumind -> ~/sao-luu/khoa-ky)
# Tạo khoá ghi nhiều tệp liền nhau => .path kích dồn dập (đo 26/12/2026: start-limit-hit sau 6 lượt trong 20 giây).
StartLimitIntervalSec=10min
StartLimitBurst=30
[Service]
Type=oneshot
# Chờ 30 giây để gom một loạt thay đổi thành một lượt (đang chờ thì sự kiện mới không kích lượt khác).
ExecStartPre=/usr/bin/sleep 30
ExecStart=/usr/bin/env bash $goc/tools/sao-luu-khoa-ky.sh
EOF
  cat > "$dv/tsumind-saoluu-khoa-ky.timer" <<'EOF'
[Unit]
Description=TsuMIND - sao lưu khoá ký mỗi giờ
[Timer]
OnBootSec=5min
OnUnitActiveSec=1h
Persistent=true
[Install]
WantedBy=timers.target
EOF
  cat > "$dv/tsumind-saoluu-khoa-ky.path" <<'EOF'
[Unit]
Description=TsuMIND - sao lưu ngay khi khoá ký APK đổi
[Path]
PathChanged=%h/.config/tsumind/ky-apk
Unit=tsumind-saoluu-khoa-ky.service
[Install]
WantedBy=default.target
EOF
  systemctl --user daemon-reload
  systemctl --user enable --now tsumind-saoluu-khoa-ky.timer tsumind-saoluu-khoa-ky.path
  chay
  cat <<EOF

VIỆC CỦA CHỦ DỰ ÁN NGAY BÂY GIỜ (để có >= 2 nơi ngoài máy này):
  1. Bitwarden: tạo mục "TsuMIND - khoá giải mã sao lưu ($MAY)", đính kèm $KEY.
  2. In/chép tay nội dung dòng AGE-SECRET-KEY-... của tệp đó ra giấy, cất nơi an toàn (mở bằng: less $KEY - ở terminal riêng).
  3. Đính kèm bản mới nhất $RA/$(cat "$RA/.cuoi.tep") vào cùng mục Bitwarden (đính kèm lại khi thêm khoá mới).
  4. Máy DELL kéo $RA về theo phiếu (sao lưu một chiều, không đồng bộ hai chiều - ADR-0040).
Kiểm bất kỳ lúc nào: bash $0 --kiem
EOF
}

khoi_phuc() {
  tep="${1:?thiếu tệp .age}"; dich="${2:?thiếu thư mục đích}"
  can age; [ -e "$dich" ] && [ -n "$(ls -A "$dich" 2>/dev/null)" ] && { echo "$dich không trống - chọn thư mục trống." >&2; exit 2; }
  mkdir -p "$dich" && chmod 700 "$dich"
  read -r -p "Đường dẫn khoá giải mã [$KEY]: " k; k="${k:-$KEY}"
  age -d -i "$k" "$tep" | tar -xf - -C "$dich"
  echo "Đã khôi phục vào $dich. Kiểm rồi mới chép vào $NGUON (giữ quyền 700/600)."
}

case "${1:-}" in
  "") chay ;;
  --cai-dat) cai_dat ;;
  --kiem) kiem ;;
  --khoi-phuc) shift; khoi_phuc "$@" ;;
  *) echo "Cờ lạ: $1 (xem đầu tệp)" >&2; exit 2 ;;
esac
