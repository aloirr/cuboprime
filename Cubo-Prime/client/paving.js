import {T,tau,canvasTex} from './shape.js'
function flagstone(c,x,y,w,h,colors,r,marble){
 c.beginPath()
 const l=1.7
 c.moveTo(x+l+r(4),y+l)
 c.lineTo(x+w-6-r(3),y+l+r(3))
 c.lineTo(x+w-l,y+5+r(5));c.lineTo(x+w-l,y+h-5)
 c.lineTo(x+w-9,y+h-l);c.lineTo(x+l+4,y+h-l)
 c.lineTo(x+l,y+h-r(4)-5);c.lineTo(x+l,y+l+5);c.closePath()
 c.fillStyle=colors[r(colors.length)];c.fill()
 const g=c.createLinearGradient(x,y,x+h*.38,y+h)
 g.addColorStop(0,'#ffffff63');g.addColorStop(.045,'#ffdbbd26')
 g.addColorStop(.83,'#5530800c');g.addColorStop(1,'#5122573d')
 c.fillStyle=g;c.fill()
 c.lineWidth=1.4;c.strokeStyle=marble?'#bca4f54d':'#ffe4c39e';c.stroke()
 c.beginPath();c.moveTo(x+l+1,y+h-7);c.lineTo(x+l+1,y+l+5);c.lineTo(x+7,y+l+1);c.lineTo(x+w-7,y+l+1)
 c.strokeStyle=marble?'#ddbaff3b':'#fffac285';c.lineWidth=2;c.stroke()
}
function streak(c,x,y,d,w,r){
 c.beginPath();c.moveTo(x,y)
 for(let i=0;i<28;i++){
  x+=d*(.4+r(37)*.053);y+=r(50)*.44-9
  c.lineTo(x,y)
 }
 c.lineWidth=w;c.stroke()
}
export function tileTexture(n,cols,r){
 const dark=n>=7,sea=n===3||n===4,sky=n===5||n===6
 const tex=canvasTex((c,w)=>{
  const pal=dark?[cols[1],cols[2],'#292249','#2b2652','#342a57','#393164','#191d46']:sea?['#935133','#965132','#c37446','#ad6238','#99593c','#b66538']:sky?['#e4d7e7','#ecdfd1','#e1d7ce','#e2d3ce','#ecdee9','#e4d6cc','#c3c4e1']:['#cb9474','#d8a986','#dda98f','#e3b28c','#c4866e','#dea686','#ecbe9e','#dabc9d','#e9b590']
  c.fillStyle=dark?'#0b0a29':sea?'#52253a':sky?'#86718d':'#86533a';c.fillRect(0,0,w,w)
  const rows=dark||sky?6:sea?15:10,h=w/rows
  for(let j=0;j<rows;j++){
   const y=j*h
   let x=(j%2===1?-.59:0)*(sea?400:170)
   while(x<w){
     let width=dark||sky?w/6:sea?500+r(150):117+r(126)
     flagstone(c,x,y,width,h,pal,r,dark)
     if(sea){
      for(let i=0;i<12;i++){
       c.strokeStyle=i%2?'#1c0f2731':'#f2bb813d'
       c.beginPath();c.moveTo(x,y+5*i)
       c.bezierCurveTo(x+140,y+i*5+r(23)-5,x+280,y+i*5-r(15),x+width,y+i*5+r(12)-6)
       c.lineWidth=r(3)+.8;c.stroke()
      }
      for(let i of [11,width-11])for(let k of [11,h-11]){
       c.fillStyle='#402038';c.beginPath();c.arc(x+i,y+k,3,0,tau);c.fill()
       c.fillStyle='#d19a69';c.beginPath();c.arc(x+i-.5,y+k-1,2,0,tau);c.fill()
      }
     }
     x+=width
   }
  }
  if(!sea)for(let j=0;j<(dark?320:190);j++){
    c.strokeStyle=j%3?'#29264c18':'#ffffea35'
    streak(c,r(w),r(w),r(10)-3,r(14)*.22,r)
  }
  const grain=c.getImageData(0,0,w,w),data=grain.data
  for(let j=0;j<data.length;j+=4){
   const val=(r(100)-49.5)*(dark?.106:sea?.26:.32)
   data[j]+=val;data[j+1]+=val;data[j+2]+=val
  }
  c.putImageData(grain,0,0)
  for(let j=0;j<580;j++){
    c.fillStyle=j%3?'#ffdfbb14':'#30124614'
    c.beginPath();c.ellipse(r(w),r(w),r(54)+4,r(12)+2,r(34)/27,0,tau);c.fill()
  }
 },1024)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(1.94,3.72);tex.anisotropy=8;tex.userData.disposable=true
 return tex
}
