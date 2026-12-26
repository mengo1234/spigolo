# Recupero: innesti in sospeso, scarponi e attrezzatura

## 1. I cinque innesti in sospeso (26/12)
Nessuno era già entrato per altra via: in `src/` mancavano tutti gli agganci. Applicati uno alla volta, ognuno con le sue prove e il suo commit.

| Innesto | Come è entrato | Che cosa cambia in gioco |
|---|---|---|
| `giacche-colori` | così com'era | giacca, fantasia e scarponi restano gli stessi avvicinandosi: prima il numero 12 aveva scarponi azzurri da vicino e rossi da lontano |
| `morbidi-pista-dopo-giacche` + `attacco-morbido` | a mano, sopra le giacche | chi scende in tavola ha lo scarpone morbido vero, coi suoi colori, chiuso nelle fasce; prima portava uno scarpone da sci dentro l'attacco da tavola |
| `gusci-pista` | a mano: in `folla.js` erano cambiate le righe accanto | la folla lontana ha punta tonda, collo scavato, suola col ponte, leve in rilievo |
| `contatto-divisa` | così com'era, sul `corpo-vero.js` nuovo di main | l'agente seduto o di schiena resta attaccato allo sci; l'altro sci si sgancia come previsto |

`passo-scarponi` e `piede-rientro` erano già dentro e non li ho toccati. Tutti i file di `innesti-pc/` ormai sono storia: non vanno riapplicati.

Fogli dentro il gioco, prima e dopo: [piedi in pista a tre distanze](../prove/fogli/recupero-piedi-pista.jpg), [sagome](../prove/fogli/recupero-sagome.jpg), [divisa](../prove/fogli/recupero-divisa.jpg). Si rifanno con `prove/piedi-pista-foto.mjs` e `prove/appoggi-divisa.studio`.

Prove passate: le quattordici dell'incarico più `pattini` (con le asserzioni nuove), `divisa`, `appoggi-soccorso`, `scontri`, `tinte-scarponi`, `luce-stoffa`, `passo-pista`, `gesti-pista`, `imbarco-npc`, `imbottiti`, `sci-portasci`; `TUTTE=1 scarpe-sagome` su 850 pose; `VERIFICA_INNESTO=1 morbidi-gente`. Le sagome vicine pesano circa 1.200 triangoli in più a persona: da misurare sul Pixel con la pista piena.

A persone: toccati `corpi-pista.js`, `corpo-vero.js` e `folla.js`, solo nelle righe degli innesti.

## 2. La forma degli scarponi (26/12)
Prima erano scarpe basse a cuneo con puntale di gomma, filetti, feritoie e un perno enorme. Ora si leggono subito come scarponi da sci alpino. Le due bozze del profilo sono servite da traccia; la bozza così com'era faceva fallire `attacchi-sci` (il morso entrava di 5 mm nel tallone), quindi la forma è stata rifatta.

**Chi gioca** (`scarponi.js`, `sagome-scarponi.js`): punta bassa e tonda arretrata sul risalto, dorso piano sulle dita e collo del piede ripido, calcagno stretto, gambetto inclinato e svasato, scafo e ponte della suola in un getto solo (di gomma restano punta e tacco). Costole stampate nello stesso colore, inserto di plastica morbida accanto alla linguetta, sedi dei ganci coi ribattini, perno in misura vera (28 mm), nome anche sul gambale e dati piccoli verso il tallone. Via puntale nero, filetti e feritoie.

**La gente** (`scarpe-gente.js`, `leve-gente.js`): stesso profilo ridotto al loro piede, a tutti e quattro i livelli. Le due leve basse stanno di traverso al piede come fasce vere, non lo cingono più come anelli; linguetta larga e campitura sul fianco nel colore del gambale, col nome della marca di fantasia sopra. Vale per adulti, bambini, maestri, carabinieri e soccorritori, che usano questa forma. Triangoli a paio: 7784, 1768, 376, 150 (prima 7768, 1772, 416, 150).

**Esposti** (`strumenti/scarponi-posati.mjs`): paio rigenerato, 337.580 byte. È più alto di 39 mm per l'asola della scarpetta.

Fogli prima e dopo: [chi gioca](../prove/fogli/recupero-scarponi-forma.jpg), [gente](../prove/fogli/recupero-scarponi-gente.jpg), [in pista](../prove/fogli/recupero-scarponi-pista.jpg) (qui il prima è main senza nemmeno gli innesti), [esposti](../prove/fogli/recupero-scarponi-esposti.jpg). Si rifanno con `prove/forma-scarponi.mjs` e `prove/forma-gente.studio`.

Prove: tutte quelle degli scarponi, attacchi, pantaloni, divise e ballo passano, e così la build. In `rigidi-medi` la soglia del metallo visto da dietro scende da 700 a 450 mm²: il secondo perno finto sul fianco non c'è più, quello vero sta sotto l'orlo dei pantaloni.

Resta debole: il bordo delle stampe piccole è netto da 20 cm (la materia taglia e non sfuma); sulla gente il gambetto coperto dai pantaloni ha ancora le fasce colorate vecchie, che si vedono solo a gamba nuda; il livello più lontano ha la punta a spigolo per stare nei 150 triangoli.

