# Capelli e barbe durante un dialogo

Base di confronto 269796d. Il giocatore ha un altro modello. Qui si verificano gli NPC di `Persone`, i tre personaggi femminili e i due maschili di `CHI` al banco, e le ciocche usate da `CorpoAttore`.

In `src/capelli.js` resta il pettine esistente. `src/filamenti.js` aggiunge una seconda ondulazione, i fili che si separano dalla massa e la curvatura per gravità sulle punte della barba. Una ciocca non scambia più i due lembi quando il suo asse sfiora la normale. Per basette, attaccatura e nuca si campiona una volta per testa la pelle vera di `MAGLIE`. Gli innesti mantengono i pesi delle ossa di `pettine.js`, il seme del vento e il formato della maglia. I capelli raccolti salgono sopra l'orecchio e poi si appiattiscono dietro. Il pizzetto partiva anche dal collo. Le radici sono state ricondotte al mento, comprese le varianti con i baffi. Per le altre barbe la linea bassa segue la quota propria di ciascun mento.

A persone: in `src/persone-guardaroba.js` chi ha il casco e capelli corti conserva solo il bordo della nuca e delle basette. Restano le eccezioni per teste calve, marmotta e chiome voluminose. In `src/persone-corpo.js` lo shader delle ciocche, tipo 20, usa `src/fibra-capelli.js` per modulare tinta e normale lungo i fasci. Le frequenze fini si attenuano quando non si possono più distinguere. Nessuna trama, materiale o chiamata di disegno supplementare.

## Come controllare

```sh
node prove/capelli-vicini.mjs
node prove/ciocche-dialoghi.mjs
PORTA=5420 L=790 A=700 CHROME=/percorso/chrome node prove/persone-studio.mjs prove/capelli-vicini.studio prove/uscite/capelli-dopo.jpg 3
```

Per il prima si usa lo stesso file di ripresa dalla cartella aggiornata, puntando il server alla base con un'altra porta e cambiando il nome del risultato. Le prime cinque viste cuciono anche il costume reale di ogni oste o barista. Seguono i clienti con barba lunga, colbacco, capelli corti, ricci, trecce, berretto con pompon e casco.

La prova geometrica verifica normali, indici, pesi, cache e limiti su due forme di testa e 18 pezzi per forma. Controlla la zona davanti agli occhi, le radici del pizzetto e i cinque modelli del banco. Su testa `tu` e seme 0 i corti passano da 10.162 a 12.134 triangoli e i raccolti da 10.000 a 12.240. In entrambi i casi il secondo livello resta a 604 e 1.244 rispettivamente. Il bordo sotto il casco usa 636 triangoli da vicino, zero negli altri livelli. Nei dialoghi il modello più costoso è Toni, da 34.088 a 34.184 triangoli per capelli e barba.

La misura non equivale a una verifica del fotorealismo. Restano ciocche a nastri opachi e una deformazione del vento comune ai fili dello stesso gruppo. Sul Pixel controllare lo scintillio dei fili fini in controluce, il primo ingresso al banco e le transizioni fra i due livelli vicini. Osservare anche la barba durante la pronuncia delle vocali e il movimento della coda quando la testa gira.

## Controllo degli orli piccoli

`node prove/capelli-berretti.mjs` usa le maglie di `berretti.js`, la taglia di `misuraCapo` e la trasformazione della testa dell'NPC. Confronta 12 adulti, quattro per copricapo, con berretto corto, cappellino con visiera e fascia. Controlla la funzione del vento nei due shader, quello del colore e quello di profondità. La prova in Node legge il sorgente assemblato. La compilazione effettiva richiede la prova WebGL.

