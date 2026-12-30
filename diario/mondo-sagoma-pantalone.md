# Sagoma del pantalone leggero

Ramo codex/mondo-sagoma-pantalone da 31238c81, origin/main 01fb7b9e incluso. Preflight iniziale e finale, novita.sh, PR e sovrapposizioni controllati dopo ritentativi DNS. CANTIERE del coordinatore e cronologia remota verificati. Solo src/fianco-leggero.js lato gioco.

## Forma

Riferimento Mac 52447995868, dopo-turchese-leggera-taglio-retro-90.jpg, retro-45, retro-135 e lato-135. Sotto la giacca la prima fascia del bacino sporgeva al centro anche dopo il raccordo delle cosce. Il secondo anello misurato prima non intercettava quel difetto. Ho rientrato il centro basso, separato i volumi posteriori e rastremato i fianchi della calotta. Limitare la rastremazione laterale alla calotta preserva l'angolo del retro coscia in curva. La prima variante applicata anche alla coscia lo aumentava di circa 4°. La forma resta quella precedente in flessione profonda, seduta, tavola e LOD 1 e 2. Nessun intervento su UV, materiali, giacca, ginocchia, tempi o animazioni.

## Verifiche seriali Node

```sh
node --max-old-space-size=256 prove/mondo-fianco-leggero.mjs
node --max-old-space-size=384 prove/mondo-incroci.mjs
node --max-old-space-size=256 --v8-pool-size=1 prove/mondo-orli.mjs --passaggi --fitto
```

La prova del fianco carica il riferimento 31238c81 con git show e registerHooks. Al frame 90 lancia raggi lungo +Z nell'insieme bacino e cosce. Misura il centro rispetto alla media dei due lati, positivo verso l'interno. Sezione alta 30 mm sotto l'anca a ±60 mm, bassa 100 mm sotto a ±40 mm. Rientro fianchi misurato a ±120 mm, quota −40 mm.

| Taglie sci | Centro alto mm | Centro basso mm | Rientro dei fianchi mm |
| --- | --- | --- | --- |
| 2, 5, 7 | 5,72 → 8,83 | −1,76 → 9,58 | 7,58 |
| 0, 1, 3, 4, 6 | 6,90 → 10,16 | −1,60 → 11,05 | 5,76 |

Sulla 2 il primo anello al centro passa da −7,57 a +0,62 mm al frame 45, da −6,74 a +1,93 al 90 e da −7,46 a +0,58 al 135 rispetto ai punti a due settori. Identici i quattro angoli del meridiano posteriore delle cosce nelle tre viste. Spostamento massimo rispetto a 31238c81 inferiore a 13 mm nelle pose provate. Il massimo storico rispetto ad a8a2b11b resta 13,86 mm su 99 casi. Su dieci taglie controllati posizione della seduta ferma 7, cadute 4–9, ginocchia e parte inferiore.

Controllo storico di 528 casi, 824 coppie risolte, zero residui. In aggiunta confronto in memoria contro i tre moduli di 31238c81 su 132 combinazioni di pista e fermo delle taglie 0, 2 e 5 a LOD 0. Integrità, giacca identica, nessun aumento delle direzioni scoperte e identità di bacino e gambe in seduta e rotolamento. Zero incroci sul campione degli orli di 615 statiche, 360 transizioni, 189 spinte e 1.860 interpolazioni di caduta, zero discordanze fra facce e normali dell'orlo.

## Riprese da confrontare

Stessa camera di 52447995868, taglia 2 retro 45, 90 e 135, lati e poi taglia 0. Controllare arrotondamento del raccordo basso, eventuale piega centrale troppo marcata, stacco ai fianchi e passaggio di livello. La banda scura del tessuto resta da verificare visivamente. I raggi misurano il modello in mm, senza prospettiva o luce. Nessun browser, workflow o voto.
