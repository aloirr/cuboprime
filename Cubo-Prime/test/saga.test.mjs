import test from 'node:test'
import assert from 'node:assert/strict'
import {advanceCombat,newGame,pilot,heroic,step,beginLevel,stats,version,offer,RuleError} from '../src/game.js'
import {challenge} from '../src/questions.js'
import {designFor} from '../src/cities.js'
import {ids} from '../src/content.js'
import {encounter,endings,forks,outcome,lastLevel,sealCounts,sideFor,regionOf,fightRule} from '../src/saga.js'
import {formOf} from '../src/forms.js'
import {journey} from '../tools/branches.mjs'
import {rooms} from '../worker/rooms.js'
import {openDB} from '../tools/database.mjs'

const send=(s,i,type,key)=>step(s,i,{type,key,epoch:s.epoch,turn:s.turn})
function atVote(people=ids){
 const s=newGame(239,1)
 for(const i of ids)s.players[i]=pilot(i,undefined,!people.includes(i))
 s.completed=s.level=10
 beginLevel(s);s.phase='reward';s.ready=s.players.map(p=>p.bot)
 for(const i of people)send(s,i,'ready')
 assert.equal(s.phase,'choice')
 return s
}

test('as 64 sequências terminam em sete desfechos e passam por 30 transformações',()=>{
 assert.equal(lastLevel,30)
 assert.deepEqual(forks.map(f=>f.after),[10,13,17,20,23,26])
 const seen=endings.map(()=>0),paths=new Set()
 const names=new Set(),forms=new Set(),rules=new Set(),leads=ids.map(()=>0)
 for(let bits=0;bits<64;bits++){
  const r=journey({bits,shopping:!!(bits%2),seed:Math.imul(bits+1,0x9e3779b1)>>>0,onPhase:s=>{
   if(s.phase!=='fight')return
   names.add(encounter(s).name);forms.add(formOf(s).name)
   if(s.level>=11)rules.add(fightRule(s))
   if(!bits)leads[s.order[0]]++
   if(s.level>1)assert.ok(s.order[0]===0||s.order[1]===0,'o paladino precisa poder lançar o Roque antes da resposta')
  }})
  const {s}=r
  assert.ok(r.won)
  assert.equal(s.completed,30)
  assert.equal(s.checkpoints.length,6)
  assert.ok(r.record.every(b=>b.forms===1))
  paths.add(s.path.join())
  const counts=sealCounts(s.path),id=outcome(s.path)
  assert.equal(s.unlocked[0],id)
  if(id===6)assert.deepEqual(counts,[2,2,2])
  else if(id<3)assert.equal(counts[id],4)
  else assert.ok(counts[id-3]<Math.max(...counts))
  seen[id]++
 }
 assert.deepEqual(seen,[4,4,4,14,14,14,10])
 assert.ok(leads.every(n=>n>=7&&n<=8))
 assert.equal(paths.size,64);assert.equal(names.size,36);assert.equal(forms.size,36)
 assert.equal(rules.size,10)
})

test('a escolha altera o distrito, o chefe, o desafio do caminho e os atributos de todos',()=>{
 const {s}=journey()
 for(const [j,f] of forks.entries()){
   const variants=f.options.map((o,k)=>{
    const v=structuredClone(s)
    send(v,v.captain,'revisit',j)
    assert.equal(v.phase,'choice')
    const before=ids.map(i=>stats(v,i))
    for(const i of ids)send(v,i,'vote',k)
    assert.equal(v.phase,'walk')
    assert.equal(sideFor(v),k)
    assert.equal(v.level,f.after+1)
    assert.equal(encounter(v).city,o.place)
    assert.ok(regionOf(v))
    for(const i of ids){
     const after=stats(v,i),old=before[i]
     const diff=[after.hp-old.hp,after.mp-old.mp,after.attack-old.attack]
     assert.deepEqual(diff,[[12,0,0],[0,8,0],[0,0,2]][o.seal])
    }
    return [encounter(v).name,formOf(v).name,encounter(v).strike,designFor(v).task]
   })
   variants[0].forEach((value,k)=>assert.notEqual(value,variants[1][k]))
 }
})

