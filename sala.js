const $=s=>document.querySelector(s),T=THREE,V=(...a)=>new T.Vector3(...a)
async function init(){
const data=await fetch('contenido.json').then(r=>r.json())
document.title=data.titulo
const canvas=$('#room'),r=new T.WebGLRenderer({canvas,antialias:true}),scene=new T.Scene(),cam=new T.PerspectiveCamera(55,1,.04,70)
scene.background=new T.Color(0x0a142f)
r.setPixelRatio(Math.min(devicePixelRatio,1.8))
const mats={},geos={},fixed=new T.Group(),targets=[],gold=0xe7a34d,red=0xb46a7a,oak=0x743c26,cream=0xffe3ac
scene.add(fixed)
function mesh(g,c,x,y,z,p=fixed){
 let m=new T.Mesh(g,typeof c==='object'?c:mats[c]??=new T.MeshStandardMaterial({color:c,roughness:.76}))
 p.add(m);m.position.set(x,y,z);return m
}
const flat=color=>new T.MeshBasicMaterial({color}),lit=flat(0xffed99),ice=flat(0xbceaff)
function box(x,y,z,w,h,d,c,p,b=0){
 let key=b?[w,h,d,b].join():'box'
 if(!geos[key]){
 b=Math.min(b,w*.49,h*.49,d*.49);let g=geos[key]=new T.BoxGeometry(...(b?[w,h,d,6,6,6]:[1,1,1]))
 if(b){let pos=g.attributes.position,n=g.attributes.normal,max=V(w/2-b,h/2-b,d/2-b),min=max.clone().negate()
 for(let i=0;i<pos.count;i++){let v=V().fromBufferAttribute(pos,i),q=v.clone().clamp(min,max),u=v.sub(q).normalize();n.setXYZ(i,...u);pos.setXYZ(i,...q.addScaledVector(u,b))}}
 }
 let o=mesh(geos[key],c,x,y,z,p);if(!b)o.scale.set(w,h,d);return o
}
function ball(x,y,z,a,b,d,c,p){let o=mesh(geos.ball??=new T.SphereGeometry(1,20,14),c,x,y,z,p);o.scale.set(a,b,d);return o}
function cone(x,y,z,a,b,h,c,p){let k='c'+a/b,o=mesh(geos[k]??=new T.CylinderGeometry(a/b,1,1,24),c,x,y,z,p);o.scale.set(b,h,b);return o}
function line(a,b,size,c,p){let v=b.clone().sub(a),o=cone(...a.clone().lerp(b,.5),size,size,v.length(),c,p);o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return o}
function hit(name,...args){let o=box(...args,new T.MeshBasicMaterial({visible:false}),scene);o.name=name;targets.push(o)}
function tex(draw,w=128,h=w){let a=document.createElement('canvas');a.width=w;a.height=h;draw(a.getContext('2d'),w,h);let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;return t}
const halo=tex(c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'white');g.addColorStop(.25,'#ffffff55');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,128,128)})
function glow(x,y,z,s,c=0xff9827){let a=new T.Sprite(new T.SpriteMaterial({map:halo,color:c,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));a.position.set(x,y,z);a.scale.setScalar(s);scene.add(a);return a}
const dark=new T.MeshBasicMaterial({color:0x100516,map:halo,transparent:true,opacity:.95,depthWrite:false})
function shadow(x,z,w,d,y=.024){let o=mesh(new T.PlaneGeometry(w,d),dark,x,y,z,scene);o.rotation.x=-Math.PI/2}
function light(x,y,z,color,power){let l=new T.PointLight(color,power,9,1.6);l.position.set(x,y,z);scene.add(l);return l}
const tau=Math.PI*2,R=Math.random
// Tarima, paneles y ventanal
// Materiales procedurales
function painted(draw,size=512){
 let map=tex(draw,size);map.anisotropy=Math.min(4,r.capabilities.getMaxAnisotropy())
 return new T.MeshStandardMaterial({map,roughness:.77})
}
function grain(c,n,amount){
 for(let i=0;i<amount;i++){c.fillStyle=i%2?'#ffefc523':'#13061123';c.fillRect(R()*n,R()*n,1,1)}
}
function flake(c,x,y,w,color){
 c.save();c.translate(x,y);c.strokeStyle=color;c.lineWidth=w*.093
 for(let i=0;i<6;i++){c.rotate(tau/6);c.beginPath();c.moveTo(0,0);c.lineTo(0,w);c.moveTo(-w*.26,.49*w);c.lineTo(0,w*.73);c.lineTo(w*.26,.49*w);c.stroke()}
 c.restore()
}
const wrap=painted((c,n)=>{
 c.fillStyle='#085942';c.fillRect(0,0,n,n)
 for(let i=0;i<6;i++)for(let j=0;j<6;j++){
 let x=(i+.5)*n/6,y=(j+.5)*n/6
 flake(c,x,y,(i+j)%2?24:12,'#f9bd77')
 c.fillStyle='#f5cc83';c.fillRect(x+32,y+32,5,5)}
 grain(c,n,22000)
})
const timber=painted((c,n)=>{
 c.fillStyle='#603730';c.fillRect(0,0,n,n)
 for(let i=0;i<900;i++){
 let y=R()*n;c.strokeStyle=i%3?'#35171130':'#ffb67630';c.lineWidth=R()*2;c.beginPath()
 for(let x=0;x<=n;x+=5)c.lineTo(x,y+5*Math.sin(y*.1+x/48)+2*Math.sin(x/17+y/28))
 c.stroke()}
 grain(c,n,36000)
})
const brocade=painted((c,n)=>{
 c.fillStyle='#155648';c.fillRect(0,0,n,n);flake(c,256,256,170,'#edcd8e')
 for(let j=0;j<4;j++){c.strokeStyle='#ffebba';c.lineWidth=3;c.strokeRect(40+j*12,40+j*12,432-j*24,432-j*24)}
 grain(c,n,70000)
})

// Taller de materiales y superficies curvas
const {sin,cos,PI}=Math
let seed=12252026
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function finish(color,roughness=.65,metalness=0,map=null){return new T.MeshStandardMaterial({color,roughness,metalness,map})}
function cluster(x,y,z,parent=fixed){let p=new T.Group();p.position.set(x,y,z);parent.add(p);return p}
function face(x,y,z,w,h,m,parent=fixed){return mesh(geos.plane??=new T.PlaneGeometry(),m,x,y,z,parent).scale.set(w,h,1)}
function front(x,y,z,w,h,map,parent=fixed,unlit=false){
 const m=unlit?new T.MeshBasicMaterial({map}):finish(0xffffff,.78,0,map)
 m.alphaTest=.33
 let o=mesh(geos.panel??=new T.PlaneGeometry(),m,x,y,z,parent);o.scale.set(w,h,1);return o
}
function path(p,pts,w,c,closed=false,n=24){
 let curve=new T.CatmullRomCurve3(pts.map(q=>V(...q)),closed)
 return mesh(new T.TubeGeometry(curve,n,w,6,closed),c,0,0,0,p)
}
function ring(p,x,y,z,radius,width,c){
 let o=mesh(new T.TorusGeometry(radius,width,8,40),c,x,y,z,p);return o
}
function surface(p,m,cols,rows,fn){
 let g=new T.PlaneGeometry(1,1,cols,rows),a=g.attributes.position
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++)a.setXYZ(j*(cols+1)+i,...fn(i/cols,j/rows))
 g.computeVertexNormals();m.side=T.DoubleSide
 return mesh(g,m,0,0,0,p)
}
function turnWood(p,x,y,z,profile,m){
 return mesh(new T.LatheGeometry(profile.map(q=>new T.Vector2(...q)),32),m,x,y,z,p)
}
const noise=tex((c,n)=>{
 c.fillStyle='#888';c.fillRect(0,0,n,n)
 for(let i=0;i<80000;i++){c.fillStyle=rand()<.5?'#fff5':'#0005';c.fillRect(rand()*n,rand()*n,1.4,1.4)}
},256)
noise.colorSpace=T.NoColorSpace;noise.wrapS=noise.wrapT=T.RepeatWrapping
function textileMat(col){
 let m=finish(col,.94);m.bumpMap=noise;m.bumpScale=.0009;return m
}
const walnut=finish(0xc99576,.47,0,timber.map),cherry=finish(0xffd6b8,.4,0,timber.map),ebony=finish(0x694341,.51,0,timber.map)
const velvet=textileMat(0xd494a4),cranberry=textileMat(0xe5acb8),linen=textileMat(0xfff9eb)
const metal=finish(0x38252a,.39,.42),brass=finish(0xd7923c,.31,.42),giltEdge=finish(0xffcd7e,.26,.34)
mats[gold]=brass;mats[oak]=cherry
const fuzz=tex((c,n)=>{
 let g=c.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'#ffffff');g.addColorStop(.18,'#ffffff99');g.addColorStop(.48,'#ffffff31');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,n,n)
})
function gleam(x,y,z,s,c=0xffad47,strength=.65){
 let a=glow(x,y,z,s,c);a.material.map=fuzz;a.material.opacity=strength;return a
}
function poolAt(x,y,z,w,d,c,alpha,wall=false){
 let m=new T.MeshBasicMaterial({color:c,map:halo,opacity:alpha,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 let o=mesh(new T.PlaneGeometry(w,d),m,x,y,z,scene)
 if(!wall)o.rotation.x=-PI/2
}
const ao=tex((c,n)=>{let g=c.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'white');g.addColorStop(.46,'#ffffffc0');g.addColorStop(.78,'#ffffff48');g.addColorStop(1,'#ffffff00')
 c.fillStyle=g;c.fillRect(0,0,n,n)})
dark.map=ao;dark.opacity=.78
const fillLight=new T.HemisphereLight(0xffece5,0x936071,.48)
scene.add(fillLight)
const keyLight=new T.DirectionalLight(0xffd4a2,1.01)
keyLight.position.set(-3.7,6.1,4.3);scene.add(keyLight)
keyLight.castShadow=true
Object.assign(keyLight.shadow.camera,{left:-4,right:4,top:4.8,bottom:-3,near:.5,far:17})
keyLight.shadow.camera.updateProjectionMatrix()
keyLight.shadow.mapSize.set(1536,1536)
keyLight.shadow.normalBias=.012;keyLight.shadow.bias=-.00024
keyLight.shadow.autoUpdate=false;keyLight.shadow.needsUpdate=true
light(-.85,2.7,2.1,0xffbb76,2.05)
light(-1.9,2.74,-1.09,0x6b9cff,3.6)
light(.02,1.54,1.14,0xffae4b,1.03)
let fire=light(1.86,.74,.45,0xff782c,2.4)
light(1.73,2.27,.82,0xffbe68,1.1)
poolAt(1.95,.026,1.22,2.5,3.2,0xff831f,.42)
poolAt(-1.9,.027,-.05,2.4,2.6,0x4b91ff,.31)
poolAt(-.15,.026,1.52,3.12,2.14,0xffb937,.16)
const lamps=[]
function bulb(x,y,z,size=.022,p=fixed){
 ball(x,y,z,size,size*1.06,size,lit,p)
 let q=p.localToWorld(V(x,y,z))
 lamps.push(gleam(q.x,q.y,q.z+.012,size*12,0xffae44))
}
const ribbonRed=finish(0xb86981,.36,.075),ribbonGold=finish(0xffb241,.29,.32)
function bowAt(parent,x,y,z,size,c,tilt=0,twist=0){
 let p=cluster(x,y,z,parent);p.rotation.set(tilt,0,twist);p.scale.setScalar(size)
 for(let s of [-1,1]){
 surface(p,c,36,8,(u,v)=>{
 let a=u*PI,k=v-.5,h=sin(a)
 return [s*(.03+.97*h+.11*k*cos(2*a)),.31*h+.24*sin(2*a)+k*(.17+.41*h),-.12*cos(a)+.12*h-.16*k*k+.064*cos(v*PI*3)*(1-h)]})
 surface(p,c,22,8,(u,v)=>{
 let k=v-.5,t=u-.12*Math.max(0,1-2*Math.abs(k))*u**8
 return [s*(.07+.47*t+.25*sin(t*3.2)+k*.33),-.045-1.24*t+k*.13,-.11+.11*sin(t*6)+.1*t*t-.15*k*k]})
 }
 box(0,.04,.09,.35,.45,.38,c,p,.14).rotation.z=.08
 return p
}


// Tarima de nogal y alfombra de lana con orla floral
const floorTones=[0xb5785a,0xda996d,0xb5816a,0xecaf83,0xd49363].map(c=>finish(c,.49,0,timber.map))
box(0,-.094,3,10,.14,12,0x1e1116)
for(let i=0;i<33;i++){
 let z=i*.33-1.3,off=rand()*2.23
 for(let j=-3;j<3;j++)box(j*2.34+off,-.046,z,2.336,.088,.329,floorTones[Math.floor(rand()*5)],fixed,.008)
}
const carpetMat=painted((c,n)=>{
 c.fillStyle='#244b40';c.fillRect(0,0,n,n);c.translate(n/2,n/2)
 function border(r,w,color){c.beginPath();c.arc(0,0,r,0,tau);c.strokeStyle=color;c.lineWidth=w;c.stroke()}
 for(let r of [487,421,301,204,112]){
 border(r,12,'#b17145');border(r,6,'#351a21');border(r+8,2,'#f4bb76')}
 border(454,50,'#542e31');border(357,90,'#934f60');border(247,76,'#135747')
 for(let [r,count,k] of [[454,64,17],[357,32,30],[249,24,27],[157,16,25],[68,8,22]]){
 for(let j=0;j<count;j++){
 c.rotate(tau/count);c.save();c.translate(0,r)
 for(let t=0;t<8;t++){
 c.rotate(PI/4);c.fillStyle=t%2?'#de9fac':j%2?'#d89f60':'#fff4de'
 c.beginPath();c.ellipse(0,k*.64,k*.14,k*.56,0,0,tau);c.fill()}
 c.restore()
 }
 }
 c.translate(-512,-512);grain(c,n,250000)
 for(let i=0;i<n;i+=2){c.fillStyle='#10030922';c.fillRect(0,i,n,.8)}
},1024)
let carpet=mesh(new T.CircleGeometry(2.57,96),carpetMat,0,.019,2)
carpet.rotation.x=-PI/2;carpet.scale.y=.756
cone(0,.008,2,2.58,2.58,.019,0x35101b).scale.z=1.96
let wall=painted((c,n)=>{
 c.fillStyle='#0f5043';c.fillRect(0,0,n,n)
 for(let i=0;i<10;i++)for(let j=0;j<10;j++){
 c.save();c.translate((i+.5)*51.2,(j+.5)*51.2)
 for(let s of [-1,1]){
 c.fillStyle='#57714e65';c.beginPath();c.ellipse(s*4,2,2,8,s*.59,0,tau);c.fill()
 c.strokeStyle='#b78a483c';c.beginPath();c.moveTo(0,-25);c.lineTo(s*25,0);c.lineTo(0,25);c.stroke()}
 c.restore()
 }
 grain(c,n,30000)
})
for(let s of [-1,1]){
 box(4*s,2.7,3,.15,5.5,10,wall)
 for(let i=0;i<10;i++)box(3.89*s,2.6,i-1,.14,5.2,.16,walnut)
}
for(let i=0;i<26;i++)box(i*.32-4,5.25,3,.316,.18,12,ebony)
for(let z=-1;z<9;z+=2.08){
 box(0,5.038,z,8,.246,.212,walnut,fixed,.032)
 box(0,4.934,z,8,.054,.249,ebony)
}
for(let [x,y,w,h] of [[1.82,2.6,4.96,5.2],[-3.51,2.6,1.14,5.2],[-1.8,.57,2.3,1.14],[-1.8,4.45,2.3,1.5]])box(x,y,-1.5,w,h,.14,wall)
for(let i=-8;i<=8;i++){
 let x=i*.49
 box(x,.53,-1.39,.475,1.06,.095,walnut)
 box(x,.56,-1.327,.389,.742,.039,cherry,fixed,.019)
 if(i%4===0&&i!==-4)box(x,2.6,-1.37,.15,5.2,.14,ebony)
}
for(let y of [.1,.98,1.06,4.45,4.56,4.9,5.02])box(0,y,-1.31,8,.088,.18,walnut,fixed,.019)
for(let x of [-2.94,-1.8,-.66]){
 box(x,2.42,-1.32,.058,2.65,.16,walnut,fixed,.012)
 box(x,2.42,-1.229,.027,2.65,.018,cherry)
}
for(let y of [1.14,2.42,3.7]){
 box(-1.8,y,-1.32,2.44,.067,.2,walnut,fixed,.014)
 box(-1.8,y+.03,-1.22,2.44,.012,.025,cherry)
}
box(-1.8,1.1,-1.2,2.66,.1,.44,cherry,fixed,.028)
for(let s of [-1,1]){
 surface(fixed,velvet,62,22,(u,v)=>{
 let fold=sin(u*10*PI),d=Math.exp(-((v-.62)**2)/.017)
 return [-1.8+s*(.87+u*.57+.19*d+.04*cos(v*6)),3.92-3.12*v+.035*fold*v,-1.135+.091*fold*(1-.6*d)+.04*cos(v*7)]})
 ball(-1.8+s*1.34,2,-1.13,.25,.061,.16,brass)
 for(let h of [1.11,3.63])ball(-1.8+s*1.505,h,-1.1,.053,.053,.053,gold)
}
box(-1.8,3.89,-1.11,2.98,.056,.056,gold)
hit('Ventana',-1.8,2.45,-1.1,2.2,2.6,.1)


// Valle nevado. Capas de montaña con distintas distancias y casas con ventanas profundas.
const sky=tex((c,n)=>{
 let g=c.createLinearGradient(0,0,0,n)
 g.addColorStop(0,'#030819');g.addColorStop(.4,'#0d2358');g.addColorStop(.68,'#5b78af');g.addColorStop(.77,'#edb69a')
 c.fillStyle=g;c.fillRect(0,0,n,n)
 for(let i=0;i<1300;i++){
 let x=rand()*n,y=rand()*n*.7,d=rand()
 c.fillStyle='rgba(243,249,255,'+(.3+d*.65)+')';c.fillRect(x,y,d*1.25,d*2)}
},1024)
front(-2,7,-23,46,22,sky,fixed,true)
for(let j=0;j<3;j++){
 let mount=tex((c,n)=>{
 let y=0
 for(let i=0;i<n;i++){
 y=.97*y+rand()*6-3
 let d=380+105*sin(i*.026+j)+36*cos(i*.087)+y+55*sin(i*.044)
 c.fillStyle=['#5373a7','#3c5e95','#254273'][j];c.fillRect(i,d,1,n-d)
 c.fillStyle=['#91a8cd','#647eac','#2c497e'][j];c.fillRect(i,d-3,1,Math.max(3,(370-d)*.39))}
 },1024)
 front(-2,1-j*.7,-18+j*3,33,11,mount,fixed,true)
}
const moon=tex((c,n)=>{
 let g=c.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'#fffce7');g.addColorStop(.99,'#fff3d2');g.addColorStop(1,'#fff3d200')
 c.fillStyle=g;c.fillRect(0,0,n,n);c.globalCompositeOperation='destination-out'
 c.beginPath();c.arc(178,82,115,0,tau);c.fillStyle='black';c.fill()
},256)
front(-3.29,4.325,-9,1.02,1.02,moon,fixed,true)
gleam(-3.29,4.325,-8.98,4.3,0x93baff,.37)
const snowcap=flat(0xaabfe1),night=flat(0x13223e),road=flat(0x415b86),sill=flat(0x809dc7)
box(0,.51,-8,36,.09,12,flat(0x6684b1))
box(0,.553,-4.87,34,.02,1.09,road)
let glass=tex((c,n)=>{
 let g=c.createLinearGradient(0,0,0,n);g.addColorStop(0,'#ff9550');g.addColorStop(1,'#fff3a7');c.fillStyle=g;c.fillRect(0,0,n,n)
 c.fillStyle='#c55c24';for(let i=0;i<12;i++){c.fillRect(i*11,0,2,n)}
 c.fillStyle='#281d32';c.fillRect(60,0,9,n);c.fillRect(0,50,n,8)
})
const pane=new T.MeshBasicMaterial({map:glass})
const housePaint=[0x243b60,0x3c364e,0x543044,0x233654,0x293358].map(flat)
for(let i=-6;i<=5;i++){
 let x=i*1.94+.39,h=i===-1?1.52:1.07+rand()*.63,z=-8.69+rand()*.52,col=housePaint[(i+9)%5]
 box(x,.55+h/2,z,1.72,h,1.47,col)
 for(let y=.61;y<h+.55;y+=.088)box(x,y,z+.738,1.69,.008,.008,night)
 for(let y of [.65,1.354,h+.55])box(x,y,z+.748,1.736,.041,.042,night)
 for(let s of [-1,1]){
  box(x+s*.221,.98,z+.822,.045,.86,.124,night)
  box(x+s*.154,1.419,z+.891,.393,.069,.402,snowcap).rotation.z=-s*.47
  box(x+s*.144,1.37,z+.882,.415,.061,.415,night).rotation.z=-s*.47
  for(let i=0;i<14;i++)cone(x+s*i*.065,h+1.316-i*.065,z+.886,.014,.001,.065+rand()*.12,snowcap)
 }
 box(x,h+.811,z+.78,.027,.29,.016,night)
 box(x,h+.811,z+.78,.29,.027,.016,night)
 box(x,.55+h,z,1.215,1.215,1.45,col).rotation.z=PI/4
 box(x+.56,1.05+h,z-.2,.2,.8,.26,night)
 box(x+.56,1.47+h,z-.2,.28,.084,.33,snowcap)
 for(let s of [-1,1]){
  box(x+.484*s,.93+h,z,1.42,.153,1.76,night).rotation.z=-s*PI/4
  box(x+.486*s,1.013+h,z,1.45,.135,1.8,snowcap,fixed,.054).rotation.z=-s*PI/4
  box(x+.804*s,.56+h/2,z+.75,.068,h,.06,night)
  for(let y of [1.01,h+.268]){
   let xx=x+s*.52;for(let d of [-1,1])box(xx+.204*d,y,z+.777,.076,.438,.023,night)
   box(xx,y,z+.751,.321,.431,.055,night)
   box(xx,y,z+.782,.258,.372,.021,rand()<.18?road:pane)
   box(xx,y-.212,z+.81,.362,.041,.133,snowcap)
   if(i>=-2&&i<=0)gleam(xx,y,z+.84,.89,0xff972c,.38)
  }
  for(let k=0;k<8;k++)ball(x+s*k*.122,h+1.282-k*.122,z+.91,.021,.023,.021,lit)
 }
 box(x,.963,z+.759,.355,.82,.093,night)
 box(x,1.14,z+.817,.184,.211,.014,pane)
 box(x,.61,z+.88,.56,.096,.29,sill)
 ball(x,h+.797,z+.752,.129,.129,.03,lit)
 if(i>=-2&&i<=0)gleam(x,h+.8,z+.77,.84,0xffbb63,.66)
}
let snowGeo=new T.BufferGeometry(),points=new Float32Array(5100)
for(let i=0;i<points.length;i+=3){points[i]=rand()*12-7;points[i+1]=rand()*8;points[i+2]=-1.65-rand()*7}
snowGeo.setAttribute('position',new T.BufferAttribute(points,3))
scene.add(new T.Points(snowGeo,new T.PointsMaterial({size:.052,color:0xf0faff,map:fuzz,transparent:true,depthWrite:false})))
// Abetos tridimensionales con nieve acumulada en las puntas
const frosted=tex((c,n)=>{
 c.lineCap='round'
 for(let j=0;j<110;j++){
 let t=j/110,w=(1-t)*107+9,h=n-t*233
 for(let side of [-1,1]){
 let x=128+side*w*(.26+.72*rand())
 let y=h+rand()*19
 let depth=rand()
 c.strokeStyle=depth<.65?'#142c45':'#284a6c';c.lineWidth=9
 c.beginPath();c.moveTo(128,h);c.quadraticCurveTo(x,h-17,x,y-24);c.stroke()
 for(let i=0;i<4;i++){
 c.strokeStyle=depth<.6?'#406190':'#88a4cf';c.lineWidth=rand()*4+3
 c.beginPath();c.moveTo(x,h-18);c.lineTo(x+side*rand()*12,y-36);c.stroke()}
 if(j%3===0){
 c.strokeStyle='#cedff5';c.lineWidth=5+rand()*6
 c.beginPath();c.moveTo(x,h-24);c.lineTo(x*.74+33,h-19);c.stroke()}
 }
 }
},256)
const winterMat=new T.MeshBasicMaterial({map:frosted,side:T.DoubleSide,alphaTest:.4})
function icePine(x,z,h){
 cone(x,.55+h*.45,z,.03,.073,h*.88,night)
 for(let j=0;j<10;j++){
 let y=.55+h*(.12+j*.083),w=(1-j*.091)*h*.224
 for(let i=0;i<8;i++){
 let a=tau*i/8+j*2.42,l=w*(.8+.22*rand())
 let start=V(x,y+.23*h,z),end=V(x+l*cos(a),y+rand()*.077,z+l*sin(a))
 sprig(fixed,start,end,w*.89+.043,V(-sin(a),rand()*.4,cos(a)),winterMat)
 }
 }
 ball(x,.563,z,h*.23,.103,h*.19,snowcap)
}
for(let [x,y,h] of [[-2.94,-6.56,2.48],[-2.52,-6.44,1.08],[-.26,-6.11,2.96],[-.66,-6.07,1.51],[-4.52,-6.09,2.02],[.76,-6.86,2.32]])icePine(x,y,h)
const fence=flat(0x243753)
for(let x=-5;x<=2;x+=.21){
 box(x,.724,-5.69,.142,.337,.052,fence,fixed,.02)
 ball(x,.902,-5.69,.082,.035+rand()*.03,.049,snowcap)}
