const {jogo,assert,chromium,host,intercept,executablePath}=require('./cliente.cjs')
const {ids}=require(jogo+'/src/content.js')

const {forks}=require(jogo+'/src/saga.js')
const {newGame,beginLevel,step,pilot,refresh}=require(jogo+'/src/game.js')
const {crystalPos}=require(jogo+'/src/cities.js')
const {challenge}=require(jogo+'/src/questions.js')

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

;(async()=>{
 const full=process.argv.includes('--3d')
 const args=full?['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']:['--disable-webgl']
 const prefix=full?'qa/3d-':'qa/'
 const browser=await chromium.launch({executablePath,args:[...args,'--mute-audio']})
 try{
  for (const level of [1,30]){
   const save=fixture(level,0)
   const s=save.s
   s.awakened=true; s.bossHp=1; s.active=save.i
   const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:844,height:390}})
   const errors=[],audio=new Set()
   p.setDefaultTimeout(full?65000:35000)
   p.on('pageerror',e=>errors.push(e.message.slice(0,125)))
   p.on('response',r=>{const n=new URL(r.url()).pathname;if(n.includes('musica'))audio.add(n)})
   await p.route('**/*',intercept)
   await p.addInitScript(({save,full})=>{localStorage.setItem('cp_local',JSON.stringify(save));localStorage.setItem('cp_lite','false');localStorage.setItem('cp_classic',String(full))},{save,full})
   await p.goto(host)
   await p.locator('[data-do=continue]').first().tap()
   await p.locator('[data-do=cast]').first().waitFor()
   await p.waitForTimeout(1300)
   const three=await p.evaluate(()=>!document.getElementById('play').getContext('2d'))
   assert.equal(three,full)
   await p.screenshot({path:prefix+'luta-'+level+'.jpg',quality:93,type:'jpeg'})
   await p.locator('[data-do=cast]').first().tap()
   await p.waitForFunction(()=>document.querySelector('#celebrate video')?.currentTime>.28)
   const success=await p.evaluate(()=>{
    const v=document.querySelector('#celebrate video')
    return {local:v.src.startsWith('blob:'),w:v.videoWidth,h:v.videoHeight,state:JSON.parse(localStorage.getItem('cp_local')).s.phase}
   })
   assert.equal(success.local,true);assert.equal(success.w,1280);assert.equal(success.h,720)
   await p.waitForTimeout(1000)
   await p.screenshot({path:prefix+'vitoria-'+level+'.jpg',quality:93,type:'jpeg'})
   await p.waitForFunction(()=>!document.querySelector('#celebrate'))
   await p.waitForTimeout(1050)
   assert.equal(success.state,level===30?'end':'reward')
   const list=Array.from(audio)
   assert.ok(list.includes(level===30?'/musica/umbra.mp3':'/musica/batalha.mp3'))
   assert.ok(list.includes('/musica/triunfo.mp3'))
   assert.deepEqual(errors,[])
   console.log(three?'3D':'Anime','Fase',level,'vídeo local',success,'áudio',list.join(' '))
   await p.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,180),e.stack.split('\n').filter(x=>x.includes('cinema.cjs')).join('\n').slice(-190));process.exitCode=1})
