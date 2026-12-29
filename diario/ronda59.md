# Giro 59 · dalla pattuglia all’inseguimento

A persone: in `src/carabinieri.js` ho raccordato il passaggio da `src/pattuglia.js` come concordato in CANTIERE. Ho lasciato intatte le tre sagome di servizio e i tre profili già preparati, le geometrie, gli shader e i file delle altre chat.

Prima il rondista spariva e la prima figura disponibile ripartiva con sci neutri. In conduzione la mano poteva saltare di oltre mezzo metro. Da lontano anche l’orientamento poteva anticipare di una decisione la rotazione mostrata.

Ora l’inseguimento prende subito in carico la posizione, la velocità e la direzione visibile. L’inclinazione iniziale viene dai pesi correnti della curva normale e condotta, con il segno e la scala della caccia. Per un terzo di secondo il nuovo gruppo porta ancora la figura della ronda. I gesti rientrano gradualmente nelle pose disponibili a entrambi. Da fermo viene usata anche la posa di partenza. Se la figura vicina è ancora disponibile, il braccio rientra dall’ultima posa misurata sullo scheletro. Le interruzioni restituiscono la figura alla ronda. Il materiale torna al proprietario alla fine della caccia.

## Prove

`node prove/ronda59.mjs` controlla 48 passaggi. I due corpi 4 e 0 affrontano curve condotte a destra e a sinistra, la sosta a bordo pista e il gesto dell’alt. Ogni prova viene eseguita con la sagoma e con lo scheletro della pista. L’unità di controllo percorre il primo passo con la curva a zero, lo yaw logico e l’inizializzazione ordinaria di chi nasce direttamente nella caccia. A distanza la direzione in interpolazione è volutamente indietro di 0,27 radianti.

La tabella indica il maggiore spostamento locale in mm fra due fotogrammi, su bacino, mani, gomiti, ginocchia e solette. I tempi misti ripetono 1/30, 1/12, 1/60, 1/45 e 1/24 di secondo. Sono valori dei riferimenti di posa, privi della traslazione sulla pista. La prova passa dallo scheletro alla sagoma quando il suo peso scende a 0,25. Non misura l’immagine composta sullo schermo.

| Passo | Primo quadro prima | Primo quadro dopo | Massimo nei primi 0,75 s dopo | Quadro di restituzione dopo |
| --- | ---: | ---: | ---: | ---: |
| 12 Hz | 603 | 88 | 262 | 122 |
| 60 Hz | 577 | 4 | 59 | 25 |
| Misto | 578 | 15 | 161 | 23 |

La prova controlla anche la coerenza dei tre livelli, il riuso della figura, l’assenza di doppioni visibili, due aggiornamenti a tempo fermo, l’interruzione per mira, arresto, colpo e azzeramento. Passati anche `node prove/caccia.mjs 2` e i copioni Node `gesti-pattuglia`, `rinforzi`, `intervento`, `appoggi-pista`, `gesti-pista`.

## Limiti da guardare

Il corpo 4 ha un casco da gara, assente dalle forme di servizio. Dopo il raccordo entrambe le sagome usano la forma 0 con maschera abbassata e la tavolozza del rispettivo agente. I profili vicini sono ora assegnati per rondista, ma viso, casco e dotazioni possono ancora cambiare rispetto alla versione di pista. La continuità del primo piano dipende dalla disponibilità del corpo nella riserva. Nessuna quarta serie di geometrie. A 12 Hz un cambio di curva rapido resta ben visibile. Verificare su PC e telefono il cambio sul bordo e in curva con la coppia vicina, anche durante l’alt. Per le riprese esiste già `prove/soccorsi-foto.mjs` con `ronda`, `bordo` e `insegue`. Nessun browser eseguito in questo ramo.