test('só humanos votam, uma vez por escolha, com desempate do líder e proteção contra clique atrasado',()=>{
 const s=atVote(),epoch=s.epoch
 for(const invalid of [undefined,null,'0',2,-1,false])assert.throws(()=>send(s,0,'vote',invalid),RuleError)
 send(s,1,'vote',1)
 assert.throws(()=>send(s,1,'vote',0),RuleError)
 send(s,2,'vote',0);send(s,3,'vote',0)
 assert.equal(s.phase,'choice')
 send(s,0,'vote',0)
 assert.deepEqual(s.path,[0]);assert.equal(s.level,11)
 assert.throws(()=>step(s,0,{type:'vote',key:1,epoch}),/fase mudou/)
 const duo=atVote([1,2])
 assert.throws(()=>send(duo,0,'vote',0),RuleError)
 send(duo,1,'vote',1);send(duo,2,'vote',0)
 assert.deepEqual(duo.path,[1])
 const solo=atVote([1]);send(solo,1,'vote',0)
 assert.equal(solo.level,11);assert.deepEqual(solo.votes,[null,null,null,null])
})

test('a campanha anterior continua na décima recompensa sem conceder créditos em dobro',()=>{
 const s=atVote()
 delete s.votes;delete s.unlocked;delete s.path;delete s.checkpoints;delete s.merit
 s.journey=4;s.phase='end';s.blessing=true
 s.players[0].coins=29;s.players[2].perks[0]=2
 const before=structuredClone(s.players)
 heroic(s);heroic(s)
 assert.equal(s.journey,version);assert.equal(s.phase,'reward')
 assert.deepEqual(s.players,before);assert.deepEqual(s.unlocked,[])
 for(const i of ids)send(s,i,'ready')
 for(const i of ids)send(s,i,'vote',1)
 assert.equal(s.level,11);assert.ok(s.blessing)
 assert.deepEqual(s.players,before)
})

test('retomar uma escolha recupera a ficha daquela fase, preserva vagas atuais e mantém o álbum',()=>{
 const {s}=journey({bits:37,shopping:true})
 const path=s.path.slice(),oldAlbum=s.unlocked.slice(),j=3,sheet=structuredClone(s.checkpoints[j].party)
 assert.throws(()=>send(s,2,'revisit',j),RuleError)
 for(const invalid of [-1,6,0.5,null])assert.throws(()=>send(s,1,'revisit',invalid),RuleError)
 s.players[0].bot=sheet[0].bot=true
 send(s,1,'revisit',j)
 assert.deepEqual(s.path,path.slice(0,j));assert.equal(s.checkpoints.length,j+1)
 assert.deepEqual(s.players,sheet);assert.equal(s.blessing,false)
 assert.equal(s.completed,20);assert.equal(s.phase,'choice')
 assert.throws(()=>send(s,1,'revisit',0),RuleError)
 send(s,1,'vote',1);send(s,2,'vote',1);send(s,3,'vote',1)
 const after=s.path.slice()
 s.phase='lost';send(s,1,'retry')
 // Skipping an already solved quest lets the ally answer its crystal immediately.
 assert.deepEqual(s.save,sheet)
 assert.equal(s.players[0].right,sheet[0].right+1)
 assert.deepEqual(s.players.slice(1),sheet.slice(1));assert.deepEqual(s.path,after);assert.equal(s.attempt,1)
 assert.deepEqual(s.unlocked,oldAlbum)
})

test('a loja exibe o ganho real e recusa uma melhoria de recarga sem efeito',()=>{
 const s=atVote();s.phase='reward';s.completed=s.level=6
 for(const i of ids){
  const p=s.players[i]
  p.coins=33;p.perks[3]=2;s.ready[i]=false
  assert.match(offer(s,i,3).info,/0,15/)
  send(s,i,'buy',3)
  assert.equal(stats(s,i).delay,.85);assert.ok(offer(s,i,3).max)
  const old=p.coins
  assert.throws(()=>send(s,i,'buy',3),/máximo/)
  assert.equal(p.coins,old)
 }
})

test('os cristais dão três opções distintas, dicas e explicações em todas as fases, inclusive em repetição',()=>{
 for(const replay of [false,true])for(let seed=0;seed<100;seed++){
  const s=newGame(1+9973*seed)
  s.players=ids.map(i=>pilot(i))
  if(replay)s.unlocked=[2]
  for(s.level=1;s.level<=30;s.level++){
    const questions=ids.map(i=>challenge(s,i))
    assert.equal(new Set(questions.map(q=>q.topic)).size,3)
    for(const q of questions){
     assert.ok(q.question&&q.why&&q.clue)
     assert.ok([0,1,2].includes(q.correct))
     assert.equal(new Set(q.choices).size,3,q.question+' / '+q.choices.join())
     assert.ok(q.choices.every(c=>typeof c==='string'&&c.length>0&&!/undefined|NaN/.test(c)))
    }
  }
 }
})

