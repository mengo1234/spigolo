# Raccordo della piantata per Claude

Base isolata f328a236 della ripresa Mac 52418613689. Il blob di src/pianta-pista.js è 20a20a7aea5c043d0d52e3ec586e4bfddf04c91e anche su origin/claude/spigolo-cadute e origin/claude/spigolo-mac-cadute alla verifica. Nessun aggiornamento dello stesso gesto trovato sui rami Claude pubblicati. Il merge di main qui cambierebbe la base assegnata. Solo prove e diario.

## Ripetere

Dalla radice con Node 24.19 e le dipendenze del progetto, una prova per volta.

```sh
git apply --check prove/mondo-raccordo-piantata.diff
node --max-old-space-size=384 prove/mondo-raccordo-piantata.mjs
```

Per stampare anche i valori Mac originali passare come unico argomento il percorso a piantata/dopo-polsi-npc.json della prova 52418613689. Le foto 050, 051 e 053 mostrano il passaggio della mano davanti al busto. Nel log, fotogrammi 51–53 a sinistra e 123–125 a destra, passi del polso rispettivamente 45,91 / 59,29 / 0,00 mm e 45,81 / 59,01 / 0,00 mm. Il puntale sale di 74,01 e 73,83 mm in un fotogramma. Il log non contiene il quaternione della mano.

Il diff è l'unica proposta di modifica. La prova verifica il contesto delle righe, carica due volte in memoria il modulo reale e commuta solo piantaInCurva. Usa arcoPista, morph, posa, mano e matrice dell'asta di produzione sulla sciatrice 43. Nessuna scrittura in src. Claude può controllare il diff sul suo ramo con git apply --check. Non è stato applicato al gioco.

## Intervento proposto

- Avvicinare il puntale alla neve già in porta e accorciare l'arretramento del polso sul raggio di presa.
- In carico conservare la stessa ancora nel mondo. La spinta concorrente cede il puntale attivo in proporzione al contatto. A 6 m/s e 60 Hz l'errore di posizione dell'asta rispetto all'ancora arrivava a 31,145 mm sul piano.
- Al distacco usare l'ultima posizione locale risolta, avanzare subito il tempo di richiamo e risolvere ancora il polso sulla sfera. Prima si sommavano il moto oltre soglia e un secondo arretramento, mentre il polso restava congelato. Nessun filtro temporale, lettura del giocatore o intervento sulla camera.

## Misure Node sul piano

A 60 Hz, 10 m/s. Le tre distanze del polso sono ingresso, ultimo carico e primo richiamo. Angolo della mano da P.R e salto verticale della punta al primo richiamo.

| Lato | Polso base → proposta (mm) | Mano (°) | Punta (mm) | Massimi intera curva nella proposta (mm / °) |
| --- | --- | --- | --- | --- |
| S | 45,93 / 58,84 / 0 → 13,12 / 26,54 / 11,80 | 13,56 → 3,81 | 73,53 → 20,08 | 33,73 / 8,30 |
| D | 45,83 / 58,84 / 0 → 13,02 / 26,54 / 11,69 | 13,51 → 3,65 | 73,52 → 19,93 | 35,47 / 8,32 |

A 30, 60 e 120 Hz, 6, 8, 10, 12 e 14 m/s, entrambi i lati. La prova pretende identità esatta delle ancore preesistenti e deriva dell'asta sotto 0,01 mm. A 10 m/s e 60 Hz slittamento massimo misurato 0,0010 mm, quindi zero al centesimo. Quando il carico dura un solo fotogramma è misurabile solo la distanza dall'ancora. A 30 Hz e 12 m/s a destra la base salta il carico per arrotondamento mondo-locale. La tolleranza di 1e-8 m recupera il campione 62. Nessun confronto di distacco attribuito alla base per questo caso. Negli altri 29 casi sono verificati anche i massimi di spostamento e rotazione sull'intera sequenza.

CPU Windows con process.threadCpuUsage, 210 ingressi reali a 60 Hz ripetuti 8000 volte per serie, due riscaldamenti e sette serie alternate. Mediane base 158 e proposta 167 ns/chiamata (+9 ns, circa +5,7%). Intervalli 140–168 e 149–195 ns. Include ripristino degli ingressi, esclude IK, disegno e resto del gioco. Differenza vicina alla granularità del timer, da ricontrollare sul Mac.

Resta il confronto in gioco a parità di camera e pendenza, in particolare 47–58 e 119–130, e la cessione a un altro gesto durante il richiamo. La prova su piano non riproduce le normali del pendio, la cinematica completa a velocità diverse o il costo di un fotogramma Mac. Nessun browser o workflow avviato.
