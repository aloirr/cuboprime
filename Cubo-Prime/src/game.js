import {member} from './party.js'
import {scenesForLevel} from './arcs.js'
import {forks,crossroads,decision,encounter,extraTraining,fightRule,isBeyond,lastLevel,modelOf,regionOf,sealCounts,outcome} from './saga.js'
import {activeIds,FOE,ids,rewards,shop,spawns} from './content.js'
import {town,crystalPos,spawn,investigating,limitPoint,blocked,designFor,newQuest,reach,investigate} from './cities.js'
import {aliveAgain,counterReady,restoredLife} from './forms.js'
import {introLeft} from './encounter.js'
import {timing} from './magic.js'
import {challenge} from './questions.js'

export const version=6
export class RuleError extends Error{}
export function check(cond,msg='Essa ação não está disponível.'){if(!cond)throw new RuleError(msg)}
export const valid=i=>ids.includes(i)
export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
export const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
export function pilot(i,diff=i===2?0:1,bot=false){
 check(valid(i)&&[0,1,2].includes(diff),'Escolha o herói e o nível.')
 return {diff,bot,score:0,coins:3,perks:[0,0,0,0],right:0,support:0,damage:0,guarded:0,combos:0,uses:0,discoveries:0}
}
export function newGame(seed=42,captain=1){
 return {journey:version,seed:seed>>>0,game:'cubo',path:[],checkpoints:[],votes:ids.map(()=>null),unlocked:[],scenes:[],captain,phase:'lobby',level:1,players:ids.map(()=>null),completed:0,blessing:false,epoch:0,turn:0,event:0,events:[]}
}
export const gearReady=(s,i)=>s.completed>=7+rewards.findIndex(r=>r.i===i)
const recarga=stamina=>Math.max(.85,3.5-.5*stamina)
export function stats(s,i){
 let p=s.players[i],perks=p?p.perks:[0,0,0,0],h=member(s,i),b=Math.floor(Math.min(6,s.completed)/2)
 const gear=gearReady(s,i),[life,lore,freedom]=sealCounts(s.path),training=extraTraining(s.completed)
 const stamina=1+b+perks[3]*.5
 return {hp:h.hp+life*12+training*10+20*b+perks[0]*15+(gear?40:0)+(s.blessing?25:0),
   mp:h.mp+lore*8+training*4+10*b+perks[1]*10+(gear?20:0),
   attack:h.attack+freedom*2+training*2+4*b+3*perks[2]+(gear?9:0),
   def:h.def+Math.floor(training/2)+3*b+(gear?5:0),
   speed:h.speed+.5*b,gear,stamina,delay:recarga(stamina),
   skills:2+Math.ceil(Math.min(6,s.completed)/2)}
}
export function rank(s){
 return ids.filter(i=>s.players[i]&&!s.players[i].bot).map(i=>({i,score:s.players[i].score})).sort((a,b)=>b.score-a.score).map((v,j,a)=>({...v,rank:1+a.findIndex(z=>z.score===v.score)}))
}
function price(s,i,k){return shop[k].cost+s.players[i].perks[k]*3}
export function offer(s,i,k){
 const perk=s.players[i].perks[k],cost=price(s,i,k)
 const st=stats(s,i),gain=Math.round((st.delay-recarga(st.stamina+.5))*100)/100
 const max=k===3?perk>=4||gain<=0:perk>=4+Math.floor(s.completed/10)*2
 const info=k!==3?shop[k].info:max?'Recarga no limite':'Recarga −'+String(gain).replace('.',',')+' s'
 return {cost,max,info}
}
const intensity=s=>isBeyond(s.level)?9.25+(s.level-10)*.385:s.level
const newMerit=()=>ids.map(()=>({casts:0,safe:0,useful:0}))
function announce(s,e){s.events.push({...e,id:++s.event});if(s.events.length>15)s.events.shift()}
const redLife=(s,i)=>Math.round(stats(s,i).hp*.3)
export function critical(s,i){return Boolean(s.players[i])&&s.hp[i]<=redLife(s,i)}
function setPhase(s,phase){s.phase=phase;s.epoch++}
export function beginLevel(s,retry=false){
 if(retry){
   restoreParty(s,s.save)
 }else{s.save=structuredClone(s.players)}
 s.attempt=retry?s.attempt+1:0
 s.journey=version;s.quest=regionOf(s)?(retry&&s.quest?.done?s.quest:newQuest(retry)):null;s.strikes=0;s.active=null;s.action=null
 setPhase(s,'walk');delete s.duelAt
 s.turn=0
 s.events=[]
 const team=activeIds(s),m=Math.max(1,team.length)
 s.scenes??=[]
 for(const sc of scenesForLevel(s)){
   if(!s.scenes.includes(sc.id))s.scenes.push(sc.id)
   if(!retry)announce(s,{type:'scene',id:sc.id,title:sc.title})
 }
 s.hp=ids.map(i=>s.players[i]?stats(s,i).hp:0)
 s.mp=ids.map(i=>s.players[i]?stats(s,i).mp:0)
 s.pos=ids.map(i=>retry&&town(s)?[[-4.2,-16],[-1.4,-16],[1.4,-16],[4.2,-16]][i]:spawn(s,i))
 s.tries=ids.map(()=>[])
 s.solved=ids.map(()=>false)
 s.ready=ids.map(()=>false)
 s.used=ids.map(()=>null)
 s.cooldown=ids.map(()=>0)
 s.rage=0
 s.focus=ids.map(()=>0)
 s.stageCoins=ids.map(()=>0)
 s.hazard=[];s.adds=[];s.shield=0;s.finalWave=false;s.awakened=false;s.rushAt=null
 s.merit=newMerit();s.basics=ids.map(()=>false)
 s.veil=false
 const boss=encounter(s)
 const bossScale=[.25,.56,1,1.05][m-1],addScale=[.42,.68,1,1.05][m-1]
 s.maxBoss=Math.round(boss.hp*bossScale*(1-Math.min(s.attempt,4)*.07))
 s.bossHp=s.maxBoss
 s.shards=ids.map(()=>false)
 s.addHp=Math.max(10,Math.round((22+intensity(s)*5)*addScale))
 s.adds=[0,1].map(j=>boss.adds>j?s.addHp:0)
 auto(s,0)
}
function grant(s,i,n){
 s.players[i].coins+=n;s.stageCoins[i]+=n
}
function heal(s,i,n){if(!s.players[i])return 0;const before=s.hp[i];s.hp[i]=Math.min(stats(s,i).hp,s.hp[i]+n);return s.hp[i]-before}
function mana(s,i,n){if(!s.players[i])return;s.mp[i]=clamp(s.mp[i]+n,0,stats(s,i).mp)}
export function taken(s,i){return !s.players[i]||s.used[i]!==null||s.hp[i]<=0}
export const canAct=(s,i)=>s.phase==='fight'&&!s.action&&s.active===i&&!taken(s,i)
export const danger=(s,pos)=>s.hazard.some(c=>Math.hypot(pos[0]-c.x,pos[1]-c.z)<c.r)
function telegraph(s){
 const n=intensity(s),t=s.turn,rule=fightRule(s),team=activeIds(s),m=Math.max(1,team.length)
 const count=Math.min(m,s.finalWave?3:n>=5||t%3===0?2:1)
 const first=(s.seed+t+2*s.level+(s.strikes||0))%m
 s.hazard=[]
 for(let j=0;j<count;j++){
  const i=team[(first+j)%m]
  s.hazard.push({x:s.pos[i][0],z:s.pos[i][1],r:1.35+n*.064})
 }
 if(rule==='wave'||rule==='gust'||s.level===8){
   for(let j=-6;j<=6;j+=3)s.hazard.push({x:j,z:rule==='gust'?(t%3)*2.5-1.5:(t%4)*2-1.25,r:1.68,band:true})
 }
}
function inBattle(s,now){
 s.duelAt=now
 setPhase(s,'fight');s.turn=1;s.events=[];s.action=null;s.order=teamOrder(s)
 s.pos=ids.map(i=>[[-4.5,2.35],[-1.5,4.1],[1.5,4.1],[4.5,2.35]][i])
 telegraph(s)
}
function solve(s,i,slot,now){
 const q=challenge(s,i)
 if(s.solved[i])return
 check([0,1,2].includes(slot)&&!s.tries[i].includes(slot),'Já tentou essa resposta.')
 if(q.correct!==slot){s.tries[i].push(slot);return}
 s.solved[i]=true
 const score=[100,80,65][s.tries[i].length]
 s.players[i].score+=score
 if(!s.tries[i].length)s.players[i].right++
 grant(s,i,4-s.tries[i].length)
 if(activeIds(s).every(j=>s.solved[j]))inBattle(s,now)
}
function validatePower(s,i,k,now){
 const p=s.players[i],st=stats(s,i),skill=member(s,i).skills[k]
 check(!taken(s,i),'Aguardando o restante da equipe.')
 check(Number.isInteger(k)&&k>=0&&k<st.skills,'Poder indisponível.')
 check(skill.cost<=s.mp[i],'MP insuficiente. Use o poder básico para recuperar.')
 check(s.cooldown[i]<=now+110||p.bot,'Poder em recarga.')
}
function attacking(s,i,k,now){
 const p=s.players[i],st=stats(s,i),skill=member(s,i).skills[k],team=activeIds(s)
 s.cooldown[i]=now+Math.round(st.delay*1000)
 s.used[i]=k
 s.focus??=ids.map(()=>0)
 const oldHP=s.hp.slice(),oldMP=s.mp.slice(),charging=Boolean(skill.rage&&!s.rage||skill.focus&&!s.focus[i])
 const guards=s.adds.reduce((a,b)=>a+b,0)
 const lucky=s.solved[i]&&!s.tries[i].length
 const boost=1+(lucky?.12:0)+(s.completed>=9?.20:0)
 let dmg=st.attack*skill.mult*boost
 if(i===1&&s.rage>0&&!skill.rage){dmg*=2.4;s.rage--}
 if(skill.rage)s.rage=2
 if(s.focus[i]>0&&!skill.focus){dmg*=1.65;s.focus[i]--}
 if(skill.focus)s.focus[i]=skill.focus
 if(k===0){mana(s,i,14);if(s.basics)s.basics[i]=true}
 else mana(s,i,-skill.cost)
 let aided=0
 if(skill.healOne){
    const who=[...team].sort((a,b)=>s.hp[a]/stats(s,a).hp-s.hp[b]/stats(s,b).hp)[0]
    aided+=heal(s,who,skill.healOne)
 }
 if(skill.heal)team.forEach(j=>aided+=heal(s,j,skill.heal))
 if(skill.shield){s.shield+=skill.shield;aided+=skill.shield}
 if(skill.mana)team.forEach(j=>mana(s,j,skill.mana))
 if(skill.self)heal(s,i,skill.self)
 if(skill.area)s.adds=s.adds.map(n=>Math.max(0,n-Math.round(st.attack*skill.area*boost)))
 else{
   const j=s.adds.findIndex(n=>n>0)
   if(j!==-1)s.adds[j]=Math.max(0,s.adds[j]-Math.round(st.attack*.47))
 }
 const rule=fightRule(s)
 if(rule==='seal'&&!team.every(j=>s.shards[j])){s.shards[i]=true;dmg*=.69}
 if(rule==='nest'&&s.adds.some(Boolean))dmg*=.5
 if(rule==='veil'&&team.length===1&&k>0)s.veil=true
 if(rule==='veil'&&!s.veil)dmg*=.6
 const safe=!danger(s,s.pos[i])
 const hit=Math.min(s.bossHp,Math.max(1,Math.round(dmg)))
 p.damage+=hit;p.support+=aided;p.uses++
 const merit=s.merit[i],cleared=guards-s.adds.reduce((a,b)=>a+b,0)
 merit.casts++
 if(safe)merit.safe++
 // A useful recharge, actual healing and hits on minions all count. A
 // finishing blow is never worth less because the target had only 1 HP left.
 const recovered=team.reduce((sum,j)=>sum+Math.max(0,s.mp[j]-oldMP[j]),0)
 const contribution=(hit+cleared+aided)/st.attack + Math.min(1,recovered/14)
 merit.useful+=charging||s.bossHp===hit?1:Math.min(1,contribution/2)
 s.bossHp=Math.max(0,s.bossHp-hit)
 announce(s,{type:'skill',actor:i,spell:k,hit,aided,heals:s.hp.map((v,j)=>v-oldHP[j]),barrier:skill.shield||0,now})
}
function victory(s){
 s.completed=s.level
 if(s.level===lastLevel){
   s.blessing=true
   const end=outcome(s.path)
   if(!s.unlocked.includes(end))s.unlocked.push(end)
 }
 activeIds(s).forEach(i=>{
  // Score decision quality once per encounter. Extra turns cannot farm points.
  const merit=s.merit[i],used=Math.max(1,merit.casts)
  s.players[i].score+=60+Math.round((merit.safe*20+merit.useful*30)/used)
  grant(s,i,5+(s.level>6?3:0))
  s.ready[i]=s.players[i].bot
  s.hp[i]=Math.max(1,s.hp[i])
 })
 s.wonAt=Date.now();setPhase(s,s.level===lastLevel?'end':'reward')
}
function combo(s,now){
 const team=activeIds(s)
 const all=team.length>=2&&team.every(i=>s.used[i]!==null),triple=all&&team.filter(i=>s.used[i]>0).length>=2
 if(triple){
   const n=Math.min(s.bossHp,Math.round(18+4*intensity(s)))
   if(fightRule(s)==='veil')s.veil=true
   s.bossHp=Math.max(0,s.bossHp-n)
   team.forEach(i=>{s.players[i].combos++})
   announce(s,{type:'combo',hit:n,now})
 }
}
// An echo lands after two heroes have acted. It only affects participants who
// already had a chance to move. It never consumes a turn or triggers passives.
function counter(s,now){
 const harm=ids.map(i=>{
   if(!s.hp[i]||s.used[i]===null||s.shield>0)return 0
   const amount=(danger(s,s.pos[i])?10:4)+intensity(s)*.59
   const hit=Math.min(s.hp[i]-1,Math.round(amount*(1-.11*Math.min(s.attempt,4))))
   s.hp[i]-=hit
   return hit
 })
 announce(s,{type:'enemy',harm,now,counter:true})
}
function transform(s,now){
 const team=activeIds(s),echoAt=team.length>=3?2:1
 s.awakened=true;s.bossHp=restoredLife(s)
 s.rushAt=team.length<2?null:s.turn+Number(team.filter(i=>s.used[i]!==null).length>=echoAt)
 if(fightRule(s)==='last')s.finalWave=true
 announce(s,{type:'revive',amount:s.bossHp,now})
}
function round(s,now){
 s.strikes=(s.strikes||0)+1
 const n=intensity(s),t=s.turn,rule=fightRule(s),team=activeIds(s),m=Math.max(1,team.length)
 if(rule==='last'&&!s.finalWave&&s.bossHp<s.maxBoss*.5){
   s.finalWave=true;s.adds=[s.addHp,s.addHp]
 }else if(rule==='call'&&t%2===0){
   const dead=s.adds.indexOf(0)
   if(dead>=0)s.adds[dead]=s.addHp
 }
 const harmScale=m===1?.52:m===2?.78:1,capTurn=m===1?14:m===2?11:8
 const harm=ids.map(i=>{
   if(!s.hp[i])return 0
   const x=danger(s,s.pos[i])
   if(rule==='drain'&&x)mana(s,i,-8)
   const base=(18.5+1.97*n+(s.finalWave?6:0)+s.adds.filter(Boolean).length*3+Math.max(0,t-capTurn)*(isBeyond(s.level)?1.47:2.3))*harmScale
   const raw=base*(s.awakened?1.13:1)+(x?16+n*1.6:0)-(stats(s,i).def*.72)-s.shield
   const dmg=Math.min(s.hp[i],Math.max(0,Math.round(raw*(1-.11*Math.min(s.attempt,4)))))
   if(!x)s.players[i].guarded++
   s.hp[i]=Math.max(0,s.hp[i]-dmg)
   if(m===1&&!x&&s.hp[i]>0)heal(s,i,4)
   if(s.completed>=7&&s.hp[i]>0)heal(s,i,7)
   if(s.completed>=8)mana(s,i,6)
   return dmg
 })
 announce(s,{type:'enemy',harm,now})
 if(!s.hp.some(Boolean))return
 // A fallen hero returns next round with help from the rest of the team.
 team.forEach(i=>{
   if(s.hp[i]<=0){s.hp[i]=redLife(s,i);s.mp[i]=Math.max(14,s.mp[i])}
 })
 s.turn++;s.used=ids.map(()=>null);s.shield=0
 telegraph(s)
}
export function suggest(s,i){
 const avail=k=>stats(s,i).skills>k&&member(s,i).skills[k].cost<=s.mp[i]
 const team=activeIds(s),hurt=team.some(j=>s.hp[j]<stats(s,j).hp*.72)
 if(i===0&&hurt)return avail(3)?3:avail(1)?1:0
 if(i===1&&!s.rage&&avail(1)&&s.bossHp>175)return 1
 if(i===2&&s.adds.some(Boolean))return avail(4)?4:avail(3)?3:avail(1)?1:0
 if(i===3&&s.hp[3]<stats(s,3).hp*.62&&avail(3))return 3
 if(i===3&&!s.focus?.[3]&&avail(1)&&s.bossHp>180)return 1
 if(i===3&&s.adds.some(Boolean)&&avail(2))return 2
 for(const k of (i===1?[4,3,2]:i===0?[4,2]:[4,2,3,1]))if(avail(k))return k
 return 0
}
function auto(s,now){
 const team=activeIds(s),bots=team.filter(i=>s.players[i]?.bot)
 if(!team.length||bots.length===team.length)return
 if(s.phase==='walk'){
   if(investigating(s))return
   bots.forEach(i=>{
     if(!s.solved[i]){s.pos[i]=crystalPos(s,i);solve(s,i,challenge(s,i).correct,now)}
   })
 }
 if(s.phase==='fight'&&!s.action){
   nextActor(s,now)
 }else if(s.phase==='reward'||s.phase==='lost'||s.phase==='end'){
   bots.forEach(i=>s.ready[i]=true)
 }
}
export function safeSpot(s,i){
 const [x,z]=s.pos[i]
 for(const r of [2.55,4.9,7.5])for(let j=0;j<16;j++){
  const a=j*Math.PI/8+i*1.3
  const p=[clamp(x+Math.sin(a)*r,-6.1,6.1),clamp(z+Math.cos(a)*r,-3.3,6.7)]
  if(!danger(s,p))return p
 }
 return [-4.5+i*3,6]
}
function move(s,i,pos){
 check(Array.isArray(pos)&&pos.length===2&&pos.every(Number.isFinite))
 const pt=limitPoint(s,pos).map(a=>Math.round(a*100)/100)
 check(!blocked(town(s),...pt),'Contorne o obstáculo.')
 s.pos[i]=pt
}
// Only the character sheets and the original blessing are needed to return to
// a fork. Seats, the room clock and discovered endings always stay current.
function openFork(s){
 s.votes=ids.map(()=>null)
 s.checkpoints[s.path.length]={party:structuredClone(s.players),blessing:s.blessing}
 setPhase(s,'choice')
}
function restoreParty(s,party){
 const live=s.players
 s.players=structuredClone(party)
 while(s.players.length<ids.length)s.players.push(null)
 ids.forEach(i=>{if(s.players[i]&&live[i]){s.players[i].bot=live[i].bot;s.players[i].diff=live[i].diff}})
}
export function refresh(s,now=Date.now()){
 if(s.phase==='lobby')return
 auto(s,now)
 if(s.phase==='choice'){
   const winner=decision(s)
   if(winner===null)return
   s.path.push(crossroads(s.level).options[winner].seal)
   s.votes=ids.map(()=>null)
   s.level++
   beginLevel(s)
   return
 }
 const team=activeIds(s)
 if(s.phase==='reward'&&team.length&&team.every(i=>s.ready[i])){
  if(crossroads(s.level)){
    openFork(s)
    return
  }
  s.level++
  if(s.level===7){setPhase(s,'portal');s.pos=ids.map(i=>spawns(i));s.events=[];s.ready=ids.map(i=>!s.players[i]||s.players[i].bot)}
  else beginLevel(s)
 }
 if(s.phase==='portal'&&team.length&&team.every(i=>s.ready[i]||s.players[i].bot))beginLevel(s)
}
export function step(s,i,m,now=Date.now()){
 check(valid(i)&&s.players[i])
 const p=s.players[i],type=m.type
 if(type==='start'){
   check(s.phase==='lobby'&&s.captain===i,'Só quem criou a sala pode iniciar.')
   if(m.allies===true)ids.forEach(j=>{if(!s.players[j])s.players[j]=pilot(j,undefined,true)})
   check(activeIds(s).length>=1,'Escolha pelo menos um herói.')
   beginLevel(s);return
 }
 check(m.epoch===s.epoch,'A fase mudou. Tente de novo.')
 if(type==='move'||type==='cast')check(!introLeft(s,now),'Aguarde a entrada do chefe.')
 if(type==='move'){
   check(['walk','fight','portal'].includes(s.phase))
   check(s.phase!=='fight'||(s.turn===m.turn&&canAct(s,i)))
   move(s,i,m.pos);return
 }
 if(type==='explore'){
   check(investigating(s),'A investigação já terminou.')
   const p=Number.isInteger(m.index)&&designFor(s).spots[m.index]
   check(p,'Lugar inválido.')
   if(m.pos)move(s,i,m.pos)
   check(dist(s.pos[i],p.pos)<=reach+.05,'Chegue mais perto.')
   const q=s.quest,count=q.found.length+q.basket.length,wasSeen=q.seen.includes(m.index)
   const error=investigate(s,m.index,m.choice)
   check(!error,error)
   if(q.done||count<q.found.length+q.basket.length||s.level===1&&!wasSeen&&p.witness){
     q.credit??=[]
     if(!q.credit.includes(i)){
       q.credit.push(i)
       const finder=s.players[i]
       finder.score+=6;finder.discoveries=(finder.discoveries||0)+1
       // A retry keeps a solved investigation. Retain its points once too.
       if(s.save?.[i])Object.assign(s.save[i],{score:finder.score,discoveries:finder.discoveries})
     }
   }
   if(q.done)auto(s,now)
   return
 }
 if(type==='answer'){
   check(!investigating(s),'Resolva o mistério da cidade primeiro.')
   check(s.phase==='walk'&&!s.solved[i])
   if(m.pos)move(s,i,m.pos)
   check(dist(s.pos[i],crystalPos(s,i))<=2.1,'Aproxime-se do seu cristal.')
   solve(s,i,m.choice,now);if(s.phase==='fight')nextActor(s,now);return
 }
 if(type==='cast'){
   check(s.phase==='fight'&&s.turn===m.turn,'A rodada mudou.')
   check(canAct(s,i),'Aguarde a sua vez.')
   validatePower(s,i,m.key,now)
   if(m.pos)move(s,i,m.pos)
   startCast(s,i,m.key,now);return
 }
 if(type==='buy'){
   check(s.phase==='reward'&&!s.ready[i]&&[0,1,2,3].includes(m.key))
   const {cost,max}=offer(s,i,m.key)
   check(p.coins>=cost,'Créditos insuficientes.')
   check(!max,'Nível máximo.')
   p.coins-=cost;p.perks[m.key]++;return
 }
 if(type==='vote'){
   check(s.phase==='choice'&&crossroads(s.level)&&!p.bot,'A votação terminou.')
   check(m.key===0||m.key===1,'Escolha uma das duas rotas.')
   check(s.votes[i]===null,'Seu voto já foi registrado.')
   s.votes[i]=m.key;refresh(s,now);return
 }
 if(type==='ready'){
   check(['portal','reward'].includes(s.phase))
   if(s.phase==='portal'){
      if(m.pos)move(s,i,m.pos)
      check(dist(s.pos[i],[0,-4])<2.9,'Entre no portal.')
   }
   s.ready[i]=true;refresh(s,now);return
 }
 if(type==='retry'){check(s.phase==='lost');beginLevel(s,true);return}
 if(type==='revisit'){
   const j=m.key
   check(s.phase==='end'&&i===s.captain,'Só o líder pode voltar a uma escolha depois do final.')
   check(Number.isInteger(j)&&j>=0&&j<s.path.length&&s.checkpoints[j])
   const point=s.checkpoints[j]
   restoreParty(s,point.party)
   s.level=s.completed=forks[j].after
   s.blessing=point.blessing
   s.path.length=j
   s.checkpoints.length=j
   s.events=[];s.action=null;s.turn=0;s.ready=ids.map(()=>true)
   s.hp=ids.map(k=>s.players[k]?stats(s,k).hp:0)
   s.mp=ids.map(k=>s.players[k]?stats(s,k).mp:0)
   openFork(s)
   return
 }
 if(type==='again'){
   check(s.phase==='end'&&i===s.captain)
   const players=s.players.map((old,j)=>old?pilot(j,old.diff,old.bot):null)
   const angel=m.angel===true
   if(angel)check(s.unlocked.includes(0),'Conclua Jardins do céu primeiro.')
   const next=newGame(s.seed+9923,i)
   if(angel&&m.takeSeat){
     check(players.filter(q=>q&&!q.bot).length===1)
     if(players[0])players[i].bot=true
     else{players[0]=pilot(0,players[i].diff,false);players[i]=null}
     players[0].bot=false
     next.captain=0
   }else if(angel&&!players[0]){
     players[0]=pilot(0,1,true)
   }
   next.angel=angel
   Object.assign(s,next,{players,unlocked:s.unlocked,scenes:[],blessing:true,epoch:s.epoch+1})
   beginLevel(s);return
 }
 throw new RuleError('Comando desconhecido.')
}


