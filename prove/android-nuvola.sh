#!/bin/bash
# Il gioco pubblicato in Chrome su un Android simulato (Linux di GitHub, con KVM): bash prove/android-nuvola.sh <versione di gh-pages>
V=$1; O=prove/uscite/android; mkdir -p $O sito; A=${ANDROID_HOME:-/usr/local/lib/android/sdk}; export ANDROID_AVD_HOME=$HOME/.android/avd; mkdir -p $ANDROID_AVD_HOME; export PATH=$A/cmdline-tools/latest/bin:$A/platform-tools:$A/emulator:$PATH
git fetch -q --depth 1 origin "$V" && git archive FETCH_HEAD | tar -x -C sito || exit 1
I='system-images;android-34;google_apis;x86_64'; yes 2>/dev/null | sdkmanager --install "$I" emulator platform-tools > $O/sdk.txt 2>&1
echo no | avdmanager create avd -n telefono -k "$I" -d pixel_6 --force > $O/avd.txt 2>&1; emulator -list-avds | grep -q telefono || { echo "l'emulatore non c'è"; tail -5 $O/sdk.txt $O/avd.txt; exit 1; }
emulator -avd telefono -no-window -no-audio -no-boot-anim -no-snapshot -gpu swiftshader_indirect -memory 6144 -cores 4 > $O/emulatore.txt 2>&1 &
timeout 300 adb wait-for-device; for i in $(seq 1 100); do [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ] && break; sleep 3; done
[ "$(adb shell getprop sys.boot_completed | tr -d '\r')" = 1 ] || { echo "l'emulatore non parte"; tail -20 $O/emulatore.txt; exit 1; }
adb shell settings put global window_animation_scale 0; adb shell "echo 'chrome --disable-fre --no-first-run --no-default-browser-check --ignore-gpu-blocklist' > /data/local/tmp/chrome-command-line"; adb shell am set-debug-app --persistent com.android.chrome
node prove/iphone-servi.mjs sito 5480 > $O/pagina.txt 2>&1 & sleep 2
adb reverse tcp:5480 tcp:5480; adb shell am start -a android.intent.action.VIEW -d http://127.0.0.1:5480/ com.android.chrome > /dev/null; sleep 12; adb forward tcp:9222 localabstract:chrome_devtools_remote
node prove/android-gioca.mjs $O; E=$?
adb shell dumpsys meminfo --package com.android.chrome 2>/dev/null | grep -E "TOTAL PSS|pid" | head -12; adb logcat -d 2>/dev/null | grep -iE "lowmemorykiller|has died|Fatal signal" | tail -8 | cut -c1-200
cut -c1-300 $O/pagina.txt | tail -15; adb emu kill > /dev/null 2>&1; exit $E
