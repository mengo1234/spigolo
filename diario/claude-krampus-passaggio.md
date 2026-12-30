# Krampus: a che punto siamo (30 dicembre 2026, 15:10, per chi continua online)

**Ramo su cui lavorare:** `claude/spigolo-krampus-neve` (contiene anche `claude/spigolo-krampus-camera` a390f93e5). Main è 9fd5c85d4. Su main spinge solo la regia: si consegna con un ultimo commit «PRONTO: …», con prove e difetti nel testo.

## Da vedere in partita, sui Mac (mai sul PC di Fabio)
`bash strumenti/giro-mac.sh <tema> dopo` lancia `prove/spigolo-<tema>.mjs` del ramo `claude/spigolo-<tema>`: per il tema `krampus-neve` quel file manca ancora, va fatto (può chiamare le prove qui sotto).
1. **Camera del dialogo**: `FUOCO=1 BREVE=1 node prove/spigolo-krampus.mjs dopo`. Si devono vedere le facce di chi parla e di Bomba, senza schiene in mezzo; i Krampus vicini alla camera disegnati da vicino. Prima: la schiena di Ploff copriva il centro.
2. **Neve, parata, schivata, lite in tre**: `DIFESA=1 node prove/con-server.mjs prove/krampus-lite-partita.mjs`. Mai lanciata nel gioco: può avere errori suoi.
3. **Conferma dell'errore col tempo zero**: come la 1, con `TEMPO_ZERO=1`. Serve solo a sapere la riga di «undefined is not iterable». In gioco il tempo zero non esiste, quindi non blocca niente.

## Da fare
- Pelo del re: di notte, da 25 metri, sembra fatto di schegge triangolari chiare e scure. Cabina, trono e tappeto della scala del villone sono approvati: non toccarli.
- Nella neve fonda i Krampus non rallentano, Bomba sì.
- Costo al fuoco 15,5 ms contro un limite di 13 (misura sporca). Costo dei corpi da vicino nel dialogo mai misurato.
- Il momento del colpo: controllare che mano e arma tocchino il corpo.
- Guardie: ramo `claude/spigolo-krampus-guardie` 7e9849e3 da unire e agganciare a `krampus:tenda`. Fabio per ora non vuole che si entri nel villone.

## Regole che contano
- I testi dei Krampus e della storia sono fermi: una riga cambiata va detta prima ad audio, perché ogni battuta ha la sua voce incisa. Ploff non parla.
- Mai contro bambini, scuola sci e maestri: vale `protetto()`. Maschere e nomi inventati, niente immagini o modelli scaricati.
- Nelle prove mai `giro.passo(…, 0)`.
- Dire sempre se una cosa è vista in partita, vista nello studio o solo provata coi conti. Foto a Fabio, parole semplici.
