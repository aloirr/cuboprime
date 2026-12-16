import {publicOrigin,publicGame} from '../src/addresses.js'
const box={
 get(k){try{return JSON.parse(localStorage.getItem('cp_'+k))}catch{return null}},
 set(k,o){try{if(o===null)localStorage.removeItem('cp_'+k);else localStorage.setItem('cp_'+k,JSON.stringify(o))}catch{}}
}
export {box}
export const fresh=()=>Array.from(crypto.getRandomValues(new Uint8Array(24)),b=>b.toString(16).padStart(2,'0')).join('')
export const ref=code=>(location.origin===publicOrigin?publicGame:location.origin+location.pathname)+'#sala='+code
export const cleanCode=s=>(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,8)
export const codeLooksGood=s=>/^[A-HJ-NP-Z2-9]{8}$/.test(s)
export const display=s=>s?s.slice(0,4)+' '+s.slice(4):''
let offset=0,synced=false
export const remoteNow=()=>Date.now()+offset
export async function post(data,controller=new AbortController()){
 const alarm=setTimeout(()=>controller.abort(),12000)
 const sent=Date.now()
 try{
  const resp=await fetch('/api/room',{method:'POST',body:JSON.stringify(data),signal:controller.signal,cache:'no-store',mode:'same-origin',credentials:'omit',redirect:'error',headers:{'content-type':'application/json'}})
  // A proxy error page must never clear a saved seat as if the room had expired.
  if(!resp.headers.get('content-type')?.startsWith('application/json'))throw new Error()
  const msg=await resp.json()
  if(!Number.isFinite(msg?.now)||(!resp.ok&&!msg.error))throw new Error()
  const skew=msg.now-(sent+Date.now())/2
  if(!synced||Math.abs(skew-offset)>2600){offset=skew;synced=true}
  else if(Date.now()-sent<960)offset+=Math.max(-13,Math.min(13,(skew-offset)*.24))
  if(!resp.ok||msg.error)throw Object.assign(new Error(msg.error||'O servidor não respondeu.'),{status:resp.status})
  return msg
 }catch(err){
   if(err.status)throw err
   throw new Error(data.type==='poll'?'Sem conexão com a sala. Tentando reconectar…':'Não foi possível conectar à sala. Tente de novo.')
 }finally{clearTimeout(alarm)}
}
export class Network{
 constructor(client,onChange,onIssue){
   this.code=client.code;this.ticket=client.ticket
   this.pending=new Set();this.leaving=false
   this.onChange=onChange;this.onIssue=onIssue;this.rev=0;this.active=true;this.fails=0
 }
 async do(m,quiet=false){
  if(!this.active||this.leaving)return
  const data={...m,code:this.code,ticket:this.ticket,id:fresh().slice(0,20)}
  if(m.type==='leave'){
    // A reply to a stale poll may otherwise arrive after the seat is released.
    this.leaving=true
    this.pause()
    try{
      const reply=await post(data)
      this.close()
      return reply
    }catch(e){
      this.leaving=false
      this.watch(80)
      throw e
    }
  }
  const request=new AbortController()
  this.pending.add(request)
  let msg
  try{msg=await post(data,request)}
  catch(e){if(this.active&&!this.leaving)throw e}
  finally{this.pending.delete(request)}
  if(!this.active||this.leaving||!msg)return
  if(msg.game&&msg.revision>this.rev){
   const a=msg.game.action
   this.battle=msg.game.phase==='fight'?a?2:1:0
   this.changeAt=a?(a.applied?a.until:a.impact):null
   this.rev=msg.revision
   this.onChange(msg,quiet)
  }
  return msg
 }
 watch(ms=550){
   clearTimeout(this.timer)
   if(!this.active||this.leaving)return
   // Ask for the impact snapshot immediately after its shared timestamp.
   // Keep the usual cadence for turns, idle rooms, background tabs and retries.
   if(this.changeAt&&!this.fails&&!document.hidden){
     const left=this.changeAt-remoteNow()
     if(left>0)ms=Math.min(ms,Math.max(61,left+16))
   }
   this.timer=setTimeout(async()=>{
    if(!this.active||this.leaving)return
    if(document.hidden){this.watch(1400);return}
    try{
      const mic=this.mic
      const reply=await this.do({type:'poll',revision:this.rev,mic})
      if(mic&&mic===this.mic&&reply)this.receiveVoice?.(reply.voice)
      if(!this.active||this.leaving)return
      if(this.fails>1)this.onIssue(null)
      this.fails=0
    }catch(e){
      if(!this.active||this.leaving)return
      this.fails++
      if(this.fails===2||[403,404].includes(e.status))this.onIssue(e)
    }
    this.watch(this.fails?Math.min(5000,900*this.fails):(this.battle===2?243:this.battle===1?375:645)+Math.random()*71)
   },ms)
 }
 pause(){
   clearTimeout(this.timer)
   for(const request of this.pending)request.abort()
 }
 close(){this.active=false;this.pause()}
}
