# Vernice (ramo claude/spigolo-vernice) · 29 dicembre

Stato: solo letture, nessun codice ancora. Regole: `armi-regole.md` nelle note della regia.

Che cosa si può riusare, letto in main (bcbc0783):
- `sangue-muri.js`, classe `SangueMuri`: raccoglie le facce vere vicine, segue ogni goccia fino al muro (`segue`), ritaglia la macchia (`scrivi`) e la fa colare. Manca il colore per macchia: ora è scritto nel materiale (`materia`). È la base per muri, legno e vetri.
- `spari.js`, classe `Spari`: pezzi in volo a posti contati, con `LAMINA`, `CORONA` e `GOCCIA` già liquide (`bagnato`). Sono foglietti rivolti a chi guarda: le palle e i fili densi vogliono un volume vero.
- `memoria-neve.js`, classe `Memoria`: anelli che non dimenticano, con la neve nuova (`riempi`) e il gatto (`quota` cambiata) che li coprono. È la base per la scia.
- `granate.js`: `vola` per arco e rimbalzi. File della chat oggetti: la granata di vernice si concorda con loro.
- `armi.js`: file della chat cadute. Da lì serve `protetto()` per bambini, scuola sci e maestri.

Da leggere ancora: `protetto()` e il giro del colpo in `armi.js`, `sangue.js`, `tracce.js`, le trame dei vestiti, i gesti di chi reagisce.
Ordine: getto, macchie, scia, persone sporche con la prova sui bambini, misura (al massimo 1 ms in Ultra), foglio dallo studio.
