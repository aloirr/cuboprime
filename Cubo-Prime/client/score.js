import tracks from '../art/trilhas.json' with {type:'json'}
import {regionOf,modelOf} from '../src/saga.js'

// A phase selects one performance for the whole party. The keyboard, map,
// portraits and turn changes never select a different performance.
const towns=['castelo','aurelia','coral','celestia']
const voices=['lenda','dalia','anselmo','estela']
const stings=new Set(['sinos','triunfo','queda'])
const battle=id=>id==='batalha'||id==='umbra'
export const battleFor=s=>modelOf(s)===10?'umbra':'batalha'
export function musicFor(s,previous){
 const {phase}=s
 const id=phase==='fight'||phase==='walk'&&s.quest?.done?battleFor(s):phase==='walk'?towns[regionOf(s)]:
   phase==='reward'||phase==='choice'?'conves':phase==='end'?'amanha':
   phase==='lost'||phase==='portal'?'castelo':'alvorada'
 const accent=previous?.phase!=='fight'?null:phase==='lost'?'queda':
   phase==='end'||phase==='reward'?'triunfo':null
 return {id,accent}
}
const length=id=>tracks[id].amostras/44100
async function decode(ctx,id,signal){
 const local=globalThis.CP_MP3?.[id]
 let bytes
 if(local){
   const raw=atob(local),mp3=new Uint8Array(raw.length)
   for(let i=0;i<raw.length;i++)mp3[i]=raw.charCodeAt(i)
   bytes=mp3.buffer
 }else{
   const res=await fetch('/musica/'+id+'.mp3',{signal})
   if(!res.ok)throw new Error('Faixa indisponível')
   bytes=await res.arrayBuffer()
 }
 if(signal?.aborted)return null
 return ctx.decodeAudioData(bytes)
}
export const narration=(ctx,city,signal)=>decode(ctx,voices[city],signal)

// WebKit and other decoders differ in whether they strip the 1105 samples
// of encoder and decoder lead-in. Preserve the exact musical bar length.
export function bounds(id,buffer){
 const size=length(id),extra=buffer.duration-size
 const start=extra>.012?Math.min(1105/44100,extra):0
 return {start,end:Math.min(buffer.duration,start+size)}
}

