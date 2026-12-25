import test from 'node:test'
import assert from 'node:assert/strict'
import {heroes,ids,FOE,activeIds} from '../src/content.js'
import {heroArcs,exclusiveScenes,scenesForLevel,heroScenesFor,partyEpilogue} from '../src/arcs.js'
import {dialogue,designFor,crystalPos} from '../src/cities.js'
import {newGame,pilot,beginLevel,step,stats,advanceCombat,heroic,version} from '../src/game.js'
import {challenge} from '../src/questions.js'
import {journey} from '../tools/branches.mjs'
import {itinerary} from '../tools/routes.mjs'
import {rooms} from '../worker/rooms.js'
import {openDB} from '../tools/database.mjs'

const allFormations=[
 [0],[1],[2],[3],
 [0,1],[0,2],[0,3],[1,2],[1,3],[2,3],
 [0,1,2],[0,1,3],[0,2,3],[1,2,3],
 [0,1,2,3]
]

test('Lucas Noronha: atributos, 5 poderes, foco crítico +65% do D20 e Armadura Poliedro',()=>{
 const h=heroes[3]
 assert.equal(h.name,'Lucas Noronha')
 assert.equal(h.job,'Guerreiro Nerd')
 assert.equal(h.item,'Lâmina D20')
 assert.equal(h.set,'Poliedro')
 assert.equal(h.skills.length,5)

 const s=newGame(777,3)
 s.players=[null,null,null,pilot(3)]
 s.level=10;s.completed=9
 beginLevel(s)
 assert.deepEqual(activeIds(s),[3])
 assert.equal(stats(s,3).gear,false)
 s.completed=10
 assert.equal(stats(s,3).gear,true)

 step(s,3,{type:'answer',epoch:s.epoch,pos:crystalPos(s,3),choice:challenge(s,3).correct},0)
 assert.equal(s.phase,'fight')

 // Mede dano base sem foco e depois com Rolagem Crítica (focus=1 => +65%).
 const baseGame=structuredClone(s)
 step(baseGame,3,{type:'cast',epoch:baseGame.epoch,turn:baseGame.turn,key:0},10000)
 advanceCombat(baseGame,baseGame.action.impact)
 const baseHit=baseGame.maxBoss-baseGame.bossHp

 step(s,3,{type:'cast',epoch:s.epoch,turn:s.turn,key:1},10000)
 advanceCombat(s,s.action.impact)
 assert.equal(s.focus[3],1)
 assert.equal(s.shield,16)
 advanceCombat(s,s.action.until)
 // Avança o turno do chefe (FOE = 4) até voltar a Lucas Noronha.
 assert.equal(s.action.actor,FOE)
 advanceCombat(s,s.action.until)

 const beforeFocusHit=s.bossHp
 step(s,3,{type:'cast',epoch:s.epoch,turn:s.turn,key:0},30000)
 advanceCombat(s,s.action.impact)
 const boostedHit=beforeFocusHit-s.bossHp
 assert.equal(s.focus[3],0)
 assert.equal(boostedHit,Math.round(baseHit*1.65))
})

test('Todas as 15 combinações de 1, 2, 3 e 4 heróis concluem as 30 fases com cenas exclusivas corretas',()=>{
 assert.equal(heroArcs.length,4)
 for(const i of ids){
  const own=exclusiveScenes.filter(sc=>!sc.combo&&sc.heroes.includes(i))
  assert.ok(own.length>=2,`herói ${i} deve ter ao menos 2 cenas exclusivas`)
 }

 for(const people of allFormations){
  const r=journey({people,cap:people[0],bits:people.reduce((a,b)=>a+(1<<b),0)%64,shopping:true})
  assert.ok(r.won,`formação ${people} deve vencer as 30 fases`)
  const {s}=r
  assert.equal(s.completed,30)
  assert.deepEqual(activeIds(s),people)
  assert.equal(s.players.filter(Boolean).length,people.length)
  assert.ok(!s.players.some(p=>p?.bot),'nenhum bot deve acompanhar a equipe')

  // Cada herói na formação disparou ao menos 2 cenas exclusivas próprias; heróis ausentes dispararam 0.
  for(const i of ids){
   const ownIds=exclusiveScenes.filter(sc=>!sc.combo&&sc.heroes.includes(i)).map(sc=>sc.id)
   const triggered=ownIds.filter(id=>s.scenes.includes(id))
   if(people.includes(i)){
    assert.ok(triggered.length>=2,`herói ${i} em ${people} disparou ${triggered}`)
    assert.ok(heroScenesFor(s,i).filter(sc=>sc.seen).length>=2)
   }else{
    assert.deepEqual(triggered,[],`herói ausente ${i} não pode disparar cena em ${people}`)
   }
  }

  // Encontros combinados só disparam quando todos os integrantes exigidos estão na partida.
  for(const sc of exclusiveScenes.filter(x=>x.combo)){
   const present=sc.heroes.every(i=>people.includes(i))
   assert.equal(s.scenes.includes(sc.id),present,`${sc.id} para formação ${people}`)
  }

  const epilogue=partyEpilogue(s)
  assert.ok(epilogue.length>25)
  for(const i of people)assert.ok(epilogue.includes(heroes[i].name.split(' ').at(-1))||epilogue.includes(heroes[i].name.split(' ')[0]))
 }
})

