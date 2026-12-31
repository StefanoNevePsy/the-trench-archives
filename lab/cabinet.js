let roomAssets
function loadRoom(){return roomAssets??=Promise.all([...MAPS,DEMA].map(async (url,i)=>{let t=await tex(url);if(i===2||i===5||i===8)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());if(i>=2&&i<=4)t.repeat.set(2.4,1.4);return t}))}
let hdri=29,lampX=-52,cabZoom=100,patinaAmt=44,glassOn=true,controlPanel=false
function mountControls(){
let panel=document.createElement('details');panel.id='optics';panel.open=controlPanel
panel.innerHTML='<summary>Luce e vetro</summary><div><label>Ambiente HDR<input id="hdri" type="range" min="0" max="85" value="'+hdri+'"></label><label>Luce laterale<input id="sunX" type="range" min="-100" max="100" value="'+lampX+'"></label><label>Tracce sul vetro<input id="weather" type="range" min="0" max="100" value="'+patinaAmt+'"></label><label>Zoom<input id="closer" type="range" min="60" max="325" value="'+cabZoom+'"></label><label><input id="panes" type="checkbox" '+(glassOn?'checked':'')+'> Vetro</label></div>'
$('#tools').after(panel)
panel.ontoggle=()=>controlPanel=panel.open
panel.oninput=()=>{hdri=+$("#hdri").value;lampX=+$('#sunX').value;patinaAmt=+$('#weather').value;cabZoom=+$('#closer').value;glassOn=$('#panes').checked;requestCab()}
}
function optics(){
let {sun,glass,eye,room}=vit
eye.zoom=cabZoom*.01;cabNav.project()
sun.position.set(lampX*.128,8,10.4)
glass.roughness=.09+patinaAmt*.0045
glass.bumpScale=.00015+patinaAmt*.000018
room.environmentRotation.y=lampX*.009;room.environmentIntensity=hdri/100
vit.hinges.forEach(door=>door.children.forEach(o=>{if(o.material===glass||o.material?.alphaTest>.1)o.visible=glassOn}))
}

