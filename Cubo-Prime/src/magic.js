import {FOE} from './content.js'
import {member} from './party.js'
import {encounter,isBeyond,modelOf} from './saga.js'
import {forms,formOf,transforming} from './forms.js'
// Total lifetime and impact time are independent of the authoritative combat cooldown.
const cast=(color,duration,impact,sound)=>({color,duration,impact,sound})
export const magic=[
 [cast('#65ceff',1.04,.47,[67,79,86]),cast('#65ffb3',1.46,.49,[72,76,79,84,91]),cast('#ffda6e',1.31,.53,[43,55,67,74]),cast('#3cf7ff',1.54,.83,[50,57,62,69,74]),cast('#d2a3ff',1.61,.84,[48,60,67,75,84])],
 [cast('#51ffc1',1.03,.42,[49,43,36]),cast('#ff602c',1.34,.5,[33,40,45,52]),cast('#ffae2f',1.29,.72,[40,38,36,31]),cast('#25ffdc',1.49,.71,[57,52,45,33]),cast('#c482ff',1.65,.96,[36,39,43,51,31])],
 [cast('#ff9c1b',.97,.4,[76,88,95]),cast('#ffdb58',1.4,.72,[83,76,79,71,74,67]),cast('#ff5b25',1.36,.62,[88,79,64,48]),cast('#7db4ff',1.5,.65,[55,79,50,86,38]),cast('#ffd435',1.66,.89,[60,67,76,79,84,91])],
 [cast('#c997ff',1.01,.44,[62,74,81]),cast('#74f8eb',1.35,.52,[69,74,81,86]),cast('#a58bff',1.44,.68,[57,64,71,79,86]),cast('#ffc86b',1.42,.63,[64,69,74,78]),cast('#f0a6ff',1.64,.88,[50,62,74,81,93])]
]
export const threats=[
  ['Asas de Brasa','#ff783b','wings'],
  ['Garras da Meia-Noite','#ed69cb','claws'],
  ['Prisão de Cristal','#e2a2ff','prism'],
  ['Maré Voraz','#50deff','wave'],
  ['Minuto Partido','#f2bcff','clock'],
  ['Abalo de Atlas','#ffae57','quake'],
  ['Três Luas Negras','#ff42ae','moon'],
  ['Espiral da Fossa','#5783ff','vortex'],
  ['Queda do Firmamento','#ff8651','meteor'],
  ['Coroa do Vazio','#d86bff','eclipse']
].map(([name,color,shape])=>({name,color,shape}))
export function castColor(a){
 if(a.actor!==FOE)return magic[a.actor][a.key].color
 if(a.rapid||a.kind==='form')return forms[a.key].color
 return a.enraged?'#ff185f':threats[a.key].color
}
export function enemySpell(s){
 if(transforming(s))return formOf(s).name
 if(s.awakened)return formOf(s).power
 if(isBeyond(s.level))return encounter(s).strike
 return s.level===10&&(s.action?.actor===FOE?s.action.enraged:s.finalWave)?'Noite Eterna':threats[modelOf(s)-1].name
}
export const activeName=s=>s.action?.actor===FOE?enemySpell(s):s.action?member(s,s.action.actor).skills[s.action.key].name:''
export function timing(actor,key,delay=0,rapid=false){
 if(actor===FOE&&rapid)return {wind:555,length:865,hit:555+422,total:1590}
 const foe=actor===FOE
 const wind=foe?948:779+Math.round(delay*143)
 const length=foe?1190:Math.round(magic[actor][key].duration*1000)
 const impact=foe?588:Math.round(magic[actor][key].impact*1000)
 return {wind,length,hit:wind+impact,total:wind+length+(foe?261:Math.round(83+delay*56))}
}
export function shotTime(action,now){
 if(!action)return null
 // A room response may already contain the impact before local clock correction.
 if(action.applied)now=Math.max(now,action.impact)
 const elapsed=Math.max(0,now-action.start)
 const flight=action.impact-action.start-action.wind
 const travel=elapsed-action.wind
 const lead=action.kind==='form'?0:Math.min(68,flight*.15)
 const frame=travel<flight?Math.min(flight,travel*flight/Math.max(1,flight-lead)):travel
 return {actor:action.actor,key:action.key,elapsed,charge:Math.min(1,elapsed/action.wind),release:Math.max(0,Math.min(1,frame/action.length)),hit:(now-action.impact)/1000}
}
