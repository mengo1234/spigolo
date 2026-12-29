# Scritte: partenza delle gare, fumetti, tutto ciò che si legge (29 dicembre 2026)

## Chi parla alla partenza
Prima si sovrapponevano la radio di Toni, il numero e il «Via!». La regola sta in `src/partenza.js`, concordata con la chat audio:
1. se qualcuno parla alla radio quando sei sulla griglia, finisce la frase e il conto aspetta, al massimo 8 secondi;
2. durante 3-2-1 la radio tace, e una battuta chiesta in quel momento arriva 1,8 secondi dopo il «Via!»;
3. passando sotto l'arco già in corsa non si può aspettare: chi parla finisce, il «Via!» è scritto e suonato ma non detto.

Posti: il numero al centro e da solo (la meta della missione si nasconde); poi cronometro, sotto la radio, sotto gli avvisi. Righe in `gare-aperte.js`, `imprese.js`, `avventura.js`, `regia.js`.

Trovato guardando le foto: dietro al numero c'era un cartello grande arancio e nero che non doveva esserci (una regola di `segnavia.css` vinceva sull'altra).

## Fumetti sopra la testa
`src/fumetto.js` decide dove stanno, per tutti: gente in pista, feste, sfide, carabinieri, palle di neve.
- Sempre dentro lo schermo, mai sulla faccia di chi parla: sopra la testa; se non c'è posto di fianco; se no sotto il mento. La coda gira verso chi parla.
- Evitano la cartina, gli avvisi, la radio e l'altro fumetto. Se la testa di chi parla è fuori dallo schermo il fumetto non si vede.
- Lettere fra 17 e 30 pixel secondo lo schermo; le frasi lunghe vanno a capo invece di essere schiacciate. Alla festa spariscono oltre 18 metri invece di rimpicciolirsi.

**A prossimità:** il difetto dei fumetti che uscivano in alto è chiuso qui; basta usare `dice` di `gente-pista.js` come prima. Per una posa diversa l'altezza passata a `dice` è sempre quella sopra la testa (2,35 in piedi).

## Tutte le scritte
`prove/scritte-raccogli.mjs [rami]` prende dal codice le frasi che il gioco scrive, anche dai rami non ancora su main (lago, storie con l'Artva). `prove/spigolo-scritte.mjs` le mostra una per una nei sette formati e misura: fuori dallo schermo, tagliate, sotto i 14 pixel, una sopra l'altra, avvisi oltre due righe.
Corretti: nome della pista (11,5 pixel), nome di chi parla, meta della missione (12,9, e tagliata sul telefono piccolo), avvisi lunghi su tre righe.

**Tre correzioni alla prova, non al gioco:** la ✕ che lascia la missione è un segno, non una scritta da 14 pixel (si tocca su 44); il numero della velocità si misura con la sua scatola (la riga di testo è più alta della cifra); due fumetti si toccano solo se si toccano i corpi, non l'orlo trasparente dove sta la coda.

## Che cosa si è visto (29 dicembre)
- **Visto nello studio** (`prove/scritte.html`, `prove/fumetti-persone.html`, giro Mac 52516880883): 2.566 schermate nei sette formati, 1 difetto (col corpo «Rinneralm Talabfahrt: riaperta» su tre righe), corretto dopo quel giro. Nei giri prima erano 25 e poi 9. Partenza passo per passo: radio, 3, 2, 1, «Via!», radio.
- **Non visto in partita:** partenza, fumetti e scritte dentro il gioco intero.
- Giocando col corpo il numero del conto resta grande al centro, addosso a chi scia: da lontano si deve leggere. La testa resta libera.
- La radio in auto (`#radioBox` di `src/radio.js`) prende la lastra degli avvisi da `segnavia.css`; `radio.js` non è toccato.
