const $=s=>document.querySelector(s),T=THREE,V=(...a)=>new T.Vector3(...a)
async function init(){
const data=await fetch('contenido.json').then(r=>r.json())
document.title=data.titulo
const canvas=$('#room'),r=new T.WebGLRenderer({canvas,antialias:true}),scene=new T.Scene(),cam=new T.PerspectiveCamera(55,1,.04,70)
scene.background=new T.Color(0x0a142f)
r.setPixelRatio(Math.min(devicePixelRatio,1.8))
const mats={},geos={},fixed=new T.Group(),targets=[],gold=0xe7a34d,red=0xa91e32,oak=0x743c26,cream=0xffe3ac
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
 c.fillStyle='#941433';c.fillRect(0,0,n,n)
 for(let i=0;i<6;i++)for(let j=0;j<6;j++){
 let x=(i+.5)*n/6,y=(j+.5)*n/6
 flake(c,x,y,(i+j)%2?24:12,'#f9bd77')
 c.fillStyle='#f5cc83';c.fillRect(x+32,y+32,5,5)}
 grain(c,n,22000)
})
const timber=painted((c,n)=>{
 c.fillStyle='#733722';c.fillRect(0,0,n,n)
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
const velvet=textileMat(0x83182d),cranberry=textileMat(0xb22830),linen=textileMat(0xffe4b8)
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
const ribbonRed=finish(0x9e1126,.36,.075),ribbonGold=finish(0xffb241,.29,.32)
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
 c.fillStyle='#671b27';c.fillRect(0,0,n,n);c.translate(n/2,n/2)
 function border(r,w,color){c.beginPath();c.arc(0,0,r,0,tau);c.strokeStyle=color;c.lineWidth=w;c.stroke()}
 for(let r of [487,421,301,204,112]){
 border(r,12,'#b17145');border(r,6,'#351a21');border(r+8,2,'#f4bb76')}
 border(454,50,'#192f30');border(357,90,'#832e2a');border(247,76,'#303835')
 for(let [r,count,k] of [[454,64,17],[357,32,30],[249,24,27],[157,16,25],[68,8,22]]){
 for(let j=0;j<count;j++){
 c.rotate(tau/count);c.save();c.translate(0,r)
 for(let t=0;t<8;t++){
 c.rotate(PI/4);c.fillStyle=t%2?'#be7247':j%2?'#d89f60':'#d7bd86'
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
 c.fillStyle='#143c38';c.fillRect(0,0,n,n)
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
front(-3.36,4.7,-9,1.02,1.02,moon,fixed,true)
gleam(-3.36,4.7,-8.98,4.3,0x93baff,.37)
const snowcap=flat(0xaabfe1),night=flat(0x13223e),road=flat(0x415b86),sill=flat(0x809dc7)
box(0,.51,-8,36,.09,14,flat(0x6684b1))
box(0,.553,-4.87,34,.02,1.09,road)
let glass=tex((c,n)=>{
 let g=c.createLinearGradient(0,0,0,n);g.addColorStop(0,'#ff9550');g.addColorStop(1,'#fff3a7');c.fillStyle=g;c.fillRect(0,0,n,n)
 c.fillStyle='#c55c24';for(let i=0;i<12;i++){c.fillRect(i*11,0,2,n)}
 c.fillStyle='#281d32';c.fillRect(60,0,9,n);c.fillRect(0,50,n,8)
})
const pane=new T.MeshBasicMaterial({map:glass})
const housePaint=[0x243b60,0x3c364e,0x543044,0x233654,0x293358].map(flat)
for(let i=-6;i<=5;i++){
 let x=i*1.94+.39,h=1.17+rand()*.55,z=-7.39+rand()*.55,col=housePaint[(i+9)%5]
 box(x,.55+h/2,z,1.72,h,1.47,col)
 box(x,.55+h,z,1.215,1.215,1.45,col).rotation.z=PI/4
 box(x+.56,1.05+h,z-.2,.2,.8,.26,night)
 box(x+.56,1.47+h,z-.2,.28,.084,.33,snowcap)
 for(let s of [-1,1]){
  box(x+.484*s,.93+h,z,1.42,.153,1.76,night).rotation.z=-s*PI/4
  box(x+.486*s,1.013+h,z,1.45,.135,1.8,snowcap,fixed,.054).rotation.z=-s*PI/4
  box(x+.804*s,.56+h/2,z+.75,.068,h,.06,night)
  for(let y of [1.01,h+.268]){
   let xx=x+s*.52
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
scene.add(new T.Points(snowGeo,new T.PointsMaterial({size:.039,color:0xf0faff,map:fuzz,transparent:true,depthWrite:false})))
const winterFir=tex((c,n)=>{
 c.fillStyle='#14233e';c.fillRect(123,20,10,236)
 for(let j=0;j<26;j++)for(let s of [-1,1]){
 let y=45+j*7,len=22+j*3.39
 for(let k=0;k<14;k++){
 let x=128+s*k*len/14,b=y+k*2
 c.lineWidth=5;c.strokeStyle='#10243e';c.beginPath();c.moveTo(x,b-24);c.lineTo(x+s*11,b+rand()*10);c.stroke()
 c.strokeStyle=j%3?'#466496':'#9ebde5';c.beginPath();c.moveTo(x,b-27);c.lineTo(x+s*10,b-22);c.stroke()
 }}
},256)
const winterMat=new T.MeshBasicMaterial({map:winterFir,alphaTest:.42,side:T.DoubleSide})
for(let i=-6;i<6;i++){
 let h=1.28+rand()*1.37,x=i*1.94-.61
 for(let s of [-1,1]){let o=mesh(geos.fir??=new T.PlaneGeometry(),winterMat,x,.54+h*.5,-5.95);o.scale.set(h*.57,h,1);o.rotation.y=s*.55}
}
for(let i=-4;i<5;i++)ball(i*.84,.55,-3.64,.68,.098+rand()*.13,.34,sill)
for(let x of [-3.21,-.35]){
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


// Ramillas de abeto en capas cruzadas con agujas individuales
const spray=tex((c,n)=>{
 function twig(x,y,endX,endY,w){
 let dx=endX-x,dy=endY-y,d=Math.hypot(dx,dy)
 c.lineCap='round';c.lineWidth=4;c.strokeStyle='#614629'
 c.beginPath();c.moveTo(x,y);c.lineTo(endX,endY);c.stroke()
 for(let k=0;k<d/2;k++)for(let s of [-1,1]){
 let t=k*2/d,h=w*(.47+rand()*.65)*(1-.63*t),a=x+t*dx,b=y+t*dy
 c.beginPath();c.moveTo(a,b)
 c.lineTo(a+(dx*.81-dy*s)*h/d,b+(dy*.81+dx*s)*h/d)
 c.strokeStyle=['#12513a','#296443','#447c49','#154f36','#35734c'][Math.floor(rand()*5)]
 c.lineWidth=2.2+rand()*1.62;c.stroke()}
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
 let a=tau*(i/n+j*.381),u=V(cos(a),0,sin(a)),v=V(-sin(a),0,cos(a)),len=w*(.91+.089*rand())
 let root=u.clone().multiplyScalar(w*.28).setY(y+.45)
 let end=u.clone().multiplyScalar(len).setY(y+.08*rand())
 sprig(fixed,root,end,.46+.12*w,v)
 for(let s of [-1,1]){
 let tip=end.clone().addScaledVector(v,s*(.056+.085*w)).addScaledVector(u,-.045)
 tip.y+=.154*rand()
 sprig(fixed,root.clone().lerp(end,.3),tip,.33+w*.073,v.clone().setY(s*.96))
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
for(let [x,z,w,h,c,b,angle] of [[-.77,.64,.47,.4,red,cream,.26],[.72,.72,.51,.56,stripes,ribbonRed,-.14],[-.508,1.14,.35,.26,0x16514a,ribbonGold,.16],[.09,1.16,.63,.42,wrap,ribbonGold,0],[.7,1.33,.32,.24,brass,ribbonRed,-.34]]){
 let p=cluster(x,.021,z);p.rotation.y=angle
 shadow(x,z,w*2.3,w*2.3)
 box(0,h/2,0,w,h,w,c,p,.012);box(0,h-.051,0,w+.024,.102,w+.024,c,p,.009)
 box(0,h-.101,0,w+.026,.008,w+.026,brass,p)
 for(let i of [-1,1])box(0,h/2,0,i===1?w+.035:.13*w,h+.016,i===1?.13*w:w+.035,b,p,.004)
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

// Radio de sobremesa de nogal, rejilla acústica y escala iluminada
box(X,1.978,-.025,1.082,.689,.459,cherry,fixed,.098)
box(X,1.668,-.025,1.109,.068,.463,ebony,fixed,.029)
box(X,1.978,.193,.996,.607,.05,brass,fixed,.022)
box(X,1.978,.215,.972,.578,.041,ebony,fixed,.017)
const speaker=tex((c,n)=>{
 c.fillStyle='#301e19';c.fillRect(0,0,n,n)
 for(let i=0;i<n;i+=7){
 c.fillStyle='#9a6840';c.fillRect(i,0,3,n)
 c.fillStyle='#20100f';c.fillRect(0,i,n,4)
 c.fillStyle='#daae6a';c.fillRect(0,i,n,1)}
},512)
front(X,2.071,.24,.864,.286,speaker)
for(let i=-5;i<=5;i++){
 box(X+.077*i,2.068,.252,.026,.317,.03,cherry,fixed,.011)
 box(X+.077*i,2.07,.268,.004,.303,.004,brass)}
for(let y of [1.921,2.218])box(X,y,.26,.92,.012,.011,brass)
let dial=tex((c,n)=>{
 let g=c.createLinearGradient(0,0,0,144)
 g.addColorStop(0,'#a65b22');g.addColorStop(.38,'#ffdf8d');g.addColorStop(1,'#ce7223')
 c.fillStyle=g;c.fillRect(0,0,n,144)
 c.fillStyle='#49210e';c.font='bold 21px Georgia';c.textAlign='center'
 for(let i=0;i<81;i++){
 c.fillRect(16+6*i,17,2,i%10?13:28)
 if(i%10===0)c.fillText(88+i/4,16+i*6,69)}
 c.fillText('•  N O C H E   F M  •',256,112)
 c.fillStyle='#a01910';c.fillRect(311,0,5,144)
},512,144)
box(X,1.811,.25,.542,.154,.032,brass,fixed,.015)
front(X,1.811,.27,.513,.129,dial,fixed,true)
for(let s of [-1,1]){
 let x=X+.368*s
 for(let [z,radius,m] of [[.25,.097,brass],[.276,.081,ebony],[.297,.061,brass],[.316,.052,cherry]]){
 cone(x,1.808,z,radius,radius,.028,m).rotation.x=PI/2}
 box(x,1.836,.334,.009,.036,.01,giltEdge)
}
gleam(X,1.813,.289,.43,0xffad45,.18)
hit('Radio',X,1.93,0,1.14,.74,.7)

// Instanciar piezas repetidas y unir la geometría de las piezas únicas por material
fixed.updateMatrixWorld(true)
const batches={},unique={}
fixed.traverse(o=>{if(o.isMesh)(batches[o.geometry.uuid+o.material.uuid]??=[]).push(o)})
function put(o){
 o.castShadow=!o.material.isMeshBasicMaterial&&o.material!==green
 o.receiveShadow=!o.material.isMeshBasicMaterial
 scene.add(o)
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
scene.remove(fixed)
fixed.clear()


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
function drift(t){
 step[0].rotation.z=sin(t*9)*.425;step[1].rotation.z=-step[0].rotation.z
 dust.position.set(.12*sin(t*.41),.13*sin(t*.37),0)
}

const modal=$('#modal'),packet=$('#packet'),paper=$('article'),hint=$('#hint'),nav=$('nav')
const views={
 Entrada:[[0,1.76,7],[0,1.85,0],'Toca un rincón para acercarte','#ffe8be'],
 Sillón:[[-1.52,1.53,2.32],[.7,1.71,0],'Desliza para mirar alrededor','#ffe1af'],
 Pino:[[.08,1.39,3.65],[.08,.61,.93],'Busca el regalo con tu nombre','#fff1bc'],
 Chimenea:[[1.86,1.34,3.06],[1.86,1.24,0],'Toca la radio para cambiar de canción','#ffc18c'],
 Ventana:[[-1.8,2.33,.38],[-1.8,2.35,-4],'Quédate un momento a mirar la nieve','#daeaff']}
let view='Entrada',pos=V(),look=V(),goal,aim,owned=false,delay,ctx,gain,player,timer,playing=false,index=-1
let yaw=0,pitch=0,pan=null,moved=false
const key='navidad:v2:'+data.nombre
try{owned=localStorage.getItem(key)==='1'}catch{}
function msg(t){clearTimeout(delay);hint.textContent=t;delay=setTimeout(()=>hint.textContent=views[view][2],4200)}
function button(host,title,fn){let b=document.createElement('button');b.textContent=title;b.onclick=fn;host.append(b)}
function volume(){if(gain&&playing)gain.gain.setTargetAtTime(view==='Ventana'?.07:.34,ctx.currentTime,.45)}
function go(name){
 moved=false;yaw=pitch=0;view=name;let [a,b,t,color]=views[name];goal=V(...a);aim=V(...b)
 if(name==='Entrada')goal.z=Math.max(5.85,5.42/cam.aspect)
 if(name==='Pino')goal.z=Math.max(3,1.42/cam.aspect+1.1)
 if(name==='Chimenea')goal.z=Math.max(3.12,1.58/cam.aspect+.42)
 if(name==='Ventana')goal.z=Math.min(.85,.97/Math.min(1,cam.aspect)-1.32)
 cam.fov=name==='Sillón'?83:54;cam.updateProjectionMatrix()
 $('#heading').textContent=name==='Entrada'?data.titulo:name
 paper.style.setProperty('--paper','linear-gradient(120deg,'+color+',#fff4d9 80%,'+color+')')
 clearTimeout(delay);hint.textContent=t;nav.replaceChildren()
 let choices={Entrada:['Sillón','Pino','Chimenea','Ventana'],Sillón:['Entrada','Pino','Chimenea'],Pino:['Entrada','Sillón'],Chimenea:['Entrada','Radio','Ventana'],Ventana:['Entrada','Sillón']}[name]
 choices.forEach(n=>button(nav,n==='Entrada'?'‹ Sala':n==='Radio'?'♫ Radio':n,()=>choose(n)))
 volume()
}
function resize(){r.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;go(view);fitBox()}
addEventListener('resize',resize)
function music(next){
 if(!ctx){ctx=new AudioContext();gain=ctx.createGain();gain.connect(ctx.destination);player=new Audio();ctx.createMediaElementSource(player).connect(gain);player.onended=()=>music(true);player.onerror=()=>{stop();msg('No se pudo abrir la canción')}}
 ctx.resume();clearInterval(timer);player.pause()
 if(!next&&playing){stop();msg('Música en pausa');return}
 if(next||index<0)index=(index+1)%data.canciones.length
 let song=data.canciones[index];playing=true;volume();$('#sound').textContent='Ⅱ';msg('♫  '+song.titulo)
 if(song.archivo){if(next||!player.src)player.src=song.archivo;player.play().catch(()=>{stop();msg('Revisa el archivo de música')});return}
 let notes=index%2?[62,69,73,76,74,69,66,64,59,66,69,74,73,69,66,61]:[60,67,72,76,79,76,72,67,57,64,69,72,76,72,69,64,53,60,65,69,72,69,65,60,55,62,67,71,74,71,67,62],i=0
 function tick(){for(let n of i%8?[notes[i]]:[notes[i],notes[i]-12]){
 let o=ctx.createOscillator(),env=ctx.createGain(),t=ctx.currentTime;o.frequency.value=440*2**((n-69)/12);env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(.28,t+.025);env.gain.exponentialRampToValueAtTime(.0001,t+2.3);o.connect(env);env.connect(gain);o.start();o.stop(t+2.4)}
 i=(i+1)%notes.length}
 tick();timer=setInterval(tick,index%2?490:390)
}
function stop(){playing=false;clearInterval(timer);gain.gain.setTargetAtTime(0,ctx.currentTime,.03);$('#sound').textContent='♫'}
$('#sound').onclick=()=>music(false)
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
 c.fillStyle='#9b1031';c.fillRect(0,0,n,n)
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){
  let x=(i+.5)*64,y=(j+.5)*64
  if((i+j)%2)flake(c,x,y,16,'#ecb271')
  else {c.fillStyle='#ffd88e';c.beginPath();for(let k=0;k<8;k++){let a=k*tau/8,w=k%2?2.1:9;c.lineTo(x+w*Math.cos(a),y+w*Math.sin(a))}c.fill()}
  c.fillStyle='#ffc474';c.beginPath();c.arc(x+32,y+32,1.9,0,tau);c.fill()
 }
 grain(c,n,64000)
})
const ruby=new T.MeshStandardMaterial({color:0x89102b,roughness:.41}),gilt=new T.MeshStandardMaterial({color:0xffc771,metalness:.25,roughness:.29})
function block(parent,c,x,y,z,w,h,d,b=.012){let m=box(x,y,z,w,h,d,c,parent,b);m.receiveShadow=m.castShadow=true;return m}
// Caja hueca con borde interior y tapa independiente
block(parcel,ruby,0,-.67,0,2.44,.13,1.96)
for(let s of [-1,1]){
 block(parcel,ruby,0,-.18,s*.945,2.44,1.04,.07)
 block(parcel,ruby,1.18*s,-.18,0,.08,1.04,1.84)
 for(let y of [-.65,-.602,.298]){
  block(parcel,gilt,0,y,s*.982,2.43,.012,.006,0)
  block(parcel,gilt,s*1.222,y,0,.006,.012,1.96,0)
 }
}
function panel(w,h,x,y,z,ang){
 let m=mesh(new T.PlaneGeometry(w,h),paperRed,x,y,z,parcel)
 m.rotation.y=ang;m.receiveShadow=true
 let uv=m.geometry.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX()*w/2.45,uv.getY()*h/2.45)
}
panel(2.42,.82,0,-.173,.986,0)
for(let s of [-1,1])panel(1.93,.82,1.225*s,-.173,0,s*Math.PI/2)
block(lid,ruby,0,.437,0,2.54,.322,2.07,.032)
block(lid,paperRed,0,.599,0,2.5,.012,2.04,0)
for(let y of [.309,.548])block(lid,gilt,0,y,0,2.546,.018,2.076,.008)
for(let s of [-1,1]){
 block(lid,gilt,0,.609,s*.961,2.38,.005,.013,0)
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
 c.fillStyle=shade(0,720,'#8e142d','#ba3046');c.fillRect(0,0,1080,720)
 fold([[0,720],[540,281],[1080,720]],shade(281,720,'#b82440','#8d112e'))
 fold([[0,0],[540,432],[1080,0]],shade(0,432,'#c33c4c','#93142c'),'#e9ae70')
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
$('#mini').getContext('2d').drawImage(art,0,0,144,96)


// Satén con orilla tejida y reflejos a lo largo de los pliegues
const silkMap=tex((c,n)=>{
 let g=c.createLinearGradient(0,0,n,0)
 for(let [k,v] of [[0,'#a6521c'],[.022,'#ffedab'],[.045,'#e5993f'],[.15,'#ffcf7c'],[.45,'#ed9d46'],[.72,'#ffd58a'],[.95,'#d4862f'],[.98,'#fff5bc'],[1,'#995019']])g.addColorStop(k,v)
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
const beltCurve=new T.CatmullRomCurve3([[.63,-1.02],[.632,-.82],[.632,0],[.632,.84],[.607,1.053],[.47,1.062],[.258,1.056],[.07,1.013],[-.52,1.012],[-.738,.99],[-.76,.71]].map(([y,z])=>V(0,y,z)))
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
   return [side*(v.x+u*(.092+.044*t)+d*.28*t),v.y+.038*u+.022*(1-u*u)-d*.907*t**4,v.z-.08*u*(1-t)+d*.22*t+Math.sin(t*6)*.035*(1-u*u)]
  })
 }
 belt((t,u)=>{
  let u0=t+fall*1.38,v=beltCurve.getPoint(Math.min(1,u0))
  return [u*.168+.08*fall*Math.sin(t*5),v.y-.008*u*u-Math.max(0,u0-1)*5,v.z+.016*(1-u*u)+fall*.15]
 })
 let tipPos=beltCurve.getPoint(Math.min(1,.23+fall*1.38))
 bow.position.set(fall*.44,tipPos.y-.635-Math.max(0,fall*1.38-.77)*5,Math.max(0,tipPos.z)+fall*.2)
 handle.set(.87+.28*f,.24-.907*f,1.13+.22*f)
}

let focusX=0,focusY=0
function fitBox(){
 unit=Math.min(innerWidth/3.55,innerHeight/5.32)
 let w=innerWidth/unit,h=innerHeight/unit
 lens.left=-w/2;lens.right=w/2;lens.top=h/2;lens.bottom=-h/2;lens.updateProjectionMatrix()
 backdrop.scale.setScalar(Math.max(w,h));drag=null
 if(!guide.hidden)locate()
}
function locate(){
 lid.updateMatrix()
 let v=phase?V(0,.443,1.055).applyMatrix4(lid.matrix):handle.clone()
 v.applyEuler(parcel.rotation)
 focusX=innerWidth*.5+v.x*unit;focusY=innerHeight*.5-v.y*unit
 tip.style.left=focusX+'px';tip.style.top=focusY+'px'
 tip.classList.toggle('up',!!phase);tip.hidden=!!drag||!!motion
}
function resetStep(n){
 $('#dedication').style.opacity='1'
 phase=n;motion=0;drag=null;progress=0
 $('#guide p').textContent=n?'Desliza la tapa hacia arriba':'Jala la punta dorada hacia abajo'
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
 layer.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:1'
 document.body.append(layer)
 const anim=layer.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:entering?'scale(1.12)':'scale(1.03)'}],{duration:510,easing:'ease-in-out',fill:'forwards'})
 anim.onfinish=()=>layer.remove()
}


function present(){blendView(true);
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
 if(progress>=.99){
  motion=performance.now();drag=null
  $('#guide p').textContent=phase?'Una carta para ti…':''
 }
 locate()
}
function drawGift(){
 if(arrivalTime)parcel.position.y=-ease(clamp((performance.now()-arrivalTime)/1260))*(innerHeight/unit*.58+2)
 if(motion){
 let dt=performance.now()-motion
 if(!phase){
 let f=clamp(dt/620)
 drape(1,f)
 if(f===1){bow.visible=sash.visible=false;resetStep(1)}
 }else{
 let f=clamp(dt/625)
 lift(1+f*f*innerHeight/unit)
 let a=clamp((dt-170)/485)
 note.position.y=.57*a*a;note.position.z=.26*a*a;note.rotation.x=.29*a*a
 if(a>=1){lid.visible=false;receiveNote()}
 }
 }
 r.render(stage,lens)
}
canvas.onpointerdown=e=>{
 if(modal.open||guide.hidden||motion||drag||!e.isPrimary)return
 let dx=Math.abs(e.clientX-focusX),dy=Math.abs(e.clientY-focusY)
 if(dx>Math.max(40,unit*(phase?1.35:.43))||dy>Math.max(39,unit*(phase?.75:.42))){
 tip.animate([{scale:1},{scale:1.27},{scale:1}],{duration:360});return
 }
 canvas.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,start:progress,y:e.clientY};tip.hidden=true
}
canvas.onpointermove=e=>{
 if(e.pointerId!==drag?.id)return
 advance(drag.start+(phase?-1:1)*(e.clientY-drag.y)/(unit*(phase?1.12:.92)))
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
 if(el===packet)packet.focus()
}
function turn(n,animate=true){
 if(n<0||n>=pages.length)return
 let d=n>=page?1:-1;page=n
 paper.querySelector('h2').textContent=n===0?data.saludo:''
 paper.querySelector('p').textContent=Array.isArray(pages[n])?pages[n].join('\n\n'):pages[n]
 paper.querySelector('em').textContent=n===pages.length-1?data.firma:''
 prev.disabled=n===0;next.disabled=n===pages.length-1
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
 else go('Pino')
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
  return {x:innerWidth/2+q.x*unit,y:innerHeight/2-q.y*unit}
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
function extractLetter(){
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
  let offset=drop*(innerHeight-env.top+42)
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
resize();pos.copy(goal);look.copy(aim)
function choose(n){
 if(n==='Radio'){music(true);return}
 if(n==='Regalo'||n==='Otros'){
 if(view!=='Pino')go('Pino')
 else if(n==='Regalo')present()
 else msg('Este no tiene nombre…')
 }else if(n in views)go(n)
}
packet.setAttribute('aria-label','Mantén pulsado el sello para abrir');let ray=new T.Raycaster()
canvas.addEventListener('pointerdown',e=>{if(view==='Sillón'&&guide.hidden){moved=false;pan=[e.clientX,e.clientY,yaw,pitch];canvas.setPointerCapture(e.pointerId)}})
canvas.addEventListener('pointermove',e=>{if(pan){
 let dx=e.clientX-pan[0],dy=e.clientY-pan[1];if(Math.hypot(dx,dy)>5)moved=true
 yaw=T.MathUtils.clamp(pan[2]+dx*.003,-.77,1.02);pitch=T.MathUtils.clamp(pan[3]+dy*.003,-.53,.53)
}})
canvas.addEventListener('lostpointercapture',()=>pan=null)
canvas.onclick=e=>{if(!guide.hidden||moved&&view==='Sillón')return;ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam);let obj=ray.intersectObjects(targets.filter(o=>view!=='Sillón'||o.name!=='Sillón'),false)[0];if(obj)choose(obj.object.name)}
let clock=new T.Clock()
function render(){
 let dt=Math.min(clock.getDelta(),.22),t=clock.elapsedTime,k=1-Math.exp(-dt*4.3)
 pos.lerp(goal,k);look.lerp(aim,k);cam.position.copy(pos);cam.lookAt(look);cam.rotateY(yaw);cam.rotateX(pitch)
 for(let i=1;i<points.length;i+=3)points[i]=(points[i]+8-dt*(.24+i%7*.043))%8
 snowGeo.attributes.position.needsUpdate=true
 drift(t);car.position.set(t*1.3%16-10,.58,-4.9);walker.position.set(4-t*.47%13,.58+.025*Math.sin(t*9),-4.1)
 sleigh.position.set(t*.99%22-11,4.25+.22*Math.sin(t),-6.6)
 time.value=t
 embers.forEach((o,i)=>{let u=(t*(.45+i*.013)+i*.173)%1;o.position.set(X+.39*Math.sin(i*73)+.05*Math.sin(6*u+i),.33+u*.8,.17);o.scale.set(.009,.022,.009).multiplyScalar(1-u)})
 fire.intensity=2.2+.3*Math.sin(t*7)+.25*Math.cos(t*13)
 lamps.forEach((a,i)=>a.material.opacity=.7+.25*Math.sin(i+t*2))
 if(guide.hidden)r.render(scene,cam);else drawGift();requestAnimationFrame(render)
}
render()
}
init().catch(e=>{console.error(e);$('#hint').textContent='No se pudo abrir la sala. Revisa el JSON y usa un servidor web con WebGL.'})

