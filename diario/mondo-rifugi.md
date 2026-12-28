# Gruppo 3 · Rifugi · 28 dicembre

Ramo codex/mondo-rifugi, base fc400c494b38298137a3c78ddd8e1801aa55e6ac.
Correzione fc56b8d1030a8a0cda171c2e6dfd8216c7833135, in attesa di verifica indipendente.

In src/conversazione.js il cliente seduto a mani libere segue con le spalle la direzione del centro del tavolo dopo l'inizio della battuta. Rientra prima della pausa. Restano invariati i bersagli delle mani, il bacino e i piedi. Sono esclusi i clienti con bicchiere e i posti senza dati della panca.

## Riproduzione

Eseguire node prove/mondo-rifugi.mjs. Per il prima usare lo stesso script sulla base. Confronta posti speculari a parità di seme a 30 e 60 Hz. Misura l'asse fra le spalle dal secondo 2 al 4 del turno e le due caviglie per 7 secondi. Il posto stretto è sintetico. Sulla base falliva la torsione direzionale (0°). Dopo si misurano 11,98–14,97°, picco 19,36°/s, deriva massima 0,00042 mm arrotondata per eccesso in entrambe le versioni. Sono punti dello scheletro, non misure dei contatti della maglia. Passati anche node prove/conversazione.mjs e node prove/prendi-posto.mjs.

## Ripresa Mac per il coordinatore

Saxnerhütte, terrazza famiglia T1, sciatrice fa2 parla, bicchiere -1, u=0.5 e v=1. Coordinate locali della terrazza in metri, trasformate in mondo con il gruppo della terrazza. Sedile (-2.80, 0, -0.14), camera (-0.80, 0.85, -0.14), mira (-2.80, 0.82, -0.14), campo verticale 52°. Tenere in quadro anche le suole. Per leggere le spalle dall'alto ripetere da (-1.20, 2.00, 0.46) con la stessa mira. Stesso seme e passo temporale, un secondo di preriscaldamento, poi 12 s da p.t = (6 - 0.4 * p.corpo.s) / 0.09. Confrontare base e correzione a +0, +2, +4 e +5.6 s, di giorno e al tramonto, Ultra senza upscaling. Verificare anche polsini, mani sul piano e costo a parità di scena.

Nessun browser, build o workflow avviato qui. Nessuna valutazione. In src/locanda.js il giocatore usa la posa banco. Non ho individuato un ingresso del giocatore sulla panca del tavolo. Per proseguire verificare in gioco il comando disponibile prima di estendere la posa al giocatore. Prossimo controllo clienti sul raccordo con il bicchiere in src/gesto-sorso.js.
