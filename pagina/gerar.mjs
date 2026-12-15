import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import assert from 'node:assert/strict'

const raiz = dirname(fileURLToPath(import.meta.url))
const destino = join(raiz, 'dist')
const ler = caminho => readFileSync(join(raiz, caminho), 'utf8')
const manifesto = ler('../Android/app/src/main/AndroidManifest.xml')
const versao = manifesto.match(/android:versionName="(\d+\.\d+\.\d+)"/)[1]
const sdk = manifesto.match(/android:minSdkVersion="(\d+)"/)[1]
const arquivo = `Cubo-Prime-${versao}.apk`
const [sha, nome] = ler(`../distribuicao/${arquivo}.sha256`).trim().split(/\s+/)
const { bytes, android, sdkMinimo, certificadoSha256 } = JSON.parse(ler(`../distribuicao/${arquivo}.json`))
assert.equal(sdk, String(sdkMinimo))
assert.match(sha, /^[a-f0-9]{64}$/)
assert.match(certificadoSha256, /^[a-f0-9]{64}$/)
assert.equal(nome, arquivo)
assert.ok(Number.isSafeInteger(bytes) && bytes > 0)
assert.match(String(android), /^\d+(\.\d+)?$/)

const repo = 'https://github.com/aloirr/cuboprime'
const campos = {
  REPO: repo,
  LANCAMENTO: `${repo}/releases/tag/v${versao}`,
  APK: `${repo}/releases/download/v${versao}/${arquivo}`,
  JOGAR: 'https://cubo-prime.sweetpesto.chatgpt.site/',
  CAPA: `https://raw.githubusercontent.com/aloirr/cuboprime/v${versao}/Cubo-Prime/art/abertura.webp`,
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
for (const nome of ['prisma.svg', 'cubo-180.png', 'abertura.webp', 'exo-2.woff2', 'exo-slant.woff2']) {
  copiar('../Cubo-Prime/art/' + nome, 'arte/' + nome)
}
copiar('../Cubo-Prime/licenses/exo-2.txt', 'arte/exo-2.txt')
for (const nome of ['aurelia', 'fenix', 'umbra']) copiar(`telas/${nome}.jpg`)
copiar('estilo.css')
copiar('pagina.js')
writeFileSync(join(destino, 'index.html'), pagina)
console.log('Página pronta para o Cubo Prime', versao, campos.TAMANHO)
