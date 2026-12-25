import {FOE} from './content.js'
import {modelOf,encounter,isBeyond} from './saga.js'
// Second forms use half of the maximum in this encounter, including a retry.
export const forms=[
 ['Fênix de Safira','Sol Azul','#28dbff','#ffe28e','plumes'],
 ['Nix Lunar','Lua Cortante','#ff6643','#ffc96c','crescent'],
 ['Medusa Imperial','Jardim de Cristal','#53ffcf','#ffd668','spires'],
 ['Leviatã Abissal','Dilúvio','#ca84ff','#ff6da8','fins'],
 ['Oráculo Infinito','Hora Zero','#ff386d','#ffda90','dial'],
 ['Atlas Sísmico','Ruptura','#ff7637','#ffe56e','mantle'],
 ['Nix Escarlate','Tríplice Caçada','#ff214e','#ffe279','crescent'],
 ['Leviatã Astral','Olho do Furacão','#13fbae','#ffdb5f','fins'],
 ['Atlas Vulcânico','Chuva de Fogo','#ff461e','#ffc339','mantle'],
 ['Umbra Absoluto','Sol Negro','#ffc745','#ff2268','eclipse']
].map(([name,power,color,trim,shape])=>({name,power,color,trim,shape}))
export function formOf(s){
 const f=forms[modelOf(s)-1]
 if(!isBeyond(s.level))return f
 const b=encounter(s)
 return {...f,name:b.form,power:b.ultimate,trim:b.tone}
}
export const restoredLife=s=>Math.round(s.maxBoss/2)
export const transforming=s=>s.action?.kind==='form'
export const counterReady=s=>!!s.awakened&&s.turn===s.rushAt
const wind=3900,length=2400
export function collapse(hit){
 const ease=u=>{u=Math.min(1,Math.max(0,u));return u*u*(3-2*u)}
 return ease((hit+3.9)/.96)*(1-ease((hit+2.1)/1.76))
}
export const aliveAgain=(s,now)=>({
 kind:'form',actor:FOE,key:modelOf(s)-1,id:[s.epoch,s.turn,'rise'].join('.'),
 start:now,wind,length,impact:now+wind,until:now+wind+length,applied:false,
 target:s.pos.map(p=>p.slice()),zones:[]
})
