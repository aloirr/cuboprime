import {pilot,newGame,check,RuleError,step,valid,refresh,heroic,advanceCombat,version} from '../src/game.js'
import {ids} from '../src/content.js'

const letters='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const secret=async t=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t))),b=>b.toString(16).padStart(2,'0')).join('')
const codeFor=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),n=>letters[n%32]).join('')
const respond=(data,status=200)=>Response.json({...data,now:Date.now()},{status,headers:{'cache-control':'private, no-store','x-content-type-options':'nosniff'}})
const life=7*24*3600*1000
const absent='O código não corresponde a uma sala ativa.'
const snapshot=(v,revision,i)=>({game:v.game,revision,i,slots:v.occupied.map(Boolean)})
function register(v,i,m,key){
 check(valid(i),'Escolha um herói.')
 if(!v.game.players[i])v.game.players[i]=pilot(i)
 v.game.players[i].bot=false
 v.occupied[i]=key
}
async function handle(m,db){
 const {type,code,ticket}=m
 check(typeof ticket==='string'&&/^[0-9a-f]{48}$/.test(ticket),'Identificação inválida. Volte ao início.')
 const key=await secret(ticket),now=Date.now()
 if(type==='create'){
   const i=m.seat
   const v={game:newGame(crypto.getRandomValues(new Uint32Array(1))[0],i),occupied:[null,null,null]}
   register(v,i,m,key)
   for(let a=0;a<3;a++){
    const pin=codeFor()
    const res=await db.prepare('INSERT OR IGNORE INTO trio_rooms (code,revision,expires,data) VALUES (?,1,?,?)').bind(await secret(pin),now+life,JSON.stringify(v)).run()
    if(res.meta.changes){
     await db.prepare('DELETE FROM trio_rooms WHERE code IN (SELECT code FROM trio_rooms WHERE expires < ? LIMIT 30)').bind(now).run()
     return respond({...snapshot(v,1,i),code:pin})
    }
   }
   throw new RuleError('Tente criar outra sala.')
 }
 check(typeof code==='string'&&/^[A-HJ-NP-Z2-9]{8}$/.test(code),'Use os 8 caracteres da sala.')
 const hash=await secret(code)
 for(let attempt=0;attempt<10;attempt++){
   const row=await db.prepare('SELECT revision, data FROM trio_rooms WHERE code = ? AND expires > ?').bind(hash,now).first()
   if(!row)return respond({error:absent},404)
   const {revision}=row,v=JSON.parse(row.data),s=v.game
   let i=v.occupied.indexOf(key)
   const current=s.action?.id
   const upgrading=s.journey!==version;heroic(s,now)
   if(type==='inspect')return respond({slots:v.occupied.map(Boolean),i,level:s.level,phase:s.phase})
   if(type==='join'&&i<0){
     i=m.seat
     check(valid(i)&&!v.occupied[i],'Esse herói já está ocupado. Escolha outro.')
     register(v,i,m,key)
   }else{
     if(i<0)return respond({error:'Seu lugar foi liberado. Entre novamente com o código.'},403)
     if(type==='join'||type==='poll'){
       const changed=advanceCombat(s,now)||upgrading
       if(!changed){
        if(type==='poll'&&revision===m.revision)return respond({same:true,revision})
        return respond(snapshot(v,revision,i))
       }
     }else{
     if(m.id&&v.last?.[i]===m.id)return respond(snapshot(v,revision,i))
     if(type==='leave'||type==='release'){
       const j=type==='leave'?i:m.seat
       check(valid(j)&&v.occupied[j]&&(type==='leave'||s.captain===i&&j!==i))
       v.occupied[j]=null
       if(s.phase==='lobby')s.players[j]=null
       else {
         s.players[j].bot=true
         if(s.phase==='choice')s.votes[j]=null
       }
       if(s.captain===j)s.captain=v.occupied.findIndex(Boolean)
       if(s.captain>=0)refresh(s,now)
     }else{
       check(type!=='start'||v.occupied.every(Boolean)||m.allies===true,'Esperando os outros dois heróis.')
       step(s,i,m,now)
     }
     }
   }
   // Leave a small shared lead-in for the two watching clients to receive the camera cut.
   if(s.action&&s.action.id!==current)for(const field of ['start','impact','until'])s.action[field]+=285
   if(m.id&&typeof m.id==='string'&&m.id.length<=50){v.last??={};v.last[i]=m.id}
   const result=v.occupied.some(Boolean)?
    await db.prepare('UPDATE trio_rooms SET revision = ?, expires = ?, data = ? WHERE code = ? AND revision = ?').bind(revision+1,now+life,JSON.stringify(v),hash,revision).run():
    await db.prepare('DELETE FROM trio_rooms WHERE code = ? AND revision = ?').bind(hash,revision).run()
   if(result.meta.changes===1)return respond(type==='leave'?{left:true}:snapshot(v,revision+1,i))
 }
 return respond({error:'A sala está ocupada. Tente de novo.'},409)
}
export async function rooms(request,db){
 try{
   if(request.method!=='POST')return respond({error:'Use os controles da sala.'},405)
   if(!request.headers.get('content-type')?.startsWith('application/json')||request.headers.get('sec-fetch-site')==='cross-site')return respond({error:'Origem inválida.'},403)
   if(Number(request.headers.get('content-length'))>1600)return respond({error:'Pedido inválido.'},413)
   const body=await request.text()
   if(body.length>1600)return respond({error:'Pedido muito grande.'},413)
   const m=JSON.parse(body)
   check(m&&typeof m.type==='string')
   return await handle(m,db)
 }catch(e){
  if(e instanceof RuleError||e instanceof SyntaxError)return respond({error:e instanceof SyntaxError?'Pedido inválido.':e.message},400)
  console.error('Sala indisponível',e.name,String(e.message).slice(0,100))
  return respond({error:'Serviço de salas indisponível. Tente de novo.'},503)
 }
}
