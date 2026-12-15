import timeline from './timing.json'
import {rng} from '../src/questions.js'

const {sin,cos,PI}=Math, tau=2*PI
export const runtime=timeline.duration
const scenes=timeline.cues.reduce((list,cue,i)=>{
  const prev=list.at(-1)
  if(!prev||prev.shot!==cue.shot){
    const start=i?(timeline.cues[i-1].end+cue.at)/2:0
    if(prev)prev.stop=start
    list.push({shot:cue.shot,start,stop:runtime})
  }
  return list
},[])
const frames={ilhas:[0,0],umbra:[0,1],familia:[0,2],viagem:[0,3],samuel:[1,0],gustavo:[1,1],alexandre:[1,2],feira:[1,3]}
const names={samuel:['Samuel','ARQUEIRO MÁGICO','#ffc376'],gustavo:['Gustavo','PALADINO','#8be3ff'],alexandre:['Alexandre','BERSERKER','#7affce'],umbra:['Umbra','IMPERADOR DO ECLIPSE','#ffc1d8'],feira:['Aurélia','A FEIRA','#ffe78f']}
const unit=x=>Math.max(0,Math.min(x,1))
const ease=x=>unit(x)**2*(3-2*unit(x))
const rand=rng(909)
const stars=Array.from({length:617},()=>[rand(1000)*.002-1,rand(1000)*.002-1,rand(1000)*.001,.1+rand(72)*.01])
const paint=(c,color)=>c.fillStyle=color
function flare(c,x,y,r,color,peak=1){
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=peak
 const f=c.createRadialGradient(x,y,0,x,y,r)
 for(const [s,v] of [[0,'ff'],[.033,'ae'],[.145,'75'],[.4,'32'],[1,'00']])f.addColorStop(s,color+v)
 paint(c,f);c.fillRect(x-r,y-r,2*r,2*r);c.restore()
}
function stripe(c,x,y,w,h,col){
 const g=c.createLinearGradient(x-w*.5,y,x+w*.5,y)
 g.addColorStop(0,col+'00');g.addColorStop(.5,col);g.addColorStop(1,col+'00')
 c.fillStyle=g;c.fillRect(x-w*.5,y,w,h)
}
function dot(c,x,y,r){
 c.beginPath();c.arc(x,y,r,0,tau);c.fill()
}
function sky(c,w,h,t){
 paint(c,'#04071b');c.fillRect(0,0,w,h)
 flare(c,w*.234,h*.4,w*.61,'#33429c',.41)
 flare(c,w*.776,h*.33,w*.48,'#762199',.339)
 flare(c,w*.295,h*.781,w*.55,'#2866d7',.352)
 for(const [a,b,d,bri] of stars){
   const depth=.05+((d+1-t*.038%1)%1),x=(a*.57/depth+.5)*w,y=(b*.603/depth+.4)*h
   if(x<0||x>w||y<0||y>h)continue
   const r=Math.max(.45,.00195*Math.min(w,h)*bri/depth)
   c.globalAlpha=(.64+.36*sin(t*1.12+20*b))*(1-depth*.2)
   paint(c,bri>.58?'#fff8df':'#aad8ff')
   dot(c,x,y,r)
   if(r>1.92){stripe(c,x,y,19*r,.7,'#dcefff');flare(c,x,y,8*r,'#3c8aff',.55)}
 }
 c.globalAlpha=1
}
function subtitle(c,w,h,text,small){
 c.save()
 const fs=Math.round(Math.min(w*(small?.052:.034),h*(small?.034:.047)))
 const pad=small?.862:.758
 c.font='780 '+fs+'px Body,sans-serif';c.textAlign='center';c.textBaseline='middle'
 let parts=[],p=''
 for(const word of text.split(' ')){
   if(p&&c.measureText(p+' '+word).width>w*pad){parts.push(p);p=''}
   p+=p?' '+word:word
 }
 parts.push(p)
 const base=h*(small?.789:.856),step=fs*1.255
 c.shadowColor='#020312';c.shadowBlur=fs*.31;c.lineWidth=fs*.134;c.lineJoin='round'
 for(let k=0;k<parts.length;k++){
  const y=base+(k-(parts.length-1)*.5)*step
  c.strokeStyle='#070821b0';c.strokeText(parts[k],w*.5,y)
  paint(c,'#fff6e4');c.fillText(parts[k],w*.5,y)
 }
 c.restore()
}
function avatar(c,w,h,title,small){
 const [hero,job,col]=title
 const fs=Math.min(w*(small?.082:.048),h*(small?.045:.073)),y=h*(small?.631:.674),x=small?w/2:w*.069
 c.save()
 c.textAlign=small?'center':'left'
 c.font='900 '+fs+'px Name,sans-serif';c.shadowColor='#040817';c.shadowBlur=10
 paint(c,'#fffbe9');c.fillText(hero,x,y)
 const length=Math.max(c.measureText(hero).width,fs*3.5)
 c.font='920 '+Math.round(fs*.376)+'px Body,sans-serif'
 paint(c,col);c.fillText(job,x,y+fs*.544)
 if(!small)stripe(c,x+.5*length,y-fs*1.054,length*1.65,1.53,col)
 c.restore()
}
// Project a turning, faceted seal and three elliptical orbits into the title shot.
function seal(c,x,y,r,t){
 const a=t*.55,b=.621+.107*cos(.88*t),ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b)
 const project=(u,v,z)=>{
  const xx=u*ca+z*sa,zz=z*ca-u*sa
  const depth=v*sb+zz*cb
  const scale=r*4.47/(6.8+depth)
  return [x+xx*scale,y+(v*cb-zz*sb)*scale,depth]
 }
 flare(c,x,y,3.8*r,'#288dff',.48)
 const pts=Array.from({length:8},(_,i)=>project(i&1?1:-1,i&2?1:-1,i&4?1:-1))
 const faces=[[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]]
 const z=f=>f.reduce((v,i)=>v+pts[i][2],0)
 for(const f of faces.sort((p,q)=>z(q)-z(p))){
  c.beginPath();for(const i of f)c.lineTo(pts[i][0],pts[i][1]);c.closePath()
  const hue=c.createLinearGradient(x-r,y-r,x+r,y+r)
  hue.addColorStop(0,'#4fdfff85');hue.addColorStop(.55,'#1754b9bd');hue.addColorStop(1,'#6243dbb8')
  paint(c,hue);c.fill();c.lineWidth=r*.033;c.strokeStyle='#fff2a6';c.stroke()
 }
 flare(c,x,y,r,'#76f8ff',.75)
 for(let k=0;k<3;k++){
  const u=t*1.76+k*2.092
  c.save();c.translate(x,y);c.rotate((k-1)*.9+.26*t)
  const col=['#97cbff','#acffe0','#ffb35f'][k]
  c.strokeStyle=col+'aa';c.lineWidth=r*.012;c.beginPath();c.ellipse(0,0,1.7*r,.54*r,0,0,tau);c.stroke()
  const x1=1.7*r*cos(u),y1=.54*r*sin(u)
  paint(c,col);dot(c,x1,y1,r*.052);flare(c,x1,y1,r*.484,col,.841);c.restore()
 }
}
function opening(c,w,h,t,small){
 const x=w*.5,y=h*(small?.211:.218),r=Math.min(w*.121,h*.102)
 seal(c,x,y,r*(.34+.66*ease(t+.17)),t)
 const fs=Math.min(w*.105,h*.102)
 c.save();c.textAlign='center';c.textBaseline='middle'
 const fy=h*(small?.369:.415)
 c.font='1000 italic '+fs+'px Logo,Name,sans-serif'
 c.shadowColor='#1c62a6';c.shadowBlur=fs*.51
 const title=c.createLinearGradient(0,fy-fs*.51,0,fy+fs*.62)
 title.addColorStop(0,'#fffdf1');title.addColorStop(.55,'#fff2aa');title.addColorStop(1,'#db7b1d')
 paint(c,title)
 c.globalAlpha=ease(t*1.184+.26);c.fillText('CUBO PRIME',x,fy)
 stripe(c,x,fy+fs*.57,fs*6.554,Math.max(1,fs*.022),'#fed681')
 c.shadowBlur=0
 c.font='800 '+fs*.289+'px Name,sans-serif';paint(c,'#ffecb1');c.fillText('O  D É C I M O  T E R C E I R O  T O Q U E',x,fy+fs*.964)
 c.restore()
 // Each line travels away on the same perspective plane. The spoken line stays at the front.
 const lines=['Nas ilhas do alto,','o sol não nascia sozinho.','Toda manhã, três cidades','acordavam ao som de um sino.']
 const base=small?.829:.857
 for(let j=0;j<lines.length;j++){
  const age=(t-1.18)-j*1.386
  const z=1+age*.132,scale=1/Math.max(.7,z)
  const y=h*(base-.547*(1-scale))
  const alpha=ease((.991-y/h)*7.03)*ease((y/h-(small?.486:.548))*8)
  if(alpha<=0||t<1)continue
  c.save();c.globalAlpha=alpha*ease((t-1)*1.39)
  c.translate(x,y);c.scale(scale,scale*(.35+.436*scale))
  c.textAlign='center';c.textBaseline='middle'
  c.font='880 '+Math.min(w*.07,h*.064)+'px Body,sans-serif'
  const color=t<4.448?j<2:j>=2
  c.shadowColor='#974418';c.shadowBlur=8;paint(c,color?'#ffe89c':'#e4b25f')
  c.fillText(lines[j],0,0,w*.852);c.restore()
 }
}
function eclipse(c,w,h,t){
 const r=Math.min(w*.232,h*.231),x=w*.5,y=h*.43
 flare(c,x,y,r*2.91,'#ff8a15',.869)
 for(let n=0;n<100;n++){
   c.save();c.translate(x,y);c.rotate(n*2.413+t*.033)
   const L=r*(.039+.191*(1+sin(t*2.3+n)))
   paint(c,'#ff764557');c.beginPath();c.moveTo(r*.955,-2);c.lineTo(r+L,0);c.lineTo(r*.955,3);c.fill();c.restore()
 }
 paint(c,'#fff5b3');dot(c,x,y,r)
 c.save();c.clip()
 paint(c,'#070520');dot(c,x-2.125*r*(1-ease((t+.5)/2.93)),y,r*.975)
 c.restore()
 for(let k=0;k<13;k++){
   const a=t*.15+k*tau/13
   c.save();c.translate(x+r*1.219*sin(a),y-r*1.219*cos(a));c.rotate(a+PI*.25)
   paint(c,k<t*5?'#fff5bb':'#6e439b');c.fillRect(-r*.041,-r*.041,.082*r,.082*r);c.restore()
 }
 c.save();c.globalAlpha=ease((t-1.684)*1.242);c.textAlign='center';c.textBaseline='middle';c.font='820 '+r*.52+'px Name,serif';paint(c,'#ffe797');c.fillText('XIII',x,y);c.restore()
}
function tableau(c,w,h,img,cell,small){
 const width=img.naturalWidth/2,height=img.naturalHeight/2
 const ratio=width/height,wide=w/h>ratio
 let sw=width-7,sh=height-7
 if(!small)sw=Math.min(sw,sh*Math.max(1.47,w/h))
 const dx=0,W=w,H=Math.min(W*sh/sw,h*(small?.482:1)),Y=small?h*.373-H*.5:0
 const cropH=wide?sw*h/w:sh
 c.drawImage(img,width*(cell%2)+(width-sw)*.5,height*(cell>1?1:0)+(height-cropH)*.32,sw,cropH,dx,Y,W,H)
 const shadow=c.createLinearGradient(0,Y,0,H+Y)
 shadow.addColorStop(0,small?'#02041cbe':'#03072256');shadow.addColorStop(.184,'#080e2600')
 shadow.addColorStop(.585,'#06062000');shadow.addColorStop(.849,small?'#080f2306':'#050918b8')
 shadow.addColorStop(1,small?'#09091b6b':'#020417ee')
 paint(c,shadow);c.fillRect(0,Y,W,H)
 if(small){
   stripe(c,w*.5,Y,w*1.251,1.51,'#f1c576')
   stripe(c,w*.5,Y+H,w*1.251,1.51,'#ffda90')
 }
 return [Y,H]
}
export function drawFilm(c,images,sec){
 const t=Math.max(0,Math.min(sec,runtime-.0001)),{width:w,height:h}=c.canvas
 const scene=scenes.find(sc=>t>=sc.start&&t<sc.stop),{shot,start,stop}=scene
 const small=w/h<1.11,elapsed=t-start
 const cue=timeline.cues.find(row=>t>=row.at-.195&&t<row.end+.228)
 c.save()
 if(small||shot==='ceu'||shot==='eclipse'||!images[frames[shot]?.[0]]?.naturalWidth)sky(c,w,h,t)
 if(shot==='ceu')opening(c,w,h,t,small)
 else if(shot==='eclipse')eclipse(c,w,h,elapsed)
 else{
   const [plate,cell]=frames[shot],img=images[plate]
   if(img?.naturalWidth){
    const [Y,H]=tableau(c,w,h,img,cell,small)
    // Animated motes, sparks and shafts of light live in front of the untouched paintings.
    const [u,v,tint]=({ilhas:[.46,.431,'#ffd469'],umbra:[.531,.58,'#ff8644'],familia:[.568,.742,'#ffc541'],viagem:[.711,.164,'#ffa137']})[shot]||[.563,.383,'#ffecb9']
    const blink=.29+.115*sin(t*2.46)
    flare(c,u*w,Y+v*H,.297*H,tint,blink)
    for(let j=0;j<83;j++){
      const [cx,cy,depth,b]=stars[j]
      const x=(.5+cx*.562+.037*sin(t*1.16+4*cy))*w
      const y=Y+H*((20+(cy+1)*.5-t*(.042+depth*.056))%1)
      const r=Math.min(w,h)*(.001+.0026*b)
      c.globalAlpha=unit(.44+.55*cos(2.6*t+j*3))*ease((y-Y)*7/H)*ease((Y+H-y)*7/H)
      paint(c,tint);dot(c,x,y,r)
      if(j%5===0)flare(c,x,y,r*6,tint,.58)
    }
    c.globalAlpha=1
   }
   if(names[shot])avatar(c,w,h,names[shot],small)
 }
 if(cue&&shot!=='ceu')subtitle(c,w,h,cue.line,small)
 const fade=1-Math.min(ease((elapsed+(start===0?.16:0))/.267),ease((stop-t)/(stop===runtime?.876:.268)))
 if(fade>0){c.globalAlpha=fade;paint(c,'#040615');c.fillRect(0,0,w,h)}
 c.restore()
 return cue?.line||''
}
