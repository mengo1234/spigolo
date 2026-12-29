# Abiti e corpi con rete instabile

A persone: in `src/persone-corpo.js` una richiesta di corpi, vestiti o trame fallita lascia spazio al tentativo successivo. Chiamate contemporanee condividono ancora i dati e un vecchio caricamento concluso in ritardo non può sostituire le trame della qualità attuale.

A pubblicazione: in `vite.config.js` i due supplementi di cuciture della tuta restano nella lista offline. Una loro assenza durante la prima installazione lascia disponibili gli abiti di base. Quando tornano in rete li memorizza la prima richiesta riuscita. Il file dei corpi resta obbligatorio per attivare la nuova cache.

Dopo la build, `node prove/tute-offline.mjs` controlla il service worker generato e ripete la richiesta dei modelli e delle trame con una prima interruzione. `node prove/voci-offline.mjs` controlla i due formati della cache delle voci. Sul telefono restano da provare un’interruzione durante l’ingresso al rifugio e il riavvio in modalità aereo.
