import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {musicFor,battleFor,score,bounds} from '../client/score.js'
import {regionOf,modelOf,forks,lastLevel} from '../src/saga.js'
import {beatSeconds,downbeat} from '../src/encounter.js'
import tracks from '../art/trilhas.json' with {type:'json'}

const next=()=>new Promise(resolve=>setImmediate(resolve))
const seconds=id=>tracks[id].amostras/44100
const clip=id=>({duration:seconds(id),id})
const library=Object.fromEntries(Object.keys(tracks).map(id=>[id,clip(id)]))
function rig(prepared=library){
 const notes=[],gains=[]
 function param(){
   return {
     calls:[],value:1,
     setTargetAtTime(...values){this.calls.push(values)},
     setValueAtTime(...values){this.calls.push(values)},
     linearRampToValueAtTime(...values){this.calls.push(values)},
     cancelScheduledValues(t){this.calls=this.calls.filter(x=>x[1]<t)}
   }
 }
 const ctx={
   currentTime:2,
   createBufferSource(){
     return {playbackRate:param(),connect(){},disconnect(){},loop:false,
       start(when,offset,duration){notes.push({src:this,when,offset,duration,id:this.buffer.id})},
       stop(t){this.stopped=t}}
   },
   createGain(){const g={gain:param(),connect(){},disconnect(){}};gains.push(g.gain);return g},
   async decodeAudioData(data){return clip(new TextDecoder().decode(data))}
 }
 return {ctx,notes,gains,player:score(ctx,{},prepared)}
}

test('Cada região e cada variante de Umbra recebe a partitura da cena',()=>{
 const all=new Set()
 for(let mask=0;mask<2**forks.length;mask++){
   for(let level=1;level<=lastLevel;level++){
     const path=forks.filter(f=>f.after<level).map((f,j)=>f.options[mask>>j&1].seal)
     const s={level,path,phase:'walk'}
     const music=musicFor(s)
     assert.equal(music.id,['castelo','aurelia','coral','celestia'][regionOf(s)])
     all.add(music.id)
     assert.equal(battleFor(s),[10,20,30].includes(level)?'umbra':'batalha')
     assert.equal(musicFor({...s,phase:'fight'}).id,modelOf(s)===10?'umbra':'batalha')
   }
 }
 assert.equal(all.size,4)
 assert.equal(musicFor({phase:'home'}).id,'alvorada')
 assert.equal(musicFor({phase:'portal'}).id,'castelo')
 assert.equal(musicFor({phase:'choice'}).id,'conves')
})

test('O catálogo contém MP3 reais e ciclos completos, com ou sem atraso do decodificador',()=>{
 for(const id of Object.keys(tracks)){
   const file=readFileSync(new URL('../art/'+id+'.mp3',import.meta.url))
   assert.equal(file.toString('ascii',0,3),'ID3')
   assert.ok(file.includes('Info')||file.includes('Xing'))
   assert.ok(file.length>seconds(id)*11000)
   assert.deepEqual(bounds(id,clip(id)),{start:0,end:seconds(id)})
   const trimmed=bounds(id,{duration:seconds(id)+.04})
   assert.equal(trimmed.start,1105/44100)
   assert.ok(Math.abs(trimmed.end-trimmed.start-seconds(id))<1/44100)
 }
 assert.equal(seconds('batalha'),64*4*beatSeconds)
 assert.equal(seconds('umbra'),seconds('batalha'))
})

