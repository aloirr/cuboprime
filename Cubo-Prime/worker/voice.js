import {ids} from '../src/content.js'
import {check,valid} from '../src/game.js'

// O áudio não passa pelo servidor. Guardamos a chave pública temporária
// de cada participante e um único sinal cifrado por par e direção.
const active=(p,now)=>p&&p.until>now
export function dropVoice(room,i){
 if(!room.voice)return
 room.voice[i]=null
 for(const peer of room.voice)if(peer)peer.out[i]=null
 if(!room.voice.some(Boolean))delete room.voice
}
export function voiceView(room,i,key,now){
 const seats=room.voice
 if(!active(seats?.[i],now)||seats[i].key!==key)return null
 return seats.map((p,j)=>{
  if(i===j||!active(p,now))return null
  const note=p.out[i]
  return {key:p.key,packet:active(note,now)?note.data:null}
 })
}
export function updateVoice(room,i,m,now){
 const {key,op,to,packet}=m
 check(typeof key==='string'&&/^B[A-Za-z0-9+/]{86}=$/.test(key),'Chave de voz inválida.')
 if(room.voice){
  while(room.voice.length<ids.length)room.voice.push(null)
  for(const p of room.voice)if(p)while(p.out.length<ids.length)p.out.push(null)
 }
 for(const [j,p] of (room.voice||[]).entries())if(p&&!active(p,now))dropVoice(room,j)
 if(op==='open'){
  check(!room.voice?.some(p=>p?.key===key))
  dropVoice(room,i)
  room.voice??=ids.map(()=>null)
  room.voice[i]={key,until:now+60000,out:ids.map(()=>null)}
  return
 }
 const self=room.voice?.[i]
 check(self?.key===key,'Conversa encerrada. Ative o microfone de novo.')
 if(op==='close'){dropVoice(room,i);return}
 if(op==='keep'){self.until=now+60000;return}
 check(valid(to)&&to!==i&&room.voice[to]&&room.voice[to].key===m.peer)
 if(op==='ack'){room.voice[to].out[i]=null;return}
 check(op==='send'&&typeof packet==='string'&&packet.length>=48&&packet.length<=15000&&/^[a-zA-Z0-9+/]+=*$/.test(packet))
 check(!self.out[to])
 self.out[to]={data:packet,until:now+30000}
}
