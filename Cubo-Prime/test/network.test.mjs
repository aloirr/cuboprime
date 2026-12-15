import test from 'node:test'
import assert from 'node:assert/strict'
import {Network,post} from '../client/network.js'

function harness(t){
 const calls=[],changes=[],issues=[],timers=new Set()
 const client=new Network({code:'TESTCODE',ticket:'local'},m=>changes.push(m),e=>issues.push(e))
 const original=Object.getOwnPropertyDescriptor(globalThis,'document')
 Object.defineProperty(globalThis,'document',{configurable:true,value:{hidden:false}})
 t.after(()=>{
  client.close()
  if(original)Object.defineProperty(globalThis,'document',original)
  else delete globalThis.document
 })
 // Run only explicitly selected timers, so no timing assertions rely on wall time.
 t.mock.method(globalThis,'setTimeout',(fire,ms)=>{
   const token={fire,ms};timers.add(token);return token
 })
 t.mock.method(globalThis,'clearTimeout',token=>timers.delete(token))
 t.mock.method(globalThis,'fetch',(_url,{signal,body})=>new Promise((resolve,reject)=>{
    const answer=(data,status=200)=>resolve(Response.json({...data,now:Date.now()},{status}))
    calls.push({type:JSON.parse(body).type,signal,answer})
    signal.addEventListener('abort',()=>reject(signal.reason),{once:true})
 }))
 const fire=ms=>{
   const task=[...timers].find(t=>t.ms===ms)
   assert.ok(task,'Faltou o agendamento de '+ms+' ms')
   timers.delete(task)
   return task.fire()
 }
 return {client,changes,issues,calls,timers,fire}
}
test('Sair cancela leitura e movimento, inclusive durante a troca de visibilidade',async t=>{
 const {client,changes,issues,calls,timers,fire}=harness(t)
 client.watch(7)
 const poll=fire(7)
 const move=client.do({type:'move'},true)
 const leaving=client.do({type:'leave'})
 assert.deepEqual(calls.map(x=>x.type),['poll','move','leave'])
 assert.deepEqual(calls.map(x=>x.signal.aborted),[true,true,false])
 client.watch(80)
 await client.do({type:'leave'})
 await client.do({type:'poll'})
 await Promise.all([move,poll])
 assert.equal(calls.length,3)
 calls[2].answer({left:true})
 const result=await leaving
 assert.equal(result.left,true)
 assert.ok(Number.isFinite(result.now))
 assert.equal(client.active,false)
 assert.equal(changes.length+issues.length+timers.size+client.pending.size,0)
})
test('Falha ao sair preserva a sala e retoma as consultas',async t=>{
 const {client,changes,issues,calls,fire}=harness(t)
 client.watch()
 const leaving=client.do({type:'leave'})
 calls[0].answer({error:'Ocupada'},409)
 await assert.rejects(leaving,{status:409})
 assert.equal(client.active,true)
 const poll=fire(80)
 assert.equal(calls[1].type,'poll')
 calls[1].answer({game:{phase:'fight'},revision:2})
 await poll
 assert.equal(changes[0].revision,2)
 assert.equal(issues.length,0)
})
test('Uma vaga liberada pelo líder continua avisando quem perdeu a conexão',async t=>{
 const {client,issues,calls,fire}=harness(t)
 client.watch(2)
 const poll=fire(2)
 calls[0].answer({error:'Vaga liberada'},403)
 await poll
 assert.equal(issues.length,1)
 assert.equal(issues[0].status,403)
})

test('Uma resposta de rede alheia ao jogo não invalida a sessão do trio',async t=>{
 const replies=[
  new Response('<html>login</html>',{status:403,headers:{'content-type':'text/html'}}),
  Response.json({error:'fora de serviço'},{status:404}),
  Response.json({now:Date.now(),error:'Sala encerrada.'},{status:404})
 ]
 t.mock.method(globalThis,'fetch',async (url,init)=>{
  assert.equal(url,'/api/room')
  assert.equal(init.mode,'same-origin')
  assert.equal(init.redirect,'error')
  assert.equal(init.cache,'no-store')
  return replies.shift()
 })
 await assert.rejects(post({type:'inspect'}),e=>!e.status&&e.message.includes('Tente de novo.'))
 await assert.rejects(post({type:'poll'}),e=>!e.status&&e.message.includes('Tentando reconectar'))
 await assert.rejects(post({type:'inspect'}),{status:404,message:'Sala encerrada.'})
})
