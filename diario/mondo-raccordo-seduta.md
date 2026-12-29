# Raccordo fra seduta e allaccio

Revisione separata da 9851413d. Nessuna modifica al gioco. Per ripetere da questa revisione usare Node 24 dalla radice con f6f33d3b disponibile in Git.

    node --max-old-space-size=256 --v8-pool-size=1 prove/mondo-raccordo-seduta.mjs

Il banco legge solo src/braccia-seduta.js di Pascal da Git. Usa il modellatore della base per le maniche e i guanti, esponendo tre nomi interni in una copia in memoria senza installare hook. La regia usa gli import ordinari. Nessun uso di maniAllaccio. Il commit 9851413d in sé contiene solo diario e prova. Il confronto include i cambi di abiti e fondo giacca dei suoi antenati.

## Risultati

Taglie 8 e 9, livelli 0, 1, 2. Intersezioni spigolo-triangolo in entrambe le direzioni. Orlo significa banda 0 del busto, busto indica le bande 1–3. Altro raggruppa scarpa, tavola, casco, viso e maschera. Per ciascun gruppo la stampa riporta quadri con incroci prima e dopo, quanti hanno più coppie e il primo indice peggiorato. Una coppia è un contatto geometrico, non una misura di profondità o prova di difetto visibile.

- 33 campioni pieni per verso. Nessun incrocio residuo delle braccia con gli ostacoli elencati. Al livello vicino i quadri guanto-gamba scendono da 25 a 0 e manica-gamba da 20 a 0 in ciascun verso. Estremi identici. Nei campioni confrontati pesi invariati, posizioni e normali esterne agli arti identiche, quindi orlo e bacino conservano anche eventuali difetti preesistenti.
- Regia muoviFermo a 30 Hz. La 45 parte con un secondo seduta, due di allaccio, tre seduta. Campionati i primi 15 quadri e poi ogni quinto per ciascuna transizione. Nessun incrocio residuo nei 24+30 campioni. La 87 parte da pesi nulli, due secondi di allaccio e tre di guarda. Nei campioni a 1,5 e 2 secondi la distanza massima dalla cinghia sul vicino è 4,369 mm fra le due regie.
- Nei 90 quadri consecutivi di guarda della 87 con rientro attivo, LOD 0, guanto-gamba 41→0 quadri, guanto-orlo 15→1 e manica-orlo 78→9. Guanto-busto 17→15 ma in 15 quadri a partire dal 76 aumentano le coppie. Al quadro 90 passano da 4 a 8. Anche manica-busto aumenta in due quadri sul vicino e quattro sul medio. Manica-orlo resta in 55 quadri su 90 al livello 1. Nessun aumento delle coppie con la sola banda 0 nei campioni esaminati.
- A cinque secondi togliere il flag a parità di pesi sposta il massimo di 7,564 mm in X e riporta otto coppie guanto-gamba sul vicino. Controllo ulteriore ogni secondo tra 6 e 12 sulla taglia 8 vicina. A 7 s la correzione ancora attiva porta manica-busto da 94 a 102 coppie mentre manica-orlo passa da 10 a 0. La sola fine dei pesi di allaccio non stabilisce un termine sicuro.

## Integrazione da affidare ai responsabili

Limitare inizialmente al tragitto seduta–scarponi e inverso con rientro falso. Il flag separato per guarda richiede una gestione della fine prima di abilitarlo. Evitare sia un timeout netto sia una correzione permanente del cambio di peso. Valutare una dissolvenza locale della sola apertura con controllo delle collisioni dopo lo scarico. Non provata qui.

In src/folla.js esporre una fabbrica locale che usi braccio, nuovoBanco e CORPI, con tabelle di preparaBraccia condivise per geometria e livello. In src/gente-pista.js solo per n.tavola e forma ferma, dopo this.pesi in muoviFermo, leggere i pesi originali e lo stato effettivo n.pose.nome (scarponi, non il solo n.fai). Mantenere lo stato fino alla fine della miscela anche quando il nome cambia. Posizione e normale private per persona e livello, mai sovrascrivere la geometria condivisa di F.figura. Conservare attributi di misura, morph e tinta e ripristinare la base al cambio di forma in vestiForma e al riciclo. Gestire la proprietà delle risorse private. Nessun intervento necessario su tecnica, orlo, bacino o misure per questo raccordo.

Limiti del banco. Nessun rendering o verifica dei costi GPU, delle deformazioni shader o delle autocollisioni complete. I contatti manica-busto possono comprendere la cucitura. Le due taglie sono provate con gli stessi pesi di regia. Nessun esame di tutte le identità o di tutte le frequenze.
