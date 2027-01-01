# La gente ferma: il corpo vero al posto del pupazzo

**L'elenco vero** (com'era prima di questo ramo)

| Categoria | File | Quanti | Figura di prima | Si vede da |
|---|---|---|---|---|
| Chi guida e chi siede accanto, auto in marcia | `auto.js`, `traffico.js` | fino a 6 pupazzi | pupazzo di folla.js, niente mani sul volante | 22 m; oltre, vetri scuri |
| Auto rubata | `guida-auto.js` | 1–5 | corpo vero | sempre |
| Motoslitte del soccorso e gatti | `autisti.js` | 4 al massimo | pupazzo | 110 m |
| Autista dell'autobus e dello spazzaneve | `strade-vive.js` | 1 per mezzo | corpo vero | sempre |
| Cabinovie, chi aspetta coi suoi sci | `stazioni.js` | 4–5 per stazione | pupazzo cucito in una maglia, immobile | sempre |
| Cima delle seggiovie, chi si sistema | `stazioni.js` | 2 per stazione | come sopra | sempre |
| Pubblico al traguardo | `scenografia.js` | 26 | pupazzo, tutti lo stesso movimento | 260 m |
| Festa in mezzo alla pista (impresa) | `scenografia.js`, `imprese.js` | qualche decina | pupazzo, tutti lo stesso movimento | tutta la pista |
| Soccorso a piedi, chi aiuta, chi è a terra | `soccorsi-pista.js`, `corpi-pista.js` | 2–6 | corpo vero da vicino, passa da corpi-pista | come chi scia |
| Osti, venditori, terrazze | `festa.js` | – | corpo vero | come le feste |
| Pilota dell'aereo | `aereo-forme.js` | 1 | forma fusa con l'aereo | dai vetri |
| Code, seggiole, cabine, addetti | altri file | – | dell'agente media distanza | – |

**Fatto**
- `mani-comandi.js`: la presa su volante e manopole, tarata misurando la mano cucita contro il tubo.
- `gente-ferma.js`: la posa seduta. Chi è alto sta più giù e più sdraiato, chi ha le braccia corte porta avanti il sedile. `Conducenti` è una rosa fissa di 12 persone (Ultra; 8, 6, 4 sotto) prestate alle auto vicine: la memoria non cresce col traffico. L'auto ricorda chi aveva a bordo e, se la rubi, ci trovi la stessa persona seduta allo stesso modo.
- `cinture.js`: un nastro solo per tutti, steso sul petto vero.
- `abiti-lavoro.js`: soccorritore, gattista, carabiniere al volante.
- `autisti.js` riscritto sul corpo vero; restano i nomi che usano `peso.js` e `slitte-lama.js`.
- Stazioni, pubblico delle gare e festa in pista: li fa l'agente della media distanza (`gente-impianti.js`, `fermi` e `platea`), col corpo di chi scia. La mia versione (`gente-scena.js`, corpi di persone.js con gesti di tifo e di ballo) è tolta, per non avere due sistemi sulle stesse persone: sta nella storia, commit 632a1857.
- Pagina di studio: `prove/ferma-studio.mjs`. Prova Node: `prove/gente-ferma.mjs`.

**Prove**
- `prove/gente-ferma.mjs`: 744 controlli (8 auto × 12 persone × 3 sterzate, passeggeri, motoslitta, gatto, 24 cinture), limite 8% di punti dentro il tubo anche coi guanti.
- Studio sui Mac: `prove/spigolo-gente-ferma.mjs` (`giro-mac.sh gente-ferma dopo`), un minuto e mezzo. La figura vecchia si rifà con `SOLO_DOPO=`.

**Trovato guardando le foto, e corretto**
- L'attacco alto della cintura stava alla larghezza della portiera, fino a 27 cm fuori dal montante: le carrozzerie si stringono in alto. Ora c'è la misura per modello (`MONTANTE`).
- Il nastro spariva sotto la giacca: la maglia da vicino sta 5–150 mm più in fuori di quella leggera, e col braccio avanti la spalla si alza. Ora si misura sulla maglia che si vede e sulla persona già seduta (1–3 ms, una volta per persona).
- Le braccia di chi sta in auto partivano dalla posa del quadro prima e la spalla sommava il suo giro: la stessa persona cambiava posa da una prova all'altra. Ora ripartono dal riposo (`vesti` in `guida-auto.js`, vale anche per il furto).
- Il braccio del passeggero della compatta usciva fino a 9 mm dalla portiera: sta 1,5 cm più verso il centro.
- Soccorritore a mani nude e senza casco: ora casco, guanti e manica che entra nel guanto. Guanti anche al gattista.
- Un giro chiuso di importazioni (`stazioni.js` → gente) fermava l'avvio: mai far importare la gente a un file caricato prima di lei.

