# Terrazza della Saxnerhütte

Diagnosi su 76a02020 con origin/main 01fb7b9e. Nessuna correzione al gioco.
Nelle foto 52410185403 al fotogramma 120 i protagonisti hanno arti visibili.
Allo stesso tavolo si vede la staccionata attraverso maglioni, colli e braccia.
Nel soccorso compare anche un busto rosso tagliato in alto. La sola foto non
identifica quella persona né distingue una superficie vicina dal taglio della camera.

## Prova Mac

Dalla radice con dipendenze disponibili e Vite del ramo già attivo sulla porta
5410, eseguire `PORTA=5410 bash prove/mondo-terrazza.sh dopo`.
In prove/uscite/mondo/ si ottengono quattro coppie JPG e JSON con prefisso
dopo-terrazza-, tema panca o soccorre, modalità copione o scena, suffisso 120.
Il prefisso prima è facoltativo per un altro server. Non occorre un giro prima.
La prova usa il posizionamento originale e la funzione prepara estratti dal
file locale mondo-film-rifugi.mjs. Il controllo esegue il solo posizionamento.
Due contesti isolati, stessi comandi e passi, 24 attese per piano, panca giorno
intera e sera prima del soccorso, ora 11 per le foto. Matrici camera e proiezione
con scarto sotto 1e-7, stessi semi degli ospiti. Non si presume che animazioni
spontanee e tempi di caricamento coincidano al pixel.

## Lettura dei dati

- Confrontare prima gli ospiti comuni per seme e testaPx (stima dal punto usato
  nello shader). Se mancano già in scena, il copione non è necessario al difetto.
- persone.js 204-258 scrive il livello e poi la posa se aggiornata. Nel copione
  disegna riscrive il cliente prima del render sulla panca. Nel soccorso usa
  due righe riservate. scritture segue Posa.scrivi in ordine durante il campione,
  incluso il passo senza disegno. Due chiamate dello stesso id non sono un conflitto.
  Controllare id diversi, provenienza, aggiunte e conflitti. Le scritture dirette
  fuori da scrivi non sono tracciate singolarmente. intervalli è la coda della
  texture prima del render, non una lettura della memoria GPU.
- persone-ossa.js 96-104 scrive le matrici. guasti indica quelle non finite,
  nulle quelle azzerate. nonFiniti comprende anche le celle ausiliarie.
  parti è indicizzato per livello/slot. conOssoGuasto conta triangoli che usano
  almeno un osso non finito, prima di maschere, profondità e scarto dei frammenti.
- persone-corpo.js 298-301 e 337 usa li per il livello e via per tutta la riga
  della maglia. Sotto 0,42 m il corpo svanisce, sopra 0,74 m la distanza non
  scarta nulla. Un taglio netto dei soli arti lontani è poco compatibile con
  questa causa. via nulla indica calcolo non finito. Controllare anche copertura
  (cappuccio-su.js), richiesta alla camera e inviata (incremento delle chiamate
  del renderer). Una maglia collettiva inviata può contenere righe escluse da li.
  Gli oggetti di posaCose sono separati, la loro presenza non prova quella del corpo.
  Le due figure aggiunte non esistono nel controllo, come previsto.

Controlli locali limitati a sintassi e modalità secca, senza browser né workflow.
Verifica delle immagini e dei valori effettivi ancora da fare su Mac.
