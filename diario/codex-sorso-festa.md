# La presa dei bicchieri alla festa

`src/gesto-sorso.js` usa le stesse misure dei vetri seduti anche per i clienti in piedi. Il pollice si apre sull'ansa, il vino si regge per lo stelo e la cannuccia del bombardino raggiunge la bocca prima della tazza. Ho avvicinato quest'ultima di 6 mm al palmo anche da seduti. Chi saluta, balla o sta a braccetto conserva il movimento originale di gambe, busto e braccia mentre le dita si chiudono sulla presa del suo bicchiere.

Nel brindisi il punto di contatto segue la fase .135 del ciclo di 9,6 secondi di `Festa.regia`. I quattro boccali arrivano in quadrato, quindi ogni coppia adiacente si tocca. La velocità delle ginocchia si smorza durante il sorso perché il bordo resti sulle labbra. Rimangono il battito, i cori, gli schizzi e la quantità di bevanda del gioco.

A persone: in `src/persone.js` il gesto in piedi entra in `muovi` dopo il copione ordinario e prima delle labbra della voce. `posaCose` applica la correzione a quel vetro. Il cambio è isolato dalla presa degli sci. Nessuna modifica alle forme del ramo cose-sfuse. I copioni verificati in `terrazza.js` e `festa.js` assegnano cibo e posate soltanto ai commensali seduti. Per loro resta il gesto dedicato di `gesto-tavola.js`.

## Verifiche

`node prove/sorso-festa.mjs` esegue le due versioni del gesto a 20, 30 e 60 Hz con quattro tipi di bicchiere per entrambe le mani. Usa i triangoli di vetro e le matrici che il gioco invia alla scheda grafica. `node prove/gesto-sorso.mjs` controlla i seduti.

| Misura | Prima | Dopo |
|---|---:|---:|
| Distanza massima fra la maglia della mano e l'ansa o il vetro nel fotogramma di controllo | 14 mm | 0,71 mm |
| Peggior distanza minima dalle labbra in 19 secondi | 168 mm | 1,20 mm |
| Peggior scarto fra gli orli durante il brindisi, a partire dalla fase .135 | 155 mm | 0,54 mm |
| Velocità massima del centro del bicchiere | 0,74 m/s | 0,64 m/s |

Mentre cala il livello della bevanda il bordo o la cannuccia arriva entro 8,5 mm dal punto del labbro in tutte le pose. Il polso arriva a 66° con il bicchiere piccolo, durante il brindisi rimane sotto i 48°. Il test del brindisi usa i raggi nominali dei bicchieri e la distanza fra i centri dei bordi. Le faccette del vetro, la schiuma e lo spessore dei guanti possono lasciare scarti visivi di qualche millimetro. La presa della mano sul manico viene controllata nel primo campione dopo il riscaldamento, il contatto con le labbra e l'inclinazione durante tutto il ciclo.

## Riprese

```sh
PORTA=5420 L=830 A=680 CHROME=/percorso/chrome node prove/persone-studio.mjs prove/sorso-festa.studio prove/uscite/sorso-festa-dopo.jpg 3
```

Stesso copione su entrambe le revisioni. La prima fila mostra il brindisi, la seconda il bombardino e la terza il vino con la sinistra. Sul Pixel provare i passaggi tra brindisi e sorso, il saluto di chi offre da bere e l'aggancio durante un calo di frequenza.
