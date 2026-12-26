# Codex · Animali

## Mammiferi

Il confronto usa i nove quadrupedi del gioco, con gli stessi file in `public/animali`. Lavoro sul ramo `codex/animali-3d`.

A oggetti: in `src/animali-disegno.js`, `src/animali-corpo.js` e `src/animali-specie.js` ho mantenuto la scultura, le ossa, la simulazione delle zampe e il labbro del ringhio. Le correzioni usano gli stessi pesi, l'atlante, i livelli di dettaglio e la coda già predisposta. Regole del branco, soglie di fuga, tracce, reazioni ai colpi e versi restano invariati.

- `src/animali-dettagli.js` corregge i pesi del cranio dopo il lavoro di `animali-musi.js`. Prima del ritocco gli occhi e la pelle prendevano rotazioni diverse nell'ululato. I bordi delle palpebre seguono il bulbo. Il tartufo ha narici incavate, solco centrale e due ali in rilievo. Il lupo ha due archi gengivali attorno ai 18 denti esistenti. Ho radicato le vibrisse, aperto il pelo delle guance dei canidi e rifinito la cheratina, gli speroni anteriori e il pelo tra le dita.
- `src/animali-disegno.js` trasmette la chiusura degli occhi nella frazione dell'indice di istanza. Di notte la pupilla si dilata e il riflesso si concentra al centro da vicino. Geometria nuova calcolata una volta al caricamento, solo nella pelle LOD0. Aggiunti 2.156 triangoli nel lupo, 1.292 nel cane e nella volpe, 1.152 negli altri sei. Nessuna chiamata di disegno, texture o istanza aggiuntiva. I gusci di pelo e le maglie a distanza mantengono lo stesso numero di triangoli.
- `src/animali-corpo.js` integra la fase del respiro anche quando la fatica varia. L'ululato orienta il muso e apre le fauci. Scatti delle orecchie e battiti delle palpebre partono dal tempo individuale. L'appoggio in velocità è limitato dalla portata delle zampe, con compressione anticipata prima del contatto. In `src/animali-specie.js` tre valori di `codaCorsa` regolano il sollevamento per lupo, cane e volpe.

### Prove ripetibili

`node prove/animali-contatto.mjs` usa il caricatore locale di `prove/animali-officina.mjs`. Un eventuale argomento aggiuntivo indica il percorso della copia precedente. La prova misura i vertici della pelle con le quattro influenze ossee, verifica indici, normali, matrici, palpebre, sezione della bocca e rig delle istanze. Le radici dei 18 denti intersecano ciascuna la gengiva che segue lo stesso osso.

Risultati in rettilineo, dopo un secondo di assestamento e due secondi di misura. La tabella mostra il massimo distacco positivo in millimetri, arrotondato, a 60 Hz sulla superficie piana durante l'appoggio in corsa.

| Specie | Prima | Dopo |
| --- | ---: | ---: |
| Lupo | 152 | 0 |
| Cervo | 233 | 0 |
| Capriolo | 160 | 0 |
| Camoscio | 174 | 0 |
| Stambecco | 104 | 0 |
| Volpe | 70 | 0 |
| Cane | 93 | 0 |
| Lepre | 15 | 0 |
| Marmotta | 1 | 0 |

Al trotto il residuo più alto è 6 mm nel cervo. In corsa a 30 Hz arriva a 8 mm nella lepre. Al passo su pendenza longitudinale del 32% con lieve traverso il piede entra nella superficie di 1–4 mm. Da verificare in gioco su neve profonda, sterzate brusche e transizioni verso una corsa zoppa.

### Riprese

Per gli studi ripetibili senza Chrome occorrono Node e ImageMagick con il comando `convert`. La cartella indicata dopo lo script deve contenere il sorgente precedente e le sue dipendenze.

```sh
FOGLI=prove/fogli node prove/animali-ritratti.mjs ../Spigolo-codex-prima
```

I tre confronti in `prove/fogli/codex-animali-{lupo,corsa,musi}.jpg` usano proiezione ortografica e illuminazione semplificata. Il disegno CPU omette i gusci e le ciocche per mostrare bene la pelle. Gli altri fotogrammi, inclusi quelli di appoggio, restano in `prove/uscite/animali-ritratti`.

Con Vite attivo sulla porta 5420 e Chrome disponibile, eseguire una ripresa alla volta. In `prove/animali-foto.mjs` ho aggiunto le viste `ululato` e `fuga` del lupo.

```sh
PORTA=5420 node prove/animali-foto.mjs prove/uscite/ululato.jpg lupo ululato
PORTA=5420 node prove/animali-foto.mjs prove/uscite/ringhio.jpg lupo ringhio
PORTA=5420 node prove/animali-foto.mjs prove/uscite/fuga.jpg lupo fuga
PORTA=5420 node prove/animali-foto.mjs prove/uscite/musi.jpg volpe,cervo,stambecco testa
```

Su Pixel 10 Pro XL restano da misurare il primo caricamento delle specie e la fluidità nel branco di notte. Controllare soprattutto il riflesso della pupilla durante il battito, la densità del pelo sulle guance e le transizioni di dettaglio tra due animali che si scambiano il primo piano.

## Aquila e gracchio

