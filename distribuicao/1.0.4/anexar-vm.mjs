// A aprovação desta entrega abrange apenas este pacote e este rascunho.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { validarRascunho } from '../anexar.mjs'
import { repositorio, tag } from '../versao.mjs'

const id = '484193267'
const origem = '19dab728c8326ec17806590b1816a52d23cbf44be1f66c407cf4ad50f2f2df38'
const nome = 'cuboprime-vm.tar.gz'
const [sha, caminho] = readFileSync(new URL('entrega.sha256', import.meta.url), 'utf8').trim().split(/\s+/)
const recurso = 'repos/' + repositorio + '/releases/' + id

export function anexarVM(ambiente, executar = execFileSync, ler = readFileSync) {
  assert.equal(ambiente.GITHUB_REPOSITORY, repositorio)
  assert.equal(ambiente.GITHUB_REF, 'refs/heads/main')
  assert.equal(ambiente.GITHUB_ACTOR, 'aloirr')
  assert.equal(ambiente.GITHUB_EVENT_NAME, 'workflow_dispatch')
  assert.equal(ambiente.GITHUB_RUN_ATTEMPT, '1')
  assert.equal(tag, 'v1.0.4')
  assert.equal(caminho, 'servidor/dist/' + nome)
  const arquivo = ler(caminho)
  assert.equal(arquivo.length, 99098305)
  assert.equal(createHash('sha256').update(arquivo).digest('hex'), sha)
  const rascunho = JSON.parse(executar('gh', ['api', recurso]))
  validarRascunho(rascunho, id, origem)
  assert.equal(rascunho.prerelease, true)
  const url = 'https://uploads.github.com/' + recurso + '/assets?name=' + nome
  const recebido = JSON.parse(executar('gh', ['api', '--method', 'POST',
    '-H', 'Content-Type: application/gzip', '-H', 'Content-Length: ' + arquivo.length,
    '--input', '-', url], { input: arquivo }))
  assert.equal(recebido.state, 'uploaded')
  assert.equal(recebido.name, nome)
  assert.equal(recebido.size, arquivo.length)
  assert.equal(recebido.digest, 'sha256:' + sha)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  anexarVM(process.env)
  console.log('Pacote da VM anexado e conferido. A versão permanece em rascunho.')
}
