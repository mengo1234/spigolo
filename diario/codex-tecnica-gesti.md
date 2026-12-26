# Tecnica, gesti e appoggi in pista

A persone: nella fusione con d50cec9 ho raccordato in `src/gente-pista.js` la tecnica di Claude, la stanchezza, i gesti a distanza e il piede avanti. In `src/corpi-pista.js` lo specchio si applica anche alla posa di partenza del cambio di dettaglio. Le mosse del soccorso e la dissolvenza di 0,7 s rimangono. Nessuna modifica alle tecniche di base in `tecnica.js`, allo stile individuale in `stile-pista.js` o ai colori dei gruppi.

- `src/tecnica-gesti.js` fa avanzare la tecnica una volta sola. Durante una spinta, una curva caricata, un gesto o un salto attenua l'escursione che si aggiunge alla stessa posa già piegata. In piano, da fermi e nel pieno di uno sbilanciamento si conserva sui due sci la posa integrale di Claude. Il recupero segue il peso dello sbilanciamento.
- `src/curva-snowboard.js` compensa la deriva dello sguardo quando si inclina il fianco, smorza la compressione finale e guida il ginocchio. Con il destro davanti la spalla destra si prepara nel piano della tavola prima di cercare il bordo. La testa resta orientata a valle. I piedi seguono i due attacchi.
- Nel soccorso la caviglia si appoggia alla scarpa anche mentre gli sci scompaiono sotto il terreno. Prima il corpo cercava di raggiungere gli sci nascosti.

## Misure ripetibili

Eseguire `node prove/tecnica-gesti.mjs` e `node prove/appoggi-soccorso.mjs`. Su tre livelli di tecnica e quattro persone a 60 Hz ho misurato un massimo di 15,23° per fotogramma alla spalla e 4,59 m/s al gomito. Sui 120 campioni in presa la mano si sposta meno di 0,001 mm rispetto alla tavola. In soccorso lo scarto massimo del piede portante è 0,00012 mm, con passi fra fotogrammi entro 2,43 mm nella transizione.

Superate anche le prove Node `passo-pista`, `appoggi-pista`, `angolazione-sci`, `gesti-pista`, `presa-pista`, `curva-snowboard`, `cambio-presa`, `sguardo-gente`, `soccorso` e `gambe-pista`. Su 38 760 appoggi in curva su tavola l'errore resta sotto 0,001 mm. Sulle otto prese di `presa-pista` l'omero ruota entro 17° per fotogramma equivalente a 60 Hz, con tutte e cinque le dita verificate alle due distanze. Verificati in memoria anche il passo e la flessione del ramo a28a31c, che non sono la causa della deriva dello sguardo.

## Controllo visivo da fare

```sh
PORTA=5420 TAVOLA=1 CELLE='[["afferra",18,-50,3,1,0],["afferra",39,-50,3,1,0],["afferra",71,-50,3,1,0],["afferra",18,50,3,1,1],["afferra",39,50,3,1,1],["afferra",71,50,3,1,1]]' node prove/gesti-pista-studio.mjs prove/uscite/tecnica-tavola.jpg
```

La selezione numerica del copione è relativa agli adulti estratti nella scena. Verificare che siano rappresentati entrambi i piedi avanti. Sul Pixel reale restano da vedere il rientro del polso a bassa frequenza, il passaggio fra sagoma e corpo articolato e il contatto col pendio irregolare nella sequenza di soccorso. Le prove Node misurano il contatto locale.
