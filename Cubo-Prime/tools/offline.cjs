const {chromium}=require('playwright'),assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {newGame,beginLevel,stats,pilot}=require('../src/game.js')
const {FOE}=require('../src/content.js')
const {designFor,crystalPos}=require('../src/cities.js')
const {challenge}=require('../src/questions.js')
const {itinerary}=require('./routes.mjs')
const {forks,isForkStage,regionOf}=require('../src/saga.js')
const {button,initTest,click,current,walk}=require('./controls.cjs')
const template=readFileSync('.build/Cubo-Prime.html','utf8')
const getState=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('cp_local')).s)
const shot=(p,title)=>p.screenshot({path:'/tmp/jogo-'+title+'.jpg',quality:93,type:'jpeg'})
const server=require('node:http').createServer((req,res)=>{
 res.setHeader('Content-Type','text/html; charset=utf-8')
 res.end(template)
})
;(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--disable-webgl']})
 try{
 const extras=Array.from({length:17},(_,n)=>n+11).flatMap(n=>isForkStage(n)?[[n,0],[n,1]]:[[n,0]])
 const originals=Array.from({length:6},(_,n)=>[n+1,0])
 for(const [level,side] of (process.env.EXTRA_ONLY?extras:[...originals,...extras])){
  if(level<Number(process.env.FROM_LEVEL??1))continue
  const hero=1
  const viewport=level%2?{width:393,height:852}:{width:844,height:390}
  const p=await browser.newPage({viewport,isMobile:true,hasTouch:true})
  p.setDefaultTimeout(8000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message.slice(0,180)))
  const state=newGame(21936)
  state.players=[null,pilot(hero),null,null];state.completed=level-1;state.level=level
  state.path=forks.filter(f=>f.after<level).map(f=>f.options[side].seal)
  const city=regionOf(state)
  beginLevel(state)
  await p.addInitScript(initTest,level===1?null:{s:state,i:hero,mode:'solo'})
  await p.goto('http://127.0.0.1:'+server.address().port,{timeout:30000})
  const press=(k,v)=>click(p,k,v)
  const advance=ms=>p.evaluate(ms=>window.advance(ms),ms)
  if(level===1){
   await press('local');await press('pickSolo');await press('pick')
   assert.equal(await p.locator('#story canvas').count(),1)
   await advance(10);await advance(5167);await press('pauseFilm')
   await press('pauseFilm');await press('skipFilm')
   assert.equal(await p.locator('.arrival').count(),1)
   await advance(17);await advance(6625)
   assert.match(await p.locator('.dialogue').innerText(),/feira/)
   await advance(23000)
   assert.equal(await p.locator('#story').count(),0)
  }else await press('continue')
  await advance(80)
  assert.equal(await button(p,'interact').count(),0)
  const old=await current(p,hero)
  await p.keyboard.press('e');await advance(105)
  assert.deepEqual(await current(p,hero),old)
  assert.equal(await p.locator('dialog[open]').count(),0)
  if(level===1){
    await press('roomMenu')
    for(const [step,expected] of [[10,110],[-10,100],[-10,90],[0,100]]){
      await press('zoom',step)
      assert.equal(await p.locator('.zoomBar output').textContent(),expected+'%')
      assert.equal(await p.evaluate(()=>localStorage.getItem('cp_zoom')),String(expected))
    }
    await shot(p,'zoom')
    await press('close')
  }
  const pad=await p.locator('#pad').boundingBox()
  await p.mouse.move(pad.x+pad.width*.55,pad.y+pad.height*.19);await p.mouse.down()
  for(let j=0;j<4;j++)await advance(110)
  await p.mouse.up();await advance(40)
  assert.ok((await current(p,hero))[1]<old[1]-1,'O direcional não moveu')
  await p.locator('.logButton b').tap()
  await p.locator('.book').waitFor({state:'attached'})
  if(level===2){await shot(p,'cesta');assert.equal(await p.locator('.plan .offer').count(),6)}
  if(level===3||level===5){
    await press('recap');await advance(35);await advance(5291)
    assert.ok((await p.locator('.dialogue').textContent()).length>9)
    await press('skipFilm')
  }else await press('close')
  await advance(40)
  const s=await getState(p),speed=stats(s,hero).speed,d=designFor(s),route=itinerary(s)
  let previous=-1
  for(const [j,task] of route.entries()){
   const {index,choice,pos}=task
   if(index!==previous){
    await walk(p,hero,pos,city,speed)
    await press('interact')
    if(level===1&&j<2)assert.equal(await p.locator(j?'.eastClue':'.westClue').count(),1)
    assert.equal(await p.locator('.resident h2').textContent(),d.spots[index].name)
   }
   if(level<7&&(j===0||Array.isArray(choice))){await p.waitForTimeout(250);await shot(p,'dialog-'+level+'-'+j)}
   if(choice===true)await press('resolve')
   else if(Array.isArray(choice)){
    if(level===5){
     await p.waitForTimeout(2200);await advance(40)
     for(const v of [0,0,0])await press('mix',v)
     assert.match(await p.locator('#toast').textContent(),/ordem está diferente/)
    }
    for(const v of choice)await press('mix',v)
   }
   if(j===route.length-1){
    assert.equal(await p.locator('.discovery .emerge .bossArt').count(),1)
    if(level===1){await p.waitForTimeout(470);await shot(p,'fenix-revelada')}
   }
   if(index!==route[j+1]?.index&&await p.locator('dialog[open]').count())await press('close')
   await advance(50);previous=index
  }
  const q=(await getState(p)).quest
  assert.ok(q.done,'Mistério não resolvido '+JSON.stringify(q))
  assert.ok(await button(p,'skipCrystals').isVisible())
  if(level<=2){
   const before=await current(p,hero)
   for(let frame=0;frame<44;frame++){
    await advance(100)
    if(frame===22)await shot(p,'cristais-'+level)
   }
   const after=await current(p,hero)
   assert.ok(after.every((v,i)=>Math.abs(v-before[i])<1e-6))
  }else await press('skipCrystals')
  assert.equal(await button(p,'skipCrystals').count(),0)
  await walk(p,hero,crystalPos(s,hero),city,speed)
  await press('interact')
  const correct=challenge(s,hero).correct
  await press('answer',(correct+1)%3)
  assert.equal(await p.locator('.hintCopy').count(),1)
  await press('answer',correct)
  assert.equal(await p.locator('#entrance').count(),1)
  assert.equal(await button(p,'cast').count(),0)
  await advance(1590)
  await shot(p,'chefe-'+level)
  await advance(2160)
  assert.equal(await p.locator('#entrance').count(),0)
  assert.ok(await button(p,'cast').count())
  const order=(await getState(p)).order
  await press('cast',1)
  for(const who of [...order,FOE]){
    const a=(await getState(p)).action
    assert.equal(a.actor,who)
    assert.equal(await button(p,'cast').count(),0)
    assert.equal(await p.locator('.castHeading').count(),1)
    const seek=t=>p.evaluate(t=>window.advance(Math.max(0,t-Date.now())),t)
    await seek(a.start+a.wind*.784)
    if(level<3)await shot(p,'preparo-'+level+'-'+who)
    assert.ok(!(await getState(p)).action.applied)
    await seek(a.impact+31)
    assert.ok((await getState(p)).action.applied)
    if(level<3)await shot(p,'acerto-'+level+'-'+who)
    await seek(a.until)
  }
  assert.ok(await button(p,'cast').count())
  assert.equal((await getState(p)).turn,2)
  assert.equal(await p.locator('.castHeading').count(),0)
  assert.deepEqual(errors,[])
  console.log('Percurso até o chefe',level,'rota',side+1,route.length,'interações, sem salto de posição')
  await p.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,820));process.exitCode=1}).finally(()=>server.close())
