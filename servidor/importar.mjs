import {DatabaseSync} from 'node:sqlite'
import {readFileSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

// Nunca recebe SQL, nem escreve em um banco existente.
export function importar(arquivo,dir,quantidade,sha){
 const bytes=readFileSync(arquivo)
 assert.ok(createHash('sha256').update(bytes).digest('hex')===sha)
 const rows=JSON.parse(bytes)
 assert.ok(Array.isArray(rows)&&Number.isSafeInteger(quantidade)&&rows.length===quantidade)
 const hash=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s)
 const seen=new Set()
 for(const {code,revision,expires,data} of rows){
  assert.ok(hash(code)&&!seen.has(code))
  seen.add(code)
  assert.ok(Number.isSafeInteger(revision)&&revision>0&&Number.isSafeInteger(expires)&&expires>0)
  assert.ok(typeof data==='string')
  const {game,occupied}=JSON.parse(data)
  assert.ok(Array.isArray(occupied)&&[3,4].includes(occupied.length)&&occupied.every(s=>s===null||hash(s)))
  assert.ok(Array.isArray(game.players)&&game.players.length===occupied.length&&typeof game.phase==='string')
 }
 mkdirSync(dir,{mode:0o700})
 const db=new DatabaseSync(join(dir,'salas.sqlite'))
 try{
  db.exec('BEGIN IMMEDIATE')
  db.exec(readFileSync(new URL('../Cubo-Prime/drizzle/0000_overrated_shaman.sql',import.meta.url),'utf8'))
  const add=db.prepare('INSERT INTO trio_rooms(code,revision,expires,data) VALUES (?,?,?,?)')
  for(const r of rows)add.run(r.code,r.revision,r.expires,r.data)
  assert.ok(db.prepare('SELECT count(*) AS n FROM trio_rooms').get().n===quantidade)
  const get=db.prepare('SELECT revision,expires,data FROM trio_rooms WHERE code=?')
  for(const r of rows){
   const stored=get.get(r.code)
   assert.ok(stored.revision===r.revision&&stored.expires===r.expires&&stored.data===r.data)
  }
  assert.ok(db.prepare('PRAGMA integrity_check').get().integrity_check==='ok')
  db.exec('COMMIT')
 }finally{db.close()}
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 process.umask(0o077)
 const [input,dir,count,hash]=process.argv.slice(2)
 try{
  assert.ok(/^(0|[1-9][0-9]*)$/.test(count))
  importar(input,dir,Number(count),hash)
  console.log('Salas conferidas e importadas:',count)
 }catch{
  console.error('Importação interrompida. Confira a exportação completa, a contagem, a soma e o diretório novo. Não ative a cópia.')
  process.exitCode=1
 }
}