const compact=matchMedia('(max-width: 720px)'),reduce=matchMedia('(prefers-reduced-motion: reduce)')
let vit=null,cabFrame=0,genCab=0,observer,angle=0,rotX=0,rotY=0,yaw=.063,pitch=.068,press,loading=false,cabLast=0,visibleIDs=[],cabFail=false
const sizeCab=()=>compact.matches?4:8
function gallery(){
if(cabFail)return oldGallery()
ids=all.filter(i=>!group||D[i][6]===group-1)
const n=sizeCab(),pages=Math.ceil(ids.length/n)
pg=Math.min(pg,pages-1);visibleIDs=ids.slice(pg*n,pg*n+n)
if(!$('#museum')){
main.innerHTML='<div id="museum"><div id="tools"><select aria-label="Collezione" onchange="group=+this.value;pg=0;gallery()">'+['Tutti · 22','Oro · 12','Rubino · 10'].map((l,i)=>'<option value="'+i+'" '+(i===group?'selected':'')+'>'+l+'</option>').join('')+'</select><button id="open" onclick="doors()">Apri la teca</button><button onclick="centerCab()" aria-label="Vista frontale">Centra</button><button id="panCab" class="'+(dragPan?'on':'')+'" onclick="cabDrag()">Sposta</button></div><div id="vault"><div id="load">PREPARO LA TECA</div></div><div class="rail"><button aria-label="Ripiano precedente" onclick="shelf(-1)">←</button><span class="tag" id="count"></span><button aria-label="Ripiano successivo" onclick="shelf(1)">→</button><button onclick="showChart()">Mappa</button></div><p id="help"></p><div class="hiddenlinks"></div></div>'
mountControls();observer?.disconnect();observer=new ResizeObserver(fitCab);observer.observe($('#vault'))
}
$('#count').textContent='Ripiano '+(pg+1)+' / '+pages
$('.hiddenlinks').innerHTML=visibleIDs.map(i=>'<button onclick="inspect('+i+')">'+D[i][0]+'</button>').join('')
announce();mountCab()
}
function shelf(d){let pages=Math.ceil(ids.length/sizeCab());pg=(pg+d+pages)%pages;gallery()}
function announce(){if(!$('#help'))return;$('#open').textContent=opened?'Chiudi la teca':'Apri la teca';$('#help').textContent=opened?'Scegli una carta per esaminarla. Rotella o pizzico per lo zoom. Trascina con Sposta per esplorare.':'Tocca le ante per aprirle. Rotella o pizzico per lo zoom. Trascina per ruotare.'}
function centerCab(){cabNav?.reset();if(dragPan)cabDrag();yaw=pitch=0;cabZoom=100;if($('#closer'))$('#closer').value=100;requestCab()}
function doors(){if(cabFail)return oldDoors();opened=!opened;announce();centerCab()}
function buildCab(cols,assetsX){
const room=new T.Scene(),eye=new T.PerspectiveCamera(29,1,.1,80),root=new T.Group(),hinges=[],slots=[],resources=new Set(),half=cols*1.04+.26,H=3.64
room.add(root);room.environment=env.texture;room.environmentIntensity=.29
let keep=r=>{resources.add(r);return r},standard=(color,metalness,roughness,other={})=>keep(new T.MeshStandardMaterial({color,roughness,metalness,...other}))
let plank=desk.material.map.clone(),normal=desk.material.normalMap.clone()
for(let m of [plank,normal]){keep(m);m.repeat.set(1,1);m.needsUpdate=true}
let seed=17312
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function imperfection(type){
let tex=painted(768,1024,(ctx,w,h)=>{
let pane=type==='pane',metal=type==='metal',base=pane?25:metal?88:126
let pixels=ctx.createImageData(w,h),a=pixels.data
for(let y=0;y<h;y++)for(let x=0;x<w;x++){
let j=(y*w+x)*4,b=base+(rnd()-.5)*(pane?10:43)+(metal?Math.sin(2.84*y+Math.sin(x*.019))*9:0)
a[j]=a[j+1]=a[j+2]=b;a[j+3]=255}
ctx.putImageData(pixels,0,0)
for(let i=0;i<130;i++){
let x=rnd()*w,y=rnd()*h,r=20+rnd()*150,g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,i%3?'#ffe9d011':'#12070416');g.addColorStop(1,'#88654400');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)}
for(let i=0;i<(pane?145:900);i++){
let x=rnd()*w,y=rnd()*h,l=3+rnd()**4*104,t=metal?(rnd()-.5)*.2:rnd()*6.28
ctx.strokeStyle=i%3?'#f8f6dd65':'#27242555';ctx.lineWidth=.25+rnd()*.81;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(t)*l,y+Math.sin(t)*l);ctx.stroke()}
if(pane){ctx.globalCompositeOperation="lighter";ctx.globalAlpha=.4;ctx.drawImage(assetsX[0].image,0,0,w,h);ctx.globalAlpha=.72;ctx.drawImage(assetsX[1].image,0,0,w,h);ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over";
for(let i=0;i<9;i++){
ctx.save();ctx.translate(i%2?34+rnd()*120:w-23-rnd()*115,h*(.18+rnd()*.64));ctx.rotate(rnd()*3);ctx.scale(.69,1)
for(let j=2;j<20;j++){ctx.beginPath();ctx.arc(0,j*.63,j*2.35,-1.7+rnd(),2.9+rnd());ctx.strokeStyle='rgba(245,245,245,'+(.3*(1-j/22))+')';ctx.lineWidth=1.45;ctx.stroke()}
ctx.restore()}
for(let i=0;i<4000;i++){let x=rnd()*w,y=rnd()*h;ctx.fillStyle=i%3?'#dddddd8a':'#ffffff41';ctx.fillRect(x,y,1+rnd(),1)}
}
})
tex.colorSpace=T.NoColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;return tex
}
let etched=imperfection('metal'),scrape=imperfection('wood'),patina=imperfection('pane')
const rough=keep(desk.material.roughnessMap.clone());rough.repeat.set(1,1);rough.needsUpdate=true
const physical=o=>keep(new T.MeshPhysicalMaterial(o))
const [prints,scratches,wal,walN,walR,hide,hideN,hideR]=assetsX
const worn=painted(1024,1024,(c,w,h)=>{
 c.fillStyle='#414141';c.fillRect(0,0,w,h);c.globalCompositeOperation='lighter'
 c.globalAlpha=.72;c.drawImage(prints.image,0,0,w,h);c.globalAlpha=.96;c.drawImage(scratches.image,0,0,w,h);c.drawImage(scratches.image,0,0,w,h)
})
worn.colorSpace=T.NoColorSpace;worn.wrapS=worn.wrapT=T.RepeatWrapping
function varnish(tint){return physical({color:tint,map:plank,roughness:.82,roughnessMap:rough,normalMap:normal,normalScale:new T.Vector2(.94,.94),clearcoat:.28,clearcoatRoughness:.57,clearcoatRoughnessMap:worn})}
const wood=varnish(0xf3b786),dark=varnish(0xa86d49)
// Brass: co-registered oxide colour, machining grooves, fingerprints and abrasions.
const metalSeed=seed
const bloom=painted(1024,1024,(c,w,h)=>{
 c.fillStyle='#fffcf2';c.fillRect(0,0,w,h)
 for(let i=0;i<1900;i++){
 let x=rnd()*w,y=rnd()*h,r=2+75*rnd()**4
 let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,i%5?'#67320839':'#274c4850');g.addColorStop(1,'#60311700')
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
 c.globalCompositeOperation='multiply';c.globalAlpha=.22;c.drawImage(etched.image,0,0,w,h)
 c.globalCompositeOperation='screen';c.globalAlpha=.84;c.drawImage(scratches.image,0,0,w,h)
})
const mill=painted(1024,1024,(c,w,h)=>{
 c.fillStyle='#797979';c.fillRect(0,0,w,h)
 for(let i=0;i<4100;i++){c.fillStyle=i%2?'#ffffff2c':'#00000029';c.fillRect(rnd()*w-100,rnd()*h,16+240*rnd(),rnd()*1.5)}
 c.globalCompositeOperation='lighter';c.globalAlpha=.86;c.drawImage(scratches.image,0,0,w,h)
})
const tarnish=painted(1024,1024,(c,w,h)=>{
 c.drawImage(bloom.image,0,0);c.globalCompositeOperation='difference';c.fillStyle='white';c.fillRect(0,0,w,h)
 c.globalCompositeOperation='lighter';c.globalAlpha=.68;c.drawImage(worn.image,0,0);c.globalAlpha=.58;c.drawImage(prints.image,0,0,w,h)
})
seed=metalSeed
for(let m of [bloom,mill,tarnish]){m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=4}
mill.colorSpace=tarnish.colorSpace=T.NoColorSpace
function alloy(tint,r){return standard(tint,.94,r,{map:bloom,roughnessMap:tarnish,bumpMap:mill,bumpScale:.00125})}
const gold=alloy(0xffcb70,.71),bronze=alloy(0xb77933,.98),rim=standard(0x2a1812,.18,.57),velvet=physical({color:0xe9a8b7,roughness:.99,sheen: .47,sheenRoughness:.87,sheenColor:0x9f314a,bumpMap:noise,bumpScale:.006})
// Chamfered boards, with grain parallel to the longest axis.
function board(parent,m,x,y,z,w,h,d){
let radius=Math.min(.061,.32*Math.min(w,h,d)),n=radius<.005?1:radius<.019?3:5
if(n===1)return put(parent,cube,m,x,y,z,w,h,d)
let g=keep(new T.BoxGeometry(w,h,d,n,n,n)),{position:p,normal:no,uv}=g.attributes
const size=[w,h,d],v=new T.Vector3(),inside=new T.Vector3(),offset=new T.Vector3()
for(let i=0;i<p.count;i++){
v.fromBufferAttribute(p,i)
let axis=no.getX(i)?0:no.getY(i)?1:2
for(let j=0;j<3;j++){
const b=size[j]/2,a=v.getComponent(j),k=Math.abs(a)/b
const q=k>.999?b:b-radius*(1-k)*n/2
v.setComponent(j,Math.sign(a)*q);inside.setComponent(j,clamp(Math.sign(a)*q,radius-b,b-radius))}
offset.subVectors(v,inside).normalize();v.copy(inside).addScaledVector(offset,radius)
p.setXYZ(i,v.x,v.y,v.z);no.setXYZ(i,offset.x,offset.y,offset.z)
let u=axis===0?v.z:v.x,l=axis===1?v.z:v.y
if(w>h&&axis!==0)[u,l]=[l,u]
uv.setXY(i,u/2.5+x*.343+z*.13,l/5.5+y*.232+x*.12)}
let a=new T.Mesh(g,m);a.position.set(x,y,z);parent.add(a);return a
}
let cube=keep(new T.BoxGeometry()),plane=keep(new T.PlaneGeometry()),ball=keep(new T.SphereGeometry(1,18,12)),tube=keep(new T.CylinderGeometry(1,1,1,12))
function put(parent,g,m,x,y,z,w,h,d=1){let o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o}
let block=board
function batch(parent){
const by=new Map()
for(let o of [...parent.children])if(o.isMesh&&!o.material.transparent&&!o.userData.card){let ar=by.get(o.material)||[];ar.push(o);by.set(o.material,ar)}
for(let [m,ar] of by){if(ar.length<2)continue
let geom=keep(new T.BufferGeometry()),at={position:[],normal:[],uv:[]},idx=[],offset=0
for(let o of ar){o.updateMatrix();let x=o.geometry.clone().applyMatrix4(o.matrix)
for(let k in at)at[k].push(...x.attributes[k].array)
for(let n of x.index.array)idx.push(offset+n)
offset+=x.attributes.position.count;parent.remove(o);x.dispose()}
for(let k in at)geom.setAttribute(k,new T.Float32BufferAttribute(at[k],k==='uv'?2:3))
geom.setIndex(idx);parent.add(new T.Mesh(geom,m))}
}
function painted(w,h,draw){let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);let t=keep(new T.CanvasTexture(c));t.colorSpace=T.SRGBColorSpace;return t}

