# Spinta e arresto degli NPC di corsa

A persone: in `src/movimenti.js` solo l'azione `corre` richiama `src/partenze-corsa.js` fra il passo e le reazioni di paura. Chi alza le braccia continua ad alzarle. Il passo di ACCAD, l'inerzia, la corsa in curva, l'appoggio e gli altri gesti restano indipendenti. Nessun collegamento al controllo di chi gioca.

Il movimento si raccorda in 0,8 secondi alla velocità effettiva del personaggio. Le due mani seguono la rotazione dell'avambraccio. La spinta cambia lato secondo il piede che parte. In frenata l'orientamento iniziale segue il braccio già avanzato. Il bacino scende nel passo di carico e il petto si raddrizza. Si tiene conto della piega del busto già prodotta da `Corpo.inerzia`. In curva prende il sopravvento il raccordo esistente. Entrando in campo in piena corsa il personaggio conserva la falcata.

Le quattro sequenze sono generate con NVIDIA Kimodo e MotionBricks e provengono dal pacchetto Nara Motion indicato in `public/gente/LICENZA.md`. Il lettore `strumenti/corsa-nara.mjs` è condiviso con `strumenti/corsa-in-curva.mjs`. Rigenerando le curve esistenti, il confronto byte per byte è identico. Per le transizioni si estraggono 25 campioni a 30 Hz, con 28 valori ciascuno, 5.600 byte in quattro vettori Int16. Un solo file `src/partenze-registrate.js`, 12.515 byte di sorgente. Nessuna inferenza, richiesta esterna o allocazione per fotogramma nel raccordo.

## Prove

```sh
node strumenti/partenze-corsa.mjs /percorso/nara-motion/data
node prove/partenze-corsa.mjs
node prove/corsa-in-curva.mjs
node prove/appoggi-pedule.mjs
node prove/gesto-vassoio.mjs
PORTA=5420 L=450 A=640 CHROME=/percorso/chrome node prove/persone-studio.mjs prove/partenze-corsa.studio prove/uscite/partenze.jpg 4
```

A persone: mentre `persone.js` è in lavorazione restano separati l'import e i due richiami in `prove/uscite/innesti-corsa.patch`. Vanno integrati quando il file torna libero. Solo `Persona` conosce la meta. Senza i richiami, la spinta e la frenata sulle decelerazioni effettive sono già collegate, ma chi fugge verso il riparo o corre a soccorrere una persona può fermarsi di colpo alla soglia. Con i richiami si riduce la velocità richiesta a `versoPunto` in prossimità della soglia. Restano 1 m per il riparo e 75 cm per il soccorso. Nel percorso libero di prova il rallentamento richiede circa mezzo secondo in più. Il tempo massimo della fuga resta 16 s.

`node prove/partenze-corsa.mjs --gioco` verifica gli ingressi reali di `Persone.scappa` dopo l'integrazione dei richiami. Al momento del primo controllo sono stati collegati in memoria nella sola prova. Il copione di studio usa quegli stessi ingressi. I primi quattro fotogrammi mostrano la partenza, gli ultimi quattro la frenata verso il riparo.

Con i richiami, sui percorsi liberi da 8 m, 36 prove a 30, 60 e 90 Hz, la massima velocità prima del passaggio a fermo scende da 4,10 a 0,59 m/s. La massima piega in avanti del busto durante il primo tratto scende da 41,64° a 26,15°. In arresto tocca −7,87°. In 49.968 campioni articolari il picco di velocità delle mani è 8,31 m/s e quello dei gomiti è 6,92 m/s. Nessuna deriva sui 4.021 confronti dei bersagli dei piedi già a terra. La prova non misura lo scorrimento della suola sulla neve in pendenza. Da verificare gli ultimi passi fra i tavoli e, sul Pixel, una fuga collettiva con più ostacoli a distanza ravvicinata.
