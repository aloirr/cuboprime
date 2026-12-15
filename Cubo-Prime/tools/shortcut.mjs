// Teste o build ou passe uma URL HTTPS para testar a versão publicada.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const origin=process.argv[2]
const endpoint=origin??'https://example.test/'
const server=origin?null:(await import('../dist/server/index.js')).default
async function get(path,type){
 const url=new URL(path,endpoint)
 assert.equal(url.origin,new URL(endpoint).origin)
 assert.equal(url.protocol,'https:')
 const req=new Request(url,{redirect:'error',signal:AbortSignal.timeout(20000)})
 const rsp=origin?await fetch(req):await server.fetch(req,{})
 assert.equal(rsp.status,200,path)
 assert.equal(rsp.headers.get('content-type').split(';')[0],type)
 return rsp
}
const html=await (await get('/','text/html')).text()
const meta=html.match(/<meta name="apple-mobile-web-app-title" content="([^"]+)"/)[1]
const path=html.match(/<link rel="manifest" href="([^"]+)"/)[1]
const file=await (await get(path,'application/manifest+json')).json()
assert.equal(file.short_name,meta)
assert.equal(file.id,'/')
assert.equal(file.start_url,'/')
assert.equal(file.scope,'/')
assert.equal(file.display,'standalone')
const [_,sizes,src]=html.match(/<link rel="apple-touch-icon" sizes="([^"]+)" href="([^"]+)"/)
for(const icon of [{sizes,src},...file.icons]){
 const data=Buffer.from(await (await get(icon.src,'image/png')).arrayBuffer())
 assert.equal(data.toString('ascii',1,4),'PNG')
 assert.equal(data.readUInt32BE(16)+'x'+data.readUInt32BE(20),icon.sizes)
 assert.ok(data.equals(readFileSync('art'+icon.src)))
 console.log(meta,icon.src,icon.sizes)
}
assert.doesNotMatch(readFileSync('.build/Cubo-Prime.html','utf8'),/<link rel="(?:manifest|apple-touch-icon)"/)
console.log('Atalho abre a página inicial. Exportação local independente.')
