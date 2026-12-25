import {FOE} from '../src/content.js'
import {T,pi,tau,S,C,sides,v} from './shape.js'
import {brush,corona} from './lightbrush.js'
import {forms} from '../src/forms.js'
import {magic,threats,castColor} from '../src/magic.js'
import {rng} from '../src/questions.js'

const clamp=x=>Math.max(0,Math.min(1,x))
const ease=x=>clamp(x)**2*(3-2*clamp(x))
const blend=(a,b,k)=>a+(b-a)*k
const fade=(x,d=.15)=>ease(x/d)*ease((1-x)/d)
const tint=x=>new T.Color(x)
const ivory=tint('#fff9db'),sun=tint('#ffb51e'),teal=tint('#23ffd4'),sea=tint('#58d8ff')
const red=tint('#ff5222'),purple=tint('#aa41ff'),pink=tint('#ff3cab'),lime=tint('#abff46')
const accents=[[sun,sun,sea,teal,sun],[teal,sun,red,lime,pink],[red,ivory,sun,teal,red],[purple,teal,sea,sun,pink],
 [sun,purple,sea,teal,sun,lime,pink,sea,red,pink]]
const wingColors=[sun,sea,ivory]
export const bossCenters=[5.438,3.074,4.776,4.11,4.898,3.96,3.357,4.37,4.061,4.19]

