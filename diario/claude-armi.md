# Armi nuove: regole comuni (regia, 29 dicembre, ore 17)

Chiesto da Fabio: più armi e più granate, tutto tripla A: modello, suono, proiettili, ricarica, come si tengono. E un'arma che spara vernice, con consistenza sua: sciando sorpassi gli altri, li sporchi e lasci la scia in giro. Il vecchio divieto di aggiungere armi è superato da questa richiesta.

## Com'è adesso (guardato in main)
- `src/armi.js`, tabella `ARMI`: pistola, caccia, doppietta, biathlon, neve. `src/granate.js`, tabella `LANCI`: granata, granataNeve, botti.
- La ricarica è solo un tempo e un suono: niente caricatore, otturatore o mano che si muovono. I modelli in `public/armi/*.bin` escono da `strumenti/armi.py` (Blender) e sono un pezzo fermo.

## Chi fa che cosa
| Pezzo | Chat | File suoi |
|---|---|---|
| In mano: presa, mira, rinculo, ricarica, cambio, sugli sci e a piedi; tabella delle armi | cadute | `armi.js`, nuovo `ricarica-armi.js`, `zaino-armi.js`, `prese.js` (solo armi) |
| Modelli con pezzi mobili, munizioni, bossoli; granate nuove | oggetti | `strumenti/armi.py`, `armi-modelli.js`, `armi-fatte.js`, `public/armi`, `granate.js` |
| Vernice: getto, macchie, scia, chi è sporco | furto-auto | nuovi `vernice.js`, `vernice-scia.js` |
| Suoni di tutto | audio | `armi-suoni.js` |
Un file, una chat. Se serve una riga nel file di un'altra, la si chiede a lei.

## Le armi nuove (poche e perfette: si comincia dalle prime tre)
1. **Fucile a pompa**: cartucce infilate una alla volta, si può interrompere e sparare.
2. **Mitraglietta compatta** delle guardie di Valquieta: caricatore, raffica corta che si controlla.
3. **Lanciavernice**: vedi sotto.
4. Poi: revolver a tamburo, fucile di precisione silenziato, pistola lanciarazzi, balestra.
Forme inventate da noi: niente marchi, nomi o copie di armi vere o di altri giochi.
**Granate nuove**: fumogena, accecante, di vernice, incendiaria (usa `incendio.js`), appiccicosa. Ognuna si riconosce dalla forma e dal suono, non solo dal colore.
Dove si trovano: cubi, casse di Valquieta, missioni. Niente regali all'inizio.

## Il patto fra modello, mano e suono
- Ogni modello ha pezzi con nome: `corpo`, `caricatore`, `otturatore`, `grilletto`, `pompa` o `tamburo`, e punti `bocca`, `espulsione`, `manoD`, `manoS`, `presaCaricatore`. Unità metri, canna verso −z, origine nel pugno destro, come oggi.
- La ricarica è una sequenza di momenti con nome e tempo (`stacca`, `butta`, `prende`, `infila`, `arma`), scritta una volta sola in `ricarica-armi.js`. Mano, pezzi e suoni leggono la stessa: niente tempi copiati.
- Ricarica vera: le munizioni contano, il caricatore vuoto cade sulla neve e ci resta un po', con mezzo caricatore si fa più in fretta. Si interrompe se cadi o prendi una botta. Sugli sci: bastoncini appesi al polso, busto che resta in equilibrio.

## La vernice
- Densa: esce a palle o a getto con fili, si allunga, si schiaccia, schizza, cola sui muri e sulle giacche, sulla neve affonda e fa crosta, col gelo rallenta e si opacizza.
- La scia: tenendo premuto in discesa resta una striscia continua, con larghezza che cambia con la velocità, bordi irregolari e gocce. Gli sci che ci passano sopra se la portano via e la tirano; la neve nuova e il gatto la coprono.
- Chi è colpito: macchia nel punto giusto e che resta addosso (giacca, casco, maschera); si pulisce la maschera, ride, si arrabbia o ti insegue secondo il carattere. Anche tu ti sporchi. Colori diversi.
- Non è un'arma che ferisce: reazioni e forze dell'ordine la trattano come un dispetto, non come una sparatoria.

## Limiti che valgono per tutti
- **Bambini, scuola sci e maestri mai colpiti né sporcati né bersaglio**: `protetto()` in `armi.js` vale per ogni arma, granata e per la vernice, scia e schizzi compresi. `protetti-urti` e una prova nuova per ogni arma.
- Ultra: ogni pezzo al massimo 1 ms in più, misurato con e senza, senza togliere niente. Macchie e bossoli in disegni unici a posti contati. Le forme buttate si liberano: `node prove/corpi-buttati.mjs`.
- Suoni nostri o liberi e ridistribuibili, con fonte e licenza.
- Si parte da main aggiornato, ramo proprio, studio e foto ferme invece del gioco intero, un giro Mac per volta. Foglio prima/dopo alla regia, poi `su-main`. Pubblica solo la regia.
- Prima consegna piccola: un'arma sola finita da capo a piedi vale più di sei a metà.
