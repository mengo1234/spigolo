# La spina a tre vie del chiosco

A mani-bar: `src/chiosco.js` importa la spina da `src/spina-chiosco.js` e continua a esportare `SPINA` e `leva`. I tre arredi larice, stube e abete la generano fra i dettagli del banco entro 32 metri. `bancone.js` e `oste.js` conservano il perno, la presa e l'animazione. Il banco di neve dello Stub’n e la colonna a due vie della Saxnerhütte continuano a usare `banco-apres.js` e `spina-doppia.js`.

## Dal tubo alla valvola

Nel modello di partenza a `084512d` la luce verticale fra la base della leva a riposo e la sommità del tubo andava da 10,76 a 11,65 mm nei profili di gioco. Il getto partiva a −152 mm sul banco, il tubo terminava a −150 mm.

La colonna ha un piede svasato, guarnizioni, due collarini e tappi di ispezione. L'ottone satinato riprende il metallo originale. Nell'arredo abete il corpo rimane nero, con finitura a smalto. Il cliente vede una rosetta nel colore di ciascuna leva. Dal lato dell'oste si distinguono i dadi a facce piane, le viti di regolazione e la gomma che abbraccia il perno. Il labbro degli erogatori è tornito anche all'interno. La griglia lascia vedere le due traverse e il fondo della vaschetta fra le barre. I pezzi sono modellati in codice sulle misure del chiosco, senza immagini o marchi esterni.

La leva mossa dall'oste mantiene gli stessi 1.536 triangoli. Ho confrontato localmente vertici, indici, normali e colori di quella leva con la versione precedente. Coincidono. La ceramica è meno lucida. Le due leve ferme seguono la densità del chiosco. Le altre parti sono fuse in `U.dentro`, senza maglie, texture o animazioni ulteriori.

| Profilo | Triangoli fissi prima | Dopo |
| --- | ---: | ---: |
| Leggera | 6.988 | 6.972 |
| Media | 8.322 | 8.176 |
| Alta e ultra | 11.146 | 10.784 |
| Studio a densità 1 | 17.352 | 15.804 |

## Verifiche

`node prove/spina-chiosco.mjs` controlla i tre stili alle quattro densità e il chiosco assemblato. Le 1.991 sonde verificano le aperture alla larghezza massima del getto, i labbri, le sedi e la griglia. Il copione vero di `Oste.ozio` gira a 60 Hz per 445 fotogrammi. Nei 152 col getto visibile il punto di partenza coincide con l'asse del beccuccio. Nei 245 comandi di presa lo scarto massimo tra il bersaglio prima dell'aggiornamento della leva e la sua posizione dopo la rotazione è 1,857 mm. Questa misura riguarda la richiesta alla mano, senza simulare la deformazione delle dita. Passa anche `node prove/banco-apres.mjs`.

Le due coppie in [codex-spina-chiosco.jpg](../prove/fogli/codex-spina-chiosco.jpg) mostrano a sinistra il prima, a destra il dopo, in alto lo snodo tirato e in basso i fori a riposo. Proiezioni CPU delle maglie vere, con riflessi indicativi, senza vetri e ombre. Per ripeterle serve ImageMagick 7.

```sh
CPU=1 CHIOSCO=/percorso/copia-prima/src/chiosco.js node prove/spina-chiosco-studio.mjs prove/uscite/spina-prima snodo foro
CPU=1 node prove/spina-chiosco-studio.mjs prove/uscite/spina-dopo snodo foro
```

Per il confronto WebGL eseguire sui rispettivi server `PORTA=5420 CHROME=/percorso/chrome STILE=0 LIVELLO=ultra node prove/spina-chiosco-studio.mjs prove/uscite/spina-gl`. Le altre varianti hanno `STILE=3` e `STILE=4`. La prova nel gioco con l'oste è `PORTA=5420 CHROME=/percorso/chrome node prove/mani.mjs prove/uscite/oste spilla,spilla2`. Sul Pixel restano da verificare la presa effettiva in movimento, i riflessi dell'inox e il caricamento all'ingresso del bar.
