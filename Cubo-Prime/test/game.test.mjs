import test from 'node:test'
import assert from 'node:assert/strict'
import {lastLevel,crossroads} from '../src/saga.js'
import {introMs} from '../src/encounter.js'
import {itinerary} from '../tools/routes.mjs'
import {crystalPos} from '../src/cities.js'
import {ids,FOE,activeIds,rewards} from '../src/content.js'
import {newGame,pilot,step,stats,suggest,safeSpot,rank,beginLevel,RuleError,advanceCombat,heroic,canAct,refresh} from '../src/game.js'
import {challenge} from '../src/questions.js'
import {rooms} from '../worker/rooms.js'
import {openDB} from '../tools/database.mjs'
const send=(s,i,type,other={})=>step(s,i,{epoch:s.epoch,turn:s.turn,type,...other},s.turn*10000)
function run(human,smart=true){
 let s=newGame(239,human[0]);human.forEach(i=>s.players[i]=pilot(i))
 send(s,human[0],'start')
 const turns=[]
 for(let l=1;l<=lastLevel;l++){
  assert.equal(s.level,l);assert.equal(s.phase,'walk')
  for(const [j,extra] of itinerary(s).entries())send(s,human[j%human.length],'explore',extra)
  for(let i of human)send(s,i,'answer',{choice:challenge(s,i).correct,pos:crystalPos(s,i)})
  assert.equal(s.phase,'fight')
  let now=1e5,operations=0
  while(s.phase==='fight'&&s.turn<25&&++operations<250){
    if(s.action){
      const a=s.action
      assert.ok(advanceCombat(s,a.impact))
      if(s.phase==='fight'){
        assert.equal(advanceCombat(s,a.impact),false)
        assert.ok(advanceCombat(s,a.until))
      }
      now=a.until+500
    }else{
      const i=s.active
      assert.ok(human.includes(i)&&canAct(s,i))
      step(s,i,{type:'cast',turn:s.turn,epoch:s.epoch,key:smart?suggest(s,i):0,pos:smart?safeSpot(s,i):s.pos[i]},now)
    }
  }
  const rounds=s.turn
  turns.push(rounds)
  if(!smart&&s.phase==='lost')return [l,turns]
  assert.equal(s.phase,l===lastLevel?'end':'reward','fase '+l+' '+JSON.stringify({boss:s.bossHp,rounds,hp:s.hp}))
  assert.equal(s.completed,l)
  assert.deepEqual(activeIds(s),human.slice().sort((a,b)=>a-b))
  assert.ok(!s.players.some(p=>p?.bot))
  human.forEach(i=>{
   assert.equal(stats(s,i).skills,2+Math.ceil(Math.min(6,l)/2))
   assert.equal(stats(s,i).gear,l>=7+rewards.findIndex(r=>r.i===i))
  })
  if(l===lastLevel)break
  for(const i of human)send(s,i,'ready')
  if(crossroads(l)){
   assert.equal(s.phase,'choice')
   for(const i of human)send(s,i,'vote',{key:i%2})
  }
  if(l===6){
   assert.equal(s.phase,'portal')
   for(const i of human)send(s,i,'ready',{pos:[0,-4]})
  }
 }
 assert.equal(rank(s).length,human.length)
 assert.equal(s.blessing,true)
 send(s,human[0],'again')
 assert.equal(s.level,1);assert.ok(s.blessing)
 return turns
}
test('30 fases em quarteto, trio, dupla e solo real sem acompanhantes',()=>{
 for(const team of [[0,1,2,3],[0,1,2],[0,1,3],[0,3],[1,3],[2,3],[0,2],[1,2],[0],[1],[2],[3]])console.log(team,run(team))
 console.log('apenas ataque simples',run(ids,false))
})
test('270 categorias e níveis com resposta possível e distinta',()=>{
 const s=newGame();s.players=ids.map(i=>pilot(i))
 for(let l=1;l<=lastLevel;l++)for(let i of ids)for(let d of [0,1,2])for(let seed=0;seed<80;seed++){
   s.level=l;s.seed=seed;s.players[i].diff=d
   const q=challenge(s,i);assert.equal(new Set(q.choices).size,3,q.question);assert.ok(q.choices[q.correct]);assert.ok(q.why)
 }
})
test('erro, tentativa, tabela de preço e bloqueio de compra sem saldo',()=>{
 const s=newGame();s.players=ids.map(i=>pilot(i))
 beginLevel(s);s.quest.done=true;const q=challenge(s,1);send(s,1,'answer',{pos:crystalPos(s,1),choice:(q.correct+1)%3})
 assert.equal(s.solved[1],false)
 send(s,1,'answer',{choice:q.correct})
 assert.equal(s.players[1].score,80)
 s.phase='reward';s.players[1].coins=6
 send(s,1,'buy',{key:0});assert.equal(stats(s,1).hp,190);assert.throws(()=>send(s,1,'buy',{key:0}),RuleError)
})
function practiceRoom(){
 const db=openDB()
 const talk=async (id,type,x={})=>{
  const request=new Request('https://local.test/api/room',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({ticket:String(id).repeat(48),type,...x})})
  return (await rooms(request,db)).json()
 }
 return talk
}
test('captura concorrente de vagas, reconexão, limite e proteção da sala',async()=>{
 const talk=practiceRoom()
 const first=await talk(1,'create',{seat:1})
 const {code}=first
 assert.equal(code.length,8)
 const join=(n,seat)=>talk(n,'join',{code,seat})
 const j=await Promise.all([join(2,2),join(3,0)])
 assert.ok(j.every(x=>x.i>=0))
 assert.ok((await join(4,2)).error)
 assert.ok((await talk(4,'poll',{code})).error)
 const st=await talk(1,'start',{code})
 assert.equal(st.game.phase,'walk')
 assert.equal((await join(2,0)).i,2)
 assert.ok(!(JSON.stringify(st).includes('111111111111111111')))
 const route=itinerary(st.game)
 await Promise.all([1,2].map((n,i)=>talk(n,'explore',{code,epoch:st.game.epoch,...route[i]})))
 const updated=await join(3,0)
 assert.equal(updated.game.quest.seen.length,2)
 for(const extra of route.slice(2))await talk(3,'explore',{code,epoch:st.game.epoch,...extra})
 await Promise.all([3,1,2].map((n,i)=>talk(n,'answer',{code,epoch:st.game.epoch,pos:crystalPos(st.game,i),choice:challenge(st.game,i).correct})))
 const b=await talk(1,'poll',{code})
 assert.equal(b.game.phase,'fight')
 assert.ok((await talk(3,'release',{code,seat:1})).error)
 const lost=await talk(1,'release',{code,seat:0});assert.ok(lost.game.players[0].bot)
 assert.ok(!(await join(4,0)).game.players[0].bot)
})


