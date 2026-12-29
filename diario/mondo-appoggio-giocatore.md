# Appoggio del giocatore sulla neve

Variante sperimentale giocabile su `codex/mondo-appoggio-giocatore`. Prima Mac `2e5bea22f041ba15db70e69acb8d57bda7907ab9`, dopo la punta del ramo. Main 01fb7b9e compreso. Controllati novita.sh, CANTIERE del coordinatore, PR, sovrapposizioni e rami recenti Claude. Nessuna modifica a camera, lettura corpo, fisica o file riservati.

## Modifica

- `src/anima.js` accorcia l'allungo iniziale delle braccia soltanto nella remata automatica in gioco, con leva sugli sci a terra, fuori caduta. Riduzione da 32% a 7,5% fra 3 e 6 m/s. La correzione sfuma entrando nell'uovo e fra 6 e 7 m/s. Il tasto conserva la fase originale, usata anche dal busto. Discesa verso 7 mm e ultimi 4 mm alla fase 0,24, rilascio tra 0,45 e 0,62.
- `src/sciatore.js` inoltra la quota opzionale al polso del protagonista. `src/presa-bastoni.js` la usa nelle due equazioni di altezza del puntale. In assenza della quota restano i 30 mm originali. Nessun filtro, ancoraggio persistente o allungamento del bastone.

## Riproduzione seriale Node 24

```sh
node --max-old-space-size=320 prove/mondo-appoggio-giocatore.mjs
node --max-old-space-size=320 prove/mondo-spinta-gioco.mjs
node --max-old-space-size=320 prove/mondo-spinta-gioco.mjs --inverti
node --max-old-space-size=320 prove/mondo-spinta.mjs
node --max-old-space-size=320 prove/mondo-spinta-gioco-film.mjs --secco
```

La prima prova include `mondo-puntali-pendio` con le soglie precedenti e l'animatore letto da Git a 2e5bea22. Usa la stessa geometria di gioco e il valore predefinito della quota per la base. Servono in Git anche le basi delle prove precedenti. In mondo-spinta-gioco e mondo-spinta-lenta la remata lenta ammette la nuova quota e l'arco delle braccia, restano i limiti di polsi, appoggi e caviglie e l'uguaglianza completa nei casi esclusi.

Tutte le prove sopra superate. A 3 m/s, 60 Hz, piano a 5°, impulsi 23 e 66 e avvio seconda remata 56. Il passo nominale sul pendio al 23 passa da 222,65/134,38 a 14,09/4,89 mm. Al 66 da 135,87/134,69 a 13,89/25,91 mm. Il riferimento sul piano orizzontale resta 222,838/134,559 mm al 23.

| Colpo e lato | Vertici entro 1 mm, proposta in memoria → gioco | Cammino in mm a quadri uguali, memoria → gioco | Picco gioco in fascia, mm/quadro |
|---|---|---:|---:|
| 1 / 0 | 20–29 → 23–28 | 172,05 → 129,96 | 25,88 |
| 1 / 1 | 20–30 → 23–29 | 102,02 → 59,91 | 27,28 |
| 2 / 0 | 64–71 → 66–71 | 145,81 → 125,18 | 34,17 |
| 2 / 1 | 64–72 → 66–72 | 154,84 → 112,82 | 28,76 |

Cammino fra i quadri 24–29 e 66–71. Il picco usa la definizione storica, entrambe le estremità del passo sotto la quota nominale richiesta più 1 mm. Prima il massimo era 41,89 mm nella proposta in memoria e 134,69 mm nel gioco. L'intervallo entro 1 mm usa invece la distanza minima dei vertici del bastone dal piano. L'appoggio ravvicinato dura meno. Nessun vertice sotto il piano nei campioni.

- Primo quadro entro 1 mm coincidente con l'impulso per entrambe le punte e i due colpi a 3 m/s a 30, 60 e 120 Hz e a 2, 4, 5 e 6 m/s a 60 Hz. A 6,5 m/s la quota è in transizione, restano circa 14 mm dalla neve. A 7 m/s sequenza invariata. Cammino e picco in fascia sotto la base in tutti i casi attivi campionati.
- 122 quadri esclusi identici nella sequenza alternata, inclusi webcam simulata con braccia mobili, gioco spento, leva assente, tavola, piedi, attrezzo assente, volo, caduta, uovo pieno e velocità alta. Stato di Anima confrontato quadro per quadro. Nella serie storica di prossimità a 3 m/s sotto 31 mm e spinge > 0,74 rimangono 11 campioni a 30 Hz, 23 a 60 e 47 a 120. Scarto caviglie sotto 0,01 mm.
- Film secco con gli stessi cali di busto in 83,3 ms, 8,96° fra i colpi e 9,13° dopo il secondo.

## Limiti per la verifica Mac

Nessuna ripresa locale o esecuzione workflow. Da confrontare profilo e recupero con il copione di 53d8facd già nella base. Verificare anche la durata ridotta dell'appoggio, la traiettoria laterale e il ritorno delle mani in accelerazione. Il modello non vincola la punta a un punto fisso e usa il piano degli sci. Neve irregolare, diverse attrezzature, accelerazione reale e latenza del dispositivo restano da verificare.
