// The last choice leaves a moving landmark above the next district.
// Its geometry has no collision surface, and it never sits on a quest target.
import {T,group,box,tube,beam,disk,ring,gem,egg,taper,mesh,batch,lightmap,pi,tau,S,C,gilt,lightGold,sides} from './shape.js'
import {rng} from '../src/questions.js'
import {seals} from '../src/saga.js'
const ivory='#ffeab9',ink='#242550',wood='#6e363d'

function tree(yard,c,r){
 const island=group(yard)
 tube(island,0,-1.05,0,2.2,.79,.87,'#45394a',10)
 tube(island,0,-.6,0,2.2,2.22,.13,gilt,10)
 tube(island,0,-.46,0,2.27,2.08,.18,'#218961',10)
 for(let j=0;j<15;j++){
   const a=j*tau/15
   const h=.65+.08*r(11)
   gem(island,1.63*C(a),-.98,1.63*S(a),.29,h,.29,j%3?'#345780':c,j%3===0)
   egg(island,1.93*C(a),-.31,1.93*S(a),.52,.27,.41,j%3?'#24c092':'#9ce760')
 }
 taper(island,[0,-.49,0],[-.59,.31,-.2],[.23,1.42,0],.39,.132,wood)
 for(let j=0;j<13;j++){
   const a=j*2.4,h=.64+.167*j,d=2.11-.077*j,x=d*C(a),z=d*S(a)
   taper(island,[0,.14+j*.059,0],[x*.71,.32+j*.077,z*.75],[x,h,z],.164,.053,'#974428')
   egg(island,x,h,z,1.12,.725,1.03,['#0d946e','#27b078','#53cf6f','#73de69'][Math.floor(j/3.3)])
   for(let q=0;q<4;q++){
     const b=q*pi*.5+a
     gem(island,x+.87*S(b),h+.27*C(3*a+b),z+.85*C(b),.109,.184,.109,q%2?ivory:'#eaff93')
   }
 }
 egg(island,0,2.53,0,1.41,.91,1.52,'#92e96f')
 gem(island,0,-1.95,0,.42,.92,.42,c)
 ring(island,0,-1.774,0,.689,.064,lightGold)
 batch(island)
 return t=>{island.rotation.y=.086*t}
}
function clock(yard,c){
 const rim=group(yard),inner=group(yard),minutes=group(yard)
 for(const [rad,w,color] of [[2.97,.123,gilt],[2.789,.028,c],[2.26,.05,lightGold],[1.63,.022,c],[.75,.051,gilt]])disk(rim,0,0,0,rad,w,color)
 for(let i=0;i<48;i++){
   const a=i*tau/48,b=i%4===0
   box(rim,2.535*S(a),2.535*C(a),0,b?.107:.037,b?.41:.168,.091,b?ivory:gilt,0,true).rotation.z=-a
   if(b)gem(rim,2.99*S(a),2.99*C(a),0,.174,.383,.152,i%12===0?c:ivory).rotation.z=-a
 }
 for(const j of sides){
   const hoop=disk(inner,0,0,0,1.979,.058,c)
   hoop.rotation.y=.892*j;hoop.rotation.z=pi/3
   gem(inner,0,j*1.748,.07,.167,.331,.159,lightGold)
   gem(minutes,0,j*1.17,.18,.172,1.265,.172,j===1?ivory:gilt)
 }
 gem(inner,0,0,0,.531,1.16,.549,c)
 lightmap(yard,0,0,0,5.4,c,.61)
 batch(inner);batch(rim);batch(minutes)
 return t=>{inner.rotation.y=t*.72;inner.rotation.x=.49*S(.54*t);rim.rotation.z=t*.073;minutes.rotation.z=-t*.48;yard.rotation.y=.231*S(t*.68)}
}
function ship(yard,c){
 const hull=group(yard),rotors=[]
 for(let j=0;j<4;j++){
   const band=gem(hull,.146*j,-.961+.269*j,0,2.32+.26*j,.669,.827+.067*j,j%2?gilt:ink,false)
   band.rotation.y=.03
 }
 for(const f of sides){
   beam(hull,[-2.65,-.245,.074*f],[.084,-.77,1.073*f],.1,lightGold,true)
   beam(hull,[.084,-.77,1.073*f],[3.94,.19,.039*f],.095,lightGold,true)
   beam(hull,[.69,-.3,.51*f],[1.37,.3,2.019*f],.105,wood)
   const r=group(yard,1.37,.3,2.039*f)
   disk(r,0,0,0,.637,.047,gilt)
   for(let i=0;i<4;i++)gem(r,.36*S(i*1.571),.36*C(i*1.571),0,.116,.391,.071,ivory).rotation.z=-i*1.571+.34
   gem(r,0,0,.072,.173,.17,.12,c)
   batch(r);rotors.push(r)
 }
 for(const [x,h,w] of [[-.391,3.16,1.284],[-1.976,2.22,.701],[1.572,2.368,.851]]){
   tube(hull,x,h*.452,0,.049,.092,h,wood,7)
   beam(hull,[x-w,h*.836,0],[x+w,h*.836,0],.048,lightGold,true)
   beam(hull,[x,h*.942,0],[x+w,.026,.034],.018,ivory)
   beam(hull,[x,h*.942,0],[x-w,.026,.034],.018,ivory)
   for(let k=0;k<2;k++){
     const geo=new T.PlaneGeometry(w*1.78,h*.376,12,7)
     const pos=geo.attributes.position
     for(let i=0;i<pos.count;i++){
       const xx=pos.getX(i)/w,yy=pos.getY(i)/h
       pos.setXYZ(i,pos.getX(i)+.16*C(yy*8),pos.getY(i)-.15*(1-xx*xx),.42*C(yy*7.82)*(1-xx*xx))
     }
     geo.computeVertexNormals()
     const sail=mesh(hull,geo,k?ivory:'#0ebebb',x,h*(.259+.384*k),.07)
     sail.material.side=T.DoubleSide
     sail.rotation.y=.25
   }
   gem(hull,x-.39,h,0,.68,.186,.07,'#ff5058')
 }
 for(let i=0;i<7;i++)gem(hull,(i-3)*.515,-.482,-.19+1.06-.212*Math.abs(i-3),.113,.12,.127,c)
 gem(hull,3.421,.156,0,.533,.33,.24,c)
 batch(hull)
 return t=>{yard.rotation.y=-.372+.19*S(t*.469);yard.rotation.z=.051*S(t*1.27)
   for(const rotor of rotors)rotor.rotation.z=t*3.8}
}
export function omen(scene,s,quiet){
 const id=s.path?.at(-1)
 if(id==null)return ()=>{}
 const tint=seals[id].color,rand=rng(17*s.level+s.seed)
 const base=group(scene,4,4.9,4.7),object=group(base)
 const spin=[tree,clock,ship][id](object,tint,rand)
 const core=lightmap(base,0,-1,0,6.13,tint,.37)
 const deck=group(base)
 for(let i=0;i<2;i++)ring(deck,0,-2.06+.126*i,0,2.2+i*.46,.037,i?tint:ivory)
 for(let i=0;i<10;i++){
   const a=tau*i/10
   gem(deck,2.693*C(a),-1.948,2.693*S(a),.104,.22,.101,i%2?ivory:tint)
 }
 batch(deck)
 const streams=Array.from({length:70},()=>[rand(490)*.1-24,rand(80)*.1,rand(490)*.1-24,rand(628)*.01])
 const geom=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(3*streams.length),3)
 geom.setAttribute('position',pos)
 const lights=new T.Points(geom,new T.PointsMaterial({color:tint,size:.128,transparent:true,opacity:.85,depthWrite:false,blending:T.AdditiveBlending}))
 lights.frustumCulled=false
 scene.add(lights)
 return(t,state,[,z])=>{
   if(quiet)t=0
   const ft=t*.58
   const dy=z-base.position.z
   const scale=T.MathUtils.smoothstep(dy,2.9,11.3)
   base.visible=scale>.01
   if(base.visible){
     base.scale.setScalar(.961*scale)
     base.position.set((id===1?-1:1)*(4.26+(id===2?1.12*S(ft*.61):0)),4.86+.238*S(ft*2),4.7)
     deck.rotation.y=-ft*.68;spin(t)
     core.material.opacity=.41+.11*C(t*2)
   }
   if(quiet){lights.visible=false;return}
   for(let i=0;i<streams.length;i++){
    const [u,y,v,a]=streams[i]
    const d=id===2?ft*4:0
    const px=((u+25+d)%50)-25+.46*C(a+ft)
    pos.setXYZ(i,px,(y+ft*(id===0?.76:.38))%8,v+.66*S(a+ft))
   }
   pos.needsUpdate=true
 }
}
