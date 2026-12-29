# Impianti in movimento, giro 59

Base `09c0057d`, ramo `codex/pendolo59`. Il percorso aperto aggiorna gli impianti a ogni fotogramma attraverso `Scena.passo`, `Aperto.aggiorna` e `Impianti.muoviLinea`. Il salto nasceva nella risposta della sospensione a un cambio di accelerazione. Finita la rampa, la formula dimenticava la parte di oscillazione ancora in corso. Sulla cabinovia, a 11,867 m dalla partenza e a 1,2 m dall'arrivo, questa discontinuità era di 1,207°.

In `src/impianti.js` calcolo una volta per linea i coefficienti del pendolo smorzato. Ogni tratto eredita posizione e velocità angolare del precedente, compreso il giro attorno alla puleggia. L'istante del convoglio basta per la posa, anche se la cabina è appena tornata in vista. Due rulliere vicine possono imprimere colpi che si sommano, con un raccordo morbido negli ultimi dieci metri di ciascun impulso.

A modelli: in `src/veicoli.js` il guscio leggero della cupola è separato dalle due sagome. Prima le seggiole piene lo mostravano sempre aperto da lontano, le vuote sempre chiuso. Ora segue lo stesso perno e la stessa rotazione di quello vicino. Nessun cambio a tracciato, materiali, passeggeri, fotocamera e comandi.

## Misure ripetibili

Dalla radice della copia, con Node 24 e Git Bash, si confrontano la base e il ramo con lo stesso copione.

```sh
git show 09c0057d:src/impianti.js | PRIMA=1 node prove/pendolo59.mjs
node prove/pendolo59.mjs
```

La prova usa le matrici prodotte da `muoviLinea`, una linea di 240 m con due piloni e registratori al posto delle istanze grafiche. Su ciascuno dei tre impianti segue per 30 secondi una vettura a 5, 20, 60 e 150 m, con le soglie Ultra. In tutto sono 33.240 intervalli per versione. Il tempo misto alterna 1/60, 1/24, 1/12, 0,010 e 0,095 secondi. Il punto osservato è posto 3,68 m sotto la morsa della cabina e 3,47 m sotto quella della seggiola.

| Massimo al passaggio | Prima | Dopo |
|---|---:|---:|
| Pavimento della cabina tra un microsecondo prima e uno dopo il raccordo | 77,545 mm | meno di 0,001 mm |
| Cabina alla soglia di 133 m, stesso istante | 475,47 mm | 0 mm |
| Seggiola Saxner alla soglia di 100,8 m, stesso istante | 448,56 mm | 0 mm |
| Biposto Blosegg alla soglia di 100,8 m, stesso istante | 63,70 mm | 0 mm |
| Apertura della cupola Saxner rispetto al telaio | 100,27° | 0° |

Il confronto fra distanze sposta l'osservatore di due millimetri attraverso la soglia e mantiene fermi il convoglio e il vento. L'angolo del guscio lontano iniziale è quello nominale delle due forme precedenti, ricavato da `ALZATA`. Nel ramo corretto la prova legge la matrice del guscio e verifica anche la posizione del perno.

| Cabina a 5, 20 e 60 m, massimo per fotogramma | Prima | Dopo |
|---|---:|---:|
| 12 Hz | 71,28 mm | 40,39 mm |
| 60 Hz | 77,57 mm | 8,09 mm |
| Frequenza mista | 69,35 mm | 44,80 mm |

Queste misure includono l'oscillazione naturale ed escludono l'avanzamento della morsa. A 150 m la sagoma prima era rigida, adesso segue esattamente il movimento delle tre distanze più vicine. A 60 Hz la velocità angolare massima della cabina a 5 m passa da 72,47 a 7,56 °/s. A tutte le frequenze il convoglio raggiunge le velocità previste di 5,5, 4,6 e 2,3 m/s.

Passano anche `ritmo-impianti` (720 corse), `convoglio-ritorno` (132 passaggi), `cabina-giocatore`, `ritorno-cabina`, `imbarco-npc`, `pezzi-impianti`, `pulegge` e `facciate-impianti`.

## Costi e limiti

Il guscio usa gli stessi 96 triangoli per seggiola e aggiunge una chiamata di disegno per linea con cupole leggere visibili. Il nuovo gruppo riserva 180 matrici, 11.520 byte per linea dotata di cupola. Blosegg e la cabinovia non lo richiedono. Le oscillazioni richiedono ora il calcolo della rotazione anche per le sagome lontane in vista. Resta da controllare il costo su telefono e la resa in movimento nel gioco. Questa verifica è numerica e non include filmati. Il numero e la forma dei passeggeri nelle sagome lontane rimangono approssimati come prima.

## Ultimo pilone vicino alla stazione

La prima prova lasciava troppo spazio fra l'ultimo pilone e la stazione. Il colpo poteva raggiungere la guida a 6 m ancora in corso e interrompersi di colpo. Ora la stessa curva graduale che attenua il vento dall'ingresso ai 20 m attenua anche questo impulso.

Il caso aggiuntivo pone due piloni a 22,39 m dai capolinea su tutte le linee per isolare il raccordo. Confronta le matrici a un micrometro per lato della soglia dei 6 m, in salita e in discesa. Su questo tracciato di prova Enzian e Saxner passano da 11,10 mm a meno di 0,00024 mm di scarto, Racines-Giovo da 19,05 mm a meno di 0,00016 mm. Per il confronto con la prima correzione usare `git show 86ad24d6:src/impianti.js | PRIMA=1 node prove/pendolo59.mjs` e leggere le sei righe «guida a 6 m». Sono passati di nuovo tutti i 33.240 intervalli e `node prove/convoglio-ritorno.mjs`.
