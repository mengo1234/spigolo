# Il contatto degli sci con la neve

Sulla pista gli sciatori proiettavano l'ombra del sole. In luce diffusa la striscia sotto le lamine era invece affidata al solo effetto a schermo dei profili alta e ultra, con poco spessore da campionare. La carta dei contatti del paesaggio descrive oggetti fissi.

Ho riusato la proiezione delle zampe di animali-tracce.js. In src/contatto-sci.js un rettangolo per soletta attenua la luce sulla neve, orientato sull'asse reale che risulta dalla posa e accorciato in pendenza. Nel passaggio di dettaglio il centro e l'angolo seguono la dissolvenza delle maglie. L'asse della sagoma si ricava da due sezioni della stessa geometria animata. Il corpo vicino fornisce già le matrici delle istanze. La forza diminuisce con la distanza, con il distacco dal fondo e sui profili con occlusione ambientale. Si annulla in salto, in caduta, sul ponte di valle e dove il piano non segue il terreno.

In src/effetti.js registro i piedi del giocatore o la tavola. In src/scie.js registro una volta gli altri sciatori già visibili e in src/spruzzi.js raccolgo gli appoggi dopo le pose, svuotando il gruppo anche passando a mezzo o impianto. Nessun intervento sulle pose, sui materiali dei vestiti o sul controllo del corpo. Una chiamata di disegno se il gruppo è visibile, due triangoli per asse, 68 posti riservati in tutto, al massimo 32 altri sciatori. L'ultimo contatto sparisce a 22,2 m in leggera e 44 m in ultra.

## Prove

- `node prove/contatto-sci.mjs` passa su quattro qualità, due attrezzi, sgancio, passaggio al mezzo, salto, terreno mancante, ponte e strapiombo. Su 10 pose e 120 passaggi intermedi rimane una sola proiezione per asse. Lo scarto fra i centri dei due modelli arriva a 127 mm, raccordato durante il passaggio.
- `node prove/appoggi-pista.mjs` passa su 4.688 appoggi. Scarti massimi di 0 mm in verticale e 1,343 mm di lato tra scarpone e attacco.
- `node prove/gesti-pista.mjs` passa, inclusi salti, tavola e stati esclusivi.
- `PORTA=5420 CHROME=/percorso/chrome node prove/contatto-sci-studio.mjs prove/uscite/contatto-sci.jpg` confronta la stessa scena senza e con il nuovo gruppo. Riprende sci, tavola a luce ridotta e sagoma.

La copertura riguarda lo sciatore e gli altri sciatori di pista. Rimangono fuori le comparse a piedi e il maestro separato delle lezioni. Sui tratti molto irregolari si preferisce perdere gradualmente il contatto. Da verificare sul Pixel il costo in pista affollata e la stabilità durante un avvicinamento in controluce.
