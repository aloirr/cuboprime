import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'

const ler = caminho => readFileSync(new URL(caminho, import.meta.url), 'utf8')
const manifesto = ler('../Android/app/src/main/AndroidManifest.xml')
export const versao = manifesto.match(/android:versionName="(\d+\.\d+\.\d+)"/)[1]
export const tag = 'v' + versao
export const arquivo = `Cubo-Prime-${versao}.apk`
export const repositorio = 'aloirr/cuboprime'
export const site = 'https://baixar-cuboprime.sweetpesto.chatgpt.site'
export const caminho = 'android/' + arquivo
export const soma = ler(arquivo + '.sha256')
export const [sha, nome] = soma.trim().split(/\s+/)
export const { bytes, android, sdkMinimo, certificadoSha256 } = JSON.parse(ler(arquivo + '.json'))

assert.equal(manifesto.match(/android:minSdkVersion="(\d+)"/)[1], String(sdkMinimo))
assert.match(sha, /^[a-f0-9]{64}$/)
assert.match(certificadoSha256, /^[a-f0-9]{64}$/)
assert.equal(nome, arquivo)
assert.equal(soma, `${sha}  ${arquivo}\n`)
assert.ok(Number.isSafeInteger(bytes) && bytes > 0)
assert.match(String(android), /^\d+(\.\d+)?$/)

export function conferirApk(conteudo) {
  assert.equal(conteudo.length, bytes, 'O tamanho do APK diverge da versão oficial.')
  assert.equal(createHash('sha256').update(conteudo).digest('hex'), sha, 'A soma do APK diverge da versão oficial.')
}
