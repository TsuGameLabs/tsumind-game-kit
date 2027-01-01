#!/usr/bin/env bash
# Ký NGOẠI TUYẾN và đăng bản phát hành APK của một game (ADR-0003 mục 2.4).
#
# Vì sao ký ngoại tuyến: repo game công khai từ 12/2026 (ADR-0005), khoá để trong secret thì một workflow bị sửa hay một action bị
# chiếm là lộ, mà khoá ký APK không thay được. Nên khoá KHÔNG lên GitHub: CI dựng APK (đã kiểm quyền,
# kích thước, test), kịch bản này tải đúng APK của commit đang ở main, ký lại bằng khoá trên máy chủ dự án, rồi đăng.
#
# Chạy ở TERMINAL RIÊNG của chủ dự án:  bash tools/ky-phat-hanh-apk.sh <id> [--nhap]
#   --nhap : tạo bản phát hành ở dạng nháp (xem lại trên GitHub rồi mới công bố). Game có cả Windows: xem tools/dang-ban.sh
#   --thu  : chỉ tải, ký, kiểm chữ ký và in SHA256SUMS - KHÔNG tạo repo, KHÔNG đăng
#   --thu=<thư mục> : như --thu, chép APK đã ký vào thư mục đó để cài thử trên máy thật TRƯỚC khi đăng
# Cần: gh (đăng nhập tài khoản có quyền ghi TsuGameLabs), Android SDK build-tools (apksigner), JDK, khoá từ tao-khoa-ky-apk.sh.
set -Eeuo pipefail
# Dừng giữa chừng thì nói rõ ở đâu: lượt 1.2.0 (01/01/2027) chỉ đăng được phần Android mà không ai thấy phần Windows đã hỏng.
trap 'echo "CHƯA XONG: dừng ở $(basename "${BASH_SOURCE[0]}") dòng $LINENO. Sửa lỗi in phía trên rồi chạy lại đúng lệnh này." >&2' ERR
umask 077

