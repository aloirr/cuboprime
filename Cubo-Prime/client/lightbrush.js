import {T,mesh,v,S,pi} from './kit.js'

// A pair of streaming meshes, independent of the number of trails and glints.
// Positions are world-space. Edges face the lens, but depth is tested against the models.
const luminous={transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}
function draw(root,geometry,vertexShader,fragmentShader){
 const mat=new T.ShaderMaterial({...luminous,vertexShader,fragmentShader})
 mat.forceSinglePass=true
 const obj=mesh(root,geometry,mat)
 obj.frustumCulled=false;obj.renderOrder=5
 return obj
}
function buffers(instances){
 const geometry=instances?new T.InstancedBufferGeometry():new T.BufferGeometry()
 const dynamic=(name,size,count)=>{
   const kind=instances?T.InstancedBufferAttribute:T.BufferAttribute
   const attr=new kind(new Float32Array(count*size),size).setUsage(T.DynamicDrawUsage)
   geometry.setAttribute(name,attr)
   return attr
 }
 return {geometry,dynamic}
}
function ribbons(parent,amount){
 const {geometry,dynamic}=buffers(false)
 const p=dynamic('position',3,amount*2),dir=dynamic('course',3,amount*2)
 const tint=dynamic('tint',4,amount*2),edge=dynamic('edge',3,amount*2)
 const indices=new T.BufferAttribute(new Uint16Array(amount*6),1).setUsage(T.DynamicDrawUsage)
 geometry.setIndex(indices)
 const visual=draw(parent,geometry,`
  attribute vec3 course,edge;
  attribute vec4 tint;
  varying vec4 hue;varying vec2 uvBeam;
  void main(){
    vec4 pos=modelViewMatrix*vec4(position,1.);
    vec3 turn=mat3(modelViewMatrix)*course;
    vec3 perp=cross(turn,pos.xyz);
    pos.xyz+=edge.z*edge.x*perp*inversesqrt(1.e-7+dot(perp,perp));
    uvBeam=edge.xy;hue=tint;
    gl_Position=projectionMatrix*pos;
  }`,`
  varying vec4 hue;varying vec2 uvBeam;
  void main(){
    float s=abs(uvBeam.x);
    float line=1.-smoothstep(.015,.186,s);
    float halo=(1.-s)*(1.-s);
    float cap=smoothstep(.0,.085,uvBeam.y)*smoothstep(.0,.085,1.-uvBeam.y);
    vec3 ink=mix(hue.rgb*hue.rgb,vec3(1.),.31*line*line);
    gl_FragColor=vec4(ink,hue.a*cap*(.665*halo+.49*line));
    #include <colorspace_fragment>
  }`)
 let m=0,cursor=0
 const at=v(),before=v(),tangent=v()
 function trail(color,width,alpha,point,segments=28){
   if(alpha<.01||width<.001||m+segments+1>amount)return
   const from=m
   for(let i=0;i<=segments;i++,m++){
     const f=i/segments,j=m*2
     point(at,f)
     if(i){
       tangent.subVectors(at,before)
       dir.setXYZ(j,tangent.x,tangent.y,tangent.z);dir.setXYZ(j+1,tangent.x,tangent.y,tangent.z)
       if(i===1){
        dir.setXYZ(j-2,tangent.x,tangent.y,tangent.z);dir.setXYZ(j-1,tangent.x,tangent.y,tangent.z)
       }
     }
     before.copy(at)
     const thick=width*(.019+.981*Math.pow(Math.max(0,S(pi*f)),.669))
     for(let k=j;k<=j+1;k++){
        p.setXYZ(k,at.x,at.y,at.z)
        tint.setXYZW(k,color.r,color.g,color.b,alpha)
        edge.setXYZ(k,k===j?-1:1,f,thick)
     }
     if(m>from){
       indices.setXYZ(cursor,j-2,j-1,j);indices.setXYZ(cursor+3,j,j-1,j+1)
       cursor+=6
     }
   }
 }
 function commit(){
   visual.visible=cursor>0
   geometry.setDrawRange(0,cursor)
   if(cursor>0){
     for(const attr of [p,dir,tint,edge,indices])attr.needsUpdate=true
   }
   m=cursor=0
 }
 return {trail,commit}
}
function points(parent,amount){
 const {geometry,dynamic}=buffers(true)
 geometry.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3))
 geometry.setIndex([0,1,2,0,2,3])
 const point=dynamic('spot',3,amount),form=dynamic('form',4,amount),tint=dynamic('hue',4,amount)
 const visual=draw(parent,geometry,`
  attribute vec3 spot;
  attribute vec4 form,hue;
  varying vec4 lightColor;
  varying vec2 coord;varying float shape;
  void main(){
    lightColor=hue;shape=form.w;coord=position.xy;
    vec4 p=modelViewMatrix*vec4(spot,1.);
    float c=cos(form.z),s=sin(form.z);
    p.xy+=mat2(c,s,-s,c)*(form.xy*position.xy);
    gl_Position=projectionMatrix*p;
  }`,`
  varying vec2 coord;varying float shape;varying vec4 lightColor;
  void main(){
    vec2 d=abs(coord);
    float r=length(d);
    float shine=max(0.,1.-r);
    float core=1.-smoothstep(.018,.176,r);
    float alpha=shine*shine;
    if(shape<.5){
      // A diffraction star with a concentrated warm center.
      float x=1.-smoothstep(0.,.027+.059*shine*shine,min(d.x,d.y));
      alpha=alpha*.45+1.13*x*pow(shine,.69)+core;
    }else if(shape<1.5){
      float diamond=1.-smoothstep(.66,.96,d.y+d.x);
      core=diamond*.66;alpha=diamond+.156*shine;
    }else if(shape<2.5){
      alpha=shine*shine*shine+core*.32;
    }else{
      float leaf=abs(coord.x-.36*sin(3.14*coord.y))+.91*coord.y*coord.y;
      alpha=(1.-smoothstep(.44,.71,leaf))*.87;core=mix(.076,.777,step(0.,coord.x));
    }
    gl_FragColor=vec4(mix(lightColor.rgb,vec3(1.,1.,.91),core*.81),min(1.,alpha*lightColor.a));
    #include <colorspace_fragment>
  }`)
 visual.renderOrder=6
 let j=0
 function spark(x,y,z,col,w,h,angle,alpha,style=0){
   if(j===amount||alpha<.005||w<=.0001||h<=.0001)return
   point.setXYZ(j,x,y,z)
   form.setXYZW(j,w,h,angle,style)
   tint.setXYZW(j,col.r,col.g,col.b,alpha)
   j++
 }
 function commit(){
   visual.visible=j>0
   geometry.instanceCount=j
   if(j>0)for(const attr of [point,form,tint])attr.needsUpdate=true
   j=0
 }
 return {spark,commit}
}
export function brush(root,compact){
 const strokes=ribbons(root,compact?1216:1980)
 const particles=points(root,compact?222:408)
 return {trail:strokes.trail,spark:particles.spark,commit(){strokes.commit();particles.commit()}}
}

