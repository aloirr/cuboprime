// Ensaio local com o pacote gerado. O cliente de rede é simulado.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { anexarVM } from './anexar-vm.mjs'

const arquivo = readFileSync('servidor/dist/cuboprime-vm.tar.gz')
const ambiente = {
  GITHUB_REPOSITORY: 'aloirr/cuboprime', GITHUB_REF: 'refs/heads/main',
  GITHUB_ACTOR: 'aloirr', GITHUB_RUN_ATTEMPT: '1', GITHUB_EVENT_NAME: 'workflow_dispatch'
}
const rascunho = {
  id: 484193267, tag_name: 'v1.0.4', draft: true, prerelease: true, assets: [],
  target_commitish: '19dab728c8326ec17806590b1816a52d23cbf44be1f66c407cf4ad50f2f2df38'
}
let dados, resposta, env, chamadas = 0, envios = 0
const gh = (cmd, args, opcoes) => {
  chamadas++
  assert.equal(cmd, 'gh')
  if (!opcoes) {
    assert.deepEqual(args, ['api', 'repos/aloirr/cuboprime/releases/484193267'])
    return JSON.stringify({ ...rascunho, ...dados })
  }
  envios++
  assert.equal(args.at(-1), 'https://uploads.github.com/repos/aloirr/cuboprime/releases/484193267/assets?name=cuboprime-vm.tar.gz')
  assert.equal(args[2], 'POST')
  assert.equal(opcoes.input, arquivo)
  return JSON.stringify({
    size: arquivo.length, name: 'cuboprime-vm.tar.gz', state: 'uploaded',
    digest: 'sha256:' + createHash('sha256').update(arquivo).digest('hex'), ...resposta
  })
}
const tentar = () => anexarVM({ ...ambiente, ...env }, gh, () => arquivo)
for (env of [{ GITHUB_ACTOR: 'outro' }, { GITHUB_REF: 'refs/heads/dev' },
  { GITHUB_REPOSITORY: 'outro/jogo' }, { GITHUB_EVENT_NAME: 'push' }, { GITHUB_RUN_ATTEMPT: '2' }]) {
  assert.throws(tentar)
}
env = {}
arquivo[0] ^= 1
assert.throws(tentar)
arquivo[0] ^= 1
assert.equal(chamadas, 0)
for (dados of [{ assets: [{}] }, { id: 0 }, { tag_name: 'v1.0.5' }, { draft: false },
  { prerelease: false }, { target_commitish: 'main' }]) assert.throws(tentar)
assert.equal(envios, 0)
dados = {}
resposta = { digest: 'sha256:incorreto' }
assert.throws(tentar)
resposta = {}
tentar()
assert.equal(envios, 2)
console.log('14 casos de autorização, integridade e recebimento aprovados sem rede.')