// Upgrade existing saves in place, keeping levels, coins, gear and score.
export function heroic(s,now=Date.now()){
 if(s.journey===version)return
 s.path??=[];s.checkpoints??=[];s.unlocked??=[];s.scenes??=[];s.votes??=ids.map(()=>null);s.merit??=newMerit();s.focus??=ids.map(()=>0)
 const pad=(arr,fn)=>{if(Array.isArray(arr))while(arr.length<ids.length)arr.push(fn(arr.length))}
 pad(s.players,()=>null)
 pad(s.votes,()=>null);pad(s.hp,()=>0);pad(s.mp,()=>0);pad(s.pos,i=>spawn(s,i))
 pad(s.tries,()=>[]);pad(s.solved,()=>false);pad(s.ready,()=>true);pad(s.used,()=>null)
 pad(s.cooldown,()=>0);pad(s.shards,()=>false);pad(s.stageCoins,()=>0);pad(s.basics,()=>false)
 pad(s.focus,()=>0);pad(s.merit,()=>({casts:0,safe:0,useful:0}))
 if((!s.journey||s.journey<6)&&!s.players[3]){
   if(s.active===3)s.active=FOE
   if(s.action?.actor===3)s.action.actor=FOE
   if(Array.isArray(s.action?.target))pad(s.action.target,i=>spawn(s,i))
 }
 for(const p of s.players)if(p)p.discoveries??=0
 // A completed ten-stage save can continue with its actual inventory, never a fabricated route.
 if(s.phase==='end'&&s.level===10){
   s.ready=s.players.map(p=>!p||p.bot)
   setPhase(s,'reward')
 }
 if(s.journey===4||s.journey===5){
   s.journey=version
   return
 }
 const classic=s.journey!==3
 if(classic){
   s.strikes=0
   if(['walk','fight'].includes(s.phase)){
    const hp=encounter(s).hp
    s.bossHp=Math.ceil(hp*(s.bossHp/s.maxBoss));s.maxBoss=hp

   }
 }
 if(town(s)){
   const finished=s.clues>=2||s.attempt>0||s.level%2===0||s.solved?.some((v,i)=>v&&s.players[i]&&!s.players[i].bot)
   s.quest=newQuest(Boolean(finished))
   s.pos=ids.map(i=>finished?[[-4.2,-16],[-1.4,-16],[1.4,-16],[4.2,-16]][i]:spawn(s,i))
   if(!finished&&s.clues===1){
     const d=designFor(s)
     const witness=s.level===1?d.spots.findIndex(p=>p.witness===1):s.level===3?d.wanted[0]:0
     s.quest.seen.push(witness)
     if(s.level===3)s.quest.found.push(witness)
     if(s.level===5)s.quest.found.push(d.spots[witness].index)
   }
 }
 if(s.phase==='fight'){for(const mark of s.hazard)if(mark.r===1.68)mark.band=true;s.order=teamOrder(s);s.action=null;s.cooldown=ids.map(()=>0);nextActor(s,now)}
 s.journey=version;delete s.clues;delete s.nextStrike
}

