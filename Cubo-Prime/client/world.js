import {modelOf,encounter,terrainOf} from '../src/saga.js'
import {createTown} from './town.js'
import {town,crystalPos,investigating,blocked,limitPoint} from '../src/cities.js'
import {flourish} from './arcana.js'
import {bossCenters} from './spellcraft.js'
import {sequenceFX} from './techniques.js'
import {shotTime,magic} from '../src/magic.js'
import {petals} from './horizon.js'
import {T,v,group,ring,lightmap,shadow,mesh,dust,disk,gem,clean,batch,pi,tau,S,C,gilt,tube,box} from './shape.js'
import {makeHero,bright,tint} from './heroes.js'
import {boss,minion,bossColor} from './monsters.js'
import {landscape,gate} from './places.js'
import {activeIds,FOE,ids,gemPos,spawns} from '../src/content.js'
import {transforming,collapse} from '../src/forms.js'
import {stats,clamp,critical} from '../src/game.js'
import {rng} from '../src/questions.js'

const zero=()=>{}
const nFlying=n=>[1,3,4,5,8].includes(n)
const entranceCamera=[
 [4.79,.37],[3.17,2.3],[3.99,.61],[3.76,1.19],[4.18,.19],
 [3.54,1.55],[3.98,3.89],[3.91,.98],[3.83,2.21],[3.97,1.57]
]
const sceneKey=s=>town(s)?'town'+s.level:s.phase==='portal'?'gate':s.level
function crystal(parent,i,s){
 const [x,z]=crystalPos(s,i),p=group(parent,x,0,z),o=group(p),base=group(p)
 tube(base,0,.141,0,.581,.801,.291,'#47516c',8)
 tube(base,0,.284,0,.437,.62,.184,gilt,8)
 tube(base,0,.403,0,.56,.466,.147,'#37324c',8)
 const hue=bright[i]
 ring(base,0,.482,0,.489,.067,hue)
 for(let k=0;k<4;k++)gem(base,.62*S(k*pi/2),.401,.62*C(k*pi/2),.076,.201,.087,hue)
 batch(base)
 gem(o,0,0,0,.437,.718,.437,tint[i],false)
 for(let k=0;k<4;k++){
  gem(o,.212*S(k*pi/2),0,.212*C(k*pi/2),.256,.551,.264,hue)
 }
 disk(o,0,0,0,.817,.015,hue)
 batch(o)
 lightmap(o,0,0,.1,3,hue,.63)
 shadow(p,0,.019,0,1.93,1.67)
 const focus=group(p,0,2.71,0)
 const a=box(focus,-.149,0,0,.426,.122,.116,'#fff99b',0,true)
 a.rotation.z=-.66
 const b=box(focus,.149,0,0,.426,.122,.116,'#fff99b',0,true)
 b.rotation.z=.66
 batch(focus)
 const burst=ring(p,0,.075,0,1,.023,hue)
 const shaft=lightmap(p,0,1.7,0,1,hue,0)
 return {p,update(t,isMine,rise){
  const pulse=S(pi*rise)
  p.scale.setScalar(Math.max(.001,rise))
  burst.visible=shaft.visible=rise>0&&rise<1
  if(burst.visible){
   burst.scale.setScalar(.5+1.83*rise)
   shaft.scale.set(2.4*pulse,8*pulse,1)
   shaft.material.opacity=pulse
  }
  focus.visible=isMine;focus.position.y=2.66+S(t*4)*.112
  o.position.y=1.596*rise+.45*pulse+S(t*2.9+i)*.123;o.rotation.y=t*1.53+i+(1-rise)*pi;o.rotation.z=.17*C(t*.94)
  o.scale.setScalar(isMine?1.12:.7)
 }}
}
function decal(root,x,z,r,color){
 const node=group(root,x,.032,z)
 const circle=mesh(node,new T.CircleGeometry(r,36),new T.MeshBasicMaterial({color,transparent:true,opacity:.235,depthWrite:false,side:T.DoubleSide}))
 circle.rotation.x=-pi/2
 ring(node,0,.019,0,r,.04,color)
 ring(node,0,.02,0,r*.91,.016,color)
 return node
}
const floorPlane=new T.Plane(v(0,1,0),0)
const rotate=(obj,a,k)=>obj.rotation.y+=Math.atan2(S(a-obj.rotation.y),C(a-obj.rotation.y))*k

