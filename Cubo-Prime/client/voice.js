import {post} from './network.js'
import {icon} from './widgets.js'

const curve={name:'ECDH',namedCurve:'P-256'}
const encode=bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes)))
const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
async function pairKey(pair,remote){
 const publicKey=await crypto.subtle.importKey('raw',decode(remote),curve,false,[])
 return crypto.subtle.deriveKey({name:'ECDH',public:publicKey},pair.privateKey,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
async function seal(key,sdp){
 const iv=crypto.getRandomValues(new Uint8Array(12))
 const data=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(sdp))
 return encode([...iv,...new Uint8Array(data)])
}
async function read(key,packet){
 const data=decode(packet)
 const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12)},key,data.slice(12))
 return new TextDecoder().decode(plain)
}
// Uma oferta e uma resposta por par, com os candidatos ICE no próprio SDP.
function gather(pc){
 return new Promise(resolve=>{
  const finish=()=>{clearTimeout(timer);pc.onicegatheringstatechange=null;resolve()}
  const timer=setTimeout(finish,4200)
  pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete')finish()}
  if(pc.iceGatheringState==='complete')finish()
 })
}
function remove(link){
 clearTimeout(link.disconnect)
 clearTimeout(link.timeout)
 link.pc?.close()
 link.audio?.pause()
 if(link.audio){link.audio.srcObject=null;link.audio.remove()}
}
function release(stream){stream?.getTracks().forEach(track=>track.stop())}

