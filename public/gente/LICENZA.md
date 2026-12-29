# Da dove viene questa cartella

Corpi, teste e mani derivano dai modelli Microsoft Rocketbox (licenza MIT, testo in `../atleti/LICENZA-Microsoft-Rocketbox.md`), rimodellati e semplificati.
Vestiti, capelli, cappelli, scarponi, pieghe e trame di stoffa sono fatti qui con `strumenti/gente/`: nessun modello né immagine da altri siti.

## I movimenti presi da persone vere

La camminata e la corsa (`src/passi-veri.js`) e il rialzarsi da terra (`src/rialzarsi.js`) vengono da riprese di persone vere, prese dalla versione ripulita di Nara Motion (github.com/Mateus-Az/nara-motion). Del suo codice non c'è niente. I dati sono stati tagliati, mediati, ridotti e portati sulle misure dei nostri corpi.

- **CMU Graphics Lab Motion Capture Database**, http://mocap.cs.cmu.edu: una delle camminate e il rialzarsi (140_01, 140_09). «The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.» Uso libero, anche dentro un prodotto; i dati da soli non si possono rivendere, nemmeno convertiti.
- **Open Motion Project**, ACCAD, The Ohio State University, https://accad.osu.edu/research/motion-lab/mocap-system-and-data, licenza CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/): due camminate e la corsa.

## Corsa in curva

