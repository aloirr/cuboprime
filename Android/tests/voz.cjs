const {assert,chromium,host,intercept,executablePath,jogo}=require('./cliente.cjs')
const {rooms}=require(jogo+'/worker/rooms.js')
const {openDB}=require(jogo+'/tools/database.mjs')
const db=openDB(),pages=[],issues=[]
let code
async function make(browser,i,width,height){
 const page=pages[i]=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true})
 page.setDefaultTimeout(16000)
 page.on('pageerror',e=>issues.push(e.name+' '+e.message.slice(0,70)))
 await page.addInitScript(()=>{
  localStorage.setItem('cp_lite','true')
  window.peers=[];window.mics=[]
  window.RTCPeerConnection=class extends RTCPeerConnection{
   constructor(options){
    super({...options,iceServers:[]})
    peers.push(this)
   }
  }
  const media=navigator.mediaDevices,real=media.getUserMedia.bind(media)
  media.getUserMedia=async options=>{
   if(window.deny)throw new DOMException('negado','NotAllowedError')
   const stream=await real(options);mics.push(stream);return stream
  }
 })
 await page.route('**/*',async r=>{
  const q=r.request()
  if(new URL(q.url()).pathname!=='/api/room')return intercept(r)
  const body=q.postDataJSON()
  const response=await rooms(new Request(q.url(),{method:'POST',body:JSON.stringify(body),headers:{'Content-Type':'application/json'}}),db)
  const json=await response.json()
  if(body.type==='create')code=json.code
  if(response.status>=400)issues.push([i,body.type,body.op,response.status])
  if(body.type==='voice')assert(!q.postData().includes('a=candidate:'))
  await r.fulfill({status:response.status,json}).catch(()=>{})
 })
 await page.goto(host)
 if(i===1)await tap(i,'create')
 else{
  await tap(i,'join')
  await page.locator('#pin').fill(code)
  await page.locator('#join button[type=submit]').tap()
 }
 await page.locator('[data-do="seat"][data-key="'+i+'"]').tap()
 await tap(i,'pick')
 await page.locator('.roomCode').waitFor()
}
const tap=(i,a)=>pages[i].locator('[data-do="'+a+'"]:visible').first().tap()
const enter=async i=>{await tap(i,'mic');await tap(i,'voiceOn')}
const joined=(p,n)=>p.waitForFunction(n=>peers.filter(x=>x.connectionState==='connected').length===n,n,{timeout:23000})
const off=p=>p.waitForFunction(()=>mics.length&&mics.every(s=>!s.active))
;(async()=>{
 const browser=await chromium.launch({executablePath,args:['--disable-webgl','--disable-dev-shm-usage','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--mute-audio']})
 try{
  await make(browser,1,780,360)
  await make(browser,0,393,852)
  await make(browser,2,320,568)
  await Promise.all(pages.map(async(p,i)=>{
   await p.getByText('3/4').waitFor()
   assert.equal(await p.evaluate(()=>mics.length),0)
   await p.screenshot({path:'qa/mic-'+i+'.png'})
  }))
  await pages[0].evaluate(()=>window.deny=true)
  await enter(0)
  await pages[0].getByText(/Permita o microfone/).waitFor()
  await pages[0].evaluate(()=>window.deny=false)
  console.log('Sem captura automática. Permissão negada preservou a sala.')
  if(process.argv.includes('--controle')){
   await enter(0)
   const p=pages[0]
   await p.waitForFunction(()=>mics.length===1&&mics[0].active)
   await p.waitForTimeout(600)
   await p.screenshot({path:'qa/ligado.png'})
   await tap(1,'start')
   await p.locator('#story canvas').waitFor();await tap(0,'skipFilm')
   await p.locator('#story.arrival').waitFor();await tap(0,'skipFilm')
   await p.locator('.radar').waitFor()
   await p.screenshot({path:'qa/combate-mic.png'})
   await tap(0,'mic');await off(p)
   await enter(0);await p.waitForFunction(()=>mics.length===2&&mics[1].active)
   await p.evaluate(()=>window.cuboEncerrarVoz());await off(p)
   await enter(0);await p.waitForFunction(()=>mics.length===3&&mics[2].active)
   await tap(0,'roomMenu');await tap(0,'saveback');await off(p)
   assert.deepEqual(issues,[])
   console.log('Microfone no lobby e no jogo, saída manual, reabertura, segundo plano e retorno ao início OK.')
   return
  }
  for(const i of [0,1,2])await enter(i)
  await Promise.all(pages.map(p=>joined(p,2)))
  await Promise.all(pages.map(p=>p.waitForFunction(async()=>{
   for(const pc of peers){
    const reports=await pc.getStats()
    if(![...reports.values()].some(s=>s.type==='inbound-rtp'&&s.kind==='audio'&&s.packetsReceived>10&&s.totalAudioEnergy>0))return false
   }
   return Array.from(document.querySelectorAll('audio')).filter(a=>a.srcObject&&!a.paused).length===2
  })))
  console.log('Três participantes, seis fluxos com áudio recebido e reprodução ativa.')
  await tap(1,'start')
  await Promise.all(pages.map(async(p,i)=>{
   await p.locator('#story canvas').waitFor();await tap(i,'skipFilm')
   await p.locator('#story.arrival').waitFor();await tap(i,'skipFilm')
   await p.locator('.radar').waitFor();await joined(p,2)
   await p.screenshot({path:'qa/voz-'+i+'.png'})
  }))
  await tap(0,'mic');await off(pages[0]);await joined(pages[1],1)
  await enter(0);await joined(pages[1],2)
  await pages[0].evaluate(()=>window.cuboEncerrarVoz())
  await off(pages[0]);await joined(pages[1],1)
  await tap(1,'roomMenu');await tap(1,'saveback');await off(pages[1])
  await joined(pages[2],0)
  assert.deepEqual(issues,[])
  console.log('Jogo, desligar, religar, segundo plano e voltar ao menu OK.')
 }catch(e){
  console.log('falhas',issues,e.message.slice(0,185),e.stack.split('\n').filter(x=>x.includes('voz.cjs')).slice(0,2))
  for(const p of pages.filter(Boolean))console.log(await p.evaluate(()=>[document.querySelector('#toast')?.textContent,peers.map(x=>[x.connectionState,x.signalingState,x.iceConnectionState,x.localDescription?.sdp.includes('a=candidate:'),x.remoteDescription?.sdp.includes('a=candidate:')]),mics.map(x=>x.active)]).catch(()=>null))
  process.exitCode=1
 }finally{await browser.close()}
})()
