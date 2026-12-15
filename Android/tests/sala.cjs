const {assert,chromium,host,intercept,executablePath}=require('./cliente.cjs')
if (!process.argv.includes('--sala-temporaria')) throw Error('Use --sala-temporaria para fazer o teste no servidor do jogo.')
const address="https://cubo-prime.sweetpesto.chatgpt.site/api/room"
const {randomBytes}=require('node:crypto')
const keys=[]
const entered=new Set()
let code=''
const reference = async(data)=>{
 const res=await fetch(address,{method:'POST',body:JSON.stringify(data),headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(18000),redirect:'error',cache:'no-store'})
 const json=await res.json()
 assert.ok(Number.isFinite(json.now))
 return {json,status:res.status}
}
async function peer(i,type,extra={}){
 const data={type,code,ticket:keys[i],seat:i,diff:1,id:randomBytes(10).toString('hex'),...extra}
 const {json,status}=await reference(data)
 assert.equal(status,200)
 return json
}
const wait=p=>new Promise(r=>setTimeout(r,p))
;(async()=>{
 const b=await chromium.launch({executablePath,headless:true,args:['--disable-webgl','--disable-dev-shm-usage','--mute-audio']})
 const pages=[],latest=[],errors=[]
 let blocked=false,issues=0
 const tap=(i,k)=>pages[i].locator('[data-do="'+k+'"]:visible').first().tap({timeout:30000})
 async function navigate(i,width,height){
  const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true,locale:'pt-BR'})
  pages[i]=p
  p.setDefaultTimeout(32000)
  await p.addInitScript(()=>localStorage.setItem('cp_lite','true'))
  p.on('pageerror',e=>errors.push(e.message.slice(0,75)))
  await p.route('**/*',async route=>{
   const req=route.request()
   if(new URL(req.url()).pathname!=='/api/room')return intercept(route)
   assert.equal(req.method(),'POST')
   const data=req.postDataJSON()
   if(i===1&&blocked&&data.type==='poll'){issues++;return route.fulfill({status:403,contentType:'text/html',body:'indisponível'})}
   const {json,status}=await reference(data)
   if(json.game)latest[i]=json.game
   if((data.type==='create'||data.type==='join')&&status===200){
    if(data.type==='create')code=json.code
    keys[i]=data.ticket;entered.add(i)
   }
   await route.fulfill({status,json,headers:{'cache-control':'no-store'}}).catch(()=>{})
  })
  await p.goto(host)
  if(i===1)await tap(i,'create')
  else{
   await tap(i,'join')
   await p.locator('#pin').fill(code)
   await p.locator('#join button[type=submit]').tap()
  }
  await p.locator('[data-do="seat"][data-key="'+i+'"]').tap()
  await tap(i,'pick')
  await p.locator('.roomCode').waitFor()
  assert.ok(code&&keys[i])
  assert.equal(await p.locator('.roomCode').innerText().then(x=>x.replace(/\s/g,'')===code),true)
 }
 try{
  await navigate(1,760,370)
  await navigate(0,393,852)
  await navigate(2,360,800)
  assert.equal(new Set(keys).size,3)
  await Promise.all(pages.map(p=>p.getByText('3/3').waitFor()))
  console.log('Três clientes com armazenamento isolado entraram pelo mesmo código.')
  await tap(1,'start')
  await Promise.all(pages.map(async (page,i)=>{
   await page.locator('#story canvas').waitFor()
   await tap(i,'skipFilm')
   await page.locator('#story.arrival').waitFor()
   await tap(i,'skipFilm')
   await page.locator('.radar').waitFor()
   await page.locator('.self[data-key="'+i+'"]').waitFor()
   await page.screenshot({path:'qa/participante-'+i+'.png'})
  }))
  assert.equal(new Set(latest.map(x=>x.seed)).size,1)
  assert.ok(latest.every(x=>x.phase==='walk'&&x.level===1))
  console.log('Os três heróis chegaram à mesma feira na fase 1.')
  const p=pages[1]
  blocked=true
  for(let n=0;issues<2&&n<18;n++)await wait(350)
  assert.ok(issues>=2)
  blocked=false
  await p.waitForFunction(()=>document.querySelector('#toast').textContent.includes('restabelecida'))
  assert.ok(await p.evaluate(()=>!!localStorage.getItem('cp_online')))
  await p.reload()
  await tap(1,'resume');await p.locator('.radar').waitFor()
  console.log('Aventura sincronizada. Erro de duas consultas, volta e reabertura na mesma vaga testados.')
  assert.equal((await peer(1,'inspect')).i,1)
  assert.deepEqual(errors,[])
 }finally{
   await b.close()
   for(const i of [...entered].reverse())await peer(i,'leave')
   if(code){
    const {status}=await reference({type:'inspect',code,ticket:keys[1]})
    assert.equal(status,404)
    console.log('Sala provisória encerrada.')
   }
 }
})().catch(e=>{console.error(e.message.slice(0,180),e.stack.split('\n').filter(x=>x.includes('sala.cjs')).join('\n').slice(-220));process.exitCode=1})
