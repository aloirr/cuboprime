const {createServer}=require('node:http')
const entry=require('../dist/server/index.js').default
const server=createServer(async(req,res)=>{
 const result=await entry.fetch(new Request('http://localhost'+req.url,{headers:req.headers}))
 res.writeHead(result.status,Object.fromEntries(result.headers))
 res.end(Buffer.from(await result.arrayBuffer()))
})
module.exports={server}
