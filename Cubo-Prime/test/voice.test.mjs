import test from 'node:test'
import assert from 'node:assert/strict'
import {rooms} from '../worker/rooms.js'
import {updateVoice,voiceView} from '../worker/voice.js'
import {openDB} from '../tools/database.mjs'
const keys=['B','C','D'].map(letter=>'B'+letter.repeat(86)+'=')
const packet='X'.repeat(4200)
test('Sinal da voz é privado por vaga, não muda a partida e some na expulsão',async()=>{
 const db=openDB()
 let code
 async function send(i,type,data={},status=200){
  const r=await rooms(new Request('https://jogo/api/room',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({code,ticket:String(i).repeat(48),type,seat:i,...data})}),db)
  assert.equal(r.status,status)
  return r.json()
 }
 const mic=(i,op,other={},status=200)=>send(i,'voice',{key:keys[i],op,...other},status)
 code=(await send(0,'create')).code
 await send(1,'join')
 const initial=await send(2,'join')
 await mic(3,'open',{key:keys[0]},403)
 for(const i of [0,1])await mic(i,'open')
 const msg={to:1,peer:keys[1],packet}
 await mic(0,'send',{...msg,to:2},400)
 await mic(0,'send',msg)
 const poll=await send(1,'poll',{mic:keys[1]})
 assert.equal(poll.voice[0].packet,packet)
 assert.deepEqual(poll.game,initial.game)
 const same=await send(1,'poll',{mic:keys[1],revision:poll.revision})
 assert.equal(same.same,true)
 assert.equal(same.voice[0].packet,packet)
 for(const reply of [await send(2,'poll',{mic:keys[1]}),await send(3,'inspect'),await send(1,'poll')]){
  assert.ok(!JSON.stringify(reply).includes(packet))
  assert.ok(!JSON.stringify(reply).includes(keys[0]))
 }
 await mic(1,'ack',{to:0,peer:keys[0]})
 assert.equal((await send(1,'poll',{mic:keys[1]})).voice[0].packet,null)
 await send(0,'release',{seat:1})
 assert.equal((await send(0,'poll',{mic:keys[0]})).voice[1],null)
 await mic(1,'keep',{},403)
 await send(3,'join',{seat:1})
 assert.equal((await send(3,'poll',{mic:keys[1]})).voice,null)
 await send(0,'poll',{extra:'x'.repeat(1800)},413)
 await mic(0,'close')
 assert.equal((await send(0,'poll',{mic:keys[0]})).voice,null)
})
test('Sinal temporário expira e a vaga sem renovação fica fora da conversa',()=>{
 const room={}
 for(const i of [0,1])updateVoice(room,i,{op:'open',key:keys[i]},0)
 updateVoice(room,1,{op:'send',key:keys[1],to:0,peer:keys[0],packet},1)
 assert.equal(voiceView(room,0,keys[0],30002)[1].packet,null)
 updateVoice(room,0,{op:'keep',key:keys[0]},45000)
 assert.equal(voiceView(room,0,keys[0],61000)[1],null)
 assert.equal(voiceView(room,0,keys[0],105001),null)
})
