#!/usr/bin/env bash
# Đăng bộ cài Windows của một game (ADR-0004, ADR-0005). CI (windows.yml của repo game) đã dựng, cài thử, gỡ thử bộ cài trên máy Windows của
# GitHub; kịch bản này tải đúng bộ cài của commit đang ở main, ký mô tả gói bằng khoá updater trên máy chủ dự án rồi đăng.
# Bộ cài CHƯA có chữ ký Authenticode (trang tải nói rõ điều này); chữ ký ở đây là của mô tả gói, app kiểm trước khi tự cập nhật.
#
# Chạy ở TERMINAL RIÊNG của chủ dự án:  bash tools/phat-hanh-windows.sh <id> [--nhap] [--thu]
#   --nhap : tạo bản phát hành ở dạng nháp (xem lại trên GitHub rồi mới công bố)
#   --thu  : chỉ tải, ký, tự kiểm và in SHA256SUMS - KHÔNG đăng
# Cần: gh (đăng nhập tài khoản có quyền ghi TsuGameLabs), Node, khoá từ tao-khoa-updater.sh.
set -Eeuo pipefail
# Dừng giữa chừng thì nói rõ ở đâu: lượt 1.2.0 (01/01/2027) chỉ đăng được phần Android mà không ai thấy phần Windows đã hỏng.
trap 'echo "CHƯA XONG: dừng ở $(basename "${BASH_SOURCE[0]}") dòng $LINENO. Sửa lỗi in phía trên rồi chạy lại đúng lệnh này." >&2' ERR
umask 077

id="${1:-}"; nhap=""; thu=0
for co in "${@:2}"; do case "$co" in --nhap) nhap="--draft" ;; --thu) thu=1 ;; *) echo "Cờ lạ: $co" >&2; exit 2 ;; esac; done
[[ "$id" =~ ^[a-z0-9-]+$ ]] || { echo "Dùng: bash tools/phat-hanh-windows.sh <id> [--nhap] [--thu]" >&2; exit 2; }
ORG=TsuGameLabs; REPO="$ORG/tsumind-$id"; PH="$ORG/tsumind-$id-releases"
GOC="$(cd "$(dirname "$0")/.." && pwd)"
# shellcheck source=tools/dang-ban.sh
. "$GOC/tools/dang-ban.sh"
pem="$HOME/.config/tsumind/ky-apk/$id.updater.pem"
[ -r "$pem" ] || { echo "Chưa có khoá $pem - chạy: bash tools/tao-khoa-updater.sh $id" >&2; exit 2; }

sha=$(gh api "repos/$REPO/commits/main" --jq .sha)
ver=$(gh api "repos/$REPO/contents/app/pubspec.yaml?ref=$sha" --jq .content | base64 -d | awk '/^version:/{print $2; exit}')
v="${ver%%+*}"
[[ "$v" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || { echo "Không đọc được version ở app/pubspec.yaml" >&2; exit 1; }
ghim=$(gh api "repos/$REPO/contents/.github/workflows/windows.yml?ref=$sha" --jq .content | base64 -d | awk '/^  TSU_UPDATER_KEY:/{print $2; exit}' | tr -d "'\"")
[ -n "$ghim" ] || { echo "windows.yml của $REPO chưa ghim TSU_UPDATER_KEY." >&2; exit 1; }
run=$(gh run list -R "$REPO" --workflow windows.yml --branch main --status success --limit 20 --json databaseId,headSha \
  --jq "map(select(.headSha==\"$sha\"))[0].databaseId // empty")
[ -n "$run" ] || { echo "Chưa có lượt windows.yml thành công cho main@${sha:0:7} - chạy workflow đó trên main trước." >&2; exit 1; }

tam=$(mktemp -d); trap 'rm -rf "$tam"' EXIT
gh run download "$run" -R "$REPO" -n "$id-windows-thu" -D "$tam"
exe="tsumind-${id}_${v}_windows-x64-setup.exe"
[ -s "$tam/$exe" ] || { echo "Lượt $run không có $exe." >&2; exit 1; }
# Ký, tự kiểm chữ ký và dừng nếu khoá trên máy khác khoá ghim trong app.
node "$GOC/tools/mo-ta-goi.mjs" --ky-windows "$id" "$v" "$tam" "$pem" "$ghim"
( cd "$tam" && sha256sum "$exe" > SHA256SUMS.txt )
if [ "$thu" = 1 ]; then echo "THỬ: ký và kiểm đạt cho $id $v (main@${sha:0:7}), không đăng."; cat "$tam/SHA256SUMS.txt"; exit 0; fi

gh repo view "$PH" >/dev/null 2>&1 || { echo "Chưa có repo $PH." >&2; exit 1; }
doc=$(gh api "repos/$REPO/contents/packaging/cong-khai/README.md?ref=$sha" --jq .content | tr -d '\n')
cu=$(gh api "repos/$PH/contents/README.md" --jq .sha 2>/dev/null || true)
gh api -X PUT "repos/$PH/contents/README.md" -f message="docs: README theo bản $v" -f content="$doc" ${cu:+-f sha="$cu"} >/dev/null
ghi=$(printf '%s\n' "Bản Windows $v của TsuMIND - $id." "" \
  "- Windows 10 hoặc 11, 64-bit; cài theo người dùng, không cần quyền quản trị." \
  "- Bộ cài chưa có chữ ký số của nhà phát hành nên Windows SmartScreen có thể cảnh báo. Kiểm tệp: so SHA-256 với SHA256SUMS.txt." "" \
  "Dựng từ $REPO@${sha:0:7} (CI run $run).")
dang_ban "$PH" "$v" "$nhap" "$id $v" "$ghi" "$tam" \
  "$tam/$exe" "$tam/tsumind-${id}_${v}_update-windows-x64.json" "$tam/tsumind-${id}_${v}_update-windows-x64.json.sig"
echo
echo "XONG. Đưa lên website: node tools/tai-apk.mjs --cap-nhat $id $v, rồi mở PR (docs/PHAT_HANH.md)"
