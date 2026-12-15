#!/usr/bin/env bash
# Compilação com o SDK oficial. Nunca grava a chave no projeto ou em assets.
set -euo pipefail
umask 077
cd "$(dirname "$0")"
sdk="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
: "${sdk:?Defina ANDROID_HOME}"
tools="$sdk/build-tools/36.0.0"
platform="$sdk/platforms/android-36/android.jar"
src=app/src/main
out="${CUBO_SAIDA:-$PWD/dist}"
keys="${CUBO_CHAVES:-$HOME/.cubo-prime-android}"
mkdir -p "$out"
[[ -s "$src/assets/www/app.js" && -s "$src/assets/www/index.html" && -s "$src/assets/www/musica/umbra.mp3" ]]
[[ -s "$platform" && -x "$tools/aapt2" ]]
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
mkdir -p "$work/classes" "$work/dex" "$work/gen"
"$tools/aapt2" compile --dir "$src/res" -o "$work/res.zip"
"$tools/aapt2" link -I "$platform" --manifest "$src/AndroidManifest.xml" \
    --java "$work/gen" -A "$src/assets" -0 mp3 -0 mp4 -0 webp -0 woff2 \
    "$work/res.zip" -o "$work/base.apk"
mapfile -t units < <(find "$src/java" "$work/gen" -name '*.java' | sort)
java -m jdk.compiler/com.sun.tools.javac.Main -encoding UTF-8 -source 8 -target 8 -Xlint:-options \
    -bootclasspath "$platform:$tools/core-lambda-stubs.jar" -d "$work/classes" "${units[@]}"
mapfile -t classes < <(find "$work/classes" -name '*.class' | sort)
"$tools/d8" --release --lib "$platform" --min-api 26 --output "$work/dex" "${classes[@]}"
(cd "$work/dex" && zip -q -0 "$work/base.apk" classes*.dex)
"$tools/zipalign" -P 16 -f 4 "$work/base.apk" "$work/aligned.apk"
if [[ ! -f "$keys/cuboprime.p12" ]]; then
    if [[ "${1:-}" != "--nova-chave" ]]; then
        echo 'Informe a pasta CUBO_CHAVES. Use --nova-chave apenas na primeira assinatura.' >&2
        exit 1
    fi
    mkdir -p "$keys"
    [[ ! -e "$keys/senha" ]] || exit 1
    openssl rand -hex 32 > "$keys/senha"
    keytool -genkeypair -storetype PKCS12 -keystore "$keys/cuboprime.p12" -alias cuboprime \
        -keyalg RSA -keysize 3072 -sigalg SHA256withRSA -validity 10950 \
        -dname "CN=Cubo Prime Android, O=Cubo Prime, C=BR" -storepass:file "$keys/senha"
fi
"$tools/apksigner" sign --ks "$keys/cuboprime.p12" --ks-key-alias cuboprime \
    --ks-pass "file:$keys/senha" --v1-signing-enabled true --v2-signing-enabled true \
    --v3-signing-enabled true --v4-signing-enabled false --out "$work/signed.apk" "$work/aligned.apk"
"$tools/zipalign" -c -P 16 4 "$work/signed.apk"
"$tools/apksigner" verify --verbose --print-certs "$work/signed.apk"
version="$(sed -nE 's/.*android:versionName="([0-9]+\.[0-9]+\.[0-9]+)".*/\1/p' "$src/AndroidManifest.xml")"
[[ -n "$version" ]]
file="Cubo-Prime-$version.apk"
mv "$work/signed.apk" "$out/$file"
(cd "$out" && sha256sum "$file" | tee "$file.sha256")
