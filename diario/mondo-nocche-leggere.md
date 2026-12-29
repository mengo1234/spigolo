# Nocche della sagoma leggera

Ramo codex/mondo-nocche-leggere da 6a9b2a08 con origin/main 01fb7b9e già incluso. Assegnazioni in CANTIERE al coordinatore. Verifiche Git, novita.sh, PR e sovrapposizioni sui percorsi previsti. Nessuna collisione pubblicata rilevata sul modulo.

Il frontale zip/zip/dopo-leggera-43-2.png del Mac 52428554817 mostra la muffola piatta e il pollice angoloso attorno al manico. In dopo-turchese-leggera-12-diritta-2m.jpg le mani sono in gran parte coperte dai gomiti. Per il confronto servono il frontale originale e i due tre quarti a presa uguale.

In src/guanti-sagome.js riuso i cinque vertici esterni di tre anelli della muffola per due imbottiture, con depressione centrale di 2–4 mm sulla fila principale e avvolgimento più corto verso il mignolo. Il pollice corto segue più da vicino le dita e termina con diametro 3 mm invece di 8. Restano un volume unico per le quattro dita e un pollice distinto. Invariati attacco al polso, settori interni, manopola, asta, guanto della fila, mani senza bastone e livelli lontani. Nessun materiale, attributo, disegno o aggiornamento per fotogramma aggiunto.

## Prove seriali Node 24

- node prove/mondo-nocche-leggere.mjs e variante --base superate. La seconda riprende in memoria il solo modulo di 6a9b2a08 tramite git show. Sagome di pista 0, 2 (43), 6 (bambino), 8 e 9 (tavola), livelli 0, 1, 2. Totale 15 maglie e 435 pose. Tre maglie con variazioni di posizione, solo guanti vicini sugli sci. Gli indici, le zone, le UV e la lucentezza coincidono. 28.536 facce verificate sulle tre maglie interessate. Per mano col manicotto 127/63/40 vertici e 164/72/40 triangoli. Minimo radiale dei vertici del pollice nel riferimento della presa singola sempre 15,241 mm dall'asse. Appoggi interni centrali a 16 mm.
- node prove/guanti-sagome.mjs fallisce già sulla base e ancora dopo sulla manica, 57,451 mm contro soglia 30 mm alla riga 136. Non modificati maniche, raccordi o prova esistente. Su entrambe le versioni riporta 206.896 facce, zero inversioni, distanza massima di contatto 1,501 mm, pollice 1,820 mm, scarto punta sotto 0,0001 mm. Le asserzioni successive alla manica non vengono eseguite. Al coordinatore la verifica della sezione manica letta dalla prova.
- Nessun browser, workflow o build. Non misurati tempi GPU o di generazione. Verificare su Mac illuminazione delle nocche, transizioni e copertura del pollice con manico inclinato. Nessun voto locale.