In `src/curve-registrate.js` ci sono due cicli da [Nara Motion](https://github.com/Mateus-Az/nara-motion/tree/0d68cd70011d4cd627dd7264b7ff7136e3696755/data) generati con NVIDIA Kimodo e MotionBricks. I nomi nel catalogo sono `Kimodo mb_arc_2.9_r2.5_0_s1` e `Kimodo mb_arc_3.8_r4_0_s1`. Abbiamo estratto, adattato e ricampionato spalla, gomito, polso, orientamento della mano e alzata della caviglia con `strumenti/corsa-in-curva.mjs`. Nessun modello o peso distribuito. [Accordo NVIDIA](https://www.nvidia.com/en-us/agreements/enterprise-software/nvidia-open-model-license/).

Per le partenze e gli arresti in `src/partenze-registrate.js` abbiamo usato le sequenze della stessa versione di Nara Motion generate con NVIDIA Kimodo e MotionBricks. Le riprese sono `Kimodo mb_start_2.9_3_s1`, `Kimodo mb_start_4.6_0_s1`, `Kimodo mb_stop_2.9_3_s2` e `Kimodo mb_stop_4.6_1_s1`. Con `strumenti/partenze-corsa.mjs` abbiamo ritagliato e ricampionato braccia, bacino e inclinazione del busto, specchiando la partenza veloce per allineare gli appoggi. Restano le condizioni e le attribuzioni qui riportate.

## Saluto al rifugio

Il gesto in `src/saluto-registrato.js` combina il braccio destro di [Female1_D1_Urban.bvh](https://accad.osu.edu/sites/accad.osu.edu/files/Female1_bvh.zip) (fotogrammi 19–59 da zero) con lo spostamento del bacino e del torace delle sequenze `Kimodo idle_look_0` e `Kimodo idle_look_3` di Nara Motion sopra citate. La prima ripresa proviene da [Open Motion Project, ACCAD, The Ohio State University](https://accad.osu.edu/research/motion-lab/mocap-system-and-data), licenza [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Estrazione, cambio di scala e di riferimento, ricampionamento e rimozione della posa media in `strumenti/saluto-rifugio.mjs`. Oscillazioni della mano, dita e variazioni di ritmo sono originali di Spigolo.

I gesti di conversazione in `src/conversazione-registrata.js` provengono da [Open Motion Project, ACCAD, The Ohio State University](https://accad.osu.edu/research/motion-lab/mocap-system-and-data), licenza [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Nell'[archivio Female1](https://accad.osu.edu/sites/accad.osu.edu/files/Female1_bvh.zip) sono stati usati i fotogrammi 628–724, 990–1094 e 1110–1170 di `Female1_D3_ConversationGestures.bvh` e 42–166 di `Female1_D2_Wait.bvh` (da zero e un campione di margine per il filtro). `strumenti/conversazione.mjs` estrae polsi e gomiti rispetto alle spalle, normalizza le lunghezze e ricampiona a 15 Hz. Ritmo, adattamento alle sedute e alle prese, apertura delle dita e raccordi sono di Spigolo.

Avviso originale di Nara Motion, riportato per intero per includere anche i riferimenti alle catture di partenza.

```text
Nara Motion
Source code: Apache License 2.0, see LICENSE.
Motion data in data/: NOT covered by the Apache license. Each source keeps its own terms, below and in data/README.md.

CMU Graphics Lab Motion Capture Database, http://mocap.cs.cmu.edu
The data used in this project was obtained from mocap.cs.cmu.edu.
The database was created with funding from NSF EIA-0196217.
Changes: trimmed, mirrored, filtered, retargeted to this project's skeleton, resampled to 60 Hz.

Open Motion Project by ACCAD / The Ohio State University
https://accad.osu.edu/research/motion-lab/mocap-system-and-data
Licensed under CC BY 3.0, https://creativecommons.org/licenses/by/3.0/
Changes: trimmed, mirrored, filtered, retargeted to this project's skeleton, resampled to 60 Hz.

The 100STYLE Dataset, Ian Mason, Sebastian Starke and Taku Komura, 2022
https://www.ianxmason.com/100style/, https://zenodo.org/records/8127870
Licensed under CC BY 4.0, https://creativecommons.org/licenses/by/4.0/
Changes: side steps of the Neutral style only, trimmed, mirrored, chained, filtered, retargeted to this project's skeleton.

Generated motion: NVIDIA Kimodo and NVIDIA MotionBricks
Licensed by NVIDIA Corporation under the NVIDIA Open Model License / NVIDIA Open Model Agreement.
NVIDIA does not claim ownership of the outputs. No model, weight or skeleton file of NVIDIA is distributed here.
Kimodo's text encoder is built with Meta Llama 3.
Some generated takes follow the timing or key poses of takes from the CMU and ACCAD databases above.

three.js, https://threejs.org
Copyright three.js authors. MIT License. Installed from npm, not included in this repository.
```

## Angolazione nelle curve a sci paralleli

[Example of SO-SEE from Development of a static optimization method for musculoskeletal modelling of kinematic-coupled lumbar spine and its application to alpine skiing](https://doi.org/10.6084/m9.figshare.32150592.v1), Gao, Nan, Jin, Huitong, Wu, Wenze, Hu, Yuke, Ren, Gexue, Yang, Chun et al. (2026), The Royal Society. Dataset, versione 1, [scheda Figshare](https://api.figshare.com/v2/articles/32150592), [articolo](https://doi.org/10.1098/rsif.2025.0951).

I dati del deposito e la tabella adattata in `src/angoli-registrati.js` sono distribuiti con licenza [Creative Commons Attribuzione 4.0 Internazionale (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/) · [testo integrale della licenza](https://creativecommons.org/licenses/by/4.0/legalcode). La licenza permette copia, ridistribuzione e adattamento anche a fini commerciali, con attribuzione, collegamento alla licenza, indicazione delle modifiche e senza restrizioni aggiuntive. Nessuna garanzia né approvazione del gioco da parte degli autori.

Da `JointAngle_Spine.mat` abbiamo selezionato gli angoli delle ginocchia e le componenti di flessione e di piegamento laterale dei cinque segmenti lombari. Con `strumenti/angolazione-sci.py` abbiamo filtrato e convertito in gradi i canali, sommato le componenti lombari, allineato e specchiato sette semionde, mediato i versi con pari peso e raccordato gli estremi in nove campioni. In partita i profili vengono interpolati e adattati alla posizione dei piedi e alle proporzioni di ogni sciatore. Il codice MATLAB del supplemento ha una licenza distinta (MIT) e resta fuori dalla distribuzione.

## Teste nuove (`teste/`)
- Forma, denti, occhi, lingua ed espressioni: ricavati dal modello **GNM Head** di Google (github.com/google/GNM), licenza **Apache 2.0**. Modificati: persone nuove, misure ritoccate, maglia ridotta e impacchettata (`strumenti/volti-nuovi/`). Nessun viso è quello di una persona vera.
- Pelle (`f001_*`, `m002_*`): foto della **Microsoft Rocketbox Avatar Library** (github.com/microsoft/Microsoft-Rocketbox), licenza **MIT**. Modificate: tolti capelli dipinti, ombre e ciglia, rilievo ridotto ai pori.
- Capelli (`ciocche.png`) e iridi (`occhio_*.jpg`): fatti per Spigolo.
