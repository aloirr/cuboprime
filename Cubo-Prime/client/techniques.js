import {T,pi,tau,S,C,group,mesh,v,box,egg,disk,ring,tube,gem,polygon,lathe,beam,taper,rock,king,lightmap,batch,sides,lightGold} from './shape.js'
import {spellcraft} from './spellcraft.js'
import {sigil} from './arcana.js'
import {FOE} from '../src/content.js'
import {castColor} from '../src/magic.js'
const white='#fffce0',ice='#bdfdff',gold='#ffb72d'
const clamp=x=>Math.min(1,Math.max(0,x))
const ease=x=>clamp(x)**2*(3-2*clamp(x))
const pulse=x=>Math.max(.001,S(pi*x))
const temp=(col,opacity=.6)=>new T.MeshBasicMaterial({color:col,transparent:true,opacity,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending})
const path=(start,end,t)=>v().lerpVectors(start,end,t)
function arc(parent,radius,thick,angle,color){
 const a=mesh(parent,new T.TorusGeometry(radius,thick,6,40,angle),color,0,0,0,true)
 const pos=a.geometry.attributes.position
 for(let k=0;k<pos.count;k++){
   const t=(k%41)/40,d=radius*(1-S(pi*t))*.07
   pos.setX(k,pos.getX(k)-d*C(t*angle));pos.setY(k,pos.getY(k)-d*S(t*angle))
 }
 return a
}
function cross(root,x,y,z,size,col){
 const g=group(root,x,y,z)
 box(g,0,0,0,.244*size,1.12*size,.176*size,col,.044*size,true)
 box(g,0,.096*size,0,.946*size,.231*size,.178*size,col,.044*size,true)
}
function rook(root,x,z,h,c){
 const r=group(root,x,0,z)
 r.scale.setScalar(h)
 lathe(r,0,0,0,[[.85,0],[.85,.231],[.742,.352],[.564,.563],[.452,1.562],[.787,1.791],[.787,1.978],[.58,1.978],[.56,1.64],[0,1.64]],c,24)
 for(let j=0;j<8;j++){
  const a=tau*j/8
  box(r,.631*S(a),2.057,.631*C(a),.318,.423,.237,gold,.027).rotation.y=a
 }
 for(const [y,w] of [[.12,.867],[.381,.731],[1.688,.721]])ring(r,0,y,0,w,.062,gold)
}
function monarch(p){
 const body=group(p,0,-2.905,0)
 lathe(body,0,0,0,[[.01,0],[1.18,0],[1.23,.12],[1.19,.33],[.98,.37],[1.024,.506],[.988,.639],[.83,.791],[.571,1.181],[.412,1.917],[.372,2.43],[.469,2.77],[.748,2.89],[.756,3.142],[.598,3.245],[.47,3.301],[.5,3.473],[.832,4.038],[.782,4.35],[.059,4.437]],'#d88423',32)
 for(const [h,r] of [[.22,1.224],[.636,.986],[2.984,.763],[3.253,.592],[4.059,.837]]){
   ring(body,0,h,0,r,.039,lightGold)
   ring(body,0,h-.067,0,r*.996,.027,'#fff7d5')
 }
 for(let j=0;j<10;j++){
   const g=group(body);g.rotation.y=j*pi/5
   gem(g,0,4.164,.805,.094,.233,.091,j%2?'#a634da':'#fffdd8')
   gem(g,0,4.493,.671,.135,.173,.097,lightGold,false)
   gem(g,0,1.963,.397,.04,.593,.04,lightGold)
 }
 egg(body,0,4.466,0,.37,.328,.37,gold)
 cross(body,0,5.132,0,1.081,lightGold)
}
function wings(root,color){
 const panels=sides.map(side=>{
    const panel=group(root,.214*side,1.572,.422)
    const half=group(panel);half.scale.x=side
    for(let j=0;j<9;j++){
      const feather=group(half,.163,.184-.066*j,.057*j),l=2.59-.064*j
      feather.rotation.z=.579-j*.103
      const curve=[[0,-.03],[l*.146,.147],[l*.629,.215],[l*.85,.244],[l,.414],[l*.914,.179],[l*.783,.082],[l*.851,.087],[l*.711,-.014],[l*.431,-.125],[l*.19,-.115]]
      polygon(feather,curve,.018,j%2?color:ice,0,true)
      taper(feather,[.123,.021,-.019],[l*.567,-.081,-.014],[l,.414,-.017],.036,.003,white,true)
    }
    batch(half)
    const mat=half.children.find(o=>o.isMesh).material
    mat.transparent=true;mat.depthWrite=false
    return {panel,side,mat}
 })
 return (u,f)=>{
   const k=ease((u-.079)/.782)*(1-ease(f*7.59))
   for(const {panel,side,mat} of panels){
     panel.rotation.z=side*(-.612+.841*k)
     panel.rotation.y=side*(.812-.616*k)
     panel.scale.setScalar(.011+.986*k)
     mat.opacity=.379*k
   }
 }
}
function chessCrown(root,y,w){
 const p=group(root,0,y,0)
 tube(p,0,0,0,w,w*.894,.18,gold,12,true)
 for(let j=0;j<9;j++){
   const a=tau*j/9
   gem(p,w*S(a),.168,w*C(a),.148,.32,.116,lightGold)
   gem(p,w*S(a),.493,w*C(a),.068,.083,.072,white)
 }
}
function arrow(p,color,size){
 const a=group(p)
 a.scale.setScalar(size)
 gem(a,0,.532,0,.139,.489,.139,white)
 beam(a,[0,.391,0],[0,-1.845,0],.055,color,true)
 for(const f of sides){
   beam(a,[0,.742,0],[f*.265,.299,0],.066,gold,true)
   gem(a,.087*f,-1.504,0,.093,.44,.046,color).rotation.z=f*.241
 }
 gem(a,0,-1.737,0,.132,1.97,.08,color)
}
function flame(p,s,col){
 for(let j=0;j<12;j++){
   const a=j*2.397
   const q=gem(p,.391*s*S(a),.362*s*C(a),.35*s*C(1.1*a),s*.18,(1+j%4*.251)*s,.138*s,j%2?col:'#ffe26e')
   q.rotation.z=-.253*S(a)
 }
}
function crownMagic({piece,origin,aim,team,color,hit},k){
 if(k===0){
  piece(0,hit+.09,origin,(p)=>{
    for(let j=0;j<3;j++)arc(p,1.261+.119*j,.066,3.553,j===0?white:color).rotation.z=j*pi*.39
    lightmap(p,0,0,0,3.3,color,.87)
  },(p,u)=>{p.rotation.z=u*4.331;p.scale.setScalar(pulse(u));p.rotation.y=u*1.23})
  piece(.14,.98,aim,p=>{
    gem(p,0,0,0,.277,4.22,.202,color)
    gem(p,0,.341,0,2.491,.195,.236,ice)
    gem(p,0,0,0,.107,3.861,.335,white)
    for(const f of sides)gem(p,f*.815,0,0,.067,2.246,.067,lightGold)
    lightmap(p,0,0,0,7.8,'#57acff',.904)
  },(p,u)=>{p.position.y=aim.y+3*(1-ease(u*2.68));p.scale.set(pulse(u),.25+.75*pulse(u),1);p.rotation.z=-.125})
 }else if(k===1){
  team.forEach((pos,i)=>{
   const spot=v(pos[0],.12,pos[1])
   piece(.02*i,.97,spot,p=>{
    const base=sigil(p,0,0,0,4.23,color,.88);base.rotation.x=-pi/2
    ring(p,0,.022,0,1.274,.071,lightGold)
    lightmap(p,0,1.75,0,4.21,color,.65)
   },(p,u)=>{p.rotation.y=-u*1.46;p.scale.setScalar(.48+.555*pulse(u))})
   piece(.025*i,1,spot,p=>{
    chessCrown(p,3.376,.485)
    for(let j=0;j<7;j++){
     const a=tau*j/7
     cross(p,1.15*S(a),.524+(j%3)*.72,1.12*C(a),.441+j%2*.159,j%2?white:color)
     gem(p,1.34*C(a),.781+(j%2)*1.54,1.39*S(a),.052,.23,.05,lightGold)
    }
   },(p,u)=>{p.position.y=-1.012+u*2.274;p.rotation.y=u*1.817})
  })
 }else if(k===2){
  const z=Math.min(...team.map(a=>a[1]))-1.23
  piece(.04,1,v(0,.067,z),p=>{
    for(const f of sides)rook(p,f*5.23,0,1.25,'#6293d7')
    for(let j=-2;j<=2;j++){
      const shield=group(p,1.942*j,1.795,j*j*.162)
      shield.rotation.y=-j*.18
      const hex=mesh(shield,new T.CircleGeometry(1.317,6),temp('#5ecaff',.357))
      hex.rotation.z=pi/6;hex.scale.y=1.37
      for(let h=0;h<6;h++){
        const a=h*pi/3,b=(h+1)*pi/3
        beam(shield,[S(a)*1.315,C(a)*1.791,0],[S(b)*1.315,C(b)*1.791,0],.048,h%2?white:color,true)
      }
      king(shield,0,0,.072,.243)
    }
   },(p,u)=>{p.scale.y=.015+.985*ease(4*u);p.position.z=z-.67*u})
 }else if(k===3){
   const z=Math.max(...team.map(a=>a[1]))+.765
   for(let j=0;j<3;j++)piece(j*.113,.765+j*.112,v(0,.29,z),p=>{
     const curve=new T.CatmullRomCurve3(Array.from({length:17},(_,n)=>[(n-8)*.784,.554+.336*S(n*.996+j)+.033*(n-8)**2,.057*(n-8)**2]).map(a=>v(...a)))
     mesh(p,new T.TubeGeometry(curve,40,.242,7),j===0?ice:color,0,0,0,true)
     mesh(p,new T.TubeGeometry(curve,32,.685,7),temp('#129cff',.346),0,-.381,0)
     for(let n=0;n<28;n++){
       const pt=curve.getPoint(n/28)
       egg(p,pt.x,pt.y+.335+.41*C(n*3.9),pt.z,.146,.146,.16,n%2?ice:color,true)
     }
     for(const f of sides){
       const w=arc(p,1.13,.159,pi*1.47,ice);w.position.set(4.911*f,1.621,1.12);w.rotation.z=f===1?-1.6:1.69
     }
   },(p,u)=>{p.position.z=z+(aim.z-z-2.14)*u;p.scale.y=.348+1.163*pulse(u);p.rotation.z=.056*S(7*u+j)})
 }else{
   piece(.012,.987,v(0,.143,-4.08),p=>{
    for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++){
      if((i+j)%2)continue
      box(p,i*1.46,.01,j*1.46,1.415,.061,1.421,'#d9bbff',0,true)
    }
    for(const f of sides)rook(p,f*4.46,-.243,1.47,'#9f8ef4')
   },(p,u)=>{p.scale.setScalar(.02+.98*ease(u*3.45));p.rotation.y=.329*(u-.5)},true)
   piece(.028,.971,v(0,3.651,-3.71),p=>{
     monarch(p)
     const a=sigil(p,0,0,-1.173,7.18,color,.56);a.rotation.z=.18
     lightmap(p,0,0,-1.53,10.619,'#bc35ff',.506)
   },(p,u)=>{p.position.y=3.17+6.21*(1-ease(u*2.05));p.rotation.y=.61*(1-u)*S(6*u)},true)
 }
}

