# Il cappuccio, dal taglio al gioco
1. `node strumenti/gente/cappuccio/corpi.mjs`, poi `corpo.py` in Blender: i capi e le teste del gioco (nuda, papalina, casco) in un guscio chiuso contro cui cade la stoffa.
2. `FINE=1 PASSI=60 QUAL=7 FORMA=45 ABB=.03 bash strumenti/gente/cappuccio/uno.sh guscio giu f-guscio` (un minuto): parte già piegato a sacco e ha memoria di quella forma; FORMA: guscio 45, felpa 14, piumino 5, giaccone 4; ABB .03, .05, .03, .02. Alzato: `FINE=1 PASSI=50 … uno.sh guscio casco s-guscio-casco`. Forme: guscio, piumino, felpa, giaccone.
   Il piumino cade sulla giacca e poi si alza di quanto il piumino è più gonfio.
3. `python strumenti/gente/cappuccio/bin.py f-guscio …`, poi `node strumenti/gente/cappuccio/forma.mjs`: pulisce, fa i tre dettagli, conta la luce e scrive `src/cappuccio-forma.js`. Una forma sola: `forma.mjs felpa`, poi `forma.mjs unisci`. `PARLA=1` mostra i tentativi.
4. `node prove/cappucci-giacca.mjs`.

Cose imparate: il cordino tirato fa scivolare l'orlo giù dalla testa nuda (4 %, col casco 16 %); lisciare i dettagli lontani li fa crollare di 10 cm, per questo `scuoti` sposta solo i punti che si attraversano; i punti estremi della sagoma restano fermi da un dettaglio all'altro, se no nel gioco si vede lo scatto; il corpo del piumino è cavo, i raggi vanno tirati da fuori.
Tutto quello che esce sta in `prove/uscite/capp/`, che non va nel deposito.

Dal primo giro coi render: i numeri erano verdi e il cappuccio sembrava uno straccio. Lasciarlo cadere da alzato lo accartoccia sempre: deve partire a sacco. La cucitura è una sola (FI0, FI1), giù e su: con due diverse nasce una falda sulle spalle. Guardarlo sempre nello studio (`prove/cappucci-studio.mjs`) accanto al «prima», non solo in Blender.
