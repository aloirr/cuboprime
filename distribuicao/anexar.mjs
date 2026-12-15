// Promove somente o APK já publicado e conferido. A versão no GitHub
// permanece em rascunho para conferência manual dos dois arquivos.
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { basename } from 'node:path'
import { createHash } from 'node:crypto'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { arquivo, repositorio, site, caminho, conferirApk, tag, soma } from './versao.mjs'

export function validarRascunho(dados, id, commit) {
  assert.equal(String(dados.id), id)
  assert.equal(dados.draft, true, 'A versão precisa estar em rascunho.')
  assert.equal(dados.tag_name, tag)
  assert.equal(dados.target_commitish, commit, 'O rascunho precisa apontar para esta revisão.')
  assert.deepEqual(dados.assets, [], 'Não será substituído nenhum anexo.')
}

export function anexar(arquivoLocal, ambiente, executar = execFileSync) {
  const { GITHUB_REPOSITORY, GITHUB_REF, GITHUB_SHA, RASCUNHO } = ambiente
  assert.equal(GITHUB_REPOSITORY, repositorio)
  assert.equal(GITHUB_REF, 'refs/heads/main')
  assert.match(GITHUB_SHA, /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/)
  assert.match(RASCUNHO, /^[1-9][0-9]{0,17}$/)
  assert.equal(basename(arquivoLocal), arquivo)
  const recurso = `repos/${repositorio}/releases/${RASCUNHO}`
  const dados = JSON.parse(executar('gh', ['api', recurso], { encoding: 'utf8' }))
  validarRascunho(dados, RASCUNHO, GITHUB_SHA)
  conferirPar(arquivoLocal)
  for (const [sufixo, tipo] of [['', 'application/vnd.android.package-archive'], ['.sha256', 'text/plain']]) {
    const nome = arquivo + sufixo
    const url = `https://uploads.github.com/${recurso}/assets?name=${nome}`
    const conteudo = readFileSync(arquivoLocal + sufixo)
    const recebido = JSON.parse(executar('gh', [
      'api', '--method', 'POST', '-H', 'Content-Type: ' + tipo, '-H', 'Content-Length: ' + conteudo.length, '--input', '-', url,
    ], { input: conteudo, encoding: 'utf8' }))
    assert.equal(recebido.state, 'uploaded')
    assert.equal(recebido.name, nome)
    assert.equal(recebido.size, conteudo.length)
    assert.equal(recebido.digest, 'sha256:' + createHash('sha256').update(conteudo).digest('hex'))
    console.log('Anexo conferido:', nome)
  }
}

function conferirPar(destino) {
  conferirApk(readFileSync(destino))
  assert.equal(readFileSync(destino + '.sha256', 'utf8'), soma)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const destino = process.env.RUNNER_TEMP + '/' + arquivo
  if (process.argv[2] === 'baixar') {
    for (const sufixo of ['', '.sha256']) {
      execFileSync('curl', [
        '--fail', '--silent', '--show-error', '--max-time', '120', '--proto', '=https',
        '--output', destino + sufixo, site + '/' + caminho + sufixo,
      ], { stdio: 'inherit' })
    }
    conferirPar(destino)
    console.log('Cópia pública verificada.')
  } else {
    assert.equal(process.argv[2], 'anexar')
    anexar(destino, process.env)
  }
}
