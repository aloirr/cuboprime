import {once} from 'node:events'
import {randomBytes,createHash} from 'node:crypto'
import {DatabaseSync} from 'node:sqlite'
import {existsSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {sha,arquivo} from '../distribuicao/versao.mjs'

const dir=resolve(process.argv[2])
const {app}=await import(pathToFileURL(join(dir,'servidor/servidor.mjs')))
const tmp=mkdtempSync(join(tmpdir(),'cubo-vm-'))
let server,url,base=join(tmp,'cp.sqlite')
async function start(){
 server=app(join(dir,'publico'),base)
 server.listen(0,'127.0.0.1')
 await once(server,'listening')
 url='http://127.0.0.1:'+server.address().port
}
async function close(){
 const closed=once(server,'close')
 server.close()
 await closed
}
const tickets=[0,1,2].map(()=>randomBytes(24).toString('hex'))
let code
async function talk(i,type,extra={}){
 const r=await fetch(url+'/api/room',{method:'POST',headers:{'content-type':'application/json',origin:'https://cuboprime.macuxifdv.com.br'},body:JSON.stringify({ticket:tickets[i],code,seat:i,type,...extra})})
 assert.equal(r.status,200)
 return await r.json()
}
try{
 const {importar}=await import(pathToFileURL(join(dir,'servidor/importar.mjs')))
 const create=()=>app(join(dir,'publico'),base)
 assert.throws(create)
 assert.equal(existsSync(base),false)
 const invalid=new DatabaseSync(base)
 invalid.exec('CREATE TABLE trio_rooms (code TEXT)')
 invalid.close()
 assert.throws(create)
 const empty=join(tmp,'empty.json')
 writeFileSync(empty,'[]',{mode:0o600})
 importar(empty,join(tmp,'ensaio'),0,createHash('sha256').update('[]').digest('hex'))
 base=join(tmp,'ensaio','salas.sqlite')
 await start()
 assert.equal((await fetch(url+'/healthz')).status,204)
 assert.equal((await fetch(url+'/online')).url,url+'/online/')
 const html=await (await fetch(url+'/')).text()
 assert.ok(html.includes(arquivo))
 const apk=await fetch(url+'/android/'+arquivo)
 assert.equal(apk.headers.get('content-type'),'application/vnd.android.package-archive')
 assert.equal(createHash('sha256').update(Buffer.from(await apk.arrayBuffer())).digest('hex'),sha)
 const video=await fetch(url+'/anime/Cubo-Prime-Trailer.mp4',{headers:{range:'bytes=110-120'}})
 assert.equal(video.status,206)
 assert.equal((await video.arrayBuffer()).byteLength,11)
 const {build}=await (await fetch(url+'/online/version.json')).json()
 const js=await (await fetch(url+'/online/'+build+'/app.js')).text()
 assert.ok(js.includes('/api/room')&&js.includes('getUserMedia'))
 assert.doesNotMatch(html+js,/chatgpt\.site/)
 assert.equal((await fetch(url+'/cp.sqlite')).status,404)
 assert.equal((await fetch(url+'/api/room',{method:'POST',headers:{origin:'https://outro.test'}})).status,403)
 code=(await talk(0,'create')).code
 await talk(1,'join');await talk(2,'join')
 await close()
 const db=new DatabaseSync(base,{readOnly:true})
 const rows=db.prepare('SELECT * FROM trio_rooms').all()
 db.close()
 const file=join(tmp,'dados.json'),dest=join(tmp,'importado')
 function simulate(data,count=1){
  const json=JSON.stringify(data)
  writeFileSync(file,json,{mode:0o600})
  importar(file,dest,count,createHash('sha256').update(json).digest('hex'))
 }
 assert.throws(()=>simulate([{...rows[0],data:rows[0].data.slice(0,-1)}]))
 assert.throws(()=>simulate(rows,2))
 assert.throws(()=>simulate([...rows,...rows],2))
 assert.throws(()=>importar(file,dest,1,'0'.repeat(64)))
 simulate(rows)
 assert.throws(()=>simulate(rows))
 base=join(dest,'salas.sqlite')
 await start()
 const snap=await talk(1,'poll')
 assert.deepEqual(snap.slots,[true,true,true,false])
 assert.equal((await talk(0,'start')).game.phase,'walk')
 for(const i of [2,1,0])await talk(i,'leave')
 console.log('Pacote independente. APK, vídeo parcial, jogo, três jogadores e restauração das salas após reinício OK.')
}finally{
 if(server?.listening)await close()
 rmSync(tmp,{recursive:true,force:true})
}
