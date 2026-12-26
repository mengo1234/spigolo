# Bosco, neve sui rami e sottobosco

A urti: in `src/alberi.js` resta il vostro carico a tre altezze e quattro spicchi. Il valore 0,5 di `fronda` fa seguire alle forcelle e ai mazzetti lo stesso movimento del ramo quando si scarica, anche sotto il vento o al passaggio di chi scia. Il tronco resta indipendente. Nessun cambiamento a `neve-rami.js` o ai conti degli urti.

A oggetti: ho mantenuto gli stampi, il seme delle piante, l'atlante, i passaggi tra modelli e le soglie grafiche. Ho collegato l'ultimo tratto dei tronchi che si interrompevano a metà. Il larice ha forcelle vere, neve alla stessa quota dei rami e trama corretta anche vista da sotto. Ora gli aghi del cirmolo hanno degli attacchi, la corteccia si ferma sul legno e gli abetini hanno ciuffi inclinati.

## Censimento delle forme in gioco

I valori sono triangoli per pianta. La colonna a contatto indica lo stampo supplementare dei tre abeti. Gli altri usano lo stesso modello fino alla minima distanza. I modelli medi rimangono identici e i cartelli lontani hanno due triangoli.

| Albero | A contatto prima → dopo | Vicino prima → dopo | Medio |
|---|---:|---:|---:|
| Abete alto | 45.786 → 42.952 | 5.194 → 4.964 | 52 |
| Abete stretto | 39.436 → 36.976 | 4.286 → 4.120 | 52 |
| Abete largo | 36.278 → 34.116 | 4.372 → 4.184 | 52 |
| Larice | | 740 → 1.577 | 12 |
| Cirmolo | | 2.788 → 3.396 | 40 |
| Abetino | | 1.394 → 1.603 | |

Il sottobosco comprende anche cespuglio da 12 triangoli, ceppo da 1.324, tronco caduto da 1.888, zolla da 31 e moncone spezzato da 232. Sono ancora da rifinire. In particolare i cespugli sono tre piani incrociati e si leggono male di profilo.

`src/natura-rami.js` costruisce ogni accumulo di neve lungo il suo ramo. Il contorno si richiude con una parte inferiore più compressa, in ombra. Alle estremità converge in un solo vertice. Restano lo sbriciolamento del bordo e la riduzione di spessore quando la pianta perde neve. Non servono nuove texture, attributi o chiamate di disegno.

## Verifiche e riprese

- `node prove/natura-3d.mjs` controlla vertici, normali, chiusura e verso dei volumi di neve. Usa il generatore Bosco del gioco su un pendio sintetico di 160 × 160 m centrato a quota 1.940, verifica tutte e sei le forme nei quattro livelli e segue lo scarico di un settore al cambio di distanza. In questa vista i triangoli vicini passano da 794.804 a 761.085 in leggera, da 1.106.948 a 1.062.747 in media, da 1.325.404 a 1.280.925 in alta, da 2.814.968 a 2.765.316 in ultra. Le zone con tanti larici o cirmoli possono costare di più.
- Passa `node prove/urti.mjs`. La prova dell'impatto non misura la durata dei fotogrammi.
- [Abete, larice e cirmolo](../prove/fogli/codex-natura-rami.jpg) e [due abeti e un abetino](../prove/fogli/codex-natura-cime.jpg) sono studi della geometria con la stessa luce fissa e l'atlante del gioco. Il rasterizzatore software lascia fuori vento, foschia, ritaglio della neve e illuminazione WebGL. Per ripetere la prova servono Node e ImageMagick 7. Con le vecchie forme lanciare `node prove/natura-studio.mjs prove/uscite/natura-prima`, poi con le nuove `node prove/natura-studio.mjs prove/uscite/natura-dopo prove/uscite/natura-prima`.
- Per gli scatti in partita con Vite sulla 5420 usare `PORTA=5420 LIVELLO=alta node prove/amalgama.mjs prove/uscite/natura-gioco 05,06,07,25,27,28,29`. Sul Pixel riprovare al margine e in controluce, guardando verso l'alto sotto i rami. Controllare i cambi di dettaglio tra 6 e 11 m, il rimbalzo della neve e i tempi della GPU con `PORTE=5420 LIVELLO=alta node prove/peso-bosco.mjs`. La grana della neve in movimento e i rametti più fini del larice richiedono ancora una verifica sul telefono reale.

## Gneiss e manto dei massi

A oggetti: in `src/pietra.js` la forma di partenza conserva gradini, fenditure e carico di neve deciso dalla pendenza e dal vento. Il nuovo `src/natura-massi.js` ritaglia due anelli nella superficie lungo ogni bordo di neve, con un incavo nella pietra umida e un labbro sopra. Il profilo si arrotonda lungo il contorno. Restano i materiali attuali, i nove gruppi di istanze e le ombre. Il lavoro sulla geometria si fa una volta sola. Non ci sono cambiamenti in `aperto.js`.

A rifugi: in `src/appoggio.js` l'opzione `chiuso` di `cumuli` riempie il centro usando gli stessi vertici. La attiva solo `src/massi.js`. Ho abbassato anche il cumulo dei piccoli massi e portato sotto la pietra il suo bordo interno. Prima al restringersi della pietra si vedeva un taglio verticale nel manto alto sul terreno. I cumuli di edifici, stazioni e pali rimangono come prima.

| Modello | Triangoli vicino prima → dopo | Medio | Lontano |
|---|---:|---:|---:|
| Lastra bassa, seme 11 | 2.880 → 2.588 | 320 | 80 |
| Blocco, seme 23 | 2.880 → 2.600 | 320 | 80 |
| Spuntone, seme 37 | 2.880 → 2.644 | 320 | 80 |
| Neve al piede di un masso selezionato | 264 → 284 | 284 | 284 finché resta in memoria il riquadro |

- `node prove/massi-3d.mjs` controlla la chiusura e l'orientamento dei triangoli, le normali, i passaggi tra modelli nei quattro livelli e i contatti su quattro pendii sintetici con misure e orientamenti diversi. Su 264 punti esaminati al bordo interno del cumulo, quelli che sbucano fuori dalla pietra passano da 193 a zero. Il test copre le tre forme del generatore del paesaggio. Restano da esaminare le pietre speciali usate negli altri oggetti.
- [Confronto delle tre forme](../prove/fogli/codex-natura-massi.jpg) alla stessa distanza e in luce fissa. Il rasterizzatore software usa la trama dello gneiss ma approssima illuminazione, colore e quota della neve. Per ripetere con ImageMagick 7 eseguire `node prove/massi-3d.mjs prove/uscite/massi-prima` sul modello precedente, poi `node prove/massi-3d.mjs prove/uscite/massi-dopo prove/uscite/massi-prima` sul nuovo.
- In partita usare `PORTA=5420 LIVELLO=alta node prove/amalgama.mjs prove/uscite/massi-gioco 24` per le due viste a 4,6 e 13 m. Da verificare sul Pixel le cenge viste di taglio, le ombre sotto gli accumuli in forte pendenza e la fluidità tra gruppi fitti di rocce. Il contorno ravvicinato può ancora mostrare tratti angolosi.
