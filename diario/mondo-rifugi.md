# Gruppo 3 · Rifugi · 28 dicembre

Ramo codex/mondo-rifugi, base fc400c494b38298137a3c78ddd8e1801aa55e6ac.
Correzione fc56b8d1030a8a0cda171c2e6dfd8216c7833135, in attesa di verifica indipendente.

In src/conversazione.js il cliente seduto a mani libere segue con le spalle la direzione del centro del tavolo dopo l'inizio della battuta. Rientra prima della pausa. Restano invariati i bersagli delle mani, il bacino e i piedi. Sono esclusi i clienti con bicchiere e i posti senza dati della panca.

## Riproduzione

Eseguire node prove/mondo-rifugi.mjs. Per il prima usare lo stesso script sulla base. Confronta posti speculari a parità di seme a 30 e 60 Hz. Misura l'asse fra le spalle dal secondo 2 al 4 del turno e le due caviglie per 7 secondi. Il posto stretto è sintetico. Sulla base falliva la torsione direzionale (0°). Dopo si misurano 11,98–14,97°, picco 19,36°/s, deriva massima 0,00042 mm arrotondata per eccesso in entrambe le versioni. Sono punti dello scheletro, non misure dei contatti della maglia. Passati anche node prove/conversazione.mjs e node prove/prendi-posto.mjs.

## Ripresa Mac per il coordinatore

Saxnerhütte, terrazza famiglia T1, sciatrice fa2 parla, bicchiere -1, u=0.5 e v=1. Coordinate locali della terrazza in metri, trasformate in mondo con il gruppo della terrazza. Sedile (-2.80, 0, -0.14), camera (-0.80, 0.85, -0.14), mira (-2.80, 0.82, -0.14), campo verticale 52°. Tenere in quadro anche le suole. Per leggere le spalle dall'alto ripetere da (-1.20, 2.00, 0.46) con la stessa mira. Stesso seme e passo temporale, un secondo di preriscaldamento, poi 12 s da p.t = (6 - 0.4 * p.corpo.s) / 0.09. Confrontare base e correzione a +0, +2, +4 e +5.6 s, di giorno e al tramonto, Ultra senza upscaling. Verificare anche polsini, mani sul piano e costo a parità di scena.

Nessun browser, build o workflow avviato qui. Nessuna valutazione. In src/locanda.js il giocatore usa la posa banco. Non ho individuato un ingresso del giocatore sulla panca del tavolo. Per proseguire verificare in gioco il comando disponibile prima di estendere la posa al giocatore. Prossimo controllo clienti sul raccordo con il bicchiere in src/gesto-sorso.js.

## Soccorre · secondo intervento

Base 38eaba37 dopo merge di origin/main 1e204c16. Voto storico 7. Commit identificato dal titolo «Stabilizza il soccorso in ginocchio e il contatto con la giacca». In src/soccorso-vicino.js il bacino rimane basso durante il richiamo, il busto accompagna la presa e la posizione dei polsi considera la lunghezza dei palmi. In src/movimenti.js la gamba arretrata si allinea e ruota sulla punta con la leva della calzatura.

Node prove/mondo-soccorre.mjs, 16 casi su piano, sciatore adulto seme 7, Caduta con vz ±2 per 4 s, entrambi i lati, soccorritrice semi 4 e 5, leva morbida o rigida, 30 e 60 Hz. Con lo stesso script sulla base il controllo appoggi fallisce. Scarto massimo rispetto al piano dei riferimenti di punta e piede anteriore da 171,2 a meno di 0,002 mm. Quota del centro del ginocchio normalizzata alla scala da 16,6–151,1 a 64,7–76,6 mm. Distanza verticale assoluta massima del centro stimato del palmo dalla giacca al secondo livello di dettaglio, campionata a 10 Hz, da 47,2 a 12,1 mm alla spalla (escluso il richiamo) e da 296,3 a 13,0 mm sul busto. Passati anche gesto-corsa e mondo-rifugi. La prova inizia al posto calcolato da accanto, dopo 2 s di assestamento. Restano da vedere arrivo, dita, suole reali, altri costumi e pendenze.

Mac, inquadrare dai piedi verso le spalle da 2 m, altezza 90 cm, poi dal fianco per la punta arretrata. Ciclo di 9 s da t=(6-c.s)*9. Nessuna prova visiva o valutazione locale.

## Confronti Mac · panca e soccorso

Soccorso pubblicato sul ramo in 30432247. Base comune proposta per vedere entrambe le correzioni insieme 452690c9bf124a5c1fe21a41fdb05c40606e993c, tema rifugi. Il coordinatore sceglie la base prima dell'integrazione.

Il workflow serve prima la base e poi il dopo. Dalla radice del dopo invoca bash prove/mondo-foto-rifugi.sh prima e poi dopo. Lo script usa PORTA 5410, CHROME e ANGOLO metal. Soltanto dopo aggiunge mondo-soccorre, conversazione, prendi-posto, gesto-corsa e scatto-seduto. Il workflow esegue già mondo-rifugi.

prove/mondo-film-rifugi.mjs prepara per versione 440 JPG in prove/uscite/mondo e 8 JSON con vista, tempi, dimensioni e campioni. Esempio prima-gioco-panca-giorno-020.jpg a 2 secondi. Sequenze giorno a 10 immagini/s per 12 s di conversazione e 9 s di soccorso, cinque fermi con luce serale per gesto e ambiente. Gioco Ultra senza upscaling a 1600×900, ore 11 e 16.30. In studio stessa risoluzione, trame Ultra, dettaglio vicino e due luci direzionali alternative. In gioco si pilota la posa della cliente T1 e si aggiunge una coppia adulta sulla pedana, con caduta ripetibile supina. Lo studio isola i corpi e ricostruisce il tavolo dalla geometria di edile. I tempi CPU posaMs coprono passi aggiornamenti del gesto a 60 Hz. renderMs misura l'invio del disegno senza codifica JPEG. Non sono tempi GPU o FPS. Confrontare gli stessi istanti e controllare il dettaglio riportato.

Controllati bash -n, node --check, SECCO=1 su prima e dopo, elenco dei comandi con Node simulato e inquadrature con renderer simulato in Node e moduli reali di posa e caduta. Nessun browser, build o workflow avviato. Da verificare sul Mac caricamento, occlusioni, livello effettivo, luce, tessuti, appoggi e costo. Nessun voto assegnato.