A persone: in `persone-corpo.js` toccata solo la riga della stampa sullo scafo (il nome sta sul fianco, tolte le scanalature disegnate).
A oggetti: cambiato `public/attrezzi/scarponi-posati.bin`.

## 3. Gli attrezzi da 20 cm (26/12)
Ho fotografato da 20-30 cm, in ultra, sci, tavole, attacchi, bastoncini, caschi, maschere, guanti e zaini di chi gioca. Sci, tavole, attacchi e maschere reggono. I peggiori erano i bastoncini, il sottogola e le strisce dello zaino della scuola.

**Bastoncini** (`bastoni-forme.js`): l'asta era un tubo nudo, il manico aveva spigoli. Ora l'asta porta fasce oblique, scritta SPIGOLO e nome dello sci; il manico è liscio, con guance di gomma a costole e le tre cime sul pomo; le rotelle sono tonde, col mozzo intagliato, e quella da gara è una coppa vera. Alle rastrelliere i colori entrano alla costruzione, così anche costole e rotella seguono il paio. Un bastoncino di chi gioca pesa circa 7.000 triangoli da vicino (prima circa 3.000): alzati i tetti in `prove/bastoni.mjs`, da misurare sul Pixel.

**Sottogola** (`caschi.js`): era un pezzo di nastro che finiva a metà guancia e si impastava nello scaldacollo. Ora è un nastro solo da orecchio a orecchio sotto il mento, con fibbia, passante, capo libero e cuscinetto morbido, sia sullo scaldacollo di chi gioca sia sul collo nudo della gente. I bulloni della mentoniera da gara poggiano sulla piastra.

**Laccio della gente** (`laccio-gente.js`, nuovo): chi scende vicino a noi teneva il bastoncino senza laccio, che invece la figura lontana aveva. Ora un nastro esce dal pomo e gira attorno al polso, misurato sul guanto vero (adulti e bambini, destra e sinistra). Sparisce quando la mano lascia la presa. Costa un disegno in più a persona vicina.

**Zaino della scuola** (`zaini.js`): le due strisce chiare non seguono più ogni grinza.

Fogli prima e dopo: [bastoncini](../prove/fogli/recupero-bastoncini.jpg), [rastrelliera](../prove/fogli/recupero-rastrelliera.jpg), [sottogola](../prove/fogli/recupero-sottogola.jpg), [sottogola della gente](../prove/fogli/recupero-sottogola-gente.jpg), [laccio della gente](../prove/fogli/recupero-laccio-gente.jpg), [zaino della scuola](../prove/fogli/recupero-zaino-scuola.jpg). Si rifanno con `prove/attrezzi-vicino.mjs`, `prove/mani-pista-foto.mjs` e `prove/caschi-gente.studio`.

Prove passate: `laccio-gente` (nuova), `corpi`, `cambio-presa`, `appoggi-pista`, `bastoni`, `rastrelliera`, `attacchi-sci`, `sci-spalla`, `sfuse-accessori`, `aste-folla`, `caschi` (272 incastri), `caschi-forme`, `volti`, `zaini-officina`, `divisa` e le altre degli appoggi, più la build. `in-giro sci` ha dato un NO al primo passaggio («divisi: due segni…») e tutto bene al secondo, senza modifiche in mezzo: va tenuta d'occhio.

A oggetti: in `rastrelliera-vicina.js` cambiata solo la riga dei colori del bastoncino.
A persone: in `corpi-pista.js` aggiunte le righe del laccio accanto a quelle delle aste.

## 4. Unione con main (26/12, sera)
Unito `origin/main` (`ee3a374`). Lì quattro prove degli appoggi non passavano già più; ora passano, con questi ritocchi:

- `appoggi-pista`: il limite che non fa stendere di schianto gomiti e ginocchia (`a05c85a`) valeva anche per le gambe in pista, e nelle pose a gamba tesa la suola restava 1,1 mm sopra lo sci. Ora vale per le braccia e, come prima, per le gambe di chi è a piedi (cammina o balla).
- `divisa`: il cinturone di media distanza era tagliato sulla giacca da vicino, che dopo la stiratura (`2f84143`) è più stretta di quella che porta. Ora prende la misura dalla sua. Il microfono sulla spalla è spostato di mezzo millimetro, per tornare sotto il guanto.
- `scarpe-gente`: con la stiratura il filo dell'orlo ondeggia fra 112 e 115 mm; la misura di riposo passa da 112 a 116 mm, dove c'è stoffa tutt'intorno.
- `pattini`: `urti.js` ora lancia tutti e due gli sci, la prova ne aspettava ancora uno addosso. Prova aggiornata, e in `corpi-pista.js` spariscono tutti e due anche lì: prima uno restava allo scarpone.

In `prove/zaini.html` la caduta del controllo incastri non aveva il seme e dava una posa vuota: aggiunto.

A persone: toccata in `persone-corpo.js` la riga del cinturone. Dopo l'unione, nella caduta `cade_interno_1.1` di `prove/zaini.html` un braccio entra nel sacco di `cresta`, `vetta` e `lampo` (14-15 punti): prima dell'unione non succedeva, viene da spalle e braccia. Non l'ho toccato.
A animazioni: in `persone-ossa.js` il limite morbido delle gambe è di nuovo legato a `morbida`; le braccia restano come le avete fatte.
