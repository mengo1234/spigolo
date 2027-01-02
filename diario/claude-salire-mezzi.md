# Salire sui mezzi, lama e joystick (ramo claude/spigolo-salire-mezzi)

**Salire e scendere.** Gatto: `salita-gatto.js` (conti), motoslitta: `salita-slitta.js`, in scena `salita-viva.js`, portiere tagliate dalla lamiera vera `portiere-gatto.js`
(da chiuse: la forma di prima, costo zero). Si sceglie il lato libero (muri, neve alta, mezzi, gente), se no un avviso. Le fasi seguono appoggi e prese, non secondi; «usa» a metà fa tornare
indietro dal punto in cui si è. Scendere è la stessa strada all'incontrario. Gli sci si posano sulla pedana (gatto) o di fianco alla sella (motoslitta).
Auto (`guida-auto.js`): avevano già scena, lato e ripensamento in salita; ora prima di aprire si aspetta chi passa (al massimo 3,5 s), si preferisce il lato senza gente, ci si ripensa anche scendendo e il verso cambia senza scatti.

**Con lo snowboard.** Ci si sgancia come per andare a piedi (`sgancio.js`, fermato in piedi), ci si china, la tavola va sottobraccio e si posa sulla pedana del gatto o di taglio contro la sella della motoslitta, dall'altra parte; scendendo è la stessa strada e ci si riaggancia. Chi sale a piedi non si porta dietro sci o tavola lasciati altrove.

**Neve e lama.** La neve smossa veniva grigia la metà (due significati nello stesso numero): ora bianca. Il carico si vede dal primo momento. La lama bassa raccoglie a ogni velocità.
Chi è preso: prima era sepolto, o «investito» di nuovo dopo 1,4 s e buttato giù, o lasciato se ci si fermava prima di alzare. Ora resta sul carico (la neve gli fa la conca), e posato a terra si rialza.
Davanti alla lama non si stampano più impronte del corpo: restavano in aria come colonne. Bambini, allievi e maestri: mai, come prima.

**Joystick sul gatto.** A: alza o abbassa la lama da sola. Croce su/giù tenuta: a mano. RB: rovescia. RT/LT o levetta: avanti/indietro. B: sale e scende.

**Prove.** `prove/salita-gatto.mjs` (gatto e motoslitta); `prove/auto-scende.mjs`; `prove/mezzi.mjs` scene `sale` (VERSO, LATO, CHI, FURTO, ATTREZZO), `presa`, `pala`, `pad`.

**Difetti che restano.** Quando il corpo vero non è pronto chi è sulla lama sta in piedi sul carico, rigido. Non misurati gli fps sul portatile.
**Non visto** in foto (provato solo coi conti): muro accanto e lato opposto, attesa di chi passa accanto all'auto, scendere dall'auto e ripensarci. Non provato dal vero: tirar giù chi guida il gatto.
Le scene d'auto nel browser sulle macchine Linux online scadono all'avvio (275 s): l'ingresso in un'auto vuota è stato visto in locale, le scene `bimbo` e `strattone` no (`occupanti-auto` e `protetti-urti` verdi).
