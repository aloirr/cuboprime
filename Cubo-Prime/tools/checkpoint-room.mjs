// Local-only, isolated Worker and disposable database. It never reads a live room.
import {createServer} from 'node:http'
import {once} from 'node:events'
import {createRequire} from 'node:module'
import {mkdirSync} from 'node:fs'
import {randomBytes} from 'node:crypto'
import assert from 'node:assert/strict'
import serverEntry from '../dist/server/index.js'
import {openDB} from './database.mjs'
import {journey} from './branches.mjs'
import {ids} from '../src/content.js'
import {endings,encounter} from '../src/saga.js'
const require=createRequire(import.meta.url)
const {chromium,webkit}=require('playwright')
const {button}=require('./controls.cjs')
const wk=process.env.CP_WEBKIT
const dir=process.env.OUT||'/tmp/cp-expansao/sala'
mkdirSync(dir,{recursive:true})
const env={DB:openDB()}
const server=createServer(async(req,res)=>{
 try{
  const body=[]
  for await(const chunk of req)body.push(chunk)
  const request=new Request('http://localhost'+req.url,{method:req.method,headers:req.headers,body:body.length?Buffer.concat(body):undefined})
  const response=await serverEntry.fetch(request,env)
  res.writeHead(response.status,Object.fromEntries(response.headers.entries()))
  res.end(Buffer.from(await response.arrayBuffer()))
 }catch{res.writeHead(500).end()}
})
server.listen(0,'127.0.0.1');await once(server,'listening')
const base='http://127.0.0.1:'+server.address().port
const tickets=ids.map(()=>randomBytes(24).toString('hex'))
const snapshot=async()=>JSON.parse((await env.DB.prepare('SELECT data FROM trio_rooms LIMIT 1').bind().first()).data)
async function loadGame(s){
 const v=await snapshot()
 v.game=s
 await env.DB.prepare('UPDATE trio_rooms SET data=?, revision=revision+1').bind(JSON.stringify(v)).run()
}
const tap=async(p,k,v)=>{
 await button(p,k,v).tap()
 await p.waitForFunction(()=>!document.querySelector('.busy'))
}
const ps=[],errors=[]
const all=fn=>Promise.all(ps.map(fn))
const phase=state=>all(p=>p.waitForFunction(val=>document.getElementById('pages').dataset.view===val,state))
const stage=level=>all(p=>p.waitForFunction(n=>document.querySelector('.location')?.textContent.includes(n+'/30'),level))
const shot=async(name)=>all((p,i)=>p.screenshot({path:dir+'/'+name+'-'+i+'.jpg',type:'jpeg',quality:93}))
const vote=async(i,key)=>{await tap(ps[i],'pickRoute',key);await tap(ps[i],'vote')}
const browsers=[]
try{
 let code
 for(const seat of [1,0,2,3]){
  const response=await fetch(base+'/api/room',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({type:code?'join':'create',ticket:tickets[seat],seat,code})})
  const msg=await response.json()
  assert.ok(response.ok)
  if(!code)code=msg.code
 }
 // An existing family finished before the expansion. The old end is their entry point.
 const legacy=journey({until:10}).s
 legacy.phase='end';legacy.journey=4;legacy.blessing=true
 for(const key of ['checkpoints','path','votes','unlocked','merit'])delete legacy[key]
 const money=legacy.players.map(p=>p.coins)
 await loadGame(legacy)
 const cr=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--disable-webgl']})
 browsers.push(cr)
 if(wk)browsers.push(await webkit.launch({executablePath:wk}))
 for(const i of ids){
   const [width,height]=[[393,852],[844,390],[667,375],[412,915]][i]
   const p=await browsers[i===1&&wk?1:0].newPage({viewport:{width,height},isMobile:true,hasTouch:true})
   ps.push(p)
   p.setDefaultTimeout(24000)
   p.on('pageerror',e=>errors.push(e.message.slice(0,120)))
   p.on('response',res=>{if(res.status()>=400)errors.push(res.status()+' '+new URL(res.url()).pathname)})
   await p.addInitScript(key=>{
     localStorage.setItem('cp_lite','true')
     localStorage.setItem('cp_silent','true')
     localStorage.setItem('cp_online',JSON.stringify(key))
   },{code,ticket:tickets[i]})
 }
 await all(async p=>{await p.goto(base);await tap(p,'resume')})
 await phase('reward')
 assert.deepEqual((await snapshot()).game.players.map(p=>p.coins),money)
 await all(p=>tap(p,'ready'));await phase('choice')
 await vote(0,0)
 await ps[0].reload();await tap(ps[0],'resume')
 await ps[0].locator('.awaitVotes').waitFor()
 assert.equal(await button(ps[0],'vote').count(),0)
 await vote(1,1)
 await ps[2].waitForFunction(()=>document.querySelectorAll('.voter.voted').length===2)
 await shot('voto')
 await vote(2,0)
 await vote(3,0)
 await stage(11)
 const scene=(await snapshot()).game
 assert.deepEqual(scene.path,[0]);assert.equal(encounter(scene).city,'Estufa do Céu')
 console.log('4 clientes · migração da fase 10, retomada de voto, maioria 3 a 1, mesma rota na fase 11')
 await all(p=>tap(p,'log'));await all(p=>p.locator('.book').waitFor())
 await shot('estufa')
 await all(p=>tap(p,'close'))
 // The last hit uses the real entry point and server clock. Staging skips the intervening hours.
 let last
 journey({shopping:true,onPhase:s=>{if(s.level===30&&s.phase==='fight')last=structuredClone(s)}})
 last.duelAt=0;last.awakened=true;last.bossHp=1;last.rushAt=3
 const original=structuredClone(last.checkpoints[5])
 await loadGame(last)
 await button(ps[last.active],'cast',4).waitFor()
 await tap(ps[last.active],'cast',4)
 await all(p=>p.locator('.castHeading').waitFor())
 await all(p=>p.locator('.closingScreen h1').waitFor())
 await all(async p=>assert.equal(await p.locator('.closingScreen h1').innerText(),endings[6].name))
 await shot('final')
 assert.equal(await button(ps[0],'replay').count(),0)
 await tap(ps[1],'replay');await tap(ps[1],'confirmRevisit',5);await tap(ps[1],'revisit',5)
 await phase('choice')
 const back=(await snapshot()).game
 assert.equal(back.level,26);assert.deepEqual(back.unlocked,[6]);assert.deepEqual(back.players,original.party)
 await all(async (p,i)=>vote(i,i===0?0:1))
 await stage(27)
 const resumed=(await snapshot()).game
 assert.equal(encounter(resumed).city,'Ponte dos Cometas')
 assert.deepEqual(resumed.unlocked,[6])
 console.log('3 clientes · último golpe, mesmo final, retorno à fase 26 e maioria simultânea na outra rota')
 assert.deepEqual(errors,[])
}finally{
 await Promise.all(browsers.map(b=>b.close()))
 server.close();server.closeAllConnections()
 console.log('Erros de página e HTTP',errors.length)
}