test('Particularidade de Tainá na feira de Aurélia (Fase 2) só serve cacau a Noronha quando ele está em campo',()=>{
 const findTaina=s=>designFor(s).spots.findIndex(p=>p.name==='Tainá')

 const withNoronha=newGame(42,3)
 withNoronha.players=[pilot(0),null,null,pilot(3)]
 withNoronha.level=2;withNoronha.completed=1;beginLevel(withNoronha)
 const k1=findTaina(withNoronha)
 assert.equal(k1,7)
 assert.match(dialogue(withNoronha,k1)[0],/Tainá serve cacau quente a Noronha/)
 assert.ok(scenesForLevel(withNoronha).some(sc=>sc.id==='noronha-cacau'))

 const withoutNoronha=newGame(42,0)
 withoutNoronha.players=[pilot(0),pilot(1),null,null]
 withoutNoronha.level=2;withoutNoronha.completed=1;beginLevel(withoutNoronha)
 const k2=findTaina(withoutNoronha)
 assert.doesNotMatch(dialogue(withoutNoronha,k2)[0],/Tainá serve cacau quente a Noronha/)
 assert.ok(!scenesForLevel(withoutNoronha).some(sc=>sc.id==='noronha-cacau'))
})

test('Salas online iniciam e jogam com 1, 2, 3 ou 4 aparelhos conectados sem preencher bots',async()=>{
 for(const seats of [[3],[0,3],[0,1,3],[0,1,2,3]]){
  const db=openDB()
  const call=async(id,type,extra={})=>{
   const req=new Request('https://local.test/api/room',{
    method:'POST',
    headers:{'content-type':'application/json'},
    body:JSON.stringify({ticket:String(id+10).repeat(24),type,...extra})
   })
   return (await rooms(req,db)).json()
  }
  const host=seats[0]
  const created=await call(host,'create',{seat:host})
  const {code}=created
  for(const seat of seats.slice(1)){
   const joined=await call(seat,'join',{code,seat})
   assert.equal(joined.i,seat)
  }
  const started=await call(host,'start',{code})
  assert.equal(started.game.phase,'walk')
  assert.deepEqual(activeIds(started.game),seats)
  assert.ok(!started.game.players.some(p=>p?.bot))

  // Vaga não participante na partida iniciada não pode ser invadida no meio da aventura.
  const absent=ids.find(i=>!seats.includes(i))
  if(absent!==undefined){
   const blockedJoin=await call(99,'join',{code,seat:absent})
   assert.ok(blockedJoin.error)
  }

  let game=started.game
  for(const [k,task] of itinerary(game).entries()){
   const who=seats[k%seats.length]
   game=(await call(who,'explore',{code,epoch:game.epoch,...task})).game
  }
  for(const who of seats){
   game=(await call(who,'answer',{code,epoch:game.epoch,pos:crystalPos(game,who),choice:challenge(game,who).correct})).game
  }
  assert.equal(game.phase,'fight')
  assert.deepEqual(game.order.slice().sort((a,b)=>a-b),seats)
 }
})

test('Migração de save antigo de 3 vagas (v5) preserva progresso, converte actor=3 para FOE e mantém 4º slot inativo',()=>{
 const legacy=newGame(99,1)
 legacy.journey=5
 legacy.phase='fight'
 legacy.level=4;legacy.completed=3
 legacy.players=[pilot(0),pilot(1),pilot(2)]
 legacy.hp=[150,140,120];legacy.mp=[40,35,60]
 legacy.pos=[[-2,3],[0,3],[2,3]];legacy.ready=[false,false,false]
 legacy.solved=[true,true,true];legacy.tries=[[],[],[]];legacy.shards=[false,false,false]
 legacy.cooldown=[0,0,0];legacy.used=[0,null,null];legacy.votes=[null,null,null]
 legacy.active=3
 legacy.action={id:1,actor:3,kind:'boss',key:3,start:100,wind:500,impact:900,until:1200}
 delete legacy.focus;delete legacy.scenes

 heroic(legacy)
 assert.equal(legacy.journey,version)
 assert.equal(legacy.players.length,4)
 assert.equal(legacy.players[3],null)
 assert.deepEqual(activeIds(legacy),[0,1,2])
 assert.equal(legacy.active,FOE)
 assert.equal(legacy.action.actor,FOE)
 assert.equal(legacy.focus.length,4)
 assert.ok(Array.isArray(legacy.scenes))
})
