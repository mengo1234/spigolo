# Tavola e scarponi che non si vedevano

- Capitava anche a chi gioca: partendo con gli sci e prendendo la tavola dalla pausa per la prima volta. Chi parte già in tavola la vedeva subito.
- Sul Mac, dal menu e col tempo vero: su main `cd533d6f` scarponi dopo 11 quadri (1,5 s), tavola e attacchi dopo 17 (2,1 s); sulla candidata `94a12338`, che ha dentro `990c6ae9`, tutto dal primo quadro.
- Prova: `prove/spigolo-tavola-visibile.mjs`. Guarda se la scheda riceve il disegno, non se l'oggetto è acceso. Fallisce oltre 3 quadri.

**Conferma con la soglia stretta (3 quadri), Mac, dal menu, giro 52596421441.** Main `cd533d6f`: la prima volta che si prende la tavola gli scarponi arrivano dopo 11 quadri (1,69 s), tavola e attacchi dopo 17 (2,24 s). Ramo `9d0d41c6`: tutto dal primo quadro in tutte e quattro le partenze. Il film del METHOD in partita invece non è venuto: il browser del Mac si è fermato (tempo scaduto) e l'unica foto è nera, quindi lì non è verificato. Su Windows la prova è ancora in coda.
