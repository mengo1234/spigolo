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

- `prove/giornata-serve.mjs`: la mano del cameriere arriva a 13 cm o meno dal centro del boccale (30 servizi su 30, due terrazze); niente salti, nessun tavolo attraversato. Lo Stub'n non è coperto in Node: lì la prova si blocca su una coperta.
- `prove/giornata-studio.html` e `.mjs`: **il pezzo guardato da solo**, a strisce: camerieri (tre terrazze), storie, lavagna, invito, Bomba e Toni che parlano. Sul Mac parte lui al posto del gioco intero (`INTERO=1` per quello).

## Correzioni del 29 dicembre

- **Nessuno si volta più di scatto.** I 1270 gradi al secondo visti dalla prossimità non erano il busto: era la persona intera. Decine di punti scrivono `giro += quanto manca * dt * 6`, e mezzo giro parte a 1080 gradi al secondo. Ora `voltati()` in `movimenti.js` dà alla rotazione una partenza graduale e un massimo (circa 300, di più per chi corre o balla). Nel paese, in circa 300.000 fotogrammi, quelli oltre 350 gradi al secondo passano da 609 a 0. Chi deve voltarsi si gira prima di camminare.
- **Il ritrovo era coperto** perché chi accompagna si metteva 75 cm davanti al suo, cioè fra i due. Ora resta due passi indietro: 1,7 m dall'abbraccio in cinque prove su sei, 0,77 nella sesta.
- **Mai uguali:** ogni palata ha altezza, ampiezza, carico e ritmo suoi; la scopa ha colpi corti e larghi e pause; il cameriere e chi è servito hanno tre modi ciascuno; l'oste invita in tre modi; ci si stiracchia in tre modi.
- **Testa e busto seguono le mani** (`gesti-vivi.js`): un commento aveva inghiottito il codice dei cenni legati ai gesti, che non sono mai partiti. In più il busto prende la rincorsa, arriva con la mano e si assesta.
- **Bomba** coi bastoncini: massimo 238 gradi al secondo (313 con la stessa misura prima), busto 3,8 di variazione (2,4), testa 3,5 (1,1), spalle 7,7 (3,8). **Toni**: la mano destra passa da 62 su 88 a 54 su 85; la fila più lunga con la stessa mano da 8 a 5.
- Agganciati `gesti` in `palco.js` e `movimenti.js`. I turni variabili della folla acceleravano troppo i gesti (`conversazione.mjs` non passava): ammorbiditi.

## Agganci chiesti

- **`al-riparo.js`, `sparisce(p)`**: aggiungere `p.liv = p.prima = 4; p.mix = 1`. Adesso lo mette `rifugi-ore.js` da fuori.
- **`persone.js`, `vive`**: `if (d.recita) { p.saluta = 0; Prossimo.recita(this, p, dt); return }` con `import * as Prossimo from './prossimita.js'`. Senza, la prossimità in partita non si vede.

## Limiti

- Gli agganci di `prossimita` li porta la sua chat: qui non ci sono.
- Il cortile rialzato dello Stub'n in paese mangia ancora i piedi a chi ci passa.
- La sera in piazza resta poca gente (3-4 persone in vista alle 16:36, visto in partita sul PC).
- Se la gente scappa, l'attrezzo in mano sparisce invece di cadere.
- I camerieri ci sono solo nelle tre terrazze di `terrazza.js`; negli altri rifugi i tavoli seguono le ore ma nessuno serve.
- `prove/prossimita-folla.mjs`: il limite di 1 ms con 64 persone addosso è sul filo (1,001 e 1,283 ms in due giri sul PC, con altre prove accese nel secondo). Il codice della prossimità non è cambiato.

## Visto nello studio, 29 dicembre (Mac 52510690383, codice 27144c09; cameriere anche sul PC)

- **Bene:** l'abbraccio si vede tutto, la lite si legge, l'oste apre la lavagna, allo Stub'n il boccale arriva sul tavolo, Toni cambia mano.
- **Corretto dopo, da rivedere nello studio:** il cameriere passava nello schienale (ora serve dalla testata; chi siede in mezzo non viene servito); la gente davanti all'oste si ammucchiava, corpi uno dentro l'altro (`discosta()` in `gente-paese.js`, tre posti per leggere la lavagna, l'oste di fianco); lo spalatore si fermava addosso a chi si abbraccia; la mano di Toni entrava nella giacca; Bomba muoveva solo le braccia.
- Coppie più vicine di 45 cm, in media per istante, prima e dopo: alle 12:24 1,31 e 0,09; alle 10 0,27 e 0,08; alle 14:36 0,34 e 0,08; alle 16:36 0,59 e 0,09.
- Resta: il volto cambia quando arriva il modello fine (visto nello studio, non controllato in partita).

## Secondo giro nello studio, 29 dicembre

- **Visto nello studio (Mac 52520673182, codice 279e0946), su main con 0b60ac5a:** cameriere in testata, mai nello schienale, boccale sul piano a Kalcheralm, Saxnerhütte e Stub'n; la gente davanti all'oste non è più una dentro l'altra; abbraccio libero.
- **Chi siede in mezzo alla panca** (un posto solo, alla Saxnerhütte): il boccale resta in testata, chi gli siede accanto o di fronte lo spinge a metà strada e lui lo prende. Se non c'è nessuno se lo tira lui.
- **Sci in spalla.** Con qualcuno vicino alle punte, adesso o entro un secondo e mezzo, si alzano dritti davanti al petto con due mani (è il punto 0,3 del gesto di `sci-spalla.js`) e tornano in spalla quando c'è posto. Sci a meno di 13 cm da testa, collo o spalle di un altro, in media per istante, prima e dopo: alle 10 0,129 e 0,006; alle 12:30 0,081 e 0,011; alle 16:36 0,278 e 0,017.
- **Gente che affondava nella rampa della cabinovia:** il piano del pranzo finiva in cima alla scala e quello dopo ripartiva da terra. Ora riscendono. Era già su main; adesso la prova conta i quadri col corpo sotto terra.
- **`prove/gesti-vivi.mjs`:** gli accenti della parte 3 sono quelli della voce (`accenti` di `labbra-voce.js`), non più la stima dalle lettere. Main aveva cambiato i tempi stimati: la vecchia misura dava 1,06, la nuova 1,21 con la stessa soglia (1,15). Con gli accenti spostati apposta di 0,4 o 0,7 s dà da 0,99 a 1,13 e boccia.
- Limiti: con gli sci dritti chi li porta non li scansa da chi gioca (gli agganci di `sci-in-spalla.js` valgono solo in spalla); sulla scala della cabinovia ci si sfiora ancora ogni tanto.

- **Boccale passato, visto nello studio** (Mac 52544057862, dall'altra testata): la cameriera lo posa in testa, chi sta di fronte lo spinge, chi sta in mezzo lo prende e se lo avvicina. La forchetta resta in mano a chi spinge.
