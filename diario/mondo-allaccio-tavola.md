# Allaccio della tavola da fermo

Base e3a1ea11, con origin/main 01fb7b9e già inclusa. Controllati novità, PR, sovrapposizioni e rami Claude. Riferimento Mac 52443198552, dopo-allaccio-6-0.png e viste.json. La quota analitica della tavola era +131,73 mm.

La posa 6 ora ha un bacino più basso e la tavola più avanti. I piedi sono ricavati dagli attacchi, invertendo la trasformazione di tavola() in folla.js. Le braccia scavalcano le ginocchia aperte e i guanti arrivano al lato interno delle cinghie. In folla.js cambiano solo import e chiamata nella posa 6 della tavola ferma. Radice, altre pose, pesi, tempi e soglie comuni invariati.

## Riproduzione

- node prove/mondo-allaccio-tavola.mjs verifica i triangoli delle sagome 8 e 9 ai tre dettagli, dalla posizione in piedi ai pesi 0,25 / 0,50 / 0,75 / 0,90 / 0,96 / 1. Nessun incrocio rilevato delle braccia con gambe, scarponi, tavola e attacchi, testa o braccio opposto. Distanza tra centri di gomito e ginocchio 321 mm a posa piena.
- node prove/mondo-incroci.mjs ha superato 528 casi, compresi i conteggi storici. node prove/mondo-orli.mjs ha rilevato zero incroci nei 615 casi e 360 passaggi.
- Per il confronto Mac ripetere il copione POSTURA del giro 52443198552 a parità di A.posa, corpo 8, posa 6 peso 1, azimut 65°, tre dettagli. Verificare anche sul fianco opposto la presa e da dietro il bordo inferiore del piumino.

## Scarti verticali in millimetri

Piano tangente locale con normale Y 0,98407445 e rialzo verticale 65 mm della radice. Confronto Node con folla.js di e3a1ea11, corpo 8 vicino.

| Misura | Prima | Dopo |
| --- | ---: | ---: |
| Tavola | +131,72 | −1,53 |
| Seduta dei pantaloni | +89,38 | +2,81 |
| Orlo giacca | +60,14 | −61,55 |
| Coppie di triangoli braccia/gambe intersecate | 279 | 0 |

Il punto più basso dell’orlo entra nella neve sotto il bacino. Verificare sul Mac la porzione visibile. La seduta semplificata rimane a +18 e +26 mm ai dettagli 1 e 2. A peso 0,96 la seduta vicina è ancora a circa +38 mm. Il contatto vale per la posa completa. La prova misura le distanze vertice-faccia guanto/attacco solo al dettaglio 0 che modella le cinghie (0,71 e 2,99 mm). Nessuna misura sul terreno curvo dopo la modifica, nessuna valutazione visiva locale.
