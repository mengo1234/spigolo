# Abiti NPC · Ampere

Ramo codex/mondo-abiti-npc nella copia C:/Progetti/Spigolo/.claude/worktrees/codex-mondo-abiti-npc. Main dcc095d2, poi a4143035 per i modelli, senza rami Mac. Assegnazione nel cantiere del coordinatore. Solo editing e Node seriale. Nessun voto locale.

## 1 · Giacca e piumino vicini

Riferimento recuperabile a4143035. Giro 52406851604, dopo-turchese-corpo-12-diritta-2m, profilo-45 e moto-135. Vita stretta, bordo a mensola e punte sotto il bordo. In src/sartoria.js e src/abiti-npc-giacca.js il pannello posteriore scavalca la vita, si ripiega al fianco e lascia la coda più lunga. Meno trazione dalle cosce dietro, invariata davanti alle tasche. Nessun intervento su pantaloni, molle, palette o shader. Stessi indici di partenza e quantità di vertici (11907 e 14975), una passata a fettine alla preparazione.

Node 24, node prove/mondo-abiti-npc.mjs --pezze. Forma sciatrice seme 304 della 43, posa di figurante-pista con le stesse proporzioni, velocità 9, carico .55, curve 0 / −.7 / +.7. Matrici del gioco e parte del GLSL orla riprodotta su CPU. Massimo incremento di lunghezza degli spigoli campionati sul dorso basso in mm.

| Capo | Prima | Dopo |
| --- | --- | --- |
| Giacca | 10,54 / 10,43 / 8,96 | 5,84 / 6,47 / 6,08 |
| Piumino | 7,68 / 7,62 / 6,50 | 6,15 / 6,61 / 5,54 |

Apertura fra duplicati campionati 0,00 mm. Semilarghezza misurata nella fascia posteriore della vita da 153,80 a 160,02 e da 162,95 a 178,89 mm. Campioni selezionati per posizione, non necessariamente identici. Scartata alzata uguale per entrambi, sul piumino in curva positiva il picco saliva a 6,89 mm. Pezze ricalcolate in memoria identiche alla rigenerazione su a4143035. Nel binario distribuito le posizioni coincidono ma ci sono già differenze negli indici ossei e nei pesi, verificare paraspruzzi e polsi in moto prima di valutare una rigenerazione coordinata.

### Ripresa Mac

Confrontare con a4143035 a camera e rollio bloccati, copione prove/mondo-turchese.mjs aggiornato dal coordinatore. Taglia 2, vestito 217, fotogrammi 0, 45, 135 e sequenza completa di 181 quadri. Dietro, profilo e tre quarti, 0,85/2/4/8/20 m, ore 12 e 16, Ultra nativo. Aggiungere dettaglio a 20 cm, controluce e passaggio di livello. Controllare punte, stabilità del bordo rispetto alle cosce, eventuale vuoto dietro, tasche, cintura delle divise e zaino. Node non verifica compenetrazioni finali, snoda, vento, inerzia, visibilità né costo GPU. Se persistono punte confrontare posizione prima e dopo orla e scarto di profondità che protegge i calzoni in persone-corpo.js. Proposta da concordare solo se confermata la causa, sfumare la spinta laterale di orla sotto il fianco mantenendo la risalita davanti.

## Censimento operativo

