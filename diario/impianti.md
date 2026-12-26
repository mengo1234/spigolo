# Impianti

Giro del 26 dicembre: stazioni, cabinovia, seggiovie, piloni, biglietteria e tutto quello che ci sta attorno.
Riferimenti guardati (mai copiati): Street View al Malga Calice e in paese, il giro a 360° ufficiale (panorami 31–40, 93, 106, 159).

## Che cosa è cambiato

- **La materia delle stazioni** (`src/materia.js`, `src/spigoli.js`). Chi ha guardato le foto ha detto «sembrano ancora poly»: le forme c'erano, le superfici no. Ogni pezzo ora sa quanto dista dai suoi bordi vivi: lo spigolo si apre nella luce come uno smusso vero e si consuma a morsi, senza un triangolo in più. Rifatti vernice (graffi, aloni di guanti), zinco (scaglie da un centimetro al posto delle chiazze), roccia, asfalto. Negli angoli chiusi si ferma lo sporco. I vetri piegano appena il cielo riflesso.
- **Stazione a valle** (`src/facciata-valle.js`). Dietro le vetrine del noleggio c'è una stanza con sci, scarponi e caschi. La sala di sopra si attraversa con lo sguardo. Il torrente ha massi spaccati con la loro neve, acqua scura in mezzo e ghiaccio a riva.
- **Biglietteria** (`src/biglietteria.js`, `src/quadri-biglietteria.js`). Gli sportelli hanno l'ufficio dietro, coi bigliettai. Alle pareti le regole FIS, la mappa vera delle piste e la tabella degli impianti. La neve non copre più banconi e scale mobili.
- **Varchi** (`src/varchi-skipass.js`): pannelli a cornice arrotondata, faccia incassata, fascia di gomma, segno della tessera.
- **Cabine, seggiole, morse** (`src/veicoli.js`, `src/pezzi-seggiola.js`) e **piloni** (`src/pezzi-pilone.js`): passerelle a grigliato, materassi, pulegge con la gola, neve al piede.
- **Garitte**: banco inclinato, schermi, armadio elettrico, sedia; porte a telaio con cerniere e maniglia. Rinneralm ha i pannelli staccati di tre centimetri. Il casotto a valle non sta più nel corridoio della gente (`prove/meccanica.mjs`: 89 persone dentro prima, 0 ora).
- **Meccanica** (`src/meccanica.js`): ruote e gomme a venti lati, vernice scheggiata a gruppi, gabbia del motore a rete con cerniere e lucchetto.
- **Ponte della cabinovia**: il greto e il torrente della mappa, largo 20 metri, passavano sopra le assi e dentro le casse. Il terreno è spianato (`src/aperto.js`, una riga) e il nastro d'acqua e i massi della mappa si fermano dove comincia il torrente modellato (`inStazione` in `src/acqua.js`, usata da `src/massi.js`).
- **Il banco di prova** (`prove/stazioni-studio.mjs`) aveva una luce piatta e nessun cielo da riflettere, e usava i pezzi della qualità bassa: le foto erano più brutte del gioco. Ora ha un cielo e usa la qualità chiesta.

## Conti

- Risalite brevi: `prove/salite.mjs`, rifatta per intero nel browser sul codice finale: 14 risalite, da 10,5 a 14,5 secondi, senza stacchi in cima.
- Limiti ritoccati nelle prove: Malga Calice da 91.000 a 99.500 triangoli (+9%), varchi (cabinovia in alta da 9.800 a 11.600, seggiovie circa +22%, solo da vicino), garitta Rinneralm. La stazione a valle intera resta sotto i suoi 145.000.
- Perché i limiti sono cambiati. Malga Calice: garitta arredata, porte a telaio e ruote a venti lati invece di sedici. Varchi, riga 130: la misura era lo spessore fra tubo e faccia del pannello; ora il pannello è incassato in una cornice, la faccia sta a 0,026 (cabinovia) e 0,0175 (seggiovie) e la prova controlla in più che la cornice sporga di 9 mm.
- `prove/code-impianti.mjs`: code identiche a prima, 0–4 persone per il 99% del tempo; la più lunga è all'Enzian, 24 persone per 38 secondi.
- `prove/costi.mjs`, prima e dopo: picco di triangoli 6,92 → 6,95 milioni, chiamate 221 → 233 in media, `muoviImpianti` 1,83 → 1,68 ms. La media dei triangoli sale da 1,72 a 2,20 milioni, ma su dieci campioni con la gente che si muove. A inquadratura fissa in ultra: ponte +8%, imbarco −9%, Calice +5%, varchi Enzian +12%.
- Misurato solo con un disegnatore software: il costo dei pixel del nuovo smusso sul telefono non è verificato.

## Che cosa resta debole

- Le gomme delle rulliere di stazione hanno venti lati: sotto il metro e mezzo il cerchione si vede ancora sfaccettato. La stazione a valle è a 144.914 triangoli su 145.000.
- I massi del torrente lontani dal ponte hanno il cappello di neve a facce larghe, se ci si arriva addosso.
- I varchi dell'Enzian superano di due punti il +10% di triangoli concesso da vicino.
- Monte di Wasserfalleralm, Saxner, Blosegg e Calice: hanno preso materia nuova e garitte, ma nessuna forma propria in questo giro. I voti restano quelli di prima.
- Le funi e i morsetti non sono cambiati nei movimenti.
- All'Enzian la fila può ancora arrivare a 24 persone.

## Per gli altri

A sessione principale: le maglie a istanze sono `imp.vicini` (fusto e materasso dei piloni), `imp.piedi` (neve al piede), `imp.teste` (testa in su e in giù), `imp.lontani`, `imp.morse`, `imp.numeri`, `imp.veicoli` (cabina: ferro, guscio, vetro, nero, targa; seggiola: telaio, sedili), `imp.ante`, `imp.vetroMio`, `imp.barra`, `imp.cupole` (vetro, bordo), `imp.leggeri`, `imp.gente`. Un'istanza è un pilone o un veicolo, quindi si può far cedere da sola. Le stazioni sono gruppi normali in `imp.stazioni`, con i pezzi fusi per materiale.
I piloni caduti di `src/crolli.js` restano com'erano: ho solo unito il ramo, senza toccare quella parte di `impianti.js`. In `src/materia.js` convivono lo sporco negli angoli e le bruciature.
A terreno: `acqua.js` e `massi.js` saltano il rettangolo davanti alla stazione a valle.
A rifugi: a Malga Calice d'inverno, su Street View, la terrazza ha un capanno di assi scure con neve spessa a gobbe sul tetto, una tenda tipi e panche arancioni da birreria. La sala della Waldhütte ha pannelli grigi, una fascia vetrata e un portone a rullo. `src/spigoli.js` funziona su qualunque pezzo senza indice: con `bordi(g, tipo)` e il materiale di `materia.js` gli spigoli dei rifugi avrebbero lo stesso smusso.
A feste: `strumenti/censimento-3d.mjs` si ferma su «Voto senza modello après/botte»; succede anche su `unione-ripresa` senza il mio ramo.
A segnaletica: `src/cartelli.js` esporta in più `stampeStazione(altezza, piste, impianti)`, usata dai quadri della biglietteria.
A paese: `src/quartiere.js` chiama `montaQuadri` dopo `montaScale`.
A tavola: in `src/tavola-posa.js` la z della tavola in cabina passa da 0,325 a 0,304, altrimenti entrava nel sedile.

Fogli: `prove/fogli/impianti-gioco.jpg`, `impianti-valle.jpg`, `impianti-seggiovie.jpg`, `impianti-veicoli.jpg`.
