# La neve sugli attrezzi

Sci, attacchi, scarponi, bastoncini, tavola: si sporcano per una causa e si puliscono per una causa, ogni piede per conto suo. **Studio, non ancora votata né su main.**

- `src/neve-attrezzi.js`: i conti. Otto zone per piede; sale con curva, fresca, derapata, caduta, nevicata, passi; se ne va con vento, vibrazioni, colpi, scatto dell'attacco, caldo. Preso = c'è ancora + caduto + sciolto.
- `src/neve-attrezzi-glsl.js`: la stessa quantità dentro il materiale comune, zona per zona. `uPezzoN` 0 = come prima (vetrina, cavalletti, sci lasciati).
- `src/neve-manto.js`: lo spessore vero sul dorso, solo per chi gioca.
- `src/neve-cadute.js`: quello che si stacca diventa grumi (`zolle.js`) e farina (`spruzzi.js`).
- `src/neve-attrezzi-gente.js`: la gente vicina, un materiale a testa, nessun disegno in più.
- Prove Node: `prove/neve-attrezzi.mjs`, `prove/neve-manto.mjs`. Studio: `prove/spigolo-neve-attrezzi.mjs`.
- `src/stacco.js`: rimettendo gli sci, chi ha neve pigiata sotto la suola la gratta tre volte sul puntale (0,8 s a piede, solo se serve), poi l’attacco scatta. Prova `prove/neve-gratta.mjs`. Il movimento è ancora da vedere in partita.
