# Il blocco girando la camera di colpo (2 gennaio 2027)

Ramo `claude/fluido-giro-camera`, base `main-yrl1j3` (4e1d6973b).

## La causa

Girando la camera di 180 gradi a piedi sulla pista il primo fotogramma durava 8-12 secondi sul Mac di prova. Non sono i carabinieri, né le forme (5 MB), né le immagini (1 MB), né le ombre. Sono 30-39 programmi della scheda grafica già «pronti» ma mai usati: la scheda li finisce davvero al primo disegno, circa un quarto di secondo l'uno, e li pretendeva tutti insieme. Cronometrati uno a uno in locale: 17,6 secondi su 18,7 (`DETTAGLIO=1 node prove/giro-camera.mjs`).

## Cosa cambia

- `src/guardia.js`, `assaggia`: ogni programma nuovo si usa una volta prima che serva, con tre vertici di un oggetto finto che c'è solo per quel disegno. Prima i vicini e le cose grandi.
- Dietro al sipario se ne fanno quanti ne regge la scheda (misura da sola quanto le costa uno) e si aspettano i vicini, al massimo 10 secondi, 3 sui telefoni, contati da quando la scheda ha finito il resto.
- Mentre si gioca: uno ogni tanto, con riposo proporzionato al costo. Se compare lo stesso qualcosa di mai usato, ne entrano da 2 a 12 per fotogramma secondo la scheda; gli altri arrivano nei fotogrammi dopo. Chi gioca si disegna sempre.
- `src/scena.js`, `disegna`: due righe che la chiamano.

Stesse forme, stesse immagini, stessi programmi: cambia solo quando si usano la prima volta.

## Misure

Mac con scheda vera (`prove/fluido-nuvola.txt`, qualità media, 960 × 540, sipario vero). Ultimo giro 53298695254, quattro prove per versione:

| | prima | adesso |
| --- | --- | --- |
| primo fotogramma dopo il giro | 7,7 - 9,4 s | 0,5 - 0,7 s |
| fotogramma più lungo | 7,7 - 9,4 s | 1,3 - 3,7 s |
| finché torna regolare | 9 - 11 s | 4 - 8 s |
| durata del sipario | 17 - 22 s | 20 - 23 s |

Il lavoro non sparisce: si divide. In nessuna delle prove, prima o dopo, la scheda è caduta: la caduta vista dalla regia qui non si è ripetuta.

Prove: `prove/guardia-assaggi.mjs` (a tavolino), `prove/giro-camera.mjs` (nel gioco).

## Non visto e difetti

- Resta uno scatto solo di 1,3-3,7 secondi sul Mac di prova: è il programma completo della gente, quando la gente entra in campo. Non passa dalla guardia, perché nasce in `persone.js` (`intera`): per assaggiarlo dietro al sipario serve il padrone «Gente».
- Il tetto di 10 secondi lascia fuori qualche vicino sulle schede più lente (56-78 in lista, molti doppi).
- Il PC con la 890M e un Mac di casa: il Mac di prova è una macchina virtuale, lentissima coi programmi nuovi.
- Su una scheda così lenta, girandosi di colpo, qualcosa di lontano o arrivato dopo può comparire qualche fotogramma dopo il resto.

Online, unito a main-yrl1j3 (giro 53298704767): costruzione, protetti-urti, bambini-salvi, guardia (assaggi, chiave, stadio, tiene), una-copia, avvio-iphone, gente-compila su Windows: verdi.
