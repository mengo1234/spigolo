# Postura delle sagome in pista

Base 390d9e29, proposta Claude cadute a1f3fbf8. In src/folla.js ho mantenuto la posizione sportiva, le torsioni e le curve di partenza. La proposta completa portava due facce rovesciate in pantaloni-sagome (scia 0 e 2, livello 0, posa 18, gamba 1, indice 2001), oltre a superare i limiti di mondo-ginocchia. Recuperati entrambi i controlli senza cambiare le soglie. Restano modificati scia singola, le spinte 12 e 13 e la distensione 17. Nessun intervento su LOD o tempi.

node prove/mondo-postura-sagome.mjs confronta con git show 390d9e29 e con la stessa variante senza correzione della spalla. Prima -12,81 mm, senza compensazione +61,11 mm, ora -20 mm al puntale in entrambe le spinte. Polso del lato in appoggio +2,08 mm, angolo del gomito e lunghezze conservati. Il test richiede lo storico del ramo. Passano anche prove/pantaloni-sagome.mjs e prove/mondo-ginocchia.mjs. Da valutare su Mac di profilo, anche fra pose, prima di qualsiasi consegna.

## Verifica abiti di partenza

Mac 52438714784, 390d9e29 contro 01fb7b9e, quattro lavori verdi. Stesse viste prima/dopo nel giro, 185 corpo e 211 leggera. Non identiche fra giri per l'intera sequenza. Jason esclude la propria manica. Pantaloni e bacino vicini 5,5 a 7, ginocchia 4,5 a 6,3 con bande dentellate. Leggeri 5,5 a 6,5 pantaloni, 5 a 6 bacino con spigolo residuo, 5 a 6,5 ginocchia. Ascella e fodera 5 a 7 con lembi ancora visibili. Tavola in caduta 3 a 7 e in moto 5 a 6,5. Pascal su dettagli con stessa camera e proiezione fra gli ultimi due giri, muffola 6,3 a 6,9 e rinforzo 6,8 a 7,6. Fogli Spigolo-abiti-05, Spigolo-tavola-05, Spigolo-muffole-02. Tutto aperto e fuori main.
