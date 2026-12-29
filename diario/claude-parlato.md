# Claude · parlato, bocca e denti

## Che cosa muove la bocca oggi (prima di questo tema)
| Chi | Dove | Che cosa la muove | Fin dove si vede |
|---|---|---|---|
| Chi parla nei dialoghi e nelle missioni | `attori.js` `faccia()` | una lettera per volta (`BOCCHE`) presa dalla fase della frase, moltiplicata per la forza del suono: la lettera non cade dove la si sente | i 3 più vicini (4 nei dialoghi), sotto 110 m |
| Gente alla festa e ai rifugi | `persone.js` | solo apertura, osso Mandibola | finché c'è il corpo intero |
| Oste | `oste.js` | solo apertura | al banco |
| Sciatori in pista, maestri | `corpi-pista.js` | solo apertura, o un'onda se non c'è voce | corpo intero |
| Pattuglia | `gesti-pattuglia.js` | solo apertura | corpo intero |
| Bomba | `viso-mio.js` | mangia, beve, sorride. Quando parla è fermo e coperto dallo scaldacollo; non ha ancora una voce incisa | sempre |

## Com'è fatto adesso
- `strumenti/allinea-parlato.mjs` + `.py`: dai testi e dalle 4890 registrazioni impara da solo come suona ogni lettera (nessun modello scaricato) e scrive `src/visemi-dati.js` (275 KB, 151 compressi, si carica alla prima voce). I confini vanno poi sul salto vero dell'onda. Dopo ogni nuova incisione: `node strumenti/allinea-parlato.mjs --nuove` rifà solo i pacchetti cambiati (40 battute in 44 secondi, stesso risultato del giro intero); se cambia tutto il cast si lancia senza `--nuove`, così reimpara dalle voci nuove. `--controlla` dice che cosa è rimasto indietro. Legge `public/voci/*.ogg`, `src/battute-incise.json` e `prove/testi-voce.json`: i testi di ogni pacchetto vanno nell'ordine dei tagli.
- `src/visemi.js`: suoni → mascella, labbra, lingua. I vicini si mescolano; p, b, m, f, v arrivano sempre in fondo.
- `src/labbra-voce.js`: stessa interfaccia di prima (`labbra(detto).apertura`), più `forma` e `forza`. Tiene conto di cadenza, accento, velocità della sorgente e ritardo delle cuffie. Festa, oste, pista e pattuglia ne guadagnano senza cambiare niente.
- `src/bocca-parla.js`: `BoccaParla` (labbra che si chiudono a mandibola aperta, denti sul labbro, lingua vera, ombra e saliva, sopracciglia, ciglia e cenni sugli accenti) e `BombaParla`.

## Agganci chiesti
Tutti in `strumenti/agganci-parlato.mjs`; si mettono con `node strumenti/agganci-parlato.mjs --scrivi <file> <file>`, solo i propri. La prova in partita li mette da sola se mancano.

| File | Proprietario | Che cosa si aggiunge | Senza |
|---|---|---|---|
| `src/attori.js` | **gesti (S)**, sul suo ramo (deciso dalla regia) | import di `BoccaParla`; `this.vuole` (il viso prima della voce); `this.bocca` montata dopo `daiVolto`; i cenni sommati alla testa; `this.bocca.passo(...)` in fondo a `faccia()` | **nel gioco non si vede niente della bocca nuova**: resta la lettera per lettera |
| `src/incisioni.js` | **audio (H)**, sul suo ramo (deciso dalla regia) | `crea()` restituisce il taglio con `orologio` | dopo la cadenza i tempi preparati non si trovano: si stima dal testo |
| `src/palco.js` | **parlato (deciso dalla regia), già scritto** | `BombaParla` a ogni quadro, e i cenni di Bomba in `inPiedi()`; più `fermi()`, che rende solida la piadineria di Loris quando c'è `storia.presenze` | Bomba parla a bocca ferma |
| `src/regia.js` | **audio (H)**; ci lavora anche schermo (I) | `detto:C?.detto ?? riga` | la voce di Bomba, quando ci sarà, non guida la sua bocca |
| `prove/voci.mjs` | **audio (H)** | sei controlli che volevano la bocca spalancata appena c'è suono | la prova fallisce |

