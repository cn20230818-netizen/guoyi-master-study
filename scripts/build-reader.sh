#!/usr/bin/env bash
# Run npm run export:web first. Keep the long-lived signing key outside this repository.
set -euo pipefail
cd "$(dirname "$0")/.."
root="$PWD"
sdk="${ANDROID_HOME:-$HOME/Library/Android/sdk}"
tools="${READER_TOOLS:-$sdk/build-tools/35.0.0}"
platform="${READER_PLATFORM:-$sdk/platforms/android-35/android.jar}"
key="${READER_KEY_DIR:?Set READER_KEY_DIR to the private Android reader signing folder}"
version=$(sed -n 's/.*android:versionName="\([^"]*\)".*/\1/p' scripts/ReaderManifest.xml)
[[ "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]
out="$root/web-static/guoyi-reader-$version.apk"
test ! -e "$out" || { echo 'Bump versionCode and versionName before replacing a release.' >&2; exit 1; }
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
mkdir -p "$work"/{res/drawable-nodpi,classes,dex,assets/site}
cp web-static/guoyi.png "$work/res/drawable-nodpi/"
cp scripts/ReaderManifest.xml "$work/AndroidManifest.xml"
# Explicitly include _expo, which aapt2 skips when it walks asset directories.
(cd dist && cp -R index.html masters study library method assets _expo favicon.ico "$work/assets/site/")
"$tools/aapt2" compile --dir "$work/res" -o "$work/res.zip"
"$tools/aapt2" link --manifest "$work/AndroidManifest.xml" -I "$platform" -o "$work/raw.apk" "$work/res.zip"
javac -encoding UTF-8 --release 8 -classpath "$platform" -d "$work/classes" scripts/ReaderActivity.java
"$tools/d8" --min-api 28 --lib "$platform" --output "$work/dex" "$work"/classes/com/lucky/guoyimaster/study/reader/*.class
(cd "$work/dex" && zip -q ../raw.apk classes.dex)
(cd "$work" && zip -qr raw.apk assets -x '*.DS_Store')
"$tools/zipalign" -f 4 "$work/raw.apk" "$work/aligned.apk"
"$tools/apksigner" sign --ks "$key/reader.p12" --ks-key-alias reader --ks-pass "file:$key/password" --out "$work/release.apk" "$work/aligned.apk"
"$tools/apksigner" verify --verbose --print-certs "$work/release.apk"
"$tools/zipalign" -c 4 "$work/release.apk"
cp "$work/release.apk" "$out"
shasum -a 256 "$out"
