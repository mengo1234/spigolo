# Claude · oggetti di pista e attrezzatura

Ramo `claude/spigolo-oggetti`. Incarico in `diario/claude-incarichi/oggetti.md`.

## Censimento riparato, 28 dicembre 2026
`strumenti/censimento-3d.mjs` si fermava al primo di cinque voti che nessuna voce raccoglieva, aggiunti con i lavori su stazioni di sera, alberghi, massi dell'Edelweiss e piazzale del passo. I modelli ci sono: mancava la riga nel registro. Aggiunte le cinque voci con la fonte. Nessun voto cancellato o cambiato. Ora 1443 voci, 322 esaminate.

## La prova in partita
`prove/spigolo-oggetti.mjs prima|dopo [soggetto …]`: mondo, luce e passate del gioco, stesso seme e stesse camere, a 50 cm, 2 m, 10 m e alla distanza di gioco. Lascia foto, fogli e `misure.json` in `USCITE`. Le armi sono sospese in pista e non in mano; lo zaino è addosso al protagonista.

## Classifica dalle foto del giro 52406114589 (com'era prima)
Voti miei, provvisori: quello finale lo dà la regia. 9 = regge accanto a un grande gioco contemporaneo per console. Ordine: quanto si vede per quanto è brutto.

| Oggetto | Dove | Quanto si vede | Voto prima | Che cosa lo rende grezzo | Stato |
|---|---|---|---|---|---|
| Masso | fuoripista, bordo pista, torrenti | sempre | 5 | neve come un foglio, orlo a punta, becchi sottili | rifatto |
| Arco gonfiabile | partenza e arrivo di ogni gara | spesso | 5,5 | toppe quadrate, gomiti tagliati, teli lisci | rifatto |
| Materassi dell'arrivo | arrivo di ogni gara | spesso | 5,5 | scatole smussate | rifatto |
| Portale di traliccio | gare di discesa | a volte | mai fotografato | nodi compenetrati, materassi lisci | rifatto |
| Materasso del pilone | sotto ogni impianto | sempre | 6,5 | cinghie seghettate, cuciture a macchie nere | rifatto |
| Trampolino | snowpark e piste | spesso | 6 | solchi enormi e sfocati, ciglio a coltello, base poligonale | rifatto |
| Box e tubo | snowpark | a volte | 6,5 | pannelli di un solo colore | pannelli del box rifatti |
| Pedana delle Folate | piste | spesso | 6,5 | telaio a cassetta, bordo netto sulla neve | aperto |
| Tabellone dei tempi | arrivo | a volte | 7 | piedi semplici | ora su zavorre vere |
| Rete | bordi pista | sempre | 7,5 | neve a rombi pieni nelle celle | proposta qui sotto |
| Cubo, seggiola, affioramento | piste, impianti | sempre | 7,5 | da vicino poche variazioni | aperti |
| Zaino, armi | addosso, in mano | sempre | 8 | – | aperti |
| Panchina, cestino, rastrelliera, podio, porta | pista e rifugi | spesso | 7,5–8 | – | aperti |

## Che cosa è cambiato e quanto costa
Triangoli da vicino, prima e dopo. Nessuna chiamata di disegno, nessuna immagine da scaricare in più; le versioni di mezzo e lontane restano agli stessi scatti.

| Pezzo | Prima | Dopo | Lontano | Che cosa |
|---|---|---|---|---|
| Arco | 20.088 | 41.996 | 624 → 696 | pelle unica, gomiti a spicchi, cuciture, grinze, zavorre con cinghie, soffiante |
| Traliccio | 20.688 | 38.272 | uguale | nodi di tubo, materassi trapuntati, blocchi di calcestruzzo |
| Materasso del pilone | 13.956 | 21.566 | 732 → 978 | cinghie tese sopra le cuciture, doppio filo, fibbie a cricchetto, laccio, neve sull'orlo |
| Trampolino | 16.204 | 26.122 | 522 → 522 | pettine da 7 cm invece di 11, ciglio spalato e tondo, solchi di sci, vernice spruzzata, orlo che sfuma |
| Masso e affioramento | – | uguale | uguale | la coltre si alza davvero fino a 9 cm (nel materiale), orlo tondo, pietra bagnata sotto, becchi smussati |
| Pannelli del box | – | uguale | uguale | una stampa di 384 × 82 nella tela comune |

