# Divise di servizio fuori pista

Ramo `codex/mondo-divise-servizio`, base `050e1d46`. Preflight prima del pezzo e alla consegna con fetch, main incluso, novita.sh fuori repository, PR, sovrapposizioni, CANTIERE, diario locale e rami recenti. I riferimenti a divisa.js rispetto a main includono lavoro già nella base. Nessun commit divergente trovato sul file. Unica scrittura di gioco in `src/divisa.js`, costruzione della superficie esterna del cinturone. Nessun intervento su attori, arma, animazioni, orli, mappe condivise o soglie.

## Censimento dal codice

| Personale | Vicino e intermedio | Sagome leggere |
| --- | --- | --- |
| Carabinieri a piedi, rondisti e agenti sugli sci | carabinieri.js seleziona i profili 5, 12, 23. corpo-vero.js costruisce divisa con giacca e calzoni a banda, guanti, scarponi, dotazione in cuoio. | Forme servizio 0, 2, 1 senza zaino con materiale DIVISA di figure-azione.js. Bande blu, rosse, casco bianco. Tre livelli a 0, 14, 55 m, senza geometria dotazione. |
| Alpini | gesti-pattuglia.js usa divisa(12) con tinte e distintivo diversi. Stessa geometria del cinturone. | Stesse forme, materiale uniforme dedicato. |
| Altri figuranti in divisa e soccorso | Percorso distinto di corpi-pista.js per le pose senza sci. La sola posa di soccorso non assegna il cinturone. | gente-pista.js può applicare inDivisa al materiale delle sagome. |
| Personale di sala e rifugi | Cameriere e cameriera hanno capi propri, fuori dalla dotazione della pattuglia. | Nessun collegamento trovato da questi capi a dotazione. |

La distanza di 9 m nel banco è ancora il corpo con ossa intermedio (isteresi 6,5/7,5 m). La sagoma leggera è separata e può restare attiva per distanza o disponibilità. Il materiale a banda e la risposta del cuoio sono in persone-corpo.js, condiviso. Restano lavorabili in divisa.js cintura, fibbia, passanti, tasche, spalline e supporti radio con gli slot nero, metallo, grigio e rosso già presenti. Pesi e sezioni da fascia-divisa.js, lasciato intatto.

## Difetto e intervento

Serie 52445417062/zip/mani, dopo-divisa-tasca.png. Un triangolo blu attraversa il nero nel terzo inferiore della fascia vicino alla zip, anche nella vista frontale si distingue un piccolo segno. Fronte, fianco, curva, dietro e distante per contesto. Rialzo del cuoio esterno fino a 2,6 mm solo sopra le due aperture, sfumato prima della fibbia e dei fianchi. Risvolti interni, ferramenta, attacchi, pesi, UV e colori invariati. Nessun calcolo nuovo durante l'animazione. La mesh piena ha ancora 5992 triangoli, l'intermedia 1244. Per la sola dotazione vicina cucita isolatamente la semplificazione automatica porta gli indici cumulati da 62781 a 62820 (+13 triangoli tra le fasce ridotte).

## Prova ripetibile e limiti

`node prove/mondo-divise-servizio.mjs` richiede la base Git 050e1d46. Confronta le facce esterne a risoluzione piena estratte dopo il riordino degli indici. Misura la distanza con segno dei vertici frontali della giacca dalla faccia più vicina dopo skinning lineare, usando le matrici di CorpiVeri. Tre profili, due livelli e sette pose (fermo, radio, alt, indicaD, indicaS, destra e sinistra). Il confronto verifica anche attributi, indici pieni e immobilità delle altre parti. `node prove/mondo-abiti-npc-trama.mjs` superato, area minima dei pannelli in posa 22,30 mm². Diff pulito.

| Profilo | Minimo vicino prima e dopo, mm | Intermedio invariato, mm |
| --- | --- | --- |
| 5 | 1,3 → 3,3 | −10,1 |
| 12 | 1,5 → 3,3 | −7,8 |
| 23 | 0,7 → 0,7 | −10,1 |

Nel fermo 5 della macro il lato fotografato passa da 2,5 a 4,6 mm, l'altro da 1,8 a 3,7. Le sole ossa non riproducono il triangolo in foto. Il banco esclude deformazioni finali dello shader, vento e campionamento tra vertici. La correzione aumenta il margine, la scomparsa visiva è da confermare. Sul livello intermedio la distanza negativa riguarda il lato positivo di X (per il 5 anche il vertice 566). Il segno rispetto alla faccia più vicina è un indizio da verificare. In dopo-divisa-distante.png non si distingue un attraversamento certo. Il banco emette un avviso e verifica identità con la base su questo livello.

## Mac del coordinatore

Confrontare 050e1d46 e questo ramo con `node prove/mondo-zip-npc.mjs --mac 5410 5420 cartella-nuova` sulle due revisioni già servite. Ripetere divisa-tasca a 1,15 m, fermo 5, −25°, poi fronte, fianco, radio e distante. Verificare su entrambi i lati contatto, passanti e continuità con la giacca. Prima di intervenire sul livello intermedio serve una macro con livello 1 imposto e vista obliqua positiva, in fermo e curva, anche per 23. Nessun workflow o browser avviato qui.