for(let y of [.62,.81])box(-1.56,y,-5.648,7,.05,.053,night)
for(let i=-10;i<=5;i++){
 let x=i*.52
 ball(x,.548,-5.49,.53,.105+rand()*.052,.189,sill)
 ball(x,.591,-5.48,.46,.083+rand()*.057,.183,snowcap)
}
for(let j=0;j<55;j++){
 let x=-5+rand()*7
 box(x,.573,-4.23-rand()*1.25,.013+rand()*.076,.002,.003+rand()*.01,sill)
}
const mist=[]
for(let i=0;i<13;i++){
 let m=new T.SpriteMaterial({map:fuzz,color:0x9dbded,transparent:true,depthWrite:false})
 let sp=new T.Sprite(m);scene.add(sp);mist.push(sp)
}
function curlSmoke(t){
 mist.forEach((p,i)=>{
 let u=(t*.146+i/13)%1
 p.position.set(-.78+u*.59+.07*sin(i+t),2.96+u*1.44,-8.32)
 p.scale.setScalar(.29+u*.86);p.material.opacity=.226*(1-u)
 })
}


for(let i=-4;i<5;i++)ball(i*.84,.55,-3.64,.68,.098+rand()*.13,.34,sill)
for(let x of [-2.72,.23]){
 cone(x,1.24,-4.26,.024,.046,1.39,night);cone(x,2.05,-4.26,.136,.096,.316,lit)
 cone(x,2.28,-4.26,.016,.204,.164,night);cone(x,2.33,-4.26,.016,.164,.17,snowcap)
 for(let s of [-1,1])line(V(x+.068*s,1.894,-4.175),V(x+.107*s,2.21,-4.175),.009,night)
 gleam(x,2.03,-4.11,1.42,0xffb951)
 poolAt(x,.57,-4.3,2.6,1.6,0xffcb73,.54)
}
// Escarcha de borde y luz reflejada sobre el cristal
let frost=tex((c,n)=>{
 for(let i=0;i<25000;i++){
 let x=rand()*n,y=rand()**5*86
 c.fillStyle='rgba(190,223,255,'+rand()*.15+')';c.fillRect(x,n-y,1.5,1.5)
 if(i%3===0)c.fillRect(y,x,1.4,1.4)}
},512)
let frostMat=new T.MeshBasicMaterial({map:frost,transparent:true,opacity:.8,depthWrite:false})
for(let j of [-1,1])for(let k of [-1,1])face(-1.8+j*.57,2.42+k*.64,-1.425,1.14,1.28,frostMat,scene)



// Butaca de terciopelo, vivo cosido y manta continua sobre el brazo
let chair=cluster(-1.53,0,2.32);chair.rotation.y=1.13
for(let s of [-1,1]){
 for(let z of [-.47,.47])turnWood(chair,.529*s,0,z,[[.044,0],[.067,.034],[.045,.075],[.076,.14],[.067,.18],[.11,.284]],walnut)
 box(.606*s,.699,.012,.277,.79,1.29,velvet,chair,.13)
 ball(.609*s,1.242,-.415,.185,.57,.261,velvet,chair)
 let arm=cone(.612*s,1.003,.032,.168,.164,1.28,velvet,chair);arm.rotation.x=PI/2
 ball(.612*s,1.003,.668,.169,.165,.091,velvet,chair)
 ring(chair,.612*s,1.003,.72,.119,.01,cranberry)
 for(let j=0;j<12;j++)ball(.612*s+.116*cos(j*tau/12),1.003+.116*sin(j*tau/12),.731,.011,.011,.01,brass,chair)
 for(let j=0;j<7;j++)ball(.611*s,.457+j*.059,.661,.012,.012,.012,gold,chair)
}

box(0,.354,0,1.432,.285,1.268,velvet,chair,.117)
box(0,.296,0,1.435,.069,1.266,walnut,chair,.031)
box(0,1.148,-.491,1.435,1.548,.422,velvet,chair,.194).rotation.x=-.123
box(0,.625,.132,1.063,.295,1.071,cranberry,chair,.134)
for(let y of [.592,.704])path(chair,[[-.49,y,.54],[-.409,y,.654],[0,y,.669],[.409,y,.654],[.49,y,.54]],.009,velvet)
for(let row=0;row<3;row++)for(let j=-1;j<2;j++)ball(j*.306,1.09+row*.249,-.255-row*.034,.033,.033,.023,brass,chair)
let pillow=cluster(.102,1.035,-.076,chair);pillow.rotation.set(-.211,.18,-.157)
box(0,0,0,.628,.591,.254,brocade,pillow,.123)
path(pillow,[[-.3,-.21,0],[-.2,-.29,0],[.23,-.29,0],[.313,-.21,0],[.32,.22,0],[.23,.29,0],[-.23,.29,0],[-.31,.22,0]],.013,brass,true)
const cable=painted((c,n)=>{
 c.fillStyle='#f1d5a1';c.fillRect(0,0,n,n)
 for(let i=0;i<19;i++)for(let j=0;j<39;j++){
 let x=i*27,y=j*13
 for(let s of [-1,1]){
 c.beginPath();c.moveTo(x+13,y+10);c.lineTo(x+13+10*s,y-2)
 c.lineCap='round';c.strokeStyle='#b18862';c.lineWidth=9;c.stroke()
 c.strokeStyle='#ffeac5';c.lineWidth=6;c.stroke()}}
 for(let y of [25,43,453,468,495]){c.fillStyle='#904a34aa';c.fillRect(0,y,n,6)}
 grain(c,n,48000)
})
cable.bumpMap=cable.map;cable.bumpScale=.0012
const blanket=new T.CatmullRomCurve3([V(-.25,.79,0),V(-.408,.868,0),V(-.491,1.144,0),V(-.638,1.204,0),V(-.792,1.123,0),V(-.824,.716,0),V(-.853,.238,0)])
function foldAt(u,v){
 let b=blanket.getPointAt(v),k=sin(u*29+v*.64)
 return [b.x-.031*k,b.y+.024*k+.039*sin(9*u)*v,-.265+u*.739+.019*cos(v*6+u)]}
surface(chair,cable,64,42,foldAt)
for(let j=0;j<38;j++){
 let [x,y,z]=foldAt(j/37,1)
 path(chair,[[x,y,z],[x-.018,y-.051,z+.009],[x-.013,y-.096-rand()*.04,z+.016]],.0057,linen,false,5)
}
hit('Sillón',-1.53,.96,2.32,1.52,1.85,1.24);shadow(-1.53,2.32,2.65,2.46)
const lx=-2.26,lz=.27
turnWood(fixed,lx,0,lz,[[.312,.018],[.312,.059],[.185,.135],[.073,.158],[.043,.33],[.026,1.54],[.071,1.73],[.056,1.81],[.03,2.37]],brass)
const shadeMat=new T.MeshBasicMaterial({map:tex((c,n)=>{
 let g=c.createLinearGradient(0,0,0,n);g.addColorStop(0,'#d49254');g.addColorStop(.6,'#ffdc88');g.addColorStop(1,'#ffedb3')
 c.fillStyle=g;c.fillRect(0,0,n,n)
 for(let j=0;j<40;j++){c.fillStyle='#8a431e5a';c.fillRect(j*n/40,0,3,n)}grain(c,n,20000)
},512)})
surface(fixed,shadeMat,120,4,(u,v)=>{let a=u*tau,b=.23+.196*v+.012*cos(40*a);return [lx+cos(a)*b,2.42-v*.557,lz+b*sin(a)]})
for(let [y,w] of [[2.42,.232],[1.866,.426]])ring(fixed,lx,y,lz,w,.013,brass).rotation.x=PI/2
gleam(lx,1.9,lz+.33,1.42,0xffae48,.66)
light(lx,1.8,lz+.32,0xffb452,1.94)
for(let j=0;j<4;j++){
 box(-1.12,1.2+j*.094,-1.19,.49,.087,.287,[red,oak,0x275038,oak][j],fixed,.018)
 for(let s of [-1,1])box(-1.12+s*.19,1.2+j*.094,-1.04,.016,.08,.008,gold)
}


// Estanterías empotradas junto a la chimenea
const bindings=[0x522132,0x8a452e,0x15463e,0x182742,0x905333,0x442220,0x715c42].map(c=>finish(c,.65))
function library(x,z,rot,width,height){
 let p=cluster(x,0,z);p.rotation.y=rot
 box(0,height*.5,-.165,width,height,.078,ebony,p)
 for(let s of [-1,1]){
 box((width*.5-.036)*s,height/2,0,.088,height,.429,walnut,p,.016)
 box((width*.5-.036)*s,height/2,.216,.066,height,.035,cherry,p,.011)}
 for(let h of [.095,.927,height,height+.084]){
 box(0,h,0,width+.103,.095,.517,cherry,p,.016)
 box(0,h+.031,.26,width+.077,.019,.011,brass,p)}
 for(let s of [-1,1]){
 let x0=width*s*.224
 box(x0,.509,.127,width*.432,.755,.099,walnut,p,.021)
 box(x0,.51,.182,width*.343,.655,.024,cherry,p,.01)
 ball(.064*s,.64,.209,.027,.027,.03,brass,p)}
 let rows=Math.round((height-.92)/.583)
 for(let j=0;j<rows;j++){
 let pitch=(height-.92)/rows,y=.935+j*pitch
 box(0,y,0,width,.068,.466,walnut,p,.01)
 let start=-width*.5+.092
 if(j===1){
 for(let i=0;i<3;i++){
 let head=start+.205
 box(head,y+.083+i*.093,.024,.384,.085,.311,bindings[i],p,.009)
 box(head,y+.083+i*.093,.183,.344,.052,.012,cream,p)}
 start+=.453}
 while(start<width*.5-.18){
 let w=.052+.073*rand(),h=pitch*(.5+.356*rand()),cx=start+w*.5,z=.035+rand()*.024
 box(cx,y+.04+h*.5,z,w,h,.257,bindings[Math.floor(rand()*7)],p)
 for(let f of [.145,.806,.873])box(cx,y+.04+h*f,z+.131,w*.824,.009,.006,brass,p)
 start+=w+.004}
 }
}
library(3.326,-1.106,0,.876,3.87)
library(3.58,1.275,-PI/2,2.72,3.78)
library(-3.585,.77,PI/2,2.56,3.9)
for(let s of [-1,1]){
 let p=cluster(s*3.586,3.245,3.165);p.rotation.y=-s*PI/2
 box(0,-.496,0,.246,.926,.087,walnut,p,.029)
 box(0,-.462,.192,.059,.057,.44,brass,p)
 cone(0,-.21,.372,.036,.077,.512,brass,p)
 cone(0,.019,.372,.126,.226,.286,flat(0xffd18a),p)
 for(let y of [-.136,.165])ring(p,0,y,.372,y<0?.226:.126,.012,brass).rotation.x=PI/2
 gleam(s*3.175,3.24,3.179,1.456,0xffae57,.52)
 poolAt(s*3.13,.029,3.26,1.25,2.14,0xff8224,.12)
}



