import {test} from 'node:test'
import assert from 'node:assert/strict'
import {member,angel} from '../src/party.js'
import {journey} from '../tools/branches.mjs'
import {newGame,step,beginLevel,pilot,stats,advanceCombat} from '../src/game.js'
import {personalSpace,residentsAt,walkStep,besideLeader} from '../src/cities.js'

test('Jardins do céu concede o anjo sem mudar o personagem de outra partida',()=>{
 const s=journey({bits:18,shopping:true}).s
 assert.deepEqual(s.unlocked,[0])
 const locked=structuredClone(s)
 locked.unlocked=[1,2,3,4,5,6]
 const m={type:'again',epoch:s.epoch,angel:true,takeSeat:true}
 assert.throws(()=>step(locked,1,m),/Jardins/)
 s.players.forEach((p,i)=>p.bot=i!==1)
 step(s,1,m)
 assert.deepEqual(s.unlocked,[0])
 assert.equal(s.blessing,true)
 assert.equal(s.captain,0)
 assert.equal(s.level,1)
 assert.deepEqual(s.players.map(p=>p.bot),[false,true,true,true])
 assert.equal(member(locked,0).name,'Gustavo')
 assert.equal(member(s,0),angel)
 assert.equal(member(s,1).name,'Alexandre')
 assert.equal(member(s,2).name,'Samuel')
 assert.equal(member(s,3).name,'Lucas Noronha')
})

test('A cura e os golpes de Thathyany só acontecem no impacto',()=>{
 const end=journey({bits:18,shopping:true}).s
 for(const [key,power] of angel.skills.entries()){
   const s=structuredClone(end)
   Object.assign(s,{angel:true,phase:'fight',active:0,action:null,used:[null,null,null,null],bossHp:2000,adds:[50,50],cooldown:[0,0,0,0]})
   s.hp=[100,90,1,85];s.mp=[65,20,20,30]
   const shield=s.shield
   step(s,0,{type:'cast',epoch:s.epoch,turn:s.turn,key})
   const t=s.action.impact
   advanceCombat(s,t-1)
   assert.deepEqual(s.hp,[100,90,1,85])
   assert.equal(s.bossHp,2000)
   advanceCombat(s,t)
   assert.ok(s.bossHp<2000)
   assert.equal(s.hp[2],1+(power.healOne||power.heal||0))
   assert.equal(s.shield,shield+(power.shield||0))
   if(power.area)assert.ok(s.adds.every(h=>h<50))
   assert.ok(stats(s,0).skills>key)
 }
})

test('A equipe respeita o espaço dos moradores nas três cidades',()=>{
 for(const level of [1,2,3,4,5,6]){
   const s=newGame()
   s.players=[0,1,2,3].map(i=>pilot(i))
   s.level=level;beginLevel(s)
   const people=residentsAt(s)
   for(const [x,z] of people){
     let p=[x,z+3]
     for(let i=0;i<25;i++){
       p=walkStep(s,p,0,-.13)
       for(const q of [p,besideLeader(s,p,-1),besideLeader(s,p,1),besideLeader(s,p,2)]){
         assert.ok(people.every(([a,b])=>Math.hypot(a-q[0],b-q[1])>=personalSpace))
       }
     }
   }
 }
})
