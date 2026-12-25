import {T,canvasTex,mesh,S,tau} from './shape.js'
// Warm key, cool stepped shadows, a gold anisotropic sheen and hair rim.
// Use the existing forward pass to avoid a full-size mobile postprocess.
function illuminate(shader){
 shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
  vec3 eyeDir=normalize(vViewPosition);
  float facing=clamp(dot(normal,eyeDir),0.,1.);
  float edge=pow(1.-facing,2.3);
  vec3 L=normalize(vec3(-.87,.65,.26));
  float key=dot(normal,L);
  float band=smoothstep(.01,.14,key);
  float glint=pow(max(0.,dot(normal,normalize(vec3(.72,.33,.56)+eyeDir))),27.);
  float metal=smoothstep(.07,.39,diffuseColor.r)*smoothstep(.07,.26,diffuseColor.g)*smoothstep(.07,.4,diffuseColor.r-diffuseColor.b);
  vec3 noble=mix(vec3(.62,.76,1.),vec3(1.,.83,.41),metal);
  vec3 accent=mix(vec3(.26,.38,.72),vec3(1.,.68,.26),smoothstep(-.35,.6,key));
  vec3 albedo=diffuseColor.rgb;
  outgoingLight=outgoingLight*mix(.86,1.12,band)+albedo*(.08+.17*band);
  outgoingLight+=accent*edge*(.31+.87*max(0.,key));
  outgoingLight+=noble*glint*(.065+.84*metal);
  outgoingLight+=vec3(1.,.83,.37)*metal*.38*smoothstep(.57,.62,key);
  float inkShade=1.-smoothstep(.014,.092,dot(albedo,vec3(.3,.5,.2)));
  outgoingLight+=vec3(.3,.124,.071)*inkShade*.31*smoothstep(.29,.49,key)*(1.-smoothstep(.59,.69,key));
  outgoingLight=mix(vec3(.015,.006,.032),outgoingLight,smoothstep(.0,.073,facing));
  #include <opaque_fragment>`)
}
export function costume(p){
 p.traverse(o=>{
   if(!o.material?.isMeshPhongMaterial)return
   o.material.onBeforeCompile=illuminate
   o.material.customProgramCacheKey=()=> 'armour-prime-v2'
 })
}
function velvet(id,gear){
 const colors=gear?[['#51accc','#ffffff','#6992c7'],['#111429','#048486','#160b24'],['#ffa521','#fff3a4','#e45d09'],['#9b6bff','#f6edff','#532497']][id]:[['#132e75','#347df8','#090c38'],['#004431','#08995b','#051727'],['#801126','#fe391c','#740e30'],['#471d8a','#8a4dff','#1c0e42']][id]
 const tex=canvasTex((c,w)=>{
   const g=c.createLinearGradient(0,0,w,w)
   for(const [k,l] of [[0,2],[.2,0],[.49,1],[.72,0],[1,2]])g.addColorStop(k,colors[l])
   c.fillStyle=g;c.fillRect(0,0,w,w)
   const aureate=c.createLinearGradient(0,0,w,0)
   for(const [a,v] of [[0,'#ae571a'],[.15,'#fff29b'],[.35,'#ed9634'],[.5,'#fff4be'],[.72,'#b96521'],[.9,'#ffc960'],[1,'#fcac43']])aureate.addColorStop(a,v)
   const path=(width,recipe,col=aureate)=>{
    c.lineWidth=width;c.lineJoin='round';c.strokeStyle=col
    const p=new Path2D(recipe);if(width)c.stroke(p);else{c.fillStyle=col;c.fill(p)}
   }
   const disk=(x,y,r,l)=>{c.beginPath();c.arc(x,y,r,0,tau);c.strokeStyle=aureate;c.lineWidth=l;c.stroke()}
   for(let k=0;k<13;k++){
    const x=k*42-42
    path(21,'M'+x+' 0L'+(x+87)+' 512',k%2?'#0809361b':'#fff6ce12')
   }
   c.save()
   for(let j=0;j<2;j++){
    path(14,'M7 0V485Q136 448 256 504')
    path(4,'M27 0V449Q162 428 256 474')
    path(5,'M26 308Q98 329 122 420Q38 362 48 323')
    path(5,'M35 435Q114 362 199 436Q107 400 74 439')
    path(0,'M115 405Q85 375 42 382Q92 350 115 405')
    path(13,'M0 42Q72 176 256 224')
    path(4,'M0 76Q82 203 256 250')
    path(0,'M47 173L70 239L105 254L64 251Z')
    path(0,'M256 446L222 300L256 346Z')
    for(let i=0;i<5;i++){
     const y=58+52*i
     path(3,'M27 '+y+'l15 19 -15 19 -14 -19Z')
    }
    if(gear){
     path(7,'M124 446Q186 404 184 299Q122 316 157 351Q184 351 163 329')
     path(0,'M196 287Q124 266 90 202Q150 274 237 256Z')
    }
    c.translate(w,0);c.scale(-1,1)
   }
   c.restore()
   disk(256,220,78,8);disk(256,220,67,3)
   if(id===0){
    path(0,'M219 268L292 268L283 252L269 249L264 222L284 194L256 202L227 194L247 222L241 249L227 251Z')
    path(11,'M256 163V203M240 178H272')
   }else if(id===1){
    path(0,'M256 143L271 206L327 220L270 234L256 301L242 234L184 220L242 206Z')
    disk(256,220,32,5)
   }else if(id===3){
    path(5,'M256 156L311 188V252L256 284L201 252V188Z')
    path(3,'M256 156L256 284M201 188L311 252M311 188L201 252')
   }else for(let j=0;j<12;j++){
    c.save();c.translate(256,220);c.rotate(tau*j/12)
    path(0,'M-7 -30L0 -65L7 -30Z');c.restore()
   }
   path(0,'M256 191L273 220L256 244L239 220Z',['#9ffbff','#9dffac','#ffff94','#e6c4ff'][id])
 },512)
 tex.anisotropy=4;tex.userData.disposable=true
 return tex
}
export function cape(p,id,gear){
 const len=[1.296,1.556,1.05,1.38][id],w=[.427,.524,.186,.455][id]
 const rows=14,cols=22,pos=[],index=[],uv=[]
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const f=i/cols,r=j/rows
   pos.push((2*f-1)*w,-r*len,0);uv.push(f,1-r)
   const a=j*(cols+1)+i
   if(i<cols&&j<rows)index.push(a,a+1,a+cols+2,a,a+cols+2,a+cols+1)
 }
 const g=new T.BufferGeometry(),points=new T.Float32BufferAttribute(pos,3)
 g.setAttribute('position',points);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index)
 const obj=mesh(p,g,new T.MeshPhongMaterial({side:T.DoubleSide,map:velvet(id,gear),shininess:9,specular:0x12091a}),0,1.8,-.279)
 obj.frustumCulled=false;obj.castShadow=true
 const u=id===2?1:0
 return (t,run,knee=0)=>{
   for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const a=j*(cols+1)+i,r=j/rows,x=(2*i/cols-1)
    const wind=r*r*(.142*S(t*2.81-r*4+id)+.28+run*.19)
    const ripple=S(x*10+r*3.8+t*1.86)*(.067+.026*run)+S(x*5-r*6+t)*.07
    points.setXYZ(a,x*w*(.72+.84*r)+wind+u*.39*r,
    -r*len*(1-.235*run-.18*knee)+(x*x*.167+.047*S(6*i/cols+t*2.82)+u*.063)*r,
    -.059-r*(.258+.55*run+u*.39+.26*knee)-.235*knee*r*r-r*ripple)
   }
   points.needsUpdate=true;g.computeVertexNormals()
 }
}
