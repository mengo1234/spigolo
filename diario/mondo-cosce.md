# Cosce del corpo con scheletro · 28 dicembre 2026

Ramo `codex/mondo-cosce`, main `7d16bf23` e NPC `616ae69d`, base comune del confronto `1e17cbf2`. Verificati CANTIERE, novità, PR, sovrapposizioni e rami remoti. Riferimenti della serie 52395962426, turchese corpo moto 045, 135 e 12 diritta a 2 m.

## Intervento

Solo calzoni di livello 0 in src/sartoria.js, dopo la suddivisione e prima del ricalcolo delle normali. Nei dati di persone.bin la coscia parte a 895 mm e il ginocchio a 497 mm. Il cavallo di pista viene alzato dopo la cucitura. Intorno al centro, punti vicini arrivavano alla stessa altezza con pesi molto diversi. Ora la stima del rialzo guida una transizione tra femori e bacino. La piega centrale risale, il tessuto dietro le cosce acquista volume e il ginocchio recupera larghezza. Sotto il pannello della ghetta il bordo si raccoglie sull'asse della caviglia con passaggio progressivo tra tibia e piede.

Invariati scheletro, pose, altri capi, livelli di dettaglio, suddivisione, materiali e passate. Restano 9.826 vertici di base e 2.528 di pannelli, con quattro influenze e somma dei pesi pari a 255. Le applicazioni di paramenti.bin sono cucite dopo la sartoria. La fascia grigia conserva la larghezza originale. Il bordo libero sotto di essa è la parte modificabile senza staccarla.

## Prova ripetibile

Node 24 dalla radice. `node prove/mondo-cosce.mjs` usa il pantalone reale con pannelli, lo scarpone e le matrici della sciatrice di prova con seme 6, velocità 11. Per misurare la base usare la stessa prova con `--misura`. Esposizione delle funzioni private solo in memoria. Dopo 20 passi per ciascuna condizione si confrontano i lati di 5–30 mm della tela prima delle pieghe GPU. Ogni terna riporta lati sotto il 45%, sopra il 165% e rapporto massimo. Le misure sono geometriche e le pose di prova non identificano i fotogrammi esatti delle foto.

| Curva | Coscia oltre 165% prima → dopo | Picco coscia | Picco ginocchio |
|---|---:|---:|---:|
| 0 | 461 → 329 | 4,37 → 3,77 | 3,35 → 2,47 |
| −0,8 | 454 → 329 | 4,31 → 3,76 | 3,43 → 2,32 |
| +0,8 | 410 → 288 | 4,34 → 3,69 | 3,04 → 2,47 |

Larghezza a riposo sul lato positivo fra 110 e 128 mm di quota, fondo da 195 a 145 mm e gambetto da 104 mm. Fra 450 e 500 mm il ginocchio passa da 147 a 157 mm. Sono larghezze di sezione, non distanze di contatto. Restano lati molto stirati e compressi. Sul bordo il massimo nella curva positiva cresce da 1,78 a 1,79.

Sul Mac ripetere la diritta a 2 m e le due curve posteriori 045 e 135 sulla sciatrice turchese con scheletro. Verificare anche di profilo il raccordo con i pannelli rigidi e la transizione ai livelli successivi. Non verificati in gioco su Windows, né su tutte le corporature.

## Verifica successiva alla revisione di ffe665f3

Rettifica alla tabella precedente. La prova originale assegna n.curva senza aggiornare le influenze lette da CorpiPista.anima. I numeri restano validi come controllo della prova originale, non come misura della curva con i morph. File e soglie di quella prova invariati.

Con Node 24 eseguire `node prove/mondo-cosce-moto.mjs`, oppure lo stesso file con `--misura` sulla base ffe665f3. Il figurante resta la sciatrice seme 6. La prova chiama AltriSciatori.prototype.muovi e verifica i pesi di mondo-turchese.mjs sulle tre maglie, velocità 9, raccolta 0,55, curva 0 e ±0,7. Dopo 20 passi a 60 Hz per condizione si applicano le matrici CPU a tutti i punti. Non è una replica della pista né della camera.

Sulle 296 coppie della tela di base esattamente coincidenti a riposo, anche non adiacenti, apertura massima zero prima e dopo in tutte e tre le pose. Separatamente, su 5618 occorrenze di lati non nulli inferiori a 5 mm (lati condivisi contati per faccia), l'aumento massimo di lunghezza rispetto al riposo scalato è in mm.

| Curva | ffe665f3 | Dopo |
|---|---:|---:|
| 0 | 12,03 | 11,52 |
| −0,7 | 18,21 | 12,11 |
| +0,7 | 21,28 | 10,69 |

Il canale che cambiava da tibia a schiena alla quota 0,69 m scartava influenze ancora attive. Ora la miscela avviene per osso prima di selezionare le quattro influenze e normalizzarle. Al centro della cucitura anteriore si bilanciano i soli femori, mantenendo il carico del bacino. Il raccordo superiore accompagna le due metà verso la cintura.

Sonde a ±1 micrometro con i pesi di 24 vertici del modello originale e scansione di |x| da 118 a 168 mm a passi di 1 mm lungo y = 690 mm. Salti massimi per osso su 255 a y = 690, |x| = 118 e |x| = 168 mm rispettivamente da 3, 0, 2 a 0, 0, 0. La scansione non dimostra continuità in ogni punto del modello.

Limiti della verifica CPU. Non esegue snoda, pieghe e correzioni del vertex shader. Non misura eventuali aperture visibili dopo queste operazioni, collisioni con i pannelli o altri capi. Restano stiramenti anche su lati corti. Nessun browser, workflow o invio di prove al Mac.
