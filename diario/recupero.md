# Recupero: innesti in sospeso, scarponi e attrezzatura

## 1. I cinque innesti in sospeso (26/12)
Nessuno era già entrato per altra via: in `src/` mancavano tutti gli agganci. Applicati uno alla volta, ognuno con le sue prove e il suo commit.

| Innesto | Come è entrato | Che cosa cambia in gioco |
|---|---|---|
| `giacche-colori` | così com'era | giacca, fantasia e scarponi restano gli stessi avvicinandosi: prima il numero 12 aveva scarponi azzurri da vicino e rossi da lontano |
| `morbidi-pista-dopo-giacche` + `attacco-morbido` | a mano, sopra le giacche | chi scende in tavola ha lo scarpone morbido vero, coi suoi colori, chiuso nelle fasce; prima portava uno scarpone da sci dentro l'attacco da tavola |
| `gusci-pista` | a mano: in `folla.js` erano cambiate le righe accanto | la folla lontana ha punta tonda, collo scavato, suola col ponte, leve in rilievo |
| `contatto-divisa` | così com'era, sul `corpo-vero.js` nuovo di main | l'agente seduto o di schiena resta attaccato allo sci; l'altro sci si sgancia come previsto |

`passo-scarponi` e `piede-rientro` erano già dentro e non li ho toccati. Tutti i file di `innesti-pc/` ormai sono storia: non vanno riapplicati.

Fogli dentro il gioco, prima e dopo: [piedi in pista a tre distanze](../prove/fogli/recupero-piedi-pista.jpg), [sagome](../prove/fogli/recupero-sagome.jpg), [divisa](../prove/fogli/recupero-divisa.jpg). Si rifanno con `prove/piedi-pista-foto.mjs` e `prove/appoggi-divisa.studio`.

Prove passate: le quattordici dell'incarico più `pattini` (con le asserzioni nuove), `divisa`, `appoggi-soccorso`, `scontri`, `tinte-scarponi`, `luce-stoffa`, `passo-pista`, `gesti-pista`, `imbarco-npc`, `imbottiti`, `sci-portasci`; `TUTTE=1 scarpe-sagome` su 850 pose; `VERIFICA_INNESTO=1 morbidi-gente`. Le sagome vicine pesano circa 1.200 triangoli in più a persona: da misurare sul Pixel con la pista piena.

A persone: toccati `corpi-pista.js`, `corpo-vero.js` e `folla.js`, solo nelle righe degli innesti.