const brass=alloy(0xffc674,.69),antique=alloy(0x995d28,.93)
function turn(parent,mat,x,y,z,pts,N=28){
 let g=keep(new T.LatheGeometry(pts.map(([r,a])=>new T.Vector2(r,a)),N))
 return put(parent,g,mat,x,y,z,1,1,1)
}
function rod(parent,m,A,B,r){
 const a=new T.Vector3(...A),b=new T.Vector3(...B),p=b.clone().lerp(a,.5),line=put(parent,tube,m,p.x,p.y,p.z,r,a.distanceTo(b),r)
 line.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize());return line
}
function pull(d,X){
 block(d,antique,X,0,.129,.19,1.19,.041)
 block(d,brass,X,0,.154,.135,1.1,.021)
 for(let s of [-1,1]){
 let y=.46*s
 turn(d,brass,X,y,.13,[[0,0],[.137,.005],[.138,.043],[.121,.064],[.093,.07],[.08,.094],[.09,.106],[.06,.124],[.059,.234],[.09,.26],[0,.26]]).rotation.x=Math.PI/2
 put(d,ball,brass,X,y,.39,.093,.092,.093)
 put(d,ball,antique,X,.536*s,.181,.031,.031,.015)
 block(d,gold,X,.536*s,.198,.04,.007,.004)
 for(let m of [-1,1])block(d,bronze,X+m*.048,0,.17,.008,.7,.005)
 }
 let profile=[[.006,-.605],[.048,-.57],[.052,-.551],[.046,-.537],[.066,-.523],[.07,-.423],[.09,-.402],[.09,-.377],[.054,-.348],[.05,-.32],[.069,-.304],[.071,-.29],[.056,-.27],[.078,-.196],[.093,0]]
 turn(d,brass,X,0,.39,profile.concat(profile.slice(0,-1).reverse().map(([r,v])=>[r,-v])),32)
 for(let i=0;i<16;i++){
 let t=i*Math.PI/8,cs=Math.cos(t),sn=Math.sin(t)
 let curve=new T.QuadraticBezierCurve3(...[[-.245,.067],[0,.115],[.245,.067]].map(([v,r])=>new T.Vector3(X+r*cs,v,.39+r*sn)))
 put(d,keep(new T.TubeGeometry(curve,6,.007,4,false)),i%2?antique:gold,0,0,0,1,1)
 }
 for(let s of [-1,1])put(d,tube,antique,X,s*.334,.39,.06,.021,.06)
}

const lining=painted(1024,1024,(ctx,w,h)=>{
let g=ctx.createRadialGradient(512,340,50,512,500,750);g.addColorStop(0,'#832637');g.addColorStop(.64,'#471322');g.addColorStop(1,'#14080d');ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
for(let j=0;j<26000;j++){ctx.fillStyle=j%2?'#ffffff0d':'#0000001a';ctx.fillRect(rnd()*w,rnd()*h,1,5)}
for(let j=0;j<2;j++){let y=j*512;let f=ctx.createLinearGradient(0,y,0,y+512);f.addColorStop(0,'#070307ed');f.addColorStop(.16,'#ffb55433');f.addColorStop(.51,'#00000000');f.addColorStop(1,'#11050daa');ctx.fillStyle=f;ctx.fillRect(0,y,w,512)}
})
velvet.map=lining
block(root,dark,0,0,-.55,half*2,H*2,.24)
put(root,plane,velvet,0,0,-.415,half*2-.25,H*2-.25)
for(let s of [-1,1]){
block(root,wood,s*half,0,0,.28,H*2,.98);block(root,gold,s*half,0,.51,.026,H*2,.035)
for(let [y,w,h,z,d,m] of [[H, .44,.32,.01,1.22,wood],[H+.19,.68,.105,.02,1.35,dark],[H+.26,.74,.04,.03,1.37,gold],[H+.34,.86,.12,.02,1.44,wood],[H-.15,.42,.032,.02,1.21,bronze],[H+.03,.45,.032,.02,1.24,gold]])block(root,m,0,s*y,z,half*2+w,h,d)
for(let k of [-1,1]){block(root,bronze,s*(half-.19),k*1.78,-.32,.05,3.43,.05);put(root,ball,gold,s*half,k*H,.65,.065,.065,.038)}
}
for(let y of [-3.47,0,3.47]){
block(root,wood,0,y,.04,half*2,.12,1.02);block(root,gold,0,y+.045,.555,half*2,.023,.022);block(root,bronze,0,y-.045,.555,half*2,.018,.02)
if(y>-3)block(root,keep(new T.MeshBasicMaterial({color:0xffdd9d})),0,y-.079,.34,half*2-.24,.018,.028)
}
let shade=keep(new T.MeshBasicMaterial({map:shadow.material.map,transparent:true,opacity:.83,color:0x130306,depthWrite:false}))
for(let row=0;row<2;row++)for(let j=0;j<cols;j++){
let x=(j-(cols-1)/2)*2.08,y=(row===0?1.69:-1.78)
let slot=new T.Group();root.add(slot);slot.position.set(x,y,.06)
put(slot,plane,shade,.035,-.02,-.45,2.17,3.55)
block(slot,rim,0,-.02,-.06,1.783,3.056,.087)
let face=put(slot,plane,keep(new T.MeshStandardMaterial({roughness:.71,metalness:0,emissive:0xffffff,emissiveIntensity:.26})),0,0,0,1.76,3.017);face.userData.card=true;slots.push(face)
for(let sign of [-1,1]){block(root,bronze,x+sign*.64,y-1.566,.215,.17,.129,.41);block(root,gold,x+sign*.64,y-1.5,.4,.18,.036,.055)}
}
const glass=physical({color:0xfcfffe,metalness:0,roughness:.43,roughnessMap:patina,transmission:1,ior:1.518,thickness:.068,attenuationColor:0x92d6c6,attenuationDistance:1.18,bumpMap:patina,bumpScale:.00085,envMapIntensity:1.23})
// Fixed studio casement in world space. Intersect the actual reflected ray.
glass.onBeforeCompile=shader=>{
shader.fragmentShader=shader.fragmentShader
.replace('#include <transmission_pars_fragment>',T.ShaderChunk.transmission_pars_fragment.replace('return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );','return textureLod( transmissionSamplerMap, fragCoord.xy, max(0.0,lod-0.64) );'))
.replace('#include <opaque_fragment>',`
vec3 Nwind = inverseTransformDirection(normal,viewMatrix);
vec3 Vwind = normalize(cameraPosition-vWorldPosition);
vec3 rw = reflect(-Vwind,Nwind);
vec2 win = (vWorldPosition.xy + (8.0-vWorldPosition.z)*rw.xy/max(rw.z,.01)-vec2(4.1,2.95));
float blur = .05+material.roughness*1.72;
vec2 coord=abs(win);
float pane = (1.-smoothstep(1.48-blur,1.48+blur,coord.x))*(1.-smoothstep(2.75-blur,2.75+blur,coord.y));
pane *= smoothstep(.0,.13+blur,coord.x)*smoothstep(.0,.15+blur,coord.y);
float fresnel=.043+.957*pow(1.-clamp(abs(dot(Nwind,Vwind)),0.,1.),5.);
outgoingLight += vec3(.84,.9,1.)*pane*fresnel*2.35*max(0.,rw.z);
#include <opaque_fragment>`)
}

