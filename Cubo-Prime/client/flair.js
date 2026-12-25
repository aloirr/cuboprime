import {FOE} from '../src/content.js'
import {icon} from './widgets.js'
import {modelOf} from '../src/saga.js'

// Static markup, finite CSS bursts. Synced camera inserts use the shared action clock.
export function dust(n=14){
 let sparks=''
 for(let i=0;i<n;i++){
   const x=(i*47+9)%99,y=(37*i+21)%92,a=(i*29)%17
   sparks+='<i style="left:'+x+'%;top:'+y+'%;--t:-'+(a*.39).toFixed(2)+'s;--d:'+(4.1+a*.16).toFixed(2)+'s"></i>'
 }
 return '<div class="airGlow" aria-hidden="true">'+sparks+'</div>'
}
export function crest(name,color,extra=''){
 return '<div class="runeBurst '+extra+'" aria-hidden="true" style="--glow:'+color+'"><i></i><b></b>'+icon(name)+'</div>'
}
export function guardian(s){
 const n=modelOf(s),j=Math.max(0,n-2)
 return '<span aria-hidden="true" class="bossArt '+(n===1?'firebird':'')+'" style="background-position:'+j%3*50+'% '+Math.floor(j/3)*50+'%"></span>'
}
export function cutIn(s){
 const {actor,key,echo}=s.action
 // The first technique shows the caster. Later, reserve the panel for finishers.
 if(actor===FOE||echo||!key||key<4&&s.turn!==1)return ''
 return '<div class="soulFlash soul'+actor+'" id="soulFlash" aria-hidden="true"><div></div><i></i></div>'
}
export function channelFrame(p){
 const cut=document.getElementById('soulFlash')
 if(!cut)return
 // A late network frame never replays an insert over the impact.
 const enter=Math.min(1,Math.max(0,p/.17)),exit=Math.min(1,Math.max(0,(p-.62)/.21))
 cut.style.transform='translateX('+(-109*(1-enter)**3+29*exit*exit+8*p)+'%) skewY(-4deg)'
 cut.style.opacity=Math.max(0,Math.min(enter,1-exit))
}
export function pulse(kind,tint,symbol='',announcement=''){
 const target=document.getElementById('moment')
 if(!target)return
 const glyph=symbol?icon(symbol):''
 const line=announcement?'<span>'+announcement+'</span>':''
 // Replacing a burst at a new event keeps only one active, even after reconnects.
 target.innerHTML='<div class="attune '+kind+'" style="--glow:'+tint+'"><i></i><i></i><b></b>'+glyph+line+'</div>'
 const el=target.firstElementChild
 el.addEventListener('animationend',ev=>{if(ev.target===el)el.remove()})
}
