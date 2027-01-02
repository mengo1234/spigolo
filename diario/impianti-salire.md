# Salire e scendere dagli impianti (ramo claude/spigolo-impianti)

Prima: a 13 metri dalla stazione lo schermo dissolveva ed eri già seduto. L'arrivo, l'attesa e la seduta non esistevano.

Ora, su tutte e sei le seggiovie e sulla cabinovia:
- si entra nella corsia libera girando attorno a reti e steccati, il cancelletto si apre, si va sul tappeto e si aspetta una seggiola vera del convoglio;
- chi è già in fila passa prima; se ti volti o freni a lungo prima del varco lasci la fila e torni a sciare;
- il sedile ti arriva alle gambe, scende la barra, si parte; in cima ci si alza e si scivola via;
- in cabinovia si va a piedi con gli sci in spalla, gli sci vanno nel portasci dell'anta (prima era quello dalla parte opposta al marciapiede), ci si siede; in cima si scende e si riprendono;
- l'addetto cammina di lato e ti lascia il posto.

Misure (giro Mac 53179087221, 21 arrivi, 30 quadri al secondo):
- il corpo si sposta al massimo di 26 cm fra due quadri, la camera di 52 (prima 16 m e 28 m, per lo stacco); in cima 18 cm;
- nessuno steccato o muro attraversato prima del varco;
- ti si vede sempre, e dal varco alla seduta niente ti copre;
- da quando si parte a quando ci si siede 9–26 s; attesa alla riga 0,7–14 s: lunga solo se davanti c'è già una fila vera.

In quel giro 6 arrivi sono rossi: tutti e soli quelli di Racines-Giovo e Blosegg, perché dopo la seduta, partendo, un pilastro passa fra te e la camera per circa 0,85 s. È un difetto che resta. Dopo il giro la prova lo conta a parte (`copertoDopo`, al massimo un secondo) ed è più severa prima della seduta (zero quadri): con questa regola nuova non è stata rilanciata.

Foto: prove/fogli/impianti-seggiovia.jpg (le prime quattro sono «prima»), prove/fogli/impianti-cabinovia.jpg. Prova: prove/spigolo-impianti.mjs.

Difetti che restano:
- cabinovia in cima: uno steccato passa davanti alle gambe per circa un secondo;
- all'ingresso della cabinovia un pilastro occupa un quarto dell'inquadratura;
- ogni salita dura di più di prima, perché ora l'avvicinamento si vede.

Non visti in foto: la tavola da snowboard, il telefono in verticale, lasciare la fila a metà, il bottone «salta» durante l'avvicinamento, l'impianto chiuso per vento mentre si aspetta.
Da misurare sul PC: niente di nuovo che pesi; nessun materiale e nessuna immagine in più.

## La mano sugli sci, al portasci della cabinovia
`ritorno-cabina` e `sci-portasci` erano rosse anche su main, e avevano ragione: la presa riconosceva la manica da un numero fisso di punti (98). Da quando la manica ha un anello in più (105) si spegneva in silenzio, e gli sci passavano dal portasci alla spalla senza che la mano li toccasse. Era rossa per questo anche `imbarco-npc`, che non era nei giri.
Ora la manica si riconosce dagli anelli, e il braccio gira dalla spalla: il primo anello è nascosto nel busto e resta fermo (`src/presa-portasci.js`). Nessuna soglia è cambiata. In `imbarco-npc` la lunghezza del braccio si misura dal secondo anello, perché il primo non è più la spalla.
Mentre ruotano verso la spalla gli sci attraversavano la testa: ora si scostano dalla parte della spalla che li porta (`scosta` in `src/portasci-npc.js`).
Foto: prove/fogli/portasci-mano.jpg (studio: quattro persone, per ognuna valle e poi monte). In foto nessun paio attraversa più un casco.
Difetto che resta: la misura (punti della testa dentro la scatola che contiene il paio, attacchi e aria compresi) trova ancora contatti ravvicinati. Il caso peggiore scende da 147 a 119 punti e da 30 a 20 campioni; un posto a valle sparisce; un posto a monte peggiora, da 14 a 44 punti e da 10 a 18 campioni.
Nel gioco intero, sul Mac, questa presa non è ancora stata vista.

