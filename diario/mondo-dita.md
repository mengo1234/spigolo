# Ripresa del bastone · codex/mondo-dita

Ramo creato da 09c0057d dopo i controlli, uniti ce4245d5 (include il lacciolo c44ed28b) e main a7618079. Il solo intervento nuovo sul gioco è in src/mani-addosso.js.

## Gesto

In Spigolo-lacciolo-01.webm, metà destra, ritorno della mano destra da 1,75 a 2 s, le dita aspettano distese e si chiudono in blocco. Prima fra .32 e .15 della corsa il guanto manteneva la stessa apertura. Ora il medio comincia dalla falange distale a .31, seguono anulare, indice e mignolo. Il pollice mantiene lo spazio per il pomolo fino a .15. Le curve dipendono solo dalla corsa corrente, anche all'inversione e con tempo invariato. La presa corretta del mignolo si prepara anche entrando con entrambi i bastoni appesi. Nessun nuovo filtro, cambio alla camera o modifica alle prese condivise.

## Prove

Node 24.19.0, `node prove/mondo-dita.mjs`. Due mani, curva, andata e ritorno a 30, 60 e 120 Hz, confronto dei 21 angoli alle stesse quote e ritorno immediato con dt zero. Negli ultimi venti intervalli a 60 Hz misuro lo spostamento massimo dei vertici deformati rispetto alla mano e la distanza dal profilo del bastone. Confronto con mani-addosso.js di ce4245d5 caricato in memoria.

| Guanto | Picco prima → dopo, mm | Ultimo intervallo prima → dopo, mm | Penetrazione massima prima → dopo, mm |
|---|---:|---:|---:|
| 0 | 12,61 → 9,42 | 10,55 → 1,77 | 0,72 → 0,69 |
| 1 | 12,56 → 9,41 | 10,53 → 1,77 | 0,57 → 0,57 |

A presa conclusa il vertice più vicino per palmo e ciascun dito resta entro 1 mm in valore assoluto. Misura per vertici, non collisione continua tra superfici. Ripetere anche `node prove/mondo-giocatore.mjs` e `node prove/mondo-polsi.mjs`. Per il confronto visivo usare il copione Mac del lacciolo e confrontare gli ultimi venti fotogrammi di ciascuna sequenza. Nessuna nuova ripresa locale.

## Controllo indipendente del viso, sola lettura

In memoria con registerHooks ho affiancato viso-mio di afd4026f, arcate di ecb95388, volti e palpebre di 90701965 e materiali di d9581279 al ramo con i polsi. Prove mondo-viso, mondo-bocca, mondo-palpebre e mondo-mani. Caricare i glTF di bocca e palpebre prima di giocatore-nodo oppure in processi distinti perché quest'ultimo sostituisce fetch. Quattro battiti in 12 s a 30, 60 e 120 Hz. Su 438 passi della bocca il peso di apertura coincide fra testa e arcate. Con mastica a 60 Hz, contando da zero, ai fotogrammi 90/105/112 ho letto palpebre 0/1/0,117 e apertura 0,0668/0,0742/0,1641. L'ancoraggio labbra resta invariato a testa ferma.

Nessun conflitto di file o di firme con i due rami. Il banco passa alle mani nude, lo zaino usa posto e dove. Il profilo a mano nuda conserva lo sconfinamento preesistente del mignolo fino a 4,76 mm nella prova sintetica sul bastone. La modifica riguarda solo i guanti del giocatore.

Problema separato riprodotto in Node con ManiBanco e Zaino. A giocatore nuovo chiamare zaino.passo(0,tu), banco.inizia(), banco.viso.fai('mastica'), poi 106 passi di entrambi a 60 Hz. Chiamare banco.finisce() e fare altri 60 passi. Se lo zaino non è mai stato aperto, Zaino.passo legge this.viso ancora assente e ManiBanco.passo ha smesso di aggiornare il viso. Palpebre ferme a 1, bocca a 0,0742 e scaldacollo abbassato. Ripetendo da zero con zaino.apri('panino') e zaino.lascia() prima del banco, lo zaino ha il riferimento e dopo un secondo il peso delle palpebre è 0,0000054. Durante il banco altrove evita il doppio passo. Verificare in partita l'uscita dal primo banco e valutare il recupero del riferimento da tu.viso nel gestore dello zaino. File lasciati invariati.
