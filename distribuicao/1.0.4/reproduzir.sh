#!/usr/bin/env bash
# Somente em checkout limpo. A compilação usa uma chave de teste descartável.
set -euo pipefail
umask 077
export TZ=UTC LC_ALL=C.UTF-8
cd "$(dirname "$0")/../.."
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
dir=distribuicao/1.0.4
apk=Cubo-Prime-1.0.4.apk
test ! -e "Android/dist/$apk"
test ! -e servidor/dist/cuboprime-vm.tar.gz
test -x "$ANDROID_HOME/build-tools/36.0.0/apksigner"
python3 -m pip download --only-binary=:all: --no-deps --require-hashes -r "$dir/requisitos.txt" -d "$tmp"
node Android/tools/empacotar.mjs Cubo-Prime
CUBO_CHAVES="$tmp/chave" CUBO_SAIDA="$tmp/teste" bash Android/montar.sh --nova-chave
PYTHONPATH="$tmp/apksigcopier-1.1.1-py3-none-any.whl" python3 "$dir/reproduzir.py" "$tmp/teste/$apk" "Android/dist/$apk"
python3 Android/tests/verificar.py "Android/dist/$apk" --oficial
bash servidor/pacote.sh
sha256sum -c "$dir/entrega.sha256"