export function score(ctx,master,initial=null){
 const cache=new Map()
 let current,ready,semitones=0
 const clock=()=>ctx.currentTime
 function drop(id){
   cache.get(id)?.controller.abort()
   cache.delete(id)
 }
 function prepare(id){
   if(initial||!tracks[id]||cache.has(id))return
   const entry={controller:new AbortController()}
   cache.set(id,entry)
   entry.pending=decode(ctx,id,entry.controller.signal).then(buffer=>{
     if(cache.get(id)!==entry)return
     entry.buffer=buffer
     return buffer
   }).catch(()=>{
     if(cache.get(id)===entry)cache.delete(id)
     return null
   })
 }
 function withBuffer(id,fn){
   if(initial){fn(initial[id]);return}
   prepare(id)
   const entry=cache.get(id)
   if(entry.buffer)fn(entry.buffer)
   else entry.pending.then(fn)
 }
 function connect(c,buffer,volume,at){
   const src=ctx.createBufferSource(),bus=ctx.createGain()
   src.buffer=buffer
   src.connect(bus);bus.connect(master)
   const node={src,bus,at}
   c.nodes.add(node)
   src.onended=()=>{src.disconnect();bus.disconnect();c.nodes.delete(node)}
   bus.gain.setValueAtTime(0,at)
   bus.gain.linearRampToValueAtTime(volume,at+(at===c.when&&battle(c.id)?.052:.102))
   return node
 }
 function fade(){
   if(!current)return
   const t=clock()
   for(const {src,bus,at} of current.nodes){
     const gain=bus.gain
     gain.cancelScheduledValues(t)
     if(at<=t)gain.setTargetAtTime(0,t,.044)
     else gain.setValueAtTime(0,t)
     src.stop(t+.22)
   }
   current=null
   semitones=0
 }
 function mark(c,id,index=0,at=clock()){
   withBuffer(id,buf=>{
     const late=Math.max(0,clock()-at)
     if(!buf||current!==c||late>(id==='sinos'?.26:1))return
     const {start}=bounds(id,buf)
     const when=at+late
     const {src}=connect(c,buf,id==='sinos'?.89:.8,when)
     if(id==='sinos')src.start(when,start+index*2,1.77)
     else src.start(when,start+late)
   })
 }
 function launch(c){
   c.retry=Infinity
   withBuffer(c.id,buf=>{
     if(current!==c)return
     if(!buf){c.retry=clock()+1;return}
     const {start,end}=bounds(c.id,buf),at=Math.max(c.when,clock())
     const node=connect(c,buf,c.level,at)
     const {src}=node
     src.loop=true;src.loopStart=start;src.loopEnd=end
     src.playbackRate.value=2**(semitones/12)
     const lag=battle(c.id)?(at-c.when)*src.playbackRate.value:0
     src.start(at,start+lag%(end-start))
     c.music=node
     if(battle(c.id)){prepare('triunfo');prepare('queda')}
   })
 }
 function begin(id,delay=0,accent=null){
   if(current?.id===id&&!accent){
     if(clock()>=current.retry)launch(current)
     return
   }
   fade()
   // Only the current song, one upcoming encounter and three tiny cues stay decoded.
   for(const key of cache.keys())if(!stings.has(key)&&key!==id)drop(key)
   ready=null
   const now=clock(),when=now+delay+(accent?length(accent)-.3:0)
   const c=current={id,when,nodes:new Set(),level:battle(id)?.73:.636}
   if(accent)mark(c,accent,0,now+delay)
   // A bell can be played before the longer festival theme finishes loading.
   if(id==='celestia')prepare('sinos')
   launch(c)
 }
 function emphasis(hold=.14,gain=.47){
   if(!current?.music||current.music.at>clock())return
   const g=current.music.bus.gain,t=clock()
   g.cancelScheduledValues(t)
   g.setTargetAtTime(current.level*gain,t,.024)
   g.setTargetAtTime(current.level,t+hold,.17)
 }
 return {
  begin,fade,emphasis,
  anticipate(id){
   if(ready&&ready!==id&&ready!==current?.id)drop(ready)
   ready=id;prepare(id)
  },
  note(i){
   if(!current||!Number.isInteger(i)||i<0||i>2)return
   emphasis(.59,.135)
   mark(current,'sinos',i)
  },
  eclipse(steps){
   if(!current||!battle(current.id)||steps===semitones)return
   semitones=steps
   if(current.music)current.music.src.playbackRate.setTargetAtTime(2**(steps/12),clock(),.39)
  }
 }
}

// A short, band-limited rush for glass, spell trails and impact. No audio files per hit.
const banks=new WeakMap()
export function sweep(ctx,output,delay,length,hz,end,level,attack=.063,q=.78){
 if(!ctx||ctx.state!=='running')return
 if(!banks.has(ctx)){
  const buf=ctx.createBuffer(1,Math.ceil(1.85*ctx.sampleRate),ctx.sampleRate),arr=buf.getChannelData(0)
  let seed=5290
  for(let n=0;n<arr.length;n++){
   seed=(Math.imul(1664525,seed)+1013904223)>>>0
   arr[n]=seed/2147483648-1
  }
  banks.set(ctx,buf)
 }
 const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),vol=ctx.createGain()
 const t=ctx.currentTime+delay
 src.buffer=banks.get(ctx);f.type='bandpass';f.Q.value=q
 f.frequency.setValueAtTime(hz,t);f.frequency.exponentialRampToValueAtTime(end,t+length)
 vol.gain.setValueAtTime(0,t);vol.gain.linearRampToValueAtTime(level,t+Math.min(length*.76,attack))
 vol.gain.exponentialRampToValueAtTime(.0001,t+length)
 src.connect(f);f.connect(vol);vol.connect(output)
 src.start(t,.11);src.stop(t+length+.01)
}