// Ramillas de abeto en capas cruzadas con agujas individuales
const spray=tex((c,n)=>{
 function twig(x,y,endX,endY,w){
 let dx=endX-x,dy=endY-y,d=Math.hypot(dx,dy)
 c.lineCap='round';c.lineWidth=4;c.strokeStyle='#614629'
 c.beginPath();c.moveTo(x,y);c.lineTo(endX,endY);c.stroke()
 for(let k=0;k<d/2;k++)for(let s of [-1,1]){
 let t=k*2/d,h=w*(.56+rand()*.93)*(1-.63*t),a=x+t*dx,b=y+t*dy
 c.beginPath();c.moveTo(a,b)
 c.lineTo(a+(dx*.81-dy*s)*h/d,b+(dy*.81+dx*s)*h/d)
 c.strokeStyle=['#12513a','#296443','#447c49','#154f36','#35734c'][Math.floor(rand()*5)]
 c.lineWidth=1.36+rand()*1.62;c.stroke()}
 }
 for(let i=0;i<11;i++)for(let s of [-1,1]){
 let y=486-i*34,w=(1-i*.074)*(118+rand()*33)
 twig(182,y,182+s*w,y-108+rand()*27,24)}
 twig(182,511,182,22,38)
},364,512)
spray.anisotropy=4
const green=new T.MeshLambertMaterial({map:spray,side:T.DoubleSide,alphaTest:.29})
function sprig(p,start,tip,w,perp,m=green){
 let o=mesh(geos.sprig??=new T.PlaneGeometry(),m,0,0,0,p)
 let v=tip.clone().sub(start),d=v.length();v.normalize()
 let n=perp.clone().cross(v).normalize(),x=v.clone().cross(n)
 o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,v,n))
 o.position.copy(start).lerp(tip,.5);o.scale.set(w,d,1)
}
shadow(0,0,3,3)
turnWood(fixed,0,0,0,[[.31,.01],[.37,.42],[.395,.465],[.382,.503]],walnut)
cone(0,.41,0,.1,.15,.82,oak)
for(let j=0;j<14;j++){
 let y=.52+j*.208,w=1.12-.072*j,n=26-j
 cone(0,y+.31,0,.014,w*.67,.71,0x082c20)
 for(let i=0;i<n;i++){
 let a=tau*(i/n+j*.381)+rand()*.064,u=V(cos(a),0,sin(a)),v=V(-sin(a),0,cos(a)),len=w*(.91+.089*rand())
 let root=u.clone().multiplyScalar(w*.28).setY(y+.45)
 let end=u.clone().multiplyScalar(len).setY(y+.08*rand())
 sprig(fixed,root,end,.34+.12*w,v)
 for(let s of [-1,1]){
 let tip=end.clone().addScaledVector(v,s*(.056+.085*w)).addScaledVector(u,-.045)
 tip.y+=.28*rand()-.055
 sprig(fixed,root.clone().lerp(end,.3),tip,.24+w*.073,v.clone().setY(s*1.37))
 }
 }
}
const reflections=new T.CubeTexture(Array.from({length:6},(_,i)=>tex((c,n)=>{
 let g=c.createLinearGradient(0,0,0,n)
 g.addColorStop(0,'#120c12');g.addColorStop(.47,'#512916');g.addColorStop(.52,'#180f12');g.addColorStop(1,'#a8672f')
 c.fillStyle=g;c.fillRect(0,0,n,n)
 for(let j=0;j<12;j++){c.beginPath();c.fillStyle='#ffe4a8';c.arc(rand()*n,rand()*n,1+rand()*2,0,tau);c.fill()}
 if(i!==3)for(let j=0;j<4;j++){c.fillStyle=i===1?'#97dafe':'#ffe7ba';c.fillRect(37+j%2*22,21+Math.floor(j/2)*33,19,30)}
},128).image))
reflections.colorSpace=T.SRGBColorSpace;reflections.needsUpdate=true
const ornaments=[0xc01329,0xe39a31,0xffdeaa,0x940818].map(color=>new T.MeshPhongMaterial({color,envMap:reflections,combine:T.AddOperation,reflectivity:.33,specular:0xffd292,shininess:62}))
let last
for(let i=0;i<206;i++){
 let f=i/206,a=f*tau*7.29,y=.735+f*2.79+.043*sin(a*4),w=1.144-.976*f,x=w*cos(a),z=w*sin(a),point=V(x,y,z)
 if(last)line(last,point,.004,0x6f5425);last=point
 if(i%2)bulb(x,y,z,.017+rand()*.008)
 else ball(x,y,z,.014,.014,.014,lit)
 if(i%4===0){
 let b=.052+rand()*.05,m=ornaments[[0,1,0,2,3,1,3][i/4%7]]
 let ba=mesh(geos.bauble??=new T.SphereGeometry(1,32,20),m,x,y-.142,z);ba.scale.setScalar(b)
 cone(x,y-.142+b,z,.021,.025,.03,giltEdge)
 line(point,V(x,y-.142+b,z),.003,brass)
 if(i%12===0)ring(fixed,x,y-.142,z,b*1.001,.0026,giltEdge).rotation.x=PI/2
 }
}
for(let j=0;j<7;j++){
 let y=1.06+j*.348,a=1.57+sin(j*2.43+.65)*.88,w=1.185-(y-.64)*.342
 let p=cluster(w*cos(a),y,w*sin(a));p.rotation.y=PI/2-a
 bowAt(p,0,0,0,.177-j*.008,ribbonRed,-.19,.15*sin(j))
}
const starPts=[]
for(let i=0;i<10;i++){
 let a=i*PI/5,w=i%2?.104:.278
 starPts.push(V(w*sin(a),w*cos(a),0))
}
const goldStar=[flat(0xffbb4e),flat(0xfff4be)]
for(let i=0;i<10;i++){
 let v=starPts[i],b=starPts[(i+1)%10]
 let g=new T.BufferGeometry().setFromPoints([b,v,V(0,0,.126)])
 goldStar[i%2].side=T.DoubleSide;mesh(g,goldStar[i%2],0,3.799,.035)
}
gleam(0,3.799,.21,1.33,0xffae3c,.91)
hit('Pino',0,2,0,1.62,3.42,1.28)
const stripes=painted((c,n)=>{
 c.fillStyle='#f6d9a5';c.fillRect(0,0,n,n)
 for(let j=-12;j<15;j++){c.fillStyle='#a43130';c.save();c.rotate(.76);c.fillRect(j*53,-n,12,n*2);c.restore()}
 grain(c,n,28000)
})
for(let [x,z,w,h,c,b,angle] of [[-.77,.64,.47,.4,red,cream,.26],[.72,.72,.51,.56,stripes,ribbonRed,-.14],[-.508,1.14,.35,.26,0x16514a,ribbonGold,.16],[.09,1.16,.63,.42,wrap,finish(0xe9a3b4,.29,.19),0],[.7,1.33,.32,.24,brass,ribbonRed,-.34]]){
 let p=cluster(x,.021,z);p.rotation.y=angle
 shadow(x,z,w*2.3,w*2.3)
 box(0,(h-.1)/2,0,w,h-.1,w,c,p,.012);box(0,h-.051,0,w+.024,.102,w+.024,c,p,.009)
 box(0,h-.101,0,w+.026,.008,w+.026,brass,p)
 for(let i of [-1,1])box(0,h/2,0,i===1?w+.035:.13*w,h+(i===1?.016:.026),i===1?.13*w:w+.035,b,p,.004)
 bowAt(p,0,h+.043,0,w*.322,b===cream?linen:b,-.65,-.04)
}
let label=tex(c=>{c.fillStyle='#fff0ca';c.fillRect(0,0,512,160);c.strokeStyle='#bd864b';c.lineWidth=5;c.strokeRect(10,10,492,140);c.fillStyle='#772332';c.font='italic 76px Georgia';c.textAlign='center';c.fillText(data.nombre,256,105,446)},512,160)
front(.09,.241,1.509,.389,.122,label,fixed,true).rotation.z=-.088
hit('Regalo',.09,.28,1.2,.7,.59,.7)
hit('Otros',0,.3,.99,2.13,.61,.89)



// Corona y guirnalda de abeto
for(let i=0;i<=136;i++){
 let x=-3.4+i*.05,y=4.52-.355*Math.abs(sin(x*1.16))
 let p=V(x,y,-1.01)
 sprig(fixed,p,p.clone().add(V(.26*Math.sign(x||1),rand()*.45-.28,.117)),.29,V(0,1,.35))
 if(i%5===0)bulb(x,y-.075,-.814,.026)
 if(i%7===0)ball(x,y,-.831,.051,.051,.051,ornaments[0])
}
for(let x of [-2.68,0,2.68])bowAt(fixed,x,4.44,-.756,.264,ribbonRed)
let X=1.89
const stoneMap=tex((c,n)=>{
 c.fillStyle='#a18c80';c.fillRect(0,0,n,n)
 for(let i=0;i<5000;i++){
 let x=rand()*n,y=rand()*n,d=rand()**3*41+1
 c.fillStyle=i%2?'#5737240e':'#fce0ab10'
 c.beginPath();c.ellipse(x,y,d,d*.57,0,0,tau);c.fill()}
 grain(c,n,56000)
},512)
const stone=[0xb79172,0xa37a69,0xe1b89b,0xbe9489,0xc9aa81].map(color=>{
 let m=finish(color,.88,0,stoneMap);m.bumpMap=stoneMap;m.bumpScale=.013;return m})
function rubble(){return stone[Math.floor(rand()*stone.length)]}
box(X,2.967,-.977,1.955,2.94,.635,0x3c2525)
for(let j=0;j<12;j++){
 let x=-.992
 while(x<.99){
 let w=.32+rand()*.49
 if(x+w>.726)w=.992-x
 box(X+x+w/2,1.715+j*.238,-.621,w-.012,.232,.102+rand()*.062,rubble(),fixed,.024)
 x+=w
 }
}
box(X,.72,-.51,1.71,1.36,.19,0x170e17)
for(let j=0;j<5;j++)for(let s of [-1,1])box(X+s*.807,.211+j*.226,-.357,.414,.219,.87,rubble(),fixed,.024)
for(let i=0;i<5;i++)box(X+(i-2)*.31,1.318,-.318,.303,.253,.78,rubble(),fixed,.016)
for(let j=0;j<11;j++){
 let a=.097+j*.294
 box(X+.72*cos(a),.76+.535*sin(a),.145,.192,j===5?.275:.234,.154,rubble(),fixed,.017).rotation.z=a-1.57
}
box(X,.085,-.27,2.218,.164,1.36,stone[1],fixed,.035)
box(X,.167,-.27,2.257,.055,1.389,stone[3],fixed,.02)
box(X,1.514,-.36,2.27,.164,1.245,cherry,fixed,.036)
for(let h of [1.397,1.452,1.57,1.612])box(X,h,-.36,2.34,.044,1.29,walnut,fixed,.014)
for(let y of [1.478,1.55])box(X,y,.268,2.119,.009,.018,brass)
for(let j=0;j<5;j++)line(V(X-.48,.271+j*.029,-.21+j*.11),V(X+.46,.278+j*.021,.24-j*.102),.075,0x311719)
for(let i=0;i<9;i++){
 let x=X-.556+i*.139
 line(V(x,.21,.339),V(x,.47,.339),.012,metal)
 ball(x,.479,.339,.022,.028,.022,brass)
}
for(let h of [.254,.417])line(V(X-.605,h,.339),V(X+.605,h,.339),.021,metal)
for(let s of [-1,1]){
 let p=cluster(X+s*.784,1.575,.325);p.rotation.z=s*.17
 ring(p,0,-.05,0,.05,.012,brass)
 box(0,-.301,0,.228,.438,.085,velvet,p,.041)
 box(s*.063,-.505,0,.355,.155,.118,velvet,p,.058)
 box(0,-.139,0,.266,.112,.119,linen,p,.051)
 ball(s*.213,-.499,0,.062,.081,.06,linen,p)
 for(let j=0;j<6;j++){
 let a=j*PI/3;line(V(0,-.299,.048),V(.077*cos(a),-.299+.077*sin(a),.048),.007,linen,p)}
 for(let j=0;j<2;j++){
 let x=X+s*(.709+j*.177),y=.251+j*.151
 cone(x,1.656,-.024,.095,.103,.046,brass)
 cone(x,1.676+y/2,-.024,.066,.068,y,cream)
 ball(x,1.734+y,-.024,.023,.068,.023,lit);gleam(x,1.719+y,.005,.532,0xffae49,.77)}
}
for(let i=0;i<92;i++){
 let a=i*tau/92,x=X+.547*cos(a),y=3.24+.547*sin(a)
 sprig(fixed,V(x,y,-.444),V(x-.277*sin(a)+cos(a)*(rand()-.5)*.32,y+.277*cos(a)+sin(a)*(rand()-.5)*.32,-.341),.31,V(cos(a),sin(a),.1))
 if(i%5===0)bulb(x,y,-.293,.016)
 if(i%9===0)ball(x,y,-.322,.066,.066,.066,ornaments[i%2])
}
bowAt(fixed,X,2.717,-.28,.203,ribbonRed)

// Llamas escalonadas con ruido animado y bordes translúcidos
let time={value:0}
for(let j=0;j<3;j++){
 let mat=new T.ShaderMaterial({
 uniforms:{t:time,seed:{value:j*5.3}},transparent:true,depthWrite:false,side:T.DoubleSide,
 vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 v;uniform float t,seed;
 float hash(vec2 p){return fract(sin(dot(p,vec2(53.27,97.18)))*2078.2);}
 float noise(vec2 p){vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
 return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+1.),b.x),b.y);}
 void main(){
 vec2 p=v*vec2(7.,3.)+vec2(seed,-t*2.1);
 float n=noise(p)+.44*noise(p*2.7)+.17*noise(p*6.);
 float x=abs(v.x-.5+.075*sin(t*3.+v.y*7.)*v.y);
 float heat=(1.02-1.25*v.y-2.3*x*x+.74*(n-.8))*smoothstep(0.,.08,v.y)*(1.-smoothstep(.32,.5,x));
 vec3 col=mix(vec3(1.,.17,.015),vec3(1.,.74,.11),smoothstep(.07,.42,heat));
 col=mix(col,vec3(1.,.98,.67),smoothstep(.49,.84,heat));
 gl_FragColor=vec4(col,smoothstep(.03,.27,heat));}`
 })
 mesh(new T.PlaneGeometry(1.19,.96-j*.09),mat,X,.723-j*.045,-.27+j*.21,scene)
}
let embers=[]
for(let i=0;i<20;i++)embers.push(ball(X,.45,.19,.009,.014,.009,lit,scene))
glow(X,.63,.25,1.66)
hit('Chimenea',X,.76,-.16,2,1.52,1)

// Receptor de nogal. Las piezas móviles pertenecen a la misma escena que la sala.
const keys=[],knobs=[],touchZones=[]
function receiverZone(x,y,z,w,h,action,part){
 let o=box(x,y,z,w,h,.035,new T.MeshBasicMaterial({visible:false}),scene)
 o.userData={action,part};touchZones.push(o)
}
box(X,1.994,-.022,1.162,.719,.466,cherry,fixed,.094)
box(X,1.668,-.012,1.206,.071,.49,ebony,fixed,.019)
box(X,1.995,.202,1.085,.642,.05,brass,fixed,.024)
box(X,1.995,.225,1.067,.623,.035,ebony,fixed,.017)
const weave=tex((c,n)=>{
 c.fillStyle='#301d16';c.fillRect(0,0,n,n)
 for(let i=0;i<n;i+=7){
 c.fillStyle='#a36d3a';c.fillRect(i,0,4,n)
 c.fillStyle='#28190f';c.fillRect(0,i,n,4)
 c.fillStyle='#f7c584';c.fillRect(0,i,n,1)}
},512)
front(X,2.208,.246,.996,.136,weave)
for(let i=-9;i<=9;i++){
 box(X+.05*i,2.208,.251,.013,.142,.019,cherry,fixed,.005)
 box(X+.05*i,2.208,.262,.003,.142,.002,brass)
}
for(let y of [2.135,2.28])box(X,y,.26,1.016,.008,.01,giltEdge)
box(X,2.031,.247,.985,.169,.034,brass,fixed,.012)
box(X,2.031,.263,.966,.153,.016,metal,fixed,.006)
const scaleMap=tex(()=>{},1200,180)
const dialGlass=front(X,2.031,.273,.944,.141,scaleMap,fixed,true)
function drawDial(title,no,total,on){
 const c=scaleMap.image.getContext('2d'),g=c.createLinearGradient(0,0,0,180)
 g.addColorStop(0,'#bc752f');g.addColorStop(.19,'#ffe9a3');g.addColorStop(.79,'#ffd07d');g.addColorStop(1,'#b36b2e')
 c.fillStyle=g;c.fillRect(0,0,1200,180)
 c.fillStyle='#4b210e'
 for(let i=0;i<=110;i++)c.fillRect(50+i*10,134,2,i%5?10:23)
 c.font='bold 59px Georgia';c.textAlign='center';c.fillText(title,566,98,833)
 c.font='bold 35px Georgia';c.fillText(no+' / '+total,1097,94,135)
 c.fillStyle=on?'#a72413':'#603724';c.beginPath();c.arc(74,73,14,0,tau);c.fill()
 c.fillStyle='#af200e';c.fillRect(50+1100*(no-.5)/Math.max(total,1),116,6,52)
 scaleMap.needsUpdate=true
}
box(X,1.818,.243,.61,.194,.049,metal,fixed,.019)
const keyMats=[finish(0xffe4ac,.36),finish(0xe5ad60,.33,.18),finish(0xffe4ac,.36)]
const glyphs=[]
for(let s of [-1,0,1]){
 let x=X+s*.196,p=cluster(x,1.819,.286,scene)
 box(0,0,0,.18,.156,.098,keyMats[s+1],p,.024)
 box(0,-.079,-.009,.147,.006,.047,brass,p)
 let mark=cluster(0,0,.052,p);keys.push(p)
 const ink=flat(0x4e271a)
 function symbol(isPause=false){
  let g=cluster(0,0,0,mark)
  if(isPause){for(let i of [-1,1])box(i*.018,0,0,.022,.074,.004,ink,g)}
  else{
   let shape=new T.Shape()
   shape.moveTo(-.028,-.04);shape.lineTo(.036,0);shape.lineTo(-.028,.04);shape.closePath()
   mesh(new T.ShapeGeometry(shape),ink,0,0,0,g)
   if(s){box(.04,0,0,.012,.076,.003,ink,g);g.position.x=-.008}
   if(s<0){g.rotation.z=PI;g.position.x=.008}
  }
  return g
 }
 let icon=symbol()
 if(!s){glyphs.push(icon,symbol(true));glyphs[1].visible=false}
 receiverZone(x,1.818,.335,.196,.204,s,p)
}
for(let s of [-1,1]){
 let x=X+s*.411,p=cluster(x,1.817,.256,scene)
 for(let [z,radius,m] of [[.007,.106,brass],[.03,.095,ebony],[.059,.084,giltEdge],[.078,.071,walnut]]){
  cone(0,0,z,radius,radius,.026,m,p).rotation.x=PI/2}
 ring(p,0,0,.093,.06,.003,brass)
 box(0,.045,.094,.006,.036,.003,cream,p)
 let symbol=tex((c,n)=>{c.fillStyle='#ffe0a1';c.font='bold 100px Georgia';c.textAlign='center';c.fillText(s===-1?'−':'+',64,96)})
 front(x,1.817,.356,.069,.069,symbol,scene,true)
 knobs.push(p);receiverZone(x,1.817,.349,.214,.224,s*2,p)
}
hit('Radio',X,1.99,0,1.21,.78,.75)
let dialDelay,radioLevel=.7,returnView='Chimenea',pressKey=null,pressTime=0
function tuneRadio(action){
 initAudio()
 if(Math.abs(action)===2){
 radioLevel=Math.max(0,Math.min(1,Math.round((radioLevel+action*.05)*10)/10))
 volume();mixSound()
 clearTimeout(dialDelay)
 drawDial('Volumen  ·  '+Math.round(radioLevel*100)+' %',Math.max(0,index)+1,tracks.length,playing)
 dialDelay=setTimeout(showTrack,1200)
 msg('Volumen de la radio · '+Math.round(radioLevel*100)+' %')
 }else{
 let p=keys[action+1];pressKey=p;pressTime=performance.now()
 music(action)
 }
}
function updateReceiver(k){
 for(let p of keys){
 let t=(performance.now()-pressTime)/265
 p.position.z=.286-(p===pressKey&&t<1?.032*Math.sin(t*PI):0)
 }
 for(let p of knobs)p.rotation.z+=((.5-radioLevel)*4.5-p.rotation.z)*k
}
function touchReceiver(e){
 aimRay(e)
 const hitKey=ray.intersectObjects(touchZones,false)[0]
 if(hitKey)tuneRadio(hitKey.object.userData.action)
}



// Televisor de sobremesa. Orientado hacia el sillón.
const tvX=2.60,tvZ=2.52,tvYaw=-1.32,tvY=1.27
const tv=cluster(tvX,0,tvZ)
tv.rotation.y=tvYaw
const tvControl=cluster(tvX,0,tvZ,scene)
tvControl.rotation.y=tvYaw
light(2.38,2.43,3.56,0xffc585,.94)
const tvDark=finish(0x231917,.42,.12),tvTrim=finish(0xe7b777,.28,.47)
shadow(tvX,tvZ,2.34,1.98)
for(let side of [-1,1])for(let back of [-1,1]){
 const foot=cluster(side*.597,.03,back*.268,tv)
 foot.rotation.z=side*.135
 turnWood(foot,0,0,0,[[.037,0],[.044,.02],[.056,.267],[.081,.32]],walnut)
 cone(0,.057,0,.041,.042,.059,brass,foot)
}
box(0,.484,0,1.51,.403,.735,walnut,tv,.036)
box(0,.692,0,1.606,.081,.79,cherry,tv,.027)
box(0,.656,0,1.575,.013,.772,brass,tv)

box(0,.762,0,1.21,.071,.56,ebony,tv,.023)
box(0,tvY,0,1.432,.969,.677,cherry,tv,.093)
box(0,tvY,.318,1.347,.879,.081,tvTrim,tv,.038)
box(0,tvY,.345,1.32,.849,.052,tvDark,tv,.025)
box(-.11,tvY,.37,1.042,.79,.053,brass,tv,.026)
box(-.11,tvY,.388,1.016,.767,.051,tvDark,tv,.025)
box(.528,tvY,.377,.218,.798,.044,walnut,tv,.021)
for(let j=0;j<9;j++)box(.529,1.032+j*.019,.403,.162,.009,.009,metal,tv,.004)
for(let y of [1.523,1.294]){
 cone(.53,y,.416,.084,.084,.038,tvTrim,tv).rotation.x=PI/2
 cone(.53,y,.45,.073,.073,.057,ebony,tv).rotation.x=PI/2
 ring(tv,.53,y,.481,.061,.004,brass)
 for(let j=0;j<12;j++){
 let a=j*PI/6
 ball(.53+.094*cos(a),y+.094*sin(a),.404,.004,.004,.003,giltEdge,tv)
 }
}
const knobTV=cluster(.53,1.523,.484,tvControl)
box(0,.032,0,.009,.046,.005,giltEdge,knobTV)
const muteTV=cluster(.53,1.294,.484,tvControl)
box(0,.032,0,.009,.046,.005,giltEdge,muteTV)
const pilot=flat(0xa52616)
ball(.53,.951,.407,.017,.017,.013,pilot,tv)
const tvBadge=tex(c=>{c.fillStyle='#f6c180';c.textAlign='center';c.font='italic bold 46px Georgia';c.fillText('Aurora',128,53)},256,72)
front(.53,1.676,.374,.174,.049,tvBadge,tv,true)
ball(.04,1.752,-.119,.18,.067,.113,ebony,tv)
for(let s of [-1,1]){
 let a=V(.04+s*.045,1.79,-.11),b=V(.04+s*.519,2.206+(s>0?.11:0),-.155)
 line(a,b,.009,metal,tv);line(a,a.clone().lerp(b,.49),.014,brass,tv)
 ball(...b,.019,.019,.019,brass,tv)
}
// Cristal curvo y máscara de esquinas. Se conserva la proporción del video.
const dvds=(Array.isArray(data.dvds)?data.dvds:[]).filter(d=>typeof d?.video==='string'&&d.video.trim()).map((d,i)=>({...d,titulo:d.titulo||'DVD '+(i+1)}))
if(!dvds.length&&typeof data.video==='string'&&data.video.trim())dvds.push({titulo:'DVD 1',video:data.video})
const screenUniforms={tick:time,movie:{value:null},tvSignal:{value:0},ratio:{value:4/3}}
const glassTV=new T.ShaderMaterial({uniforms:screenUniforms,side:T.DoubleSide,
 vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 st;uniform sampler2D movie;uniform float tick,tvSignal,ratio;
 void main(){
 vec2 p=st*2.-1.;
 float q=pow(abs(p.x),7.)+pow(abs(p.y),7.);
 if(q>1.)discard;
 vec3 c=mix(vec3(.068,.092,.102),vec3(.205,.257,.252),st.y);
 c+=vec3(.047,.057,.059)*(1.-length(p));
 c+=vec3(.085,.085,.09)*smoothstep(.57,.98,st.y-.21*st.x);
 c+=vec3(.204,.12,.05)*exp(-13.*length((p+vec2(.78,.51))*vec2(.85,.52)));
 c+=vec3(.06,.08,.103)*smoothstep(.96,.985,st.y-.125*st.x);
 c*=1.-.59*q;
 if(tvSignal>-.5&&tvSignal<.5){
 float grain=fract(sin(dot(floor(st*vec2(360.,270.)),vec2(12.9898,78.233))+floor(tick*23.))*43758.54);
 float scan=sin(st.y*780.)*.018+.024*sin(st.y*12.-tick*1.2);
 c=c*.36+vec3(.022,.184,.85)*(.94-.21*dot(p,p)+scan)+.042*grain;
 }
 if(tvSignal>.5){
 vec2 t=p*(.982+.022*dot(p,p))*max(vec2(1.),vec2(1.35/ratio,ratio/1.35));
 vec3 glass=c;
 vec3 signal=texture2D(movie,.5+.5*t).rgb;
 float line=.949+.051*cos(gl_FragCoord.y*2.0944);
 float mask=.018*sin(gl_FragCoord.x*2.0944);
 float band=.012*sin(st.y*12.-tick*1.25);
 signal*=vec3(1.04+mask,1.02,.998-mask)*(line+band)*(1.-.092*dot(p,p));
 c=(max(abs(t.x),abs(t.y))>1.?vec3(.008):signal)+glass*.065;
 }
 gl_FragColor=vec4(c,1.);}`})
