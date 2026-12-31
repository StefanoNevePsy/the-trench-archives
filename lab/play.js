// The page stays usable even where the browser has no Fullscreen API.
let nativeView=false
function focusView(on=!dlg.classList.contains('solo')){
 dlg.classList.toggle('solo',on)
 const b=$('#focusCard')
 b.textContent=on?'☰ Comandi':'⛶ Solo carta'
 b.setAttribute('aria-pressed',String(on))
 dlg.scrollTop=0
 if(on&&!document.fullscreenElement&&document.fullscreenEnabled){
  nativeView=true
  document.documentElement.requestFullscreen({navigationUI:'hide'}).catch(()=>nativeView=false)
 }else if(!on&&nativeView){
  nativeView=false
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
 }
 if(on)cardNav.reset()
 resize()
}
document.addEventListener('fullscreenchange',()=>{if(nativeView&&!document.fullscreenElement)focusView(false)})
new ResizeObserver(()=>{if(dlg.open)resize()}).observe(box)
dlg.addEventListener('close',()=>focusView(false))
dlg.addEventListener('cancel',e=>{if(dlg.classList.contains('solo')){e.preventDefault();focusView(false)}})
const atlas=document.createElement('dialog')
atlas.id='atlas'
atlas.innerHTML='<button class="x" onclick="atlas.close()">Chiudi ×</button><div id="mapView"><img alt="Dema, mappa originale DMAORG" draggable="false"></div><div class="mapBar"><button onclick="mapNav.zoom(mapScale/1.4)">−</button><button onclick="mapNav.zoom(1)">Dema · DMAORG</button><button onclick="mapNav.zoom(mapScale*1.4)">+</button></div>'
document.body.append(atlas)
let mapScale=1
const mapNav=navigation($('#mapView'),()=>null,()=>mapScale,z=>mapScale=clamp(z,1,6),()=>{},()=>{},()=>mapNav.zoom(mapScale===1?2:1),()=>true)
function showChart(){
 $('#mapView img').src=DEMA
 atlas.showModal();mapNav.reset();mapNav.zoom(1)
}
function backAction(){
 if(atlas.open)atlas.close()
 else if(dlg.classList.contains('solo'))focusView(false)
 else if(dlg.open)dlg.close()
 else if(section)page(0)
 else if(opened)doors()
 else return false
 return true
}
window.onkeydown=e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input,select,textarea'))return
 let key=e.key.toLowerCase(),nav=atlas.open?mapNav:dlg.open?cardNav:cabNav
 if(!atlas.open&&!dlg.open&&(section||!vit||cabFail))return
 let z=atlas.open?mapScale:dlg.open?num('zoom'):cabZoom/100
 if(['+','=','-'].includes(key))nav.zoom(z*(key==='-'?1/1.2:1.2))
 else if(key==='0')atlas.open?mapNav.zoom(1):dlg.open?reset():centerCab()
 else if(key.startsWith('arrow')&&(e.shiftKey||atlas.open))nav.pan(({arrowleft:55,arrowright:-55})[key]||0,({arrowup:55,arrowdown:-55})[key]||0)
 else if(atlas.open)return
 else if(key==='arrowleft'||key==='arrowright'){
  let d=key==='arrowright'?1:-1;dlg.open?step(d):shelf(d)
 }else if(dlg.open&&key==='g')flip()
 else if(dlg.open&&key==='f'&&!e.repeat)focusView()
 else if(dlg.open&&['i','l','s'].includes(key))tool(['i','l','s'].indexOf(key))
 else return
 e.preventDefault()
}
const spreads={1:['Focus'],3:['Situazione','Ostacolo','Risorsa'],5:['Radici','Presente','Tensione','Alleato','Prossimo passo']}
function deal(n){draw=shuf(all).slice(0,n);shown=[];reading()}
function reading(){
 ids=draw.filter(i=>shown.includes(i))
 main.innerHTML='<h2>Il tavolo di lettura</h2><p>Pensa a una situazione e scopri le carte. Le domande sono spunti di riflessione.</p><div class="line">'+[1,3,5].map(n=>'<button class="'+(draw.length===n?'on':'')+'" onclick="deal('+n+')">'+n+(n===1?' carta':' carte')+'</button>').join('')+'</div><div class="draw">'+draw.map((i,j)=>{
 let open=shown.includes(i)
 return '<article><small>'+spreads[draw.length][j]+'</small><button onclick="reveal('+i+')"><img alt="'+(open?D[i][0]:'Scopri '+spreads[draw.length][j])+'" src="'+A[open?i:22][0]+'"></button>'+(open?'<em>'+D[i][2]+'</em><p>'+D[i][4]+'</p>':'')+'</article>'
 }).join('')+'</div><div class="line"><button onclick="deal(draw.length)">Rimescola</button>'+(ids.length<draw.length?'<button onclick="shown=draw.slice();reading()">Scopri tutte</button>':'<button onclick="inspect(draw[0])">Esamina la stesa</button>')+'</div>'
}
function reveal(i){if(shown.includes(i))inspect(i);else{shown.push(i);reading()}}
const titles=['Memoria','Abbinamenti','Indovina']
let variant=0,count=6,deck=[],exposed=[],quiz=[],round=0,answer=-1,score=0,waitPair=0
function game(v=variant,n=count){
 clearTimeout(waitPair)
 variant=v;count=n;pairs=shuf(all).slice(0,n);deck=shuf(pairs.concat(pairs))
 matched=[];exposed=[];tries=round=score=0;left=right=answer=-1
 quiz=pairs.map(i=>shuf([i,...shuf(all.filter(x=>x!==i)).slice(0,3)]))
 ids=shuf(pairs);games()
}
function games(msg=''){
 if(!pairs.length)return game()
 let done=variant===2?round===count:matched.length===count
 let key='trench13-'+variant+'-'+count,best=0,points=variant===2?score:tries
 try{
  best=Number(localStorage.getItem(key))||0
  if(done&&(!best||(variant===2?points>best:points<best)))localStorage.setItem(key,best=points)
 }catch{}
 let html='<div class="games"><div class="line">'+titles.map((t,v)=>'<button class="'+(variant===v?'on':'')+'" onclick="game('+v+')">'+t+'</button>').join('')+'</div>'
 html+='<p>'+['Trova le coppie di carte uguali.','Collega ogni arcano al suo nome in Trench.','Quale arcano corrisponde alla carta?'][variant]+'</p>'
 html+='<div class="line"><select aria-label="Lunghezza partita" onchange="game(variant,+this.value)">'+[4,6,9].map(n=>'<option '+(count===n?'selected':'')+' value="'+n+'">'+n+(variant===2?' domande':' coppie')+'</option>').join('')+'</select><button onclick="game()">Ricomincia</button></div>'
 html+='<p class="tag" aria-live="polite">'+(variant===2?'Punti '+score:(matched.length+' / '+count+' · Mosse '+tries))+(best?' · Record '+best:'')+'</p>'
 if(done){
  html+='<h2>'+(variant===2?score+' su '+count:'Tutte le coppie trovate')+'</h2><button onclick="game()">Gioca ancora</button><p>Esamina gli arcani della partita</p><div class="line">'+pairs.map(i=>'<button class="prize" onclick="inspect('+i+')"><img src="'+A[i][0]+'" alt="'+D[i][0]+'"></button>').join('')+'</div>'
 }else if(!variant){
  html+='<div class="memory" style="--cols:'+(count===9?6:4)+'">'+deck.map((i,j)=>{
   let found=matched.includes(i),open=found||exposed.includes(j)
   return '<button class="'+(found?'found':'')+'" '+(open?'disabled':'')+' onclick="turnTile('+j+')"><img alt="'+(open?D[i][0]:'Carta '+(j+1))+'" src="'+A[open?i:22][0]+'"></button>'
  }).join('')+'</div>'
 }else if(variant===1){
  html+='<div class="pairs">'+pairs.map((a,j)=>[a,ids[j]].map((i,k)=>'<button '+(matched.includes(i)?'disabled':'')+' class="'+((k?right:left)===i?'on':'')+'" onclick="pick('+i+','+k+')">'+D[i][1-k]+'</button>').join('')).join('')+'</div>'
 }else{
  let i=pairs[round]
  html+='<div class="quiz"><img alt="Arcano '+(round+1)+'" src="'+A[i][0]+'"><div>'+quiz[round].map(j=>'<button '+(answer<0?'':'disabled')+' class="'+(answer<0?'':i===j?'correct':answer===j?'wrong':'')+'" onclick="guess('+j+')">'+D[j][1]+'</button>').join('')+'</div></div>'
  if(answer>=0)html+='<p>'+(answer===i?'Esatto! ':'Era '+D[i][1]+'. ')+D[i][3]+'</p><button onclick="round++;answer=-1;games()">'+(round+1===count?'Risultati':'Prossima carta')+'</button>'
 }
 main.innerHTML=html+'<p role="status">'+msg+'</p></div>'
}
function guess(j){if(answer>=0)return;answer=j;if(j===pairs[round])score++;games()}
function turnTile(j){
 if(exposed.length===2||exposed.includes(j)||matched.includes(deck[j]))return
 exposed.push(j);games()
 if(exposed.length!==2)return
 tries++
 const ok=deck[exposed[0]]===deck[j]
 waitPair=setTimeout(()=>{
  if(ok)matched.push(deck[j])
  exposed=[];if(section===2)games(ok?'Coppia trovata':'Riprova')
 },ok?400:950)
}
function pick(i,k){
 if(k)right=i;else left=i
 if(left<0||right<0)return games()
 tries++;let ok=left===right
 if(ok)matched.push(left)
 left=right=-1;games(ok?'Coppia trovata':'Riprova')
}
page(0)
