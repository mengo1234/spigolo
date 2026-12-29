# Soletta e cinghie della tavola

Base 050e1d46, origin/main 01fb7b9e inclusa. Controllati novità, PR, sovrapposizioni e rami Claude. Riferimento Mac 52450451755, attacchi, tavola a ±65° e 155° per i tre livelli. Solo equipaggiamento in attrezzi-gente e agganci-sagome.

## Geometria

A livello 2 la superficie stampata e la soletta erano separate da una fessura aperta lungo tutto il perimetro. Inoltre il solo tratto centrale congiungeva due sezioni già rialzate, fino a circa 28 mm sotto il centro della tavola parco. Aggiunte due sezioni a ±30 cm, oltre gli attacchi a ±27 cm. Pareti laterali, punta e coda condividono le coordinate dei bordi di dorso e soletta. Controllate direzione delle normali e coppie di spigoli opposti. Da 16 bordi aperti a zero su tutte le sette forme, compresa bimba.

A livello 1 fasce terminava dopo lo schienale. Ora due nastri per piede arrivano alla piastra. La leva è incorporata nel profilo, con lo stesso rialzo della versione vicina. Mantenuti tinta centrale, quote dei colmi e schienale ripiegabile. Invariate le chiusure dettagliate a livello 0. Nessuna modifica a sci, pose, tempi, shader o regia.

## Riscontro CPU

Eseguire node prove/mondo-soletta-tavola.mjs --base e poi senza opzioni. La base legge da Git i due moduli di 050e1d46 in memoria. Sette disegni sia calzati sia trasportati. Triangoli per tavola inclusi entrambi gli attacchi dove presenti.

| Disegni | LOD0 | LOD1 | LOD2 |
|---|---:|---:|---:|
| cresta, lampo, gomma, marmotta, notturna | 644 invariati | 152 → 216 | 12 → 44 |
| larice | 660 invariati | 160 → 224 | 12 → 44 |
| fiocco | 664 invariati | 164 → 228 | 12 → 44 |
| Sagoma ferma 8 completa | 5624 invariati | 2022 → 2086 | 784 → 816 |
| Sagoma ferma 9 completa | 6398 invariati | 2246 → 2310 | 808 → 840 |

Le sole taglie di officina.CORPI abilitate alla tavola sono 8 e 9. In chiusura piena, distanza minima guanto-attrezzatura a livello 1 da 65,48 e 64,32 mm a 3,14 e 3,71 mm per entrambe. Il livello 0 conserva 0,71 e 1,84 mm. Nessun incrocio braccia-attrezzo nei sei pesi provati da mondo-allaccio-tavola. Superati anche sintassi Node, agganci-sagome, mondo-allaccio-regia e appoggi-pista (34 stampi, 4688 appoggi).

La prova verifica la geometria e campiona le distanze fra vertici e triangoli. Non certifica la visibilità delle fasce da tutte le angolazioni, il contatto di ogni scarpone o il costo GPU. A livello 2 restano assenti gli attacchi come nella base. Per verifica indipendente ripetere ALLACCIO=1 con mondo-zip-npc sui Mac, confrontando in particolare la vista radente a −65° e il lato opposto a +65°, poi 155°. Nessun browser, workflow o build locale.
