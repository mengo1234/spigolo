# Armi in mano (ramo `claude/spigolo-armi-mano`)

## 29 dicembre 2026 — ricarica vera, fucile a pompa, cinque armi, mitraglietta e lanciavernice
**Stato: visto nello studio Node (posa, taglia e maglie vere, luce semplice). Non visto in partita. Aspetta il giudizio della regia sul foglio, poi `su-main`.**

- `src/ricarica-armi.js`: una sola sequenza di momenti, letta da mano, pezzi e suoni. `ciclo(id)` è il gesto fra un colpo e l'altro (pompa, caccia).
- `src/arma-in-mano.js` (nuovo): dai momenti ai posti delle due mani e ai pezzi che si muovono. Qui stanno anche i modelli provvisori a blocchi di pompa, mitraglietta e lanciavernice.
- `src/armi.js`: munizioni dentro l'arma (`a.dentro`) e in tutto (`a.colpi`); si ricarica da sola quando è vuota, o quando la abbassi con metà colpi o meno; caduta e trick interrompono e resta quello già infilato; con la pompa e il fucile da caccia si può sparare a metà ricarica. Rinculo che passa alla spalla e al busto, dito fuori dal grilletto finché non si mira, cambio arma dallo zaino.
- `a-piedi.js`, `tavola-posa.js`, `sciatore.js`: una riga ciascuno, perché a piedi e sulla tavola busto e testa seguano chi mira o ricarica (`p.inPiedi`).
- Bastoncini: non spariscono più mirando, pendono dal polso.

**Cambi di gioco da sapere:** pistola da 9 a 14 colpi (7 per caricatore), fucile da caccia da 5 a 8 (4 per volta), per avere una scorta da ricaricare. Le altre hanno gli stessi colpi di prima. La doppietta ora ricarica con le mani (1,8 s) invece di aspettare 1,6 s.
Le tre armi nuove hanno `provvisoria: true`: non escono dai cubi e non si comprano finché manca il modello vero.

**Prove:** `arma-in-mano` (otto armi × piedi, sci, tavola; mano sotto 7 m/s e a meno di 4 cm dal posto; pompa interrotta spara dopo 0,33 s; nessuna arma spara verso un bambino), `ricarica-armi`, `zaino-armi`, `armi conti`, `protetti-urti`. Foto: `prove/foto-ricarica.mjs`, `prove/foto-prese.mjs`. `armi conti` ora lascia più colpi alle armi a raffica e a getto (al massimo due cariche).
**Costo:** circa 0,02 ms per quadro in più mentre si ricarica, misurato in Node. In partita e sulla scheda video non è misurato.

**Mancano:** caricatore, otturatore e tamburo di pistola, caccia, biathlon e sparaneve non si staccano dal modello: la mano ha un pezzo provvisorio (li fa la chat oggetti). I bossoli e il caricatore a terra suonano sempre «neve», anche in paese. Nessun tasto per ricaricare a mano: il comando `ricarica` c'è, ma in `comandi.js` non è legato a niente.
