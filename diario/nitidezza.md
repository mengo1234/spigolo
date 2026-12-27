# Upscaling, grafica «Estrema» e fotogrammi liberi su PC

**Fotogrammi** (`src/ritmo.js`). Su PC senza fotocamera non c'è più nessun limite: si disegna a ogni giro dello schermo (120, 144, 240, 360 Hz…). Se la scheda non ce la fa si scende a uno su due, uno su tre: sempre un passo regolare, mai sotto i 60 circa per scelta nostra. Telefono e fotocamera accesa restano fra 60 e 100, perché lì il fiato serve a chi legge il corpo.

**Livello «Estrema»** (`src/qualita.js`), solo computer. Ombre più fini e più lontane, alberi veri fino a 110 m invece di 74, bosco fino a 6,5 km, più neve, più sottobosco, gente e impianti visibili da più lontano. L'automatico ci parte sulle schede forti e ci sale sulle altre se reggono i 60. Per i moduli che non lo conoscono vale come `ultra` (`come`), quindi nessuna tabella va toccata; chi vuole numeri propri aggiunge `estrema` alla sua in `perLivello`.

**Upscaling in modalità Qualità** (`src/nitidezza.js`), su tutti i dispositivi. Si disegna a due terzi per lato e si ricostruisce l'immagine intera:
1. la camera si sposta a ogni fotogramma di meno di un punto e i fotogrammi si sommano, riportando ogni punto dov'era prima (profondità e camera; chi scia si riconosce dalla posizione, e si muove con sé);
2. dove il passato non vale si ricostruiscono i bordi dal solo fotogramma (EASU di FSR 1, licenza MIT);
3. un filo di nitidezza (RCAS di FSR 1).

Trame e disegni degli shader si leggono fini come l'immagine finale (`LUCE.uScarto`, il «mip bias»). Al livello leggera solo i passi 2 e 3; alla tacca più bassa niente. Parte spento: si accende dalle Impostazioni, che ne scelgono anche la misura (`diario/impostazioni.md`).

**Perché non FSR 4.1.** Passa dal driver AMD e da DirectX 12: dentro un browser non c'è modo di chiamarlo. Le altre strade guardate a dicembre 2026: `@pmndrs/upscaler` (schema FSR 2/3) vuole WebGPU e il gioco disegna in WebGL; Apex Neural Rendering di novembre ha pubblicato solo la generazione di fotogrammi per giochi Windows, l'upscaling è annunciato; SGSR 2 di Qualcomm si può portare, ed è nella prova (`prove/sgsr2.js`) come termine di paragone: lascia puntini e bordi doppi attorno a chi scia.

**Prova**: `prove/nitidezza.mjs` confronta la stessa veduta disegnata a quattro punti per punto con intera, tirata, ricostruita (ferma e in movimento) e con SGSR 2.
Misure (vicinanza al vero, più alto è meglio; 960x600): livello alta, tirata 30,9 dB, ricostruita da fermi 39,0 (intera 39,0), sciando 32,4, SGSR 2 sciando 31,9. Foglio: `prove/fogli/nitidezza.jpg`. `prove/nitidezza-gioco.mjs` prova il tasto, i livelli e il telefono dentro il gioco.

**Da sapere.** Sciando l'immagine resta un filo più morbida che da fermi: la nitidezza sale da sola, ma non è uguale. Chi scia lontano non ha una velocità sua: il suo passato si scarta e si vedono i bordi del solo fotogramma. Mai provato su una scheda video vera: qui si disegna col processore.
