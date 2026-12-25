import test from 'node:test'
import assert from 'node:assert/strict'
import {rooms} from '../worker/rooms.js'
import {openDB} from '../tools/database.mjs'
import {publicOrigin,publicGame} from '../src/addresses.js'
import {post,ref} from '../client/network.js'
import {prepareInstalled} from '../client/installed.js'

test('A versão no domínio próprio chega à mesma sala. Nenhum outro site recebe autorização.',async t=>{
 const db=openDB()
 const request=(origin,method,body)=>rooms(new Request(publicOrigin+'/api/room',{method,headers:{
  origin,'sec-fetch-site':'cross-site','content-type':'application/json','access-control-request-method':'POST'
 },body:body&&JSON.stringify(body)}),db)
 const other='https://outra.test'
 const open={type:'create',ticket:'1'.repeat(48),seat:1}
 const denial=await request(other,'POST',open)
 assert.equal(denial.status,403)
 assert.equal(denial.headers.get('access-control-allow-origin'),null)
 const options=await request(publicOrigin,'OPTIONS')
 assert.equal(options.status,204)
 assert.equal(options.headers.get('access-control-allow-origin'),publicOrigin)
 assert.equal(options.headers.get('access-control-allow-credentials'),null)
 assert.equal((await request(other,'OPTIONS')).headers.get('access-control-allow-origin'),null)
 const client=await request(publicOrigin,'POST',open)
 assert.equal(client.status,200)
 assert.equal(client.headers.get('access-control-allow-origin'),publicOrigin)
 const {code}=await client.json()
 const old=await rooms(new Request(publicOrigin+'/api/room',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({type:'join',seat:0,code,ticket:'2'.repeat(48)})}),db)
 assert.equal(old.status,200)
 globalThis.location={origin:publicOrigin,pathname:'/online/'}
 t.after(()=>delete globalThis.location)
 assert.equal(ref(code),publicGame+'#sala='+code)
 t.mock.method(globalThis,'fetch',async(url,init)=>{
   assert.equal(url,'/api/room')
   assert.equal(init.mode,'same-origin');assert.equal(init.credentials,'omit');assert.equal(init.cache,'no-store')
   return request(publicOrigin,init.method,JSON.parse(init.body))
 })
 assert.deepEqual((await post({type:'inspect',code,ticket:open.ticket})).slots,[true,true,false,false])
})
test('Atalhos, convites, cópia local e aparelho Android',async t=>{
 let installed
 const mocks={location:{origin:publicOrigin,hash:'',search:'',protocol:'https:'},
  navigator:{onLine:true,standalone:false,serviceWorker:{register:async(url,{scope})=>{installed={url,scope};return {active:true}}}},
  window:{isSecureContext:true}}
 for(const [name,value] of Object.entries(mocks)){
   const old=Object.getOwnPropertyDescriptor(globalThis,name)
   Object.defineProperty(globalThis,name,{configurable:true,value})
   t.after(()=>{if(old)Object.defineProperty(globalThis,name,old);else delete globalThis[name]})
 }
 assert.equal(ref('ABCDEFGH'),publicGame+'#sala=ABCDEFGH')
 await prepareInstalled(()=>{})
 assert.equal(installed,undefined)
 navigator.standalone=true
 await prepareInstalled(()=>{})
 assert.deepEqual(installed,{url:'/online/cubo-offline.js',scope:'/online/'})
})

test('A aba restaurada verifica a versão e nunca recarrega uma partida',async t=>{
 const {checkOnReturn}=await import('../client/address.js')
 const events={}
 let idle=false,attempts=0,reloads=0
 const listen=(name,fn)=>{events[name]=fn}
 const mocks={location:{origin:publicOrigin,reload:()=>reloads++},navigator:{onLine:true},
   window:{addEventListener:listen},document:{addEventListener:listen,querySelector:()=>({content:'0000000000000000'})}}
 for(const [name,value] of Object.entries(mocks)){
   const old=Object.getOwnPropertyDescriptor(globalThis,name)
   Object.defineProperty(globalThis,name,{configurable:true,value})
   t.after(()=>{if(old)Object.defineProperty(globalThis,name,old);else delete globalThis[name]})
 }
 t.mock.method(globalThis,'fetch',async(url,init)=>{
   assert.equal(url,publicGame+'version.json');assert.equal(init.cache,'no-store')
   return Response.json({build:attempts++?'eeeeeeeeeeeeeeee':'0000000000000000'})
 })
 checkOnReturn(()=>idle)
 await events.visibilitychange()
 assert.equal(attempts,0)
 idle=true;await events.visibilitychange();assert.equal(reloads,0)
 await events.visibilitychange();assert.equal(reloads,1)
 const pending=events.visibilitychange();idle=false;await pending;assert.equal(reloads,1)
})

test('Safari pode buscar no vídeo mesmo se o servidor enviar o arquivo inteiro',async t=>{
 const {playMovie,releaseMovie}=await import('../client/movie.js')
 const video={isConnected:true,pause(){}}
 let plays=0
 t.mock.method(globalThis,'fetch',async()=>new Response('video',{headers:{'content-type':'video/mp4'}}))
 await playMovie(video,'/jardins.mp4',()=>plays++,()=>{})
 assert.match(video.src,/^blob:/)
 assert.equal(plays,1)
 releaseMovie(video)
 const pending=playMovie(video,'/jardins.mp4',()=>plays++,()=>{})
 releaseMovie(video)
 await pending
 assert.equal(plays,1)
})