// Animated accretion disk and solar plasma. Polar noise is continuous at the seam.
export function corona(parent,mode,tone){
 const material=new T.ShaderMaterial({
   ...luminous,blending:T.NormalBlending,uniforms:{color:{value:tone},phase:{value:0},gain:{value:0}},
   vertexShader:`varying vec2 tex;
   void main(){tex=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`
   varying vec2 tex;
   uniform vec3 color;
   uniform float phase,gain;
   float hash(vec2 x){
    vec3 p=fract(x.xyx*.1031);
    p+=dot(p,p.yzx+33.33);
    return fract((p.x+p.y)*p.z);
   }
   float noise(vec2 v){
     vec2 i=floor(v),f=fract(v);
     f=f*f*(3.-2.*f);
     return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
   }
   void main(){
     float r=length(tex);
     if(r>=1.)discard;
     vec2 p=tex/(r+.0001);
     float a=phase*2.78+r*${mode==='void'?'5.8':'1.4'};
     p=mat2(cos(a),sin(a),-sin(a),cos(a))*p;
     float f=noise(p*7.+vec2(r*5.-phase*3.2,phase));
     f=f*.54+noise(21.*p+6.*r-4.*phase)*.29+noise(p*42.-phase*5.3)*.17;
     float ring=exp(-54.*abs(r-.48));
     float wings=max(0.,f*1.267-.27)*pow(max(0.,1.-abs(r-.49)*1.93),1.36);
     ${mode==='void'? `
       float shape=smoothstep(.409,.498,r);
       float edge=exp(-.92*abs(36.*(r-.5)-f*2.));
       float alpha=shape*(wings*1.42+edge*.86)+ring;
       vec3 rgb=mix(vec3(.18,.005,.51),color,.64*edge+.266);
       float rim=exp(-abs(r-.474)*74.);
       vec3 core=mix(vec3(.002,.0001,.008),vec3(.164,.006,.303),pow(r*1.88,6.)*f);
       float disc=exp(-68.*abs(tex.y-.219*tex.x+.028*cos(tex.x*17.+3.*phase)));
       rgb=mix(core,rgb,shape);
       rgb+=vec3(1.,.568,.879)*(disc*.94+rim*.852+.53*edge);
       alpha+=1.-shape+disc;
     `:`
       // Advect the hot plasma in layers under a separate, jagged photosphere.
       vec2 q=tex*vec2(4.,3.25)+vec2(phase*2.,-.68*phase);
       vec2 displace=vec2(noise(q+phase),noise(q*1.19-phase));
       float flow=noise(q*2.11+displace*2.+phase);
       float veins=noise(q*5.1+displace*4.1+vec2(1.4*phase,flow));
       float filament=1.-smoothstep(.015,.117,abs(.52-veins));
       float limb=r-.037*flow-.024*f;
       float hot=1.-smoothstep(.073,.545,limb);
       float inside=1.-smoothstep(.408,.468,limb);
       float cone=pow(max(0.,.37+f-.28*veins),3.4);
       float alpha=inside+wings*1.74+ring*.26+cone*(1.-smoothstep(.468,.897,r));
       float temperature=clamp(.287*veins+.43*flow+.584*hot+.058*filament,0.,1.);
       vec3 rgb=mix(vec3(.673,.006,.001),vec3(1.,.211,.005),smoothstep(.178,.582,temperature));
       rgb=mix(rgb,vec3(1.,.874,.132),smoothstep(.55,.889,temperature));
       rgb=mix(rgb,vec3(1.,.98,.768),smoothstep(.786,1.,temperature));
       rgb+=vec3(.26,.213,.051)*filament*inside+vec3(.81,.308,.006)*ring+vec3(.97,.222,.008)*cone;
       rgb*=.956+.15*abs(p.x);
     `}
     gl_FragColor=vec4(rgb,min(1.,gain*alpha)*smoothstep(0.,.08,1.-r));
     #include <colorspace_fragment>
   }`})
 material.forceSinglePass=true
 const plane=mesh(parent,new T.PlaneGeometry(2,2),material)
 plane.renderOrder=4;plane.visible=false
 return (point,radius,time,intensity,camera)=>{
   plane.visible=intensity>.01&&radius>.001
   if(!plane.visible)return
   plane.quaternion.copy(camera.quaternion)
   plane.position.copy(point);plane.scale.setScalar(radius*2.1)
   material.uniforms.phase.value=time
   material.uniforms.gain.value=intensity
 }
}
