# Tuffo dall'alto

Chiesto da Fabio: «quando volo dall'alto, tipo da un precipizio, andare giù di testa come in GTA».

- **Quando parte:** 1,2 secondi in aria, 12 metri sotto e più di un secondo alla neve. Lungo una parete ripida la neve resta a 5-9 metri anche se si precipita: lì basta cadere già a 14 m/s (dieci metri di caduta). Un salto grande vero (2,7 secondi, 9 metri sopra la neve) non lo fa partire. Sulla mappa ci sono circa 1.600 cigli da cui si vola oltre 2,4 secondi.
- **Comandi:** la levetta di sempre, cioè tastiera, pad e telefono. Avanti va di testa, indietro si apre e frena, di lato si piega e si sposta. Finché dura non si fanno trick.
- **Velocità limite:** 34 m/s a pancia, 62 di testa, 25 aperto. I numeri sono in `TUFFO`, in cima a `src/tuffo.js`.
- **Arrivo:** a 0,9 secondi dalla neve le gambe tornano sotto, se non si è di testa. Poi valgono le regole di caduta di sempre. Di testa si cade sempre e forte; la neve fonda toglie poco.
- **Tavola:** si mette di traverso, così il petto guarda in giù. Braccia, spalle e testa seguono.
- **Camera:** dietro e sopra, più lontana e più larga con la velocità. **Vento:** è quello della discesa, con la velocità della caduta.

## Per la vela (chat aereo)

Campi che restano fermi in `d.tuffo`: `stato` ('pancia', 'testa', 'aperto', 'piedi'), `manca` (secondi alla neve), `velocita` (m/s verso il basso), `assetto` (gradi: 0 in piedi, -90 a pancia, -180 a testa in giù).
`d.tuffo` è `null` quando non si è in tuffo. Aprendo la vela basta mettere `d.mezzo`: il tuffo si chiude da solo.

Prove: `node prove/tuffo.mjs` (velocità, passaggi, atterraggio, sci e tavola, 30 e 60 fotogrammi). `node prove/tuffo-tela.mjs file.png sci tutto` disegna la striscia senza browser in meno di un minuto. In partita: `prove/spigolo-tuffo-volo.mjs`, sui Mac.

## Visto in partita (Mac, giro 52610229362)

- Ciglio vero verso le rocce: pancia, testa in giù e arrivo di testa fra i massi, con la caduta «scorpione». Ciglio vero verso la neve fonda: pancia, testa in giù, braccia aperte che frenano, piedi sotto e arrivo in piedi dentro la conca. Salto grande normale (1,7 s d'aria): il tuffo non parte. Tavola di testa: bene.
- La luce verde del maestro («bene») si accendeva addosso a chi precipitava: ora durante il tuffo resta spenta, come nelle cadute.
- La luce del maestro ora si spegne appena si lascia terra. Di testa il corpo sta più al centro e ogni tanto fa un gesto ampio e lento.
- A terra contro un masso (`vediChiCade`): se la pietra copre la persona, la camera le gira attorno fin dove si vede, e torna dietro quando riparte. Vale per tutte le cadute.
- Le strisce sono in `prove/uscite/tuffo/fogli`.

### 30 dicembre, la camera attorno al masso
Vista in partita due volte: la camera girava, ma si fermava appena spuntava il casco, e il corpo restava in parte dietro il masso. Ora da ogni posto conta quante parti del corpo si vedono (testa, bacino, fianchi, gambe) e va dove se ne vedono di più. Da rivedere nella partita unica con corpi e giacca.

### 30 dicembre, partita sul PC (Ultra, 1280×800)
- Caduta alle rocce: la persona si vede intera da 0,1 a 2,1 secondi e si rialza. Questa volta però non è finita contro il masso, quindi il giro della camera non si è visto in partita.
- Il caso del masso è coperto da `prove/tuffo.mjs`: 648 posizioni di massi (uno o due, di ogni misura e da ogni lato, in piano e in pendio), sempre almeno tre parti del corpo su cinque in vista.
- Millisecondi: senza tuffo mediana 51,7 e 90% 61,9; col tuffo 55,2 e 71,7. Il processore non sale (21,6 e 20,2). Il PC era carico: la differenza è indicativa.