const lip=standard(0x382216,.54,.42)
function glazing(door,x){
let W=half-.39,Hg=H*2-.69
let pane=board(door,glass,x,0,0,W,Hg,.066)
let {position:p,uv}=pane.geometry.attributes
for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/W+.5,p.getY(i)/Hg+.5)
for(let a of [-1,1]){
block(door,lip,x+a*(W/2-.015),0,.05,.058,Hg,.055)
block(door,gold,x+a*(W/2-.044),0,.061,.014,Hg,.026)
block(door,lip,x,a*(Hg/2-.015),.05,W,.058,.055)
block(door,gold,x,a*(Hg/2-.044),.061,W,.014,.026)
}
let leaf=standard(0xf4c977,.74,.36,{map:engraving,alphaTest:.16,side:T.DoubleSide})
put(door,plane,leaf,x,0,.036,W-.09,Hg-.09)
}
const engraving=painted(640,1100,(c,w,h)=>{
c.strokeStyle='#e7b66c';c.fillStyle='#ecc270';c.lineWidth=2
for(let sx of [1,-1])for(let sy of [1,-1]){c.save();c.translate(sx<0?w:0,sy<0?h:0);c.scale(sx,sy);c.beginPath();c.moveTo(12,552);c.lineTo(12,121);c.quadraticCurveTo(32,26,135,12);c.lineTo(322,12);c.stroke()
c.beginPath();c.moveTo(26,230);c.bezierCurveTo(2,70,100,92,92,47);c.bezierCurveTo(84,11,45,56,70,58);c.bezierCurveTo(94,57,38,120,31,75);c.bezierCurveTo(22,16,130,31,212,25);c.stroke()
for(let i=0;i<5;i++){c.beginPath();c.ellipse(32+4*i,160-i*18,3,11,.34,0,7);c.fill()}
c.restore()}
})
for(let s of [-1,1]){
let door=new T.Group();root.add(door);hinges.push(door);door.position.set(s*half,0,.70);let x=-s*half/2
for(let sign of [-1,1]){
let X=x+sign*(half/2-.115)
block(door,wood,X,0,0,.205,H*2-.2,.22)
block(door,gold,X,0,.12,.028,H*2-.24,.02)
block(door,bronze,X-sign*.094,0,.115,.023,H*2-.24,.024)
block(door,wood,x,sign*(H-.23),.008,half-.1,.28,.24)
block(door,gold,x,sign*(H-.23),.136,half-.095,.033,.02)
put(door,tube,gold,0,sign*2.35,.04,.079,.55,.079)
for(let z of [-1,1])put(door,tube,bronze,0,sign*2.35+z*.213,.04,.094,.048,.094)
}
glazing(door,x)
for(let sign of [-1,1]){
block(door,bronze,x+sign*(half/2-.115),0,-.116,.038,H*2-.25,.02)
block(door,bronze,x,sign*(H-.23),-.12,half-.16,.045,.02)
}
let X=-s*(half-.15)
pull(door,X)
batch(door)
}
batch(root)
const sun=new T.DirectionalLight(0xffe6c6,2.2);sun.position.set(-5.3,6.7,7.3);room.add(sun)
sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-12,right:12,top:10,bottom:-10,near:.1,far:29});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.012;sun.shadow.bias=-.00022;sun.shadow.radius=2
resources.add(sun.shadow)
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
room.add(new T.HemisphereLight(0xffe0bf,0x684037,.38))
const bounce=new T.DirectionalLight(0xbdd9ff,.63);bounce.position.set(6,1,1.3);room.add(bounce)
const lamps=[]
for(let y of [3.28,-.18]){let l=new T.PointLight(0xffc478,.87,4.2,1.2);l.position.set(0,y,.76);root.add(l);lamps.push(l)}
root.traverse(o=>{if(!o.isMesh||o.material===glass||o.material.transparent||o.material.alphaTest)return;o.castShadow=true;o.receiveShadow=true})
// The opaque surround is also the background for the glass transmission pass.
const furnishings=new T.Group();room.add(furnishings)
const G=furnishings,B=(m,...p)=>block(G,m,...p),P=(m,...p)=>put(G,plane,m,...p)
const tabletop=physical({map:wal,color:0xdf9362,normalMap:walN,normalScale:new T.Vector2(.72,.72),roughness:.88,roughnessMap:walR,clearcoat:.32,clearcoatRoughness:.44,clearcoatRoughnessMap:worn})
const leather=standard(0xa6a692,0,.96,{map:hide,normalMap:hideN,normalScale:new T.Vector2(.6,.6),roughnessMap:hideR})
const matBase=-4.305,top=matBase-.045
function onTable(m,x,y,z,w,d){
 let v=P(m,x,y,z,w,d);v.rotation.x=-Math.PI*.5;return v
}
const base=standard(0x391918,.06,.53,{map:plank})
B(base,0,top-.31,0,34,.6,17)
onTable(tabletop,0,top,0,34,17)
const matW=half*2+2.1
B(base,0,matBase-.026,-.4,matW,.045,6.6)
onTable(leather,0,matBase,-.4,matW-.04,6.54)
for(let d of [.12,.205]){
 for(let s of [-1,1]){
 B(bronze,0,matBase+.006,-.4+s*(3.3-d),matW-2*d,.006,.014)
 B(bronze,s*(matW/2-d),matBase+.006,-.4,.015,.006,6.6-2*d)
 }}
