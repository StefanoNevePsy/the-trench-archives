# The Trench Archives XII

Apri Trench-XII.html in un browser con WebGL 2. Il file include le risorse. Su Android scaricalo sul dispositivo e aprilo nel browser, fuori dall’anteprima del gestore file. Il salvataggio delle impostazioni dipende dall’archiviazione locale disponibile per il file.

## Materiali

Le maschere in masks sono in scala di grigio e corrispondono agli indici da 00 a 21 in data.json. I valori chiari indicano gli accenti selezionati dal colore. La selezione è graduale, con soglie per il rosso e per il giallo, ed esclude il bordo. È una stima cromatica, da ritoccare a mano per selezioni puntuali. Nelle mappe packed usate dal visualizzatore R indica le finiture della cornice o del dorso, G gli accenti, B il rilievo combinato. In modalità Maschera il bianco mostra gli accenti e il grigio la cornice. Accenti opachi azzera la metallizzazione dei soli accenti. Il rilievo si regola separatamente. La grana e i piccoli graffi sono procedurali.

Automatica sceglie Bilanciata sui dispositivi con puntatore primario poco preciso e Alta sugli altri. I quattro profili fissano il limite di pixel a circa 0,51 / 1,05 / 1,95 / 3,50 milioni e l’anisotropia massima a 1 / 2 / 4 / 8. La risoluzione effettiva dipende dalla superficie e dalla densità dello schermo. La scena viene ridisegnata su richiesta. Il file incorpora le immagini compresse di tutto il mazzo, mentre solo la coppia fronte e dorso attiva viene caricata come texture della carta.

## Sorgenti

Dalla cartella lab, con Node.js, esegui node make.cjs per assemblare il file HTML. Il bundle Three.js è già incluso. Per ricrearlo usa esbuild engine.js --bundle --minify --outfile=engine.min.js. Per rigenerare le maschere dai file della versione VI occorrono sharp e le cartelle VI/PNG e VI/Maschere nella directory superiore. Esegui node masks.cjs. Per sostituire solo una mappa, aggiorna il relativo WebP in packed e ripeti l’assemblaggio.

## Risorse

Three.js r169 e RGBELoader, licenza MIT nel file LICENSE.
Poly Haven, CC0, https://polyhaven.com/a/wood_table_001 (diffuse, normal OpenGL, roughness) e https://polyhaven.com/a/studio_small_08 (HDRI). Dettagli su https://polyhaven.com/license.
Progetto amatoriale. Le interpretazioni degli Arcani sono creative.

## Teca X

Apri con un tocco sul vetro o con il pulsante. Trascina orizzontalmente per cambiare l’angolo, poi usa Centra per la vista frontale. Su schermi larghi la teca contiene due file da quattro carte, su quelli piccoli due file da due. Le frecce sotto la teca cambiano il gruppo esposto. Il selettore permette di filtrare per famiglia.

Tocca una carta per aprirla. Nella vista di dettaglio puoi inclinare la carta o scegliere Luce per spostare la sorgente. Gira mostra il dorso. Chiudi riporta al ripiano che contiene la carta selezionata. Se la scheda grafica non supporta WebGL 2 è disponibile una galleria semplificata.

## Architettura

cabinet.js contiene la scena della teca, la costruzione dei materiali e le interazioni tramite raycasting. cabinet.css adatta la pagina alle dimensioni dello schermo. app.js contiene la scena di dettaglio. Il file make.cjs assembla le due scene e le risorse in un solo documento. Si usa un renderer WebGL condiviso. Il modello 3D del mobile si ricostruisce solo al cambio di formato. Le miniature vengono sostituite al cambio di ripiano. Le lastre hanno geometria a spessore e materiale fisico con trasmissione. Le incisioni sono separate. Il velluto è simulato con colore, ombreggiatura e microrilievo. La selezione delle carte utilizza l’intersezione con le mesh esposte. La vista 3D modella la carta come oggetto e conserva le illustrazioni come stampe piane.

## Materiali della teca

Apri Luce e vetro per variare la posizione della sorgente principale, il livello delle tracce, lo zoom e la presenza delle lastre. Trascina orizzontalmente la teca a porte chiuse per vedere il riflesso della finestra scorrere sulla superficie. Centra ripristina la vista e lo zoom. Aprire o chiudere la teca ricentra la vista per mostrare entrambe le ante.

