import {DatabaseSync} from 'node:sqlite'
import {createServer} from 'node:http'
import {createReadStream,statSync,readdirSync} from 'node:fs'
import {pipeline} from 'node:stream/promises'
import {fileURLToPath} from 'node:url'
import {resolve,extname,basename,isAbsolute} from 'node:path'
import {openDB} from '../Cubo-Prime/tools/database.mjs'
import {rooms} from '../Cubo-Prime/worker/rooms.js'
import {byteRange} from '../Cubo-Prime/src/media.js'
import {publicOrigin} from '../Cubo-Prime/src/addresses.js'

const types={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',
 json:'application/json',webmanifest:'application/manifest+json',woff2:'font/woff2',png:'image/png',
 webp:'image/webp',jpg:'image/jpeg',svg:'image/svg+xml',mp4:'video/mp4',mp3:'audio/mpeg',
 txt:'text/plain; charset=utf-8',sha256:'text/plain; charset=utf-8',apk:'application/vnd.android.package-archive'}
const redirects=new Map([['/online','/online/'],['/teste','/online/'],['/teste/','/online/'],['/iphone','/online/'],['/iphone/','/online/'],['/anime/','/#trailer'],['/previa/','/#trailer']])
function inventory(root){
 const files=new Map()
 for(const name of readdirSync(root,{recursive:true})){
  const type=types[extname(name).slice(1)]
  if(!type||name.split('/').some(part=>part.startsWith('.')))continue
  const path=resolve(root,name)
  const info=statSync(path)
  if(!info.isFile())continue
  files.set('/'+name,{path,type,size:info.size})
 }
 return files
}
export function app(root,file){
 const files=inventory(root)
 // Não inicialize uma base nova por engano ao mudar de servidor.
 const check=new DatabaseSync(file,{readOnly:true})
 try{
  if(check.prepare('PRAGMA quick_check').get().quick_check!=='ok')throw Error('Banco de salas inválido.')
  check.prepare('SELECT code,revision,expires,data FROM trio_rooms LIMIT 1').get()
 }finally{check.close()}
 const db=openDB(file)
 const server=createServer({requestTimeout:15000,headersTimeout:10000},async(req,res)=>{
  const finish=status=>res.writeHead(status).end()
  try{
   res.setHeader('X-Content-Type-Options','nosniff')
   res.setHeader('Referrer-Policy','no-referrer')
   res.setHeader('Permissions-Policy','microphone=(self), camera=(), geolocation=()')
   res.setHeader('Cache-Control','no-store')
   const name=req.url.split('?')[0]
   if(name==='/api/room'){
    if(req.method!=='POST')return finish(405)
    if(req.headers.origin&&req.headers.origin!==publicOrigin)return finish(403)
    if(Number(req.headers['content-length'])>16000)return finish(413)
    let bytes=0
    const chunks=[]
    for await(const chunk of req){
     bytes+=chunk.length
     if(bytes>16000)return finish(413)
     chunks.push(chunk)
    }
    const result=await rooms(new Request(publicOrigin+name,{method:'POST',headers:req.headers,body:Buffer.concat(chunks)}),db)
    res.writeHead(result.status,Object.fromEntries(result.headers))
    return res.end(Buffer.from(await result.arrayBuffer()))
   }
   if(!['GET','HEAD'].includes(req.method))return finish(405)
   if(name==='/healthz'){
    await db.prepare('SELECT 1 FROM trio_rooms LIMIT 1').bind().first()
    return finish(204)
   }
   if(redirects.has(name))return res.writeHead(302,{Location:redirects.get(name)}).end()
   const item=files.get(name.endsWith('/')?name+'index.html':name)
   if(!item)return finish(404)
   const {type,size,path}=item
   const range=byteRange(req.headers.range,size)
   if(range?.status===416)return res.writeHead(416,range.headers).end()
   res.setHeader('Content-Type',type)
   res.setHeader('Content-Length',size)
   res.setHeader('Accept-Ranges','bytes')
   res.setHeader('Cache-Control',/^\/online\/[a-f0-9]{16}\//.test(name)?'public, max-age=31536000, immutable':'no-cache, must-revalidate')
   if(name.endsWith('.apk'))res.setHeader('Content-Disposition','attachment; filename="'+basename(path)+'"')
   res.writeHead(range?.status||200,range?.headers||{})
   if(req.method==='HEAD')return res.end()
   await pipeline(createReadStream(path,range?{start:range.start,end:range.end}:{}),res)
  }catch{
   if(!res.headersSent)finish(500)
   else res.destroy()
  }
 })
 return server
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 process.umask(0o077)
 const data=process.env.CUBO_DB
 if(!data||!isAbsolute(data))throw Error('Defina CUBO_DB com caminho absoluto fora dos arquivos públicos.')
 const root=fileURLToPath(new URL('../publico/',import.meta.url))
 if(resolve(data).startsWith(root))throw Error('Banco dentro da pasta pública.')
 const server=app(root,data)
 server.listen(Number(process.env.PORT||3286),'127.0.0.1')
 for(const sig of ['SIGINT','SIGTERM'])process.on(sig,()=>server.close())
}
