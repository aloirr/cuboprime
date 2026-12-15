import {createServer} from 'node:http'
import {openDB} from './database.mjs'
import entry from '../dist/server/index.js'
const env={DB:openDB('.build/local.sqlite')}
const fix=(v,d)=>process.argv.includes(v)?process.argv[process.argv.indexOf(v)+1]:d
const port=Number(fix('--port',process.env.PORT||3000))
const host=fix('--host',process.env.HOST||'127.0.0.1')
createServer(async(req,res)=>{
 try{
  const body=[]
  for await(const chunk of req)body.push(chunk)
  const request=new Request('http://localhost'+req.url,{method:req.method,headers:req.headers,body:body.length?Buffer.concat(body):undefined})
  const response=await entry.fetch(request,env)
  res.writeHead(response.status,Object.fromEntries(response.headers.entries()))
  res.end(Buffer.from(await response.arrayBuffer()))
 }catch{res.writeHead(500).end()}
}).listen(port,host,()=>console.log('Cubo Prime disponível na porta',port))
