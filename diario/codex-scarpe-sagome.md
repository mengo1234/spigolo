# Scarponi delle sagome in pista

A persone: in `src/folla.js` ho agganciato le chiusure alle superfici di `scarpa` e completato la tavolozza delle sagome. Restano i profili, il raccordo con le ghette, il fondo, le pose, gli attacchi, le ombre e le distanze di cambio modello già in gioco.

## In curva

Prima le due leve ruotavano insieme alla pianta del piede. Il gambale ruota anche verso la tibia, per il 65% sugli sci e il 92% sulla tavola. Sui due piedi delle figure 0 e 8, misurando nel riferimento del gambale la deviazione massima dei vertici della chiusura alta dalla posa di riposo, nelle prime quattro pose della serie scia si arrivava a 7,57 mm per la leva e 15,01 mm per il laccio. Includendo le cadute, 68,60 e 103,95 mm.

In `src/leve-sagome.js` le fasce si appoggiano ai triangoli effettivi della maglia. Il cavallotto d'acciaio, l'ancoraggio, la leva con inserto e i due perni laterali ottagonali hanno un riflesso diverso dalla plastica. Sulla tavola tre incroci di lacci opachi alternano il filo superiore e rientrano sotto le asole. Il collo del piede rimane solidale alla suola, i due incroci alti e il gancio superiore seguono la cuffia. Il montaggio avviene solo alla costruzione delle pose.

## Colori e costo

Le serie che usano `materialePersona` sono scia, fermo, paura, servizio e guida. Otto tinte della scarpa e una per ciascuno degli attrezzi sci e tavola erano disponibili in `tinta`, ma l'indice mancava e finivano nel colore del busto. Ho accodato le dieci tinte alle 62 originali, cambiato la chiave dello shader e previsto la ricostruzione dell'attributo di tinta alla prima visita delle maglie già in memoria con le zone originali. `PARTE.imbottito` all'imbarco passa per `vesti`, che applica il colore direttamente ai vertici.

| Paio | Vicino | Medio | Lontano |
| --- | --- | --- | --- |
| Sci, vertici / triangoli | 756 / 768 | 190 / 216 | 70 / 80 |
| Tavola, vertici / triangoli | 658 / 648 | 230 / 216 | 70 / 80 |

Dimensioni invariate. Ho confrontato gli indici prima e dopo anche a livello di byte, uguali nelle 100 combinazioni in uso. Nessun materiale o texture aggiuntivi. Le maglie intere più grandi hanno 5.246 vertici. Ai due texel per vertice di three.js per posizione e normale corrispondono 6, 3, 2 o 1 righe con un limite di larghezza di 2.048, 4.096, 8.192 o 16.384 texel. Il massimo di 39 strati resta sotto i 256 di WebGL 2. Questo è un controllo del formato dei dati. Sul Pixel reale vanno ancora verificati compilazione dello shader, cambi di distanza e leggibilità dei piccoli riflessi con la folla.

## Prove

- `node prove/scarpe-sagome.mjs` controlla la tavolozza completa e una selezione di 193 pose ravvicinate. Include attributo di tinta obsoleto e zone trasferite dal worker.
- `TUTTE=1 node prove/scarpe-sagome.mjs` costruisce tutte le pose per le 100 combinazioni. Su 850 pose ravvicinate e 111.312 triangoli di chiusure nessun triangolo degenere o invertito rispetto alla normale. La deriva massima di ogni vertice nel riferimento della cuffia o della suola è 0,00007 mm. Tutte le 68 zone usate risultano mappate. Misure sui fotogrammi chiave, senza simulare la rasterizzazione.
- Superati anche `node prove/pantaloni-sagome.mjs`, `node prove/imbottiti.mjs` e `node prove/imbarco-npc.mjs`.

Per gli scatti usare lo stesso copione contro il server della versione precedente e poi quello della versione nuova, cambiando solo la porta se necessario e il suffisso in `dopo`.

```sh
PORTA=5420 L=610 A=530 node prove/persone-studio.mjs prove/scarpe-sagome.studio prove/uscite/scarpe-sagome-prima.jpg 3
```

Le prime due righe isolano gli scarponi da sci in tre orientamenti e alcune pose di piega. La terza è dedicata alla tavola, la quarta al profilo medio. Controllare l'aggancio dell'estremità al guscio, i passaggi dei lacci davanti al gambale e l'assenza del colore della giacca sugli inserti.
