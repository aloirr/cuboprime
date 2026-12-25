// Observe the real client and Web Audio graph. Only the browser test controls time.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {button,click,initTest}=require('./controls.cjs')
const {ids,FOE}=require('../src/content.js')
const {formOf,restoredLife}=require('../src/forms.js')
const {forks,isForkStage,lastLevel}=require('../src/saga.js')
const {newGame,beginLevel,step,pilot,refresh,stats}=require('../src/game.js')
const {crystalPos}=require('../src/cities.js')
const {challenge}=require('../src/questions.js')

function fixture(level,side=0){
 const s=newGame(3747,1)
 s.level=level;s.completed=level-1
 s.path=forks.filter(f=>f.after<level).map(f=>f.options[side].seal)
 s.players=ids.map(i=>pilot(i,undefined,i!==1))
 beginLevel(s)
 if(s.quest){s.quest.done=true;refresh(s)}
 step(s,1,{type:'answer',pos:crystalPos(s,1),epoch:s.epoch,choice:challenge(s,1).correct},0)
 s.bossHp=1
 if(level<=10)s.hp=s.hp.map(()=>level===1?9:61)
 return {s,i:1,mode:'solo'}
}
async function run(b,html,level,mute,side=0){
 const tall=level%2===1
 const p=await b.newPage({isMobile:true,hasTouch:true,reducedMotion:mute?'reduce':'no-preference',
   viewport:tall?{width:393,height:852}:{width:844,height:390}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.evaluate(()=>{window.nativeSound=window.AudioContext})
 const save=fixture(level,side),name=formOf(save.s).name
 await p.evaluate(initTest,save)
 await p.evaluate(mute=>{
  localStorage.setItem('cp_silent',JSON.stringify(mute))
  window.loops=[]
  class TestAudio extends window.nativeSound{
    createBufferSource(){
       const src=super.createBufferSource(),start=src.start.bind(src)
       src.start=(...args)=>{if(src.loop)loops.push(src);return start(...args)}
       return src
    }
  }
  Object.defineProperty(window,'AudioContext',{value:TestAudio})
 },mute)
 await p.setContent(html)
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('cp_local')).s)
 const at=t=>p.evaluate(t=>window.advance(Math.max(1,t-Date.now())),t)
 const press=(key,value)=>click(p,key,value)
 await press('continue');await at(0)
 assert.ok(await button(p,'cast').count())
 await press('cast',0)
 let a=(await read()).action
 await at(a.impact);await at(a.until);await at(0)
 const start=await read()
 assert.equal(start.action.kind,'form')
 assert.equal(await button(p,'cast').count(),0)
 assert.equal(await p.locator('.castHeading b').textContent(),name)
 await at(start.action.impact-20)
 assert.equal((await read()).awakened,false)
 await at(start.action.impact+40);await at(start.action.impact+781)
 const echo=await read()
 assert.equal(echo.bossHp,restoredLife(echo))
 assert.equal(await p.locator('#restored').evaluate(el=>el.style.width),'50%')
 const bounds=await p.locator('#revival').boundingBox()
 assert.ok(bounds.x>=0&&bounds.y>=0&&bounds.x+bounds.width<=p.viewportSize().width&&bounds.y+bounds.height<=p.viewportSize().height)
 await at(start.action.until)
 const turns=[]
 for(let j=0;j<6;j++){
   a=(await read()).action
   if(!a)break
   turns.push(a.echo?'contra':a.actor)
   await at(a.start+a.wind*.8)
   await at(a.impact+6)
   await at(a.impact+311)
   if(a.actor===FOE){
     const harm=(await read()).events.at(-1).harm
     assert.equal(await p.locator('.pop[data-wounded]').count(),harm.filter(Boolean).length)
     assert.equal(a.recipients.length,a.echo?2:4)
     if(level===1&&!a.echo)await p.screenshot({path:'/tmp/area-cp.png'})
     const hit=harm[1]
     const pop=p.locator('.pop[data-wounded="1"]')
     assert.equal(await pop.count(),hit?1:0)
     if(hit){
       assert.equal(await pop.textContent(),'−'+hit)
       const bounds=await pop.boundingBox()
       assert.ok(bounds.x>0&&bounds.x+bounds.width<p.viewportSize().width)
     }
   }
   await at(a.until)
 }
 assert.deepEqual(turns,[start.order[1],'contra',start.order[2],start.order[3],FOE])
 const next=await read()
 assert.equal(next.turn,2)
 assert.equal(await p.locator('.boss.awakened strong').textContent(),name)
 if(level===1)assert.equal(await p.locator('.member.critical').count(),4)
 if(mute){
   assert.equal(await p.evaluate(()=>loops.length),0)
   await press('roomMenu');await press('sound');await press('close')
 }
 await p.waitForFunction(()=>loops.length&&loops[0].playbackRate.value>1.08,null,{polling:65,timeout:14000})
 await press('roomMenu');await press('sound');await press('sound');await press('close')
 const info=await p.evaluate(()=>[loops.length,loops[0].loopEnd-loops[0].loopStart,loops[0].playbackRate.value])
 assert.equal(info[0],1);assert.ok(Math.abs(info[1]-96)<.05)
 assert.deepEqual(errors,[])
 console.log(name,turns.join(' → '),'· trilhas',info[0],'· ciclo',info[1],'· velocidade',info[2].toFixed(2))
 await p.close()
}
async function recovery(b,html){
 const p=await b.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true})
 const save=fixture(1),s=save.s
 s.captain=s.active=save.i=0
 save.mode='share';s.relay=true;s.players.forEach(p=>p.bot=false)
 s.order=[0,2,3,1]
 s.awakened=true;s.bossHp=restoredLife(s);s.rushAt=s.turn
 s.hp=ids.map(i=>Math.round(stats(s,i).hp*.3))
 await p.evaluate(initTest,save);await p.setContent(html)
 await click(p,'continue')
 await p.evaluate(()=>window.advance(1))
 assert.equal(await p.locator('.member.critical').count(),4)
 assert.match(await p.locator('#strikeLabel').textContent(),/Contra-ataque/)
 await click(p,'cast',1)
 await p.evaluate(()=>window.advance(3900))
 await p.evaluate(()=>window.advance(41))
 assert.equal(await p.locator('.member.critical').count(),0)
 assert.equal(await p.locator('.member').count(),4)
 await p.close()
 console.log('Alerta de contra-ataque e saída da faixa vermelha por cura no celular')
}
;(async()=>{
 const html=readFileSync('.build/Cubo-Prime.html','utf8')
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--disable-webgl','--autoplay-policy=no-user-gesture-required']})
 try{
   await recovery(b,html)
   for(let n=1;n<=lastLevel;n++){
     await run(b,html,n,n%2===0)
     if(isForkStage(n))await run(b,html,n,n%2!==0,1)
   }
 }
 finally{await b.close()}
})().catch(e=>{console.log(e.stack.slice(0,615));process.exitCode=1})
