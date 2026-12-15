import {T,tau,pi,S,C,mesh,canvasTex,group,lightmap,gem,batch} from './shape.js'
let rune
function symbols(){
 if(rune)return rune
 rune=canvasTex((c,w)=>{
  c.translate(w/2,w/2)
  c.strokeStyle='#fff';c.fillStyle='#fff'
  c.shadowColor='#fff';c.shadowBlur=1.4
  for(let r of [114,126,179,205,210,245]){
    c.beginPath();c.arc(0,0,r,0,tau);c.lineWidth=r===179?5:2;c.stroke()
  }
  for(let j=0;j<48;j++){
    c.rotate(tau/48)
    c.fillRect(-1,209,2,j%4===0?26:10)
    if(j%4===0){
     c.fill(new Path2D('M0 176L12 195L0 247L-12 195Z'))
     c.stroke(new Path2D('M0 140L27 185L0 213L-27 185Z'))
     c.stroke(new Path2D('M0 50L14 100L0 153L-14 100Z'))
     c.beginPath();c.arc(0,142,5,0,tau);c.fill()
    }else if(j%2)c.stroke(new Path2D('M0 178L8 192L0 204L-8 192Z'))
  }
  c.lineWidth=2
  for(let a=0;a<3;a++){
    c.rotate(pi/6);c.strokeRect(-124,-124,248,248)
  }
  c.fill(new Path2D('M0 -101L11 -11L101 0L11 11L0 101L-11 11L-101 0L-11 -11Z'))
 },512)
 return rune
}
export function sigil(parent,x,y,z,w,col,opacity=.64){
 const mat=new T.MeshBasicMaterial({map:symbols(),color:col,transparent:true,opacity,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending})
 return mesh(parent,new T.PlaneGeometry(w,w),mat,x,y,z)
}
export function flourish(container,n,tone){
 const p=group(container,0,0,-7.72)
 const halo=sigil(p,0,3.88,-1.57,n===10?10.56:8.36,tone,.312)
 const ritual=sigil(p,0,.057,1.28,8.5,tone,.408)
 ritual.rotation.x=-pi/2
 const aura=lightmap(p,0,2.93,-.7,12.18,tone,.32)
 const spindles=group(p)
 for(let j=0;j<36;j++){
   const u=tau*j/36
   const s=gem(spindles,C(u)*(3.21+j%3*.33),.23+.15*(j%8),S(u)*(3.86+j%4*.22),.016,.128+.105*(j%4),.021,tone)
   s.rotation.z=-.32*C(u)
 }
 batch(spindles)
 return (t,active,pressure)=>{
   p.visible=active
   if(!active)return
   ritual.rotation.z=t*.19
   halo.rotation.z=-t*.108
   halo.scale.setScalar(1+.034*C(t*.9))
   spindles.position.y=.25+.48*S(t*1.434)
   spindles.rotation.y=t*.21
   aura.material.opacity=.213+.081*S(t*2.56)+pressure*.23
   halo.material.opacity=.331+.08*S(t*2.56)+pressure*.42
 }
}
