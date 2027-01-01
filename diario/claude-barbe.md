# Barbe, baffi, basette e sopracciglia (29 dicembre 2026)

**Fatto.** `src/barbe-forme.js`: dodici modelli (ombra di due giorni, corta curata, corta incolta, piena, lunga, da montanaro, pizzetto, pizzetto coi baffi, basette lunghe, baffi folti, a manubrio, sottili) piantati sulla pelle vera, con densità, verso e lunghezza zona per zona, ciuffi, chiazze, peli ribelli, grigi. Lo stesso calcolo serve le due famiglie di teste:
- teste nuove: `src/barbe-nuove.js`, peli in un materiale loro, che leggono le mosse del viso da una trama sola in comune (1,3 MB in tutto, non per persona); la pelle sotto è scurita sul modello scelto. Chi porta che cosa sta in `PORTA`; per altri: `TestaNuova.nasce(nome, { pelo: { barba, seme, grigi, corta, cigli, uomo } })`.
- gente comune: `src/barbe.js`, nel materiale di sempre (nessuna riga in più nel programma grafico). Dal livello 2 in poi (60 m in Ultra, 20 m in Alta) resta solo la pelle scurita.

Quote: un uomo su tre con la barba, uno su dieci coi baffi (montanari, tirolesi e nonni 40 e 14 per cento), un terzo rasato, gli altri con l'ombra. Mai donne né bambini. Scelta dal seme: vicini diversi, anche in fila sulle piste.

**Prove.** `barbe-bocca` (nuova: baffi mai in bocca con otto espressioni, quote, vicini), `barbe-luce` (era rossa in partenza, ora verde), `testa-nuova-conti`, `facce-gente`, `protetti-urti`, costruzione: verdi. `capelli-vicini` era già rossa anche su main (le chiome superano i 62.000 triangoli); la parte delle barbe passa. Foto: `prove/spigolo-barbe.mjs`, `prove/barbe-studio.html`, `prove/barbe-gente.studio`; `prove/barbe-sagome.mjs` disegna senza scheda grafica.

**30 dicembre, dopo il voto (dodici 8, gente 7,5).** Barbe corte più rade sotto lo zigomo e folte su mento e baffi, bordo sfumato; baffi a manubrio rari; tinte meno arancioni; sopracciglia di Rudi e Loris più chiare e rade.

**Luce della scena.** La luce indiretta sui peli dei dodici era gonfiata di 1,45: ora è 1. `prove/sei-luci.js` + `PARTI=luci`: sei luci con la palla grigia accanto, più i numeri. A luci spente capelli, barbe e sopracciglia dei dodici valgono zero. Nella gente comune resta acceso il bordo rosso della pelle (0,03–0,04): è la riga `bordo` di persone-corpo.js, della chat dei dodici.

**Costo dei dodici** (PC, d3d11, 1280×720, a 0,6 / 1,5 / 5 / 12 m): Sepp 1,23 / 0,31 / 0,16 / 0,06 ms, Toni 1,22 / 0,39 / 0,21 / 0,15, Rudi 0,23 / 0,10 / 0 / 0,07. A 60 cm Sepp e Toni passano il millisecondo. Gente comune: non rimisurata dopo le correzioni.

**Manca.** Mai visto in partita. La brina è pronta ma nessuno la accende. Nella figura del livello 2 una barba grigia quasi non si vede.
