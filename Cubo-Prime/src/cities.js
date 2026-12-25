import {activeIds,gemPos,spawns} from './content.js'
import {regionOf,encounter,sideFor,isBeyond} from './saga.js'
import {trailDesign,trailGoal,trailJournal,trailTalk,trailPick} from './trails.js'
import {rng} from './questions.js'

// Coordinates are shared by the server, field, 2D fallback and journal. North = −Z.
export const town=s=>s.phase==='walk'?regionOf(s):0
export const fieldNames=['Feira de Aurélia','Praça de Porto Coral','Festa de Celéstia']
export const cityBounds=[-23,23,-25,24]
export const reach=2.72
export const crystalPos=(s,i)=>town(s)?[[-5.4,-21],[-1.8,-22],[1.8,-22],[5.4,-21]][i]:gemPos(i)
export const spawn=(s,i)=>town(s)?[[-4.2,20.5],[-1.4,21.5],[1.4,21.5],[4.2,20.5]][i]:spawns(i)
export const investigating=s=>Boolean(town(s)&&!s.quest?.done)
export const goods=['flores','frutas','pães','relógios']
const awnings=['azul','vermelho']
export const pigments=['#126ac0','#df3046','#098c6b','#8741b1']
const colors=['azul','vermelho','verde','roxo']
const tokens=['lua','sol','estrela']
export const notes=['Dó','Mi','Sol']
const lamps=['ciano','magenta','amarelo']
export const lightColors=['#26eeff','#ff58e4','#ffd341']
export const lightPairs=[[1,2],[0,2],[0,1]]
export const sources=['vermelho','verde','azul']
const water=['Gelo','Água','Vapor']
const booths=[[-5.84,11.5],[5.84,11.5],[-17,4],[17,4],[-8,-5],[8,-5],[-17,-13],[17,-13]]
const merchants=['Iara','Bento','Lupi','Dora','Téo','Luma','Milo','Tainá']
const plaza=[[-16,13],[10,16],[-9,6],[18,5],[-18,-3],[8,-3],[-8,-11],[15,-16],[-9,17],[17,13],[-12,-17],[1,-12]]
const residents=['Lia','Caio','Mara','Davi','Íris','Ravi','Bia','Zeca','Liz','Noé','Cora','Nico']
const stage=[0,-12],band=[[-14,13],[16,4],[-17,-10]],projectors=[[16,14],[-15,1],[13,-13]]
const relicSites=[booths,plaza.slice(0,8),[...band,...projectors,[4,-7],[-6,8]]]
const basins=[[-15,-10],[15,-9],[0,13]]
const trees=[
 [[-19,18],[19,18],[-18,-5],[18,-5],[-9,-16],[9,-16]],
 [[-20,6],[20,-2],[-8,12],[9,10],[-6,-17],[7,-16]],
 [[-20,16],[-11,-5],[10,14],[19,-5],[-10,-18],[10,-18]]
]
export const landmarks=[
 {pos:[0,1],label:'Sino',size:2.15},
 {pos:[0,0],label:'Fonte',size:3.55},
 {pos:[0,-14.5],label:'Palco',size:4.9}
]
export const shadeTrees=city=>trees[city-1]
const areas=trees.map((row,i)=>{
 const obs=row.map(([x,z])=>[x,z,1.14,1.14])
 const {pos:[x,z],size}=landmarks[i]
 obs.push([x,z,size,i===2?2.15:size])
 if(!i)for(const [a,b] of booths)obs.push([a,b-2.02,2.48,1.41])
 if(i===1)for(const [a,b] of basins)obs.push([a,b-1.36,1.43,1.24])
 if(i===2)for(const [a,b] of projectors)obs.push([a,b-1.06,1,.91])
 return obs
})
export const blocks=city=>areas[city-1]
export const blocked=(city,x,z)=>areas[city-1]?.some(([a,b,w,h])=>Math.abs(x-a)<w-.001&&Math.abs(z-b)<h-.001)
export function limitPoint(s,p){
 const [x0,x1,z0,z1]=town(s)?cityBounds:[-6.2,6.2,s.phase==='fight'?-3.3:-6,s.phase==='fight'?7:10]
 return [Math.max(x0,Math.min(x1,p[0])),Math.max(z0,Math.min(z1,p[1]))]
}
// Ground footprints leave a ring within reach for talking to each character.
export function residentsAt(s){
 const people=designFor(s).spots.filter(p=>['shop','visitor','band'].includes(p.kind)).map(p=>p.pos)
 if(!s.quest?.done)people.push([-3.6,16.4])
 return people
}
export const personalSpace=1.52
export function besideLeader(s,pos,side){
 const people=residentsAt(s),city=town(s)
 // Close ranks on narrow streets and fall in behind the leader at stalls.
 for(const [dx,dz] of [[2,.66],[1.8,1.5],[1.55,2.2],[1,2.8],[1.65,-1],[.8,-2],[.35,1.6]]){
   const [x,z]=limitPoint(s,[pos[0]+side*dx,pos[1]+dz])
   if(!blocked(city,x,z)&&people.every(([u,v])=>Math.hypot(x-u,z-v)>=personalSpace))return [x,z]
 }
 return pos
}
export function walkStep(s,from,dx,dz){
 const city=town(s),p=limitPoint(s,[from[0]+dx,from[1]+dz])
 if(city){
  const people=residentsAt(s)
  // Old saves can start inside a footprint. Allow motion out of it.
  const busy=(x,z)=>blocked(city,x,z)||people.some(([u,v])=>
    Math.hypot(x-u,z-v)<Math.min(personalSpace,Math.hypot(from[0]-u,from[1]-v)))
  if(busy(p[0],from[1]))p[0]=from[0]
  if(busy(p[0],p[1]))p[1]=from[1]
 }
 return p
}
function shuffle(arr,r){
 const a=[...arr]
 for(let i=a.length-1;i>0;i--){
   const k=r(i+1);[a[i],a[k]]=[a[k],a[i]]
 }
 return a
}
function design(level,seed){
 const r=rng(seed+84963*level)
 if(level<=2){
  const target=r(8),order=shuffle([0,1,2,3,4,5,6,7],r)
  const left=shuffle([0,2,4,6].filter(i=>i!==target),r).slice(0,2)
  const right=shuffle([1,3,5,7].filter(i=>i!==target),r).slice(0,2)
  const list=shuffle([0,1,2,3],r).slice(0,3)
  const lower=[2+r(3),3+r(2),2+r(3),4+r(3)],cheaper=lower.map(()=>r(2))
  const shops=booths.map((pos,k)=>{
    const item=order[k]%4,color=Math.floor(order[k]/4)
    const price=lower[item]+(cheaper[item]===color?0:2+r(4))
    return {kind:'shop',pos,name:merchants[k],item,color,price,witness:left.includes(k)?1:right.includes(k)?2:0,
      label:goods[item]+' · toldo '+awnings[color]}
  })
  return {spots:shops,target,list,budget:list.reduce((a,n)=>a+lower[n],0)}
 }
 if(level<=4){
  const order=shuffle([...plaza.keys()],r),reverse=Boolean(r(2))
  const spots=plaza.map((pos,k)=>{
    const badge=order[k]%3,color=Math.floor(order[k]/3)
    return {kind:'visitor',name:residents[k],pos,color,badge,label:tokens[badge]+' · manto '+colors[color]}
  })
  const wanted=shuffle([r(2)?0:2,r(2)?7:11,r(2)?4:6],r)
  if(level===4)basins.forEach((pos,k)=>spots.push({kind:'water',name:water[k],pos,color:k,index:k,label:'Fonte do porto'}))
  return {spots,wanted,reverse,order:reverse?[2,1,0]:[0,1,2]}
 }
 const song=shuffle([0,1,2],r),order=shuffle([0,1,2],r)
 const spots=band.map((pos,k)=>({kind:'band',name:['Sol','Nilo','Lua'][k],color:k,index:order.indexOf(k),pos,
  note:song[order.indexOf(k)],label:['Tambor','Lira','Flauta'][k]}))
 if(level===5)spots.push({kind:'stage',name:'Palco',pos:stage,color:3,label:'Ensaio do trio'})
 else projectors.forEach((pos,k)=>spots.push({kind:'light',name:'Farol '+lamps[order[k]],color:order[k],pos,index:k,label:'Mistura de luz'}))
 return {spots,song}
}
// A single cached immutable layout. Room state only carries progress, never duplicated dialogue.
let last
export function designFor(s){
 const side=sideFor(s)
 if(!last||last.level!==s.level||last.seed!==s.seed||last.side!==side){
  const plan=isBeyond(s.level)?trailDesign(s,rng((s.seed^Math.imul(s.level,0x9e3779b1)^side)>>>0),relicSites[regionOf(s)-1]):design(s.level,s.seed)
  last={level:s.level,seed:s.seed,side,...plan}
 }
 return last
}
export function newQuest(done=false){
 return {seen:[],found:[],failed:[],basket:[],done}
}
const basketWith=(s,d,k)=>s.quest.basket.filter(i=>d.spots[i].item!==d.spots[k].item).concat(k)
export const shopLabel=p=>goods[p.item]+' · '+p.price
export const basketCost=(s,b=s.quest.basket)=>b.reduce((v,i)=>v+designFor(s).spots[i].price,0)
export function hints(s){
 const q=s.quest,d=designFor(s),goal=d.spots[d.target]
 return [1,2].map(n=>q.seen.some(i=>d.spots[i].witness===n)?
  n===1?'Vendia '+goods[goal.item]:'Toldo '+awnings[goal.color]:null)
}
const picture=person=>tokens[person.badge]+' e manto '+colors[person.color]
const firstCap=s=>s[0].toUpperCase()+s.slice(1)
export const siteTitle=s=>isBeyond(s.level)?encounter(s).district:fieldNames[town(s)-1]
export function objective(s){
 if(!investigating(s))return 'Cristais ao norte'
 if(isBeyond(s.level))return trailGoal(s,designFor(s))
 const q=s.quest,d=designFor(s),n=q.found.length
 switch(s.level){
  case 1:{
   const h=hints(s),count=h.filter(Boolean).length
   return count===2?firstCap(goods[d.spots[d.target].item])+' · '+h[1].toLowerCase():count===1?(h[0]?'Ouça o lado leste':'Ouça o lado oeste'):'Ouça os feirantes'
  }
  case 2:return 'Cesta '+q.basket.length+'/3 · Saldo '+(d.budget-basketCost(s))
  case 3:return firstCap(picture(d.spots[d.wanted[n]]))
  case 4:return 'Fontes · '+(d.reverse?'esfriar':'aquecer')+' '+n+'/3'
  case 5:return n<3?'Músicos '+n+'/3':'Toque no palco'
  case 6:return 'Acenda os faróis '+n+'/3'
 }
}
export function journal(s){
 const q=s.quest,d=designFor(s),n=q.found.length
 if(isBeyond(s.level)&&!q.done)return trailJournal(s,d)
 if(q.done)return ['Desafio concluído',activeIds(s).length===1?'Seu cristal surgiu ao norte. Ative-o para seguir.':'Os cristais surgiram ao norte. Cada herói deve ativar o da sua cor.']
 switch(s.level){
  case 1:{
   const [a,b]=hints(s)
   return ['O rastro da faísca',a&&b?'Mostre a faísca a quem combina com as duas pistas.':'Converse nos dois lados da feira. Só alguns viram de onde veio a faísca.',a||'Oeste · Qual produto?',b||'Leste · Qual toldo?']
  }
  case 2:return ['A cesta da ponte','Compare os preços no mapa e reserve os três produtos. Saldo da feira · '+(d.budget-basketCost(s))+' de '+d.budget+' moedas',...d.list.map(item=>{
    const got=q.basket.map(k=>d.spots[k]).find(v=>v.item===item)
    return (got?'✓ ':'○ ')+firstCap(goods[item])+(got?' · '+got.name+' · '+got.price:'')
  })]
  case 3:return ['Mensageiros do porto','Encontre os três na multidão. Cada um revela como reconhecer o próximo.','Selo '+(n+1)+'/3 · '+picture(d.spots[d.wanted[n]])]
  case 4:return ['O ciclo da água',d.reverse?'Ative as fontes na ordem do resfriamento. Comece pelo estado gasoso.':'Ative as fontes na ordem do aquecimento. Comece pelo estado sólido.','Ligadas · '+(q.found.map(i=>water[i]).join(' → ')||'nenhuma')]
  case 5:return ['O acorde do tempo','Procure o trio de músicos e repita a melodia no palco.',...d.song.map((x,j)=>(j+1)+'ª nota · '+(q.found.includes(j)?notes[x]:'?'))]
  case 6:return ['Luzes do portal','Misture duas luzes em cada farol. Os músicos conhecem as combinações.',...d.spots.slice(3).map(p=>p.name+(q.found.includes(p.index)?' · aceso':' · apagado'))]
 }
}
function basinHint(reverse,k,n){
 const lines=reverse?
  ['Olhe a névoa. Comece pelo que sobe da chaleira.','O vapor forma gotinhas ao esfriar.','A água líquida fica entre o vapor e o gelo.','No frio extremo, até a água do porto congela.','A última fonte é sólida.','Primeiro procure o estado gasoso.']:
  ['Uma pedra de gelo derrete na minha mão.','Comece pelo que é sólido.','No meio da sequência, encha um copo.','A poça vira vapor quando esquenta.','A última fonte é gasosa.','Primeiro procure o gelo do mercado.']
 if(n===2)return reverse?'Só falta congelar a água.':'Só falta fazer a água ferver.'
 return lines[(k+n)%lines.length]
}
export function dialogue(s,k){
 const q=s.quest,d=designFor(s),a=d.spots[k],n=q.found.length
 if(isBeyond(s.level)&&!q.done)return trailTalk(s,d,k)
 if(q.done)return ['Cristais ao norte!']
 switch(s.level){
  case 1:{
    const target=d.spots[d.target],side=a.pos[0]<0?'oeste':'leste'
    const text=a.witness===1?'A faísca saiu da banca de '+goods[target.item]+'!':
     a.witness===2?'Vi a luz sob um toldo '+awnings[target.color]+'!':
     ['Pergunte a quem abriu a feira.','Por aqui viram a cor do toldo.','A oeste viram o produto.','Já estava escuro quando cheguei.'][k%4]
    const guess=hints(s).every(Boolean)
    return [q.failed.includes(k)?'Não foi aqui. Confira produto e toldo.':text,
      guess&&!q.failed.includes(k)?'Mostrar a faísca':'',a.witness?'Pista do '+side:'']
  }
  case 2:{
    const team=activeIds(s),egg=k===7&&team.includes(3)?'Tainá serve cacau quente a Noronha. ':''
    const wants=d.list.includes(a.item),have=q.basket.includes(k),other=q.basket.some(i=>d.spots[i].item===a.item)
    if(!wants)return [egg+'Esse produto não está na lista. Veja as bancas no mapa.']
    if(have)return [egg+'Já está na cesta. Para trocar, visite a outra banca de '+goods[a.item]+'.']
    const price=a.price+' moedas',total=basketCost(s,basketWith(s,d,k))
    if(total>d.budget)return [egg+'Custa '+price+'. Compare os preços no mapa e troque uma reserva por outra mais barata.']
    const old=q.basket.find(i=>d.spots[i].item===a.item)
    return [egg+(other?'Trocar a reserva de '+d.spots[old].price+' por '+price+'?':'Custa '+price+'. Coloco na cesta?'),other?'Trocar reserva':'Reservar']
  }
  case 3:return [k===d.wanted[n]?'Achei vocês! Leve o selo.':q.found.includes(k)?'Procure '+picture(d.spots[d.wanted[n]])+'.':
     'O mensageiro usa '+picture(d.spots[d.wanted[n]])+'.',k===d.wanted[n]?'Receber selo':'']
  case 4:{
    const chess=k===0&&activeIds(s).includes(0)?'Gustavo saúda a guarda do cais. ':''
    return a.kind==='water'?[q.found.includes(a.index)?'Já ativei esta fonte.':journal(s)[1],q.found.includes(a.index)?'':'Ativar fonte']:
      [chess+basinHint(d.reverse,k,n)]
  }
  case 5:{
    const spark=a.kind==='stage'&&activeIds(s).includes(2)?'Samuel afina o arco com o sino. ':''
    return a.kind==='band'?['Eu toco a '+(a.index+1)+'ª nota. É '+notes[a.note]+'!','',a.label]:
      [spark+(n===3?'Repita as três notas.':'Ouça os três músicos.')]
  }
  case 6:{
    const blade=k===0&&a.kind==='band'&&activeIds(s).includes(1)?'Alexandre ergue o espadão em saudação. ':''
    return a.kind==='band'?[blade+'O farol '+lamps[k]+' precisa de luz '+['verde e azul','vermelha e azul','vermelha e verde'][k]+'.']:
      [q.found.includes(a.index)?'A luz voltou!':'Misture duas luzes.']
  }
 }
}
export const solvedCopy=['A faísca revela a Fênix.','Cesta entregue. Nix vigia a ponte.','Os selos revelam a Medusa.','A água desperta o Leviatã.','O sino chama o Oráculo.','As luzes revelam Atlas.']
// Validated at the current location after every room revision. Repeating a discovery is safe.
export function investigate(s,k,choice){
 const d=designFor(s),p=d.spots[k],q=s.quest
 if(!q.seen.includes(k))q.seen.push(k)
 if(s.level===5&&p.kind==='band'&&!q.found.includes(p.index))q.found.push(p.index)
 if(choice===undefined)return
 if(isBeyond(s.level))return trailPick(s,d,k)
 switch(s.level){
  case 1:
   if(!hints(s).every(Boolean))return 'Obtenha as duas pistas primeiro.'
   if(k!==d.target){
    if(!q.failed.includes(k))q.failed.push(k)
    return
   }
   q.done=true;return
  case 2:{
    if(!d.list.includes(p.item))return 'Esse produto não está na lista.'
    const items=basketWith(s,d,k)
    if(basketCost(s,items)>d.budget)return 'Faltam moedas. Troque uma reserva por outra mais barata.'
    q.basket=items
    q.done=items.length===3;return
  }
  case 3:
   if(q.found.includes(k))return
   if(d.wanted[q.found.length]!==k)return 'Confira o símbolo e o manto.'
   q.found.push(k);break
  case 4:
   if(p.kind!=='water')return 'Procure uma fonte.'
   if(q.found.includes(p.index))return
   if(d.order[q.found.length]!==p.index)return d.reverse?'O que vem antes ao esfriar? Pergunte a um morador.':'O que vem antes ao aquecer? Pergunte a um morador.'
   q.found.push(p.index);break
  case 5:
   if(p.kind!=='stage'||q.found.length!==3)return 'Escute os três músicos e vá até o palco.'
   if(!Array.isArray(choice)||choice.length!==3||!d.song.every((x,i)=>x===choice[i]))return 'A ordem está diferente. Ouça de novo e tente outra vez.'
   q.done=true;return
  case 6:
   if(p.kind!=='light')return 'Procure um farol.'
   if(q.found.includes(p.index))return
   if(!Array.isArray(choice)||choice.length!==2||!lightPairs[p.color].every(x=>choice.includes(x)))return 'Outra cor! Os músicos sabem quais luzes misturar.'
   q.found.push(p.index);break
 }
 q.done=q.found.length===3
}
