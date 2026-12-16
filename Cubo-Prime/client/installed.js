import {publicOrigin,onlinePath} from '../src/addresses.js'
// A Tela de Início do iOS tem armazenamento próprio. Somente um jogo instalado
// prepara a cópia completa. Uma visita pelo navegador não baixa as 30 fases.
export async function prepareInstalled(notify){
 if(!window.isSecureContext||location.protocol!=='https:'||!navigator.serviceWorker)return
 if(!navigator.standalone&&!window.matchMedia?.('(display-mode: standalone)').matches)return
 try{
  const scope=location.origin===publicOrigin?onlinePath:'/'
  const registration=await navigator.serviceWorker.register(scope+'cubo-offline.js',{scope,updateViaCache:'none'})
  if(registration.active)return
  const worker=registration.installing||registration.waiting
  if(!worker)return
  function changed(){
   if(worker.state==='activated'||worker.state==='redundant'){
     worker.removeEventListener('statechange',changed)
     notify(worker.state==='activated')
   }
  }
  worker.addEventListener('statechange',changed)
  changed()
 }catch{notify(false)}
}
