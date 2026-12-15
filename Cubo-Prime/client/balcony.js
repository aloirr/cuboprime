import {T,group,mesh,box,tube,beam,ring,taper,lathe,sides,pi,lightmap,gilt,ink,gem,batch,tau,C,S} from './shape.js'
// Flowers and greenery share a single vertex buffer.
function planting(root,n,r){
 const points=[],hues=[]
 const add=(a,b,c,color,shade=1)=>{
  points.push(...a,...b,...c)
  const k=new T.Color(color).multiplyScalar(shade)
  hues.push(k.r*.57,k.g*.57,k.b*.57,k.r,k.g,k.b,k.r,k.g,k.b)
 }
 const petal=(x,y,z,s,theta,col,height)=>{
    const dx=s*C(theta),dz=s*S(theta),rise=height*s
    const o=[x,y,z],l=[x+.61*dx-.365*dz,y+rise*.5+.046,z+.61*dz+.365*dx],r=[x+.61*dx+.365*dz,y+rise*.44,z+.61*dz-.365*dx]
    const tip=[x+dx,y+rise,z+dz]
    add(o,l,r,col,.81);add(l,r,tip,col,1.11)
 }
 const leaves=['#174c35','#386e24','#80ad35','#527324','#689920','#aaca3d']
 const blood=['#f45a67','#ee2053','#f48ddb','#f38eb0','#ffd64d','#ffaac9','#ffeceb','#e8449e','#dc4169']
 for(const f of sides)for(let j=0;j<10;j++){
  const z0=11.38-j*3.1,x0=f*7.965
  if(n===3||n===4||j%3===1)continue
  for(let i=0;i<116;i++){
    const x=x0+(r(97)-48)*.007,y=1.10+r(90)*.005,z=z0+(r(200)-104)*.011
    petal(x,y,z,.18+r(200)*.001,r(400)*.1,leaves[r(leaves.length)],r(220)/100-1.5)
    if(i%4)continue
    const c=blood[r(blood.length)],py=y+.17
    const s=.075+r(95)*.001
    for(let a=0;a<6;a++)petal(x,py,z,s,a*tau/6,c,.57)
    petal(x,py+.044,z,s*.43,0,'#ffcf00',.35)
   }
 }
 if(!points.length)return
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('color',new T.Float32BufferAttribute(hues,3))
 g.computeVertexNormals()
 const item=mesh(root,g,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}))
 item.castShadow=true
}
export function balcony(root,n,p,r){
 const dark=n>6,sea=n===3||n===4
 const base=dark?'#282344':sea?'#794333':n>4?'#b3bddc':'#ebc19b'
 const accent=dark?'#a45e47':sea?'#ce8b51':'#c2792a'
 const row=group(root)
 for(let f of sides){
  const x=f*8
  for(let h of [.118,.975]){
   if(!sea)box(row,x,h,-2.5,.43,.12,32,base)
   if(!sea)box(row,x,h-.082,-2.5,.438,.05,32,accent)
  }
  for(let j=0;j<=10;j++){
   const z=12.982-j*3.1
   if(!sea&&j<10)for(let k=1;k<=4;k++){
    const zz=z-k*.62
    const spindle=group(row,x,0,zz)
    lathe(spindle,0,0,0,[[.158,.14],[.105,.29],[.146,.4],[.136,.48],[.069,.65],[.077,.798],[.155,.91]],base,7)
    tube(spindle,0,.48,0,.141,.15,.034,accent,7)
   }
   if(sea&&j<10){
    taper(row,[x,1.27,z],[x,.31,z-1.55],[x,1.27,z-3.1],.041,.043,accent)
    taper(row,[x,.86,z],[x,.02,z-1.55],[x,.86,z-3.1],.038,.042,ink)
   }
   const pylon=group(row,x,0,z)
   box(pylon,0,.605,0,.548,1.23,.55,base,.044)
   for(let y of [.106,.26,1.09,1.238]){
    box(pylon,0,y,0,.697,.119,.703,y===1.09||y===.26?accent:base,.024)
   }
   gem(pylon,-f*.288,.638,0,.06,.3,.143,accent,false)
   gem(pylon,-f*.309,.639,0,.05,.205,.096,p[7])
   if(j%2===0||dark){
    const lamp=group(pylon,0,1.31,0)
    const flare=dark?p[6]:'#fff797'
    tube(lamp,0,.136,0,.061,.193,.314,accent,8)
    tube(lamp,0,.312,0,.194,.088,.089,gilt,8)
    tube(lamp,0,.489,0,.248,.128,.294,'#44223e',8)
    tube(lamp,0,.65,0,.272,.265,.084,accent,8)
    tube(lamp,0,1.024,0,.321,.22,.681,flare,6,true)
    for(let a=0;a<6;a++){
     const b=a*pi/3
     beam(lamp,[.226*S(b),.652,.226*C(b)],[.339*S(b),1.38,.339*C(b)],.025,'#3c182d')
    }
    for(let k of [1.38,1.489])tube(lamp,0,k,0,.384,.407,.073,k>1.4?gilt:ink,6)
    tube(lamp,0,1.686,0,.081,.431,.44,'#573348',6)
    gem(lamp,0,1.986,0,.106,.252,.116,gilt,false)
    lightmap(root,x,2.294,z,3,flare,.62)
   }
   if(!dark&&!sea&&j<10&&j%3!==1){
    box(row,x,1.056,z-1.56,.61,.212,1.94,'#c77c51')
    box(row,x,1.17,z-1.56,.637,.072,2.02,accent)
   }
  }
 }
 batch(row,.157)
 if(!dark)planting(root,n,r)
}
