# Il baule dei percorsi segreti

A in-giro: in `src/percorsi-porte.js` il baule conserva posizione, angolo e punto da cui partono i premi. Le prove in `prove/baule-studio.mjs` montano l'uscita vera di un percorso nascosto, compresi lanterna e cumulo. Ho spostato la classe Zampillo in `src/baule.js`, lasciando lo stesso export, il conteggio e le traiettorie.

A oggetti: in `src/monete.js` ho esposto il conio di Racines per gli altri premi. La classe Monete del mondo aperto resta identica. I dischi sul baule e in volo condividono la stessa carta, materiale e geometrie per distanza, ridimensionati per istanza. Restano separati l'anello delle lezioni e i premi dei salti.

La cassa ha assi di legno, coperchio di undici doghe raccordate, fasce d'ottone, serratura, chiodi, maniglie e cerniere. Lo stampo vicino di 10.060 triangoli è condiviso fra le undici uscite. Allontanandosi si torna alla forma leggera precedente, con soglia di 22 metri in alta scalata da `qualita.ora.gente` e un margine del 12% al rientro. Il corpo del baule e le monete posate costano due disegni da vicino, uno da lontano. Lo zampillo conserva un solo disegno a istanze.

`node prove/baule.mjs` verifica gli indici e le normali, il fondo nella neve, l'appoggio e la separazione delle quattordici medaglie, il cambio di livello in entrambe le direzioni e 151 fotogrammi della raccolta di ventidue premi. Per le immagini usare lo stesso `PORTA=5420 CHROME=… node prove/baule-studio.mjs prove/uscite/baule` sui due server in successione. Verificare su Pixel il primo ingresso sul sentiero, il cambio a distanza e i riflessi durante la raccolta.
