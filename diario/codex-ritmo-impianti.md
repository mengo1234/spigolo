# Salite brevi e uscita in scarponi

La prova sul browser ha superato i 15 s su Racines-Giovo e Wasserfalleralm. Prima l'ultima vista poteva aspettare quattro secondi extra anche dopo le tre inquadrature di linea. All'arrivo servono ancora fino a 5,05 s in ovovia, dove si cammina e si agganciano di nuovo gli sci, o 3,2 s su seggiovia.

A casa: in `src/salita.js` ho limitato l'attesa usando il tempo totale delle inquadrature e lo spazio che resta per le successive. Ho mantenuto le sei sequenze, la velocità della fune, la dissolvenza, la camminata e il riaggancio. La corsa intera non cambia.

`node prove/ritmo-impianti.mjs` prova 720 combinazioni a 20, 30, 60 e 120 Hz, con copia della scena disponibile o assente, cime pronte o in ritardo. Prima 359 oltre soglia, dopo nessuna. Durata da 10,35 a 14,90 s. Superate anche presa-sci e freni-appaiati. Resta da controllare il primo arrivo a freddo su Pixel, in particolare la comparsa degli alberi se il caricamento è lento.