function seeds(j){
 const r=rng(6457+421*j)
 return Array.from({length:166},(_,n)=>({
   angle:n*2.39996,offset:r(500)*.002,speed:r(800)/800,depth:r(600)/300-1,
   power:(r(400)+200)/600,side:n%2===0?1:-1
 }))
}
function starfield(ctx,u,f,tip){
 const {actor,key,color,accent,spark,trail,origin,seeds,mode,tier,head,eco}=ctx
 const foe=actor===FOE,scale=foe?2.61:1
 const x=origin.x,y=head,z=origin.z
 const burst=1-ease(f/.124),k=ease(u/.649)*burst
 if(k<=.001)return
 const R=(.48+.67*ease(u/.61))*scale
 // On each side of the character, the luminous plume opens in sections.
 if(actor===0||mode==='wings'){
   for(const side of sides)for(let j=0;j<8;j++){
     const q=j/7,d=.082*j
     const open=ease((u-.029*j)*1.7)
     if(!open)continue
     const angle=(-.118+.824*q)*open+.04*C(6*u+q)
     const span=(1.95+.32*S(pi*q)-.174*q)*scale
     const len=span*open
     const col=foe?(j%2?color:accent):key===1?color:wingColors[(j+key)%3]
     trail(col,(.184+.032*q)*scale,(foe?.57:.464)*burst,(p,t)=>{
       const w=t*len
       p.set(x+side*(w*C(angle)+.449*R),y+scale*(-.108+.122*q-.278*S(pi*t))+w*S(angle),z+scale*(foe?-1:1)*(.53+.698*q+.246*t))
     },18)
     spark(x+side*(len*C(angle)+.449*R),y+scale*(-.108+d*.214)+len*S(angle),z+scale*(foe?-1:1)*(.781+.69*q),col,.133*scale,.198*scale,0,k*.88)
   }
 }
 if(actor===1||mode==='quake'||mode==='meteor'){
   const force=actor===1&&key===1?1.3:1
   for(let j=0;j<11;j++){
     const a=tau*j/11+.496*u
     trail(j%3===0?accent:color,(j%3===0?.182:.072)*scale,k*.83,(p,t)=>{
       const h=t*scale*(1.91+(j%4)*.391)*u*force
       const r=R*(1.32+.164*S(t*7-j+u*6)-.333*t)
       const rot=a+1.19*t+.242*S(t*7.2+j*1.74+u*5.94)
       p.set(x+r*C(rot),.063+h,z+r*S(rot)+(foe?-.24:.73)*h)
     },19)
   }
 }
 if(actor===2||actor===3||mode==='prism'||mode==='clock'||mode==='vortex'||mode==='moon'){
   // Astral orbits. A small star leads each trail.
   for(let j=0;j<(key===4?4:3);j++){
    const axis=.231+.86*j+u*.36,rot=j*1.91+u*3.79
    const col=j%2?accent:color,r=R*(1.48+.149*j)
    const orbit=(p,t)=>{
      const a=rot-(1-t)*3.8,ox=r*C(a),oy=r*.48*S(a)
      p.set(x+ox*C(axis)-oy*S(axis),y+ox*S(axis)+oy*C(axis),z+r*.353*S(a)+(foe?-.62:1.064)*scale)
    }
    trail(col,scale*.064,k*.91,orbit)
    const a=v();orbit(a,1)
    spark(a.x,a.y,a.z,col,.382*scale,.27*scale,axis,k)
    spark(a.x,a.y,a.z,col,.538*scale,.511*scale,axis,k*.65,2)
   }
 }
 if(foe){
   const strip=mode==='claws'||mode==='moon'||mode==='eclipse'
   const count=strip?6:3
   for(let j=0;j<count;j++){
     const a=j*tau/count+u*(strip?1.29:1.815)
     trail(j%2?accent:color,strip?.391:.18,k*.83,(p,t)=>{
       const b=a+t*tau/(count*.836)
       const r=(strip?1.155+t*.355:1.36)*R
       p.set(x+C(b)*r,y+S(b)*r,z-1.96+S(t*pi)*.367)
     },23)
   }
 }
 // Curls rise around the feet. Keep the middle of each face free.
 for(let j=0;j<(foe?2:3);j++){
   const rot=j*tau/3+u*4.99
   trail(j===1?accent:color,(j===1?.122:.087)*scale,k*.879,(p,t)=>{
     const a=rot-2.81*(1-t),r=R*(1.39-.532*t)
     p.set(x+r*C(a),(.035+.351*j+.926*t*t)*scale,z+r*S(a))
   })
 }
 const count=eco?46:81
 for(let j=0;j<count;j++){
   const {angle,depth,power,offset,side}=seeds[j]
   const progress=(offset+.849*u)%1
   const a=angle+u*1.39,d=R*(1.86-.91*progress+.63*power)
   const l=power*scale*(j%6===0?.211:.088)
   const flicker=S(pi*progress)
   const cx=x+C(a)*d,cy=.111+progress*(y+1.63*scale),cz=z+depth*d+.282*scale*(foe?-1:1)
   if(progress>.383&&Math.abs(C(a))<.36)continue
   spark(cx,cy,cz,j%4?color:accent,l*(j%6===0?.87:.36),l*1.39,.295*side+.239*C(a+u*5),k*flicker,j%6===0?0:1)
 }
 if(!tip)return
 const s=(.34+.71*u)*burst
 spark(tip.x,tip.y,tip.z,color,1.071*s,1.071*s,0,.96*k,2)
 spark(tip.x,tip.y,tip.z,ivory,1.164*s,.322*s,-.153,.89*k)
 spark(tip.x,tip.y,tip.z,color,.341*s,.51*s,.64,.82*k)
 if(u>.39)for(let j=0;j<3;j++){
   const a=j*tau/3
   trail(j?color:accent,.048+.031*tier,k*.819,(p,t)=>{
     const angle=a+u*6.3+t*3.48,d=(1-t)*.673
     p.set(tip.x+d*C(angle),tip.y-(1-t)*.872+.287*d*S(angle),tip.z+d*S(angle))
   },14)
 }
}

