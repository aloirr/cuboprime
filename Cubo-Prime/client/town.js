import {T,v,group,box,egg,tube,lathe,charm,gem,ring,beam,disk,lightmap,shadow,point,rock,taper,pi,tau,C,S,batch,mesh,ink,lightGold,gilt,sides,canvasTex} from './shape.js'
import {tileTexture} from './paving.js'
import {panorama} from './horizon.js'
import {textTag,locals} from './visitors.js'
import {terrainOf,encounter} from '../src/saga.js'
import {omen} from './omens.js'
import {trailObjects} from './relics.js'
import {town,designFor,pigments,shadeTrees,landmarks,lightColors} from '../src/cities.js'
import {rng} from '../src/questions.js'

const ivory='#fce8be',wood='#743939',jade='#116865',water='#38c8d9',stone='#e2c4aa',blue='#224c89'
const paper=['#ff365b','#ffac24','#53f5f2','#ff63d4','#fff4b2']
const roof=['#e36438','#136894','#392562'],trim=['#ad4528','#2e769e','#ac4297']
function street(scene,city,rand){
 const night=city===3
 const tex=tileTexture([1,5,7][city-1],['#b08795','#4b3679','#383268'],rand)
 tex.repeat.set(5.3,7.17)
 const plane=mesh(scene,new T.PlaneGeometry(52,70),new T.MeshPhongMaterial({map:tex,color:['#faf2ec','#ffdaac','#a8b1ff'][city-1],specular:0x161321,shininess:33}),0,0,5.9)
 plane.rotation.x=-pi/2;plane.receiveShadow=true
 const paving=group(scene)
 const accent=night?'#ba93ce':city===2?'#6986a2':'#ad5c38',sand=night?'#a7658a':'#ffda99'
 for(const f of sides){
   for(const x of [3.42,3.68,21.77,22.19]){
    box(paving,f*x,.01,-1,.067,.015,53,accent)
   }
   for(let j=0;j<35;j++){
    const z=23.45-j*1.369
    box(paving,f*3.55,.021,z,.216,.018,.216,sand).rotation.y=pi/4
   }
   for(const x of [8.2,8.44,19.12]){
    box(paving,0,.014,f*x,49,.015,.081,accent)
   }
 }
 const {pos:[mx,mz],size}=landmarks[city-1]
 const r=city===3?7.62:size+1.45,cz=city===3?.5:mz
 for(let i=0;i<4;i++)ring(paving,0,.028,cz,r+.27*i,i%2?.035:.062,i%2?accent:sand,72,false)
 for(let j=0;j<24;j++){
   const a=j*pi/12
   const icon=group(paving,S(a)*(r+.41),.037,cz+C(a)*(r+.41))
   icon.rotation.y=a
   gem(icon,0,0,0,j%3?.129:.27,.014,j%3?.237:.71,accent,false)
   gem(icon,0,.013,0,.086,.014,j%3?.149:.58,lightGold,false)
 }
 for(const f of sides)for(let j=0;j<8;j++){
   const x=24.03*f,z=21-j*6
   box(paving,x,.147,z,1.1,.284,6.1,stone)
   box(paving,x,.37,z,.93,.196,5.93,trim[city-1])
   for(let k=0;k<11;k++){
     const obj=rock(paving,x,.667+.01*rand(22),z-2.66+.53*k,.421+rand(14)*.01,night?'#244577':k%2?'#388759':'#609637')
     obj.scale.y*=1.14
     if(k%2)rock(paving,x-.26*f,1.05,z-2.66+.53*k,.244,paper[rand(5)],0,night)
   }
 }
 batch(paving)
}
// A shopfront is built once per city palette and repeated only at the edge of the walkable streets.
function house(city,k){
 const body=group(null),c=city-1,night=c===2
 const h=5.5+1.45*k,color=night?['#392e7e','#703f92','#352356'][k]:['#f7d78b','#f7aa79','#fff0d8'][k]
 box(body,0,h/2,0,6.9,h,5,color)
 for(let a of [0,3.38,h]){
   box(body,0,a,0,7.12,.219,5.24,wood)
   box(body,0,a+.158,0,7.09,.119,5.23,gilt)
 }
 const top=group(body,0,h,0)
 for(const f of sides){
  box(top,0,1.267,f*1.471,7.58,.27,4.075,k===2?trim[c]:roof[c]).rotation.x=f*.676
  box(top,0,.063,f*3.02,7.66,.23,.27,gilt)
  for(let j=0;j<10;j++)
    beam(top,[3.35-j*.75,.181,f*3.056],[3.35-j*.75,2.61,0],.086,k===1?trim[c]:roof[c])
 }
 tube(top,1.79,2.56,-.57,.508,.602,1.989,wood,8)
 point(top,1.79,4.047,-.57,.897,1.116,roof[c],false,8)
 for(let x of [-3.23,-1.05,1.05,3.23])box(body,x,h*.5,2.55,.178,h,.175,wood)
 for(let j=0;j<=k+1;j++)for(let x of [-2.16,0,2.16]){
   const y=j===0?1.62:4.52+(j-1)*1.531
   if(y+.61>h)continue
   box(body,x,y,2.562,1.393,j?1.34:2.35,.137,wood)
   box(body,x,y,2.651,1.167,j?1.12:2.11,.096,j===0&&x===0?trim[c]:night?'#ffb654':'#478fa9',0,night)
   box(body,x,y,2.717,.081,j?1.12:2.11,.064,wood)
   box(body,x,y+.144,2.732,1.19,.09,.051,wood)
   box(body,x,y-(j?.707:1.181),2.758,1.53,.11,.375,ivory)
 }
 return batch(body,.091)
}
function edge(scene,city){
 const groupHouse=[0,1,2].map(k=>house(city,k))
 for(const f of sides)for(let j=0;j<8;j++){
  const home=groupHouse[(j+(f===1?2:0))%3].clone()
  home.position.set(28.9*f,0,22-7.1*j);home.rotation.y=-f*pi/2
  scene.add(home)
 }
 const end=group(scene)
 for(const f of sides){
  for(let j=0;j<3;j++){
   const home=groupHouse[(j+1)%3].clone()
   home.position.set((12+j*7.22)*f,0,-31.3)
   scene.add(home)
  }
  const tower=group(end,7.73*f,0,-27.43),paint=roof[city-1]
  tube(tower,0,3.598,0,1.255,1.59,7.45,ivory,10)
  for(let u of [.39,4.52,6.94,7.37])tube(tower,0,u,0,1.68,1.677,.225,gilt,10)
  for(let a=0;a<tau;a+=tau/10){
   const panel=group(tower,S(a)*1.347,5.777,C(a)*1.347);panel.rotation.y=a
   box(panel,0,0,0,.585,1.424,.139,blue)
   box(panel,0,0,.083,.247,1.104,.067,'#ffc25b',0,true)
  }
  point(tower,0,9.33,0,2.01,4.23,paint,false,10)
  tube(tower,0,11.7,0,.047,.097,1.987,gilt)
  gem(tower,0,12.856,0,.251,.49,.251,lightGold)
  for(let j=0;j<5;j++){
    const x=f*(1.36*j+1.116)
    box(end,x,.541,-27.3,.18,1.21,.18,wood)
    box(end,x,1.096,-27.3,1.52,.179,.414,gilt)
  }
 }
 batch(end)
}
function lantern(root,x,y,z,i,glow=false){
 const p=group(root,x,y,z)
 egg(p,0,0,0,.253,.334,.253,paper[i%5],true)
 for(const f of sides)tube(p,0,.303*f,0,.129,.145,.091,wood,7)
 box(p,0,-.45,0,.064,.26,.066,gilt)
 if(glow)lightmap(p,0,0,.06,1.785,paper[i%5],.84)
}
function garland(root,city,z,y,r){
 const bundle=group(root,0,0,z),night=city===3
 for(const d of sides){
   const x=d*22.45
   tube(bundle,x,y*.5,0,.071,.127,y,wood,8)
   for(let a of [.64,y-.035])tube(bundle,x,a,0,.185,.185,.214,gilt,8)
   gem(bundle,x,y+.45,0,.179,.427,.179,'#fff8bd')
 }
 let prev
 for(let k=0;k<=46;k++){
   const x=(k-23)*22.45/23,dy=y-1.647*Math.abs(S(k*pi/23))
   const pos=[x,dy,0]
   if(prev)beam(bundle,prev,pos,.029,'#613250')
   prev=pos
   if(k%23===0)continue
   if(night&&k%2||!night&&k%5===0)lantern(bundle,x,dy-.339,0,k,night&&k%7===0)
   else{
     const sign=group(bundle,x,dy-.312,0)
     sign.rotation.z=.127*C(k)
     point(sign,0,0,0,.461,.737,night?paper[r(5)]:[roof[city-1],ivory,'#da3747','#f6a326',jade][r(5)],night,3).rotation.z=pi
     if(k%3===1)gem(sign,0,.077,.265,.091,.169,.019,lightGold)
   }
 }
 return batch(bundle)
}
function tree(root,x,z,city,rand){
 const canopy=group(root,x,0,z),p=group(canopy)
 tube(p,0,.27,0,1.135,1.267,.54,stone,10)
 tube(p,0,.534,0,1.17,1.177,.128,trim[city-1],10)
 tube(p,0,2.111,0,.197,.448,3.565,wood,7)
 const leaves=[['#588349','#9bad38','#eac03c','#92ad35'],['#31717d','#408f89','#70b783','#9dcd5b'],['#7342b6','#d7449c','#ff84bf','#d969c9']][city-1]
 for(let a=0;a<6;a++){
   const u=S(a*pi/3),v=C(a*pi/3)
   beam(p,[0,2.34,0],[u*1.25,3.846,v*1.25],.095,wood,false,.189)
   rock(p,u*.816,.774,v*.816,.442,leaves[0])
   rock(p,u*.911,1.042,v*.911,.16,paper[rand(5)])
   if(city===3)lantern(p,u*1.49,3.15,v*1.49,a)
 }
 for(let j=0;j<26;j++){
  const a=j*2.391,o=.01*rand(211),h=4.561+.01*rand(136)-o*.537
  const q=rock(p,o*S(a),h,o*C(a),.706+.009*rand(76),leaves[Math.min(3,Math.max(0,Math.floor(h-3.218)+rand(2)))],j%3===0?1:0)
  q.scale.y*=.811
 }
 batch(p,.145)
 shadow(canopy,0,.046,0,5.36,4.81,.41)
 return canopy
}
function clockBell(root){
 const p=group(root,0,0,1),tower=group(p)
 for(let h of [0,.257,.497])tube(tower,0,h,0,2.247-h,2.392-h,.298,stone,12)
 for(let f of sides){
   tube(tower,f*1.212,2.45,0,.203,.342,3.98,wood,10)
   for(let y of [1,3.86,4.367])tube(tower,f*1.212,y,0,.329,.337,.19,gilt)
 }
 box(tower,0,4.39,0,3.845,.24,1.064,wood)
 point(tower,0,5.393,0,2.36,1.97,jade,false,8)
 for(const h of [4.516,4.789,5.253])ring(tower,0,h,0,(6.399-h)*1.153,.103,gilt,8,false)
 gem(tower,0,6.638,0,.332,.677,.332,'#f6d04d')
 const bell=group(p,0,4.345,0)
 lathe(bell,0,-2,0,[[.873,0],[.91,.117],[.645,.44],[.471,1.31],[.37,1.52],[.117,1.62],[.095,2]],gilt)
 for(let h of [-1.876,-1.438,-.763])ring(bell,0,h,0,-h*.307+.231,.066,lightGold)
 egg(bell,0,-2.105,0,.235,.271,.235,'#643c34')
 batch(bell);batch(tower)
 shadow(p,0,.049,0,5.94,4.79,.52)
 return {p,bell}
}

