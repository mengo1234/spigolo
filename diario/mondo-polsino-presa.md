# Innesto e presa del guanto leggero

Ramo codex/mondo-polsino-presa da 901e2db0. Main 01fb7b9e compreso. Fetch, merge, novita.sh, PR aperte, sovrapposizioni sui tre percorsi, rami Claude recenti e confronto dalla base comune. Ripetuto con esito libero il controllo delle PR e delle sovrapposizioni dopo una temporanea indisponibilità API. Il ramo del pollice è l’antenato diretto. Nessuna modifica ai raccordi della folla.

## Diagnosi e intervento

Nei due profili a ±55° di 52445417062 la 43 mostra uno scalino fra manicotto e muffola. Di fronte il risvolto lascia spazio al pollice. Nelle immagini della tavola di 52450451755 le mani sono libere, il tessuto scuro e la sovrapposizione con gli scarponi limitano la lettura. Non sono due versioni della stessa posa e non mostrano un prima/dopo isolato di 901e2db0. La diagnosi geometrica è ripetuta contro quella precisa revisione.

Solo src/guanti-sagome.js. Il bordo iniziale della muffola entra nel polsino lungo l’avambraccio di 14 mm sul vicino e 11 mm sull’intermedio, la base del pollice in presa di 18 mm, in coordinate del modello prima della scala. Gli anelli traslano interi. Scartata la variante che correggeva i singoli vertici sporgenti perché invertiva facce in sosta. Sul dorso tre punti raccordano il primo rigonfiamento. Un punto centrale del risvolto curva verso il pollice. Lontano il primo anello libero ha semiassi di 29 e 27 mm per restare nella sezione quadrangolare. Invariati gli appoggi interni, la posizione del bastone, il pollice esterno della base, le zone colore, gli indici e la mano articolata. Nessun triangolo aggiunto.

## Node 24, prove leggere in serie

- node prove/mondo-polsino-presa.mjs richiede il commit 901e2db0 disponibile a Git. Confronta in memoria 15 coppie di maglie, sci 0, 2, 6 (bimbo), sosta 2 e tavola 8, tre livelli. Dei 234 campioni di mano per livello, il bordo iniziale ha almeno un punto oltre la sezione del manicotto in 173, 115 e 24 casi prima, zero dopo. Margini minimi 1,17, 0,86 e 2,05 mm. Sono punti di bordo, non conteggi di buchi visibili. Su 173 prese vicine la distanza minima dai campioni della punta del pollice ai triangoli del risvolto passa da 2,18–3,60 a 0,50–1,26 mm. I 61 pollici liberi intersecano palmo o manicotto. Verificate 7782 facce nelle interpolazioni. Scarto massimo dell’inviluppo proiettato in 32 direzioni su 1080 px pari a 1,09 px vicino e zero negli altri due livelli. È una proiezione locale senza terreno, occlusioni o materiale.
- node prove/guanti-sagome.mjs passa su 206896 facce senza inversioni. Scarti massimi di presa 1,501 mm e pollice 1,821 mm. Margine alla manica 7,478 mm. Punta del bastone entro 0,0001 mm.
- node prove/mondo-muffole.mjs e node prove/mondo-nocche-leggere.mjs passano. Quest’ultima copre 435 pose in 15 maglie. La vecchia mondo-pollice-guanto richiede posizioni immutate fuori dal pollice rispetto a 31238c81, presupposto superato da questo intervento. Per il confronto isolato usare la prova nuova.

## Riprese da fare sul Mac

Confrontare 901e2db0 con questo ramo. Stessa luce e camera, presa-43--55 e presa-43-55 a 1,65 m, leggera-43-2 di fronte, poi spinta nei due versi e passaggio di livello. Guardare sotto il polso, verso il pollice e sul bordo del risvolto. Ripetere tavola-65, -65 e 155 nella posa 6 ai tre livelli e allaccio in movimento. Verificare che il bordo non scopra il manicotto e che la pince resti distinta. Nessun browser, workflow o voto locale.
