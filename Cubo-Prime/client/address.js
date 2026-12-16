import {publicOrigin,publicGame} from '../src/addresses.js'

// A restored tab can be hours old. Refresh only at the title screen, never
// in the middle of a campaign, a room or a cutscene.
export function checkOnReturn(idle){
 const version=document.querySelector('meta[name="cubo-build"]')?.content
 if(!version||location.origin!==publicOrigin)return
 let checking=false
 async function check(){
   if(checking||document.hidden||!navigator.onLine||!idle())return
   checking=true
   try{
     const response=await fetch(publicGame+'version.json',{cache:'no-store',mode:'same-origin',redirect:'error'})
     if(!response.ok)return
     const {build}=await response.json()
     if(/^[a-f0-9]{16}$/.test(build)&&version!==build&&idle()&&!document.hidden)location.reload()
   }catch{}finally{checking=false}
 }
 window.addEventListener('pageshow',e=>{if(e.persisted)check()})
 document.addEventListener('visibilitychange',check)
}

// O iOS só oferece a instalação pelo menu nativo do navegador.
export function canAddIcon(env=globalThis){
 const nav=env.navigator
 return env.location?.origin===publicOrigin&&
   (/iPhone|iPod|iPad/.test(nav.userAgent)||(nav.platform==='MacIntel'&&nav.maxTouchPoints>1))&&
   !nav.standalone&&!env.matchMedia?.('(display-mode: standalone)').matches
}