test('Uma trilha por cena, acento na transformação e nenhuma troca ao mudar de herói',()=>{
 const {player,ctx,notes,gains}=rig()
 player.begin('aurelia');player.begin('aurelia')
 ctx.currentTime+=2
 player.begin('umbra',downbeat)
 assert.deepEqual(notes.map(n=>n.id),['aurelia','umbra'])
 assert.ok(notes[0].src.stopped<notes[1].when)
 assert.equal(notes[1].when,ctx.currentTime+downbeat)
 assert.ok(notes[1].src.loop)
 assert.equal(notes[1].src.loopEnd,96)
 ctx.currentTime+=1
 player.emphasis()
 for(const amount of [1,1,2,2])player.eclipse(amount)
 assert.deepEqual(notes[1].src.playbackRate.calls.map(x=>x[0]),[2**(1/12),2**(2/12)])
 assert.ok(gains[1].calls.at(-1)[0]>gains[1].calls.at(-2)[0])
 player.begin('conves',0,'triunfo')
 player.begin('conves')
 assert.deepEqual(notes.slice(2).map(n=>n.id),['triunfo','conves'])
 assert.equal(notes[2].src.loop,false)
 assert.equal(notes[3].src.playbackRate.value,1)
 assert.ok(notes[3].when-notes[2].when>5)
 ctx.currentTime+=.1
 player.begin('castelo')
 assert.ok(notes[3].src.stopped<notes[3].when)
})

test('Vitória, derrota e epílogo só disparam a vinheta ao sair da luta',()=>{
 const fight={phase:'fight'}
 for(const [phase,id,accent] of [['reward','conves','triunfo'],['lost','castelo','queda'],['end','amanha','triunfo']]){
   assert.deepEqual(musicFor({phase},fight),{id,accent})
   assert.equal(musicFor({phase}).accent,null)
   assert.equal(musicFor({phase},{phase}).accent,null)
 }
})

test('Os três sinos de Celéstia usam trechos separados com a base em volume reduzido',()=>{
 const {player,ctx,notes,gains}=rig()
 player.begin('celestia')
 ctx.currentTime=4
 for(const i of [0,2,1,3,-1]){player.note(i);ctx.currentTime+=1}
 assert.deepEqual(notes.slice(1).map(n=>[n.id,n.offset]),[['sinos',0],['sinos',4],['sinos',2]])
 assert.ok(gains[0].calls.find(([v])=>v>0&&v<.1))
 player.fade()
 assert.ok(notes.every(n=>n.src.stopped))
})

test('Uma requisição para a faixa antecipada e descarte de resposta vencida',async t=>{
 const {player,notes}=rig(null)
 let deliver
 const waiting=new Promise(resolve=>{deliver=resolve})
 const fetched=[]
 t.mock.method(globalThis,'fetch',async url=>{
   fetched.push(url)
   if(url.endsWith('aurelia.mp3'))await waiting
   return new Response(url.slice(8,-4))
 })
 player.begin('aurelia')
 player.anticipate('batalha')
 player.anticipate('batalha')
 player.begin('batalha')
 await next()
 deliver()
 await next()
 assert.equal(fetched.filter(x=>x==='/musica/batalha.mp3').length,1)
 assert.deepEqual(notes.map(n=>n.id),['batalha'])
})

test('Um erro de rede permite nova tentativa de MP3, sem iniciar música substituta',async t=>{
 const {player,notes,ctx}=rig(null)
 let count=0
 t.mock.method(globalThis,'fetch',async()=>++count===1?new Response(null,{status:503}):new Response('coral'))
 player.begin('coral')
 await next()
 player.begin('coral')
 assert.equal(count,1)
 assert.equal(notes.length,0)
 ctx.currentTime+=2
 player.begin('coral')
 await next()
 assert.equal(count,2)
 assert.deepEqual(notes.map(n=>n.id),['coral'])
})

test('Os sinos ficam disponíveis enquanto o tema da festa ainda carrega',async t=>{
 const {player,notes}=rig(null)
 let release
 const waiting=new Promise(resolve=>{release=resolve})
 t.mock.method(globalThis,'fetch',async url=>{
   if(url.endsWith('/celestia.mp3'))await waiting
   return new Response(url.slice(8,-4))
 })
 player.begin('celestia')
 await next()
 player.note(2)
 assert.deepEqual(notes.map(n=>[n.id,n.offset]),[['sinos',4]])
 release()
 await next()
 assert.deepEqual(notes.map(n=>n.id),['sinos','celestia'])
})
