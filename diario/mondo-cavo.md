# Cavo del ginocchio · codex/mondo-cavo

Diramazione da e533d6d9 nella copia dedicata. Dopo novita, controllo dei rami e sovrapposizioni, riservato il solo taglioCalzoni di src/sartoria.js con prova in prove/mondo-ginocchia.mjs. Fuori perimetro la fodera di 0201f359, gli shader, le ghette e il busto.

## Correzione

Il cavo si comprime durante snoda. La successiva piega può rovesciare altre facce oppure raddrizzarne alcune. A 45, 11 dei 14 triangoli inizialmente rovesciati sul retro erano entro 61 mm circa dal piano mediano. Il rialzo del cavallo dipende dalla distanza da quel piano. Spostare il tessuto senza accompagnarlo con i pesi ha portato in una prova da 95 a 110 i triangoli compressi a 90. Scartata anche la sola variazione dei pesi che lasciava inversioni in entrambe le pose senza un vantaggio stabile.

Nel taglio condiviso dei calzoni vicini il lembo interno posteriore rientra verso la propria gamba di al massimo 4 mm lungo x prima della vestizione. La rotazione sfuma dal centro a 90 mm in quel tratto. Raccordo continuo, nullo fuori dalla quota di lavoro 370–630 mm, stesso asse e stessa topologia. Nessuna selezione per NPC, posa o lato.

## Prove leggere con Node 24 dalla radice

`node prove/mondo-ginocchia.mjs --confronta` richiede e533d6d9 nella storia locale. Rilegge da Git la sartoria precedente, cuce le due tele e applica le stesse matrici e gli stessi indici alla sciatrice 43. Controlla topologia e posizioni, ossa e pesi della tela fuori da 320–700 mm. Selezione a riposo del modello precedente per evitare scambi di triangoli ai bordi. Retro 2081 facce tra 390 e 610 mm, di cui 719 nella fascia centrale 455–540 mm. Area invertita in mm² data dalla somma dei moduli delle proiezioni negative sulla normale media trasformata, corretta per la scala.

| Fotogramma | Retro invertiti dopo le pieghe | Retro sotto il 20% | Invertiti nella fascia | Area invertita nella fascia |
| --- | --- | --- | --- | --- |
| 45 | 14 → 12 | 31 → 28 | 14 → 12 | 127,86 → 103,60 |
| 90 | 16 → 12 | 95 → 91 | 13 → 11 | 107,37 → 86,42 |
| 135 | 23 → 22 | 89 → 84 | 19 → 19 | 493,79 → 435,73 |

In fascia a 45 escono 6209, 6265 e 6602, entra 5906. A 90 escono 6601 e 9614, nessuna nuova inversione. A 135 esce 6243, entra 5910. Sul lato x negativo a 135 i compressi in fascia aumentano da 57 a 58, sul positivo scendono da 20 a 16. Il totale dei rovesci davanti resta invariato nelle tre pose.

Superati anche `node prove/mondo-ginocchia.mjs` con selezione sul nuovo riposo (2083 posteriori, 720 centrali, un compresso in più a 135 rispetto alla selezione fissa), modalità `--base` su a12ecf41 e prove mondo-cosce, mondo-cosce-moto e mondo-taglio. Nessuna modifica alle prove di cosce o taglio.

La misura è una proiezione CPU con snoda e pieghe sul tessuto di base. Restano inversioni. La prova non copre ogni corporatura, tutti i pannelli o la resa delle ombre. Verificare su Mac lo stesso retro 90, il lato 45 e la curva 135, anche con altre corporature. Nessun avvio locale di browser, build o workflow.