export class World{
 constructor(canvas,ultra=false){
   this.ultra=ultra
   this.el=canvas
   this.r=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
   this.r.outputColorSpace=T.SRGBColorSpace
   this.r.shadowMap.enabled=true
   this.r.shadowMap.type=T.PCFSoftShadowMap
   this.camera=new T.PerspectiveCamera(51,16/9,.14,145)
   this.cast=new T.Raycaster()
   this.time=0;this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
   this.res=1;this.fpsSec=0;this.fpsN=0
   this.camTarget=v();this.camPos=v();this.tip=v()
   this.low=navigator.hardwareConcurrency<=4||matchMedia('(pointer:coarse)').matches
   this.shadows=ultra||!this.low
   this.event=0
 }
 resize(){
  const w=this.el.clientWidth||1,h=this.el.clientHeight||1
  this.width=w;this.height=h
  const px=Math.min(devicePixelRatio,this.ultra?2.5:1.75,Math.sqrt((this.ultra?3200000:this.low?1100000:1950000)/w/h))*this.res
  this.r.setPixelRatio(px)
  this.r.setSize(w,h,false)
  this.camera.aspect=w/h;this.camera.updateProjectionMatrix()
 }
 dispose(){
   if(!this.scene)return
   this.scene.traverse(o=>o.shadow?.map?.dispose?.())
   clean(this.scene)
   this.scene=null;this.tags=[]
   this.key='';this.phaseKey=''
   this.r.renderLists.dispose()
 }
 targetAt(x,y){
   if(!this.scene)return null
   const b=this.el.getBoundingClientRect()
   this.cast.setFromCamera(new T.Vector2((x-b.left)/b.width*2-1,1-(y-b.top)/b.height*2),this.camera)
   const q=this.cast.ray.intersectPlane(floorPlane,v())
   if(q)return [q.x,q.z]
 }
 project(p){
   const pt=p.clone().project(this.camera)
   return [(pt.x+1)*.5*this.width,(1-pt.y)*.5*this.height]
 }
 damagePosition(i){
   const [x,y]=this.project(this.chars[i].pivot.position)
   return [100*x/this.width,100*y/this.height+3.8]
 }
 load(s,me){
   const portal=s.phase==='portal'
   this.dispose()
   this.key=sceneKey(s)
   this.me=me
   this.scene=new T.Scene()
   this.resize()
   const n=portal?6:terrainOf(s),model=modelOf(s)
   this.rig=model
   this.city=town(s)
   this.locals=this.city?createTown(this.scene,s,this.shadows):zero
   this.tags=[];this.tagPoint=v()
   if(this.city)this.scene.traverse(o=>{if(o.userData.nameplate)this.tags.push(o)})
   this.climate=zero
   if(!this.city)Object.assign(this,landscape(this.scene,n,s.seed,this.shadows))
   this.sky=group(this.scene)
   this.castPetals=petals(this.sky,n,rng(s.seed))
   this.skyDust=dust(this.sky,rng(s.seed),n<7?88:124,n<7?'#fffacc':this.palette[6],28,29,13)
   this.chars=ids.map(i=>{
     const h=makeHero(this.scene,i,stats(s,i).gear)
     h.pivot.position.set(s.pos[i][0],0,s.pos[i][1])
     h.pivot.rotation.y=pi
     return {...h,run:0,phase:i,hit:-10,force:1,knee:critical(s,i)?1:0}
   })
   this.foot=group(this.scene)
   for(let i=0;i<3;i++){
    const a=new T.TorusGeometry(.877,.038,6,30,pi*.54)
    const o=mesh(this.foot,a,bright[me],0,.035,0,true)
    o.rotation.x=-pi/2;o.rotation.z=i*2*pi/3
   }
   this.destination=ring(this.scene,0,.077,0,.387,.032,'#ffea92')
   this.danger=group(this.scene)
   this.pops=[];this.cinematic=null;this.castId=null
   this.glow=lightmap(this.scene,0,1,0,2.2,bright[me],.22)
   this.brute=null;this.gate=zero;this.items=[];this.units=[]
   if(portal)this.gate=gate(this.scene)
   else{
     this.items=ids.map(i=>crystal(this.scene,i,s))
   }
   if(!portal&&!this.city){
     this.brute=boss(this.scene,model,encounter(s))
     this.summon=flourish(this.scene,model,encounter(s).tone||bossColor(model))
     this.units=[0,1].map(j=>minion(this.scene,j,model))
   }
   this.taking=-50;this.enemyCast=-50;this.event=s.event;this.needsSnap=true
 }
 sync(s,me,local){
   if(!this.scene||this.key!==sceneKey(s)||this.me!==me&&s.phase!=='fight')this.load(s,me)
   if(this.me!==me){
     this.me=me;this.foot.children.forEach(o=>o.material.color.set(bright[me]))
     this.glow.material.color.set(bright[me])
   }
   const id=s.action?.id||null
   if(id!==this.castId){
     if(this.cinematic){clean(this.cinematic.node);this.cinematic.node.removeFromParent()}
     this.castId=id;this.cinematic=id&&!transforming(s)?sequenceFX(this.scene,s.action,this.low&&!this.ultra,activeIds(s).map(j=>s.action.target[j])):null
     this.needsSnap=true
   }
   const marker=[s.epoch,s.turn,s.phase,s.strikes].join('/')
   if(marker!==this.phaseKey){
     const old=this.phaseKey
     this.phaseKey=marker
     this.atPhase=this.time
     clean(this.danger)
     for(let d of s.hazard)decal(this.danger,d.x,d.z,d.r,'#ff2848')
     if(!old||s.phase!=='fight'||s.turn===1&&!s.strikes){
      this.chars.forEach((h,i)=>h.pivot.position.set(s.pos[i][0],0,s.pos[i][1]))
      this.needsSnap=true
     }
   }
   for(const e of s.events??[])if(e.id>this.event){
     this.event=e.id
     if(e.type==='skill'){
       this.taking=this.time
       if(!s.action)this.burst(v(0,3.211,-4.417),magic[e.actor][e.spell].color,1.09)
       if(e.barrier||e.heals)for(const j of activeIds(s))if(e.barrier||e.heals[j]>0)this.buff(j,e.barrier?'#78dcff':'#62ffac')
     }else if(e.type==='enemy'){
       this.enemyCast=this.time
       activeIds(s).forEach(i=>{
        if(e.harm[i]<=0)return
        const h=this.chars[i]
        h.hit=this.enemyCast
        h.force=clamp(.582+e.harm[i]*3.62/stats(s,i).hp,.59,1.11)
        this.buff(i,'#ff7061')
       })
     }else if(e.type==='combo')this.burst(v(0,2.67,-5.89),'#fff189',1.82)
   }
 }
 buff(i,c,delay=0){this.burst(this.chars[i].pivot.position.clone().add(v(0,1.13,0)),c,.6,delay)}
 burst(pos,color,scale=1,delay=0){
   const node=group(this.scene,...pos.toArray())
   const flare=lightmap(node,0,0,0,5.1*scale,color,.93)
   const lines=group(node)
   for(let i=0;i<11;i++){
      const a=i*tau/11
      const o=gem(lines,1.234*C(a),1.234*S(a),C(i)*1.083,.046,.479,.042,color)
      o.rotation.z=a-pi/2
   }
   batch(lines)
   node.visible=false
   this.pops.push({node,lines,start:this.time+delay,flare,scale})
 }
 effects(t){
   this.pops=this.pops.filter(({node,lines,start,flare,scale})=>{
     const u=(t-start)/.62
     node.visible=u>0
     if(u>1){clean(node);node.removeFromParent();return false}
     flare.material.opacity=Math.max(0,1-u)
     lines.scale.setScalar(.12+Math.max(0,u)*1.48*scale)
     lines.rotation.z=.35*u
     lines.children.forEach(x=>{x.material.transparent=true;x.material.opacity=1-u})
     return true
   })
 }
 // Establish the face and gesture first. Cut over the shoulder at release and track the impact.
 direct(shot,action,ratio,fov){
   const {actor:i,key:k,charge:u,release:f}=shot
   const foe=i===FOE,wide=i===0&&[1,2,3].includes(k)||i===1&&k===1||i===3&&k===1
   const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)}
   const [x,z]=foe?[0,-6.99]:action.target[i]
   if(u<1){
     const push=this.reduced?1:ease(u*1.37),angle=foe?this.reduced?0:.141*S(u*pi):Math.atan2(-x,-7.7-z)+(i===2?-.58:.54)*(1-.59*push)
     const dist=foe?15.02-3.95*push+6.13*ratio+(action.rapid?1.14:0):7.656-2.731*push+ratio*1.836
     const y=foe?bossCenters[k]:i===2?1.346:1.731
     this.camPos.set(x+dist*S(angle),y+(foe?.762:.91)-.944*push,z+dist*C(angle))
     this.camTarget.set(x,y+(foe?.211:.126)*push,z)
     return 49-push*(foe?4:3)+ratio*3
   }
   if(foe){
     // Keep the whole impact footprint visible, even in portrait orientation.
     const depth=Math.max(16,8.7/this.camera.aspect)
     this.camPos.set(0,depth*.55,depth)
     this.camTarget.set(0,1.7,-.18)
     return 52
   }
   if(this.reduced)return fov
   const progress=ease(f/.621),settle=ease((f-.746)/.254)
   if(!foe&&!wide){
     const ground=i===1&&(k===2||k===3)
     const side=x<-.5?-1:x>.5?1:i===1?-1:1
     const startX=x+side*2.131/(1+ratio*1.2)
     const track=(a,b)=>a+(b-a)*progress
     const area=(i===2&&k!==0&&k!==2)||i===0&&k===4||i===1&&k===4||i===3&&(k===2||k===4)
     const finish=ground?6.837+ratio*5.57:area?8.178+ratio*5.87:5.647+ratio*3.595
     const onSide=ground?5.499:area?1.63:3.064
     this.camPos.set(track(startX,side*onSide/(1+ratio*.55)),track(3.835+ratio*1.251,(ground?7.449:area?5.531:4.261)+ratio*1.414),track(z+5.634+ratio*2.945,finish)+settle*1.54)
     this.camTarget.set(track(.769*x,0),track(1.993,ground?2.27:3.303),track(z-3.667,ground?-3.819:-5.451))
     return 55-5*progress+ratio*3
   }
   const n=foe?1:.67
   this.camPos.z-=(2.36-2.042*progress)*n
   if(foe)this.camPos.y+=1.851*S(pi*f)
   this.camPos.x+=(foe?-1.541:1.841)*S(pi*f)
   this.camTarget.z+=progress*1.683
   this.camTarget.y-=.53*progress
   return fov
 }
 // Reverse angle on contact. A phone gets the wounded hero in close-up.
 reactionCamera(s,me,shot,harm){
   const struck=activeIds(s).filter(i=>harm[i]>0)
   const center=struck.includes(me)?me:struck.reduce((i,j)=>harm[i]>=harm[j]?i:j)
   const [cx,cz]=s.pos[center]
   const xs=struck.map(i=>s.pos[i][0]),zs=struck.map(i=>s.pos[i][1])
   const span=Math.max(...xs)-Math.min(...xs),a=this.camera.aspect
   const solo=a<1.08||span>9.8||Math.max(...zs)-Math.min(...zs)>4.6
   const x=solo?cx:(Math.min(...xs)+Math.max(...xs))*.5,z=solo?cz:Math.min(...zs)
   const depth=Math.max(solo&&center===2?4.19:5.04,(solo?1.43:span*.5+1.51)/(.454*a))
   const ease=T.MathUtils.smoothstep(shot.hit,.087,.792)
   this.camPos.set(x+(solo?1.15:.27)*(.83+.17*ease),1.694+.58*ease,z-depth-.76*ease)
   this.camTarget.set(x,(solo&&center===2?1.409:1.771)-.285*ease,z+(solo?0:.514))
   return 48
 }
 draw(s,me,local,dt,goal,arrival=null,now=Date.now(),entry=null,tour=null,zoom=1){
   this.sync(s,me,local)
   if(this.el.clientWidth!==this.width||this.el.clientHeight!==this.height)this.resize()
   if(dt>0&&dt<.4){
     this.fpsSec+=dt;this.fpsN++
     if(this.fpsSec>3){
       if(!this.ultra&&this.fpsN/this.fpsSec<23&&this.res>.68){this.res=Math.max(.66,this.res-.16);this.resize()}
       this.fpsN=0;this.fpsSec=0
     }
   }
   dt=Math.min(.12,dt||.016)
   const t=this.time+=dt,fight=s.phase==='fight'||s.phase==='lost'||s.phase==='reward'||s.phase==='end'
   const a=this.camera.aspect,moment=shotTime(s.action,now)
   const rise=transforming(s)?moment:null,shot=rise?null:moment
   const harm=shot?.actor===FOE&&s.action.applied?s.events.at(-1)?.harm:null
   const reaction=harm?.filter(Boolean).length===1&&shot.hit>.14&&!this.reduced
   this.climate(t,fight,moment,s,this.reduced,entry)
   const greeting=arrival!==null,transition=Math.min(1,(arrival||0)/3.81)
   const pan=this.reduced?1:transition*transition*(3-2*transition)
   const smooth=1-Math.exp(-dt*10)
   const present=entry!=null&&!this.reduced
   const coming=present?T.MathUtils.smoothstep(entry,.609,.984):1
   const self=this.chars[me],team=activeIds(s)
   for(const i of ids){
     const h=this.chars[i],pt=h.pivot.position
     if(!s.players[i]){h.pivot.visible=false;continue}
     let [x,z]=i===me?local:s.pos[i]
     if(present){
       z+=6.22*(1-coming)
       if(entry<.61)pt.set(x,0,z)
     }else if(greeting){
       const slot=team.indexOf(i),center=(team.length-1)/2
       x=(slot-center)*2.1*clamp(a+.309,.747,1);z=(i===2?20.24:19.301)+(1-pan)*4.951
       if(!this.arriving)pt.set(x,0,z)
     }else if(s.phase==='walk'&&s.players[i].bot&&!s.solved[me]){
       if(this.city){
         const side=(i+4-me)%2===1?-1:1
         const pos=limitPoint(s,[local[0]+side*1.955,local[1]+.45])
         if(blocked(this.city,...pos))pos.splice(0,2,local[0]+side*1.18,local[1]+1.37)
         ;[x,z]=pos
       }else{
       const origin=spawns(i),target=gemPos(i)
       const progress=clamp((spawns(me)[1]-local[1])/(spawns(me)[1]-gemPos(me)[1]),0,1)
       x=origin[0]+(target[0]-origin[0])*progress
       z=origin[1]+(target[1]-origin[1])*progress
       }
       if(t-this.atPhase<.17)pt.set(x,0,z)
     }
     const dx=x-pt.x,dz=z-pt.z,delta=Math.hypot(dx,dz)
     const velocity=greeting||this.arriving||present||i===me||shot?1:Math.min(1,dt*(stats(s,i).speed+1)/Math.max(delta,.01))
     h.run+=((delta>.014?1:0)-h.run)*smooth
     h.phase+=dt*h.run*10.2
     pt.x+=dx*velocity;pt.z+=dz*velocity
     const heading=shot?Math.atan2(-x,-7.7-z):greeting?Math.atan2(-x,16.42-z):delta>.01?Math.atan2(dx,dz):this.city?h.pivot.rotation.y:Math.atan2(-x,-7.7-z)
     rotate(h.pivot,heading,shot?1:1-Math.exp(-dt*14))
     const directing=shot?.actor===i
     const progress=directing?clamp(shot.release*1.27,0,1):0
     h.pivot.visible=!rise&&(!present||entry>.604)&&(!shot||shot.charge>=1||directing)
     const since=harm?.[i]?Math.min(shot.hit,t-h.hit):t-h.hit
     const injured=fight&&!directing&&since>=0
     const hurt=injured?S(pi*clamp(since/[.371,.324,.412,.348][i],0,1))*(this.reduced?.4:h.force):0
     const fold=injured?T.MathUtils.smoothstep(since,.191,.377)*(1-T.MathUtils.smoothstep(since,.464,.762))*Math.min(1,.4+.63*h.force):0
     const down=fight&&critical(s,i)&&!directing&&h.run<.12&&since>.253
     h.knee+=((down?1:0)-h.knee)*(1-Math.exp(-dt*(down?8.24:18)))
     h.animate(t,h.run,progress,hurt,fight,h.phase,directing?shot:null,h.knee,fold)
   }
   this.glow.position.copy(self.pivot.position);this.glow.position.y+=.5
   this.foot.position.copy(self.pivot.position);this.foot.rotation.y=t*.586
   if(this.city)this.sky.position.set(local[0],0,local[1])
   this.foot.visible=this.glow.visible=!greeting&&!moment&&entry===null
   const red=fight&&critical(s,me)
   if(red!==this.red||this.markerHero!==me){
     this.markerHero=me;this.red=red
     const tint=red?'#ff4555':bright[me]
     this.foot.children.forEach(o=>o.material.color.set(tint));this.glow.material.color.set(tint)
   }
   this.arriving=greeting
   this.locals(t,s,tour?[local[0]+(tour.x-local[0])*tour.pan,local[1]+(tour.z-local[1])*tour.pan]:local,arrival)
   this.items.forEach((obj,i)=>{
    obj.p.visible=Boolean(s.players[i])&&!greeting&&!investigating(s)&&s.phase==='walk'&&!s.solved[i]
    if(obj.p.visible)obj.update(t,i===me,tour?.rises[i]??1)
   })
   if(this.brute){
     this.brute.pivot.visible=fight&&!reaction&&(!shot||shot.actor===FOE||shot.charge===1)
     const materialize=present?T.MathUtils.smoothstep(entry,.166,.418):1
     this.brute.pivot.position.y=(1-materialize)*(nFlying(this.rig)?1.97:-1.2)
     this.brute.pivot.rotation.y=present?-.518*(1-materialize)+.17*(1-coming):0
     this.summon(t,this.brute.pivot.visible&&!rise&&!s.awakened,Math.sin(pi*clamp((t-this.taking)/.52,0,1)))
     if(fight)this.brute.update(t,Math.sin(pi*clamp((t-this.taking)/.52,0,1)),shot?.actor===FOE?S(pi*shot.release):0,s.finalWave,shot?.actor===FOE?shot:null,!!s.awakened,rise,this.reduced)
     this.units.forEach((m,i)=>m.update(t,fight&&!reaction&&!rise&&(!present||entry>.717)&&(!shot||shot.charge===1)?s.adds[i]:0))
   }
   this.destination.visible=!!goal
   if(goal)this.destination.position.set(goal[0],.077,goal[1])
   this.danger.visible=s.phase==='fight'&&entry===null&&!rise&&(!shot||shot.actor===FOE&&shot.charge===1&&!s.action.applied)
   this.danger.children.forEach(o=>o.children[0].material.opacity=.224+.066*C(4*t))
   this.sky.visible=!fight
   if(!fight){this.castPetals(t);this.skyDust(t)}
   this.gate(t);this.effects(t)
   const [x,z]=local,cam=this.camera
   const ratio=clamp(1.12/a-1,0,1.69)
   let fov
   if(greeting){
     const drag=this.reduced?0:Math.sin(arrival*.275)*.786/(1+ratio)
     fov=54-6*pan+ratio*4.14
     const drift=(1-pan)*[0,6.6,-6.94,5.241][this.city]
     this.camPos.set(drift+drag,12.45-pan*7.868+ratio*1.886,20.615+pan*4.69+ratio*3.134)
     this.camTarget.set(drift*-.22,1.428-pan*.164,1.31+pan*15.811)
   }else if(fight){
     fov=48+ratio*6
     this.camPos.set(x*.112,6.75+ratio*3.8,15.34+ratio*8.78+Math.max(z-4,0)*.743)
     this.camTarget.set(x*.082,2.179+ratio*.24,-1.656+z*.09)
     if(present){
       const slim=a<1.13
       const [face,back]=entranceCamera[this.rig-1]
       const lookX=slim?0:-Math.min(5.886,a*(1.916+.074*back))
       const pan=1-T.MathUtils.smoothstep(entry,.125,.691),y=face-(slim?1.21:.17)
       this.camPos.lerp(v(-2.392+pan*4.212,face-1.2+pan*.749,6.782+back+pan*1.964+ratio*4.492),1-coming)
       this.camTarget.lerp(v(lookX,y+.541*pan,-6.411),1-coming)
       fov+=(40+6*ratio-fov)*(1-coming)
     }else if(rise){
       const [y,back]=entranceCamera[this.rig-1]
       const open=T.MathUtils.smoothstep(rise.hit,-.078,.73)
       const pull=this.reduced?1:1.1-rise.charge*.72+.89*open
       const angle=this.reduced?0:(rise.charge-.68)*.43-.325*rise.release
       const depth=9.61+back+3.67*pull+ratio*6.42+(nFlying(this.rig)?1.161:.173)
       this.camPos.set(depth*S(angle),y-.88+1.12*pull,-6.99+depth*C(angle))
       this.camTarget.set(0,y-.322+.715*open-collapse(rise.hit)*y*.6,-6.89)
       fov=46+ratio*3.2
     }else if(reaction)fov=this.reactionCamera(s,me,shot,harm)
     else if(shot)fov=this.direct(shot,s.action,ratio,fov)
   }else if(this.city){
     fov=55+ratio*4
     this.camPos.set(x,7.185+ratio*2.2,z+9.52+ratio*3.167)
     this.camTarget.set(x,1.65+ratio*.39,z-5.21-ratio*.612)
   }else{
     fov=51+ratio*3
     this.camPos.set(x*.81,4.83+ratio*2.7,z+8.32+ratio*4.1)
     this.camTarget.set(x*.72,1.683,z-7.264)
   }
   if(tour){
     const w=tour.pan,depth=tour.solo?Math.max(4.8,3.45/a):Math.max(7.5,11/a)
     this.camPos.lerp(v(tour.x,tour.solo?3.2+depth*.21:4.7+depth*.32,tour.z+depth),w)
     this.camPos.y+=Math.sin(pi*w)*7
     this.camTarget.lerp(v(tour.x,1.33,tour.z+.66),w)
     fov+=(51-fov)*w
   }
   cam.zoom=tour||present||greeting||moment?1:zoom
   if(!fight&&cam.zoom>1)this.camTarget.lerp(v(x,1.35,z),1.5*(1-1/cam.zoom))
   const factor=tour||this.needsSnap||present||greeting||moment?1:1-Math.exp(-dt*7.5)
   this.needsSnap=false
   cam.fov=fov;cam.position.lerp(this.camPos,factor)
   if(!this.gaze||factor===1)this.gaze=this.camTarget.clone()
   this.gaze.lerp(this.camTarget,factor)
   if(shot&&!this.reduced&&shot.hit>-.07&&shot.hit<.38){
     const force=shot.actor===FOE?1:shot.actor===0&&shot.key<4?.34:.47+.11*shot.key
     const j=Math.max(0,shot.hit),p=force*Math.exp(-j*8.72)*T.MathUtils.smoothstep(shot.hit,-.067,.019)
     cam.fov-=p*3.94
     cam.position.x+=.119*S(56*j)*p
     cam.position.y+=.082*C(47*j)*p
   }
   cam.lookAt(this.gaze);cam.updateProjectionMatrix()
   // A clipped word at either edge is harder to read than a marker in the journal.
   if(this.tags.length){
     cam.updateMatrixWorld()
     const zoom=cam.projectionMatrix.elements[0]
     for(const tag of this.tags){
       if(!tag.visible||!tag.parent.visible)continue
       const pos=tag.getWorldPosition(this.tagPoint).applyMatrix4(cam.matrixWorldInverse)
       const edge=-pos.z/zoom-Math.abs(pos.x)-tag.scale.x*.5
       tag.material.opacity=T.MathUtils.smoothstep(edge,0,.28)
     }
   }
   if(this.cinematic)this.cinematic.node.visible=!reaction
   if(shot&&!reaction){
     const tip=shot.actor!==FOE&&shot.charge<1?this.chars[shot.actor].glint(this.tip):null
     this.cinematic?.run(shot,tip,cam)
   }
   this.r.render(this.scene,cam)
 }
}