for(let x of [-1,1])for(let z of [-1,1]){
 let v=put(G,keep(new T.TorusGeometry(.129,.012,5,20)),brass,x*(matW/2-.34),matBase+.01,-.4+z*2.96,1,1);v.rotation.x=Math.PI/2
}
const occlusion=painted(256,256,(c,w,h)=>{let g=c.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'#000000fc');g.addColorStop(.63,'#000000a0');g.addColorStop(1,'#00000000');c.fillStyle=g;c.fillRect(0,0,w,h)})
const contactMat=keep(new T.MeshBasicMaterial({map:occlusion,transparent:true,opacity:.77,color:0x100707,depthWrite:false}))
function under(x,z,w,d,y=top){let v=onTable(contactMat,x,y+.015,z,w,d);v.renderOrder=1}
under(0,.01,half*2.56,2.7,matBase)
for(let s of [-1,1])for(let t of [-1,1]){put(G,ball,bronze,s*(half-.29),-4.11,t*.46,.31,.195,.265);under(s*(half-.29),t*.46,.88,.94,matBase)}
// Rear green damask and built-in bookcases.
const silk=painted(512,512,(c,w,h)=>{
c.fillStyle='#273935';c.fillRect(0,0,w,h)
for(let k=0;k<20000;k++){c.fillStyle=k%2?'#ffffff0c':'#0000001c';c.fillRect(rnd()*w,rnd()*h,1,4)}
c.strokeStyle='#ac99614a';c.lineWidth=2
for(let j=-1;j<3;j++)for(let i=-1;i<3;i++){c.save();c.translate(i*256+(j%2)*128,j*256)
for(let z of [-1,1]){c.scale(-1,1);c.beginPath();c.moveTo(0,-115);c.bezierCurveTo(10,-36,122,-52,128,0);c.bezierCurveTo(118,48,20,45,0,115);c.stroke()
c.beginPath();c.moveTo(0,59);c.bezierCurveTo(0,-4,68,31,56,-17);c.bezierCurveTo(39,-38,22,-9,39,-6);c.quadraticCurveTo(0,9,0,-55);c.stroke()}
c.restore()}})
silk.wrapS=silk.wrapT=T.RepeatWrapping;silk.repeat.set(13,5)
P(standard(0xffffff,0,1,{map:silk,bumpMap:noise,bumpScale:.002}),0,3,-7.6,52,20)
const bookTitles=['TRENCH','D E M A','PALADIN','V E S S E L','THE CYCLE','TORCHES','CLANCY','THE STRAIT','FOLIO','NOCTURNE','HERBARIUM','VIALISM','FIELD NOTES','E C H O E S','THE BREACH','ORBIT']
const hides=['#4f221d','#1b3932','#594233','#233240','#653620','#332120','#4b1924','#293724']
const spines=painted(2048,2048,(c,w,h)=>{
for(let n=0;n<16;n++){c.save();c.translate((n%8)*256,Math.floor(n/8)*1024)
c.fillStyle=hides[n%8];c.fillRect(0,0,256,1024)
c.globalAlpha=.32;c.globalCompositeOperation='overlay';c.drawImage(hide.image,0,0,256,1024);c.globalAlpha=1;c.globalCompositeOperation='source-over'
let g=c.createLinearGradient(0,0,256,0);['#090507de','#eab5822a','#ffdfb012','#0e06133a','#070309da'].forEach((v,j)=>g.addColorStop([0,.15,.4,.86,1][j],v));c.fillStyle=g;c.fillRect(0,0,256,1024)
for(let y of [62,164,674,848,956]){
let band=c.createLinearGradient(0,y-18,0,y+23);band.addColorStop(0,'#00000000');band.addColorStop(.21,'#f3d9a955');band.addColorStop(.46,'#ffffff0d');band.addColorStop(.74,'#0e0304ad');band.addColorStop(1,'#00000000');c.fillStyle=band;c.fillRect(0,y-18,256,41)
c.fillStyle='#bd9355';c.fillRect(22,y-18,212,3);if(n%3)c.fillRect(24,y+15,208,3)}
c.fillStyle=n%3?'#1e1413a6':'#63190796';c.fillRect(24,206,208,411)
c.strokeStyle='#c79e5c';c.lineWidth=3;c.strokeRect(30,214,196,395);c.strokeRect(38,223,180,377)
c.textAlign='center';c.fillStyle='#ebcc8d';c.font='bold 34px Georgia,serif';c.fillText(bookTitles[n],128,335,169)
c.font='22px serif';c.fillText('ARCHIVUM',128,380,157)
c.font='32px serif';c.fillText(D[n+1][5],128,794)
for(let y of [493,901]){c.save();c.translate(128,y);for(let j=0;j<8;j++){c.rotate(Math.PI/4);c.beginPath();c.ellipse(0,-22,7,21,0,0,Math.PI*2);c.stroke()}c.restore()}
for(let j=0;j<5800;j++){let v=rnd(),x=j%2?rnd()*256:(j%4===0?v*v*34:256-v*v*34);c.fillStyle=j%3?'#1f0c085e':'#ffce845c';c.fillRect(x,rnd()*1024,1+rnd()*3,rnd()*5)}
c.restore()}})
spines.anisotropy=4
const spineMat=standard(0xffffff,.09,.81,{map:spines,normalMap:hideN,normalScale:new T.Vector2(.47,.47),roughnessMap:worn})
function spine(n,x,y,z,w,h,flat=false){
const geom=keep(new T.PlaneGeometry(w,h,12,16)),{position:p,uv}=geom.attributes
for(let j=0;j<p.count;j++){
let u=uv.getX(j),v=uv.getY(j),a=(u-.5)*Math.PI
let ridge=0;for(let t of [.0625,.1875,.375,.8125,.9375])ridge+=.016*Math.exp(-((v-t)**2)*1300)
p.setZ(j,.012+w*.153*Math.cos(a)+ridge)
uv.setXY(j,(n%8+.012+u*.976)/8,1-(Math.floor(n/8)+.004+(1-v)*.992)/2)}
geom.computeVertexNormals()
let mesh=put(G,geom,spineMat,x,y,z,1,1)
if(flat)mesh.rotation.z=Math.PI/2
}
const deckle=painted(1024,256,(c,w,h)=>{
c.fillStyle='#ccb483';c.fillRect(0,0,w,h)
for(let j=0;j<190;j++){c.fillStyle='rgba(70,32,8,'+rnd()*.47+')';c.fillRect(0,rnd()*h,w,rnd()*2)}
for(let j=0;j<4400;j++){c.fillStyle='#7746233a';c.fillRect(rnd()*w,rnd()*h,2,2)}
let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#261006b0');g.addColorStop(.5,'#fff4d21c');g.addColorStop(1,'#261006a0');c.fillStyle=g;c.fillRect(0,0,w,h)})
const paperEdge=standard(0xfde5c4,0,.91,{map:deckle,bumpMap:deckle,bumpScale:.0012})

const shelf=standard(0x713619,.08,.74,{map:plank,roughnessMap:worn,normalMap:normal}),trim=standard(0xba8e54,.77,.81,{roughnessMap:worn,bumpMap:scratches,bumpScale:.001})
const binding=hides.map(tone=>{
 const leather=painted(512,512,(c,w,h)=>{
 c.fillStyle=tone;c.fillRect(0,0,w,h)
 c.globalCompositeOperation='overlay';c.globalAlpha=.32;c.drawImage(hide.image,0,0,w,h)
 c.globalAlpha=.19;c.globalCompositeOperation='screen';c.drawImage(scratches.image,0,0,w,h)})
 leather.wrapS=leather.wrapT=T.RepeatWrapping;leather.anisotropy=4
 return standard(0xffffff,.09,.81,{map:leather,normalMap:hideN,normalScale:new T.Vector2(.47,.47),roughnessMap:worn})
})
const tooling=painted(768,768,(c,w,h)=>{
 c.strokeStyle='#c39855';c.lineWidth=2
 for(let d of [16,22,44])c.strokeRect(d,d,w-2*d,h-2*d)
 c.translate(384,384)
 for(let i=0;i<4;i++){c.rotate(Math.PI/2);c.save();c.translate(-340,-340)
 for(let j=0;j<7;j++){c.beginPath();c.ellipse(45,0,41,5,0,0,Math.PI*2);c.stroke();c.rotate(Math.PI/12)}
 c.restore()}
})
const fillet=standard(0xffe6ba,.81,.41,{map:tooling,alphaTest:.32,roughnessMap:worn})

for(let s of [-1,1]){
let start=7.65
B(base,s*15.3,3,-7.14,15.2,17,.47)
for(let k=0;k<3;k++){
let y=-4.32+5.33*k
B(shelf,s*15.3,y,-5.69,15.2,.27,3.54)
B(bronze,s*15.3,y+.044,-3.909,15.2,.036,.03)
let at=start+.37
while(at<21){
 let w=.43+rnd()*.69,h=3.48+rnd()*1.41,x=s*(at+w/2),z=-4.45-rnd()*.45,y0=y+.14
 let n=Math.floor(rnd()*16),cover=binding[n%8]
 B(cover,x,y0+h/2,z-1,w-.025,h,2)
 spine(n,x,y0+h/2,z,w-.009,h)
 at+=w+.012
}}
B(shelf,s*start,2.8,-5.45,.46,15,3.21);B(trim,s*start,2.8,-3.82,.044,15,.038)
B(shelf,s*14,2.8,-5.45,.44,15,3.21)
}
// Framed archival map of Dema.
const chart=assetsX[8]
P(standard(0xffe6bc,0,.91,{map:chart,bumpMap:noise,bumpScale:.002}),0,4.92,-7.42,10.3,9.22)
for(let s of [-1,1]){
 B(shelf,s*5.25,4.92,-7.32,.29,9.68,.28);B(gold,s*5.14,4.92,-7.16,.058,9.3,.05)
 B(shelf,0,4.92+4.74*s,-7.32,10.7,.29,.28);B(gold,0,4.92+4.6*s,-7.16,10.27,.058,.05)
}
// Brass library lamp with pleated amber shade, ceramic vase and pressed specimens.
const L=-half-3.27,lz=-1.24
const porcelain=physical({color:0x134438,roughness:.43,clearcoat:.72,clearcoatRoughness:.28,clearcoatRoughnessMap:worn,roughnessMap:hideR,bumpMap:scratches,bumpScale:.0012})
under(L,lz,3.58,3.58)
turn(G,brass,L,top,lz,[[0,0],[1.35,0],[1.37,.11],[1.3,.17],[1.18,.19],[1.16,.27],[.73,.37],[.54,.48],[.5,.57],[.31,.65],[.25,1],[.12,1.08],[.12,4.35],[.28,4.45],[.24,4.61],[0,4.62]],48)
for(let [r,y] of [[1.27,.18],[.52,.52],[.26,.92],[.19,1.21],[.18,4.1]])put(G,tube,antique,L,top+y,lz,r,.082,r)
turn(G,porcelain,L,top,lz,[[0,1.19],[.24,1.2],[.39,1.45],[.43,1.8],[.37,2.1],[.22,2.6],[.14,3.5],[.23,3.82],[.14,4.02],[0,4.06]])
const fabric=painted(512,512,(c,w,h)=>{
let g=c.createLinearGradient(0,0,0,512);g.addColorStop(0,'#a94e12');g.addColorStop(.31,'#ffd57d');g.addColorStop(.7,'#ffecb6');g.addColorStop(1,'#ffcc7b');c.fillStyle=g;c.fillRect(0,0,512,512)
for(let x=0;x<w;x++){c.fillStyle='rgba(87,31,0,'+(.34*(1-x%8/8))+')';c.fillRect(x,0,1,512)}
for(let i=0;i<80000;i++){c.fillStyle='#45180722';c.fillRect(rnd()*512,rnd()*512,1,2)}})
const shadeG=keep(new T.CylinderGeometry(1.35,2.2,2.82,128,1,true))
let pos=shadeG.attributes.position
for(let j=1;j<pos.count;j+=2){if(j===129||j===257)continue;pos.setX(j,pos.getX(j)*.973);pos.setZ(j,pos.getZ(j)*.973)}
let shadeMesh=put(G,shadeG,keep(new T.MeshBasicMaterial({map:fabric,side:T.DoubleSide,toneMapped:false})),L,2.07,lz,1,1)
for(let [y,r] of [[.67,2.21],[3.47,1.37]]){
for(let [m,rad,dy] of [[antique,.037,0],[brass,.012,.028]])put(G,keep(new T.TorusGeometry(r,rad,7,96)),m,L,y+dy,lz,1,1).rotation.x=Math.PI/2}
rod(G,brass,[L,top+4.62,lz],[L,3.61,lz],.034)
for(let i=0;i<3;i++){let a=i*2.094;rod(G,brass,[L,3.47,lz],[L+Math.cos(a)*1.36,3.47,lz+Math.sin(a)*1.36],.016)}
put(G,ball,brass,L,3.64,lz,.13,.21,.13)
rod(G,brass,[L+.7,.72,lz],[L+.7,-.94,lz],.015);put(G,ball,gold,L+.7,-.97,lz,.069,.112,.069)
const light=new T.SpotLight(0xffbf72,72,12,1.04,.65,1.85)
light.position.set(L,1.23,lz+.26);light.target.position.set(L+.42,top,lz+.58)
light.castShadow=true;light.shadow.mapSize.set(768,768)
light.shadow.camera.near=.23;light.shadow.camera.far=12;light.shadow.bias=-.00032;light.shadow.normalBias=.009
resources.add(light.shadow);room.add(light,light.target)
const amber=new T.PointLight(0xffa64f,3.8,6,1.75);amber.position.set(L,1.76,lz);room.add(amber)
const R=half+3.46,rZ=-1.4
const pages=standard(0xb7925f,0,.9,{bumpMap:etched,bumpScale:.002})
under(R,rZ,6.45,5.8)
for(let i=0;i<3;i++){
 let x=R+[0,-.17,.23][i],w=4.88-i*.44,y=top+i*.67,z=rZ+[.15,-.13,.14][i]
 for(let h of [0,.59])B(binding[[4,1,2][i]],x,y+h+.04,z,w,.08,3.7)
 let deco=P(fillet,x,y+.672,z,w-.025,3.68);deco.rotation.x=-Math.PI/2
 B(pages,x,y+.33,z,w-.19,.52,3.51)
 if(i!==1){
 B(binding[[4,1,2][i]],x,y+.33,z+1.763,w,.61,.087)
 spine(i===0?12:10,x,y+.33,z+1.807,.649,w,true)
 }else P(paperEdge,x,y+.33,z+1.759,w-.199,.51)
 for(let sign of [-1,1]){let edge=P(paperEdge,x+sign*(w-.184)/2,y+.33,z,3.47,.5);edge.rotation.y=sign*Math.PI/2}
}
let vy=top+2.01
turn(G,porcelain,R,vy,rZ,[[0,0],[.76,0],[.79,.16],[.73,.24],[.99,.64],[1.09,1.2],[1,1.69],[.77,1.97],[.48,2.18],[.41,2.6],[.51,2.78],[.5,2.87],[.43,2.87],[.41,2.76]],40)
for(let [y,r] of [[.13,.8],[1.93,.82],[2.79,.52],[2.86,.51]])put(G,keep(new T.CylinderGeometry(r+.011,r+.011,.034,56)),brass,R,vy+y,rZ,1,1)
// Botanical surfaces. Local +Y runs from the stem to the tip.
function veins(leaf){
 return painted(256,512,(c,w,h)=>{
 let g=c.createLinearGradient(0,h,0,0)
 let colors=leaf?['#26321a','#45561c','#708133','#a8a74b']:['#793008','#cf5403','#ffad07','#ffdf61']
 colors.forEach((v,i)=>g.addColorStop([0,.26,.61,1][i],v));c.fillStyle=g;c.fillRect(0,0,w,h)
 for(let i=0;i<220;i++){
 let x=rnd()*w;c.strokeStyle=i%3?'#fff7a929':'#6e240936';c.lineWidth=.25+rnd()*2.2
 c.beginPath();c.moveTo(x,512);c.quadraticCurveTo(x+(x-128)*.19,270,x+rnd()*6,0);c.stroke()}
 if(leaf){
 c.strokeStyle='#c9ce7675';c.lineWidth=4;c.beginPath();c.moveTo(128,h);c.lineTo(128,0);c.stroke()
 for(let i=0;i<18;i++)for(let d of [-1,1]){c.lineWidth=1.6;c.beginPath();c.moveTo(128,i*29+42);c.quadraticCurveTo(128+d*94,i*29+13,128+d*134,i*29-48);c.stroke()}}
 for(let i=0;i<4500;i++){c.fillStyle=i%2?'#46150932':'#fffca634';c.fillRect(rnd()*w,rnd()*h,1,1+rnd()*4)}
 })
}
const green=veins(true),yellow=veins(false)
function botanical(map,color){return standard(color,0,.68,{side:T.DoubleSide,map,bumpMap:map,bumpScale:.0011,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.13})}
const foliage=botanical(green,0xeaf0c6),petals=[0xffffff,0xffdb94,0xfff3b2].map(c=>botanical(yellow,c))
const stem=standard(0x57632b,0,.79)
const florets=painted(256,256,(c,w,h)=>{
 c.fillStyle='#341204';c.fillRect(0,0,w,h)
 for(let j=0;j<800;j++){let a=j*2.39996,r=4.7*Math.sqrt(j);c.fillStyle=r>90?'#f8ae22':j%3?'#884517':'#b26b1c';c.beginPath();c.arc(128+Math.cos(a)*r,128+Math.sin(a)*r,2+rnd()*2,0,6.29);c.fill()}
})
const pollen=standard(0xffffff,0,.84,{map:florets,bumpMap:florets,bumpScale:.008})
let disk=keep(new T.PlaneGeometry(2,2,20,20)),dp=disk.attributes.position
for(let j=0;j<dp.count;j++){let x=dp.getX(j),y=dp.getY(j),u=x*Math.sqrt(1-y*y*.5),v=y*Math.sqrt(1-x*x*.5);dp.setXYZ(j,u,v,.75*Math.sqrt(Math.max(0,1-u*u-v*v)));disk.attributes.uv.setXY(j,.5+.5*u,.5+.5*v)}
disk.computeVertexNormals();pollen.side=T.DoubleSide
function blade(leaf,k){
 let g=keep(new T.PlaneGeometry(1,1,6,9)),p=g.attributes.position
 for(let j=0;j<p.count;j++){
 let t=p.getY(j)+.5,x=p.getX(j)*2
 let w=leaf?Math.sin(Math.PI*t)**.86:.09+.91*Math.sin(Math.PI*t**1.54)**.39
 let z=leaf?.28*Math.sin(t*3.7)+.16*Math.abs(x)*w:.18*Math.sin(t*3.8)+(.13-k*.075)*t*t+.14*x*x*w
 p.setXYZ(j,x*w+.12*t*t*Math.sin(k*2),t+.019*Math.cos(8*x+k)*t**5,z+.043*x*Math.sin(k+t*5))}
 g.computeVertexNormals();return g
}
const blades=Array.from({length:6},(_,k)=>blade(false,k)),leaves=[blade(true,1),blade(true,4)]
for(let i=0;i<15;i++){
 let a=i*2.4,r=.5+1.65*i/15,x=R+Math.sin(a)*r,z=rZ+Math.cos(a)*r*.83,y=4.04-r*.93+rnd()*.8
 let A=new T.Vector3(R+.15*Math.sin(a),vy+2.35,rZ+.14*Math.cos(a)),E=new T.Vector3(x,y,z)
 let curve=new T.QuadraticBezierCurve3(A,A.clone().lerp(E,.28).add(new T.Vector3(0,1.15,0)),E)
 put(G,keep(new T.TubeGeometry(curve,10,.023,6,false)),stem,0,0,0,1,1)
 for(let j=0;j<3;j++){let p=curve.getPoint(.22+j*.21),t=a+j*2.35
 let f=put(G,leaves[j%2],foliage,p.x,p.y,p.z,.12+rnd()*.105,.75+rnd()*.62,.64)
 f.rotation.set(.22+rnd()*.56,t,.74+rnd()*.69,'YXZ')}
 let dir=new T.Vector3(Math.sin(a)*.87,.11+rnd()*.89,.74).normalize(),u=new T.Vector3(0,1,0).cross(dir).normalize(),v=dir.clone().cross(u),radius=.18+rnd()*.117
 let hub=put(G,disk,pollen,x,y,z,radius*.57,radius*.57,radius*.59)
 hub.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(u,v,dir))
 let count=13+i%4
 for(let j=0;j<count;j++){
 let t=j*6.283/count+a+rnd()*.08,delta=u.clone().multiplyScalar(Math.cos(t)).addScaledVector(v,Math.sin(t)),p=E.clone().addScaledVector(delta,radius*.26).addScaledVector(dir,-.025*(j%2))
 let f=put(G,blades[(j+i)%6],petals[(i+j)%3],p.x,p.y,p.z,radius*(.29+rnd()*.13),radius*(1.17+rnd()*.48),radius)
 f.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(delta.clone().cross(dir),delta,dir));f.rotateY((rnd()-.5)*.51)}
}
shadeMesh.userData.card=true;shadeMesh.castShadow=true;shadeMesh.material.shadowSide=T.DoubleSide;batch(G)
G.traverse(o=>{if(o.isMesh&&!o.material.transparent&&!o.material.isMeshBasicMaterial){o.receiveShadow=true;o.castShadow=true}})

