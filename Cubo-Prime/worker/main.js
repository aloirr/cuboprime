import {byteRange} from '../src/media.js'
import {rooms} from './rooms.js'
import {assets} from './assets.js'

// Read only the part requested by a mobile player, without a large array of JS numbers.
function decode(raw,from,to){
 const group=Math.floor(from/3)
 const chunk=raw.slice(group*4,Math.ceil(to/3)*4)
 let all
 if(typeof Uint8Array.fromBase64==='function')all=Uint8Array.fromBase64(chunk)
 else{
   const binary=atob(chunk)
   all=new Uint8Array(binary.length)
   for(let i=0;i<all.length;i++)all[i]=binary.charCodeAt(i)
 }
 return all.subarray(from%3,from%3+to-from)
}
function media(request,mime,raw){
 const size=raw.length/4*3-(raw.endsWith('==')?2:raw.endsWith('=')?1:0)
 const headers={'Content-Type':mime,'Content-Length':String(size),'Accept-Ranges':'bytes','Cache-Control':'private, max-age=86400','X-Robots-Tag':'noindex, nofollow, noarchive'}
 if(request.method==='HEAD')return new Response(null,{headers})
 const range=byteRange(request.headers.get('range'),size)
 if(range?.status===416)return new Response(null,range)
 if(range)return new Response(decode(raw,range.start,range.end+1),{status:206,headers:{...headers,...range.headers}})
 return new Response(decode(raw,0,size),{headers})
}
export default {
 async fetch(request,env){
   const {pathname}=new URL(request.url)
   if(pathname==='/api/room')return rooms(request,env.DB)
   // Older tabs continue playing the voice tracks and battle at their original addresses.
   const key=pathname==='/'||pathname==='/index.html'?'home':
      /^\/(batalha|lenda|dalia|anselmo|estela)\.mp3$/.test(pathname)?'musica'+pathname:pathname.slice(1)
   if(!Object.hasOwn(assets,key))return new Response('Recurso indisponível.',{status:404})
   const [mime,raw]=assets[key]
   if(mime==='video/mp4'||mime==='audio/mpeg')return media(request,mime,raw)
   const body=request.method==='HEAD'?null:mime.startsWith('text/')?raw:decode(raw,0,raw.length*3/4)
   return new Response(body,{headers:{
     'Content-Type':mime,
     'Referrer-Policy':'no-referrer',
     'X-Content-Type-Options':'nosniff',
     'Cache-Control':mime.startsWith('text/')?'no-store':'private, max-age=86400',
     'X-Robots-Tag':'noindex, nofollow, noarchive'
   }})
 }
}