const screenTV=surface(tvControl,glassTV,40,28,(u,v)=>[-.11+(u-.5)*.984,tvY+(.5-v)*.729,.415+.059*sin(u*PI)*sin(v*PI)])
const tvTargets=[]
function zoneTV(x,y,z,w,h,d,action){
 let m=box(x,y,z,w,h,d,new T.MeshBasicMaterial({visible:false}),tvControl)
 m.name=action;tvTargets.push(m);return m
}
targets.push(zoneTV(0,1.26,0,1.45,1,.72,'TV'))
zoneTV(.535,1.296,.47,.247,.219,.09,'mute')
zoneTV(.535,1.533,.47,.247,.234,.09,'power')
zoneTV(-.11,tvY,.421,1.034,.799,.162,'screen')
zoneTV(0,.49,.445,1.29,.255,.072,'deck')
let movie=null,tvReturn='Entrada',tvPower=true,tvMuted=false,disc=null,hiss
// Reproductor integrado en el mueble y bandeja telescópica.
const chassis=finish(0x242029,.43,.42),carbon=finish(0x100e16,.48,.13)
box(0,.49,.375,1.31,.262,.108,chassis,tv,.021)
box(0,.49,.429,1.252,.203,.012,carbon,tv,.005)
for(let y of [.384,.595])box(0,y,.436,1.27,.005,.006,brass,tv)
box(-.119,.49,.44,.685,.091,.018,flat(0x08060b),tv)
const tray=cluster(-.119,.486,.44,tvControl)
box(0,0,-.24,.627,.028,.46,chassis,tray,.009)
cone(0,.015,-.23,.203,.203,.004,carbon,tray)
ring(tray,0,.018,-.23,.19,.003,metal).rotation.x=PI/2
box(0,0,0,.667,.079,.036,chassis,tray,.01)
box(0,.021,.019,.55,.003,.003,tvTrim,tray)
const displayDVD=tex((c,w,h)=>{
 c.fillStyle='#11171a';c.fillRect(0,0,w,h)
 c.fillStyle='#9dfcdb';c.font='bold 59px monospace';c.textAlign='center';c.fillText('DVD  ▸',w/2,72)
},300,100)
mesh(new T.PlaneGeometry(.211,.072),new T.MeshBasicMaterial({map:displayDVD}),.372,.49,.441,tv)
for(let x of [-.545,.55]){
 cone(x,.49,.45,.042,.042,.028,brass,tv).rotation.x=PI/2
 cone(x,.49,.466,.032,.032,.01,chassis,tv).rotation.x=PI/2
}
ball(-.545,.49,.473,.01,.01,.005,flat(0x8feccb),tv)
for(let i=0;i<3;i++)box(.55,.481+i*.009,.474,.032-i*.009,.005,.003,lit,tv)

// La caja, la bisagra y el disco comparten el espacio local del televisor.
const jewel=cluster(0,0,0,tvControl),caseLid=cluster(-.211,0,.016,jewel)
const resin=finish(0x181827,.29,.2),inlay=finish(0x3e2030,.45,.21)
box(0,0,-.016,.427,.607,.032,resin,jewel,.014)
box(0,0,.001,.405,.58,.009,inlay,jewel,.004)
box(.211,0,.013,.424,.607,.026,resin,caseLid,.012)
cone(0,0,0,.013,.013,.584,resin,caseLid)
for(let y of [-.273,.273])cone(0,y,0,.014,.014,.029,brass,caseLid)
for(let y of [-.27,.27])for(let x of [-.176,.176])box(x,y,.01,.036,.006,.01,brass,jewel)
ring(jewel,0,0,.01,.189,.006,resin)
cone(0,0,.015,.021,.021,.029,metal,jewel).rotation.x=PI/2
const sleeve=new T.MeshBasicMaterial(),liner=new T.MeshBasicMaterial()
mesh(new T.PlaneGeometry(.402,.576),sleeve,.211,0,.027,caseLid)
mesh(new T.PlaneGeometry(.397,.569),liner,.211,0,-.002,caseLid).rotation.y=PI
const vinyl=cluster(0,0,0,tvControl)
const foil=new T.MeshBasicMaterial({side:T.DoubleSide})
mesh(new T.RingGeometry(.022,.178,100),foil,0,0,0,vinyl)
ring(vinyl,0,0,0,.178,.002,tvTrim)
ring(vinyl,0,0,0,.023,.002,brass)
ring(vinyl,0,0,.001,.043,.0014,tvTrim)
jewel.visible=vinyl.visible=false
let pick=0,modeDVD='',openingDVD=0,hand=null,discLift=0,discFlight=0,grab=0
const easeDVD=x=>{x=T.MathUtils.clamp(x,0,1);return x*x*(3-2*x)}
function setArt(mat,map){mat.map?.dispose();mat.map=map;mat.needsUpdate=true}
function decorate(item){
 const title=item.titulo
 function art(c,w,h,inside){
  let g=c.createLinearGradient(0,0,w,h)
  g.addColorStop(0,inside?'#48292b':'#07372e');g.addColorStop(1,inside?'#a25f72':'#087554')
  c.fillStyle=g;c.fillRect(0,0,w,h)
  c.strokeStyle='#efc67d';c.lineWidth=3;c.strokeRect(19,19,w-38,h-38)
  c.lineWidth=1;c.strokeRect(26,26,w-52,h-52)
  for(let i=0;i<122;i++){c.fillStyle='#fff1bd99';c.beginPath();c.arc(34+(i*73)%440,35+(i*i*11)%646,1+i%3,0,tau);c.fill()}
  c.textAlign='center';c.fillStyle='#ffdf9e';c.font='bold 24px Georgia';c.fillText('D  V  D',256,90)
  flake(c,256,257,inside?111:85,'#ffdb94')
  c.font='italic 52px Georgia';c.fillText(title,256,457,419)
  c.font='20px Georgia';c.fillText('✦     D I C I E M B R E     ✦',256,525)
  for(let i=0;i<15;i++){
   const x=i*33+30,y=692
   c.fillStyle=i%2?'#081622':'#132337'
   for(let j=0;j<3;j++){c.beginPath();c.moveTo(Math.max(29,x-31),y-j*21);c.lineTo(x,y-62-j*21-i%4*11);c.lineTo(Math.min(483,x+31),y-j*21);c.fill()}
  }
 }
 setArt(sleeve,tex((...args)=>art(...args,false),512,732))
 setArt(liner,tex((...args)=>art(...args,true),512,732))
 if(item.caratula){
  const current=sleeve.map,img=new Image()
  img.crossOrigin='anonymous'
  img.onload=()=>{
   if(current!==sleeve.map)return
   const c=current.image.getContext('2d'),s=Math.max(512/img.width,732/img.height)
   c.drawImage(img,(512-img.width*s)/2,(732-img.height*s)/2,img.width*s,img.height*s);current.needsUpdate=true
  }
  img.src=item.caratula
 }
 setArt(foil,tex((c,n)=>{
  const g=c.createConicGradient(.45,256,256)
  ;['#7183a5','#d6ffff','#ffbdd8','#fcf8be','#677693','#b2f5e5','#e2dfff','#fef0c0','#7183a5'].forEach((v,i)=>g.addColorStop(i/8,v))
  c.fillStyle=g;c.fillRect(0,0,n,n)
  for(let j=64;j<256;j+=4){c.strokeStyle='#fff5e02b';c.beginPath();c.arc(256,256,j,0,tau);c.stroke()}
  c.fillStyle='#531b32';c.beginPath();c.arc(256,256,190,0,tau);c.fill()
  c.strokeStyle='#ffd691';c.lineWidth=3;c.stroke()
  c.fillStyle='#ffdfaa';c.textAlign='center';c.font='italic 35px Georgia';c.fillText(title,256,167,272)
  c.font='bold 28px Georgia';c.fillText('D V D',256,385)
  flake(c,120,256,25,'#ffdfaa');flake(c,392,256,25,'#ffdfaa')
  c.fillStyle='#22212b';c.beginPath();c.arc(256,256,60,0,tau);c.fill()
 },512))
}
function caseMenu(){
 clearTimeout(delay);nav.replaceChildren()
 $('#heading').textContent=dvds[pick].titulo
 if(modeDVD==='insert'){hint.textContent='Insertando el disco…';return}
 button(nav,'‹ Volver',cancelCase)
 if(modeDVD==='open'){
  hint.textContent='Desliza el disco hacia arriba'
  button(nav,'Sacar disco',launchDisc)
 }else{
  hint.textContent='Desliza la tapa hacia la izquierda'
  if(dvds.length>1)button(nav,'◀',()=>showCase(-1))
  button(nav,'Abrir caja',()=>{modeDVD='unfold'})
  if(dvds.length>1)button(nav,'▶',()=>showCase(1))
  if(disc)button(nav,'Expulsar',()=>{blueScreen();caseMenu()})
 }
}
function showCase(delta=0){
 pick=(pick+delta+dvds.length)%dvds.length
 decorate(dvds[pick])
 grab=openingDVD=discLift=discFlight=0;hand=null;modeDVD='closed'
 jewel.visible=vinyl.visible=true
 frameView('TV');caseMenu()
}
function cancelCase(){
 modeDVD='';hand=null;jewel.visible=vinyl.visible=false
 tray.position.z=.44
 frameView('TV');nav.replaceChildren();tvPanel()
}
function browseDVD(){
 if(!dvds.length){msg('Aún no hay películas en la colección');return}
 showCase()
}
function launchDisc(){
 if(modeDVD!=='open')return
 hand=null;modeDVD='insert';discFlight=0;caseMenu();frameView('TV')
}
canvas.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||!['closed','open'].includes(modeDVD)||modal.open)return
 aimRay(e)
 const target=modeDVD==='closed'?caseLid:vinyl
 if(!ray.intersectObject(target,true).length&&!(target===vinyl&&ray.ray.distanceToPoint(vinyl.getWorldPosition(V()))<.18*vinyl.scale.x))return
 hand={x:e.clientX,y:e.clientY,id:e.pointerId};canvas.setPointerCapture(e.pointerId)
})
canvas.addEventListener('pointermove',e=>{
 if(!hand||hand.id!==e.pointerId)return
 const unit=Math.min(screenW,screenH)
 if(modeDVD==='closed')openingDVD=T.MathUtils.clamp((hand.x-e.clientX)/(.36*unit),0,1)
 else discLift=T.MathUtils.clamp((hand.y-e.clientY)/(.21*unit),0,1)
})
canvas.addEventListener('pointerup',e=>{
 if(!hand||hand.id!==e.pointerId)return
 hand=null
 if(modeDVD==='closed'&&openingDVD>.35)modeDVD='unfold'
 if(modeDVD==='open'&&discLift>.32)launchDisc()
})
canvas.addEventListener('lostpointercapture',()=>{hand=null})
function animateCase(dt){
 if(!modeDVD)return
 grab=Math.min(1,grab+dt*1.75)
 if(modeDVD==='unfold'){
  openingDVD=Math.min(1,openingDVD+dt*1.8)
  if(openingDVD===1){modeDVD='open';caseMenu()}
 }
 if(!hand&&modeDVD==='closed')openingDVD=Math.max(0,openingDVD-dt*2)
 if(!hand&&modeDVD==='open')discLift=Math.max(0,discLift-dt*3)
 if(modeDVD==='insert'){discFlight+=dt;discLift=Math.min(1,discLift+dt*4)}
 const a=easeDVD(grab),p=easeDVD(openingDVD),f=easeDVD((discFlight-.25)/1.08),slide=easeDVD((discFlight-1.55)/.66)
 const vanish=easeDVD((discFlight-.23)/.62)
 const size=cam.aspect<1?Math.min(1.5,.9/cam.aspect):1
 jewel.position.set(.211*p*size-1.4*vanish,1.14-.62*(1-a)-.35*vanish,1.16-.27*(1-a))
 jewel.scale.setScalar(size*(.78+.22*a))
 jewel.rotation.set(-.29,.42*(1-a)-.11+.11*p,-.12*(1-a)-.04*(1-p))
 caseLid.rotation.y=-p*3.02
 jewel.visible=vanish<1
 tray.position.z=.44+.52*(easeDVD(discFlight/.68)-slide)
 const local=V(0,.08*discLift,.017+.194*discLift).multiplyScalar(jewel.scale.x).applyQuaternion(jewel.quaternion)
 local.add(V(.211*p*size,1.14-.62*(1-a),jewel.position.z))
 vinyl.position.copy(local).lerp(V(-.119,.512,tray.position.z-.23),f)
 vinyl.position.y+=.14*sin(PI*f)
 vinyl.rotation.set(jewel.rotation.x*(1-f)-PI/2*f,jewel.rotation.y*(1-f),jewel.rotation.z*(1-f)+.3*sin(PI*f))
 vinyl.scale.setScalar(jewel.scale.x*(1-f)+f)
 if(discFlight>2.3){
  const item=dvds[pick];cancelCase()
  const id=youtubeID(item.video)
  if(id)openYT(id);else insertDVD(item)
 }
}
function youtubeID(url){
 try{
  const u=new URL(url),domain=u.hostname.replace(/^(www\.|m\.)/,'')
  const key=domain==='youtu.be'?u.pathname.slice(1):domain==='youtube.com'?u.searchParams.get('v')||u.pathname.match(/^\/(?:embed|shorts)\/([^/]+)/)?.[1]:''
  return /^[\w-]{11}$/.test(key||'')?key:''
 }catch{return ''}
}
const ytDialog=$('#ytDialog')
function openYT(id){
 tvPower=true;blueScreen()
 $('#externalYT').href='https://www.youtube.com/watch?v='+id
 const frame=$('#ytFrame')
 frame.hidden=location.protocol==='file:'
 if(!frame.hidden)frame.src='https://www.youtube.com/embed/'+id+'?playsinline=1&autoplay=1'
 $('#ytHelp').textContent=frame.hidden?'Para probar YouTube dentro de la sala, abre el proyecto desde un servidor web.':'Si el video no inicia, pulsa ▶ o ábrelo en YouTube.'
 ytDialog.showModal();mixSound();volume()
}
$('#closeYT').onclick=()=>ytDialog.close()
ytDialog.onclose=()=>{$('#ytFrame').removeAttribute('src');mixSound();volume()}




