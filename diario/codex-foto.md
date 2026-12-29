# Spigolo in immagini

Confronti del gioco e dei modelli, preparati durante i lavori di Codex e degli agenti. Le riprese di studio isolano i dettagli con la stessa inquadratura. Le immagini documentano le versioni provate, che possono precedere la pubblicazione. Seleziona un’immagine per ingrandirla.

[Atleti e soccorso](#atleti-e-soccorso) · [Persone al rifugio](#persone-al-rifugio) · [Après-ski](#après-ski) · [Impianti e rifugi](#impianti-e-rifugi) · [Attrezzatura](#attrezzatura)

## Atleti e soccorso

### Lo scarpone giallo in pista

WebGL in Ultra. Stesso atleta 6, stesso obiettivo a 1,54 m, azimut di −39°. A sinistra la versione della foto precedente a `beaa8a0`, a destra il ramo di prova a `419984d` con i collegamenti di gusci-pista, giacche-colori e morbidi-pista in memoria. Sulla prima maglia ci sono 83.594 triangoli. La foto mostra una versione in verifica.

[![Ganci, punta e battistrada in pista](../prove/fogli/codex-scarponi-gialli-pista.jpg)](../prove/fogli/codex-scarponi-gialli-pista.jpg)

[Figura vicina e sagoma di riserva ingrandita a 16 m](../prove/fogli/codex-scarponi-in-pista.jpg). La parte bassa forza il modello che subentra quando si esauriscono i posti in alta definizione. Restano evidenti gli spigoli al ginocchio e il riflesso uniforme del guscio.

### Gli scarponi di chi gioca

Queste foto usano WebGL e i materiali del gioco. Il modello di partenza è a sinistra, il nuovo è a destra. Nel primo riquadro di ogni coppia si vede anche lo scarpone esposto senza pantalone. La ghetta nera appartiene alla tuta e ora compare solo quando lo si indossa.

[![Attrezzatura da sci, modello intero e meccanismi](../prove/fogli/codex-scarponi-sci-webgl.jpg)](../prove/fogli/codex-scarponi-sci-webgl.jpg)

[![Tomaia, linguetta e occhielli della tavola](../prove/fogli/codex-scarponi-tavola-webgl.jpg)](../prove/fogli/codex-scarponi-tavola-webgl.jpg)

[Regolazione a cavo e apertura](../prove/fogli/codex-scarponi-regolazione-webgl.jpg) · [Dettaglio medio in WebGL](../prove/fogli/codex-scarponi-medio-webgl.jpg)

#### Dieci modelli a tre distanze

[Cinque scarponi da sci](../prove/fogli/codex-scarponi-s-distanze.jpg) · [Cinque scarponi da tavola](../prove/fogli/codex-scarponi-m-distanze.jpg)

Le tre colonne mantengono lo stesso asse di ripresa a 72 cm, 3 m e 9 m. Campo verticale di 32° a sinistra e 46° nelle altre due. Le proiezioni sulla CPU isolano la geometria dei livelli 0, 1 e 2 con luce semplice. Si possono ripetere anche in WebGL con `DISTANZE=1 PORTA=5420 node prove/scarponi-giocatore-studio.mjs`.

#### Controlli geometrici

A sinistra la base, a destra il nuovo modello. Studio della geometria con luce semplificata, senza neve né riflessi del paesaggio. La terza coppia di viste serve a controllare cosa resta a dettaglio medio.

[![Leve e guscio dello scarpone da sci](../prove/fogli/codex-giocatore-scarponi-sci.jpg)](../prove/fogli/codex-giocatore-scarponi-sci.jpg)

[![Lacci e rotelle dello scarpone da tavola](../prove/fogli/codex-giocatore-scarponi-tavola.jpg)](../prove/fogli/codex-giocatore-scarponi-tavola.jpg)

[Livello medio](../prove/fogli/codex-giocatore-scarponi-medio.jpg) · [Misure e comandi di prova](codex-scarponi-giocatore.md)

### Scarpone da sci degli altri atleti

Confronto ravvicinato sulla maglia 3D del gioco. A sinistra lo scarpone di partenza a `6a94888`, a destra il prototipo di `codex/scafo-vicino`. La prova usa Blender Cycles a luce radente, con materiali di studio e pantalone escluso per vedere il gambetto. Nel browser sono ancora da verificare la luce del pendio, la copertura della ghetta e il passaggio al modello più lontano.

[![Patta, ganci, perni e battistrada](../prove/fogli/codex-scafo-giallo.jpg)](../prove/fogli/codex-scafo-giallo.jpg)

### Ginocchia in pista

Riprese WebGL in Ultra. A sinistra la base `6a94888`, a destra il lavoro riunito a `beaa8a0`. Sopra si vede il modello vicino a 1,54 m, sotto la sagoma leggera a 16 m ingrandita cambiando il campo della camera. Cambiano taglio di coscia e polpaccio, volume attorno al ginocchio e rinforzi. Restano da migliorare le pieghe sul retro e la continuità delle tinte degli scarponi fra i livelli.

[![Ginocchia e raccordo fra scarpa e pantalone in posizione raccolta](../prove/fogli/codex-gambe-dettaglio.jpg)](../prove/fogli/codex-gambe-dettaglio.jpg)

Tre sciatori con la stessa luce e la stessa camera per ogni coppia. [Da vicino](../prove/fogli/codex-gambe-pista-0.jpg) · [A 16 metri](../prove/fogli/codex-gambe-pista-1.jpg) · [Sagome a 16 metri](../prove/fogli/codex-gambe-pista-2.jpg)

### Sci e snowboard a piedi

Prima a sinistra, dopo a destra. In fresca con scarponi da sci, in fresca con scarponi da snowboard e sulla battuta. Il giocatore è alla stessa fase del passo nelle due colonne. [Come ripetere la prova](codex-passo-scarponi.md).

[![Passo e recupero della punta](../prove/fogli/codex-passo-scarponi.jpg)](../prove/fogli/codex-passo-scarponi.jpg)

### Mani in fila

Prima a sinistra, dopo a destra. Sono proiezioni di controllo delle geometrie di gioco, con illuminazione semplificata. Guardare l’incavo tra indice e pollice e il punto dove esce il bastoncino sotto il mignolo. I materiali in partita vanno valutati con le foto WebGL.

[![Tre prese delle sagome in fila](../prove/fogli/codex-guanti-profilo.jpg)](../prove/fogli/codex-guanti-profilo.jpg)

### Divise e tessuti

Le scene di soccorso e la camminata sono state riprese da Claude sulla sua consegna. Sono il riferimento per il confronto con le nuove divise e la forma dei pantaloni.

[![Carabinieri e soccorso sulle piste](../prove/fogli/soccorsi-e-ronda.jpg)](../prove/fogli/soccorsi-e-ronda.jpg)

[Guarda la sequenza a piedi e il rientro sugli sci](../prove/fogli/a-piedi.jpg)

Prima a sinistra, dopo a destra. In Ultra la luce si diffonde sulle maniche e sulle gambe senza cancellare la cerniera, le fibbie o i rinforzi. La seconda fila mostra la curva. L’ultima mostra la tuta del soccorso.

[![Tre coppie di fotografie delle tute](../prove/fogli/codex-tute-opache.jpg)](../prove/fogli/codex-tute-opache.jpg)

[Appoggi degli sciatori in pista](../prove/fogli/codex-appoggi-0.jpg) · [Altre viste degli scarponi](../prove/fogli/codex-appoggi-1.jpg) · [Giacche degli altri sciatori](../prove/fogli/codex-tute-ultra.jpg) · [Presa dei bastoni](../prove/fogli/codex-presa-bastoni.jpg) · [Saluti e gesti in pista](../prove/fogli/codex-gesti-pista.jpg)

## Persone al rifugio

Qui il confronto è verticale. Le prime due righe sono il prima, le ultime due il dopo. Guarda le dita al centro del tavolo e le braccia della persona con la giacca arancione durante la conversazione.

[![Mani e polsi al tavolo](../prove/fogli/codex-contatti-conversazione.jpg)](../prove/fogli/codex-contatti-conversazione.jpg)

Le tre colonne di sinistra e le tre di destra ripetono gli stessi angoli, con luce frontale e radente. Guarda le radici della barba sulla guancia.

[![Barbe, profili ed espressioni](../prove/fogli/codex-barbe-luce.jpg)](../prove/fogli/codex-barbe-luce.jpg)

[Occhi](../prove/fogli/codex-iridi.jpg) · [Berretti e cappucci](../prove/fogli/codex-forme-lana.jpg) · [Sorrisi](../prove/fogli/codex-sorriso.jpg) · [Mangiare e bere](../prove/fogli/codex-npc-mangia.jpg)

## Après-ski

A sinistra la vecchia consolle, a destra quella con i piatti, i cursori e le prese del mixer. Sotto si vedono la cornice e le assi del banco.

[![Consolle e palco](../prove/fogli/codex-palco-festa.jpg)](../prove/fogli/codex-palco-festa.jpg)

[Ballo](../prove/fogli/codex-npc-balla.jpg) · [Calici e schiuma](../prove/fogli/codex-calici.jpg) · [Bicchiere in mano](../prove/fogli/codex-calice.jpg) · [Vassoio](../prove/fogli/codex-vassoio.jpg) · [Braci](../prove/fogli/codex-braci.jpg)

## Impianti e rifugi

Alla Rinneralm la cabina di servizio adesso ha un piano superiore vetrato. In basso si vede il rivestimento da vicino.

[![La cabina allo sbarco Rinneralm](../prove/fogli/codex-rinneralm-sbarco.jpg)](../prove/fogli/codex-rinneralm-sbarco.jpg)

Sul fronte della Tenne sono cambiati il colmo, la struttura dei balconi e l’insegna.

[![La Tenne](../prove/fogli/codex-tenne.jpg)](../prove/fogli/codex-tenne.jpg)

[Facciate dei rifugi](../prove/fogli/codex-rifugi-facciate.jpg) · [Summit](../prove/fogli/codex-summit.jpg) · [Malghe](../prove/fogli/codex-malghe.jpg) · [Cabinovia](../prove/fogli/codex-cabinovia.jpg) · [Rimessa](../prove/fogli/codex-rinneralm-rimessa.jpg) · [Pulegge](../prove/fogli/codex-pulegge.jpg) · [Sci in spalla all’imbarco](../prove/fogli/codex-imbarco-ultra.jpg)

## Attrezzatura

Dettagli della tavola. Guarda le fibbie, il bordo della fascia che passa sullo scarpone e le viti della base.

[![Attacchi della tavola](../prove/fogli/codex-attacchi-tavola.jpg)](../prove/fogli/codex-attacchi-tavola.jpg)

[Attacchi da sci](../prove/fogli/codex-attacchi-materiali.jpg) · [Scarponi da sci](../prove/fogli/codex-scarponi-sci.jpg) · [Scarponi da snowboard](../prove/fogli/codex-scarponi-tavola.jpg) · [Maschere e caschi](../prove/fogli/codex-maschere.jpg) · [Zaini](../prove/fogli/codex-zaini.jpg)

[Indice completo dei modelli](codex-3d.md) · [Indice delle animazioni](codex-animazioni.md)
