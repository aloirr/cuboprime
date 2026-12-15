const {chromium}=require('playwright')
const fs=require('node:fs'),es=require('esbuild')
const path='/tmp/prime-win'
fs.mkdirSync(path,{recursive:true})
const code=es.buildSync({stdin:{resolveDir:process.cwd(),contents:`
import {T,group,mesh,pi,S,C,tau,v,lightmap,ring,gem,batch} from './client/shape.js'
import {makeHero} from './client/heroes.js'
import {rng} from './src/questions.js'
const W=960,H=540,rand=rng(270)
const canvas=document.querySelector('#stage'),final=document.querySelector('#film')
const ctx=final.getContext('2d')
const r=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true})
r.setSize(W,H);r.setClearColor(0x000000,0)
const camera=new T.PerspectiveCamera(33,W/H,.1,120)
const scene=new T.Scene()
const sun=new T.DirectionalLight('#fff3cf',2.03);sun.position.set(-4,8,9)
const rim=new T.DirectionalLight('#ffdb87',3);rim.position.set(4,3,-4)
scene.add(sun,rim,new T.HemisphereLight('#ebf6ff','#b694f8',1.71))
const trio=[0,1,2].map(i=>makeHero(scene,i,false))
const confetti=[],flashes=[]
for(let k of [-1,1]){
 const flare=lightmap(scene,k*1.151,k===1?2.23:2.49,.348,3.9,'#ffde52',.5)
 const group1=group(scene,k*1.151,k===1?2.23:2.49,.35)
 for(let j=0;j<10;j++){
   const a=j*pi/5
   gem(group1,.42*C(a),.42*S(a),0,.031,.28,.032,j%2?'#fffac0':'#ffae1c').rotation.z=a-pi*.5
 }
 batch(group1)
 flashes.push([flare,group1])
}
const confettiGeo=new T.PlaneGeometry(.086,.129)
const pieces=new T.InstancedMesh(confettiGeo,new T.MeshBasicMaterial({side:T.DoubleSide}),188)
for(let i=0;i<188;i++){
  confetti.push([rand(920)*.01-4.6,rand(530)*.01,rand(400)*.01-2.6,rand(190)*.01+1.2])
  pieces.setColorAt(i,new T.Color(['#fff192','#f8a85d','#ffa6e0','#52cbff','#ffcf44','#74fbcc'][i%6]))
}
scene.add(pieces)
const obj=new T.Object3D()
const back=document.querySelector('#pic'),faces=document.querySelector('#faces')
window.draw=async(t)=>{
 await Promise.all([back.decode(),faces.decode()])
 trio.forEach(hero=>hero.celebrate(t))
 for(let [flare,node] of flashes){
   const k=Math.max(0,Math.min(1,(t-1.06)/.58))
   flare.material.opacity=Math.sin(k*pi)
   node.scale.setScalar(.001+Math.sin(k*pi)*1.25)
   node.rotation.z=t*1.35
 }
 pieces.visible=t>1.11
 confetti.forEach(([x,y,z,s],j)=>{
   const u=Math.max(0,t-1.08)
   obj.position.set(x+.4*C(j+t*s),((y+12-u*s)%6)-.44,z)
   obj.rotation.set(t*s+j,t*3.1,.5*j+t*.71);obj.updateMatrix();pieces.setMatrixAt(j,obj.matrix)
 })
 pieces.instanceMatrix.needsUpdate=true
 const dolly=S(Math.min(t,2)*pi*.5)
 camera.position.set(.36*C(t),1.912,7.584-.744*dolly)
 camera.lookAt(0,1.687+.14*S(t),0);r.render(scene,camera)
 ctx.drawImage(back,0,0,836,470,0,0,W,H)
 ctx.fillStyle='rgba(27,11,59,.39)';ctx.fillRect(0,0,W,H)
 ctx.drawImage(canvas,0,0)
 if(t>=2.91){
   const k=Math.max(0,Math.min(1,(t-2.91)/.59))
   ctx.save();ctx.globalAlpha=k;ctx.fillStyle='#0d0c26';ctx.fillRect(0,0,W,H)
   const wh=faces.naturalHeight
   for(let i=0;i<3;i++){
     const x=320*i
     ctx.drawImage(faces,i*wh+wh*.106,wh*.016,wh*.788,wh*.96,x,0,320,395)
     ctx.lineWidth=3;ctx.strokeStyle='#ffd585';ctx.strokeRect(x,0,320,395)
   }
   ctx.textAlign='center';ctx.fillStyle='#ffdb7e';ctx.font='italic 900 65px sans-serif'
   ctx.fillText('VITÓRIA DO TRIO',480,493)
   ctx.restore()
 }
 return final.toDataURL('image/jpeg',.945).split(',')[1]
}
`},bundle:true,minify:true,write:false,format:'iife'}).outputFiles[0].text
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage()
 p.on('pageerror',e=>console.log(e.message.slice(0,150)))
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,200))})
 const picture=(id,name)=>'<img id="'+id+'" src="data:image/webp;base64,'+fs.readFileSync('art/'+name+'.webp').toString('base64')+'">'
 await p.setContent('<canvas id="stage"></canvas><canvas id="film" width="960" height="540"></canvas>'+picture('pic','reinos')+picture('faces','avatares')+'<script>'+code.replaceAll('</script','<\\/script')+'</script>')
 for(let i of [...new Set([0,28,54,89,...Array.from({length:103},(_,k)=>k)])]){
  const data=await p.evaluate(t=>window.draw(t),i/24)
  fs.writeFileSync(path+'/'+String(i).padStart(3,'0')+'.jpg',Buffer.from(data,'base64'))
  if(i%20===0)console.log(i)
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,300));process.exit(1)})