La scena d'arrivo intera è una maglia sola e deve restare sotto 65.536 vertici: ora 64.190 con l'arco, 63.863 col traliccio. **Il margine è finito**: altri dettagli all'arrivo vanno in una maglia a parte.
Scarto fra la rampa disegnata e quella della fisica dove si scia: 4,8 cm (prima 5,1).
La neve dei massi è più alta di qualche centimetro della forma usata per gli urti: chi ci sale affonda di tanto.

## Il visore delle forme
`strumenti/visore-forme.mjs` disegna un pezzo senza browser, in pochi secondi. Serve a controllare sagome, facce girate e compenetrazioni. Non mostra materiali né luce del gioco e non vale per i voti.

## Proposte per altri
`A chi tiene src/recinti.js:` in `maglia()` la neve nelle celle riempie il rombo intero e da vicino sembra una scacchiera (foto `rete_50cm`, giro 52406114589, in basso a sinistra). Farla crescere dai fili verso il centro, con un foro tondo e irregolare: dentro il blocco `cella`, al posto di `tappo*smoothstep(orlo*.2-.004,orlo*.2+.002,.03-foro)`:

    vec2 cc=(fract(q)-.5)*c; float buco=length(cc*vec2(1.,1.25))+.006*(nR(vTela.xy*140.)-.5), apre=c*(.10+.34*hR(cel+29.));
    tappo*smoothstep(apre-px.x,apre+px.x+.002,buco)

Non provata in partita.

## Giro 52410287220: i primi cinque visti in partita
152 foto, nessuna nera, nessun errore di pagina, 38 soggetti su 38. Codice a3a6e19a.
- **Arco**: regge a tutte le distanze; da 50 cm il bordo grigio al piede è un po' rigido.
- **Portale di traliccio**: regge; dove si toccano i due materassi si vede una striscia chiara.
- **Materassi dell'arrivo**: cuciture e imbottitura buone; le cinghie fra un blocco e l'altro restavano per aria. Corrette: ora partono da un cuscino e arrivano sull'altro.
- **Materasso del pilone**: cinghie e laccio buoni; mancava il doppio filo sulla cucitura accanto al laccio. Corretto.
- **Masso e affioramento**: lo spessore c'è, ma l'orlo era venuto a frange e aghi, peggio di prima. Causa: il disegno dell'orlo era letto dall'alto e si stirava sulle facce ripide, e la normale nasceva dalle differenze fra punti vicini. Rifatto leggendolo di fronte alla faccia e piegando la normale secondo la forma. Da rivedere.

Le correzioni sono provate solo con Node e col visore: il giro seguente le mostra in partita.

## Giro 52412302943: correzioni, trampolino e box visti in partita
152 foto, nessuna nera, nessun errore, 38 soggetti su 38. Codice f23cdafd. La prova coi riavvii ha retto.
- **Masso e affioramento**: orlo irregolare e pulito, frange sparite. Da 50 cm il bordo è un po' lanoso.
- **Pilone**: doppio filo su tutte le cuciture, cinghie tese. Regge.
- **Trampolino**: pettinatura fitta, solchi di sci, base che sfuma. Regge.
- **Box**: pannelli vissuti, reggono. Da 50 cm la scritta dello sponsor è a scalini: la stampa di `src/stampe-marche.js` è piccola.
- **Materassi dell'arrivo**: sul ripido i blocchi fanno gradino e le cinghie scendevano storte. Corretto dopo il giro: cinghie alla stessa quota vera sui due blocchi, testate dei cuscini chiuse. Controllato col visore su un pendio del 20 %, **non ancora in partita**.

Aperti: pedana delle Folate (il telaio è in `src/premi.js`), sedili lisci della seggiola (`sedile` in `src/veicoli.js`: servono cuciture e usura), bordo grigio dell'arco al piede, zaino, armi, cubo.

## Prova sul PC: materassi corretti, visti in partita
Codice d98c9684, solo `materassi`, 4 foto, nessun errore. Le cinghie uniscono i blocchi senza scendere storte e le testate sono chiuse.
Restano: un tirante dell'arco entra nel primo cuscino (`src/archi.js`: spostare il picchetto o il blocco); da 50 cm le punte di alcune cinghie affondano nel cuscino e sembrano tagliate di sbieco.

