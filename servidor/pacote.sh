#!/usr/bin/env bash
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."
export CUBO_APK="${CUBO_APK:-$PWD/Android/dist/Cubo-Prime-1.0.4.apk}"
test -f "$CUBO_APK"
out="$(mktemp -d "$PWD/servidor/dist.XXXXXXXX")"
trap 'rm -rf -- "$out"' EXIT
mkdir -p "$out"/{servidor,publico,Cubo-Prime/{worker,tools,drizzle}}
export CUBO_DESTINO="$out/publico"
node pagina/gerar.mjs
node --test --test-isolation=none pagina/testes.mjs distribuicao/testes.mjs
cp distribuicao/Cubo-Prime-1.0.4.apk.json "$out/publico/android/"
(
 cd Cubo-Prime
 npm run build
 node tools/export-online.mjs "$out/publico/online"
 node tools/verify-online.mjs "$out/publico/online"
 cp -R src "$out/Cubo-Prime/"
 cp tools/database.mjs "$out/Cubo-Prime/tools/"
 cp drizzle/0000_overrated_shaman.sql "$out/Cubo-Prime/drizzle/"
 cp worker/{rooms,voice}.js "$out/Cubo-Prime/worker/"
 printf '{"type":"module","private":true}\n' > "$out/Cubo-Prime/package.json"
)
cp servidor/{servidor,importar}.mjs "$out/servidor/"
node --check "$out/servidor/servidor.mjs"
mkdir -p servidor/dist
tar --sort=name --mode='u=rwX,go=' --mtime=@0 --owner=0 --group=0 --numeric-owner -czf servidor/dist/cuboprime-vm.tar.gz -C "$out" .
(cd servidor/dist && sha256sum cuboprime-vm.tar.gz > cuboprime-vm.tar.gz.sha256)