// Alexandre. Momentum, rising stone and gravity.
function berserker({piece,origin,aim,color,hit},k){
 if(k===0){
  for(let j=0;j<2;j++)piece(.022+j*.16,.714+j*.148,origin,p=>{
   for(let b=0;b<3;b++){
    const a=arc(p,2.213+b*.131,b===1?.124:.048,pi*1.176,b===1?white:color)
    a.rotation.z=-1.82
   }
   for(let b=0;b<11;b++){
    const a=-1.718+b*.319
    gem(p,2.191*C(a),2.191*S(a),0,.031,.421,.044,color).rotation.z=a
   }
   lightmap(p,2.26,0,0,3.764,'#46dcb0',.85)
  },(p,u)=>{
    p.position.copy(path(origin,aim,ease((.692-.012*j)*u/(hit-.022-j*.16))))
    p.rotation.set(.617,j?.4:-.4,(j?-1:1)*(u*3.168-1.56))
    p.scale.setScalar(.274+.823*pulse(u))
  })
 }else if(k===1){
   piece(0,1,v(origin.x,.191,origin.z),p=>{
     for(const side of sides){
      taper(p,[0,3.067,0],[side*2.622,2.184,.65],[side*1.313,4.504,0],.378,.018,'#ff440d',true,12)
      taper(p,[0,3.087,.231],[side*2.673,2.731,.752],[side*1.313,4.504,.033],.151,.014,'#ffcc4a',true)
     }
     ring(p,0,0,0,1.755,.079,'#ff962a')
     lightmap(p,0,1.386,0,6.11,color,.944)
   },(p,u)=>{p.scale.y=ease(3.81*u);p.rotation.y=.169*S(u*8)})
   for(const f of sides)piece(.035,1,v(origin.x,0,origin.z),p=>{
     for(let j=0;j<16;j++){
       const a=j*.342
       const g=gem(p,1.4*C(a)*f,.236+.118*j,1.4*S(a)*f,.114,.708-.027*j,.091,j%3?color:'#ffdf78')
       g.rotation.z=.5*C(a)
     }
   },(p,u)=>{p.rotation.y=u*4.736;p.position.y=u*1.844;p.scale.setScalar(.4+.64*pulse(u))})
 }else if(k===2){
   const source=v(origin.x,.156,origin.z),end=v(aim.x,.156,aim.z)
   for(let j=0;j<10;j++){
     const a=path(source,end,j/9)
     piece(.018+j*.052,.723+j*.03,a,p=>{
       const side=j%2?1:-1
       gem(p,.412*side,-.072,0,.692,1.026+.199*j,.562,'#8e3914',false).rotation.z=-side*.38
       gem(p,.276*side,.031,.186,.231,1.248+.184*j,.283,color).rotation.z=-side*.241
       beam(p,[.714*side,.071,-.748],[-.417*side,.01,.56],.137,'#ffdab1',true)
       lightmap(p,0,.26,0,2.971,'#ff8520',.936)
     },(p,u)=>{p.scale.y=.045+.94*ease(u*3.43)*(1-ease((u-.71)*3.55))})
   }
 }else if(k===3){
  piece(.067,.874,aim,p=>{
    const armor='#17645a'
    tube(p,0,1.42,0,1.068,.882,1.32,armor,8)
    for(const y of [.871,1.112,1.933])ring(p,0,y,0,1.05,.086,color)
    box(p,0,.073,0,2.242,1.742,1.86,'#146262',.329)
    for(let j=0;j<4;j++){
      const x=(j-1.5)*.572
      box(p,x,-.47,.71,.543,1.637,1.117,j%2?'#29c3a4':'#187e81',.136)
      box(p,x,-.002,1.257,.501,.142,.103,color,.019,true)
      box(p,x,-1.067,.675,.416,.408,.816,gold,.067)
    }
    box(p,-1.026,.18,1.17,.761,1.473,.671,'#36c991',.211).rotation.z=.56
    gem(p,0,.852,1.13,.347,.43,.189,color)
    lightmap(p,0,-1.249,1.093,5.671,color,.69)
  },(p,u)=>{p.position.y=6.94-5.185*ease(2*u)+1.476*ease((u-.67)*3.2);p.rotation.z=.333*(1-u);p.rotation.x=.22;p.scale.setScalar(1.349)})
  for(let j=0;j<3;j++)piece(hit+j*.055,.97,v(aim.x,.158,-4.21),p=>{
    ring(p,0,0,0,4.933,.135,j%2?color:white)
    for(let k=0;k<10;k++)rock(p,4.11*S(k*tau/10),.275+.093*k,4.11*C(k*tau/10),.227,'#2d988a')
  },(p,u)=>{p.scale.setScalar(.113+u);p.position.y=.068+pulse(u)*.74;p.rotation.y=u*.258})
 }else{
   piece(.015,.98,aim,p=>{
    for(const r of [2.52,2.766]){
      disk(p,0,0,.062,r,.031,color)
      for(let j=0;j<11;j++)gem(p,r*C(j*tau/11),r*S(j*tau/11),.038,.052,.232,.119,color).rotation.z=j*tau/11-pi*.5
    }
    lightmap(p,0,0,-.47,10.831,'#a72eff',.584)
   },(p,u)=>{p.rotation.z=u*1.81;p.scale.setScalar(.02+ease(u*2.17)*(1-ease((u-.596)*3.03)))})
   for(let j=0;j<2;j++)piece(.018,.918,aim,p=>{
    for(let i=0;i<14;i++){
      const a=i*tau/14
      rock(p,4.6*C(a),4.6*S(a),S(3*a)*1.906,.279+.059*(i%4),i%2?'#7f488f':'#664a8e')
      gem(p,4.13*C(a),4.13*S(a),S(3*a)*1.776,.058,.563,.073,white).rotation.z=a
    }
    disk(p,0,0,0,4.214,.061,color)
   },(p,u)=>{p.rotation.set(j?1.004:-.831,.31,u*3.104);p.scale.setScalar(.025+1.168*(1-ease(u*1.41)))})
   piece(hit,1,aim,p=>{
     for(let j=0;j<12;j++)gem(p,0,0,0,.144,4.35,.086,j%2?color:white).rotation.z=j*pi/12
     lightmap(p,0,0,.5,12.82,'#bb46ff',.857)
   },(p,u)=>{p.scale.setScalar(.39+u);p.rotation.z=.614*u})
 }
}
function archer({piece,origin,aim,hit,color},k){
 if(k===0){
   const dir=aim.clone().sub(origin).normalize()
   piece(.026,.308,origin,p=>{
     disk(p,0,0,.125,1.336,.042,lightGold)
     for(let n=0;n<16;n++){
      const a=n*pi/8
      gem(p,1.517*C(a),1.517*S(a),0,.084,.428,.057,color).rotation.z=a-pi/2
     }
   },(p,u)=>{p.scale.setScalar(.371+u);p.rotation.z=.491*u})
   piece(.074,.655,origin,p=>{
     arrow(p,color,1.48)
     lightmap(p,0,.845,0,3.26,'#ffc942',.824)
     for(let j=0;j<8;j++)gem(p,.17*C(j*2.826),-.7-j*.39,.17*S(j*2.826),.03,1.47,.044,lightGold)
   },(p,u)=>{
     p.position.copy(path(origin,aim,Math.min(u*.581/(hit-.074),1.257)))
     p.quaternion.setFromUnitVectors(v(0,1,0),dir);p.rotateY(u*4.2)
   })
   piece(hit,.947,aim,p=>{
     for(let n=0;n<6;n++)gem(p,0,0,0,.083,n%3?1.29:2.621,.042,n%2?white:color).rotation.z=n*pi/6
     lightmap(p,0,0,.12,5.4,color,.91)
   },(p,u)=>{p.scale.setScalar(.29+pulse(u));p.rotation.z=.57*u})
 }else if(k===1){
  for(let j=0;j<15;j++){
    const x=-5.96+j%5*2.98+S(j*12.36)*.91,z=-5.401+1.057*(j%3)
    const start=j*.027
    piece(start,start+.61,v(x,0,z),p=>{
      arrow(p,j%2?color:'#ff9300',1.136)
      lightmap(p,0,0,0,2.4,color,.86)
    },(p,u)=>{
      const d=1-ease(u*1.386)
      p.position.set(x+3.2*d,1.03+8.873*d,z-.673*d)
      p.rotation.z=pi-.347
    })
    piece(start+.381,start+.606,v(x,.077,z),p=>{
      ring(p,0,0,0,1,.091,color,14)
      for(let j=0;j<4;j++)gem(p,.25*C(j*pi*.5),.315,.25*S(j*pi*.5),.045,.501,.039,white)
    },(p,u)=>p.scale.setScalar(.2+u))
  }
 }else if(k===2){
  piece(.013,.876,aim,p=>{
    rock(p,0,0,0,1.159,'#ffc331',1,true)
    rock(p,0,0,.58,.765,'#fffda3',1,true)
    for(let n=0;n<14;n++){
      const a=n*2.44
      const b=gem(p,.621*C(a),1.62+.26*(n%5),.621*S(a),.376,2.258+.38*(n%4),.427,n%2?'#ff3919':'#ff8214')
      b.rotation.z=.129*C(a)
    }
    lightmap(p,0,.43,0,7.775,color,.833)
  },(p,u)=>{
    const d=1-ease((u-.04)*1.871)
    p.position.set(aim.x+5.696*d,1.919+7.937*d,aim.z-.814*d);p.rotation.z=-.65;p.rotateY(u*5.44)
    p.scale.setScalar(.351+.931*pulse(u))
  })
  piece(.396,1,v(aim.x,.39,aim.z),p=>{
    for(let j=0;j<16;j++){
      const a=j*pi/8
      gem(p,2.667*C(a),.659,2.667*S(a),.209,1.924,.146,j%2?color:gold).rotation.z=-.91*C(a)
    }
    ring(p,0,0,0,4.211,.158,'#ff8534');lightmap(p,0,1,0,9.921,'#ff5511',.965)
  },(p,u)=>{p.scale.setScalar(.096+u*1.25);p.position.y=pulse(u)})
 }else if(k===3){
  for(let j=0;j<7;j++){
    const px=[-4.81,4.867,0,-2.3,2.286,0,.76][j],z=-4.237+j%3*.418
    piece(.061+j*.087,.452+j*.086,v(px,0,z),p=>{
       let from=[0,.281,0]
       for(let h=1;h<10;h++){
         const to=[.675*S(h*8.326+j)+.1*h,h*.916,.341*S(h+j)]
         beam(p,from,to,.089,h%3?ice:color,true)
         beam(p,[from[0]-.061,from[1],from[2]-.056],[to[0]-.061,to[1],to[2]-.056],.145,'#4962ff',true)
         if(h===4||h===6)beam(p,from,[to[0]+.964*C(h),to[1]-1.741,0],.04,ice,true)
         from=to
       }
       lightmap(p,0,1.2,.14,5.926,'#4375ff',.79)
       ring(p,0,.143,0,1.347,.097,color)
    },(p,u)=>{p.scale.y=.18+.86*ease(5*u);p.rotation.y=.472*S(u*5.52)})
  }
 }else{
  piece(.018,.96,aim,p=>{
    for(let n=0;n<20;n++){
      const a=n*pi/10
      gem(p,2.219*C(a),2.219*S(a),0,n%2?.052:.14,n%2?.432:1.1,.091,n%2?'#ffc41f':'#ff7a11').rotation.z=a-pi/2
    }
    disk(p,0,0,.02,2.601,.037,lightGold)
    lightmap(p,0,0,.89,9.13,'#ff941c',.398)
  },(p,u)=>{p.rotation.z=u*.819;p.scale.setScalar(.071+1.034*ease(u*1.68)*(1-ease((u-.58)*2.74)))})
  for(const f of sides)piece(.42,1,aim,p=>{
    for(let n=0;n<6;n++){
     const a=group(p);a.rotation.z=n*pi/3
     taper(a,[0,0,0],[1.003,2.81,0],[0,4.24,0],.279,.024,lightGold,true,9)
     taper(a,[0,0,0],[-1.003,2.81,0],[0,4.24,0],.267,.024,color,true,9)
     gem(a,0,4.448,0,.156,.48,.178,white)
    }
    disk(p,0,0,.04,4.375,.045,ice)
  },(p,u)=>{p.rotation.z=f*(u*1.12+.198);p.scale.setScalar(.092+u*1.573);p.rotation.x=.443*f})
 }
}
// A timeline of independently animated pieces. Auras stay rooted at their source.
function timeline(root,strength=1){
 const node=group(root),parts=[]
 const piece=(begin,end,pos,make,move,solid=false)=>{
    const p=group(node,...pos.toArray())
    make(p);batch(p)
    const materials=[]
    p.traverse(o=>{
      if(!o.material)return
      const mat=o.material
      o.castShadow=false;o.receiveShadow=false
      materials.push([mat,mat.opacity*strength])
      mat.transparent=true;mat.depthWrite=solid&&!mat.map
    })
    parts.push(f=>{
      const u=(f-begin)/(end-begin)
      p.visible=u>0&&u<1
      if(!p.visible)return
      move(p,u)
      const env=ease(5.626*u)*ease(4.842*(1-u))
      for(const [m,opacity] of materials)m.opacity=opacity*env
    })
 }
 return {node,piece,seek:f=>{for(const update of parts)update(f)}}
}

