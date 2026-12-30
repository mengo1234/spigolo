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

## 30 dicembre, pomeriggio: visti in partita, ombre e berretti
- **Lastre chiare e scure sulla fronte**: era il filtro delle ombre (`src/luce.js`). Fa quattro letture con posti e pesi legati; i posti venivano allargati col raggio (1,3 in Ultra) e i pesi no, così a ogni punto della carta (2,7 cm) l'ombra saltava, fino al 37%. Ora il raggio non si usa. Commit 751a5344. Ipotesi scartate: carta dello studio troppo grossa, Mac che non sfumano (misurati: sfumano).
- **Testa liscia al posto del berretto** (Toni, Fumagalli): quando la lana comincia a oscillare cambia programma, e la guardia non disegnava il berretto finché non era pronto. Ora si prepara in disparte e si cambia dopo (`src/inerzia-lana.js`). Commit 0348c913.
- Memoria misurata in partita sul Mac (0784568d): i dodici aggiungono 169 MB di foto e 73 di forme; prima erano 268 e 86. Il conto di 120 MB era troppo basso.
- `prove/spigolo-volti-vivi.mjs`, parte `posti`: le foto nere erano della prova, copiava la tela dopo un'attesa.
- Restano: gradini nell'ombra del cappello di Sepp, denti un po' troppi quando parlano contenti in ombra, macchia verde-azzurra nei capelli di Volpe. Chrome normale su Windows: prima foto nera, causa da trovare.
- Paesaggio prima e dopo 751a5344 sul Mac (10 foto, bosco e Kalcheralm): i bordi delle ombre sulla neve erano a righe, ora sono puliti; nient'altro di diverso.
- Windows: sul ramo della consegna Sepp e Loris si disegnano interi col compilatore di Windows (GitHub, senza scheda vera).
- Bordo di Sepp: lo studio aveva uno scarto delle ombre di 1,2 cm contro i 4,4 del gioco e lo esagerava; ora è uguale. In partita da 45 cm non si vede; il sole alto in piena fronte non è stato visto.
