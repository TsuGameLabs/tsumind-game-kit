# shellcheck shell=bash
# Hàm chung của ky-phat-hanh-apk.sh và phat-hanh-windows.sh (nạp bằng `source`, không chạy riêng).
#
# Một phiên bản của game là MỘT bản phát hành chứa mọi nền tảng (ADR-0005). Kịch bản nào chạy trước tạo bản phát hành, kịch bản chạy sau
# thêm tệp của nền tảng mình vào đó. SHA256SUMS.txt gộp dòng của cả hai; không bao giờ ghi đè tệp cài đã đăng.

# dang_ban <repo> <phiên bản> <--draft|""> <tiêu đề> <ghi chú> <thư mục có SHA256SUMS.txt> <tệp>...
dang_ban() {
  local ph=$1 the="v$2" nhap=$3 tieu_de=$4 ghi=$5 tam=$6; shift 6
  local loi la_nhap co t
  if ! loi=$(gh release view "$the" -R "$ph" --json tagName 2>&1 >/dev/null); then
    [[ "$loi" == *"release not found"* ]] || { echo "Không đọc được bản phát hành $the: $loi" >&2; return 1; }
    gh release create "$the" -R "$ph" ${nhap:+"$nhap"} --title "$tieu_de" --notes "$ghi" "$@" "$tam/SHA256SUMS.txt"
  else
    la_nhap=$(gh release view "$the" -R "$ph" --json isDraft -q .isDraft)
    if [ -n "$nhap" ] && [ "$la_nhap" != true ]; then
      echo "$the đã công bố nên không thêm ở dạng nháp được. Bỏ --nhap nếu muốn thêm thẳng vào bản đang công bố." >&2; return 1
    fi
    co=$(gh release view "$the" -R "$ph" --json assets -q '.assets|map(.name)|join("\n")')
    for t in "$@"; do
      if grep -qxF "$(basename "$t")" <<<"$co"; then echo "$the đã có $(basename "$t") - nâng version trước khi đăng bản mới." >&2; return 1; fi
    done
    mkdir -p "$tam/cu"
    if grep -qxF SHA256SUMS.txt <<<"$co"; then
      gh release download "$the" -R "$ph" -p SHA256SUMS.txt -D "$tam/cu"
      sort -u -k2 "$tam/cu/SHA256SUMS.txt" "$tam/SHA256SUMS.txt" > "$tam/cu/gop.txt"
      cp "$tam/cu/gop.txt" "$tam/SHA256SUMS.txt"
    fi
    { gh release view "$the" -R "$ph" --json body -q .body; printf '\n%s\n' "$ghi"; } > "$tam/cu/ghi.md"
    gh release upload "$the" -R "$ph" "$@"
    gh release upload "$the" -R "$ph" --clobber "$tam/SHA256SUMS.txt"
    gh release edit "$the" -R "$ph" --notes-file "$tam/cu/ghi.md" >/dev/null
  fi
  echo
  echo "Trang bản phát hành: $(gh release view "$the" -R "$ph" --json url -q .url)"
  if [ "$(gh release view "$the" -R "$ph" --json isDraft -q .isDraft)" = true ]; then
    echo "Đang ở dạng NHÁP: mở trang trên, bấm bút chì (Edit) rồi Publish release sau khi cài thử đạt."
  fi
}
