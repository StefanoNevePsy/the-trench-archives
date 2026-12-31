# the-trench-archives
The Trench Archives · 22 arcani interattivi in Three.js ispirati alla lore dei Twenty One Pilots. Progetto fan non ufficiale.

## Edizione XIII

Apri la teca, seleziona un arcano e ruota la carta per esplorare i dettagli. Su dispositivi meno potenti puoi scegliere il profilo Risparmio. La scena 3D richiede WebGL 2.

### Avvio locale

Dalla radice del progetto esegui `python3 -m http.server 8080` e apri http://localhost:8080/. Le immagini e i materiali vengono caricati da percorsi relativi.

### Assemblaggio con Node.js

Dalla cartella `lab`:

- `node make.cjs --web` rigenera `index.html` per il sito statico.
- `node make.cjs` genera `Trench-XIII.html`, la versione autonoma per uso offline.

[Guida, crediti e materiali](lab/Guida-XII.md) · [Licenza Three.js](lab/LICENSE)

## Edizione XIII · comandi e giochi

[Apri la teca](https://stefanonevepsy.github.io/the-trench-archives/) e scegli un arcano. **Solo carta** nasconde i pannelli e attiva lo schermo intero quando il browser lo permette. **Comandi** riapre gli strumenti.

- Trascina per inclinare, usa la rotella o il pizzico per ingrandire. Trascina con due dita o con Maiusc per spostare la vista. Doppio tocco per ingrandire o centrare. Tieni premuto per mezzo secondo e rilascia per girare la carta.
- F attiva la vista immersiva, G gira la carta, I, L e S selezionano inclinazione, luce e spostamento. Le frecce cambiano carta o ripiano. Usa + e − per lo zoom, Maiusc con le frecce per spostare e 0 per centrare.
- Lettura offre stese da una, tre o cinque carte. Giochi comprende Memoria, Abbinamenti e Indovina. I record sono locali e distinti per modalità e lunghezza.
- Mappa apre la pianta ingrandibile di Dema appesa alla parete. Immagine originale [DMAORG](https://www.dmaorg.info/found/15398642_14/img/6629097cc6e3/_ti_su_p.png) dall’[archivio di Clancy](https://www.dmaorg.info/found/15398642_14/clancy.php), esclusa dalle texture CC0.

## Android

[Android APK](https://github.com/StefanoNevePsy/the-trench-archives/actions/workflows/android.yml) viene eseguita a ogni modifica pertinente su main o manualmente con Run workflow. Scarica Trench-XIII-Android negli artefatti della singola esecuzione ed estrai l’APK. Richiede Android 8 o successivo e WebView aggiornato. L’app usa le risorse incluse senza permesso Internet.

Per compilare in locale usa Node.js, JDK 17 o 21, Android SDK 35 e Build Tools 35.0.0. Imposta ANDROID_HOME ed esegui `bash android/build.sh`. L’APK viene generato in dist.

Di default ogni build usa una firma di prova temporanea. Prima di installarne un’altra occorre disinstallare la precedente, perdendo le impostazioni e i record locali. Per gli aggiornamenti senza disinstallazione configura i secret TRENCH_KEYSTORE_BASE64 (PKCS12 con una chiave) e TRENCH_PASSWORD (password comune al file e alla chiave) prima della prima installazione. In locale usa TRENCH_KEYSTORE con il percorso al file e TRENCH_PASSWORD. Non inserire chiavi nel repository.
