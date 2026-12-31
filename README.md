# the-trench-archives
The Trench Archives · 22 arcani interattivi in Three.js ispirati alla lore dei Twenty One Pilots. Progetto fan non ufficiale.

## Edizione XIV · Atlante

Il catalogo dei 22 arcani permette di cercare nomi, numeri romani, temi e simboli. La guida illustra le stese da una, tre e cinque carte e un esempio commentato. Ogni carta ha una scheda con scena, interpretazione, ombra, domanda e azione. Nella stesa si aggiunge una domanda sulla posizione. Il pannello Materiali mantiene le regolazioni grafiche.

Le descrizioni originali in italiano si trovano in `lab/entries.json`, nello stesso ordine degli arcani di `data.json`. Il generatore controlla il numero delle schede e i quattro testi prima di assemblare il sito o il file offline.

Apri la teca, seleziona un arcano e ruota la carta per esplorare i dettagli. Su dispositivi meno potenti puoi scegliere il profilo Risparmio. La scena 3D richiede WebGL 2.

### Avvio locale

Dalla radice del progetto esegui `python3 -m http.server 8080` e apri http://localhost:8080/. Le immagini e i materiali vengono caricati da percorsi relativi.

### Assemblaggio con Node.js

Dalla cartella `lab`:

- `node make.cjs --web` rigenera `index.html` per il sito statico.
- `node make.cjs` genera `Trench-XIV.html`, la versione autonoma per uso offline.

[Guida, crediti e materiali](lab/Guida-XII.md) · [Licenza Three.js](lab/LICENSE)

## Edizione XIII · comandi e giochi

[Apri la teca](https://stefanonevepsy.github.io/the-trench-archives/) e scegli un arcano. **Solo carta** nasconde i pannelli e attiva lo schermo intero quando il browser lo permette. **Comandi** riapre gli strumenti.

- Trascina per inclinare, usa la rotella o il pizzico per ingrandire. Trascina con due dita o con Maiusc per spostare la vista. Doppio tocco per ingrandire o centrare. Tocca una volta per girare la carta. In modalità Inclina, un gesto orizzontale ampio o rapido gira la carta seguendo il dito. Il pulsante Dorso / Fronte rimane disponibile anche in Solo carta.
- F attiva la vista immersiva, G gira la carta, I, L e S selezionano inclinazione, luce e spostamento. Le frecce cambiano carta o ripiano. Usa + e − per lo zoom, Maiusc con le frecce per spostare e 0 per centrare.
- Lettura offre stese da una, tre o cinque carte. Giochi comprende Memoria, Abbinamenti e Indovina. I record sono locali e distinti per modalità e lunghezza.
- Mappa apre la pianta ingrandibile di Dema appesa alla parete. Immagine originale [DMAORG](https://www.dmaorg.info/found/15398642_14/img/6629097cc6e3/_ti_su_p.png) dall’[archivio di Clancy](https://www.dmaorg.info/found/15398642_14/clancy.php), esclusa dalle texture CC0.

## Android

[Scarica l’APK](https://github.com/StefanoNevePsy/the-trench-archives/releases/latest/download/Trench-Archives.apk) · [Release](https://github.com/StefanoNevePsy/the-trench-archives/releases)

Android 8 o successivo, con WebView aggiornato. Se usi la 13.0 con firma temporanea devi prima disinstallarla. Questo cancella impostazioni e record della vecchia installazione. Le build successive hanno firma stabile.

L’app funziona offline. All’avvio controlla su GitHub se esiste una nuova build, al massimo una volta al giorno dopo un controllo riuscito. In fondo alla pagina puoi scegliere **Verifica aggiornamenti**. Solo dopo aver scelto Aggiorna viene scaricato l’APK. Se richiesto da Android, autorizza Trench Archives come origine di installazione. Prima della conferma di sistema, l’app verifica SHA-256, identificativo, versione e firma.

La [Action Android APK](https://github.com/StefanoNevePsy/the-trench-archives/actions/workflows/android.yml) pubblica su Release dopo le build riuscite di main, anche manuali. Il codice versione è 1300 più il numero di esecuzione. Il file update.json indica versione e checksum. Conservare il workflow e i secret TRENCH_KEYSTORE_BASE64 e TRENCH_PASSWORD per mantenere la continuità degli aggiornamenti.

In locale usa Node.js, JDK 17 o 21, Android SDK 35 e Build Tools 35.0.0. Imposta ANDROID_HOME ed esegui `bash android/build.sh`. L’APK in dist usa una firma di prova se non imposti TRENCH_KEYSTORE e TRENCH_PASSWORD. Non inserire chiavi nel repository.