export function roomVoice(toast){
 let call=null
 function paint(){
  const app=document.getElementById('app')
  if(app)app.classList.toggle('onAir',!!call)
  const count=call?[...call.links.values()].filter(l=>l.connected).length:0
  const total=call?Math.max(count+1,call.total||0):4
  const status=!call?'Ativar microfone':!call.ready?'Cancelar':count?'Voz · '+(count+1)+'/'+total:'Microfone ligado'
  for(const el of document.querySelectorAll('[data-do="mic"]')){
   el.setAttribute('aria-pressed',String(!!call))
   el.setAttribute('aria-label',call?status+'. Desligar microfone':status)
   el.title=el.getAttribute('aria-label')
   if(el.classList.contains('liveMic'))continue
   el.innerHTML=icon(call?'mic':'mic-off')+'<span>'+status+'</span>'+(count?'<b>'+count+'</b>':'')
  }
 }
 function stop(note=''){
  const old=call
  if(!old)return
  call=null
  release(old.stream)
  clearInterval(old.timer)
  old.net.mic=undefined
  old.net.receiveVoice=null
  for(const link of old.links.values())remove(link)
  old.links.clear()
  if(old.ready)old.send('close').catch(()=>{})
  paint()
  if(note)toast(note)
 }
 function fail(c){
  if(call===c)stop('Voz indisponível. Verifique a conexão e ligue o microfone novamente.')
 }
 async function negotiate(c,j,remote,link){
  const valid=()=>call===c&&c.links.get(j)===link
  const send=(op,packet)=>c.send(op,{peer:link.key,to:j,packet})
  const initiator=c.me<j
  try{
   const key=await pairKey(c.pair,link.key)
   if(!valid())return
   if(!link.pc){
    const pc=link.pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.cloudflare.com:3478'}]})
    const element=link.audio=document.createElement('audio')
    element.autoplay=true
    document.body.appendChild(element)
    pc.ontrack=event=>{
     if(!valid())return
     element.srcObject=new MediaStream([event.track])
     element.play().catch(()=>{if(valid())toast('Toque no jogo para ouvir a equipe.')})
    }
    link.timeout=setTimeout(()=>{if(valid()&&!link.connected)fail(c)},24000)
    pc.onconnectionstatechange=()=>{
     if(!valid())return
     link.connected=pc.connectionState==='connected'
     if(link.connected)clearTimeout(link.timeout)
     clearTimeout(link.disconnect)
     if(pc.connectionState==='disconnected')link.disconnect=setTimeout(()=>{if(valid())fail(c)},10000)
     if(pc.connectionState==='failed'){fail(c);return}
     paint()
    }
    pc.addTrack(c.stream.getAudioTracks()[0],c.stream)
   }
   const pc=link.pc
   if(remote.packet){
    const sdp=await read(key,remote.packet)
    if(!valid())return
    await pc.setRemoteDescription({type:initiator?'answer':'offer',sdp})
    link.received=true
    send('ack').catch(()=>{})
    if(initiator)return
   }
   await pc.setLocalDescription(initiator?await pc.createOffer():await pc.createAnswer())
   await gather(pc)
   if(!valid())return
   if(!/^a=candidate:/m.test(pc.localDescription.sdp)){
    stop('A rede ou o navegador bloqueou a voz. Tente outra rede ou navegador.');return
   }
   const packet=await seal(key,pc.localDescription.sdp)
   if(valid())await send('send',packet)
  }catch{if(valid())fail(c)}
  finally{link.busy=false}
 }
 function sync(c,seats){
  if(call!==c)return
  if(!Array.isArray(seats)){fail(c);return}
  c.last=Date.now()
  c.total=seats.filter(Boolean).length+1
  seats.forEach((remote,j)=>{
   if(j===c.me)return
   let link=c.links.get(j)
   if(link&&link.key!==remote?.key){
    c.links.delete(j);remove(link);link=null;paint()
   }
   if(!remote)return
   if(!link){
    link={key:remote.key}
    c.links.set(j,link)
   }
   if(link.busy||link.received)return
   if((!link.pc&&c.me<j)||remote.packet){
    link.busy=true
    negotiate(c,j,remote,link)
   }
  })
 }
 async function start(net,me){
  if(call||!net?.active||document.hidden)return
  if(!navigator.mediaDevices?.getUserMedia||!window.RTCPeerConnection||!crypto.subtle){
   toast('Abra o jogo em um navegador atualizado com acesso ao microfone.',true);return
  }
  const c=call={net,me,links:new Map()}
  paint()
  try{
   const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false})
   if(c!==call){release(stream);return}
   c.stream=stream
   if(document.hidden||!net.active){stop();return}
   stream.getAudioTracks()[0].onended=()=>{if(call===c)stop('Microfone desligado.')}
   c.pair=await crypto.subtle.generateKey(curve,false,['deriveKey'])
   const key=encode(await crypto.subtle.exportKey('raw',c.pair.publicKey))
   if(c!==call)return
   c.send=(op,extra)=>post({code:net.code,ticket:net.ticket,type:'voice',op,key,...extra})
   await c.send('open')
   if(c!==call){c.send('close').catch(()=>{});return}
   c.ready=true
   net.receiveVoice=seats=>sync(c,seats)
   net.mic=key
   c.last=c.renewed=Date.now()
   c.timer=setInterval(()=>{
    if(c!==call)return
    if(Date.now()-c.last>14000){fail(c);return}
    if(Date.now()-c.renewed>24000){
     c.renewed=Date.now()
     c.send('keep').catch(()=>fail(c))
    }
   },2000)
   paint();toast('Microfone ligado. Os outros jogadores também precisam ativar a voz.',false,4200)
  }catch(e){
   if(c===call)stop(e.name==='NotAllowedError'?'Permita o microfone nos ajustes do aparelho ou do navegador.':'Não foi possível ligar o microfone. Verifique o aparelho e a rede.')
  }
 }
 document.addEventListener('pointerdown',()=>{
  for(const link of call?.links.values()||[])if(link.audio?.paused&&link.audio.srcObject)link.audio.play().catch(()=>{})
 },{passive:true})
 window.addEventListener('pagehide',()=>stop())
 window.addEventListener('offline',()=>stop())
 return {start,stop,paint,get active(){return !!call}}
}
