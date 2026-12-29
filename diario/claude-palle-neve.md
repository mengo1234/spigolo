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
