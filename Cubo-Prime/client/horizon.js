import {T,mesh,v,pi,tau,canvasTex} from './shape.js'
let atlas
export function preheat(){
 if(!atlas){
  atlas=new T.TextureLoader().load('/reinos.webp')
  atlas.colorSpace=T.SRGBColorSpace
  atlas.minFilter=T.LinearFilter
  atlas.generateMipmaps=false
 }
 return atlas
}
// The horizon stays behind the playable, raycastable stone bridge. It is
// mapped to a camera-relative plane with independent lateral parallax.
export function panorama(scene,n,night=false,city=false){
 const frame=Math.min(3,Math.floor((n-1)/2))
 const tex=preheat()
 const high=frame>2
 const mat=new T.ShaderMaterial({
  uniforms:{loaded:{value:0},land:{value:tex},tile:{value:new T.Vector2(frame%2,1-Math.floor(frame/2))},
    anchor:{value:new T.Vector4(.5,.5,1,1)},ink:{value:new T.Color(night?'#302878':['#ffffff','#ffdbca','#ffffff','#d9c5ff','#ffffff','#ffcde8','#ffffff','#8fdfff','#8dffe7','#ff98bc'][n-1])}},
  depthWrite:false,depthTest:false,
  vertexShader:`varying vec2 texpt;void main(){texpt=uv;gl_Position=vec4(position.xy,0.999999,1.0);}`,
  fragmentShader:`uniform float loaded;uniform sampler2D land;uniform vec2 tile;uniform vec4 anchor;uniform vec3 ink;varying vec2 texpt;
  void main(){
    vec2 t=clamp((texpt-.5)*anchor.zw+anchor.xy,vec2(.005,.008),vec2(.995,.992));
    vec3 color=texture2D(land,(tile+t)*.5).rgb;
    float fade=1.-smoothstep(.0,.24,t.y);
    color*=mix(ink,vec3(1.),${night?'.024':'.19'});
    color=mix(color,vec3(${high||night?'0.031,0.018,0.146':'0.80,0.62,0.52'}),.32*fade);
    gl_FragColor=vec4(mix(vec3(.124,.192,.35),color,loaded),1.);
    #include <colorspace_fragment>
  }`})
 const plane=mesh(scene,new T.PlaneGeometry(2,2),mat)
 plane.frustumCulled=false;plane.renderOrder=-1000
 plane.onBeforeRender=(r,sc,cam)=>{
   plane.visible=true
   mat.uniforms.loaded.value=tex.image?1:0
   const q=cam.position
   const slim=Math.max(0,Math.min(1,(1.42-cam.aspect)*1.08))
   const scale=Math.min(.985,.932+(q.z-14)*.006)
   const vscale=high?1.53:1.43
   const yoff=Math.min(.081,Math.max(-.075,(q.z-14)*.0042))
   const span=city?1.212-.285*slim:vscale-.41*slim
   const center=Math.min(.988-span*.5,city?.251+yoff*.33+.105*slim:.272+yoff+.016*slim)
   // At eye level and during close shots the bridge no longer covers the edge of the atlas.
   const close=city?0:T.MathUtils.smoothstep(15.74-q.z,0,6.14)
   const crop=span+(.974-.219*slim-span)*close
   const width=Math.min(scale,city?.843:.985)*(1-.58*slim)
   const horizontal=T.MathUtils.clamp(.5+q.x*(city?.0028:.006),width*.5+.006,.994-width*.5)
   mat.uniforms.anchor.value.set(horizontal,center+(.5-center)*close,width,crop)
 }
 return plane
}
// Petals are actual two-sided triangles with a curved midrib, moved in a
// single GPU pass. No CPU-created particle objects per frame.
export function petals(root,n,rand){
 const points=[],hues=[],winds=[],axis=[]
 const dark=n>=7,sea=n===3||n===4
 const palette=dark?['#ffd579','#c49cff','#73cafa']:sea?['#ffffef','#ffdb96','#ff9f61']:['#ff85ba','#fff6e9','#ff9d9d','#ffcb6f']
 for(let i=0;i<(dark?134:110);i++){
  const x=rand(2000)*.01-10,z=rand(3000)*.01-17,y=rand(1000)*.012-1
  const w=(.027+rand(44)*.001)*(dark||sea?.58:1)
  const p=new T.Color(palette[rand(palette.length)])
  const a=rand(400)*.041
  for(const [u,v,h] of [[0,-1.58,0],[.68,.32,.33],[0,1,.5],[0,-1.58,0],[0,1,.5],[-.71,.42,.39]]){
    points.push(x,y,z);hues.push(p.r,p.g,p.b);axis.push(u*w,v*w,h*w);winds.push(a)
  }
 }
 const g=new T.BufferGeometry()
 for(const [key,buf,size] of [['position',points,3],['color',hues,3],['offset',axis,3],['seed',winds,1]])g.setAttribute(key,new T.Float32BufferAttribute(buf,size))
 const mat=new T.ShaderMaterial({
  vertexColors:true,side:T.DoubleSide,uniforms:{now:{value:0}},
  vertexShader:`attribute vec3 offset;attribute float seed;varying vec3 leaf;uniform float now;
  void main(){leaf=color;vec3 p=position;float angle=seed+now*(1.4+.22*seed);
    p.y=mod(p.y+now*(${dark?'.62':'-.74'}+.11*cos(seed)),12.)-.01;
    p.x+=1.8*sin(.65*now+seed)+.4*sin(angle);
    p.z+=.73*cos(.74*now-seed);
    vec3 d=offset;
    d.xy=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*offset.xy;
    d.y*=.24+.83*cos(angle*.71);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(d+p,1.);}`,
   fragmentShader:`varying vec3 leaf;void main(){gl_FragColor=vec4(leaf,1.);
    #include <colorspace_fragment>
    }`})
 const obj=mesh(root,g,mat);obj.frustumCulled=false
 return t=>mat.uniforms.now.value=t
}
export function floorLight(root,n,rand){
 const inside=n>6,sea=n===3||n===4
 const texture=canvasTex((ctx,w)=>{
   const band=ctx.createLinearGradient(0,0,w,0)
   for(const [p,k] of [[0,.69],[.05,.37],[.14,.095],[.3,.0],[.65,0],[.85,.18],[.97,.4],[1,.67]])band.addColorStop(p,'rgba(15,6,53,'+k+')')
   ctx.fillStyle=band;ctx.fillRect(0,0,w,w*2)
   ctx.save()
   ctx.translate(0,w*.39);ctx.transform(1,-.7,.12,.61,0,0)
   if(n<=2||n===5||n===6){
    for(let j=0;j<61;j++){
     const x=rand(2)?rand(220):w-rand(315),y=rand(w*4)
     const s=65+rand(135)
     for(let k=0;k<112;k++){
      const u=x+Math.cos(k*8.38)*s*rand(100)/100,v=y+Math.sin(k*8.38)*s*rand(100)/100
      ctx.fillStyle='rgba(24,11,77,'+(.032+rand(16)/110)+')'
      ctx.beginPath();ctx.ellipse(u,v,7+rand(23),3+rand(12),k*2,0,tau);ctx.fill()
     }
    }
   }
   for(let i=-1;i<19;i++){
     const y=i*232
     ctx.fillStyle=inside?'rgba(12,0,49,.32)':'rgba(37,13,58,.20)'
     ctx.fillRect(690,y,420,15)
     ctx.fillRect(690,y+60,415,7)
     ctx.fillRect(614,y-7,460,31)
     ctx.fillRect(776,y,11,232)
     ctx.fillRect(830,y,5,232)
     ctx.fillRect(961,y,23,232)
     if(inside)ctx.fillRect(0,y,632,63)
   }
   ctx.restore()
 },1024,2048)
 texture.userData.disposable=true
 texture.anisotropy=4
 const z=mesh(root,new T.PlaneGeometry(16.8,32),new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,opacity:inside?.68:.98}),0,.046,-2.5)
 z.rotation.x=-pi*.5;z.renderOrder=-3
}