Provati, senza scriverli, sulle versioni di main, audio, trama e gesti: si attaccano tutti. Festa, oste, pista e pattuglia non chiedono agganci: guadagnano già dal nuovo `apertura`.
- A audio: Bomba non ha una voce incisa. Finché manca, la bocca segue il testo.

- A audio: quando incidi voci nuove rilancia lo strumento qui sopra nello stesso commit. Un pacchetto senza tempi non si rompe: la bocca ripiega sulla stima dal testo.
- A gesti: `accenti(detto)` di `labbra-voce.js` dà ora, fine e vocali forti della battuta coi loro tempi.
- A Codex viso (`codex/mondo-mac-viso-c`): provato in Node con le tue teste, le prove dei denti passano. Unendo i due rami però chi parla avrebbe due lingue, la tua ferma dentro i denti e la mia che si muove: la tua può restare per chi mangia e beve, ma va tolta da chi ha `BoccaParla`. Da decidere insieme.

## Misure (Node, `node prove/parlato.mjs`)
```
ok 4890 tagli, tutti coi loro suoni; 275 KB
   com'è incisa: 117 frasi · chiusure sul buco della voce 87, scarto mediano -18 ms, assoluto 38 ms, 90% entro 98 ms · insieme della frase 20 ms
   cadenza lenta 0,91: 117 frasi · chiusure sul buco della voce 96, scarto mediano -15 ms, assoluto 35 ms, 90% entro 108 ms · insieme della frase 25 ms
   cadenza svelta 1,09: 117 frasi · chiusure sul buco della voce 91, scarto mediano -18 ms, assoluto 38 ms, 90% entro 95 ms · insieme della frase 15 ms
   con accento: 117 frasi · chiusure sul buco della voce 90, scarto mediano -15 ms, assoluto 35 ms, 90% entro 100 ms · insieme della frase 20 ms
   al rallentatore 0,5: 117 frasi · chiusure sul buco della voce 85, scarto mediano -43 ms, assoluto 60 ms, 90% entro 115 ms · insieme della frase 30 ms
ok La bocca segue la voce incisa, allungata, accentata e rallentata
ok Numeri composti, arresto, fine frase chiusa e battute senza registrazione
   labbra chiuse su p, b, m almeno in un quadro: 30 quadri 100.00% · 60 quadri 100.00% · 120 quadri 100.00% · caso peggiore 0.96
ok 17557 chiusure guardate; la mandibola non salta mai più di 0.44 gradi in 1/120 di secondo
   toni: denti oltre la pelle 0.0 mm · lingua oltre la pelle 0.0 mm · lingua oltre i denti 0.0 mm · spiragli sulla p 0
   greta: denti oltre la pelle 0.0 mm · lingua oltre la pelle 0.0 mm · lingua oltre i denti 0.0 mm · spiragli sulla p 0
   milo: denti oltre la pelle 0.0 mm · lingua oltre la pelle 0.0 mm · lingua oltre i denti 0.0 mm · spiragli sulla p 0
   bomba: denti oltre la pelle 0.0 mm · lingua oltre la pelle 0.0 mm · lingua oltre i denti 0.0 mm · spiragli sulla p 0
ok Denti e lingua dentro la bocca per ogni suono, con sorriso e rabbia
   scarto massimo fra 30, 60 e 120 quadri 0.16 mm · velocità massima delle labbra 30: 199 mm/s · 60: 209 mm/s · 120: 225 mm/s
ok Stesso moto a 30, 60 e 120 quadri, anche con la frase interrotta
```

La misura di denti e lingua ignora fino a tre punti isolati di mezzo millimetro per vista (di tre quarti, sul filo del contorno, ne resta qualcuno).
La prova `prove/offline.mjs` è stata lanciata per sbaglio sul PC: apre un browser, è uscita subito in errore e non ha cambiato niente. `offline` e `voci-offline` restano da fare sui Mac.

## Limiti
- Bomba senza voce incisa: tempi stimati dal testo.
- La gente alla festa e in pista ha solo la mandibola: niente labbra tonde né chiusura separata.
