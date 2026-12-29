# Patte posteriori delle sagome leggere

Ramo sperimentale `codex/mondo-tasche-alte` da `0498d610`. Solo `src/abiti-npc-tasche.js`, prova `prove/mondo-tasche-alte.mjs` e questo diario.

Nelle foto 52449911767 della sciatrice 43 (retro 90 e 135, lato 45) il tratto scuro alto rimane leggibile mentre la patta scende nella zona in ombra. Si sovrapponevano cintura, contorno marcato, ombra da 4,4 pixel e sprone curvo. La cintura viene disegnata per ultima in folla.js a quota 10,24 dell'atlante. Rimane come unica fascia scura continua. Ho accorciato la patta portando la punta da (122,39) a (117,24), separato le impunture chiare dalla cintura e sostituito lo sprone con due pieghe corte e asimmetriche. Il bacino centrale campiona una striscia di tessuto separata che resta libera. La modifica vale per chi usa questa mappa condivisa.

Prove Node seriali su Windows

- `node prove/mondo-tasche-alte.mjs` registra tracciati, contrasto nominale e distanza dalla cintura. Espone in memoria la griglia del gioco e interpola le UV sul corpo 2, con le prime quattro pose sci, entrambe le gambe e tre livelli. A x=117 il bordo sale di 18–36, 19–40 e 22–36 mm rispettivamente in coordinate locali.
- `node prove/mondo-tasche-pantaloni.mjs` verifica specchio, margini, zone riservate e neutralità. Confronto separato con la base sui comandi di disegno di tascheLeggere, da 25 a 19. Ghette e saia invariate nel diff. Nessun costo nuovo per fotogramma.
- `git diff --check` pulito.

La ricostruzione locale della camera non coincideva in altezza con le foto. Nessuna stima in pixel a schermo. Su Mac ripetere le tre inquadrature di 52449911767 contro 0498d610 con la stessa luce e posa. Verificare che in curva la patta resti visibile sotto la giacca, che le impunture non si fondano con la cintura a distanza e che la piega laterale non sembri una seconda apertura. Restano da vedere tavola e taglie diverse. Nessun render o workflow avviato.

Preflight eseguito con fetch, main allineato, novita.sh fuori repository, PR e sovrapposizioni. I cinque rami segnalati rispetto a main (mondo-mac-vestiti-a e b, mondo-vestiti-movimento, mondo-vestiti-pista e mondo-tasche-pantaloni) hanno tutti lo stesso file di 0498d610, blob dfdf44d1.
