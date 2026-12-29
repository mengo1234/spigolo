# Giocatore · mani e bastoni · 28 dicembre 2026

Ramo `codex/mondo-giocatore`, base `fc400c494b38298137a3c78ddd8e1801aa55e6ac`. Prima correzione `beab93d5ed52db3b292b67944c531e4a925452db`, superata dal secondo passaggio qui sotto.

In `src/sciatore.js` il bastone lasciato al laccio oscillava attorno a un punto fisso sotto il polso. Inclinando l'asta, l'asola seguiva la rotazione dell'asta e si allontanava dalla mano. Ora il pendolo del giocatore parte dal polso e comprende i 165 mm fino al manico. In transizione il nastro ruota sul nodo e varia in lunghezza fra 80% e 130%. Alla ripresa torna alla forma di partenza per la copia degli sci sganciati. Invariati comandi, fotocamera e posa della presa chiusa.

## Prova locale

`node prove/mondo-giocatore.mjs` superata sul giocatore in Node. Sulla base usare la stessa prova con `--misura`. Massimi in mm fra centro geometrico dell'asola e polso sulle due sequenze di 121 pose ciascuna.

| Condizione | Base | Ramo |
| --- | ---: | ---: |
| Appeso completamente | 57,64 | 0,024 |
| Passaggio | 182,60 | 24,18 |
| Manico rispetto alla presa chiusa | 0 | 0 |

Il nodo resta sul pomolo. Controllo aggiuntivo sul ramo con polso a 68 cm, centro entro 0,025 mm e punta alla quota di 30 mm. Nella prima esecuzione del controllo aggiuntivo mancava lo zero iniziale della misura, corretto e ripetuto. Le misure usano i punti di riferimento, non la superficie delle dita. I due censimenti 3D e animazioni con `--check` fallivano sulla base prima delle modifiche. Indici lasciati al coordinatore.

## Ripresa sui Mac a cura del coordinatore

Confrontare base e commit in gioco, Ultra senza upscaling, giorno e luce radente. Dopo `tu.pronto`, dettaglio 0, per f da 0 a 120 a 60 Hz usare `k = 1 - Math.abs(60-f)/60` e `tu.applica({...posaIdeale(0), appeso:[0,k], tempo:f/60})`. Mirare al polso destro di `tu.atleta.braccia[1]` nello spazio del giocatore, camera prospettica 32°, offset locale [0.46,-0.04,0.55] m, poi a 2 m sullo stesso asse. Seconda sequenza a sinistra con posaIdeale(42), appeso [k,0], dondolo di entrambe le mani {x:-.22,z:.25}, tempo (121+f)/60 e offset x specchiato. Filmare anche il gesto in gioco con oggetto e il ritorno alla presa.

Controllare soprattutto il cambio tra i due nastri vicino a k=.02, il passaggio delle dita, il possibile allungamento visibile e il contatto col polsino. Ripetere in discesa e in sgancio. Nessun browser, build, workflow, voto o pubblicazione da questa copia. Restano da verificare resa, costo e regressioni in gioco.

## Secondo passaggio · nastro continuo, polso e dita

Ramo `codex/mondo-giocatore`. Dopo la fusione di `origin/main` a `1e204c16202c7355fda8f8fc92dde37492a3bd59`, la base immediata del secondo intervento è `16495956e1ffd355c5627353f524b465ef101f40`. Per ritrovare il commit usare `git log -1 --format=%H -- prove/mondo-film-giocatore.mjs`.

Le due mesh cambiavano di colpo e il percorso rettilineo del pomolo tagliava il polsino. In `src/laccio-polso.js` e `src/sciatore.js` il giocatore con guanti tiene lo stesso nastro dalla presa al rilascio. La fascia segue il polso, i due lembi arrivano al pomolo che passa dal lato del palmo. In `src/mani-addosso.js` pollice e dita si aprono prima del passaggio e si richiudono in ordine inverso. Escluse le prese esplicite di oggetti e le mani nude. La prima prova col solo polso libero lasciava ancora il manico dentro le dita, scartata. Nessun filtro sul corpo o sulla camera.

`node prove/mondo-giocatore.mjs` controlla ogni fotogramma delle tre sequenze. Per misurare la versione vecchia usare lo stesso file di prova sul codice di prima con `--misura`. Confronto locale con i moduli di beab93d5 caricati in Node, massimi in mm.

| Misura | Primo intervento | Secondo intervento |
| --- | ---: | ---: |
| Escursione della lunghezza del nastro visibile | 106,58 | 0,27 |
| Spostamento tra fotogrammi nel riferimento del polso | 78,85 | 7,52 |
| Intersezione stimata di manico e polsino | 25,05 | 0 |
| Vertici guanto dentro il profilo del manico | 19,50 | 0,89 |

Il vecchio residuo di 24,18 mm era relativo a un punto convenzionale della sola asola sospesa. Adesso si misurano i vertici del nastro visibile, compreso il cambio di mesh precedente. Il centro fra i due attacchi della semicirconferenza sul polso resta entro 0,01 mm. L'intersezione al polsino usa un ingombro di 45 mm di raggio, non tutta la manica. Rimane il contatto sotto 1 mm del guanto imbottito. Il movimento è una curva simulata sul posto, con 2,31 m di percorso cumulato del polso.

### Copione Mac

Il coordinatore può usare come prima `16495956e1ffd355c5627353f524b465ef101f40` per isolare il secondo intervento oppure `1e204c16202c7355fda8f8fc92dde37492a3bd59` per entrambi. Tema `giocatore`. Con il server di ciascuna versione già attivo, `bash prove/mondo-foto-giocatore.sh prima` e poi `bash prove/mondo-foto-giocatore.sh dopo` eseguono lo stesso `prove/mondo-film-giocatore.mjs` dal checkout aggiornato. PORTA=5410, ANGOLO=metal e CHROME del workflow.

JPG attesi in `prove/uscite/mondo/{prima,dopo}-{destra,sinistra,movimento}-%03d.jpg`, numeri 000–120 a 60 Hz. Destra a mezzogiorno, sinistra alle 16, curva alle 16 con camera a 2 m. Il copione apre il giretto, ferma il ciclo e impone pose ripetibili al giocatore nella scena reale, sulla prima pista lunga oltre 500 m al metro 200. Usa la resa del gioco e verifica Ultra senza upscaling. Confrontare 000–016 e 104–120 per le dita, 025–060 per l'uscita e il dondolio. Restano da verificare su Mac visibilità, luce, eventuali torsioni del nastro, pose con altri oggetti e costo. Qui eseguiti solo Node e controllo sintattico Bash, senza browser né workflow.
