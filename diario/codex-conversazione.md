# Conversazioni al rifugio

A persone: in `movimenti.js` due innesti su `AZIONI.parla` e `AZIONI.siede` per accompagnare i turni esistenti. A tavola il valore −1 del bicchiere vuoto dava una seconda mano di indice 2 e mandava la destra davanti all'avambraccio sinistro. Ora la destra gesticola dallo stesso lato del suo appoggio. Gli altri gesti da seduti conservano l'indice originale.

`src/conversazione.js` combina il gesto procedurale con tre sequenze reali D3 di ACCAD, una mano davanti al petto, apertura delle braccia, indicazione laterale. Le mani libere al fianco durante l'ascolto seguono parte dell'oscillazione D2. Le traiettorie si allargano per lasciare la presa dietro la schiena e si separano in altezza quando si sciolgono le braccia conserte. Se una mano tiene il bicchiere il movimento passa all'altra. A tavola si riduce l'apertura e si parte dal piano. L'animazione delle dita è originale, i dati registrati arrivano al polso. Volume e labbra rimangono a chi gestisce la voce.

`node strumenti/conversazione.mjs cartella_bvh` rigenera `src/conversazione-registrata.js` dai due file citati in `public/gente/LICENZA.md`. Le curve occupano 1.494 byte di dati Int8 e ogni personaggio che prende la parola conserva 28 valori Float32, allocati una volta.

## Verifiche

`node prove/conversazione.mjs` controlla 36 turni, a 30, 60 e 90 Hz, incluse bevande a destra e sinistra, conserte, tasche e riposi variabili. Nei 450 ms attorno ai due cambi di turno, velocità massima locale degli snodi del braccio da 2,60 a 1,19 m/s in piedi e da 4,14 a 0,38 m/s da seduti. Rotazione locale massima equivalente a 60 Hz da 16,2° a 7,9° in piedi e da 21,2° a 9,0° da seduti. Il centro dei polsi liberi resta almeno 31 mm sopra il tavolo. La prova non misura la distanza di ogni dito dal piano.

Su altre 24 persone in piedi con i gesti spontanei di ascolto, rotazione locale massima da 15,8° a 11,3°. Nel confronto temporaneo fra revisioni risultano identici 1.104.000 valori obiettivo esterni alle mani libere su 28.800 fotogrammi, inclusi presa, orientamento del capo, bocca e sguardo. Passano anche `node prove/gesto-sorso.mjs` e `node prove/sorso-festa.mjs`.

Per le foto usare sui due server lo stesso copione con `PORTA=5420 L=610 A=690 node prove/persone-studio.mjs prove/conversazione.studio prove/uscite/conversazione.jpg 3`. Controllare sulle persone vere della terrazza e sul Pixel la distanza delle maniche dalla giacca durante l'apertura e il rientro. Il copione di studio fotografa due persone in piedi.
