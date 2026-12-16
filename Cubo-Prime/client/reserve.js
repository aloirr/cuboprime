import {byteRange} from '../src/media.js'

// Every key comes from the build. Nothing from a room, an invitation or an
// arbitrary request is ever inserted into Cache Storage.
const storage='cubo-prime-public-v1'
export function reserve(scope,files,root='/'){
 const offlineWindows=new Set()
 const origin=scope.location.origin
 const key=path=>origin+'/.cp/'+files[path]
 const fallback=path=>scope.caches.open(storage).then(c=>c.match(key(path)))
 const verify=async bytes=>Array.from(new Uint8Array(await scope.crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('')
 async function save(){
  const cache=await scope.caches.open(storage)
  const existing=new Set((await cache.keys()).map(r=>r.url))
  const pending=Object.keys(files).filter(path=>!existing.has(key(path)))
  // A slow connection must not replace a complete, previously verified edition.
  async function download(){
   while(pending.length){
    const path=pending.shift()
    const controller=new AbortController()
    const timeout=setTimeout(()=>controller.abort(),45000)
    try{
     const response=await scope.fetch(origin+path,{mode:'same-origin',redirect:'error',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-cache',signal:controller.signal})
     if(response.status!==200||response.redirected)throw new Error('Não foi possível salvar '+path)
     const bytes=await response.arrayBuffer()
     if(await verify(bytes)!==files[path])throw new Error('Arquivo incompleto ou de outra versão')
     const headers=new Headers(response.headers)
     for(const name of ['content-encoding','transfer-encoding','vary','set-cookie'])headers.delete(name)
     headers.set('Content-Length',String(bytes.byteLength))
     await cache.put(key(path),new Response(bytes,{headers}))
    }finally{clearTimeout(timeout)}
   }
  }
  await Promise.all([download(),download()])
 }
 async function activate(){
  const cache=await scope.caches.open(storage)
  const current=new Set(Object.keys(files).map(key))
  for(const request of await cache.keys())if(!current.has(request.url))await cache.delete(request)
  await scope.clients.claim()
 }
 async function fromDevice(path,request){
  const hit=await fallback(path)
  if(!hit)return null
  const headers=new Headers(hit.headers)
  if(request.method==='HEAD')return new Response(null,{headers})
  if(path===root){
   const html=(await hit.text()).replace('<html ','<html data-cp-cached ')
   headers.delete('Content-Length')
   headers.set('Cache-Control','no-store')
   return new Response(html,{headers})
  }
  if(!request.headers.has('range'))return hit
  const blob=await hit.blob()
  const range=byteRange(request.headers.get('range'),blob.size)
  if(!range)return new Response(blob,{headers})
  if(range.status===416)return new Response(null,range)
  for(const [k,v] of Object.entries(range.headers))headers.set(k,v)
  return new Response(blob.slice(range.start,range.end+1),{status:206,headers})
 }
 async function respond(event,path){
  const {request,clientId,resultingClientId}=event
  const home=path===root&&request.method==='GET'
  if(!home&&offlineWindows.has(clientId)){
   const hit=await fromDevice(path,request)
   if(hit)return hit
  }
  let response,error
  const controller=new AbortController()
  const timeout=setTimeout(()=>controller.abort(),home?4500:12000)
  try{
    response=await scope.fetch(request,{signal:controller.signal,redirect:'error',...(home?{cache:'no-store'}:{})})
    if(response.status<500)return response
  }catch(e){error=e}
  finally{clearTimeout(timeout)}
  const saved=await fromDevice(path,request)
  if(saved){
   if(home&&resultingClientId){
    if(offlineWindows.size>=12)offlineWindows.delete(offlineWindows.values().next().value)
    offlineWindows.add(resultingClientId)
   }
   return saved
  }
  if(response)return response
  throw error
 }
 scope.addEventListener('install',event=>event.waitUntil(save()))
 // No skipWaiting. An upgrade cannot replace files during an open campaign.
 scope.addEventListener('activate',event=>event.waitUntil(activate()))
 scope.addEventListener('fetch',event=>{
  const req=event.request
  if(req.method!=='GET'&&req.method!=='HEAD')return
  const url=new URL(req.url)
  if(url.origin!==origin||url.search)return
  const path=url.pathname===root+'index.html'?root:url.pathname
  if(Object.hasOwn(files,path))event.respondWith(respond(event,path))
 })
}
