# Polsini, mani e maniche al rifugio

A persone: in `src/persone-guardaroba.js` distinguo le maniche delle giacche, dei piumini e dei maglioni abbinati ai calzoni di festa. In `src/persone-corpo.js` si preparano gli inserti una sola volta e si adattano i pesi del tessuto prima del disegno. Nessun cambiamento alle mani, alle prese sulle stoviglie, alla pista o allo scheletro.

`src/maniche-festa.js` aggiunge un risvolto elastico sotto l'apertura della giacca, più largo sui guanti e all'interno del piumino intermedio. Il bordo ha spessore, piega verso la pelle ed è cucito con le coste e le impunture già presenti in `tute-tessuto.js`. La linguetta originale resta sulla manica. I pesi ora seguono l'avambraccio e il polso, senza trascinare la manica col pollice o la spalla. Nessuna nuova chiamata di disegno. In totale 512 triangoli in più per persona al primo livello, 108 al secondo e zero agli altri due.

## Misure e immagini

`node prove/maniche-festa.mjs` controlla ogni braccio su giacca, guanti, maglione e piumino, a sei istanti per ciascuna azione di brindisi e ballo. Si può usare il medesimo file con `--misura` sulla revisione precedente. Il massimo trascinamento dovuto a ossa estranee negli ultimi 10,3 cm di manica passa da 2,29, 4,12, 43,07 e 143,98 mm a zero sui quattro livelli. Il rapporto massimo fra lato deformato e lato di riposo scende da 2,53 a 1,61 al primo livello e da 4,42 a 1,26 all'ultimo. La prova trova il contatto geometrico dell'inserto sia con la mano o il guanto sia con la manica in 192 pose su 192. Sono superate anche le prove Node `ghette-festa`, `sorso-festa` e `appoggi-ballo`.

In `prove/fogli/codex-maniche-cpu.jpg` le prime due colonne sono il prima, le ultime due il dopo. Dall'alto, sciatore, maestro, montanaro e piumino. Lo studio CPU isola la forma e il movimento delle ossa senza texture e pieghe fini dello shader. Le mani sono nella presa di brindisi, a bicchiere nascosto.

Per rivedere la scena completa in WebGL, inclusi i boccali, eseguire sui due server in successione

```sh
PORTA=5420 L=610 A=480 node prove/persone-studio.mjs prove/maniche-festa.studio prove/uscite/maniche.jpg 3
```

Resta la verifica visiva della luce sulle coste, della rotazione del polso e del passaggio fra il secondo e il terzo livello sul Pixel.
