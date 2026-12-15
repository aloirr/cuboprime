// Verificações locais e de CI para o conteúdo realmente versionado.
import { execFileSync } from 'node:child_process'
import { readFileSync, statSync } from 'node:fs'
import { strict as assert } from 'node:assert'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('..', import.meta.url)))
const arquivos = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' }).split('\0').filter(Boolean)
const proibido = /(^|\/)(\.env[^/]*|\.openai|\.build|node_modules|dist|qa|senha|.*\.(?:p12|jks|keystore|pfx|pem|key|apk|idsig|aab|sqlite\d*|tar|zip))($|\/)/i
const assinaturaPrivada = /-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----/
const imagensDaPagina = ['fenix.jpg', 'aurelia.jpg', 'umbra.jpg']
for (const arquivo of arquivos) {
  assert.ok(!proibido.test(arquivo), 'Arquivo reservado: ' + arquivo)
  assert.ok(!arquivo.startsWith('Android/app/src/main/assets/www/'), 'O cliente é gerado no empacotamento.')
  assert.ok(statSync(arquivo).isFile(), 'Esperado um arquivo do projeto.')
  if (/\.jpe?g$/i.test(arquivo)) {
    assert.ok(imagensDaPagina.some(nome => arquivo === 'pagina/telas/' + nome), 'Confira a origem da foto: ' + arquivo)
  }
  if (/\.(?:m?js|cjs|json|md|py|java|sh|yml|ts|html|css|xml|toml|txt)$/.test(arquivo)) {
    const fonte = readFileSync(arquivo, 'utf8')
    assert.doesNotMatch(fonte, assinaturaPrivada, arquivo)
    assert.doesNotMatch(fonte, /(?:github_pat_|gh[pousr]_)[a-zA-Z0-9_]{25,}|appgprj_[a-f\d]{20,}/, arquivo)
    if (/\.[mc]?js$/.test(arquivo)) execFileSync(process.execPath, ['--check', arquivo])
    if (arquivo.endsWith('.json')) JSON.parse(fonte)
    if (arquivo.endsWith('.sh')) execFileSync('bash', ['-n', arquivo])
  }
}
for (const essencial of ['Cubo-Prime/package-lock.json', 'Android/montar.sh', 'pagina/gerar.mjs']) {
  assert.ok(arquivos.includes(essencial), 'Falta incluir ' + essencial)
}
console.log('Arquivos conferidos:', arquivos.length)
