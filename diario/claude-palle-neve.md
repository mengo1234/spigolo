# Claude · palle di neve addosso (tema palle-neve)

Ramo `claude/spigolo-palle-neve`. Chiesto da Fabio: presa mentre si scia fa cadere giù in avanti, da fermi no.

## Come funziona
- `src/impatto-neve.js` giudica il colpo con un conto solo per tutti, NPC e chi gioca: velocità di chi scia, forza e peso della palla, punto del corpo, direzione, curva, aria. Esiti: `fermo`, `sbilancio`, `caduta` (`avanti` o `fianco`), `ride` per chi è protetto.
- `src/palle-corpo.js` porta l'esito sul corpo: cedimento del punto e ritorno, testa che gira, mano che pulisce, reazione secondo l'indole e la memoria, vendetta con la palla vera in mano. Le cadute sono quelle che c'erano già.
- `src/neve-attaccata.js`: schizzo secondo l'angolo, neve attaccata alla stoffa che poi si stacca.
- Bambini, scuola sci e maestri: con la palla tirata a mano ridono e basta; lo sparaneve li attraversa (`prove/protetti-urti.mjs`).

## Prove
- `node prove/palle-corpo.mjs`: tabella velocità × punto × forza, nessun NaN, nessun salto, protetti, costo.
- `prove/spigolo-palle-neve.mjs prima|dopo`: strisce nello studio. `prove/spigolo-palle-partita.mjs prima|dopo`: tirate e ricevute nella partita vera.

## Difetti trovati e chiusi
- La palla in mano a chi si vendica restava sospesa se il gesto si interrompeva.
- Chi si rialzava passava da terra a in piedi in un fotogramma (66-96 cm); ora si tira su da dov'era finito.
- Chi veniva preso in aria scattava in su; chi si rialzava senza sci stava sollevato dalla neve.
- In partita chi era colpito lontano da te spariva per un secondo o due: la figura della caduta non era ancora pronta sulla scheda grafica e la guardia la teneva nascosta. Ora chi hai attorno si prepara prima (`scalda`), e se non è pronto si usa la caduta di sempre (`siVede`).
- Prendere un bambino dava comunque una moneta: tolta.

