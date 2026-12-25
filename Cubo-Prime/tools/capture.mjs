// Frame-by-frame renderer for the actual client. Restores a local save,
// then drives normal keyboard and power events with the animation clock.
import {newGame,pilot,beginLevel,step,refresh,advanceCombat,stats} from '../src/game.js'
import {forks,modelOf} from '../src/saga.js'
import {introMs} from '../src/encounter.js'
import {timing} from '../src/magic.js'
import {crystalPos} from '../src/cities.js'
import {ids,FOE} from '../src/content.js'
import {challenge} from '../src/questions.js'
import {createRequire} from 'node:module'
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
const require=createRequire(import.meta.url)
const {chromium}=require('playwright')
const base=process.argv[2]||'offline'
const targets=process.argv.slice(3).flatMap(m=>m==='spells'?ids.flatMap(i=>[0,1,2,3,4].map(k=>'10m-'+i+'-'+k)):m==='foes'?Array.from({length:10},(_,j)=>(j+1)+'m-'+FOE):[m])
const w=Number(process.env.W||1560),h=Number(process.env.H||836)
const dir=process.env.OUT||'/tmp/capture'
const reel=Number(process.env.REEL||0)
const hosts=JSON.parse(readFileSync('client/arrivals.json','utf8'))
let sequence=0
const scenes=[],entrances=[]
mkdirSync(dir,{recursive:true})
function snapshot(level,combat,hero){
 const s=newGame(278,hero)
 s.players=ids.map(i=>pilot(i,undefined,i!==hero))
 s.completed=level-1;s.level=level
 s.path=forks.filter(f=>f.after<level).map((f,j)=>f.options[(Number(process.env.PATH_BITS||0)>>j)&1].seal)
 beginLevel(s)
 if(combat&&s.quest){s.quest.done=true;refresh(s)}
 if(combat)step(s,hero,{type:'answer',pos:crystalPos(s,hero),choice:challenge(s,hero).correct,epoch:s.epoch},0)
 return {s,i:hero,mode:'solo'}
}
function init(local){
 if(location.protocol==='about:'){
   const map=new Map()
   Object.defineProperty(window,'localStorage',{value:{setItem:(k,v)=>map.set(k,v),getItem:(k)=>map.get(k),removeItem:k=>map.delete(k)}})
 }
 localStorage.setItem('cp_local',JSON.stringify(local))
 localStorage.setItem('cp_ultra','true')
 localStorage.removeItem('cp_lite')
 const handles=new Map()
 let next=0,clock=1
 window.requestAnimationFrame=cb=>{handles.set(++next,cb);return next}
 window.cancelAnimationFrame=id=>handles.delete(id)
 const now=Date.now(),startTimes=new WeakMap()
 Date.now=()=>now+clock
 window.advance=ms=>{
   clock+=ms
   const list=[...handles.values()];handles.clear()
   list.forEach(f=>f(clock))
   if(window.trackMotion)for(const motion of document.getAnimations()){
     if(!startTimes.has(motion)){
       startTimes.set(motion,clock)
       motion.pause()
     }
     motion.currentTime=clock-startTimes.get(motion)
   }
   return list.length
 }
}
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
 for(const arg of targets){
   const evolve=arg.includes('u'),strong=arg.includes('b'),injury=arg.includes('d')
   const level=parseInt(arg),power=arg.includes('m')||evolve||strong||injury,round=arg.includes('r'),combat=power||round||arg.includes('f'),actor=Number(arg.split('-')[1]||1)
   const hero=actor===FOE?1:actor
   const opening=arg.includes('i')
   const save=snapshot(level,combat&&!opening,hero)
   const key=actor===FOE?modelOf(save.s)-1:Number(arg.split('-')[2]||0)
   const choosing=arg.includes('q')
   if(choosing){
      save.s.phase='reward';save.s.completed=level;save.s.ready=ids.map(()=>true)
      refresh(save.s)
      if(save.s.phase!=='choice')throw Error('A fase não oferece uma rota.')
   }
   if(opening){
      if(save.s.quest){save.s.quest.done=true;refresh(save.s)}
      save.s.pos[hero]=crystalPos(save.s,hero)
   }
   if(round){
     save.mode='share';save.s.relay=true
     save.s.players.forEach(p=>p.bot=false)
   }
   if(actor===FOE){
     const s=save.s
     if(level===10&&arg.includes('z')){
       s.bossHp=s.maxBoss*.48
       step(s,1,{type:'cast',epoch:s.epoch,turn:s.turn,key:0},1e4)
       while(s.action)advanceCombat(s,s.action.until)
     }
     if(evolve||strong)s.bossHp=1
     step(s,1,{type:'cast',turn:s.turn,epoch:s.epoch,key:0},80000)
     while(s.action&&s.action.actor!==FOE)advanceCombat(s,s.action.until)
     if(strong){
       if(s.action?.kind!=='form')throw Error('Missing form')
       advanceCombat(s,s.action.until)
       while(s.action&&s.action.actor!==FOE)advanceCombat(s,s.action.until)
       if(!arg.includes('e')&&s.action?.echo){
         advanceCombat(s,s.action.until)
         while(s.action&&s.action.actor!==FOE)advanceCombat(s,s.action.until)
       }
     }
     if(injury){
       s.hp=ids.map(i=>Math.round(stats(s,i).hp*.336))
       if(arg.split('-').length>2){
         // Choose the device watching this cast, leaving all damage rules intact.
         save.mode='share';save.i=Number(arg.split('-')[2])
         s.relay=true;s.players.forEach(p=>p.bot=false)
       }
     }
     if(s.action?.actor!==FOE)throw Error('Missing foe')
   }
   if(!combat&&process.env.AT)save.s.pos[hero]=process.env.AT.split(",").map(Number)
   const p=await browser.newPage({viewport:{width:w,height:h},deviceScaleFactor:1})
   const failures=[]
   p.on('pageerror',e=>{console.log('error',e.message.slice(0,200));failures.push(e.message)})
   p.on('console',m=>{if(m.text().includes('Shader Error')||m.text().includes('INVALID_OPERATION'))failures.push(m.text().slice(0,230));if(['warning','error'].includes(m.type())&&!m.text().includes('WebGL-0x'))console.log('console',m.text().slice(0,360))})
   p.setDefaultTimeout(25000)
   if(base==='offline'){
     await p.evaluate(init,save)
     if(arg.includes('h'))await p.evaluate(()=>{window.AudioContext=window.webkitAudioContext=undefined})
     await p.setContent(readFileSync('.build/Cubo-Prime.html','utf8'))
   }else{
     await p.addInitScript(init,save)
     await p.goto(base)
   }
   const go=async(k)=>p.evaluate(s=>document.querySelector('[data-do="'+s+'"]')?.click(),k)
   if(reel)await p.evaluate(()=>window.trackMotion=true)
   await go('continue')
   const frame=async(ms=100)=>p.evaluate(ms=>window.advance(ms),ms)
   const shot=async(name)=>{
     const stat=await p.evaluate(()=>[!!document.querySelector('#play').getContext('webgl2'),document.querySelector('.location')?.innerText,document.querySelector('#toast')?.hidden,localStorage.getItem('cp_lite')])
     console.log(name,...stat)
     if(!stat[0]||stat[3]==='true'||failures.length)throw Error('No WebGL2 graphics')
     await p.screenshot({path:dir+'/'+name+'.jpg',type:'jpeg',quality:95,timeout:40000})
   }
   await frame(power?1:100)
   await p.evaluate(async()=>{await document.fonts.ready;await Promise.all(document.images.length?[...document.images].map(i=>i.decode().catch(()=>{})):[])})
   await p.waitForTimeout(1300)
   if(choosing){
     await p.locator('.forkScreen').waitFor()
     const k=Number(arg.split('-')[2]||0)
     for(let j=0;j<(reel?2*reel:1);j++){
       if(!reel||j===reel)await p.locator('[data-do="pickRoute"][data-key="'+k+'"]').evaluate(b=>b.click())
       await frame(reel?1000/reel:600)
       const name=reel?String(sequence++).padStart(5,'0'):arg
       await p.screenshot({path:dir+'/'+name+'.jpg',type:'jpeg',quality:94})
     }
     console.log(arg,'escolha',k,sequence)
     await p.close();continue
   }
   if(opening){
     await frame(120)
     await p.addStyleTag({content:'*{transition:none!important}'})
     await go('interact')
     const ans=challenge(save.s,hero).correct
     await p.evaluate(n=>document.querySelector('[data-do=answer][data-key="'+n+'"]').click(),ans)
     await frame(1)
     if(!await p.locator('#entrance').count())throw Error('Sem apresentação')
     if(reel){
       entrances.push({time:sequence/reel,level})
       for(let j=0;j<Math.ceil((introMs/1000+(round?0:.37))*reel);j++){
          if(j)await frame(1000/reel)
          if(failures.length||await p.evaluate(()=>localStorage.getItem('cp_lite')==='true'))throw Error('WebGL unavailable')
          await p.screenshot({path:dir+'/'+String(sequence++).padStart(5,'0')+'.jpg',type:'jpeg',quality:92,timeout:42000})
       }
       writeFileSync(dir+'/timing.json',JSON.stringify({reel,scenes,entrances,duration:sequence/reel}))
       console.log(arg,'entrada',sequence)
       if(round)await frame(1000/reel)
     }else{
       let prev=1
       const points=process.env.SHORT?[1750]:[270,676,1040,1750,2670,3120,3570]
       for(const mark of points){
         await frame(mark-prev);prev=mark
         await shot('entrada-'+arg+'-'+mark)
       }
     }
     if(!round){await p.close();continue}
   }
   if(round){
     if(!reel)throw Error('Use REEL=24')
     const keys=process.env.MOVES?.split(',').map(Number)??[4,2,4,4]
     let waiting=0,ended=0,prev='',shots=0
     const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('cp_local')).s)
     await p.addStyleTag({content:'#toast{display:none!important}*{transition:none!important}'})
     for(let j=0;j<reel*26;j++){
       const s=await state()
       if(!s.action){
         if(s.turn>1){if(++ended>reel*1.132)break}
         else if(++waiting>reel*(s.active===hero?1.081:.716)){
           await p.evaluate(k=>document.querySelector('[data-do=cast][data-key="'+k+'"]').click(),keys[s.active])
           waiting=0
         }
       }
       await frame(1000/reel)
       const active=(await state()).action
       if(active&&prev!==active.id){
         prev=active.id;shots++
         scenes.push({time:sequence/reel,...active})
         console.log(active.id,'at',j/reel)
       }
       if(failures.length||await p.evaluate(()=>localStorage.getItem('cp_lite')==='true'))throw Error('WebGL unavailable')
       await p.screenshot({path:dir+'/'+String(sequence++).padStart(5,'0')+'.jpg',type:'jpeg',quality:93,timeout:42000})
     }
     if(!ended||shots!==5)throw Error('Incomplete round')
     writeFileSync(dir+'/timing.json',JSON.stringify({reel,scenes,entrances,duration:sequence/reel}))
     console.log('quadros',sequence)
     await p.close();continue
   }
   if(power){
     await p.addStyleTag({content:'*{transition:none!important}'})
     const a=save.s.action
     const t=evolve?{wind:a.wind,hit:a.wind,total:a.until-a.start}:timing(actor,key,actor===FOE?0:stats(save.s,actor).delay,strong)
     if(injury)t.total+=1540
     if(actor!==FOE)await p.evaluate(k=>document.querySelector('[data-do=cast][data-key="'+k+'"]').click(),key)
     if(!await p.locator('.castHeading').count())throw Error('Missing header')
     if(reel){
       const actual=await p.evaluate(()=>JSON.parse(localStorage.getItem('cp_local')).s.action)
       if(!actual||actual.actor!==actor)throw Error('Troca de herói fora do instante previsto')
       scenes.push({...actual,time:sequence/reel,arg})
       for(let j=0;j<Math.floor(t.total*reel/1000);j++){
         await frame(j?1000/reel:1)
         if(failures.length||await p.evaluate(()=>localStorage.getItem('cp_lite')==='true'))throw Error('WebGL unavailable')
         await p.screenshot({path:dir+'/'+String(sequence++).padStart(5,'0')+'.jpg',type:'jpeg',quality:93,timeout:42000})
       }
       writeFileSync(dir+'/timing.json',JSON.stringify({reel,scenes,entrances,duration:sequence/reel}))
       console.log(arg,'frames',sequence,new Date().toISOString())
     }else{
       let previous=1
       const steps=evolve?[['dim',871],['ignite',t.hit+29],['ascend',t.hit+345],['form',t.hit+1196]]:[['charge',t.wind*.83],['flight',t.wind+(t.hit-t.wind)*.72],['impact',t.hit+82]]
       if(process.env.INSERT&&actor!==FOE&&!evolve)steps.unshift(['anime',t.wind*.43])
       if(injury)steps.push(['recoil',t.hit+199],['stagger',t.hit+342],['winded',t.hit+516],['breath',t.hit+(strong?581:806)],['rest',t.hit+1300],['down',t.hit+1520])
       for(const [mark,q] of steps){
         if(injury)while(q-previous>109){await frame(93);previous+=93}
         await frame(q-previous);previous=q
         if(process.env.SHORT?['form','down','recoil','winded','breath'].includes(mark):mark!=='flight'||process.env.FLIGHT)await shot(mark+'-'+arg)
       }
     }
     await p.close();continue
   }
   if(arg.includes('h')){
     if(reel){
      await p.addStyleTag({content:'.filmTools,.filmLine{display:none!important}*{animation:none!important;transition:none!important;}'})
      await go('log');await go('recap');await frame(1)
      await p.waitForTimeout(620)
      const host=hosts[(level-1)/2]
      const first=sequence,frameCount=Math.floor(host.duration*reel)
      for(let j=0;j<frameCount;j++){
       if(j>0)await frame(1000/reel)
       if(j%32===0)console.log(host.host,j,frameCount,Date.now())
       if(!(await p.locator('.arrival').count()))throw Error('Chegada interrompida')
       await p.screenshot({path:dir+'/'+String(sequence++).padStart(5,'0')+'.jpg',type:'jpeg',quality:91,timeout:46000})
      }
      console.log(host.host,'quadros',first,sequence-1)
      await p.close();continue
     }
     await frame(50)
     await shot('play-'+arg)
     await go('log');await p.waitForTimeout(300)
     await shot('map-'+arg)
     await go('recap');await frame(100)
     await frame(1200);await p.waitForTimeout(960);await shot('title-'+arg)
     await frame(3320);await p.waitForTimeout(720);await shot('host-'+arg)
     await frame(13850);await shot('clue-'+arg)
     await go('skipFilm');await frame(80)
     await p.close();continue
   }
   if(reel){
     const length=Number(process.env.WALK||0)||(combat?1.96:level===1?1.62:1.03)
     const frames=Math.ceil(length*reel)
     if(!combat)await p.keyboard.down('w')
     for(let j=0;j<frames;j++){
       if(combat&&j===Math.round(reel*.342))await p.evaluate(()=>document.querySelector('[data-do=cast][data-key="4"]').click())
       if(!await frame(1000/reel))throw Error('The client stopped drawing.')
       if(await p.evaluate(()=>localStorage.getItem('cp_lite')==='true'))throw Error('WebGL unavailable')
       await p.screenshot({path:dir+'/'+String(sequence++).padStart(5,'0')+'.jpg',type:'jpeg',quality:93,timeout:42000})
       if(j%8===0)console.log(arg,j,frames,Date.now())
     }
     await p.close();continue
   }
   if(combat){
     await frame(110)
     if(!arg.includes('x')){
       await shot('idle-'+arg)
       await p.evaluate(k=>document.querySelector('[data-do=cast][data-key="'+k+'"]').click(),Math.min(save.s.level>=7?4:1,4))
       await frame(35)
       for(let i=0;i<4;i++)await frame(104)
     }
   }else{
     await p.keyboard.down('w')
     for(let i=0;i<4;i++)await frame(97)
   }
   await shot(arg)
   await p.close()
 }
}finally{await browser.close()}