- Pista, sci e tavola, adulti e bambini. corpi-pista e persone-guardaroba per guscio e trapunta, dorso-sagome e maniche-sagome per le figure leggere. Verificare anche maestro, gruppi scuola, fermata, spinta, caduta e rialzo. Nessun bambino come bersaglio.
- Rifugi e abitanti. Guardaroba con maglione, dirndl, cuoio, quadri, lana, servizio, DJ, anziani, clienti, abiti da festa e costumi. Controllare strati, grembiuli, colletti e polsini su seduta, rotazione e presa. Conservare C:/Users/Fabio/Documents/Codex/2026-12-28/new-chat/work/52410185403/immagini/dopo-gioco-panca-giorno-120.jpg. Parti assenti sullo sfondo ancora da attribuire, attendere verifica copione e ossa del coordinatore.
- Divise di carabinieri, militari e soccorso. Preservare tinte e funzioni, provare dotazione, zip, cuciture, tasche e cinturone con la giacca deformata. Accessori da controllare anche con cappuccio e spallacci.
- Gambe e ghette a Mencius e coordinatore. Confrontare anche, ginocchia, sedute e scarponi fra livelli, senza cambiare i loro moduli. Per materiali e inerzia confrontare riflessi di nylon, lana, imbottiti e pelle, neve e pieghe dopo accelerazione e caduta. Concordare estensioni oltre i file assegnati. Nessun asset esterno o installazione.

## 2 · Giacca leggera e avambraccio

Prima consegna 8780958d sul ramo remoto. Seconda consegna identificabile con git log -1 -- src/dorso-sagome.js src/maniche-sagome.js. Nessuna modifica esclusiva ai due file in mondo-ik43 e mondo-profilo-leggero rispetto ad a4143035. Riferimento dopo-turchese-leggera-12-diritta-schiena-0.85m. Il fianco ora conserva volume fra elastico e punto vita, modulato dalla flessione e ridotto sulla tavola. Sulle maniche la piega prima del polso si accentua col gomito chiuso. Stessi anelli, bande, raggi terminali, quota del guanto e livelli.

Node 24, node prove/mondo-abiti-npc-leggeri.mjs. Dieci varianti di pista, 69 combinazioni incluse sedute e cadute adulte. 60168 triangoli di manica nei tre livelli senza inversioni. Nella prima posa della taglia 2 il calo di semilarghezza da quota 0,085 a 0,20 scende da 41,46 a 29,85 mm. Nelle prime tre pose della taglia 2 margine minimo posteriore di 11,99 mm dal campo del bacino. Sono campioni della superficie continua, non il bordo triangolato o una verifica delle immagini finali.

Anomalia preesistente. Taglia 8 tavola, seconda posa ferma, t 0,60 e angolo π/9. Una richiesta sintetica di rilievo 2 mm in lineaBusto produce 21,34 mm prima e 20,96 dopo. Nessuna prova che lì esista un accessorio visibile. Proposta per chi segue folla e bacino-sagome, calcolare prima il punto appoggiato con e=0 e poi applicare il rilievo lungo la normale locale per evitare due proiezioni divergenti. Verificare anche la zip e gli spallacci prima di adottarla.

Mac, separare il confronto 8780958d contro il secondo commit per le sagome. Usare le inquadrature della 43 anche a 0,85 m dietro, verificare la piega ai polsi in spinta e la taglia 8 ferma. Giro rifugi 52410185403, dopo-studio-soccorre-sera-062 mostra la mano del soccorritore parzialmente coperta dalla giacca rossa. Servono vista opposta e profondità della mano in posa prima di decidere fra intervento sul gesto o sul tessuto. La panca resta in diagnosi separata.

Prossimo passo dopo il riscontro del coordinatore, confrontare sui Mac il bordo in moto con la base e le nuove gambe. Richiesta di estensione da concordare per trama tecnica, zip e divise nei moduli condivisi. Nessuna pubblicazione o misura prestazionale locale.

## Integrazione locale del coordinatore su codex/mondo-vestibilita

Uniti 20c21b24 e 9f96f16c. Prove mondo-abiti-npc, mondo-abiti-npc-leggeri, mondo-cosce, mondo-cosce-moto, mondo-profilo-leggero e mondo-turchese (parte Node) superate. Due contatti dell'orlo di tavola con la coscia nella sagoma 8 distante, pose 10 e 11. In src/bacino-sagome.js aggiunti fino a 6 mm di spazio all'orlo di tavola. Passano mondo-orli, mondo-abiti-npc-leggeri, mondo-profilo-leggero, mondo-taglio, mondo-anatomia, mondo-gomiti e giacche-pista. Zero incroci nelle 477 pose normali e 360 transizioni. Restano contatti da verificare in 1 allaccio, 3 pose tavola e 28 cadute.

