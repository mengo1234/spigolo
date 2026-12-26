# Scarponi della gente da vicino

Ramo `codex/gusci-materia`, base con `origin/main` a `57c7f1b`. Il confronto dei ginocchi mostrava un riflesso continuo sullo scarpone giallo, senza una zona di contatto leggibile sotto le chiusure.

A persone: in `src/persone-corpo.js` ho innestato `src/gusci-materia.js` nel solo ramo delle scarpe, prima della neve. Sullo scafo uso la V per la luce residua sotto le leve di `scarpe-gente.js`. Rimane pari a uno sul modello precedente. La distanza dalla cucitura continua a servire per il cuoio.

Lo scafo e il gambetto ora hanno due diverse satinature. Le abrasioni aggiunte seguono il bordo vicino agli attacchi, la gomma ha solchi che si interrompono al ponte della suola, le leve hanno spazzolatura fine e le fasce hanno coste. Restano le scanalature, il marchio, i graffi e la neve originali. Il filtro dei dettagli usa lo spazio coperto da ciascun pixel. L'effetto sfuma con la distanza fra 5 e 11 m, senza nuovi attributi, texture o passate. Anche i modelli da snowboard con tinta in cuoio mantengono il comportamento precedente.

## Verifiche

- `node prove/gusci-materia.mjs` controlla la cucitura effettiva di due paia di scarponi e di un paio di pedule, la separazione fra materiali sui triangoli e i programmi colore e profondità. Superato ai quattro livelli sia con la vecchia geometria sia caricando in memoria la nuova da `-feltro`. Con le nuove chiusure 1308 vertici dello scafo ricevono ombra a livello 0 e 212 a livello 1, nessuno a 2 e 3. Questi conteggi possono variare con la tassellazione.
- `node prove/appoggi-pista.mjs` supera 4688 appoggi dei 34 stampi. Scarti massimi di 0,000 mm verticale e 1,343 mm laterale sulla geometria di partenza. Superata anche `node prove/ghette-festa.mjs`.
- Verifica locale aggiuntiva con EGL e Mesa OpenGL ES 3.2 fuori dal browser. Il frammento compila. Isolando il ramo scarpe, sulla fascia gialla a 67–71 mm di altezza ho misurato una rugosità media di 0,565 sullo scafo e 0,635 sul gambetto, prima entrambe 0,443. Sotto una leva con V a zero il coefficiente di occlusione cala da 0,840 a 0,370. I 61 440 campioni di cuoio o a distanza restituiscono gli stessi valori RGBA8 di rugosità, occlusione, metallo e luminanza di base. È una misura del materiale, non una fotografia della scena illuminata.

## Confronto in gioco

Dalla copia con le nuove leve, puntando a turno il server alla versione di partenza e a quella integrata, usare il copione comune `PORTA=5420 L=610 A=530 node prove/persone-studio.mjs prove/scarpe-gente.studio prove/uscite/scarpe.jpg 3`. Verificare soprattutto il giallo di lato, la presa sulle caviglie in curva e i passaggi tra livelli. Su Pixel resta da misurare il costo del frammento e da escludere sfarfallio sulle leve in movimento.
