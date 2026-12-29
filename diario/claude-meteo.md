# Il tempo che cambia la discesa (claude/spigolo-meteo)

Base `01fb7b9e`. File nuovi: `src/fronte.js` (i conti), `src/fronte-vista.js` (muro e mare), `src/impianti-vento.js`, `src/tempo-gioco.js`, `prove/fronte.mjs`, `prove/spigolo-meteo.mjs`.

## Critica: che cosa non rendeva (letto nel codice, prima di toccare)
1. **Il tempo era un numero solo per tutta la montagna.** `cielo.meteo(nome, 60)` mescolava i valori in un minuto, ovunque insieme. Niente arrivava: si accendeva.
2. **Nessuna quota.** `bufera` = 240 m di vista in paese come in cresta; salire o scendere non cambiava niente, quindi non c'era una scelta.
3. **`nebbia` era un velo uniforme** di 260 m dalla valle alla cima. Il «mare» non poteva esistere: mancavano una superficie e un sopra.
4. **Il tempo si estraeva a sorte.** Dopo il sereno poteva venire la neve senza un segno prima, e dopo la bufera il cielo tornava variabile senza una schiarita.
5. **Non contava.** Spinge chi scia, posa neve, la gente dei rifugi si copre (e questo è fatto bene, resta), ma gli impianti giravano sempre, in pista c'era la stessa gente, nessuno avvisava.
6. **Neve uguale su ogni versante:** dopo ore di vento, sopravvento e sottovento avevano gli stessi centimetri.
7. **Costo nascosto:** durante ogni cambio la carta del cielo si rifaceva di continuo, anche per differenze che non si vedono.

Restano com'erano: folate, forza sulle cose, fiocchi, neve posata, tracce, gesti della gente.

## Fatto
- **Fronte** (`fronte.js`, conti puri): parte a 15 km da ponente, 90 m/s, spesso 18 km; tutta la storia dura 522 s. Prima i veli, poi il piombo, la bufera, la schiarita. Il tempo dipende da dove si è: in cresta 62 m di vista e vento 2,9, a mezzo 124 m, in paese 700 m e 1,45.
- **Quello che si vede** (`fronte-vista.js`): due oggetti nella scena, nessuna passata in più. Il muro (1–3 cortine secondo il livello) e il pelo del mare a 1730 m, col rilievo vero che ne esce, le ombre dei monti e, in Alta e Ultra, onde che si coprono fra loro.
- **`cielo.js`**: il tempo di fondo resta, sopra si compone quello del punto. `meteo('bufera')` = fronte che resta; `nebbia` = mare di nebbia col sereno sopra; nuova `schiarita`; `perturba()` fa partire un fronte. Sotto la bufera il sole avanza fino alle 16,1.
- **Neve**: il vento la toglie dal lato battuto e la carica sottovento (`nevicata.js`, `portata`).
- **Impianti** (`impianti-vento.js`, `cartello-vento.js`, `led-vento.js`): le quattro seggiovie alte e Wasserfalleralm avvisano, esauriscono la coda, portano su tutti e si fermano; poi riaprono. Cabinovia e Blosegg reggono. Cartello alla partenza e tabellone luminoso dicono lo stato.
- **Gioco** (`tempo-gioco.js`): avvisi una volta sola, rifugio più vicino e metri; al banco il tempo corre ×10 (la bufera passa in 21 s); in quota il freddo mangia energia; +10 a chi scende fuori dalla bufera e alla prima traccia dopo.
- **Gente**: meno in pista col fronte vicino, ai rifugi si copre prima che nevichi.

## Agganci e avvisi per gli altri
- `src/cartelli.js` (tocca anche `claude/spigolo-stazioni`): `disegnaLed` è diventata `dipingiLed(impianti)` esportata, con lo stato letto da `imp.vento`.
- `src/avventura.js` (tocca anche `claude/spigolo-giornata`): una riga `tempoGioco(S, dt, A)` e `calca` nel clima. `src/aperto.js`: una riga per impianti, cartelli e tabellone.
- `A Codex:` (`luce.js`, facoltativo) `aria_` usa il colore dell'orizzonte: dentro la nebbia di valle tende al ciano. Proposta: un uniform `uVelo` (vec4, colore e quanto) e, prima del return, `vec3 f = mix(cieloVerso(...), uVelo.rgb, uVelo.a);` al posto di `cieloVerso(...)`. Finché non c'è, da sopra il velo è più leggero e il bianco lo mette il mare.

## Prove e misure
- Node: `fronte`, `bufera`, `nevicata`, `code-impianti` passano.
- Mac (giro `52463017764`, Ultra, codice `23372fe1`): tutte le scene, nessun errore di pagina o shader. Guardate le foto di fronte, mare, bufera, schiarita, seggiovia chiusa, rifugio.
- 890M (PC, Ultra, 1280×720, quadro finito con `readPixels`, mediana di 25 alternati), senza → con muro e mare: fronte 36,5 → 35,5 ms; mare 46,2 → 46,2; schiarita, con muro e mare insieme, 39,5 → 41,4. Il rumore è circa 1 ms. Non è una misura di fps in movimento, e non comprende impianti, avvisi e tabellone.

## Voto e limiti
Voto 8. Non visto:
- **la discesa intera**: vedi sotto, la prova non arriva in fondo;
- in gioco, la prima traccia, l'uscita dalla bufera scendendo e il freddo che mangia energia;
- la neve diversa sui due versanti: provata coi conti, non sotto gli sci;
- media e leggera: il mare lì è piatto e il muro ha meno cortine.
Da migliorare: ciano dentro la nebbia di valle (vedi gli agganci); di lato, col fronte vicino, il bordo della cortina si vede come una riga verticale (`gente-dopo`, `discesa-3-sopra`).

## Ritocchi chiesti dalla regia (`cc1ee75c`), visti in foto
Mac, giro `52484167753`, Ultra; foto in `meteo/ritocchi/`.
- Cartello CHIUSO: due tavole ai lati del palo, si legge tutto.
- `nuvole.js` spegne i cumuli dentro e dietro il muro: a 8000 e 4500 m la nuvoletta ritagliata non c'è più.
- Mare di nebbia: la valle piena si legge da `veduta-rifugio` e `veduta-pista` (punti di `prove/fronte-veduta.mjs`); `veduta-orlo` è coperta dalla stazione e serve poco.
- Gente: 59 al rifugio; mentre il fronte arriva 17 si coprono e 15 rientrano. Cappuccio e giubbotto si vedono; in `gente-rientra` la porta c'è ma chi rientra non è inquadrato.
- Discesa coi comandi veri dalla cima della Saxner: in foto si vede il tempo che cambia fino alla stazione di valle, raggiunta dentro la bufera dopo 123 s e una caduta. **Poi la prova fallisce**: il pilota automatico esce di pista, finisce nel bosco e non raggiunge il paese (573 s, 3 cadute). Due controlli restano rossi, «arriva in fondo» e «se ne esce»; il bonus di chi scende fuori dalla bufera quindi non è stato visto in gioco. Il guasto trovato è nella guida della prova; se c'entri anche il gioco non è verificato.
