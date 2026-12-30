# La gente ferma: il corpo vero al posto del pupazzo

**L'elenco vero** (com'era prima di questo ramo)

| Categoria | File | Quanti | Figura di prima | Si vede da |
|---|---|---|---|---|
| Chi guida e chi siede accanto, auto in marcia | `auto.js`, `traffico.js` | fino a 6 pupazzi | pupazzo di folla.js, niente mani sul volante | 22 m; oltre, vetri scuri |
| Auto rubata | `guida-auto.js` | 1–5 | corpo vero | sempre |
| Motoslitte del soccorso e gatti | `autisti.js` | 4 al massimo | pupazzo | 110 m |
| Autista dell'autobus e dello spazzaneve | `strade-vive.js` | 1 per mezzo | corpo vero | sempre |
| Cabinovie, chi aspetta coi suoi sci | `stazioni.js` | 4–5 per stazione | pupazzo cucito in una maglia, immobile | sempre |
| Cima delle seggiovie, chi si sistema | `stazioni.js` | 2 per stazione | come sopra | sempre |
| Pubblico al traguardo | `scenografia.js` | 26 | pupazzo, tutti lo stesso movimento | 260 m |
| Festa in mezzo alla pista (impresa) | `scenografia.js`, `imprese.js` | qualche decina | pupazzo, tutti lo stesso movimento | tutta la pista |
| Soccorso a piedi, chi aiuta, chi è a terra | `soccorsi-pista.js`, `corpi-pista.js` | 2–6 | corpo vero da vicino, passa da corpi-pista | come chi scia |
| Osti, venditori, terrazze | `festa.js` | – | corpo vero | come le feste |
| Pilota dell'aereo | `aereo-forme.js` | 1 | forma fusa con l'aereo | dai vetri |
| Code, seggiole, cabine, addetti | altri file | – | dell'agente media distanza | – |

**Fatto**
- `mani-comandi.js`: la presa su volante e manopole, tarata misurando la mano cucita contro il tubo.
- `gente-ferma.js`: la posa seduta. Chi è alto sta più giù e più sdraiato, chi ha le braccia corte porta avanti il sedile. `Conducenti` è una rosa fissa di 12 persone (Ultra; 8, 6, 4 sotto) prestate alle auto vicine: la memoria non cresce col traffico. L'auto ricorda chi aveva a bordo e, se la rubi, ci trovi la stessa persona seduta allo stesso modo.
- `cinture.js`: un nastro solo per tutti, steso sul petto vero.
- `abiti-lavoro.js`: soccorritore, gattista, carabiniere al volante.
- `autisti.js` riscritto sul corpo vero; restano i nomi che usano `peso.js` e `slitte-lama.js`.
- Stazioni, pubblico delle gare e festa in pista: li fa l'agente della media distanza (`gente-impianti.js`, `fermi` e `platea`), col corpo di chi scia. La mia versione (`gente-scena.js`, corpi di persone.js con gesti di tifo e di ballo) è tolta, per non avere due sistemi sulle stesse persone: sta nella storia, commit 632a1857.
- Pagina di studio: `prove/ferma-studio.mjs`. Prova Node: `prove/gente-ferma.mjs`.

**Prove**
- `prove/gente-ferma.mjs`: 744 controlli (8 auto × 12 persone × 3 sterzate, passeggeri, motoslitta, gatto, 24 cinture), limite 8% di punti dentro il tubo anche coi guanti.
- Studio sui Mac: `prove/spigolo-gente-ferma.mjs` (`giro-mac.sh gente-ferma dopo`), un minuto e mezzo. La figura vecchia si rifà con `SOLO_DOPO=`.

**Trovato guardando le foto, e corretto**
- L'attacco alto della cintura stava alla larghezza della portiera, fino a 27 cm fuori dal montante: le carrozzerie si stringono in alto. Ora c'è la misura per modello (`MONTANTE`).
- Il nastro spariva sotto la giacca: la maglia da vicino sta 5–150 mm più in fuori di quella leggera, e col braccio avanti la spalla si alza. Ora si misura sulla maglia che si vede e sulla persona già seduta (1–3 ms, una volta per persona).
- Le braccia di chi sta in auto partivano dalla posa del quadro prima e la spalla sommava il suo giro: la stessa persona cambiava posa da una prova all'altra. Ora ripartono dal riposo (`vesti` in `guida-auto.js`, vale anche per il furto).
- Il braccio del passeggero della compatta usciva fino a 9 mm dalla portiera: sta 1,5 cm più verso il centro.
- Soccorritore a mani nude e senza casco: ora casco, guanti e manica che entra nel guanto. Guanti anche al gattista.
- Un giro chiuso di importazioni (`stazioni.js` → gente) fermava l'avvio: mai far importare la gente a un file caricato prima di lei.

**Restano**
- Chi guida la compatta ha indice e medio staccati dalle altre dita sulla corona.
- Il filo della radio del gatto tocca l'orecchio di chi guida (`cabina-gatto.js`).
- A luci tutte spente orecchie, mani e bordo del casco danno ancora un filo di rosso, e i caschi si vedono: è la luce comune, non di questo ramo.
- Nel gatto i capelli dell'autista arrivano a filo del soffitto; da vicino sembrano tagliati piatti. Non misurato.
- Il nastro scuro sulla giacca scura dei carabinieri si distingue appena.
- Viso di chi guida ancora acceso di rosso col sole dal finestrino.
- Le foto a luci diverse sono di prima degli ultimi ritocchi a mani, spalle e cintura.
- Il pilota dell'aereo è ancora fuso nel modello.
- Non visto in partita, millisecondi non misurati.
