# Il cappuccio, dal taglio al gioco
1. `node strumenti/gente/cappuccio/corpi.mjs`, poi `corpo.py` in Blender: i capi e le teste del gioco (nuda, papalina, casco) in un guscio chiuso contro cui cade la stoffa.
2. `FINE=1 PASSI=170 bash strumenti/gente/cappuccio/uno.sh guscio giu f-guscio` (circa tre minuti): cucito al colletto, rovesciato e lasciato cadere. Alzato: `FINE=1 PASSI=50 … uno.sh guscio casco s-guscio-casco`. Forme: guscio, piumino, felpa, giaccone.
   Il piumino è la caduta del giaccone specchiata e alzata di quanto il piumino è più gonfio della giacca (`SALVATA=1`, legge `f-piumino-prima.npy`).
3. `python strumenti/gente/cappuccio/bin.py f-guscio …`, poi `node strumenti/gente/cappuccio/forma.mjs`: pulisce, fa i tre dettagli, conta la luce e scrive `src/cappuccio-forma.js`. Una forma sola: `forma.mjs felpa`, poi `forma.mjs unisci`. `PARLA=1` mostra i tentativi.
4. `node prove/cappucci-giacca.mjs`.

Cose imparate: il cordino tirato fa scivolare l'orlo giù dalla testa nuda (4 %, col casco 16 %); lisciare i dettagli lontani li fa crollare di 10 cm, per questo `scuoti` sposta solo i punti che si attraversano; i punti estremi della sagoma restano fermi da un dettaglio all'altro, se no nel gioco si vede lo scatto; il corpo del piumino è cavo, i raggi vanno tirati da fuori.
Tutto quello che esce sta in `prove/uscite/capp/`, che non va nel deposito.
