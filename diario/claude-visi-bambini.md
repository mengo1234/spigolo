# Visi di bambini e ragazzi
- **30 dicembre, prima tappa (47be812a):** età vere da 4 a 15 anni, pelle senza trucco, berretto calzato bene nello studio.
- **30 dicembre, teste vere:** voto 5 di Fabio ai visi della gente. Le facce fatte coi ritocchi non ci sono più: sedici persone intere ringiovanite alla loro età, mischiate a zone col motore dei passanti, con la pelle dei dodici. Sei (tea, kofi, mei, leo, alma, nico) ci sono anche come teste intere, coi loro capelli e la loro pelle.
- **Conti senza browser:** 100 su 100 con proporzioni giuste, bordi fra le zone a posto; la coppia più simile su cento è a 0,96 mm fra i maschi e 0,74 fra le femmine, la prova ne chiede 1 (resta rossa per questo).
- **Errore da non ripetere:** `node_modules` è di tutti: vite con la cache in comune rifà la lista delle librerie ogni volta (più di 40 secondi) e si mangia la prova secca. Serve una `cacheDir` propria.

## 30 dicembre, notte: giro finale
- Casco: le teste vere hanno il cranio più alto e in cima al casco usciva una macchia di 2-4 mm. Ai bambini di pista la testa ora porta `lana: 'casco'` e il cranio rientra: almeno 5 mm sotto il guscio, visto in foto.
- Età e statura stanno in `src/anni-bambini.js`, che non importa niente: prima le importazioni facevano un giro.
- Resta: i due visi più simili distano meno di 1 mm (`visi-mischiati-conti` rossa per bambino e bambina).

## 30 dicembre: più bambini e più diversi
- Proporzioni dell'età più forti fino a nove anni: mandibola più stretta, naso più in dentro e all'insù. Collo, braccia e spalle più sottili (`deforma`, solo chi è bambino).
- Tratti più ampi e «piccolo» che varia da uno all'altro: `visi-mischiati-conti` verde per bambino e bambina, soglia di 1 mm non toccata.
- Sei umori: contento, ride, curioso, infreddolito, concentrato, serio. `a.riposo` ora accetta anche `riso`, `apri`, `tonda`, `ira`.
- Fronte: ciocche corte più su, e nell'ombra ne conta una su tre (solo bambini, solo davanti).
- Casco: trecce, code e capelli lunghi delle bambine escono da sotto; i lunghi passano dietro i cuscini. Chi li ha non porta il cappuccio della giacca.
- Le spalle fino a nove anni stanno al minimo vero, 18,4% della statura: più strette (15,8%) `figure-misure` le boccia. Quella prova resta rossa per 115 teste di adulti, uguali anche prima di queste modifiche.
- Ritocchi dopo il voto: il colletto dei piccoli si stringe sul collo (`stringiColletto`), i capelli tirati nascono fitti e sfalsati sulla fronte (vale per code, trecce e raccolti di tutte), sotto la maschera i bambini non hanno i peli delle sopracciglia, che bucavano la lente; tornano se il casco vola via.
- `bambino#4` (6 anni) aveva la fronte corrugata: la testa `b_jonas` ha un solco da adulto fra le sopracciglia. Ora pesa meno della metà e tiene i suoi occhi; sotto i dieci anni niente menti di `b_ida`, `b_finn`, `b_pablo`; i piccoli infreddoliti o concentrati aggrottano poco o niente.
- Sorrisi dei bambini a circa metà: gli angoli salgono e la bocca non si allarga. `a.sorrisi` (solo bambini) mette un tetto anche quando ridono in gioco. Labbra più piccole nei piccoli.
- `spiana` in `visi-cuce.js`: il bordo del lobo correva sulla mandibola come una lama; nei bambini la pelle lì si distende. Il viso cucito da lontano non cambia.
