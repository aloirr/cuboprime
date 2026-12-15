// Browser checks for voting, local pass-and-play and illustrated endings.
const {readFileSync,mkdirSync}=require('node:fs')
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const {journey}=require('./branches.mjs')
const {button,initTest}=require('./controls.cjs')
const {forks,endings,outcome,encounter}=require('../src/saga.js')
const {heroes}=require('../src/content.js')
const html=readFileSync('.build/Cubo-Prime.html','utf8')
const wk=process.env.CP_WEBKIT,dir=(process.env.OUT||'/tmp/cp-expansao')+'/'+(wk?'wk':'cr')
mkdirSync(dir,{recursive:true})
const choices=[],results=new Map(),loot=[]
for(let bits=0;bits<64&&results.size<endings.length;bits++){
 const {s}=journey({bits,shopping:true,onPhase:p=>{
   if(!bits&&p.phase==='choice')choices.push(structuredClone(p))
   if(!bits&&p.phase==='reward'&&[10,11,20,29].includes(p.level))loot.push(structuredClone(p))
 }})
 results.set(outcome(s.path),s)
}
assert.equal(results.size,7)
const errors=[]
async function run(){
 const browser=wk?await webkit.launch({executablePath:wk}):await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--disable-webgl']})
 const open=async(s,width=393,height=852)=>{
    const p=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1})
    p.on('pageerror',e=>{errors.push(e.message);console.warn(e.message.slice(0,160))})
    p.setDefaultTimeout(8500)
    await p.evaluate(initTest,{s,mode:'share',i:1})
    await p.evaluate(()=>localStorage.setItem('cp_silent','true'))
    // O documento offline com áudio embutido tem mais de 30 MB.
    await p.setContent(html,{timeout:45000})
    await tap(p,'continue')
    await p.evaluate(()=>window.advance(72))
    return p
 }
 const tap=async(p,k,v)=>{
   await button(p,k,v).tap()
   await p.waitForFunction(()=>!document.querySelector('.busy'),null,{polling:25})
 }
 const save=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('cp_local')))
 const snap=async(p,title,extra=0)=>{
   await p.evaluate(()=>document.fonts.ready)
   await p.waitForTimeout(475+extra)
   const metrics=await p.evaluate(()=>{
     const stage=document.querySelector('dialog[open]')||document.querySelector('.sagaScreen')||document.getElementById('pages')
     const imgs=[...stage.querySelectorAll('.sagaFrame')]
     for(const pic of stage.querySelectorAll('.sagaVista .sagaFrame')){
       const r=pic.getBoundingClientRect(),wrap=pic.parentElement.getBoundingClientRect()
       if(r.width<wrap.width-1||r.height<wrap.height-1)throw Error('Arte menor que o painel')
     }
     const targets=[...stage.querySelectorAll('button')].filter(b=>b.offsetWidth)
     const exceeds=targets.filter(b=>{const r=b.getBoundingClientRect();return r.left<-1||r.right>innerWidth+1})
     const miss=targets.filter(b=>b.scrollWidth-b.clientWidth>2)
     return {width:innerWidth,height:innerHeight,scroll:stage.scrollHeight-stage.clientHeight,exceeds:exceeds.map(b=>b.dataset.do),tooSmall:miss.map(b=>b.dataset.do),image:imgs.every(el=>getComputedStyle(el).backgroundImage.includes('data:image/webp'))}
   })
   console.log(title,metrics.width,metrics.height,'scroll',metrics.scroll,'fora',...metrics.exceeds,'corte',...metrics.tooSmall)
   assert.equal(metrics.image,true)
   assert.deepEqual(metrics.exceeds,[])
   assert.deepEqual(metrics.tooSmall,[])
   await p.screenshot({path:dir+'/'+title+'.jpg',type:'jpeg',quality:95})
 }
 try{
   for(const [j,s] of choices.entries()){
     const p=await open(s)
     const f=forks[j]
     assert.equal(await p.locator('h1').innerText(),f.title)
     assert.ok(await button(p,'vote').isDisabled())
     if(j===0){await snap(p,'escolha');await tap(p,'map');await snap(p,'mapa');await tap(p,'close')}
     for(const [k,key] of [0,1,1].entries()){
       await tap(p,'pickRoute',key)
       assert.equal(await button(p,'pickRoute',key).getAttribute('aria-pressed'),'true')
       if(k===0&&j===0){
         await snap(p,'marcada')
         for(const [width,height] of [[320,568],[568,320],[844,390],[1280,720],[393,852]]){
           await p.setViewportSize({width,height});await snap(p,'voto-'+width)
         }
       }
       if(k===0&&j!==0)await snap(p,'rota-'+j)
       await tap(p,'vote')
       const now=await save(p)
       if(k<2){
         assert.equal(now.s.votes.filter(x=>x!==null).length,k+1)
         assert.ok((await p.locator('.voteLine').innerText()).includes(heroes[now.i].name))
       }else{
         assert.equal(now.s.phase,'walk')
         assert.equal(now.s.level,f.after+1)
         assert.equal(now.s.path[j],f.options[1].seal)
         assert.equal(encounter(now.s).city,f.options[1].place)
       }
     }
     await p.evaluate(()=>window.advance(76))
     if(!j){await snap(p,'caminho');await tap(p,'log');await snap(p,'caderno')}
     await p.close()
   }
   for(const s of loot){
     const p=await open(s)
     await snap(p,'premio-'+s.level)
     await p.close()
   }
   for(const [j,s] of results){
     const p=await open(s)
     assert.equal(await p.locator('h1').innerText(),endings[j].name)
     await snap(p,'fim-'+j,450)
     if(j===6){
       for(const [width,height] of [[320,568],[568,320],[844,390],[1366,768],[393,852]]){
         await p.setViewportSize({width,height});await snap(p,'final-'+width)
       }
       await tap(p,'rank');assert.equal(await p.locator('.rank .row').count(),3);await snap(p,'placar')
       await tap(p,'close');await tap(p,'album');await snap(p,'album')
       await tap(p,'memory',6);await snap(p,'lembranca');await tap(p,'close')
       await tap(p,'replay');await snap(p,'rever')
       await tap(p,'confirmRevisit',5);await snap(p,'confirmar-volta')
       await tap(p,'revisit',5)
       const back=(await save(p)).s
       assert.equal(back.level,26);assert.equal(back.phase,'choice');assert.deepEqual(back.path,s.path.slice(0,5))
       assert.deepEqual(back.unlocked,[6]);assert.deepEqual(back.players,s.checkpoints[5].party)
       const againPage=await open(s)
       await tap(againPage,'replay');await tap(againPage,'confirmAgain');await tap(againPage,'again')
       const again=(await save(againPage)).s;await againPage.close()
       assert.equal(again.level,1);assert.deepEqual(again.path,[]);assert.deepEqual(again.unlocked,[6]);assert.ok(again.blessing)
     }
     await p.close()
   }
   assert.deepEqual(errors,[])
   console.log('OK · seis decisões, dezoito votos, sete finais, placar, retorno e nova jornada')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e.stack?.slice(0,930));process.exitCode=1})