Mac 52417338693 fallito per compressione e scarto di percorso di 0,05074 mm. In prove/mondo-turchese.mjs si ricampionano le stesse coordinate e si riusano le quote registrate del primo giro solo se entro 0,5 mm dalla neve caricata. Confronto esatto dopo la posa anche per rotazione e proiezione. Ripetere confronto su Mac contro dcc095d2, verificare orlo in curva e fascia del ginocchio, revisione indipendente prima di main. Nessun voto visivo alla versione unita.

## 3 · Trama tecnica, zip e divise

Base 20c21b24. Unito 9302d503 con f9d373ee senza modifiche a tute-tessuto.js, prova e diario di mondo-tessuti. Preflight su giacche-pista.js, divisa.js, sartoria.js e tute-tessuto.js. Nessun commit esclusivo Claude sugli stessi file. Il diff di mondo-piega-gamba aggiunge solo taglioCalzoni in sartoria.js, lasciato al coordinatore.

File assegnati per questa consegna in codex/mondo-abiti-npc
- src/abiti-npc-trama.js per trama e chiusure, src/giacche-pista.js solo nella preparazione dell'atlante dei capi.
- src/divisa.js per il pannello posteriore di servizio. Nessun contatto con le parti funzionali della radio o i movimenti.
- prove/mondo-abiti-npc-trama.mjs e questo diario.

### Esito tecnico e ripresa

La giacca leggera e il piumino hanno un doppio filo di rinforzo sui pannelli, nastro termosaldato, patta asimmetrica, protezione del mento e presa laterale tessile. Riutilizzata la mappa esistente. Su divisa vicina dei carabinieri aggiunti patta e passanti con fermatura rossa dietro la vita. Nessuna modifica ai livelli, shader generali o parti della radio.

Node 24, node prove/mondo-abiti-npc-trama.mjs verifica i comandi nell'atlante 512×256, il ripristino delle trasformazioni, le normali, i pesi e 96 nuove facce su tre pose di sci del figurante. L'area minima in posa è 22,30 mm². Dotazione vicina da 5896 a 5992 triangoli su 6100 di limite. Non è una verifica delle pose operative della pattuglia. Ripetere su Mac prove/divisa.mjs e prove/giacche-pista.mjs. Confrontare con f9d373ee la 43 e il piumino leggeri davanti e di fianco, poi la divisa da dietro in torsione, alle distanze 20 cm, 0,85, 2 e 8 m. Controllare bordi e compenetrazioni con le bretelle.

Raccordo ancora escluso dal gioco per il cursore 3D vicino. In src/sartoria.js importare cursoreTecnico da ./abiti-npc-trama.js e sostituire solo la definizione locale di cursore con
```js
const cursore = (E, verso, gr=1) => cursoreTecnico(E,verso,gr,scatola)
```
Con node prove/mondo-abiti-npc-trama.mjs --cursore la prova applica la riga in memoria. Sulla giacca 4 prese e sul piumino 3, con identici pesi tra ponte, corpo metallico e tiretto opaco, invariati 11907 e 14975 vertici. Controllo di forma e sovrapposizione sul collo da fare su Mac dopo il raccordo. Non confondere con la chiusura dell'atlante, già attiva.

## 4 · Grembiule alpino per personale e clienti

Consegna precedente b92f3aa0. Dopo il preflight, area del nuovo intervento limitata a src/dirndl.js e prove/mondo-abiti-npc-grembiule.mjs. Nessun aggiornamento esclusivo su questi file nei rami remoti controllati. Solo il motivo del grembiule nel materiale specifico del capo, invariati il render condiviso, le tinte e la selezione delle varianti.

