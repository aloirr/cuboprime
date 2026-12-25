const {chromium,webkit}=require('playwright')
const {strict:assert}=require('assert')
const link=process.argv[2]
const {suggest}=require('../src/game.js')
const {heroes}=require('../src/content.js')
const {activeName}=require('../src/magic.js')
const {itinerary}=require('./routes.mjs')
const {crystalPos}=require('../src/cities.js')
const {steps,current}=require('./controls.cjs')
let revision=0,game=null
async function stroll(p,i,dest){
 const route=steps(await current(p,i),dest,1)
 for(const point of route){
   for(const axis of [0,1]){
     const pos=await current(p,i),delta=point[axis]-pos[axis]
     if(Math.abs(delta)<.23)continue
     const key=axis?delta>0?'s':'w':delta>0?'d':'a'
     await p.keyboard.down(key)
     try{
      await p.waitForFunction(({i,axis,d,sign})=>{
       const pos=document.getElementById('dot'+i).getAttribute('transform').slice(10,-1).split(' ').map(Number)
       return (pos[axis]-d)*sign>=-.151
      },{i,axis,d:point[axis],sign:Math.sign(delta)},{timeout:13000})
     }finally{await p.keyboard.up(key)}
   }
 }
 await button(p,'interact').waitFor()
 await tap(p,'interact')
}
const start=Date.now()
const log=(...args)=>console.log(Math.floor((Date.now()-start)/1000),...args)
const shot=(p,n)=>p.screenshot({path:(process.env.CP_WEBKIT?'/tmp/trio-webkit-':'/tmp/trio-')+n+'.jpg',type:'jpeg',quality:92})
const button=(p,k)=>p.locator('[data-do="'+k+'"]:visible').first()
const tap=async(p,k)=>{await button(p,k).tap({timeout:15000})}
const errors=[]
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--disable-webgl']})
 const ps=[]
 let mobile
 try{
 if(process.env.CP_WEBKIT)mobile=await webkit.launch({executablePath:process.env.CP_WEBKIT})
 for(const [width,height] of [[844,390],[393,852],[740,360]]){
  const browser=ps.length===0&&mobile?mobile:b
  const p=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true})
  p.setDefaultTimeout(17000);p.on('pageerror',err=>errors.push(err.message.slice(0,128)))
  p.on('response',res=>{
    if(res.status()<400)return
    const path=new URL(res.url()).pathname
    const method=path==='/api/room'?res.request().postDataJSON()?.type:res.request().method()
    errors.push([method,path,res.status()])
    log('HTTP',res.status(),path,method)
  })
  p.on('response',async res=>{
    if(new URL(res.url()).pathname!=='/api/room'||res.status()!==200)return
    const msg=await res.json().catch(()=>null)
    if(msg?.game&&msg.revision>revision){game=msg.game;revision=msg.revision}
  })
  await p.addInitScript(()=>localStorage.setItem('cp_lite','true'))
  ps.push(p)
 }
 const [a,g,s]=ps
 await a.goto(link);await tap(a,'create');await tap(a,'pick')
 const code=(await a.locator('.roomCode').innerText()).replace(/\s/g,'')
 assert.equal(code.length,8)
 for(const p of [g,s]){
  await p.goto(link+'/#sala='+code)
  await button(p,'pick').waitFor()
  if(p===g)await shot(p,'portraitPick')
  await tap(p,'pick')
  await p.locator('.roomCode').waitFor()
 }
 await a.getByText('3/4').waitFor()
 const engines=ps.map(p=>p.context().browser().browserType().name())
 assert.deepEqual(engines,[mobile?'webkit':'chromium','chromium','chromium'])
 log('3 conexões em contextos independentes',engines)
 await shot(a,'lobby');await shot(g,'portraitLobby')
 await tap(a,'start')
 await Promise.all(ps.map(p=>p.locator('#story canvas').waitFor()))
 await tap(g,'pauseFilm');await tap(a,'skipFilm')
 await a.locator('.arrival').waitFor()
 assert.equal(await g.locator('#story canvas').count(),1)
 await tap(g,'skipFilm');await tap(s,'skipFilm')
 await a.locator('.dialogue').waitFor()
 await shot(a,'boas-vindas')
 await Promise.all(ps.map(p=>tap(p,'skipFilm')))
 await Promise.all(ps.map(p=>p.locator('.radar').waitFor()))
 log('Abertura individual e primeira chegada nas três telas')
 const route=itinerary(game)
 await Promise.all([stroll(g,0,route[0].pos),stroll(a,1,route[1].pos)])
 await Promise.all([a,g].map(p=>p.locator('.resident').waitFor()))
 assert.equal(await s.locator('dialog[open]').count(),0)
 await shot(g,'dialogue')
 await Promise.all([a,g].map(p=>tap(p,'close')))
 await s.reload();await tap(s,'resume');await s.locator('.radar').waitFor()
 assert.equal(await s.locator('#story').count(),0)
 await Promise.all(ps.map(p=>p.waitForFunction(()=>document.querySelector('.logButton b')?.textContent.includes('toldo'))))
 log('Pistas somadas e preservadas na retomada da sala')
 await stroll(s,2,route[2].pos)
 await tap(s,'resolve');await s.locator('.discovery').waitFor()
 await tap(s,'close')
 await Promise.all(ps.map(p=>p.waitForFunction(()=>document.querySelector('.logButton b')?.textContent.includes('norte'))))
 await Promise.all([g,a,s].map((p,i)=>stroll(p,i,crystalPos(game,i))))
 await Promise.all(ps.map(async(p,i)=>{
   await button(p,'answer').waitFor()
   if(i===1)await shot(p,'question')
   for(let k=0;k<3;k++){
    if(!(await p.locator('[data-do=answer]:enabled').count()))break
    await p.locator('[data-do=answer]:enabled').first().tap()
    await p.waitForFunction(()=>!document.querySelector('.busy'))
   }
 }))
 await button(a,'cast').waitFor()
 log('Todos os cristais ativados')
 await shot(g,'portraitFight')
 await a.waitForTimeout(1820)
 const tab=[g,a,s]
 assert.equal(game.active,1)
 assert.equal(game.strikes,0)
 const seen=new Set(),rises=new Set(),accelerated=new Set()
 for(let j=0;j<1150;j++){
   if(game.phase!=='fight')break
   if(game.action){
     const {id,actor}=game.action
     if(!seen.has(id)){
       seen.add(id)
       if(game.action.kind==='form')rises.add(id)
       if(game.action.rapid)accelerated.add(id)
       if(game.action.kind==='form'||game.turn===1&&game.action.impact-game.action.start>=850){
         // A transformation directly follows the last cast. Its predecessor can
         // still have a visible heading on a client awaiting its next room poll.
         const expected=activeName(game,heroes),start=Date.now()
         const elapsed=await Promise.all(ps.map(async p=>{
           await p.locator('.castHeading').getByText(expected,{exact:true}).waitFor({timeout:1480})
           return Date.now()-start
         }))
         const names=await Promise.all(ps.map(p=>p.locator('.castHeading b').textContent()))
         assert.ok(names.every(name=>name===expected))
         log('3 aparelhos',actor,expected,'em',elapsed.join('/'),'ms')
         await shot(tab[actor%3],'golpe-'+actor)
       }
     }
     await a.waitForTimeout(167)
     continue
   }
   const i=game.active
   assert.ok(tab[i])
   await button(tab[i],'cast').waitFor()
   for(const p of tab.filter(x=>x!==tab[i]))assert.equal(await button(p,'cast').isVisible(),false)
   await tab[i].locator('[data-do=cast][data-key="'+suggest(game,i)+'"]').tap()
   await tab[i].locator('.castHeading').waitFor()
   await tab[i].waitForTimeout(80)
 }
 assert.equal(game.phase,'reward')
 assert.equal(rises.size,1);assert.ok(accelerated.size>0)
 const video=await Promise.all(ps.map(p=>p.waitForFunction(()=>{
   const v=document.querySelector('#celebrate video')
   return v&&v.readyState>=2&&v.currentTime>0&&Number.isFinite(v.duration)?v.duration:false
 },null,{timeout:9800}).then(h=>h.jsonValue())))
 assert.ok(video.every(seconds=>seconds>4))
 log('Vídeo da vitória nos três navegadores',video)
 await Promise.all(ps.map(p=>button(p,'ready').waitFor()))
 log('Vitória no mesmo turno')
 await tap(g,'shop');await tap(g,'buy');await g.waitForFunction(()=>!document.querySelector('.busy'))
 await tap(g,'close')
 await Promise.all(ps.map(p=>tap(p,'ready')))
 await Promise.all(ps.map(p=>p.waitForFunction(()=>document.querySelector('.location')?.textContent.includes('2/30'))))
 await tap(a,'rank')
 assert.equal(await a.locator('.rank .row').count(),3)
 await shot(a,'rank')
 log('Loja, avanço e ranking sincronizados. Erros',errors.length)
 assert.equal(errors.length,0)
 }catch(err){
  log('Erro',err.message.slice(0,400),errors)
  for(let i=0;i<ps.length;i++){
    const p=ps[i];await shot(p,'error'+i).catch(()=>{})
    log(i,await p.locator('#hud').innerText().catch(()=>''),await p.locator('#card').innerText().catch(()=>''))
  }
  process.exitCode=1
 }finally{
   // Let the client close its own network loop on a normal exit.
   for(const p of ps.slice().reverse()){
     if(!process.exitCode)try{
       if(await button(p,'close').isVisible())await tap(p,'close')
       await tap(p,'roomMenu');await tap(p,'quit');await tap(p,'leave')
       await button(p,'create').waitFor()
       assert.equal(await p.evaluate(()=>localStorage.getItem('cp_online')),null)
       continue
     }catch(e){log('Saída pelo menu',e.message.slice(0,87));process.exitCode=1}
     await p.evaluate(async()=>{
       const a=JSON.parse(localStorage.getItem('cp_online'))
       if(a)await fetch('/api/room',{method:'POST',body:JSON.stringify({...a,type:'leave'}),headers:{'content-type':'application/json'}})
     }).catch(()=>{})
   }
   await mobile?.close()
   await b.close()
   assert.deepEqual(errors,[])
   if(!process.exitCode)log('Sala encerrada sem consultas atrasadas')
 }
})().catch(e=>{console.error(e.message.slice(0,330));process.exit(1)})
