import {town,crystalPos,investigating,designFor,reach,blocks,landmarks,lightColors,goods,shopLabel} from '../src/cities.js'
import {dist} from '../src/game.js'
import {activeIds,heroes} from '../src/content.js'

export function nearby(s,i,pos){
 if(s.phase==='portal')return !s.ready[i]&&dist(pos,[0,-4])<2.65?{title:'Entrar',name:'Portal',icon:'warp'}:null
 if(s.phase!=='walk'||s.solved[i])return null
 if(!investigating(s))return dist(pos,crystalPos(s,i))<=2?{title:'Ativar',name:'Cristal',icon:'gem'}:null
 let closest=reach,object=null
 designFor(s).spots.forEach((pt,k)=>{
   const d=dist(pos,pt.pos)
   if(d>closest)return
   closest=d
   const [title,icon]=({relic:['Examinar','sparkles'],water:['Fonte','droplet'],stage:['Tocar','music'],light:['Misturar','sun'],band:['Ouvir','music']})[pt.kind]||['Falar','user-round']
   object={title,icon,name:s.level===2?shopLabel(pt):pt.name,k}
 })
 return object
}
const spotColors=['#64c1ff','#ff7967','#6be6a4','#d2a2ff']
export function pointColor(p){
 return p.kind==='light'?lightColors[p.color]:spotColors[p.color]
}
export function symbol(p){
 if(p.kind==='visitor')return ['☾','☀','★'][p.badge]
 return {relic:'✦',shop:'◆',band:'♫',water:'◈',light:'✦',stage:'♬'}[p.kind]
}
export function plan(s,i,pos,big=false){
 const q=s.quest,city=town(s),map=designFor(s),focus=landmarks[city-1],team=activeIds(s)
 const details=(x,z,label,color='#fff',size=2.15)=>'<text x="'+x+'" y="'+(z+.713)+'" font-size="'+size+'" font-weight="900" fill="'+color+'" text-anchor="middle" stroke="#121832" stroke-width=".45" paint-order="stroke">'+label+'</text>'
 let result='<rect x="-25" y="-26.5" width="50" height="52" rx="4" fill="#101932" fill-opacity=".89" stroke="#ffedbc" stroke-opacity=".65" stroke-width=".46"/>'
 result+='<path d="M0-24V24M-23 0H23M-23 9H23M-23 -9H23" stroke="#92c1e3" stroke-width=".29" opacity=".35"/>'
 for(const [x,z,w,h] of blocks(city))result+='<rect x="'+(x-w)+'" y="'+(z-h)+'" width="'+2*w+'" height="'+2*h+'" rx="1" fill="#51688d" opacity=".7"/>'
 result+=details(0,-24.2,'N','#ffe098',big?2.33:4.72)
 if(big&&(s.level!==5||q.done))result+=details(...focus.pos,focus.label,'#e0edff',1.97)
 if(!q.done)map.spots.forEach((pt,k)=>{
   const [x,z]=pt.pos,seen=q.seen.includes(k)
   const good=q.basket.includes(k)||(pt.kind==='visitor'&&q.found.includes(k))||(pt.index!=null&&q.found.includes(pt.index)&&(pt.kind!=='band'||s.level===5))
   const unknown=pt.kind==='visitor'&&!seen
   const col=good?'#53ffbd':unknown?'#fff3cc':seen&&pt.kind!=='visitor'?'#a0abc2':pointColor(pt)
   if(s.level===2){
    if(!map.list.includes(pt.item))return
    if(big){
      result+='<g class="offer">'+details(x,z-.55,goods[pt.item],good?'#53ffbd':pointColor(pt),2.05)+details(x,z+1.69,(good?'✓ ':'')+pt.price+' moedas',good?'#53ffbd':'#ffe298',1.85)+'</g>'
      return
    }
   }
   if(big){
    result+=details(x,z,good?'✓':q.failed.includes(k)?'×':unknown?'?':symbol(pt),col,3.678)
    if(!unknown)result+=details(x,z+2.35,pt.name,col,1.931)
   }else result+='<circle cx="'+x+'" cy="'+z+'" r="'+(seen?1.01:1.454)+'" fill="'+col+'"/>'
 })
 else for(const j of team){
   if(s.solved[j])continue
   const [x,z]=crystalPos(s,j)
   result+='<path transform="translate('+x+' '+z+')" d="M0-1.9L1.41 0L0 1.9L-1.41 0Z" fill="'+heroes[j].color+'"/>'
 }
 for(const j of [...team.filter(k=>k!==i),i]){
   if(!s.players[j]||s.players[j].bot)continue
   const [x,z]=j===i?pos:s.pos[j]
   result+='<g '+(big?'':'id="dot'+j+'"')+' transform="translate('+x+' '+z+')"><circle r="'+(j===i?1.95:1.315)+'" fill="'+heroes[j].color+'" stroke="'+(j===i?'#fff':'#17172c')+'" stroke-width=".657"/><circle r=".621" fill="#121631"/></g>'
 }
 return '<svg viewBox="-26 -27 52 53" class="'+(big?'plan':'radar')+'" aria-hidden="true">'+result+'</svg>'
}
export function updateDots(s,i,pos){
 for(const j of activeIds(s)){
   const node=document.getElementById('dot'+j)
   if(!node)continue
   const [x,z]=j===i?pos:s.pos[j]
   const val='translate('+x.toFixed(1)+' '+z.toFixed(1)+')'
   if(node.getAttribute('transform')!==val)node.setAttribute('transform',val)
 }
}