- Capelli del gattista a filo del soffitto: il sedile di guida del gatto sta 3,5 cm più giù, anche per chi gioca. Indice e medio chiusi sulla corona.
- Gente seduta per strada senza macchina: la carrozzeria aspetta la scheda, le persone no. Ora a ogni quadro si guarda se quella carrozzeria, a quella distanza, si può disegnare; se no si nascondono anche loro.
- Peso: la prima misura a coppie sul PC, sporca (processore al 97%), dava 4-20 ms in più vicino alle auto. Ora il corpo intero ce l'ha solo chi sta nell'auto più vicina, fino a 3,2 m; leggero fino a 6-7 m, molto leggero fino a 11 (`fasce` in `persone.js`, per persona o per gruppo). Le pose vanno a 30 al secondo oltre 4 m, 15 oltre 7, 8 oltre 11, 5 dietro la camera.
- L'auto accanto a chi gioca non resta vuota: se la rosa è finita, la gente la cede la più lontana.

**Visto in partita, sui Mac, Ultra**
- Auto in paese, gatto e motoslitta da 2, 5 e 15 m: zero errori (giri 52692519357, 52697865938 e 52744390798), sul ramo di prima coi visi vecchi.
- Furto completo, con salita, guida, inseguimento e tirato fuori: zero errori (giro 52678400891).
- Nella scena con sei auto la scheda del Mac a volte cade («Metal command buffer execution failed»). Succede anche coi conducenti spenti, due volte su due nel giro 52697865938: non viene da qui.
- Appena si arriva di colpo in paese alcune carrozzerie mancano per qualche istante: ora manca tutta l’auto, vedi in fondo.

**Consegna**
- Ramo `claude/spigolo-conducenti-consegna`, rifatto da `claude/spigolo-consegna-3012`: visi, capelli, corpi e teste sono quelli della consegna.

**Restano**
- Con più di cinque auto vicine, quelle in più tengono il pupazzo di prima.
- A luci tutte spente orecchie, mani e bordo del casco danno ancora un filo di rosso, e il viso si accende di rosso col sole dal finestrino. La correzione è 596e68b8 su claude/spigolo-dodici-meglio: quando arriva su main vanno rifatte le foto.
- Il nastro scuro sulla giacca scura dei carabinieri si distingue appena.
- Il pilota dell'aereo è ancora fuso nel modello.
- **Da misurare sul PC** quando Fabio non lo usa: `MISURA=1 node strumenti/turno-pc.mjs conducenti-ms --minuti 12 -- node prove/ferma-costo.mjs`, tetto 1 ms. Dopo l'alleggerimento non è mai stato misurato.

## 30 dicembre, pomeriggio: auto intere o niente
- Le foto del giro 52763025864 mostravano due pupazzi seduti per aria, con ruote e vetri ma senza carrozzeria. Ora, finché la scheda non può disegnare la carrozzeria, l'auto in marcia non mostra né ruote, né abitacolo, né ombra, né persone (`intera` in `muovi`, `auto.js`).
- Restava un parabrezza da solo: lamiera e vetri hanno due programmi, e quello dei vetri poteva essere pronto prima. Ora i vetri aspettano (`aspettano`). Ogni maglia ha i suoi gruppi: chi misura il parabrezza dal modello (`vetro-vivo.js`) non cambia.
- Il filo e il microfono della radio del gatto non passano più nei capelli di chi guida (`cabina-gatto.js`).
- **Prove**: Mac 52779679743 bene, zero errori, `carrozzerieInRitardo.resti` 0 su 671 quadri (189 con la carrozzeria ancora in arrivo); nuvola 52779701420 verde (costruzione, protetti-urti, bambini-salvi, gente-ferma, occupanti-auto, furto-auto, gente-compila su Windows). Foglio: `prove/fogli/conducenti-consegna-3012.jpg`.
- **Difetti**: arrivando di colpo in paese la strada resta senza qualche auto finché le carrozzerie non sono pronte (37 s sui Mac online, sul PC da vedere). Nelle foto le ruote sembrano un po' staccate dall'ombra: questo ramo non tocca le ombre, da guardare. Una caduta della scheda grafica nel primo tentativo del giro Mac di prima (52774081683), non ripetuta nell'ultimo.

## 30 dicembre, notte: l'auto sembrava per aria
- **Non lo era.** `prove/spigolo-ruote-a-terra.mjs` prova una berlina su tutte le strade del paese, 17.448 ruote: metà a +6 mm dall'asfalto, 95% entro +15 mm; oltre 4 cm lo 0,4%, soprattutto ai capi delle strade. Su main è uguale. Anche l'ombra era al posto giusto: calcolata lungo il sole combacia con la foto.
- Mancava lo scuro dove la gomma tocca. Ora sta nella macchia che già si disegnava sotto l'auto (`sotto` e `stendi` in `auto.js`), senza chiamate in più; la gomma si scurisce verso terra e si schiaccia di un centimetro (`ruote-vere.js`).
- **Edifici che non arrivavano sul PC**: con l'unione di cellulare `m.ombra` voleva dire due cose. Corretto in 6bbe9734, prova `prove/edifici-arrivano.mjs`.
- **Prove**: Mac 52852444125 e nuvola 52852531670 verdi (Windows compreso). Foglio: `prove/fogli/ruote-a-terra-3012.jpg`.
- **Difetti**: da cinque metri, in piena ombra, un filo dell'effetto resta. Nelle due prime foto del giro la berlina manca ancora (carrozzeria in arrivo). Qualche ruota ai capi delle strade resta alzata, come su main. Da misurare sul PC: millisecondi delle ombre sotto le auto.
