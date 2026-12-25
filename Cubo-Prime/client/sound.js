import {FOE} from '../src/content.js'
import {magic} from '../src/magic.js'
import {score,sweep,musicFor,battleFor} from './score.js'
import {downbeat} from '../src/encounter.js'
import {box} from './network.js'
export {narration} from './score.js'
let music,ctx,master,intensity=0,cinematic=false,silent=box.get('silent')===true,setting='alvorada'

// Oscillators are restricted to short UI feedback and spell effects.
const hz=n=>440*Math.pow(2,(n-69)/12)
function tone(n,duration=1,level=.04,delay=0,wave='sine',drop=0){
 if(!ctx||silent||ctx.state!=='running')return
 const A=ctx.currentTime+delay,osc=ctx.createOscillator(),gain=ctx.createGain()
 osc.type=wave;osc.frequency.value=hz(n)
 if(drop){osc.frequency.setValueAtTime(hz(n),A);osc.frequency.exponentialRampToValueAtTime(hz(n+drop),A+duration)}
 gain.gain.setValueAtTime(.0001,A);gain.gain.exponentialRampToValueAtTime(level,A+.016)
 gain.gain.exponentialRampToValueAtTime(.0001,A+duration)
 osc.connect(gain);gain.connect(master);osc.start(A);osc.stop(A+duration+.04)
}

function listen(){
 if(!music||cinematic||silent||document.hidden)return
 music.begin(setting)
 music.eclipse(intensity)
}
export function enable(){
 try{
  if(!ctx){
    ctx=new (window.AudioContext||window.webkitAudioContext)()
    master=ctx.createGain();master.gain.value=silent?0:.69;master.connect(ctx.destination)
    music=score(ctx,master)
  }
  if(!silent&&ctx.state!=='running')ctx.resume().catch(()=>{})
  listen()
 }catch{}
}
export function storySound(v){
 cinematic=v
 if(v)music?.fade()
 else queueMicrotask(listen)
 return {ctx,master}
}
export function note(i){if(!cinematic&&!silent&&!document.hidden)music?.note(i)}
export function preloadBattle(s){if(!silent)music?.anticipate(battleFor(s))}
export function scene(s,previous,wait=0,enter=false){
 const {id,accent}=musicFor(s,previous)
 setMusic(id,wait,enter,accent)
}
function setMusic(v,delay=0,enter=false,accent=null){
 if(v===setting&&!accent&&!enter)return
 setting=v;intensity=0
 if(silent||cinematic||document.hidden){music?.fade();return}
 music?.begin(v,delay,accent)
 if(!enter||!ctx||silent||document.hidden)return
 const rate=Math.max(.42,Math.min(1,delay/downbeat))
 sweep(ctx,master,0,.573*rate,384,6533,.264,.309*rate)
 sweep(ctx,master,.27*rate,.494,6110,352,.186,.026)
 tone(48,.543*rate,.097,0,'triangle',24)
 tone(91,.649,.137,.215*rate,'sine',-13)
 for(let j=0;j<9;j++)tone([86,93,100,101,105,110,98,103,112][j],.716-j*.036,.049,.31*rate+j*.032)
 tone(49,.74,.312,delay,'sine',-23)
 sweep(ctx,master,delay,.96,723,68,.334,.018)
}
export function eclipse(awakened){intensity=awakened?2:1;music?.eclipse(intensity)}
export const muted=()=>silent
export function toggle(){
 silent=!silent;box.set('silent',silent);enable()
 if(master)master.gain.setTargetAtTime(silent?0:.69,ctx.currentTime,.012)
 if(!silent)play('ok')
}
export function discovery(side){
 if(cinematic||silent||document.hidden)return
 if(side){
   const root=side===1?72:79
   tone(root,.42,.094,0,'triangle',-7)
   tone(root+7,.55,.07,.09)
   tone(root+12,.8,.058,.17)
 }else{
   play('gate')
   tone(57,.31,.079,0,'triangle',12)
   tone(54,.77,.21,.32,'sine',-21)
   tone(88,.91,.052,.34)
 }
}
export function play(id){
 if(cinematic||silent||document.hidden)return
 const seq={tap:[74],ok:[67,71,74],no:[53,46],gate:[52,59,64,67,71,76,83],hit:[45,53],item:[78,85]}
 ;(seq[id]||seq.tap).forEach((n,i)=>tone(n,id==='tap'?.16:id==='hit'?.34:.82,id==='tap'?.025:.085,i*.089,id==='hit'||id==='no'?'triangle':'sine',id==='hit'?-18:0))
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)ctx?.suspend().catch(()=>{})
 else if(ctx&&!silent)enable()
})
// The first tap on the title illustration also unlocks Web Audio on touch devices.
document.addEventListener('pointerup',enable,{once:true,passive:true})

