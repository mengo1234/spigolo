# Appoggio degli scarponi sugli sci degli altri

Ramo `codex/contatto-aggancio`, partenza da `e507870`, sincronizzato con `origin/main` a `7f8bb48`. Prove ripetute con la scarpa di `codex/scafo-vicino` a `4fd7da5`, caricata in memoria senza modificare i file condivisi.

A oggetti: in `src/attrezzi-gente.js` ho agganciato `src/registro-gente.js` per gli sci vicini calzati da chi scende in pista. Il ramo del modello trasportato e quello del protagonista conservano la taratura iniziale. La tavola e le geometrie a distanza rimangono indipendenti.

La suola poggiava già in piano. Invece il labbro del puntale cominciava 176,5 mm davanti al centro dell'attacco e le punte più lunghe arrivavano a 163 mm. Dietro, il morso si chiudeva a circa 31 mm dalla piastra sopra un risalto di appena 18–22 mm. Ora il puntale arretra sul binario e il morso ruota di circa 7,5° intorno al suo perno. Sulla variante da salita ho avvicinato torre e forcella e allungato i perni laterali per inserirli nella suola asimmetrica. Nessuna modifica alle ossa o alle traiettorie.

Lo stampo vicino viene registrato una volta alla creazione. A parità di sci e colori il modello a terra e quello calzato condividono indici, UV, colori e materiali. A entrambi gli assetti caricati per tutti i dieci sci, i soli attributi aggiuntivi di posizione e normale richiedono 1 908 144 byte in totale. Stessi triangoli e passate.

## Misure

- `node prove/contatto-aggancio.mjs` controlla su entrambe le versioni delle scarpe i due piedi in curva a fondo corsa nei due versi, spinta e curva intermedia. Sedici configurazioni fra adulti e bambini. Per ogni vertice della suola campionato si usa la matrice inversa dello sci nell'istante esatto della posa. Verificate anche le normali delle facce, la geometria fissa delle lamine e la condivisione degli attributi.
- Con la nuova scarpa, nei 120 campioni per estremità degli attacchi a morsa il raggio a +151 mm prima non trovava il puntale. Ora il gioco davanti è fra −2,42 e +2,43 mm. Dietro scende da 7,70–12,29 mm a −2,29…+2,31 mm. Il segno negativo indica lieve compressione geometrica del bordo. Su quello da salita la presa dei perni è positiva su entrambi i lati, anche nella curva opposta. Lo stampo è condiviso fra taglie, quindi resta un piccolo scarto e gli incavi interni dei perni non sono scavati.
- `node prove/appoggi-pista.mjs` supera 4688 appoggi e 281 280 vertici sulla nuova geometria, senza scarto verticale rilevabile al millesimo di millimetro. Scarto laterale massimo di 2,011 mm.

## Inquadrature

`PORTA=5420 L=610 A=420 CHROME=… node prove/persone-studio.mjs prove/contatto-aggancio.studio prove/uscite/aggancio.jpg 2` con lo stesso copione sulle due revisioni. Due colonne per punta e tallone, tre file per pista, salita e bambino. Da controllare la chiusura in controluce e il costo alla prima comparsa su Pixel. I personaggi di servizio passano anche da `corpo-vero.js`, che usa ancora l'altro assetto e appartiene a un ramo in lavorazione.
