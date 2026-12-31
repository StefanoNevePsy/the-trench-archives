#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
sdk=${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$HOME/Library/Android/sdk}}
bt="$sdk/build-tools/35.0.0"
jar="$sdk/platforms/android-35/android.jar"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
out="$PWD/dist/Trench-Archives.apk"
mkdir -p dist "$work"/{classes,dex,assets/lab}
(cd lab && node make.cjs --web)
cp index.html "$work/assets/"
cp -R cards "$work/assets/"
cp -R lab/{maps,packed,studio.hdr,dema.png,diff.jpg,nor_gl.jpg,rough.jpg} "$work/assets/lab/"
code=${BUILD_CODE:-1300}
[[ "$code" =~ ^[0-9]+$ ]]
sed -E "s/versionCode=.[0-9]+./versionCode=\"$code\"/;s/versionName=.[0-9.]+./versionName=\"13.$code\"/" android/AndroidManifest.xml > "$work/AndroidManifest.xml"
"$bt/aapt" package -f -M "$work/AndroidManifest.xml" -S android/res -I "$jar" -A "$work/assets" -F "$work/raw.apk"
javac --release 8 -classpath "$jar" -d "$work/classes" android/*.java
"$bt/d8" --min-api 26 --lib "$jar" --output "$work/dex" "$work"/classes/io/github/stefanonevepsy/trench/*.class
(cd "$work/dex" && zip -q "$work/raw.apk" classes.dex)
"$bt/zipalign" -f 4 "$work/raw.apk" "$work/aligned.apk"
if [[ -z "${TRENCH_KEYSTORE:-}" ]]; then
 export TRENCH_KEYSTORE="$work/test.p12" TRENCH_PASSWORD="$(openssl rand -hex 18)"
 keytool -genkeypair -keystore "$TRENCH_KEYSTORE" -storepass:env TRENCH_PASSWORD -alias trench -dname "CN=Trench Test" -keyalg RSA -keysize 3072 -validity 10000
fi
"$bt/apksigner" sign --ks "$TRENCH_KEYSTORE" --ks-pass env:TRENCH_PASSWORD --out "$out" "$work/aligned.apk"
"$bt/apksigner" verify --verbose "$out"
