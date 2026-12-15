import {crownOf} from './relics.js'
import {metamorphosis} from './evolution.js'
import {costume} from './costume.js'
import {T,egg,group,tube,beam,gem,disk,taper,polygon,lathe,charm,ring,shadow,lightmap,gilt,lightGold,chrome,ink,pi,S,C,tau,batch,sides} from './shape.js'
import {bosses} from '../src/content.js'
const obs='#221846',amethyst='#6235ae',black='#120d30'
const colors=[
 ['#cf2a3f','#ff842c','#fff697'],['#30225d','#764acb','#ff44de'],['#3f46db','#ac5fff','#ffb2ff'],['#13379b','#246bd4','#45fff1'],
 ['#33244d','#ef9f37','#80faee'],['#24453e','#138f7f','#61ff97'],['#171435','#622097','#ff49ef'],['#17225b','#6947be','#17f4f1'],['#132d32','#348357','#b7ff45'],['#160e32','#611980','#fd3d82']
]
export const bossColor=n=>colors[n-1][2]
function eye(o,x,y,z,k,f,tint){
 const m=group(o,x,y,z);m.rotation.z=f*.33;m.rotation.y=f*.18
 egg(m,0,0,0,k*.71,k*.365,k*.307,'#0e0b22')
 egg(m,0,0,.15*k,k*.519,k*.218,k*.26,tint,true)
 egg(m,0,0,.42*k,.059*k,.168*k,.05*k,'#250b41',true)
 egg(m,-.128*k,.045*k,.452*k,.069*k,.062*k,.031*k,'#fffaff',true)
}
function crown(p,x,y,z,w) {
 const o=group(p,x,y,z);o.scale.setScalar(w)
 tube(o,0,0,0,.744,.69,.266,gilt,12)
 for(let j=0;j<7;j++){
   const a=j*tau/7
   const obj=gem(o,S(a)*.737,.284,C(a)*.737,.153,j?.45:.72,.089,gilt,false)
   obj.rotation.y=a;obj.rotation.x=.268
 }
 charm(o,0,.27,.846,.153,'#f25bff')
}
function wing(root,f,c,c2,bird=false){
 const o=group(root);o.scale.x=f
 const col=bird?'#ffd951':c2
 if(bird){
   for(let j=0;j<8;j++){
     const u=j/7,l=4-1.84*u
     const from=[.16+.6*u,.25-.86*u,0],middle=[l*.68,.16-1.46*u,-.03],end=[l,2.22-4.43*u,-.6]
     taper(o,from,middle,end,.404-.151*u,.011,j%2?col:c2,false,7)
     taper(o,[from[0],from[1],.116],[middle[0],middle[1]+.075,.085],end,.17,.006,j%2?'#ff6332':lightGold,true,6)
   }
 }else{
   polygon(o,[[0,.4],[2.38,2.4],[4.3,2.99],[3.21,1.05],[3.5,-.12],[2.61,.28],[2.13,-.97],[1.24,-.6],[.61,-1.43],[.27,-.42]],.117,c2)
   for(const [x,y] of [[4.37,3.1],[3.5,-.17],[2.12,-1.08],[.61,-1.48]]){
     taper(o,[0,.04,.1],[2.18,2.39,.27],[x,y,.19],.148,.013,c,false)
     taper(o,[0,.04,.28],[2.18,2.39,.38],[x,y,.21],.049,.005,gilt,false)
   }
 }
 taper(o,[0,.12,0],[1.54,1.18,.17],[2.7,2.28,-.44],.4,.076,c)
 gem(o,.631,.593,.386,.202,.33,.12,col)
 batch(o)
 return o
}
function beast(parent,stage,patrol,colors){
 const [dark,light,glow]=colors,enh=stage>6
 const body=group(parent)
 egg(body,0,2.26,-.53,1.64,1.44,2.16,dark)
 egg(body,0,2.48,.56,1.64,1.413,1.313,light)
 egg(body,0,2.081,.78,1.409,1.282,1.32,dark)
 charm(body,0,1.94,2.111,.413,glow)
 for(const f of sides){
  const x=f*1.247
  egg(body,x,1.699,-1.23,.886,1.175,1.16,dark)
  egg(body,f*1.578,.47,-.848,.739,.48,.95,light)
  egg(body,x,2.38,.818,.77,.936,.928,light)
  for(let j=0;j<3;j++){
    const y=2.7-j*.363
    const armor=group(body,f*(1.58+.142*j),y,1.29+j*.256)
    armor.rotation.z=f*.654
    gem(armor,0,0,0,.546,.975,.445,enh?gilt:light,false)
    gem(armor,0,0,.09,.521,.924,.443,dark,false)
    gem(armor,0,0,.535,.084,.471,.061,glow)
  }
  beam(body,[x,2.48,.8],[f*2,.54,2.077],.674,dark,false,.476)
  egg(body,f*1.84,1.33,1.72,.71,.816,.72,enh?gilt:light)
  egg(body,f*1.87,1.27,1.793,.687,.678,.706,dark)
  egg(body,f*2.012,.524,2.166,.988,.609,1.043,dark)
  if(enh)for(let j=0;j<3;j++)gem(body,f*(1.42+.38*j),2.49-.3*j,1.23,.3,.789,.45,gilt,false).rotation.z=-f*.56
  for(let i=-1;i<=1;i++){
    const a=f*(2+i*.535)
    egg(body,a,.429,2.919,.358,.413,.497,light)
    taper(body,[a,.445,3.304],[a,.465,3.66],[a,.039,3.696],.152,.006,glow,true)
  }
 }
 batch(body)
 const tail=group(parent,0,2.3,-1.65)
 taper(tail,[0,0,0],[3.9,0,-2.3],[3.52,2.36,-1.2],.252,.142,dark)
 taper(tail,[3.52,2.36,-1.2],[3.27,3.73,-1],[2.251,2.77,-1],.142,.185,light)
 gem(tail,2.28,2.706,-1,.222,.433,.22,glow)
 batch(tail)
 const head=group(parent,0,3.33,1.318)
 egg(head,0,0,0,1.411,1.358,1.217,dark)
 egg(head,0,.28,.281,1.192,1.041,1.045,light)
 for(const f of sides){
  taper(head,[f*.806,.57,0],[f*1.536,1.256,.06],[f*1.754,2.012,.082],.59,.02,dark)
  taper(head,[f*.987,.76,.42],[f*1.556,1.461,.35],[f*1.665,1.813,.19],.26,.035,'#d768fc',true)
  taper(head,[f*.16,.182,1.24],[f*.713,.647,1.11],[f*1.401,.783,.436],.137,.033,enh?gilt:'#955fff')
  eye(head,f*.544,.018,1.101,.809,f,glow)
  for(let k=0;k<4;k++){
    const xx=.27+.171*k
    taper(head,[f*xx,.38,.931],[f*(xx+.331),.802,.898],[f*(xx+.173),1.49-k*.08,.297],.162,.012,k%2?dark:light)
    taper(head,[f*xx,.35,1.061],[f*(xx+.356),.837,.982],[f*(xx+.155),1.509-k*.08,.317],.045,.003,k%2?glow:gilt,k%2===1)
  }
  egg(head,f*.297,-.479,.995,.498,.349,.451,enh?'#ddc3d3':'#bca7e2')
  taper(head,[f*.516,-.57,1.31],[f*.475,-.808,1.38],[f*.461,-.901,1.417],.077,.01,chrome)
 }
 gem(head,0,-.39,1.458,.221,.159,.103,ink,false)
 if(enh)crown(head,0,.993,.45,1.17)
 charm(head,0,.656,1.207,.192,glow)
 batch(head)
 patrol.push(t=>{tail.rotation.x=.193*S(t*2.7);tail.rotation.y=.17*C(t*2);head.rotation.x=.042+.08*S(2*t);head.rotation.y=.12*C(t*1.2)})
 return head
}
function skyCreature(parent,type,enh,patrol,cols){
 const [dark,light,glow]=cols,bird=type==='phoenix'
 const body=group(parent,0,3.252,-.082)
 const trunk=group(body)
 if(bird){
   egg(trunk,0,-.4,0,1.05,1.46,.981,dark)
   egg(trunk,0,-.35,.25,.832,1.048,.9,light)
   for(let i=-2;i<=2;i++)taper(trunk,[0,-.42,-.533],[1.25*i,-2.64,-1.484],[1.67*i,-1.8-.45*Math.abs(i),-1.24],.367,.011,i%2?light:gilt)
 }else{
   taper(trunk,[0,.12,.326],[-1.62,-2.265,0],[0,-2.411,-.171],.793,.958,dark)
   taper(trunk,[0,-2.411,-.171],[4.87,-2.782,-2.54],[3.487,.423,-2.59],.958,.278,dark)
   for(let j=0;j<5;j++){
    const a=j/4
    const o=egg(trunk,-.642*Math.sin(a*3),-2.493*a,.134,.844+.111*a,.533,.863,light)
    o.rotation.z=-.36*Math.cos(a*3)
   }
   for(let f of sides)taper(trunk,[3.49,.35,-2.6],[3.47+f*.55,1.01,-2.38],[3.5+f*1.11,1.358,-2.87],.265,.03,light)
 }
 charm(trunk,0,-.853,1.14,.46,glow);batch(trunk)
 const head=group(body,0,.689,.592)
 egg(head,0,.034,0,bird?.858:1.225,.994,1.162,dark)
 if(bird){
  taper(head,[0,-.158,.805],[0,-.199,1.67],[0,-.702,1.598],.377,.016,gilt)
  for(let i=-1;i<=1;i++)taper(head,[i*.288,.413,.235],[i*.474,1.216,.281],[i*.805,1.826-.274*Math.abs(i),-.61],.305,.01,'#ff9839',true)
 }else{
  egg(head,0,-.396,.871,.895,.483,1.145,light)
  egg(head,0,-.717,.824,.768,.214,1.044,'#b8e9ff')
  for(let f of sides){
   taper(head,[f*.68,.45,-.262],[f*1.336,1.047,-.746],[f*1.67,1.6,-1.422],.34,.057,gilt)
   taper(head,[f*.525,-.31,1.69],[f*2.001,-1.365,1.804],[f*2.47,.01,1.29],.079,.001,glow,true,8)
   for(let i=0;i<3;i++)taper(head,[f*.67,-.639,1.27-i*.346],[f*.675,-.637,1.441-i*.346],[f*.668,-.888,1.43-i*.346],.092,.003,chrome)
   for(let j=0;j<4;j++)taper(head,[f*.781,.516-j*.3,0],[f*1.71,.871-j*.43,-.38],[f*2,1.27-j*.73,-1.49],.203,.026,light)
  }
  if(enh)crown(head,0,.778,.153,1.1)
 }
 for(let f of sides)eye(head,f*(bird?.447:.626),.134,.916,bird?.526:.661,f,glow)
 charm(head,0,.541,1.058,.178,glow);batch(head)
 for(const f of sides){
   const fin=wing(body,f,dark,light,bird)
   fin.position.set(.651*f,-.28,-.28)
   if(!bird)fin.scale.multiplyScalar(.8)
   patrol.push(t=>{fin.rotation.z=f*(S(2.86*t)*.198+.08);fin.rotation.y=f*.236})
 }
 patrol.push(t=>{body.position.y=3.32+S(t*2.86)*.224;head.rotation.x=.141+.119*S(t*2);head.rotation.y=.162*C(t*1.57)})
 return head
}
function mystic(parent,type,patrol,cols){
 const [dark,light,glow]=cols
 const boss=group(parent,0,3.95,0)
 const body=group(boss)
 egg(body,0,.127,0,1.44,1.263,1.433,light)
 egg(body,0,-.14,0,1.416,1.041,1.581,dark)
 disk(body,0,0,1.466,.666,.09,gilt,false)
 egg(body,0,0,1.477,.544,.513,.293,glow,true)
 gem(body,0,0,1.791,.166,.417,.051,ink,false)
 if(type==='jelly'){
   lathe(body,0,0,0,[[.08,1.9],[.94,1.78],[1.581,1.345],[1.909,.786],[2.211,.36],[2.27,.176],[2.2,.12],[.06,.042]],light,22)
   ring(body,0,.173,0,2.271,.059,glow)
   for(let i=0;i<11;i++){
    const k=i*tau/11,f=group(boss,1.568*C(k),.16,1.568*S(k))
    taper(f,[0,0,0],[.794,-1.56,.2],[-.15,-2.943+.49*S(k),0],.17,.056,i%2?light:'#368eed')
    gem(f,-.13,-2.91+.49*S(k),0,.148,.297,.148,glow)
    batch(f)
    patrol.push(t=>{f.rotation.z=.217*C(k+t*2.16);f.rotation.x=.147*C(k+t*1.87)})
   }
 }else{
   for(let j=0;j<3;j++){
     const r=group(boss)
     disk(r,0,0,0,1.793+j*.209,.069,j===0?glow:gilt,j===0)
     for(let k=0;k<12;k++)gem(r,C(k*pi/6)*(1.81+j*.22),S(k*pi/6)*(1.81+j*.22),0,.087,.149,.09,k%3?chrome:glow).rotation.z=k*pi/6-pi/2
     batch(r)
     patrol.push(t=>{r.rotation.set(.36+C(t*.6+j*3)*.504,.57*S(t*.77+j*2),t*.33*(j+1))})
   }
 }
 batch(body);patrol.push((t,attack)=>{boss.rotation.z=attack*(type==='orb'?1.93:.311);boss.position.y=3.584+.34*C(t*1.97);body.rotation.y=S(t*.86)*.3})
 return boss
}
function titan(parent,type,enh,patrol,cols){
 const [dark,light,glow]=cols,king=type==='emperor'
 const torso=group(parent),b=group(torso)
 egg(b,0,2.68,0,1.765,1.63,1.05,dark)
 if(king){
   lathe(b,0,0,0,[[1.76,.11],[1.52,.452],[1.04,1.59],[1.32,3.041]],light)
   for(const f of sides){
     const w=wing(torso,f,'#161128',light)
     w.position.set(.629*f,2.896,-.48)
     patrol.push(t=>{w.rotation.z=f*(.214+.135*S(t*1.72))})
   }
 }
 for(const f of sides){
  if(!king){
   egg(b,.837*f,.931,0,.664,1.121,.765,light)
   egg(b,.981*f,.456,.293,.798,.429,.91,dark)
  }
  const arm=group(torso,f*1.67,3.326,.027)
  egg(arm,0,0,0,1.047,.894,.927,enh?gilt:light)
  egg(arm,0,-.177,.17,1.024,.862,.87,dark)
  beam(arm,[0,-.11,0],[.332*f,-1.75,.592],.632,light,false,.447)
  egg(arm,.388*f,-1.846,1.03,.842,.92,.92,dark)
  ring(arm,.302*f,-1.44,.706,.877,.073,glow)
  for(let i=-1;i<=1;i++)egg(arm,.389*f+.44*i,-2.1,1.648,.258,.472,.333,light)
  for(let j=0;j<3;j++)gem(arm,f*(.11+j*.294),.667,.072,.222,.736-j*.127,.363,light,false).rotation.z=-f*.521
  if(enh)charm(arm,0,-.066,1.089,.298,glow)
  batch(arm)
  patrol.push(t=>{arm.rotation.x=-.18-.209*C(t*2.16+f);arm.rotation.z=f*(.183+.079*S(t*1.77))})
  gem(b,f*.874,3.156,.828,.905,.713,.201,light,false).rotation.z=f*.53
 }
 charm(b,0,2.964,1.228,.6,glow)
 egg(b,0,4.262,.273,1.165,1.208,.972,dark)
 for(const f of sides){
   eye(b,f*.46,4.278,1.214,.736,f,glow)
   taper(b,[f*.81,4.599,.048],[f*1.646,4.927,-.253],[f*1.682,5.927,-.326],.301,.016,enh?gilt:chrome)
 }
 gem(b,0,4.451,1.263,.241,1.026,.154,gilt,false)
 if(enh)crown(b,0,5.131,.363,1.198)
 if(king){
   disk(b,0,4.081,-.908,2.334,.081,gilt,false)
   for(let i=0;i<15;i++)gem(b,C(tau*i/15)*2.47,4.081+S(tau*i/15)*2.47,-.909,.184,.446,.145,glow).rotation.z=tau*i/15+pi/2
 }
 batch(b);patrol.push(t=>torso.position.y=.082*(1+C(t*1.86))+(king?.37:0))
 return torso
}
export function boss(root,n,stage={}){
 const pivot=group(root,0,0,-6.99),carrier=group(pivot),patrol=[],type=bosses[n-1].kind
 const cols=stage.tone?colors[n-1].map((c,i)=>i===2?stage.tone:"#"+new T.Color(c).lerp(new T.Color(stage.tone).multiplyScalar(i?.68:.18),.76).getHexString()):colors[n-1]
 shadow(pivot,0,.03,.59,7.5,6,.65)
 let anchor
 if(type==='cat')anchor=beast(carrier,n,patrol,cols)
 else if(type==='phoenix'||type==='dragon')anchor=skyCreature(carrier,type,n>=7,patrol,cols)
 else if(type==='jelly'||type==='orb')anchor=mystic(carrier,type,patrol,cols)
 else anchor=titan(carrier,type,n>=7,patrol,cols)
 if(stage.tone)patrol.push(crownOf(carrier,stage))
 costume(carrier)
 const evolve=metamorphosis(pivot,carrier,anchor,n)
 const ambient=lightmap(carrier,0,2.81,.3,7.01,cols[2],.23)
 return {pivot,update(t,hit,attack,raging,shot=null,awakened=false,rise=null,reduced=false){
    carrier.position.z=.14*S(t*1.43)+attack*2.34-hit*.46
    carrier.rotation.x=.03*S(2.09*t)+attack*.28-hit*.106
    carrier.rotation.z=hit*.095*S(t*47)
    carrier.rotation.y=.093*S(t*.91)
    if(shot){
      const gather=shot.charge*Math.max(0,1-shot.release*3)
      const lift=S(shot.release*pi)
      carrier.position.y=type==='phoenix'?1.411*gather+.74*lift:type==='cat'?-.411*gather+.857*lift:type==='jelly'||type==='orb'?.872*gather:.087*gather
      carrier.position.z+=(type==='cat'?2.271:type==='dragon'?1.116:-.847)*lift
      carrier.rotation.x+=type==='titan'||type==='emperor'?-.345*gather:.129*lift
      carrier.rotation.y+=(type==='dragon'?-.717:type==='cat'?.327:.237)*gather
      carrier.rotation.z+=(type==='orb'||type==='jelly'?.167:type==='phoenix'?.265:.167)*lift
    }else carrier.position.y=0
    const size=[1.31,1.23,1.18,1.16,1.26,1.14,1.39,1.24,1.24,1.091][n-1]*(raging?1.058:1)+.012*C(t*2)
    carrier.scale.set(size*1.086,size,size)
    ambient.material.opacity=.12+hit*.85+attack*.57
    patrol.forEach(fn=>fn(t,attack))
    evolve(t,awakened,rise,reduced)
 }}
}
export function minion(root,j,n){
 const p=group(root,(j?1:-1)*5.1,0,-4.43)
 shadow(p,0,.03,0,1.81,1.33)
 const a=group(p)
 egg(a,0,0,0,.65,.65,.581,obs)
 disk(a,0,0,.417,.4,.077,gilt,false)
 egg(a,0,0,.55,.282,.29,.158,colors[n-1][2],true)
 gem(a,0,0,.708,.057,.14,.031,ink,false)
 for(let f of sides)taper(a,[f*.417,0,0],[f*.911,.04,0],[f*1.26,.73,-.49],.213,.007,colors[n-1][1])
 batch(a)
 return {pivot:p,update(t,hp){p.visible=hp>0;a.position.y=1.41+.24*S(t*2.9+3*j);a.rotation.y=.22*S(t*2)-.31*(j?1:-1);a.rotation.z=.1*S(t*1.5)}}
}
