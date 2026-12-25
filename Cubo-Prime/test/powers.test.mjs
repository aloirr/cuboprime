import test from 'node:test'
import assert from 'node:assert/strict'
import {heroes,ids,FOE,bosses} from '../src/content.js'
import {newGame,step,stats,pilot,beginLevel,advanceCombat,canAct,critical,RuleError} from '../src/game.js'
import {forms,transforming,restoredLife} from '../src/forms.js'
import {activeName,enemySpell,magic,threats,timing,shotTime} from '../src/magic.js'
import {challenge} from '../src/questions.js'
import {crystalPos} from '../src/cities.js'
function arena(level=10,captain=1){
 const s=newGame(482997,captain)
 s.level=level;s.completed=level-1
 s.players=ids.map(i=>pilot(i));beginLevel(s)
 if(s.quest)s.quest.done=true
 for(const i of ids)step(s,i,{type:'answer',epoch:s.epoch,choice:challenge(s,i).correct,pos:crystalPos(s,i)},0)
 return s
}
function cast(s,key,now=10000){
 step(s,s.active,{type:'cast',epoch:s.epoch,turn:s.turn,key},now)
 return s.action
}
function allHeroes(s,keys=ids.map(()=>0)){
 for(const i of s.order){
   assert.ok(canAct(s,i))
   advanceCombat(s,cast(s,keys[i]).until)
 }
}
test('20 conjurações únicas, gestos antes do impacto e custo debitado uma só vez',()=>{
 const names=new Set()
 for(const i of ids)for(const [key,sk] of heroes[i].skills.entries()){
  const s=arena(10,i),st=stats(s,i)
  // Isolate the selected spell before another hero can deal damage.
  s.active=i;s.order=[i,...ids.filter(j=>j!==i)]
  s.hp=s.hp.map(v=>v-58)
  const a=cast(s,key),t=timing(i,key,st.delay)
  assert.equal(activeName(s,heroes),sk.name)
  names.add(sk.name)
  assert.deepEqual(a.target,s.pos)
  assert.notEqual(a.target[i],s.pos[i])
  assert.equal(t.length,magic[i][key].duration*1000)
  assert.equal(shotTime(a,a.start+a.wind/2).charge,.5)
  assert.equal(shotTime(a,a.start+a.wind-1).release,0)
  assert.equal(shotTime(a,a.impact).hit,0)
  assert.ok(t.hit>t.wind&&t.hit<t.wind+t.length)
  assert.equal(advanceCombat(s,a.impact-1),false)
  assert.equal(s.mp[i],st.mp);assert.equal(s.bossHp,s.maxBoss)
  assert.ok(advanceCombat(s,a.impact))
  assert.equal(s.mp[i],Math.min(st.mp,st.mp-sk.cost+(sk.mana??0)))
  assert.equal(s.players[i].uses,1)
  assert.equal(s.bossHp,s.maxBoss-s.players[i].damage)
  if(sk.heal)assert.ok(s.hp.every((v,j)=>v===stats(s,j).hp-58+sk.heal))
  if(sk.self)assert.equal(s.hp[i],Math.min(st.hp,st.hp-58+sk.self))
  if(sk.shield)assert.equal(s.shield,sk.shield)
  if(sk.rage)assert.equal(s.rage,sk.rage)
  if(sk.focus)assert.equal(s.focus[i],sk.focus)
  if(sk.area)assert.ok(s.adds.every(v=>v<s.addHp))
  assert.ok(!advanceCombat(s,a.until-1))
  assert.ok(!canAct(s,s.order[1]))
  assert.ok(advanceCombat(s,a.until))
  assert.ok(canAct(s,s.order[1]))
  assert.equal(s.players[i].uses,1)
 }
 assert.equal(names.size,20)
})
test('cada chefe conjura na vez dele e mantém as áreas avisadas até o impacto',()=>{
 const names=new Set()
 for(let level=1;level<=10;level++){
   const s=arena(level),zones=structuredClone(s.hazard)
   const hp=s.hp.slice()
   const preview=enemySpell(s)
   allHeroes(s)
   const a=s.action
   assert.equal(a.actor,FOE);assert.equal(a.key,level-1)
   assert.equal(activeName(s,heroes),preview);assert.equal(preview,threats[a.key].name)
   names.add(preview)
   assert.deepEqual(a.zones,zones)
   advanceCombat(s,a.impact-1)
   assert.deepEqual(s.hp,hp)
   advanceCombat(s,a.impact)
   assert.equal(s.strikes,1)
   assert.ok(s.hp.some((v,i)=>hp[i]>v))
   assert.deepEqual(a.zones,zones)
   assert.equal(s.active,FOE)
   advanceCombat(s,a.until)
   assert.equal(s.strikes,1);assert.ok(canAct(s,s.order[0]))
 }
 assert.equal(names.size,10)
})
test('o nome não muda no meio do golpe quando Umbra entra no eclipse',()=>{
 const s=arena()
 s.bossHp=Math.round(s.maxBoss*.48)
 allHeroes(s)
 const a=s.action;advanceCombat(s,a.impact)
 assert.ok(s.finalWave)
 assert.equal(activeName(s,heroes),'Coroa do Vazio')
 advanceCombat(s,a.until)
 assert.equal(enemySpell(s),'Noite Eterna')
 assert.equal(s.hazard.filter(z=>!z.band).length,3)
})
test('um golpe decisivo encerra a animação antes da vitória ou da derrota',()=>{
 const winner=arena(1);winner.bossHp=1;winner.awakened=true
 const a=cast(winner,0)
 advanceCombat(winner,a.impact)
 assert.equal(winner.bossHp,0);assert.equal(winner.phase,'fight')
 advanceCombat(winner,a.until)
 assert.equal(winner.phase,'reward')
 const loser=arena(1);allHeroes(loser)
 loser.hp=[1,1,1,1]
 const b=loser.action
 advanceCombat(loser,b.impact)
 assert.equal(loser.phase,'fight')
 advanceCombat(loser,b.until)
 assert.equal(loser.phase,'lost')
})

