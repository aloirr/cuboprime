// Real HTTP assets, no live rooms. The clock remains controlled by the scene.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const {initTest,click}=require('./controls.cjs')
const {newGame,pilot,beginLevel,step,refresh}=require('../src/game.js')
const {crystalPos}=require('../src/cities.js')
const {challenge}=require('../src/questions.js')
const {server}=require('./local-game.cjs')
const capture=(p,scene)=>p.screenshot({path:'/tmp/anime-'+scene+'.jpg',quality:92})
async function run(){
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--disable-webgl']})
 try{
 for(const n of [1,2,3,5]){
   const s=newGame(1321,1)
   s.players=[null,pilot(1),null,null]
   s.level=n;s.completed=n-1;beginLevel(s)
   const p=await b.newPage({viewport:n%2?{width:390,height:844}:{width:844,height:390},isMobile:true,hasTouch:true})
   p.setDefaultTimeout(8500)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',m=>{if(m.text().includes('Compatibilidade'))errors.push(m.text())})
   p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
   if(n===1){
     s.quest.done=true;refresh(s)
     step(s,1,{type:'answer',pos:crystalPos(s,1),epoch:s.epoch,choice:challenge(s,1).correct},0)
     s.bossHp=1
   }
   await p.addInitScript(initTest,{s,i:1,mode:'solo'})
   await p.goto('http://127.0.0.1:'+server.address().port)
   const tick=ms=>p.evaluate(ms=>window.advance(ms),ms)
   await click(p,'continue');await tick(33)
   await p.waitForLoadState('networkidle')
   await tick(61)
   if(n===1){
     await click(p,'cast',0)
     const seek=t=>p.evaluate(t=>window.advance(Math.max(1,t-Date.now())),t)
     const action=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('cp_local')).s.action)
     const a=await action()
     await seek(a.impact-141);await capture(p,'carga')
     await seek(a.impact);await seek(a.until)
     const form=await action()
     assert.equal(form.kind,'form')
     await seek(form.start+1390);await capture(p,'queda')
     await seek(form.impact-480);await capture(p,'subida')
     await seek(form.impact+440);await capture(p,'retorno')
   }else{
     await click(p,'roomMenu');await click(p,'zoom',10);await click(p,'close')
     await p.keyboard.down('w')
     for(let k=0;k<11;k++)await tick(100)
     await p.keyboard.up('w')
     await capture(p,'cidade'+n)
     await p.keyboard.press('-')
     assert.equal(await p.evaluate(()=>localStorage.getItem('cp_zoom')),'100')
     await click(p,'log');await tick(410)
     await p.waitForTimeout(320);await capture(p,'mapa'+n)
   }
   assert.deepEqual(errors,[])
   await p.close()
   console.log('Cena anime validada',n)
 }
 }finally{await b.close()}
}
server.listen(0,'127.0.0.1',()=>run().catch(e=>{console.error(e.stack.slice(0,760));process.exitCode=1}).finally(()=>server.close()))
