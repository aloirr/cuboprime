import assert from 'node:assert/strict'
import {readFileSync as read} from 'node:fs'
import {resolve} from 'node:path'
import {runInNewContext} from 'node:vm'
import {createHash} from 'node:crypto'
import {onlinePath as root,publicOrigin,publicGame} from '../src/addresses.js'

const dir=resolve(process.argv[2]||'.build/online')
const file=path=>read(resolve(dir,path.slice(root.length)||'index.html'))
const version=JSON.parse(file(root+'version.json')).build
assert.match(version,/^[0-9a-f]{16}$/)
const folder=root+version+'/'
const html=file(root).toString(),manifest=JSON.parse(file(root+'jogo.webmanifest'))
assert.ok(html.includes(publicGame)&&!html.includes('<iframe')&&!html.includes('chatgpt.site'))
for(const link of html.matchAll(/(?:src|href)="([^"]+)"/g)){
 if(link[1]===publicGame)continue
 assert.ok(link[1].startsWith(root))
 assert.ok(file(link[1]).length>0)
}
for(const item of ['scope','id','start_url'])assert.equal(manifest[item],root)
for(const icon of manifest.icons)assert.ok(file(icon.src).length>0)
for(const match of file(folder+'styles.css').toString().matchAll(/url\(([^)]+)\)/g))assert.ok(file(match[1]).length>0)
const script=file(folder+'app.js').toString()
for(const name of ['musica/','thathyany.webp','noronha.webp','elenco.webp','jardins.mp4','moradores.webp'])assert.ok(script.includes(folder+name))
const events={},cache=new Map()
let count=0
const self={crypto,location:{origin:publicOrigin},clients:{async claim(){}},addEventListener:(n,cb)=>events[n]=cb,
 caches:{async open(){return {keys:async()=>[...cache.keys()].map(k=>new Request(k)),
   put:async(k,r)=>cache.set(k,r),match:async k=>cache.get(k)?.clone(),delete:async r=>cache.delete(r.url)}}},
 async fetch(u){
   const {origin,pathname}=new URL(u)
   assert.equal(origin,publicOrigin);assert.ok(pathname.startsWith(root));count++
   return new Response(file(pathname))
 }}
const sw=file(root+'cubo-offline.js').toString()
runInNewContext(sw,{self,Response,Headers,URL,AbortController,setTimeout,clearTimeout,Uint8Array,TextEncoder,Request,Blob})
for(const type of ['install','activate'])await new Promise((ok,no)=>events[type]({waitUntil:p=>p.then(ok,no)}))
assert.ok(cache.size>=50)
const call=(path,headers={})=>{
 let result
 events.fetch({request:new Request(new URL(path,publicOrigin),{headers}),clientId:'abc',resultingClientId:'abc',respondWith:p=>result=p})
 return result
}
assert.equal(call('/'),undefined)
assert.equal(call('/android/Cubo-Prime-1.0.2.apk'),undefined)
assert.equal(call('/api/room'),undefined)
let policy
self.fetch=async(r,opts)=>{policy=opts.cache;return new Response('online')}
assert.equal(await (await call(root)).text(),'online')
assert.equal(policy,'no-store')
self.fetch=async()=>{throw Error('offline')}
assert.match(await (await call(root)).text(),/data-cp-cached/)
const media=await call(folder+'jardins.mp4',{range:'bytes=2000-4521'})
assert.equal(media.status,206)
assert.deepEqual(Buffer.from(await media.arrayBuffer()),file(folder+'jardins.mp4').subarray(2000,4522))
assert.deepEqual(Buffer.from(await (await call(folder+'app.js')).arrayBuffer()),file(folder+'app.js'))
console.log('Versão',version,'SHA-256 conferido pelo instalador em',count,'arquivos. Rede, abertura offline, dados de mídia e ícones OK.')