## Il palo alla partenza (2 gennaio)
Partendo, un palo della stazione ti copriva per circa 0,9 s. Ora la camera guarda avanti un secondo e mezzo e gli gira attorno, o si avvicina prima (`aggira` in `src/salita.js`).
Giro Mac 53291904014, 6 arrivi su 6: Blosegg da 27 quadri coperti a 0, Racines-Giovo da 25 a 4. La prova ora ne ammette 8 (prima 30).
Difetti che restano: in cabinovia, per scansare il palo, la camera si sposta svelta, 69 cm in un quadro (il limite della prova è 70). Arrivando a Blosegg da un lato, un furgone parcheggiato ti nasconde nel primo mezzo secondo: la prova non lo conta, perché i mezzi non sono fra gli ostacoli che guarda.
Le altre cinque linee non sono state rifatte sul Mac con questa camera.

## Tavola da snowboard e camera in fila (2 gennaio): NON FINITO
Ultimo codice provato: c52f79407. Mac 53321215590 (sci, sette linee) e 53321222242 (tavola, tre linee), nuvola 53321231774 (11 verdi su 11).
Arrivi verdi: 24 su 30. Le sei seggiovie 24 su 24 (18 con gli sci, 6 con la tavola: Saxner e Blosegg). La cabinovia 0 su 6.

Finito:
- con la tavola si sale e ci si siede, in seggiovia e in cabinovia (foto: prove/fogli/impianti-tavola.jpg);
- chi è in fila ti copre di meno: la camera prevede dove va la gente, si scosta di lato o sale, e ti passa davanti solo quando chi è prima di te è partito (`src/camera-aggira.js`, `quandoGira` e `sopraLaFila` in `src/verso-impianto.js`). Al massimo 13 quadri coperti in quest'ultimo giro;
- sulle seggiovie la camera non entra più in steccati, pali e casotti (`sopraSteccati`).

Non finito:
- cabinovia: fra il varco e la banchina la camera passa per 2 quadri a meno di 35 cm dal muro di un casotto. È il motivo dei sei rossi;
- cabinovia, partendo: la camera si sposta ancora di 67 cm in un quadro (limite 70);
- Malga Calice, arrivando dritti: una seggiola che passa ti nasconde del tutto mentre vai sul tappeto. La prova NON lo conta, quindi quella linea risulta verde lo stesso. Si vede nelle foto da quando la camera aspetta che parta chi è prima di te: probabile conseguenza di quella modifica, non verificato;
- Blosegg da un lato, primo mezzo secondo: un furgone ti nasconde. La prova non lo conta. La prova ti mette lì di colpo: non è verificato che capiti arrivando sciando;
- cabinovia da un lato, all'ingresso: una colonna gialla e i cancelletti ti nascondono. La prova non lo conta.

La prova è cambiata, e non tutta nella stessa direzione:
- più severa: conta la camera dentro o a ridosso di steccati, reti e muri (`dentro`, limite 0);
- più larga: `coperto` ammette 2 quadri (prima 0), perché in cabinovia un palo ne copriva 1. Nell'ultimo giro è 0 ovunque, quindi la soglia si può riportare a 0;
- con la tavola la prova tiene la linea verso la coda: lasciata andare da sola, a Saxner la tavola si fermava a 29 metri;
- apre il gioco tre volte invece di una, per il difetto qui sotto.

Scheda grafica persa (riguarda tutto il gioco, non è stata presa): nel giro 53310617008, dopo 15 arrivi in una sola apertura, il Mac ha perso la scheda grafica e il gioco si è ricaricato. Altre due ricariche senza motivo registrato (53298186872, 53307993374). Memoria JS fra 2,3 e 4,2 GB. Causa non trovata; da misurare sul PC e sul telefono.
