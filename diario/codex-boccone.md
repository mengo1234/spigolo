# Il boccone sulla forchetta

Sulle terrazze i due canederli del piatto ora hanno una crosta irregolare con speck e prezzemolo. Durante il taglio il boccone esce dall'incavo del canederlo a destra del commensale. Si appoggia sulla curva dei quattro rebbi, sale con la forchetta e passa alle labbra prima che la mano si ritiri. La forchetta torna vuota sul piatto mentre la persona mastica.

A persone: in `src/gesto-tavola.js` espongo la fase già calcolata per le braccia. In `src/persone.js` aggancio il gesto dopo la correzione della presa. In `src/persone-cose.js` inserisco il pezzo nel sistema a istanze e mantengo posizione e raggio dei due canederli sul piatto. Non ho cambiato lo scheletro, i tempi di recitazione, i pasti di chi gioca, i prezzi o le interazioni.

Il modulo nuovo `src/boccone-tavola.js` usa il materiale opaco del servizio e riprende la tavolozza del canederlo di `src/cibi.js`. L'incavo è rivolto verso la mano destra. La trasformazione usa direttamente gli assi della forchetta. Il passaggio alle labbra usa la posizione dell'osso Labbro a posa risolta. Si usa una matrice temporanea condivisa senza allocazioni per posa. Il pezzo da 194 triangoli compare entro 9 m, in un'unica maglia a istanze per tutti i commensali. Il piatto richiede 904 triangoli. Uscendo, scappando o spegnendo il gruppo il pezzo segue la visibilità e il riuso degli accessori della persona.

## Verifiche

`node prove/boccone.mjs` usa otto corpi e i tavoli largo e da birra. Ruota il gruppo e lo porta a quota 2012,7 m. Cambia livello di dettaglio della posata più volte durante il gesto. Legge le matrici dalle istanze visibili. Controlla anche l'uscita di scena, il rientro, il riuso della vasca e i triangoli degeneri. La colonna del labbro riporta la peggiore distanza di contatto fra il centro del pezzo e il labbro nei sedici casi per frequenza.

| Pose al secondo | Campioni visibili | Scarto massimo sui rebbi in salita | Distanza al labbro | Velocità massima |
|---:|---:|---:|---:|---:|
| 12 | 828 | 0,108 mm | 8,57 mm | 0,703 m/s |
| 20 | 1 388 | 0,116 mm | 8,12 mm | 0,708 m/s |
| 60 | 4 160 | 0,121 mm | 7,44 mm | 0,712 m/s |

Sono passate anche le prove Node `gesto-tavola`, `cose-misure`, `gesto-sorso` e `gesto-vassoio`. Nel controllo software delle geometrie si distingue il vuoto nel canederlo quando i rebbi salgono. Le camere aggiunte a `prove/gesti-npc.mjs` seguono la fase esatta del gesto incluso il piccolo ritardo variabile. Si possono usare anche sul ramo di partenza.

```sh
PORTA=5420 L=1200 A=800 node prove/gesti-npc.mjs prove/uscite/boccone mangia boccone rebbi
```

Per una ripresa continua aggiungere `FOTOGRAMMI=12` all'ambiente del comando. `rebbi` inquadra il distacco dal piatto, `boccone` segue l'arrivo alle labbra. Il piatto resta una portata ripetibile, con un incavo fisso dal quale il taglio successivo solleva un altro pezzetto. La porzione intera non si esaurisce. Restano da verificare sul Pixel reale i riflessi dei rebbi sulla neve e la leggibilità del pezzo quando si cambia livello di dettaglio.
