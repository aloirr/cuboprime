import {T,group,egg,box,tube,beam,shadow,gem,lathe,pi,S,C,tau,batch,sides,gilt,ink,canvasTex,lightGold,taper,disk,rock} from './shape.js'
import {designFor,pigments,blocked,goods,shopLabel} from '../src/cities.js'
import {rng} from '../src/questions.js'

const skins=['#f2a571','#ac613c','#c87b56','#ffbd95','#965136']
const hair=['#402044','#5d2a24','#261b37','#da6436','#263360','#eaeaf3']
const costumes=['#14619b','#9c2957','#37a596','#eb6326','#8146ca','#c74837','#245a53','#ce8f21']
function person(k,coat,cap,festival=false,extra=false,host=0){
 const root=group(null),body=group(root),skin=host?['','#df8f58','#955033','#eca975'][host]:skins[k%5],locks=host?['','#572620','#e4e5f4','#472050'][host]:hair[(k*7+1)%6],trim=k%2?lightGold:'#fff2ed'
 const skirt=k%2===0,arms=[],legs=[]
 lathe(body,0,0,0,[[.13,.57],[skirt?.49:.365,.59],[.319,1.02],[.385,1.27],[.325,1.39],[.15,1.48]],coat,10)
 tube(body,0,.64,0,skirt?.47:.36,skirt?.49:.37,.069,trim,10)
 tube(body,0,.936,0,.339,.356,.14,'#4a2140',10)
 box(body,0,.94,.345,.25,.127,.05,gilt)
 for(const d of sides)beam(body,[d*.24,1.413,.119],[0,1.103,.37],.054,trim)
 gem(body,0,1.175,.389,.078,.113,.047,gilt)
 tube(body,0,1.49,0,.139,.167,.21,skin)
 egg(body,0,1.876,0,.428,.452,.434,skin)
 egg(body,0,2.069,-.121,.477,.401,.477,locks)
 for(const d of sides){
   egg(body,d*.415,1.826,0,.099,.119,.073,skin)
   egg(body,d*.164,1.869,.39,.067,.086,.033,ink)
   egg(body,d*.162,1.896,.421,.022,.025,.015,'#ffffff',true)
   egg(body,d*.242,1.762,.349,.065,.022,.013,'#ef815c')
   if(!extra)beam(body,[d*.088,1.995,.396],[d*.206,2.021,.361],.014,locks)
   if(skirt)egg(body,d*.389,1.749,-.165,.126,.436,.225,locks)
   if(!extra)egg(body,d*.279,2.067,.276,.157,.174,.107,locks).rotation.z=d*.54
 }
 if(!extra)taper(body,[-.081,1.711,.395],[0,1.666,.413],[.081,1.711,.395],.015,.012,'#803539')
 if(!host&&!skirt&&k%3===0)for(const d of sides)egg(body,d*.088,1.737,.392,.119,.055,.051,locks)
 if(host===1){
   tube(body,0,2.251,0,.772,.832,.081,'#fcc552',24)
   tube(body,0,2.429,0,.315,.496,.367,'#ed9d29',16)
   tube(body,0,2.357,0,.458,.494,.113,'#d51e2e',16)
   for(let j=0;j<11;j++){
    const a=j*tau/11
    egg(body,.351+.152*C(a),2.351+.17*S(a),.451,.067,.127,.057,'#ffcf22').rotation.z=a-pi*.5
   }
   egg(body,.351,2.351,.509,.122,.122,.044,'#8c370e')
   for(let j=0;j<5;j++)egg(body,-.343+.063*S(j*3),1.635-.142*j,.254+j*.018,.116,.13,.109,locks)
   tube(body,-.359,1.049,.328,.109,.115,.074,gilt,10)
 }else if(host===2){
   egg(body,0,2.329,-.062,.562,.243,.527,'#10285e')
   tube(body,0,2.246,.136,.481,.516,.065,gilt,18)
   egg(body,0,2.212,.257,.456,.044,.417,ink)
   gem(body,0,2.402,.451,.08,.147,.081,lightGold)
   egg(body,0,1.584,.145,.379,.301,.289,locks)
   for(const d of sides){
    egg(body,.147*d,1.708,.387,.188,.084,.077,locks).rotation.z=-d*.252
    egg(body,.167*d,1.987,.384,.113,.033,.042,locks)
    beam(body,[d*.362,1.417,.082],[d*.254,.846,.244],.028,gilt)
   }
 }else if(host===3){
   for(const d of sides){
    egg(body,.358*d,2.355,-.128,.226,.231,.238,locks)
    egg(body,.453*d,1.634,.218,.074,.115,.073,'#ffb539',true)
    for(const rot of [0,pi/2])gem(body,.327*d,2.257,.281,.064,.196,.081,lightGold).rotation.z=rot+.19
   }
 }else if(cap){
  tube(body,0,2.263,0,.61,.658,.072,lightGold,14)
  tube(body,0,2.418,0,.288,.453,.276,coat,12)
  tube(body,0,2.346,0,.425,.466,.085,trim,12)
  if(!extra)gem(body,.292,2.408,.347,.096,.132,.082,gilt)
 }else if(skirt){
  egg(body,0,2.345,-.247,.259,.259,.254,locks)
  tube(body,0,2.336,-.235,.268,.269,.069,coat)
 }else if(!extra){
   for(let j=0;j<4;j++)gem(body,-.27+.146*j,2.152,.308,.14,.221,.121,locks,false).rotation.z=-.471
 }
 if(festival){
   for(const d of sides){beam(body,[.29*d,2.29,0],[.48*d,2.64,0],.018,gilt);gem(body,.5*d,2.69,0,.11,.161,.073,d===1?'#ff4db0':'#61fdff')}
 }
 batch(body,.12)
 for(const d of sides){
  const foot=group(root,d*.18,.65,0)
  tube(foot,0,-.208,0,.122,.108,.419,'#30345b',7)
  egg(foot,0,-.521,.071,.149,.138,.229,'#2d1a39')
  if(!extra)tube(foot,0,-.409,0,.137,.137,.059,trim,8)
  legs.push(batch(foot))
  const arm=group(root,d*.322,1.317,0)
  beam(arm,[0,0,0],[d*.172,-.405,.028],.16,coat,false,.113)
  egg(arm,d*.183,-.487,.066,.116,.145,.122,skin)
  if(!extra)tube(arm,d*.156,-.37,.025,.159,.163,.067,trim,9)
  arms.push(batch(arm))
 }
 // Return a template so the crowd can reuse the same GPU buffers.
 return root
}
export function textTag(parent,text,color,wide=false){
 const ww=wide?636:408,h=112
 const tex=canvasTex((c,w)=>{
  c.fillStyle='#111632ed';c.strokeStyle=color;c.lineWidth=5
  c.beginPath();c.moveTo(h*.5,6);c.lineTo(w-h*.5,6);c.arc(w-h*.5,h*.5,h*.5-6,-pi/2,pi/2);c.lineTo(h*.5,h-6);c.arc(h*.5,h*.5,h*.5-6,pi/2,3*pi/2);c.closePath();c.fill();c.stroke()
  c.textAlign='center';c.textBaseline='middle';c.font='800 60px sans-serif';c.fillStyle='#fff'
  c.fillText(text,w*.5,h*.53,w-45)
 },ww,h)
 tex.userData.disposable=true
 const marker=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false,fog:false}))
 parent.add(marker);marker.scale.set(ww*.0067,h*.0067,1);marker.userData.nameplate=true;marker.renderOrder=22
 return marker
}
function instrument(body,id){
 const p=group(body,0,1,.53)
 if(id===0){
  tube(p,0,0,0,.371,.358,.456,'#ab3443',12)
  for(const d of sides){
    tube(p,0,.22*d,0,.383,.383,.081,gilt,12)
    beam(p,[d*.423,.215,0],[d*.085,.369,0],.036,lightGold)
  }
 }else if(id===1){
  disk(p,0,.158,0,.376,.068,gilt,false)
  for(let j=-2;j<=2;j++)box(p,j*.095,.186,0,.026,.592,.032,lightGold,0,true)
  box(p,0,-.13,0,.667,.11,.106,gilt)
 }else{
  beam(p,[-.62,.23,0],[.62,.582,0],.068,lightGold)
  for(let j=-2;j<=2;j++)egg(p,j*.15,.4+j*.042,.061,.027,.027,.012,ink)
 }
 batch(p)
}
function townsfolk(root,s,city){
 const line=designFor(s).spots.flatMap((info,k)=>{
   if(!['visitor','shop','band'].includes(info.kind))return []
   const {pos:[x,z],color,name,kind}=info, musician=kind==='band'
   const holder=group(root,x,0,z),npc=person(k+city,pigments[color],kind==='shop'||k%3===1,musician)
   holder.add(npc)
   if(musician)instrument(npc,k)
   shadow(holder,0,.039,0,1.89,1.47,.48)
   const text=kind==='visitor'?['☾','☀','★'][info.badge]+' '+name:name
   const tag=textTag(holder,text,'#ffe395')
   const sigil=group(holder,0,3.044,0)
   if(kind==='visitor'){
     const diskColor=/* bright matching outline */['#45beff','#ff6469','#5bffae','#c998ff'][color]
     const tex=canvasTex((c,w)=>{
       c.beginPath();c.arc(96,96,88,0,tau);c.fillStyle=pigments[color];c.fill();c.strokeStyle=diskColor;c.lineWidth=9;c.stroke()
       c.fillStyle='#fffccd';c.textAlign='center';c.textBaseline='middle';c.font='bold 131px sans-serif'
       c.fillText(['☾','☀','★'][info.badge],96,101)
     },192)
     tex.userData.disposable=true
     const badge=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));sigil.add(badge)
     badge.scale.set(1.03,1.03,1)
   }else{
     const flag=textTag(sigil,musician?'♫  '+info.label:s.level===2?shopLabel(info):goods[info.item],musician?'#ffaeef':'#ffe990')
     flag.position.y=.119
   }
   return [(t,local,q)=>{
     const dx=local[0]-x,dz=local[1]-z,dist=Math.hypot(dx,dz)
     npc.rotation.y=dist<4&&dist>.36?Math.atan2(dx,dz):-.022*x+.17*S(t+k)
     npc.children[0].position.y=.024*S(2.7*t+k)
     npc.children[4].rotation.z=musician?1.403+.379*S(6*t):dist<6?2.09+.35*S(5*t+k):.12
     npc.children[2].rotation.z=musician?-1.104:-.065
     sigil.visible=!q.done&&dist>4.61&&dist<(kind==='visitor'?18:16)
     sigil.position.y=3.114+.092*S(t*2+k)
     tag.visible=!q.done&&dist<=4.61
     tag.position.y=3.207+.078*S(t*3)
   }]
 })
 return (t,local,q)=>line.forEach(f=>f(t,local,q))
}
function populace(root,seed,city,spots){
 const rand=rng(seed+city*1024),festival=city===3
 const templates=costumes.map((col,i)=>person(i,col,i%3===0,festival,true))
 const route=[]
 const count=city===1?18:city===2?43:36
 for(let j=0;j<count;j++){
   const dancing=festival&&j<22
   const scale=.58+rand(28)*.01,k=rand(8),npc=templates[k].clone()
   npc.scale.setScalar(scale);root.add(npc)
   const sh=shadow(root,0,.046,0,1.86*scale,1.3*scale,.42)
   let x,z
   for(let b=0;b<80;b++){
     x=rand(400)*.1-20;z=rand(355)*.1-18
     if(dancing){x=(j%6-2.5)*2.34+rand(6)*.1;z=-8.4+Math.floor(j/6)*2.69}
     if((dancing||!blocked(city,x,z)&&!blocked(city,x+1.1,z+.8)&&!blocked(city,x-1.1,z-.8))
       &&spots.every(p=>Math.hypot(p.pos[0]-x,p.pos[1]-z)>3.19)&&route.every(p=>Math.hypot(p.x-x,p.z-z)>2.55))break
   }
   route.push({npc,x,z,sh,dancing,scale,j,pace:.41+.001*rand(366),still:!dancing&&j%3===0})
 }
 return (t,local,arriving)=>{
  for(const {npc,x,z,sh,j,dancing,pace,scale,still} of route){
   const a=t*pace+j*4.77,b=5.02*t+j*.37
   let u=x+(dancing?.243*S(b):still?0:1.49*C(a)),v=z+(dancing||still?0:.942*S(a))
   if(blocked(city,u,v)){u=x;v=z}
   const near=Math.hypot(local[0]-u,local[1]-v)
   sh.visible=npc.visible=near<(city===1?24:27)&&near>.92&&!(arriving&&v>13.21&&Math.abs(u)<6.56)&&!(v>local[1]&&v<local[1]+3.1&&Math.abs(u-local[0])<.94)
   if(!npc.visible)continue
   sh.position.set(u,.046,v)
   npc.position.set(u,dancing?.181*Math.abs(S(b)):still?.01:.053*Math.abs(S(a*7)),v)
   npc.rotation.y=dancing?pi+.39*S(b):still?j*2+.36*S(a):Math.atan2(-1.49*S(a),.942*C(a))
   const step=still?.065:.41*S(a*7)
   npc.children[1].rotation.x=step;npc.children[3].rotation.x=-step
   npc.children[2].rotation.x=-step;npc.children[4].rotation.x=step
   if(dancing){
    npc.rotation.z=.16*C(b)
    npc.children[2].rotation.z=-1.65+.63*C(b);npc.children[4].rotation.z=1.65+.63*C(b)
   }
  }
 }
}
export function locals(root,s,city){
 const speaking=townsfolk(root,s,city),others=populace(root,s.seed,city,designFor(s).spots)
 const greet=hostActor(root,city)
 return (t,s,local,arrival)=>{
   const active=arrival!==null
   others(t,local,active)
   speaking(t,local,active?{done:true}:s.quest)
   greet(arrival)
 }
}

