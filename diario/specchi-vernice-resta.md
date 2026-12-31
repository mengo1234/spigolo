# Specchi e vernice sui mezzi: da continuare online
Ramo `claude/spigolo-specchi-vernice`, hash 1fee6b1d6, spinto e pulito. Niente prove sul PC: solo Node online e foto dai Mac.

**Fatto**
1. Specchi arancioni della compatta (1eb4a2971): lo spazzaneve in coda entrava di un metro nell'auto. `src/traffico.js`, `src/mezzi-strada.js`, `src/specchietti.js`, prova in `prove/strade.mjs`.
2. Vernice su auto, vetri, autobus, spazzaneve, gatti, motoslitte e reti: `src/vernice-mezzi.js`, agganci in `src/vernice.js` e `src/vernice-gioco.js`, prova `prove/vernice-mezzi.mjs`. Mai su bambini, scuola sci, maestri, né su un mezzo con un bambino a bordo, neanche schizzi.

Verdi: costruzione, protetti-urti, strade, guida-auto, abitacoli, furto-auto, vernice-mezzi, vernice-getto, vernice-protetti, vernice-conti, granata-vernice, granate-protetti.

**Resta**
- Foto specchi: giro Mac 52764970803 (compatta-neve, compatta-fermo, compatta-neve-fuori, compatta-sera-neve), in corso all'ultimo controllo.
- Foto vernice, mai viste: scena `auto` di `prove/vernice-studio.mjs` (auto, auto-portiera, auto-fascia, rete, rete-vicino). `prove/spigolo-vernice.mjs` legge `SOLO`, che di base fa `giacca,partita`: aggiungere `auto`. `strumenti/giro-mac.sh` prende `origin/claude/spigolo-<tema>`; `claude/spigolo-vernice` è antenato di questo ramo.
- Il programma grafico della rete (`materiaRete`) non è mai stato compilato in un browser: controllare gli errori e che il gioco si apra.
- Consegna: ultimo commit «PRONTO: …» con prove e difetti. Niente main.

**Difetti noti**: da dentro l'auto la macchia sul vetro non si vede; scheda grafica non misurata (processore 0,5-0,8 ms in Node col getto fisso su un'auto); spazzaneve, gatti e motoslitte non provati, autobus solo con una sagoma semplice.

**Da furto-auto (ha letto gli agganci, vanno bene; non ha rilanciato le prove)**: `vernice.js` e `vernice-gioco.js` restano a questo ramo fino al PRONTO. Nelle foto guardare: la macchia attaccata a un'auto che gira e frena, le colature su carrozzeria inclinata e vetri, che cosa si vede dall'interno attraverso il vetro. Peso totale in Ultra (limite 2 ms, scheda compresa): una volta sola, sul PC, quando la regia riapre la fila, con `prove/vernice-pc.mjs misure`.

**Aggiornamento**: il giro 52764970803 è scaduto (Mac lento, taglio a 8 minuti), nessuna foto degli specchi. Ramo ora a 87f327046 con `prove/spigolo-specchi-vernice.mjs` (specchi e scena `auto` della vernice insieme). Giro nuovo: 52767002687 sul ramo `claude/spigolo-mac-specchi-vernice`, già partito: guardarne le foto invece di rilanciarlo. La chat autobus si è fermata, continua la chat online.

**30 dicembre, chat online**: giro Mac 52767002687 guardato. Specchi giusti (compatta-neve, compatta-sera-neve, compatta-fermo: strada e strisce, niente arancione). Vernice su cofano, vetro, fiancata e rete si vede bene. Difetti trovati e corretti:
- La fascia finiva sulla ruota: restava su facce nascoste, sospesa in aria. Sulle ruote (auto, autobus, spazzaneve) la palla schizza e non resta.
- Il conto per seguire i mezzi sporchi era uno solo per tutti: con 3 o 5 mezzi sporchi se ne seguiva sempre lo stesso, e chi veniva rubato lasciava la macchia ferma nel posto.
- Un autobus già sporco si lava se sale un bambino.
- Scena nuova `mezzi` in `prove/vernice-studio.mjs`: autobus e spazzaneve veri, con la controprova del bambino a bordo.

**30 dicembre, chiusura**: unito main 99139967f. Foto in `prove/fogli/vernice-mezzi-3012.jpg`: Mac 52774130737 (specchi della compatta sotto la neve e di sera, auto, rete, ruota, autobus) e Linux online 52776746056 (spazzaneve).
- Lo spazzaneve nelle prime foto sembrava pulito: era la mira della prova, che finiva su lama e telaio. Tirando al parabrezza e alla portiera le macchie ci sono, al posto giusto.
- Autobus vero: la macchia segue il mezzo che avanza; salito il bambino è pulito e resta pulito dopo un'altra palla.

**Difetti che restano**: da dentro l'auto la macchia sul vetro non si vede; la fascia del getto è a pezzi squadrati, spezzata soprattutto sull'autobus; sulle porte dell'autobus la macchia non segue l'anta che si apre; una scheggia di fascia può restare nel passaruota; gatti delle nevi e motoslitte mai visti sporchi in foto; niente di questo visto in partita. **Da misurare sul PC**: peso in Ultra, limite 2 ms (`prove/vernice-pc.mjs misure`).
