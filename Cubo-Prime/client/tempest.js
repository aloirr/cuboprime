import {T,mesh,group} from './kit.js'
import {FOE} from '../src/content.js'
import {forms} from '../src/forms.js'
import {castColor} from '../src/magic.js'
import {rng} from '../src/questions.js'

export const skyIndex=level=>Math.min(3,(level-1)>>1)
const dyes=['#ffc3a0','#ed79ff','#cbbcff','#67ecff','#73ffd8','#fdd892','#d88bff','#7bcfff','#58ffc5','#ff556f']
export const atmosphere=level=>dyes[level-1]
const lightning=[.65,.93,.38,.85,.32,.65,.61,.83,.55,.44]
let art,tex
export function skyImage(){
 if(!art){
   art=new Image()
   tex=new T.Texture()
   tex.colorSpace=T.SRGBColorSpace;tex.minFilter=T.LinearFilter;tex.generateMipmaps=false
   art.onload=()=>{tex.image=art;tex.needsUpdate=true}
   art.src='/tempestade.webp'
 }
 return art
}

// Wind, rain, embers and the broken pieces of Umbra's crown are world-space
// primitives. Their lengths, parallax and perspective follow the moving camera.
function weather(scene,n){
 const type=skyIndex(n),r=rng(4325+n*311),num=[178,280,144,94][type]
 const geo=new T.BufferGeometry(),pos=[],corners=[],attrs=[],idx=[]
 for(let j=0;j<num;j++){
   const x=(r(3000)-1500)*.01,z=(r(4020)-2600)*.01,y=r(1510)*.01
   const k=r(4095)/4096,angle=r(628)*.01
   for(const [s,h] of [[0,-1],[1,0],[0,1],[-1,0]]){
     pos.push(x,y,z);corners.push(s,h);attrs.push(k,angle)
   }
   const a=j*4
   idx.push(a,a+1,a+2,a,a+2,a+3)
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('corner',new T.Float32BufferAttribute(corners,2))
 geo.setAttribute('data',new T.Float32BufferAttribute(attrs,2));geo.setIndex(idx)
 const mat=new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
   uniforms:{time:{value:0},hue:{value:new T.Color(atmosphere(n))},strength:{value:1}},
   vertexShader:`
   attribute vec2 corner,data;
   varying vec2 loc; varying float shine,opacity; uniform float time,strength;
   void main(){
    vec3 pos=position;
    float seed=data.x, phase=data.y;
    float t=time*(.8+.55*seed);
    vec2 local=corner;
    float fall=1.;
    ${[
     'pos.y+=t*(1.21+1.22*seed);pos.x+=sin(phase+pos.y*.58)*.936;local*=vec2(.031,.104);local.x+=local.y*.42;',
     'pos.y-=t*10.5;pos.x+=t*1.96;local*=vec2(.011,.342);local.x-=local.y*.214; fall=.57;',
     'pos.y+=t*.386;pos.x+=1.442*sin(t*.719+phase);local*=vec2(.035,.142);local.x+=local.y*.34*sin(t+phase);',
     'pos.y+=t*1.23;pos.x+=2.1*sin(phase+pos.y*.48);local*=vec2(.047,.158);float a=t*1.6+phase;local=mat2(cos(a),sin(a),-sin(a),cos(a))*local;'
    ][type]}
    pos.x=mod(pos.x+15.,30.)-15.;
    pos.y=mod(pos.y,15.1);
    shine=seed;loc=corner;
    vec4 eye=modelViewMatrix*vec4(pos,1.);
    opacity=fall*strength*(.44+.22*sin(t*3.6+phase)+.33*seed)*smoothstep(1.7,4.1,-eye.z)*smoothstep(.0,.28,pos.y);
    eye.xy+=local*(.48+seed);
    gl_Position=projectionMatrix*eye;
   }`,
   fragmentShader:`uniform vec3 hue; varying vec2 loc; varying float shine,opacity;
    void main(){
     float center=max(0.,1.-length(loc));
     vec3 tint=mix(hue,vec3(1.,.98,.8),center*.43+shine*.32);
     gl_FragColor=vec4(tint,opacity*(.39+.61*center));
     #include <colorspace_fragment>
    }`
 })
 mat.forceSinglePass=true
 const path=mesh(scene,geo,mat);path.frustumCulled=false;path.renderOrder=1
 return (time,k)=>{mat.uniforms.time.value=time;mat.uniforms.strength.value=k}
}