function setupHiss(){
 const buffer=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
 const pcm=buffer.getChannelData(0)
 for(let i=0;i<pcm.length;i++)pcm[i]=Math.random()*2-1
 const noise=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
 noise.buffer=buffer;noise.loop=true
 filter.type='lowpass';filter.frequency.value=3800
 hiss=ctx.createGain();hiss.gain.value=0
 noise.connect(filter);filter.connect(hiss);hiss.connect(fxBus);noise.start()
}
// Con la cámara fija, reutilizar el mueble y dibujar solo el cristal sobre él.
const tvPass=new T.Scene(),screenCopy=new T.Mesh(screenTV.geometry,glassTV)
const copyMat=new T.ShaderMaterial({
 uniforms:{image:{value:null}},depthTest:false,depthWrite:false,
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:'uniform sampler2D image;varying vec2 v;void main(){gl_FragColor=texture2D(image,v);}'
})
const still=new T.Mesh(new T.PlaneGeometry(2,2),copyMat)
still.frustumCulled=false;still.renderOrder=-100
screenCopy.matrixAutoUpdate=false
tvPass.add(still,screenCopy)
let tvFrame=null,frameStamp=-1
function clearTVFrame(){
 tvFrame?.dispose()
 tvFrame=copyMat.uniforms.image.value=null;frameStamp=-1
}
function fixedTV(){
 return view==='TV'&&!modeDVD&&tvPower&&disc&&screenUniforms.tvSignal.value===1&&guide.hidden&&
 pos.distanceToSquared(goal)<.00045&&look.distanceToSquared(aim)<.00045
}
function paintTV(){
 const stamp='requestVideoFrameCallback' in movie?screenUniforms.movie.value.version:movie.currentTime
 if(!tvFrame){
  pos.copy(goal);look.copy(aim);cam.position.copy(pos);cam.lookAt(look)
  r.render(scene,cam)
  tvFrame=new T.FramebufferTexture(canvas.width,canvas.height)
  r.copyFramebufferToTexture(new T.Vector2(),tvFrame)
  copyMat.uniforms.image.value=tvFrame
  screenCopy.matrix.copy(screenTV.matrixWorld)
 }else if(stamp!==frameStamp)r.render(tvPass,cam)
 frameStamp=stamp
}
canvas.addEventListener('webglcontextrestored',clearTVFrame)
let tvLevel=.7,lastLevel=.7,tvGain=null
function adjustTV(amount){
 tvLevel=Math.min(1,Math.max(0,Math.round(((tvMuted?0:tvLevel)+amount)*10)/10))
 tvMuted=tvLevel===0
 if(!tvMuted)lastLevel=tvLevel
 tvStatus()
}
function applyTVVolume(){
 const level=tvMuted?0:tvLevel
 if(movie){
  movie.muted=tvMuted
  if(!tvGain){
   try{movie.volume=tvLevel}catch{}
   if(ctx&&movie.volume!==tvLevel&&movie.src&&(movie.src.startsWith('data:')||new URL(movie.src).origin===location.origin)){
    try{
     const gainNode=ctx.createGain()
     ctx.createMediaElementSource(movie).connect(gainNode);gainNode.connect(ctx.destination)
     tvGain=gainNode;movie.volume=1
    }catch{}
   }
  }
  if(tvGain)tvGain.gain.setTargetAtTime(level,ctx.currentTime,.02)
 }
 muteTV.rotation.z=1.95-3.9*level
 const meter=$('#levelTV')
 if(meter)meter.textContent=Math.round(level*100)+'%'
 const sound=$('#tvVolume')
 if(sound){
  sound.setAttribute('aria-label',tvMuted?'Activar audio':'Silenciar')
  sound.setAttribute('aria-pressed',String(tvMuted))
  sound.querySelector('path').setAttribute('d','M3 9h4l5-4v14l-5-4H3Z '+(tvMuted?'M16 9l6 6m0-6-6 6':'M16 8q4 4 0 8M19 5q7 7 0 14'))
 }
}
function tvButtons(){
 const group=document.createElement('div')
 group.id='tvLevels';group.setAttribute('role','group');group.setAttribute('aria-label','Volumen de la televisión')
 nav.append(group)
 button(group,'−',()=>adjustTV(-.1))
 group.lastChild.id='quieter';group.lastChild.setAttribute('aria-label','Bajar volumen')
 button(group,'',()=>operateTV('mute'))
 group.lastChild.id='tvVolume'
 group.lastChild.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path/></svg><span id="levelTV" aria-live="polite"></span>'
 button(group,'+',()=>adjustTV(.1))
 group.lastChild.id='louder';group.lastChild.setAttribute('aria-label','Subir volumen')
}

function tvStatus(){
 clearTVFrame();applyTVVolume()
 const playing=movie&&!movie.paused
 pilot.color.setHex(tvPower?0x9cffac:0xc4321c)
 knobTV.rotation.z=tvPower?-.84:.65

 if(view==='TV'&&!modeDVD){
  const toggle=$('#tvToggle')
  if(toggle)toggle.textContent=!tvPower?'Encender':!disc?'Apagar':playing?'Pausar':'Reanudar'

  $('#heading').textContent=disc&&tvPower?disc.titulo:'TV'
  views.TV[2]=!tvPower?'La tele está apagada':disc?'Toca la pantalla para reproducir o pausar':dvds.length?'Elige un DVD para comenzar':'Sin disco'
  clearTimeout(delay);hint.textContent=views.TV[2]
 }
 volume();mixSound()
}
function blueScreen(){
 movie?.pause();disc=null
 screenUniforms.tvSignal.value=tvPower?0:-1
 tvStatus()
}
function playDVD(){
 const selected=disc
 movie.play().catch(e=>{
  if(e.name==='AbortError'||selected!==disc)return
  tvStatus()
  if(view==='TV')msg('No se pudo reproducir el DVD')
 })
}
function insertDVD(item){

 if(!movie){
  movie=document.createElement('video')
movie.crossOrigin='anonymous'
  movie.playsInline=true;movie.setAttribute('playsinline','');movie.preload='none'
   movie.playsInline=true;
  movie.onloadedmetadata=()=>screenUniforms.ratio.value=movie.videoWidth/movie.videoHeight
  movie.onplaying=()=>{
   if(!tvPower||!disc||document.hidden){movie.pause();return}
   screenUniforms.tvSignal.value=1;tvStatus()
  }
  movie.onpause=tvStatus
  movie.onended=blueScreen
  movie.onerror=()=>{blueScreen();if(view==='TV')msg('No se pudo abrir el DVD')}
 }
 tvPower=true
 if(item!==disc){
  movie.pause();disc=item
  screenUniforms.tvSignal.value=0

  movie.src=item.video
  const texture=screenUniforms.movie.value||new T.VideoTexture(movie)
  texture.generateMipmaps=false;texture.minFilter=T.LinearFilter
  screenUniforms.movie.value=texture
 }
 movie.muted=tvMuted
 playDVD();tvStatus()
}
function operateTV(action){
 if(action==='deck'){browseDVD();return}
 if(action==='mute'){tvMuted=!tvMuted;if(!tvMuted)tvLevel=lastLevel;tvStatus();return}
 if(!tvPower){tvPower=true;screenUniforms.tvSignal.value=0;if(disc)playDVD();tvStatus();return}
 if(action==='power'){tvPower=false;movie?.pause();screenUniforms.tvSignal.value=-1;tvStatus();return}
 if(!disc){browseDVD();return}
 if(movie.paused)playDVD();else movie.pause()
}
function tvPanel(){
 button(nav,'‹ Volver',()=>travel(tvReturn))
 button(nav,'DVD',browseDVD)
 button(nav,'',()=>operateTV(disc?'screen':'power'));nav.lastChild.id='tvToggle'
 tvButtons()
 tvStatus()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)movie?.pause()})




// La cámara de entrada en vertical puede estar detrás de esta pared.
const foyer=cluster(0,0,7.92,scene)
box(0,2.63,.075,8.1,5.4,.15,wall,foyer)
for(let x of [-3.8,-2.8,-1.8,-.8,.2,3.64])box(x,2.57,-.05,.12,5.14,.11,walnut,foyer)
for(let y of [.13,1.04,4.93])box(0,y,-.075,7.94,.17,.14,cherry,foyer,.012)
const entryDoor=cluster(1.98,0,-.14,foyer)
box(0,1.72,0,2.02,3.44,.14,ebony,entryDoor)
box(0,1.69,-.08,1.84,3.32,.092,cherry,entryDoor,.015)
for(let s of [-1,1]){
 box(s*1.015,1.75,-.09,.179,3.5,.24,walnut,entryDoor,.022)
 box(s*.946,1.74,-.22,.018,3.48,.016,brass,entryDoor)
 for(let [y,h] of [[.74,1.07],[2.34,1.64]]){
  box(.418*s,y,-.132,.697,h,.026,ebony,entryDoor,.011)
  box(.418*s,y,-.16,.631,h-.07,.062,walnut,entryDoor,.026)
  box(.418*s,y,-.2,.509,h-.2,.021,cherry,entryDoor,.009)
 }
}
for(let [y,w,h] of [[3.46,2.22,.19],[3.605,2.35,.11],[3.68,2.42,.045]])box(0,y,-.12,w,h,.25,walnut,entryDoor,.015)
box(0,.028,-.106,2.14,.05,.27,brass,entryDoor)
box(-.755,1.53,-.227,.145,.341,.052,brass,entryDoor,.019)
ball(-.755,1.585,-.318,.092,.092,.094,tvTrim,entryDoor)
ball(-.755,1.433,-.258,.021,.028,.012,ebony,entryDoor)
light(1.44,2.78,6.26,0xffbd79,2.32)

// Merienda de diciembre
const tableModel=new T.Group(),tableDisplay=cluster(0,0,0,scene)
{
const table=cluster(.12,0,3.71,tableModel),top=cluster(0,.63,0,table)
const jade=finish(0x09624f,.26,.14),ivory=finish(0xfff6dd,.58),glaze=finish(0xe69aaa,.25,.07)
const wood=finish(0xb08a7d,.47,0,timber.map)
contact(tableDisplay,.12,.023,3.71,2.77,1.58)
for(const x of [-.78,.78])for(const z of [-.31,.31]){
 turnWood(table,x,.02,z,[[.052,0],[.071,.025],[.07,.065],[.042,.10],[.035,.3],[.056,.39],[.074,.43],[.052,.465],[.069,.55]],wood)
 cone(x,.116,z,.05,.05,.019,brass,table)
}
box(0,-.115,0,1.77,.125,.82,wood,top,.04)
box(0,-.059,0,1.99,.027,1.017,brass,top,.012)
box(0,-.038,0,2.02,.076,1.05,wood,top,.037)
box(0,.004,0,1.98,.009,.784,jade,top)
for(let s of [-1,1]){
 box(0,.009,s*.36,1.98,.002,.006,giltEdge,top)
 box(0,.009,s*.377,1.98,.002,.003,giltEdge,top)
}
function contact(p,x,y,z,w,d){
 const o=mesh(new T.PlaneGeometry(w,d),dark,x,y,z,p);o.rotation.x=-PI/2
}
const board=cluster(.00,.009,.085,top)
board.rotation.y=-.075
contact(top,0,.011,.085,1.74,1.13)
box(0,.029,0,1.01,.055,.603,cherry,board,.026)
box(0,.041,0,1.014,.007,.606,brass,board,.003)
const cheese=finish(0xffd070,.64),creamCheese=finish(0xffe7a3,.56),salami=finish(0xac3941,.59)
const fruit=finish(0x532139,.28),leaf=finish(0x377345,.62),bread=finish(0xe1a562,.7)
function oval(p,x,y,z,a,b,d,m){
 const o=mesh(geos.treat??=new T.SphereGeometry(1,10,7),m,x,y,z,p);o.scale.set(a,b,d);return o
}
// Brie con una rebanada separada, corteza fina y centro cremoso.
function brie(x,z,start,arc){
 for(const [y,h,m] of [[.103,.078,creamCheese],[.146,.009,ivory],[.061,.008,ivory]])
 mesh(new T.CylinderGeometry(.143,.143,h,36,1,false,start,arc),m,x,y,z,board)
 mesh(new T.CylinderGeometry(.144,.144,.08,36,1,true,start,arc),ivory,x,.103,z,board)
 for(const a of [start,start+arc])box(x+.0715*sin(a),.103,z+.0715*cos(a),.002,.08,.143,creamCheese,board).rotation.y=a
}
brie(-.307,-.079,1.65,tau-1.02);brie(-.255,-.055,.63,1.02)
for(let j=0;j<8;j++){
 const o=cluster(-.411+j*.037,.098,.183+.024*cos(j*.63),board)
 o.rotation.set(.08,j*.065-.27,-.36)
 box(0,0,0,.038,.106,.134,cheese,o,.005)
 box(0,-.05,0,.039,.009,.134,bread,o,.003)
}
for(let i=0;i<11;i++){
 const a=i*.196-1.09,o=cluster(.09+.158*sin(a),.101,.284-.164*cos(a),board)
 o.rotation.set(.6,-a,-.23)
 cone(0,0,0,.083,.083,.013,ivory,o)
 cone(0,.007,0,.078,.078,.006,salami,o)
 for(let j=0;j<11;j++){
 const t=j*2.4,r=.068*Math.sqrt((j+1)/12)
 oval(o,r*sin(t),.0105,r*cos(t),.004+j%3*.001,.0015,.0035,ivory)
 }
}
for(let j=0;j<6;j++){
 const o=cluster(.105+j*.053,.099,-.157-.02*sin(j*.72),board)
 o.rotation.set(0,.24,.46)
 box(0,0,0,.118,.026,.153,bread,o,.012)
 for(let x of [-.036,0,.036])for(let z of [-.042,0,.042])oval(o,x,.013,z,.004,.002,.004,wood)
}
for(let [x,z] of [[.367,.064],[-.047,-.158]]){
 for(let j=0;j<17;j++){
 const t=j*2.4,r=.09*Math.sqrt((j%10+.1)/10)
 oval(board,x+r*sin(t),.096+.057*Math.floor(j/10),z+r*cos(t),.038,.037,.042,fruit)
 }
 for(let s of [-1,1])oval(board,x+s*.04,.181,z,.058,.009,.025,leaf).rotation.y=-.6*s
}
for(let j=0;j<3;j++)oval(board,-.31+.026*j,.156,-.084,.026,.006,.012,leaf).rotation.y=j*1.8
// Botella de espumoso rosado
const wine=cluster(.755,.01,-.133,top)
const glass=finish(0x86364c,.16,.2),foilWine=finish(0xe5d4cc,.27,.56)
contact(top,.71,.012,-.112,.45,.39)
turnWood(wine,0,0,0,[[0,.001],[.093,.001],[.109,.014],[.114,.04],[.113,.349],[.11,.403],[.098,.455],[.079,.498],[.057,.54],[.042,.59],[.036,.747],[.041,.769],[0,.769]],glass)
turnWood(wine,0,0,0,[[.049,.569],[.043,.59],[.039,.724],[.048,.751],[.047,.801],[.04,.81],[0,.81]],foilWine)
for(let y of [.573,.719,.79])cone(0,y,0,y<.6?.05:.048,y<.6?.05:.048,.011,brass,wine)
const print=tex((c,w,h)=>{
 c.fillStyle='#fff9e8';c.fillRect(0,0,w,h)
 c.lineWidth=7;c.strokeStyle='#c79368';c.strokeRect(12,12,w-24,h-24)
 c.textAlign='center';c.fillStyle='#164a3c';c.font='italic bold 81px Georgia';c.fillText('Fior di Rosa',w/2,119,467)
 c.font='28px Georgia';c.fillText('S P U M A N T E   D O L C E',w/2,176,386)
 for(let j=0;j<13;j++){
 c.save();c.translate(w/2,264);c.rotate(j*2.4);c.fillStyle=['#d9919b','#a94b60','#f4bec6'][j%3]
 c.beginPath();c.ellipse(0,28-j,17,35-j*1.6,0,0,tau);c.fill();c.restore()
 }
 c.fillStyle='#532735';c.font='bold 75px Georgia';c.fillText('8% vol.',w/2,422)
},600,480)
surface(wine,new T.MeshBasicMaterial({map:print}),28,1,(u,v)=>[.115*sin((u-.5)*2.77),.368-v*.249,.115*cos((u-.5)*2.77)])
// Dos copas de cristal con borde fino
const crystal=new T.MeshPhongMaterial({color:0xfff7ed,transparent:true,opacity:.17,shininess:88,depthWrite:false,side:T.DoubleSide})
for(const [x,z] of [[.54,.275],[.888,.188]]){
 const gob=cluster(x,.012,z,top)
 turnWood(gob,0,0,0,[[0,0],[.083,0],[.081,.009],[.017,.022],[.008,.04],[.008,.174],[.03,.192],[.075,.222],[.09,.264],[.088,.304],[.075,.398]],crystal)
 for(let [y,a] of [[.398,.075],[.008,.081]])ring(gob,0,y,0,a,.0023,ivory).rotation.x=PI/2
 line(V(.005,.023,0),V(.005,.182,0),.003,ivory,gob)
 turnWood(gob,0,0,0,[[0,.19],[.032,.199],[.071,.226],[.084,.261],[.083,.292],[0,.292]],glaze)
}
// Pétalos curvados en espiral y cabezuelas de crisantemos.
const vase=cluster(-.744,.011,-.04,top)
contact(top,-.735,.012,-.03,.5,.47)
turnWood(vase,0,0,0,[[.08,0],[.107,.009],[.13,.06],[.143,.133],[.132,.194],[.083,.268],[.086,.305],[.074,.304],[.07,.26]],ivory)
for(let [y,w] of [[.02,.116],[.284,.085],[.305,.087]])ring(vase,0,y,0,w,.004,brass).rotation.x=PI/2
for(let i=0;i<16;i++){
 let a=i*tau/16
 oval(vase,.13*sin(a),.129,.13*cos(a),.014,.075,.014,ivory)
}
const petals=[0xb22f57,0xe46e8e,0xfbb0bf,0xffd1d1,0xfffcf0,0xfce5bb,0x226247].map(x=>finish(x,.75))
for(const m of petals){m.side=T.DoubleSide;m.emissive.copy(m.color).multiplyScalar(.13)}
const forms=[]
for(let t=0;t<3;t++){
 const g=new T.PlaneGeometry(1,1,t===0?8:3,t===0?5:4),pos=g.attributes.position
 for(let j=0;j<pos.count;j++){
  const u=pos.getX(j)*2,v=pos.getY(j)+.5
  const w=t===0?.85*(.43+.57*sin(v*2.1)):t===1?.155*sin(.16+v*2.9):.3*sin(PI*v)
  const r=t===0?.2+.61*v+.15*v**5-.28*u*u*v:v
  pos.setXYZ(j,u*w,t===0?v*(1.1-.4*u*u+.15*sin(u*4.1))-.18*v**6:.41*v+.25*sin(PI*v)-.071*u*u*v,r)
 }
 g.computeVertexNormals();forms.push(g)
}
function petal(group,type,mat,angle,rise,width,height){
 const m=mesh(forms[type],petals[mat],0,0,0,group)
 m.rotation.order='YXZ';m.rotation.set(rise,angle,0)
 m.scale.set(width,height,width)
}
for(let i=0;i<13;i++){
 const a=i===12?.04:i*2.4+.14,d=i===12?.202:i===0?0:i<5?.166:.248
 const head=cluster(sin(a)*d,i===12?.64:i===0?.772:i<5?.65:.484+.039*sin(i*4),cos(a)*d,vase)
 line(V(.04*sin(a),.226,.04*cos(a)),head.position,.006,leaf,vase)
 head.rotation.order='YXZ';head.rotation.set(i===0?.69:i<5?.84:1.03,a,0)
 if([0,2,4,6,9,11,12].includes(i)){
  for(let j=0;j<19;j++){
   const f=j/18
   petal(head,0,Math.floor(f*3.7),j*2.4,-.13+.57*f,.023+.092*f,.111-.024*f)
  }
 }else{
  for(let j=0;j<72;j++){
   const f=j/71
   petal(head,1,j<19?5:4,j*2.4,-.93+f*1.26,.04+.067*f,.066)
  }
  oval(head,0,.055,0,.021,.017,.021,giltEdge)
 }
}
for(let j=0;j<21;j++){
 let a=j*2.4
 const sprig=cluster(.042*sin(a),.337,.042*cos(a),vase)
 petal(sprig,2,6,a,-.23+.34*cos(j*4),.265+.054*sin(j),.23)
}
hit('Mesa',.12,.57,3.71,2.03,.23,1.04)
for(let x of [-.62,.83])hit('Mesa',x,1.02,3.64,.51,.8,.5)
}

