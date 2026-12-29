# Tavolati delle tre feste

A rifugi: in `src/terrazza.js` la funzione locale `pavimento` passa a `src/pedana-festa.js`. Restano il disegno di neve pestata, pozze e impronte a 4 mm dal piano, le tinte originali dei tre rifugi e il copione. Nessun intervento su `festa.js`, luci, ostacoli o fisica.

Lo Stub’n ha 107 file di assi, Saxnerhütte e Kalcheralm ne hanno 72 ciascuna. Le teste si incontrano su travetti larghi 102 mm. Lo spessore di 44 mm termina con la venatura trasversale dell’atlante dei rifugi. Le coste hanno uno smusso irregolare e una fuga di 4,2 mm. Chiodi, fessure da ritiro, staffe di ferro e dadi sono nel gruppo dei particolari. La neve incontra il fasciame sul pendio campionato dalla festa e si raccorda in diagonale agli angoli. Vicino all’accesso il cumulo è più basso.

## Misure

Ho isolato la pedana con `Cantiere` sul pendio dello studio. Nella versione 4c9d5d6 il lavoratore aggiungeva un altro strato di legno fino a 3,72 mm sopra lo zero. Ho contato anche i triangoli prodotti da `pezzi(commesse,()=>1)` senza scartare gli elementi sepolti. La nuova pedana usa le due maglie di muratura della terrazza e nessuna commessa aggiuntiva. La superficie delle tavole resta a zero e il rilievo massimo dei chiodi è di 0,69 mm.

| Pedana | Base prima | Base ora | Totale vicino prima, tutte le celle | Totale vicino ora |
| --- | ---: | ---: | ---: | ---: |
| Stub’n | 5016 | 4858 | 22384 | 9090 |
| Saxnerhütte o Kalcheralm | 3456 | 3286 | 13648 | 6190 |

Il costo del fasciame dipende dalla pendenza. Nel gioco le celle fini erano soggette alla distanza, al terreno e al limite del profilo grafico. La tabella riporta il potenziale geometrico completo, non i tempi della GPU.

## Prove

- `node prove/pedana-festa.mjs` controlla le due dimensioni su tre terreni, tutti i giunti, appoggi e teste dei chiodi, la chiusura delle fiancate e i raccordi della neve. Verifica gli appoggi dei sedici pattini e che l’estrazione delle quattro sdraio lasci l’intero pavimento. Passa.
- Passano anche `node prove/tinozza.mjs`, `node prove/sdraio.mjs`, `node prove/braciere.mjs` e `node prove/consolle-festa.mjs`.
- Nella vista software ho controllato il taglio di testa, una fuga e la cantonata. Ho aggiunto la staffa piegata fra le due travi d’angolo.

Il copione riprende le terrazze complete di arredi. Usarlo sui due server in successione con il medesimo profilo e cambiando la cartella di uscita.

```sh
PORTA=5420 LIVELLO=ultra node prove/pedana-studio.mjs prove/uscite/pedana-dopo incastro passaggio bordo testa angolo sdraio panca veranda
```

Le prove Node non verificano il materiale WebGL. In partita e sul Pixel vanno ancora verificati lo scintillio dei piccoli fissaggi in movimento, le luci che attraversano le impronte e l’incontro dei cumuli con la neve vera di ciascun piazzale.
