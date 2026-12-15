import {encounter,modelOf} from '../src/saga.js'
import {rng} from '../src/questions.js'
import {atmosphere} from './tempest.js'
import {encounterOpening} from '../src/encounter.js'

const ease=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x))
const polar=(angle,r)=>[Math.cos(angle)*r,Math.sin(angle)*r]
const tau=Math.PI*2
function shape(c,pts){
 c.beginPath()
 for(const [x,y] of pts)c.lineTo(x,y)
 c.closePath()
}
function fragments(n){
 const r=rng(n*163+437)
 const edges=Array.from({length:14},(_,i)=>{
   const a=tau*(i+.29*r(10)/10)/14
   return [polar(a,.123+r(13)/100),polar(a+.063,.348+r(20)/100),polar(a,1.07)]
 })
 return edges.flatMap(([p,q,t],i)=>{
   const [a,b,d]=edges[(i+1)%edges.length]
   return [[[0,0],p,a],[p,q,b,a],[q,t,d],[q,d,b]].map((poly,k)=>{
    const x=poly.reduce((s,p)=>s+p[0],0)/poly.length,y=poly.reduce((s,p)=>s+p[1],0)/poly.length
    return {poly,x,y,speed:.91+.017*r(31),delay:.011*r(15)+.03*k,spin:(r(200)-100)*.021}
   })
 })
}
function shardCut(c,w,h,from,parts,p){
 const d=Math.hypot(w,h),a=Math.atan2(h*.67,w),mid=[w*.5,h*.507]
 const cut=ease((p-.017)/.134),throwOut=ease((p-.135)/.194)
 c.save();c.translate(...mid)
 if(from){
   const s=1+.13*cut
   if(p<.131){
     c.drawImage(from,-w*s/2,-h*s/2,w*s,h*s)
     c.fillStyle='rgba(6,7,29,'+(.1+.566*cut)+')'
     c.fillRect(-w/2,-h/2,w,h)
   }else{
    c.save()
    c.scale(d,d)
    for(const {poly,x,y,speed,delay,spin} of parts){
      const k=ease((throwOut-delay)*speed)
      if(k>=.998)continue
      c.save()
      const force=k*(.117+1.81*Math.hypot(x,y))
      const rot=Math.atan2(y,x)
      c.translate(x+Math.cos(rot)*force,y+Math.sin(rot)*force+.148*k*k)
      c.rotate(spin*k)
      c.scale(1-.7*k,Math.cos(k*3.421))
      c.translate(-x,-y)
      shape(c,poly)
      c.globalAlpha=1-ease((k-.42)*1.83)
      c.strokeStyle=k<.1?'#d4fbff':'#bdf1ff'
      c.lineWidth=.00271*(1-k)
      c.stroke()
      c.clip()
      c.drawImage(from,-w*s/(2*d),-h*s/(2*d),w*s/d,h*s/d)
      c.fillStyle=k<.18?'#acfcff59':'#141e3e99'
      c.fill()
      c.restore()
    }
    c.restore()
   }
 }else{
   c.fillStyle='rgba(7,10,37,'+(1-throwOut)+')';c.fillRect(-w*.5,-h*.52,w,h*1.04)
 }
 if(p>.009&&p<.255){
   const z=ease((p-.02)/.103),fade=1-ease((p-.157)/.092)
   c.rotate(-a)
   const end=d*(-.59+1.18*z),br=d*(.017+.057*cut)
   const g=c.createLinearGradient(0,-br,0,br)
   for(const [t,r] of [[0,'#0ff7ff00'],[.39,'#4aeaff50'],[.5,'#caffff'],[.61,'#00d4ff61'],[1,'#43fff500']])g.addColorStop(t,r)
   c.globalAlpha=fade;c.fillStyle=g;c.fillRect(-d*.61,-br,end+d*.61,br*2)
   for(let j=0;j<4;j++){
     const thick=(j?.0014:.007)*d*fade,dy=([0,-.018,.007,.036][j])*d
     const x=end-d*j*.056
     shape(c,[[x-d*1.447,dy],[x-d*.197,dy-thick],[x,dy],[x-d*.38,dy+thick]])
     c.fillStyle=j===0?'#ffffff':j===1?'#fdc875':'#adfcff';c.fill()
   }
   c.translate(end,0)
   c.fillStyle='#fffce9'
   const r=d*.078
   shape(c,[[0,-r],[.009*d,-.008*d],[r*1.43,0],[.006*d,.012*d],[0,r],[-.012*d,.01*d],[-r,0],[-.008*d,-.009*d]])
   c.fill()
 }
 c.restore()
}
// Short, sliding chapter title. The boss remains a live 3D model throughout.
function legend(c,w,h,b,p,color,calm){
 const slim=w/h<1.13,v=Math.min(w,h)
 const show=ease((p-.247)/.118),fade=1-ease((p-.717)/.117)
 const alpha=show*fade
 if(alpha<=.001)return
 const x=w*(slim?.5:.081),y=h*(slim?.721:.596)
 c.save()
 c.globalAlpha=alpha
 const shift=calm?0:(1-show)*-.118*w+.106*w*(1-fade)
 c.translate(shift,0)
 const g=slim?c.createLinearGradient(0,y-.28*h,0,y+.229*h):c.createLinearGradient(0,0,w*.645,0)
 for(const [t,k] of (slim?[[0,'#08092200'],[.4,'#0a0b23ed'],[.83,'#0a0c25dd'],[1,'#07173900']]:[[0,'#070c22e6'],[.5,'#05061c9c'],[1,'#0c142c00']]))g.addColorStop(t,k)
 c.fillStyle=g;c.fillRect(-w*.2,0,w*1.4,h)
 c.translate(x,y)
 const width=w*(slim?.891:.41)
 const limit=slim?Math.min(w*.117,h*.084):Math.min(h*.116,w*.063)
 c.font='900 '+limit+'px Logo, Name, sans-serif'
 const name=b.name
 const size=Math.min(limit,limit*width/c.measureText(name).width)
 c.textAlign=slim?'center':'left'
 c.textBaseline='alphabetic'
 c.font='900 '+size+'px Logo, Name, sans-serif'
 const gradient=c.createLinearGradient(0,-size*.78,0,.05*size)
 gradient.addColorStop(0,'#fff');gradient.addColorStop(.66,'#fff6e3');gradient.addColorStop(1,'#ffcf80')
 c.shadowColor='#03091e';c.shadowBlur=Math.max(4,v*.021)
 c.shadowOffsetY=v*.004;c.fillStyle=gradient
 c.fillText(name,0,0)
 const widthName=c.measureText(name).width
 const eyebrow=b.floor?'CASTELO   /   ANDAR '+b.floor:b.city.toUpperCase()+'   /   FASE '+String(b.level).padStart(2,'0')
 const small=Math.max(11,Math.min(v*.032,w*.029))
 c.font='900 '+small+'px Name, sans-serif'
 c.fillStyle='#ffdc8d'
 if('letterSpacing' in c)c.letterSpacing='.11em'
 c.fillText(eyebrow,0,-size*.929-small*.38)
 if('letterSpacing' in c)c.letterSpacing='0px'
 c.shadowBlur=0;c.shadowOffsetY=0
 const half=widthName*.48+v*.045,offset=slim?0:widthName*.5
 c.save();c.translate(offset,size*.238)
 const rail=c.createLinearGradient(-half,0,half,0)
 for(const [t,r] of [[0,color+'00'],[.21,color],[.5,'#fffce5'],[.79,color],[1,color+'00']])rail.addColorStop(t,r)
 c.fillStyle=rail;c.fillRect(-half,-.92,half*2,1.83)
 for(let j=-1;j<=1;j++){
   const d=v*(j?.0056:.0113),cx=j*.033*v
   c.fillStyle=j===0?'#fff3c1':color
   shape(c,[[cx,-d],[cx+d,0],[cx,d],[cx-d,0]]);c.fill()
 }
 c.restore()
 const sub=Math.max(12.7,Math.min(v*.036,w*.0382))
 c.font='820 '+sub+'px Body, sans-serif'
 c.fillStyle='#eff5ff';c.shadowColor='#070b20';c.shadowBlur=4
 const lines=['']
 for(const word of b.warning.split(' ')){
   const tail=lines.length-1,wording=(lines[tail]+' '+word).trim()
   if(c.measureText(wording).width>width&&lines[tail])lines.push(word)
   else lines[tail]=wording
 }
 lines.forEach((wording,j)=>c.fillText(wording,0,size*.285+sub*(1.47+j*1.23)))
 c.restore()
}
export function entrance(s,now,stage,world,walk){
 const time=encounterOpening(s,now,walk)
 if(!time)return null
 const src=stage.querySelector('#play')
 const calm=matchMedia('(prefers-reduced-motion: reduce)').matches
 const b=encounter(s),color=b.tone||atmosphere(modelOf(s)),parts=fragments(s.level)
 const freeze=document.createElement('canvas'),cover=document.createElement('canvas')
 const c=cover.getContext('2d')
 let from=null
 if(walk&&world?.scene&&src.width>0){
   try{
     const size=Math.min(1,1280/Math.max(src.width,src.height))
     freeze.width=Math.round(src.width*size);freeze.height=Math.round(src.height*size)
     // Copy immediately after drawing. The WebGL framebuffer can then be discarded.
     if(world.r)world.r.render(world.scene,world.camera)
     freeze.getContext('2d').drawImage(src,0,0,freeze.width,freeze.height)
     from=freeze
   }catch{}
 }
 cover.id='entrance'
 cover.setAttribute('role','status')
 cover.setAttribute('aria-label',b.name+'. '+b.warning)
 stage.after(cover)
 stage.classList.add('appearing');stage.inert=true
 function draw(p){
   const w=stage.clientWidth,h=stage.clientHeight
   if(!w||!h)return
   const scale=Math.min(devicePixelRatio,2,Math.sqrt(1710000/(w*h)))
   if(cover.width!==Math.round(w*scale)||cover.height!==Math.round(h*scale)){
     cover.width=Math.round(w*scale);cover.height=Math.round(h*scale)
   }
   c.setTransform(scale,0,0,scale,0,0)
   c.clearRect(0,0,w,h)
   if(calm){
     if(from&&p<.354){c.globalAlpha=1-ease(p/.354);c.drawImage(from,0,0,w,h);c.globalAlpha=1}
   }else{
     if(p<.343)shardCut(c,w,h,from,parts,p)
     const q=ease((p-.119)/.137)*(1-ease((p-.774)/.217))
     c.fillStyle='#07091b';c.fillRect(0,0,w,h*.056*q);c.fillRect(0,h*(1-.056*q),w,h*.056*q)
     const glow=Math.sin(Math.PI*ease((p-.153)/.272))
     if(glow>.008){
       c.save()
       c.globalAlpha=glow*.62
       c.translate(w*.5,h*.5);c.scale(w,h)
       for(let j=0;j<88;j++){
         const a=j*2.399964,rr=.246+.096*Math.sin(j*1.29)+.245*(p-.22)
         shape(c,[polar(a,rr),polar(a-.005,.82),polar(a+.005,.82)])
         c.fillStyle=j%2===0?color+'95':'#fffacd8b';c.fill()
       }
       c.restore()
     }
   }
   legend(c,w,h,b,p,color,calm)
 }
 draw(time.at(now))
 return {...time,draw,close(){
    stage.classList.remove('appearing');stage.inert=false
    cover.remove()
    cover.width=cover.height=freeze.width=freeze.height=1
 }}
}