function stall(root,a,rand){
 const [x,z]=a.pos,coat=pigments[a.color],p=group(root,x,0,z-2.16)
 const stand=group(p)
 // Small carpets, brass corners, striped scalloped valance and four kinds of stock.
 box(stand,0,.041,1.99,4.71,.037,2.846,coat)
 for(const f of sides){
   box(stand,f*2.172,.063,1.99,.082,.012,2.677,ivory)
   box(stand,0,.063,1.99+f*1.19,4.29,.014,.076,ivory)
   for(let j=0;j<7;j++)gem(stand,f*1.877,.071,1.1+.287*j,.112,.009,.086,gilt)
 }
 for(let j=-5;j<=5;j++){
   box(stand,j*.379,.588,0,.38,1.029,1.665,j%2?wood:'#96472a')
   const col=j%2?ivory:coat
   for(const f of sides){
    const roofPanel=box(stand,j*.421,3.774,f*.828,.43,.126,2.026,col)
    roofPanel.rotation.x=f*.601
   }
   box(stand,j*.421,3.087,1.68,.419,.412,.088,col)
   egg(stand,j*.421,2.912,1.68,.209,.19,.066,col)
   for(let k=0;k<3;k++){
    const v=k*.46-.467,h=1.439+rand(5)*.024
    const x=j*.342
    if(a.item===0){
      if(k===0)tube(stand,x,h-.113,.021,.176,.135,.35,'#85413b',7)
      const y=h+.168+rand(25)*.009
      beam(stand,[x,h,.021],[x,y,v],.028,'#3c955b')
      const bud=group(stand,x,y,v),tint=['#ffeeb4','#ff7788','#ed3d63','#e671ef'][rand(4)]
      for(let l=0;l<5;l++)rock(bud,.105*S(l*tau/5),.092*C(l*tau/5),0,.086,tint)
      rock(bud,0,0,.08,.093,'#fcab0d')
    }else if(a.item===1){
      rock(stand,x,h,v,.196,['#ffc228','#dc3317','#9cbd21','#f78518'][rand(4)],1)
      gem(stand,x+.041,h+.198,v,.058,.097,.056,'#437f27',false).rotation.z=-.672
    }else if(a.item===2){
      egg(stand,x,h,v,.175,.186,.354,k%2?'#d37a22':'#f9b945')
      for(let l=-1;l<=1;l++)beam(stand,[x-.049,h+.144,v+.11*l],[x+.057,h+.177,v+.11*l+.044],.022,ivory)
    }else if(j%2===0&&k<2){
      const y=h+(1-k)*.636,Z=v+.329
      disk(stand,x,y,Z,.287,.049,gilt,false)
      tube(stand,x,y,Z,.275,.275,.106,'#fff8db',12).rotation.x=pi*.5
      for(const f of sides)beam(stand,[x,y,Z+.063],[x+.13*f,y+(f>0?.088:.166),Z+.063],.019,ink)
      gem(stand,x,y+.337,Z,.057,.047,.08,lightGold)
    }
   }
 }
 box(stand,0,4.348,0,4.873,.127,.182,wood)
 for(const f of sides){
  tube(stand,2.058*f,1.6,.856,.088,.127,3.223,wood,10)
  tube(stand,2.058*f,1.6,-.856,.088,.127,3.223,wood,10)
  for(let j of [.19,1.156])box(stand,0,j,f*.814,4.417,.147,.239,gilt)
  lantern(stand,1.691*f,2.423,1.627,a.color)
 }
 box(stand,0,1.157,0,4.21,.162,1.67,'#99603f')
 box(stand,0,.657,.85,2.97,.873,.051,coat)
 for(let j=-2;j<=2;j++)charm(stand,j*.461,.687,.911,.142,lightGold)
 batch(stand,.114)
 shadow(p,0,.032,0,6.695,5.52,.67)
 return p
}
function fountain(root){
 const body=group(root),basin=group(body)
 for(const [y,r,h,c] of [[.122,3.46,.251,stone],[.327,3.29,.214,blue],[.543,3.31,.273,ivory],[.739,3.374,.154,gilt],[.841,3.26,.054,water]]){
  tube(basin,0,y,0,r,r,h,c,30)
 }
 lathe(basin,0,0,0,[[1.86,.829],[1.44,1.06],[.531,1.65],[.543,2.031],[1.764,2.566],[1.772,2.687]],ivory)
 tube(basin,0,2.7,0,1.792,1.791,.088,gilt,28)
 tube(basin,0,2.768,0,1.73,1.73,.061,water,28)
 for(let j=0;j<12;j++){
   const p=group(basin)
   p.rotation.y=j*pi/6
   gem(p,0,.543,3.342,.135,.189,.113,'#0abece')
   taper(p,[0,2.75,1.2],[0,3.627,2.675],[0,.851,2.764],.085,.056,'#65f5ff',true,9,5)
   taper(p,[0,3.12,.23],[0,4.597,1.363],[0,2.773,1.512],.092,.057,'#b1ffff',true,10,5)
   egg(p,0,.902,2.764,.232,.102,.243,'#b1f0ff',true)
 }
 const top=group(body,0,4.38,0)
 gem(top,0,0,0,.525,.792,.525,'#16c4e7',false)
 disk(top,0,0,0,.843,.061,gilt,false)
 lightmap(top,0,0,.24,4.13,'#72ffff',.618)
 shadow(body,0,.047,0,8.81,8.37,.37)
 batch(top);batch(basin)
 const sprays=new T.BufferGeometry(),attr=new T.BufferAttribute(new Float32Array(12*13*3),3)
 sprays.setAttribute('position',attr)
 const drops=new T.Points(sprays,new T.PointsMaterial({color:0xd7ffff,size:.096,transparent:true,opacity:.926}))
 drops.frustumCulled=false;body.add(drops)
 return {p:body,run(t){
  top.rotation.y=.85*t;top.position.y=4.32+.213*S(2*t)
  for(let j=0;j<attr.count;j++){
    const n=(t*1.066+j/13)%1,angle=Math.floor(j/13)*pi/6+.026*S(j*19+t)
    const r=1.669+1.178*n
    attr.setXYZ(j,r*S(angle),2.77+1.47*n-3.433*n*n+.102*S(t+j*8),r*C(angle))
  }
  attr.needsUpdate=true
 }}
}
function element(root,p){
 const [x,z]=p.pos,fire=p.kind==='light',hue=fire?lightColors[p.color]:['#bcfbff','#6ba7ff','#fff2c1'][p.index]
 const mound=group(root,x,0,z-(fire?1.06:1.36)),base=group(mound)
 if(fire){
   for(let y of [.236,.624])tube(base,0,y,0,.721-y*.333,1-y*.343,.43,y<.6?'#541f84':gilt,8)
   tube(base,0,1.494,0,.21,.291,1.48,blue,10)
   disk(base,0,2.28,0,.72,.085,gilt,false)
   disk(base,0,2.28,0,.867,.036,hue)
 }else{
   tube(base,0,.237,0,1.267,1.443,.492,stone,12)
   tube(base,0,.523,0,1.331,1.344,.137,gilt,16)
   tube(base,0,.62,0,1.257,1.187,.109,water,18)
   for(let j=0;j<6;j++){
    const x=S(j*pi/3),z=C(j*pi/3)
    if(p.index===0)gem(base,x*.773,1.26,z*.773,.368,.822,.321,hue,false)
    if(p.index===1)taper(base,[0,.676,0],[x*.672,2.889,z*.672],[x,.682,z],.061,.034,hue,true)
    if(p.index===2)egg(base,x*.471,1.48+.272*S(j*4),z*.471,.571,.455,.54,hue,false)
   }
 }
 batch(base)
 const top=group(mound,0,2.278,0)
 if(fire)gem(top,0,0,0,.421,.572,.418,hue)
 else gem(top,0,0,0,.215,.377,.215,hue)
 const halo=lightmap(top,0,0,.095,5,hue,.822)
 const label=textTag(mound,p.name,hue,fire)
 const circle=ring(mound,0,.063,0,fire?1.6:1.82,.064,hue)
 shadow(mound,0,.031,0,3.67,3.93,.427)
 return (t,s,loc)=>{
    const active=s.quest.done||s.quest.found.includes(p.index)
    label.position.y=3.357
    label.visible=!active&&Math.hypot(x-loc[0],z-loc[1])<16
    top.position.y=2.261+.13*S(3*t);top.rotation.y=t
    circle.visible=active
    halo.material.opacity=active?.829+.16*S(t*4):.161
    top.scale.setScalar(active?1.25:.626)
 }
}
function concert(scene){
 const p=group(scene,0,0,-14.62),stage=group(p)
 for(let j=0;j<4;j++){
  box(stage,0,.129+.246*j,0,9.647-j*.28,.249,4.31-.38*j,j%2?'#693081':'#3c317a')
  box(stage,0,.205+.246*j,2.174-j*.19,9.674-j*.28,.06,.047,j%2?'#ff70cb':'#4fffe0',0,true)
 }
 for(let f of sides){
   const tower=group(stage,f*3.679,0,0)
   box(tower,0,2.067,0,1.475,3,1.416,'#19143a')
   for(let y of [1.686,2.919]){
    disk(tower,0,y,.747,.479,.073,y>2?'#fa618f':'#4ff8c6')
    egg(tower,0,y,.74,.413,.413,.227,'#48348c')
    egg(tower,0,y,.965,.137,.137,.055,gilt)
   }
   tube(tower,0,4.463,0,.107,.128,2.04,gilt,10)
   lantern(tower,0,5.511,0,f>0?1:2,true)
 }
 for(let j=-2;j<=2;j++){
   const r=2.364+.248*j
   disk(stage,0,3.437,-.916,r,.092,j%2?gilt:'#f148ba',j%2===0)
 }
 const motif=group(p,0,3.49,-.358)
 for(let j=0;j<12;j++){
   const b=group(motif);b.rotation.z=j*pi/6
   gem(b,0,1.612,0,.132,.561,.122,j%2?'#ffbd62':'#7afff0')
 }
 gem(motif,0,0,0,.912,1.253,.51,'#fecc43')
 lightmap(motif,0,0,.56,5.563,'#ff9550',.637)
 batch(motif);batch(stage)
 const beams=[]
 for(let i=0;i<4;i++){
  const ray=group(p,[-3,3,-2.5,2.5][i],1.221,-1.418)
  tube(ray,0,6,0,1.271,.11,12,new T.MeshBasicMaterial({color:paper[i],opacity:.142,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),12)
  beams.push(ray)
 }
 const sign=textTag(p,'♫  Palco','#ffd473')
 sign.position.set(0,2.175,1.93)
 return {p,run(t,s,loc){
    sign.visible=!s.quest.done&&s.level===5&&loc[1]<5
    motif.rotation.z=t*.316
    beams.forEach((b,i)=>{b.rotation.z=.477*S(t*.81+pi*i*.5);b.rotation.x=.171*C(t+i)})
 }}
}

function fireworks(root,rand){
 const groups=[]
 for(let j=0;j<6;j++){
   const dirs=[]
   for(let k=0;k<104;k++){
    const theta=k*2.4,h=1-rand(201)*.01,u=Math.sqrt(1-h*h)
    dirs.push(v(u*S(theta),h,u*C(theta)).multiplyScalar(.56+rand(40)*.011))
   }
   const geo=new T.BufferGeometry().setFromPoints(dirs)
   const burst=new T.Points(geo,new T.PointsMaterial({color:paper[j%5],transparent:true,depthWrite:false,size:.207,blending:T.AdditiveBlending,fog:false}))
   root.add(burst)
   burst.position.set(-24+9.8*j,10+rand(6),-21-rand(11));groups.push(burst)
 }
 return t=>groups.forEach((p,j)=>{
   const x=((t*.33+.417*j)%1)
   p.visible=x<.74
   p.position.y=13+2.35*S(j*4)-6*x*x
   p.scale.setScalar(.1+4.62*(1-Math.pow(1-x,3)))
   p.material.opacity=Math.max(0,1-1.351*x)
 })
}
export function createTown(scene,s,shadows){
 const city=town(s),rand=rng(s.seed+204*city),night=city===3,annex=Boolean(designFor(s).needed)
 scene.fog=new T.FogExp2(['#ffdcc2','#ffccaa','#342553'][city-1],night?.025:.019)
 scene.background=new T.Color(night?'#151638':'#ffd6b0')
 panorama(scene,terrainOf(s),night,true)
 const sun=new T.DirectionalLight(night?'#bdcbff':'#ffebcc',night?1.821:2.423)
 sun.position.set(-16,27,-12)
 if(shadows){
   sun.castShadow=true;sun.shadow.mapSize.set(1536,1536)
   Object.assign(sun.shadow.camera,{left:-17,right:17,bottom:-17,top:17,near:.8,far:67})
   sun.shadow.bias=-.00062;sun.shadow.normalBias=.048
   scene.add(sun.target)
 }
 const fill=new T.DirectionalLight(night?'#ffc2ea':'#fff3db',night?1.64:1.17)
 fill.position.set(2,4,6)
 const rim=new T.DirectionalLight(night?'#77d3ff':'#fff1c9',1.212);rim.position.set(3,3,-7)
 scene.add(sun,fill,rim,new T.HemisphereLight(night?'#d4bdf9':'#fff8fe',night?'#925ec1':'#bbc5f3',night?1.052:1.142))
 street(scene,city,rand);edge(scene,city)
 const blockers=[],lines=[],animate=[]
 for(const [x,z] of shadeTrees(city))blockers.push([tree(scene,x,z,city,rand),2.39,8])
 for(const z of annex?[-22]:night?[-23,-10,5,18]:city===1?[-19,-1,15]:[-21,10])lines.push(garland(scene,city,z,night?7.354:7.688,rand))
 if(city===1){
   const {p,bell}=clockBell(scene)
   blockers.push([p,2.18,8]);animate.push(t=>{bell.rotation.z=.17*S(1.85*t)})
 }else{
   const {p,run}=city===2?fountain(scene):concert(scene)
   blockers.push([p,city===2?3:4.57,city===2?7:10]);animate.push(run)
 }
 for(const info of designFor(s).spots){
   if(info.kind==='shop')blockers.push([stall(scene,info,rand),2.65,5.99])
   if(info.kind==='water'||info.kind==='light')animate.push(element(scene,info))
 }
 if(night){
   animate.push(fireworks(scene,rand))
   for(let i=0;i<5;i++){
    const lamp=new T.PointLight([0xff45b2,0xff8519,0x19cfff,0xb500ff,0xff3c9e][i],92,11)
    lamp.position.set([0,-13,14,-14,10][i],3,[-9,9,7,-10,-11][i]);scene.add(lamp)
   }
 }
 if(annex){
   const b=encounter(s)
   const crystalLight=new T.Color(b.tone)
   scene.fog.color.lerp(crystalLight,.26)
   scene.fog.density=night?.017:.013
   if(!night){sun.color.lerp(crystalLight,.28);fill.color.lerp(new T.Color('#c7dbff'),.53)}
   rim.color.lerp(crystalLight,.81)
   animate.push(trailObjects(scene,s,b),omen(scene,s,matchMedia('(prefers-reduced-motion: reduce)').matches))
 }
 animate.push(locals(scene,s,city))
 return (t,state,local,arrival)=>{
   const [x,z]=local
   if(shadows){
     sun.position.set(x-16,27,z-16)
     sun.target.position.set(x,0,z-4)
   }
   for(const [obj,w,d] of blockers){
     const dz=obj.position.z-z,dx=Math.abs(obj.position.x-x)
     obj.visible=!(dz>.69&&dz<d&&dx<w+.28)
   }
   for(const l of lines)l.visible=l.position.z-z< (arrival===null?-1.95:-8)
   for(const fn of animate)fn(t,state,local,arrival)
 }
}
