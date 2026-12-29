# Interno delle commissure · volti 05

codex/mondo-mucosa da 0e55a0a7. Confrontate le immagini maestro-labbra-apre e tu-labbra-sorride del giro 52422047558. Preflight e ricontrollo Git con main, novita.sh, PR aperte e sovrapposizioni. Nessuna collisione rilevata nei rami visibili. Solo src/volti.js nel gioco.

## Causa e intervento

Dietro l'angolo del labbro il primo anello si stringeva e quelli successivi si allargavano, lasciando un risvolto quasi verticale illuminato di fronte. In apertura la guancia ora si tende sui primi tre anelli, con spostamento laterale massimo di 2,5 mm sfumato verso il centro. Ombra graduale sul risvolto. Nel sorriso il sollevamento della volta terminava prima del canino, interponendo un triangolo di mucosa fra osservatore e corona. Ora accompagna anche le corone laterali e sfuma verso le commissure. Normali del sorriso calcolate una volta nella costruzione della bocca, con un attributo di normali aggiuntivo distinto in memoria. Stessa topologia, bordo condiviso con la pelle, arcate e tempi di animazione. Nessuna modifica al profilo esterno.

## Prove Node

Eseguire node prove/mondo-mucosa.mjs. Per il confronto sulla base usare MUCOSA_PRIMA=1 con lo stesso test e src/volti.js da 0e55a0a7. Frame 12, 25 e 35 a 60 Hz. Sorriso con raggi paralleli nelle due direzioni, solo dentro il bordo proiettato presso il dente laterale. Per il maestro dieci sezioni orizzontali per lato tra −20 e −11 mm rispetto alla quota della bocca.

| Frame 35 | Prima | Dopo |
| --- | --- | --- |
| Tu, raggi coperti −25° | 19/72 | 0/72 |
| Tu, raggi coperti +25° | 15/73 | 0/73 |
| Maestro, massimo cambio di direzione lato −X / +X | 34,56° / 32,12° | 11,48° / 11,54° |
| Maestro, massimo rientro primo anello −X / +X | 2,90 / 2,77 mm | 0,79 / 0,58 mm |

Anche a 12 e 25 nessuna occlusione sui denti campionati. Passano mondo-sorriso, mondo-lingua e mondo-bocca. A ±38° aperture e bevute senza vuoti né vecchia parete nera nei campioni. Controllo aggiuntivo in memoria con la griglia di mondo-lingua a passo 0,5 mm da −28 a +28 mm e quote −30 a +5 mm, frame 35 a 0° e ±25°. Nessun vuoto. Nel sorriso a +25° rimane un campione della vecchia parete scura a x 26,5 mm e quota +3 mm, già presente nella base. A −25° nessuno.

Verifica visiva da fare sui Mac nelle stesse inquadrature e a +25° durante ingresso e rilascio. I raggi locali non misurano il colore illuminato, la prospettiva esatta né gli spigoli della pelle esterna. Nessun browser, build o workflow avviato.
