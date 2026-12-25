import {randomBytes} from 'node:crypto'
import assert from 'node:assert/strict'
import {setTimeout as timer} from 'node:timers/promises'
import {lastLevel} from '../src/saga.js'
import {restoredLife} from '../src/forms.js'
import {timing} from '../src/magic.js'
import {introLeft} from '../src/encounter.js'
import {itinerary} from './routes.mjs'
import {crystalPos} from '../src/cities.js'
import {ids,FOE} from '../src/content.js'
import {suggest,safeSpot,rank,stats} from '../src/game.js'
import {challenge} from '../src/questions.js'
const url=new URL(process.argv[2])
const stages=Number(process.argv[3]||1)
const tickets=[0,1,2,3,4].map(()=>randomBytes(24).toString('hex'))
const r=await fetch(url,{signal:AbortSignal.timeout(14000)})
const html=await r.text()
console.log('HTTPS',r.status,new URL(r.url).hostname,html.match(/<title>(.*?)<\/title>/)?.[1])
assert.equal(r.status,200);assert.ok(html.includes('/app.js'))
let code,joined=[],state,serverTime
async function talk(i,type,more={},expect=200){
 const data={code,ticket:tickets[i],type,id:randomBytes(8).toString('hex'),seat:i,...more}
 let x
 for(let k=0;k<2;k++){
  x=await fetch(new URL('/api/room',url),{method:'POST',body:JSON.stringify(data),headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(15000)})
  if(x.status<500)break
 }
 const raw=await x.text()
 if(x.status!==expect)throw Error(type+' '+x.status+' '+raw.slice(0,180))
 const out=JSON.parse(raw)
 serverTime=out.now
 if(type==='join'||type==='create')if(!out.error&&!joined.includes(i))joined.push(i)
 return out
}
const poll=async()=>state=(await talk(1,'poll')).game
const many=async(type,f)=>{await Promise.all(ids.map(i=>talk(i,type,{epoch:state.epoch,turn:state.turn,...f?.(i)})));await poll()}
try{
 const first=await talk(1,'create')
 code=first.code;assert.equal(code.length,8)
 const inspect=await talk(2,'inspect');assert.deepEqual(inspect.slots,[false,true,false,false])
 await Promise.all([talk(0,'join'),talk(2,'join'),talk(3,'join')])
 await talk(4,'join',{seat:1},400)
 await talk(4,'poll',{},403)
 const resume=await talk(0,'join',{seat:1});assert.equal(resume.i,0)
 console.log('4 jogadores, reconexão e limite de vagas validados')
 state=(await talk(1,'start')).game
 for(let k=1;k<=stages;k++){
  assert.equal(state.phase,'walk');assert.equal(state.level,k)
  for(const [j,extra] of itinerary(state).entries())state=(await talk(j%4,'explore',{epoch:state.epoch,...extra})).game
  if(k<7)assert.ok(state.quest.done)
  await many('answer',i=>({pos:crystalPos(state,i),choice:challenge(state,i).correct}))
  assert.equal(state.phase,'fight')
  const intro=introLeft(state,serverTime)
  if(intro>0)await timer(intro+52)
  let forms=0,fast=0,counters=0
  while(state.phase==='fight'){
   assert.ok(state.turn<25)
   if(state.action){
     const a=state.action
     if(a.kind==='form'){
       assert.equal(++forms,1)
       if(!a.applied)assert.equal(state.bossHp,0)
       const tick=a.impact-serverTime
       if(tick>0)await timer(tick+42)
       const views=await Promise.all(ids.map(i=>talk(i,'poll')))
       for(const {game} of views){
         assert.ok(game.awakened)
         assert.equal(game.bossHp,restoredLife(game))
         assert.equal(game.events.filter(e=>e.type==='revive').length,1)
       }
     }else if(a.actor===FOE&&state.awakened){
       assert.equal(a.rapid,true)
       assert.equal(a.until-a.start,timing(FOE,a.key,0,true).total)
       fast++
       if(a.echo)counters++
     }
     if(k===1&&state.turn===1){
       const views=await Promise.all(ids.map(i=>talk(i,'poll')))
       if(!a.applied)for(const v of views)assert.equal(v.game.action?.id,a.id)
       if(!a.applied&&a.impact-serverTime>160){
         await timer(Math.max(0,a.impact-serverTime)+30)
         const hits=await Promise.all(ids.map(i=>talk(i,'poll')))
         assert.ok(hits.every(r=>r.game.event===hits[0].game.event))
       }
     }
     const delay=a.until-serverTime
     if(delay>0)await timer(delay+45)
     await poll()
   }else{
     const i=state.active
     const delay=state.cooldown[i]-serverTime
     if(delay>0)await timer(delay+35)
     state=(await talk(i,'cast',{epoch:state.epoch,turn:state.turn,pos:safeSpot(state,i),key:suggest(state,i)})).game
     assert.equal(state.action.actor,i)
   }
  }
  assert.equal(state.phase,k===lastLevel?'end':'reward')
  assert.equal(forms,1);assert.ok(fast>0)
  assert.deepEqual(ids.map(i=>stats(state,i).gear),[k>=8,k>=9,k>=7,k>=10])
  console.log('Fase',k,state.phase,'rodadas',state.turn,'formas',forms,'rápidos',fast,'contras',counters,'equipamentos',ids.map(i=>stats(state,i).gear),'ranking',rank(state).map(x=>x.score))
  if(k===lastLevel)break
  await many('ready')
  if(state.phase==='choice')await many('vote',i=>({key:i%2}))
  if(k===6){assert.equal(state.phase,'portal');await many('ready',()=>({pos:[0,-4]}))}
 }
 const copies=await Promise.all(ids.map(i=>talk(i,'poll')))
 for(const v of copies)assert.deepEqual(v.game,state)
 console.log('Partida sincronizada nos três clientes.')
}finally{
 for(const i of joined.reverse())await talk(i,'leave').catch(e=>console.log('leave:',e.message.slice(0,60)))
 if(code)await talk(0,'inspect',{},404)
 console.log('Sala de teste encerrada.')
}