return {light,sun,bounce,lamps,glass,room,root,eye,slots,cols,half,hinges,resources}
}
function fitCab(){
let v=$('#vault');if(!vit||!v||dlg.open||!v.clientHeight)return
let w=v.clientWidth,h=v.clientHeight,q=+$('#quality').value||(matchMedia('(pointer:coarse)').matches?2:3),cap=[0,510000,1050000,1950000,3500000][q]
let a=Math.min(window.devicePixelRatio||1,Math.sqrt(cap/(w*h)),[0,1,1.5,2,2.5][q])
if(renderer.domElement.parentNode!==v)v.appendChild(renderer.domElement)
renderer.domElement.style.visibility='visible';renderer.toneMappingExposure=1.05;renderer.setPixelRatio(a);renderer.setSize(w,h,false)
vit.light.shadow.mapSize.set(768,768);let pixels=[0,512,1024,1536,2048][q];let sm=vit.sun.shadow
if(sm.mapSize.x!==pixels){sm.mapSize.set(pixels,pixels);sm.map?.dispose();sm.map=null}
let eye=vit.eye;eye.aspect=w/h;vit.startZ=Math.max(20.24,(vit.half+.53)/(eye.aspect*.2586)+1.2);eye.position.z=vit.startZ;eye.updateProjectionMatrix();requestCab()
}
function requestCab(){if(!cabFrame&&!dlg.open&&section===0&&vit)cabFrame=requestAnimationFrame(drawCab)}
function drawCab(time){
cabFrame=0;if(!vit||dlg.open||section!==0||!$('#vault'))return
let dt=clamp(time-cabLast,8,130);cabLast=time
let end=opened?1:0,speed=reduce.matches?1:1-Math.exp(-dt/105)
angle+=clamp(end-angle,-dt/860,dt/860);rotY+=(yaw-rotY)*speed;rotX+=(pitch-rotX)*speed
if(reduce.matches)angle=end
let ease=angle*angle*(3-2*angle),gap=ease*1.65
let ideal=Math.max(18.25+vit.half+.76,(vit.half*1.08+.22)/(.2586*vit.eye.aspect)+vit.half+.83)
vit.eye.position.z=vit.startZ+(Math.max(vit.startZ,ideal)-vit.startZ)*ease + .55*Math.abs(rotX)
vit.hinges[0].rotation.y=-gap;vit.hinges[1].rotation.y=gap;let distance=vit.eye.position.z
vit.eye.position.set(-Math.sin(rotY)*distance,Math.sin(rotX+.067)*distance,Math.cos(rotY)*distance)
vit.eye.lookAt(0,-.37,0)
optics();renderer.render(vit.room,vit.eye)
if(Math.abs(angle-end)+Math.abs(rotY-yaw)+Math.abs(rotX-pitch)>.0005)requestCab()
}
function pickCab(e){
let r=$('#vault').getBoundingClientRect(),ray=new T.Raycaster()
ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),vit.eye)
return ray.intersectObjects(vit.slots.filter(f=>f.parent.visible),false)[0]?.object.userData.idx
}
function navigation(node,camFn,value,set,draw,rotate,tap,forced,hover){
 const held=new Map();let moved=false,manual=false,px=0,py=0
 let lastTap=null,downAt=0,timer=0,origin=null,canTurn=false,second=false
 function cancelTap(){clearTimeout(timer);lastTap=null;second=false}
 function stopGesture(){cancelTap();held.clear();canTurn=false}
 if(node===box){
  dlg.addEventListener('close',stopGesture)
  window.addEventListener('blur',stopGesture)
 }
 node.style.touchAction='none'
 function sync(){let limit=Math.max(0,value()-1);px=clamp(px,-limit,limit);py=clamp(py,-limit,limit);if(node.id==='mapView')node.firstElementChild.style.transform='translate('+px*50+'%,'+(-py*50)+'%) scale('+value()+')'}
 function zoom(z,x=0,y=0){let a=value();set(z);let k=value()/a;px=x+(px-x)*k;py=y+(py-y)*k;sync();draw()}
 function pan(dx,dy){px+=2*dx/node.clientWidth;py-=2*dy/node.clientHeight;sync();draw()}
 function local(x,y){let r=node.getBoundingClientRect();return [2*(x-r.left)/r.width-1,1-2*(y-r.top)/r.height]}
 node.onwheel=e=>{if(e.target.closest('button,#bar'))return;e.preventDefault();let d=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?node.clientHeight:1)
 if(e.shiftKey&&value()>1){pan(-e.deltaX||-d,0);return}
 zoom(value()*Math.exp(-d*(e.ctrlKey?.009:.0016)),...local(e.clientX,e.clientY))}
 node.oncontextmenu=e=>e.preventDefault()
 node.onpointerdown=e=>{
  if(e.target.closest('button,#bar')){cancelTap();return}
  node.setPointerCapture(e.pointerId)
  if(!held.size){
   downAt=performance.now();moved=false;manual=e.button!==0||e.shiftKey||forced()
   origin=[e.clientX,e.clientY]
   canTurn=node===box&&!manual&&!e.altKey&&mode===0
   second=!!lastTap&&downAt-lastTap.t<=310&&Math.hypot(lastTap.x-e.clientX,lastTap.y-e.clientY)<38
   clearTimeout(timer);lastTap=null
  }else{
   cancelTap();moved=true;manual=true;canTurn=false
  }
  held.set(e.pointerId,[e.clientX,e.clientY])
 }
 node.onpointermove=e=>{
  const old=held.get(e.pointerId)
  if(!old){hover?.(e);return}
  const x=e.clientX,y=e.clientY,dx=x-old[0],dy=y-old[1]
  if(!moved&&Math.hypot(dx,dy)<(e.pointerType==='touch'?11:4))return
  moved=true
  if(held.size===2){
   const b=[...held].find(([id])=>id!==e.pointerId)[1]
   const prev=Math.hypot(old[0]-b[0],old[1]-b[1])
   if(prev>12)zoom(value()*Math.hypot(x-b[0],y-b[1])/prev,...local((old[0]+b[0])/2,(old[1]+b[1])/2))
   pan(dx/2,dy/2)
  }else if(held.size===1){
   if(manual)pan(dx,dy)
   else rotate(dx/node.clientWidth,dy/node.clientHeight,e)
  }
  held.set(e.pointerId,[x,y])
 }
 node.onpointerup=e=>{
  if(!held.delete(e.pointerId)||held.size)return
  const t=performance.now(),dx=e.clientX-origin[0],dy=e.clientY-origin[1]
  if(node!==box){if(!moved)tap(e);return}
  const distance=Math.abs(dx),elapsed=t-downAt
  const threshold=clamp(node.clientWidth*.29,76,155)
  if(canTurn&&distance>Math.abs(dy)*1.65&&
    (distance>=threshold||(distance>=55&&elapsed<260))){
   flip(Math.sign(dx));return
  }
  if(moved||e.button!==0||e.shiftKey||e.altKey)return
  if(second){
   zoom(value()>1.05?1:1.9,...local(e.clientX,e.clientY));cancelTap();return
  }
  if(elapsed>450){flip();return}
  lastTap={t,x:e.clientX,y:e.clientY}
  timer=setTimeout(()=>{cancelTap();if(dlg.open)flip()},310)
 }
 node.onlostpointercapture=node.onpointercancel=e=>{
  if(held.has(e.pointerId))stopGesture()
 }
 return {zoom,pan,stopGesture,reset(){stopGesture();px=py=0},project(){sync();let c=camFn();c.updateProjectionMatrix();c.projectionMatrix.elements[8]=-px;c.projectionMatrix.elements[9]=-py;c.projectionMatrixInverse.copy(c.projectionMatrix).invert()}}
}
let cabNav,dragPan=false
function cabDrag(){dragPan=!dragPan;$('#panCab').classList.toggle('on',dragPan);$('#panCab').textContent=dragPan?'Sposta ✓':'Sposta'}
function bindCab(v){
 if(v.nav){cabNav=v.nav;return}
 cabNav=v.nav=navigation(v,()=>vit.eye,()=>cabZoom/100,z=>{cabZoom=clamp(Math.round(z*100),60,325);$('#closer').value=cabZoom},requestCab,
 (dx,dy)=>{yaw=clamp(yaw+dx*1.6,-.52,.52);pitch=clamp(pitch+dy,-.06,.24);requestCab()},
 e=>{if(!opened)return doors();if(angle<.82||loading)return;let i=pickCab(e);if(i!=null)inspect(i)},()=>dragPan,
 e=>{if(opened&&vit)v.querySelector('canvas').style.cursor=pickCab(e)!=null?'pointer':'grab'})
}
const cardNav=navigation(box,()=>cam,()=>num('zoom'),z=>$('#zoom').value=Math.round(z*100),render,(dx,dy,e)=>{
 if(mode===1||e.altKey){target.a=clamp(target.a+dx*3,-1.5,1.5);target.b=clamp(target.b-dy*3,-1.5,1.5)}
 else{target.x=clamp(target.x+dy*3,-1,1);target.y=clamp(target.y+dx*3,-1.25,1.25)}render()
},()=>{},()=>mode===2)

