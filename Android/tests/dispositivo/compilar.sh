#!/usr/bin/env bash
# Apenas para o emulador. Chave temporária própria, sem relação com a chave do jogo.
set -euo pipefail
umask 077
tools="$ANDROID_HOME/build-tools/36.0.0"
platform="$ANDROID_HOME/platforms/android-36/android.jar"
cd "$(dirname "$0")"
project="$(cd ../.. && pwd)"
mkdir -p "$project/qa"
out="$project/qa/recurso-qa.apk"
src="$project/app/src/main/java/br/com/cuboprime/jornada"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
mkdir -p "$work"/{classes,dex}
java -m jdk.compiler/com.sun.tools.javac.Main -encoding UTF-8 -source 8 -target 8 -Xlint:-options \
    -bootclasspath "$platform:$tools/core-lambda-stubs.jar" -d "$work/classes" "$src"/{GameClient,Assets}.java Prova.java
mapfile -t classes < <(find "$work/classes" -name '*.class' | sort)
"$tools/d8" --release --lib "$platform" --min-api 26 --output "$work/dex" "${classes[@]}"
"$tools/aapt2" link -I "$platform" --manifest AndroidManifest.xml -o "$work/base.apk"
(cd "$work/dex" && zip -q -0 "$work/base.apk" classes*.dex)
"$tools/zipalign" -P 16 -f 4 "$work/base.apk" "$work/aligned.apk"
openssl rand -hex 24 > "$work/senha"
keytool -genkeypair -storetype PKCS12 -keystore "$work/temp.p12" -alias qa \
  -keyalg RSA -keysize 2048 -validity 7 -dname "CN=Local Android Resource Test" -storepass:file "$work/senha"
"$tools/apksigner" sign --ks "$work/temp.p12" --ks-key-alias qa \
    --ks-pass "file:$work/senha" --v4-signing-enabled false --out "$out" "$work/aligned.apk"
"$tools/apksigner" verify "$out"
"$tools/aapt2" dump badging "$out"|grep -E '^(package:|uses-permission:|application-label:)'