La rifrazione usa il passaggio di trasmissione di Three.js r169 e il contenuto opaco visibile nella scena. Le lastre hanno indice di rifrazione 1,518, spessore, assorbimento e rugosità locale. La finestra è un riflesso calcolato nello shader in base alla direzione di osservazione, alla normale della lastra e alla posizione nel mondo. La luce di studio proviene anche da una mappa HDR. Le riflessioni non sono calcolate con ray tracing. Sono possibili imprecisioni ai bordi e per oggetti fuori campo.

Il legno usa le tre mappe di Wood Table 001 e un rivestimento trasparente. Il colore del legno è adattato al progetto. Il vetro e le leghe usano mappe procedurali riproducibili. Il componente cabinet.js comprende anche le funzioni che generano queste mappe. Le ombre della luce principale hanno risoluzione 512, 1024, 1536 o 2048 a seconda del profilo scelto nel dettaglio di una carta. La rifrazione richiede un passaggio aggiuntivo della scena. Sui telefoni meno potenti è possibile scegliere Risparmio o disattivare il vetro.

## Lo studio

La scala di riferimento è 4 cm per unità. Le carte da 1,76 × 3,017 unità corrispondono a circa 7 × 12 cm. La teca da otto posizioni misura circa 39 × 33 cm, il piano 136 × 68 cm e il paralume ha un diametro di circa 18 cm. Il mobile da quattro posizioni è più stretto. Sono modellati il piano e il lato visibile dello studio. Lo zoom della teca va dal 60% al 325%. Per controllare le maniglie, tieni le ante chiuse, premi Centra, aumenta lo zoom e varia la luce laterale. L’opzione Tracce sul vetro agisce sul vetro. Le tracce sull’ottone sono indipendenti.

La lampada, le rilegature, la ceramica, i fiori e la mappa ornamentale di Dema sono costruiti in codice in lab/cabinet.js. Il disegno di Dema è un motivo grafico originale. Le superfici metalliche dei nuovi tiranti usano una mappa di rugosità composta dalle impronte e dai graffi. La geometria tornita, le sottili nervature e i collari alternano ottone brunito e lucidato. La lampada usa una sorgente conica con ombre e una debole luce di rimbalzo. Le ombre di contatto sotto gli oggetti sono radiali.

## Texture aggiunte

- Poly Haven, American Walnut Veneer, https://polyhaven.com/a/american_walnut_veneer
- Poly Haven, Brown Leather, https://polyhaven.com/a/brown_leather
- ambientCG, Fingerprints 009, https://ambientcg.com/view?id=Fingerprints009
- ambientCG, Scratches 005, https://ambientcg.com/view?id=Scratches005

Mappe CC0 convertite in WebP per uso locale. Le cartelle maps e packed devono essere conservate durante la ricompilazione. Non occorre connessione per visualizzare la versione assemblata.

## Navigazione XI

Sulla teca e sulla carta puoi usare la rotella o il pizzico. Per passare da un dettaglio all’altro, trascina con due dita o scegli Sposta e trascina con un dito. Con il mouse puoi anche trascinare tenendo premuto Maiusc, il pulsante destro o la rotella. Lo spostamento cresce con lo zoom oltre il 100%. Centra ripristina la posizione iniziale. Il limite è 325% per il mobile e 300% per la singola carta.

In Luce e vetro, Ambiente HDR regola la mappa di studio usata per l’illuminazione indiretta e per i riflessi. Il valore iniziale è 0,29. Luce laterale sposta anche l’orientamento della mappa. Il riflesso della finestra sul vetro è separato. Gli oggetti della stanza non sono catturati in tempo reale da una sonda di riflessione.

La lampada ha due anelli forati e una mappa d’ombra dedicata. Le impronte, i segni d’uso e la grana sono distribuiti per materiale. I dorsi dei libri hanno un atlante di sedici varianti con cuciture in rilievo, titoli e abrasioni. Le carte conservano le maschere originali. I dettagli più piccoli possono perdere definizione quando la camera si allontana.

## Materiali XII

La teca combina colore dell’ossidazione, rugosità delle impronte e microrilievo della lavorazione. Sposta Luce laterale con lo zoom sulle maniglie per vedere come cambia il riflesso. Per le legature, piatti e dorsi condividono tinte e grana della pelle. Il volume centrale della pila mostra il taglio delle pagine verso la camera.

Il bouquet usa steli curvi, foglie con nervature, petali a doppia faccia e dischi centrali a spirale. Le mappe sono generate localmente in cabinet.js e le geometrie vengono raggruppate per materiale.