function kinetic(ctx,f,hit){
 const {actor:i,key:k,origin:o,aim:a,trail,spark,accent,color,seeds,team,fire,tier,camera}=ctx
 const q=clamp(f/ctx.strike),e=ease(q),t=clamp(f)
 const light=fade((f+.027)/.977)
 const swoop=(n,col,thick,side,high,delay=0,dest=a)=>{
   const g=clamp((q-delay)/(1-delay)),p=1-(1-g)**1.131
   const amp=fade(g,.121)*.99
   if(amp<.013)return
   const wave=n*2.39996
   const path=(point,u)=>{
     const k=p*(.171+.83*u),s=S(pi*k)
     point.set(blend(o.x,dest.x,k)+s*(side+.362*S(n+7*k)),
               blend(o.y,dest.y,k)+s*(high+.289*C(wave+8*k)),
               blend(o.z,dest.z,k)+s*C(wave+5*k)*.462)
   }
   trail(col,thick,amp,path)
   const tip=v();path(tip,1)
   spark(tip.x,tip.y,tip.z,col,thick*2.1,thick*2.61,wave,amp)
   spark(tip.x,tip.y,tip.z,col,thick*4.8,thick*4.33,wave,amp*.755,2)
 }
 if(i===0){
   if(k===1||k===2||k===3){
    team.forEach(([x,z],j)=>{
      for(const s of sides){
        const dir=(j+1)*.78+s*1.467
        trail(s<0?color:accent,.146,light*.925,(p,u)=>{
          const r=1.214-.571*u,b=dir+f*4.717+u*4.37
          p.set(x+C(b)*r,.091+u*(2.593+1.17*t),z+S(b)*r)
        })
      }
      for(let b=0;b<17;b++){
        const {angle,offset,power}=seeds[j*17+b],x0=x+1.21*C(angle),z0=z+1.22*S(angle)
        const y=(offset+f*.9)%1,w=.232*power
        spark(x0,4*y,z0,b%3?color:ivory,w,w*1.47,angle,fade(y)*light,b%3?0:3)
      }
      if(k===2){
       // A gold seam runs up each panel as it is locked.
       const level=.26+ease(2.314*f)*3.12
       trail(color,.182,fade(f/.682),(p,u)=>p.set(x+(u-.5)*5.09,level+.19*S(u*pi),z-1.12))
      }
    })
   }
   if(k===4){
    for(let j=0;j<7;j++){
      const x=1.46*(j-3)
      trail(j%2?color:accent,.084,light*.81,(p,u)=>p.set(x,.173,-7.31+6.43*u))
      if(j%2)continue
      trail(color,.533,light*.59,(p,u)=>p.set(x,.192+u*(11.53-4*q),-4.04))
    }
    for(const s of sides)for(let j=0;j<5;j++){
      const col=j%2?accent:color
      trail(col,.169,light*.944,(p,u)=>{
       const v=pi*(.63+.282*u)
       p.set(s*(1.18+3.453*u),5.184+1.8*S(v)-j*.474+1.34*u+1.9*(1-e),-4.21+.83*u)
      })
    }
   }
   if(k===0||k===1||k===2)for(let j=0;j<3;j++)swoop(j,j===1?color:accent,.106+j*.057,(j-1)*1.74,1.61,j*.135)
   if(k===3)for(let j=0;j<4;j++){
     trail(j%2?color:sea,.344,light*.78,(p,u)=>{
       const x=(u-.5)*13
       p.set(x,.651+1.18*S(f*pi)+.38*S(x*1.41+f*7+j),-6+13*(1-e)+.69*j+.034*x*x)
     },42)
   }
 }else if(i===1){
   if(k===0){
     for(const s of sides)for(let j=0;j<3;j++){
       const u=clamp((f-(s===1?.132:0))/.661),y=ease(u*1.29)
       const col=j===0?teal:j===1?color:ivory
       trail(col,j===0?.627:.12,fade(u)*.873,(p,t)=>{
          const x=(t-.5)*7.21
          p.set(blend(o.x,a.x,y)+x,blend(o.y,a.y,y)+s*x*.649+.412*j-.621,blend(o.z,a.z,y)-1.61*S(pi*t)+.394*j)
       },34)
     }
   }else if(k===1){
     for(let j=0;j<9;j++){
       const theta=j*tau/9
       trail(j%2?red:sun,.245+(j%3)*.101,light*.82,(p,v)=>{
         const angle=theta+f*3.2+v*1.68
         const r=1.79*(1-.78*v)+.191*S(theta*4+v*9+f*7)
         p.set(o.x+C(angle)*r,.069+v*(3.37+.74*C(theta)+uFlame(t)),o.z+S(angle)*r)
       })
     }
     swoop(1,color,.341,0,.72)
   }else if(k===2){
     for(let j=0;j<7;j++){
       const s=j%2?1:-1
       trail(j%2?red:color,j%2?.253:.158,light,(p,v)=>{
         const r=clamp(v*(e+.176)),d=.228*S(16*r+j)+.12*S(41*r-j)
         p.set(blend(o.x,a.x,r)+d+s*j*r*.425,.155+.184*S(v*pi),blend(o.z,a.z,r)+.427*j)
       },44)
     }
     const front=blend(o.z,a.z,e)
     spark(blend(o.x,a.x,e),.657,front,red,3.612,2.43,0,light,2)
     for(let j=0;j<36;j++){
       const s=seeds[j],r=(s.offset+f*2.1)%1,u=clamp(q-r*.59)
       spark(blend(o.x,a.x,u)+s.depth*(.4+r*2),.275+s.speed*2.973*S(pi*r),blend(o.z,a.z,u)+.2,red,.065,.27,-s.depth*.41,light*fade(r),1)
     }
   }else if(k===3){
     for(let j=0;j<9;j++){
       const r=j*tau/9
       trail(j%2?color:accent,.277,light*(1-.83*ease(hit*4)),(p,u)=>{
         const x=r+f*4.264+u*3.416,d=1.53+.94*(1-u)
         p.set(a.x+d*S(x),6.87-5.36*e+u*6.27,a.z+d*C(x))
       })
     }
   }else singularity(ctx,a,2.024,t,light)
 }else if(i===2){
   if(k===0){
     for(let j=0;j<5;j++)swoop(j,j===0?ivory:color,j===0?.242:.068,.788*S(j*2.2),.532*C(j*2.2),.043*j)
   }else if(k===1){
     for(let j=0;j<15;j++){
      const u=(f-j*.027)/.61
      if(u<=0||u>=1)continue
      const x=-5.96+j%5*2.98+S(j*12.36)*.91,z=-5.401+1.057*(j%3),drop=ease(u*1.386)
      const y=1.03+8.873*(1-drop)
      const ox=x+3.2*(1-drop),oz=z-.673*(1-drop)
      trail(j%2?color:sun,.225,fade(u),(p,t)=>p.set(ox+2.243*t,y+6.075*t,oz-.5*t),10)
      spark(ox,y,oz,color,.505,.624,.273,fade(u))
     }
   }else if(k===2){
     const u=(f-.013)/.863
     const d=1-ease((u-.04)*1.871)
     const pos=v(a.x+5.696*d,1.919+7.937*d,a.z-.814*d)
     const r=.351+.931*S(pi*clamp(u))
     if(fire)fire(pos,r*1.14,f,fade(u),camera)
     for(let j=0;j<11;j++){
       trail(j%3?red:sun,.32+.164*(j%3),fade(u), (p,t)=>{
         const x=t*7.13,glide=r*.892*(1-t)
         p.set(pos.x+x*.684+glide*C(j+t*4),pos.y+x+glide*S(j+t*4),pos.z-1.206*t+glide*C(1.63*j))
       })
     }
   }else if(k===3){
     for(let j=0;j<7;j++){
       const h=(f-.061-j*.087)/.391
       if(h<0||h>1)continue
       const x=[-4.81,4.867,0,-2.3,2.286,0,.76][j]
       const z=-4.237+j%3*.418
       for(let b=0;b<3;b++){
         const thick=b===0?.177:.066
         trail(b===0?sea:color,thick,fade(h),(p,t)=>{
           const n=Math.floor(t*25)
           const jagged=.349*S(n*37.247+j+Math.floor(h*6.21))
           p.set(x+.776*t+jagged+S(b*1.962+j)*Math.max(0,t-.28)*2.44,.13+8.6*t,z+.34*S(t*17+2.811*j))
         },32)
       }
       spark(x,.46,z,sea,3.294,.897,0,fade(h))
       spark(x,1.42,z,color,3.491,3.491,0,fade(h),2)
     }
   }else singularity(ctx,a,1.85,t,light)
 }else if(i===3){
   if(k===0){
     for(let j=0;j<4;j++)swoop(j,j%2?accent:color,j<2?.21:.09,(j-1.5)*.92,.62*C(j*1.7),.035*j)
   }else if(k===1){
     for(let j=0;j<6;j++){
       const rot=j*tau/6+f*3.9
       trail(j%2?sun:color,.18,light*.88,(p,u)=>p.set(o.x+1.35*C(rot+u*2.4),.16+2.6*u,o.z+1.35*S(rot+u*2.4)))
     }
     swoop(0,sun,.26,0,.95)
   }else if(k===2){
     for(let j=0;j<8;j++){
       const x=-4.4+j*1.26,h=clamp((f-j*.045)/.52)
       if(h<=0||h>=1)continue
       trail(j%2?teal:color,.16,fade(h),(p,u)=>p.set(x+.35*S(u*9+j),.14+6.8*u,a.z+.42*(j%3-1)),20)
       spark(x,.8+3.2*h,a.z,sun,1.9,1.9,h*pi,fade(h),2)
     }
   }else if(k===3){
     for(let j=0;j<4;j++)trail(j%2?sun:color,.15,light*.85,(p,u)=>p.set(o.x+.95*C(j*1.57+f*4+u*3),.12+2.3*u,o.z+.95*S(j*1.57+f*4+u*3)))
   }else singularity(ctx,a,1.98,t,light)
 }
 if(i===2&&(k===1||k>=3)||i===3&&(k===1||k>=3)||i===1&&(k===2||k===4)||i===0&&k===4){
   for(let j=0;j<2;j++)swoop(j,color,.164,j?1.74:-1.74,2.534,j*.183)
 }
}
function uFlame(p){return .78*S(9*p)}

