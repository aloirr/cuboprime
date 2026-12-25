import {member} from '../src/party.js'
import {partyEpilogue,sceneById,scenesForLevel} from '../src/arcs.js'
import {dust,crest} from './flair.js'
import {activeIds,journey} from '../src/content.js'
import {forks,crossroads,lastLevel,chapterNames,chapterIndex,encounter,sealCounts,seals,endings,outcome,extraTraining,voteTotal,isForkStage} from '../src/saga.js'
import {icon,ico,btn,face} from './widgets.js'

const art=(k,alt='')=>'<div class="sagaFrame atlas'+Math.floor(k/4)+' tile'+k%4+'" '+(alt?'role="img" aria-label="'+alt+'"':'aria-hidden="true"')+'></div>'
const sceneArt=k=>'<div class="sagaFrame forkArt" style="background-position:'+k%3*50+'% '+(k>=3?100:0)+'%" aria-hidden="true"></div>'
const sealsBar=s=>'<div class="seals">'+sealCounts(s.path).map((n,k)=>'<span style="--seal:'+seals[k].color+'">'+icon(seals[k].icon)+' '+seals[k].name+' <b>'+n+'</b></span>').join('')+'</div>'
const top=(label)=>'<header class="sagaHead"><b>'+label+'</b>'+ico('roomMenu','Opções','menu')+'</header>'
export function choicePage(s,i,draft=null){
 const f=crossroads(s.level),voted=s.votes[i]!==null,pick=voted?s.votes[i]:draft
 const humans=activeIds(s).filter(j=>!s.players[j].bot),count=humans.length
 const scene=s.path.length
 const tone=pick===null?'#ffdf88':seals[f.options[pick].seal].color
 const note=count>1&&count%2===0?'<p class="voteNote">Desempate de '+member(s,s.captain).name+'</p>':''
 const party=humans.map(j=>'<span class="voter '+(s.votes[j]!==null?'voted':j===i?'current':'')+'" title="'+member(s,j).name+'">'+face(j)+'</span>').join('')
 const cards=f.options.map((opt,j)=>{
   const seal=seals[opt.seal],on=pick===j
   return `<button class="pathCard" data-do="pickRoute" data-key="${j}" aria-pressed="${on}" style="--seal:${seal.color}" ${voted?'disabled':''}>
    <span class="sigil">${icon(seal.icon)}</span><span class="pathText"><strong>${opt.verb}</strong><span>${opt.place}</span><small><span class="srOnly">${seal.name} </span>${seal.bonus}</small></span>
    <i>${on?icon('check'):''}</i></button>`
 }).join('')
 const footer=voted?'<div class="awaitVotes" role="status">'+icon('check')+' '+voteTotal(s)+'/'+count+'</div>':btn('vote',count>1?'Votar':'Seguir','gold','check',pick??'',pick===null?'disabled':'')
 return `<div class="sagaScreen forkScreen"><div class="sagaLayout">
   <div class="sagaVista" style="--glow:${tone}">${sceneArt(scene)}${dust(20)}${pick===null?'':'<span class="lightSweep"></span>'}</div>
   ${top('Escolha '+(s.path.length+1)+'/'+forks.length)}
   <section class="sagaText"><h1>${f.title}</h1><p>${f.caption}</p>
    ${count===1?'':'<div class="voteLine"><div>'+party+'</div><small>'+(voted?'Aguardando':member(s,i).name)+'</small></div>'}
    <div class="paths">${cards}</div>
    <div class="voteFoot">${btn('map','Rotas','glass','map')}${footer}</div>${note}
   </section></div></div>`
}
export function chapterMap(s){
 const cur=chapterIndex(s.level)
 const chapters=chapterNames.map((name,k)=>{
   const rows=Array.from({length:10},(_,i)=>{
     const n=k*10+i+1,b=encounter(s,n),done=s.completed>=n,active=n===s.level&&!done
     const hidden=isForkStage(n)&&s.path.length<=forks.findIndex(f=>f.after===n-1)
     return `<div class="journeyRow ${done?'done':active?'here':'locked'}">
     <b>${n}</b><span>${hidden?'Duas rotas':b.floor?'Andar '+b.floor:b.city}</span><strong>${hidden?'A decidir':b.name}</strong>${icon(done?'check':active?'gem':'lock-keyhole')}</div>`
   }).join('')
   return '<details '+(cur===k?'open':'')+'><summary>'+(k+1)+' · '+name+'</summary>'+rows+'</details>'
 }).join('')
 const chosen=s.path.map((id,k)=>{
   const f=forks[k],opt=f.options.find(o=>o.seal===id)
   return '<li style="--seal:'+seals[id].color+'">'+icon(seals[id].icon)+' <b>'+opt.place+'</b><span>'+seals[id].name+'</span></li>'
 }).join('')
 const scenes=(s.scenes||[]).map((id,idx)=>{
   const sc=sceneById(id)
   return sc?`<button type="button" class="sceneBtn" data-do="scene" data-key="${idx}">${icon('sparkles')}<div><small>Fase ${sc.level} · ${sc.place}</small><b>${sc.title}</b></div></button>`:''
 }).join('')
 const current=s.phase==='choice'?crossroads(s.level):null
 const excerpt=current?'<p class="routeStory">'+current.story+'</p>':''
 return '<h2>'+journey+'</h2><div class="chronicle">'+excerpt+
   (s.phase==='fight'?'<p class="hintCopy">'+encounter(s).warning+'</p>':'')+
   (s.level>=10?sealsBar(s)+'<p>Os sinais decidem o final.</p>':'')+
   (chosen?'<ul class="pastRoutes">'+chosen+'</ul>':'')+
   (scenes?'<div class="sceneList">'+scenes+'</div>':'')+
   '<div class="journey">'+chapters+'</div>'+btn('album','Finais · '+s.unlocked.length+'/'+endings.length,'glass','book-open')+'</div>'
}
export function album(s){
 return '<h2>Finais descobertos</h2><div class="albumGrid">'+endings.map((e,j)=>s.unlocked.includes(j)?
   '<button class="memento" data-do="memory" data-key="'+j+'">'+art(e.art)+'<b>'+e.name+'</b></button>':
   '<div class="memento sealed">'+icon('lock-keyhole')+'<b>'+(j===6?'Final secreto':'Final '+(j+1))+'</b></div>').join('')+'</div>'+
   '<p class="albumHint">Quatro sinais iguais ou uma mistura? O segredo está no equilíbrio.</p>'
}
export function memory(s,key){
 if(!s.unlocked.includes(key))return ''
 const e=endings[key]
 return '<div class="memory">'+art(e.art)+'<h2>'+e.name+'</h2><p>'+e.line+'</p><p>'+e.promise+'</p><blockquote>'+e.voice+'</blockquote>'+(key===0&&s.phase!=='fight'?btn('replayAngel','Rever cena','gold','clapperboard'):'')+btn('album','Ver finais','glass','book-open')+'</div>'
}
export function chapterLoot(s){
 const {level:n}=s
 const trained=extraTraining(n)>extraTraining(n-1)
 const bonus=trained?[['heart',10,'vida'],['droplet',4,'MP'],['sword',2,'força'],...(extraTraining(n)%2===0?[['shield',1,'defesa']]:[])].map(([ic,val,title])=>'<span title="'+title+'">'+icon(ic)+' +'+val+'<span class="srOnly"> '+title+'</span></span>').join(''):''
 const next=n+1,decision=crossroads(n)
 const special=!encounter(s).field?scenesForLevel(s).map(sc=>'<p class="sceneEcho"><b>'+sc.title+'</b> · '+sc.line+'</p>').join(''):''
 if(n===10)return '<div class="shipWindow">'+art(7,'Um navio suspenso sobre as ondas')+dust()+'<p>A armadura estava vazia.'+(s.players[3]?' Lucas Noronha conquista a Armadura Poliedro.':'')+'</p></div>'
 const text=encounter(s).line
 const color=encounter(s).tone||'#ffcc80'
 const badge=decision?'map':trained?'zap':next===lastLevel?'crown':'gem'
 return '<div class="chapterLoot" style="--glow:'+color+'">'+dust(8)+crest(badge,color)+'<p>'+text+'</p>'+special+(bonus?'<span class="levelStats">'+bonus+'</span>':'')+
   (decision||next===lastLevel?'':'<b>'+encounter(s,next).city+'</b>')+'</div>'
}
export function replay(s){
 const entries=s.checkpoints.map((point,k)=>{
   if(!point)return ''
   const f=forks[k],seal=seals[s.path[k]]
   return '<button class="forkBack" data-do="confirmRevisit" data-key="'+k+'" style="--seal:'+seal.color+'">'+
     '<small>Fase '+f.after+'</small><b>'+f.title+'</b><span>'+icon(seal.icon)+' '+seal.name+'</span></button>'
 }).join('')
 return '<h2>Jogar outra rota</h2><p>De onde vamos retomar?</p><div class="forkList">'+entries+'</div>'+btn('confirmAgain','Nova campanha','glass','rotate-ccw')
}
export function confirmRevisit(k){
 const f=forks[k]
 return '<h2>Voltar à escolha '+(k+1)+'?</h2><p>Depois da fase '+f.after+', a equipe vai escolher entre '+f.options[0].place+' e '+f.options[1].place+'.</p><p>Pontos e compras voltam a esse momento. O álbum fica guardado.</p>'+btn('revisit','Refazer a escolha','gold','map',k)+btn('close','Cancelar','glass')
}
export function closing(s,i,mode){
 const k=outcome(s.path),e=endings[k],personal=partyEpilogue(s)
 const again=s.captain===i||mode==='share'?btn('replay','Jogar outra rota','plain','rotate-ccw'):''
 return `<div class="sagaScreen closingScreen"><div class="sagaLayout">
  <div class="sagaVista">${art(e.art,e.name)}${dust(29)}</div>
  ${top(k===6?'Final secreto':'Final '+(k+1)+' de '+endings.length)}
  <section class="sagaText">
   <div class="endingFlare">${icon('sun')} ${k===0?'Thathyany liberada · ':''}+25 PV na próxima jornada</div>
   <h1>${e.name}</h1><p>${e.line}</p>${personal?'<p class="arcEpilogue">'+personal+'</p>':''}<blockquote>${e.voice}</blockquote>
   ${sealsBar(s)}
   <div class="voteFoot">${btn('album','Finais · '+s.unlocked.length+'/'+endings.length,'glass','book-open')}${btn('rank','Placar','gold','trophy')}</div>
   ${again}
  </section></div></div>`
}
