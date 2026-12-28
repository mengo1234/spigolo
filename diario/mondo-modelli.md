# Gruppo 4 · Pantaloni delle sagome

Ramo `codex/mondo-modelli`, base `fc400c494b38298137a3c78ddd8e1801aa55e6ac`. Per ritrovare il commit usare git log -1 -- src/pantaloni-sagome.js su questo ramo.
Censimento gente / gambe in pista e pantaloni-sagome / pantalone. Valutazione e integrazione al coordinatore.

## Geometria

In src/pantaloni-sagome.js, usato da gamba in folla.js, lo sfalsamento fra interno ed esterno sotto il ginocchio era fisso a 18 mm anche in estensione. Ora le due creste convergono sul fianco esterno al crescere della flessione. La piega superiore si attenua sul retro per lasciare spazio nella compressione. Invariati orlo, UV, materiali, topologia, pose, distanze e sagoma remota senza queste sezioni. Nessuna modifica al corpo con ossa che può sostituire la sagoma in primo piano.

## Controlli Windows

- node prove/mondo-modelli.mjs misura due sezioni su entrambe le gambe, sci e tavola, livelli 0 e 1, con tibie verticali da 0 a 120 gradi di flessione. Fallisce sulla base con -18 mm a riposo. Ora a riposo entrambi gli scarti sono nulli entro 0,01 mm. A 90 gradi sugli sci sono +6,35 e -14,30 mm.
- node prove/pantaloni-sagome.mjs passa prima e dopo. Su 180.320 facce nessuna inversione, 0 fuori su 9.240 campioni del gambale. Scartata la prima variante da 6 mm sopra la rotula per una faccia invertita nella serie scia, corpo 8, livello 0, posa 9, gamba 1.
- Sulla base pulita node strumenti/censimento-3d.mjs --check si ferma a «Voto senza modello stazioni di sera/luci». node strumenti/censimento-animazioni.mjs --check segnala differenze di testo, inclusi terminatori CRLF. Non rigenerati gli indici.

## Ripresa sui Mac

Con Vite attivo su 127.0.0.1 porta 5420 e CHROME impostato, eseguire PORTA=5420 node prove/pantaloni-sagome-studio.mjs prima.jpg sulla base e lo stesso comando con dopo.jpg sul commit del ramo. Stesso backend grafico. In prove/gente.html, Ultra, seme 127, riquadri 540 × 624, FOV 30°, centro locale (0, 0.52, 0.025), distanza orizzontale 2.24 m, rialzo 0.3808 m. Sci 6 a -57° con curva 0.18 e uovo 0.72, tavola 3 a 52° con curva -0.65 e uovo 0.18. Tre maglie forzate, la terza come controllo.

Da verificare in gioco con confronto indipendente a risoluzione nativa, estensione e carico in movimento, luce frontale e radente, 20 cm, 2 m, 20 m e lontano. Distinguere sagoma e corpo con ossa. Lo studio isolato non misura le transizioni automatiche né il costo. Restano al coordinatore foto, costo, regressioni complete, build e pubblicazione. Successivo controllo sui tessuti dopo confronto.

## Colbacchi grigio e miele · lana/colbacco1 e lana/colbacco2

Ramo `codex/mondo-modelli`. Prima del cambio `0f12ba1e` con main `1e204c16` già integrato. Per ritrovare la modifica usare `git log -1 -- src/cappelli-festa.js` sul ramo.

Ho esaminato [il foglio sulla neve](../prove/fogli/codex-prima-tirolese2-colbacco0-colbacco1-colbacco2.jpg) a 0,88, 2 e 8 m e [il confronto successivo del pelo bruno](../prove/fogli/giro26-pelo.jpg). Nel primo il grigio si perde contro lo sfondo e sul miele emergono ciuffi chiari isolati. Nel secondo la densità è già cambiata. Nessuno dei due documenta il risultato di questo commit.

In `src/cappelli-festa.js` la falda si piega in funzione del seme del guardaroba. La variazione si annulla agli attacchi. Il bordo è più scuro e la lunghezza dei peli varia per ciocche. La tinta delle punte segue zone continue con variazioni fini. I lacci passano da 9,2 a 10,4 mm di larghezza. Il generatore interessa anche colbacco0 e i colbacchi generici. Nessun materiale o passaggio aggiunto.