Una fascia larga 26 mm, a 50 mm dall'orlo, riprende il filo della camicetta su una base della tinta del grembiule. Losanghe a passo 28 mm e nodo centrale. Rilievo teorico aggiunto fino a 0,8 mm. Derivata del bordo prima del ramo anteriore e soglie smoothstep ordinate sul grembiule. Il filo scompare a 4,5 mm/pixel, il fondo a 11 mm/pixel. La prima taratura attenuava il fondo già a 4 mm/pixel e non rispettava la separazione delle due soglie.

Node 24, node prove/mondo-abiti-npc-grembiule.mjs. Verifiche su formule scalari in doppia precisione per simmetria, periodicità, bordi, rilievo e filtro. Taglio del capo indossato a y 0,578, seme 19 per cameriera e dirndl. 298, 44, 26 e 12 triangoli con almeno un'intersezione sul nastro pieno per ciascuna figura nei livelli esistenti. Nessuna prova del programma GLSL completo, della luce o del costo.

Mac, confrontare con b92f3aa0 a 20 cm, 0,85, 2 e 8 m. Inquadrare grembiule e orlo in piedi, in cammino e nella seduta, luce diurna e radente in sala. Controllare scorrimento del ricamo, scintillio in movimento e sovrapposizione alla fantasia a fiori. Il difetto della panca sullo sfondo resta separato. Per la prossima iterazione riprendere dal riscontro Mac sulla 43 e dalla decisione sul raccordo del cursore vicino con 9f96f16c.

## 5 · Cursore vicino integrato

Il raccordo proposto nella sezione 3 è attivo da f6f1d978. Commit di solo src/sartoria.js, import e definizione locale. La sovrapposizione con mondo-piega-gamba, mondo-vestibilita e mondo-orlo-cadute riguarda solo taglioCalzoni di 9f96f16c, lasciato al coordinatore.

- node prove/mondo-abiti-npc-cursore.mjs legge direttamente i capi di strumenti/tute-officina.mjs, senza iniezione. Impronte della base b9c21c6b identiche per tutti gli indici, ossa, pesi, strati e dati dei vertici fuori dai cursori. Giacca 11907 vertici, 22187 triangoli e 4 prese. Piumino 14975 vertici, 28485 triangoli e 3 prese. Ogni cursore conserva 60 vertici, 30 facce non degeneri e pesi comuni per ponte, corpo metallico e presa opaca.
- node prove/mondo-abiti-npc-trama.mjs --cursore ora usa la sartoria reale. Rimangono le sonde solo sulla divisa. Superata anche node prove/mondo-abiti-npc.mjs --pezze sulle tre pose. Resta la prova ottica di collo e tasche su Mac.

## 6 · Banco Mac delle zip e delle divise

Ramo codex/mondo-abiti-npc. Raccordo isolato f6f1d978, prove di regressione f36062a9, banco in prove/mondo-zip-npc.mjs. Su Windows passati node prove/mondo-zip-npc.mjs e node prove/mondo-zip-npc.mjs --ancore. Il secondo cerca sul capo cucito il centro del primo blocco metallico e quello della tasca laterale e li proietta con i pesi delle ossa di ciascuna figura. Controlla la separazione fra le due mire. Nessuna iniezione nella sartoria.

Per il coordinatore, due server Vite già attivi sul Mac con la stessa configurazione, prima su 5410, dopo su 5420. Usare il file della revisione nuova. Per isolare il cursore confrontare b9c21c6b e f6f1d978, per includere anche le tasche di servizio e i dettagli della sagoma partire da f9d373ee. Con CHROME impostato sull'eseguibile del Mac eseguire

```sh
node prove/mondo-zip-npc.mjs --mac 5410 5420 "$RUNNER_TEMP/zip-npc-$GITHUB_RUN_ID-$GITHUB_RUN_ATTEMPT"
```