// Different motifs for the Paladin, Berserker, Archer and each boss. Anchor attacks to game time.
const enemyMotifs=[[51,58,63,70],[58,55,46,35],[80,85,89,78],[41,48,55,43],[79,67,79,67],[39,32,37,27],[75,64,52,40],[49,58,66,69,77],[68,63,56,44,32],[33,40,45,52,57,64]]
export function conjure(a,now){
 if(silent||cinematic||document.hidden||a.applied||!ctx)return
 const i=a.actor,k=a.key,lead=(a.start-now)/1000,w=a.wind/1000
 if(a.kind==='form'){
   const rest=lead+w
   if(rest<.024)return
   music?.emphasis()
   sweep(ctx,master,0,rest,93,4978,.29,rest*.78)
   tone(35,rest,.108,0,'triangle',19)
   for(let j=0;j<7;j++){
     const at=rest-(7-j)*.116
     if(at>=0)tone(47+j*4,.997,.072,at,'sine',3)
   }
   return
 }
 const foe=i===FOE,notes=foe?enemyMotifs[k]:magic[i][k].sound
 if(lead+w<0)return
 const mist=i===2?5100:i===3?3480:i===0?2540:i===1?807:438
 sweep(ctx,master,Math.max(0,lead+w-.34),.471,138,mist,.129,.262)
 sweep(ctx,master,Math.max(0,lead+w-.038),.49,mist*1.7,170,i===2?.127:.152,.041)
 if(lead+w>.11)tone([53,39,68,57,38][i],Math.min(w,lead+w),.057,Math.max(0,lead),i%2?'triangle':'sine',foe?-9:12)
 notes.forEach((n,j)=>{
   const when=lead+w*(.127+j*.751/notes.length)
   if(when>=-.04)tone(n,.46+j*.068,i===1?.115:.086,Math.max(0,when),i===1||foe?'triangle':'sine',i===1?-6:0)
 })
 const gap=lead+w
 tone([76,64,92,81,60][i],(a.impact-a.start-a.wind)/1000+.1,.092,gap,'triangle',i===2?-21:-14)
}
export function impact(i,k){
 if(silent||cinematic||document.hidden||!ctx)return
 music?.emphasis()
 const foe=i===FOE,key=(foe?enemyMotifs[k]:magic[i][k].sound).at(-1)
 const support=i===0&&[1,2,3].includes(k)||i===3&&(k===1||k===3)
 if(support)sweep(ctx,master,.024,.693,680,7241,.086,.129,2.31)
 else{
   const stone=i===1&&k>=2||foe&&(k===5||k===8)
   const storm=i===2&&k===3
   sweep(ctx,master,0,stone?.79:.481,stone?481:storm?7560:3200,159,stone?.46:.202,.013)
   sweep(ctx,master,.026,.674,i===2?1462:389,61,.28,.017)
   if(storm)for(let j=0;j<3;j++)sweep(ctx,master,j*.071,.17,9140,749,.112,.008)
 }
 tone(support?48:47,.42,support?.112:.219,0,'sine',support?7:-22)
 if(support)for(const x of [0,4,7,12])tone(64+x,1.04,.087,x*.016,'sine')
 else{
  tone(key,.51,.09,.019,'triangle',-10)
  for(let j=0;j<(k===0?2:4);j++)tone((i===1||foe?46:71)+j*3,.48,.062,j*.049,'triangle',i===2?-11:-17)
 }
}

export function rebirth(){
 if(silent||cinematic||document.hidden||!ctx)return
 music?.emphasis()
 // A raspy call with two vocal registers and a falling tail.
 const voice=ctx.createBufferSource(),rate=ctx.sampleRate,length=1.84
 const buffer=ctx.createBuffer(1,Math.ceil(length*rate),rate),data=buffer.getChannelData(0)
 let phase=0,air=0,low=0
 for(let i=0;i<data.length;i++){
   const t=i/rate,u=t/length
   phase+=2*Math.PI*(92+164*Math.sin(Math.PI*u**.65)+8*Math.sin(49*t)+5*Math.sin(83*t))/rate
   air+=.34*(Math.random()*2-1-air)
   const voice=Math.sin(phase)+.65*Math.sin(phase*1.51)+.53*Math.sin(phase*2)+.35*Math.sin(phase*3.02)
   low+=.4*(Math.tanh(voice+.94*air)-low)
   data[i]=.41*low*(.8+.2*Math.sin(176*t))*Math.min(1,t*12,(1-u)*2.8)
 }
 voice.buffer=buffer;voice.connect(master);voice.start()
 tone(49,.781,.331,0,'sine',-24)
 sweep(ctx,master,0,1.21,3871,64,.26,.02)
 sweep(ctx,master,.052,.686,576,124,.27,.041)
 for(const [j,n] of [38,50,57,62,65,69,76,81].entries())tone(n,1.52-j*.06,.132-j*.008,j*.042,j<5?'triangle':'sine')
}
