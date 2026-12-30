let mode=0,show=false,opaque=false,renderer,scene,cam,obj,key,fill,desk,shadow,env,init,pending=0,level=2,serial=0,front,back,flat,quality=0
const T=THREE,box=$('#studio'),num=k=>+$('#'+k).value/100,clamp=(x,l,h)=>Math.min(h,Math.max(l,x)),coords={x:0,y:0,a:-.22,b:.55,f:0},target={...coords},pointers=new Map(),settings=['accent','power','frame','height','rough','wear','quality','preset'],U={}
for(let k of ['accent','frame','rough','wear','show'])U[k]={value:0}
function note(msg){$('#note').textContent=msg}
function status(){note(flat?'Vista 2D':show?'Maschera · lamina':(rev?'Dorso':'Fronte')+'　/　'+['','Eco','Bilanciata','Alta','Ultra'][level])}
function save(){try{localStorage.setItem('trench7',JSON.stringify(settings.map(k=>$('#'+k).value)))}catch{}}
try{let stored=JSON.parse(localStorage.getItem('trench7'));if(stored)settings.forEach((k,i)=>$('#'+k).value=stored[i])}catch{}
function defaults(){settings.slice(0,6).forEach(k=>$('#'+k).value=$('#'+k).defaultValue);opaque=show=false;update()}
function tex(u){return new T.TextureLoader().loadAsync(u)}
function paper(){const n=512,c=document.createElement('canvas');c.width=c.height=n;let g=c.getContext('2d'),d=g.createImageData(n,n),seed=7341,r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
for(let i=0;i<d.data.length;i+=4){d.data[i]=d.data[i+1]=d.data[i+2]=92+r()*72;d.data[i+3]=255}g.putImageData(d,0,0)
for(let i=0;i<800;i++){let x=r()*n,y=r()*n,l=r()**5*48+2,t=r()*6.28;g.beginPath();g.moveTo(x,y);g.lineTo(x+l*Math.cos(t),y+l*Math.sin(t));g.strokeStyle=i%4?'#ffffff65':'#00000066';g.lineWidth=.25+r()*.7;g.stroke()}
let out=new T.CanvasTexture(c);out.wrapS=out.wrapT=T.RepeatWrapping;return out}
let noise
async function start(){
renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'default'});box.prepend(renderer.domElement);renderer.toneMapping=T.ACESFilmicToneMapping
scene=new T.Scene();cam=new T.PerspectiveCamera(36,1,.1,80);cam.position.z=12;obj=new T.Group();scene.add(obj);noise=paper()
key=new T.DirectionalLight();fill=new T.HemisphereLight(0xfff8ea,0xa99789,1.1);scene.add(key,fill)
let [wood,norm,rough,hdr]=await Promise.all([tex(WOOD[0]),tex(WOOD[1]),tex(WOOD[2]),new HDR().loadAsync(WOOD[3])])
wood.colorSpace=T.SRGBColorSpace;for(let t of [wood,norm,rough]){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2,2)}
hdr.mapping=T.EquirectangularReflectionMapping;const gen=new T.PMREMGenerator(renderer);env=gen.fromEquirectangular(hdr);scene.environment=env.texture;hdr.dispose();gen.dispose()
desk=new T.Mesh(new T.PlaneGeometry(50,50),new T.MeshStandardMaterial({map:wood,roughnessMap:rough,normalMap:norm,normalScale:new T.Vector2(.47,.47),color:0x895f46}));desk.position.z=-3.45;scene.add(desk)
let cv=document.createElement('canvas');cv.width=350;cv.height=600;let ctx=cv.getContext('2d');ctx.filter='blur(19px)';ctx.fillRect(36,36,278,528)
shadow=new T.Mesh(new T.PlaneGeometry(5.85,9.12),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,color:0x050302,opacity:.83,depthWrite:false}));scene.add(shadow);shadow.position.z=-3.42
let shape=new T.Shape(),w=1.75,h=3,r=.12;shape.moveTo(-w+r,-h);shape.lineTo(w-r,-h);shape.quadraticCurveTo(w,-h,w,-h+r);shape.lineTo(w,h-r);shape.quadraticCurveTo(w,h,w-r,h);shape.lineTo(-w+r,h);shape.quadraticCurveTo(-w,h,-w,h-r);shape.lineTo(-w,-h+r);shape.quadraticCurveTo(-w,-h,-w+r,-h)
let side=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.027,bevelEnabled:false}),new T.MeshStandardMaterial({color:0xb78a48,metalness:.55,roughness:.48}));side.position.z=-.0135;obj.add(side)
let geo=new T.ShapeGeometry(shape),p=geo.attributes.position;for(let i=0;i<p.count;i++)geo.attributes.uv.setXY(i,p.getX(i)/3.5+.5,p.getY(i)/6+.5)
front=new T.Mesh(geo);back=new T.Mesh(geo);back.rotation.y=Math.PI;front.position.z=.015;back.position.z=-.015;obj.add(front,back);new ResizeObserver(resize).observe(box)
}
async function material(i){
let [map,m]=await Promise.all(A[i].slice(1).map(tex));map.colorSpace=T.SRGBColorSpace
let mat=new T.MeshStandardMaterial({map,metalness:0,roughness:.7,bumpMap:m});mat.userData.m=m
mat.onBeforeCompile=s=>{
Object.assign(s.uniforms,U,{foilMap:{value:m},grainMap:{value:noise}})
s.fragmentShader='uniform sampler2D foilMap,grainMap;uniform float accent,frame,rough,wear,show;\n'+s.fragmentShader
.replace('#include <bumpmap_pars_fragment>',T.ShaderChunk.bumpmap_pars_fragment.replaceAll(').x;',').z;').replaceAll(').x - Hll;',').z - Hll;'))
.replace('#include <roughnessmap_fragment>',`
vec3 ink=texture2D(foilMap,vMapUv).rgb;
float edge=smoothstep(.04,.77,ink.r);
float spot=smoothstep(.04,.85,ink.g);
float film=clamp(edge*frame+spot*accent,0.,1.);
float grain=texture2D(grainMap,vMapUv*vec2(2.1,3.6)).r-.5;
float roughnessFactor=clamp(mix(.79,rough,film)+grain*wear*1.6,.1,.97);
diffuseColor.rgb*=1.+grain*wear*.34;
`)
.replace('#include <metalnessmap_fragment>','float metalnessFactor=film;')
.replace('#include <opaque_fragment>','outgoingLight*=mix(.24,1.,smoothstep(.001,.036,max(diffuseColor.r,diffuseColor.g))+0.0);\n#include <opaque_fragment>\nif(show>.5)gl_FragColor.rgb=vec3(max(edge*.28,spot));')
}
return mat}
function clear(m){if(!m)return;m.map?.dispose();m.bumpMap?.dispose();m.dispose()}
function resize(){
if(!front||flat||!dlg.open)return
let w=box.clientWidth,h=box.clientHeight;if(!w||!h)return
let q=+$('#quality').value;level=q||(matchMedia('(pointer:coarse)').matches?2:3)
let cap=[0,510000,1050000,1950000,3500000][level]
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1.25,Math.sqrt(cap/(w*h)),[0,1,1.5,2,2.5][level]));renderer.setSize(w,h,false)
cam.aspect=w/h;cam.position.z=Math.max(11.9,6.65/cam.aspect);cam.updateProjectionMatrix()
for(let face of [front,back])for(let t of [face.material.map,face.material.bumpMap])if(t){let a=Math.min(renderer.capabilities.getMaxAnisotropy(),[0,1,2,4,8][level]);if(t.anisotropy!==a){t.anisotropy=a;t.needsUpdate=true}}
render()}
function update(){
save();$('#compare').textContent=opaque?'Ripristina lamina':'Accenti opachi';$('#compare').classList.toggle('on',opaque);$('#showMask').classList.toggle('on',show)
if(!front||flat)return
for(let k in U)U[k].value=k==='show'?+show:k==='accent'&&opaque?0:num(k)
let [color,ambient,exposure]=[[0xfff6eb,1.24,1.04],[0xffc28a,1.04,.98],[0xfffaff,1.5,1.12],[0xadcfff,.68,.9]][$('#preset').selectedIndex]
key.color.setHex(color);key.intensity=num('power')*2.35;fill.intensity=ambient;renderer.toneMappingExposure=exposure;scene.environmentIntensity=.68
for(let f of [front,back])f.material.bumpScale=num('height')*.006
status();render()}
function render(){if(!pending&&dlg.open&&front&&!flat)pending=requestAnimationFrame(tick)}
function tick(){pending=0;if(!dlg.open||flat)return;cardNav.project();let more=false
for(let k in coords){let delta=target[k]-coords[k];if(Math.abs(delta)>.001&&!matchMedia('(prefers-reduced-motion: reduce)').matches){coords[k]+=delta*(k==='f'?.15:.25);more=true}else coords[k]=target[k]}
let {x,y,a,b,f}=coords;obj.rotation.order='YXZ';obj.rotation.set(x,y+f,0);obj.scale.setScalar(num('zoom'));key.position.set(a*6,b*6,4);shadow.position.x=-a*1.1;shadow.position.y=-b*.95;shadow.scale.set(Math.max(.12,Math.abs(Math.cos(y+f)))*num('zoom'),Math.cos(x)*num('zoom'),1)
renderer.render(scene,cam);if(more)render()}
let rev=false
function reset(){cardNav.reset();rev=false;Object.assign(target,{x:0,y:0,a:-.22,b:.55,f:0});$('#zoom').value=100;tool(0);if(flat)flat.src=A[current][1];status();render()}
function tool(m){mode=m;$('#moveCard').classList.toggle('on',m===2);$('#lamp').classList.toggle('on',m===1);$('#tilt').classList.toggle('on',!m)}
function flip(){rev=!rev;target.f=rev?Math.PI:0;if(flat)flat.src=A[rev?22+D[current][6]:current][1];status();render()}
function mask(){show=!show;update()}
function compare(){opaque=!opaque;show=false;update()}
function step(d){inspect(ids[(ids.indexOf(current)+d+ids.length)%ids.length])}
async function inspect(i){
let stamp=++serial;current=i;let [name,arc,key,text,ask,no,r]=D[i]
$('#meta').textContent=no+'　·　'+arc;$('#name').textContent=name;$('#meaning').innerHTML='<em>'+key+'</em><p>'+text+'</p><em>'+ask+'</em>'
if(!dlg.open)dlg.showModal();dlg.scrollTop=0;$('aside').scrollTop=0;rev=false;target.f=coords.f=0;note('Preparazione materiali…')
try{
if(flat){flat.src=A[i][1];status();return}
if(renderer)renderer.domElement.style.visibility='hidden'
await(init??=start());if(stamp!==serial)return
let pair=await Promise.all([material(i),material(22+r)])
if(stamp!==serial){pair.forEach(clear);return}
clear(front.material);clear(back.material);front.material=pair[0];back.material=pair[1];resize();update();renderer.domElement.style.visibility='visible'
}catch(e){console.error(e);if(renderer)renderer.domElement.hidden=true;flat=new Image;flat.src=A[i][1];box.prepend(flat);status()}}
dlg.onclose=()=>{serial++;pointers.clear();if(front){for(let f of [front,back]){clear(f.material);f.material=new T.MeshBasicMaterial()}}}
const distance=()=>{let [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
let pinch
box.onpointerdown=e=>{if(e.target.closest('#bar'))return;box.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2)pinch=[distance(),num('zoom')]}
box.onpointermove=e=>{let p=pointers.get(e.pointerId);if(!p)return;let dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;let w=box.clientWidth,h=box.clientHeight
if(pointers.size===2)$('#zoom').value=100*pinch[1]*distance()/Math.max(1,pinch[0])
else if(mode){target.a=clamp(target.a+dx*3/w,-1.5,1.5);target.b=clamp(target.b-dy*3/h,-1.5,1.5)}
else{target.x=clamp(target.x+dy*3/h,-1,1);target.y=clamp(target.y+dx*3/w,-1.25,1.25)}render()}
box.onpointercancel=box.onpointerup=e=>pointers.delete(e.pointerId)
box.onwheel=e=>{e.preventDefault();$('#zoom').value=100*num('zoom')-e.deltaY*.09;render()}
$('aside').querySelectorAll('input,select').forEach(e=>e.oninput=()=>{if(e.id==='quality')resize();if(e.id==='accent')opaque=false;update()})
window.onkeydown=e=>{if(!dlg.open||['INPUT','SELECT'].includes(e.target.tagName))return;if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1)}
matchMedia('(max-width:720px)').onchange=()=>{if(section===0)gallery()};page(0)