### Misure senza renderer

- `node prove/mondo-colbacchi.mjs` controlla sagoma, colore, lacci, ripetibilità e geometria. Prima il centro superiore della falda era a 129,86 mm per entrambi, ora a 126,50 e 132,49 mm in tutti e tre i livelli. Il rapporto massimo fra componente rossa lineare delle punte e colore di base da vicino passa da 2,12 a 1,55 sul grigio e da 2,06 a 1,54 sul miele. Sono colori di vertice prima della luce.
- `node prove/feltro.mjs` e `node prove/inerzia-lana.mjs` superati insieme alla prova mirata dopo il riallineamento. Invariati 81.889, 14.328 e 992 triangoli, con 2, 2 e 1 parti.

### Confronto indipendente da eseguire sui Mac

Vite sulla porta 5420 e CHROME impostato. Ripetere da root su 0f12ba1e e sul commit successivo cambiando il nome del file. Il comando usa colori e semi del guardaroba, tre righe per grigio, miele e bruno, FOV 30°. Le colonne mostrano il profilo a tre quarti, il davanti e la versione intermedia a 2 m.

```bash
CELLE=$(node --input-type=module -e '
import {LANE} from "./src/persone-guardaroba.js"
console.log(JSON.stringify([1,2,0].flatMap(i=>{
  const [tipo,base,secondo,terzo,seme]=LANE["colbacco"+i]
  return [[66,.76,.14,.01,0],[12,.88,.12,.01,0],[12,2,.12,.01,1]]
    .map(v=>[tipo,...v,"tu",{base,secondo,terzo,seme}])
})))')
CELLE="$CELLE" LATO=640 COLONNE=3 PORTA=5420 node prove/berretti-studio.mjs prove/uscite/colbacchi-prima.jpg
```

Da verificare anche in gioco contro neve e cielo in luce radente, in movimento e al cambio di dettaglio. Controllare punte isolate, contatto fronte e capelli, lacci sul collo e costo di generazione. Nessuna verifica visiva della nuova versione su Windows.

## Riprese del ramo modelli sul Mac

Base comune per entrambi i cambi `452690c9bf124a5c1fe21a41fdb05c40606e993c`, tema `modelli`. Comprende la finitura aggiornata e precede entrambe le correzioni. Il workflow del coordinatore esegue mondo-modelli.mjs e serve prima la base e poi il ramo. Con ciascun server attivo chiama dalla radice del dopo `bash prove/mondo-foto-modelli.sh prima` oppure `bash prove/mondo-foto-modelli.sh dopo`. Solo sul dopo esegue anche mondo-colbacchi, pantaloni-sagome, feltro e inerzia-lana.

- Regia in prove/mondo-film-modelli.mjs. Partita libera, uscita Saxner, seme 127, sereno alle 11 e alle 16, Ultra nativo 1600 × 1000, FOV 30°. Sequenze di flessione su sci e tavola, 24 JPG consecutivi per secondo e per luce. Le pose sono guidate a passo fisso, la velocità di acquisizione non rappresenta gli FPS.
- Soggetti messi in posa nel mondo di gioco. Le sagome 6 e 3 usano i tre livelli automatici a distanze di gioco, poi forzati nello studio a camera fissa. Si isola la sagoma dal corpo con ossa. Il primo piano del ginocchio segue i pesi delle pose. I colbacchi 1, 2 e 0 usano il guardaroba sulla testa del giocatore come nello studio. Da verificare separatamente il passaggio al corpo con ossa e la vestibilità sui singoli NPC.
- Per versione sono previsti 168 JPG e un JSON sotto prove/uscite/mondo con prefisso prima-modelli- o dopo-modelli-. Il JSON registra inquadratura, luce, parti disegnate, prima creazione dei cappelli e 8 campioni dopo 3 riscaldamenti per 20 viste. Misura invio CPU e tempo complessivo fino alla lettura di un pixel della scena, escluso JPEG. Non isola il tempo GPU del modello. Controllare visivamente anche eventuali occlusioni.
- Windows ha superato bash -n, node --check, entrambe le invocazioni con --secco e le cinque prove Node. Il controllo a secco verifica elenco e nomi, campioni previsti e giunti delle pose. Nessun browser, build o workflow avviato. Restano da eseguire le riprese sui Mac e il confronto indipendente.