test('conjuração, impacto único, réplicas do chefe, espera e migração dos saves',()=>{
 const s=newGame();s.players=ids.map(i=>pilot(i));beginLevel(s)
 assert.throws(()=>send(s,1,'answer',{pos:crystalPos(s,1),choice:0}),RuleError)
 for(const extra of itinerary(s))send(s,1,'explore',extra)
 for(const i of ids)send(s,i,'answer',{choice:challenge(s,i).correct,pos:crystalPos(s,i)})
 const last=[...s.hp]
 assert.equal(s.active,1)
 assert.equal(advanceCombat(s,1e12),false)
 assert.deepEqual(s.hp,last)
 for(const i of s.order){
   const other=(i+1)%4
   assert.ok(canAct(s,i))
   assert.throws(()=>send(s,other,'cast',{key:0}),RuleError)
   assert.throws(()=>send(s,other,'move',{pos:[0,2]}),RuleError)
   const full=s.bossHp
   send(s,i,'cast',{key:0})
   assert.throws(()=>send(s,i,'cast',{key:0}),RuleError)
   const a=s.action
   assert.ok(!ids.some(j=>canAct(s,j)))
   assert.ok(a.start<a.start+a.wind&&a.start+a.wind<a.impact&&a.impact<a.until)
   assert.equal(advanceCombat(s,a.impact-1),false);assert.equal(s.bossHp,full)
   assert.ok(advanceCombat(s,a.impact));assert.ok(s.bossHp<full)
   const reduced=s.bossHp
   assert.equal(advanceCombat(s,a.until-1),false);assert.equal(s.bossHp,reduced)
   assert.ok(!ids.some(j=>canAct(s,j)))
   assert.ok(advanceCombat(s,a.until))
 }
 assert.deepEqual(last,s.hp)
 const a=s.action
 assert.equal(a.actor,FOE)
 assert.equal(advanceCombat(s,a.impact-1),false)
 assert.ok(advanceCombat(s,a.impact));assert.equal(advanceCombat(s,a.impact),false)
 assert.ok(s.hp.every((hp,i)=>hp<last[i]))
 assert.equal(s.strikes,1);assert.equal(s.turn,2)
 assert.ok(advanceCombat(s,a.until));assert.ok(canAct(s,1))
 s.level=8;s.completed=7;delete s.journey;s.bossHp=500;s.maxBoss=1000
 heroic(s);assert.ok(stats(s,2).gear);assert.ok(!stats(s,1).gear);assert.equal(s.level,8)
 assert.equal(s.bossHp,s.maxBoss/2)
})

