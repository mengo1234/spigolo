# Continuità dei modelli della fauna

A Windows: per il gruppo che cura i modelli. Il cervo a 150 m nel film di moto usa il livello 2, ingrandito da una camera a 5,36 m per osservare la posa. Nel fotogramma 061 si vedono una zampa troncata e strisce sul fianco sia prima che dopo la modifica del moto. I due difetti sono presenti già nel file del modello a riposo, prima di applicare il movimento e il materiale.

`node prove/continuita-animali.mjs` legge soltanto i file `public/animali/*.dat`. Con una copia sparsa, DATI può indicare la radice della copia che contiene public. Il comando di base segnala i difetti e controlla formato, indici e pesi. Con `--json` il rapporto si presta a un confronto automatico. Con `--rigoroso` termina con codice 1 anche per un solo attraversamento UV, osso perso o perdita di influenza maggioritaria. Sui dati attuali questo esito è previsto. Non occorrono browser o Blender.

## Risultati su 4f857d66

Le isole sono le componenti connesse degli indici del livello 0, mantenendo distinti i vertici duplicati da xatlas alle cuciture. Un triangolo è sospetto quando combina indici di isole diverse. La percentuale si riferisce all'area 3D di queste facce rispetto all'intera superficie a riposo. Non misura la percentuale dei pixel difettosi. Il quarto gruppo di indici dei mammiferi serve per i gusci del pelo e non sostituisce il corpo.

Nessun attraversamento al livello 1 in tutte le specie. Al livello 2 si rilevano i seguenti risultati.

| Specie | Facce tra isole / totali | Superficie | Ossa senza peso | Ossa rimaste senza maggioranza |
| --- | ---: | ---: | --- | --- |
| Aquila | 290 / 296 | 98,3% | — | — |
| Camoscio | 416 / 664 | 60,9% | — | — |
| Cane | 475 / 675 | 70,0% | — | — |
| Capriolo | 431 / 618 | 65,8% | — | piedeAD |
| Cervo | 453 / 660 | 65,7% | coda2, piedeAS | collo2, metaAS |
| Gracchio | 120 / 120 | 100,0% | — | — |
| Lepre | 326 / 437 | 74,8% | — | collo2, radioD |
| Lupo | 497 / 653 | 71,9% | — | coda2 |
| Marmotta | 316 / 457 | 67,0% | — | metaPD |
| Stambecco | 440 / 606 | 70,8% | orecchioD, piedeAS | piedePS |
| Volpe | 504 / 680 | 73,1% | mascella | — |

Un osso perso ha almeno un peso non nullo sul livello 0 e nessuno sui vertici ancora usati. La seconda categoria conserva pesi ma perde tutti i vertici su cui quell'osso aveva più di metà dell'influenza (almeno 128/255). Sono avvisi da ispezionare, specialmente per le ossa poco influenti già all'origine. Al livello 1 scompaiono coda2 sul cervo e mascella sulla volpe, con pesi originali complessivi di appena 2/255 e 35/255. Per il capriolo collo2 e per il lupo coda2 perdono la maggioranza.

Il caso grave è piedeAS del cervo. Sommando una volta per vertice, da 83105/255 si arriva a zero. Il segmento precedente metaAS scende da 41225/255 a 3/255. Un controllo geometrico del quadrante anteriore sinistro (x e z positivi) alla quota locale di 43 cm dà 41, 15 e 0 facce che attraversano il piano nei tre livelli. La perdita si verifica prima del calcolo dell'appoggio sulla neve.

## Indicazione per la rigenerazione

In `strumenti/animali.py`, nel ciclo dei livelli presso le righe 338–342, il ripiego su `simplify_sloppy` considera le posizioni senza isole UV né pesi ossei. Anche il primo tentativo con attributi usa solo normali e UV. Conviene mantenere le separazioni dell'atlante, riservare vertici alle estremità e alle articolazioni e misurare l'influenza ossea dopo ogni riduzione. Se il budget rimane irraggiungibile, valutare un atlante proprio della sagoma ridotta. Prima di accettare il modello ricontrollare anche in movimento palchi, caviglie e zoccoli sui due lati. Nessuna modifica qui al generatore, alle risorse o alle distanze di disegno.
