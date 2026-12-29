# Controllo indipendente delle mani durante l’allaccio

Ramo codex/mondo-controllo-mani da 7720dd02, padre 31238c81. Main 01fb7b9e incluso. Preflight iniziale e finale con fetch, merge, novita.sh, PR aperte, sovrapposizioni e rami Claude recenti rispetto alla base comune. Ripetuto il controllo PR dopo un errore temporaneo di rete. Solo prova e diario.

## Come ripetere

Node 24, radice del ramo, con entrambe le revisioni disponibili a Git. Eseguire node prove/mondo-controllo-mani.mjs. Verifica che il solo cambiamento in src sia l’aggiunta al modulo allaccio-tavola.js e richiede i sorgenti della revisione isolata. La funzione proposta è inattiva nel gioco di 7720dd02. La prova legge muoviFermo senza intercettarlo, applica maniAllaccio solo a una copia dei pesi di ogni fotogramma e verifica che convergenza e tre maglie originali restino intatte.

Gli scarti sono distanze fra i medesimi vertici deformati, in mm locali. La tavola comprende superficie e fianchi, gli attacchi sono separati e assenti al livello 2. Orlo significa prima fascia del busto, gambe comprende il bacino. Gli incroci contano coppie di triangoli con intersezione spigolo-faccia, senza diagnosi di visibilità o profondità. Le quote di appoggio usano la traslazione di 65 mm su piano orizzontale. Nessun rendering o misura del terreno reale.

## Risultati

Nella transizione completa fra 7 e 6 i pesi a metà passano da 0,5 e 0,5 a 0,25 e 0,25 con 0,5 di spinta. La posa 8 è in piedi. L’effetto è simmetrico in entrambi i versi e nullo alle due estremità pure. Al centro l’anca sale di 350,5 mm e avanza di 120 mm. Il petto sale di 365,6 mm. Il ginocchio sinistro si sposta di 135,9 mm, il piede di 180,2 mm. Il centro tavola arretra di 207,5 mm e scende di 30,25 mm. Il minimo della superficie della tavola cambia solo di 0,012 mm sulla 8 vicina. Controllare soltanto la quota minima non rivela la traslazione.

Massimi euclidei per zona e per caso, arrotondati a 0,1 mm, sui tre livelli. Il centro usa corpi 8 e 9. I gesti della regia sono sulla 8.

| Caso | Busto | Orlo | Gambe | Scarponi | Tavola | Attacchi |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Metà 7 ↔ 6 | 410,2 | 410,2 | 399,5 | 224,0 | 213,9 | 209,2 |
| Da in piedi, 540 quadri | 1,8 | 1,8 | 1,7 | 1,0 | 0,9 | 0,9 |
| Uscita verso guarda, 270 quadri | 32,6 | 33,2 | 27,4 | 8,1 | 0,7 | 0,7 |
| Uscita con sola curva 8 | 1,4 | 1,4 | 1,3 | 0,7 | 0,7 | 0,7 |
| 45 dopo un secondo da seduta, 45 quadri | 370,6 | 370,6 | 358,8 | 204,8 | 195,4 | 191,1 |

La sequenza 3, 45 e 87 a 30 e 60 Hz parte con pesi nulli, due secondi di allaccio e un secondo di guarda. In chiusura il peso della 7 è minimo. Sul ritorno della 87 al quadro 90 a 30 Hz le otto coppie braccia–gambe restano otto con la sola curva e scendono a zero con la compensazione dei due pesi laterali. Questa seconda operazione muove anche il busto e le gambe.

Prova distinta della 45 con peso iniziale 7 pieno, un secondo di seduto, quindi cambio di azione ad allaccia. Il gesto scelto è scarponi, il peso iniziale effettivo della seduta è circa 0,913. Al quadro 6 a 30 Hz l’anca sale di 315 mm rispetto alla base. Sul vicino le coppie braccia–gambe passano da 134 a zero e quelle orlo–gambe da 15 a 21. A metà del passaggio puro sono rispettivamente 159 → 0 e 17 → 27. I controlli di intersezione su 13 campioni per maglia, sei maglie, trovano zero coppie braccia–gambe dopo. La sequenza seduta è indotta per verificare la transizione, non misura quanto spesso la regia la scelga in partita.

## Indicazione al coordinatore

Eviterei di applicare globalmente la curva 8. Preparare una traiettoria delle sole braccia con spalle raccordate al busto interpolato, mantenendo i pesi originari sulle altre zone. Tenere separata la valutazione della compensazione laterale. Riprendere di profilo la 45 nei primi 0,5 s dopo la seduta e la 87 negli ultimi 0,3 s del rientro, con camera ferma e neve visibile. Nessun aggancio, workflow o browser eseguito.
