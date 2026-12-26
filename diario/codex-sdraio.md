# Sdraio e pelli delle terrazze

A rifugi: in `src/terrazza.js` sono cambiati solo i due costruttori locali di pelli e sdraio, ora importati dai moduli dedicati. Gli altri arredi, l'elenco degli ospiti, le pose, le quote e gli ostacoli restano quelli del copione. La pelle stampata delle altre panche in `edile.js` rimane disponibile.

## Modelli presenti

- Saxnerhütte ha tre sdraio a righe rosse, azzurre e verdi e tre pelli. Kalcheralm ha una sdraio verde e otto pelli chiare o grigie. Ratschingser Stub'n ha una pelle su una panca stretta da festa.
- `src/sdraio.js` riprende la sezione del telo, le quattro bande e il legno chiaro. I due telai pieghevoli si incrociano intorno a un asse passante. Il puntone sale dalla seconda tacca alla spalla dello schienale, con rondelle esterne. I quattro pattini appoggiano sul pavimento. La tela ha trama, orlo cucito, due facce, spessore di 3 mm e un avvolgimento sui rulli alle due estremità. La piega centrale lascia la seduta alla quota prevista per il bacino.
- `src/pelli-panca.js` individua il bordo libero dalla posizione della panca registrata da `edile.js`. Riprende la sagoma irregolare e il seme delle pelli esistenti. Aggiunge il rovescio, un lembo ricadente e fiocchi più lunghi sul bordo. La lana al centro è compressa in modo statico. Resta così anche se l'ospite si alza.
- Il cantiere riusa le maglie di muratura e la trama tessuto esistente. Per sdraio sono 2288 triangoli più 612 nei particolari. Per pelle sono 764 più 495 da vicino. Il primo modello aveva 176 triangoli per sdraio e 252 per pelle. La massima aggiunta in una singola terrazza è alla Kalcheralm, circa 10800 triangoli da vicino.

## Verifiche

`node prove/sdraio.mjs` controlla le facce, gli ingombri, i perni, la continuità del telo, il contatto con le assi delle due tipologie di panca e il passaggio attraverso `Mobili.estrai`. Tutte le facce seguono i rispettivi arredi. I sedici appoggi sono a quota zero. Le sedute sono a 220,55 mm sulla verticale prevista dal copione, con scarto di 0,55 mm. La verifica riguarda i modelli e la quota delle pose, senza simulare la deformazione di ogni giacca.

`node prove/consolle-festa.mjs` è passato anche dopo i raccordi alla terrazza.

Confronto con lo stesso copione e due server successivi, impostando porta e cartella.

```sh
PORTA=5420 LIVELLO=ultra node prove/sdraio-studio.mjs prove/uscite/sdraio-dopo famiglia tela incrocio perno lana verde grigia corta riposo profilo
```

Le viste riposo e profilo includono gli ospiti della Saxnerhütte. Sul Pixel reale controllare il primo caricamento della Kalcheralm, la stabilità del pelo in movimento e gli orli del telo vicino ai pantaloni. Le due scale di dettaglio usano le distanze già previste per gli edifici.
