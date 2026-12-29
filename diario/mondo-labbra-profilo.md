# Labbra di tu e maestro

Ramo codex/mondo-labbra-profilo dal commit 54ab488d, figlio di 2cfbf3fa con main 01fb7b9e. Controllati novità, PR, sovrapposizioni e prenotazioni. Labbra, voce e visemi del tema Q restano riservati. Intervento nel solo bordo-labbra di Codex locale.

## Difetto e intervento

La serie 52434434623 mostra una riga di smalto a riposo e due frammenti nella bevuta del maestro. Precede la correzione dei canini. Non ho trovato nuove macro di profilo di 54ab488d. Sul modello di quel commit al centro restano circa 0,20 mm di apertura su tu e 0,14 mm sul maestro. La riga chiara a riposo è compatibile con l'arcata superiore vista nella fessura. Nei campioni CPU non ho trovato triangoli di denti passanti attraverso il labbro inferiore.

In src/bordo-labbra.js le due metà della spline condividono la linea media a riposo con il lembo superiore appena avanzato. L'apertura e il sorriso recuperano lo scarto nel rispettivo bersaglio. Un passaggio di media locale sui 48 punti e sugli stessi delta attenua le variazioni di tangente, poi si inseriscono i punti medi come prima. La pelle e la parete interna conservano coordinate coincidenti. Nessun triangolo aggiunto e nessun calcolo per fotogramma. Guardiano sulle due basi giocabili prima della spline (1721 e 1724 punti), da ricontrollare se si riesportano le teste. Nessun intervento su denti, parlato, volti.js o moduli di Claude.

## Verifica ripetibile

Dalla radice del nuovo ramo, in serie, con Node 24 e storia Git per le due basi.

```sh
LABBRA_BASE=2cfbf3fa node prove/mondo-labbra-profilo.mjs
LABBRA_BASE=54ab488d node prove/mondo-labbra-profilo.mjs
node prove/mondo-labbra-profilo.mjs
LABBRA_MAC=secco node prove/mondo-labbra-profilo.mjs
```

Per ciascuna testa, 23 pose. Riposo, salita e rilascio del sorriso a 60 Hz ai fotogrammi 0, 2, 5, 12, 25 e 35, poi bersagli m/a/i/o/u di attori.js senza rabbia né audio e intermedi a metà percorso. Questi ultimi verificano forme e combinazioni, non il sincronismo di una battuta. Nessuna intersezione fra i 1664 triangoli delle arcate e la pelle esterna della zona orale nelle tre versioni. Escluse le pareti interne della cavità. I raggi partono dai 960 vertici delle arcate verso sette posizioni della camera a 28 cm. Un raggio libero indica una possibile esposizione, anche se un altro dente lo nasconde. Non è un conteggio di pixel bianchi.

| Raggi senza pelle davanti | 2cfbf3fa | 54ab488d | Raccordo |
|---|---:|---:|---:|
| Tu a riposo | 42 | 54 | 0 |
| Maestro a riposo | 30 | 27 | 0 |
| Tu su m | 44 | 46 | 0 |
| Maestro su m | 29 | 28 | 0 |

Picco della deviazione fra lati consecutivi dell'anello in 3D entro 17 mm dall'asse sulle 23 pose, tu da 15,75° a 13,23°, maestro da 7,44° a 7,16°. È una misura di geometria. Restano da verificare eventuali scalini dovuti a texture, ombre o campionamento. Superati anche mondo-commissure, mondo-canini, mondo-bocca, mondo-sorriso, mondo-lingua e mondo-viso senza variazioni di soglia.

## Mac

Usare la prova dal nuovo ramo per entrambi i server di sviluppo. CHROME impostato come nello studio. Eseguire il primo comando mentre la porta 5410 serve 54ab488d e il secondo quando serve il nuovo commit.

```sh
PORTA=5410 ANGOLO=metal LABBRA_MAC=prima node prove/mondo-labbra-profilo.mjs
PORTA=5410 ANGOLO=metal LABBRA_MAC=dopo node prove/mondo-labbra-profilo.mjs
```

142 JPG per versione in prove/uscite/mondo/{prima,dopo}-labbra-profilo con viste.json. Ultra, 1200×1200, bocca, luce interno, 28 cm, FOV 30°. Entrambi i lati a 65° in tutte le pose. Anche ±90°, ±35° e fronte a riposo, sorriso 35, rilascio 35, m e u. Lo studio applica i pesi della prova in memoria durante ogni scatto e verifica la corrispondenza. Riprese ordinate di pose, non un film a velocità reale. Piano verificato a secco su Windows, nessun browser, workflow o build. Resta la verifica indipendente su Mac.
