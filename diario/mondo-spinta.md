# Spalla e gomito del protagonista nella doppia spinta

Ramo codex/mondo-spinta da origin/main 158b1255, integrato codex/mondo-presa 63a19ab3. Confronto sulla base unita a96ccb9d. Il preflight non ha trovato sovrapposizioni sui tre file del tema. Nessuna modifica ai moduli Claude o cloud.

## Fotogrammi e misure iniziali

Ho esaminato la serie dopo-spinta e dopo-rapida del Mac 52403909211. Di lato il braccio passa dalla presa in avanti (18–24) al gomito dietro il fianco (34–41) e torna avanti al 53. Ho seguito questi intervalli sullo scheletro per distinguere l'angolo del gomito dal movimento del busto. Nella spinta normale il gomito restava flesso di circa 38–40° fra i fotogrammi 22 e 38. Nel recupero l'oscillazione del passo sommava una seconda flessione in avanti del busto mentre le mani risalivano.

## Modifiche

- src/anima.js. Il tiro automatico accelera e rallenta alle estremità della corsa. L'avambraccio guadagna estensione sul braccio durante il tiro e inizia il ritorno al 54% del ciclo, l'omero al 59%. Interpolazione dell'angolo e del raggio nel piano sagittale durante il recupero. Il petto accompagna il carico della doppia spinta tramite il peso del comando già presente in Anima. Il ciclo delle gambe, l'impulso fisico e la lettura della camera restano quelli del gioco.
- prove/mondo-spinta.mjs. Due colpi per ritmo a 30, 60 e 120 Hz, entrambe le braccia, poi passaggio dal gesto automatico alla posa letta con due direzioni opposte consecutive. Usa le articolazioni del giocatore caricato da giocatore-nodo. Verifica lunghezze, presa, orientamento del bastone, contatto, neve, polso e recupero.
- diario/mondo-spinta.md. Riscontri e copione di confronto.

Ho scartato l'interpolazione angolare anche durante la preparazione, che in una prima variante portava il guanto oltre la soglia della prova polsi. Ho conservato il raccordo iniziale e applicato il nuovo arco al ritorno. I limiti di mondo-polsi sono invariati.

## Confronto Node

A 60 Hz, due battute ai fotogrammi 12 e 72. Massimi sulle due braccia e sui due colpi. L'angolo della spalla è la rotazione dell'osso UpperArm fra fotogrammi in mondo-polsi. Il movimento dell'avambraccio nel recupero è misurato sulla direzione gomito-polso. La seconda flessione è l'aumento massimo di bustoAvanti rispetto al minimo raggiunto dal 56% del colpo fino alla sua fine.

| Misura | Normale prima → dopo | Rapida prima → dopo |
|---|---:|---:|
| Spalla, gradi per fotogramma | 7,99 → 6,86 | 15,46 → 12,74 |
| Avambraccio nel recupero, gradi per fotogramma | 9,16 → 6,80 | 16,64 → 11,88 |
| Polso nel recupero, mm per fotogramma | 81,25 → 62,84 | 144,21 → 110,52 |
| Gomito nel recupero, mm per fotogramma | 41,45 → 42,52 | 76,39 → 66,04 |
| Seconda flessione del busto, gradi | 5,46 → 0 | 6,47 → 0 |
| Guanto, gradi per fotogramma | 9,96 → 10,07 | 16,28 → 16,28 |

Le velocità di mondo-spinta sono riportate a 60 Hz. Fra il 25% e il 56% della fase, ciascun gomito guadagna almeno 9,73° di estensione nei sei casi. Il polso arriva a 34,95°. A 60 Hz gli impulsi restano ai fotogrammi 23 e 83 in normale, 18 e 78 in rapida. La prova in curva conserva i valori della base. Dopo la fine del colpo rapido il passo libero riprende a muovere il petto, da circa 50 a 51° fra i fotogrammi 37 e 40. Verificare anche questo tratto e il lieve aumento dei massimi del gomito e del guanto in normale.

Controlli dalla radice con Node 24, uno alla volta.

```sh
node prove/mondo-spinta.mjs
node prove/mondo-polsi.mjs
node prove/mondo-giocatore.mjs
node prove/mondo-dita.mjs
```

Per ripetere la misura sulla base usare mondo-spinta.mjs con --misura sul codice di a96ccb9d. L'opzione registra i valori senza applicare le nuove soglie di movimento. La verifica della camera passa al comando diretto senza racchettata da tasto nel nuovo input. La prova non include un uso contemporaneo dei due dispositivi.

## Riprese da confrontare

Sul Mac ripetere il copione mondo-film-polsi con camera, luce e posa della base. Confrontare normale 18–24, 34–41 e 42–60, rapida 14–18 e 24–44, poi il secondo colpo su entrambi i lati. Seguire clavicola, punta del gomito, raccordo manica-guanto e piantata. Aggiungere una vista posteriore di tre quarti per controllare la simmetria e una sequenza libera con colpi accodati. Le misure Node riguardano il modello e i vincoli. Nessuna nuova ripresa, prova Mac, build, valutazione o pubblicazione effettuata qui.
