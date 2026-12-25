import {test} from 'node:test'
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {newGame,pilot,beginLevel,step,RuleError,heroic,version} from '../src/game.js'
import {ids,bosses} from '../src/content.js'
import {spawn,crystalPos,designFor,investigating,blocked,walkStep,cityBounds,town,hints,dialogue,objective,journal,basketCost} from '../src/cities.js'
import {itinerary} from '../tools/routes.mjs'
import {nearby} from '../client/guide.js'
function game(seed=283,level=1,solo=false){
 const s=newGame(seed)
 s.players=ids.map(i=>pilot(i,undefined,solo&&i!==1))
 s.level=level;s.completed=level-1;beginLevel(s)
 return s
}
function doIt(s,m,i=1){step(s,i,{type:'explore',epoch:s.epoch,...m})}
function solve(s){
 for(const [n,m] of itinerary(s).entries()){
    assert.ok(investigating(s))
    assert.ok(objective(s))
    assert.ok(journal(s).length>=2)
    assert.ok(dialogue(s,m.index)[0])
    doIt(s,m,n%4)
 }
 assert.equal(s.quest.done,true)
 assert.equal(investigating(s),false)
}
test('Os seis roteiros têm solução para 160 sementes e cada pista identifica uma única pessoa',()=>{
 const stalls=new Set(),music=new Set(),messages=new Set(),orders=new Set()
 for(let seed=0;seed<160;seed++)for(let level=1;level<=6;level++){
   const s=game(seed*351+7,level),d=designFor(s)
   if(level===1){stalls.add(d.target);assert.equal(new Set(d.spots.map(p=>p.label)).size,8)}
   if(level===3){messages.add(d.wanted.join(''));assert.equal(new Set(d.spots.map(p=>p.label)).size,12)}
   if(level===4)orders.add(String(d.reverse))
   if(level===5)music.add(d.song.join(''))
   solve(s)
   if(level===2)assert.equal(basketCost(s),d.budget)
 }
 assert.equal(stalls.size,8);assert.equal(music.size,6);assert.ok(messages.size>16);assert.equal(orders.size,2)
})
test('A rua liga as entradas aos locais, músicos, faróis, fontes e cristais, sem atravessar objetos',()=>{
 for(let n=1;n<=6;n++){
   const s=game(42,n),city=town(s),[xmin,xmax,zmin,zmax]=cityBounds
   const queue=[[0,21]],visited=new Set(['0,21'])
   for(const [x,z] of queue)for(const [u,v] of [[x-1,z],[x+1,z],[x,z-1],[x,z+1]]){
    if(u<xmin||v<zmin||u>xmax||v>zmax||visited.has([u,v].join())||blocked(city,u,v))continue
    queue.push([u,v]);visited.add([u,v].join())
   }
   assert.ok(visited.size>1850)
   for(const [k,p] of designFor(s).spots.entries()){
    const [x,z]=p.pos
    assert.equal(blocked(city,x,z),false,p.name)
    assert.ok(visited.has([Math.round(x),Math.round(z)].join()),p.name)
    assert.equal(nearby(s,1,p.pos)?.k,k,p.name)
   }
   for(const i of ids){
    for(const [x,z] of [spawn(s,i),crystalPos(s,i)])assert.ok(visited.has([Math.round(x),Math.round(z)].join()))
    assert.equal(nearby(s,i,spawn(s,i)),null)
    assert.equal(nearby(s,i,crystalPos(s,i)),null)
   }
   solve(s)
   for(const i of ids)assert.equal(nearby(s,i,crystalPos(s,i)).title,'Ativar')
 }
 const s=game()
 assert.deepEqual(walkStep(s,[0,3.3],.24,-.77),[.24,3.3])
 assert.deepEqual(walkStep(s,[23,24],1,1),[23,24])
 assert.throws(()=>doIt(s,{type:'move',pos:[0,1]}),RuleError)
})
test('Sem aproximação não há conversa. Não há crédito por acertar a banca antes das pistas',()=>{
 const s=game(),r=itinerary(s)
 assert.throws(()=>doIt(s,{index:r[0].index}),RuleError)
 assert.throws(()=>doIt(s,{index:'0'}),RuleError)
 assert.throws(()=>doIt(s,{type:'visit',index:0}),RuleError)
 assert.throws(()=>doIt(s,r[3]),RuleError)
 doIt(s,r[1],0);doIt(s,r[1],2)
 assert.equal(hints(s).filter(Boolean).length,1)
 doIt(s,r[0],1)
 assert.equal(hints(s).filter(Boolean).length,2)
 doIt(s,{...r[1],choice:true})
 assert.equal(s.quest.done,false)
 assert.deepEqual(s.quest.failed,[r[1].index])
 doIt(s,r[3],2)
 assert.equal(s.quest.done,true)
 assert.throws(()=>doIt(s,r[3],2),RuleError)
})
test('Reserva cara pode ser trocada. Orçamento da feira não desconta saldo da loja',()=>{
 const s=game(126,2),r=itinerary(s),d=designFor(s)
 const item=d.spots[r[0].index].item,k=d.spots.findIndex((a,i)=>a.item===item&&i!==r[0].index)
 doIt(s,{index:k,pos:d.spots[k].pos,choice:true})
 assert.throws(()=>{doIt(s,r[1]);doIt(s,r[2])},RuleError)
 assert.equal(s.quest.done,false);doIt(s,r[0])
 for(let j=1;j<=2&&!s.quest.done;j++)doIt(s,r[j])
 assert.equal(s.quest.done,true);assert.equal(s.players[1].coins,3)
})
test('Erros de símbolo, ordem, música e luz mantêm a partida jogável',()=>{
 for(const n of [3,4,5,6]){
  const s=game(875,n),r=itinerary(s)
  if(n===5){
    assert.throws(()=>doIt(s,r.at(-1)),RuleError)
    for(const m of r.slice(0,-1))doIt(s,m)
    assert.throws(()=>doIt(s,{...r.at(-1),choice:[0,0,0]}),RuleError)
    doIt(s,r.at(-1));assert.equal(s.quest.done,true)
  }else{
    assert.throws(()=>doIt(s,n===6?{...r[0],choice:[1,1]}:r[1]),RuleError)
    solve(s)
  }
 }
})
test('Aliados aguardam o desfecho, a repetição após derrota preserva a investigação e a abertura não consome pontos',()=>{
 const s=game(131,1,true)
 assert.deepEqual(s.solved,[false,false,false,false])
 for(const m of itinerary(s))doIt(s,m)
 assert.deepEqual(s.solved,[true,false,true,true])
 const last=structuredClone(s.quest),merit=s.players[1].score
 assert.equal(merit,6)
 s.phase='lost';doIt(s,{type:'retry'})
 assert.deepEqual(s.quest,last)
 assert.equal(s.players[1].score,merit)
 assert.equal(s.pos[1][1],-16)
})
test('Migração da versão 3 preserva níveis, prêmio, pistas e tentativas resolvidas',()=>{
 for(const n of [1,2,3,4,5,6,7,8,9,10]){
  const s=game(21,n)
  s.journey=3;s.clues=2;delete s.quest
  s.players[1].score=887;s.players[1].coins=17
  s.solved[1]=true
  heroic(s)
  assert.equal(s.journey,version);assert.equal(s.level,n)
  assert.equal(s.players[1].score,887);assert.equal(s.players[1].coins,17)
  assert.equal(investigating(s),false);assert.equal(s.solved[1],true)
  assert.doesNotThrow(()=>heroic(s))
 }
 const s=game()
 s.journey=3;s.clues=1;delete s.quest
 heroic(s)
 assert.equal(hints(s).filter(Boolean).length,1)
})
test('Cada saudação inclui a cidade, os dois chefes e o passo inicial com tempo de leitura',()=>{
 const hosts=JSON.parse(readFileSync('client/arrivals.json'))
 assert.equal(hosts.length,3)
 hosts.forEach(({host,place,duration,cues},k)=>{
   const lines=cues.map(c=>c.line).join(' ')
   for(const term of [host,place,bosses[k*2].name,bosses[k*2+1].name,['toldo','manto','músicos'][k]])assert.ok(lines.includes(term),term)
   for(const [i,c] of cues.entries()){
     assert.ok(c.at>(cues[i-1]?.end||0));assert.ok(c.end>c.at+1);assert.ok(duration>c.end)
   }
 })
})

test('Cesta permite corrigir a escolha mais cara sem perder a reserva',()=>{
 for(let seed=0;seed<24;seed++){
   const s=game(seed,2),d=designFor(s)
   const [cheap,expensive]=d.spots.map((p,i)=>i).filter(i=>d.spots[i].item===d.list[0]).sort((a,b)=>d.spots[a].price-d.spots[b].price)
   for(const index of [expensive,cheap]){
     if(index===cheap)assert.match(dialogue(s,index)[1],/Trocar/)
     doIt(s,{index,pos:d.spots[index].pos,choice:true})
     assert.equal(s.quest.basket.length,1)
     assert.equal(basketCost(s),d.spots[index].price)
     assert.match(journal(s)[1],new RegExp('Saldo da feira · '+(d.budget-basketCost(s))))
   }
   for(const m of itinerary(s))if(m.index!==cheap)doIt(s,m)
   assert.equal(s.quest.done,true)
 }
})