// The battle panorama never replaces the textures used for exploration.
export function tempest(scene,n,{base,sun,rim,hemi,fill,ground}){
 skyImage()
 const layer=group(scene),type=skyIndex(n),tone=new T.Color(atmosphere(n))
 const mat=new T.ShaderMaterial({
   depthWrite:false,depthTest:false,
   uniforms:{atlas:{value:tex},loaded:{value:0},frame:{value:new T.Vector2(type%2,1-(type>>1))},look:{value:new T.Vector4()},light:{value:new T.Color()},hue:{value:tone},pulse:{value:0},shade:{value:0}},
   vertexShader:`varying vec2 coord;
     void main(){coord=uv;gl_Position=vec4(position.xy,.99999,1.);}`,
   fragmentShader:`
    varying vec2 coord;
    uniform sampler2D atlas;
    uniform vec2 frame; uniform vec4 look;
    uniform vec3 light,hue;uniform float loaded,pulse,shade;
    void main(){
      vec2 uv=clamp(look.xy+look.zw*(coord-.5),vec2(.006,.009),vec2(.994,.991));
      vec3 col=texture2D(atlas,(frame+uv)*.5).rgb;
      float side=pow(abs(coord.x-.5)*2.,2.);
      float dy=1.-coord.y;
      vec3 emergency=mix(hue*.48,vec3(.009,.012,.052),coord.y);
      col=mix(emergency,col,loaded);
      col*=mix(vec3(1.),hue,.192);
      col=mix(col,light*max(.0,dot(col,vec3(.31,.55,.14))),.16);
      col=mix(col,vec3(.015,.008,.044),smoothstep(.36,1.,dy)*.43);
      col=col*(1.-.31*side)*(1.-.26*dy);
      col=col*(1.-shade)+light*pulse*(.061+.35*col);
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`})
 const sky=mesh(layer,new T.PlaneGeometry(2,2),mat)
 sky.frustumCulled=false;sky.renderOrder=-995
 sky.onBeforeRender=(_,sc,camera)=>{
  const a=camera.aspect,span=Math.min(.984,.97*a*9/16+.053)
  const height=Math.min(.976,span*16/(9*a))
  const center=[.57,.628,.461,.618][type]
  const pan=(center-.5)*Math.max(0,1.36-a)+.0049*camera.position.x
  mat.uniforms.look.value.set(T.MathUtils.clamp(.5+pan,.008+span*.5,.992-span*.5),.99-height*.5,span,height)
  mat.uniforms.loaded.value=tex.image?1:0
 }
 const gust=weather(layer,n)
 const spot=new T.PointLight(0xffffff,0,13,1.55)
 scene.add(spot)
 const tint=new T.Color(),night=new T.Color('#201535'),ambient=new T.Color('#dfe5ff'),keyColor=new T.Color('#fff6ee')
 const fogDay=scene.fog.color.clone(),shade=ground.color.clone()
 const sources=[sun,rim,hemi,fill],day=sources.map(o=>[o.intensity,o.color.clone()])
 let isLit=false
 layer.visible=false
 return (t,fight,shot,s,reduced,entry)=>{
   layer.visible=fight;base.visible=!fight
   if(!fight){
    if(isLit){
     sources.forEach((o,j)=>{o.intensity=day[j][0];o.color.copy(day[j][1])})
     scene.fog.color.copy(fogDay);ground.color.copy(shade);spot.intensity=0
    }
    isLit=false;return
   }
   isLit=true
   const magicNow=shot&&castColor(s.action)
   const hero=shot&&shot.actor!==FOE
   const charging=shot&&shot.charge<1
   const strike=shot?Math.exp(-Math.abs(shot.hit)*7.44):0
   const charge=charging?shot.charge:0
   const intro=entry===null?0:Math.sin(Math.PI*entry)
   const rage=!!s.finalWave||!!s.awakened
   const bolt=reduced?0:Math.pow(Math.max(0,Math.sin(t*1.182+n*3.73)),32)*lightning[n-1]*.415
   const flare=reduced?0:Math.min(.97,.918*strike+.124*charge+.26*intro)
   tint.set(magicNow||(s.awakened?forms[n-1].color:rage?'#ff3658':atmosphere(n)))
   mat.uniforms.light.value.copy(tint)
   mat.uniforms.shade.value=Math.min(.86,(n===1?.18:.116)+(shot?.33+.151*charge:0)+.098*intro+.077*rage)
   mat.uniforms.pulse.value=bolt+flare*.69
   gust(reduced?1:t*(rage?1.32:1),shot?.54:1)
   sun.color.copy(keyColor).lerp(tone,.23);sun.intensity=1.78+bolt
   hemi.color.copy(ambient).lerp(tone,.153);hemi.intensity=.805
   rim.color.copy(tint);rim.intensity=2.44+.72*charge+bolt*2.21+flare*2.16
   fill.color.copy(ambient).lerp(tint,.19);fill.intensity=1.24
   scene.fog.color.copy(night).lerp(tone,.167)
   ground.color.copy(ambient).lerp(tone,n<7?.297:.211).multiplyScalar(n<7?.51:.97)
   spot.intensity=0
   if(shot){
     const pt=hero?s.action.target[shot.actor]:[0,-6.4],support=shot.actor===0&&shot.key>0&&shot.key<4||shot.actor===1&&shot.key===1
     const arrive=!hero?s.action.zones[0]:null
     const tx=support?pt[0]:arrive?.x||0,tz=support?pt[1]:arrive?.z??-4.4
     const q=charging?0:T.MathUtils.smoothstep(shot.release,0,.46)
     spot.position.set(pt[0]+q*(tx-pt[0]),charge*1.3+1.81,pt[1]+q*(tz-pt[1])+(hero?-1:1))
     spot.color.copy(tint)
     spot.intensity=charging?1.08+2.254*charge:2.44+13.7*strike
   }
 }
}