// Instanciar piezas repetidas y unir la geometría de las piezas únicas por material
function batchRoom(source,destination){
source.updateMatrixWorld(true)
const batches={},unique={}
source.traverse(o=>{if(o.isMesh)(batches[o.geometry.uuid+o.material.uuid]??=[]).push(o)})
function put(o){
 o.castShadow=!o.material.isMeshBasicMaterial&&o.material!==green
 o.receiveShadow=!o.material.isMeshBasicMaterial
 destination.add(o)
}
for(let arr of Object.values(batches)){
 if(arr.length<3){for(let m of arr)(unique[m.material.uuid]??=[]).push(m);continue}
 let o=new T.InstancedMesh(arr[0].geometry,arr[0].material,arr.length)
 arr.forEach((a,i)=>o.setMatrixAt(i,a.matrixWorld));put(o)
}
for(let arr of Object.values(unique)){
 let pos=[],uv=[],normals=[],idx=[]
 for(let o of arr){
 let g=o.geometry.clone().applyMatrix4(o.matrixWorld),n=pos.length/3
 if(!g.attributes.normal)g.computeVertexNormals()
 let a=g.attributes
 for(let i=0;i<a.position.count;i++){
 pos.push(a.position.getX(i),a.position.getY(i),a.position.getZ(i))
 uv.push(a.uv?.getX(i)||0,a.uv?.getY(i)||0)
 normals.push(a.normal.getX(i),a.normal.getY(i),a.normal.getZ(i))}
 for(let i=0;i<(g.index?.count||a.position.count);i++)idx.push(n+(g.index?g.index.getX(i):i))
 g.dispose()
 }
 let g=new T.BufferGeometry()
 for(let [k,values,d] of [['position',pos,3],['normal',normals,3],['uv',uv,2]])g.setAttribute(k,new T.Float32BufferAttribute(values,d))
 g.setIndex(idx);put(new T.Mesh(g,arr[0].material))
}
source.clear()
}
batchRoom(fixed,scene)
batchRoom(tableModel,tableDisplay)
scene.remove(fixed)


// Paseo por la calle nevada
let car=cluster(0,0,0,scene),walker=cluster(0,0,0,scene),sleigh=cluster(0,0,0,scene)
const cab=flat(0x803144),tire=flat(0x101a2a),scarf=flat(0xde4b37)
box(0,.193,0,1.02,.239,.416,cab,car,.089)
box(-.05,.358,0,.544,.25,.39,cab,car,.11)
box(-.05,.477,0,.439,.044,.38,snowcap,car,.021)
for(let s of [-1,1]){
 ball(s*.298,.11,.189,.117,.117,.05,tire,car)
 ball(s*.298,.11,.234,.059,.059,.013,sill,car)
 box(-.05+s*.114,.367,.199,.206,.127,.015,night,car,.007)
 ball(s*.468,.213,.168,.041,.04,.034,s===1?lit:scarf,car)}
const step=[]
for(let s of [-1,1]){
 let leg=cluster(.046*s,.253,0,walker);step.push(leg)
 box(0,-.126,0,.071,.238,.092,tire,leg,.033)
 box(-.016,-.222,0,.12,.069,.096,tire,leg,.027)
}
ball(.018,.42,0,.126,.211,.098,night,walker)
ball(0,.643,0,.092,.119,.09,flat(0xd39773),walker)
ball(0,.714,0,.107,.085,.104,scarf,walker)
ball(.031,.796,0,.036,.036,.036,cream,walker)
ball(0,.545,0,.125,.049,.112,scarf,walker)
box(.12,.48,.009,.194,.057,.042,scarf,walker,.019).rotation.z=-.36
box(0,0,0,.75,.182,.32,cab,sleigh,.08);ball(0,.22,0,.15,.19,.13,scarf,sleigh)
ball(0,.39,0,.12,.12,.12,cream,sleigh);cone(0,.56,0,0,.13,.2,scarf,sleigh)
ball(-.234,.193,0,.167,.228,.123,night,sleigh)
path(sleigh,[[-.39,-.02,0],[-.41,-.193,0],[.32,-.193,0],[.491,-.086,0],[.486,.069,0]],.023,gold)
for(let x of [.96,1.83]){
 ball(x,.14,0,.241,.124,.11,night,sleigh);ball(x+.24,.32,0,.117,.123,.087,night,sleigh)
 for(let s of [-1,1]){
 line(V(x+s*.14,.12,0),V(x+s*.279,-.11,0),.029,night,sleigh)
 line(V(x+.234,.39,0),V(x+.22+s*.09,.595,0),.017,night,sleigh)}
 line(V(x-.8,.08,0),V(x,.15,0),.009,gold,sleigh)}
ball(2.19,.32,0,.041,.04,.04,lit,sleigh)
const specks=new T.BufferGeometry(),dustPos=[]
for(let i=0;i<96;i++)dustPos.push(rand()*5-2.5,rand()*4.3,rand()*2.2)
specks.setAttribute('position',new T.Float32BufferAttribute(dustPos,3))
let dust=new T.Points(specks,new T.PointsMaterial({map:halo,color:0xffcf84,transparent:true,depthWrite:false,opacity:.46,size:.019,blending:T.AdditiveBlending}))
scene.add(dust)
function drift(t){curlSmoke(t);
 step[0].rotation.z=sin(t*9)*.425;step[1].rotation.z=-step[0].rotation.z
 dust.position.set(.12*sin(t*.41),.13*sin(t*.37),0)
}

const modal=$('#modal'),packet=$('#packet'),paper=$('article'),hint=$('#hint'),nav=$('nav')

const details={
 Flores:[[-.625,1.06,3.67],.33,1.91,1.28],
 Tabla:[[.12,.692,3.80],1.02,1.56,1.74],
 Vino:[[.874,1.01,3.61],.23,1.81,.99]
}
const tableTargets=[]
function tablePart(name,x,y,z,w,h,d){
 const part=box(x,y,z,w,h,d,new T.MeshBasicMaterial({visible:false}),scene)
 part.name=name;tableTargets.push(part)
}
tablePart('Flores',-.625,1.24,3.67,.758,.674,.69)
tablePart('Flores',-.625,.794,3.67,.324,.327,.327)
tablePart('Tabla',.12,.733,3.795,1.04,.22,.643)
tablePart('Vino',.875,1.047,3.577,.31,.857,.303)
tablePart('Vino',.835,.844,3.94,.58,.45,.372)
function focusOnTable(name){
 const [point,angle,minDist,span]=details[name]
 cam.fov=40
 const distance=Math.max(minDist,span/cam.aspect)
 aim=V(...point)
 if(cam.aspect>1)aim.y-=.039
 goal=aim.clone().addScaledVector(V(0,sin(angle),cos(angle)),distance)
}
const views={
 Mesa:[[.12,1.93,5.75],[.12,.93,3.71],'Toca las flores, la tabla o el vino','#fff2e2'],
 Flores:[null,null,data.mesa?.flores?.trim()??'','#ffe1e5'],
 Tabla:[null,null,data.mesa?.tabla?.trim()??'','#fff4df'],
 Vino:[null,null,data.mesa?.vino?.trim()??'','#ffdfdf'],
 TV:[[0,1.4,0],[tvX,1.24,tvZ],'Elige un DVD','#ffdfae'],
 Radio:[[X,2.076,1.385],[X,1.977,.19],'− y + controlan el volumen','#ffdaa2'],
 Entrada:[[0,1.76,7],[0,1.85,0],'Toca un rincón para acercarte','#ffe8be'],
 Sillón:[[-1.52,1.53,2.32],[.7,1.71,0],'Desliza para mirar alrededor','#ffe1af'],
 Pino:[[.08,1.39,3.65],[.08,.61,.93],'Busca el regalo con tu nombre','#fff1bc'],
 Chimenea:[[1.86,1.34,3.06],[1.86,1.24,0],'Toca la radio para elegir canción','#ffc18c'],
 Ventana:[[-1.8,2.33,.38],[-1.8,2.35,-4],'Quédate un momento a mirar la nieve','#daeaff']}
let view='Entrada',pos=V(),look=V(),goal,aim,owned=false,delay,ctx,gain,player,timer,playing=false,index=-1
let yaw=0,pitch=0,pan=null,moved=false
const key='navidad:v2:'+data.nombre
try{owned=localStorage.getItem(key)==='1'}catch{}
function msg(t){clearTimeout(delay);hint.textContent=t;delay=setTimeout(()=>hint.textContent=views[view][2],4200)}
function button(host,title,fn){let b=document.createElement('button');b.textContent=title;b.onclick=fn;host.append(b)}
function volume(){if(gain&&playing)gain.gain.setTargetAtTime(radioLevel*(ytDialog.open||movie&&!movie.paused&&!movie.muted?0:view==='Ventana'?.1:.49),ctx.currentTime,.095)}
// El primer gesto desbloquea el audio en el teléfono.
const deck=$('#deck'),muteFX=$('#ambience'),tracks=data.canciones
const clipPaths={fuego:'sonidos/fuego.mp3',hoja:'sonidos/hoja.mp3'}
const fxBuffers={}
let ambience=true,fxBus,fireGain,unlocked=false,ready
// Un reproductor HTML permite utilizar los MP3 si Web Audio no está disponible.
let basicAudio=false,basicFire=null
function fallbackAudio(){
 if(basicAudio)return
 basicAudio=true
 if(typeof Audio!=='function')return
 player=new Audio();player.onended=()=>music(1)
 basicFire=new Audio(clipPaths.fuego);basicFire.loop=true
 mixSound()
 if(ambience)basicFire.play()?.catch(()=>{})
}
function fallbackMusic(delta){
 if(!tracks.length)return
 if(!delta&&playing){player.pause();playing=false;showTrack();return}
 if(delta||index<0)index=(Math.max(0,index)+delta+tracks.length)%tracks.length
 let track=tracks[index]
 if(player)player.pause()
 playing=false;showTrack()
 if(!player||!track.archivo){$('#number').textContent='Audio no disponible';return}
 if(delta||!player.src)player.src=track.archivo
 playing=true;showTrack()
 player.play()?.catch(()=>{playing=false;showTrack();$('#number').textContent='Audio no disponible'})
}
document.addEventListener('click',()=>{if(ctx&&ctx.state==='suspended')ctx.resume()},{capture:true})


function initAudio(){
 if(!ctx){
 const Context=window.AudioContext||window.webkitAudioContext
 if(!Context||basicAudio){fallbackAudio();return}
 try{ctx=new Context()}catch{fallbackAudio();return}
 gain=ctx.createGain();gain.connect(ctx.destination)
 player=new Audio();player.preload='none'
 ctx.createMediaElementSource(player).connect(gain)
 player.onended=()=>music(1)
 player.onerror=()=>{stop();msg('No se pudo abrir la canción')}
 fxBus=ctx.createGain();fxBus.connect(ctx.destination)
 fireGain=ctx.createGain();fireGain.connect(fxBus);setupHiss()
 ready=Promise.all(Object.entries(clipPaths).map(async([key,path])=>{
 try{
 let bytes=await (await fetch(path)).arrayBuffer()
 fxBuffers[key]=await ctx.decodeAudioData(bytes)
 if(key==='fuego'){
 let src=ctx.createBufferSource();let firePCM=fxBuffers.fuego;src.loop=true
 // Pequeña mezcla adicional para absorber el relleno del decodificador MP3.
 const fade=Math.floor(firePCM.sampleRate*.14)
 for(let channel=0;channel<firePCM.numberOfChannels;channel++){
  let samples=firePCM.getChannelData(channel)
  for(let i=0;i<fade;i++){
   let a=i*PI/(2*fade),j=samples.length-fade+i
   samples[j]=samples[j]*cos(a)+samples[i]*sin(a)
  }
 }
 src.buffer=firePCM;src.loopStart=fade/src.buffer.sampleRate;src.loopEnd=src.buffer.duration
 src.connect(fireGain);fireGain.gain.value=0;src.start();mixSound()
 }
 }catch(err){console.warn('Audio',key,err)}
 }))
 }
 if(ctx.state!=='running')ctx.resume()
 unlocked=true;mixSound()
}
function mixSound(){
 if(hiss)hiss.gain.setTargetAtTime(!ytDialog.open&&tvPower&&!disc&&!tvMuted?(view==='TV'?.048:view==='Ventana'?.004:.016)*tvLevel:0,ctx.currentTime,.085)
 if(basicFire){
 basicFire.volume=ambience?(view==='Chimenea'?.45:.13):0;basicFire.muted=!ambience
 if(player)player.volume=radioLevel*(ytDialog.open||movie&&!movie.paused&&!movie.muted?0:view==='Ventana'?.12:.6)
 }
 if(!fxBus)return
 fxBus.gain.setTargetAtTime(ambience?1:0,ctx.currentTime,.045)
 fireGain.gain.setTargetAtTime(({Entrada:.135,Mesa:.12,Flores:.12,Tabla:.12,Vino:.12,Chimenea:.36,Radio:.245,TV:.114,Pino:.161,Sillón:.186,Ventana:.044})[view],ctx.currentTime,.33)
}
function effect(key,vol=1,speed=1){
 if(basicAudio&&ambience&&basicFire){let clip=new Audio(clipPaths[key]);clip.volume=vol;clip.play()?.catch(()=>{});return}
 if(!unlocked||!ambience)return
 let start=performance.now()
 ready.then(()=>{
 if(!fxBuffers[key]||performance.now()-start>740)return
 let src=ctx.createBufferSource(),g=ctx.createGain();src.buffer=fxBuffers[key];src.playbackRate.value=speed
 g.gain.value=vol;src.connect(g);g.connect(fxBus)

 src.start()
 })
}
document.addEventListener('pointerdown',initAudio,{capture:true,once:true})
document.addEventListener('keydown',initAudio,{capture:true,once:true})
document.addEventListener('visibilitychange',()=>{if(ctx){if(document.hidden)ctx.suspend();else ctx.resume()}})
muteFX.onclick=()=>{initAudio();ambience=!ambience;muteFX.setAttribute('aria-pressed',String(ambience));muteFX.querySelector('.waves').style.display=ambience?'':'none';mixSound();msg(ambience?'Ambiente activado':'Ambiente en silencio')}
function showTrack(){clearTimeout(dialDelay)
 $('#trackTitle').textContent=tracks[Math.max(index,0)]?.titulo||'Sin canciones'
 $('#number').textContent='RADIO  ·  '+(Math.max(0,index)+1)+' / '+tracks.length
 $('#play').setAttribute('aria-label',playing?'Pausar':'Reproducir')
 $('#play path').setAttribute('d',playing?'M5 4H10V20H5Z M14 4H19V20H14Z':'M6 3L21 12L6 21Z')
 drawDial($('#trackTitle').textContent,Math.max(0,index)+1,tracks.length,playing)
 glyphs[0].visible=!playing;glyphs[1].visible=playing
 $('#sound').textContent=view==='Radio'?'‹':'♫'
}
function openRadio(){
 initAudio()
 if(view==='Radio'){travel(returnView);return}
 returnView=view;travel('Radio');showTrack()
}
$('#previous').onclick=()=>tuneRadio(-1)
$('#play').onclick=()=>tuneRadio(0)
$('#next').onclick=()=>tuneRadio(1)
$('#exitRadio').onclick=()=>travel(returnView)
document.addEventListener('keydown',e=>{if(view==='Radio'&&!modal.open&&guide.hidden){if(e.key==='Escape')travel(returnView);if(e.key==='ArrowLeft')tuneRadio(-1);if(e.key==='ArrowRight')tuneRadio(1)}})
function travel(name){

 if(name==='TV'&&view!=='Radio'&&view!=='TV')tvReturn=view
 if(name!==view)deck.hidden=true
 go(name)
}