async function mountCab(){
let id=++genCab;loading=true
try{
await(init??=start());if(id!==genCab||section||dlg.open)return
let cols=sizeCab()/2
if(!vit||vit.cols!==cols){if(vit){vit.resources.forEach(r=>r.dispose());vit.slots.forEach(f=>f.material.map?.dispose())}const tx=await loadRoom();if(id!==genCab||section||dlg.open)return;vit=buildCab(cols,tx)}
if(vit.key===visibleIDs.join(',')){let v=$('#vault');$('#load')?.remove();fitCab();bindCab(v);loading=false;return}
let cards=await Promise.all(visibleIDs.map(i=>tex(A[i][0])))
if(id!==genCab||section||dlg.open){cards.forEach(t=>t.dispose());return}
vit.key=visibleIDs.join(',');vit.slots.forEach((face,j)=>{let t=cards[j];face.material.map?.dispose();face.parent.visible=!!t;face.material.map=face.material.emissiveMap=t||null;face.material.needsUpdate=true;if(!t)return;t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());face.userData.idx=visibleIDs[j]})
let v=$('#vault');$('#load')?.remove();fitCab();bindCab(v);loading=false
}catch(e){console.error(e);cabFail=true;oldGallery()}
}
const baseInspect=inspect
inspect=async i=>{cardNav.stopGesture();if(!dlg.open){cardNav.reset();Object.assign(coords,{x:0,y:0,a:-.22,b:.55,f:0});Object.assign(target,coords);$('#zoom').value=100;tool(0)}await baseInspect(i)}
const closeDetail=dlg.onclose
dlg.onclose=()=>{closeDetail();if(!section&&!cabFail){pg=Math.floor(Math.max(0,ids.indexOf(current))/sizeCab());gallery()}}
compact.onchange=()=>{if(!section&&!dlg.open){pg=0;gallery()}}
