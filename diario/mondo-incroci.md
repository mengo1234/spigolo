# Incroci fra giacca e pantaloni delle sagome

Base 70a1f2e1 su codex/mondo-incroci. Main 01fb7b9e già incluso. Verificati novita.sh, PR aperte, sovrapposizioni e rami Claude recenti. File di gioco src/bacino-sagome.js e src/pantaloni-sagome.js.

## Modifica

Nelle cadute raccolte e con un'anca della tavola molto alta, il precedente appoggio radiale inseguiva il ginocchio e la corda del pannello attraversava la coscia. Un piano obliquo orientato lungo ciascun femore in flessione guida l'orlo verso il busto e la piega del pantalone verso l'altra faccia del piano. Si raccoglie il settore dell'elastico rivolto alla gamba. La parte alta del bacino segue la vita sotto la giacca per coprire lo spazio scoperto dal rialzo. In allaccio sulla tavola rientra solo lo spigolo anteriore della coscia a sei lati. Nessuna scala globale, nessun cambio al numero di sezioni, indici, UV, pose, pesi, camera o selezione dei livelli.

## Prove Node 24, una alla volta

```sh
node --max-old-space-size=256 --v8-pool-size=1 prove/mondo-orli.mjs
node --max-old-space-size=384 prove/mondo-incroci.mjs
```

La prova originale mondo-orli è rimasta invariata. I conteggi includono le intersezioni nascoste sotto la stoffa.

| Gruppo | Casi | Con incroci prima → dopo | Coppie prima → dopo |
| --- | --- | --- | --- |
| Cadute | 120 | 24 → 0 | 709 → 0 |
| Tavola | 6 | 3 → 0 | 109 → 0 |
| Allaccio | 12 | 1 → 0 | 6 → 0 |
| Altre pose | 477 | 0 → 0 | 0 → 0 |
| Transizioni | 360 | 0 → 0 | 0 → 0 |

La prova aggiuntiva confronta in memoria i due moduli con git show 70a1f2e1. Su 528 combinazioni di taglia, posa di pista o da fermo e livello, 500 sono identiche e cambiano le 28 con incroci. Controlla topologia, assenza di nuove facce degeneri o invertite rispetto alle normali interpolate, sonde radiali dall'orlo senza aumento delle direzioni scoperte e identità della caduta tavola 8/25 ai tre livelli, comprese le normali.

Il caso più numeroso era 8/scia/8/0, con 92 coppie. Per ogni coppia che si taglia, la prova misura la minima traslazione per separare i triangoli lungo una delle due normali. È una misura locale che dipende dalla triangolazione, non una distanza di penetrazione anatomica. Massimi della base 103,94 mm in 8/scia/5/2, 84,40 in 8/scia/8/2 e 81,65 in 2/scia/8/2. Nessuna coppia residua.

## Da verificare nelle riprese

Confrontare con 70a1f2e1 a camera e posa identiche. Priorità alla salita dell'orlo e al profilo della cintura in 8/scia/5 e 8, 8/fermo/1 e 6, 0/2/5 nelle cadute sci 7 e 8, ai tre livelli. Ripetere orlo-tavola a 0 e −35° sulla 8/scia/25 come controllo. Il rialzo è sensibile nelle flessioni estreme. Le sonde non verificano ogni direzione, lo shader o l'interpolazione fra tutte le cadute. Il confronto storico mondo-bacino-tavola richiede posizioni ferme anche nelle altre cadute e resta riproducibile sul suo commit 70a1f2e1. Qui il vincolo di identità riguarda le pose senza incroci. Nessun browser, workflow o benchmark locale.
