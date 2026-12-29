# Barbe, baffi, basette e sopracciglia (29 dicembre 2026)

**Fatto.** `src/barbe-forme.js`: dodici modelli (ombra di due giorni, corta curata, corta incolta, piena, lunga, da montanaro, pizzetto, pizzetto coi baffi, basette lunghe, baffi folti, a manubrio, sottili) piantati sulla pelle vera, con densità, verso e lunghezza zona per zona, ciuffi, chiazze, peli ribelli, grigi. Lo stesso calcolo serve le due famiglie di teste:
- teste nuove: `src/barbe-nuove.js`, peli in un materiale loro, che leggono le mosse del viso da una trama sola in comune (1,3 MB in tutto, non per persona); la pelle sotto è scurita sul modello scelto. Chi porta che cosa sta in `PORTA`; per altri: `TestaNuova.nasce(nome, { pelo: { barba, seme, grigi, corta, cigli, uomo } })`.
- gente comune: `src/barbe.js`, nel materiale di sempre (nessuna riga in più nel programma grafico). Piena, lunga e montanara restano anche da lontano in 140 triangoli.

Quote: un uomo su tre con la barba, uno su dieci coi baffi (montanari, tirolesi e nonni 40 e 14 per cento), un terzo rasato, gli altri con l'ombra. Mai donne né bambini. Scelta dal seme: vicini diversi, anche in fila sulle piste.

**Prove.** `barbe-bocca` (nuova: baffi mai in bocca con otto espressioni, quote, vicini), `barbe-luce` (era rossa in partenza, ora verde), `testa-nuova-conti`, `facce-gente`, `protetti-urti`, costruzione: verdi. `capelli-vicini` era già rossa anche su main (le chiome superano i 62.000 triangoli); la parte delle barbe passa. Foto: `prove/spigolo-barbe.mjs`, `prove/barbe-studio.html`, `prove/barbe-gente.studio`; `prove/barbe-sagome.mjs` disegna senza scheda grafica.
