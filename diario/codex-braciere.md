# Bracieri delle feste all'aperto

A rifugi: in `src/terrazza.js` ho spostato la sola funzione del braciere in `src/braciere.js`. Lo Stub'n e la Saxnerhütte continuano a usare i propri punti di fuoco, le stesse persone in posa e gli ostacoli quadrati da 90 cm. Il braciere resta fisso. Non ho modificato `festa.js`, la griglia delle salsicce o gli oggetti da tavola di `braci.js`.

## Costruzione

- Prima la sommità piena del catino a 56 cm copriva la cenere a 51,5 cm. La nuova lamiera imbrunita ha un fondo, due facce, dodici prese d'aria passanti e l'orlo ripiegato. Il treppiede ha pattini, traverse, staffe e fissaggi. Il diametro massimo è 85,6 cm.
- Ho mantenuto i cinque pezzi di legna. Ora poggiano su tre livelli incrociati. La sezione spaccata mostra gli anelli di crescita, le placche di corteccia e le fenditure incandescenti. La disposizione dei tizzoni e della cenere varia con la posizione del braciere.
- Il tremolio della luce e l'emissione di scintille non sono stati aggiunti. Il percorso `T.fuoco` in `festa.js` governa gli sbuffi di fumo a 70 cm. Quell'origine rimane libera. Il riverbero caldo sull'interno è nella tinta del metallo. Le braci usano lo strato luminoso del materiale degli edifici, senza altre luci dinamiche.
- Prima erano 664 triangoli. Ora sono 5384 di base e 1282 nei particolari, riuniti nelle due maglie di muratura della terrazza senza nuove trame.

## Prove

`node prove/braciere.mjs` controlla entrambi i punti reali. Appoggi a quota zero contro i precedenti 5 mm sotto il pavimento. Sul giro a 53,9 cm di altezza lo spessore minimo misurato è 13,7 mm. Le dodici fessure mostrano la brace arretrata. Nessun triangolo degenere. Con 512 raggi verticali per sito prima nessuno arrivava allo strato sotto 54,5 cm. Ora 355 lo raggiungono allo Stub'n e 358 alla Saxnerhütte. Il confronto precedente usa la funzione di 0f033b4.

`node prove/consolle-festa.mjs` e `node prove/sdraio.mjs` passano. Due proiezioni di controllo con rasterizzatore software hanno permesso di rivedere la regolarità della corona di tizzoni e delle schegge. Non simulano lo shader del gioco.

Per le viste WebGL, usare lo stesso copione contro il server prima e poi il server dopo, cambiando la porta e la cartella.

```sh
PORTA=5420 LIVELLO=ultra node prove/braciere-studio.mjs prove/uscite/braciere-dopo catino cenere treppiede tizzoni riflesso sera terrazza
```

La vista sera abbassa sole e cielo dello studio. In gioco controllare anche il meteo serale, il fumo davanti a chi si scalda, il luccichio del bordo durante il movimento e la fluidità della festa sul Pixel.