La fascia della sciatrice 24 lasciava uscire due punti di un ciuffo, fino a 3,97 mm. Si era usato come riferimento l'orlo del berretto normale. Il berretto da marinaio finiva per schiacciare i capelli anche nei 22 mm scoperti in più sul lato. Ora la pressione segue separatamente il bordo della fascia, del cappellino e del berretto corto. Nella stessa maglia si registra quanta parte del movimento è trattenuta dalla stoffa nei quattro bit alti dello strato, liberi sulle sole ciocche. Il vento si attenua gradualmente e ritorna pieno alle punte libere.

Con la correzione, 85.347 confronti radiali sulla superficie della maglia a riposo non rilevano sporgenze oltre 0,1 mm. La verifica esclude il bordo arrotolato di 4 mm, i 25 mm più vicini all'asse della testa e le zone aperte. Non certifica tutti i triangoli intermedi o le raffiche in partita.

## Secondo confronto ravvicinato

Confronto con 3faef67. In `src/capelli.js` e `src/filamenti.js` i due bordi della ciocca deviano insieme prima di raggiungere il padiglione, anche su basette e tagli corti sotto il berretto. I capelli sciolti passano all'esterno. La barba si incurva già sulle guance e le punte si staccano in direzioni diverse. Sulla coda della testa maestro, seme 4, la proiezione centrale sull'orecchio scende da 130 vertici a zero. Sui corti della testa tu, seme 4, da 38 a zero. Sullo stesso taglio il 95° percentile della larghezza dei nastri scende da 10,46 a 8,18 mm, sui lunghi maestro seme 5 da 18,14 a 12,85 mm.

A persone: in `src/persone-guardaroba.js` si passa alle ciocche il modello effettivo del berretto. Il norvegese con paraorecchi dello sciatore 9 lasciava fuori 150 vertici dei ricci, fino a 51,96 mm. La pressione segue ora anche la quota delle alette. Estesa `prove/capelli-berretti.mjs` a quattro norvegesi e due colbacchi, per un totale di 18 persone e 159.756 confronti radiali senza sporgenze oltre 0,1 mm. In `prove/capelli-vicini.mjs` il controllo sul padiglione per le due teste si aggiunge a quelli su ossa e normali. In totale 476.966 vertici.

`src/berretti.js` varia il rilievo della maglia. `src/cappelli-festa.js` distribuisce il pelo anche fra i gruppi grossi del livello intermedio, modifica la piega del feltro e smorza i riflessi sul vello. `src/sottopelo.js` prepara alla prima richiesta una trama procedurale di 64 × 64 pixel da 16 KiB prima delle mipmap, condivisa da colore e rilievo delle due varianti di pelo vicine, senza nuove richieste o passaggi di disegno. Rispetto al provino da 128 × 128 il lavoro scende da 520 a 130 mazzetti, con la stessa scala del filo. In quattro generazioni a freddo su Node condiviso la mediana CPU scende da circa 98 a 46 ms, con ampia variabilità. Resta da controllare il primo incontro con un colbacco su telefono e l'eventuale ripetizione del motivo al sole. Da lontano resta il materiale preesistente. Il colbacco conserva due parti da vicino e una da lontano, con 78.049, 14.328 e 992 triangoli nei tre livelli.

```sh
node prove/feltro.mjs
node prove/berretti-misure.mjs
PORTA=5420 L=610 A=600 CHROME=/percorso/chrome node prove/persone-studio.mjs prove/capelli-rifinitura.studio prove/uscite/ciuffi.jpg 3
CELLE='[["tirolese",48,0.78,0.15,0.051],["colbacco",66,0.76,0.14,0.01,1],["colbacco",66,0.76,0.14,0.01,0],["corna",56,0.81,0.13,0.04,1],["cappellino",50,0.74,0.28,0.036],["cappuccio",119,0.78,0.08,-0.038],["marinaio",-52,0.67,0.24,0.046],["norvegese",-52,0.74,0.18,0.042]]' LATO=550 COLONNE=4 PORTA=5420 CHROME=/percorso/chrome node prove/berretti-studio.mjs prove/uscite/orli.jpg
```
