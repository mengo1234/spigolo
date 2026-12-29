# La neve sugli attrezzi

Sci, attacchi, scarponi, bastoncini, tavola: si sporcano per una causa e si puliscono per una causa, ogni piede per conto suo. **Studio, non ancora votata né su main.**

- `src/neve-attrezzi.js`: i conti. Otto zone per piede; sale con curva, fresca, derapata, caduta, nevicata, passi; se ne va con vento, vibrazioni, colpi, scatto dell'attacco, caldo. Preso = c'è ancora + caduto + sciolto.
- `src/neve-attrezzi-glsl.js`: la stessa quantità dentro il materiale comune, zona per zona. `uPezzoN` 0 = come prima (vetrina, cavalletti, sci lasciati).
- `src/neve-manto.js`: lo spessore vero sul dorso, solo per chi gioca.
- `src/neve-cadute.js`: quello che si stacca diventa grumi (`zolle.js`) e farina (`spruzzi.js`).
- `src/neve-attrezzi-gente.js`: la gente vicina, un materiale a testa, nessun disegno in più.
- Prove Node: `prove/neve-attrezzi.mjs`, `prove/neve-manto.mjs`. Studio: `prove/spigolo-neve-attrezzi.mjs`.
- `src/stacco.js`: rimettendo gli sci, chi ha neve pigiata sotto la suola la gratta tre volte sul puntale (0,8 s a piede, solo se serve), poi l’attacco scatta. Prova `prove/neve-gratta.mjs`. Il movimento è ancora da vedere in partita.
- **Visto nello studio** (non in partita): pulito, dieci curve, fresca, caduta, un minuto di corsa, rifugio, crosta, tavola, gente, striscia del pezzo che si stacca. Trovati e corretti guardando: fresca uguale dappertutto (ora a lingue, coi fianchi dritti e la plastica liscia più scoperti); mucchietto dietro il puntale sempre alto uguale (ora cala con la neve); manto a gradino in punta; crosta che non si vedeva perché l'acqua portava via tutto (ora inzuppa e gela).
- La neve nelle conche dietro puntale e talloniera è pressata: dopo un minuto di corsa ne resta un sesto, la toglie lo scatto dell'attacco, la grattata o il caldo.
- Costo, PC di Fabio, primo piano 1280×720 da 1 m con gli sci pieni: disegno 9,8 → 10,2 e 11,8 → 12,9 ms in due misure (PC condiviso, la misura balla); manto 0,13–0,22 ms a rifacimento, un piede per volta e solo quando la neve cambia; conti 2–4 µs a persona.
- Da vedere in partita dopo il voto: la grattata prima di agganciare, i grumi per terra sulla neve vera.
- A chi ha fatto `volo-corpo.js`: `prove/attacco-tavola.mjs` si ferma in `tavola-posa.js:51` (`this.volo` non c'è quando la prova costruisce la posa da sola).
- Grattata: ora parte anche riprendendo gli sci lasciati sulla neve (`sgancio.js`, `attacco.js`), non solo per ovovia e rifugi. La neve sotto la suola resta finché l'attacco non scatta.
- Portata su main col sì di Fabio. **In partita finora si è vista solo la partenza** (sci puliti, nessun errore); discesa, passi e riaggancio nel gioco vero sono nel giro Mac 52608893958, ancora in coda alla consegna. Da guardare lì: scarpone a contatto col puntale mentre gratta (abbassato dopo l'ultima foto).
- Giro Mac 52608893958 (visto in partita): discesa regge, 60 fps segnati, neve sottile ai bordi dopo 9 s di pista battuta; si scende, la suola si sporca davvero (0,40–0,45). **Trovato lì:** la grattata non partiva, perché al primo fotogramma del riaggancio l'attacco «scattava» prima del segnale e la suola si puliva (0,70 → 0,06). Corretto in `inStacco`; `neve-gratta.mjs` ora passa da lì. Nello studio lo scarpone è più vicino al puntale.
- Grattata rifatta su nota della regia (7,5 → 8): suola appoggiata allo spigolo del puntale, due passate e mezza da 12 cm in 1,2 s, punta che si alza con la caviglia, peso su gamba ferma e bastoncino; la neve pressata cede in cinque pezzi invece che in uno. Con due piedi sporchi il riaggancio dura 2,4 s in più (prima 1,6). Nel giro 52618907180 una gamba stirata: sospetto la prova (`corri` non aggiorna il corpo), ora misurata.
