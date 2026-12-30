# Visi di donne adulte e anziani (ramo claude/spigolo-visi-donne)

- **Dieci teste intere** fatte come i dodici (GNM, `strumenti/volti-nuovi/teste_adulti.py`): donne Alma 28, Dora 22, Fatima 33, Berta 46, Hana 30, Zola 26; anziani Rosa 74, Agnes 68, Alois 77, Bruno 70. Poi `forme_adulti.py` le impacca in `public/gente/teste/gente-adulti.*` e `campo-adulti.*`. `comune.bin` non si rifà mai.
- **Che cosa ha funzionato**: dare al modello misure assolute in millimetri (mandibola, collo, naso) e non spostamenti. Con gli spostamenti venivano tutte pesanti e uguali.
- **In gioco**: `src/visi-donne.js` sceglie una testa, piccoli tratti suoi e qualche zona presa da una testa di età vicina. Chi ha una testa sola ha tratti più marcati.
- **Collo scollato**: `conCollo` in `src/visi-adulti.js` posa il fondo del collo della testa sulla pelle del busto. Prima faceva un anello largo ai lati e davanti il busto lo bucava a chiazze. Costo 40-80 ms in Node, a pezzetti.
- **Bocca**: quanto ogni testa stacca le labbra è in `STACCA`; se si rifà una testa va rimisurato con `prove/visi-adulti-conti.mjs`.
- **Prova secca**: con D3D11 il primo viso non si compila in tre minuti; con `ANGOLO=gl` sì (circa 100 s in tutto).
- `VISI_DONNE_PRIMA` in `src/scelta-chioma.js` qui è `false`: con `true` i visi nuovi non si vedono.
