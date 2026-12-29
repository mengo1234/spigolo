# Puntali del giocatore sul piano inclinato

Ramo `codex/mondo-puntali-pendio` da `53d8facd`, main 01fb7b9e compreso. Verificati novita.sh, sovrapposizioni, PR e rami recenti Claude. Aggiunti soltanto questo diario e `prove/mondo-puntali-pendio.mjs`. Nessun file di gioco modificato.

## Metodo

`node --max-old-space-size=320 prove/mondo-puntali-pendio.mjs --tutti` con Node 24. Senza --tutti stampa solo i dintorni degli impulsi e i riepiloghi. Riusa la funzione installa del film di 53d8facd in modalità secca. Nessun browser, renderer o workflow. Due colpi a 60 Hz a 3 m/s orizzontali, premuti a 12 e 40, seconda remata a 56, impulsi a 23 e 66. Prima piano, poi colloca su y = z tan(5°) in discesa lungo −Z. Misuro il passo tra f−1 e f nel piano tangente del mondo e la distanza normale dalla superficie. Il passo conta anche lo spostamento del giocatore. Controllo separatamente il minimo su tutti i vertici della maglia visibile del bastone trasformati nel mondo.

## Diagnosi

Sul piano XZ al quadro 23 ritrovo 222,838 e 134,559 mm. Sul pendio, quote e passi in mm per indice di puntale, segno positivo del movimento verso valle.

| f | quota 0 | passo 0 | avanti 0 | quota 1 | passo 1 | avanti 1 |
|---|---:|---:|---:|---:|---:|---:|
|21|90,99|50,61|50,53|42,66|49,68|49,01|
|22|54,46|35,95|34,93|32,54|208,24|−207,61|
|23|32,83|222,65|−219,76|30,00|134,38|−127,14|
|24|30,00|175,73|−166,23|30,00|119,59|−115,63|
|25|30,00|126,60|−118,95|30,00|93,89|−91,78|
|64|53,23|72,77|65,31|40,18|67,60|−67,40|
|65|36,20|158,14|−154,12|30,20|131,29|−120,36|
|66|30,00|135,87|−128,52|30,00|134,69|−119,99|
|67|30,00|126,06|−123,98|30,00|122,62|−110,23|

Il salto di 223 mm è un arretramento in avvicinamento. Il lato 0 ha anche −35,75 mm laterali al quadro 23. Il lato 1 inverte un quadro prima. Il movimento prosegue in fascia di appoggio. Al secondo impulso il lato 1 è già in fascia da 65. In presa-bastoni.js il ramo dietro risolve l’altezza rispetto a 30 mm locali, senza vincolo tangenziale nel mondo. La maglia si ferma almeno 27,26 mm sopra il piano nelle finestre di base. Quindi si vede una deriva della punta sospesa, senza contatto fisico col piano analitico.

## Varianti esclusivamente in memoria

Il banco aggancia in memoria anima.js, sciatore.js e presa-bastoni.js. Corsa riduce del 25% l’escursione iniziale delle braccia verso avanti nel solo argomento di remare, con attenuazione da 3 a 7 m/s e verso l’uovo. Quota aggiunge un raccordo da 30 a 3 mm tra le fasi 0 e 0,15 e ritorno tra 0,45 e 0,62. Nessun filtro temporale. Entrambe limitate a gioco con leva, sci, remata a tasto, a terra fuori caduta.

Intervalli nominali inclusivi con distanza inferiore alla quota richiesta più 1 mm. Cammino cumulato e massimo per passo in mm, solo quando entrambi gli estremi sono in fascia, escludendo l’arrivo.

| Colpo / lato | Base · intervallo, cammino / max | Corsa · intervallo, cammino / max | Quota · intervallo, cammino / max |
|---|---|---|---|
|1 / 0|24–32, 592 / 127|18–30, 343 / 37|20–29, 265 / 38|
|1 / 1|23–32, 562 / 120|18–30, 235 / 29|20–30, 189 / 26|
|2 / 0|66–73, 528 / 126|62–72, 242 / 42|63–71, 200 / 42|
|2 / 1|65–74, 676 / 135|62–73, 266 / 38|63–72, 245 / 39|

Con Quota al quadro 23 i passi sono 24,63 e 14,27 mm, al 66 sono 12,90 e 31,06 mm. Sui medesimi intervalli 24–29 il cammino passa da 445/337 a 172/102 mm, a 66–71 da 416/433 a 146/155 mm. Corsa da sola mantiene il vuoto sotto il puntale. Con Quota la maglia passa entro 1 mm a 20–29 e 20–30, poi a 64–71 e 64–72. Minimo 0,51 mm, nessuna penetrazione rilevata nei quadri campionati.

## Limiti e decisione

I due esperimenti conservano comandi e posa salvo braccia e quota sperimentale, con controllo a ogni quadro. Test alternato su 72 pose escluse identiche, incluse braccia webcam sintetiche, gioco spento, tavola, piedi, velocità 9 m/s e uovo. Nessuna misura della latenza fisica. Rimangono fino a 42 mm per passo in fascia e l’appoggio visivo anticipa anche se i comandi restano sincroni. La proposta non fissa la punta al terreno. Prima di considerare un aggancio verificare su Mac apertura delle braccia, anticipo, polsi e guanti, recupero, eventuale penetrazione con neve irregolare e altri bastoni. Piano ideale, due impulsi e velocità imposta, senza simulazione di accelerazione né neve renderizzata.
