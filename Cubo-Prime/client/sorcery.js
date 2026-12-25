import {FOE} from '../src/content.js'
// Time is relative to the shared combat impact. Trails stop at the target
// before it recoils. A counter uses only the heroes who already acted.
const {sin,cos,PI,abs,max,min}=Math,T=2*PI
const clamp=x=>max(0,min(1,x)),out=u=>1-(1-clamp(u))**3
const white='#fffbe8',gold='#ffce52'
function disk(c,x,y,r,col){
 if(r<=0)return
 c.beginPath();c.arc(x,y,r,0,T);c.fillStyle=col;c.fill()
}
function line(c,points,w,col){
 if(w<=0)return
 c.beginPath();for(const pt of points)c.lineTo(...pt)
 c.lineWidth=w;c.strokeStyle=col;c.stroke()
}
function glow(c,x,y,r,col){
 if(r<1)return
 const grad=c.createRadialGradient(x,y,0,x,y,r)
 grad.addColorStop(0,col);grad.addColorStop(.35,col+'88');grad.addColorStop(1,col+'00')
 disk(c,x,y,r,grad)
}
function rune(c,x,y,r,hue,t,squash){
 c.save();c.translate(x,y);c.scale(1,squash);c.rotate(t)
 for(const q of [.68,.84,.96,1]){
   c.beginPath();c.arc(0,0,r*q,0,T);c.strokeStyle=q===.84?white:hue;c.lineWidth=2;c.stroke()
 }
 for(let j=0;j<36;j++){
   c.rotate(T/36);line(c,[[0,.89*r],[0,.96*r]],j%3?1:3,hue)
   if(j%6===0){
    line(c,[[0,.84*r],[.727*r,-.42*r],[-.727*r,-.42*r],[0,.84*r]],1.35,hue)
    disk(c,0,.834*r,r*.048,white)
   }
 }
 c.restore()
}
function spark(c,x,y,r,col){
 line(c,[[x-r,y],[x+r,y]],.19*r,col);line(c,[[x,y-r*1.6],[x,y+r*1.6]],.24*r,col)
}
export function spell(c,{origin,targets,actor,key,hue,time,flight,unit,rapid=false,echo=false}){
 const foe=actor===FOE,archer=actor===2,tank=actor===1,heal=actor===0&&key===1||actor===3&&key===3
 const [x,y]=origin,age=time+flight,p=clamp(age/max(.12,flight-.047)),q=clamp(1+age/.77),after=clamp(time/.57)
 const k=unit/100,alpha=c.globalAlpha
 if(!targets.length||time>.68||q<=0)return
 c.save();c.lineJoin='round';c.lineCap='round'
 c.globalAlpha=alpha*q*(1-after)
 c.globalCompositeOperation='source-over'
 const paint=foe&&rapid?'#60cfff':hue
 const size=k*(foe?167:tank?85:101)
 if(p<1){
  glow(c,x,y,size*q*.62,paint)
  rune(c,x,y,size*(.2+q*.8)*(1-.75*p),paint,age*1.34,archer?.49:1)
  for(let j=0;j<28;j++){
   const a=j*2.4+age*3,d=(j*.393+2-age*1.3)%1
   spark(c,x+size*d*cos(a),y+size*d*sin(a),k*(1-d)*8,j%2?white:paint)
  }
 }
 if(age<=0){c.restore();return}
 const cx=targets.reduce((s,v)=>s+v[0],0)/targets.length,cy=targets.reduce((s,v)=>s+v[1],0)/targets.length
 const range=max(95*k,...targets.map(([a,b])=>Math.hypot(a-cx,(b-cy)*1.52)+52*k))
 if((foe&&!echo)||targets.length>1){
  const f=out(p)*(.94+.37*after)
  rune(c,cx,cy+unit*.54,range*f,paint,age*1.66,.52)
  for(let i=0;i<52;i++){
   const a=i*T/52+age,d=range*f
   const X=cx+d*cos(a),Y=cy+unit*.54+d*sin(a)*.52
   line(c,[[X,Y],[X+unit*.11*sin(11*i+age*12),Y-unit*(.12+.15*(1+sin(i*23+age*20)))*p]],k*3,paint)
  }
 }
 for(const [n,[X,Y]] of targets.entries()){
   const count=foe?3:archer?(key===0?1:5):tank?2:4
   for(let j=0;j<count;j++){
     const id=j-(count-1)/2
     const path=u=>{
       const burst=sin(PI*u),wave=T*u+age*5+j*T/count
       const off=foe?(n-1)*75+id*52:archer?id*68:tank?id*105:sin(wave)*84
       const arc=foe?100+id*54:archer?76+id*66:tank?35+id*96:88+cos(wave)*74
       return [x+(X-x)*u+off*burst*k,y+(Y-y)*u-arc*burst*k]
     }
     const trail=Array.from({length:20},(_,b)=>path(max(0,p-(19-b)*.022)))
     const tip=trail.at(-1),tail=trail.at(-4)
     if(time<.01){
       const w=k*(tank?19:foe?9:archer?5:8)
       line(c,trail,w*2,paint+'64');line(c,trail,w,paint);line(c,trail,w*.28,white)
       glow(c,...tip,29*k,paint)
       if(archer||foe){
         c.save();c.translate(...tip);c.rotate(Math.atan2(tip[1]-tail[1],tip[0]-tail[0]))
         line(c,[[-21*k,-13*k],[5*k,0],[-21*k,13*k]],4*k,white)
         if(foe)for(const f of [-1,1])for(let b=0;b<4;b++)line(c,[[-9*k,0],[(-25-b*7)*k,f*(27-b*5)*k]],3*k,b%2?white:paint)
         c.restore()
       }
       for(let b=0;b<8;b++)spark(c,trail[2*b][0]+k*12*cos(b+j),trail[2*b][1]+k*15*sin(b+age*34),k*(2+b*.55),b%2?paint:white)
     }
   }
   if(foe)rune(c,X,Y+unit*.54,k*(48+27*p+46*after),paint,-age*3,.36)
   if(time<-.045)continue
   const previousAlpha=c.globalAlpha
   if(foe)c.globalAlpha*=.70
   const e=out((time+.045)/.51),r=k*(foe?95:154)*e
   glow(c,X,Y,k*91*(1-after),paint)
   if(tank||foe&&key===5){
     for(let i=0;i<11;i++){
       const a=2.4*i,d=r*(.7+i%3*.24)
       line(c,[[X,Y],[X+d*cos(a)*.52+12*k,Y+d*sin(a)*.55],[X+d*cos(a),Y+d*sin(a)]],k*5,paint)
     }
   }else if(!archer&&!foe){
     for(let i=-2;i<3;i++){
       const xx=X+i*48*k
       line(c,[[xx,Y+r*.48],[xx,Y-r*(1.5+.45*cos(i))]],k*(i?7:19),paint)
       if(heal)line(c,[[xx-17*k,Y-r*.84],[xx+17*k,Y-r*.84]],5*k,white)
     }
   }
   for(let i=0;i<32;i++){
     const a=2.4*i+n,d=r*(.43+i%7*.17)
     const dx=d*cos(a),dy=d*sin(a)+90*k*after*after
     line(c,[[X+.7*dx,Y+.7*dy],[X+dx,Y+dy]],k*(i%4+1),i%2?paint:white)
     spark(c,X+dx,Y+dy,(3+i%7)*k,i%3?white:gold)
   }
   rune(c,X,Y,r,paint,age*2,archer?.76:1)
   c.globalAlpha=previousAlpha
 }
 c.restore()
}
