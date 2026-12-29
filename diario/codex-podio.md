# Podio dei traguardi

A oggetti: in `src/archi.js` ho lasciato la funzione pubblica `podio`, le stampe dei numeri e il richiamo del fondale di Claude. La costruzione passa a `src/podio-gara.js`. Stessa rotazione, stessa posizione rispetto all'arco, stesso ostacolo della gara, stessa maglia dell'arrivo. Nessuna modifica a gara, salvataggi, grafica dei marchi o shader.

## Dove si vede

In `src/gare-aperte.js` il gruppo di arrivo diventa visibile durante la gara e si spegne all'uscita. `arrivoIntero` lo costruisce sia per il gonfiabile del gigante sia per il traliccio della discesa. Il podio è scenografico. Qui non vengono posati atleti.

Sul piano restano i tre gradini da 78, 54 e 38 cm, l'incasso di 4 cm e il tappeto. Su un traverso il traguardo può avere il terzo posto nella neve e il secondo sospeso a valle. I tre ripiani si alzano insieme quanto serve per portare i numeri fuori dalla neve. Sotto ci sono travi, zoccolo e controventi. Le tre casse hanno doghe di larice smussate, cantonali in zinco, targhe incorniciate con viti e moquette bordata con neve sull'orlo posteriore.

Ho tenuto la piega comune alle due facce del fondale e uniformato la diagonale dei triangoli. La stampa a scacchiera rimane integra. Il telo vibra fra gli attacchi, davanti al montante centrale. Sedici legacci avvolgono i tubi e passano negli occhielli. Sui tratti ripidi il telaio può scorrere in altezza per tenere l'orlo sopra il terreno. Ogni piede e puntone ha una piastra inclinata sulla propria quota. Gli accumuli al piede sono quelli precedenti.

## Misure

- `node prove/podio-misure.mjs` controlla otto pendenze e tre livelli di dettaglio, le quote dei tappeti, le zone stampate, le casse sui quattro angoli, i tre puntoni, i sedici legacci e il margine al vento. Nei piani di prova rialzo da 0 a 49,6 cm. Dietro al telo restano almeno 16,9 mm rispetto all'inviluppo dei collari. Le due facce mantengono oltre 7 mm di separazione.
- `node prove/gara-misure.mjs` ricontrolla porte, cancelletto e arrivo intero. Conservati gli indici a 16 bit. Stesso numero di chiamate, il podio resta nella maglia dell'arco.

| Misura sul banco di gara | Prima | Dopo |
| --- | ---: | ---: |
| Podio lontano, triangoli | 510 | 510 |
| Podio intermedio, triangoli | 1.064 | 1.636 |
| Podio vicino, triangoli | 4.664 | 14.176 |
| Arrivo vicino col gonfiabile, triangoli | 72.612 | 82.124 |
| Arrivo vicino col traliccio, triangoli | 73.252 | 82.764 |
| Arrivo vicino col traliccio, vertici | 46.988 | 52.963 |

Il confronto usa il piano di `gara-misure` con pendenze +6% e −21% nel riferimento dell'arco. Sulle altre pendenze il numero di gambe esposte e diagonali varia. Campionamento esplorativo anche sulle quote del rilievo di Racines con gli arrivi ricavati dai tracciati, senza ricostruire gli ingombri di piloni e cannoni o i percorsi dei giochi. La stima suggerisce di verificare specialmente il lato del 3 a Waldabfahrt e l'orlo del telo a Enzian I. Non è un rilievo di tutti i traguardi durante la partita.

## Riprese e limiti

`PORTA=5420 node prove/podio-studio.mjs prove/uscite/podio` riprende le stesse viste sul server vecchio e sul nuovo. Con `--elenca` stampa le inquadrature disponibili. Per la serie corta sul primo traguardo si può usare il comando seguente.

```sh
GARA=0 GRAFICA=alta PORTA=5420 node prove/podio-studio.mjs prove/uscite/podio-in-pista intero tre retro
```

Ho verificato le sagome anche con rasterizzazione software senza stampe o materiali di gioco. Le riprese WebGL e il controllo della leggibilità in movimento sono separati. Restano da provare sul Pixel il tempo di preparazione del livello vicino all'arrivo e i fili sottili contro il cielo. Su un pendio con gobbe molto irregolari, il controllo dei quattro angoli delle casse da solo non esclude un accumulo al centro. Su piano il bordo inferiore della targa 3 resta incassato di pochi millimetri come prima.
