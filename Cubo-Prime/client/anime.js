// Feet are constrained to the ground for half a stride. Both joint angles
// follow the ankle, including when the player slows down or turns.
const {sin,cos,PI,hypot,max,min}=Math,turn=2*PI
const ink='#28172b',gold='#ffc751',light='#fff4bc'
const palette=[['#2956d2','#151951','#7fcfff'],['#107351','#062b31','#6effcf'],['#d62432','#6c0e28','#ffaf47']]
function line(c,x,y,u,v,col,w){
 c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
function disc(c,x,y,w,h,col){
 c.beginPath();c.ellipse(x,y,w,h,0,0,turn);c.fillStyle=col;c.fill()
}
function shape(c,points,col,edge=ink,l=3){
 c.beginPath();for(const p of points)c.lineTo(...p)
 c.closePath();c.fillStyle=col;c.fill()
 if(edge){c.strokeStyle=edge;c.lineWidth=l;c.stroke()}
}
function joint(c,x,y,a,b,col,thick){
 line(c,x,y,a,b,ink,thick+6);line(c,x,y,a,b,col,thick)
 line(c,x+4,y,a+5,b,gold,thick*.24);line(c,x+6,y,a+6,b,light,2)
}
function leg(c,x,y,phase,col,atlas,i){
 const u=phase%1,planted=u<.5,f=planted?2*u:(u-.5)*2
 const ax=x+(planted?1-2*f:-cos(PI*f))*43,ay=-17-(planted?0:sin(PI*f)*(26+8*cos(PI*f)))
 const dx=ax-x,dy=ay-y,d=max(1,hypot(dx,dy)),knee=Math.sqrt(max(0,49*49-d*d/4))
 const kx=x+.5*dx+knee*dy/d,ky=y+.5*dy-knee*dx/d
 joint(c,x,y,kx,ky,'#352743',29)
 joint(c,kx,ky,ax,ay,col,24)
 c.save();c.translate(kx,ky);c.rotate(-Math.atan2(ax-kx,ay-ky))
 c.drawImage(atlas,[182,179,175][i],[244,566,898][i],32,34,-16,-5,32,38);c.restore()
 disc(c,kx,ky,17,17,ink);disc(c,kx,ky,14,14,gold)
 shape(c,[[kx,ky-11],[kx+10,ky],[kx,ky+10],[kx-9,ky]],col,light,2)
 c.save();c.translate(ax,ay)
 if(!planted)c.rotate(sin(PI*f)*(.54+.59*cos(PI*f)))
 shape(c,[[-14,-9],[7,-12],[23,1],[31,9],[30,16],[-16,16]],'#613326')
 shape(c,[[7,3],[21,0],[31,8],[31,12],[6,11]],gold)
 line(c,15,4,24,5,light,3)
 c.drawImage(atlas,[184,177,175][i],[276,598,924][i],[50,55,50][i],31,-17,-12,49,30);c.restore()
}
function arm(c,x,y,swing,col){
 const ex=x+sin(swing)*42,ey=y+cos(swing)*42
 const ax=ex+sin(swing+.82)*35,ay=ey+cos(swing+.82)*35
 joint(c,x,y,ex,ey,col,28);joint(c,ex,ey,ax,ay,'#4b2d2a',25)
 disc(c,ax,ay,17,16,ink);disc(c,ax+1,ay,13,12,'#693d31')
 for(let j=-1;j<=1;j++)line(c,ax+6,ay+j*6,ax+11,ay+j*6-2,gold,3)
 shape(c,[[x-31,y+8],[x-24,y-16],[x-6,y-24],[x+16,y-18],[x+25,y+3],[x+4,y+11]],gold)
 shape(c,[[x-26,y+1],[x-15,y-14],[x,y-18],[x+19,y-2]],col,null)
 line(c,x-17,y-14,x-3,y-19,light,4)
}
const heads=[[425,3,159,141,[[1,99],[3,49],[31,12],[102,1],[151,14],[158,66],[142,109],[109,141],[58,122],[25,111]]],
 [423,326,138,132,[[6,50],[35,15],[94,1],[131,26],[133,82],[114,130],[77,125],[34,99]]],
 [388,652,162,145,[[1,73],[15,24],[83,0],[147,13],[162,61],[129,133],[110,143],[50,124],[10,109]]]]
export function stride(c,atlas,i,x,y,h,flip,cycles){
 const [col,shadow,trim]=palette[i],phase=cycles%1,a=turn*phase,hip=-103+5*cos(2*a-.8)
 c.save();c.translate(x,y);c.scale((flip?-1:1)*h/300,h/300)
 c.lineJoin='round';c.lineCap='round'
 const cape=[[-34,hip-61],[-8,hip-42]]
 for(let j=0;j<=16;j++){
  const t=j/16
  cape.push([-25-119*t,hip-42+102*t+14*t*sin(a*2-t*6)+5*sin(4*t)])
 }
 for(let j=16;j>=0;j--){
  const t=j/16
  cape.push([-25-138*t,hip-68+58*t+13*t*sin(a*2-t*6)+9*sin(4*t)])
 }
 shape(c,cape,shadow)
 const hem=cape.slice(19)
 for(let j=1;j<hem.length;j++){
  const [x1,y1]=hem[j-1],[x2,y2]=hem[j]
  line(c,x1,y1,x2,y2,gold,7);line(c,x1,y1,x2,y2,light,2)
  line(c,x1,y1+7,x2,y2+7,col,5)
 }
 arm(c,16,hip-45,-.31-.86*cos(a),shadow)
 leg(c,10,hip,phase+.5,shadow,atlas,i)
 leg(c,-11,hip,phase,col,atlas,i)
 shape(c,[[-43,hip+11],[-28,hip-57],[7,hip-75],[42,hip-56],[36,hip-10],[44,hip+10],[7,hip+5],[-6,hip+22]],col)
 shape(c,[[-38,hip-22],[34,hip-13],[35,hip-3],[-38,hip-10]],gold)
 shape(c,[[-25,hip-60],[21,hip-43],[41,hip-53],[20,hip-27]],gold)
 shape(c,[[24,hip-46],[34,hip-37],[22,hip-26],[13,hip-38]],trim)
 line(c,-38,hip+7,-8,hip+17,gold,5)
 c.save();c.translate(1,hip);c.rotate(.085)
 const torso=[[157,137,61,102],[145,443,71,110],[149,784,61,110]][i]
 c.drawImage(atlas,...torso,-26,-74,63,99);c.restore()
 const swing=-.32+.94*cos(a)
 arm(c,-20,hip-48,-.32+.94*cos(a),col)
 c.save();c.translate(-20,hip-48);c.rotate(-swing*.47)
 const pauldron=[[110,130,64,47],[93,441,62,53],[110,783,53,49]][i]
 c.drawImage(atlas,...pauldron,-32,-25,64,48);c.restore()
 const [sx,sy,sw,sh,path]=heads[i]
 c.translate(13,hip-62+2*sin(a*2));c.rotate(.027*sin(2*a+.7))
 c.translate(-sw*.5,-sh+5);c.beginPath();for(const p of path)c.lineTo(...p)
 c.closePath();c.clip();c.drawImage(atlas,sx,sy,sw,sh,0,0,sw,sh)
 c.restore()
}
const frames=[[28,158,330,492,684,900],[12,155,323,503,676,898],[17,155,323,490,670,891]]
export function adventurer(c,atlas,i,x,y,h,pose=0,flip=false,cycle=0){
 if(!atlas.width)return
 c.save();c.translate(x,y)
 disc(c,0,0,h*.265,h*.068,'#25143759')
 if(pose===1)stride(c,atlas,i,0,0,h,flip,cycle)
 else{
   const row=frames[i],sx=row[pose]*atlas.width/900,w=(row[pose+1]-row[pose])*atlas.width/900
   const height=atlas.height/3,dx=pose===4?-.087:0
   c.scale(flip?-1:1,1)
   c.drawImage(atlas,sx,height*i,w,height,h*(dx-w/height*.5),-h*.982,h*w/height,h*1.055)
 }
 c.restore()
}
export function tile(c,image,index,cols,rows,x,y,size){
 if(!image.width)return
 const w=image.width/cols,h=image.height/rows
 c.drawImage(image,(index%cols)*w,Math.floor(index/cols)*h,w,h,x-size*w/(2*h),y-size/2,size*w/h,size)
}
