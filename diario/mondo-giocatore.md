# Giocatore · mani e bastoni · 28 dicembre 2026

Ramo `codex/mondo-giocatore`, base `fc400c494b38298137a3c78ddd8e1801aa55e6ac`. Il commit di questa correzione si ritrova con `git log -1 --format=%H -- prove/mondo-giocatore.mjs`.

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
