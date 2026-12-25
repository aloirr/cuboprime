import {roomVoice} from './voice.js'
import {playMovie,releaseMovie} from './movie.js'
import {checkOnReturn,canAddIcon} from './address.js'
import {member} from '../src/party.js'
import {crystalShot} from './crystals.js'
import {channelFrame,pulse} from './flair.js'
import {choicePage,album,memory,replay,confirmRevisit} from './chapters.js'
import {fightRule,modelOf,isBeyond,seals,encounter,outcome} from '../src/saga.js'
import arrivals from './arrivals.json'
import {drawFilm,runtime} from './story.js'
import {entrance} from './entrance.js'
import {skyImage} from './tempest.js'
import {downbeat,introMs} from '../src/encounter.js'
import {preheat} from './horizon.js'
import {newGame,pilot,step,stats,danger,canAct,dist,advanceCombat,heroic} from '../src/game.js'
import {activeIds,FOE,subjects,ids} from '../src/content.js'
import {challenge} from '../src/questions.js'
import {town,investigating,crystalPos,designFor,limitPoint,walkStep,hints,objective,siteTitle} from '../src/cities.js'
import {nearby,updateDots} from './guide.js'
import {World} from './world.js'
import {Vista} from './vista.js'
import {joystick} from './joystick.js'
import {fresh,box,cleanCode,codeLooksGood,Network,post,remoteNow,ref} from './network.js'
import {prepareInstalled} from './installed.js'
import * as audio from './sound.js'
import * as ui from './ui.js'
const {btn,ico,icon,esc}=ui
const $=id=>document.getElementById(id)
const app=$('app'),stage=$('stage'),pages=$('pages'),dlg=$('modal'),card=$('card'),pad=$('pad')
const chat=roomVoice(toast)
const airControl=()=>btn('mic','Desligar microfone','liveMic','mic')
app.insertAdjacentHTML('beforeend',airControl())
const fromDevice=document.documentElement.hasAttribute('data-cp-cached')
const offline=fromDevice||location.protocol==='file:'||window.CP_LOCAL===true
let modal='',busy=false,draft=null,choice={},mode=null,net=null,live=null,me=1,slots=[]
let stamp='',stampUI='',eventId=0,noticeTimer,optTimer,celebrating=false
let world=null,player=[0,0],goal=null,moving=false,lastSent=0,dirty=false,shadowMove=false,keys={}
let reveal=null,tour=null
const savedZoom=box.get('zoom')
let zoom=Number.isInteger(savedZoom)&&savedZoom>=80&&savedZoom<=150?savedZoom:100
function setZoom(delta){
 zoom=delta?Math.min(150,Math.max(80,zoom+delta)):100
 box.set('zoom',zoom)
 if(modal==='roomMenu'){
   card.querySelector('.zoomBar output').textContent=zoom+'%'
   for(const button of card.querySelectorAll('.zoomBar button')){
     const change=Number(button.dataset.key)
     button.disabled=change<0?zoom===80:change>0&&zoom===150
   }
 }else toast('Zoom '+zoom+'%',false,700)
}
function finishTour(play=true){
 if(!tour)return
 if(play&&!tour.playing)audio.scene(live)
 tour.skip.remove()
 stage.classList.remove('appearing')
 tour=null
 if(world)world.needsSnap=true
 resetInput()
}
function startTour(){
 resetInput()
 const skip=document.createElement('div')
 skip.className='filmTools'
 skip.innerHTML=btn('skipCrystals','Pular','glass','skip-forward')
 stage.append(skip)
 stage.classList.add('appearing')
 tour={elapsed:0,playing:false,skip,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches}
}
function tourFrame(dt){
 const shot=crystalShot(live,tour.elapsed,tour.reduced)
 if(shot.downbeat&&!tour.playing){
   tour.playing=true
   audio.scene(live)
 }
 if(shot.finished){finishTour();return null}
 tour.elapsed+=dt
 return shot
}
let frameId=0,then=0,meeting=-1,sequence=[],film=null,previewNotes=0
const clock=()=>mode==='net'?remoteNow():Date.now()
const short=t=>Math.max(0,t-clock())
const code=()=>net?.code
const castable=()=>live&&['walk','portal','fight'].includes(live.phase)
function toast(text,problem=false,ttl=3000){
 const el=$('toast')
 if(!el)return
 clearTimeout(noticeTimer)
 ;(dlg.open?card:app).appendChild(el)
 el.dataset.type=problem?'error':''
 el.textContent=text;el.hidden=false
 noticeTimer=setTimeout(()=>{el.hidden=true},ttl)
}
function lock(el){
 busy=true;app.classList.add('busy')
 el?.setAttribute('aria-busy','true')
 return ()=>{el?.removeAttribute('aria-busy');busy=false;app.classList.remove('busy')}
}
function resetInput(){
 keys={};control.release()
 moving=false;goal=null
}
function closeModal(){
 if($('toast')){app.appendChild($('toast'));$('toast').hidden=true}
 if(dlg.open)dlg.close()
 modal='';previewNotes=0;card.replaceChildren()
}
function finishReveal(){
 if(!reveal)return
 reveal.close();reveal=null;resetInput()
}
function resetNetwork(){
 chat.stop()
 finishReveal();finishTour(false)
 if(film)endStory(false)
 net?.close();net=null;resetInput();mode=null;live=null;slots=[];stamp='';stampUI='';eventId=0
 clearTimeout(optTimer);cancelAnimationFrame(frameId);frameId=0;then=0;celebrating=false
}
function setPage(type,html){
 pages.dataset.view=type
 pages.innerHTML=html
 if(net)chat.paint()
 stage.hidden=true;app.classList.remove('playing')
}
function home(){
 document.body.classList.remove('angelParty')
 stopCinema()
 closeModal();resetNetwork()
 if(world?.scene)world.dispose()
 if(location.hash&&!fromDevice)history.replaceState(null,'',location.pathname+location.search)
 setPage('home',ui.home(box.get('online'),box.get('local'),offline,fromDevice))
 audio.scene({phase:'home'})
}
function picker(t,seat,avail=ids.map(()=>false),pin='',ticket=''){
 if(box.get('classic'))preheat()
 const unlocked=['solo','share'].includes(t)&&!!(box.get('thathyany')||box.get('local')?.s?.unlocked?.includes(0))
 choice={type:t,unlocked,angel:false,seat,team:t==='share'?[0,1,2,3]:[seat],diff:seat===2?0:1,avail,pin,ticket};repaint()
}
function repaint(){
 const a=choice
 setPage('picker',ui.picker(a.type,a.seat,a.diff,a.avail,a.pin,a.unlocked,a.angel,a.team))
}
function store(){
 if(mode==='net')box.set('online',{code:net.code,ticket:net.ticket})
 else if(live)box.set('local',{s:live,i:me,mode})
}
function heroTurn(state,i){
 let list=activeIds(state).filter(j=>!state.players[j].bot)
 if(state.phase==='fight')return state.active===FOE?i:state.active
 const pending=j=>state.phase==='choice'?state.votes[j]===null:state.phase==='walk'?!state.solved[j]:['reward','portal'].includes(state.phase)?!state.ready[j]:false
 if(pending(i))return i
 return list.find(j=>j>i&&pending(j))??list.find(pending)??i
}
function rebase(a){
 const shift=Date.now()-(a.applied?a.impact:a.start)
 for(const k of ['start','impact','until'])a[k]+=shift
}
function resumeLocal(){
 const a=box.get('local')
 if(!a?.s){home();return}
 resetNetwork();mode=a.mode;me=a.i;heroic(a.s);a.s.relay=mode==='share';if(a.s.action)rebase(a.s.action);slots=ids.map(i=>Boolean(a.s.players[i])&&!a.s.players[i].bot);apply(a.s,me)
}
function localStart(){
 resetNetwork()
 const a=choice,seed=crypto.getRandomValues(new Uint32Array(1))[0]
 const team=a.type==='share'&&a.team?.length?a.team:[a.seat],lead=team[0]
 const s=newGame(seed,lead)
 s.angel=Boolean(a.angel&&team.includes(0))
 mode=team.length===1?'solo':'share';me=lead;s.relay=mode==='share'
 slots=ids.map(i=>team.includes(i))
 team.forEach(i=>{s.players[i]=pilot(i,i===lead?a.diff:undefined,false)})
 step(s,me,{type:'start'})
 apply(s,me)
 beginStory()
}
function remoteIssue(e){
 if(!e){toast('Conexão restabelecida.');return}
 if(e.status===404||e.status===403){box.set('online',null);home();toast(e.message,true);return}
 toast(e.message,true,5000)
}
function connect(msg,client){
 resetNetwork();mode='net'
 net=new Network(client,(m,q)=>{slots=m.slots;apply(m.game,m.i,q)},remoteIssue)
 net.rev=msg.revision;slots=msg.slots
 history.replaceState(null,'',location.pathname+location.search)
 apply(msg.game,msg.i)
 net.watch()
}
async function inspect(pin,auto=false){
 pin=cleanCode(pin)
 if(!codeLooksGood(pin)){toast('Confira os oito caracteres da sala.',true);return}
 const old=box.get('online')
 const ticket=old?.code===pin?old.ticket:fresh()
 const info=await post({type:'inspect',ticket,code:pin})
 if(info.i>=0){
   const msg=await post({type:'join',ticket,code:pin,seat:info.i})
   connect(msg,{code:pin,ticket});return
 }
 const free=info.slots.indexOf(false)
 if(free<0){toast('A sala está cheia. O líder pode liberar uma vaga.',true);return}
 picker('join',free,info.slots,pin,ticket)
}
async function enter(){
 const {type,seat,diff,pin,ticket}=choice
 if(type==='solo'||type==='share'){localStart();return}
 const token=ticket||fresh()
 try{
  const result=await post({type,ticket:token,seat,diff,code:pin})
  connect(result,{code:result.code||pin,ticket:token})
 }catch(e){
   if(type==='join'&&e.status===400)await inspect(pin)
   throw e
 }
}
async function act(type,extra={}){
 if(!live)return
 const s=live,snap={type,epoch:s.epoch,turn:s.turn,...extra}
 if(['move','answer','cast','explore'].includes(type)||type==='ready'&&live.phase==='portal')snap.pos=player.slice()
 if(mode==='net'){
   const active=net
   const res=await active.do(snap,type==='move')
   if(res?.left&&active===net){box.set('online',null);home()}
   return
 }
 const updated=structuredClone(s)
 step(updated,me,snap)
 let next=mode==='share'?heroTurn(updated,me):me
 if(type==='again'&&mode==='solo'){next=updated.captain;slots=ids.map(i=>i===next)}
 apply(updated,next)
}
function dataKey(s){
 if(s.phase==='fight'&&s.action)return 'cast-'+s.action.id
 return [s.epoch,s.phase,s.level,s.turn,s.active,s.action?.id,JSON.stringify(s.quest),s.strikes,s.solved,s.rage,s.focus,s.scenes?.length,s.ready,s.used,s.bossHp,s.hp,s.mp,me,s.shards,s.players.map(p=>p?p.bot:'x'),slots].join(';')
}
function makeWorld(force=false){
 const lite=!live?.angel&&box.get('lite')===true
 if(force&&world){world.dispose();world.r?.dispose();world=null;const c=$('play');c.replaceWith(c.cloneNode(false))}
 if(world)return
 const cv=$('play')
 if(!lite&&!live?.angel&&box.get('classic')){
  try{world=new World(cv,box.get('ultra')===true);return}catch(err){console.warn('Modo de compatibilidade',err.name);cv.replaceWith(cv.cloneNode(false))}
 }
 world=new Vista($('play'),!lite)
 world.angelParty=!!live?.angel
}
function apply(s,i,quiet=false){
 const old=live,lastMe=me
 const movedToNew=lastMe!==i
 if(!old)eventId=s.event
 live=s;me=i
 document.body.classList.toggle('angelParty',!!s.angel)
 if(s.unlocked?.includes(0)&&!box.get('thathyany'))box.set('thathyany',true)
 const stateTag=[s.level,s.epoch,s.phase,i].join('-')
 const changed=stamp!==stateTag
 if(changed){
   if(film&&old?.epoch!==s.epoch)endStory(false)
   if(old?.epoch!==s.epoch||s.phase!=='walk')finishTour(false)
   resetInput();closeModal()
   dirty=false;shadowMove=false;lastSent=0
   player=(s.pos?.[i]||[0,0]).slice()
   stamp=stateTag
   if(old?.epoch!==s.epoch){
     finishReveal()
     if(s.phase==='fight')reveal=entrance(s,clock(),stage,world,old?.phase==='walk')
   }
   const down=reveal?Math.max(0,(reveal.start-clock()+(reveal.end-reveal.start)*downbeat*1000/introMs)/1000):0
   if(!tour)audio.scene(s,old,down,!!reveal&&down>.08)
   if(old&&s.phase==='portal')audio.play('gate')
 }
 if(s.phase==='walk'&&!investigating(s)){
   skyImage()
   if(changed||old?.phase!=='walk'||investigating(old))audio.preloadBattle(s)
 }
 if(s.phase==='fight'&&s.action&&s.action.id!==old?.action?.id){
   $('worldfx').replaceChildren()
   $('moment').replaceChildren()
   if(modal&&!['roomMenu','options'].includes(modal))closeModal()
   audio.conjure(s.action,clock())
 }
 if(old?.phase==='fight'&&(s.turn!==old.turn||s.active!==old.active||s.action?.id!==old.action?.id)&&s.phase==='fight'){
   resetInput();player=s.pos[i].slice();dirty=false
 }
 store()
 if(celebrating&&changed){stopCinema()}
 if(s.phase==='lobby'){
   setPage('lobby',ui.lobby(s,me,code(),slots));return
 }
 if(s.phase==='choice'){
   if(changed){draft=null;audio.play('gate')}
   setPage('choice',choicePage(s,me,draft))
   if(modal==='roomMenu')show('roomMenu')
   return
 }
 if(s.phase==='reward'||s.phase==='lost'||s.phase==='end'){
   if(changed){
     resetInput();closeModal()
   }
   if(s.phase==='reward'&&s.ready[me]&&modal==='shop')closeModal()
   if(celebrating)return
   const paint=()=>{
     if(live!==s&&live?.epoch!==s.epoch)return
     setPage(live.phase,ui.result(live,me,mode))
   }
   if(changed&&old?.phase==='fight'&&!stage.hidden){
     effects(s)
     clearTimeout(optTimer)
     if(s.phase==='lost')optTimer=setTimeout(paint,850)
     else{celebrating=true;optTimer=setTimeout(()=>cinema(paint),760)}
   }else paint()
   if(modal==='shop')show('shop')
   if(modal==='roomMenu')show('roomMenu')
   if(changed&&movedToNew)toast(member(live,me).name+' · sua vez')
   return
 }
 pages.replaceChildren();app.classList.add('playing');stage.hidden=false
 if(!world||!!world.angelParty!==!!s.angel)makeWorld(!!world)
 const label=dataKey(s)
 if(stampUI!==label||changed){
    stampUI=label
    $('hud').innerHTML=ui.hud(s,i,player,mode)
    if(net)chat.paint()
    $('commands').innerHTML=ui.commands(s,i,mode)
    const waiting=s.phase==='fight'?!canAct(s,i):s.phase==='walk'?s.solved[i]:s.ready[i]
    pad.hidden=waiting
    stage.classList.toggle('duel',s.phase==='fight')
    stage.classList.toggle('five',s.phase==='fight'&&stats(s,i).skills===5)
    stage.classList.toggle('casting',Boolean(s.action))
    if(waiting)resetInput()
 }
 if(s.phase==='walk'&&modal==='quiz'){
   if(s.solved[i])closeModal()
   else if(s.tries[i].length!==old?.tries?.[i]?.length)show('quiz')
 }
 if(town(s)&&old&&old.epoch===s.epoch&&JSON.stringify(s.quest)!==JSON.stringify(old.quest)){
   if(s.quest.done&&!old.quest?.done){
     startTour()
     if(!film&&(!modal||modal==='talk'||modal==='log')){
       show('discovery')
       audio.discovery()
     }
   }else{
     if(modal==='log')show('log')
     if(modal==='talk')show('talk',meeting)
     if(!modal&&!film&&!busy&&objective(s)!==objective(old))pulse('acquire','#7affeb','book-open',objective(s))
   }
 }
 if(s.phase==='fight'||s.phase==='walk')effects(s)
 if(changed){
   if(movedToNew&&mode==='share'&&!s.action&&!reveal)toast(member(live,me).name+' · sua vez',false,1480)
   if(town(s)&&s.level===1&&['lobby','end'].includes(old?.phase))beginStory()
   else if(town(s)&&!isBeyond(s.level)&&s.level%2&&old?.phase==='reward')beginStory(town(s))
   else if(town(s)&&s.level>1&&investigating(s)){
     const seal=old?.phase==='choice'?seals[s.path.at(-1)]:null
     if(seal)pulse('acquire',seal.color,seal.icon,siteTitle(s)+' · '+seal.bonus)
     else toast(siteTitle(s),false,2100)
   }
 }
 if(s.phase==='fight'&&(s.finalWave||s.awakened))audio.eclipse(s.awakened)
 frameStart()
}
function beginStory(city=0,replay=false){
 if(film)return
 closeModal();resetInput()
 const {ctx,master}=audio.storySound(true)
 const greeting=arrivals[city-1]
 const shell=document.createElement('aside')
 shell.id='story'
 shell.setAttribute('role','dialog');shell.setAttribute('aria-label',city?'Chegada a '+greeting.place:'O Décimo Terceiro Toque')
 if(city){shell.className='arrival introCity';app.classList.add('arriving')}
 const content=city?'<div class="cityName"><small>'+greeting.district+'</small><strong>'+greeting.place+'</strong></div>'+
   '<div class="welcomeBox" hidden><span class="hostFace host'+city+'"></span><div><div class="speaker">'+greeting.host+' <small>'+greeting.role+'</small></div><p class="dialogue" aria-live="polite"></p></div></div>':
   '<canvas aria-hidden="true"></canvas><span class="spoken" aria-live="polite"></span>'
 shell.innerHTML=content+'<div class="filmTools">'+ico('pauseFilm','Pausar','pause')+ui.soundBtn()+btn('skipFilm','Pular','glass','skip-forward')+'</div><div class="filmLine"></div>'
 app.appendChild(shell)
 stage.inert=true;pages.inert=true
 const art=city?[]:['/aurora.webp','/herois.webp'].map(path=>{const a=new Image();a.src=path;return a})
 const f=film={shell,art,ctx,master,city,replay,greeting,duration:greeting?.duration||runtime,buffer:null,source:null,position:0,paused:false,last:null,buffering:true,
   view:shell.querySelector('canvas')?.getContext('2d'),line:shell.querySelector('.filmLine'),spoken:shell.querySelector(city?'.dialogue':'.spoken')}
 const release=()=>{if(f===film){f.buffering=false;startVoice()}}
 if(ctx){
  f.controller=new AbortController()
  audio.narration(ctx,city,f.controller.signal).then(buf=>{
    if(f===film){f.buffer=buf;release()}
  }).catch(release)
 }else release()
 // The visual story can play silently even on browsers that block Web Audio.
 setTimeout(()=>{if(f===film&&f.buffering)release()},1900)
 frameStart()
}
function startVoice(){
 const f=film
 if(!f||f.paused||f.buffering||document.hidden||!f.ctx||!f.buffer||f.source||f.position>=f.buffer.duration)return
 const node=f.ctx.createBufferSource()
 node.buffer=f.buffer;node.connect(f.master)
 f.origin=f.ctx.currentTime-f.position
 node.start(0,f.position);f.source=node
}
function stopVoice(){
 const f=film
 if(f?.source){f.source.stop();f.source.disconnect();f.source=null}
 if(f)f.last=null
}
function pauseStory(){
 const f=film
 if(!f)return
 f.paused=!f.paused
 f.shell.querySelector('[data-do="pauseFilm"]').outerHTML=f.paused?ico('pauseFilm','Retomar','play'):ico('pauseFilm','Pausar','pause')
 if(f.paused)stopVoice()
 else {audio.enable();startVoice();frameStart()}
}
function endStory(welcome=true){
 if(!film)return
 const {city,replay}=film
 film.controller?.abort()
 stopVoice();audio.storySound(false)
 app.classList.remove('arriving')
 film.shell.remove();film=null;then=0
 pages.inert=false;stage.inert=false
 if(!welcome)return
 if(!live){
    if(pages.querySelector('.sound'))pages.querySelector('.sound').outerHTML=ui.soundBtn()
    return
 }
 if(!city&&town(live)===1){beginStory(1);return}
 if(city===1&&!replay&&investigating(live))toast('Arraste para andar. Aproxime-se para conversar.',false,3850)
 frameStart()
}
function showFrame(now){
 const f=film
 const dt=f.last===null?.016:Math.min(.12,Math.max(.001,(now-f.last)*.001))
 if(!f.paused&&!f.buffering){
   const elapsed=f.last===null?0:Math.max(0,(now-f.last)*.001)
   if(f.source&&f.ctx.state==='running')f.position=f.ctx.currentTime-f.origin
   else f.position+=elapsed
   f.last=now
 }
 if(f.position>=f.duration){endStory();return}
 let spoken
 if(f.city){
   const active=f.position>=2.43
   if(f.shell.classList.contains('introCity')===active){
     f.shell.classList.toggle('introCity',!active)
     f.shell.querySelector('.welcomeBox').hidden=!active
   }
   paintWorld(dt,f.position)
   const cue=f.greeting.cues.filter(c=>c.at<=f.position+.27).at(-1)
   spoken=cue?.line||''
 }else{
   const cv=f.view.canvas
   const scale=Math.min(2,devicePixelRatio,Math.sqrt(2304000/Math.max(1,cv.clientWidth*cv.clientHeight)))
   const w=Math.max(1,Math.round(cv.clientWidth*scale)),h=Math.max(1,Math.round(cv.clientHeight*scale))
   if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
   spoken=drawFilm(f.view,f.art,f.position)
 }
 if(f.spoken.textContent!==spoken)f.spoken.textContent=spoken
 f.line.style.transform='scaleX('+f.position/f.duration+')'
 if(!f.paused)frameStart()
}
function stopCinema(){
 celebrating=false;clearTimeout(optTimer)
 const item=$('celebrate')
 if(item){if(item.classList.contains('jardins'))audio.storySound(false);releaseMovie(item.querySelector('video'));item.remove()}
}
function cinema(paint,special=live?.phase==='end'&&outcome(live.path)===0){
 if(!celebrating)return
 const wrap=document.createElement('aside')
 wrap.id='celebrate'
 wrap.innerHTML='<video playsinline muted preload="auto" aria-label="'+(activeIds(live).length===1?member(live,activeIds(live)[0]).name+' comemora a vitória':'A equipe comemora a vitória')+'"></video><button type="button" class="btn glass">Pular</button>'
 app.appendChild(wrap)
 const vid=wrap.querySelector('video')
 const finish=()=>{if(!celebrating||!wrap.isConnected)return;stopCinema();paint()}
 wrap.querySelector('button').onclick=finish
 vid.muted=!special||audio.muted();vid.playsInline=true
 vid.onended=finish
 if(!special)vid.onplaying=()=>{clearTimeout(optTimer);optTimer=setTimeout(finish,6900)}
 vid.onerror=finish
 if(special){
   wrap.classList.add('jardins')
   audio.storySound(true)
   vid.controls=true
   vid.setAttribute('aria-label','Jardins do céu · O milagre de Thathyany')
 }
 const play=()=>vid.play().catch(()=>{
   vid.controls=true
   if(special&&!vid.muted&&wrap.isConnected){vid.muted=true;vid.play().catch(()=>{})}
 })
 if(!special)optTimer=setTimeout(finish,9500)
 const source=special?'/jardins.mp4':'/vitoria.mp4'
 if(location.protocol==='file:'||window.CP_LOCAL){vid.src=source;play()}
 else playMovie(vid,source,play,finish)
}
function pop(text,x,y,color='#fff',delay=0,actor=null){
 const item=document.createElement('span')
 item.className='pop';item.style.left=x+'%';item.style.top=y+'%';item.style.color=color
 if(actor!==null)item.dataset.wounded=String(actor)
 item.textContent=text;item.dataset.at=clock()+delay;$('worldfx').appendChild(item)
}
function drawFeedback(){
 for(const item of [...$('worldfx').children]){
   const i=Number(item.dataset.wounded),wounded=ids.includes(i)
   const p=(clock()-Number(item.dataset.at))/(wounded&&live.action?.rapid?590:985)
   if(wounded){
     // The reverse angle swaps left and right. Anchor the number after the cut.
     if(live.action?.actor!==FOE||live.action.kind==='form'){item.remove();continue}
     const [x,y]=world.damagePosition(i,live.pos[i])
     item.style.left=Math.max(7,Math.min(93,x))+'%'
     item.style.top=Math.max(24,Math.min(95,y))+'%'
   }
   if(p>1){item.remove();continue}
   item.style.opacity=Math.min(1,Math.max(0,p*12),4.6*(1-p))
   item.style.transform='translate(-50%,'+(-16-135*p)+'%) scale('+(1+.232*Math.sin(Math.min(1,p*3.12)*Math.PI))+')'
 }
}
function effects(s){
 const team=activeIds(s)
 for(const e of s.events||[]){
  if(e.id<=eventId)continue
  eventId=e.id
  if(e.type==='scene'){
    if(!film)pulse('acquire','#d4adff','sparkles',e.title)
  }else if(e.type==='skill'){
    pop('−'+e.hit,34+11*e.actor,33+e.actor*4,member(live,e.actor).color,68)
    if(e.barrier)pop('Barreira '+e.barrier,50,67,'#76e5ff')
    else if(e.heals?.some(Boolean)){
      const restored=team.map(j=>e.heals[j]).filter(Boolean)
      if(restored.length===team.length&&team.length>1&&new Set(restored).size===1)pop('+'+restored[0]+' por herói',50,67,'#80ffb0')
      else for(const j of team)if(e.heals[j])pop(member(live,j).name+' +'+e.heals[j],50,57+j*8,'#80ffb0',j*24)
    }
    if(e.spell>=2)pulse('impact',member(live,e.actor).color)
    audio.impact(e.actor,e.spell)
  }else if(e.type==='enemy'){
    if(s.awakened||s.level>10)pulse('impact',encounter(s).tone||'#ff7b80')
    audio.impact(FOE,modelOf(s)-1)
    for(const j of team)if(e.harm[j])pop('−'+e.harm[j],50,68,j===me?'#ffac87':'#ffe6ad',60,j)
  }else if(e.type==='revive'){
    pulse('impact',encounter(s).tone||'#ffcb57')
    audio.rebirth()
  }else if(e.type==='combo'){
   pulse('combo','#ffeb8d')
   pop((team.length===4?'Quarteto! −':team.length===2?'Dupla! −':'Combo! −')+e.hit,50,78,'#ffe371',64)
  }
 }
}
function show(type,arg){
 let html='',title='',noClose=false
 const s=live
 if($('toast')){app.appendChild($('toast'));$('toast').hidden=true}
 if(type==='log'&&town(s)){html=ui.notebook(s,me,player);title='Caderno da equipe'}
 else if(type==='talk'&&investigating(s)){meeting=arg;html=ui.talk(s,arg,sequence);title=designFor(s).spots[arg].name}
 else if(type==='discovery'&&town(s)){html=ui.discovery(s);title='Mistério resolvido'}
 else if(type==='quiz'){
   if(!s||s.phase!=='walk'||s.solved[me])return
   html=ui.question(s,me);title=subjects[challenge(s,me).topic]
 }else if(type==='album'){html=album(s);title='Finais descobertos'}
 else if(type==='memory'){html=memory(s,arg);title='Final descoberto'}
 else if(type==='scene'){html=ui.sceneModal(s,arg);title='Memória da jornada'}
 else if(type==='replay'){html=replay(s);title='Jogar outra rota'}
 else if(type==='confirmRevisit'){html=confirmRevisit(arg);title='Refazer escolha'}
 else if(type==='confirmAgain'){
   title='Nova campanha'
   const unlock=s.unlocked.includes(0)&&(mode!=='net'||me===0)
   const option=unlock?btn('againAngel','Jogar com Thathyany','gold','sparkles'):''
   html='<h2>Começar outra jornada?</h2><p>A equipe volta à fase 1 com a bênção e os finais descobertos. Os pontos, equipamentos e sinais recomeçam.</p>'+option+btn('again',unlock?'Formação atual':'Começar de novo',unlock?'glass':'gold','rotate-ccw')+btn('close','Cancelar','glass')
 }
 else if(type==='map'){html=ui.campaign(s);title='Jornada'}
 else if(type==='rank'){html=ui.ranking(s,me);title='Classificação'}
 else if(type==='character'){html=ui.rosterSheet(s,me,arg);title=member(live,arg).name}
 else if(type==='shop'){html=ui.market(s,me);title='Loja'}
 else if(type==='addIcon'){html=ui.installGuide();title='Adicionar à Tela de Início'}
 else if(type==='help'){html=ui.help();title='Como jogar'}
 else if(type==='voiceConsent'){
   title='Conversa por voz'
   html='<h2 class="menuHead">Conversa por voz</h2><p>Todos que ativarem a voz nesta sala poderão ouvir você, inclusive quem entrar depois.</p><p>Use fones para evitar eco. Toque no microfone para desligar. Ao sair do jogo, o microfone desliga.</p><p><small>Conexão direta entre aparelhos. Os participantes podem ver seu endereço IP. O jogo não grava o áudio.</small></p>'+btn('voiceOn','Ligar microfone','gold','mic')+btn('close','Cancelar','glass')
 }
 else if(type==='roomMenu'){html=ui.settings(s,me,code(),slots,mode,zoom);title='Opções'}
 else if(type==='padOptions'){
   title='Direcional'
   const option=(key,values,active)=>'<div class="padChoice" role="group" aria-label="'+(key==='padSize'?'Tamanho':'Posição')+'">'+values.map((label,j)=>btn(key,label,'glass','',j,'aria-pressed="'+(Number(active)===j)+'"')).join('')+'</div>'
   html='<h2>Direcional</h2><h3>Tamanho</h3>'+option('padSize',['Grande','Extra grande'],preferences.large)+'<h3>Posição</h3>'+option('padFixed',['Livre','Fixa'],preferences.fixed)+'<p>'+(preferences.fixed?'Arraste o botão ou segure uma das setas.':'Arraste no canto inferior esquerdo. O controle aparece sob seu dedo.')+'</p>'+btn('close','Pronto','gold','check')
 }
 else if(type==='quality'){
   const active=box.get('lite')?1:!box.get('classic')?3:box.get('ultra')?2:0
   html=s.angel?'<h2>Anime 2D</h2><p>Thathyany usa o modo Anime. Sua preferência gráfica continua salva.</p>':'<h2>Modo gráfico</h2><p>O modo Anime usa desenhos em 2D. Escolha Leve para economizar bateria.</p>'+[[3,'Anime 2D','sparkles'],[2,'3D Ultra','sparkles'],[0,'3D automático','orbit'],[1,'Leve','map']].map(([k,label,ic])=>btn('setquality',label,k===active?'gold':'glass',ic,k,'aria-pressed="'+(k===active)+'"')).join('')
 }else if(type==='manage'){
   html='<h2>Gerenciar vagas</h2>'+ids.filter(i=>i!==me&&slots[i]).map(i=>btn('confirmRelease','Liberar '+member(live,i).name,'glass','user-minus',i)).join('')
 }else if(type==='confirmRelease'){
   html='<h2>Liberar '+member(live,arg).name+'?</h2><p>O aparelho sai da sala. Um aliado assume até alguém entrar.</p>'+btn('release','Liberar vaga','gold','user-minus',arg)+btn('close','Cancelar','glass')
 }else if(type==='quit'){
   html='<h2>Sair da sala?</h2><p>Se você for o último, a sala será encerrada. Para continuar depois, volte ao início pelo menu.</p>'+btn('leave','Deixar a sala','gold','log-out')+btn('close','Cancelar','glass')
 }else if(type==='replace'){
   html='<h2>Começar de novo?</h2><p>O progresso salvo neste aparelho será substituído.</p>'+btn('replaceOk','Nova campanha','gold','play',arg)+btn('close','Cancelar','glass')
 }else if(type==='invite'){
  html='<h2>Convite</h2><p>Envie este endereço aos outros jogadores.</p><input id="shareLink" type="text" value="'+esc(ref(code()))+'" readonly>'+btn('close','Fechar','secondary')
 }
 if(!html)return
 resetInput();modal=type;
 dlg.dataset.kind=type
 card.innerHTML=ico('close','Fechar','close')+(chat.active&&type!=='roomMenu'?airControl():'')+html
 if(net)chat.paint()
 dlg.setAttribute('aria-label',title||'Opções da partida')
 if(!dlg.open)dlg.showModal()
 dlg.scrollTop=0
 if(type==='invite')$('shareLink').select()
}
async function copy(){
 try{
   await navigator.clipboard.writeText(ref(code()))
   toast('Convite copiado.')
 }catch{show('invite')}
}
function frontJoin(pin=''){
 setPage('code',ui.codePage(pin))
 $('pin').focus()
}
async function use(action,arg){
 if(action==='pickRoute'&&live?.phase==='choice'){
   draft=arg
   const scroller=pages.querySelector('.sagaScreen'),y=scroller?.scrollTop||0
   setPage('choice',choicePage(live,me,draft))
   pages.querySelector('.sagaScreen').scrollTop=y
   pages.querySelector('[data-do="vote"]').focus({preventScroll:true})
   return
 }
 if(action==='vote'&&live?.phase==='choice'&&arg===draft){
   await act('vote',{key:arg})
   return
 }
 if(action==='addIcon'){show('addIcon');return}
 if(action==='story'){beginStory();return}
 if(action==='skipFilm'){endStory();return}
 if(action==='pauseFilm'){pauseStory();return}
 if(action==='log'){show('log');return}
 if(action==='recap'&&town(live)){beginStory(town(live),true);return}
 if(action==='resolve')return resolveQuest(arg,true)
 if(action==='listen'&&modal==='talk'&&live.level===5){
   sequence=[];show('talk',meeting)
   previewNotes=performance.now();return
 }
 if(action==='mix'){
    if(previewNotes)return
    if(modal!=='talk'||!investigating(live))return
    if(live.level===5)audio.note(arg)
    sequence.push(arg)
    if(sequence.length<(live.level===5?3:2)){show('talk',meeting);return}
    const picked=sequence;sequence=[]
    try{await resolveQuest(meeting,picked)}catch(e){show('talk',meeting);throw e}
    return
 }
 if(action==='close'){closeModal();return}
 if(action==='back'){home();return}
 if(action==='sound'){
  audio.toggle()
  if(film){film.shell.querySelector('.sound').outerHTML=ui.soundBtn();if(!audio.muted()){stopVoice();startVoice()}}
  else if(modal==='roomMenu')show('roomMenu')
  else document.querySelector('.sound').outerHTML=ui.soundBtn()
  return
 }
 if(action==='full'){
   closeModal()
   try{if(document.fullscreenElement)await document.exitFullscreen();else if(app.requestFullscreen)await app.requestFullscreen();else throw Error()}catch{toast('Gire o aparelho para usar a tela na horizontal.')}
   return
 }
 if(action==='zoom'){setZoom(arg);return}
 if(action==='padOptions'){show('padOptions');return}
 if(action==='padSize'||action==='padFixed'){
   box.set(action,arg);preferences[action==='padSize'?'large':'fixed']=Boolean(arg)
   control.configure();show('padOptions');return
 }
 if(action==='setquality'){box.set('classic',arg===0||arg===2);box.set('lite',arg===1);box.set('ultra',arg===2);closeModal();makeWorld(true);return}
 if(['album','memory','scene','replay','confirmRevisit','confirmAgain'].includes(action)||action==='help'||action==='rank'||action==='roomMenu'||action==='manage'||action==='map'||action==='character'||action==='quit'||action==='confirmRelease'||action==='quality'||action==='shop'){show(action,arg);return}
 if(action==='reconnect'){location.reload();return}
 if(action==='create'){picker('create',1);return}
 if(action==='join'){frontJoin();return}
 if(action==='local'){setPage('local',ui.localPage(Boolean(box.get('local'))));return}
 if(action==='continue'){resumeLocal();return}
 if(action==='pickSolo'||action==='pickShare'){
  if(box.get('local'))show('replace',action==='pickShare'?1:0)
  else picker(action==='pickShare'?'share':'solo',1)
  return
 }
 if(action==='replaceOk'){closeModal();picker(arg?'share':'solo',1);return}
 if(action==='resume'){
  const old=box.get('online')
  if(old)await inspect(old.code)
  else frontJoin()
  return
 }
 if(action==='pickAngel'&&choice.unlocked){
  if(choice.type==='share'){
   choice.angel=!choice.angel
   if(choice.angel&&!choice.team.includes(0))choice.team=[0,...choice.team].sort((a,b)=>a-b)
   choice.seat=choice.team[0]
  }else{choice.angel=true;choice.seat=0;choice.diff=1;choice.team=[0]}
  repaint();return
 }
 if(action==='seat'){
  if(choice.type==='share'){
   if(arg===0&&choice.angel)choice.angel=false
   else if(choice.team.includes(arg)){if(choice.team.length>1)choice.team=choice.team.filter(j=>j!==arg)}
   else choice.team=[...choice.team,arg].sort((a,b)=>a-b)
   choice.seat=choice.team[0];choice.diff=choice.seat===2?0:1
  }else{choice.angel=false;choice.seat=arg;choice.diff=arg===2?0:1;choice.team=[arg]}
  repaint();return
 }
 if(action==='pick'){await enter();return}
 if(action==='copy'){await copy();return}
 if(action==='start'){closeModal();await act('start');return}
 if(action==='saveback'){store();home();return}
 if(action==='release'){await act('release',{seat:arg});closeModal();return}
 if(action==='leave'){chat.stop();await act('leave');return}
 if(action==='answer'){
   const right=challenge(live,me).correct===arg
   await act('answer',{choice:arg})
   if(!reveal)audio.play(right?'ok':'no')
   return
 }
 if(action==='buy'){await act('buy',{key:arg});audio.play('item');return}
 if(action==='replayAngel'&&live?.phase!=='fight'&&live.unlocked.includes(0)){
   resetInput();closeModal();celebrating=true;cinema(()=>show('memory',0),true);return
 }
 if(action==='againAngel'){
   closeModal()
   if(mode==='share')me=live.captain
   await act('again',{angel:true,takeSeat:mode==='solo'})
   return
 }
 if(action==='revisit'||action==='again'){
   closeModal()
   if(mode==='share')me=live.captain
   await act(action,action==='revisit'?{key:arg}:{})
   return
 }
 if(action==='ready'||action==='retry'){await act(action);return}
 if(action==='interact')return interact()
 if(action==='cast'){
   if(!live||!canAct(live,me))return
   const sk=member(live,me).skills[arg]
   if(live.mp[me]<sk.cost){toast('Pouco MP. '+member(live,me).skills[0].name+' recupera 14.');return}
   if(short(live.cooldown[me])>40){toast('Em recarga.',false,670);return}
   resetInput();await act('cast',{key:arg});return
 }
}
async function choose(action,key,el){
 if(action==='mic'&&chat.active){chat.stop('Microfone desligado.');return}
 if(action==='mic'&&net){show('voiceConsent');return}
 if(action==='voiceOn'&&net&&modal==='voiceConsent'){closeModal();chat.start(net,me);return}
 if(action==='skipCrystals'){finishTour();return}
 if(busy||reveal||tour&&!dlg.open&&!film)return
 audio.enable()
 if(action!=='cast'&&action!=='answer')audio.play('tap')
 const unlock=lock(el)
 try{await use(action,key)}catch(err){
  if([403,404].includes(err.status)&&action==='resume'){box.set('online',null);home()}
  toast(err.message||'Tente novamente.',true,3500)
 }finally{unlock()}
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-do]')
 if(el&&!el.disabled)choose(el.dataset.do,Number(el.dataset.key),el)
})
document.addEventListener('submit',async e=>{
 e.preventDefault();if(busy)return
 if(e.target.id==='join'){
  const unlock=lock(e.target)
  try{await inspect($('pin').value)}catch(err){toast(err.message,true)}finally{unlock()}
 }
})
dlg.addEventListener('cancel',e=>{e.preventDefault();closeModal()})
dlg.addEventListener('click',e=>{if(e.target===dlg)closeModal()})