La cartella di destinazione deve essere nuova. Previsti confronto.html, viste.json e 36 PNG nativi 1080 quadrati. Le viste in persone-studio usano capi e ossa del gioco con le pose di servizio. Sciatrice seme 304 da guardaroba, piumino seme 12 e divisa seme 5. Dettagli a 22 e 32 cm, figura a 2 e 9 m, radio, patta posteriore, curva e dorso distante. La sciatrice in studio non riproduce la palette della 43. Le ultime due viste in gente.html richiedono la vera sagoma leggera 43, taglia 2, a 2 e 16 m in posa fissa. Il livello è selezionato esplicitamente nel banco. Nessun cambio al gioco.

La seconda ripresa riusa la mira della prima e confronta le matrici della camera. Oltre 5 mm di scarto del bersaglio, in caso di errori, perdita del contesto o campioni assenti della persona il banco interrompe il confronto. Il controllo di visibilità riguarda la persona intera, non ogni dettaglio. Verificare a vista se il guanto, la radio o il mento coprono le prese. Nessun browser o workflow avviato qui. Acquisizione WebGL e confronto visivo da eseguire sui Mac.

## 7 · Risvolto interno dei due gusci vicini

Ramo codex/mondo-abiti-npc dopo la zip. Riferimento Mac 52424513993, dopo-turchese-corpo-taglio-retro-45 e retro-90. Preflight 13–15, main 01fb7b9e unito con f59aebf3. Su src/sartoria.js il coordinatore ha 9f96f16c in taglioCalzoni. In integrazione conservare anche la sua nota nel diario e i cambi separati di a12ecf41.

In src/sartoria.js e src/abiti-npc-giacca.js solo giacca e piumino vicini. Il bordo libero era già girato verso l'alto e il ritorno generico di 22 mm ridiscendeva sotto il guscio. Le quattro file esistenti ora rientrano verso la cintura a quota 890 mm. Fodera sulle tre interne, fianco ripreso in basso, agio dietro e rialzo sul davanti. Ultima sagomatura dopo le applicazioni per lasciare fermi gli ancoraggi. Nessun nuovo vertice o triangolo. Nessun cambio a pantaloni, livelli, shader o sagome leggere.

Prove Node seriali superate

- node prove/mondo-abiti-npc-orlo.mjs sulla 43 taglia 2 con giacca e variante piumino, fotogrammi 45, 90, 135. Su 104 raggi posteriori per posa attraverso il margine interno, 25–30 senza incontro con i calzoni su 6f1e0c74, ora zero. Sovrapposizione intenzionale della fodera nella cintura, almeno 18 mm stimati sulla normale della faccia più vicina. Agio posteriore massimo lungo i raggi centrali 79–110 mm secondo la posa. Discesa laterale del margine interno rispetto al riferimento del bacino da 107–118 a 19–27 mm nella stima con maggiorazione di profondità. Il banco espone solo dati privati del corpo e della pista, usa la sartoria effettiva.
- node prove/mondo-abiti-npc.mjs --pezze con apertura 0,00 mm, tiro massimo 45,18 mm, allungamento massimo 6,97 mm su 7 nel piumino in curva positiva. Margine piccolo. Scartata la variante da 7,01 mm.
- node prove/mondo-abiti-npc-cursore.mjs e node prove/mondo-abiti-npc-trama.mjs --cursore con sette cursori, indici e pesi invariati, divisa in posa. Aggiornate le due impronte complete fuori cursori dopo confronto separato con 6f1e0c74 che escludeva solo posizioni, normali e colore del fondo sotto 900 mm. Impronte parziali coincidenti.

Per Mac ripetere il taglio posteriore della 43 con stessa camera e stesse gambe sui due lati, prima e dopo questa sola correzione, anche al fotogramma 135. Verificare neve tra le superfici, punte laterali, centro e affioramenti dei pantaloni. Il test locale usa i calzoni del ramo senza 9f96f16c e campiona il bordo, non tutti i pixel. Non include molle, vento, snoda, cadute o profondità GPU effettiva. Restano da verificare visivamente anche i corpi diversi dalla 43. Nessun render o workflow locale.

