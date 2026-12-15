import {encounter,sideFor} from './saga.js'

// A discovery belongs to the party. A player can always inspect a device
// without committing, and a second reader cannot consume it twice.
const order=(task,tip,items,extra)=>({kind:'order',task,tip,items,extra})
const select=(task,tip,items,extra)=>({kind:'select',task,tip,items,extra})
const balance=(task,tip,unit,items,extra)=>({kind:'balance',task,tip,unit,items,extra})
const trail={
 11:[
  order('Restaure o crescimento das plantas.','Procure primeiro o que se planta na terra.',['Semente','Broto','Flor'],['Vaso','Pedra']),
  order('Ordene as páginas da mais antiga à mais nova.','A data menor vem primeiro.',['Ano 108','Ano 203','Ano 301'],['Capa','Índice'])],
 12:balance('Leve duas velas com o peso exato.','Subtraia o peso da primeira vela do total.','kg',[4,9],[3,6,8]),
 13:select('O ímã atrai quais duas peças?','Busque ferro ou aço comum.',['Ferro','Aço comum'],['Vidro','Madeira','Cobre']),
 14:[
  order('Faça o barco zarpar.','Embarque antes de levantar a âncora e aproveite o vento no fim.',['Embarcar','Erguer âncora','Içar velas'],['Atracar','Descer velas']),
  select('Separe os três frutos antes de encher o barco.','Folhas e raízes ficam na horta.',['Maçã','Caju','Manga'],['Alface','Cenoura'])],
 15:order('Siga as ondas da frequência mais baixa para a mais alta.','O número em Hz indica quantas ondas passam a cada segundo.',['12 Hz','24 Hz','48 Hz','96 Hz'],['Ruído']),
 16:balance('Feche o circuito com duas baterias em série.','Some as tensões em volts das duas baterias.','V',[3,6],[2,5,10]),
 17:select('Reúna três múltiplos de 3.','Conte de três em três.',['6','15','21'],['8','17']),
 18:[
  order('Monte a frase perdida da partitura.','A primeira palavra é o nome do navio.',['Aurora','pede','socorro'],['ontem','voltou']),
  select('Abra apenas as correntes com números primos.','Um primo tem exatamente dois divisores.',['2','7','13'],['1','9'])],
 19:order('Ordene os tempos do menor ao maior.','Compare todas as medidas em segundos.',['Meio minuto','45 s','1 minuto','2 minutos'],['Sem ponteiro']),
 20:balance('Equilibre as lentes com três contrapesos.','Teste dois números e confira quanto falta para chegar ao total.','g',[2,4,7],[6,10]),
 21:[
  order('Vá do mais frio ao mais quente.','O número negativo fica abaixo de zero.',['−5 °C','0 °C','12 °C','24 °C'],['Sem sensor']),
  select('Ache os três planetas do Sistema Solar.','A Lua é um satélite e o Sol é uma estrela.',['Vênus','Terra','Marte'],['Lua','Sol'])],
 22:order('Mude a escala do mapa, do menor comprimento ao maior.','Converta tudo para centímetros.',['2 cm','20 cm','1 m','3 m'],['2 kg']),
 23:select('Carregue a bateria nas três fontes renováveis.','O que o Sol, o vento e os rios têm em comum?',['Solar','Eólica','Hidráulica'],['Carvão','Petróleo']),
 24:[
  balance('Combine dois tanques sem deixar combustível para trás.','Procure o complemento da capacidade do seu primeiro tanque.','L',[7,12],[4,10,14]),
  order('Ligue as lanternas da menor potência à maior.','Procure o símbolo W de watt.',['5 W','10 W','20 W','40 W'],['12 V'])],
 25:balance('Gaste o vale inteiro em três bancas.','Compare os preços antes de reservar. A loja de heróis usa outra bolsa.','moedas',[5,8,12],[2,17]),
 26:order('Reconstrua o compasso que dobra a cada passo.','Comece com duas batidas e multiplique por dois.',['2','4','8','16'],['12']),
 27:[
  select('Quem recebeu vocês nas três cidades?','Pense na guardiã, no capitão e na anfitriã da festa.',['Dália','Anselmo','Estela'],['Umbra','Atlas']),
  order('Reacenda os cometas do mais lento ao mais veloz.','Todas as velocidades estão em metros por segundo.',['3 m/s','9 m/s','14 m/s','21 m/s'],['3 kg'])]
}
const types={order:'Sequência',select:'Coleta',balance:'Equilíbrio'}
export function trailDesign(s,r,pos){
 const set=trail[s.level],job=Array.isArray(set)?set[sideFor(s)]:set
 const {kind,items,extra,task,tip,unit}=job
 const offset=kind==='balance'&&unit!=='V'?r(5):0
 const total=kind==='balance'?items.reduce((a,v)=>a+v+offset,0):0
 const list=items.concat(extra)
 // Pick from all parts of town, always leave a destination on the far side.
 const indexes=[r(2),2+r(2),4+r(2),6+r(2)]
 indexes.push(pos.map((_,j)=>j).filter(j=>!indexes.includes(j))[r(4)])
 const assignments=list.map((_,i)=>i)
 for(let n=assignments.length-1;n>0;n--){
   const j=r(n+1);[assignments[n],assignments[j]]=[assignments[j],assignments[n]]
 }
 const spots=assignments.map((idx,k)=>{
   const n=list[idx],value=typeof n==='number'?n+offset:0
   const name=unit?value+' '+unit:n
   return {pos:pos[indexes[k]],name,value,kind:'relic',index:k,color:k%4,label:types[kind],idx}
 })
 return {kind,spots,total,unit,task,tip,needed:items.length}
}
const carried=(s,d)=>s.quest.found.reduce((n,j)=>n+d.spots[j].value,0)
const remaining=(s,d)=>d.total-carried(s,d)
export function trailGoal(s,d){
 const n=s.quest.found.length
 if(d.kind==='balance')return 'Faltam '+remaining(s,d)+' '+d.unit
 return (d.kind==='order'?'Sequência ':'Coleta ')+n+'/'+d.needed
}
export function trailJournal(s,d){
 const items=s.quest.found.map(i=>d.spots[i].name)
 const line=d.kind==='balance'?' Meta de '+d.total+' '+d.unit+'.':''
 return [encounter(s).district,d.task+line,trailGoal(s,d),...items,d.tip]
}
export function trailTalk(s,d,k){
 const q=s.quest
 if(q.found.includes(k))return ['Já está no caderno.']
 const lead=d.kind==='balance'?'Restam '+remaining(s,d)+' '+d.unit+'. ':d.kind==='order'?'Passo '+(q.found.length+1)+' de '+d.needed+'. ':''
 return [lead+d.task,d.kind==='order'?'Ativar':d.kind==='balance'?'Reservar':'Recolher']
}
export function trailPick(s,d,k){
 const q=s.quest,p=d.spots[k]
 if(q.found.includes(k))return
 if(d.kind==='balance'){
   const left=remaining(s,d)-p.value,free=d.spots.filter(x=>x!==p&&!q.found.includes(x.index))
   const fits=(a,n,t)=>n===0?t===0:a.some((v,j)=>fits(a.slice(j+1),n-1,t-v.value))
   if(!fits(free,d.needed-1-q.found.length,left))return 'A soma não fecha. '+d.tip
 }else if(d.kind==='order'?p.idx!==q.found.length:p.idx>=d.needed)return 'Tente outra. '+d.tip
 q.found.push(k)
 q.done=q.found.length===d.needed
}
