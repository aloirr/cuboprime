import {panorama,floorLight} from './horizon.js'
import {tempest} from './tempest.js'
import {balcony} from './balcony.js'
import {tileTexture} from './paving.js'
import {T,group,box,tube,gem,disk,ring,shadow,lightmap,mesh,pi,S,C,tau,batch,sides,charm,gilt,ink,point} from './shape.js'
import {rng} from '../src/questions.js'
const palettes=[
 ['#fff2cb','#d3ae82','#286d78','#d93b36','#1686be','#f8ebba','#fff29c','#53e8be'],
 ['#ebe5ff','#a68db6','#354881','#872382','#ff8db0','#ffecb3','#fff492','#c08dff'],
 ['#ffebca','#d09a7c','#114e90','#f44c42','#46acf3','#fffae0','#ffd46a','#24eed5'],
 ['#acc3fa','#8595b8','#124167','#4164c1','#2656a5','#f3bdeb','#fff89c','#13fffc'],
 ['#fff0cd','#bb9b84','#253986','#2954ce','#358ce8','#ffeda7','#fffda6','#65fff1'],
 ['#eddaff','#b77f99','#582565','#7c4693','#6167e8','#ffba8e','#fff19f','#8bffff'],
 ['#533c79','#261c4a','#412964','#8e206a','#25153e','#955f91','#fb73ed','#e236ff'],
 ['#343b74','#1d1c4e','#283c69','#25478b','#101c50','#637cbe','#67bcff','#30ddff'],
 ['#455a6d','#18293c','#11293a','#066062','#132b3e','#70c3b2','#aef58e','#5bf6a0'],
 ['#3f2a4f','#201331','#2b1733','#641940','#1b1033','#944277','#fd8668','#ff3c75']
]
function floor(root,n,cols,r){
 const mat=new T.MeshPhongMaterial({map:tileTexture(n,cols,r),shininess:n>=7?42:27,specular:n>=7?0x5542ad:0x171215})
 // A tall phone can see farther behind the party than the end of the playable area.
 mat.map.repeat.y*=1.5;mat.map.offset.y-=1.86
 const q=mesh(root,new T.PlaneGeometry(16.7,48),mat,0,0,5.5)
 q.rotation.x=-pi/2;q.receiveShadow=true
 const floor=group(root)
 box(floor,0,-.38,5.5,17,.7,48,cols[1])
 const main=n>6?'#dfac84':'#ba722b'
 for(let i=0;i<4;i++)ring(floor,0,.009,-1,[3.95,4.15,6.21,6.46][i],i%2?.032:.056,main,72,false)
 for(let j=0;j<16;j++){
  const a=tau*j/16
  const s=group(floor,5.15*S(a),.018,-1+5.15*C(a));s.rotation.y=a
  gem(s,0,0,0,j%2?.15:.37,.016,j%2?.34:1.51,main,false)
  gem(s,0,.016,0,j%2?.09:.23,.016,j%2?.23:.92,cols[2],false)
 }
 for(let f of sides){
   for(let x of [6.8,7.06,8.05])box(floor,f*x,.017,5.5,.085,.019,48,main)
   for(let j=-10;j<21;j++)box(floor,7.534*f,.02,12.87-j*1.527,.355,.021,.355,cols[2]).rotation.y=.785
 }
 batch(floor,.1)
 floorLight(root,n,r)
 return mat
}
export function landscape(scene,n,seed,shadowOn){
 const c=palettes[n-1],rand=rng(seed+n*129)
 const inside=n>6
 scene.fog=new T.FogExp2(c[5],inside?.009:.010)
 const base=panorama(scene,n)
 scene.background=new T.Color(c[4])
 const sun=new T.DirectionalLight(n===4||inside?'#edf1ff':'#fff3de',inside?1.77:2.61)
 sun.position.set(-10,11,-4)
 if(shadowOn){
  sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
  Object.assign(sun.shadow.camera,{left:-12,right:12,bottom:-13,top:13,near:.1,far:42})
  sun.shadow.bias=-.00048;sun.shadow.normalBias=.047;sun.shadow.radius=2
 }
 const hemi=new T.HemisphereLight('#fffaff',inside?'#7771c8':'#e0c3e3',inside?.96:1.08)
 const rim=new T.DirectionalLight(inside?c[6]:'#fff3ce',1.04)
 rim.position.set(5,1,-7)
 const fill=new T.DirectionalLight(inside?'#9697ff':'#ded6ff',1.125);fill.position.set(5,3,4)
 scene.add(sun,hemi,rim,fill)
 const ground=floor(scene,n,c,rand)
 balcony(scene,n,c,rand)
 return {palette:c,climate:tempest(scene,n,{base,sun,rim,hemi,fill,ground})}
}
export function gate(root){
 const p=group(root,0,2.659,-4.861),geom=group(p)
 disk(geom,0,0,0,2.642,.242,gilt,false)
 disk(geom,0,0,.051,2.408,.129,'#7ffffc')
 for(let j=0;j<12;j++){
   const a=tau*j/12
   const detail=group(geom,S(a)*2.726,C(a)*2.726,0);detail.rotation.z=-a
   charm(detail,0,0,.128,j%3?.18:.429,'#6ffbea')
 }
 batch(geom)
 const swirl=group(p)
 for(let i=0;i<8;i++)disk(swirl,0,0,-.45-i*.024,i*.28+.3,.151,['#5453b9','#6456d0','#8264fe','#795ffc','#9586ff','#8fd2ff','#41f7ff','#56ebd5'][i],true)
 batch(swirl)
 const castle=group(p)
 for(let i=-2;i<=2;i++){
  const h=1.41-Math.abs(i)*.4
  tube(castle,i*.403,-.532,.092,.214,.268,h,ink,8)
  point(castle,i*.403,h*.5-.171,.093,.274,.73,ink,7)
  gem(castle,i*.403,-.345,.363,.041,.087,.021,'#ffc45c')
 }
 batch(castle)
 const aura=lightmap(p,0,0,.31,8.4,'#9084ff',.4)
 return t=>{geom.rotation.z=.136*S(t*.7);swirl.rotation.y=.068*C(t);aura.material.opacity=.48+.18*S(2.44*t)}
}
