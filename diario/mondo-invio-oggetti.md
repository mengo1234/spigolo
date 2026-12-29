# Invio degli oggetti a tavola

Ramo codex/mondo-invio-oggetti, base d3a7e769. Preflight novita, PR e sovrapposizioni. Esperimento confinato al banco. Guardia, Cose, Persone e banco condiviso invariati su disco.

## Diagnosi

Mac 52460825676, due esecuzioni dello stesso codice. In scena-panca-11-120 gli ospiti 10090, 10107 e 10124 hanno 0/9 parti di posate inviate in entrambe, contro 9/9 in copione. Il vassoio 10396 in scena ha 1/3 e 0/3. I programmi dei materiali vicini delle posate risultano in corso, vede restituisce falso. La maglia leggera della forchetta è inviata per altre istanze. Questo non significa che abbia disegnato il posto della mano vicina.

Persone.posaCose sceglie la banda per distanza. Cose.metti spegne la matrice precedente e scrive lo stesso posto logico nelle parti della nuova banda. soloPiene compatta le matrici. Guardia decide separatamente per materiale e forma davanti a renderBufferDirect. Il programma e le immagini possono diventare disponibili in momenti diversi. Il contatore delle chiamate di una maglia condivisa da solo non certifica la singola istanza.

## Prototipo da provare, non integrato nel gioco

prove/mondo-invio-oggetti.mjs aggiunge in memoria al solo banco mondo-oggetti-tavola la scelta prima di ritrae, dopo Guardia.finisci. Guardia.solito e Guardia.vede interrogano il bersaglio principale noto. Se un materiale manca, vede lo accoda con i limiti abituali. Si prova prima la banda richiesta, poi la leggera già prevista da Cose. Una decisione per vasca e banda per disegno. Solo per forchetta, coltello e vassoio già mostrati in banda vicina, davanti, entro 6 m, nel gruppo del banco. I 6 m comprendono i soggetti della prova. Nessun cambiamento ai corpi, alle pose, ai programmi o al limite di lavoro di Guardia. Nessun intervento a sipario, contesto perso, Guardia inattiva, camera diversa o destinazione ancora ignota.

Per il solo disegno Cose.metti sposta la singola istanza nel livello interamente disponibile, oppure Cose.nascondi la sospende se mancano entrambi. Nel secondo caso scompare anche il boccone associato alla forchetta. Le mani possono ancora restare vuote a freddo. I due utensili sono oggetti indipendenti. Ripristino in finally, anche in caso di errore. Nessuna garanzia di invio se cambiano camera o destinazione durante la chiamata o se interviene un altro filtro. Il campione è acquisito prima del ripristino, quindi prima di Guardia.passo. I contatori fila e corso di fine quadro possono differire di un passo dall'originale.

## Verifiche e riproduzione

Windows Node 24, --secco superato con vasche Cose e compattazione reali, Guardia e invii simulati, incluso il raccordo serializzato del banco, vassoio parziale, cambio di livello, istanza distante nella medesima vasca e ripristino dopo errore. Sequenza 34 campioni e quattro foto. --leggi su entrambi gli archivi originali conferma al 120 sette oggetti completi nel copione, zero nella scena. Nessun browser, Mac o workflow eseguito.

Mac con Vite già attivo sulla stessa revisione per entrambe le misure e medesima configurazione WebGL. Da radice, cartelle nuove.

```bash
set -eu
export PORTA="${PORTA:-5410}" ANGOLO=metal LIVELLO=ultra SU=spento
export CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
export PANCA=originale SOCCORSO=originale
mkdir -p prove/uscite/mondo
d=$(mktemp -d prove/uscite/mondo/invio.XXXXXXXX)
echo "$d"
node prove/mondo-invio-oggetti.mjs --secco
node prove/mondo-oggetti-tavola.mjs --mac "$PORTA" "$d/base"
node prove/mondo-invio-oggetti.mjs --mac "$PORTA" "$d/prototipo"
node prove/mondo-oggetti-tavola.mjs --coppia "$d/base" "$d/prototipo"
for lato in base prototipo; do
  node prove/mondo-invio-oggetti.mjs --leggi "$d/$lato"
done
```

Per le latenze ripetere i due comandi --mac sostituendo --mac con --ritardo e usando due nuove cartelle. Confrontare comparsa.tsv, ritardo.json e JPG. Il primo invio completo può essere leggero. Per il ritorno alla qualità vicina controllare anche scelte nei JSON sparsi. Banda -1 attesa, 1 leggera, 0 vicina. limite indica l'eventuale esclusione del prototipo. Il riepilogo --leggi segue le tre coppie di posate e il vassoio nel campo originale, non tutte le istanze.

Accettare solo dopo verifica che scelte sia popolato, nessun invio parziale nei gesti osservati, incremento degli oggetti completi rispetto alla base a freddo, ritorno al dettaglio vicino e nessuna ricaduta. Controllare i pixel dei bicchieri sul vassoio e del boccone sulla forchetta. Una maglia inviata non garantisce pixel visibili. Misurare separatamente il costo delle matrici temporanee e il tempo di preparazione, variabile fra esecuzioni. Non usare il solo azzeramento dei parziali come criterio.
