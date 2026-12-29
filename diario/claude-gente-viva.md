# Gente viva — chi scia e chi fa festa

Ramo `claude/spigolo-gente-viva`. Fabio: «troppo scriptati, a scatti, non fluidi»; chi scia va troppo veloce e non lascia tracce; alla festa e in rifugio sono rigidi, fanno sempre la stessa cosa, in fretta, e ricominciano.
Prima ho misurato, poi ho cambiato, poi ho rimisurato con lo stesso strumento.

## Gli strumenti (servono anche ad altri)

| comando | che cosa dice |
| --- | --- |
| `node prove/gente-viva.mjs [stubn saxner kalcher]` | due minuti delle terrazze vere, senza grafica. Per ogni cosa che si fa: velocità di busto, testa e braccia, strappi, durata e pausa dei gesti, quante volte torna lo stesso gesto, quanto è un ciclo, quanti vicini fanno la stessa cosa nello stesso momento, piedi che scivolano. Circa 30 s a terrazza |
| `node prove/sciatori-vivi.mjs` | chi scia: velocità per livello e pendenza, frenate, spinte, curve tutte uguali, quanto dura una traccia |
| `node prove/gente-viva-film.mjs cartella pista scia stubn saxner kalcher` | filmini e strisce, sempre dalla stessa inquadratura (server Vite acceso, `PORTA=`) |

`SRC=cartella src` misura un'altra versione, `PASSA=1` fa uscire con errore se si torna indietro.

## Perché non si vedevano le tracce

Non era il colore. Quattro cause insieme:

1. Tutti gli sciatori scrivevano in un anello di 2200 pezzi: con la pista piena si riscriveva da capo in 10–20 secondi.
2. `gia()` chiede «è già passato qualcuno?» e contava anche **il passaggio appena fatto dallo stesso sciatore**, perché l'anello lo fanno avanzare gli altri: la traccia nasceva già consumata.
3. La forza partiva da 0,8, divisa ancora per i passaggi, e oltre i 45 m il contrasto scendeva a 0,3.
4. La larghezza non dipendeva da quanto si deraspa: curva condotta e frenata lasciavano lo stesso segno.

Ora: anello da 3600 pezzi, più lunghi quando sono lontani (stesso disegno, meno pezzi); ognuno riconosce la sua penna; forza 1,25; contrasto lontano 0,7 solo per gli altri (chi gioca resta com'era); la larghezza e lo sbuffo nascono dall'angolo fra gli sci e la strada.

## Chi scia

`src/fisica-sci.js` fa nascere la velocità da pendio, attrito, aria e presa delle lamine, per livello. Ognuno ha una velocità che gli piace su quella pendenza; in curva perde, sul piano spinge coi bastoni, con gente davanti rallenta, prima di fermarsi frena. In contropendenza va avanti a scaletta, non resta piantato.
Il corpo usa la spinta laterale vera: più carico, più flessione; l'angolazione segue la curva che sta facendo e non un'onda regolare; l'inclinazione non può cambiare di colpo.

## Alla festa e in rifugio

`src/intenzioni.js` è nuovo. Prima ogni azione era un ciclo a orologio (`frac(t / 9,6)`): bastava guardare venti secondi. Ora:

- **un'intenzione che dura** (segue il discorso, beve, aspetta, cerca qualcuno; ballerini: balla, piano, canta, riposa, chiacchiera) e una memoria delle ultime tre cose fatte;
- **cerchi di 2–5 vicini** che si passano la parola: uno racconta e guarda ora l'uno ora l'altro, gli altri guardano lui e annuiscono, ogni tanto tacciono; la battuta fa ridere ognuno col suo ritardo, qualcuno no;
- **gesti a evento**: durata sempre un po' diversa e poi una pausa vera (`Mente.giro`);
- **chi balla** ha il suo stile, il fiato che cala, le braccia di solito a metà tempo; non prende la figura di un vicino; si ferma, riprende fiato, si gira verso qualcuno e ci parla;
- **le cose fatte insieme restano insieme**, ma ogni tanto: brindisi ogni 32–70 s, sci dei bicchierini ogni 38–83 s, foto con pause in mezzo;
- **i passaggi** partono dagli occhi, poi testa, busto, bacino e mani (`svolta`/`raccorda`), i piedi per ultimi. Polsi e gomiti di chi è alla festa hanno un limite di velocità più basso; chi scappa tiene quello di prima.

Chi non ha una mente (paese, sentieri, soccorsi, prove) si muove esattamente come prima: le funzioni in `movimenti.js` hanno le stesse firme.

@@NUMERI@@

## Dove tocco il lavoro degli altri

@@VICINI@@
