import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join, resolve } from 'node:path'
import { runInNewContext } from 'node:vm'

import { arquivo, caminho, conferirApk, soma, sha } from '../distribuicao/versao.mjs'

const local = process.env.CUBO_APK
const pasta = fileURLToPath(new URL(local ? './com-apk/dist/' : './dist/', import.meta.url))
const ler = nome => readFileSync(join(pasta, nome), 'utf8')
const pagina = ler('index.html')
const css = ler('estilo.css')
const codigo = ler('pagina.js')
const apk = pagina.match(/id="baixar" href="([^"]+)"/)[1]
const jogo = pagina.match(/id="jogar" href="([^"]+)"/)[1]

test('O APK e o jogo usam endereços públicos HTTPS sem depender de scripts', () => {
  if (local) {
    assert.equal(apk, caminho)
    conferirApk(readFileSync(join(pasta, caminho)))
    assert.equal(ler(caminho + '.sha256'), soma)
  } else assert.match(apk, /^https:\/\/github\.com\/aloirr\/cuboprime\/releases\/download\/v(\d+\.\d+\.\d+)\/Cubo-Prime-\1\.apk$/)
  assert.equal(jogo, 'https://cubo-prime.sweetpesto.chatgpt.site/')
  assert.doesNotMatch(pagina, /{{|sandbox:|file:\/\/|javascript:|\.zip|<base |<iframe/)
  assert.ok(pagina.includes(sha))
  assert.ok(pagina.includes(arquivo))
  assert.ok(pagina.includes(`<a href="${apk}">Baixar APK</a>`))
  assert.match(pagina, /Android \d+\+ · Versão \d+\.\d+\.\d+ · \d+,\d MB/)
})

test('A página só contém recursos públicos utilizados e mantém as referências locais', () => {
  const arquivos = readdirSync(pasta, { recursive: true }).filter(p => statSync(join(pasta,p)).isFile())
  const ids = [...pagina.matchAll(/ id="([^"]+)"/g)].map(m => m[1])
  assert.equal(ids.length, new Set(ids).size)
  const usados = new Set(['index.html'])
  const recursos = [...pagina.matchAll(/ (?:href|src)="([^"]+)"/g), ...css.matchAll(/url\("([^"]+)"\)/g)]
  for (const [, valor] of recursos) {
    if (valor.startsWith('#')) assert.ok(ids.includes(valor.slice(1)), valor)
    else if (valor.startsWith('https://')) assert.ok(['github.com',new URL(jogo).hostname].includes(new URL(valor).hostname))
    else {
      assert.ok(resolve(pasta, valor).startsWith(pasta))
      assert.ok(arquivos.includes(valor), 'Ausente: ' + valor)
      usados.add(valor)
    }
  }
  if (local) usados.add(caminho + '.sha256')
  assert.deepEqual([...usados].sort(), arquivos.sort())
  assert.equal(arquivos.filter(f => f.endsWith('.jpg')).length, 3)
  assert.ok(arquivos.every(f => (local && [caminho, caminho + '.sha256'].includes(f)) || /\.(?:html|js|css|webp|jpg|woff2|svg|txt|png)$/.test(f)))
  assert.ok([...pagina.matchAll(/<img [^>]+>/g)].every(([img]) => img.includes('alt="')))
  assert.match(pagina, /default-src 'none'/)
  assert.match(css, /prefers-reduced-motion/)
})

// Simula apenas os contratos de DOM usados pela página. Não substitui o teste em dispositivo.
function abrir({ usuario, toque = 0, recorte = '', compartilhar, copiar } = {}) {
  const eventos = new Map()
  const alvo = nome => ({
    hidden: true, value: '', open: false,
    addEventListener(chave, fn) { eventos.set(nome + ':' + chave, fn) },
    querySelector(chave) { return objetos[nome + chave] ??= alvo(nome + chave) },
    before(item) { this.anterior = item },
    showModal() { this.open = true }, close() { this.open = false },
    focus() {}, select() {}, setSelectionRange() { this.selecionado = true },
  })
  const objetos = {}
  const id = nome => objetos[nome] ??= alvo(nome)
  class Secao {}
  objetos.instalar = Object.assign(new Secao(), alvo('instalar'))
  objetos.safari = Object.assign(new Secao(), alvo('safari'))
  objetos['nav a'] = {
    ...alvo('nav a'),
    href: pagina.match(/<nav[^>]*>\s*<a href="([^"]+)"/)[1],
    get hash() { return this.href }
  }
  const documento = { getElementById: id, querySelector: id, querySelectorAll: () => [] }
  runInNewContext(codigo, {
    window: alvo('window'), document: documento, HTMLDetailsElement: Secao,
    navigator: { userAgent: usuario, platform: usuario, maxTouchPoints: toque, share: compartilhar, clipboard: { writeText: copiar } },
    location: { origin: 'https://cuboprime.macuxifdv.com.br', pathname: '/', hash: recorte, search: '?dados=fora' }
  })
  return { id, clicar: nome => eventos.get(nome + ':click')() }
}

test('iPhone e iPad destacam o navegador, Android mantém o instalador em primeiro', () => {
  for (const usuario of ['iPhone', 'iPad', 'MacIntel']) {
    const { id, clicar } = abrir({ usuario, toque: 5 })
    assert.equal(id('baixar').anterior, id('jogar'))
    assert.equal(id('iphone').hidden, false)
    clicar('nav a')
    assert.equal(id('safari').open, true)
    assert.equal(id('instalar').open, false)
  }
  const { id, clicar } = abrir({ usuario: 'Android' })
  assert.ok(pagina.indexOf('id="baixar"') < pagina.indexOf('id="jogar"'))
  assert.equal(id('baixar').anterior, undefined)
  assert.equal(id('iphone').hidden, true)
  clicar('nav a')
  assert.equal(id('instalar').open, true)
  assert.equal(abrir({ recorte: '#instalar' }).id('instalar').open, true)
})

test('Compartilha só a página e oferece cópia manual se o navegador limitar o acesso', async () => {
  let enviado
  const url = 'https://cuboprime.macuxifdv.com.br/'
  const nativo = abrir({ compartilhar: dado => { enviado = dado.url } })
  await nativo.clicar('compartilhar')
  assert.equal(enviado, url)
  assert.equal(nativo.id('link').open, false)
  const semRecursos = abrir({ recorte: '#instalar' })
  await semRecursos.clicar('compartilhar')
  assert.equal(semRecursos.id('link').open, true)
  await semRecursos.clicar('link.copiar button')
  assert.equal(semRecursos.id('linkinput').value, url)
  assert.equal(semRecursos.id('linkinput').selecionado, true)
  semRecursos.clicar('link.barra button')
  assert.equal(semRecursos.id('link').open, false)
})
