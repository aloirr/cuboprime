// A lighter renderer using the same coordinates, rules and abilities for browsers without WebGL.
import {town,crystalPos,investigating,designFor,blocks} from '../src/cities.js'
import {skyImage,skyIndex,atmosphere} from './tempest.js'
import {pointColor,symbol} from './guide.js'
import {modelOf,encounter,terrainOf} from '../src/saga.js'
import {formOf,transforming} from '../src/forms.js'
import {critical,clamp,gearReady} from '../src/game.js'
import {shotTime,castColor} from '../src/magic.js'
import {ids,heroes} from '../src/content.js'
const art=path=>{const i=new Image();i.src=path;return i}
const shade=['#28204e','#1c405e','#4f234a','#1c173b']
function disc(c,x,y,r,col,border,w=1){
 c.beginPath();c.arc(x,y,r,0,Math.PI*2)
 c.fillStyle=col;c.fill()
 if(border){c.strokeStyle=border;c.lineWidth=w;c.stroke()}
}
function portrait(c,a,actor,level,x,y,r){
 if(!a.naturalHeight)return
 const boss=actor===3,n=boss?level-1:actor,w=a.naturalWidth/(boss?5:3),h=a.naturalHeight/(boss?2:1)
 c.drawImage(a,w*(n%5),n>=5?h:0,w,h,x-r,y-r,r*2,r*2)
}
function guardian(c,atlas,s,x,y,r,t,grow=0){
 if(!s.awakened&&grow===0)return portrait(c,atlas,3,modelOf(s),x,y,r)
 const {color,trim}=formOf(s)
 c.save();c.translate(x,y)
 c.shadowBlur=Math.min(27,r*.31);c.shadowColor=color
 c.save();c.rotate(t*.57)
 disc(c,0,0,r*.912,'#0b1239a6',color,3)
 disc(c,0,0,r*.951,'#0000',trim,1)
 for(let i=0;i<16;i++){
   c.rotate(Math.PI/8);c.beginPath()
   c.moveTo(-r*.078,-r*.87);c.lineTo(0,-r*(i%2?1.09:1.274));c.lineTo(r*.078,-r*.87)
   c.closePath();c.fillStyle=i%2?trim:color;c.fill()
 }
 c.restore()
 if('filter' in c)c.filter='hue-rotate('+(51+s.level*26)+'deg) saturate(1.47)'
 portrait(c,atlas,3,modelOf(s),0,0,r*1.09)
 c.restore()
}
function invocation(c,s,clock,W,H,u,loc,atlas){
 const {actor:i,key:k,charge:q,release:f,hit}=shotTime(s.action,clock),foe=i===3
 const color=castColor(s.action)
 const enemy=[0,-6.76],from=loc(foe?enemy:s.action.target[i]),toward=loc(enemy)
 const radius=Math.min(W,H)*.279
 const tau=2*Math.PI
 c.save()
 if(q<1){
  c.fillStyle='rgba(7,15,36,'+Math.min(.81,q*2.85)+')';c.fillRect(0,0,W,H)
  const t=1-(1-q)**3
  c.translate(from[0]+(W/2-from[0])*t,from[1]+(H*.53-from[1])*t)
  const r=radius*(.25+.75*t)
  c.save();c.rotate(q*2.1)
  c.strokeStyle=color;c.lineWidth=1.7;c.shadowColor=color;c.shadowBlur=9
  for(const size of [1.06,1.22,1.27])disc(c,0,0,r*size,'#10133172',color,2)
  for(let j=0;j<24;j++){
    c.rotate(tau/24);c.beginPath()
    c.moveTo(0,-1.24*r);c.lineTo(.042*r,-1.101*r);c.lineTo(0,-1.056*r);c.lineTo(-.042*r,-1.101*r);c.closePath();c.stroke()
  }
  c.restore()
  const rr=r*(foe?1.266:1)
  if(!foe){disc(c,0,0,rr,'#151c37',color);c.clip()}
  if(foe)guardian(c,atlas,s,0,0,rr,q)
  else portrait(c,atlas,i,s.level,0,0,rr)
  c.restore();return
 }
 const fraction=Math.min(1,f*s.action.length/(s.action.impact-s.action.start-s.action.wind))
 const pulse=Math.sin(Math.PI*f)
 c.shadowColor=color;c.shadowBlur=u*.32;c.lineCap='round';c.lineJoin='round'
 const ribbon=(pts,width,fill=color)=>{
   c.beginPath();c.moveTo(...pts[0]);pts.slice(1).forEach(p=>c.lineTo(...p))
   c.lineWidth=width;c.strokeStyle=fill;c.stroke()
 }
 function nova([x,y],r,n,angle){
   c.save();c.globalAlpha=Math.max(.015,pulse);c.translate(x,y);c.rotate(angle)
   for(let j=0;j<n;j++){
     c.rotate(tau/n)
     ribbon([[0,r*.49],[0,r*(j%2?1.23:1)]],1.34+u*.042,j%2?color:'#fffada')
   }
   disc(c,0,0,r*.781,color+'39',color,2.1)
   c.restore()
 }
 const targets=foe?s.action.zones.map(z=>loc([z.x,z.z])):[toward]
 if(!foe&&i===0&&[1,2,3].includes(k)){
   s.action.target.forEach(p=>{
     const [x,y]=loc(p)
     c.globalAlpha=pulse
     if(k===2){
       const hex=Array.from({length:7},(_,j)=>[x+u*1.44*Math.sin(tau*j/6),y+u*1.77*Math.cos(tau*j/6)])
       ribbon(hex,u*.108)
     }else{
       const y0=y-u*(1+f*1.6)
       ribbon([[x-u*.35,y0],[x+u*.35,y0]],u*.223)
       ribbon([[x,y0-u*.35],[x,y0+u*.35]],u*.223)
       disc(c,x,y,u*(1.52+f),color+'26',color,2)
     }
     c.globalAlpha=1
   })
 }
 for(const target of targets){
   const [x,y]=target,p=from.map((z,j)=>z+(target[j]-z)*fraction)
   if(hit<.18){
     const n=foe?1:i===2&&k===1?6:i===1&&k===0?2:1
     for(let j=0;j<n;j++){
       const wave=i===2&&k===3
       const offset=u*(j-(n-1)/2)*.52
       const src=n>=3?[x+offset,-u]:from
       const mid=Array.from({length:9},(_,z)=>{
         const t=z/8
         return [src[0]+(p[0]-src[0])*t+offset*t+(wave&&z%2?Math.cos(z*4+f*21)*u*.63:0),src[1]+(p[1]-src[1])*t]
       })
       ribbon(mid,Math.max(3,u*(k===4?.325:.19)),color)
       ribbon(mid,Math.max(1,u*.057),'#fffde9')
       if(i===2&&k===2)disc(c,...p,u*.55,color,'#ffefa6',3)
     }
   }
   if(hit>-.127){
     const r=u*(foe?1.65:k===4?3.13:2.175)*Math.min(1.12,(.127+hit)*4)
     nova(target,r,12+2*(k%5),5*f)
     if(i===1||foe&&(k===1||k===6)){
       for(const side of [-1,1])ribbon([[x-.78*r,y+r*side],[x+.78*r,y-r*side]],Math.max(1,r*.129),side===1?color:'#fff')
     }
   }
 }
 c.restore()
}
export class Vista{
 constructor(canvas){
  this.canvas=canvas;this.ctx=canvas.getContext('2d')
  this.portraits=art('/avatares.webp');this.city=art('/reinos.webp')
  this.villains=art('/guardioes.webp');this.scene=true
 }
 dispose(){}
 damagePosition(i,pos){
  return [100*(this.ox+pos[0]*this.u)/this.canvas.clientWidth,100*(this.oy+pos[1]*this.v)/this.canvas.clientHeight+7]
 }
 targetAt(x,y){
  const b=this.canvas.getBoundingClientRect()
  return [(x-b.x-this.ox)/this.u,(y-b.y-this.oy)/this.v]
 }
 draw(s,i,pos,dt,goal,arrival=null,now=Date.now(),entry=null){
  const el=this.canvas,c=this.ctx
  const W=el.clientWidth,H=el.clientHeight,px=Math.min(devicePixelRatio,1.6)
  if(!W||!H||!c)return
  if(el.width!==Math.round(W*px)||el.height!==Math.round(H*px)){el.width=Math.round(W*px);el.height=Math.round(H*px)}
  c.setTransform(px,0,0,px,0,0)
  const t=performance.now()/1000,walk=['walk','portal'].includes(s.phase),fight=!walk
  const image=fight?skyImage():this.city,city=town(s),greet=arrival!==null
  if(greet)pos=[0,12.06+6.01*Math.min(1,arrival/3.45)]
  const u=this.u=city?Math.min(W*.036,H*.045):Math.min(W*.059,H*.066),v=this.v=city?u*.798:Math.min(H*.036,u*.9)
  const ox=this.ox=W*.5-(city?pos[0]*u:0),oy=this.oy=city?H*.526-pos[1]*v:H*(fight?.54:.48)
  c.fillStyle=shade[Math.floor((s.level-1)/2)%4];c.fillRect(0,0,W,H)
  if(image.naturalWidth>0){
    c.globalAlpha=fight?.95:.6
    const frame=skyIndex(terrainOf(s)),w=image.naturalWidth/2,h=image.naturalHeight/2
    const a=W/Math.max(H*.65,1),span=Math.min(w,h*a)
    c.drawImage(image,(frame%2)*w+(w-span)*.5,frame>1?h:0,span,Math.min(h,span/a),0,0,W,H*.65)
    c.globalAlpha=1
  }
  if(fight){
    c.fillStyle=(encounter(s).tone||atmosphere(modelOf(s)))+'21'
    c.fillRect(0,0,W,H)
  }
  const g=c.createLinearGradient(0,H*.19,0,H)
  g.addColorStop(0,'#15244300');g.addColorStop(.52,'#15203bea');g.addColorStop(1,'#0a142a')
  c.fillStyle=g;c.fillRect(0,0,W,H)
  c.lineWidth=1.5;c.strokeStyle='#94cfff59'
  if(!city)for(let j=0;j<6;j++){
   c.beginPath();c.ellipse(ox,oy,u*(1.3+j*1.33),v*(1.43+j*1.39),0,0,Math.PI*2);c.stroke()
  }
  const loc=p=>[ox+u*p[0],oy+v*p[1]]
  const R=Math.min(29,Math.max(15,u*.8)),a=this.portraits
  const text=(label,x,y,tint)=>{c.fillStyle=tint;c.font='800 '+Math.max(13,R*.726)+'px Body';c.textAlign='center';c.shadowColor='#101729';c.shadowBlur=5;c.fillText(label,x,y);c.shadowBlur=0}
  if(city){
    c.save();c.translate(ox,oy);c.scale(u,v)
    c.fillStyle=['#714339c9','#365a7ecc','#37224ecc'][city-1];c.fillRect(-24,-26,48,51)
    c.strokeStyle='#e9e3f42e';c.lineWidth=.048
    for(let j=-24;j<25;j+=2){
     c.beginPath();c.moveTo(j,-26);c.lineTo(j,25);c.moveTo(-24,j);c.lineTo(24,j);c.stroke()
    }
    for(const [x,y,w,h] of blocks(city)){c.fillStyle='#0f1932bf';c.fillRect(x-w,y-h,w*2,h*2);c.strokeStyle='#e1bc69';c.lineWidth=.111;c.strokeRect(x-w,y-h,w*2,h*2)}
    c.restore()
    if(greet){const [x,y]=loc([Math.max(0,4-arrival*1.66),15.84]);disc(c,x,y,.974*u,'#1c2144','#ffdb8f',2);text('✦',x,y+5,'#ffdf8c')}
    for(const [k,p] of designFor(s).spots.entries()){
      const [x,y]=loc(p.pos),col=pointColor(p)
      if(x<-100||y<-100||x>W+100||y>H+100)continue
      if(p.kind==='shop'){
        for(let j=0;j<9;j++){c.fillStyle=j%2?'#fff3d9':col;c.fillRect(x+u*(j-4.5)*.55,y-v*3.5,u*.55,1.74*v)}
      }
      const seen=s.quest.seen.includes(k)
      if(p.kind==='relic'&&s.quest.found.includes(k)){
        disc(c,x,y,.65*u,'#186d59','#2fffb9',2);text('✓',x,y+5,'#c5ffe3');continue
      }
      disc(c,x,y,.842*u,seen?'#243045':'#0e1739',col,3)
      text(symbol(p),x,y+5,col)
      text(p.name,x,y-u-4,seen?'#d1dae5':'#ffe0ad')
    }
  }
  if(fight){
    if(transforming(s)){
     const {charge,hit}=shotTime(s.action,now)
     const scale=clamp(hit/.48,0,1),r=Math.min(W,H)*.28
     c.fillStyle='rgba(6,5,30,'+(.44+.325*charge*(1-scale))+')';c.fillRect(0,0,W,H)
     const size=r*(.93-.41*charge+.525*scale)
     guardian(c,this.villains,s,W*.5,H*.5,size,t,scale)
     disc(c,W*.5,H*.5,r*(.42+1.61*scale),'#0000',formOf(s).color,2)
     return
    }
    if(entry==null)for(const z of s.hazard){
     const [x,y]=loc([z.x,z.z])
     c.beginPath();c.ellipse(x,y,u*z.r,v*z.r,0,0,Math.PI*2)
     c.fillStyle='#ff215845';c.fill();c.strokeStyle='#ff8793';c.lineWidth=2;c.stroke()
    }
    const [bx,by]=loc([0,-6.76])
    if(entry!=null){
      const h=1-Math.min(1,Math.max(0,(entry-.63)/.32)),slim=W/H<1.13
      const targetX=slim?W*.5:W*.703,targetY=slim?H*.405:H*.495
      const bw=Math.min(slim?W*.47:W*.247,H*.411)
      if(this.villains.naturalHeight)portrait(c,this.villains,3,modelOf(s),bx+(targetX-bx)*h,by+(targetY-by)*h,2.478*R*(1-h)+bw*h)
      if(h>.211)return
    }
    if(this.villains.naturalHeight){if(entry==null)guardian(c,this.villains,s,bx,by,2.478*R,t)}
    else disc(c,bx,by,1.31*R,'#271037','#ffc3e9',2.5)
    for(let j=0;j<2;j++)if(s.adds[j])disc(c,bx+(j?1:-1)*4.6*u,by+v*1.8,.54*R,'#442752','#ef84ff',3)
  }else if(s.phase==='portal'){
    disc(c,...loc([0,-4]),R*1.66,'#5631d8','#75fff8',4)
    text('✦',ox,oy-4*v+6,'white')
  }else if(!investigating(s))for(let j of ids){
   if(s.solved[j])continue
   const [x,y]=loc(crystalPos(s,j))
   c.save();c.translate(x,y+2*Math.sin(3*t));c.rotate(Math.PI/4)
   c.fillStyle=heroes[j].color;c.shadowColor=heroes[j].color;c.shadowBlur=18
   c.fillRect(-R*.47,-R*.47,R*.94,R*.94);c.restore()
   if(i===j)text('▼',x,y-R-7,'#ffe79a')
  }
  if(goal){
   disc(c,...loc(goal),5,'#ffd58155','#ffe582',1.4)
  }
  for(const j of [...ids.filter(j=>j!==i),i]){
    const [x,y]=loc(greet?[(j-1)*2.27,20+Math.max(0,4-arrival*1.354)]:j===i?pos:city&&s.players[j].bot?[pos[0]+((j+3-i)%3===1?-2:2),pos[1]+.66]:s.pos[j]),r=R*(j===i?1:.81)
    c.save()
    const hit=fight&&s.action?.actor===3&&s.action.applied&&s.events.at(-1)?.harm?.[j]
    const low=fight&&critical(s,j)&&s.action?.actor!==j
    const recoil=hit?Math.sin(Math.PI*clamp((now-s.action.impact)/482,0,1)):0
    c.translate(x,y+r*((low?.26:0)+.57*recoil))
    c.rotate((low?-.229:0)+recoil*.44)
    c.translate(-x,-y)
    if(gearReady(s,j)){c.shadowColor='#ffda68';c.shadowBlur=24;disc(c,x,y,r+4,'#ffed8a','#ffda68',4);c.shadowBlur=0}
    if(j===i)disc(c,x,y,r+7,'#39778339','#ffe5a6',2)
    disc(c,x,y,r,'#112141',low?'#ff394b':heroes[j].color,4);c.clip()
    portrait(c,a,j,s.level,x,y,r)
    if(recoil)disc(c,x,y,r,'rgba(255,59,42,'+.55*recoil+')')
    c.restore()
  }
  if(fight&&s.action)invocation(c,s,now,W,H,u,loc,s.action.actor===3?this.villains:this.portraits)
 }
}
