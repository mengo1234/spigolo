# Gomiti delle sagome leggere

Ramo codex/mondo-gomiti. Base origin/main aggiornata a 2c4c3504. Integrato ed61ed36 come 4fe0014a. Per il ramo NPC che ha già ed61ed36 basta il commit finale. L'aggancio di manicaSagoma in braccio() rimane di competenza del coordinatore.

Nelle foto dopo-turchese-leggera-16-sinistra-schiena-0.85m.jpg e dopo-taglia-8-npc-3.jpg si leggono una punta esterna sul gomito e un rigonfiamento che prosegue sull'avambraccio. Il profilo precedente concentrava il rilievo su un apice lineare a quota 0,54 e risaliva fino a 64 × 66 mm di raggi a quota 0,66. Ora il rilievo esterno ha pendenza nulla alla punta e alle estremità. Il sostegno aumenta nelle flessioni forti e compensa la diagonale della sezione a quattro lati da lontano. La sezione a 0,66 scende a 57 × 60 mm. Sul lato interno la compressione segue il piano di flessione e la stoffa si raccoglie ai lati della piega.

## Riproduzione

Dalla radice con Node 24 eseguire node prove/mondo-gomiti.mjs. Per il prima usare la stessa prova con --misura e il modulo di ed61ed36. La prova espone le funzioni di folla solo nel processo Node, genera le bande della manica e usa tubo del gioco. Dieci corporature, 108 pose, due lati, 2160 maniche per livello. Le colonne misurano il cambio di direzione longitudinale sulla parte esterna alla quota 0,54, l'area media delle sezioni a 0,54 e 0,66 e la distanza minima del giunto dalla superficie locale prima della scala del personaggio.

| Livello | Angolo medio ° | Picco ° | Area cm² | Copertura gomito mm | Margine guanto mm |
| --- | --- | --- | --- | --- | --- |
| 0 | 24,67 → 17,12 | 70,24 → 49,02 | 133,26 → 116,32 | 35,41 → 38,39 | 9,99 |
| 1 | 26,14 → 19,99 | 74,89 → 58,45 | 118,87 → 103,88 | 24,02 → 24,64 | 7,48 |
| 2 | 37,30 → 36,12 | 95,17 → 89,50 | 93,77 → 85,20 | 5,03 → 5,28 | 1,51 |

Nel campione controllato a 0°, 45° e 80° il raggio interno misura 56,00, 53,47 e 48,86 mm. La profondità della piega rispetto ai due anelli vicini cresce da 1,50 a 2,58 e 4,56 mm. Nessuna faccia invertita nelle pose campionate. Indici, bande e UV coerenti fra pose. Confronto diretto in memoria con ed61ed36 su tutte le maniche, centri, assi e raggi identici fino a quota 0,31 e da 0,87 al polsino. Invariati 252, 120 e 64 triangoli per manica.

Resta il limite della sezione a 9, 6 e 4 lati. Controllare sui Mac le due viste originali, la transizione fra pose e livelli e il contatto col guanto in movimento. Nessuna ripresa locale o misura dei tempi di rendering.

Prova ripetuta caricando in memoria i moduli di origin/codex/mondo-npc a 73e3d0b5 con la nuova manica. Stesse misure sui tre livelli.