function singularity(ctx,center,radius,f,light){
 const {actor,trail,spark,fire,seeds,color,accent,camera}=ctx
 const dark=actor!==2&&actor!==3
 const e=dark?ease(f*2.24)*(1-ease((f-.574)*3.37)):ease(f*1.85)*(1-ease((f-.56)*2.92))
 const r=radius*Math.max(.011,e)
 if(fire)fire(center,r,f,light,camera)
 let {x,y,z}=center
 for(let j=0;j<(dark?5:4);j++){
   const phase=j*tau/(dark?5:4)
   trail(j%2?accent:color,r*(j%3?.101:.142),light*(dark?.791:.638),(pt,t)=>{
     const a=(dark?-1:1)*(f*4.11+t*3.73)+phase
     const d=r*(1+(dark?1-t:t)*1.672)
     const h=(dark?.229:.671)*d*S(a)
     pt.set(x+d*C(a),y+h+.236*d*C(a)+r*S(j+t*3)*.34,z+d*S(a)*.89)
   },35)
 }
 for(let j=0;j<41;j++){
   const {angle,depth,power}=seeds[j]
   const a=angle-f*2.34,r1=r*(1.21+power*1.044)
   spark(x+r1*C(a),y+.63*r1*S(a),z+r1*depth,color,.081,.417,a,light*power,1)
 }
 spark(x,y,z+.1,accent,5.33*e,.263,0,light*.73)
}
function foeRelease(ctx,f){
 const {key:k,color,accent,zones,trail,spark,origin:o,mode,tier,fire,camera}=ctx
 const light=fade(f,.186),at=ease(f/ctx.strike)
 const reach=clamp(f/ctx.strike)
 for(const i of ctx.recipients){
   const [x,z]=ctx.team[i]
   trail(color,.218,light*.9,(p,u)=>{
     const q=reach*u
     p.set(o.x+(x-o.x)*q,blend(o.y,1.3,q)+1.24*S(pi*q),blend(o.z,z,q))
   })
   trail(accent,.118,light,(p,u)=>p.set(x+1.29*C(tau*u),.12,z+1.29*S(tau*u)),32)
 }
 if(!ctx.echo)trail(color,.225,light,(p,u)=>p.set(8.3*C(tau*u)*reach,.19,2.1+6.1*S(tau*u)*reach),60)
 const row=zones.find(s=>s.band)
 if(row){
  const y=mode==='clock'?1.62:.993
  for(let j=0;j<(mode==='vortex'?3:5);j++){
   const z=blend(-6.81,row.z,at)
   trail(j%3?color:accent,j===0?.386:.144,light*.677,(p,u)=>{
     const x=(u-.5)*16.81,a=6.048*f+j*.91
     const r=mode==='clock'?.159:mode==='wave'?.623:1.19
     p.set(x,y+.401+j*.106+r*S(x*2.34-a),z+r*C(x*1.67-a))
   },44)
  }
  if(mode==='clock'){
   for(let i=0;i<36;i++){
    const a=i*tau/36+f*1.917
    spark(6.21*C(a),1.39+1.231*S(a),row.z+.076,i%3?color:sun,.057,i%3?.136:.267,-a,light,1)
   }
  }
 }
 zones.filter(pt=>!pt.band).forEach(({x,z,r},n)=>{
   const u=clamp((f-.032*n)/(ctx.strike-.032*n))
   const arc=ease(u),leave=fade(u,.131)
   if(mode==='wings'||mode==='prism'||mode==='eclipse'||mode==='vortex'){
    for(let j=0;j<4;j++){
      const tip=(p,t)=>{
        const g=arc*(.16+.84*t),a=(t*.86-f)*tau+j*pi/2
        const spread=S(pi*g)*1.23
        p.set(blend(o.x,x,g)+spread*S(a),blend(o.y,1.216,g)+2.12*S(pi*g)+spread*C(a),blend(o.z,z,g)+spread*.684)
      }
      trail(j%2?color:accent,.239,leave,tip)
      const point=v()
      tip(point,1)
      spark(point.x,point.y,point.z,color,.854,1.23,j*.524,leave*.976,2)
    }
   }
   if(mode==='claws'||mode==='moon'){
    for(let j=0;j<3;j++)for(const s of sides){
     const q=clamp((f-j*.057-(s<0?.14:0))/.57)
     trail(s>0?color:accent,.213,fade(q),(p,t)=>{
       const a=.262+2.841*t
       p.set(x+(j-1)*.612+s*(.321+1.21*C(a)),1.92+1.493*C(a)+1.41*(.5-q),z+.15+1.63*S(a))
     })
    }
   }else if(mode==='meteor'||mode==='quake'){
    const drop=ease((f-.02-n*.031)/.49)
    for(let j=0;j<9;j++){
     const a=j*tau/9+f
     trail(j%2?color:accent,.175,light,(p,t)=>{
       const reach=(mode==='meteor'?1.212:1.311*t)*r*.826
       p.set(x+reach*C(a),mode==='meteor'?.163+8.36*(1-drop)+t*6.47:.21+2.41*S(pi*t)*drop,z+reach*S(a))
     },17)
    }
   }else if(mode==='prism'||mode==='wave'||mode==='wings'||mode==='vortex'){
    for(let j=0;j<4;j++){
     const start=j*pi/2+f*4
     trail(j%2?color:accent,.172,light,(p,t)=>{
       const a=start+(mode==='prism'?.274:3.614)*t
       const radius=(.69+.32*t)*r
       p.set(x+radius*C(a),.117+t*4.133*S(pi*f),z+radius*S(a))
     })
    }
   }else if(mode==='eclipse'){
     const pt=v(x,3.68-2.29*at,z)
     const d=S(pi*f)*1.426
     if(!n&&fire)fire(pt,d,f,light,camera)
     for(let j=0;j<3;j++){
       const a=j*tau/3
       trail(j%2===0?pink:color,.086+.079*tier,light*.718,(p,t)=>{
         const angle=a+3*f+3.12*t
         const radius=(.57+.7*t)*r
         p.set(x+radius*C(angle),pt.y-1.91+4.38*t,z+radius*S(angle))
       })
     }
   }
   const ring=fade((f-.15)/.842)
   for(let j=0;j<2;j++){
     trail(j?accent:color,.109,.76*ring,(p,t)=>{
       const a=j*pi+f*3.91+3.69*t
       p.set(x+r*C(a),.11+.271*S(pi*f),z+r*S(a))
     },25)
   }
 })
}

