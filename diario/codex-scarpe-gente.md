# Scarponi indossati in pista e ai rifugi

A persone: in `src/scarpe-gente.js` ho mantenuto gli assi di `PIEDE`, l'articolazione delle dita, le quote del battistrada e i pesi di caviglia e polpaccio. La nuova ferramenta sta in `src/leve-gente.js`. Nessun intervento su pantaloni, movimenti, materiali condivisi o attacchi.

## Modello in gioco

`CorpiPista` usa il capo `scarponi` di `persone-corpo.js` e adatta la sola lunghezza della suola allo sci. In Ultra la prima soglia di dettaglio è a 14 m, in Alta a 5 m, in Media a 3,5 m. In Leggera la folla in pista usa al massimo il modello medio. Anche `CorpiVeri`, gli agenti e gli sciatori in terrazza usano questi scarponi. Restano separati gli scarponi del giocatore e le paia posate a terra.

L'inversione delle facce per la suola si applicava anche ai ganci. Sul davanti le normali delle due fasce guardavano dentro lo scafo. Le quattro chiusure ora seguono la curvatura del piede e hanno una cremagliera, un filo piegato a U, una cerniera e una leva. I due ponti più visibili hanno presa gommata e inserto di colore. Sul fianco il perno ha due rondelle e una sede esagonale. Il puntale e il tallone hanno un risvolto in gomma. Il metallo, la plastica e la gomma usano le finiture del gioco con le tinte di chi indossa gli scarponi.

Ho separato le normali del bordo ripiegato da quelle del gambetto. Il volume del collo e del retro segue il taglio aggiornato dei pantaloni. A quota 112 mm, sui quattro campioni, prima il collo spuntava di 8–10 mm. Ora resta sotto l'orlo di almeno 1,95 mm. Nella posizione a uovo il pantalone si tende davanti alla tibia e il gambetto medio arrivava a superarlo di 6 mm. Ho arretrato di 8,5 mm il profilo anteriore e ricavato altri 2,5 mm sul tendine.

## Costo del paio

| Livello | Triangoli prima | Triangoli dopo | Vertici dopo |
| --- | ---: | ---: | ---: |
| 0 | 5.844 | 7.684 | 5.686 |
| 1 | 1.776 | 1.760 | 1.492 |
| 2 | 416 | 416 | 352 |
| 3 | 150 | 150 | 176 |

Il profilo su cui si montano le leve viene campionato una volta per livello. La geometria resta in cache e si cuce al resto della persona. Nessun materiale, disegno separato o file da scaricare in più. Sulla macchina condivisa la mediana del tempo CPU utente di Node per generare i primi due livelli è passata da 452 a 218 ms in cinque prove a cache vuota con ordine alternato. È una misura del generatore in questo ambiente. I livelli 2 e 3 e le pedule a tutti i livelli sono rimasti identici byte per byte nel confronto locale.

## Controlli ripetibili

- `node prove/scarpe-gente.mjs` controlla suola, orientamento, simmetria, pesi, cache e limiti di costo. Verifica anche 39.168 raggi fra il pantalone e lo scarpone sinistro. Usa quattro corporature, due livelli e le matrici delle pose di arresto, discesa, curva su entrambi i lati e uovo. Spazio minimo al gambetto sulle quote campionate di 1,06 mm. I raggi verificano la maglia deformata dalle ossa, prima delle pieghe fini dello shader.
- `node prove/appoggi-pista.mjs` verifica 34 stampi e 4.688 appoggi. Scarto verticale nullo e laterale massimo di 1,343 mm.
- `node prove/pattini.mjs` verifica 1.032 appoggi, 168 sganci e 24 passaggi in sella. Scarto verticale e laterale sulla punta nulli.
- `node prove/ghette-festa.mjs` verifica il gesto di calzare e recuperare gli sci in terrazza.

## Foto

Usare `prove/scarpe-gente.studio` su entrambi i server, uno alla volta, impostando `CHROME` sul browser di prova.

```sh
PORTA=5420 L=610 A=530 node prove/persone-studio.mjs prove/scarpe-gente.studio prove/uscite/scarpe-prima.jpg 3
PORTA=5420 L=610 A=530 node prove/persone-studio.mjs prove/scarpe-gente.studio prove/uscite/scarpe-dopo.jpg 3
```

La prima fila mostra gli scarponi bianchi sotto l'orlo e sugli attacchi. La seconda isola il paio senza sci e pantaloni per leggere leve e perni. La terza segue la discesa e le curve, l'ultima mostra dettaglio medio, sciatrice e distanza di gioco. Sul Pixel reale restano da verificare riflessi delle leve al sole, copertura durante i raccordi fra le curve e fluidità al cambio del livello di dettaglio.
