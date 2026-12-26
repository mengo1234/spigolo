# Gambe delle sagome

In `src/folla.js` ho mantenuto i tagli, la griglia, il colore, le UV e le pose delle gambe. Il profilo viene da `src/pantaloni-sagome.js`. La cucitura segue la rotazione della gamba, la stoffa si tende sulla rotula e si comprime dietro il ginocchio e al polpaccio. La ghetta rientra nell'asse del gambale da sci o da tavola. Gli ingombri di quadricipite, interno coscia e orlo variano con la corporatura. Restano 260, 84 e 32 triangoli per gamba, rispettivamente sui tre livelli, senza nuove passate o calcoli a ogni fotogramma.

## Verifiche

`node prove/pantaloni-sagome.mjs` controlla la maglia reale, compresi i delta delle pose. Ho eseguito lo stesso test anche con la funzione precedente. Su 121.072 triangoli nelle pose di sci, snowboard, sosta, imbarco, camminata e festa, quelli orientati al contrario della normale media passano da 421 a zero. Per 264 gambe di pista per livello si controlla l'anello terminale rispetto alla sezione interna del gambale. Prima 5.638 su 7.128 campioni superavano il profilo di sicurezza inscritto. Ora rientrano tutti. La sporgenza minima della stoffa davanti all'articolazione nelle pose sotto 109° di flessione sale da 17 a 75 mm sulla sagoma più dettagliata, da 5 a 65 mm sulla media e da −63 a 58 mm sulla remota.

Passano anche `node prove/imbottiti.mjs`, `node prove/lineamenti-imbarco.mjs` e `node prove/contatto-sci.mjs`. Ho controllato in proiezione software la sagoma prima e dopo. Per l'immagine in gioco usare lo stesso `PORTA=5420 CHROME=/percorso/chrome node prove/pantaloni-sagome-studio.mjs prove/uscite/pantaloni-sagome.jpg` sui due server. Le due righe mostrano sci e tavola, le tre colonne i livelli forzati nello stesso primo piano.

La maglia più lontana ha ancora quattro lati per sezione. Il test misura le pose di riferimento, non tutte le combinazioni dei loro pesi. Restano da verificare sul Pixel la transizione in corsa, il passaggio a un corpo ravvicinato e i tempi di preparazione della folla. Il corpo ravvicinato e lo sciatore controllato usano modelli distinti.

### Trama dei pantaloni della folla

Ho corretto il verso della trama. La griglia di `src/folla.js` parte dalla rotula e torna lì, quindi il pannello al centro della vecchia immagine finiva dietro il ginocchio. In `src/toppe-pista.js` il rinforzo anteriore è diviso sui due margini della stessa trama. Si ricongiunge sulla gamba. Dietro ci sono le pieghe, all’interno il battitacco e all’esterno una sola apertura con tiretto e protezione. Le due gambe condividono la stessa trama specchiata. Nessun aumento delle dimensioni della texture o delle chiamate di disegno.

La prova verifica anche il verso delle coordinate su ogni settore delle due gambe, in pista, in cammino, all'imbarco e alla festa. Da controllare la leggibilità delle cuciture chiare in controluce sul telefono.
