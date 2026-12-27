#!/bin/bash
# Installs the APK on a running emulator, builds and plays for a moment, and saves screenshots to shots/.
set -u; P=com.clicketyclack.game; mkdir -p shots
report() { # small copies of the pictures, readable straight from the log
  adb logcat -d > shots/logcat.txt; grep -E "AndroidRuntime|chromium|DEBUG  |libc  |am_crash|ActivityManager.*(ANR|Killing|died|crash)|lowmemory|WebView|$P" shots/logcat.txt | grep -vE "SurfaceFlinger|VRI|InputDispatcher" | cut -c1-240 | tail -${1:-15}
  python3 -c "
import base64,glob,io
from PIL import Image
for f in sorted(glob.glob('shots/*.png')):
    i=Image.open(f).convert('RGB');i.thumbnail((420,420));b=io.BytesIO();i.save(b,'JPEG',quality=50);print('PICTURE',f,base64.b64encode(b.getvalue()).decode())"; }
fail() { echo "FAIL: $1"; report 90; exit 1; }
alive() { adb shell pidof $P >/dev/null && echo "running after $1" || fail "the app stopped after $1"; }
snap() { adb exec-out screencap -p > shots/$1.png; }
start() { adb shell am start -W -n $P/.MainActivity; }
adb install -r ClicketyClack.apk || exit 1
adb shell settings put secure immersive_mode_confirmations confirmed
adb shell settings put system accelerometer_rotation 0
# A new emulator updates Google Play services while the test runs, and Android then closes every app that shows
# a WebView, because WebView borrows fonts from it. Turn it off, so that a stop in this test is the game's own.
adb shell settings put global heads_up_notifications_enabled 0
adb shell pm disable-user --user 0 com.google.android.gms
adb logcat -c; start; sleep 45; snap 1-build; alive launch
read -r W H < <(python3 -c "from PIL import Image; print(*Image.open('shots/1-build.png').size)")
D=$(adb shell wm density | tail -1 | grep -oE '[0-9]+' | tail -1); echo "screen $W x $H, density $D"
dp() { echo $(( $1 * D / 160 )); }
adb shell input tap $((W/2)) $((H - $(dp 50))); sleep 8; snap 2-piece        # a track piece from the tray
adb shell input tap $((W/2 + $(dp 32))) $(dp 52); sleep 10; snap 3-play; alive play        # switch to play
adb shell input swipe $((W/2)) $((H/2)) $((W/2 - $(dp 90))) $((H/2)) 1500; sleep 4; snap 4-moved
adb shell input keyevent BACK; sleep 3
adb shell dumpsys activity activities | grep -m1 -i resumed | grep -q $P || fail "one Back press left the game"
adb shell input keyevent HOME; sleep 3; start; sleep 8; snap 5-resumed; alive resume
adb shell input keyevent HOME; sleep 2; adb shell am force-stop $P; sleep 2; start; sleep 40; snap 6-restarted   # the railway must come back
alive restart
report
PID=$(adb shell pidof $P | tr -d '\r')
if grep -E "^[0-9-]+ [0-9:.]+ +$PID " shots/logcat.txt | grep -E "FATAL EXCEPTION|Uncaught" || grep -A1 "FATAL EXCEPTION" shots/logcat.txt | grep "Process: $P"; then fail "error in the game"; fi
python3 tools/check_shots.py
