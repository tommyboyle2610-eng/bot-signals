#!/usr/bin/env bash
# Builds Bot-Signals.apk on Windows (Git Bash): bash build.sh
# For each update, raise versionCode in AndroidManifest.xml. 
# key.jks and key.pass (its password) are private and are not in the public repo. Use your own if you build your own copy.
set -e
cd "$(dirname "$0")"
# Set JAVA_HOME and ANDROID_HOME first if yours are somewhere else.
export JAVA_HOME="${JAVA_HOME:-$HOME/.android-build/jdk-21.0.13.1+2}"
export PATH="$JAVA_HOME/bin:$PATH"
SDK="${ANDROID_HOME:-$HOME/AppData/Local/Android/Sdk}"; BT="$SDK/build-tools/35.0.0"; JAR="$SDK/platforms/android-35/android.jar"
[ -f key.jks ] && [ -f key.pass ] || { echo "key.jks or key.pass is missing."; exit 1; }
rm -rf out; mkdir -p out/cls out/gen
"$BT/aapt2" compile --dir res -o out/res.zip
"$BT/aapt2" link -I "$JAR" --manifest AndroidManifest.xml -A assets --java out/gen -o out/u.apk out/res.zip
javac -nowarn -source 8 -target 8 -Xlint:-options -encoding UTF-8 -classpath "$JAR" -d out/cls $(find src out/gen -name '*.java')
"$BT/d8.bat" --release --min-api 26 --lib "$JAR" --output out $(find out/cls -name '*.class')
(cd out && jar -uf u.apk classes.dex)
"$BT/zipalign" -f -p 4 out/u.apk out/a.apk
"$BT/apksigner.bat" sign --ks key.jks --ks-pass file:key.pass --out Bot-Signals.apk out/a.apk
rm -f Bot-Signals.apk.idsig
"$BT/apksigner.bat" verify --print-certs Bot-Signals.apk | head -3
"$BT/aapt2" dump badging Bot-Signals.apk | grep -E "^package|permission|Sdk"
ls -l Bot-Signals.apk
