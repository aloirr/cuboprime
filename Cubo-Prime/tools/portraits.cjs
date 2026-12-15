// Pre-render the same boss meshes for devices without WebGL.
const {chromium}=require('playwright')
const {build}=require('esbuild')
const {writeFileSync}=require('node:fs')
async function render(){
 const script=await build({stdin:{resolveDir:process.cwd(),contents:`
 import {T} from './client/kit.js'
 import {boss} from './client/monsters.js'
 const tile=340,canvas=document.createElement('canvas')
 canvas.width=tile*5;canvas.height=tile*2
 const c=canvas.getContext('2d')
 const r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
 r.setSize(tile,tile,false);r.setClearColor(0x000000,0)
 const camera=new T.PerspectiveCamera(46,1,.2,60)
 camera.position.set(.15,4.07,6.53);camera.lookAt(0,3.12,-6.8)
 for(let i=0;i<10;i++){
   const scene=new T.Scene()
   const sun=new T.DirectionalLight(0xffe3cb,2.67)
   sun.position.set(-4,7,5)
   scene.add(sun,new T.HemisphereLight(0xecefff,0xffd8de,2.02))
   const b=boss(scene,i+1);b.update(1.41,0,0,false)
   r.render(scene,camera)
   c.drawImage(r.domElement,tile*(i%5),tile*Math.floor(i/5))
 }
 window.sheet=canvas.toDataURL('image/webp',.9)
 `},bundle:true,format:'iife',write:false})
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
 try{
  const page=await b.newPage()
  page.on('pageerror',e=>console.warn(e.message.slice(0,120)))
  await page.addScriptTag({content:script.outputFiles[0].text})
  const result=await page.evaluate(()=>window.sheet.split(',')[1])
  writeFileSync('art/guardioes.webp',Buffer.from(result,'base64'))
 }finally{await b.close()}
}
render().catch(e=>{console.error(e.message.slice(0,240));process.exitCode=1})
