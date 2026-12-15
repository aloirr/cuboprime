import {magic} from '../src/magic.js'
import {cape,costume} from './costume.js'
import {T,group,egg,box,tube,beam,gem,king,disk,ring,taper,equip,charm,lathe,shadow,lightmap,pi,tau,S,C,gilt,lightGold,night,chrome,ink,batch,sides} from './shape.js'
export const tint=['#3270eb','#129456','#f23936']
export const bright=['#64eeff','#6fffad','#ffce54']
const base=['#132764','#065341','#9e1624']
const hair='#21192c'
function face(p,id,gear){
 const normal=group(),weary=group(),flinch=group()
 const dad=id===1,kid=id===2,teen=id===0,skin=kid?'#c97741':dad?'#df925c':'#db8d56'
 egg(p,0,0,0,.489,.526,.461,skin)
 egg(p,0,-.154,.094,.43,.383,.392,skin)
 if(dad){egg(p,0,-.263,.049,.469,.318,.437,hair);egg(p,0,-.209,.29,.373,.225,.216,skin)}
 for(const f of sides){
  egg(p,f*.46,-.065,0,.09,.134,.092,skin)
  const x=f*.19
  const y=dad?-.039:-.063
  const eye=group(normal,x,y,.432)
  eye.rotation.y=f*.32
  const h=kid?.141:.111
  egg(eye,0,0,0,.116,h,.046,'#fffaf8')
  egg(eye,0,-.006,.036,.082,h*.91,.023,'#301426')
  egg(eye,0,-.034,.05,.069,h*.5,.014,'#9f521c')
  egg(eye,0,.013,.057,.054,.079,.018,'#170e25')
  egg(eye,-.03,.042,.077,.024,.029,.013,'#ffffff',true)
  egg(eye,.034,-.054,.071,.012,.013,.008,'#ffffff',true)
  taper(eye,[-.117,h*.66,.052],[0,h*1.61,.04],[.117,h*.64,.048],.015,.012,ink)
  taper(eye,[-.122,h+.055,.017],[0,h+.107,.025],[.122,h+.05,.016],dad?.029:.018,.02,ink).rotation.z=f*.18
  const tired=group(weary,x,y,.438),shut=group(flinch,x,y,.438)
  tired.rotation.y=shut.rotation.y=f*.32
  // Upper lids drop as the hero runs out of energy. The glasses stay in place.
  egg(tired,0,-.019,0,.107,h*.51,.044,'#fff1df')
  egg(tired,0,-.024,.036,.073,h*.48,.022,'#301426')
  egg(tired,-.027,-.01,.056,.015,.018,.008,'#ffffff',true)
  taper(tired,[-f*.112,h*.37,.053],[0,h*.52,.06],[f*.129,-.018,.058],.022,.013,ink)
  taper(tired,[-f*.105,h+.081,.031],[0,h+.021,.043],[f*.131,h+.024,.038],dad?.031:.02,.014,ink)
  taper(shut,[f*.108,.074,.027],[f*.037,.023,.059],[-f*.098,-.004,.061],.018,.024,ink)
  taper(shut,[-f*.098,-.004,.061],[f*.046,-.013,.061],[f*.117,-.074,.047],.021,.012,ink)
  taper(shut,[-f*.114,.084,.056],[0,.157,.056],[f*.136,.185,.035],dad?.033:.024,.012,ink)
  if(teen){
   const specs=group(p,x,y,.432);specs.rotation.y=f*.32
   for(const l of sides){
    beam(specs,[-.146,l*.135,.087],[.146,l*.135,.087],.018,ink)
    beam(specs,[l*.157,-.117,.086],[l*.157,.117,.086],.017,ink)
    for(const s of sides)egg(specs,l*.151,s*.13,.087,.021,.018,.021,ink)
   }
   beam(p,[f*.36,-.027,.438],[f*.5,-.016,0],.018,ink)
  }
  if(dad)taper(p,[0,-.235,.501],[.13*f,-.232,.503],[.251*f,-.333,.407],.045,.025,hair)
 }
 if(teen)beam(p,[-.057,-.029,.564],[.057,-.029,.564],.019,ink)
 egg(p,0,-.178,.485,.037,.028,.024,skin)
 const mouth=dad?-.317:-.277
 taper(normal,[-.126,mouth,.473],[0,mouth-.092,.522],[.126,mouth,.474],.012,.009,'#6c291e')
 if(!dad)egg(normal,0,mouth-.028,.497,.08,.02,.006,'#fff6df')
 egg(weary,0,mouth-.022,.497,.068,.041,.014,'#682331')
 egg(weary,0,mouth-.039,.51,.04,.012,.007,'#e4877b')
 egg(flinch,0,mouth-.024,.5,.129,.05,.017,'#52202f')
 egg(flinch,0,mouth-.017,.513,.11,.022,.008,'#fff6df')
 egg(p,0,.151,-.078,.525,.515,.489,hair)
 egg(p,0,-.005,-.186,.49,.433,.367,hair)
 for(let j=0;j<13;j++){
   const a=j*tau/13,s=S(a),c=C(a)
   const back=c<0
   const len=dad?.027:kid?.141:.183
   const z=c*.433-.04,y=back?-.204:.21
   const b=back?-.21:.24+.065*S(j*3)
   const vec=[s*(.48+len*.74)-.073,y-(back?.088:.14)-len*(.5+.5*C(j*4)),z*1.07]
   taper(p,[s*.29,.389,c*.286],[s*.528+.1,b,z*1.27],vec,dad?.12:.161,.004,j%3===0?'#312136':hair,false,5)
 }
 for(let j=0;j<9;j++){
   const a=j*tau/9
   taper(p,[0,.51,-.06],[.29*S(a),.682+.07*C(j),.32*C(a)],[.50*S(a)+.078,dad?.41:.456+.182*S(j*5),.487*C(a)],.119,.004,j%2?'#2d1d30':hair)
 }
 if(!dad){
  taper(p,[-.32,.4,.232],[.068,.507,.565],[.12,.129,.503],.136,.005,'#261b2d')
  taper(p,[.268,.486,.241],[.36,.336,.521],[.28,.115,.453],.112,.006,hair)
  taper(p,[-.104,.576,.054],[-.107,.858,0],[.278,.745,.064],.083,.005,'#291c31')
 }
 if(gear){
   ring(p,0,.197,0,.527,.024,gilt,26,false)
   charm(p,0,.236,.534,.085,bright[id])
   for(const f of sides){
    gem(p,f*.424,.321,.334,.071,.208,.054,gilt,false).rotation.z=-f*.49
    gem(p,f*.487,.252,.193,.074,.135,.05,lightGold,false).rotation.z=-f*.67
   }
 }
 for(let j=0;j<(dad?10:16);j++){
   const a=j*tau/(dad?10:16),c=C(a),b=S(a),z=c*.471-.08
   const back=c<-.125
   if(!back)continue
   const start=[b*.225,.517,c*.275-.078],cen=[b*.56+.13,.34+.164*C(j),z*1.24]
   const end=[b*.548-.012+.072*S(j),dad?-.147+.063*S(j*2.3):-.21+.174*S(j*2.65),z*(dad?.861:1.021)]
   taper(p,start,cen,end,dad?.065:.087,.004,j%3?'#231522':'#432339',false,7)
   if(!dad&&j%3===1)taper(p,[start[0],start[1]+.026,start[2]-.05],[cen[0]-.013,cen[1]+.045,cen[2]-.11],[end[0],end[1]+.119,end[2]-.086],.015,.001,j%2?'#432533':'#563234')
 }
 batch(p)
 for(const face of [normal,weary,flinch]){
   batch(face);p.add(face);face.visible=face===normal
 }
 return (down,hit)=>{
   flinch.visible=hit
   weary.visible=down&&!hit
   normal.visible=!flinch.visible&&!weary.visible
 }
}
// Track the live hand and weapon transforms. The cast blooms at the hand before it leaves the hero.
function focusLight(prop,hand,id){
 const kid=id===2,ready=group(hand,0,-.433,.03),draw=group(prop,kid?.094:0,kid?0:.542,kid?.063:.132)
 const spark=lightmap(draw,0,0,.044,1.86,'white',0)
 const echo=lightmap(ready,0,0,.032,1.237,'white',0)
 const orbit=group(ready)
 for(let i=0;i<2;i++){
   const circle=disk(orbit,0,0,0,.317+i*.116,.017,i?'#fff8dd':lightGold)
   circle.rotation.y=i*.981
 }
 if(id===0)king(orbit,0,0,.008,.071)
 else if(id===1)for(let j=0;j<4;j++){
    const a=j*pi/2
    gem(orbit,.338*S(a),.338*C(a),0,.054,.136,.028,lightGold).rotation.z=-a
 }
 else{
   const ray=group(draw)
   gem(ray,.24,0,0,.812,.024,.031,'#ffffdf')
   gem(ray,.941,0,0,.237,.083,.046,'#ffdc70')
   ray.rotation.y=-.545
   ray.rotation.z=.125
 }
 batch(orbit)
 return (shot,a)=>{
   draw.visible=ready.visible=a>.016
   if(!draw.visible)return
   const key=shot.key,t=magic[id][key].color
   const flicker=.853+.143*S(shot.elapsed*.019)
   spark.material.color.set(t);echo.material.color.set(t)
   spark.material.opacity=a*flicker;echo.material.opacity=a*(1.22-flicker*.358)
   const scale=.281+.746*a
   orbit.rotation.set(a*1.418,a*(id===0?2:4.319),id===0?-.139:a*2.617)
   ready.scale.setScalar(scale*(key===4?1.084:.842))
   draw.scale.setScalar(scale*(kid?1.057:1))
 }
}
export function makeHero(root,id,gear=false){
 const pivot=group(root),model=group(pivot),body=group(model),head=group(body,0,2.365,0),suit=group(body)
 const shineColor=['#4cffff','#53ffd1','#ffec57'][id]
 const c=gear?['#9fe5ff','#033435','#fff079'][id]:tint[id],d=gear?['#f8faff','#131831','#ff9615'][id]:base[id],gold=gear?['#bffaff','#39ebc1','#fff2af'][id]:gilt
 const height=[1.072,1.035,.841][id]
 model.scale.set(height*.948,height*1.133,height*.948)
 const feet=[],arms=[]
 const adult=id===1,kid=id===2
 const w=adult?.502:.392
 shadow(pivot,0,.025,0,1.78,1.21,.52)
 const expression=face(head,id,gear);head.scale.setScalar([.788,.704,.921][id]);head.scale.y*=.852;head.position.y=kid?2.255:adult?2.176:2.213
 const cloth=cape(body,id,gear)
 const top=lathe(suit,0,0,0,[[.33,.888],[.378,1],[.32,1.185],[w,1.65],[.32,1.822],[.21,1.9]],d,16)
 top.scale.z=.767
 egg(suit,0,1.512,0,w,.343,.311,gear?chrome:c)
 tube(suit,0,1.82,0,.312,.235,.191,c,16)
 egg(suit,0,1.844,0,.454,.138,.356,c)
 egg(suit,0,1.829,-.17,.415,.201,.257,c)
 for(const f of sides){
   const ac=group(suit,f*.165,1.5,.277)
   ac.scale.z=.37
   egg(ac,0,0,0,.203,.206,.125,gear?chrome:d)
   beam(suit,[f*.325,1.716,.167],[f*.02,1.367,.312],.028,gold)
 }
 charm(suit,0,1.595,.352,.106,bright[id])
 egg(suit,0,1.106,0,.39,.096,.309,'#5d301f')
 box(suit,0,1.111,.318,.165,.14,.069,gold,.02)
 egg(suit,.323,1.034,.144,.131,.144,.111,'#8b4431')
 tube(suit,.29,1.087,.192,.054,.054,.072,gilt,8)
 if(kid)for(const f of sides){
  tube(suit,f*.197,1.507,-.354,.099,.107,.446,gold,10)
  tube(suit,f*.197,1.334,-.354,.122,.082,.138,metalBlue,12)
  egg(suit,f*.197,1.62,-.425,.08,.09,.056,bright[id],true)
 }
 batch(suit)
 for(let f of sides){
   const hip=group(model,.202*f,1.015,0)
   const thigh=group(hip),shin=group(hip,0,-.435,0)
   egg(thigh,0,-.196,0,.187,.323,.172,'#231f3f')
   tube(thigh,0,-.391,0,.154,.121,.105,c,10)
   batch(thigh)
   egg(shin,0,-.195,0,.148,.288,.148,gear?chrome:d)
   egg(shin,0,-.012,.092,.158,.172,.113,gold)
   egg(shin,0,-.012,.114,.13,.136,.11,gear?c:d)
   egg(shin,0,-.422,.097,.187,.142,.258,c)
   egg(shin,0,-.513,.084,.192,.06,.269,ink)
   egg(shin,0,-.469,.117,.191,.033,.252,gold)
   ring(shin,0,-.273,0,.14,.03,gold,16,false)
   for(const y of [-.102,-.264,-.406])tube(shin,0,y,0,.152,.162,.039,gold,10)
   gem(shin,0,-.195,-.152,.058,.167,.045,chrome,false)
   batch(shin)
   feet.push({hip,shin,f})
   const shoulder=group(body,f*(w+.027),1.67,0),upper=group(shoulder)
   egg(upper,0,-.19,0,.14,.295,.16,d)
   egg(upper,0,0,0,.249,.201,.249,gold)
   egg(upper,0,.045,0,.248,.197,.246,gear||adult?chrome:c)
   if(!id)king(upper,0,.05,.254,.042)
   else charm(upper,0,.066,.244,.067,bright[id])
   const pauldron=group(upper);pauldron.rotation.z=f*(-.23)
   for(let j=0;j<(gear?4:3);j++){
    const plate=group(pauldron,0,.153-j*.127,-.009)
    const width=(kid?.21:.248)+.031*j
    plate.scale.x=1-j*.056
    tube(plate,0,-.018,0,width*.84,width,.124,j%2?d:adult?'#1c253d':c,12)
    tube(plate,0,-.069,0,width*.975,width*1.056,.032,gold,12)
    for(let a of sides)gem(plate,.035*f,-.02,a*width*.96,.058,.079,.025,j===0?bright[id]:gold,j===0)
   }
   for(let j=0;j<(gear?3:2);j++){
    const mx=f*(.167+.064*j)
    taper(upper,[f*.062,.078-j*.058,0],[mx*1.55,.118-j*.026,.013],[mx*1.76,.282-j*.093,-.13],.093,.004,j%2?gold:d)
    taper(upper,[f*.07,.126-j*.06,-.046],[mx*1.62,.152-j*.044,-.063],[mx*1.76,.291-j*.093,-.13],.035,.002,lightGold)
   }
   if(!kid)charm(upper,0,.041,-.273,.083,bright[id])
   if(gear)for(let j=0;j<2;j++)gem(upper,f*.197,-j*.136,0,.143,.143,.176,gold,false)

   batch(upper)
   const arm=group(shoulder,0,-.374,0),gauntlet=group(arm)
   tube(gauntlet,0,-.178,0,.13,.094,.354,gear?chrome:night,10)
   ring(gauntlet,0,-.257,0,.127,.026,gold,12,false)
   tube(gauntlet,0,-.153,0,.143,.139,.162,c,10)
   egg(gauntlet,0,-.381,0,.141,.151,.131,'#392436')
   charm(gauntlet,0,-.156,.139,.055,bright[id]);batch(gauntlet)
   shoulder.rotation.z=f*.113
   arms.push({shoulder,arm,f})
 }
 let halo,tail,spark
 if(gear){
   const aura=group(body,0,1.884,-.523)
   halo=group(aura)
   disk(halo,0,.412,0,.733,.024,shineColor)
   disk(halo,0,.412,0,.818,.009,lightGold)
   for(let j=0;j<12;j++){
     const a=tau*j/12
     gem(halo,.771*S(a),.412+.771*C(a),0,.051,j%3?.092:.176,.046,j%3?shineColor:lightGold).rotation.z=-a
   }
   batch(halo)
   const fins=group(aura)
   for(let f of sides){
     for(let j=0;j<4;j++){
      const edge=(kid?1.142:adult?.923:1.169)-j*.078
      const top=(kid?.88:adult?.538:.707)-j*.349
      const m=[f*(.777-j*.03),top*.25,-.102]
      const end=[f*edge,top,-.047-j*.037]
      taper(fins,[f*.192,-.247,-.035],m,end,.123,.004,j%2?gold:d)
      taper(fins,[f*.214,-.275,-.155],[m[0],m[1]-.024,-.234],[end[0],end[1],end[2]-.012],.042,.001,shineColor,true)
     }
     gem(fins,f*.487,-.14,-.167,.123,.293,.142,shineColor)
   }
   batch(fins)
   tail=lightmap(aura,0,-.816,-.64,2.43,shineColor,.28)
   spark=group(pivot)
   for(let j=0;j<14;j++)gem(spark,.86*S(j*2.373),.26+(j%9)*.243,.86*C(j*2.373),.021,.076,.021,j%2?shineColor:lightGold)
   batch(spark)
   ring(pivot,0,.068,0,.721,.015,shineColor)
   ring(pivot,0,.069,0,.684,.009,lightGold)
 }
 const prop=group(model)
 equip(prop,id,gear)
 prop.scale.setScalar(adult?1.025:kid?1.157:1.093)
 costume(model)
 const shine=lightmap(prop,0,0,.084,.75,bright[id],.54)
 const light=focusLight(prop,arms[1].arm,id)
 const impactMaterials=[]
 model.traverse(o=>{if(o.material?.emissive)impactMaterials.push(o.material.emissive)})
 function animate(t,run,cast=0,hurt=0,fight=false,phase=0,shot=null,knee=0,fold=0){
   const step=phase||t*9+id
   const swing=S(step),wave=S(t*2.5+id),p=Math.sin(cast*pi)
   body.position.y=.031*wave+.058*Math.abs(swing)*run+.071*p
   const breath=S(t*4.93+id*1.7),slouch=Math.max(knee,fold)
   expression(knee>.29,hurt>.16||fold>.78)
   const jolt=hurt*hurt
   for(const light of impactMaterials)light.setRGB(.27*jolt,.014*jolt,.008*jolt)
   const lean=.095*run-(adult?.194:kid?.375:.288)*hurt+.112*p+(.267+.059*breath)*knee+.358*fold*(1-.5*knee)
   body.rotation.x=lean
   // Pivot the torso about the pelvis, keeping the belt attached to the thighs.
   body.position.z=-.974*S(lean)
   body.position.y+=.974*(1-C(lean))+.035*breath*knee
   body.rotation.z=(id===1?-1:1)*(.089*slouch-.128*hurt)
   // The archer twists away, the paladin brings his guard up, the heavy
   // stance absorbs the hit through the back leg. The game position stays fixed.
   body.rotation.y=swing*.082*run-p*.27+(kid?-.384:adult?-.193:.337)*hurt
   head.rotation.y=.101*S(t*1.21+id)+swing*.067*run+(kid?.273:adult?-.156:.159)*hurt
   head.rotation.x=-.065+.034*S(t*2.08)+.13*run+.242*knee+.116*fold-.188*hurt-.043*breath*knee
   for(let {hip,shin,f} of feet){
     hip.rotation.x=f*(swing*.636*run+(fight?.18:0))-.024
     hip.rotation.x+=(f<0?-1.44-hip.rotation.x:.075-hip.rotation.x)*knee+f*.23*hurt
     hip.rotation.z=f*(.071+.124*knee+(adult?.136:.034)*hurt)
     const flex=.05+Math.max(0,-C(step)*f)*.694*run
     shin.rotation.x=flex+((f<0?1.415:1.455)-flex)*knee+.26*hurt
   }
   for(let {shoulder,arm,f} of arms){
    shoulder.rotation.z=f*(.145+(fight?.18:0)+p*.48)
    shoulder.rotation.x=-f*swing*.57*run-.12-.57*p
    arm.rotation.x=-.35-.21*C(step)*run-(fight?.43:0)-p*.352
    const brace=f===-1
    shoulder.rotation.x+=hurt*(brace?-.82:-.52)+slouch*((brace?-.66:-.47)-shoulder.rotation.x)
    shoulder.rotation.z+=f*(kid?.57:adult?.22:.172)*hurt-(brace?-.084:.57)*slouch
    shoulder.rotation.y=(brace?-.27*knee:-.9*slouch)+(kid?.081:adult?.35:brace?.429:-.934)*hurt
    arm.rotation.x+=slouch*((brace?-.53:-1.72)-arm.rotation.x)-.326*hurt
   }
   const key=shot?.key??-1,charge=shot?Math.sin(shot.charge*pi*.5)*Math.max(0,1-shot.release*4):0
   const lift=key===1||key===4
   light(shot,charge)
   if(shot){
     const turn=charge*(kid?(key===0?-.622:-.457):adult?(key===2?.86:.534):key===2?.2:-.236)
     body.rotation.y+=turn
     head.rotation.y-=turn*.81
     head.rotation.x+=.095*charge
     body.position.y-=(adult?.156:.067)*charge
     for(const {shoulder,arm,f} of arms){
       shoulder.rotation.x-=charge*(kid?(f===1?.787:1.287):lift?1.374:.876)
       shoulder.rotation.z+=f*charge*(lift||adult?.715:.238)
       arm.rotation.x-=charge*(f===1?.296:.641)
       if(kid){
         shoulder.rotation.z+=f*.217*p
         if(f===1){arm.rotation.x-=charge*.466;shoulder.rotation.z-=charge*.419}
       }else if(adult&&(key===2||key===3)){
         shoulder.rotation.x-=f===-1?.572*charge:.145*p
         shoulder.rotation.z-=f*.298*charge
       }else if(!adult&&key===2)shoulder.rotation.x-=charge*(f===1?.569:.182)
     }
   }
   if(!fight){
     prop.position.set(-.32,1.92+.058*swing*run,-.548)
     prop.rotation.set(.207+run*.15,0,-2.44+.041*swing*run)
     if(kid){prop.position.set(.281,1.31,-.58);prop.rotation.set(.087,.18,-.67)}
   }else{
     const hand=arms[0]
     const pos=new T.Vector3(0,-.395,0)
     model.worldToLocal(hand.arm.localToWorld(pos))
     prop.position.copy(pos)
     if(kid)prop.rotation.set(.126+.418*charge,-.5+charge*.537,-.45-p*.21+charge*.389)
     else prop.rotation.set(.33+p*.891-.226*charge,p*1.09+.214*charge,1.04-p*.947-charge*.846)
     prop.rotation.z+=hurt*(kid?.125:adult?.392:-.749)
     prop.rotation.z+=slouch*((kid?-1.604:1.622)-prop.rotation.z)
     prop.rotation.x-=.261*slouch
     if(kid)prop.position.y+=.141*slouch
     prop.rotation.y+=hurt*.422-.536*slouch
   }
   shine.material.opacity=charge*.85+p*.95+(gear?.78:.055)
   if(gear){halo.rotation.z=t*.38;tail.material.opacity=.27+.16*S(3*t);spark.rotation.y=t*.984;spark.position.y=.11+.195*S(t*2.2)}
   model.rotation.z=(kid?.184:adult?-.071:.101)*hurt+(kid?.114:-.143)*p
   model.position.z=p*(kid?.215:adult?(lift?.611:1.442):.788)-(kid?.539:adult?.21:.371)*hurt-.096*fold
   model.position.y=p*(kid?(key>=3?1.11:.578):adult?(key===3?.801:.17):.227)
   if(fight){body.rotation.y-=p*(adult?.85:.375);body.rotation.x+=p*.147}
   model.position.x=(kid?.188:adult?-.052:.103)*hurt
   model.position.y+=height*1.133*((kid?.204:adult?.011:.08)*hurt-.396*knee)
   cloth(t,run,knee)
 }
 function celebrate(t){
   const smooth=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)}
   const greet=smooth((t-.33)/.77)-smooth((t-1.42)/.49)
   const cheer=smooth((t-1.82)/.52)
   const pull=smooth((t-.04)/.85)
   const wave=S(t*5+id*1.6)
   const leap=Math.max(0,S((t-1.94)*5.85))*(t>1.94&&t<3.49?1:0)
   const side=id-1
   pivot.position.set(side*(2.85-.51*pull+.15*cheer),leap*(kid?.73:.41),kid?.075:0)
   pivot.rotation.y=-side*(.28+greet*.22-.19*cheer)
   prop.visible=false
   body.rotation.x=.08*greet-.08*cheer+.048*wave
   body.rotation.z=side*(.1*greet+.051*cheer*wave)
   head.rotation.y=-side*.19*greet+side*.12*cheer
   head.rotation.x=-.093+.046*wave
   for(const {shoulder,arm,f} of arms){
     const center=adult||side!==f
     const goal=adult?(f===1?1.827:2.03):kid?2.549:2.067
     shoulder.rotation.z=f*(.21+greet*(center?goal-.21:.45)+cheer*(2.29+.195*wave))
     shoulder.rotation.x=-.16-.08*greet-.21*leap
     arm.rotation.x=-.33+.21*greet-.24*leap
     arm.rotation.z=f*(.26*greet+.119+.133*wave*cheer)
   }
   for(const {hip,shin,f} of feet){
     hip.rotation.z=f*(.12+leap*.21)
     hip.rotation.x=side*f*.08+.36*f*leap
     shin.rotation.x=.039+.66*leap
   }
   cloth(t,.47*leap)
 }
 function glint(out){
   return prop.localToWorld(out.set(kid?.321:0,kid?0:adult?1.168:1.31,kid?.043:.119))
 }
 return {pivot,animate,celebrate,glint}
}
const metalBlue='#1f2758'