function frameView(name){
 if(details[name]){focusOnTable(name);cam.updateProjectionMatrix();return}
 const [a,b]=views[name]
 goal=V(...a);aim=V(...b)
 if(name==='Entrada'){goal.z=Math.max(7.4,5.42/cam.aspect);aim.y=1.46}
 if(name==='Pino')goal.z=Math.max(3,1.42/cam.aspect+1.1)
 if(name==='Chimenea')goal.z=Math.max(3.12,1.58/cam.aspect+.42)
 if(name==='Ventana')goal.z=Math.min(.85,.97/Math.min(1,cam.aspect)-1.32)
 cam.fov=name==='Sillón'?83:54
 if(cam.aspect>1.12){
  const wide=cam.aspect
  if(name==='Entrada'){goal.set(0,1.85,8.55);aim.set(0,1.43,0);cam.fov=42}
  if(name==='Sillón'){goal.set(-1.11,1.57,2.18);cam.fov=72;aim.set(.17,1.56,-.23)}
  if(name==='Pino'){goal.set(.045,1.23,3.19);aim.set(.045,.38,1.15);cam.fov=39}
  if(name==='Chimenea'){goal.set(1.81,1.37,3.47);aim.set(1.81,1.33,0);cam.fov=55}
  if(name==='Ventana'){goal.set(-1.8,2.34,-.016);aim.set(-1.8,2.055,-5);cam.fov=55}
  if(wide>2.25&&name==='Entrada')cam.fov=40
 }
 if(name==='Mesa'){cam.fov=40;goal.z=3.71+Math.max(2.12,3.16/cam.aspect);goal.y=2.12+(goal.z-5.83)*.39}
 if(name==='Radio'){
  cam.fov=49
  goal.z=.30+Math.max(1.11,1.48/cam.aspect)
  if(cam.aspect<1.12)goal.y=2.14
 }

 if(name==='TV'){
  cam.fov=45
  const dist=.42+Math.max(1.94,2.03/cam.aspect)
  goal.set(tvX+sin(tvYaw)*dist,modeDVD?(modeDVD==="insert"?2.05:1.65):1.416,tvZ+cos(tvYaw)*dist)
  aim.set(tvX,modeDVD?(modeDVD==="insert"?.21:cam.aspect<1?.98:.68):.904,tvZ)
 }
 if(name==='Sillón')aim.set(1.6,1.44,cam.aspect<1?2.04:1.05)
 cam.updateProjectionMatrix()
}
function go(name){
 if(modeDVD&&name!=='TV')cancelCase()
 moved=false;yaw=pitch=0;view=name
 if(name==='TV')tableDisplay.visible=false
 const [,,t,color]=views[name]
 hint.classList.toggle('tableNote',!!details[name]&&!!t)
 hint.classList.toggle('tableGuide',name==='Mesa')
 frameView(name)
  deck.hidden=name!=='Radio'
 $('#sound').textContent=name==='Radio'?'‹':'♫'
 $('#sound').setAttribute('aria-label',name==='Radio'?'Volver':'Abrir radio')

 mixSound()
 $('#heading').textContent=name==='Entrada'?data.titulo:name
 paper.style.setProperty('--paper','linear-gradient(120deg,'+color+',#fff9ea 80%,'+color+')')
 clearTimeout(delay);hint.textContent=t;nav.replaceChildren()
 if(name==='TV'){tvPanel();return}
 if(name==='Radio'){button(nav,'‹ Volver',()=>travel(returnView));volume();return}
 if(details[name]){
  button(nav,'‹ Mesa',()=>travel('Mesa'))
  for(const n of Object.keys(details))if(n!==name)button(nav,n,()=>travel(n))
  volume();return
 }
 let choices={Mesa:['Entrada','Sillón','TV'],Entrada:['Sillón','Pino','Chimenea','Ventana','TV'],Sillón:['Entrada','Mesa','Pino','Chimenea','TV'],Pino:['Entrada','Sillón'],Chimenea:['Entrada','Radio','Ventana','TV'],Ventana:['Entrada','Sillón']}[name]
 if(name==='Entrada')choices.splice(1,0,'Mesa')
 choices.forEach(n=>{button(nav,n==='Entrada'?'‹ Sala':n==='Radio'?'♫ Radio':n,()=>choose(n));if(n==='Mesa'&&name==='Entrada')nav.lastChild.className='tableShortcut'})
 volume()
}

// Los navegadores internos pueden cambiar el área visible sin redimensionar window.
const frameRoot=$('#experience'),visual=window.visualViewport
let screenW=0,screenH=0,queued=0,lastShape='',pixelBudget=1.65,repaint=true
function canvasPoint(e){
 const rect=canvas.getBoundingClientRect()
 return {x:(e.clientX-rect.left)*screenW/rect.width,y:(e.clientY-rect.top)*screenH/rect.height}
}
function aimRay(e){
 const rect=canvas.getBoundingClientRect()
 if(!rect.width||!rect.height)return
 ray.setFromCamera({x:2*(e.clientX-rect.left)/rect.width-1,y:1-2*(e.clientY-rect.top)/rect.height},cam)
}
function resize(){
 queued=0
 const root=document.documentElement
 // Mantener el zoom de accesibilidad a cargo del navegador.
 if(visual&&Math.abs(visual.scale-1)>.02&&screenW)return
 const usable=visual&&visual.width>0&&visual.height>0
 const width=usable?visual.width:root.clientWidth
 const height=usable?visual.height:root.clientHeight
 const left=usable?visual.offsetLeft:0,top=usable?visual.offsetTop:0
 if(width<2||height<2)return
 const shape=[width,height,left,top,devicePixelRatio].join('/')
 if(lastShape!==shape){
  lastShape=shape
  for(const [prop,n] of Object.entries({w:width,h:height,x:left,y:top})){
   root.style.setProperty('--screen-'+prop,n+'px')
  }
 }
 const rect=canvas.getBoundingClientRect()
 const w=rect.width,h=rect.height
 if(w<2||h<2)return
 const dpr=Math.min(devicePixelRatio||1,pixelBudget,Math.sqrt(1550000/(w*h)))
 if(w===screenW&&h===screenH&&r.getPixelRatio()===dpr)return
 const rotated=screenW>0&&(screenW>screenH)!==(w>h)
 screenW=w;screenH=h
 // El tamaño de estilo lo controla el contenedor, no el búfer WebGL.
 clearTVFrame();r.setDrawingBufferSize(w,h,dpr)
 cam.aspect=w/h
 frameView(view)
 if(rotated){pos.copy(goal);look.copy(aim);pan=null}
 if(drag){drag.start=progress;drag.y=drag.lastY}
 fitBox();repaint=true
}
function requestFit(){
 if(!queued)queued=requestAnimationFrame(resize)
}
function settle(){
 requestFit()
 for(const delay of [100,350,850])setTimeout(requestFit,delay)
}
for(const type of ['resize','pageshow','orientationchange'])window.addEventListener(type,settle,{passive:true})
visual?.addEventListener('resize',requestFit,{passive:true})
visual?.addEventListener('scroll',requestFit,{passive:true})
window.screen.orientation?.addEventListener?.('change',settle)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)settle()})
if(window.ResizeObserver)new ResizeObserver(requestFit).observe(frameRoot)

function music(next){
 initAudio()
 if(basicAudio){fallbackMusic(next);return}
 if(!tracks.length)return
 clearInterval(timer);player.pause()
 if(!next&&playing){stop();msg('Música en pausa');return}
 if(next||index<0)index=(Math.max(0,index)+next+tracks.length)%tracks.length
 let song=data.canciones[index];playing=true;volume();showTrack();msg('♫  '+song.titulo)
 if(song.archivo){if(next||!player.src)player.src=song.archivo;player.play().catch(err=>{if(err.name==='AbortError')return;stop();msg('Revisa el archivo de música')});return}
 let notes=index%2?[62,69,73,76,74,69,66,64,59,66,69,74,73,69,66,61]:[60,67,72,76,79,76,72,67,57,64,69,72,76,72,69,64,53,60,65,69,72,69,65,60,55,62,67,71,74,71,67,62],i=0
 function tick(){for(let n of i%8?[notes[i]]:[notes[i],notes[i]-12]){
 let o=ctx.createOscillator(),env=ctx.createGain(),t=ctx.currentTime;o.frequency.value=440*2**((n-69)/12);env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(.28,t+.025);env.gain.exponentialRampToValueAtTime(.0001,t+2.3);o.connect(env);env.connect(gain);o.start();o.stop(t+2.4)}
 i=(i+1)%notes.length}
 tick();timer=setInterval(tick,index%2?490:390)
}
function stop(){playing=false;clearInterval(timer);gain.gain.setTargetAtTime(0,ctx.currentTime,.03);showTrack()}
$('#sound').onclick=openRadio
// Regalo en primer plano
const guide=$('#guide'),tip=$('#tip'),stage=new T.Scene(),lens=new T.OrthographicCamera(-2,2,2,-2,.01,35)
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>x*x*(3-2*x)
lens.position.z=9
function group(parent){const g=new T.Group();parent.add(g);return g}
const parcel=group(stage),lid=group(parcel),sash=group(parcel),bow=group(parcel),note=group(parcel)
parcel.rotation.set(.57,-.155,0)
const background=tex((c,n)=>{
 let g=c.createRadialGradient(500,460,0,512,512,620)
 g.addColorStop(0,'#28514a');g.addColorStop(.48,'#103636');g.addColorStop(1,'#06141f')
 c.fillStyle=g;c.fillRect(0,0,n,n)
 for(let i=0;i<180;i++){
 let x=R()*n,y=R()*n,s=1+R()**4*21
 let q=c.createRadialGradient(x,y,0,x,y,s)
 q.addColorStop(0,'#ffc47133');q.addColorStop(.66,'#ffa64a14');q.addColorStop(1,'#ffbb4900')
 c.fillStyle=q;c.fillRect(x-s,y-s,s*2,s*2)}
 grain(c,n,85000)
},1024)
const backdrop=mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:background}),0,0,-6,stage)
const pool=mesh(new T.PlaneGeometry(4.4,.95),new T.MeshBasicMaterial({map:halo,color:0x000309,transparent:true,opacity:.85}),0,-1.18,-3,stage)
stage.add(new T.HemisphereLight(0xfff6ff,0xffd7ce,1.18))
let main=new T.DirectionalLight(0xffebcb,2.12)
main.position.set(-2.8,5,3);stage.add(main)
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
main.castShadow=true;main.shadow.mapSize.set(1024,1024)
Object.assign(main.shadow.camera,{left:-2.3,right:2.3,top:2.3,bottom:-2.3,near:.2,far:15})
main.shadow.camera.updateProjectionMatrix();main.shadow.normalBias=.009;main.shadow.bias=-.0002
const edge=new T.DirectionalLight(0xffcc80,2);edge.position.set(3,3,-3);stage.add(edge)
const paperRed=painted((c,n)=>{
 c.fillStyle='#075842';c.fillRect(0,0,n,n)
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){
  let x=(i+.5)*64,y=(j+.5)*64
  if((i+j)%2)flake(c,x,y,16,'#ecb271')
  else {c.fillStyle='#ffd88e';c.beginPath();for(let k=0;k<8;k++){let a=k*tau/8,w=k%2?2.1:9;c.lineTo(x+w*Math.cos(a),y+w*Math.sin(a))}c.fill()}
  c.fillStyle='#ffc474';c.beginPath();c.arc(x+32,y+32,1.9,0,tau);c.fill()
 }
 grain(c,n,64000)
})
const ruby=new T.MeshStandardMaterial({color:0x073e36,roughness:.41}),gilt=new T.MeshStandardMaterial({color:0xffc771,metalness:.25,roughness:.29})
function block(parent,c,x,y,z,w,h,d,b=.012){
 const m=box(x,y,z,w,h,d,c,parent,b)
 if(c===paperRed){
  // La misma escala del papel en cada cara, sin una segunda capa de polígonos.
  const g=m.geometry=m.geometry.clone(),uv=g.attributes.uv
  for(let k=0;k<6;k++){
   const count=uv.count/6,sw=k<2?d:w,sh=(k===2||k===3)?d:h
   for(let j=k*count;j<(k+1)*count;j++){
    uv.setXY(j,.5+(uv.getX(j)-.5)*sw/2.54,.5+(uv.getY(j)-.5)*sh/2.54)
   }
  }
 }
 m.receiveShadow=m.castShadow=true;return m
}
// Caja hueca con borde interior y tapa independiente
block(parcel,ruby,0,-.707,0,2.42,.054,1.94)
for(let s of [-1,1]){
 block(parcel,paperRed,0,-.209,s*.945,2.44,.982,.07)
 block(parcel,paperRed,1.18*s,-.209,0,.08,.982,1.82)
 for(let y of [-.65,-.602,.261]){
  block(parcel,gilt,0,y,s*.982,2.43,.012,.006,0)
  block(parcel,gilt,s*1.222,y,0,.006,.012,1.96,0)
 }
}
block(lid,paperRed,0,.443,0,2.54,.314,2.07,.025)
for(let y of [.309,.548])block(lid,gilt,0,y,0,2.546,.018,2.076,.008)
for(let s of [-1,1]){
 block(lid,gilt,0,.609,s*.961,2.35,.005,.013,0)
 block(lid,gilt,s*1.184,.609,0,.013,.005,1.93,0)
 for(let j=0;j<5;j++)block(lid,gilt,s*(.42+j*.136),.427,1.038,.034,.034,.006,0).rotation.z=.785
}
block(parcel,0x501327,0,.095,0,2.32,.12,1.8)
// Un solo original para la textura 3D, el sobre en primer plano y la burbuja.
const wax=tex(c=>{
 function shade(y,end,a,b){
  let g=c.createLinearGradient(0,y,0,end)
  g.addColorStop(0,a);g.addColorStop(1,b);return g
 }
 function fold(points,fill,edge){
  c.beginPath()
  points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
  c.fillStyle=fill;c.fill()
  if(edge){c.strokeStyle=edge;c.lineWidth=4;c.stroke()}
 }
 c.fillStyle=shade(0,720,'#bf8493','#e5acb6');c.fillRect(0,0,1080,720)
 fold([[0,720],[540,281],[1080,720]],shade(281,720,'#dca0aa','#b06c80'))
 fold([[0,0],[540,432],[1080,0]],shade(0,432,'#ecbdc5','#b36c80'),'#e9ae70')
 for(let k of [3,10]){c.strokeStyle='#f6cf88';c.lineWidth=3;c.strokeRect(k,k,1080-2*k,720-2*k)}
 c.translate(540,418)
 c.shadowColor='#30031199';c.shadowBlur=23;c.shadowOffsetY=12
 let waxColor=c.createRadialGradient(-20,-24,18,0,0,118)
 for(let [k,v] of [[0,'#ba3141'],[.69,'#a31e31'],[.74,'#771127'],[.85,'#d14950'],[.96,'#81102a'],[1,'#510e1d']])waxColor.addColorStop(k,v)
 c.fillStyle=waxColor;c.beginPath();c.arc(0,0,118,0,tau);c.fill()
 c.shadowBlur=c.shadowOffsetY=0
 c.fillStyle='#ffcc8a';c.font='98px Georgia';c.textAlign='center';c.fillText('♥',0,34)
},1080,720)
wax.anisotropy=Math.min(4,r.capabilities.getMaxAnisotropy())
block(note,0x8d112e,0,.19,0,1.95,.069,1.3)
mesh(new T.PlaneGeometry(1.95,1.3),new T.MeshBasicMaterial({map:wax}),0,.227,0,note).rotation.x=-Math.PI/2
const art=wax.image
art.id='face';art.setAttribute('aria-hidden','true');packet.append(art)
// El icono conserva el rojo original, independiente del sobre de la carta.
{
 const c=$('#mini').getContext('2d')
 const dye=c.createLinearGradient(0,0,0,96)
 dye.addColorStop(0,'#c33c4c');dye.addColorStop(1,'#8d112e')
 c.fillStyle=dye;c.fillRect(0,0,144,96)
 c.strokeStyle='#f6cf88';c.lineWidth=1.5;c.strokeRect(1,1,142,94)
 c.beginPath();c.moveTo(1,1);c.lineTo(72,56);c.lineTo(143,1);c.stroke()
 c.fillStyle='#721127';c.beginPath();c.arc(72,56,16,0,tau);c.fill()
 c.fillStyle='#ba3141';c.beginPath();c.arc(72,56,13,0,tau);c.fill()
 c.fillStyle='#ffcf91';c.font='18px Georgia';c.textAlign='center';c.fillText('♥',72,62)
}


