import {canAddIcon} from './address.js'
import {angel,member} from '../src/party.js'
import {heroArcs,formationPreview,sceneById,scenesForLevel} from '../src/arcs.js'
import {crest,dust,guardian,cutIn} from './flair.js'
import arrivals from './arrivals.json'
import qr from 'qrcode-generator'
import {activeIds,FOE,heroes,ids,subjects,cities,shop,rewards,localities,newSkill,upgrade} from '../src/content.js'
import {formOf,transforming,restoredLife,counterReady} from '../src/forms.js'
import {activeName,enemySpell,castColor} from '../src/magic.js'
import {stats,offer,rank,taken,canAct,critical} from '../src/game.js'
import {challenge} from '../src/questions.js'
import {town,investigating,designFor,objective,journal,dialogue,fieldNames,notes,sources,solvedCopy,basketCost} from '../src/cities.js'
import {plan,pointColor,symbol} from './guide.js'
import {ref,display} from './network.js'
import {muted} from './sound.js'
import {icon,esc,btn,ico,face,back} from './widgets.js'
export {icon,esc,btn,ico} from './widgets.js'
import {chapterMap,closing,chapterLoot} from './chapters.js'
import {crossroads,lastLevel,encounter,isBeyond} from '../src/saga.js'
const badge=(s)=>'<span class="pill">'+s+'</span>'
export const soundBtn=()=>ico('sound',muted()?'Ativar som':'Desativar som',muted()?'volume-x':'volume-2','sound')
export function home(online,solo,offline,fromDevice=false){
 const continueBtn=online&& !offline?btn('resume','Retomar sala '+display(online.code),'gold','play'):solo?btn('continue','Continuar · Fase '+solo.s.level,'gold','play'):''
 return `<div class="home">
 <div class="homeTools">${canAddIcon()?btn('addIcon','Instalar','glass installIcon','square-plus','','aria-label="Instalar na Tela de Início"'):''}${ico('story','Ver introdução','clapperboard')}${soundBtn()}${ico('help','Como jogar','circle-question-mark')}</div>
 <div class="start">
  <div class="logo" aria-label="Cubo Prime"><div class="rune"><b></b><img alt="" src="/prisma.svg"><b></b></div><div class="word">CUBO <span>PRIME</span></div>
  <div class="edition"><i></i>${fromDevice?'Modo offline':'1 a 4 jogadores · 30 fases'}<i></i></div></div>
  <div class="choices">
  ${continueBtn}
  ${offline?'':btn('create','Criar sala',continueBtn?'glass':'gold','users')+btn('join','Entrar com código','glass','key-round')}
  ${btn('local',offline?'Começar aventura':'Neste aparelho',offline&&!continueBtn?'gold':'plain','gamepad-2')}
  ${fromDevice?btn('reconnect','Reconectar','glass','users'):''}
  </div>
 </div>
 </div>`
}
export function codePage(code=''){
 return `<div class="centerPage">${back()}<form class="surface access" id="join">
 <h1>Entrar na sala</h1><input id="pin" type="text" name="pin" placeholder="Código da sala" maxlength="12" value="${esc(code)}" autocapitalize="characters" autocomplete="off" spellcheck="false" aria-label="Código da sala" required>
 <button class="btn gold" type="submit">${icon('key-round')}Entrar</button>
 </form></div>`
}
export function localPage(hasGame){
 return `<div class="centerPage">${back()}<div class="surface access">
 <h1>Neste aparelho</h1>
 ${hasGame?btn('continue','Continuar partida','gold','play'):''}
 ${btn('pickSolo','Jogar solo',hasGame?'glass':'gold','user-round')}
 ${btn('pickShare','2 a 4 heróis · Revezar','glass','users')}
 </div></div>`
}
export function picker(type,seat,diff,slots,code,unlocked=false,selected=false,team=[seat]){
 const multi=type==='share'
 const role=selected?angel:heroes[seat]
 const extra=unlocked?`<button data-do="pickAngel" class="h0 heroTile" aria-pressed="${selected}">${face(0,'angelFace')}<strong>${angel.name}</strong><span>${angel.job}</span></button>`:''
 const summary=multi?formationPreview(team):role.trait
 return `<div class="centerPage">${back()}<section class="pick surface">
 <h1>${multi?'Monte a equipe (1 a 4)':'Escolha seu herói'}</h1>
 <div class="trio ${unlocked?'unlocked':''}">${ids.map(i=>{
  const on=multi?team.includes(i)&&!(i===0&&selected):!selected&&i===seat
  return `<button data-do="seat" data-key="${i}" class="h${i} heroTile" aria-pressed="${on}" ${slots[i]?'disabled':''}>
  ${face(i)}<strong>${heroes[i].name}</strong><span>${slots[i]?'Em uso':heroes[i].job}</span></button>`
 }).join('')}${extra}</div>
 <p class="trait">${summary}</p>
 ${btn('pick',type==='create'?'Criar sala':type==='join'?'Entrar · '+display(code):multi&&team.length===1?'Começar solo':'Começar','gold',type==='create'?'users':'play')}
 </section></div>`
}
const qrCache=new Map()
function codeQR(link){
 if(!qrCache.has(link)){
   const q=qr(0,'M')
   q.addData(link);q.make()
   qrCache.set(link,q.createSvgTag({cellSize:3,margin:12,scalable:true}))
 }
 return qrCache.get(link)
}

