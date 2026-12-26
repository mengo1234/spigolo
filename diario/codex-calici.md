# Bicchieri, magnum e vassoio della terrazza

In `src/calici-vicini.js` i bicchieri sono torniti con il cristallo e le materie del bar. Hanno una parete interna, un fondo spesso e un bordo arrotondato all'altezza prevista dal gesto. Il boccale ha manico, scanalature, bollicine e schiuma. Ho dato al grappino una base sfaccettata, al calice uno stelo raccordato alla coppa e al bombardino panna a spirale, scaglie di cacao e cannuccia cava. L'etichetta originale della magnum segue il corpo della bottiglia e il collo ha una capsula pieghettata. Sul vassoio tornito in noce con filetto d'ottone ho riusato i profili dei cinque bicchieri, campionati più radi. Non ci sono file esterni da scaricare.

A persone: in `src/persone-cose.js` ho agganciato i sei modelli alla stessa vasca delle posate. Da lontano resta ogni forma già presente. Per entrambe le distanze il livello del liquido si abbassa lungo l'asse del recipiente intorno al suo specifico fondo, anche durante il sorso. I bicchieri posati conservano il riempimento al cambio di dettaglio.

A rifugi: in `src/festa.js` sugli oggetti fermi attivo la posa anche per quelli con variante vicina, compreso il posacenere. I quattro bicchierini dello sci seguono il dettaglio dello sci. Nessuna modifica alle traiettorie dei gesti.

| Modello | Triangoli vicino | Triangoli lontano, invariati | Margine minimo della bevanda rispetto alla parete interna vicina |
| --- | ---: | ---: | ---: |
| Boccale | 3968 | 568 | 0,50 mm |
| Grappino | 1656 | 184 | 0,39 mm |
| Vino | 3680 | 364 | 1,02 mm |
| Bombardino | 3856 | 508 | 0,33 mm |
| Magnum | 4132 | 400 | — |
| Vassoio | 7212 | 1300 | — |

`node prove/calici-misure.mjs` controlla ogni vertice della bevanda a 97 riempimenti, la quota d'appoggio e il bordo dei bicchieri, il percorso della cannuccia nella tazza, i cinque appoggi sul vassoio e 16 passaggi fra livelli con un esemplare in mano e uno posato. Superate anche `node prove/cose-misure.mjs`, `node prove/gesto-sorso.mjs` e `node prove/gesto-vassoio.mjs`.

Per scatti gemelli con i due server in successione, impostare anche CHROME se serve.

```sh
PORTA=5420 node prove/cose-3d.mjs prove/uscite/calici boccale grappino vino bombardino magnum vassoio
PORTA=5420 node prove/gesti-npc.mjs prove/uscite/terrazza sorso
```

Il liquido varia col consumo ma ruota solidale al bicchiere, senza simulazione dello sciabordio. Su Pixel restano da verificare la trasparenza di più bicchieri sovrapposti, l'arrivo sulla terrazza affollata e il costo del passaggio alle varianti vicine.

Il confronto sulla neve in luce piena ha evidenziato che stelo e manici diventavano quasi invisibili. Per questi recipienti in `src/scultura.js` il vetro spesso attenua la parte diffusa della luce in funzione dell'angolo di vista. I riflessi restano leggibili. La modifica è specifica di questi bicchieri e del vassoio. Gli altri impieghi del vetro sottile mantengono la taratura di partenza.
