# Pantalone del protagonista, secondo impulso

Ramo codex/mondo-pantalone-spinta da af507314. Preflight 52 e verifica remota dei file. Unico sorgente src/orlo-gambale.js, dedicato al raccordo del pantalone. Nuova prova prove/mondo-pantalone-spinta.mjs.

## Diagnosi

Nelle immagini 52466161023 recupero 066 si vede una luna arancione fra una linea nera e la banda chiara a sinistra. A 023 manca, sul profilo 066 si vede il lato opposto. L'arancio che rimane sotto il fondo sopra lo scafo bianco è normale. La fascia longitudinale sulla coscia finisce al ginocchio.

La prova riutilizza la preparazione Node di mondo-spinta-gioco-film senza aprire la parte browser. Doppio impulso ai passi 23 e 66. Confronta la superficie esterna dei triangoli di colore #ef7d14 della scarpa indossata, quella dell'intero collare e quella del pantalone in posa. A 066 sulla gamba sinistra (indice 0) il raggio 35 a quota +116 mm nel riferimento del gambale incontra il pantalone a 73 mm e l'arancio a 80 mm, sporgenza 6,91 mm. I vertici di tessuto interessati sono a 284–292 mm nella tuta a riposo. A 023 nessuna sporgenza arancio. Anche sul destro nel recupero fra i due impulsi si scopre il collare.

La stoffa segue la tibia mentre il bordo rigido eccede il volume disponibile nella spinta inclinata. Le sezioni problematiche arrivano anche sopra quota 302 mm, limite del taglio a riposo. Ho conservato quel limite e il taglio originale.

## Intervento e limiti

Nel raccordo del pantalone già presente sul materiale e sulla sua ombra uso la prima matrice ossea del polpaccio per dare agio localizzato nella zona 216–370 mm. Una parte segue la fascetta dietro e una parte risponde alla combinazione di inclinazione laterale e in avanti. Rimangono fermi il fondo, il ginocchio e il raccordo specifico della tavola quando attivo. Nessuna modifica alle pose, ai dati delle ossa, ai colori o alle scarpe. Nessun triangolo, uniforme o lettura di ossa aggiuntiva. Nessun nuovo lavoro CPU per fotogramma. C'è aritmetica aggiuntiva nel vertice della tuta e dell'ombra, con le matrici già lette. Costo GPU non misurato. Il percorso è usato anche dalla tuta del maestro e nei contesti senza appoggio tavola. Non verificati maestro, camminata, cadute o altre scarpe.

## Prove Windows in serie

- node prove/mondo-pantalone-spinta.mjs. 60 passi campionati fra 0 e 156, con finestre fitte intorno ai picchi, e 5 pose da −55° a +55°, entrambe le gambe, livello 0. 130 casi. Picchi in mm sul collare 15,32 → 0 e sui triangoli arancioni 11,02 → 0. Nessuna nuova inversione nelle facce del pantalone campionate e agio massimo 19,79 mm. Nessun incremento dei raggi vuoti già presenti. A 068 gli 11 campioni senza superficie erano sui piani −20 e −16 mm sotto il perno.
- node prove/orlo-atleta.mjs. Superati i controlli preesistenti di taglio, rinforzi e appoggio su sci e tavola. Questo banco storico non esegue il nuovo blocco, coperto dal test dedicato.

Prova CPU delle sezioni e delle formule con controllo di inclusione nei due shader, senza compilazione GPU o lettura di pixel. Superficie asciutta di ghette-posa, senza illuminazione, neve, vento, deformazione completa del ginocchio o terreno Mac. Misure per campioni, nessuna garanzia di assenza di intersezioni fra i raggi. Riprendere recupero 023, 045, 066 e 087 e profilo, aggiungendo se possibile 040–043 e 068–071. Verificare anche la larghezza della gamba in curva e la continuità del riflettente.
