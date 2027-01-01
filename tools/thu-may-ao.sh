#!/usr/bin/env bash
# Cài và chạy thử APK trên máy ảo Android của GitHub (thu-may-ao.yml). Dùng: thu-may-ao.sh <id> <apk mới> <apk giả số cũ> <thư mục ảnh>
set -euo pipefail
id=$1 moi=$2 cu=$3 anh=$4; goi="com.tsumind.${id//-/}"; mkdir -p "$anh"
sdk="${ANDROID_HOME:?}"; export PATH="$sdk/platform-tools:$sdk/emulator:$sdk/cmdline-tools/latest/bin:$PATH"
sudo chmod 666 /dev/kvm
# avdmanager và emulator tìm máy ảo ở hai chỗ khác nhau khi runner đặt XDG_CONFIG_HOME: chỉ rõ một thư mục.
export ANDROID_AVD_HOME="$HOME/.android/avd"; mkdir -p "$ANDROID_AVD_HOME"
img='system-images;android-34;google_apis;x86_64'
# `yes` nhận SIGPIPE khi sdkmanager xong trước: không để pipefail coi là lỗi.
{ yes 2>/dev/null || true; } | sdkmanager --install "$img" emulator platform-tools >/dev/null
echo no | avdmanager create avd -n thu -k "$img" -d pixel_5 --force >/dev/null
emulator -avd thu -no-window -no-audio -no-boot-anim -no-snapshot -memory 4096 -gpu swangle_indirect >"$anh/may-ao.txt" 2>&1 &
# shellcheck disable=SC2016
timeout 400 bash -c 'adb wait-for-device; until [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d "\r")" = 1 ]; do sleep 3; done'
sleep 20; adb shell input keyevent 82

loi=0
chay() { # <tên> <apk> <có thao tác ngẫu nhiên: 1|0>
  local ten=$1 apk=$2 pid sau
  adb install -r "$apk" >/dev/null; adb logcat -c
  adb shell am start -W -n "$goi/.MainActivity" | tee "$anh/$ten-mo.txt"
  grep -q '^Status: ok' "$anh/$ten-mo.txt" || { echo "::error::$id $ten: không mở được"; loi=1; }
  sleep 20; pid=$(adb shell pidof "$goi" | tr -d '\r' || true); adb exec-out screencap -p >"$anh/$ten-1.png"
  if [ "$3" = 1 ]; then
    adb shell monkey -p "$goi" --pct-syskeys 0 --pct-appswitch 0 --pct-anyevent 0 --throttle 100 -s 7 600 >"$anh/$ten-monkey.txt" 2>&1 || loi=1
    sleep 3; adb exec-out screencap -p >"$anh/$ten-2.png"
  fi
  sau=$(adb shell pidof "$goi" | tr -d '\r' || true)
  adb logcat -d >"$anh/$ten-logcat.txt"
  [ -n "$pid" ] && [ "$pid" = "$sau" ] || { echo "::error::$id $ten: app đã thoát (pid '$pid' -> '$sau')"; loi=1; }
  # "EGL Error: Success" là tiếng ồn của bộ dựng hình máy ảo, không phải lỗi của app.
  if grep -E "FATAL EXCEPTION|Fatal signal|E flutter|ANR in $goi" "$anh/$ten-logcat.txt" | grep -v "EGL Error: Success"; then echo "::error::$id $ten: có lỗi trong nhật ký"; loi=1; fi
  adb uninstall "$goi" >/dev/null
}
chay moi "$moi" 1
chay so-cu "$cu" 0
adb emu kill || true
exit "$loi"