id="${1:-}"; nhap=""; thu=0; thu_ra=""
for co in "${@:2}"; do case "$co" in --nhap) nhap="--draft" ;; --thu) thu=1 ;; --thu=?*) thu=1; thu_ra="${co#--thu=}" ;; *) echo "Cờ lạ: $co" >&2; exit 2 ;; esac; done
[[ "$id" =~ ^[a-z0-9-]+$ ]] || { echo "Dùng: bash tools/ky-phat-hanh-apk.sh <id> [--nhap] [--thu[=<thư mục>]]" >&2; exit 2; }
ORG=TsuGameLabs; REPO="$ORG/tsumind-$id"; PH="$ORG/tsumind-$id-releases"
GOC="$(cd "$(dirname "$0")/.." && pwd)"
# shellcheck source=tools/dang-ban.sh
. "$GOC/tools/dang-ban.sh"
KHO="$HOME/.config/tsumind/ky-apk"; jks="$KHO/$id.jks"; mk="$KHO/$id.matkhau"
[ -r "$jks" ] && [ -r "$mk" ] || { echo "Chưa có khoá $jks - chạy: bash tools/tao-khoa-ky-apk.sh $id" >&2; exit 2; }
export PATH="$HOME/tools/jdk-21/bin:$PATH"
BT=$(ls -d "${ANDROID_HOME:-$HOME/Android/Sdk}"/build-tools/* 2>/dev/null | sort -V | tail -1)
[ -x "$BT/apksigner" ] || { echo "Không thấy apksigner trong Android SDK build-tools." >&2; exit 2; }

sha=$(gh api "repos/$REPO/commits/main" --jq .sha)
ver=$(gh api "repos/$REPO/contents/app/pubspec.yaml?ref=$sha" --jq .content | base64 -d | awk '/^version:/{print $2; exit}')
ten_ver="${ver%%+*}"
[ -n "$ten_ver" ] || { echo "Không đọc được version ở app/pubspec.yaml" >&2; exit 1; }
run=$(gh run list -R "$REPO" --workflow android.yml --branch main --status success --limit 20 --json databaseId,headSha \
  --jq "map(select(.headSha==\"$sha\"))[0].databaseId // empty")
[ -n "$run" ] || { echo "Chưa có lượt android.yml thành công cho main@${sha:0:7} - chạy workflow đó trên main trước." >&2; exit 1; }

# Khoá updater ghim trong app của đúng commit sắp phát hành. Ghim rồi mà máy thiếu khoá riêng thì dừng: đăng lên là người chơi bấm cập
# nhật sẽ lỗi. Chưa ghim thì vẫn phát hành được, app chỉ có "Tải thủ công".
wf=$(gh api "repos/$REPO/contents/.github/workflows/android.yml?ref=$sha" --jq .content | base64 -d)
ghim=$(awk '/^  TSU_UPDATER_KEY:/{print $2; exit}' <<<"$wf" | tr -d "'\"")
van=$(awk '/^  TSU_APK_CERT_SHA256:/{print tolower($2); exit}' <<<"$wf" | tr -d "'\":")
pem="$KHO/$id.updater.pem"
if [ -n "$ghim" ]; then
  [ -r "$pem" ] || { echo "App đã ghim khoá updater nhưng máy này không có $pem." >&2; exit 1; }
else
  echo "LƯU Ý: $id $ten_ver CHƯA ghim khoá updater - bản này chỉ cập nhật được bằng Tải thủ công (docs/PHAT_HANH.md mục 2.3)." >&2
fi

tam=$(mktemp -d); trap 'rm -rf "$tam"' EXIT
gh run download "$run" -R "$REPO" -n "$id-apk-thu" -D "$tam/vao"
mkdir -p "$tam/ra"
fp_khoa=$(keytool -list -v -keystore "$jks" -storepass:file "$mk" -alias "$id" 2>/dev/null | awk -F': ' '/SHA256:/{gsub(":","",$2); print tolower($2); exit}')
# App tự so chữ ký của mình với vân tay ghim lúc dựng: trống thì không nhận ra bản bị ký lại, lệch thì chính bản thật bị coi là giả (LO-0126).
[ -n "$fp_khoa" ] && [ "$van" = "$fp_khoa" ] || { echo "TSU_APK_CERT_SHA256 trong android.yml ('$van') khác vân tay khoá ($fp_khoa) - ghim đúng rồi dựng lại." >&2; exit 1; }
for apk in "$tam"/vao/app-*-release.apk; do
  abi=$(basename "$apk" | sed -E 's/^app-(.+)-release\.apk$/\1/')
  ra="$tam/ra/tsumind-$id-$ten_ver-$abi.apk"
  # Không truyền --key-pass: cùng tệp với --ks-pass thì apksigner đọc tuần tự dòng 2 (hết tệp); PKCS12 dùng chung mật khẩu.
  "$BT/apksigner" sign --ks "$jks" --ks-key-alias "$id" --ks-pass "file:$mk" --out "$ra" "$apk"
  fp=$("$BT/apksigner" verify --print-certs "$ra" | awk -F': ' '/certificate SHA-256 digest/{print tolower($2); exit}')
  [ "$fp" = "$fp_khoa" ] || { echo "Chữ ký $abi không khớp khoá (được $fp)." >&2; exit 1; }
  rm -f "$ra.idsig"
done
if [ -n "$ghim" ]; then node "$GOC/tools/mo-ta-goi.mjs" --ky "$id" "$ten_ver" "$tam/ra" "$pem" "$ghim"; fi
mota=(); [ -z "$ghim" ] || mota=("$tam"/ra/*_update-android-*.json "$tam"/ra/*_update-android-*.json.sig)
( cd "$tam/ra" && sha256sum ./*.apk | sed 's| \./| |' > SHA256SUMS.txt )
if [ "$thu" = 1 ]; then echo "THỬ: ký và kiểm đạt cho $id $ten_ver (main@${sha:0:7}), không đăng."; cat "$tam/ra/SHA256SUMS.txt"
  if [ -n "$thu_ra" ]; then mkdir -p "$thu_ra"; cp "$tam"/ra/*.apk "$thu_ra/"; echo "APK đã ký ở $thu_ra"; fi
  exit 0
fi

if ! gh repo view "$PH" >/dev/null 2>&1; then
  gh repo create "$PH" --public --description "Bản phát hành app Android $id (TsuMIND, TsuGameLabs) - chỉ tệp đã ký, không mã nguồn" \
    --homepage "https://game.tsumind.com/$id/"
fi
# Repo mới tạo chưa có commit thì GitHub không tạo được tag cho Release ("Repository is empty", 25/12/2026): đặt README làm
# commit đầu. Kiểm bằng commits (409 khi trống), không bằng .size (cập nhật trễ). Chạy lại sau lần lỗi đó cũng tự sửa.
if ! gh api "repos/$PH/commits?per_page=1" >/dev/null 2>&1; then
  doc=$(printf '%s\n' "# tsumind-$id-releases" "" \
    "Bản phát hành app Android \`$id\` của TsuMIND (TsuGameLabs): chỉ tệp APK đã ký, không có mã nguồn." "" \
    "- Trang giới thiệu: https://game.tsumind.com/$id/" \
    "- Tải bản mới nhất: https://github.com/$PH/releases/latest" \
    "- Dấu vân tay chứng chỉ ký (SHA-256): \`$fp_khoa\`" | base64 -w0)
  gh api -X PUT "repos/$PH/contents/README.md" -f message="docs: README cho repo phát hành" -f content="$doc" >/dev/null
fi
ghi=$(printf '%s\n' "Bản Android $ten_ver của TsuMIND - $id." "" \
  "- Chọn tệp theo máy: arm64-v8a (hầu hết máy từ 2017), armeabi-v7a (máy cũ 32-bit)." \
  "- Kiểm tệp: so SHA-256 với SHA256SUMS.txt." \
  "- Dấu vân tay chứng chỉ ký (SHA-256): $fp_khoa" "" \
  "Dựng từ $REPO@${sha:0:7} (CI run $run), ký ngoại tuyến bằng khoá của chủ dự án.")
dang_ban "$PH" "$ten_ver" "$nhap" "$id $ten_ver" "$ghi" "$tam/ra" "$tam"/ra/*.apk "${mota[@]}"
echo
echo "XONG. Đưa lên website: node tools/tai-apk.mjs --cap-nhat $id $ten_ver, rồi mở PR (docs/PHAT_HANH.md)"