// Distinct, short impact silhouettes. The enemy's burst stays inside each real hazard.
function impact(ctx,point,sz,hit,index){
 const {actor:i,key:k,color,accent,trail,spark,seeds,eco,mode}=ctx,foe=i===FOE
 const {x,y,z}=point
 const healing=i===0&&k===1||i===3&&k===3
 const fall=i===1&&[2,3].includes(k)||mode==='quake'||mode==='meteor'
 const lightning=i===2&&k===3
 const t=clamp((hit+.063)/.691),r=ease((hit+.085)/.33)
 const bright=fade(t,.08)*(1-ease((t-.241)/.687))*(i===0&&k===4?.45:i===2&&k===4?.47:foe&&ctx.zones.length>1?.679:.95)
 if(!bright)return
 const q=sz*(.067+.933*r)
 const angle=healing?0:i===1&&k===0?.53:lightning?.328:-.06
 spark(x,y,z+.19,color,4.81*q,4.266*q,.04,bright*.563,2)
 spark(x,y,z+.121,ivory,6*q,.761*q,angle,bright*.834)
 if(t<.52)spark(x,y,z+.387,accent,2.9*q,1.95*q,angle+pi*.5,bright*.685)
 const count=healing?25:foe&&index?32:eco?58:94
 for(let j=0;j<count;j++){
   const {angle:a,offset,speed,depth,power}=seeds[j]
   const delay=offset*.095,d=clamp((hit+.061-delay)/(.368+power*.311)),alpha=fade(d,.117)
   if(alpha<.005)continue
   const vel=(1-(1-d)**2.66)
   const len=(.671+power*2.38)*sz*vel
   const h=fall?Math.max(0,3.421*S(d*pi)*speed-.38*d):S(a)*len+depth-.72*d*d
   const rise=healing?3.374*d:0
   const xx=x+C(a)*len,yy=Math.max(.088,y+h+rise),zz=z+len*depth*1.112
   const size=(.05+speed*.095)*sz
   const ink=j%4===0?ivory:j%2?color:accent
   if(j%5===0)spark(xx,yy,zz,ink,size*1.78,size*2.41,1.22*d+offset,alpha)
   else if(healing||fall)spark(xx,yy,zz,ink,size*.64,size*1.534,a+2.71*d,alpha,healing?3:1)
   else spark(xx,yy,zz,ink,.24*size,size*(1.433+(1-d)*3.7),a-pi/2,alpha,1)
 }
 if(foe&&index>1)return
 const distance=q*(foe?1.439:2.412)
 for(let j=0;j<4;j++){
   const level=j*pi/2+1.782*t
   trail(j%2?color:accent,.185*sz,bright*.77,(p,u)=>{
     const a=level+u*1.772,w=distance*(1+.016*S(u*12.47))
     if(fall||healing||foe)p.set(x+C(a)*w,.163+.573*t,z+w*S(a))
     else p.set(x+C(a)*w,y+S(a)*w*.81,z+w*.33*C(a))
   },18)
 }
}
export function spellcraft(root,action,start,aim,eco,allies=action.target){
 const {actor,key,target,zones}=action,foe=actor===FOE
 const {trail,spark,commit}=brush(root,eco)
 const spec=foe?threats[key]:magic[actor][key]
 const stain=tint(castColor(action))
 const voidMagic=(actor===1||actor===3)&&key===4||foe&&key===9
 const mode=voidMagic?'void':actor===2&&(key===2||key===4)?'flare':null
 const origin=start.clone(),dest=aim.clone()
 if(foe)origin.y=bossCenters[key]
 const strike=(action.impact-action.start-action.wind)/action.length
 const tier=foe?key>=6?1:.61:key*.25
 const ctx={actor,key,echo:action.echo,recipients:action.recipients||[],team:allies,origin,aim:dest,zones,eco,tier,strike,head:foe?origin.y:actor===2?1.389:1.654,
    mode:spec.shape,color:stain,accent:action.rapid?tint(forms[key].trim):accents[actor][key],seeds:seeds(actor*11+key),spark,trail,fire:mode?corona(root,mode,stain):null}
 const marks=foe?zones.filter(p=>!p.band).map(p=>[v(p.x,1.31,p.z),p.r*.671]):[[dest,1.088+.494*tier]]
 if(foe&&!action.echo)for(const i of ctx.recipients){
   const [x,z]=target[i]
   if(!marks.some(([pt])=>Math.hypot(x-pt.x,z-pt.z)<.7))marks.unshift([v(x,1.31,z),.81])
 }
 for(const j of action.minions||[])marks.push([v(j?5.1:-5.1,1.4,-4.43),.7])
 const row=zones.find(p=>p.band)
 if(foe&&row)marks.push([v(0,1.1,row.z),1.184])
 if(actor===1&&(key===2||key===3))dest.y=1.452
 return (shot,tip,camera)=>{
   const {charge,release:f,hit}=shot
   ctx.camera=camera
   if(f<.124)starfield(ctx,charge,f,tip)
   if(f>0){
    if(foe)foeRelease(ctx,f)
    else kinetic(ctx,f,hit)
    if(hit>-.064)marks.forEach(([pt,sz],j)=>impact(ctx,pt,sz,hit,j))
   }
   commit()
 }
}
