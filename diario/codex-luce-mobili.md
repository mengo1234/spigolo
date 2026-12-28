# Giro 58 · la patina resta con l’oggetto

A rendering condiviso: su `codex/luce-mobili58`, concordato in `CANTIERE.md`, ho modificato solo la proiezione della patina nel ramo `MOSSO` di `src/luce.js`. Ho conservato i fine riga CRLF. Le sorgenti dei personaggi, gli attacchi, la neve, i parametri della luce e l’ingrandimento restano invariati.

## Riscontro in gioco e in Node

Nel mondo aperto `Scena` chiama `senzaPiede` sul gruppo di chi gioca. Il gancio di compilazione identifica anche le maglie animate dallo scheletro. `node prove/patina-mobile.mjs` usa il giocatore reale e verifica dieci materiali illuminati in vista con il ramo mobile dopo il passaggio al mondo aperto, fra cui guanti, corpo, zaino, attrezzi e casco. La lente Basic esce da questo conto. La prova identifica i materiali al momento della preparazione. Non dimostra che ogni variante sia visibile in ogni posa. Le maglie della folla senza il segnale `MOSSO` conservano il comportamento precedente.

Il disegno della patina su un oggetto mobile attraversava la sua superficie anche a posa fissa. Bastava uno spostamento e la proiezione cambiava asse al ruotare della normale nel mondo. Le due letture della stessa trama usano ora `vPosa`, già presente per la neve, prima della deformazione. La proiezione lascia invariate le coordinate XY a quota Z nulla e proietta un metro sull’asse Z lungo una diagonale di un metro. Su superfici oblique una proiezione piana può ancora allungare il disegno. Servono le stesse due letture di prima, nessuna nuova immagine né variabile interpolata.

La nuova proiezione resta attiva a riposo e in movimento. Fermarsi e ripartire non cambia il materiale né il punto letto. La direzione della luce, l’effetto dell’inclinazione sulla quantità di colature, le ombre, i riflessi e la foschia continuano a seguire la scena. Su chi resta fermo con materiale mobile il disegno può essere diverso dal fotogramma precedente alla correzione. Per gli edifici e gli altri oggetti privi di `MOSSO` la proiezione rimane quella in mondo.

## Misure

Con `tramaRumore()` del gioco, filtro bilineare al livello base e una normale piatta verso l’alto, la prova numerica segue un punto per due secondi a 20 m/s lungo −Z, x = 1. La ruvidità iniziale 0,62 è scelta per evidenziare i passaggi tra la mappa d’ambiente e l’approssimazione del cielo. Il conteggio indica il rischio di instabilità del riflesso, non una frequenza misurata sul personaggio durante il gioco.

| Passaggi attraverso 0,62 | Prima | Dopo |
| --- | ---: | ---: |
| 30 Hz | 36 | 0 |
| 60 Hz | 52 | 0 |

`node prove/patina-mobile-web.mjs` usa i veri ShaderChunk di Three.js 0.188.0 modificati dal gioco, una tela WebGL2 e la trama originale. Lanciare da soli con `CHROME` configurato, oppure importare `verificaPatina(pagina)` su una pagina vuota. I 166 punti corrispondono a tre soste intervallate da due tratti da un secondo. La variante precedente usa la proiezione degli oggetti fermi anche per il ramo mobile. L’altra prova ruota la normale orizzontale. Infine il punto scorre davvero sulla stoffa, per accertare che la trama non sia scomparsa.

Ho eseguito in Linux i quattro shader prodotti da `sorgentiPatina()` con OpenGL ES 3.2 su Mesa 25.0.7, in memoria e senza browser. Risultati sui due livelli con patina, contando le combinazioni RGBA8 di colore, ruvidità e soglia.

| Campioni mobili | Prima | Dopo |
| --- | ---: | ---: |
| Stesso punto, soste e traslazione | 91 | 1 |
| Stesso punto, traslazione e rotazione | 56 | 1 |
| Punti diversi sulla superficie | 91 | 90 |

Per lo shader degli oggetti fermi, i 1.494 campioni delle tre prove ai tre livelli coincidono byte per byte. Anche i 498 campioni mobili del livello senza patina coincidono. Queste misure isolano l’effetto del materiale. Restano da verificare a schermo le cuciture e le superfici viste di sbieco in una curva, in sosta e alla ripartenza, su telefono reale e PC.

Verifiche aggiuntive in locale con Vite e le cinque prove Node `programmi-insieme`, `copertina-iphone`, `giacche-pista`, `contatto-sci` e `qualita`. Le cinque prove sono passate e Vite ha generato la pagina e le risorse. Resta separata la verifica nel browser su Mac.

## Controllo WebGL su Chrome Metal

Nel [collaudo Mac 52385493263](https://github.com/mengo1234/spigolo/actions/runs/52385493263) il punto seguito sulla superficie mobile ha restituito un solo campione di colore e ruvidità nei due livelli di finezza. Prima i campioni distinti erano 89 in traslazione con soste e 58 in rotazione. I 1.494 confronti statici e il livello senza patina restano invariati. Voto tecnico indipendente 9/10 per la stabilità del campionamento. Il test ruota la normale sul piano orizzontale, quindi non valuta lo stiramento sulle pieghe inclinate. Su telefono resta da verificare la tessitura vista di sbieco in curva.

Rieseguiti patina-mobile, programmi-insieme, copertina-iphone, giacche-pista, contatto-sci, qualita e build sulla base 09c0057d. Avventura, fiato, salite e comandi sono passati insieme alla modifica della folla nello stesso collaudo Mac.
