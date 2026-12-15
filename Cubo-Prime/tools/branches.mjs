// Real rules, synthetic players. No network or saved games. Run from the project root.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {newGame,pilot,step,stats,advanceCombat,canAct,safeSpot,suggest,danger,rank,offer} from '../src/game.js'
import {itinerary} from './routes.mjs'
import {ids,heroes} from '../src/content.js'
import {challenge,rng} from '../src/questions.js'
import {introMs} from '../src/encounter.js'
import {crystalPos} from '../src/cities.js'
import {encounter,endings,forks,outcome,lastLevel} from '../src/saga.js'
export function journey({bits=0,seed=239,cap=1,people=ids,shopping=false,until=lastLevel,variation=false,onPhase=()=>{},retries=0,resume=null}={}){
 const s=resume?structuredClone(resume.game):newGame(seed,cap),record=[],random=rng(seed^0x7c58ad67)
 if(!resume)people.forEach(i=>s.players[i]=pilot(i))
 let now=100000,totalMs=0,deaths=0,used=0
 const go=(i,type,params)=>step(s,i,{epoch:s.epoch,turn:s.turn,type,...params},now)
 const visit=()=>onPhase(s)
 function resolveChoice(){
   visit()
   const j=s.path.length,chosen=(bits>>j)&1
   assert.equal(s.level,forks[j].after)
   for(const [k,i] of people.entries())go(i,'vote',{key:people.length===3&&k===0?1-chosen:chosen})
   assert.equal(s.path[j],forks[j].options[chosen].seal)
 }
 if(resume){go(cap,'revisit',{key:resume.fork});resolveChoice()}
 else go(cap,'start')
 for(let l=s.level;l<=until;l++){
  for(;;){
   assert.equal(s.level,l);assert.equal(s.phase,'walk')
   visit()
   for(const [k,p] of itinerary(s).entries())go(people[k%people.length],'explore',p)
   for(const i of people){
    const q=challenge(s,i),pos=crystalPos(s,i)
    if(variation&&random(100)<15)go(i,'answer',{pos,choice:(q.correct+1)%3})
    go(i,'answer',{pos,choice:q.correct})
   }
   assert.equal(s.phase,'fight')
   visit()
   now+=introMs
   let count=0,forms=0,echo=0,wait=0
   while(s.phase==='fight'&&++count<400){
    if(!s.action){
      const i=s.active
      assert.ok(canAct(s,i)&&people.includes(i))
      let key=suggest(s,i)
      if(variation&&random(100)<15){
       const avail=idsForSkills(s,i)
       key=avail[random(avail.length)]
      }
      if(s.cooldown[i]>now){wait++;now=s.cooldown[i]}
      go(i,'cast',{key,pos:danger(s,s.pos[i])?safeSpot(s,i):s.pos[i]})
    }
    const a=s.action
    if(a.kind==='form')forms++
    if(a.echo)echo++
    assert.ok(advanceCombat(s,a.impact))
    if(a.kind==='form')assert.equal(s.bossHp,Math.round(s.maxBoss/2))
    now=a.until
    totalMs+=now-a.start;used++
    advanceCombat(s,now)
   }
   assert.ok(count<400)
   record.push({l,name:encounter(s).name,status:s.phase,turn:s.turn,forms,echo,wait,hp:s.hp.slice(),left:s.bossHp})
   if(s.phase!=='lost'){assert.equal(forms,1);break}
   deaths++
   if(s.attempt>=retries)return {won:false,l,record,s,totalMs,deaths}
   go(people[0],'retry')
  }
  visit()
  if(l===lastLevel||l===until)break
  if(shopping)for(const i of people){
    for(const key of (Array.isArray(shopping)?shopping:[2,0,1,3])){
      for(let n=0;n<9;n++){
        const {max,cost}=offer(s,i,key)
        if(max||s.players[i].coins<cost)break
        go(i,'buy',{key})
      }
    }
  }
  for(const i of people)go(i,'ready')
  if(s.phase==='choice')resolveChoice()
  if(s.phase==='portal')for(const i of people)go(i,'ready',{pos:[0,-4]})
 }
 if(until===lastLevel){
   assert.equal(s.phase,'end')
   assert.equal(s.path.length,forks.length)
   assert.ok(s.unlocked.includes(outcome(s.path)))
 }
 return {won:true,l:s.level,s,record,used,totalMs,deaths,first:rank(s)[0].i}
}
function idsForSkills(s,i){
 return heroes[i].skills.slice(0,stats(s,i).skills).flatMap((sk,index)=>sk.cost<=s.mp[i]?[index]:[])
}
if(import.meta.url===pathToFileURL(process.argv[1]).href){
 for(const shopping of [false,true]){
  const all=Array.from({length:2**forks.length},(_,bits)=>journey({bits,shopping,seed:Math.imul(bits+1,0x9e3779b1)>>>0}))
  const wins=all.filter(p=>p.won)
  const values=p=>[...new Set(p)].sort((a,b)=>a-b)
  const finais=values(wins.map(p=>p.s.unlocked[0]))
  console.log(shopping?'Com loja':'Sem loja',wins.length,'/',all.length,'finais',finais,'derrotas',values(all.filter(p=>!p.won).map(p=>p.l)))
  console.log('fase/rodadas',all[0].record.map(r=>r.l+'/'+r.turn).join(' '))
  for(const p of all.filter(p=>!p.won).slice(0,2))console.log(p.record.at(-1))
  assert.equal(wins.length,all.length)
  assert.deepEqual(finais,endings.map((_,i)=>i))
 }
}