Ho mantenuto i modelli, gli atlanti e le traiettorie del gioco. In `src/animali-piume.js` ho separato le penne e le due metà del becco tramite le superfici dei modelli di `strumenti/animali_uccelli.py`. Ho arrotondato le remiganti e le timoniere e raccordato i pesi di quelle adiacenti al gomito. Sul cranio ho aggiunto cera, narici, due file di penne sulle guance e l'arcata dell'aquila. `src/animali-dettagli.js` e `src/animali-disegno.js` riusano il battito delle palpebre e i materiali già impiegati per i mammiferi.

In `src/animali-volo.js` il gracchio piega busto, collo e mandibola durante la beccata. Le dita restano appoggiate e in volo si ripiegano con il tarso. Il raccordo delle due versioni dell'ala segue l'apertura del polso e del gomito, anche se la simulazione chiede di chiudere le ali in un fotogramma. Le penne della coda si accostano in discesa e si allargano in frenata.

Le aggiunte al primo livello di dettaglio sono 2.208 triangoli per l'aquila e 1.536 per il gracchio. I livelli successivi mantengono lo stesso numero di triangoli. La costruzione avviene una volta al caricamento della specie, senza modelli, mappe, materiali o chiamate di disegno in più.

### Controlli ripetibili

`prove/animali-ali.mjs` e `prove/animali-ritratti.mjs` usano il caricatore locale in `prove/animali-officina.mjs` anche per le ali. Confronti in `prove/fogli/codex-animali-ali.jpg` e `prove/fogli/codex-animali-piume.jpg`. Le immagini su CPU mostrano le superfici senza i gusci, a parità di fotocamera e stato iniziale.

```sh
node prove/animali-ali.mjs ../Spigolo-codex-prima
ALI=1 FOGLI=prove/fogli SOLO=aquila,gracchio,beccata,volo,picchiata node prove/animali-ritratti.mjs ../Spigolo-codex-prima
PORTA=5420 node prove/animali-foto.mjs prove/uscite/piume.jpg aquila,gracchio piume
```

| Misura sul modello in mm | Prima | Dopo |
| --- | ---: | ---: |
| Gracchio, minimo tra becco e suolo | 12,55 | 0,33 |
| Gracchio, slittamento durante la beccata | 21,15 | 0 |
| Gracchio, massima variazione di apertura per fotogramma a 60 Hz | 695,92 | 117,14 |
| Aquila, stessa prova di apertura e chiusura | 1.904,48 | 309,13 |
| Aquila, larghezza coda in discesa | 321,59 | 291,71 |
| Aquila, larghezza coda in frenata | 321,59 | 424,32 |

Ho ripetuto i controlli di contatto dei mammiferi. La beccata è misurata sul piano orizzontale, alla scala nominale. Le punte degli artigli del gracchio entrano nella neve di 3,6 mm come prima. Sul telefono verificare soprattutto la chiusura delle ali di uno stormo che si posa in pendenza e la fluidità iniziale vicino ai tavoli del rifugio.

## Seconda passata sulle forme e verifica delle ombre

A oggetti: `src/animali.js` affida la sua regola di contatto al metodo condiviso `Ombre.animale` in `src/animali-tracce.js`. Anche `prove/animali.html` ora usa la proiezione della partita sotto ventre e zampe, comprensiva di inclinazione del suolo, distanza e fase di appoggio. Le ombre direzionali delle prime due maglie restano attive. Il gracchio proietta il contatto quando è posato, in scala con il corpo.

- `src/animali-profili.js` ricostruisce le dodici sezioni delle orecchie dai vertici dei modelli, raccorda la base al cranio e dà rilievo a orlo e pieghe della cartilagine. Ho allargato le guance e la gorgiera dei canidi, con ciuffi rivolti all'indietro, e modellato il profilo sotto la gola del cervo e dello stambecco. I piedi hanno un rivestimento in corno diviso in due per gli ungulati e quattro cuscinetti sotto le dita degli altri mammiferi.
- `src/animali-dettagli.js` integra i nuovi dettagli. `src/animali-disegno.js` conserva la peluria dentro l'orecchio e dosa la luce nella conca. In `prove/animali-contatto.mjs` ho verificato nuovamente tutti gli appoggi, le normali, la proiezione delle cinque ombre sul piano inclinato e la loro esclusione a distanza. In `prove/animali-ritratti.mjs` ho aggiunto viste dedicate. Vedi `prove/fogli/codex-animali-profili.jpg` e i confronti dei mammiferi rigenerati dalla stessa versione iniziale.
- Rispetto alla versione di partenza il costo complessivo della pelle più vicina è aumentato di 4.332 triangoli nel lupo, 3.468 nella volpe e nel cane, 3.872 in ciascun ungulato e 2.592 nella lepre e nella marmotta. Sono i valori finali, comprendono la prima passata. Tutte le undici specie insieme aggiungono 898.374 byte di attributi e indici CPU, condivisi tra gli esemplari. Le maglie a distanza e i gusci mantengono lo stesso numero di triangoli. In partita la regola di contatto conserva le stesse istanze di prima.
- Da verificare sul Pixel reale lo stacco tra il primo livello e il secondo, soprattutto con la testa di profilo e sulla linea del pelo sopra gli zoccoli. I fotogrammi su CPU escludono il pelo volumetrico. Gli scatti WebGL della pagina di studio mostrano anche il pelo e l'ombra di contatto.