test('cada chefe renasce uma vez com metade da vida, sem antecipar o prêmio nem pular uma jogada',()=>{
 assert.equal(forms.length,bosses.length)
 for(const key of ['name','power'])assert.equal(new Set(forms.map(f=>f[key])).size,bosses.length)
 for(const {level} of bosses)for(const captain of ids)for(const killer of ids){
   const s=arena(level,captain)
   const before=s.completed,coins=s.players.map(p=>p.coins)
   for(let j=0;j<killer;j++)advanceCombat(s,cast(s,0).until)
   s.bossHp=1
   const hit=cast(s,0)
   advanceCombat(s,hit.impact)
   assert.equal(s.phase,'fight');assert.equal(s.bossHp,0)
   advanceCombat(s,hit.until)
   assert.ok(transforming(s))
   const a=s.action
   assert.equal(activeName(s,heroes),forms[level-1].name)
   assert.equal(s.completed,before);assert.deepEqual(s.players.map(p=>p.coins),coins)
   for(const i of ids)for(const type of ['cast','move','ready']){
     assert.throws(()=>step(s,i,{type,key:0,pos:s.pos[i],epoch:s.epoch,turn:s.turn},a.start+1),RuleError)
   }
   assert.equal(advanceCombat(s,a.impact-1),false)
   assert.equal(s.awakened,false)
   assert.ok(advanceCombat(s,a.impact))
   assert.equal(s.awakened,true)
   assert.equal(s.bossHp,Math.round(s.maxBoss/2))
   assert.equal(s.events.at(-1).type,'revive')
   assert.equal(s.events.at(-1).amount,s.bossHp)
   assert.equal(advanceCombat(s,a.impact),false)
   const resume=JSON.parse(JSON.stringify(s))
   for(const copy of [s,resume]){
      advanceCombat(copy,a.until)
      assert.equal(enemySpell(copy),forms[level-1].power)
      if(killer<3)assert.ok(canAct(copy,copy.order[killer+1]))
      else{
         assert.equal(copy.action.actor,FOE)
         assert.equal(copy.action.rapid,true)
         advanceCombat(copy,copy.action.until)
         assert.ok(canAct(copy,copy.order[0]))
      }
      copy.bossHp=1
      advanceCombat(copy,cast(copy,0,40000).until)
      assert.equal(copy.phase,'reward')
      assert.equal(copy.completed,level)
      assert.equal(copy.events.filter(x=>x.type==='revive').length,1)
      assert.deepEqual(copy.players.map(p=>p.coins),coins.map(n=>n+(level>6?8:5)))
   }
   assert.deepEqual(s.players,resume.players)
 }
})

