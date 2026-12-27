#!/bin/bash
# Installs the APK on a running emulator, builds and plays for a moment, and saves screenshots to shots/.
set -u; P=com.clicketyclack.game; mkdir -p shots
fail() { echo "FAIL: $1"; adb logcat -d > shots/logcat.txt; exit 1; }
snap() { adb exec-out screencap -p > shots/$1.png; }
start() { adb shell am start -W -n $P/.MainActivity; }
adb install -r ClicketyClack.apk || exit 1
adb shell settings put secure immersive_mode_confirmations confirmed
adb shell settings put system accelerometer_rotation 0
adb logcat -c; start; sleep 45; snap 1-build
read -r W H < <(python3 -c "from PIL import Image; print(*Image.open('shots/1-build.png').size)")
D=$(adb shell wm density | tail -1 | grep -oE '[0-9]+' | tail -1); echo "screen $W x $H, density $D"
dp() { echo $(( $1 * D / 160 )); }
adb shell input tap $((W/2)) $((H - $(dp 50))); sleep 8; snap 2-piece        # a track piece from the tray
adb shell input tap $((W/2 + $(dp 32))) $(dp 52); sleep 10; snap 3-play        # switch to play
adb shell input swipe $((W/2)) $((H/2)) $((W/2 - $(dp 90))) $((H/2)) 1500; sleep 4; snap 4-moved
adb shell input keyevent BACK; sleep 3
adb shell dumpsys activity activities | grep -m1 -i resumed | grep -q $P || fail "one Back press left the game"
adb shell input keyevent HOME; sleep 3; start; sleep 8; snap 5-resumed
adb shell input keyevent HOME; sleep 2; adb shell am force-stop $P; sleep 2; start; sleep 40; snap 6-restarted   # the railway must come back
PID=$(adb shell pidof $P | tr -d '\r'); [ -n "$PID" ] || fail "the app is not running"
adb logcat -d > shots/logcat.txt
if grep -E "FATAL EXCEPTION|Uncaught" shots/logcat.txt | grep -E "chromium|AndroidRuntime"; then fail "error in the game"; fi
python3 tools/check_shots.py
