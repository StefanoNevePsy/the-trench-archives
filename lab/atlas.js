const roles={
 Focus:'Quale dettaglio merita attenzione oggi?',
 Situazione:'Dove riconosci questa dinamica nella situazione di partenza?',
 Ostacolo:'In che modo questa qualità, portata all’eccesso, potrebbe farti inciampare?',
 Risorsa:'Quale capacità della carta puoi mettere in pratica con quello che hai già?',
 Radici:'Quale esperienza passata dà ancora forma alla situazione?',
 Presente:'Quale parte dell’immagine descrive meglio ciò che sta accadendo ora?',
 Tensione:'Quali due esigenze stanno tirando in direzioni diverse?',
 Alleato:'Chi o che cosa può sostenerti in questo passaggio?',
 'Prossimo passo':'Come puoi tradurre questa immagine in un piccolo esperimento?'
}
let query='',tint=0,chapter=0
function panel(active){
 for(let name of ['meaning','finish']){
  $('#'+name).hidden=name!==active
  $('#tab-'+name).setAttribute('aria-pressed',String(name===active))
 }
}
function describe(i){
 const [scene,meaning,shadow,action]=entries[i]
 const role=section===1?spreads[draw.length][draw.indexOf(i)]:null
 $('#meaning').innerHTML=`
 <div class="cue"><span>${D[i][2]}</span> · ${D[i][6]?'Rubino':'Oro'}</div>
 <p class="scene">${scene}</p>
 ${role?'<div class="position"><small>'+role+'</small><p>'+roles[role]+'</p></div>':''}
 <h3>In lettura</h3><p>${meaning}</p>
 <h3>In ombra</h3><p>${shadow}</p>
 <blockquote>${D[i][4]}</blockquote>
 <h3>Un gesto concreto</h3><p>${action}</p>
 <button class="returnCard" onclick="dlg.close()">← ${['Torna alla teca','Torna alla stesa','Torna ai giochi',chapter?'Torna alla guida':'Torna all’Atlante'][section]}</button>`
 if(!dlg.open)panel('meaning')
 for(const b of document.querySelectorAll('#options button[aria-label]'))b.disabled=ids.length<2
}
const guides=[
 ['Da dove iniziare',`<p>Formula una domanda che lasci spazio a più risposte. «Che cosa mi aiuterebbe a scegliere?» è un buon punto di partenza. Tieni a mente un episodio preciso.</p><p>Scopri una carta. Prima di aprire la scheda, osserva dove cade lo sguardo. Scegli un dettaglio e prova a descriverlo senza interpretarlo. Poi chiediti che cosa ti ricorda della situazione.</p><p>Le letture di questo mazzo sono spunti simbolici originali. Se un’associazione ti sembra forzata, lasciala andare.</p>`],
 ['Una, tre o cinque carte?',`<p><b>Una carta · Focus</b><br>Per mettere a fuoco un solo tema. Scegli una parola che vuoi portare con te durante la giornata.</p><p><b>Tre carte · Situazione, ostacolo, risorsa</b><br>Leggi da sinistra a destra. La prima carta dà il contesto, la seconda mostra un attrito, la terza suggerisce una risposta possibile.</p><p><b>Cinque carte · Radici, presente, tensione, alleato, prossimo passo</b><br>Confronta le prime due per vedere che cosa è cambiato. Leggi la terza insieme alla quarta per capire quale sostegno potrebbe essere utile. Trasforma la quinta in un gesto concreto.</p>`],
 ['Colori, ombra e rovesci',`<p>In questo mazzo l’oro richiama Trench e i Banditos. Il rubino accompagna Clancy, Dema e i Vescovi. Segui i colori come indizi narrativi, senza attribuire loro un valore positivo o negativo.</p><p>Ogni scheda propone una lettura <b>in ombra</b>. Usala per cercare un eccesso, un blocco o una qualità che fatica a emergere. Ad esempio, la cura può diventare invadenza.</p><p>L’app estrae le carte diritte. Se usi un mazzo fisico e una carta compare capovolta, puoi esplorare il lato in ombra. Il pulsante Dorso mostra il retro della carta.</p>`],
 ['Come collegare le carte',`<p>Cerca un elemento che cambia da un’immagine alla successiva. Dove si sposta la luce? Chi è solo e chi è accompagnato? Che cosa si apre o si chiude?</p><p>Prova a unire le carte in una frase. «Mi trovo qui… Mi trattiene… Posso contare su…». Rileggila pensando a una seconda spiegazione plausibile.</p><p>Chiudi la lettura scegliendo un gesto piccolo e un momento in cui verificare che effetto ha avuto.</p>`]
]
function atlasPage(){
 main.innerHTML=`<section class="folio">
 <div class="mast"><small>Archivio · XXII arcani maggiori</small><h2>Atlante</h2>
 <div class="line"><button onclick="switchChapter(0)" id="idx">Le carte</button><button onclick="switchChapter(1)" id="guideBtn">Guida alla lettura</button></div></div>
 <section id="catalog"><div class="lookup"><input type="search" aria-label="Cerca negli arcani" placeholder="Nome, simbolo o tema…" oninput="query=this.value;listCards()">
 <select aria-label="Colore" onchange="tint=+this.value;listCards()"><option value="0">Tutti</option><option value="1">Oro</option><option value="2">Rubino</option></select></div>
 <p id="results" role="status"></p><div id="leaves"></div></section>
 <section id="guide"><div>${guides.map(([title,text],i)=>'<details '+(!i?'open':'')+'><summary><span>0'+(i+1)+'</span>'+title+'</summary>'+text+'</details>').join('')}</div>
 <article class="example"><small>Una stesa commentata</small><h3>Come riprendo un progetto che ho lasciato a metà?</h3>
 <div class="sample">${[10,4,1].map((i,j)=>'<button onclick="inspect('+i+')"><img src="'+A[i][0]+'" alt="'+D[i][0]+'">'+spreads[3][j]+'</button>').join('')}</div>
 <p><b>The Cycle</b> · Ogni volta che arrivo alla prima revisione ricomincio da capo. Il cerchio del serpente mi ricorda quel giro.</p>
 <p><b>Nico</b> · Sul trono vedo il mio modo di giudicare il lavoro. Pretendo che sia perfetto prima di mostrarlo.</p>
 <p><b>The Torchbearer</b> · Posso accendere un segnale per qualcuno. Oggi mando una sola pagina a una persona fidata e le chiedo dove perde il filo.</p>
 <button class="primary" onclick="page(1)">${draw.length?'Riprendi la stesa':'Vai alla lettura'} →</button></article></section></section>`
 $('.lookup input').value=query;$('.lookup select').value=tint
 switchChapter(chapter)
}
function switchChapter(n){
 chapter=n
 $('#catalog').hidden=!!n;$('#guide').hidden=!n
 $('#idx').setAttribute('aria-pressed',String(!n));$('#guideBtn').setAttribute('aria-pressed',String(!!n))
 if(n)ids=[10,4,1];else listCards()
}
function listCards(){
 const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,' ')
 const words=norm(query).trim().split(/\s+/)
 ids=all.filter(i=>{
  if(tint&&D[i][6]!==tint-1)return false
  if(query.trim()&&D.some(row=>row[5]===query.trim().toUpperCase()))return D[i][5]===query.trim().toUpperCase()
  let text=norm([...D[i].slice(0,6),...entries[i]].join(' '))
  return words.every(w=>text.includes(w))
 })
 $('#results').textContent=ids.length?ids.length+' di 22 · Seleziona un arcano per leggerne la scheda':'Nessuna carta trovata'
 $('#leaves').innerHTML=ids.map(i=>`<button class="entry ${D[i][6]?'ruby':''}" onclick="inspect(${i})"><img src="${A[i][0]}" alt="" loading="lazy"><span><small>${D[i][5]} · ${D[i][2]}</small><strong>${D[i][1]}</strong><em>${D[i][0]}</em></span></button>`).join('')||'<button onclick="query=\'\';tint=0;atlasPage()">Azzera filtri</button>'
}
function reading(){
 ids=draw.filter(i=>shown.includes(i))
 main.innerHTML=`<section class="folio table"><div class="mast"><small>Stesa · ${ids.length} / ${draw.length}</small><h2>Il tavolo di lettura</h2>
 <div class="line">${[1,3,5].map(n=>'<button aria-pressed="'+(n===draw.length)+'" onclick="if(draw.length!=='+n+')deal('+n+')">'+n+(n===1?' carta':' carte')+'</button>').join('')}</div></div>
 <p>${ids.length?'Tocca una carta scoperta per leggere la sua scheda.':'Pensa a una situazione e scegli la prima carta da scoprire.'}</p>
 <div class="draw">${draw.map((i,j)=>{
 let open=shown.includes(i),role=spreads[draw.length][j]
 return '<article><small>'+role+'</small><button onclick="reveal('+i+')"><img alt="'+(open?D[i][0]:'Scopri '+role)+'" src="'+A[open?i:22][0]+'"></button>'+(open?'<em>'+D[i][1]+'</em><p>'+D[i][2]+'</p>':'')+'</article>'
 }).join('')}</div>
 <div class="line"><button onclick="deal(draw.length)">Rimescola</button>${ids.length<draw.length?'<button class="primary" onclick="shown=draw.slice();reading()">Scopri tutte</button>':'<button class="primary" onclick="inspect(draw[0])">Esamina la stesa</button>'}</div>
 <button class="guideLink" onclick="chapter=1;page(3)">Come leggere questa stesa →</button></section>`
}
