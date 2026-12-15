const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {readFileSync,mkdirSync}=require('node:fs')
const {extname,resolve}=require('node:path')
const jogo=resolve(process.env.CUBO_JOGO||__dirname+'/../../Cubo-Prime')
mkdirSync('qa',{recursive:true})
const executablePath=process.env.CHROMIUM||undefined
const root=resolve(process.env.CUBO_WWW||__dirname+'/../app/src/main/assets/www')
const host='https://apk.test'
const mimes={js:'text/javascript',css:'text/css',html:'text/html',woff2:'font/woff2',svg:'image/svg+xml',webp:'image/webp',png:'image/png',mp3:'audio/mpeg',mp4:'video/mp4',txt:'text/plain'}
const java=readFileSync(resolve(__dirname,'../app/src/main/java/br/com/cuboprime/jornada/GameClient.java'),'utf8')
const policy=java.split('String POLICY =')[1].split('";')[0].concat('"').match(/"[^"]*"/g).map(s=>JSON.parse(s)).join('')

async function intercept(route){
 const req=route.request(),url=new URL(req.url())
 if(url.origin!==host)throw new Error('Destino externo')
 const path=url.pathname==='/'?'/index.html':url.pathname,ext=extname(path).slice(1)
 if(path==='/api/room')return route.fulfill({status:503,contentType:'text/plain',body:'Sem rede'})
 assert.match(path,/^\/(?:musica\/)?[a-z0-9_-]+\.[a-z0-9]+$/)
 const body=readFileSync(root+path)
 const headers={'Content-Type':mimes[ext]+(['js','css','html'].includes(ext)?';charset=utf-8':''),'X-Content-Type-Options':'nosniff','Cache-Control':'no-store'}
 if(ext==='html')headers['Content-Security-Policy']=policy
 await route.fulfill({status:200,headers,body})
}
module.exports={jogo,assert,chromium,host,intercept,executablePath}
