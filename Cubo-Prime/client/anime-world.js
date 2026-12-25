import {adventurer,tile} from './anime.js'
import {spell} from './sorcery.js'
import {modelOf,regionOf} from '../src/saga.js'
import {designFor,shopLabel,landmarks,shadeTrees,goods,pigments} from '../src/cities.js'
import {formOf,collapse,transforming} from '../src/forms.js'
import {shotTime,castColor} from '../src/magic.js'
import {heroes,ids,activeIds,FOE} from '../src/content.js'
import {pointColor,symbol} from './guide.js'
import {critical} from '../src/game.js'

const {sin,cos,PI,max,min,abs,hypot}=Math
const clamp=x=>max(0,min(1,x))
const image=url=>{const im=new Image();im.src=url;return im}
const ready=im=>im.naturalWidth>0
function ellipse(c,x,y,w,h,color,edge,width=2){
 c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2);c.fillStyle=color;c.fill()
 if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke()}
}
function tag(c,x,y,text,tone='#fffac6',size=14){
 c.save();c.textAlign='center';c.textBaseline='middle';c.font='900 '+size+'px Body'
 const w=c.measureText(text).width+16
 c.beginPath();c.roundRect(x-w/2,y-size*.85,w,size*1.7,8);c.fillStyle='#111530ea';c.fill()
 c.fillStyle=tone;c.fillText(text,x,y);c.restore()
}
function shop(c,x,y,r,color){
 c.save();c.translate(x,y);c.scale(r,r)
 c.fillStyle='#462133';c.fillRect(-2,-3,4,2.75)
 c.fillStyle='#a7602d';c.fillRect(-1.91,-2.7,3.82,2.34)
 for(let i=0;i<5;i++){
  c.fillStyle=i%2?'#ffb84b':'#71351b'
  c.fillRect(-1.96,-2+i*.34,3.92,.19)
 }
 for(let j=-4;j<=4;j++){
  const col=j%2?'#fff7dd':color
  c.fillStyle=col;c.beginPath()
  c.moveTo((j-.5)*.45,-3.75);c.lineTo((j+.5)*.45,-3.75)
  c.lineTo((j+.5)*.54,-2.83);c.lineTo((j-.5)*.54,-2.83);c.fill()
  ellipse(c,j*.54,-2.83,.27,.28,col)
 }
 c.restore()
}
function cover(c,img,w,h,x=.5,y=.5){
 const f=max(w/img.naturalWidth,h/img.naturalHeight),a=img.naturalWidth*f,b=img.naturalHeight*f
 c.drawImage(img,(w-a)*x,(h-b)*y,a,b)
}
export class AnimeWorld{
 constructor(){
   this.party=image('/elenco.webp');this.people=image('/moradores.webp')
   this.market=image('/feira.webp');this.arena=image('/arena.webp')
   this.bird=image('/fenix.webp');this.foes=image('/feras.webp')
   this.noronha=image('/noronha.webp')
   this.steps=ids.map(()=>({cycle:0,flip:false}))
   this.calm=matchMedia('(prefers-reduced-motion: reduce)').matches
 }
 background(c,s,city,W,H,ox,oy,u,v,t,loc,scenery,tour){
   if(s.angel&&!this.angel)this.angel=image('/thathyany.webp')
   if(s.angel&&!ready(this.angel))return false
   if(s.players?.[3]&&!ready(this.noronha))return false
   if(!ready(this.party)||!ready(this.people)||!ready(this.market)||!ready(this.arena)||!ready(this.foes)||!ready(this.bird))return false
   const field=city||regionOf(s)
   if(field!==1&&ready(scenery)){
     const j=field?field-1:3,w=scenery.naturalWidth/2,h=scenery.naturalHeight/2
     const f=max(W/w,H/h)
     c.drawImage(scenery,j%2*w,j>=2?h:0,w,h,(W-w*f)*.5,(H-h*f)*.5,w*f,h*f)
   }else cover(c,city?this.market:this.arena,W,H)
   if(city){
     // Scroll the square in world coordinates. Never shift hit testing for decoration.
     const x=ox-u*32,y=oy-v*37
     if(city===1)c.drawImage(this.market,x,y,64*u,71*v)
     else if(ready(scenery)){
       const w=scenery.naturalWidth/2,h=scenery.naturalHeight/2
       c.drawImage(scenery,city===2?w:0,city===2?0:h,w,h,x,y,64*u,71*v)
     }
     this.population(c,s,city,loc,u,v,t,W,H,tour)
   }
   if(!this.calm)for(let i=0;i<29;i++){
     const x=(i*367+t*23+sin(t+i)*18)%(W+60)-30,y=(i*211+t*(19+i%8))%(H+40)-20
     ellipse(c,x,y,2.8,1+abs(sin(i+t*3)),i%2?'#ffd4d8bd':'#fff4bda7')
   }
   return true
 }
 population(c,s,city,loc,u,v,t,W,H,tour){
   for(const pos of shadeTrees(city)){
     const [x,y]=loc(pos)
     ellipse(c,x,y,u*1.3,v*.61,'#47312c81')
     c.fillStyle='#653738';c.fillRect(x-u*.24,y-u*1.81,.48*u,1.86*u)
     for(let j=0;j<16;j++){
       const a=2.4*j
       ellipse(c,x+u*cos(a)*.92,y+u*(-2.2+sin(a)*.78),u*.81,u*.76,['#418a54','#93bb46','#f26984','#ffd8ba'][j%4])
     }
   }
   const focus=landmarks[city-1],[cx,cy]=loc(focus.pos)
   ellipse(c,cx,cy,u*focus.size,v*1.53,'#61353ad9','#ffc975')
   if(city===1){
     c.save();c.translate(cx,cy);c.scale(u,u)
     c.fillStyle='#793b27';c.fillRect(-1.62,-3.64,.26,3.8);c.fillRect(1.36,-3.64,.26,3.8)
     c.fillStyle='#bd6a3d';c.fillRect(-1.95,-3.85,3.9,.47)
     c.translate(0,-3.4);c.rotate(this.calm?0:.14*sin(t*2))
     ellipse(c,0,2.04,.35,.34,'#a75b18','#ffdb70')
     c.fillStyle='#f3a026';c.beginPath();c.moveTo(-1.24,1.87);c.quadraticCurveTo(-.9,1.62,-.83,.73)
     c.bezierCurveTo(-.76,-.22,.76,-.22,.83,.73);c.quadraticCurveTo(.9,1.62,1.24,1.87);c.fill()
     ellipse(c,0,1.88,1.28,.16,'#7e3917','#ffda72')
     ellipse(c,-.44,.9,.15,.44,'#fff5ae');c.restore()
   }else if(city===2){
     for(let j=0;j<3;j++)ellipse(c,cx,cy-u*j*.87,u*(3.1-.86*j),u*(.98-.25*j),'#3bbceb','#fff2db',4)
   }else{
     for(let j=-3;j<=3;j++){c.fillStyle=j%2?'#944b3a':'#ba7246';c.fillRect(cx+u*(j*1.2-.6),cy-1.6*v,u*1.18,v*3.2)}
   }
   if(city!==3||s.level!==5)tag(c,cx,cy+v*.56,focus.label)
   const [gx,gy]=loc([-3.6,16.4])
   if(!s.quest.done)tile(c,this.people,[0,8,9][city-1],4,3,gx,gy-u*1.58,u*3.37)
   for(const [k,p] of designFor(s).spots.entries()){
     const [x,y]=loc(p.pos),col=pointColor(p)
     if(y<0||x< -110||y< -95||x>W+110||y>H+6*u)continue
     const shopkeeper=p.kind==='shop',person=shopkeeper||p.kind==='visitor'||p.kind==='band'
     if(shopkeeper)shop(c,x,y,u,col)
     if(person){
       const id=shopkeeper?[2,4,3,1][p.item]:p.kind==='band'?[9,10,11][p.index]:[5,6,7,8,11,4][k%6]
       const h=shopkeeper?u*3:u*3.27
       ellipse(c,x,y,u*.84,u*.23,'#301e3e70')
       const hop=this.calm?0:.085*u*max(0,sin(2.4*t+k*3))**6
       tile(c,this.people,id,4,3,x,y-h*.46-hop,h)
       if(p.kind==='visitor'){
         ellipse(c,x+u*.61,y-u*1.11,u*.59,u*.59,pigments[p.color],'#fff9ec')
         tag(c,x+u*.61,y-u*1.11,symbol(p),col,max(13,u*.7))
       }
     }else{
       ellipse(c,x,y,1.21*u,.62*u,'#171444aa',col)
       ellipse(c,x,y-u*1.05,u*.78,u*.82,'#12183b',col)
       tag(c,x,y-u*1.05,symbol(p),col,max(15,u*.88))
     }
     if(s.quest.done||tour)continue
     const done=s.quest.basket.includes(k)||s.quest.found.includes(p.index??k)&&p.kind!=='shop'
     const label=shopkeeper?s.level===2?shopLabel(p):goods[p.item]:p.kind==='visitor'?p.label:p.name
     tag(c,x,Math.max(18,y-u*(shopkeeper?4.23:person?3.58:2.34)),(done?'✓ ':'')+label,done?'#65ffbd':shopkeeper?'#ffe397':'#fff')
   }
 }
 hero(c,s,j,x,y,h,controlled,now,walking,wx,wy){
   const a=s.action,step=this.steps[j],moving=walking&&step.last
   const dx=moving?wx-step.last[0]:0,dy=moving?wy-step.last[1]:0
   const dist=hypot(dx,dy),run=dist>.036&&dist<h*.74
   step.last=[wx,wy]
   if(run){step.cycle+=dist/(h*172/300);if(abs(dx)>.08)step.flip=dx<0}
   const active=a?.actor===j,hit=a?shotTime(a,now).hit:0
   const damaged=a?.actor===FOE&&a.applied&&s.events.at(-1)?.harm?.[j]
   const recoil=damaged?sin(PI*clamp(hit/.42)):0
   const attack=active?shotTime(a,now):null
   const pose=active?attack.charge<.88?3:4:run?1:0
   const low=!walking&&critical(s,j)
   const color=low?'#ff5943':heroes[j].color
   if(controlled||!walking)ellipse(c,x,y,h*.32,h*.095,color+'3a',controlled?'#ffe493':color,controlled?2.6:1.6)
   c.save();c.translate(x,y)
   if(!this.calm){
    c.rotate(recoil*.29+(low&&!active?-.13:0))
    if(active)c.translate((j===2?-1:1)*h*.13*sin(PI*attack.release),-h*.11*sin(PI*attack.release))
   }
   if(s.angel&&j===0&&ready(this.angel)){
     if(walking&&step.flip)c.scale(-1,1)
     const frame=active?(pose===3?1:2):run?[3,4,5,4][Math.floor(step.cycle*8)%4]:low?7:0
     const hover=this.calm?0:.033*sin(now*.004)
     tile(c,this.angel,frame,3,3,0,-h*(.56+hover-.11*recoil),h*1.18)
   }else if(j===3&&ready(this.noronha)){
     if(walking&&step.flip)c.scale(-1,1)
     const frame=active?(pose===3?1:2):run?[3,4,5,4][Math.floor(step.cycle*8)%4]:low?7:0
     tile(c,this.noronha,frame,3,3,0,-h*(.52-.11*recoil),h*1.14)
   }else adventurer(c,this.party,j,0,h*recoil*.11,h,pose,walking?step.flip:j===2,step.cycle)
   c.restore()
   if(controlled&&walking)tag(c,x,y-h-10,'▼',color,12)
 }
 creature(c,s,x,y,r,t,now){
   const n=modelOf(s),a=s.action,form=transforming(s),cast=a?.actor===FOE&&!form
   const hit=a?shotTime(a,now).hit:0,down=form?collapse(hit):0
   const hurt=a&&a.actor!==FOE&&hit>=0&&hit<.33
   const flap=[0,1,2,1][Math.floor(t*6)%4]
   const frame=down>.68?5:down>.1||hurt?4:cast&&hit>-.63?3:flap
   const height=r*(s.awakened?1.15:1)
   ellipse(c,x,y+r*.42,r*.34,r*.072,'#2114326e')
   c.save();c.translate(x,y+down*r*.26+(this.calm?0:r*.026*sin(t*3)))
   if(!this.calm)c.rotate((n===1?0:-1.02*down)+(hurt?.1*sin(hit*PI/.33):0))
   if(s.awakened){
     c.shadowColor=formOf(s).color;c.shadowBlur=17
     ellipse(c,0,0,r*.51,r*.51,'#2418582c',formOf(s).color,2.5)
     if(n!==1)c.filter='hue-rotate(95deg) saturate(1.3)'
   }
   if(n===1)tile(c,this.bird,s.awakened?6+flap:frame,3,3,0,0,height)
   else tile(c,this.foes,n-2,3,3,0,0,height)
   c.restore()
   if(form)spell(c,{origin:[x,y+r*.4],targets:[[x,y]],actor:0,key:4,hue:formOf(s).color,time:hit,flight:1.18,unit:r*.52})
 }
 cast(c,s,now,loc,unit){
   const a=s.action,foe=a.actor===FOE,team=activeIds(s)
   const heroPoint=i=>{const [x,y]=loc(a.target[i]);return [x,y-unit*.56]}
   const boss=loc([0,-6.76])
   const targets=foe?(a.recipients||team.filter(i=>!a.echo||s.used[i]!==null)).map(heroPoint):[boss,...(a.minions||[]).map(i=>loc([i?5.1:-5.1,-4.43]))]
   const origin=foe?boss:heroPoint(a.actor)
   const {hit}=shotTime(a,now)
   spell(c,{origin,targets,actor:a.actor,key:a.key,hue:castColor(a),time:hit,flight:(a.impact-a.start-a.wind)/1000,unit,rapid:a.rapid,echo:a.echo})
   if(a.actor===0&&[1,2,3].includes(a.key)&&hit>=-.1&&hit<.52){
    for(const i of team){
     const [x,y]=heroPoint(i),r=unit*(.25+.35*clamp((hit+.1)*4))
     ellipse(c,x,y,r,r,'#65ffc83d',castColor(a),3)
     tag(c,x,y,a.key===2?'◆':'+','#8effde',20)
    }
   }
 }
}