// The greeter approaches the three knights without moving any player's room coordinates.
function hostActor(root,city){
 const p=group(root),npc=person(city===2?7:8,['#177e76','#14356e','#932477'][city-1],false,false,false,city)
 npc.scale.setScalar(1.193)
 p.add(npc)
 shadow(p,0,.044,0,2.336,1.957,.546)
 const [body,left,armA,right,armB]=npc.children
 return t=>{
   p.visible=t!==null
   if(!p.visible)return
   const u=Math.max(0,Math.min(1,(t-1.03)/2.26)),run=1-u*u*(3-2*u)
   p.position.set(4.57*run,0,16.42-1.31*run)
   npc.rotation.y=-run*1.16+.154*S(.776*t)
   const foot=.48*S(t*9.52)*Math.min(1,run*4)
   left.rotation.x=foot;right.rotation.x=-foot
   npc.position.y=.187*Math.abs(foot)
   body.position.y=.032*S(t*4.55)
   body.rotation.z=.036*S(2.388*t)
   armA.rotation.x=-foot;armB.rotation.x=foot
   armA.rotation.z=-(1-run)*(.413+.44*Math.max(0,S(1.7*t)))
   armB.rotation.z=(1-run)*(t<5.96?2.06+.471*S(5.454*t):.56+.434*S(t*2.542))
 }
}
