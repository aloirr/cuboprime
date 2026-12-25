import {T,v,group,mesh,span,ring,sphere,box,tube,pi,tau,S,C,batch,point} from './kit.js'
export * from './kit.js'
export const gilt='#f4ad36',lightGold='#ffe092',night='#171532',ink='#110e21',chrome='#d8e8ff'
export function egg(p,x,y,z,w,h,d,col,glow=false){
 return sphere(p,x,y,z,w,col,glow,h/w,d/w)
}
export function gem(p,x,y,z,w,h,d,c,glow=true){
 const ob=mesh(p,new T.OctahedronGeometry(1),c,x,y,z,glow)
 ob.scale.set(w,h,d);return ob
}
export function taper(p,a,b,d,thick,end,col,glow=false,n=5,sides=7){
 const curve=new T.QuadraticBezierCurve3(v(...a),v(...b),v(...d))
 const geo=new T.TubeGeometry(curve,n,1,sides,false)
 const pos=geo.getAttribute('position'),nr=geo.getAttribute('normal')
 const pt=v(),normal=v()
 for(let j=0;j<=n;j++){
  const m=j/n
  curve.getPointAt(m,pt)
  const radius=(thick*(1-m)+end*m)*(1+.22*Math.sin(m*pi))
  for(let i=0;i<=sides;i++){
   const k=j*(sides+1)+i
   normal.fromBufferAttribute(nr,k).multiplyScalar(radius).add(pt)
   pos.setXYZ(k,normal.x,normal.y,normal.z)
  }
 }
 geo.computeVertexNormals()
 return mesh(p,geo,col,0,0,0,glow)
}
export const beam=(p,a,b,w,c,glow=false,rad=w)=>span(p,v(...a),v(...b),rad,c,glow,8,w)
export function charm(p,x,y,z,r,color) {
 gem(p,x,y,z,r,r*1.35,r*.54,gilt,false)
 gem(p,x,y,z+.02,r*.72,r*.98,r*.54,color)
}
export const disk=(p,x,y,z,r,w,col,bright=true)=>{let o=ring(p,x,y,z,r,w,col,32,bright);o.rotation.x=0;return o}
export function polygon(p,vertices,thick,material,z=0,lum=false){
 const shape=new T.Shape(vertices.map(([a,b])=>new T.Vector2(a,b)))
 const g=new T.ExtrudeGeometry(shape,{depth:thick,bevelEnabled:false})
 return mesh(p,g,material,0,0,z-thick/2,lum)
}
export function lathe(p,x,y,z,pts,c,n=16,lit=false){
 const geo=new T.LatheGeometry(pts.map(([r,h])=>new T.Vector2(r,h)),n)
 const o=mesh(p,geo,c,x,y,z,lit);return o
}
export function king(p,x,y,z,k=.055){
 const obj=group(p,x,y,z);obj.scale.setScalar(k)
 polygon(obj,[[-1.5,-2.8],[1.5,-2.8],[1.4,-2.25],[.68,-1.9],[.37,.22],[1.08,.56],[1.4,1.65],[.65,1.42],[0,1.85],[-.65,1.42],[-1.4,1.65],[-1.08,.56],[-.37,.22],[-.68,-1.9],[-1.4,-2.25]],.24,lightGold,0,true)
 box(obj,0,2,0,.44,1.97,.25,lightGold,0,true)
 box(obj,0,2.38,0,1.62,.41,.25,lightGold,0,true)
}
export const sides=[-1,1]
export function equip(root,hero,up) {
 const obj=group(root)
 if(hero===2){
   for(const f of sides){
     taper(obj,[0,0,0],[.65,.4*f,0],[.04,1.03*f,0],.084,.01,up?lightGold:'#ce4728')
     taper(obj,[.03,0,.048],[.65,.4*f,.048],[.04,1.03*f,.048],.033,.006,up?'#fff399':'#ffd05b',true)
     beam(obj,[.04,1.03*f,0],[-.24,0,0],.01,'#ffeb95',true)
     gem(obj,.28,.55*f,0,.09,.16,.08,gilt,false)
     for(let k=0;k<4;k++){
      const y=.23+k*.129
      taper(obj,[.24,y*f,-.021],[.48,(y+.099)*f,-.089],[.514-.066*k,(y+.364)*f,-.017],.069,.004,k%2?gilt:lightGold)
     }
     taper(obj,[.021,1.04*f,0],[-.113,1.196*f,0],[-.275,1.197*f,0],.051,.001,'#ffb12b',true)
   }
   charm(obj,.05,0,.03,.14,up?'#fffec8':'#ff880c')
   {disk(obj,.04,0,0,.19,.016,'#fff298');for(let i=0;i<8;i++)gem(obj,.04+.19*C(i*pi/4),.19*S(i*pi/4),0,.035,.072,.03,lightGold).rotation.z=i*pi/4}
  }else{
   const big=hero===1,nerd=hero===3,h=big?2.3:nerd?2.04:1.9,b=big?.34:nerd?.21:.165
   const edgeGlow=big?'#43ffd3':nerd?'#d8a4ff':'#46efff'
   const blade=[[0,h],[b,h-.42],[b,.65],[b*.65,.49],[b*.89,.38],[-b*.89,.38],[-b*.65,.49],[-b,.65],[-b,h-.42]]
   polygon(obj,blade,.10,up?lightGold:chrome)
   const center=blade.map(([a,d])=>[a*.78,(d-.38)*.92+.38])
   polygon(obj,center,.13,big?'#14172d':nerd?'#371b70':'#1a3883')
   if(nerd)mesh(obj,new T.IcosahedronGeometry(.145,0),'#d49eff',0,.48,0,true)
   for(const f of sides){
    const z=f*.077
    if(big){
     const pt=[[0,.48,z],[-.065,.81,z],[.08,1.2,z],[-.01,1.33,z],[.015,1.92,z]]
     for(let i=1;i<pt.length;i++)beam(obj,pt[i-1],pt[i],.012,'#67ff9c',true)
     for(let s of sides){
       taper(obj,[.18*s,.38,z],[.042*s,.947,z],[.201*s,1.465,z],.035,.002,'#417660')
       gem(obj,.117*s,1.214,z,.027,.312,.025,up?'#aaffdf':'#328977')
       taper(obj,[0,.49,z],[.31*s,.411,z],[.263*s,.854,z],.057,.002,gilt)
     }
     gem(obj,0,.48,z,.24,.31,.07,gilt,false)
     disk(obj,0,.46,z+.06*f,.145,.025,'#68ffac')
     egg(obj,0,.46,z+.06*f,.145,.145,.029,ink)
    }else if(nerd){
     const pt=[[0,.64,z],[-.07,.98,z],[.07,1.32,z],[0,1.72,z]]
     for(let i=1;i<pt.length;i++)beam(obj,pt[i-1],pt[i],.013,'#74f8eb',true)
     disk(obj,0,.48,z+.05*f,.15,.022,lightGold)
    }else{
     const decal=group(obj,0,.94,z)
     if(f<0)decal.rotation.y=pi
     king(decal,0,0,0,.074)
     gem(obj,0,1.43,z,.034,.21,.011,'#7cfaff')
    }
    taper(obj,[0,.4,0],[f*.45,.56,0],[f*(big?.54:.42),.24,0],.09,.01,gilt)
    if(up)gem(obj,f*.3,.4,0,.08,.15,.06,big?'#65ffc5':nerd?'#e2b8ff':'#57caff')
   }
   for(let d of sides){
     for(let f of sides){
       const z=f*.112
       taper(obj,[.092*d,.413,z],[.375*d,.71,z],[.617*d,.443,z],.068,.002,lightGold)
       taper(obj,[.121*d,.374,z],[.399*d,.23,z],[.498*d,.051,z],.043,.002,gilt)
       gem(obj,d*.297,.421,z,.056,.111,.037,big?'#61ffc3':nerd?'#d8a4ff':'#78f1ff')
     }
   }
   tube(obj,0,.04,0,.061,.061,.7,night,8)
   for(let i=0;i<4;i++)tube(obj,0,-.25+i*.171,0,.069,.069,.027,gilt,8)
   gem(obj,0,-.34,0,.09,.14,.09,gilt,false)
   for(const side of sides)beam(obj,[side*b,.6,.05],[side*b,h-.42,.05],.015,edgeGlow,true)
 }
 return batch(obj)
}
