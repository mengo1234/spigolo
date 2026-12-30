# Visi di donne adulte e anziani (ramo claude/spigolo-visi-donne)

- **Dieci teste intere** fatte come i dodici (GNM, `strumenti/volti-nuovi/teste_adulti.py`): donne Alma 28, Dora 22, Fatima 33, Berta 46, Hana 30, Zola 26; anziani Rosa 74, Agnes 68, Alois 77, Bruno 70. Poi `forme_adulti.py` le impacca in `public/gente/teste/gente-adulti.*` e `campo-adulti.*`. `comune.bin` non si rifà mai.
- **Che cosa ha funzionato**: dare al modello misure assolute in millimetri (mandibola, collo, naso) e non spostamenti. Con gli spostamenti venivano tutte pesanti e uguali.
- **In gioco**: `src/visi-donne.js` sceglie una testa, piccoli tratti suoi e qualche zona presa da una testa di età vicina. Chi ha una testa sola ha tratti più marcati.
- **Collo scollato**: `conCollo` in `src/visi-adulti.js` posa il fondo del collo della testa sulla pelle del busto. Prima faceva un anello largo ai lati e davanti il busto lo bucava a chiazze. Costo 40-80 ms in Node, a pezzetti.
- **Bocca**: quanto ogni testa stacca le labbra è in `STACCA`; se si rifà una testa va rimisurato con `prove/visi-adulti-conti.mjs`.
- **Prova secca**: con D3D11 il primo viso non si compila in tre minuti; con `ANGOLO=gl` sì (circa 100 s in tutto).
- **Accesi in gioco**: `VISI_DONNE_PRIMA` in `src/scelta-chioma.js`; `globalThis.DONNE_NUOVE = 0` prima del caricamento rimette i visi di prima.
- **Da lontano (oltre 4,4 m) serve `pari.bin`**: lega il viso cucito alla testa vera. Se si aggiunge o si rifà una testa va rigenerato con `node strumenti/volti-nuovi/pari.mjs`. Se manca un nome il viso cade sulla forma generica senza dare errore: l'unico segno è `visi-passanti-conti` rossa.
- **Collo nella maglia**: `colloEntra` vale per tutti gli adulti senza busto. Ristretto a donne e anziani, agli uomini giovani la nuca resta sopra l'orlo (`collo-anziane` rossa).
- **Capelli grigi**: `R.grigi` dà una tinta per ciocca; le tinte grigie hanno alfa 1 nelle caselle 2 e 3, è il segno che lo shader legge.
- **Occhiali e maschere**: `misuraCapo` conta solo 4 mm in più per le donne. Ancorarla alla cima della testa alzava le maschere di 12-18 mm.
- **Quanto sono diversi**: `prove/visi-lontani.mjs`. La coppia più simile fra i personaggi è 1,85; il passante più vicino a un personaggio è 2,86.
- **Difetti noti**: ciocche dure davanti all'orecchio, un po' di vuoto ai lati di alcuni maglioni, una banda appena viola su naso e guance in ombra.
