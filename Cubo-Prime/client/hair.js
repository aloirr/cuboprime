import {T,mesh,v,egg,pi,tau,S,C,sides} from './shape.js'

// A rounded root, full belly and lifted tip along each curl. Baked with the face.
function lock(head,color,r,...points){
 const path=new T.CatmullRomCurve3(points.map(a=>v(...a)))
 const steps=8,segments=8
 const geo=new T.TubeGeometry(path,steps,1,segments,false)
 const {position,normal}=geo.attributes
 const center=v(),n=v()
 for(let i=0;i<=steps;i++){
  const t=i/steps
  path.getPointAt(t,center)
  const radius=r*Math.sqrt(Math.max(0,S(pi*t)))*(1.27-.77*t)
  for(let j=0;j<=segments;j++){
   const k=i*(segments+1)+j
   n.fromBufferAttribute(normal,k).multiplyScalar(radius).add(center)
   position.setXYZ(k,n.x,n.y,n.z)
  }
 }
 geo.computeVertexNormals()
 mesh(head,geo,color)
}

function cropped(head,skin,nerd=false){
 // Follow the temples and dip at the nape. Blend the short undercut into skin.
 const cap=new T.SphereGeometry(1,28,12,0,tau,0,pi/2)
 const pos=cap.attributes.position,colors=[]
 const dark=new T.Color(nerd?'#4a2c1f':'#251b24'),light=new T.Color(skin)
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
  const edge=(nerd?-.21:-.14)+.465*z
  const angle=(pi/2-Math.asin(y))*(1-edge)
  const w=S(angle)/Math.max(.0001,Math.hypot(x,z))
  const h=C(angle)
  pos.setXYZ(i,x*w*.504,h*.55,z*w*.475)
  const fade=T.MathUtils.smoothstep(h,edge,.76)
  colors.push(...light.clone().lerp(dark,1-(1-fade)**4).toArray())
 }
 cap.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 cap.computeVertexNormals()
 mesh(head,cap,'white')
 egg(head,0,.395,-.02,.47,.258,.442,nerd?'#42261a':'#201625')
 const shadeA=nerd?'#5b3625':'#2b1c25',shadeB=nerd?'#784831':'#39232a'
 for(const [count,ring,y,r] of [[11,.383,.332,.146],[8,.235,.529,.153],[4,.1,.594,.122]]){
  for(let j=0;j<count;j++){
   const a=j*tau/count+y*3,offset=.039*S(2.4*j)+.048*C(a),point=(turn,h,d)=>[S(a+turn)*d,h+offset,C(a+turn)*d-.012]
   lock(head,j%3?shadeA:shadeB,r,point(-.31,y,ring*.74),point(-.12,y+.038,ring),
    point(.13,y-.028,ring+.041),point(.27,y-.079,ring-.012))
  }
 }
 if(nerd){
  lock(head,shadeB,.138,[-.21,.47,.24],[-.05,.62,.34],[.16,.66,.31],[.31,.58,.21])
  lock(head,shadeA,.122,[-.31,.43,.18],[-.18,.57,.29],[.04,.61,.28])
 }
}

export function hairstyle(head,id,skin){
 if(id===1||id===3)return cropped(head,skin,id===3)
 const kid=id===2
 const dark=kid?'#41202a':'#211928',warm=kid?'#673423':'#372330'
 egg(head,0,.218,-.07,.536,.413,.501,dark)
 egg(head,0,-.015,-.21,.46,.383,.342,dark)
 // Two staggered rows around the nape. Longer swept waves for Gustavo.
 for(const upper of [false,true]){
  const count=kid?9:7
  for(let j=0;j<count;j++){
   const a=(j/(count-1)-.5)*3.55+(upper?.09:0)
   const y=(upper?.313:.043)+.052*S(j*2.53)+.062*(1-C(a))
   const reach=(kid?.31:.53)*(j<count/2?1:-1)
   const pt=(offset,h,d)=>[S(a+offset)*d,y+h,-C(a+offset)*d-.038]
   lock(head,(j+Number(upper))%3?dark:warm,kid?.162:.17,
    pt(-reach*.52,.157,.306),pt(-reach*.28,.046,.488),pt(.013,-.12,.526),
    pt(reach*.74,-.18,.512),pt(reach,-.044,.599))
  }
 }
 for(const f of sides){
  lock(head,dark,.169,[.07*f,.53,0],[.364*f,.473,.193],[.485*f,.241,.219],[.579*f,.188,.142],[.643*f,.257,.075])
  lock(head,warm,.144,[.17*f,.49,.138],[.36*f,.338,.319],[.424*f,.17,.313],[.481*f,.029,.205])
  lock(head,dark,.166,[0,.524,-.221],[.258*f,.586,-.137],[.462*f,.473,-.068],[.598*f,.542,.026])
 }
 if(kid)lock(head,warm,.154,[-.277,.43,.13],[-.187,.493,.37],[-.119,.295,.477],[-.172,.214,.438],[-.26,.258,.426])
 else lock(head,warm,.174,[-.288,.426,.105],[-.182,.535,.322],[.048,.379,.472],[.09,.216,.498],[.026,.149,.51])
 lock(head,dark,.146,[-.088,.51,.254],[-.234,.411,.426],[-.328,.224,.427],[-.426,.171,.348])
 lock(head,dark,.162,[.01,.5,.157],[.209,.49,.351],[.334,.331,.417],[.438,.29,.315])
 if(kid)lock(head,warm,.086,[0,.51,0],[-.075,.735,.029],[.012,.878,.015],[.175,.86,.005],[.182,.753,0])
 else lock(head,warm,.14,[-.319,.411,-.171],[-.158,.608,-.064],[.143,.655,.038],[.353,.784,.02])
}
