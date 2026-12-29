# NPC 43 · correzione del ginocchio e pesi della tela

Ramo `codex/mondo-ik43`, confronto tra `158b1255`, `defd62a7` e `a4143035`. Nessun cambio al gioco o alla posa. La prova precedente resta disponibile.

## Dove si restringe la gamba

Alla rotula la perdita di profondità è già presente nella deformazione lineare. Sulla geometria di a4143035, alla quota di riposo di 497 mm, si passa da 166,1 mm a riposo a 143,0 mm con i pesi originali di 158b1255 o 145,6 mm con quelli attuali. Il perno di snoda riporta la profondità a 174,2 mm e le pieghe a 177,7 mm. La larghezza cambia molto meno. Il recupero supera la misura di riposo in profondità e non è una misura del volume.

Sopra il ginocchio c'è invece un restringimento laterale locale. A 640 mm il perno toglie 4,8 mm di larghezza media, a 700 mm ne toglie 4,5. A parità di taglio, a 640 mm la sezione finale con i pesi attuali è comunque 8,2 mm più larga che con quelli originali. L'effetto della correzione dipende dai pesi.

| Quota e asse | Riposo | Lineare pesi originali | Lineare attuale | Con perno | Con pieghe | Finale pesi originali |
|---|---:|---:|---:|---:|---:|---:|
| 460 X | 143,3 | 144,7 | 144,2 | 144,0 | 147,3 | 147,3 |
| 460 Z | 151,3 | 129,5 | 129,3 | 155,1 | 158,7 | 160,2 |
| 497 X | 148,5 | 149,2 | 148,6 | 148,0 | 151,0 | 150,7 |
| 497 Z | 166,1 | 143,0 | 145,6 | 174,2 | 177,7 | 171,8 |
| 540 X | 149,3 | 145,2 | 146,0 | 146,3 | 151,4 | 147,3 |
| 540 Z | 173,4 | 145,5 | 149,3 | 172,7 | 178,4 | 173,0 |
| 640 X | 164,0 | 152,9 | 169,1 | 164,3 | 164,3 | 156,1 |
| 700 X | 166,6 | 160,1 | 180,9 | 176,4 | 176,1 | 160,8 |

Ogni valore è in mm, media delle due gambe nei tre fotogrammi. La geometria e le normali sono sempre quelle di a4143035 in questa tabella. A parità di pesi fra defd62a7 e a4143035, la larghezza finale alla rotula sale da 144,6 a 151,0 mm e la profondità da 173,5 a 177,7 mm. Cambiano taglio e normali. In 158b1255, con la sua geometria e i suoi pesi, le stesse sezioni finali sono 135,3 e 162,9 mm.

## Lettura del cavallo

Angolo rispetto all'orizzontale della corda del bordo interno definita nella prova mondo-ik43. Una sezione verticale a metà tra le ginocchia e una a metà strada verso il ginocchio con il femore più lungo in proiezione.

| Foto | 158b1255 finale | defd62a7 finale | a4143035 lineare | Con perno | Con pieghe | Taglio nuovo e pesi originali finale |
|---|---:|---:|---:|---:|---:|---:|
| 045 | 34,5° | 40,2° | 34,7° | 38,2° | 40,0° | 39,4° |
| 090 | 21,4° | 38,3° | 38,1° | 38,7° | 38,7° | 23,5° |
| 135 | 29,7° | 34,5° | 30,3° | 34,1° | 34,4° | 34,2° |

La conclusione della prima prova sui pesi valeva prima di snoda. In curva con il taglio nuovo, i pesi attuali rendono più orizzontale il bordo lineare, ma dopo la correzione la differenza rispetto ai pesi originali è appena +0,6° e +0,2°. In 090 resta +15,2°. Le articolazioni e le matrici che muovono la tela coincidono fra le revisioni. Lo scorcio dello scheletro rimane.

## Riproduzione e limiti

`node prove/mondo-snoda43.mjs` con Node 24 dalla radice e i tre commit disponibili. Aggiungere `--tutti` per le 84 misure singole. I nomi base, vecchia, ora indicano rispettivamente 158b1255, defd62a7, a4143035. Incrocio usa taglio e normali nuovi con i pesi e gli indici ossei di 158b1255. Nelle medie base, vecchia e originali sono lineari, il prefisso finale include perno e pieghe.

Stesso copione CPU di mondo-ik43, sciatrice 43 taglia 2, vestito 217, quote della serie 52406851604 e morph effettivi. La prova verifica topologia, matrici, dati di flessione e identità dei pesi fra le ultime due revisioni. Interseca gli spigoli della tela nuova a riposo alle quote 420, 460, 497, 540, 580, 640 e 700 mm. Riusa le stesse frazioni degli stessi spigoli in tutte le varianti. X misura la larghezza nel piano posteriore perpendicolare alla direzione locale della gamba, Z la profondità ortogonale. Sono misure di fasce della stoffa, non sezioni a quota fissa nella scena.

Ricostruzione CPU del solo ramo gamba di snoda per calzoni lisci di livello zero. Usa le caselle reali delle ossa, la normale pesata e corretta, pSnodo e pAnca. In JavaScript si calcola in doppia precisione e per gli smoothstep con estremi invertiti si usa il polinomio con denominatore negativo, comportamento non garantito da GLSL. Esclusi pannelli aggiunti, passaggi successivi come drappeggia e orla, occlusioni e prospettiva. Nessuna verifica GPU o ripresa Mac. Non sono misure di pixel.
