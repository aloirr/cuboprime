// The ring is a visual guide. Full speed needs only a short thumb movement.
export function direction(x,z,diameter){
 const radius=Math.hypot(x,z)
 const dead=Math.min(7,diameter*.039)
 if(radius<=dead)return [0,0]
 const reach=Math.min(43,diameter*.246)
 const d=Math.min(1,(radius-dead)/(reach-dead))
 const speed=d*(.54+1.46*d-d*d)
 const absoluteX=Math.abs(x),absoluteZ=Math.abs(z)
 // Magnetize the four main headings and soften the transition out of the straight line.
 const small=Math.min(absoluteX,absoluteZ),large=Math.max(absoluteX,absoluteZ)
 const mix=Math.min(1,Math.max(0,(small/large-.162)/.234))
 if(absoluteX<absoluteZ)x*=mix
 else z*=mix
 if(!x||!z)return [Math.sign(x)*speed||0,Math.sign(z)*speed||0]
 const scale=speed/Math.hypot(x,z)
 return [x*scale||0,z*scale||0]
}

export function joystick(pad,stage,preferences,begin,walkTo){
 const knob=pad.querySelector('#knob')
 let pointer=null
 let vector=[0,0]
 function configure(){
   pad.classList.toggle('extra',preferences.large)
 }
 configure()
 function release(){
    const prev=pointer
    pointer=null;vector=[0,0]
    if(!prev)return
    if(pad.hasPointerCapture(prev.id))pad.releasePointerCapture(prev.id)
    pad.classList.remove('rolling','tilted')
    knob.style.transform='';pad.style.transform=''
 }
 function update(e){
   const {cx,cy,size}=pointer
   const dx=e.clientX-cx,dz=e.clientY-cy
   if(Math.hypot(dx,dz)>size*.04)pointer.drag=true
   vector=direction(dx,dz,size)
   const [x,z]=vector,r=size*.234
   knob.style.transform='translate3d('+x*r+'px,'+z*r+'px,0)'
   pad.classList.toggle('tilted',!!(x||z))
   if(x||z)pad.style.setProperty('--direction',Math.atan2(z,x)*180/Math.PI+90+'deg')
 }
 stage.addEventListener('pointerdown',e=>{
   if(pointer||pad.hidden||e.button!==0)return
   const onPad=pad.contains(e.target)
   if(!onPad&&e.target.id!=='play')return
   if(!begin())return
   const x=e.clientX,y=e.clientY
   const bounds=pad.getBoundingClientRect(),size=bounds.width,r=size/2
   const baseX=bounds.left+r,baseY=bounds.top+r
   const touch=e.pointerType==='touch'||e.pointerType==='pen'
   const width=stage.clientWidth,height=stage.clientHeight
   // The lower left accepts a new thumb origin. A short tap outside the control still selects ground.
   const flexible=touch&&!preferences.fixed
   const expand=flexible&&x<=Math.min(.478*width,bounds.right+size*.78)&&y>=Math.max(.464*height,bounds.top-size*.53)
   if(!onPad&&!expand){walkTo(x,y);return}
   e.preventDefault()
   const floating=flexible&&(!onPad||Math.hypot(x-baseX,y-baseY)<size*.223)
   const cx=floating?x:baseX,cy=floating?y:baseY
   pointer={id:e.pointerId,cx,cy,size,started:e.timeStamp,drag:false,canTap:!onPad}
   if(floating){
     // The input origin remains exactly at the finger even when the ring meets a screen edge.
     const left=Math.max(r*.66,Math.min(width*.48-r*.68,cx))
     const top=Math.max(height*.464+r*.27,Math.min(height-r*.61,cy))
     pad.style.transform='translate3d('+(left-baseX)+'px,'+(top-baseY)+'px,0)'
   }
   try{pad.setPointerCapture(e.pointerId)}catch{}
   pad.classList.add('rolling')
   update(e)
 })
 stage.addEventListener('pointermove',e=>{
   if(pointer?.id!==e.pointerId)return
   if(e.pointerType==='mouse'&&!e.buttons){release();return}
   update(e)
 })
 function end(e){
   if(pointer?.id!==e.pointerId||e.type==='lostpointercapture'&&e.target!==pad)return
   const tap=e.type==='pointerup'&&pointer.canTap&&!pointer.drag&&e.timeStamp-pointer.started<280&&Math.hypot(e.clientX-pointer.cx,e.clientY-pointer.cy)<7
   release()
   if(tap)walkTo(e.clientX,e.clientY)
 }
 for(const name of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(name,end)
 window.addEventListener('resize',release)
 window.addEventListener('orientationchange',release)
 return {get vector(){return vector},release,configure}
}