// Each participant can move and choose a spell on their own turn. No timeout on this decision.
function teamOrder(s){
 const team=activeIds(s),m=team.length
 if(!m)return []
 const people=team.filter(i=>!s.players[i].bot),pool=people.length?people:team
 // Everyone shares opening turns; the paladin acts before a mid-round counter when present.
 const lead=team.map((_,k)=>team[(s.level+k)%m]).find(i=>pool.includes(i))??team[s.level%m]
 const rest=team.filter(i=>i!==lead).sort((a,b)=>stats(s,b).speed-stats(s,a).speed)
 if(lead!==0&&s.level>1&&team.includes(0))return [lead,0,...rest.filter(i=>i!==0)]
 return [lead,...rest]
}
function startCast(s,actor,key,now,echo=false){
 const foe=actor===FOE
 const rapid=foe&&(!!s.awakened||fightRule(s)==='flare'&&s.turn%3===0)
 const t=timing(actor,key,foe?0:stats(s,actor).delay,rapid)
 // Once shown in full, repeat basic attacks still aim, charge and land on the room clock.
 if(!foe&&key===0&&s.basics?.[actor]){
   t.wind-=355;t.hit-=355;t.total-=355
 }
 s.active=actor
 s.action={actor,key,rapid,echo,enraged:foe&&s.finalWave,start:now,wind:t.wind,length:t.length,impact:now+t.hit,until:now+t.total,applied:false,
    recipients:foe?activeIds(s).filter(i=>s.hp[i]>0&&(!echo||s.used[i]!==null)):[],
    minions:!foe&&member(s,actor).skills[key].area?[0,1].filter(j=>s.adds[j]>0):[],
    id:[s.epoch,s.turn,echo?'echo':actor].join('.'),target:s.pos.map(p=>p.slice()),zones:echo?activeIds(s).filter(j=>s.used[j]!==null).map(j=>({x:s.pos[j][0],z:s.pos[j][1],r:1.241})):foe?s.hazard.map(p=>({...p})):[]}
}
function nextActor(s,now,afterForm=false){
 if(s.phase!=='fight'||s.action)return
 const i=s.order.find(j=>!taken(s,j))
 if(i===undefined&&s.bossHp&&!afterForm)combo(s,now)
 if(!s.bossHp){
   if(!s.awakened){s.active=FOE;s.action=aliveAgain(s,now)}
   else{s.active=null;victory(s)}
   return
 }
 const team=activeIds(s),echoAt=team.length>=3?2:1
 if(team.length>=2&&counterReady(s)&&team.filter(j=>s.used[j]!==null).length===echoAt){
   s.rushAt+=fightRule(s)==='pulse'?1:2
   startCast(s,FOE,modelOf(s)-1,now,true)
   return
 }
 if(i===undefined){startCast(s,FOE,modelOf(s)-1,now);return}
 s.active=i
 if(s.players[i].bot){
   if(danger(s,s.pos[i]))s.pos[i]=safeSpot(s,i)
   startCast(s,i,suggest(s,i),now+introLeft(s,now))
 }
}
// The same id travels to all viewers. A room revision commits the hit once.
// An app waking late can finish one cast but never fast-forward the team.
export function advanceCombat(s,now=Date.now()){
 const a=s.action
 if(s.phase!=='fight'||!a||now<a.impact)return false
 let change=false
 if(!a.applied){
   a.applied=true;change=true
   if(a.kind==='form')transform(s,now)
   else if(a.echo)counter(s,now)
   else if(a.actor===FOE)round(s,now)
   else attacking(s,a.actor,a.key,now)
 }
 if(now>=a.until||s.phase!=='fight'){
   s.action=null;change=true
   if(a.actor===FOE&&!s.hp.some(Boolean)){s.active=null;setPhase(s,'lost')}
   else nextActor(s,now,a.kind==='form')
 }
 return change
}
