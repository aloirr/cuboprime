// Headless QA helper only. Route through real keyboard and stick events, with no teleport or debug hook in the app.
const {strict:assert}=require('node:assert')
const {blocks,residentsAt,personalSpace}=require('../src/cities.js')
function initTest(save){
 if(!save?.persistent){
  const storage=new Map()
  Object.defineProperty(window,'localStorage',{value:{setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k),removeItem:k=>storage.delete(k)}})
  if(save)localStorage.setItem('cp_local',JSON.stringify(save))
 }
 localStorage.setItem('cp_lite','false')
 Object.defineProperty(window,'AudioContext',{value:undefined,configurable:true})
 Object.defineProperty(window,'webkitAudioContext',{value:undefined,configurable:true})
 const handles=new Map()
 let next=0,clock=100
 const now=Date.now()
 Date.now=()=>now+clock
 window.requestAnimationFrame=cb=>{handles.set(++next,cb);return next}
 window.cancelAnimationFrame=id=>handles.delete(id)
 window.advance=ms=>{
   clock+=ms
   const list=[...handles.values()];handles.clear()
   list.forEach(f=>f(clock))
   return list.length
 }
}
const button=(p,key,value)=>p.locator('[data-do="'+key+'"]'+(value==null?'':'[data-key="'+value+'"]')+':visible').first()
const click=async (p,key,value)=>{
 const btn=button(p,key,value)
 if(!await btn.count())throw Error('Ação ausente '+key+' / '+String(value)+' · '+(await p.locator('body').innerText()).slice(-550))
 await btn.evaluate(el=>el.click())
 await p.waitForFunction(()=>!document.querySelector('.busy'),null,{polling:50})
}
const current=(p,i)=>p.evaluate(i=>{
 const node=document.getElementById('dot'+i)
 if(!node)throw Error('O mapa do jogador não apareceu.')
 return node.getAttribute('transform').slice(10,-1).split(' ').map(Number)
},i)
function steps(start,end,city,people=[]){
 const [x,z]=start.map(Math.round)
 const queue=[[x,z]],prior=new Map([[x+','+z,null]])
 const wall=blocks(city)
 for(const prev of queue){
   const [u,v]=prev
   if(Math.hypot(u-end[0],v-end[1])<(people.some(([x,z])=>x===end[0]&&z===end[1])?2.34:1.52)){
    const trace=[]
    for(let p=prev;p;p=prior.get(p.join()))trace.push(p)
    trace.reverse()
    return trace.filter(([x,z],j)=>!j||j===trace.length-1||(trace[j-1][0]!==trace[j+1][0]&&trace[j-1][1]!==trace[j+1][1]))
   }
   for(const [a,b] of [[u,v-1],[u-1,v],[u+1,v],[u,v+1]]){
    if(people.some(([x,z])=>Math.hypot(x-a,z-b)<personalSpace+.23)||prior.has(a+','+b)||Math.abs(a)>22||Math.abs(b)>23||wall.some(([x,z,w,h])=>Math.abs(x-a)<w+.38&&Math.abs(z-b)<h+.38))continue
    queue.push([a,b]);prior.set(a+','+b,prev)
   }
 }
 throw Error('Sem percurso '+start+' -> '+end)
}
async function walk(p,i,place,city,speed){
 const start=await current(p,i)
 const state=await p.evaluate(()=>JSON.parse(localStorage.getItem('cp_local'))?.s)
 const path=steps(start,place,city,state?residentsAt(state):[])
 await p.evaluate(({i,path,speed})=>{
   if(!window.advance)throw Error('Falta o relógio do teste')
   const tick=ms=>window.advance(ms)
   const key=(type,key)=>window.dispatchEvent(new KeyboardEvent(type,{key,bubbles:true}))
   tick(15)
   for(const a of path)for(let axis=0;axis<2;axis++){
     const pos=document.getElementById('dot'+i).getAttribute('transform').slice(10,-1).split(' ').map(Number)
     const diff=a[axis]-pos[axis]
     if(Math.abs(diff)<.051)continue
     const k=axis?diff<0?'w':'s':diff<0?'a':'d'
     let ms=Math.abs(diff)*1000/speed
     key('keydown',k)
     while(ms>.01){tick(Math.min(ms,110));ms-=110}
     key('keyup',k)
   }
   tick(16)
 },{i,path,speed})
 const finish=await current(p,i)
 assert.ok(Math.hypot(place[0]-finish[0],place[1]-finish[1])<2.54,'Chegou a '+finish+' em vez de '+place+' vindo de '+start)
 assert.ok(await button(p,'interact').isVisible())
 return finish
}
module.exports={button,initTest,click,current,walk,steps}
