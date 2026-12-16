import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import assert from 'node:assert/strict'

import { versao, arquivo, caminho, site, repositorio, sha, bytes, android, soma, conferirApk } from '../distribuicao/versao.mjs'

const raiz = dirname(fileURLToPath(import.meta.url))
const local = process.env.CUBO_APK
const destino = process.env.CUBO_DESTINO || join(raiz, local ? 'com-apk/dist' : 'dist')
const ler = caminho => readFileSync(join(raiz, caminho), 'utf8')
const repo = 'https://github.com/' + repositorio
if (local) {
  const conteudo = readFileSync(local)
  conferirApk(conteudo)
  mkdirSync(join(destino, 'android'), { recursive: true })
  writeFileSync(join(destino, caminho), conteudo)
  writeFileSync(join(destino, caminho + '.sha256'), soma)
}

const campos = {
  REPO: repo,
  SOMA: local ? caminho + '.sha256' : `${repo}/blob/main/distribuicao/${arquivo}.sha256`,
  APK: local ? caminho : `${repo}/releases/download/v${versao}/${arquivo}`,
  JOGAR: site + '/online/',
  CAPA: `${site}/arte/trio.webp`,
  ARQUIVO: arquivo,
  ANDROID: android,
  VERSAO: versao,
  SHA: sha,
  TAMANHO: (bytes / 1e6).toFixed(1).replace('.', ',') + ' MB'
}

const pagina = ler('index.html').replace(/{{(\w+)}}/g, (_, nome) => {
  assert.ok(Object.hasOwn(campos, nome), 'Campo desconhecido: ' + nome)
  return campos[nome]
})
mkdirSync(join(destino, 'arte'), { recursive: true })
mkdirSync(join(destino, 'telas'), { recursive: true })
function copiar(origem, saida = origem) {
  copyFileSync(join(raiz, origem), join(destino, saida))
}
for (const nome of ['prisma.svg', 'cubo-180.png', 'exo-2.woff2', 'exo-slant.woff2']) {
  copiar('../Cubo-Prime/art/' + nome, 'arte/' + nome)
}
copiar('../Cubo-Prime/licenses/exo-2.txt', 'arte/exo-2.txt')
for (const nome of ['aurelia', 'fenix', 'umbra']) copiar(`telas/${nome}.jpg`)
mkdirSync(join(destino, 'anime'), {recursive:true})
copiar('anime/Cubo-Prime-Trailer.mp4')
copiar('arte/trio.webp')
copiar('estilo.css')
copiar('pagina.js')
writeFileSync(join(destino, 'index.html'), pagina)
console.log('Página pronta para o Cubo Prime', versao, campos.TAMANHO)