// Satén con orilla tejida y reflejos a lo largo de los pliegues
const silkMap=tex((c,n)=>{
 let g=c.createLinearGradient(0,0,n,0)
 for(let [k,v] of [[0,'#924e68'],[.022,'#fff0e4'],[.045,'#d58c9d'],[.15,'#efb8bf'],[.45,'#c0778b'],[.72,'#ffd5d4'],[.95,'#c97c96'],[.98,'#fff2e7'],[1,'#713448']])g.addColorStop(k,v)
 c.fillStyle=g;c.fillRect(0,0,n,n);grain(c,n,18000)
},256)
const silk=new T.MeshPhongMaterial({map:silkMap,specular:0xffdfaf,shininess:34,side:T.DoubleSide})
function textile(parent,rows){
 const g=new T.PlaneGeometry(1,1,8,rows),m=mesh(g,silk,0,0,0,parent)
 m.castShadow=m.receiveShadow=true;m.frustumCulled=false
 return fn=>{
 let p=g.attributes.position
 for(let j=0;j<=rows;j++)for(let i=0;i<=8;i++)p.setXYZ(j*9+i,...fn(j/rows,i/4-1))
 p.needsUpdate=true;g.computeVertexNormals()
 }
}
const belt=textile(sash,96)
const loops=[textile(bow,64),textile(bow,64)],ends=[textile(bow,40),textile(bow,40)]
const knot=block(bow,gilt,0,.802,.209,.31,.317,.41,.096)
const loopCurve=new T.CatmullRomCurve3([[0,.74,.12],[.43,1.026,.022],[.876,1.09,-.064],[.975,.855,-.026],[.81,.718,.073],[.42,.689,.154],[0,.742,.14]].map(a=>V(...a)))
const beltCurve=new T.CatmullRomCurve3([[.653,-1.02],[.653,-.82],[.653,0],[.653,.84],[.647,.983],[.62,1.048],[.569,1.073],[.47,1.074],[.258,1.056],[.07,1.013],[-.52,1.012],[-.738,.99],[-.76,.71]].map(([y,z])=>V(0,y,z)))
const tailCurve=new T.CatmullRomCurve3([[0,.74,.12],[.29,.78,.39],[.55,.678,.73],[.755,.685,1.036],[.829,.46,1.127],[.87,.24,1.13]].map(a=>V(...a)))
let progress=0,phase=0,motion=0,drag=null,unit=1,handle=V()
function drape(f,fall=0){
 let shrink=1-ease(clamp((f-.52)*2.1))
 knot.scale.setScalar(.12+.88*shrink)
 for(let i=0;i<2;i++){
  let side=i?1:-1,k=1-.98*ease(clamp((f-(i?0:.32))/.68))
  loops[i]((t,u)=>{
   let v=loopCurve.getPoint(t),fold=Math.sin(t*Math.PI),tilt=Math.cos(t*Math.PI)
   return [side*(v.x+.052*u*fold)*k,.734+(v.y-.734+u*.081*tilt+.031*(1-u*u))*k,v.z+.164*u*k+.03*u*fold]
  })
  ends[i]((t,u)=>{
   let v=tailCurve.getPoint(t*(i?1:.91)-Math.max(0,t-.88)*.47*(1-Math.abs(u)))
   let d=i?f:0
   return [side*(v.x+u*(.092+.044*t)+d*.28*t),Math.max(v.z<1.062?.646:-3,v.y+.038*u+.022*(1-u*u)-d*.907*t**4),v.z-.08*u*(1-t)+d*.22*t+Math.sin(t*6)*.035*(1-u*u)]
  })
 }
 belt((t,u)=>{
  let u0=t+fall*1.38,v=beltCurve.getPoint(Math.min(1,u0))
  return [u*.168+.08*fall*Math.sin(t*5),v.y-.008*u*u-Math.max(0,u0-1)*5,v.z+.016*(1-u*u)+fall*.15]
 })
 let tipPos=beltCurve.getPoint(Math.min(1,.19+fall*1.38))
 bow.position.set(fall*.44,tipPos.y-.635-Math.max(0,fall*1.38-.77)*5,Math.max(0,tipPos.z)+fall*.2)
 handle.set(.87+.28*f,.24-.907*f,1.13+.22*f)
}

let focusX=0,focusY=0
function fitBox(){
 unit=Math.min(screenW/3.55,screenH/5.32)
 let w=screenW/unit,h=screenH/unit
 lens.left=-w/2;lens.right=w/2;lens.top=h/2;lens.bottom=-h/2;lens.updateProjectionMatrix()
 backdrop.scale.setScalar(Math.max(w,h))
 if(!guide.hidden)locate()
}
function locate(){
 lid.updateMatrix()
 let v=phase?V(0,.443,1.055).applyMatrix4(lid.matrix):handle.clone()
 v.applyEuler(parcel.rotation)
 focusX=screenW*.5+v.x*unit;focusY=screenH*.5-v.y*unit
 tip.style.left=focusX+'px';tip.style.top=focusY+'px'
 tip.classList.toggle('up',!!phase);tip.hidden=!!drag||!!motion
}
function resetStep(n){
 $('#dedication').style.opacity='1'
 phase=n;motion=0;drag=null;progress=0
 $('#guide p').textContent=n?'Desliza la tapa hacia arriba':'Jala la cinta rosa hacia abajo'
 $('#steps i').style.setProperty('--fill',n?'100%':'0%')
 $('#steps i:last-child').style.setProperty('--fill','0%')
 locate()
}
// Fundido breve entre la sala y la vista cercana, sin capturar datos fuera de la escena.
function blendView(entering){
 const layer=document.createElement('canvas')
 layer.width=canvas.width;layer.height=canvas.height
 const ctx=layer.getContext('2d')
 if(!ctx)return
 if(entering)r.render(scene,cam)
 else r.render(stage,lens)
 ctx.drawImage(canvas,0,0)
 layer.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1'
 frameRoot.append(layer)
 const anim=layer.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:entering?'scale(1.12)':'scale(1.03)'}],{duration:510,easing:'ease-in-out',fill:'forwards'})
 anim.onfinish=()=>layer.remove()
}


function present(){deck.hidden=true;blendView(true);
 modal.close();guide.classList.remove("reading");parcel.position.y=0;arrivalTime=0;note.visible=true;guide.hidden=false;$('header').hidden=$('footer').hidden=true
 $('#guide h2').textContent=data.nombre
 bow.visible=sash.visible=true;lid.visible=true;lid.position.set(0,0,0);lid.rotation.set(0,0,0)
 note.position.set(0,0,0);note.rotation.set(0,0,0)
 drape(0);resetStep(0);fitBox();$('#leave').focus({preventScroll:true})
}
function leave(){blendView(false);
 drag=null;motion=0;guide.hidden=true;$('header').hidden=$('footer').hidden=false
}
$('#leave').onclick=leave
function lift(f){
 $('#dedication').style.opacity=1-clamp(f*2)
 lid.position.set(-.07*f,1.17*f,-.28*f)
 lid.rotation.z=.085*f;lid.rotation.x=-.08*f
}
function advance(f){
 progress=clamp(f)
 if(phase)lift(progress);else drape(progress)
 $(phase?'#steps i:last-child':'#steps i').style.setProperty('--fill',progress*100+'%')
 if(progress>=.99){effect('hoja',.255,phase?.82:1.23);
  motion=performance.now();drag=null
  $('#guide p').textContent=phase?'Una carta para ti…':''
 }
 locate()
}
function drawGift(){
 if(arrivalTime)parcel.position.y=-ease(clamp((performance.now()-arrivalTime)/1260))*(screenH/unit*.58+2)
 if(motion){
 let dt=performance.now()-motion
 if(!phase){
 let f=clamp(dt/620)
 drape(1,f)
 if(f===1){bow.visible=sash.visible=false;resetStep(1)}
 }else{
 let f=clamp(dt/625)
 lift(1+f*f*screenH/unit)
 let a=clamp((dt-170)/485)
 note.position.y=.57*a*a;note.position.z=.26*a*a;note.rotation.x=.29*a*a
 if(a>=1){lid.visible=false;receiveNote()}
 }
 }
 r.render(stage,lens)
}
canvas.onpointerdown=e=>{
 if(modal.open||guide.hidden||motion||drag||!e.isPrimary)return
 const point=canvasPoint(e)
 let dx=Math.abs(point.x-focusX),dy=Math.abs(point.y-focusY)
 if(dx>Math.max(40,unit*(phase?1.35:.43))||dy>Math.max(39,unit*(phase?.75:.42))){
 tip.animate([{scale:1},{scale:1.27},{scale:1}],{duration:360});return
 }
 canvas.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,start:progress,y:point.y,lastY:point.y};tip.hidden=true
}
canvas.onpointermove=e=>{
 if(e.pointerId!==drag?.id)return
 drag.lastY=canvasPoint(e).y
 advance(drag.start+(phase?-1:1)*(drag.lastY-drag.y)/(unit*(phase?1.12:.92)))
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
 if(e.pointerId===drag?.id){drag=null;locate()}
}




const reader=$('#reader'),pages=data.paginas||data.carta,prev=$('#pages button'),next=$('#pages button:last-child')
let page=0,holdStart=null,frame,opening=false,startTouch
function display(el){
 for(let e of [reader,packet])e.hidden=e!==el
 $('#holdhint').hidden=el!==packet
 if(!modal.open)modal.showModal()
 if(el===packet)packet.focus({preventScroll:true})
}
function turn(n,animate=true){
 if(n<0||n>=pages.length)return; if(animate)effect('hoja',.45,1.03)
 let d=n>=page?1:-1;page=n
 paper.querySelector('h2').textContent=n===0?data.saludo:''
 paper.querySelector('p').textContent=Array.isArray(pages[n])?pages[n].join('\n\n'):pages[n]
 paper.querySelector('em').textContent=n===pages.length-1?data.firma:''
 $('#pages').hidden=pages.length===1;prev.disabled=n===0;next.disabled=n===pages.length-1
 $('#pages span').textContent=(n+1)+'  /  '+pages.length
 paper.scrollTop=0
 if(animate)paper.animate([{transform:'rotateY('+d*67+'deg)',opacity:.25},{transform:'rotateY(0deg)',opacity:1}],{duration:420,easing:'ease-out'})
}
function read(){display(reader);turn(0)}
prev.onclick=()=>turn(page-1);next.onclick=()=>turn(page+1)
paper.onpointerdown=e=>{startTouch=[e.clientX,e.clientY];paper.setPointerCapture(e.pointerId)}
paper.onpointerup=e=>{if(!startTouch)return;let dx=e.clientX-startTouch[0];if(Math.abs(dx)>46&&Math.abs(dx)>Math.abs(e.clientY-startTouch[1])*1.3)turn(page-Math.sign(dx));startTouch=null}
function syncBubble(){
 const b=$('#bag')
 b.setAttribute('aria-label',owned?'Leer mi carta':'Ir al regalo')
 b.classList.toggle('saved',owned)
}
syncBubble()
$('#bag').onclick=()=>{
 if(owned){read();return}
 if(view==='Pino')present()
 else travel('Pino')
}
function resetSeal(){
 cancelAnimationFrame(frame);holdStart=null;packet.style.setProperty('--turn','0turn')
}
// El proyector ortográfico y el DOM comparten el mismo rectángulo en pantalla.
let arriving=false,flight,extraction,arrivalTime=0
function receiveNote(){
 note.updateWorldMatrix(true,false)
 function corner(x,z){
  let q=V(x,.227,z).applyMatrix4(note.matrixWorld)
  const bounds=canvas.getBoundingClientRect()
  return {x:bounds.left+bounds.width/2+q.x*unit,y:bounds.top+bounds.height/2-q.y*unit}
 }
 const a=corner(-.975,-.65),b=corner(.975,-.65),c=corner(-.975,.65)
 motion=0;arriving=true;arrivalTime=performance.now()
 guide.classList.add('reading');modal.className='fromGift'
 display(packet);note.visible=false
 const rect=packet.getBoundingClientRect()
 let matrix=[(b.x-a.x)/rect.width,(b.y-a.y)/rect.width,(c.x-a.x)/rect.height,(c.y-a.y)/rect.height,a.x-rect.left,a.y-rect.top]
 flight=packet.animate([{transform:'matrix('+matrix.join(',')+')',boxShadow:'0 2px 5px #0002'},{transform:'matrix(1,0,0,1,0,0)',boxShadow:'0 25px 45px #150711'}],{duration:940,easing:'cubic-bezier(.25,.43,.23,1)'})
 flight.onfinish=()=>{arriving=false}
}
// La hoja real se despliega tras el bolsillo del sobre hasta ocupar el lector.
function extractLetter(){effect('hoja',.51,.91);
 let env=packet.getBoundingClientRect()
 modal.classList.add('extracting')
 $('#holdhint').hidden=true
 packet.style.position='fixed';packet.style.width=env.width+'px';packet.style.top=env.top+'px';packet.style.left=env.left+'px'
 reader.hidden=false
 turn(0,false)
 let dest=paper.getBoundingClientRect()
 let scale=Math.min((env.width-26)/dest.width,1)
 const start=performance.now()
 let startX=env.left+(env.width-dest.width*scale)/2
 const startY=env.top+12
 function slide(now){
  if(!modal.open||!opening)return
  let ms=now-start
  let out=ease(clamp((ms-360)/1170)),finish=ease(clamp((ms-1130)/620))
  let drop=ease(clamp((ms-320)/1350))
  let offset=drop*(canvas.getBoundingClientRect().bottom-env.top+42)
  packet.style.transform='translateY('+offset+'px)'
  let x=startX+(dest.left-startX)*finish,y=startY+(dest.top-startY)*out-Math.sin(out*Math.PI)*Math.min(52,env.height*.22)
  let s=scale+(1-scale)*finish
  paper.style.transform='translate('+(x-dest.left)+'px,'+(y-dest.top)+'px) scale('+s+')'
  // Corte de la hoja en el borde en V del bolsillo, en coordenadas del papel.
  let edge=(env.top+offset-y)/s
  let middle=edge+.565*env.height/s;paper.style.opacity=clamp((ms-240)/100)
  paper.style.clipPath='polygon(0 0,100% 0,100% '+Math.max(0,edge)+'px,50% '+Math.max(0,middle)+'px,0 '+Math.max(0,edge)+'px)'
  if(ms<1770){extraction=requestAnimationFrame(slide);return}
  owned=true;syncBubble()
  try{localStorage.setItem(key,'1')}catch{}
  packet.hidden=true;modal.classList.remove('extracting');modal.classList.add('landed')
  resetEnvelope()
  $('#close').focus({preventScroll:true})
  msg('Tu carta está en la burbuja del sobre')
 }
 extraction=requestAnimationFrame(slide)
}
function resetEnvelope(){
 cancelAnimationFrame(extraction);flight?.cancel();arriving=false;opening=false
 resetSeal();packet.className=''
 for(let p of ['position','top','left','width','transform'])packet.style.removeProperty(p)
 paper.style.removeProperty('opacity');paper.style.removeProperty('transform');paper.style.removeProperty('clip-path')
}



function press(){
 if(arriving||opening||holdStart!==null)return
 holdStart=performance.now()
 function fill(){
 let f=clamp((performance.now()-holdStart)/1200)
 packet.style.setProperty('--turn',f+'turn')
 if(f<1){frame=requestAnimationFrame(fill);return}
 opening=true;packet.className='open';extractLetter()
 }
 fill()
}
packet.onpointerdown=e=>{if(e.isPrimary){packet.setPointerCapture(e.pointerId);press()}}
packet.onpointerup=packet.onpointercancel=packet.onlostpointercapture=()=>{if(!opening)resetSeal()}
packet.oncontextmenu=e=>e.preventDefault()
packet.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();press()}}
packet.onkeyup=()=>{if(!opening)resetSeal()}
modal.onclose=()=>{
 if(modal.classList.contains('fromGift')){guide.classList.remove('reading');leave()}
 modal.className='';resetEnvelope()
}
$('#close').onclick=()=>modal.close()
document.addEventListener('keydown',e=>{
 if(opening||arriving)return
 if(!guide.hidden&&!modal.open){if(e.key==='Escape')leave();else if(!motion&&e.key===(phase?'ArrowUp':'ArrowDown')){e.preventDefault();advance(progress+.1)}}
 else if(modal.open&&!reader.hidden){if(e.key==='ArrowLeft')turn(page-1);if(e.key==='ArrowRight')turn(page+1)}
})
showTrack();resize();go(view);tvStatus();pos.copy(goal);look.copy(aim);settle()
function choose(n){
 if(n==='Radio'){openRadio();return}
 if(n==='Regalo'||n==='Otros'){
 if(view!=='Pino')travel('Pino')
 else if(n==='Regalo')present()
 else msg('Este no tiene nombre…')
 }else if(n in views)travel(n)
}
packet.setAttribute('aria-label','Mantén pulsado el sello para abrir');let ray=new T.Raycaster()
canvas.addEventListener('pointerdown',e=>{if(view==='Sillón'&&guide.hidden){moved=false;pan=[e.clientX,e.clientY,yaw,pitch];canvas.setPointerCapture(e.pointerId)}})
canvas.addEventListener('pointermove',e=>{if(pan){
 let dx=e.clientX-pan[0],dy=e.clientY-pan[1];if(Math.hypot(dx,dy)>5)moved=true
 yaw=T.MathUtils.clamp(pan[2]+dx*.003,-.77,1.02);pitch=T.MathUtils.clamp(pan[3]+dy*.003,-.53,.53)
}})
canvas.addEventListener('lostpointercapture',()=>pan=null)
canvas.onclick=e=>{if(modeDVD)return;if(view==='TV'&&guide.hidden){aimRay(e);const key=ray.intersectObjects(tvTargets.slice(1),false)[0];if(key)operateTV(key.object.name);return}if(view==='Radio'&&guide.hidden){touchReceiver(e);return}if(!guide.hidden||moved&&view==='Sillón')return;aimRay(e)
 if(view==='Mesa'||details[view]){
  const item=ray.intersectObjects(tableTargets,false)[0]
  if(item)travel(item.object.name)
  else if(details[view])travel('Mesa')
  return
 }
 let obj=ray.intersectObjects(targets.filter(o=>view!=='Sillón'||o.name!=='Sillón'),false)[0];if(obj)choose(obj.object.name)}
let clock=new T.Clock(),slowFrames=0,lastAdjust=0
function render(){
 let dt=Math.min(clock.getDelta(),.22),t=clock.elapsedTime,k=1-Math.exp(-dt*4.3)
 if(guide.hidden && !modal.open && t>2 && dt>.048)slowFrames++;else slowFrames=Math.max(0,slowFrames-1)
 if(slowFrames>=15 && t-lastAdjust>4 && r.getPixelRatio()>1){
  lastAdjust=t;slowFrames=0;pixelBudget=Math.max(1,r.getPixelRatio()*.82);requestFit()
 }
 animateCase(dt);updateReceiver(k);pos.lerp(goal,k);look.lerp(aim,k);cam.position.copy(pos)
 if(view!=='TV'&&!tableDisplay.visible&&pos.distanceToSquared(goal)<.24)tableDisplay.visible=true
 foyer.visible=cam.position.z<7.28&&view==="Sillón";cam.lookAt(look);cam.rotateY(yaw);cam.rotateX(pitch)
 time.value=t
 if(fixedTV()){if(!document.hidden&&!modal.open)paintTV();requestAnimationFrame(render);return}
 if(tvFrame)clearTVFrame()
 for(let i=1;i<points.length;i+=3)points[i]=(points[i]+8-dt*(.24+i%7*.043))%8
 snowGeo.attributes.position.needsUpdate=true
 drift(t);car.position.set(t*1.3%16-10,.58,-4.9);walker.position.set(4-t*.47%13,.58+.025*Math.sin(t*9),-4.1)
 sleigh.position.set(t*.99%22-11,4.25+.22*Math.sin(t),-6.6)
 time.value=t
 embers.forEach((o,i)=>{let u=(t*(.45+i*.013)+i*.173)%1;o.position.set(X+.39*Math.sin(i*73)+.05*Math.sin(6*u+i),.33+u*.8,.17);o.scale.set(.009,.022,.009).multiplyScalar(1-u)})
 fire.intensity=2.2+.3*Math.sin(t*7)+.25*Math.cos(t*13)
 lamps.forEach((a,i)=>a.material.opacity=.7+.25*Math.sin(i+t*2))
 if(!document.hidden && (repaint || !modal.open || arrivalTime&&performance.now()-arrivalTime<1530)){if(guide.hidden)r.render(scene,cam);else drawGift();repaint=false}requestAnimationFrame(render)
}
render()
}
init().catch(e=>{console.error(e);$('#hint').textContent='No se pudo abrir la sala. Revisa el JSON y usa un servidor web con WebGL.'})

