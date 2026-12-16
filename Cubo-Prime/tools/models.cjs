const {chromium}=require('playwright')
const es=require('esbuild')
const fs=require('fs')
const cli=process.argv.slice(2)
const code=es.buildSync({stdin:{resolveDir:process.cwd(),contents:`
import {crystalShot} from './client/crystals.js'
import {World} from './client/world.js'
import {newGame,pilot,beginLevel,step} from './src/game.js'
import {gemPos,ids} from './src/content.js'
import {challenge} from './src/questions.js'
const canvas=document.querySelector('canvas')
const world=new World(canvas)
import {preheat} from './client/horizon.js'
window.show=async(l,phase,idx=1)=>{
 const background=preheat()
 if(!background.image)await new Promise(res=>{let c=0;const h=setInterval(()=>{if(background.image||c++>60){clearInterval(h);res()}},50)})
 let s=newGame(32,idx);s.players=ids.map(i=>pilot(i));s.completed=l-1;s.level=l;beginLevel(s);s.clues=2
 if(phase==='fight')for(let i of ids)step(s,i,{type:'answer',epoch:s.epoch,pos:gemPos(i),choice:challenge(s,i).correct})
 if(phase==='portal')s.phase=phase
 const tour=phase==='crystals'?crystalShot(s,2.34,false):null
 if(tour)s.quest.done=true
 world.draw(s,idx,s.pos[idx],.034,null,null,Date.now(),null,tour)
 return [world.r.info.render.triangles,world.r.info.render.calls,world.r.info.memory.geometries]
}
`},write:false,bundle:true,format:'iife',minify:true}).outputFiles[0].text
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:Number(process.env.W||1060),height:Number(process.env.H||580)}})
 p.on('pageerror',e=>console.log('err',e.stack.slice(0,500)))
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,220))})
 await p.setContent('<style>*{margin:0}canvas{width:100vw;height:100vh}</style><canvas></canvas><script>'+code.replaceAll('/reinos.webp','data:image/webp;base64,'+fs.readFileSync('art/reinos.webp').toString('base64')).replaceAll('</script','<\\/script')+'</script>')
 for(let arg of cli){
   console.log(arg,await p.evaluate(x=>window.show(parseInt(x),x.includes('f')?'fight':x.includes('p')?'portal':x.includes('c')?'crystals':'walk',Number(x.split('-')[1]||1)),arg))
   await p.screenshot({path:'/tmp/cp-'+arg+'.jpg',type:'jpeg',quality:93})
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,660));process.exit(1)})
