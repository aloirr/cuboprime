// Run genuine touch sequences in the standalone client with a controllable game clock.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {initTest,click,current}=require('./controls.cjs')
const {newGame,pilot,beginLevel,step}=require('../src/game.js')
const {crystalPos}=require('../src/cities.js')
const {challenge}=require('../src/questions.js')
const file=readFileSync('.build/Cubo-Prime.html','utf8')
function saved(fight,fullParty=false){
 const s=newGame(64,1)
 s.players=fullParty?[0,1,2,3].map(i=>pilot(i,undefined,i!==1)):[null,pilot(1),null,null]
 if(fight){s.level=10;s.completed=9}
 beginLevel(s)
 if(fight)step(s,1,{type:'answer',choice:challenge(s,1).correct,epoch:s.epoch,pos:crystalPos(s,1)},0)
 return {s,i:1,mode:'solo'}
}
const center=b=>[b.x+b.width/2,b.y+b.height/2]
const inside=([x,y],r)=>x>=r.x&&y>=r.y&&x<=r.x+r.width&&y<=r.y+r.height
const viewports=[[844,390],[393,852],[740,360],[375,667],[320,568],[568,320],[430,932],[1024,768],[812,300],[360,640]]
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--disable-webgl']})
 try{
 for(const [fight,fullParty] of [[false,false],[true,false],[true,true]]){
  const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message.slice(0,140)))
  const touch=await p.context().newCDPSession(p)
  const event=(type,points=[])=>touch.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],id)=>({x,y,id:id+1}))})
  const start=(x,y)=>event('touchStart',[[x,y]]),move=(x,y)=>event('touchMove',[[x,y]])
  const end=()=>event('touchEnd')
  const tick=(n=1)=>p.evaluate(n=>{for(let j=0;j<n;j++)window.advance(91)},n)
  const log=()=>current(p,1)
  const ring=()=>p.locator('#pad').boundingBox()
  const snapshot=async title=>p.screenshot({path:'/tmp/pad-'+(fight?'luta-':'mapa-')+title+'.jpg',type:'jpeg',quality:92})
  const press=(k,v)=>click(p,k,v)
  await p.evaluate(initTest,saved(fight,fullParty))
  await p.setContent(file)
  await press('continue');await tick()
  await p.evaluate(()=>document.fonts.ready)
  for(const [width,height] of viewports){
   await p.setViewportSize({width,height});await p.waitForTimeout(110)
   await tick()
   const r=await ring(),d=Math.round(r.width),k=await p.locator('#knob').boundingBox()
   assert.ok(d>=120&&k.width>=55,'Tamanho '+width+' '+d+' '+k.width)
   assert.ok(r.x>=0&&r.y>=0&&r.y+r.height<=height)
   if(width===844||width===393)await snapshot(width+'-padrao')
   if(!fight&&[844,393].includes(width)){
      const [x,y]=center(r),initial=await log()
      await start(x,y);await move(x+1,y-3);await tick(3)
      assert.deepEqual(await log(),initial)
      await move(x+2,y-49);await tick(3);await end();await tick()
      const changed=await log()
      assert.ok(changed[1]<initial[1]-1.1)
      assert.equal(changed[0],initial[0])
      await tick(3);assert.deepEqual(await log(),changed)
      const fx=width>height?r.x+r.width+38:x,fy=width>height?y:r.y-28
      assert.ok(!inside([fx,fy],r))
      await start(fx,fy);await move(fx+14,fy);await tick(3)
      const fine=await log()
      assert.ok(fine[0]>changed[0]&&fine[0]-changed[0]<.8,'Passo curto '+fine+' / '+changed)
      await move(fx+62,fy);await tick(3)
      assert.ok((await log())[0]-fine[0]>1.05)
      await snapshot(width+'-arrasto')
      await event('touchCancel');await tick()
      const stop=await log()
      await tick(3);assert.deepEqual(await log(),stop)
      assert.equal(await p.locator('#pad.rolling').count(),0)
      await start(x,y);await move(x+28,y-29);await tick()
      await event('touchStart',[[x+28,y-29],[width*.53,height*.47]]);await tick(2)
      assert.equal(await p.locator('#pad.tilted').count(),1)
      await end();await tick(2)
      const rest=await log()
      assert.ok(rest[0]>stop[0]&&rest[1]<stop[1])
      await tick(4);assert.deepEqual(rest,await log())
   }
   await press('roomMenu');await press('padOptions');await press('padSize',1);await press('padFixed',1)
   if(width===844||width===393)await snapshot(width+'-ajustes')
   await press('close');await tick()
   const plus=await ring()
   assert.ok(plus.width>r.width,'A opção maior deve ampliar o controle')
   assert.ok(await p.evaluate(()=>localStorage.getItem('cp_padFixed')==='1'&&localStorage.getItem('cp_padSize')==='1'))
   if(width===844||width===393||width===320||width===568)await snapshot(width+'-grande')
   const conflicts=await p.evaluate(()=>{
     const a=document.getElementById('pad').getBoundingClientRect(),rx=a.x+a.width*.5,ry=a.y+a.height*.5
     const bad=[]
     for(const el of document.querySelectorAll('.cast,.interact,.member,.tools button')){
       const b=el.getBoundingClientRect()
       if(!b.width)continue
       const nearX=Math.max(b.left,Math.min(b.right,rx)),nearY=Math.max(b.top,Math.min(b.bottom,ry))
       if(Math.hypot(rx-nearX,ry-nearY)<a.width*.5+1)bad.push(el.className)
     }
     return bad
   })
   console.log(width,height,fight?'batalha':'cidade',d,Math.round(plus.width),conflicts)
   assert.deepEqual(conflicts,[])
   if(!fight&&width===844){
     const [x,y]=center(plus),a=await log()
     await start(x,y-plus.width*.362);await tick(3)
     await end();await tick(1)
     assert.ok((await log())[1]<a[1]-1)
     await start(x,y);await move(x+59,y);await tick()
     await p.setViewportSize({width:height,height:width});await p.waitForTimeout(185);await tick()
     await end();const at=await log();await tick(2);assert.deepEqual(await log(),at)
     assert.equal(await p.locator('#pad.rolling').count(),0)
   }
   await press('roomMenu');await press('padOptions');await press('padSize',0);await press('padFixed',0)
   await press('close');await tick()
  }
  assert.deepEqual(errors,[])
  await p.close()
 }
 }finally{await b.close()}
})().catch(err=>{console.log(err.stack.slice(0,600));process.exitCode=1})