## 29 dicembre 2026, sera: in partita
- Visto in partita sui Mac (giro 52604287943, ramo 7bbba061): chi viene preso in corsa va giù in avanti, si sporca e si rialza; chi gioca cade e in meno di tre secondi è di nuovo in piedi; da fermi non si cade.
- **Difetto trovato lì:** per circa 100 ms dopo il colpo uno sciatore restava casco, zaino e sci senza corpo. Quando uno è colpito si cuce la maglia fine e arrivano stoffe più grandi: finché la scheda non le ha prese la guardia salta il disegno. `subito()` in `src/corpi-pista.js` ora lo chiede a ogni quadro: maglia fine, se no media, se no figura leggera. Da rivedere in partita.
- `prove/giochi.mjs`, palla di neve: 0 su 8 sul Mac (7bbba061, con una distanza che non è un numero), poi 8 su 8 sul PC (df1349e8, dopo l'unione con main). Causa non trovata: si guarda il giro Mac 52620960339, e la prova adesso scrive le posizioni.

## 30 dicembre 2026
- Visto in partita sui Mac (giri 52620960339 e 52626744434): presa in corsa cade in avanti, di striscio si sbilancia, da fermi si resta in piedi, chi gioca è di nuovo in piedi in circa tre secondi. `giochi`: chi scia 8 su 8, chi è fermo 7 su 8. Pezzo della palla: mediana 0,1-0,2 ms.
- **Il corpo che mancava per un fotogramma, chiuso:** chi va a terra passa alla stoffa «da terra» (`sdraia` in `src/arti-fini.js`) dopo che si era già controllato che la maglia si potesse disegnare. `stendi()` in `src/corpi-pista.js` tiene il materiale di prima finché l'altro non è pronto. Prova: `node prove/corpo-steso.mjs`. Dopo questa correzione non è stato rivisto in partita.
- Aperto: `src/corpo-vero.js` (carabinieri e altri corpi veri) chiama `sdraia` allo stesso modo e può avere lo stesso difetto; il file non è di questo tema.
- `prove/ascolta-a-piedi.mjs` è rossa anche su main (velocità 484 contro 190).

## 1° gennaio 2027: il gesto si vede, e la battaglia (ramo `claude/spigolo-palle-di-neve`)
- Fabio: «troppo veloce, non vedo il braccio muoversi». La palla partiva dopo 0,23 s a piedi e 0,30 sugli sci; ora 0,57 e 0,58. Il rallentamento sta tutto in `ritmo()` di `src/lancio.js`: secondi veri contro i secondi delle strade già scritte. Raccolta da 1,16 a 1,74 s.
- Chi raccoglie arriva alla neve (prima chiudeva le mani alle ginocchia) e i bastoncini restano nella sinistra (uno galleggiava).
- `src/palle-corpo.js`: tronchi, muri e persone fermano la palla; si tira uno alla volta; chi ti vede schiva o si ripara; non si tira se in mezzo c'è un ostacolo o un bambino vicino alla linea; chi sta accanto può unirsi, al massimo in tre.
- `tronco()` di `armi.js` non vede niente nel primo mezzo metro: si parte da 70 cm più indietro.
- Prove: `node prove/palle-battaglia.mjs` (veloce), `prove/spigolo-palle-gesto.mjs` e `prove/spigolo-palle-battaglia.mjs` (gioco vero).
- Consegna del 1° gennaio: giro Mac 53143172691 verde. Visti in foto: gesto a piedi e sugli sci, albero, battaglia. **Non visti nel gioco:** muro, lancio corto e lungo, lancio a chi si muove, raccolta svelta sotto tiro (quest'ultima senza prova).
- La prima consegna (c8c35823) è stata ritirata: chi schivava senza un `posto` suo finiva con una posizione che non è un numero (`panico.js`, `calmato`), spariva, e tirargli bloccava il gioco in `ostacolo()`. Chiuso con `radica()` e con una protezione; la prova lunga in `palle-battaglia.mjs` fallisce senza.
- Ora chi gioca resta finché tiri. Simulazione: 62 palle loro contro 120 mie. Gioco vero (giro Mac 53146967882): 2 contro 9, nessuno perso.
- Unione con `claude/spigolo-zaino`: si toccano `lancio.js` e `lancio-pista.js`; il terzo argomento di `lancia()` deve accettare sia il numero (forza) sia l'oggetto. Le istruzioni sono in `diario/claude-zaino.md` del loro ramo.
- Dopo i voti di Codex (raccolta 4, sci 5, lancio a piedi 7): la raccolta si fa a destra, fuori da ginocchia e zaino; sugli sci i due bastoni stanno nella sinistra finché c'è la palla (`bastone()` in `palle-corpo.js`); a piedi il braccio sinistro accompagna e il busto si raddrizza.
- I muri di `urto()` hanno 60 cm di margine: la palla usa le pareti vere (`muro()`), e si rompe a 2 cm. Chi si muove: a piedi la velocità si misura da quando carichi il braccio; presi a 12, 20 e 26 m nel gioco vero. Raccolta sotto tiro 1,30 s contro 1,75.
- Prove nel gioco: `CASO=muro|mosso|fretta node prove/spigolo-palle-battaglia.mjs`.

## 2 gennaio 2027: chat ferma, come chiesto da Fabio
- **Finito e online dal 10° aggiornamento (34a39356):** gesto a piedi e sugli sci, mira, ostacoli, battaglia a turno, protetti mai nel mirino.
- **Non iniziato:** il ritmo della battaglia, almeno 2,5 s fra una risposta e l'altra. I tempi sono `TIRO` in `impatto-neve.js` e `turni()` in `palle-corpo.js`.
- **Non finito:** a fine raccolta la mano sinistra lascia la palla in fretta (16 cm a fotogramma); serve `pugni.js`, che è di Codex.
- **Mai visto nel gioco:** chi gioca resta finché tiri (provato solo in Node).
