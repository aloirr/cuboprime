import { test } from 'node:test'
import assert from 'node:assert/strict'
import { join } from 'node:path'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { anexar, validarRascunho } from './anexar.mjs'
import { arquivo, bytes, caminho, conferirApk, repositorio, tag } from './versao.mjs'

const commit = 'a'.repeat(64)
const rascunho = { id: 123, draft: true, tag_name: tag, target_commitish: commit, assets: [] }
const ambiente = { GITHUB_REPOSITORY: repositorio, GITHUB_REF: 'refs/heads/main', GITHUB_SHA: commit, RASCUNHO: '123' }

test('Recusa destino incorreto, versão publicada, outra revisão e substituição', () => {
  validarRascunho(rascunho, '123', commit)
  for (const erro of [{ id: 456 }, { draft: false }, { tag_name: 'v0.0.0' }, { target_commitish: 'main' }, { assets: ['anterior'] }]) {
    assert.throws(() => validarRascunho({ ...rascunho, ...erro }, '123', commit), assert.AssertionError)
  }
  for (const erro of [{ GITHUB_REPOSITORY: 'outro/projeto' }, { GITHUB_REF: 'refs/heads/teste' }, { RASCUNHO: '123/extra' }]) {
    let comandos = 0
    assert.throws(() => anexar(arquivo, { ...ambiente, ...erro }, () => { comandos++ }), assert.AssertionError)
    assert.equal(comandos, 0)
  }
})

test('Recusa outro instalador mesmo se tiver o tamanho esperado', () => {
  assert.throws(() => conferirApk(Buffer.alloc(1)), /tamanho/)
  assert.throws(() => conferirApk(Buffer.alloc(bytes)), /soma/)
})

if (process.env.CUBO_APK) {
  test('Confere os dois arquivos e monta o comando de envio sem realizar publicação', () => {
    const local = join(process.env.CUBO_DESTINO || 'pagina/com-apk/dist', caminho)
    const comandos = []
    assert.ok(readFileSync(local).equals(readFileSync(process.env.CUBO_APK)))
    anexar(local, ambiente, (programa, args, opcoes) => {
      assert.equal(programa, 'gh')
      assert.equal(args[0], 'api')
      comandos.push(args.at(-1))
      if (args.length === 2) return JSON.stringify(rascunho)
      assert.equal(args[2], 'POST')
      const conteudo = opcoes.input
      assert.ok(args.includes('Content-Length: ' + conteudo.length))
      return JSON.stringify({
        state: 'uploaded', size: conteudo.length, name: new URL(args.at(-1)).searchParams.get('name'),
        digest: 'sha256:' + createHash('sha256').update(conteudo).digest('hex'),
      })
    })
    assert.deepEqual(comandos, [
      'repos/' + repositorio + '/releases/123',
      ...[arquivo, arquivo + '.sha256'].map(nome => 'https://uploads.github.com/repos/' + repositorio + '/releases/123/assets?name=' + nome),
    ])
  })
}
