# Urti: alberi con neve vera, oggetti che si piegano e si spezzano, colpi a persone, animali e mezzi

**Iscrivere un oggetto:** una riga in `SCHEDE` (`src/urti-conti.js`): `nome: { massa, soglie: [piega, stacca, rompe] in joule, materia, pezzi }`, e dove lo si posa `Object.assign(scorta.ostacolo(x, z, r), { e: esemplare })`. Il resto (molla, volo, rottura, suono, neve, ritorno quando sei lontano) viene da solo.

- A oggetti: ho preso in mano `src/alberi.js` (cuscini di neve, corteccia, alberelli, moncone) e gli agganci in `bordi.js`, `porte-gara.js`, `barriere.js`, `cartelli.js`, `arredo-pista.js`, `scorta.js`, `sostanze.js`. Sono partito dai tuoi modelli: le forme non sono cambiate.
- `src/urti-conti.js`: i conti puri (energia, spinta, corpo rigido, molla). Prova: `node prove/urti.mjs`.
- `src/urti.js`: `mondo.urti`. `sciatore(d, x0, z0)` decide contro che cosa si è andati; `persona`, `animale`, `slitta`, `barriera`, `scoppio` per gli altri; `suChi` è quello che sente chi scia (sbilancia, gira, lancia nel verso della spinta).
- `src/schegge.js`: i pezzi che volano, forme pronte in anticipo; quanti insieme lo dice `MISURE`, per livello di qualità.
- `src/neve-rami.js`: `mondo.boschi.carico`. Ogni albero vicino ricorda la neve su tre altezze e quattro spicchi. `colpo(albero, joule, dx, dz, v)` per il tronco, `sfiora` per i rami, `scuoti(x, y, z, raggio, joule)` per tutto quello che c'è attorno: spari, granate, palle di neve e valanga passano di qui.
- Si spezza anche nel disegno: `pianoI` ha quattro numeri, gli ultimi due sono dove e come (`e.taglio`, `e.modo`).
- Bambini, scuola di sci e maestri si possono travolgere con gli sci (chiesto da chi gioca il 26/12): ruzzolano col loro peso e si rialzano sempre, senza ferite (`ruzzola`). `protetto` resta per armi, granate, sangue e panico.
- Le gare contano le coordinate delle porte, non il palo: una porta sradicata resta valida.
- Beccare le cose è facile di proposito: `PRESA` e `LARGO` in `src/urti-conti.js` dicono quanto si è larghi.
- `boschi.carico`, `corpi` e `mosse` vuoti = nessun conto; lo scuotimento nello shader si accende solo se c'è stata una botta da poco (`uBotte`).

**Prove:** `node prove/gara-pali.mjs` (una gara vera prendendo in pieno i pali: tutte le porte contano), `node prove/urti.mjs` (conti), `PORTA=… node prove/colpi.mjs cartella [cose]` (filma i colpi a 10, 30 e 60 km/h, un foglio per cosa), `PORTE=riferimento,ramo node prove/peso-bosco.mjs` (quanto pesano gli alberi vicini, col cronometro della scheda grafica: è la misura buona; `confronto.mjs` balla di 10-20 ms quando il computer è occupato), `node prove/barriere.mjs`.

**Quanto pesa (26/12, 1280x800, computer occupato):** con gli abeti addosso il bosco costa 5-6 ms in più di prima ad `alta` e 4-7 a `media`. La prima versione ne costava 11-19: ora gli aghi trasparenti si scartano prima dei conti della neve, i livelli nascosti escono subito dallo shader, si disegna dal più vicino. Se serve altro, il pezzo da togliere è `ricchi` in `alberi.js`.
