# the-trench-archives
The Trench Archives · 22 arcani interattivi in Three.js ispirati alla lore dei Twenty One Pilots. Progetto fan non ufficiale.

## Edizione XII

Apri la teca, seleziona un arcano e ruota la carta per esplorare i dettagli. Su dispositivi meno potenti puoi scegliere il profilo Risparmio. La scena 3D richiede WebGL 2.

### Avvio locale

Dalla radice del progetto esegui `python3 -m http.server 8080` e apri http://localhost:8080/. Le immagini e i materiali vengono caricati da percorsi relativi.

### Assemblaggio con Node.js

Dalla cartella `lab`:

- `node make.cjs --web` rigenera `index.html` per il sito statico.
- `node make.cjs` genera `Trench-XII.html`, la versione autonoma per uso offline.

[Guida, crediti e materiali](lab/Guida-XII.md) · [Licenza Three.js](lab/LICENSE)
