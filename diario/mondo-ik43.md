# NPC 43 · perché una coscia si stende e l'altra sembra corta

Ramo `codex/mondo-ik43`, da `defd62a7`. Confronto con `158b1255`. Solo prova e diario. Foto prima e dopo della serie 52406851604, turchese corpo moto 045, 090, 135.

## Esito

Il difetto di proporzione è già nella proiezione dello scheletro. Nei due commit coincidono le richieste alla catena anca-ginocchio-caviglia, le articolazioni risolte e tutte le matrici che pesano sulla tela. In ciascuna posa ciascun femore misura 363,7 mm e ciascuna tibia 361,8 mm. L'errore all'obiettivo della caviglia è sotto 0,1 mm. La gamba apparentemente corta porta il ginocchio in profondità. L'altra si apre lateralmente. Il bordo del cavallo rende più piatto il tratto visibile.

L e R sono le ossa, L a sinistra nella vista da dietro. Misure in mm, XY nel piano posteriore locale ortografico. Gamba XY somma le proiezioni di femore e tibia. L'angolo del femore parte dall'orizzontale.

| Foto | Lato | Femore X | Discesa | Profondità | Femore XY | Angolo | Gamba XY |
|---|---|---:|---:|---:|---:|---:|---:|
| 045 | L | −70,1 | 190,8 | 301,6 | 203,3 | 69,8° | 553,8 |
| 045 | R | −240,9 | 218,0 | 163,4 | 324,9 | 42,1° | 651,9 |
| 090 | L | 75,4 | 221,7 | 278,3 | 234,1 | 71,2° | 557,4 |
| 090 | R | −146,3 | 226,2 | 244,3 | 269,4 | 57,1° | 580,6 |
| 135 | L | 241,6 | 202,6 | 181,3 | 315,3 | 40,0° | 634,2 |
| 135 | R | 57,2 | 169,5 | 316,6 | 178,9 | 71,4° | 524,6 |

## Obiettivi IK

Ho registrato gli argomenti di Posa.due e verificato che la ricostruzione geometrica restituisca il ginocchio entro 0,01 mm. Nella stessa catena ho poi sostituito un ingresso per volta con quello dello stesso lato in 090, senza alterare la posa nel gioco. L'obiettivo è la posizione della caviglia **relativa all'anca**. Comprende lo spostamento del bacino rispetto agli sci. Non permette da solo di attribuire la causa al piede o al bacino presi singolarmente.

| Femore XY | Effettivo | Solo obiettivo 090 | Solo guida ginocchio 090 |
|---|---:|---:|---:|
| 045 L | 203,3 | 232,3 | 199,2 |
| 045 R | 324,9 | 277,8 | 321,3 |
| 135 L | 315,3 | 248,8 | 305,6 |
| 135 R | 178,9 | 260,4 | 177,8 |

In 045 la caviglia R è a −342 mm di lato e solo 9 mm avanti all'anca, la L a −94 e +212 mm. In 135 la L è a +329 e +10 mm, la R a +81 e +210 mm. Primo punto da verificare per la proporzione, il vettore anca-appoggio nella posa di curva prima di Posa.due. In 090 resta una differenza perché la posa è dinamica anche quando il comando attraversa zero.

## Geometria e pesi

Stessa topologia, scambio in memoria della sola posizione a riposo o dei soli pesi con relativi indici ossei. Spostamento quadratico medio in mm sui 3666 vertici della tela a quota 540–850 mm della base. Gli effetti non si sommano linearmente.

| Foto | Solo geometria | Solo pesi | Insieme |
|---|---:|---:|---:|
| 045 | 5,2 | 19,2 | 21,0 |
| 090 | 5,0 | 19,9 | 21,9 |
| 135 | 5,1 | 20,5 | 22,4 |

Per misurare il bordo interno, la prova interseca la tela proiettata con due verticali. Una passa a metà fra le ginocchia, l'altra a metà strada fra questa prima verticale e il ginocchio del femore più lungo in proiezione. Le terne in uscita indicano le due quote e l'inclinazione del tratto. L'angolo non è quello dell'osso.

| Foto | Base | Solo geometria | Solo pesi | Dopo |
|---|---:|---:|---:|---:|
| 045 | 38,0° | 41,4° | 33,8° | 34,9° |
| 090 | 20,1° | 21,0° | 37,9° | 38,1° |
| 135 | 34,0° | 36,5° | 28,9° | 30,5° |

In curva i pesi nuovi abbassano il centro e appiattiscono questo tratto, mentre la geometria da sola lo inclina leggermente di più. In 090 i pesi hanno l'effetto opposto. La variazione del pantalone non spiega il cambio di lato dello scorcio.

## Riproduzione e limiti

`node prove/mondo-ik43.mjs` dalla radice con Node 24, i due commit Git disponibili e le risorse comuni originali. Il test legge le differenze da Git, espone in memoria le funzioni private e cuce solo il pantalone vicino. Usa abito della sciatrice 43, taglia 2, vestito 217, AltriSciatori.muovi, matrici del corpo, velocità 9, raccolta 0,55, 60 Hz. Quote da dopo-turchese-corpo.json, identiche fra i binari del confronto. Verifiche superate sui due commit.

È una misura CPU prima di snoda e delle pieghe GPU. La proiezione locale isola lo scorcio senza prospettiva, pendenza trasversale, occlusione della giacca o pannelli sovrapposti. Non misura gli angoli in pixel delle foto. Nessun avvio del gioco, browser o workflow.
