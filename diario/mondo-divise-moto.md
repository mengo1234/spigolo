# Cinturone in movimento

Ramo `codex/mondo-divise-moto` da `5a04b414`. Preflight prima del pezzo e alla consegna con fetch, main incluso, novita.sh fuori repository, PR, sovrapposizioni, CANTIERE e diario locale. I rami Mac e abiti completi confrontati riportano ancora la versione di divisa.js di 050e1d46. Nessun commit divergente sul file trovato. Unica scrittura di gioco in src/divisa.js.

## Riscontro e modifica

Confermata geometricamente l'interferenza sul livello 1. In fermo 5 il triangolo della giacca con vertici 566, 532, 565 attraversa il settore 2. Le grandi facce della cintura tagliavano le pieghe fra gli appoggi, anche dove il controllo radiale sugli estremi era positivo. Il cinturone intermedio ora campiona sette direzioni fra due appoggi per ciascuna delle tre quote e recupera il disavanzo rispetto alla corda. Aggiunge agio locale con limite di 11 mm. In torsione i pesi combinano appoggio centrale, alto e basso con prevalenza del bordo alto. Una sola miscela per sezione limita l'allargamento del cuoio. Con pesi separati sui bordi la larghezza variava fino al 12,4%.

Sul vicino gli incroci interessavano le smussature. Su entrambi i livelli il profilo esterno conserva il raggio della stoffa quando la media lo ridurrebbe. Smusso da 3 a 5 mm di sporgenza, tenendo 6 mm sulla faccia principale. Risvolti interni invariati a riposo. Pesi del vicino, fibbia, supporti, radio, fondina, UV, normali e indici pieni invariati. Nessun cambio a soglie, attori, pose o orli. In costruzione 546 interrogazioni aggiuntive delle sezioni e 54 ricerche di pesi sull'intermedio. Nessun calcolo aggiunto per fotogramma nel JS.

## Verifica ripetibile

`node prove/mondo-divise-moto.mjs` richiede la base Git 5a04b414. Tre profili 5, 12, 23. Per ciascuno e per ciascun livello 21 campioni, compresi ritorni e interpolazioni al 50% fra fermo, radio, alt, indicazioni sui due lati, curve e corsa. Intersezione degli spigoli contro i triangoli in entrambe le direzioni sulla mesh piena dopo skinning lineare. Esclusi i risvolti che entrano intenzionalmente nella stoffa. Conta i campioni con almeno un incrocio, non il numero dei triangoli.

| Misura | Vicino 2 m | Intermedio 9 m |
| --- | --- | --- |
| Busto contro faccia centrale nella base | 0/63 | 63/63 |
| Busto inclusi smussi, prima → dopo | 63 → 0 | 63 → 0 |
| Maniche contro fascia e smussi, prima → dopo | 8 → 8 | 7 → 7 |
| Variazione massima larghezza rispetto alla base | 1,34% | 2,01% |
| Margine radiale a riposo sulle sezioni | 1,74–10,96 mm | 1,78–19,13 mm |

Nessuna apertura alla giunzione del giro e nessuna inversione rilevata. Verificati pesi a somma 255, normali e soglie radiali di prove/divisa.mjs. Passa anche `node prove/mondo-abiti-npc-trama.mjs`, 5992 triangoli e minimo pannelli in posa 22,30 mm². Il precedente banco storico mondo-divise-servizio.mjs imponeva identità dell'intermedio con 050e1d46. Quel vincolo è superato da questa modifica deliberata. Lasciato intatto, usare il nuovo banco su questo ramo.

## Limiti e ripresa Mac

Restano incroci di manica già nella base, fra cui il passaggio sintetico radio → alt. La separazione manica/busto usa la distanza laterale a riposo di 30 cm. Non correggere la posa dei gesti nei file riservati. Il banco non simula shader finali, vento o riduzioni automatiche degli indici, non esclude contatti tangenti o fra i campioni. Verificare su Mac contro 5a04b414 la macro tasca del profilo 5 e il fianco positivo in curva su 5 e 23, il profilo 12 in radio, alt e corsa, il passaggio 6,5–7,5 m e i raccordi con passanti e fibbia. Per le macro intermedie tenere il livello 1. Le sagome leggere senza cintura sono escluse. Nessun browser, render o workflow avviato.