// The enemy spell appears at the very same ground coordinates used by the damage check.
function enemyMagic({piece,color,zones,hit,enraged,rapid},k){
 const marked=zones.filter(z=>!z.band)
 const band=zones.find(z=>z.band)
 const source=v(0,3.47,-5.38)
 if(band){
   const at=v(0,.091,band.z)
   if(k===3){
     for(let j=0;j<3;j++)piece(j*.085,.877+j*.06,at,p=>{
       const path=new T.CatmullRomCurve3(Array.from({length:21},(_,i)=>v((i-10)*.735,1.11+.337*S(i*.71+j),.235*C(i))))
       mesh(p,new T.TubeGeometry(path,37,.689,8),temp(rapid?color:'#2461ff',.68))
       mesh(p,new T.TubeGeometry(path,37,.168,8),ice,0,.653,0,true)
       for(let i=0;i<17;i++)gem(p,(i-8)*.835,1.86+.368*S(i*.86),0,.082,.38,.139,white)
     },(p,u)=>{p.position.z=-6+(band.z+6)*ease(1.83*u);p.scale.y=pulse(u)})
   }else if(k===7){
     for(let j=0;j<2;j++)piece(j*.074,1,at,p=>{
       const knots=Array.from({length:65},(_,n)=>v((n-32)*.235,1.548+1.174*S(n*pi/8+j*pi),1.257*C(n*pi/8+j*pi)))
       const curve=new T.CatmullRomCurve3(knots)
       mesh(p,new T.TubeGeometry(curve,96,.206,6),j===0?'#3845f4':color,0,0,0,true)
       mesh(p,new T.TubeGeometry(curve,96,.468,6),temp(rapid?color:'#4846da',.27))
       for(let q=0;q<64;q+=3){
         const pt=knots[q]
         gem(p,pt.x,pt.y,pt.z,.118,.314,.186,white).rotation.z=-.611
       }
     },(p,u)=>{p.scale.x=.031+.971*ease(u*3.6);p.scale.y=pulse(u);p.rotation.x=.472*S(tau*u)})
   }else{
     piece(.011,.926,at,p=>{
       for(let f of sides){
         const q=group(p,f*6.217,1.457,0)
         disk(q,0,0,0,1.375,.119,lightGold)
         for(let j=0;j<12;j++)gem(q,1.13*S(j*pi/6),1.13*C(j*pi/6),0,.073,.196,.085,color).rotation.z=-j*pi/6
         beam(q,[0,0,0],[0,.98,0],.082,white,true)
         beam(q,[0,0,0],[.582,-.118,0],.068,white,true)
       }
       for(let j=0;j<3;j++)gem(p,0,1.012+.373*j,0,8.2,.126,.212,j===1?white:color)
       lightmap(p,0,1.319,0,8.142,color,.53)
     },(p,u)=>{p.scale.x=.02+ease(u*3.38);p.scale.y=.643+.496*pulse(u);p.rotation.x=.21*C(u*4.78)})
   }
 }
 marked.forEach(({x,z,r},n)=>{
   const floor=v(x,.091,z),center=v(x,1.516,z),delay=n*.042
   if(k===0){
    piece(.01,.642+delay,source,p=>{
     for(const f of sides)for(let j=0;j<7;j++){
       const b=gem(p,(.282+j*.198)*f,.353+j*.113,0,.178,.657-j*.043,.181,j%2?'#ffcf36':color)
       b.rotation.z=-f*(.83+j*.064)
     }
     gem(p,0,0,0,.333,.88,.433,white)
     lightmap(p,0,0,0,5.72,rapid?color:'#ff6721',.92)
    },(p,u)=>{const d=ease(u*(.632+delay)/(hit-.01));p.position.copy(path(source,center,d));p.position.y+=1.77*pulse(d);p.rotation.x=.607*(1-u)})
    piece(.332,1,floor,p=>{flame(p,1.625,color);ring(p,0,0,0,r,.077,lightGold)},(p,u)=>{p.scale.set(1,.021+1.471*pulse(u),1);p.rotation.y=u*1.725})
   }else if(k===1||k===6){
     for(let j=0;j<3;j++)piece(delay+j*.074,.775+j*.07,center,p=>{
       for(let h=0;h<2;h++){
        const a=arc(p,1.664+h*.086,h===0?.118:.036,2.037,h===0?color:ice)
        a.position.set((j-1)*.581,0,0);a.rotation.z=-1.127;a.rotation.y=.549
       }
     },(p,u)=>{p.rotation.z=-.948+2.867*u;p.position.y=2.87-2.318*u;p.scale.setScalar(pulse(u))})
     if(k===6)piece(.013,.968,center,p=>{
      egg(p,0,0,0,1.206,1.206,1.206,'#211336',true)
      disk(p,0,0,0,1.267,.111,color)
      for(const f of sides){
        egg(p,1.44*f,.86,0,.441,.441,.441,'#270b3e',true)
        disk(p,1.44*f,.86,0,.472,.046,color)
      }
      for(let j=0;j<3;j++)arc(p,1.604,.041,1.404,lightGold).rotation.z=j*tau/3
     },(p,u)=>{p.position.y=4.581-3.325*ease(u*1.93);p.rotation.z=u*2.541;p.scale.setScalar(pulse(u))})
   }else if(k===2){
     piece(.084+delay,1,floor,p=>{
       for(let j=0;j<7;j++){
         const a=j*tau/7
         const crystal=gem(p,.736*r*C(a),1.031,.736*r*S(a),.27,1.978,.323,j%2?color:rapid?lightGold:'#7152fb')
         crystal.rotation.z=.289*C(a);crystal.rotation.x=-.289*S(a)
       }
       ring(p,0,2.028,0,r*.866,.089,ice)
       lightmap(p,0,1,0,4.674,color,.7)
     },(p,u)=>{p.scale.y=ease(3.61*u)*(1-ease((u-.7)*3.3));p.rotation.y=.617*u})
   }else if(k===5){
     piece(.061+delay,.984,floor,p=>{
      for(let j=0;j<9;j++){
        const a=j*tau/9
        const pt=rock(p,1.376*C(a),.816,1.376*S(a),.528,'#c27244')
        pt.scale.y*=1.936
        beam(p,[.31*C(a),.06,.31*S(a)],[r*C(a),.28,r*S(a)],.097,color,true)
      }
      ring(p,0,.163,0,r,.182,color)
     },(p,u)=>{p.scale.set(.68+u*.474,.039+1.215*pulse(u),.68+u*.474);p.rotation.y=u*.193})
   }else if(k===7){
     piece(.02,1,floor,p=>{
       for(let j=0;j<5;j++){
        const wave=arc(p,r*(.47+j*.115),.103,4.953,j%2?ice:color)
        wave.rotation.set(1.49,.272,j*1.367)
        wave.position.y=.427+j*.399
       }
       lightmap(p,0,1.188,0,6.138,rapid?color:'#373bff',.791)
     },(p,u)=>{p.scale.y=pulse(u);p.rotation.y=7.47*u})
   }else if(k===8){
     piece(.023+delay,.83,floor,p=>{
       rock(p,0,0,0,1.235,'#b8491e',1)
       for(let j=0;j<8;j++){
          const a=j*pi/4
          beam(p,[1.15*S(a),.15,1.15*C(a)],[.71*S(a),2.91,.71*C(a)],.146,j%2?color:gold,true)
       }
       lightmap(p,0,0,0,6.112,'#ff571b',.842)
     },(p,u)=>{p.position.y=.477+8.814*(1-ease(u*(.807-delay)/(hit-.023-delay)));p.rotation.y=2.31*u})
   }else if(k===9){
     piece(delay,.976,center,p=>{
       egg(p,0,0,0,1.474,1.474,1.474,'#100724',true)
       for(let j=0;j<3;j++){
        const a=disk(p,0,0,.029,1.718,.057,j===0?white:color)
        a.rotation.x=j*1.084;a.rotation.y=j*.692
       }
       chessCrown(p,1.65,1.192)
       lightmap(p,0,0,-.61,7.056,rapid?'#ff2362':'#9c00ff',.833)
     },(p,u)=>{p.position.y=3.55-2.269*ease(u*2.023);p.scale.setScalar(.083+pulse(u));p.rotation.y=u*2.116})
     if(enraged){
       piece(delay,.976,floor,p=>{
         const base=sigil(p,0,.02,0,r*2.53,'#ff238c',.873)
         base.rotation.x=-pi/2
         for(let j=0;j<7;j++){
           const a=tau*j/7
           const blade=group(p,r*.816*S(a),2.243,r*.816*C(a))
           blade.rotation.y=a
           gem(blade,0,0,0,.15,2.636,.128,rapid?color:'#c937ff')
           gem(blade,0,0,.17,.061,2.184,.057,'#ffcef7')
           gem(blade,0,1.518,0,.54,.124,.12,gold)
         }
       },(p,u)=>{p.position.y=6.175*(1-ease(u*2.115));p.rotation.y=-u*1.82})
     }
   }else{
     // Secondary marks accompany the horizontal wave or time beam.
     piece(.089+delay,.92,floor,p=>{
       for(let j=0;j<3;j++)ring(p,0,.273+j*.573,0,r*(.976-j*.164),.102,j===1?ice:color)
     },(p,u)=>{p.scale.y=pulse(u);p.rotation.x=.419*S(u*5)})
   }
 })
}
export function sequenceFX(root,action,eco,allies=action.target){
 const {actor:i,key:k,target:team,zones}=action,foe=i===FOE
 const start=foe?v(0,3.98,-6.044):v(team[i][0],1.701,team[i][1]-.188)
 const aim=v(0,3.246,-4.652)
 const color=castColor(action)
 const timelineFX=timeline(root),{node,piece,seek}=timelineFX
 const hit=(action.impact-action.start-action.wind)/action.length
 if(foe)enemyMagic({piece,color,zones,hit,enraged:action.enraged,rapid:action.rapid},k)
 else{
  ;[crownMagic,berserker,archer,crownMagic][i]({piece,origin:start,aim,team:i===3&&k===1?[team[i]]:allies,hit,color},k)
  // A supporting cast still deals damage. Its second impact is on the enemy.
  if(((i===0||i===3)&&k<3)||(i===1&&k===1)){
   piece(hit-.127,hit+.418,aim,p=>{
    for(const f of sides)gem(p,0,0,0,.11,2.662,.152,f>0?white:color).rotation.z=f*.77
    lightmap(p,0,0,.61,6.483,color,.76)
   },(p,u)=>{p.scale.setScalar(.211+.773*pulse(u));p.rotation.z=.644*u})
  }
 }
 const charge=group(node,start.x,0,start.z),height=foe?3.538:1.545,scale=foe?2.58:1
 const floor=sigil(charge,0,.111,.044,3.471*scale,color,.94);floor.rotation.x=-pi/2
 const wheel=sigil(charge,0,height,foe?-3.472:.792,3.72*scale,color,.822)
 const orbit=group(charge,0,height,0)
 for(let j=0;j<26;j++){
   const a=j*2.4
   gem(orbit,1.39*C(a),.046*j-.61,1.39*S(a),.024,.067+.039*(j%3),.026,j%2?white:color)
 }
 batch(orbit)
 const glow=lightmap(charge,0,height,-.313,3.318*scale,color,.394)
 const feathers=i===0?wings(charge,color):null
 const layers=spellcraft(node,action,start,aim,eco,allies)
 return {node,run(shot,tip,camera){
   const {charge:u,release:f}=shot
   layers(shot,tip,camera)
   charge.visible=f<.186
   if(charge.visible){
    const flash=1-ease(f*5.76),a=(.417+.632*u)*flash
    feathers?.(u,f)
    wheel.scale.setScalar(.44+.6*ease(u));wheel.rotation.z=u*1.04
    wheel.material.opacity=(foe?.173:.366)*a;floor.material.opacity=(foe?.412:.82)*a
    floor.rotation.z=-u*1.439;floor.scale.setScalar(.216+.84*ease(u*2.13))
    glow.material.opacity=(foe?.22:.252)*a
    orbit.rotation.y=u*4.916;orbit.position.y=height*(.22+u)
    orbit.scale.setScalar((1.24-.521*u)*scale*flash)
   }
   seek(f)
 }}
}