test('Equipe finaliza a primeira forma em conjunto e não volta a aplicar dano quando o chefe ressurge',()=>{
 const s=arena(4)
 for(const i of s.order.slice(0,3))advanceCombat(s,cast(s,1).until)
 const last=cast(s,0)
 advanceCombat(s,last.impact)
 s.bossHp=1
 advanceCombat(s,last.until)
 assert.ok(transforming(s));assert.equal(s.events.at(-1).type,'combo')
 advanceCombat(s,s.action.until)
 assert.equal(s.bossHp,restoredLife(s))
 assert.deepEqual(s.players.map(p=>p.combos),[1,1,1,1])
 assert.ok(s.action.rapid);assert.ok(!s.action.echo)
 assert.equal(s.action.actor,FOE)
})
test('a segunda forma é mais forte, conjura mais depressa e intercala o contra-ataque',()=>{
 for(const {level} of bosses){
   const s=arena(level)
   s.awakened=true;s.rushAt=1
   for(let turn=1;turn<=3;turn++){
     assert.equal(s.turn,turn)
     for(const i of s.order.slice(0,2))advanceCombat(s,cast(s,0,turn*30000).until)
     if(turn!==2){
       const a=s.action,t=timing(FOE,a.key)
       assert.ok(a.echo&&a.rapid);assert.equal(a.zones.length,2)
       assert.ok(a.until-a.start<t.total&&a.impact-a.start<t.hit&&a.wind<t.wind)
       const before=s.hp.slice(),i=s.order[2]
       if(turn===3)s.shield=30
       advanceCombat(s,a.impact)
       assert.equal(s.hp[i],before[i])
       if(turn===3)assert.deepEqual(s.hp,before)
       else assert.ok(s.hp.some((hp,j)=>hp<before[j]))
       assert.equal(s.strikes,turn-1)
       advanceCombat(s,a.until)
     }
     assert.equal(s.action,null);assert.ok(canAct(s,s.order[2]))
     advanceCombat(s,cast(s,0,turn*30000+15000).until)
     assert.ok(canAct(s,s.order[3]))
     advanceCombat(s,cast(s,0,turn*30000+20000).until)
     assert.ok(s.action.rapid&&!s.action.echo)
     if(turn===1){
       const base=structuredClone(s)
       base.awakened=false
       advanceCombat(base,base.action.until)
       advanceCombat(s,s.action.until)
       assert.ok(s.events.at(-1).harm.every((v,j)=>v>base.events.at(-1).harm[j]))
     }else advanceCombat(s,s.action.until)
     assert.equal(s.strikes,turn)
   }
 }
})
test('o estado ferido acompanha a vida máxima individual e cessa com a cura',()=>{
 for(const {level} of bosses){
  const s=arena(level,0)
  s.active=0;s.order=ids.slice()
  for(const i of ids){
    s.hp[i]=Math.round(stats(s,i).hp*.3)+1
    assert.equal(critical(s,i),false)
    s.hp[i]--;assert.equal(critical(s,i),true)
  }
  const a=cast(s,1)
  advanceCombat(s,a.impact)
  assert.ok(ids.every(i=>!critical(s,i)))
 }
})
test('na nova tentativa, a segunda vida usa a vida máxima ajustada da fase',()=>{
 const s=arena(9)
 s.awakened=true;s.rushAt=2;s.phase='lost'
 step(s,1,{type:'retry',epoch:s.epoch})
 assert.equal(s.awakened,false);assert.equal(s.rushAt,null)
 assert.equal(s.attempt,1)
 for(const i of ids)step(s,i,{type:'answer',epoch:s.epoch,choice:challenge(s,i).correct,pos:crystalPos(s,i)},0)
 s.bossHp=1
 advanceCombat(s,cast(s,0).until)
 advanceCombat(s,s.action.impact)
 assert.equal(s.bossHp,Math.round(s.maxBoss/2))
 assert.ok(s.bossHp<bosses[8].hp/2)
})

test('O alcance da magia e os números seguem os alvos do turno',()=>{
 const s=arena(10)
 allHeroes(s)
 const a=s.action
 assert.equal(a.actor,FOE)
 assert.deepEqual(a.recipients,ids)
 const before=s.hp.slice()
 const near=shotTime(a,a.impact-45)
 assert.ok(near.release>=(a.impact-a.start-a.wind)/a.length)
 assert.ok(near.hit<0)
 assert.equal(advanceCombat(s,a.impact-1),false)
 assert.deepEqual(s.hp,before)
 advanceCombat(s,a.impact)
 const harm=s.events.at(-1).harm
 assert.ok(harm.every((n,j)=>n>0&&n<=before[j]))
 assert.equal(shotTime(a,a.impact-120).hit,0)
 const other=arena(10)
 other.active=0;other.order=[0,1,2,3]
 const wave=cast(other,3)
 assert.deepEqual(wave.minions,[0,1])
})
