# Regia ripetibile della spinta

Nel confronto 52455137975 su 58f0f5ec, prima riuscita e dopo ferma al primo fotogramma. Scarto verticale di circa 6 micrometri sulla camera in profilo. Comandi, avventura e build superati. Non è accertato quale differenza fra gli avvii abbia provocato lo scarto.

Il banco riparte senza l'ultimo tempo di colloca della sessione interattiva e con le gobbe al valore comune di mezzogiorno. Ogni fotogramma registra prima la distanza e lo scarto angolare della camera ricalcolata. La ripresa si ferma se lo scarto supera 0,1 mm o 0,00002 rad. Entro questi limiti applica posizione e quaternione del fotogramma di riferimento prima del render. Resta obbligatoria l'uguaglianza esatta di camera, proiezione, comandi e busto tra versioni nel confronto PUNTALI. Nessuna modifica ai dati dello sciatore nel gioco, nessuna correzione delle coordinate dei puntali. Misure in dopo-spinta-misure.json.

Node seriale, mondo-spinta-gioco-film --secco e mondo-appoggio-giocatore superati. Il banco riproduce uno scarto di 6 micrometri e 0,000001 rad, conferma il ripristino esatto e respinge separatamente uno scarto di 1 mm e uno di 0,001 rad. Ripetere solo le due acquisizioni su Mac con lo stesso codice di gioco, stampa delle quote e verifica indipendente visiva.
