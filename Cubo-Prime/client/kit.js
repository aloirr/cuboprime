import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
export {T}
export const pi=Math.PI, tau=pi*2
export const {sin:S,cos:C}=Math
export const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export function group(root,x=0,y=0,z=0){
 const obj=new T.Group()
 obj.position.set(x,y,z)
 if(root)root.add(obj)
 return obj
}
function aim(root,at,up=v(0,1,0)){
 root.quaternion.setFromUnitVectors(up,at.clone().normalize());return root
}
function canvasTex(paint,w=128,h=w){
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 paint(c.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
 return tex
}
const cached=new Map()
function keep(key,fn){
 if(!cached.has(key))cached.set(key,fn())
 return cached.get(key)
}
function sharedGeo(key,fn){
 return keep('geo:'+key,()=>{const g=fn();g.userData.shared=true;return g})
}
const cube=()=>sharedGeo('box',()=>new T.BoxGeometry())
const bead=()=>sharedGeo('bead',()=>new T.SphereGeometry(1,14,10))
const lum=()=>keep('glow',()=>canvasTex((c,w)=>{
 const f=c.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2)
 for(let [r,a] of [[0,1],[.08,.86],[.22,.46],[.45,.17],[.75,.045],[1,0]])f.addColorStop(r,'rgba(255,255,255,'+a+')')
 c.fillStyle=f;c.fillRect(0,0,w,w)
}))
const shade=()=>keep('shade',()=>canvasTex((c,w)=>{
 let f=c.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2)
 f.addColorStop(0,'#fff');f.addColorStop(.6,'#ffffffcc');f.addColorStop(1,'#ffffff00')
 c.fillStyle=f;c.fillRect(0,0,w,w)
}))
export function lightmap(root,x,y,z,r,col,alpha=.85){
 const obj=new T.Sprite(new T.SpriteMaterial({map:lum(),color:col,opacity:alpha,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}))
 obj.position.set(x,y,z);obj.scale.set(r,r,1);root.add(obj);return obj
}
export function shadow(root,x,y,z,w,d,opacity=.57){
 const obj=new T.Mesh(sharedGeo('shadow',()=>new T.PlaneGeometry()),new T.MeshBasicMaterial({map:shade(),color:'#0c0b2b',transparent:true,opacity,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}))
 obj.rotation.x=-pi/2;obj.position.set(x,y,z);obj.scale.set(w,d,1);root.add(obj);return obj
}
export function mesh(root,geo,col,x=0,y=0,z=0,lit=false){
 const mat=col?.isMaterial?col:lit?new T.MeshBasicMaterial({color:col}):new T.MeshPhongMaterial({color:col,shininess:23,specular:0x101420})
 const o=new T.Mesh(geo,mat)
 o.position.set(x,y,z);root.add(o)
 return o
}
export function box(root,x,y,z,w,h,d,col,b=0,lit=false){
 const geo=b?new RoundedBoxGeometry(w,h,d,1,Math.min(b,w/2,h/2,d/2)):cube()
 const o=mesh(root,geo,col,x,y,z,lit)
 if(!b)o.scale.set(w,h,d)
 return o
}
export function sphere(root,x,y,z,r,col,lit=false,ys=1,zs=1){
 const o=mesh(root,bead(),col,x,y,z,lit);o.scale.set(r,ys*r,zs*r);return o
}
export function rock(root,x,y,z,r,col,n=0,lit=false){
 const o=mesh(root,sharedGeo('rock'+n,()=>new T.DodecahedronGeometry(1,n)),col,x,y,z,lit)
 o.scale.setScalar(r);o.rotation.set(x*2,y*3,z*2);return o
}
export function tube(root,x,y,z,rt,rb,h,col,n=12,lit=false){
 const o=mesh(root,new T.CylinderGeometry(rt,rb,h,n),col,x,y,z,lit);return o
}
export function span(root,start,end,r,col,lit=false,n=8,rb=r){
 const [x,y,z]=start.clone().lerp(end,.5).toArray()
 return aim(tube(root,x,y,z,r,rb,start.distanceTo(end),col,n,lit),end.clone().sub(start))
}
export function ring(root,x,y,z,r,w,col,n=48,lit=true){
 const o=mesh(root,new T.TorusGeometry(r,w,6,n),col,x,y,z,lit)
 o.rotation.x=pi/2
 return o
}
export function point(root,x,y,z,r,h,col,lit=false,n=5){
 return tube(root,x,y,z,0,r,h,col,n,lit)
}
// Combine solid, immobile parts and bake tint and ambient occlusion into vertices.
export function batch(root,ao=0){
 const arr=[[],[]]
 root.updateWorldMatrix(true,true)
 const inv=root.matrixWorld.clone().invert()
 root.traverse(o=>{
  if(!o.isMesh||o.material.transparent||o.material.map||o.material.isShaderMaterial||o.userData.dynamic)return
  arr[o.material.isMeshBasicMaterial?1:0].push(o)
 })
 arr.forEach((set,bright)=>{
  if(!set.length)return
  const count=set.reduce((a,x)=>a+(x.geometry.index?.count||x.geometry.attributes.position.count),0)
  const pos=new Float32Array(count*3),normal=new Float32Array(count*3),colors=new Float32Array(count*3)
  let off=0
  const pt=v(),nr=v()
  for(let o of set){
   let ge=o.geometry,at=ge.attributes
   let tx=inv.clone().multiply(o.matrixWorld),nx=new T.Matrix3().getNormalMatrix(tx)
   let col=o.material.color
   const a=at.position,n=at.normal,idx=ge.index
   const nverts=idx?idx.count:a.count
   for(let j=0;j<nverts;j++){
    let i=idx?idx.getX(j):j
    pt.fromBufferAttribute(a,i).applyMatrix4(tx).toArray(pos,off)
    nr.fromBufferAttribute(n,i).applyNormalMatrix(nx).toArray(normal,off)
    let shade=!bright&&ao?1-ao*Math.max(0,Math.min(1,.48-a.getY(i))):1
    if(at.color){
     colors[off]=col.r*at.color.getX(i)*shade;colors[off+1]=col.g*at.color.getY(i)*shade;colors[off+2]=col.b*at.color.getZ(i)*shade
    }else{colors[off]=col.r*shade;colors[off+1]=col.g*shade;colors[off+2]=col.b*shade}
    off+=3
   }
   o.removeFromParent()
   if(!ge.userData.shared)ge.dispose()
   o.material.dispose()
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(pos,3))
  geo.setAttribute('normal',new T.BufferAttribute(normal,3))
  geo.setAttribute('color',new T.BufferAttribute(colors,3))
  const mat=bright?new T.MeshBasicMaterial({vertexColors:true}):new T.MeshPhongMaterial({vertexColors:true,shininess:19,specular:0x0d1222})
  const merged=new T.Mesh(geo,mat);merged.castShadow=!bright;merged.receiveShadow=!bright
  root.add(merged)
 })
 return root
}
export function clean(root){
 root.traverse(o=>{
  if(o.geometry&&!o.geometry.userData.shared&&!o.isSprite)o.geometry.dispose()
  if(o.material){
   if(o.material.map?.userData.disposable)o.material.map.dispose()
   o.material.dispose()
  }
 })
 root.clear()
}
export function dust(root,seed,n,col,sx=26,sz=24,sy=9){
 const pts=[],arr=[]
 for(let i=0;i<n;i++){
  let p=v((seed(100)-50)*sx/100,seed(100)*sy/100-3,(seed(100)-50)*sz/100)
  pts.push(p);arr.push(seed(300)*.1)
 }
 const geom=new T.BufferGeometry().setFromPoints(pts)
 const o=new T.Points(geom,new T.PointsMaterial({size:.21,color:col,map:lum(),depthWrite:false,blending:T.AdditiveBlending,transparent:true}))
 root.add(o)
 return t=>{
  let a=geom.attributes.position
  for(let i=0;i<n;i++){
   let u=pts[i]
   a.setXYZ(i,u.x+.6*S(t+arr[i]),u.y+S(t*.72+arr[i]*2)*1.26,u.z+.29*C(t*.4+arr[i]))
  }
  a.needsUpdate=true
 }
}
export {canvasTex}
