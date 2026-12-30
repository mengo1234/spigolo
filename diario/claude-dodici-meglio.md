# I dodici ancora meglio (ramo claude/spigolo-dodici-meglio)

## 30 dicembre: la luce della scena
I visi avevano una luce loro (neve sommata, orecchie e bordo rosso accesi anche al buio). Ora ricevono solo quella di `src/luce.js`; gli effetti del sole passano da `gSole` (`src/luce-pelle.js`). Commit 0b3ebd0c per i dodici, 596e68b8 per la gente.
Guancia rispetto alla palla grigia, in ombra piena: Loris da 1,64 a 0,97, Thea da 1,87 a 1,08, Toni da 1,57 a 0,93. Visto nello studio Linux, non in partita. Al chiuso senza la luce del mondo aperto (Scuola, Stubn) i visi escono un po' più scuri di prima.

## 30 dicembre: memoria
Foto della pelle compresse BC7 da un operaio (`src/bc7.js`, `src/pellicole.js`), mosse del viso in due trame uguali per tutti (`src/mosse-comuni.js`). Conto di `prove/testa-nuova-memoria.mjs`: una testa da 67 a 26 MB, le dodici da 383 a 120 MB. È un conto, non una misura sulla scheda. Se la scheda non legge il BC7 si torna alle foto intere.

## 30 dicembre: forma e pelle
- Tratti di Rudi, Loris, Milo e Kassian spostati in millimetri: `src/tratti-dodici.js`.
- Pelle di ognuno (freddo, pori, macchie, lucido, orecchie, orlo umido): `src/pelle-dodici.js`, usabile anche dalla biblioteca di teste.
- Berretti di Thea e Milo: tipo `morbido`, la lana cade sulla nuca.
- Colletti: la stretta era una misura sola per tutta l'altezza, per questo si aprivano a imbuto. Ora ogni altezza segue il collo che ha dietro.

## 30 dicembre, mattina: seconda tornata dopo il voto della regia
- Tratti anche per Volpe, Cardamone, Fumagalli, Sepp e Toni; colli più stretti con muscoli e pomo d'Adamo; colletti delle giacche appoggiati alla gola.
- Loris e Fumagalli avevano perso tre quarti delle sopracciglia: la regola che non pianta peli dentro la bocca (`src/barbe-forme.js`) arrivava fino alla fronte quando le labbra sono piene. Prova nuova: `prove/sopracciglia-conti.mjs`.
- Fumagalli aveva la tempia calva e dipinta: le stanghette degli occhiali contavano come bordo del cappello (`src/corpo-attore.js`).
- Con «contento» entrava la mossa della risata coi denti scoperti: ora i denti si vedono solo ridendo, e la fronte in pena si spegne nel sorriso.
- L'orecchio di Greta non buca più il paraorecchie. Pupille più nere.
- Il programma svelto della gente (RIPIEGO) usa la stessa pelle di quello vero e non chiama più una variabile che lì non esiste. Non ancora compilato su una scheda.
- Memoria «prima» misurata in partita sul Mac (a76a7879): i dodici aggiungono 268 MB di foto e 86 di forme. «Dopo»: 120 MB, solo calcolati.
- Rossa già su main: `sguardo-gente` (tirolese 19).

## Difetti trovati in file di altri
- `src/volti.js`, testa vecchia: il riflesso dell'occhio è sommato come luce propria (`totalEmissiveRadiance`). Segue in parte l'ambiente ma non l'ombra.
