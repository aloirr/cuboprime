import {T,group,S,C,pi,tau,lightmap,ring,disk,batch,sides,gem,taper,polygon,charm} from './shape.js'
import {brush} from './lightbrush.js'
import {costume} from './costume.js'
import {forms,collapse} from '../src/forms.js'

const smooth=T.MathUtils.smoothstep
const ink='#150f2d'
// Keep the original shading and surface detail. Recolour the actual model during
// the flare, so the new skin follows every animated part, even on a reconnection.
function dye(root,color,trim){
 const change={value:0},heat={value:0},flash={value:0}
 root.traverse(o=>{
   const m=o.material
   if(!m?.vertexColors||!o.isMesh)return
   const pass=m.onBeforeCompile,key=m.customProgramCacheKey()
   m.onBeforeCompile=shader=>{
     pass.call(m,shader)
     Object.assign(shader.uniforms,{evolve:change,heat,flash,glaze:{value:color},inlay:{value:trim}})
     shader.fragmentShader='uniform float evolve,heat,flash;uniform vec3 glaze,inlay;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec3 al=diffuseColor.rgb;
       float v=max(al.r,max(al.g,al.b));
       float evoGlint=smoothstep(.52,.72,al.r)*smoothstep(.12,.36,al.g)*smoothstep(.2,.38,al.r-al.b);
       vec3 base=vec3(.009,.004,.027)+glaze*pow(max(.0,v),1.28)*.91;
       base=mix(base,inlay*max(.53,v),evoGlint);
       base=mix(base,vec3(.92,.948,1.),smoothstep(.62,.98,min(min(al.r,al.g),al.b)));
       diffuseColor.rgb=mix(al,base,evolve)*heat+flash*(glaze+vec3(.31));
     `)
   }
   m.customProgramCacheKey=()=>key+'-evolution'
 })
 return (u,dim,fire)=>{change.value=u;heat.value=1-.85*dim;flash.value=fire}
}

// These articulated surfaces are parented to the moving creature. Each pair
// unfolds independently at the instant the second life begins.
function regalia(carrier,anchor,n,form){
 const {color,trim,shape}=form
 const winged=shape==='plumes'||shape==='fins'||shape==='eclipse'
 const titan=['mantle','eclipse'].includes(shape)
 const y=titan?3.66:shape==='crescent'?0:winged?-.49:0
 const root=group(anchor,0,y,-.47)
 const arms=[]
 for(const f of sides){
   const panel=group(root)
   const half=group(panel);half.scale.x=f
   if(winged){
     const dark=shape==='eclipse',fins=shape==='fins'
     for(let j=0;j<(fins?4:7);j++){
       const q=j/(fins?3:6)
       const x=2.49+2.47*S(q*pi*.83)+q*.73,y=dark?3.67-6.13*q:fins?3.39-4.31*q:3.49-5.22*q
       const spine=[.49,-.178-q*.267,-.683],bend=[2.6-.68*q,.29-1.36*q,-1.52],tip=[x,y,-1.27-q*.198]
       taper(half,spine,bend,tip,fins?.501:.393,.007,dark?ink:j%2?trim:color,false,9)
       taper(half,[.59,.045-.34*q,-.32],[bend[0]+.194,bend[1]+.13,-1.259],tip,.107,.004,dark&&j%2?trim:color,true,9)
       if(fins)gem(half,x*.978,y-.177,-1.208,.129,.41,.12,trim).rotation.z=-.39
     }
     if(dark)for(let k=0;k<3;k++){
       const o=group(half,1.55,.287-k*.62,.471);o.rotation.z=.45-.56*k
       polygon(o,[[0,0],[1.63,.799],[3.26,.96],[2.26,.067],[.59,-.346]],.21,ink)
       taper(o,[0,0,.147],[1.22,.94,.17],[3.32,.98,.134],.103,.014,k%2?trim:color,true)
       charm(o,1.607,.324,.12,.279,trim)
     }
   }else if(shape==='crescent'){
     for(let j=0;j<(n===7?3:2);j++){
       const fang=group(half,1.13,.299-j*.48,.544-j*.171)
       fang.rotation.z=-j*.484
       const end=[1.091+.21*j,2.345-j*.21,-.493]
       taper(fang,[0,0,0],[1.98,.624,-.328],end,.334,.012,ink,false,11)
       taper(fang,[.013,.11,.271],[1.746,.755,.011],end,.134,.007,j%2?trim:color,true,11)
       gem(fang,.795,.708,.246,.162,.351,.09,trim).rotation.z=-.84
     }
   }else if(shape==='mantle'||shape==='spires'){
     for(let j=0;j<5;j++){
       const a=j*.343,stone=group(half,1.09+.23*j,(titan?.39:.14)-j*.13,-.407)
       stone.rotation.z=-.242-a
       const len=(n===9?2.69:2.21)-.15*j
       gem(stone,0,len*.579,0,.462,len*.74,.461,titan?ink:trim,false)
       gem(stone,0,len*.661,.168,.289,len*.638,.32,color,false)
       gem(stone,0,len*.635,.415,.096,len*.623,.121,j%2?trim:color)
       if(titan)gem(stone,.11,len*1.451,.02,.144,.251,.137,color)
     }
   }else{
     for(let j=0;j<6;j++){
       const o=group(half);o.rotation.z=(j+.5)*pi/6
       taper(o,[0,1.947,0],[.357,2.637,.134],[0,3.164,0],.144,0,trim)
       gem(o,0,3.33,0,.155,.331,.118,color)
     }
   }
   batch(panel)
   arms.push({panel,f})
 }
 const wheel=group(carrier,0,titan?4.13:3.52,-1.868)
 const even=shape==='dial',diam=shape==='crescent'?2.784:even?3.457:shape==='eclipse'?3.976:2.871
 disk(wheel,0,0,0,diam,.044,color)
 disk(wheel,0,0,0,diam-.143,.017,trim)
 for(let j=0;j<24;j++){
    const a=j*tau/24
    const p=group(wheel,diam*C(a),diam*S(a),0);p.rotation.z=a-pi/2
    gem(p,0,0,0,j%3?.046:.115,j%3?.142:.347,.046,j%3?color:trim)
    if(even&&j%2===0)gem(p,0,.314,0,.105,.204,.059,trim)
 }
 batch(wheel)
 costume(root)
 return (t,k,reduced)=>{
   root.visible=wheel.visible=k>.005
   if(!root.visible)return
   wheel.scale.setScalar(k);wheel.rotation.z=reduced?0:t*(even?-.72:.173)
   for(const {panel,f} of arms){
     panel.scale.setScalar(k)
     panel.rotation.z=f*((1-k)*-.987+(reduced?0:S(t*2.883)*(winged?.154:.041)))
     panel.rotation.y=f*(.145+(1-k)*.58)
   }
 }
}

export function metamorphosis(pivot,carrier,anchor,n){
 const form=forms[n-1],primary=new T.Color(form.color),secondary=new T.Color(form.trim)
 const recolor=dye(carrier,primary,secondary)
 const suit=regalia(carrier,anchor,n,form)
 const fx=group(pivot),spin=group(fx)
 const flare=lightmap(fx,0,3.24,2.26,14,form.color,0)
 for(let j=0;j<3;j++)ring(spin,0,.053+j*.012,0,3.178+j*.289,.061-j*.019,j%2?form.trim:form.color)
 for(let j=0;j<16;j++){
   const a=tau*j/16
   gem(spin,3.968*C(a),.081,3.968*S(a),.098,.056,.26,form.trim).rotation.y=pi/2-a
 }
 batch(spin)
 const {trail,spark,commit}=brush(fx,true)
 return (t,awakened,rise,reduced)=>{
   fx.visible=awakened||!!rise
   const h=rise?rise.hit:awakened?2:-2
   const ignited=awakened||h>=0
   const fade=rise?smooth(h,-1.31,-.113)*(1-smooth(h,-.101,.162)):0
   const flareUp=Math.exp(-Math.abs(h)*6.4)
   const grow=ignited?smooth(h,-.041,.581):0
   const stretch=reduced?grow:grow+.141*S(pi*grow)
   recolor(ignited?1:0,fade,reduced?0:flareUp*1.26)
   suit(t,stretch,reduced)
   if(!fx.visible)return
   carrier.scale.multiplyScalar(1+.096*stretch-.142*fade)
   if(rise){
     const down=collapse(h)
     carrier.scale.y*=1-.39*down
     carrier.rotation.x+=down*(reduced?.15:.97)
     carrier.rotation.z+=down*(reduced?0:.24)
   }
   if(!reduced){
     carrier.rotation.x+=fade*.184-.217*S(pi*grow)
     carrier.position.y+=S(pi*grow)*.713
   }
   spin.scale.setScalar(1-.788*fade+.59*flareUp)
   spin.rotation.y=reduced?0:t*.251
   flare.material.opacity=reduced?0:flareUp*.887
   const drift=reduced?0:t
   const speed=rise?h:2
   for(let j=0;j<39;j++){
     const a=j*2.39996+.231*drift,r=2.729+.976*S(3*j)+.834*grow
     const z=Math.abs((j*.236+.316*drift)%1)
     spark(r*C(a),.127+z*6.45,r*S(a),j%5?primary:secondary,.102,.278+.5*fade,.191,.763*S(pi*z),1)
   }
   if(rise){
     const burst=smooth(h,-.066,.76),flow=smooth(h,-1.37,-.88)*(1-smooth(h,.27,.916))
     for(let j=0;j<13;j++){
       const a=tau*j/13+h*.411
       trail(j%3?primary:secondary,.366,flow*.854,(p,q)=>{
         const angle=a+2.1*q*(1-burst)
         const rad=3.773*(1-q*fade)+burst*(2.43+q*7.5)
         p.set(rad*C(angle),.081+q*(7.131+1.29*C(j))*(1-burst*.62),rad*S(angle))
       },23)
     }
     for(let j=0;j<100;j++){
       const a=j*2.39996,b=j*.451,age=burst-.114*S(j)
       const dist=age*(5.32+4.89*C(b)),delayed=flow*smooth(speed,-.024,.089)
       spark(dist*C(a),3.37+dist*S(a),1.65+dist*S(b),j%2?primary:secondary,.166,.495,a-pi/2,delayed,1)
     }
   }
   commit()
 }
}