test('sala real em memória resolve votos concorrentes, reconecta e libera uma vaga sem herdar voto',async()=>{
 const db=openDB()
 const tell=async(id,type,data)=> {
  const req=new Request('https://local.test/api/room',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({ticket:String(id).repeat(48),type,...data})})
  const res=await rooms(req,db)
  return res.json()
 }
 const {code}=await tell(1,'create',{seat:1})
 for(const i of [0,2,3])await tell(i,'join',{code,seat:i})
 // Only the starting point is staged. All subsequent moves use the Worker.
 const row=await db.prepare('SELECT data FROM trio_rooms LIMIT 1').bind().first()
 const stored=JSON.parse(row.data)
 stored.game=atVote()
 await db.prepare('UPDATE trio_rooms SET data=?').bind(JSON.stringify(stored)).run()
 const epoch=stored.game.epoch
 const first=await tell(0,'vote',{code,epoch,key:0,id:'first'})
 const repeat=await tell(0,'vote',{code,epoch,key:0,id:'first'})
 assert.equal(first.revision,repeat.revision)
 const recon=await tell(0,'join',{code,seat:0})
 assert.deepEqual(recon.game.votes,[0,null,null,null])
 await tell(1,'release',{code,seat:0})
 const again=await tell(4,'join',{code,seat:0})
 assert.deepEqual(again.game.votes,[null,null,null,null])
 await Promise.all([4,1,2,3].map(i=>tell(i,'vote',{code,epoch,key:i===1?0:1})))
 const views=await Promise.all([4,1,2,3].map(i=>tell(i,'poll',{code})))
 for(const v of views){
   assert.equal(v.game.level,11)
   assert.equal(v.game.phase,'walk')
   assert.deepEqual(v.game.path,[1])
   assert.deepEqual(v.game,views[0].game)
 }
})

test('o mesmo álbum guarda sete caminhos, resiste à repetição e segue para uma nova partida',()=>{
 const examples=new Map()
 for(let bits=0;bits<64;bits++){
   const path=forks.map((f,j)=>f.options[bits>>j&1].seal)
   examples.set(outcome(path),bits)
 }
 let game,old
 for(const bits of [...examples.values(),[...examples.values()].at(-1)]){
   const fork=old===undefined?0:forks.findIndex((_,k)=>((old^bits)>>k)&1)
   const resume=game?{game,fork:fork===-1?5:fork}:null
   const r=journey({bits,shopping:true,resume})
   assert.ok(r.won)
   assert.equal(r.record[0].l,resume?forks[resume.fork].after+1:1)
   game=r.s;old=bits
 }
 assert.deepEqual(game.unlocked.toSorted(),[0,1,2,3,4,5,6])
 send(game,1,'again')
 assert.equal(game.level,1);assert.deepEqual(game.path,[]);assert.deepEqual(game.checkpoints,[])
 assert.equal(game.unlocked.length,7);assert.ok(game.blessing)
})

test('trocar o líder mantém os pontos da equipe e o Roque intercepta o primeiro contra-ataque de Nix',()=>{
 for(const seed of [14,86,239,1001]){
   const grades=ids.map(cap=>journey({until:10,seed,cap,variation:true,shopping:[2]}).s.players.map(p=>p.score))
   assert.deepEqual(grades[0],grades[1]);assert.deepEqual(grades[1],grades[2]);assert.deepEqual(grades[2],grades[3])
 }
 let s
 journey({until:2,onPhase:b=>{if(b.phase==='fight'&&b.level===2)s=structuredClone(b)}})
 s.bossHp=1
 let now=1e7
 const cast=key=>step(s,s.active,{type:'cast',key,turn:s.turn,epoch:s.epoch},now)
 const finish=()=>advanceCombat(s,now=s.action.until)
 cast(0);finish();assert.equal(s.action.kind,'form');finish()
 assert.equal(s.active,0)
 cast(2);finish()
 assert.ok(s.action.echo)
 assert.equal(s.shield,20)
 advanceCombat(s,s.action.impact)
 assert.deepEqual(s.events.at(-1).harm,[0,0,0,0])
})
