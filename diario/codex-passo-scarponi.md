# A piedi con gli scarponi da sci e da tavola

A peaceful-heisenberg-54f1tc: ho studiato il ramo a `589d41d`, poi il limite delle orme ripetute di `2834a99`. I due agganci per `src/a-piedi.js` sono preparati come patch di lavoro separata e verificati su una copia. I file del ramo restano intatti. La prova usa il suo `Passi`, la sua `andatura` e la cattura di movimento esistente.

## Modulo

In `src/passo-scarponi.js`, `avanzaScarponi` adatta la frequenza del ciclo quando la falcata porterebbe il gambale a fine corsa. La velocità e la posizione del giocatore restano quelle della fisica. Rimangono di Passi le impronte nel mondo, le svolte da fermo e gli eventi al contatto. `passoScarponi` interviene dopo andatura, prima delle azioni. Usa gli orientamenti fissi già gestiti da Sciatore e li rilascia per il salto e la caduta.

- La suola poggia sul battistrada dai profili di `scarponi.js`. L'appoggio ruota dal tacco alla punta sul piano inclinato anche di traverso. Lo scarpone da tavola accompagna una rullata maggiore.
- Il peso passa dalla gamba in appoggio alla successiva. Le ginocchia seguono le punte. Il bacino rispetta la lunghezza delle gambe e le mani mantengono la loro quota relativa. Sul ghiaccio i passi si accorciano, il bacino scende e le braccia si aprono quando si perde aderenza.
- Nella fresca il piede entra nell'orma e comprime la neve. Per uscire sale prima il tacco. Si recupera la profondità già sottratta da Pedone al corpo intero. Oltre 40 cm la punta può trascinarsi nella neve.
- Non sono cambiati `Marcia.leggi`, la lettura del corpo, i comandi e la fisica. Si riusano le pendenze longitudinali a terra. Si aggiungono quattro letture di quota in doppio appoggio, sei con un piede in aria e otto in sospensione di corsa.

## Prove

`node prove/passo-scarponi.mjs` usa il vero scheletro del giocatore e i vertici dei due battistrada. Su 2.860 fotogrammi a 30 e 60 Hz sono stati controllati 1.234 appoggi nuovi in cammino e corsa da 0,72 a 5 m/s. In traverso a 1,35 m/s il punto più basso della suola rispetto al terreno passa da −23,37 a −0,25 mm sugli sci e da −55,21 a −0,43 mm sulla tavola. Con 24 cm di affondo ho misurato la massima luce sotto il piede durante il recupero.

| Scarponi | Prima, mm | Dopo, mm | Picco verticale del bacino tra fotogrammi prima e dopo, mm |
| --- | ---: | ---: | ---: |
| Sci | −59,58 | 30,82 | 37,91 → 10,71 |
| Tavola | −55,08 | 30,90 | 37,91 → 9,61 |

Altre sei sequenze da dieci secondi verificano gli obiettivi delle gambe in avvio, cambio di direzione, ingresso nella neve, corsa, ghiaccio e arresto a 30, 60 e 120 Hz. Sempre 28 eventi di appoggio con gli scarponi da sci e 27 con quelli da tavola. Fermandosi a metà recupero a 120 Hz il piede rigido scattava verticalmente di 89 mm in un fotogramma. Ora resta entro 11 mm.

La prova legge direttamente `src/posa-piedi.js` appena presente. Prima che il ramo di Claude entri in main si può preparare la sua copia di studio con i percorsi relativi adattati.

```sh
mkdir -p prove/uscite
git show origin/claude/peaceful-heisenberg-54f1tc:src/posa-piedi.js | sed "s|from './|from '../../src/|g" > prove/uscite/posa-piedi.js
node prove/passo-scarponi.mjs
```

## Integrazione e limiti

La patch locale `prove/uscite/passo-scarponi.patch` sostituisce la chiamata a `passi.passo` con `avanzaScarponi(this, dt, this.stato(), (i, f, q) => this.posato(i, f, q), cadenza, aTerraPer)`. Aggiunge `passoScarponi(F, this, o, aTerraPer(o.v))` dopo `andatura`. La camminata si vedrà in gioco dopo l'integrazione di Claude e di questi agganci. Sul legno la prova usa il segnale di interno, ma la locanda attuale disattiva il pedone e le terrazze sono solidi. Per provarlo in gioco occorre un vero piano di legno percorribile che indichi la superficie.

Su PC e Pixel controllare di profilo una partenza lenta, una fermata col tacco sollevato, la corsa su ghiaccio e l'attraversamento del bordo pista. Verificare anche la guardia, l'ingresso in locanda, gli sci in spalla e il ritorno sugli attacchi. Le prove numeriche sono su piani inclinati. Servono ancora riscontri visivi sui gradini, sui salti e nei cambi di scena.

## Arresto nel passo e passaggio fra superfici

`node prove/passo-scarponi-raccordi.mjs` usa le quote delle caviglie richieste al rig, prima della cinematica inversa. Prova 16 fasi di partenza per ciascuna attrezzatura a 30, 60 e 120 Hz, con la neve e la molla di affondo di `neveSotto`. Ho limitato la velocità di discesa del piede nel passaggio fra camminata e riposizionamento sul posto. Nessun ritardo sui comandi. I 288 arresti e i 96 cambi di manto passano. A riposo il piede resta fermo. Ecco il massimo salto verticale per fotogramma, in millimetri, durante l'arresto a 60 Hz.

| Fondo | Passi di partenza | Con scarpone da sci | Con scarpone da tavola |
| --- | ---: | ---: | ---: |
| Battuta | 72,24 | 17,60 | 16,39 |
| Fresca | 240,10 | 30,00 | 28,90 |
| Ghiaccio | 72,24 | 17,60 | 16,40 |

Nel tragitto a 1,47 m/s dalla battuta alla fresca, ritorno e passaggio su ghiaccio, il massimo di velocità verticale del bacino rimane entro 1,21 m/s nelle tre frequenze. A 30 Hz nella fresca lo scarpone rigido può ancora scendere di 60,16 mm tra due fotogrammi. Valutare il gesto su Pixel a frequenza variabile.

## Studio ravvicinato rigiocabile

```sh
node prove/passo-scarponi-studio.mjs --nodo
L=760 PORTA=5420 node prove/passo-scarponi-studio.mjs prove/uscite/studio-passi
SEQUENZA=16 L=760 PORTA=5420 node prove/passo-scarponi-studio.mjs prove/uscite/ciclo sci-fresca tavola-fresca
```

`prove/pose-scarponi.mjs` fa percorrere ai due sistemi la stessa traiettoria a 1,02 m/s e completa ogni lotto di impronte prima dello scatto. La tavola e gli sci lasciati a terra sono esclusi. La prova in Node ha verificato 256 coppie di fotogrammi, stessa fase e stesse orme. Campionando un vertice ogni sette, i punti dello scarpone sopra la neve rimangono entro l'89% del semiquadro. Al fotogramma 54, con 24 cm di affondo, la luce sotto la suola sinistra passa da −67,1 a +30,6 mm sugli sci e da −54,8 a +30,7 mm sulla tavola. La prova WebGL usa un unico server per i due stati. Le tre foto standard per attrezzatura e manto sono appoggio del tacco, spinta e recupero.

Il [confronto in studio](../prove/fogli/codex-passo-scarponi.jpg) mostra la stessa fase del passo in neve fresca con entrambi gli scarponi e sulla battuta. La posa di riferimento proviene dal lavoro di Claude sulla camminata, ancora separata da main.
