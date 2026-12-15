import {group,tube,gem,disk,ring,beam,sides,batch,box,gilt,lightGold,lightmap,S,C,pi,tau} from './shape.js'
import {textTag} from './visitors.js'
import {designFor,blocks} from '../src/cities.js'

// The annexes use the same streets. All solid footprints get visible architecture.
export function trailObjects(scene,s,b){
 const plan=designFor(s),tint=b.tone,base=group(scene),decor=[]
 for(const [x,z,w,h] of blocks(b.field).slice(7)){
    const p=group(scene,x,0,z)
    box(p,0,.46,0,1.91*w,.92,1.87*h,'#2b2856',.08)
    box(p,0,.98,0,1.955*w,.13,1.9*h,gilt,.046)
    box(p,0,.17,0,1.95*w,.081,1.916*h,tint,0,true)
    for(const f of sides){
      tube(p,f*w*.81,1.4,0,.129,.231,.75,'#4c4467',8)
      gem(p,f*w*.81,1.96,0,.229,.47,.229,tint)
    }
    const n=Math.ceil(w*1.7)
    for(let j=0;j<n;j++){
      const dx=w*1.12*((j+.5)/n-.5)
      tube(p,dx,1.202,0,.24,.3,.37,'#d08153',8)
      for(let k=-1;k<2;k++)gem(p,dx+k*.112,1.515+.138*C(j),0,.115,.36,.171,k===0?tint:'#349271',k===0).rotation.z=-.51*k
    }
    batch(p);decor.push({p,x,z,w})
 }
 const objects=plan.spots.map((p,j)=>{
    const [x,z]=p.pos
    const root=group(scene,x,0,z),item=group(root,0,1.523,0)
    ring(base,x,.049,z,.86,.034,tint,32)
    tube(base,x,.09,z,.629,.79,.166,'#23274e',10)
    tube(base,x,.18,z,.609,.652,.076,gilt,10)
    tube(base,x,.257,z,.475,.571,.115,'#3f3262',10)
    const glow=lightmap(root,0,1.34,0,3.456,tint,.32)
    const title=textTag(root,p.name,'#f6dd9d',p.name.length>9)
    title.position.y=2.98
    if(plan.kind==='order'){
      disk(item,0,0,0,.674,.042,gilt,false)
      for(let k=0;k<12;k++){
        const a=k*pi/6
        gem(item,.567*S(a),.567*C(a),0,.049,.093,.061,k%3?lightGold:tint).rotation.z=-a
      }
      beam(item,[0,0,.06],[.33,.204,.06],.038,tint,true)
      beam(item,[0,0,.06],[-.066,.465,.06],.041,lightGold,true)
      gem(item,0,0,.06,.114,.149,.121,tint)
    }else if(plan.kind==='balance'){
      tube(item,0,-.053,0,.046,.06,1.142,gilt,8)
      beam(item,[-.657,.318,0],[.657,.318,0],.052,lightGold)
      gem(item,0,.554,0,.109,.24,.118,tint)
      for(const f of sides){
        const a=.54*f
        for(const sign of sides)beam(item,[a,.318,0],[a+sign*.223,-.18,0],.018,lightGold)
        tube(item,a,-.24,0,.28,.147,.152,tint,12,true)
      }
    }else{
      for(const f of sides){
       const orbit=disk(item,0,0,0,.661,.036,gilt,false)
       orbit.rotation.y=f*.761;orbit.rotation.x=f*.473
      }
      gem(item,0,0,0,.321,.574,.338,tint)
      gem(item,0,0,.263,.115,.241,.132,'#fff6ce')
    }
    batch(item)
    return {root,item,title,glow,x,z,j}
 })
 batch(base)
 return (t,state,pos)=>{
   const [u,v]=pos
   for(const {p,x,z,w} of decor)p.visible=!(z>v+.72&&z-v<4.11&&Math.abs(x-u)<w+.24)
   for(const {root,item,title,glow,x,z,j} of objects){
     const active=!state.quest.done&&!state.quest.found.includes(j)
     root.visible=active
     if(!active)continue
     const d=Math.hypot(x-u,z-v)
     title.visible=d<15.5&&(z-v<3.6||d<2.74)
     item.position.y=1.49+.141*S(2.3*t+j)
     item.rotation.y=plan.kind==='select'?t*.65:.23*S(t+j)
     item.rotation.z=plan.kind==='balance'?.157*C(j+2*t):0
     glow.material.opacity=(d<2.74?.621:.292)+.101*S(3*t+j)
   }
 }
}
// Articulated crests for the new houses. Their motion follows the cast, never a separate timer.
export function crownOf(root,b){
 const halo=group(root,0,b.model===10?4.31:3.19,-1.8)
 const band=group(halo),sash=group(halo)
 const r=b.model===10?3.56:b.model===2||b.model===7?2.53:2.91
 const marks=b.level===30?14:6+b.level%7
 const color=b.tone
 const wave=['wave','gust','call'].includes(b.rule)
 const flare=['flare','last','pulse'].includes(b.rule)
 const size=flare?.77:wave?.48:.313
 disk(band,0,0,-.11,r,.042,color);disk(band,0,0,-.09,r-.18,.026,gilt)
 for(let k=0;k<marks;k++){
   const a=tau*k/marks
   const p=group(band,r*C(a),r*S(a),0)
   p.rotation.z=a-pi/2
   gem(p,0,.046,0,.114,size,.148,k%2?lightGold:color)
   if(flare)gem(p,0,size+.096,0,.048,.15,.057,'#fff5cd')
   if(wave)disk(p,.12,.247,0,.184,.041,lightGold)
   if(!wave&&!flare)box(p,0,-.27,0,.229,.229,.1,color,0,true).rotation.z=pi/4
 }
 for(const f of sides){
   const p=group(sash,f*r,.12,.13)
   for(let j=0;j<4;j++){
     const x=.42*f*S(j*.86),y=-(.82+j*.533)
     gem(p,x,y,0,.088,.258,.091,j%2?color:lightGold)
   }
 }
 batch(band);batch(sash)
 return (t,cast)=>{
   band.rotation.z=(b.level%2?-1:1)*t*.129
   sash.position.y=S(t*1.481)*.246
   halo.scale.setScalar(1+.084*cast)
 }
}
