# Il viso di Bomba (30 dicembre 2026)

- `src/viso-bomba.js`: testa come quelle dei dodici sul corpo dello sciatore. Baffi pieni su una barba di quattro giorni, capelli scuri mossi tirati indietro, attaccatura irregolare, segno chiaro degli occhiali, cicatrice piccola sul sopracciglio.
- Forma, pelle e capelli si rifanno con `strumenti/volti-nuovi` (`bomba.json`, `pelle_bomba.py`, `fai_bomba.py`).
- La testa vecchia resta finché la nuova non è pronta sulla scheda; se non si scarica resta quella. Sul telefono non si carica.
- Il colletto della giacca era tagliato sul mento vecchio ed entrava nella bocca: ora si abbassa da solo sotto la mandibola.
- Lo scaldacollo è un tubo di maglia con due forme, su e giù. I copricapi del gioco si infilano sopra il casco: un berretto senza casco non esiste.
- Il sorriso è pieno, con guance e occhi; solo l'ironia resta da una parte.
- Prove: `prove/viso-bomba-conti.mjs` (Node), `prove/viso-bomba.mjs` (studio), `prove/viso-bomba-partita.mjs` (gioco vero, ms, cambio della testa, rifugio).
- Scaldacollo su che si allungava in partita (la «trave»): l'osso della testa va usato fra `bindMatrixInverse` e `bindMatrix`. In studio non si vedeva perché Bomba stava all'origine: ora sta altrove. La prova che misura ogni pezzo addosso è `prove/pezzi-bomba.mjs` (Node) e `prove/pezzi-in-partita.mjs` (gioco).

## Chi scia più leggero
- `src/tu-leggero.js`: ogni pezzo grande riceve elenchi di triangoli più corti sugli stessi vertici; a ogni quadro si usa il più corto che sbaglia meno di mezzo punto dello schermo. Da vicino resta quello pieno. I conti li fa `tu-leggero.worker.js`.
- Nel conto entrano anche sci che si flettono, scaldacollo che scende e stoffa che segue le ossa. Prove: `prove/pieghe-leggere.mjs`, `prove/peso-bomba.mjs`.
- `scena.js` ha fine riga misti: chi lo riscrive con uno script deve lavorare sui byte, altrimenti l'unione con main va in conflitto su tutto il file.

- Stoffa, zaino e attacchi cambiano più lontano (`VESTITO`): a 3 m sparivano una piega della manica e un pezzo della coda della piastra. Etichette e scritte a filo restano ferme (`fermi`). La prova `prove/spigolo-sciatore-leggero.mjs` non conta lo sfarfallio della rete dello zaino, ma solo se la stessa maglia spostata di mezzo punto cambia già altrettanto.

## Ultimi ritocchi al viso
- Denti: un arco solo (`arcata`); in fondo l'arcata gira e i denti del giudizio non ci sono più (`fondo`). Le normali dei denti si ricalcolano a parte: quelle vere stanno in due byte e si azzeravano.
- three non guarda `material.envMapIntensity` quando il cielo viene dalla scena: il riflesso sugli occhi si abbassa nello shader.
- Sorriso: la palpebra tiene metà della discesa. Barba: `fine` in `barbe-forme.js` accorcia e assottiglia i peli verso il bordo della guancia; le altre barbe non cambiano.
- Di spalle e lontano niente occhi, bocca e barba; col casco solo le ciocche sotto l'orlo (`quanto`, prova `prove/viso-bomba-dietro.mjs`).
- `monete.js`: le schegge dello scoppio svaniscono sotto gli 80 cm dall'obiettivo.
- Peli morbidi (`morbidi` in `viso-bomba.js`): nastro largo almeno due punti, trasparente quanto il pelo è sottile. Per la barba il numero è 12 (con 4,2 veniva chiara). L'orlo va chiuso fra 0 e 1 prima di `pow`: appena sotto zero uscivano pixel neri.
- `coda` in `seminaCigli` assottiglia la fine del sopracciglio; `sporge: 99` lascia i baffi di Bomba come votati, senza il fermo sul labbro dei dodici.
