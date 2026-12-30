# Neve in discesa: dove vanno i millisecondi (30 dicembre)

Meta: discesa con gente in Ultra 1920×1080 entro 33 ms, Alta entro 22, immagine uguale. Tutti i numeri sono coppie alternate sulla 890M, con il gioco fermo nel posto (`prove/fluido45.mjs` con `NUOVE=neve45.js`).

## Quanto vale la neve
Togliendola del tutto: 18,5 ms a Saxner, 19,3 alla Rinner, 12,1 nella pista lunga. I triangoli sono circa 120 mila e pesano poco: costa il programma dei punti.

## Ghiaccio: fatto
Le crepe, le bolle e i graffi del ghiaccio si calcolavano in ogni punto della neve. Una lettura `texture2D` o un `fwidth` dentro un «se» ha bisogno dei punti vicini, e Direct3D allora esegue il «se» dappertutto. Ora le pendenze si prendono fuori e dentro si legge con `textureGrad` (`src/lastra-disegno.js`).

| Posto | In meno, ms della scheda | Metà delle coppie sta fra |
|---|---|---|
| Saxner | 5,2 | 2,6 e 5,8 |
| Rinner, veloce | 5,0 | 4,1 e 6,3 |

- Immagine, studio sulla 890M: neve battuta e fresca, zero punti diversi. Sul ghiaccio, anche di striscio col sole basso, da 3 a 10 punti su due milioni cambiano di più di 3 toni, al massimo 16.
- Immagine, in partita e in moto: quattro scatti, differenza pari a quella fra due foto uguali. In quegli scatti non c'era ghiaccio vicino: il ghiaccio l'ho visto solo nello studio.
- Difetto trovato dallo studio e corretto: `uScarto` esiste solo dove c'è la curva dei toni. Nelle fotografie per gli specchi la neve non si sarebbe compilata.
- Guardia: `prove/neve-ghiaccio.mjs`.

## Provato e scartato
- **Neve dopo case e persone:** 2-5 ms in più. Il pendio copre più cose di quante lo coprano, e disegnarlo presto conviene.
- **Tasselli dal più vicino al più lontano:** −0,2 e +0,4 ms, dentro il rumore.

- **Roccia, gobbe, dossi, sassi, bosco del materiale:** tolti uno per uno nello studio, nessuno arriva a 2 ms (i più grossi circa 1,2). La neve a tutto schermo costa circa 7 ms, e toglierne quasi tutto ne risparmia 3,3 ma si vede. Il materiale è chiuso.

## La scheda che si stacca durante le misure
Successo due volte alla Rinner. La memoria della scheda era ferma (3,7 GB circa) e non cresceva con le leve: non sembra memoria piena. La seconda volta la pagina è rimasta bloccata circa 97 secondi e poi Chrome ha chiuso il processo grafico. Quale programma stesse cuocendo non si sa: la spia non lo segnava ancora. Nel giro dopo non è ricapitato.
Difetto del banco, corretto: le leve disegnavano senza la guardia accesa, e un programma mai visto si cuoceva a metà disegno. `prove/scheda-spia.mjs` ora segna memoria, ms, programmi nati e chi li chiede.
Aperto: in partita, dopo uno spostamento, dieci programmi piccoli delle ombre nascono ancora a metà disegno. Lo guarda chi tiene `guardia.js`. `prove/spigolo-programmi.mjs` conta sui Mac quelli nati in dieci minuti di gioco.

## Per chi misura
Un materiale nuovo ha un numero più alto, e three.js a parità d'ordine lo disegna per ultimo: ogni variante si portava dietro 2-5 ms finti. Ora la leva mette la neve allo stesso posto, e la copia identica (`gemella`) dà −0,2 e +0,4 ms. Provarla sempre insieme alle altre.
`node prove/neve-materiale.mjs` mostra il materiale vero su un pendio finto, senza aprire il gioco.
