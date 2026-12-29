# Braccia in studio, banco privato dell'allaccio

Ramo codex/mondo-braccia-studio da b3573c2b, main già incluso. Preflight su novità, PR, sovrapposizioni e rami Claude. Il solo nuovo modulo è prove/mondo-braccia-studio.mjs. Nessuna modifica a mondo-zip-npc.mjs, sorgenti del gioco o workflow.

## Innesto per il coordinatore

Nel tuo prove/mondo-zip-npc.mjs importa dal lato Node.

```js
import {studioBraccia} from './mondo-braccia-studio.mjs'
```

Per ogni pagina, dopo pronto e prima del ciclo delle viste, apri una sessione. Mantieni prepara, muoviFermo, mira, controlli e salvataggi come sono. Nel ciclo sostituisci solo la chiamata a page.evaluate(scatta,...) con braccia.foto(scatta,...). Chiudi prima del video e di page.close(), anche se salta un'asserzione.

```js
const braccia=studioBraccia(page, allaccio && pista && fase==='dopo')
try {
  for(const v of campioni.filter(q=>(q.tipo==='pista')===pista)){
    // ... prepara, eventuale indossa e riferimento già presenti ...
    const {png,...dati}=await braccia.foto(scatta,v,mira,riferimento??null)
    // ... controlli, risultati e salvataggi già presenti ...
  }
} finally {
  await braccia.chiudi()
}
```

Sul Mac con i server Vite della prova già attivi, CHROME impostato e una directory di destinazione nuova.

```sh
ALLACCIO=1 node prove/mondo-zip-npc.mjs --mac 5410 5420 "$PWD/prove/uscite/mondo/attacchi-braccia"
```

La fase prima chiama direttamente lo scatto e può usare una base senza braccia-seduta.js. La fase dopo richiede il modulo b3573c2b e lo stesso checkout per Node e il server dopo. Il banco passa al browser una volta per taglia e livello i sette campioni prodotti dai costruttori privati di folla.js in una copia Node in memoria. In pagina usa gli import Vite della regia delle pose e del modulo braccia. Nessuna sostituzione di F.figura o di metodi condivisi.

## Cosa controllare

- Nel banco di partenza le nove viste a posa 6 piena devono avere braccia.deltaMaxMm pari a zero. Il campo è il massimo della correzione di una componente rispetto alla base dei morph, in mm. Non misura distanze di contatto. Confronta anche pesi, camera, matrice della radice e triangoli a parità di vista.
- Ogni Mesh è nuova. Lo stato sopravvive per seme, taglia e livello. Usa fotogramma 0 all'inizio di ciascuna sequenza e avanza nello stesso ordine per ciascun livello. La sequenza deve includere il passaggio a guarda. Per impostazione predefinita rientro è attivo quando window.regiaTavola.i coincide con v.seme e fai è guarda. Puoi passare v.rientro esplicito, in particolare false dopo cinque secondi. braccia.scritto falso può indicare che l'apertura è stabile.
- I 90 quadri della base mostrano soltanto un secondo di guarda e l'ingresso parte dai pesi nulli. Per osservare il rilascio, consigliati 180 quadri a 30 Hz della 87 con allaccia 0–59, guarda da 60, v.rientro vero solo 60–149. Per 7↔6 usare la 45 con un secondo iniziale in seduto e peso 7 inizializzato, due di allaccia e ritorno a seduto. Aggiornare nel proprio copione i conteggi delle viste e dei video se si aggiungono quadri. Il modulo non decide né tempi né pesi.
- La copia privata profonda per persona e livello include indici, attributi e morph per isolare anche dispose. È una scelta del banco, costosa per la folla. La regia mantiene la geometria condivisa. La prova non misura costi GPU e non verifica il rendering.

## Proposta per i proprietari cloud della regia

In src/folla.js esporre una fabbrica locale collegata a braccio, nuovoBanco e CORPI. Conservare una tabella per geometria e livello. Attenzione a src/folla.worker.js e src/officina.js, che consegnano zone in Uint16Array privo di flatMap. Passare alla fabbrica la vista di sola lettura usata qui con Array.from(g.userData.zone), oppure adattare la sola indicizzazione in preparaBraccia. Non modificare la geometria di F.figura.

In src/gente-pista.js solo per forma ferma e tavola, leggere i pesi dopo this.pesi in muoviFermo. Riconoscere il passaggio effettivo da scarponi a guarda e mantenere il segnale durante il rientro. Continuare gli aggiornamenti con false alla fine. Posizione e normale private per persona e livello. Conservare tinta e attributi di misura. Ripristinare prima di vestiForma e al riciclo, azzerare lo stato fuori scena. Evitare di liberare buffer condivisi o di clonare tutti i morph per la folla. Verificare separatamente il costo prima di collegare. Nessuna modifica richiesta a tecnica.js o agli shader.

## Verifica leggera

```sh
node --max-old-space-size=256 --v8-pool-size=1 prove/mondo-braccia-studio.mjs
```

Su ciascuno dei tre livelli della taglia 8, due Mesh condividono la stessa base. La 45 è a metà 7→6, la 87 entra in guarda con peso laterale. Controllati isolamento, smontaggio separato, nuova Mesh al quadro successivo, azzeramento e chiusura con entrambe montate, due dispose privati per livello. Gli array originali di posizione, normale e relativi morph rimangono identici. Provate zone Uint16Array ai livelli 0 e 2 e Array al livello 1. Sul vicino simulati anche il percorso inattivo, lo scatto riuscito, l'eccezione di scatto e il cambio esterno di geometria tramite un adattatore Node degli handle. Nessun browser, Mac o workflow avviato. Il controllo a secco ALLACCIO=1 della versione di mondo-zip-npc.mjs in b3573c2b ha verificato 99 viste.