test('o aliado que assume uma vaga conclui a pergunta e inicia o turno',()=>{
 const s=newGame();s.players=ids.map(i=>pilot(i));beginLevel(s)
 s.quest.done=true
 for(const i of [0,2,3])send(s,i,'answer',{pos:crystalPos(s,i),choice:challenge(s,i).correct})
 s.players[1].bot=true;s.captain=2;refresh(s)
 assert.equal(s.phase,'fight')
 assert.ok(canAct(s,2))
})

test('as quatro telas veem a mesma conjuração e o servidor confirma um impacto mesmo com consultas simultâneas',async t=>{
 const talk=practiceRoom()
 t.mock.timers.enable({apis:['Date'],now:1760000000000})
 const {code}=await talk(1,'create',{seat:1})
 for(const i of [0,2,3])await talk(i,'join',{code,seat:i})
 const {game}=await talk(1,'start',{code})
 for(const task of itinerary(game))await talk(0,'explore',{code,epoch:game.epoch,...task})
 for(const i of ids)await talk(i,'answer',{epoch:game.epoch,code,pos:crystalPos(game,i),choice:challenge(game,i).correct})
 const all=async()=>{
   const views=await Promise.all(ids.map(i=>talk(i,'poll',{code})))
   const {game:s,revision}=views[0]
   for(const v of views){assert.equal(v.revision,revision);assert.deepEqual(v.game,s)}
   return s
 }
 let s=await all()
 assert.equal(s.duelAt,Date.now())
 const early={code,turn:s.turn,epoch:s.epoch,key:0}
 assert.match((await talk(1,'cast',early)).error,/entrada/)
 t.mock.timers.tick(introMs)
 assert.ok(canAct(s,1))
 for(const i of [...s.order,FOE]){
   const before=s.bossHp
   const impacts=s.event
   if(i!==FOE){
     const cmd={code,turn:s.turn,epoch:s.epoch,key:0,pos:s.pos[i],id:'msg-'+i}
     const fail=await talk((i+1)%4,'cast',cmd)
     assert.match(fail.error,/sua vez/)
     const pressed=await Promise.all([talk(i,'cast',cmd),talk(i,'cast',cmd)])
     assert.deepEqual(pressed[0].game.action,pressed[1].game.action)
     s=await all()
   }
   const a=s.action
   assert.equal(a.actor,i)
   assert.equal(s.bossHp,before)
   assert.ok(a.start>=Date.now())
   t.mock.timers.setTime(a.impact-1)
   assert.equal((await all()).event,impacts)
   t.mock.timers.setTime(a.impact)
   s=await all()
   assert.equal(s.event,impacts+1)
   if(i===FOE)assert.equal(s.strikes,1)
   else assert.equal(s.players[i].uses,1)
   assert.ok(s.action.applied)
   assert.ok(!ids.some(j=>canAct(s,j)))
   t.mock.timers.setTime(a.until)
   s=await all()
 }
 assert.ok(canAct(s,1));assert.equal(s.turn,2)
 assert.equal(s.event,6)
 // Let all three clients race on both edges of the second life. A reconnect
 // at the impact must see the same HP without triggering another revival.
 let rises=0,retaliations=0,phases=0
 while(s.phase==='fight'&&phases++<80){
   if(!s.action){
     const i=s.active
     const choice={code,turn:s.turn,epoch:s.epoch,key:suggest(s,i),pos:safeSpot(s,i)}
     s=(await talk(i,'cast',choice)).game
   }
   const a=s.action
   t.mock.timers.setTime(a.impact)
   s=await all()
   if(a.kind==='form'){
     rises++
     assert.ok(s.awakened)
     assert.equal(s.bossHp,Math.round(s.maxBoss/2))
     const resume=await talk(2,'join',{code,seat:2})
     assert.deepEqual(resume.game,s)
     assert.equal(s.events.filter(e=>e.type==='revive').length,1)
   }
   if(a.echo){
     retaliations++
     assert.equal(s.events.at(-1).counter,true)
   }
   t.mock.timers.setTime(a.until)
   s=await all()
 }
 assert.equal(rises,1)
 assert.ok(retaliations>0)
 assert.equal(s.phase,'reward')
 assert.equal(s.completed,1)
})