## Tirante dell'arrivo fuori dai materassi
Il picchetto di valle a destra stava sulla linea dei cuscini. All'arrivo ora sta a monte, a (mezzo + 2,35; 0,75): il tirante passa a 0,69 m dai materassi (misura in pianta). I materassi non si sono mossi, perché i loro ingombri per gli urti sono in `src/gare-aperte.js`. Vertici invariati (64.190). Visto in partita sul PC (codice db97ca15, 4 foto, nessun errore): il tirante non tocca più i cuscini.

## Oggetti rifiniti (29 dicembre)
Visto nello studio, non in partita: `node strumenti/turno-pc.mjs oggetti --minuti 5 -- node prove/oggetti-fini.mjs [materassi box seggiola aperta]`. 13 foto, nessun errore.
- **Cinghie dei materassi**: nastro col cricchetto e il capo che pende, non più listelli.
- **Materassi**: pieghe, cuciture e telo sporco.
- **Box**: scritta nitida a 50 cm, righe degli sci e viti.
- **Seggiola**: sedili a canali cuciti col cordolo nero, poggiapiedi di gomma coi denti.
- **Restano**: da 50 cm la trama consumata dei sedili è un po' a quadretti; la punta di qualche cinghia finisce tagliata netta sul telo.

## Gazebi del bar, uno per rifugio (29 dicembre, ramo claude/spigolo-cibi)

A rifugi, come chiesto: in `src/bancone.js` ho toccato quattro righe. L'arredo si sceglie dal nome del rifugio (`arredoDi` in `src/gazebi.js`) e non più a giro di cinque; le luci calde vengono da `chiarori()` di `src/chiosco.js`; il vapore si spegne dove non c'è il paiolo. Gli export di prima restano. `src/profili-bar.js`: solo i colori dei liquori.
Prove nuove: `prove/gazebi.mjs [arredo …]` (misure, viso dell'oste e posto del piatto liberi), `prove/gazebi-cede.mjs [arredo …]` (sta in piedi intero, cede senza pali), `prove/gazebi-studio.mjs [arredo …]` (foto e costo).

**Fumo (29 dicembre, notte):** otto volute al secondo più dense (0,76) al posto di undici, e nove punti di controllo per decidere quali non si vedono: `prove/fumo-nascosto.mjs` verde su dodici nubi. Il nuovo aspetto non è ancora visto in foto e il costo sul PC va rimisurato; la fumogena resta fuori dai cubi (peso 0).
**Rifiniture (29 dicembre, sera, ancora da vedere in foto):** quattordici baristi e quattordici abiti (`CHI` in `src/oste.js`, `ABITI` in `src/abito-oste.js`, stesso ordine degli arredi), clienti coi capelli sotto il berretto (`OSPITI`), un menù per lavagna (`DELLA_CASA` in `src/gazebi.js`; sotto la riga ci sono le voci vere di `src/dispensa.js`). Chi serve ha `abito: true`: il maglione sotto non si disegna più, da qualche metro spuntava dalla camicia. Le voci in cima alla lavagna per ora sono solo scritte, non si ordinano. Rosse anche su main: `capelli-vicini` (chiome oltre 62.000 triangoli) e `sguardo-gente` (occhio sinistro di `testa_tu`).

**Mollica del panino e abito di chi serve (30 dicembre, ramo claude/spigolo-mollica):** foto dai Mac nel giro 52776265423, foglio `prove/fogli/mollica-abito-3012.jpg`.
- Mollica (`src/cibi.js`): prima aveva macchie piatte color oliva. Ora la pasta è più chiara e i buchi sono piccoli, bruno caldo, con l'ombra sul bordo alto. Stesso disegno, 34 mila triangoli come prima.
- Abito (`claude/spigolo-abito-leggero`, già unito): dal cliente al banco l'oste passa da 81 a 39 mila triangoli e la fornaia da 240 a 63 mila; da qualche passo 11 e 21 mila. Accanto a quello intero non si vede differenza.
- Difetti: visto solo nello studio, non in partita; in controluce la mollica resta un po' ocra. Chi serve sta all'ombra del gazebo e il viso è scuro, uguale con l'abito intero. Nella prova l'oste ha i capelli bluastri in ombra. Da misurare sul PC: tempi della scheda col gazebo davanti.
