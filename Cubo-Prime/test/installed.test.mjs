import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {reserve} from '../client/reserve.js'
import {prepareInstalled} from '../client/installed.js'

const base='https://jogo.test'
const checksum=text=>createHash('sha256').update(text).digest('hex')
const library={'/':'<html lang="pt-BR">Cubo Prime</html>','/app.js':'window.pronto=true','/musica/tema.mp3':'abcdefghi'}
const hashes=lib=>Object.fromEntries(Object.entries(lib).map(([k,v])=>[k,checksum(v)]))
function device(lib=library){
 const events={},cache=new Map(),log=[]
 const scope={
  crypto,location:{origin:base},clients:{async claim(){}},
  addEventListener(name,cb){events[name]=cb},
  caches:{async open(){
   return {
    keys:async()=>[...cache.keys()].map(k=>new Request(k)),
    put:async(k,r)=>cache.set(k,r),
    match:async k=>cache.get(k)?.clone(),
    delete:async r=>cache.delete(r.url)
   }
  }},
  async fetch(u,options){
   const path=new URL(u.url||u).pathname
   log.push({path,options})
   return new Response(lib[path],{headers:{'Content-Type':path.endsWith('.mp3')?'audio/mpeg':'text/html'}})
  }
 }
 const run=type=>{
  let p
  events[type]({waitUntil(task){p=task}})
  return p
 }
 const request=(name,init={},clientId='')=>{
  let p
  events.fetch({
    request:new Request(new URL(name,base),init),clientId,resultingClientId:'offline',
    respondWith(task){p=task}
  })
  return p
 }
 reserve(scope,hashes(lib))
 return {scope,cache,log,run,request}
}

test('O atalho salva arquivos conferidos e não intercepta convites, API nem outros endereços',async()=>{
 const {run,request,log,cache}=device()
 await run('install')
 await run('activate')
 assert.equal(log.length,3)
 for(const {options} of log){
  assert.equal(options.credentials,'omit')
  assert.equal(options.redirect,'error')
  assert.equal(options.referrerPolicy,'no-referrer')
 }
 assert.ok([...cache.keys()].every(k=>k.startsWith(base+'/.cp/')&&k.length===base.length+5+64))
 for(const path of ['/api/room','/?sala=SEGREDO','/app.js?token=privado','/cubo-offline.js','https://outra.test/app.js','/outra']){
   assert.equal(request(path),undefined)
 }
 assert.equal(request('/api/room',{method:'POST',body:'{}'}),undefined)
 assert.equal(request('/',{method:'POST'}),undefined)
 assert.equal(await (await request('/#sala=TESTE')).text(),library['/'])
 assert.equal(cache.size,3)
})

test('Sem rede, abre em modo local e o dispositivo fornece mídia parcial para o Safari',async()=>{
 const {scope,run,request}=device()
 await run('install')
 await run('activate')
 let attempts=0
 scope.fetch=async()=>{attempts++;throw new TypeError('Sem conexão')}
 const home=await request('/')
 assert.ok((await home.text()).includes('<html data-cp-cached '))
 assert.equal(home.headers.get('Cache-Control'),'no-store')
 assert.equal(await (await request('/app.js',{},'offline')).text(),library['/app.js'])
 const media=(part,method='GET')=>request('/musica/tema.mp3',{method,headers:{Range:'bytes='+part}},'offline')
 const small=await media('0-1')
 assert.equal(small.status,206)
 assert.equal(small.headers.get('Content-Range'),'bytes 0-1/9')
 assert.equal(small.headers.get('Content-Type'),'audio/mpeg')
 assert.equal(await small.text(),'ab')
 assert.equal(await (await media('-3')).text(),'ghi')
 assert.equal(await (await media('7-')).text(),'hi')
 assert.equal((await media('9-')).status,416)
 assert.equal((await media('0-1','HEAD')).headers.get('Content-Length'),'9')
 assert.equal(attempts,1)
 scope.fetch=async()=>new Response(library['/'])
 assert.equal(await (await request('/',{},'offline')).text(),library['/'])
})

test('Só erros de transporte e indisponibilidade usam a reserva. Uma recusa continua visível',async()=>{
 const {scope,run,request}=device()
 await run('install')
 for(const status of [401,403,404]){
  scope.fetch=async()=>new Response('negado',{status})
  assert.equal((await request('/')).status,status)
 }
 scope.fetch=async()=>new Response('',{status:503})
 assert.match(await (await request('/index.html')).text(),/data-cp-cached/)
})

test('Uma atualização truncada não apaga a edição íntegra nem baixa arquivos inalterados',async()=>{
 const {scope,cache,run,log}=device()
 await run('install')
 const oldKeys=[...cache.keys()]
 const updated={...library,'/app.js':'versão 2'}
 reserve(scope,hashes(updated))
 await assert.rejects(run('install'),/outra versão/)
 assert.deepEqual([...cache.keys()],oldKeys)
 assert.equal(log.length,4)
 scope.fetch=async()=>new Response(updated['/app.js'])
 await run('install')
 assert.equal(cache.size,4)
 await run('activate')
 assert.equal(cache.size,3)
 assert.ok(!cache.has(base+'/.cp/'+checksum(library['/app.js'])))
})

test('O preparo só começa no ícone HTTPS e só confirma depois da ativação',async t=>{
 const notices=[],calls=[],worker=new EventTarget()
 worker.state='installing'
 const mocks={
  window:{isSecureContext:true,matchMedia:()=>({matches:false})},
  location:{protocol:'https:'},
  navigator:{standalone:false,serviceWorker:{async register(url,settings){
    calls.push({url,settings});return {installing:worker}
  }}}
 }
 for(const [name,value] of Object.entries(mocks)){
   const old=Object.getOwnPropertyDescriptor(globalThis,name)
   Object.defineProperty(globalThis,name,{configurable:true,value})
   t.after(()=>{if(old)Object.defineProperty(globalThis,name,old);else delete globalThis[name]})
 }
 const start=()=>prepareInstalled(ok=>notices.push(ok))
 await start()
 navigator.standalone=true
 location.protocol='file:'
 await start()
 assert.equal(calls.length,0)
 location.protocol='https:'
 await start()
 assert.equal(calls.length,1)
 assert.equal(calls[0].url,'/cubo-offline.js')
 assert.equal(calls[0].settings.updateViaCache,'none')
 assert.deepEqual(notices,[])
 worker.state='activated'
 worker.dispatchEvent(new Event('statechange'))
 worker.dispatchEvent(new Event('statechange'))
 assert.deepEqual(notices,[true])
})
