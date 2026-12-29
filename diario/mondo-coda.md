# Coda della sagoma leggera · 28 dicembre 2026

Ramo `codex/mondo-coda` da `a7618079`, aggiornato a `2c4c3504`. Nella foto `dopo-turchese-leggera-16-sinistra-schiena-0.85m.jpg` la coda appare come un blocco sul colletto. Il modulo nuovo usa una sezione sottile sotto il casco, una massa ovale con solchi che ruotano lungo la ciocca e una seconda punta più corta decentrata. La punta principale risente in parte della gravità. Il busto limita quanto la curva può rientrare sul colletto.

## Aggancio a cura del coordinatore

In `src/folla.js` importare la funzione e sostituire solo il blocco della coda leggera in `testaCompleta`. Il ramo non modifica quel file.

```js
import { codaSagoma } from './coda-sagome.js'

// Dentro testaCompleta, mantenere la guardia esistente
if (!vicina && C.capelli === 'coda') codaSagoma(B, J, C, lod, H, { tubo, spezzata, V, Z })
```

| Livello | Triangoli prima → dopo | Vertici prima → dopo |
|---|---:|---:|
| 0 | 70 → 60 | 48 → 47 |
| 1 e 2 ciascuno | 16 → 16 | 15 → 15 |

Stesso banco e zona capelli, nessuna tinta o passata in più. La forma varia con la posa durante la generazione delle sagome. Non richiede aggiornamenti per fotogramma.

## Prova breve

`node prove/mondo-coda.mjs` con Node 24 espone in memoria le funzioni del banco reale. Verificati 18 casi della sciatrice con casco parco, sciata 0, 1, 2, 7 e sosta 0, 6 sui tre livelli. Indici costanti tra pose dello stesso livello, dati finiti, attacco e punte, incroci degli spigoli con le facce posteriori del casco nei due versi. Margine minimo campionato dal profilo del colletto 4,62 mm. Il controllo discreto non copre tutte le interpolazioni, le altre coperture della testa o il contatto con la giacca.

Per il confronto sul Mac ripetere la vista posteriore sinistra a 0,85 m della sciatrice turchese leggera 16, stessa luce e stessa posa della foto. Aggiungere il profilo per controllare la nuca e una curva in movimento per il passaggio fra livelli. Nessuna verifica visiva in gioco su Windows.