## 8 · Collo e tiretto vicini dopo le macro 52429907502

Preflight 16 e 17 sul ramo codex/mondo-abiti-npc. Main 01fb7b9e. Il coordinatore ha già ripreso il risvolto inferiore in 0201f359. Integrare solo questa consegna sopra la versione con orlo e gambe, conservando la nota del coordinatore. Modifiche in src/sartoria.js limitate al collo dei due gusci e al raccordo del cursore. Geometria in src/abiti-npc-trama.js. Nessun cambio a orlo inferiore, gambe, camera, shader o livelli.

Il margine interno del collo tornava fuori verso il diritto. Ora scende di 10 mm e rientra di 5 mm. Sulla cresta correggo le normali discordanti con le facce incidenti prima della codifica. Nel campione alto, 192 prodotti scalari negativi su 2694 per capo in 065379db, ora 0 su 2658. Il numero di campioni oltre 1525 mm cambia col risvolto. La griglia regolare visibile nella macro corrisponde anche al termine gq da 6 mm nello shader condiviso di persone-corpo.js. Per mondo-tessuti suggerisco di controllare il rilievo gAlt e il contrasto di gq al collo alla stessa distanza. Non ho modificato il lavoro sui materiali. Da distinguere in foto rispetto alle discontinuità geometriche.

Corpo metallico, ponte e tiretto opaco sono tre solidi chiusi con sezioni esagonali rastremate e calotte. Seguono il binario cucito, con ganasce sul nastro e sovrapposizione ai due raccordi. La presa si sposta verso il lato libero delle patte. Misure nominali 10 × 17 mm prima dei fattori 1,1 e 0,85. Pesi rigidi dell'arresto invariati, nessuna nuova simulazione. Il tiretto può quindi allontanarsi dal tessuto in piega, specie sul piumino. Verificare anche la vista di profilo.

Costo per cursore da 30 a 108 triangoli, sempre 60 vertici. Giacca da 22187 a 22499 triangoli, incremento 312 e 1872 byte di indici Uint16. Piumino da 28485 a 28719, incremento 234 e 1404 byte. Nessuna nuova chiamata di disegno o materiale. In costruzione una scansione aggiuntiva delle facce per le normali del collo e campionamento dei primi 55 mm di ciascun binario. Nessuna misura di tempi o GPU su Windows.

Prove Node seriali superate

- prove/mondo-abiti-npc-cursore.mjs controlla impronte di pesi, indici, dati fuori intervento rispetto a 065379db, 67 ritorni per collo, normali, chiusura orientata, dimensioni e aree.
- prove/mondo-abiti-npc-zip.mjs usa guardaroba sciatrice 304, piumino 12, divisa 5 con pannelli binari e stesse ossa di pista della sciatrice in tutte le prove. Riposo e tre pose per 44 combinazioni. Incroci triangolo contro triangolo entro la zona locale e distanze campionate da vertici a facce. Tutte le ganasce incontrano il nastro, tutti i ponti toccano corpo e presa, nessun attraversamento rilevato con tessuto o patte. Minimi della presa sul tessuto 2,82 / 5,52 / 3,48 mm. Margine minimo sulle patte 0,22 mm sul corpo della zip, da controllare in movimento. Esclusi snoda, molle, vento, radio e accessori esterni.
- prove/mondo-abiti-npc-trama.mjs --cursore, prove/mondo-abiti-npc-orlo.mjs e prove/mondo-abiti-npc.mjs --pezze passano senza cambio di soglie. Apertura 0,00 mm e allungamento massimo 6,97 mm come prima.

Per Mac ripetere il banco del coordinatore 52429907502 a 1,15 m con identica camera, tre colli e patte delle tasche anche in curva. Verificare profilo, luci sulle calotte, griglia e triangoli scuri. Nessun browser, render o workflow eseguito qui.