function canMove(){
 if(celebrating||!castable()||reveal||tour)return false
 return live.phase==='portal'?!live.ready[me]:live.phase==='walk'?!live.solved[me]:canAct(live,me)
}
async function interact(){
 if(!canMove()||dlg.open||film)return
 const close=nearby(live,me,player)
 if(!close)return
 resetInput()
 if(close.k!==undefined){
   const epoch=live.epoch,k=close.k
   const side=live.level===1&&designFor(live).spots[k].witness
   const fresh=side&&!hints(live)[side-1]
   await act('explore',{index:k})
   if(live?.epoch!==epoch||!investigating(live))return
   const pt=designFor(live).spots[k]
   if(pt.kind==='band'&&live.level===5)audio.note(pt.note)
   sequence=[];show('talk',k)
   if(fresh&&hints(live)[side-1]){
     card.querySelector('.report')?.classList.add(side===1?'westClue':'eastClue')
     audio.discovery(side)
   }
   if(pt.kind==='stage'&&live.quest.found.length===3)previewNotes=performance.now()
 }else if(live.phase==='walk')show('quiz')
 else if(live.phase==='portal')return act('ready')
}
async function resolveQuest(k,choice){
 if(modal!=='talk'||meeting!==k||!investigating(live))return
 const epoch=live.epoch
 await act('explore',{index:k,choice})
 if(live?.epoch!==epoch)return
 if(live.quest.done)return
 if(live.level===1){show('talk',k);audio.play('no')}
 else {
   closeModal()
   pulse('acquire',encounter(live).tone||'#7affeb','check',objective(live))
   audio.play('ok')
 }
}
const preferences={large:box.get('padSize')===1,fixed:box.get('padFixed')===1}
const control=joystick(pad,stage,preferences,()=>{
 if(!world||!canMove()||dlg.open||film)return false
 goal=null;audio.enable();return true
},(x,y)=>{
 if(!canMove()||dlg.open||film)return
 const point=world.targetAt(x,y)
 if(point)goal=limitPoint(live,point)
})
const dirs={arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'}
window.addEventListener('keydown',e=>{
 if(celebrating)return
 if(e.altKey||e.metaKey||e.ctrlKey||e.target.tagName==='INPUT')return
 const k=e.key.toLowerCase()
 if(film){
   if(!e.repeat&&(k==='escape'||k===' ')){e.preventDefault();k==='escape'?endStory():pauseStory()}
   return
 }
 if(dlg.open){
   if(modal==='quiz'&&/^[123]$/.test(k))card.querySelector('[data-do="answer"][data-key="'+(Number(k)-1)+'"]')?.click()
   return
 }
 if(tour){if(k==='escape'||k===' '){e.preventDefault();finishTour()}return}
 if(!castable()||live.action||reveal)return
 if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&['+','=','-','0'].includes(k)){
   e.preventDefault();setZoom(k==='0'?0:k==='-'?-10:10);return
 }
 if('wasd'.split('').includes(k)||dirs[k]){
   e.preventDefault();keys[dirs[k]||k]=1;goal=null;audio.enable();return
 }
 if(e.repeat)return
 if(k==='escape'){show('roomMenu');return}
 if(k==='m'){show(town(live)?'log':'map');return}
 if(k==='r'){show('rank');return}
 if(k===' '||k==='e'){
   e.preventDefault()
   if(live.phase==='fight')choose('cast',0)
   else choose('interact')
 }else if(/^[1-5]$/.test(k)&&live.phase==='fight'&&Number(k)<=stats(live,me).skills)choose('cast',Number(k)-1)
})
window.addEventListener('keyup',e=>{const k=e.key.toLowerCase();keys[dirs[k]||k]=0})
window.addEventListener('blur',resetInput)
function tickMove(dt){
 const s=live
 moving=false
 if(!canMove()||busy||dlg.open)return
 const vector=control.vector
 let dx=vector[0]+(keys.d||0)-(keys.a||0),dz=vector[1]+(keys.s||0)-(keys.w||0)
 const amt=stats(s,me).speed*Math.min(.12,dt)
 if(goal){dx=goal[0]-player[0];dz=goal[1]-player[1]}
 const mag=Math.hypot(dx,dz)
 if(mag>.003){
   const speed=goal?Math.min(amt,mag)/mag:amt/Math.max(1,mag)
   const next=walkStep(s,player,dx*speed,dz*speed)
   moving=dist(player,next)>.0001
   if(moving){player=next;dirty=true}
   else goal=null
 }
 if(goal&&mag<=Math.max(.12,amt+.03))goal=null
 if(dirty&&(!moving||performance.now()-lastSent>420)&&!shadowMove&&!busy){
    dirty=false;lastSent=performance.now()
    if(net){
     shadowMove=true
     act('move').catch(()=>{}).finally(()=>shadowMove=false)
    }else {s.pos[me]=player.slice();if(!moving)store()}
 }
}
function feedback(){
 const s=live,war=s.phase==='fight'
 const hint=$('hint')
 if(!hint)return
 let copy='',hot=false
 if(war){
   if(s.action){
     const bar=$('channel'),revival=$('revival')
     if(revival){
       const f=Math.min(1,Math.max(0,(clock()-s.action.impact)/680))
       revival.style.opacity=Math.min(1,f*4)
       $('restored').style.width=(50*(1-(1-f)**3))+'%'
     }
     const progress=Math.max(0,Math.min(1,(clock()-s.action.start)/s.action.wind))
     if(bar)bar.style.transform='scaleX('+progress+')'
     channelFrame(progress)
     return
   }
   const cd=$('cd'),secs=short(s.cooldown[me])/1000
   if(cd){
     cd.hidden=secs<.05
     cd.parentElement.classList.toggle('cool',!cd.hidden)
     if(!cd.hidden)cd.textContent=secs.toFixed(1).replace('.',',')+' s'
   }
   if(canAct(s,me)){
    const team=activeIds(s)
    if(danger(s,player)){copy='Vermelho dá dano extra!';hot=true}
    else if(me===1&&s.rage>0)copy='Fúria ×2,4 · '+s.rage
    else if(s.focus?.[me]>0)copy='D20 Crítico +65%'
    else if(s.turn===1&&s.level===1)copy='Escolha um poder'
    else if(fightRule(s)==='seal'&&!team.every(j=>s.shards[j]))copy='Selos '+team.filter(j=>s.shards[j]).length+'/'+team.length
    else if(fightRule(s)==='last'&&s.finalWave)copy='Eclipse'
    else if(fightRule(s)==='veil'&&!s.veil)copy=team.length===1?'Véu · use magia com MP':'Véu · usem 2 magias'
    else if(fightRule(s)==='nest'&&s.adds.some(Boolean))copy='Ataque os lacaios'
    else if(s.shield>0)copy='Barreira +'+s.shield
    if(!copy)copy=(team.length===1?'Rodada ':'Sua vez · Rodada ')+s.turn
   }
 }else{
   if(town(s))updateDots(s,me,player)
   const btn=$('use')
   if(btn){
    const close=nearby(s,me,player)
    btn.hidden=!close
    if(close&&btn.dataset.focus!==close.name){
     btn.dataset.focus=close.name
     $('useLabel').textContent=close.title
     $('useIcon').innerHTML=icon(close.icon)
     btn.setAttribute('aria-label',close.title+' · '+close.name)
    }
    const distance=$('distance')
    if(distance)distance.textContent=close?'Aqui':Math.ceil(dist(player,s.phase==='walk'?crystalPos(s,me):[0,-4]))+' m'
   }
 }
 hint.hidden=!copy;hint.classList.toggle('hot',hot)
 if(hint.textContent!==copy)hint.textContent=copy
}
function frameStart(){
 if(!frameId&&!document.hidden)frameId=requestAnimationFrame(loop)
}
function paintWorld(dt,arrival=null){
 if(tour&&dlg.open)return
 const time=clock()
 try{world.draw(live,me,player,dt,goal,arrival,time,reveal?reveal.at(time):null,tour&&!dlg.open&&!film?tourFrame(dt):null,zoom/100)}catch(e){
   if(world instanceof Vista){console.warn(e);return}
   console.warn('Compatibilidade',e.message)
   box.set('lite',true);makeWorld(true);toast('Modo leve ativado.')
 }
}
let lastPaint=0
function loop(now){
 frameId=0
 if(film&&!document.hidden){showFrame(now);return}
 if(!world||!castable()&&stage.hidden||!live||document.hidden||stage.hidden)return
 const dt=then?Math.min(.12,Math.max(0,now-then)/1000):.016;then=now
 if(reveal){
   const p=reveal.at(clock())
   if(p<1){
     paintWorld(dt)
     reveal.draw(p);frameStart();return
   }
   finishReveal()
 }
 if(mode!=='net'&&live.phase==='fight'&&live.action&&!busy){
   const a=live.action
   if(Date.now()>=(a.applied?a.until:a.impact)){
     const next=structuredClone(live)
     if(advanceCombat(next))apply(next,mode==='share'?heroTurn(next,me):me)
   }
 }
 if(previewNotes&&modal==='talk'){
    const idx=Math.floor((performance.now()-previewNotes)/725)
    if(idx>2)previewNotes=0
    const next=previewNotes?designFor(live).song[idx]:-1
    card.querySelectorAll('.mixKey').forEach((el,j)=>{
       if(next===j&&!el.classList.contains('lit'))audio.note(j)
       el.classList.toggle('lit',next===j)
       el.disabled=!!previewNotes
    })
 }
 if(tour&&!dlg.open){paintWorld(dt);frameStart();return}
 if(castable())tickMove(dt)
 if(!dlg.open||now-lastPaint>380){
   if(castable())feedback()
   paintWorld(dt)
   if($('worldfx').childElementCount)drawFeedback()
   lastPaint=now
 }
 frameStart()
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){chat.stop();stopVoice();resetInput();then=0;cancelAnimationFrame(frameId);frameId=0}
 else if(live||film){startVoice();net?.watch(80);frameStart()}
})
window.addEventListener('resize',()=>{if(film)frameStart()})
function fromHash(){
 const pin=new URLSearchParams(location.hash.slice(1)).get('sala')
 if(pin&&!offline&&!live){
  frontJoin(cleanCode(pin))
  if(codeLooksGood(cleanCode(pin))){
   const release=lock($('join'))
   inspect(pin,true).catch(e=>toast(e.message,true)).finally(release)
  }
 }
}
window.addEventListener('online',()=>{
 if(net)net.watch(80)
 else if(fromDevice&&!live&&!film&&!dlg.open&&pages.dataset.view==='home')location.reload()
})
window.addEventListener('hashchange',fromHash)
checkOnReturn(()=>!live&&!film&&!dlg.open&&pages.dataset.view==="home")
if(!offline){
 const pin=new URLSearchParams(location.hash.slice(1)).get('sala')
 const adding=location.hash==='#instalar'&&canAddIcon()
 if(pin)fromHash();else {
   home()
   if(adding)show('addIcon')
 }
}else home()
$('splash').hidden=true
if(!offline)prepareInstalled(ok=>{
 if(!live&&!film&&!dlg.open&&pages.dataset.view==='home')
  toast(ok?'Pronto para jogar sem internet.':'Cópia offline indisponível. Abra o ícone com internet.',!ok,4500)
})