const mic=(small=false)=>btn('mic','','glass voiceButton'+(small?' round':''),'mic-off','','aria-label="Ativar microfone"')
export function lobby(s,me,code,slots){
 const cap=s.captain===me,count=slots.filter(Boolean).length
 return `<div class="centerPage">${ico('roomMenu','Opções da sala','menu','goBack')}
 <div class="lobby surface"><div class="shareBlock">
 <div class="eyebrow">Código da sala</div>
 <b class="roomCode">${display(code)}</b>
 <div class="qr" aria-label="QR para entrar">${codeQR(ref(code))}</div>
 ${btn('copy','Copiar convite','glass','copy')}${mic()}</div>
 <div class="roster">
  <h1>Equipe <small>${count}/4</small></h1>
  ${ids.map(i=>`<div class="row h${i} ${!slots[i]?'empty':''}">${face(i)}<div><b>${member(s,i).name}</b><span>${member(s,i).job}</span></div>
  ${slots[i]?me===i?badge('Você'):icon('check'):badge('Livre')}</div>`).join('')}
  ${cap?btn('start',count===1?'Começar solo':'Começar aventura','gold','play'):
    '<p class="waiting"><i></i>Aguardando '+member(s,s.captain).name+'</p>'}
  </div></div></div>`
}
export function hud(s,i,local,mode){
 const fight=s.phase==='fight',b=encounter(s),gate=s.phase==='portal',team=activeIds(s),total=Math.max(1,team.length)
 const city=town(s),form=formOf(s),name=s.awakened?form?.name:b?.name
 if(fight&&s.action){
   const {actor}=s.action,foe=actor===FOE
   const tint=castColor(s.action)
   if(transforming(s))return `<div class="focusShot rebirth" style="--tone:${tint}">
     <div class="castHeading">${icon('crown')}<div><small>Segunda forma</small><b>${form.name}</b></div><span><i id="channel"></i></span></div>
     <div class="revival" id="revival"><div class="enemyLife"><span id="restored"></span></div>
     <span>+${restoredLife(s)} PV</span> · Ataques mais rápidos</div></div><div id="hint" hidden></div>`
   return '<div class="focusShot" style="--tone:'+tint+'">'+cutIn(s)+'<div class="castHeading">'+(foe?icon('crown'):face(actor))+'<div><small>'+(foe?s.action.echo?'Contra-ataque':total===1?'Golpe inimigo':'Área · Toda a equipe':member(s,actor).name)+'</small><b>'+activeName(s)+'</b></div><span><i id="channel"></i></span></div></div><div id="hint" hidden></div>'
 }
 const solvedCount=team.filter(j=>s.solved[j]).length
 const phaseTitle=gate?'Celéstia':isBeyond(s.level)?b.field?cities[b.field-1]:'Castelo':city?['Feira','Praça','Festa'][city-1]:localities(s.level)
 const first=city?'<button class="logButton" data-do="log" aria-label="Abrir caderno e mapa. '+objective(s)+'"><b>'+icon('book-open')+' '+(s.solved[i]?'Cristais '+solvedCount+'/'+total:objective(s))+'</b>'+plan(s,i,local)+'</button>':fight?'<div class="boss'+(s.awakened?' awakened':'')+'"><strong>'+name+'</strong><div class="enemyLife"><span style="width:'+(100*s.bossHp/s.maxBoss)+'%"></span></div><span class="bossValue">'+s.bossHp+' / '+s.maxBoss+'</span><small id="strikeLabel">'+(counterReady(s)&&total>=2?'Contra-ataque após o '+(total>=3?2:1)+'º herói':enemySpell(s))+'</small></div>':
 '<div class="objective"><b>'+icon(gate?'warp':'gem')+(gate?'Atravesse o portal':s.solved[i]?'Cristais '+solvedCount+'/'+total:'Ative seu cristal')+'</b><span id="distance"></span></div>'
 const order=[i,...team.filter(j=>j!==i)].filter(j=>Boolean(s.players[j]))
 return `<div class="topLeft">
 <button id="map" class="location glass" data-do="map" aria-label="Fase ${gate?6:s.level}. ${phaseTitle}. Ver mapa">${icon(b.floor&&!gate?'castle':'map')}<span><small>FASE ${gate?'6':s.level}/${lastLevel}</small>${phaseTitle}</span></button>
 <div class="party ${city?'townParty':''}">${order.map((j,k)=>{
    const st=stats(s,j),ally=s.players[j],hp=Math.round(100*s.hp[j]/st.hp),mp=Math.round(100*s.mp[j]/st.mp),ok=fight?taken(s,j):gate?s.ready[j]:!investigating(s)&&s.solved[j]
    return `<button type="button" data-do="character" data-key="${j}" class="member h${j} ${k===0?'self':''} ${critical(s,j)?'critical':''}" aria-label="Ficha de ${member(s,j).name}. ${s.hp[j]} de ${st.hp} de vida, ${s.mp[j]} de ${st.mp} MP">
      ${face(j)}<div class="meters"><div class="nameTag">${member(s,j).name} ${k===0?'':ally.bot?icon('bot'):''}</div>
      <div class="meter hp"><i style="width:${hp}%"></i></div><div class="meter mp"><i style="width:${mp}%"></i></div></div>${ok?'<em>'+icon('check')+'</em>':''}</button>`
 }).join('')}</div></div>
 ${first}
 <div class="tools">${mode==='net'?mic(true):ico('rank','Placar','trophy','cup')}${ico('roomMenu','Opções','menu')}</div>
 <div id="hint" class="hint" hidden></div>`
}
export function commands(s,i,mode){
 const st=stats(s,i),gate=s.phase==='portal'
 if(s.phase!=='fight'){
   if(gate?s.ready[i]:s.solved[i])return '<div class="pending glass">Aguardando a equipe…</div>'
   return '<button type="button" class="interact round close" data-do="interact" id="use" aria-label="Interagir" hidden><span id="useIcon"></span><b id="useLabel"></b></button>'
 }
 if(s.action)return ''
 if(!canAct(s,i))return '<div class="pending glass">'+face(s.active)+' '+member(s,s.active).name+'</div>'
 return `<div class="spells h${i} count${st.skills}">
 ${member(s,i).skills.slice(0,st.skills).map((sk,k)=>{
   const cost=sk.cost>0?sk.cost:'+'+14
   const label=sk.name+' · '+(sk.cost?sk.cost+' MP · ':'')+sk.details
   return `<button class="cast c${k} ${k&&s.mp[i]<sk.cost?'costly':''}" data-do="cast" data-key="${k}" aria-label="${label}" title="${label}"><span>${icon(sk.icon)}</span><i>${cost}</i><b>${sk.label}</b></button>`
 }).join('')}<div id="cd" hidden></div></div>`
}
export function notebook(s,i,pos){
 const q=s.quest
 const [title,mission,...items]=journal(s)
 const host=arrivals[town(s)-1]
 const recap=isBeyond(s.level)?btn('map','Ver rotas','glass recap','map'):btn('recap','Rever chegada','glass recap','clapperboard','','aria-label="Rever chegada com '+host.host+'"')
 const clues=s.level===6?q.seen.filter(k=>k<3).map(k=>dialogue(s,k)[0]):[]
 const moments=scenesForLevel(s).map(sc=>'<div class="arcNote"><b>'+sc.title+'</b><p>'+sc.line+'</p></div>').join('')
 return '<div class="logHead"><div class="eyebrow">'+fieldNames[town(s)-1]+'</div><h2>'+title+'</h2></div><div class="book"><section>'+plan(s,i,pos,true)+'<p class="legend">Oeste ← &nbsp; '+face(i)+' Você &nbsp; → Leste</p></section><section><p>'+mission+'</p><div class="finds">'+items.map(v=>'<b>'+v+'</b>').join('')+'</div>'+(!q.done&&clues.length?clues.map(v=>'<small>'+v+'</small>').join(''):'')+moments+recap+'</section></div>'
}
export function talk(s,k,sequence=[]){
 const d=designFor(s),q=s.quest,p=d.spots[k]
 const [speech,action,extra]=dialogue(s,k)
 let options=''
 const music=p.kind==='stage',lamp=p.kind==='light'&&!q.found.includes(p.index)
 if(music&&q.found.length===3||lamp){
   const list=music?notes:sources
   const seq=music?btn('listen','Ouvir melodia','plain listen','volume-2'):''
   const row=Array.from({length:music?3:2},(_,j)=>list[sequence[j]]||'–')
   options='<div class="mixer">'+seq+'<div class="played" aria-live="polite">'+row.join(' &nbsp; '+(music?'♪':'+')+' &nbsp; ')+'</div><div>'+list.map((v,j)=>btn('mix',v,'mixKey '+(music?'tone':'light')+j,'',j,lamp&&sequence.includes(j)?'disabled':'')).join('')+'</div></div>'
 }
 const tag=extra&&extra!==p.label?'<span class="report">'+icon('book-open')+extra+'</span>':''
 const head=p.name===p.label?'':p.label
 const info=s.level===2?'<small class="countCoins">'+icon('coins')+' '+(d.budget-basketCost(s))+' moedas disponíveis</small>':''
 return '<div class="resident"><div class="eyebrow"><span style="color:'+pointColor(p)+'">'+symbol(p)+'</span> '+head+'</div><h2>'+p.name+'</h2><p>'+speech+'</p>'+tag+info+options+(action?btn('resolve',action,'gold','sparkles',k):options?'':btn('close','Entendi','secondary','check'))+'</div>'
}
export function discovery(s){
 const b=encounter(s),team=activeIds(s)
 const label=isBeyond(s.level)?b.name:solvedCopy[s.level-1]
 const glow=s.level===1?'#ff982e':b.tone||'#987cf4'
 const gems=(team.length?team:ids).map(j=>'<span style="color:'+heroes[j].color+'">'+icon('gem')+'</span>').join('')
 return '<div class="discovery"><div class="beastReveal" style="--glow:' +glow+'"><div class="attune" aria-hidden="true"><i></i><i></i><b></b></div><div class="emerge">'+guardian(s)+'</div>'+dust(9)+'</div><h2>'+label+'</h2><div class="essences">'+gems+'</div>'+btn('close','Cristais ao norte','gold','check')+'</div>'
}
export function question(s,i){
 const q=challenge(s,i)
 return `<section class="quiz h${i}"><div class="introLine">${face(i)}<div><div class="eyebrow">${subjects[q.topic]}</div><strong>${member(s,i).name}</strong></div></div>
 <h2>${q.question}</h2>
 <div class="answers ${q.choices.some(v=>v.length>15)?'long':''}">${q.choices.map((v,k)=>btn('answer',esc(v),s.tries[i].includes(k)?'used':'secondary','',k,s.tries[i].includes(k)?'disabled':'')).join('')}</div>
 ${s.tries[i].length?'<p class="hintCopy">'+(s.tries[i].length>1?q.why:q.clue)+'</p>':''}
 </section>`
}
export function ranking(s,me){
 const positions=rank(s)
 return `<h2>${positions.length===1?'Desempenho solo':'Placar da equipe'}</h2><div class="rank">${positions.map(({i,rank,score})=>`<div class="row h${i}"><b class="place">${rank}º</b>${face(i)}<div><b>${member(s,i).name}</b><span>${s.players[i].right} de primeira · ${i===0?s.players[i].support+' de apoio':i===2?s.players[i].guarded+' esquivas':s.players[i].damage+' de dano'}</span></div><strong class="points">${score}</strong></div>`).join('')}</div>
 <p class="explain">${positions.length===1?'Contam acertos de primeira, descobertas, esquivas e efeito dos poderes.':'Contam acertos, descobertas, esquivas e efeito dos golpes por turno.'}</p>`
}
export function rosterSheet(s,i,who=i){
 const h=member(s,who),st=stats(s,who),arc=heroArcs[who],solo=activeIds(s).length===1
 const gear=st.gear?'<div class="thumb outfit a'+who+'"></div>':face(who)
 const giftText=info=>solo?info.replace('A equipe','O herói').replace('da equipe','do herói'):info
 return `<div class="sheet h${who}"><div class="introLine">${gear}<div><div class="eyebrow">${h.job}</div><h2>${h.name}</h2><span>${h.item}${st.gear?' · Armadura '+h.set:''}</span></div></div>
 <div class="arcNote"><b>${arc.title}</b><p>${arc.summary}</p></div>
 <div class="stats">${[['Vida',s.hp[who]+'/'+st.hp],['MP',s.mp[who]+'/'+st.mp],['Força',st.attack],['Defesa',st.def],['Velocidade',st.speed],['Fôlego',st.stamina]].map(([lab,a])=>'<div><span>'+lab+'</span><b>'+String(a).replace('.',',')+'</b></div>').join('')}</div>
 <div class="passive">${icon('timer')} Recarga de ${String(st.delay).replace('.',',')} s</div>
 <div class="spellbook">${h.skills.slice(0,st.skills).map(sk=>`<div>${icon(sk.icon)}<div><b>${sk.name}</b> <span>${sk.cost?sk.cost+' MP':''}</span><p>${sk.details}</p></div></div>`).join('')}</div>
 ${rewards.filter((r,k)=>(k<3?7+k<=s.completed:s.blessing)).map(r=>'<p class="gift"><b>'+r.passive+'</b> · '+giftText(r.info)+'</p>').join('')}
 ${who===i?btn('close','Voltar','secondary'):''}</div>`
}
export function sceneModal(s,index){
 const id=s?.scenes?.[index],sc=sceneById(id)
 if(!sc)return ''
 const cast=sc.heroes.map(j=>face(j)).join('')
 return `<div class="sheet"><div class="introLine">${cast}<div><div class="eyebrow">Fase ${sc.level} · ${sc.place}</div><h2>${sc.title}</h2></div></div><p>${sc.line}</p>${btn('map','Ver jornada','secondary','map')}</div>`
}
export const campaign=chapterMap
function prize(s){
 const l=s.level,k=newSkill(l),team=activeIds(s)
 if(k!==null)return '<div class="giftGroup"><h2>Novas magias</h2>'+team.map(i=>'<div class="row h'+i+'" title="'+member(s,i).skills[k].details+'">'+face(i)+'<div><b>'+member(s,i).skills[k].name+'</b></div><span class="skillSpark">'+icon(member(s,i).skills[k].icon)+'</span></div>').join('')+'</div>'
 if(l<=6)return '<div class="giftGroup"><div class="teamPower">'+crest('zap','#ffcf5b')+'<h2>'+(team.length===1?'Herói fortalecido':'Equipe fortalecida')+'</h2></div><div class="increments">'+upgrade.split(' · ').map(u=>'<span>'+u+'</span>').join('')+'</div></div>'
 if(l>=10)return chapterLoot(s)
 const r=rewards[l-7],h=member(s,r.i),info=team.length===1?r.info.replace('A equipe','O herói').replace('da equipe','do herói'):r.info
 if(!s.players[r.i])return '<div class="giftGroup"><div class="teamPower">'+crest('sparkles','#ffcf5b')+'<h2>'+r.passive+'</h2></div><p>'+info+'</p></div>'
 return '<div class="giftGroup loot h'+r.i+'"><div class="outfit a'+r.i+'"></div><div><h2>'+h.name+'</h2><b>Armadura '+h.set+'</b><p>'+h.item+'</p><div class="blessing">'+icon('sparkles')+' '+r.passive+'</div><span class="srOnly">'+info+'</span></div></div>'
}
export function result(s,i,mode){
 const b=encounter(s),p=s.players[i],ready=s.ready[i],done=s.phase==='end',team=activeIds(s)
 if(s.phase==='lost')return `<div class="centerPage dimmed"><div class="surface access"><h1>${team.length===1?'Tente outra vez':'Reúnam a equipe'}</h1><p>${b.warning} Na nova tentativa o chefe perde força.</p>${btn('retry','Tentar de novo','gold','rotate-ccw')}${btn('roomMenu','Opções','plain','menu')}</div></div>`
 if(done)return closing(s,i,mode)
 const next=crossroads(s.level)?'Escolher rota':s.level===6?'Ir ao portal':s.level===lastLevel-1?'Chefe final':'Continuar'
 const readyCount=team.filter(j=>s.ready[j]).length
 return `<div class="centerPage dimmed"><div class="surface reward">
 <div class="rewardHead"><div><div class="eyebrow">Fase ${s.level} concluída</div><b>${b.name}</b></div><div class="toolsline">${ico('rank','Placar','trophy','cup')}${ico('roomMenu','Menu','menu')}</div></div>
 ${prize(s)}
 <div class="trade">
 <div class="balance">${icon('coins')} ${p.coins}<small>+${s.stageCoins[i]}</small></div>
 ${btn('shop','Loja','glass','shopping-bag','',ready?'disabled':'')}
 ${btn('ready',ready?'Prontos '+readyCount+'/'+team.length:next,'gold',ready?'check':s.level===6?'warp':'play','',ready?'disabled':'')}
 </div></div></div>`
}
export function market(s,i){
 const p=s.players[i]
 return `<h2>Loja de ${member(s,i).name}</h2><div class="balance">${icon('coins')} ${p.coins} créditos</div>
 <div class="goods">${shop.map((it,k)=>{
  const {cost,max,info}=offer(s,i,k)
  return '<div class="row">'+icon(it.icon)+'<div><b>'+it.name+'</b><span>'+info+'</span></div>'+btn('buy',max?'Máx.':cost,'gold',max?'check':'coins',k,'aria-label="'+it.name+' · '+(max?'no limite':cost+' créditos · '+info)+'" '+(max||p.coins<cost?'disabled':''))+'</div>'
 }).join('')}</div>${btn('close','Voltar','glass')}`
}
export function settings(s,i,code,slots,mode,zoom=100){
 const online=mode==='net'
 return `<div class="menuHead"><h2>${online?'Sala '+display(code):'Opções'}</h2></div>
 ${online?mic()+btn('copy','Copiar convite','secondary','copy'):''}
 <div class="zoomBar" role="group" aria-label="Zoom da câmera"><b>Zoom</b>
 ${btn('zoom','−','glass','',-10,'aria-label="Diminuir zoom" '+(zoom<=80?'disabled':''))}
 ${btn('zoom','<output aria-live="polite">'+zoom+'%</output>','secondary','',0,'aria-label="Restaurar zoom para 100%" title="Voltar a 100%"')}
 ${btn('zoom','+','glass','',10,'aria-label="Aumentar zoom" '+(zoom>=150?'disabled':''))}</div>
 <div class="opts">${online?btn('rank','Placar','glass','trophy'):''}${btn('help','Como jogar','glass','circle-question-mark')}${btn('sound',muted()?'Ativar som':'Silenciar jogo','glass',muted()?'volume-x':'volume-2')}${btn('full','Tela cheia','glass','maximize')}${btn('quality','Modo gráfico','glass','monitor')}${btn('padOptions','Direcional','glass','gamepad-2')}</div>
 ${online&&i===s.captain&&slots.filter(Boolean).length>1?btn('manage','Gerenciar vagas','glass','users'):''}
 ${btn('saveback','Voltar ao início','glass','house')}
 ${online?btn('quit','Deixar a sala','plain','log-out'):''}`
}
export function installGuide(){
 const browser=/CriOS/.test(navigator.userAgent)?'Chrome':'navegador'
 return `<h2 class="menuHead">Adicionar à Tela de Início</h2>
 <ol class="installSteps">
 <li>Na barra do ${browser}, toque em ${icon('share')} <b>Compartilhar</b>.</li>
 <li>Role o menu e toque em ${icon('square-plus')} <b>Adicionar à Tela de Início</b>.</li>
 <li>Se aparecer <b>Abrir como App da Web</b>, deixe ativado. Toque em <b>Adicionar</b>.</li>
 </ol>
 <p>Abra o ícone <b>Cubo Prime</b> com internet na primeira vez.</p>
 ${btn('close','Entendi','gold','check')}`
}
export function help(){
 return `<h2>Como jogar</h2><div class="tutorial">
 <p>${icon('gem')}<span><b>Ande</b> pelo direcional, pelo chão ou com WASD. Use E para interagir. Veja as pistas no caderno.</span></p>
 <p>${icon('sparkles')}<span>Jogue solo ou monte equipe de 2 a 4 heróis neste aparelho ou em sala online.</span></p>
 <p>${icon('shield')}<span>Saia do vermelho para <b>reduzir o dano</b>. Em equipe, duas magias com MP geram combo.</span></p>
 <p>${icon('crown')}<span>Chefes voltam mais rápidos com meia vida. Use barreira antes do contra-ataque.</span></p>
 <p>${icon('zap')}<span>Golpe básico dá 14 MP. Toque no retrato para abrir a ficha e os poderes.</span></p>
 <p>${icon('map')}<span>A maioria decide a rota. Cada sinal muda o final. Consulte encontros e rotas em Jornada.</span></p>
 </div>${btn('close','Entendi','gold','check')}`
}
