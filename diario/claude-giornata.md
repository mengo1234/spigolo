# La giornata vera della gente

Ramo `claude/spigolo-giornata`, da `claude/spigolo-gesti`, con dentro `claude/spigolo-prossimita`.

## Che cosa oggi sembra finto

Letto il codice com'era prima di questo ramo:

- **Le dieci e le cinque sono uguali.** `gente-paese.js` dà a ognuno lo stesso copione a ogni ora. Alle 17 c'è ancora chi compra lo skipass.
- **Nessuno lavora.** 34 persone (al livello più alto) che vanno, stanno, fanno la fila e spariscono. Nessuno tiene in mano un attrezzo.
- **«Passeggia» e «parla» riempiono.** Vanno a ovest, si fermano, vanno a est. Non c'è un motivo, e guardandoli un minuto si vede.
- **I ruoli non si incontrano mai.** Chi accompagna segue il suo, gli altri si scansano e basta.
- **I camerieri non servono.** Alle feste girano in tondo con il vassoio pieno, si fermano nel vuoto e ripartono.
- **I tavoli sono pieni a ogni ora** con le stesse persone, che non arrivano e non se ne vanno (solo se nevica).
- **Chi è fermo non si accorge di te** se resti a guardarlo: a questo ci pensa `prossimita.js`, che però aspetta ancora l'aggancio.
- **Sulle piste va meglio**: `voglie.js` e `cervello.js` danno già bisogni, carattere e motivi. `figuranti.js` (la fila agli impianti) è funzione del tempo e va bene così. `vita.js` e `pose-vita.js` riguardano chi gioca e chi recita: non c'entrano con la giornata.

In più, misurato: **chi entra nella sala rispunta subito fuori.** Nel paese del ramo di partenza, in due minuti, 7286 sparizioni durate meno di un secondo e nessuna vera. Nei rifugi, con la neve, 6 entrati e 6 rispuntati. Mentre sfuma, `persone.js` prende lo stato «via» per una fuga e rimanda la persona in strada.

## Che cosa c'è adesso

- `src/giornata.js`: l'ora decide il lavoro. Quattro delle 34 persone hanno un mestiere (spalatore, oste, garzone, più una coppia di amici). Nessuno in più.
  - Mattina: si spala la striscia di neve fresca (che si accorcia davvero, i mucchi crescono), l'oste apre la lavagna, il garzone porta il pane e l'oste lo prende.
  - Pranzo: si legge la lavagna, si entra, l'oste sulla porta chiama chi passa.
  - Pomeriggio: si scopa. Sera: la lavagna si chiude e si porta dentro, si rientra.
  - **Se resti a guardare**: 7–16 secondi e uno alza il mento, poi allarga le mani («allora?»), poi scuote la testa e ti volta le spalle.
  - **Tre storie senza parole**, una per volta, fra gente che c'è già: la lite (uno se ne va, l'altro ci ripensa, mano sulla spalla), due che si ritrovano, il guanto perso.
- `src/mestieri.js`, `src/attrezzi-lavoro.js`: pose con le mani sull'attrezzo; pala, scopa, casse, lavagna, mucchi, guanto.
- `src/rifugi-ore.js`: le tavolate arrivano e se ne vanno dalla porta (alle 9 circa metà, a pranzo tutte); i camerieri si fermano da chi è seduto, prendono un boccale, si chinano e lo posano; a vassoio vuoto finiscono il giro e lo riempiono. I bambini si muovono solo quando nessuno guarda.
- `src/gesti-vivi.js`: Bomba apre le braccia al massimo a 279°/s (erano 588): lo scatto stava nella preparazione, compressa in 0,24 s. Toni usa la destra in 37 battute su 60 (erano 48) e a altezze diverse. L'altro braccio, la spalla e la testa accompagnano.

## Prove

- `prove/giornata-paese.mjs`: lavori per ogni ora, attrezzo mai a più di 16 cm dalle mani, niente salti, storie finite 3 su 3 ciascuna.
- `prove/giornata-ms.mjs`: paese in vista, con e senza: +0,00 ms alle 10, +0,25 a pranzo, −0,02 la sera (Node, senza disegno).
- `prove/spigolo-giornata.mjs`: nel gioco vero, per il Mac.
- `prove/giornata-banco.mjs`: paese e terrazze senza grafica, con un piccolo disegnatore per guardare le pose.

## Agganci chiesti

- **`al-riparo.js`, `sparisce(p)`**: aggiungere `p.liv = p.prima = 4; p.mix = 1`. Adesso lo mette `rifugi-ore.js` da fuori.
- **`persone.js`, `vive`**: `if (d.recita) { p.saluta = 0; Prossimo.recita(this, p, dt); return }` con `import * as Prossimo from './prossimita.js'`. Senza, la prossimità in partita non si vede.

## Limiti

- Se la gente scappa, l'attrezzo in mano sparisce invece di cadere.
- I camerieri ci sono solo nelle tre terrazze di `terrazza.js`; negli altri rifugi i tavoli seguono le ore ma nessuno serve.
- `prove/prossimita-folla.mjs`: il limite di 1 ms con 64 persone addosso è sul filo (1,001 e 1,283 ms in due giri sul PC, con altre prove accese nel secondo). Il codice della prossimità non è cambiato.
