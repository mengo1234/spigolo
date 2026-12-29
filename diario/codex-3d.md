# Spigolo · Diario dei modelli

Indice generato con `node strumenti/censimento-3d.mjs`. Valutazioni in `diario/voti-3d.json` e `diario/voti-giro26.json`.

**322 di 1480 modelli, parti e varianti esaminati.** Il trattino indica una verifica ancora da fare. Si contano anche componenti, varianti e impronte del paese. Un edificio può essere riposizionato o escluso dal gioco per lasciare libera la pista.

Sono collegati 68 file pubblici di geometria e dati. Il gioco costruisce anche oggetti da codice. Le fonti accanto a ogni voce riuniscono descrizione, geometria e versioni da vicino. Una variante con geometria propria ha una voce distinta. Repliche, tinte e suddivisioni per materiale restano nella stessa voce.

Per i gettoni, confrontare separatamente la medaglia del mondo aperto (`monete/moneta`), l’anello con cristallo delle piste guidate (`mondo/gettoni`) e il pagamento sul banco (`mani-banco/gettone`).

Voti da 1 a 10. Controllare prima il profilo e il contatto col terreno, poi finiture, luce e leggibilità alle tre distanze. Sotto 9 si riapre il modello. Verificare anche la resa in movimento prima della consegna.

Per le foto di studio la base è `2a2b8a8`. Gli oggetti della pista sono stati ripresi in partita su `b1155d9` a 2, 8 e 40 metri. Le immagini di archivio restano consultabili ma non fanno voto. Per i luoghi vedi anche [il confronto con le foto reali](codex-riferimenti.md). Per le nuove foto conservare inquadratura e luce. Le immagini del mondo di `prove/oggetti.mjs` usano 2, 8 e 40 m salvo i soggetti di grandi dimensioni.

## Atleti, persone e abiti

| Tipo | Modello | Fonte | Prima | Dopo | Verifica |
|---|---|---|---:|---:|---|
| frontino | ricamo | [frontino.js](../src/frontino.js) | — | — | — |
| frontino | impuntura | [frontino.js](../src/frontino.js) | — | — | — |
| frontino | spicchi | [frontino.js](../src/frontino.js) | — | — | — |
| atleta | tu | [tu.bin](../public/atleti/tu.bin) · [paramenti.bin](../public/atleti/paramenti.bin) · [sartoria.js](../src/sartoria.js) · [tute-dettagli.js](../src/tute-dettagli.js) · [tute-tessuto.js](../src/tute-tessuto.js) · [atleta.js](../src/atleta.js) · [tu.gltf](../public/atleti/tu.gltf) | — | — | — |
| atleta | maestro | [maestro.bin](../public/atleti/maestro.bin) · [paramenti.bin](../public/atleti/paramenti.bin) · [sartoria.js](../src/sartoria.js) · [tute-dettagli.js](../src/tute-dettagli.js) · [tute-tessuto.js](../src/tute-tessuto.js) · [atleta.js](../src/atleta.js) · [maestro.gltf](../public/atleti/maestro.gltf) | — | — | — |
| atleta | tuta | [tuta.bin](../public/atleti/tuta.bin) · [paramenti.bin](../public/atleti/paramenti.bin) · [sartoria.js](../src/sartoria.js) · [tute-dettagli.js](../src/tute-dettagli.js) · [tute-tessuto.js](../src/tute-tessuto.js) · [atleta.js](../src/atleta.js) · [tuta.json](../public/atleti/tuta.json) | 6 | 8 | [Tessuto più opaco, zip, cuciture e fibbie distinte. Da valutare il raccordo con i gambetti.](../prove/fogli/codex-tute-opache.jpg) |
| gente | giacca | [persone.json](../public/gente/persone.json) · [paramenti.bin](../public/gente/paramenti.bin) · [sartoria.js](../src/sartoria.js) · [tute-dettagli.js](../src/tute-dettagli.js) · [tute-tessuto.js](../src/tute-tessuto.js) · [persone.bin](../public/gente/persone.bin) | 7 | 8 | [Sprone continuo sul braccio piegato e tensioni diagonali sul dorso. La sagoma di riserva ha ancora spalle squadrate.](../prove/fogli/giro26-giacche.jpg) |
| gente | piumino | [persone.json](../public/gente/persone.json) · [paramenti.bin](../public/gente/paramenti.bin) · [sartoria.js](../src/sartoria.js) · [tute-dettagli.js](../src/tute-dettagli.js) · [tute-tessuto.js](../src/tute-tessuto.js) · [persone.bin](../public/gente/persone.bin) | 7 | 8 | [Camere più larghe sul busto e sul gomito. Resta rigida la zona del collo. Confronto a distanza in giro26-giacche-16m.jpg.](../prove/fogli/giro26-giacche.jpg) |
| gente | maglione | [persone.json](../public/gente/persone.json) · [paramenti.bin](../public/gente/paramenti.bin) · [sartoria.js](../src/sartoria.js) · [tute-dettagli.js](../src/tute-dettagli.js) · [tute-tessuto.js](../src/tute-tessuto.js) · [persone.bin](../public/gente/persone.bin) | — | — | — |
| gente | calzoni | [persone.json](../public/gente/persone.json) · [taglio-gambe.js](../src/taglio-gambe.js) · [pieghe.js](../src/pieghe.js) · [luce-stoffa.js](../src/luce-stoffa.js) · [paramenti.bin](../public/gente/paramenti.bin) · [sartoria.js](../src/sartoria.js) · [tute-dettagli.js](../src/tute-dettagli.js) · [tute-tessuto.js](../src/tute-tessuto.js) · [persone.bin](../public/gente/persone.bin) | 7 | 8 | [Coscia e stinco distesi, compressione dietro al ginocchio e ghetta ferma sullo scarpone. In massima flessione il raccordo sotto la tasca è ancora irregolare.](../prove/fogli/giro26-pantaloni.jpg) |
| gente | cuoio | [persone.json](../public/gente/persone.json) · [paramenti.bin](../public/gente/paramenti.bin) · [sartoria.js](../src/sartoria.js) · [tute-dettagli.js](../src/tute-dettagli.js) · [tute-tessuto.js](../src/tute-tessuto.js) · [persone.bin](../public/gente/persone.bin) | — | — | — |
| gente | dirndl | [persone.json](../public/gente/persone.json) · [paramenti.bin](../public/gente/paramenti.bin) · [sartoria.js](../src/sartoria.js) · [tute-dettagli.js](../src/tute-dettagli.js) · [tute-tessuto.js](../src/tute-tessuto.js) · [persone.bin](../public/gente/persone.bin) | — | — | — |
| gente | gambe | [persone.json](../public/gente/persone.json) · [paramenti.bin](../public/gente/paramenti.bin) · [sartoria.js](../src/sartoria.js) · [tute-dettagli.js](../src/tute-dettagli.js) · [tute-tessuto.js](../src/tute-tessuto.js) · [persone.bin](../public/gente/persone.bin) | — | — | — |
| gente | bacino | [persone.json](../public/gente/persone.json) · [paramenti.bin](../public/gente/paramenti.bin) · [sartoria.js](../src/sartoria.js) · [tute-dettagli.js](../src/tute-dettagli.js) · [tute-tessuto.js](../src/tute-tessuto.js) · [persone.bin](../public/gente/persone.bin) | — | — | — |
| gente | busto | [persone.json](../public/gente/persone.json) · [paramenti.bin](../public/gente/paramenti.bin) · [sartoria.js](../src/sartoria.js) · [tute-dettagli.js](../src/tute-dettagli.js) · [tute-tessuto.js](../src/tute-tessuto.js) · [persone.bin](../public/gente/persone.bin) | — | — | — |
| gente | braccia | [persone.json](../public/gente/persone.json) · [paramenti.bin](../public/gente/paramenti.bin) · [sartoria.js](../src/sartoria.js) · [tute-dettagli.js](../src/tute-dettagli.js) · [tute-tessuto.js](../src/tute-tessuto.js) · [persone.bin](../public/gente/persone.bin) | — | — | — |
| gente | testa_tu | [persone.json](../public/gente/persone.json) · [paramenti.bin](../public/gente/paramenti.bin) · [sartoria.js](../src/sartoria.js) · [tute-dettagli.js](../src/tute-dettagli.js) · [tute-tessuto.js](../src/tute-tessuto.js) · [persone.bin](../public/gente/persone.bin) | — | — | — |
| gente | testa_maestro | [persone.json](../public/gente/persone.json) · [paramenti.bin](../public/gente/paramenti.bin) · [sartoria.js](../src/sartoria.js) · [tute-dettagli.js](../src/tute-dettagli.js) · [tute-tessuto.js](../src/tute-tessuto.js) · [persone.bin](../public/gente/persone.bin) | — | — | — |
| gente | mani | [persone.json](../public/gente/persone.json) · [mani-gente.js](../src/mani-gente.js) · [paramenti.bin](../public/gente/paramenti.bin) · [sartoria.js](../src/sartoria.js) · [tute-dettagli.js](../src/tute-dettagli.js) · [tute-tessuto.js](../src/tute-tessuto.js) · [persone.bin](../public/gente/persone.bin) | — | — | — |
| gente | guanti | [persone.json](../public/gente/persone.json) · [mani-gente.js](../src/mani-gente.js) · [paramenti.bin](../public/gente/paramenti.bin) · [sartoria.js](../src/sartoria.js) · [tute-dettagli.js](../src/tute-dettagli.js) · [tute-tessuto.js](../src/tute-tessuto.js) · [persone.bin](../public/gente/persone.bin) | — | — | — |
| gente | cappuccio | [persone.json](../public/gente/persone.json) · [paramenti.bin](../public/gente/paramenti.bin) · [sartoria.js](../src/sartoria.js) · [tute-dettagli.js](../src/tute-dettagli.js) · [tute-tessuto.js](../src/tute-tessuto.js) · [persone.bin](../public/gente/persone.bin) | 6 | 8 | [Il bordo segue la fronte e il mento. La stoffa sul retro è ancora uniforme.](../prove/fogli/codex-forme-lana.jpg) |
| gente | berretto | [persone.json](../public/gente/persone.json) · [paramenti.bin](../public/gente/paramenti.bin) · [sartoria.js](../src/sartoria.js) · [tute-dettagli.js](../src/tute-dettagli.js) · [tute-tessuto.js](../src/tute-tessuto.js) · [persone.bin](../public/gente/persone.bin) | 7 | 8 | [Risvolti sagomati e maglia visibile intorno alle etichette. Rimane il pompon troppo regolare.](../prove/fogli/codex-forme-lana.jpg) |
| gente | tirolese | [persone.json](../public/gente/persone.json) · [paramenti.bin](../public/gente/paramenti.bin) · [sartoria.js](../src/sartoria.js) · [tute-dettagli.js](../src/tute-dettagli.js) · [tute-tessuto.js](../src/tute-tessuto.js) · [persone.bin](../public/gente/persone.bin) | 8 | 8 | [Bordo del feltro e passamaneria raccordati al pennacchio.](../prove/fogli/codex-feltro.jpg) |
| gente | colbacco | [persone.json](../public/gente/persone.json) · [paramenti.bin](../public/gente/paramenti.bin) · [sartoria.js](../src/sartoria.js) · [tute-dettagli.js](../src/tute-dettagli.js) · [tute-tessuto.js](../src/tute-tessuto.js) · [persone.bin](../public/gente/persone.bin) | 7 | 8 | [Pelo scuro e calotta cucita. Il controluce mantiene un bordo più irregolare.](../prove/fogli/codex-feltro.jpg) |
| gente | fascia | [persone.json](../public/gente/persone.json) · [paramenti.bin](../public/gente/paramenti.bin) · [sartoria.js](../src/sartoria.js) · [tute-dettagli.js](../src/tute-dettagli.js) · [tute-tessuto.js](../src/tute-tessuto.js) · [persone.bin](../public/gente/persone.bin) | — | — | — |
| gente | corna | [persone.json](../public/gente/persone.json) · [paramenti.bin](../public/gente/paramenti.bin) · [sartoria.js](../src/sartoria.js) · [tute-dettagli.js](../src/tute-dettagli.js) · [tute-tessuto.js](../src/tute-tessuto.js) · [persone.bin](../public/gente/persone.bin) | 7 | 8 | [Fodere delle orecchie e attacchi delle corna messi in risalto.](../prove/fogli/codex-feltro.jpg) |
| gente | marmotta | [persone.json](../public/gente/persone.json) · [paramenti.bin](../public/gente/paramenti.bin) · [sartoria.js](../src/sartoria.js) · [tute-dettagli.js](../src/tute-dettagli.js) · [tute-tessuto.js](../src/tute-tessuto.js) · [persone.bin](../public/gente/persone.bin) | — | — | — |
| gente | barbone | [persone.json](../public/gente/persone.json) · [paramenti.bin](../public/gente/paramenti.bin) · [sartoria.js](../src/sartoria.js) · [tute-dettagli.js](../src/tute-dettagli.js) · [tute-tessuto.js](../src/tute-tessuto.js) · [persone.bin](../public/gente/persone.bin) | — | — | — |
| gente | corti | [persone.json](../public/gente/persone.json) · [paramenti.bin](../public/gente/paramenti.bin) · [sartoria.js](../src/sartoria.js) · [tute-dettagli.js](../src/tute-dettagli.js) · [tute-tessuto.js](../src/tute-tessuto.js) · [persone.bin](../public/gente/persone.bin) | — | — | — |
| gente | lunghi | [persone.json](../public/gente/persone.json) · [paramenti.bin](../public/gente/paramenti.bin) · [sartoria.js](../src/sartoria.js) · [tute-dettagli.js](../src/tute-dettagli.js) · [tute-tessuto.js](../src/tute-tessuto.js) · [persone.bin](../public/gente/persone.bin) | — | — | — |
| gente | coda | [persone.json](../public/gente/persone.json) · [paramenti.bin](../public/gente/paramenti.bin) · [sartoria.js](../src/sartoria.js) · [tute-dettagli.js](../src/tute-dettagli.js) · [tute-tessuto.js](../src/tute-tessuto.js) · [persone.bin](../public/gente/persone.bin) | — | — | — |
| gente | ricci | [persone.json](../public/gente/persone.json) · [paramenti.bin](../public/gente/paramenti.bin) · [sartoria.js](../src/sartoria.js) · [tute-dettagli.js](../src/tute-dettagli.js) · [tute-tessuto.js](../src/tute-tessuto.js) · [persone.bin](../public/gente/persone.bin) | — | — | — |
| gente | scarponi | [persone.json](../public/gente/persone.json) · [leve-gente.js](../src/leve-gente.js) · [gusci-materia.js](../src/gusci-materia.js) · [scarpe-gente.js](../src/scarpe-gente.js) · [paramenti.bin](../public/gente/paramenti.bin) · [sartoria.js](../src/sartoria.js) · [tute-dettagli.js](../src/tute-dettagli.js) · [tute-tessuto.js](../src/tute-tessuto.js) · [persone.bin](../public/gente/persone.bin) | 4 | 9 | [Lo stesso scarpone di chi gioca: punta tonda, linguetta larga, campitura sul fianco col nome, leve di traverso al piede. A media distanza stessa forma, scarto sotto il 3 per cento.](../prove/fogli/recupero-scarponi-gente.jpg) |
| mani | nuda0 | [mani.json](../public/mani/mani.json) · [mani.bin](../public/mani/mani.bin) | — | — | — |
| mani | nuda1 | [mani.json](../public/mani/mani.json) · [mani.bin](../public/mani/mani.bin) | — | — | — |
| mani | guanto0 | [mani.json](../public/mani/mani.json) · [mani.bin](../public/mani/mani.bin) | — | — | — |
| mani | guanto1 | [mani.json](../public/mani/mani.json) · [mani.bin](../public/mani/mani.bin) | — | — | — |
| storia | toni | [personaggi.js](../src/personaggi.js) | — | — | — |
| storia | greta | [personaggi.js](../src/personaggi.js) | — | — | — |
| storia | volpe | [personaggi.js](../src/personaggi.js) | — | — | — |
| storia | sepp | [personaggi.js](../src/personaggi.js) | — | — | — |
| storia | cardamone | [personaggi.js](../src/personaggi.js) | — | — | — |
| storia | milo | [personaggi.js](../src/personaggi.js) | — | — | — |
| storia | fumagalli | [personaggi.js](../src/personaggi.js) | — | — | — |
| storia | rudi | [personaggi.js](../src/personaggi.js) | — | — | — |
| passante | p0 | [personaggi.js](../src/personaggi.js) | — | — | — |
| passante | p1 | [personaggi.js](../src/personaggi.js) | — | — | — |
| passante | p2 | [personaggi.js](../src/personaggi.js) | — | — | — |
| passante | p3 | [personaggi.js](../src/personaggi.js) | — | — | — |
| passante | p4 | [personaggi.js](../src/personaggi.js) | — | — | — |
| passante | p5 | [personaggi.js](../src/personaggi.js) | — | — | — |
| rivale | r-ilse | [sfide-gente.js](../src/sfide-gente.js) | — | — | — |
| rivale | r-tobia | [sfide-gente.js](../src/sfide-gente.js) | — | — | — |
| rivale | r-herta | [sfide-gente.js](../src/sfide-gente.js) | — | — | — |
| rivale | r-bruno | [sfide-gente.js](../src/sfide-gente.js) | — | — | — |
| rivale | r-mirta | [sfide-gente.js](../src/sfide-gente.js) | — | — | — |
| rivale | r-zeno | [sfide-gente.js](../src/sfide-gente.js) | — | — | — |
| oste | cameriera-3 | [oste.js](../src/oste.js) | — | — | — |
| oste | cameriere-1 | [oste.js](../src/oste.js) | — | — | — |
| oste | cameriera-28 | [oste.js](../src/oste.js) | — | — | — |
| oste | tirolese-4 | [oste.js](../src/oste.js) | — | — | — |
| oste | cameriera-27 | [oste.js](../src/oste.js) | — | — | — |
| figurante | sciatore | [persone-guardaroba.js](../src/persone-guardaroba.js) | — | — | — |
| figurante | sciatrice | [persone-guardaroba.js](../src/persone-guardaroba.js) | — | — | — |
| figurante | piumino | [persone-guardaroba.js](../src/persone-guardaroba.js) | — | — | — |
| figurante | montanaro | [persone-guardaroba.js](../src/persone-guardaroba.js) | — | — | — |
| figurante | tirolese | [persone-guardaroba.js](../src/persone-guardaroba.js) | — | — | — |
| figurante | dirndl | [persone-guardaroba.js](../src/persone-guardaroba.js) | — | — | — |
| figurante | anni80 | [persone-guardaroba.js](../src/persone-guardaroba.js) | — | — | — |
| figurante | marmotta | [persone-guardaroba.js](../src/persone-guardaroba.js) | — | — | — |
| figurante | mucca | [persone-guardaroba.js](../src/persone-guardaroba.js) | — | — | — |
| figurante | leopardo | [persone-guardaroba.js](../src/persone-guardaroba.js) | — | — | — |
| figurante | bagnante | [persone-guardaroba.js](../src/persone-guardaroba.js) | — | — | — |
| figurante | bagnina | [persone-guardaroba.js](../src/persone-guardaroba.js) | — | — | — |
| figurante | cameriere | [persone-guardaroba.js](../src/persone-guardaroba.js) | — | — | — |
| figurante | cameriera | [persone-guardaroba.js](../src/persone-guardaroba.js) | — | — | — |
| figurante | dj | [persone-guardaroba.js](../src/persone-guardaroba.js) | — | — | — |
| figurante | nonno | [persone-guardaroba.js](../src/persone-guardaroba.js) | — | — | — |
| figurante | nonna | [persone-guardaroba.js](../src/persone-guardaroba.js) | — | — | — |
| figurante | bambino | [persone-guardaroba.js](../src/persone-guardaroba.js) | — | — | — |
| figurante | bambina | [persone-guardaroba.js](../src/persone-guardaroba.js) | — | — | — |
| figurante | maestro | [persone-guardaroba.js](../src/persone-guardaroba.js) | — | — | — |
| lana | tirolese0 | [persone-guardaroba.js](../src/persone-guardaroba.js) · [cappelli-festa.js](../src/cappelli-festa.js) | 8 | — | [Cordone verde ben rifinito, la penna scompare di taglio.](../prove/fogli/codex-prima-casco5-casco6-tirolese0-tirolese1.jpg) |
| lana | tirolese1 | [persone-guardaroba.js](../src/persone-guardaroba.js) · [cappelli-festa.js](../src/cappelli-festa.js) | 8 | — | [Buono lo stacco sul feltro scuro, penna molto sottile.](../prove/fogli/codex-prima-casco5-casco6-tirolese0-tirolese1.jpg) |
| lana | tirolese2 | [persone-guardaroba.js](../src/persone-guardaroba.js) · [cappelli-festa.js](../src/cappelli-festa.js) | 8 | — | [Nastro intrecciato ben visibile, la penna è quasi di taglio.](../prove/fogli/codex-prima-tirolese2-colbacco0-colbacco1-colbacco2.jpg) |
| lana | colbacco0 | [persone-guardaroba.js](../src/persone-guardaroba.js) · [cappelli-festa.js](../src/cappelli-festa.js) | 7 | 8 | [Fodera trapuntata, cuciture sulle coste e peli di due lunghezze. A venti centimetri si distinguono ancora le fibre piatte.](../prove/fogli/giro26-pelo.jpg) |
| lana | colbacco1 | [persone-guardaroba.js](../src/persone-guardaroba.js) · [cappelli-festa.js](../src/cappelli-festa.js) | 7 | — | [Il pelo grigio si perde contro la neve. Ciuffi regolari.](../prove/fogli/codex-prima-tirolese2-colbacco0-colbacco1-colbacco2.jpg) |
| lana | colbacco2 | [persone-guardaroba.js](../src/persone-guardaroba.js) · [cappelli-festa.js](../src/cappelli-festa.js) | 7 | — | [Ciocche chiare a punte isolate, lacci poco visibili.](../prove/fogli/codex-prima-tirolese2-colbacco0-colbacco1-colbacco2.jpg) |
| lana | corna0 | [persone-guardaroba.js](../src/persone-guardaroba.js) · [cappelli-festa.js](../src/cappelli-festa.js) | 7 | 8 | [Corna con più sezioni e orecchie impunturate. Restano fili chiari sulle macchie nere.](../prove/fogli/giro26-copricapi.jpg) |
| lana | berretto0 | [persone-guardaroba.js](../src/persone-guardaroba.js) | 8 | — | [Buona maglia a trecce, pompon con ciuffi rigidi.](../prove/fogli/codex-prima-corna0-berretto0-berretto1-berretto2.jpg) |
| lana | berretto1 | [persone-guardaroba.js](../src/persone-guardaroba.js) | 8 | — | [Disegno della maglia nitido, pelo troppo regolare sul pompon.](../prove/fogli/codex-prima-corna0-berretto0-berretto1-berretto2.jpg) |
| lana | berretto2 | [persone-guardaroba.js](../src/persone-guardaroba.js) | 8 | — | [Risvolto blu ben marcato, bordo inferiore poco spesso.](../prove/fogli/codex-prima-corna0-berretto0-berretto1-berretto2.jpg) |
| lana | berretto3 | [persone-guardaroba.js](../src/persone-guardaroba.js) | 9 | — | [Disegno nordico nitido, intreccio sporgente e stacco chiaro fra i colori.](../prove/fogli/codex-prima-berretto3-berretto4-berretto5-berretto6.jpg) |
| lana | berretto4 | [persone-guardaroba.js](../src/persone-guardaroba.js) | 8 | — | [La trama grigia si legge ma il bordo sembra sottile.](../prove/fogli/codex-prima-berretto3-berretto4-berretto5-berretto6.jpg) |
| lana | berretto5 | [persone-guardaroba.js](../src/persone-guardaroba.js) | 8 | — | [Bel risvolto a coste, ciuffi del pompon rigidi.](../prove/fogli/codex-prima-berretto3-berretto4-berretto5-berretto6.jpg) |
| lana | berretto6 | [persone-guardaroba.js](../src/persone-guardaroba.js) | 9 | — | [Piegatura e coste nette anche in luce radente. Arancio distinguibile a distanza.](../prove/fogli/codex-prima-berretto3-berretto4-berretto5-berretto6.jpg) |
| lana | berretto7 | [persone-guardaroba.js](../src/persone-guardaroba.js) | 8 | — | [Trecce ben in rilievo, pompon troppo regolare.](../prove/fogli/codex-prima-berretto7-berretto8-berretto9-fascia0.jpg) |
| lana | berretto8 | [persone-guardaroba.js](../src/persone-guardaroba.js) | 8 | — | [Stemma leggibile, visiera molto sottile.](../prove/fogli/codex-prima-berretto7-berretto8-berretto9-fascia0.jpg) |
| lana | berretto9 | [persone-guardaroba.js](../src/persone-guardaroba.js) | 8 | — | [Bel volume della maglia bordeaux, pompon rigido.](../prove/fogli/codex-prima-berretto7-berretto8-berretto9-fascia0.jpg) |
| lana | fascia0 | [persone-guardaroba.js](../src/persone-guardaroba.js) | 8 | — | [Buon ritmo dei motivi a V, manca spessore al bordo.](../prove/fogli/codex-prima-berretto7-berretto8-berretto9-fascia0.jpg) |
| lana | fascia1 | [persone-guardaroba.js](../src/persone-guardaroba.js) | 8 | — | [Disegno blu leggibile, fascia molto sottile.](../prove/fogli/codex-prima-fascia1-fascia2-fascia3-mascherina.jpg) |
| lana | fascia2 | [persone-guardaroba.js](../src/persone-guardaroba.js) | 8 | — | [Buon contrasto sul grigio, bordi sottili.](../prove/fogli/codex-prima-fascia1-fascia2-fascia3-mascherina.jpg) |
| lana | fascia3 | [persone-guardaroba.js](../src/persone-guardaroba.js) | 8 | — | [Motivo rosa leggibile, manca il risvolto interno.](../prove/fogli/codex-prima-fascia1-fascia2-fascia3-mascherina.jpg) |
| in mano | boccale | [persone-cose.js](../src/persone-cose.js) · [calici-vicini.js](../src/calici-vicini.js) | 4 | 8 | [Bordo e liquido leggibili davanti al bianco della neve.](../prove/fogli/codex-calici.jpg) |
| in mano | bombardino | [persone-cose.js](../src/persone-cose.js) · [calici-vicini.js](../src/calici-vicini.js) | 3 | 8 | [Bordo e liquido leggibili davanti al bianco della neve.](../prove/fogli/codex-calici.jpg) |
| in mano | grappino | [persone-cose.js](../src/persone-cose.js) · [calici-vicini.js](../src/calici-vicini.js) | 4 | 8 | [Bordo e liquido leggibili davanti al bianco della neve.](../prove/fogli/codex-calici.jpg) |
| in mano | vino | [persone-cose.js](../src/persone-cose.js) · [calici-vicini.js](../src/calici-vicini.js) | 5 | 8 | [Bordo e liquido leggibili davanti al bianco della neve.](../prove/fogli/codex-calici.jpg) |
| in mano | forchetta | [persone-cose.js](../src/persone-cose.js) · [posate-vicine.js](../src/posate-vicine.js) | 3 | 8 | [Quattro rebbi rastremati e manico bombato. Il metallo si perde ancora contro la neve.](../prove/fogli/codex-foglio-forchetta-coltello.jpg) |
| in mano | coltello | [persone-cose.js](../src/persone-cose.js) · [posate-vicine.js](../src/posate-vicine.js) | 2 | 8 | [Lama affilata con raccordo al manico in legno. Rivedere i riflessi in luce radente.](../prove/fogli/codex-foglio-forchetta-coltello.jpg) |
| in mano | telefono | [persone-cose.js](../src/persone-cose.js) · [telefono-vicino.js](../src/telefono-vicino.js) | 3 | 8 | [Lenti, tasti, vetro e scocca si distinguono. L’anteprima è una piccola illustrazione statica.](../prove/fogli/codex-foglio-cucchiaio-telefono.jpg) |
| in mano | vassoio | [persone-cose.js](../src/persone-cose.js) · [calici-vicini.js](../src/calici-vicini.js) | 4 | 8 | [I bicchieri accompagnano il gesto del servizio.](../prove/fogli/codex-vassoio.jpg) |
| in mano | sigaretta | [persone-cose.js](../src/persone-cose.js) · [braci.js](../src/braci.js) | 6 | 8 | [Carta, filtro, cenere e brace distinti con luce diurna.](../prove/fogli/codex-braci.jpg) |
| in mano | palla | [persone-cose.js](../src/persone-cose.js) · [neve-npc.js](../src/neve-npc.js) · [palle-neve.js](../src/palle-neve.js) | 4 | 8 | [Le conche delle dita e i grumi rompono il bordo. In luce frontale la crosta è ancora molto bianca.](../prove/fogli/codex-neve-npc.jpg) |
| in mano | sci | [persone-cose.js](../src/persone-cose.js) · [accessori-vicini.js](../src/accessori-vicini.js) | 2 | 9 | [Sci del brindisi continuo fino alla punta. La presa di tutti e quattro resta allineata.](../prove/fogli/codex-punte-e-lacci.jpg) |
| in mano | cuffie | [persone-cose.js](../src/persone-cose.js) · [accessori-vicini.js](../src/accessori-vicini.js) | 4 | 8 | [Arco imbottito, supporto dei padiglioni e riflessi sulle coppe. Da seguire durante il ballo.](../prove/fogli/codex-sci-cuffie.jpg) |
| in mano | boccone | [persone-cose.js](../src/persone-cose.js) · [boccone-tavola.js](../src/boccone-tavola.js) | — | — | — |
| in mano | piatto | [persone-cose.js](../src/persone-cose.js) · [boccone-tavola.js](../src/boccone-tavola.js) | 3 | 8 | [Il pezzo si stacca dalla crosta, arriva sulle labbra e scompare. Il bordo del piatto resta sfaccettato.](../prove/fogli/codex-boccone.jpg) |
| in mano | piattovuoto | [persone-cose.js](../src/persone-cose.js) | — | — | — |
| in mano | vassoiovuoto | [persone-cose.js](../src/persone-cose.js) | — | — | — |
| in mano | knodel0 | [persone-cose.js](../src/persone-cose.js) | — | — | — |
| in mano | knodel1 | [persone-cose.js](../src/persone-cose.js) | — | — | — |
| in mano | wurstel | [persone-cose.js](../src/persone-cose.js) | — | — | — |
| in mano | crauti | [persone-cose.js](../src/persone-cose.js) | — | — | — |
| in mano | scheggiav0 | [persone-cose.js](../src/persone-cose.js) | — | — | — |
| in mano | scheggiav1 | [persone-cose.js](../src/persone-cose.js) | — | — | — |
| in mano | scheggiav2 | [persone-cose.js](../src/persone-cose.js) | — | — | — |
| in mano | fondov | [persone-cose.js](../src/persone-cose.js) | — | — | — |
| in mano | manicov | [persone-cose.js](../src/persone-cose.js) | — | — | — |
| in mano | coccio0 | [persone-cose.js](../src/persone-cose.js) | — | — | — |
| in mano | coccio1 | [persone-cose.js](../src/persone-cose.js) | — | — | — |
| in mano | coccio2 | [persone-cose.js](../src/persone-cose.js) | — | — | — |
| in mano | cucchiaio | [persone-cose.js](../src/persone-cose.js) · [posate-vicine.js](../src/posate-vicine.js) | 3 | 8 | [La coppa ha un interno cavo e un bordo arrotondato. Verificare sulla mano.](../prove/fogli/codex-foglio-cucchiaio-telefono.jpg) |
| in mano | scio | [persone-cose.js](../src/persone-cose.js) · [rastrelliera-vicina.js](../src/rastrelliera-vicina.js) · [sci-fermi.js](../src/sci-fermi.js) · [appoggio-rastrelliera.js](../src/appoggio-rastrelliera.js) | 8 | 9 | [Lamine continue e attacco completo sulla grafica originale. La punta conserva la curvatura dello sci in gioco.](../prove/fogli/codex-rastrelliera.jpg) |
| in mano | sci0 | [persone-cose.js](../src/persone-cose.js) · [rastrelliera-vicina.js](../src/rastrelliera-vicina.js) · [sci-fermi.js](../src/sci-fermi.js) · [appoggio-rastrelliera.js](../src/appoggio-rastrelliera.js) | 8 | 9 | [Lamine continue e attacco completo sulla grafica originale. La punta conserva la curvatura dello sci in gioco.](../prove/fogli/codex-rastrelliera.jpg) |
| in mano | sci1 | [persone-cose.js](../src/persone-cose.js) · [rastrelliera-vicina.js](../src/rastrelliera-vicina.js) · [sci-fermi.js](../src/sci-fermi.js) · [appoggio-rastrelliera.js](../src/appoggio-rastrelliera.js) | 8 | 9 | [Lamine continue e attacco completo sulla grafica originale. La punta conserva la curvatura dello sci in gioco.](../prove/fogli/codex-rastrelliera.jpg) |
| in mano | sci2 | [persone-cose.js](../src/persone-cose.js) · [rastrelliera-vicina.js](../src/rastrelliera-vicina.js) · [sci-fermi.js](../src/sci-fermi.js) · [appoggio-rastrelliera.js](../src/appoggio-rastrelliera.js) | 8 | 9 | [Lamine continue e attacco completo sulla grafica originale. La punta conserva la curvatura dello sci in gioco.](../prove/fogli/codex-rastrelliera.jpg) |
| in mano | sci3 | [persone-cose.js](../src/persone-cose.js) · [rastrelliera-vicina.js](../src/rastrelliera-vicina.js) · [sci-fermi.js](../src/sci-fermi.js) · [appoggio-rastrelliera.js](../src/appoggio-rastrelliera.js) | 8 | 9 | [Lamine continue e attacco completo sulla grafica originale. La punta conserva la curvatura dello sci in gioco.](../prove/fogli/codex-rastrelliera.jpg) |
| in mano | sci4 | [persone-cose.js](../src/persone-cose.js) · [rastrelliera-vicina.js](../src/rastrelliera-vicina.js) · [sci-fermi.js](../src/sci-fermi.js) · [appoggio-rastrelliera.js](../src/appoggio-rastrelliera.js) | 8 | 9 | [Lamine continue e attacco completo sulla grafica originale. La punta conserva la curvatura dello sci in gioco.](../prove/fogli/codex-rastrelliera.jpg) |
| in mano | sci5 | [persone-cose.js](../src/persone-cose.js) · [rastrelliera-vicina.js](../src/rastrelliera-vicina.js) · [sci-fermi.js](../src/sci-fermi.js) · [appoggio-rastrelliera.js](../src/appoggio-rastrelliera.js) | 8 | 9 | [Lamine continue e attacco completo sulla grafica originale. La punta conserva la curvatura dello sci in gioco.](../prove/fogli/codex-rastrelliera.jpg) |
| in mano | sci6 | [persone-cose.js](../src/persone-cose.js) · [rastrelliera-vicina.js](../src/rastrelliera-vicina.js) · [sci-fermi.js](../src/sci-fermi.js) · [appoggio-rastrelliera.js](../src/appoggio-rastrelliera.js) | 8 | 9 | [Lamine continue e attacco completo sulla grafica originale. La punta conserva la curvatura dello sci in gioco.](../prove/fogli/codex-rastrelliera.jpg) |
| in mano | sci7 | [persone-cose.js](../src/persone-cose.js) · [rastrelliera-vicina.js](../src/rastrelliera-vicina.js) · [sci-fermi.js](../src/sci-fermi.js) · [appoggio-rastrelliera.js](../src/appoggio-rastrelliera.js) | 8 | 9 | [Lamine continue e attacco completo sulla grafica originale. La punta conserva la curvatura dello sci in gioco.](../prove/fogli/codex-rastrelliera.jpg) |
| in mano | tavola0 | [persone-cose.js](../src/persone-cose.js) · [rastrelliera-vicina.js](../src/rastrelliera-vicina.js) · [sci-fermi.js](../src/sci-fermi.js) · [appoggio-rastrelliera.js](../src/appoggio-rastrelliera.js) | 8 | 9 | [La tavola conserva la grafica su tutta la superficie. Spessore dei fianchi, attacchi, archetti e cricchetti distinguibili.](../prove/fogli/codex-rastrelliera.jpg) |
| in mano | tavola1 | [persone-cose.js](../src/persone-cose.js) · [rastrelliera-vicina.js](../src/rastrelliera-vicina.js) · [sci-fermi.js](../src/sci-fermi.js) · [appoggio-rastrelliera.js](../src/appoggio-rastrelliera.js) | 7 | 9 | [La tavola conserva la grafica su tutta la superficie. Spessore dei fianchi, attacchi, archetti e cricchetti distinguibili.](../prove/fogli/codex-rastrelliera.jpg) |
| in mano | tavola2 | [persone-cose.js](../src/persone-cose.js) · [rastrelliera-vicina.js](../src/rastrelliera-vicina.js) · [sci-fermi.js](../src/sci-fermi.js) · [appoggio-rastrelliera.js](../src/appoggio-rastrelliera.js) | 8 | 9 | [La tavola conserva la grafica su tutta la superficie. Spessore dei fianchi, attacchi, archetti e cricchetti distinguibili.](../prove/fogli/codex-rastrelliera.jpg) |
| in mano | tavola3 | [persone-cose.js](../src/persone-cose.js) · [rastrelliera-vicina.js](../src/rastrelliera-vicina.js) · [sci-fermi.js](../src/sci-fermi.js) · [appoggio-rastrelliera.js](../src/appoggio-rastrelliera.js) | 8 | 9 | [La tavola conserva la grafica su tutta la superficie. Spessore dei fianchi, attacchi, archetti e cricchetti distinguibili.](../prove/fogli/codex-rastrelliera.jpg) |
| in mano | snow | [persone-cose.js](../src/persone-cose.js) · [rastrelliera-vicina.js](../src/rastrelliera-vicina.js) · [sci-fermi.js](../src/sci-fermi.js) · [appoggio-rastrelliera.js](../src/appoggio-rastrelliera.js) | 8 | 9 | [La tavola conserva la grafica su tutta la superficie. Spessore dei fianchi, attacchi, archetti e cricchetti distinguibili.](../prove/fogli/codex-rastrelliera.jpg) |
| in mano | guanti0 | [persone-cose.js](../src/persone-cose.js) · [guanti-posati.js](../src/guanti-posati.js) · [mani.js](../src/mani.js) | 3 | 8 | [Palmo cavo, dita ripiegate e cuciture visibili al polso. Da verificare quanto si schiacciano sulla panca.](../prove/fogli/codex-bastoncini0-guanti0.jpg) |
| in mano | guanti1 | [persone-cose.js](../src/persone-cose.js) · [guanti-posati.js](../src/guanti-posati.js) · [mani.js](../src/mani.js) | 3 | 8 | [Palmo cavo, dita ripiegate e cuciture visibili al polso. Da verificare quanto si schiacciano sulla panca.](../prove/fogli/codex-bastoncini0-guanti0.jpg) |
| in mano | guanti2 | [persone-cose.js](../src/persone-cose.js) · [guanti-posati.js](../src/guanti-posati.js) · [mani.js](../src/mani.js) | 3 | 8 | [Palmo cavo, dita ripiegate e cuciture visibili al polso. Da verificare quanto si schiacciano sulla panca.](../prove/fogli/codex-bastoncini0-guanti0.jpg) |
| in mano | posacenere | [persone-cose.js](../src/persone-cose.js) · [braci.js](../src/braci.js) | 4 | 8 | [Incavi sul bordo, cenere e filtro nel fondo smaltato.](../prove/fogli/codex-braci.jpg) |
| in mano | giacca0 | [persone-cose.js](../src/persone-cose.js) · [tessili.js](../src/tessili.js) | 6 | 8 | [Spessore al collo, cerniera e manica ripiegata. Da verificare la piega sullo schienale.](../prove/fogli/codex-tessili.jpg) |
| in mano | giacca1 | [persone-cose.js](../src/persone-cose.js) · [tessili.js](../src/tessili.js) | 6 | 8 | [Spessore al collo, cerniera e manica ripiegata. Da verificare la piega sullo schienale.](../prove/fogli/codex-tessili.jpg) |
| in mano | giacca2 | [persone-cose.js](../src/persone-cose.js) · [tessili.js](../src/tessili.js) | 6 | 8 | [Spessore al collo, cerniera e manica ripiegata. Da verificare la piega sullo schienale.](../prove/fogli/codex-tessili.jpg) |
| in mano | bastoncini0 | [persone-cose.js](../src/persone-cose.js) · [rastrelliera-vicina.js](../src/rastrelliera-vicina.js) · [sci-fermi.js](../src/sci-fermi.js) · [appoggio-rastrelliera.js](../src/appoggio-rastrelliera.js) | 8 | 8 | [Colori del paio su costole, fasce e rotella. I lacci sono ancora immobili.](../prove/fogli/recupero-rastrelliera.jpg) |
| in mano | bastoncini1 | [persone-cose.js](../src/persone-cose.js) · [rastrelliera-vicina.js](../src/rastrelliera-vicina.js) · [sci-fermi.js](../src/sci-fermi.js) · [appoggio-rastrelliera.js](../src/appoggio-rastrelliera.js) | 8 | 8 | [Colori del paio su costole, fasce e rotella. I lacci sono ancora immobili.](../prove/fogli/recupero-rastrelliera.jpg) |
| in mano | bastoncini2 | [persone-cose.js](../src/persone-cose.js) · [rastrelliera-vicina.js](../src/rastrelliera-vicina.js) · [sci-fermi.js](../src/sci-fermi.js) · [appoggio-rastrelliera.js](../src/appoggio-rastrelliera.js) | 8 | 8 | [Colori del paio su costole, fasce e rotella. I lacci sono ancora immobili.](../prove/fogli/recupero-rastrelliera.jpg) |
| in mano | racchetta0 | [persone-cose.js](../src/persone-cose.js) | — | — | — |
| in mano | racchetta1 | [persone-cose.js](../src/persone-cose.js) | — | — | — |
| in mano | slitta | [persone-cose.js](../src/persone-cose.js) · [accessori-vicini.js](../src/accessori-vicini.js) | 5 | 8 | [Due manici forati e fondo nervato. Manca la neve nella seduta.](../prove/fogli/codex-slitta-guanti1.jpg) |
| in mano | magnum | [persone-cose.js](../src/persone-cose.js) · [calici-vicini.js](../src/calici-vicini.js) | 4 | 8 | [Etichetta incurvata, vetro scuro e collo con capsula pieghettata.](../prove/fogli/codex-vassoio.jpg) |
| in mano | coperta | [persone-cose.js](../src/persone-cose.js) · [tessili.js](../src/tessili.js) · [gesto-coperta.js](../src/gesto-coperta.js) | 4 | 8 | [Orlo jacquard e frange a piccoli gruppi seguono il drappeggio.](../prove/fogli/codex-tessili.jpg) |
| in mano | scarpone | [persone-cose.js](../src/persone-cose.js) · [scarponi-posati.js](../src/scarponi-posati.js) · [scarponi-posati.bin](../public/attrezzi/scarponi-posati.bin) | 5 | 9 | [Il paio della Cresta con la forma nuova. Nomi interi e bordo morbido anche da 20 cm.](../prove/fogli/recupero-stampe.jpg) |
| in mano | giacca1L | [tessili.js](../src/tessili.js) | — | — | — |
| indossato | zaino0 | [persone-cose.js](../src/persone-cose.js) | 8 | — | [Buon rilievo degli spallacci, manca la verifica del lato tasche.](../prove/fogli/codex-prima-coperta-scarpone-zaino0-zaino1.jpg) |
| indossato | zaino1 | [persone-cose.js](../src/persone-cose.js) | 8 | — | [Cintura in vita leggibile, da controllare le chiusure sul retro.](../prove/fogli/codex-prima-coperta-scarpone-zaino0-zaino1.jpg) |
| indossato | zaino2 | [persone-cose.js](../src/persone-cose.js) | 8 | — | [Cinghie gialle leggibili su fondo nero. Da controllare le tasche.](../prove/fogli/codex-prima-zaino2-zaino3-casco0-casco1.jpg) |
| indossato | zaino3 | [persone-cose.js](../src/persone-cose.js) | 8 | — | [Belle asole sugli spallacci viola, da controllare il lato esterno.](../prove/fogli/codex-prima-zaino2-zaino3-casco0-casco1.jpg) |
| indossato | casco0 | [persone-cose.js](../src/persone-cose.js) | 9 | — | [Rombi netti, feritoie incassate e lente gialla con profilo ben distinto.](../prove/fogli/codex-prima-zaino2-zaino3-casco0-casco1.jpg) |
| indossato | casco1 | [persone-cose.js](../src/persone-cose.js) | 9 | — | [Buona luce sulla lente verde, calotta scura e paraorecchie ben separati.](../prove/fogli/codex-prima-zaino2-zaino3-casco0-casco1.jpg) |
| indossato | casco2 | [persone-cose.js](../src/persone-cose.js) | 9 | — | [Profilo blu deciso, prese d’aria ben scavate e lente riflettente.](../prove/fogli/codex-prima-casco2-casco3-casco4-casco7.jpg) |
| indossato | casco3 | [persone-cose.js](../src/persone-cose.js) | 9 | — | [Maschera alta e stacco rosso su bianco leggibili anche a distanza.](../prove/fogli/codex-prima-casco2-casco3-casco4-casco7.jpg) |
| indossato | casco4 | [persone-cose.js](../src/persone-cose.js) | 8 | — | [Riflesso di neve convincente, profilo uniforme sulla plastica.](../prove/fogli/codex-prima-casco2-casco3-casco4-casco7.jpg) |
| indossato | casco7 | [persone-cose.js](../src/persone-cose.js) | 8 | — | [Lente arancio nitida, cinturino senza variazioni di spessore.](../prove/fogli/codex-prima-casco2-casco3-casco4-casco7.jpg) |
| indossato | casco8 | [persone-cose.js](../src/persone-cose.js) | 8 | — | [Fascia turchese chiara. Sottogola troppo fine.](../prove/fogli/codex-prima-casco8-casco9-casco10-casco11.jpg) |
| indossato | casco9 | [persone-cose.js](../src/persone-cose.js) | 9 | — | [Sagoma riconoscibile da lontano, buon raccordo fra pelo e corna.](../prove/fogli/codex-prima-casco8-casco9-casco10-casco11.jpg) |
| indossato | casco10 | [persone-cose.js](../src/persone-cose.js) | 9 | — | [La maglia a righe contrasta con i riflessi del casco.](../prove/fogli/codex-prima-casco8-casco9-casco10-casco11.jpg) |
| indossato | casco11 | [persone-cose.js](../src/persone-cose.js) | 8 | — | [Cresta visibile a distanza, attacco brusco sulla calotta.](../prove/fogli/codex-prima-casco8-casco9-casco10-casco11.jpg) |
| indossato | casco5 | [persone-cose.js](../src/persone-cose.js) | 9 | — | [Giallo ben riconoscibile. Paraorecchie e maschera si distinguono bene.](../prove/fogli/codex-prima-casco5-casco6-tirolese0-tirolese1.jpg) |
| indossato | casco6 | [persone-cose.js](../src/persone-cose.js) | 9 | — | [Pois leggibili sul rosa, buon volume del bordo della maschera.](../prove/fogli/codex-prima-casco5-casco6-tirolese0-tirolese1.jpg) |
| indossato | mascherina | [persone-cose.js](../src/persone-cose.js) | 8 | — | [Bei riflessi blu e attacchi visibili, profilo del bordo uniforme.](../prove/fogli/codex-prima-fascia1-fascia2-fascia3-mascherina.jpg) |
| indossato | sole0 | [persone-cose.js](../src/persone-cose.js) | 8 | — | [Lente a specchio con bel gradiente, stanghette senza snodo visibile.](../prove/fogli/codex-prima-sole0-sole1-sole2-sole3.jpg) |
| indossato | sole1 | [persone-cose.js](../src/persone-cose.js) | 8 | — | [Buona protezione laterale, aste molto fini sullo sfondo.](../prove/fogli/codex-prima-sole0-sole1-sole2-sole3.jpg) |
| indossato | sole2 | [persone-cose.js](../src/persone-cose.js) | 8 | — | [Stacco netto della montatura nera. Cerniere da rifinire.](../prove/fogli/codex-prima-sole0-sole1-sole2-sole3.jpg) |
| indossato | sole3 | [persone-cose.js](../src/persone-cose.js) | 8 | — | [Lente ambrata ben distinta. Giunto laterale quasi invisibile.](../prove/fogli/codex-prima-sole0-sole1-sole2-sole3.jpg) |
| taglio | sottoCasco | [capelli.js](../src/capelli.js) | — | — | — |
| taglio | basette | [capelli.js](../src/capelli.js) | — | — | — |
| taglio | cioccheLunghe | [capelli.js](../src/capelli.js) | — | — | — |
| taglio | cioccheTrecce | [capelli.js](../src/capelli.js) | — | — | — |
| taglio | cortiCoperti | [capelli.js](../src/capelli.js) | — | — | — |
| taglio | corti | [capelli.js](../src/capelli.js) | — | — | — |
| taglio | ciuffo | [capelli.js](../src/capelli.js) | — | — | — |
| taglio | corona | [capelli.js](../src/capelli.js) | — | — | — |
| taglio | ricci | [capelli.js](../src/capelli.js) | — | — | — |
| taglio | lunghi | [capelli.js](../src/capelli.js) | — | — | — |
| taglio | caschetto | [capelli.js](../src/capelli.js) | — | — | — |
| taglio | coda | [capelli.js](../src/capelli.js) | — | — | — |
| taglio | raccolti | [capelli.js](../src/capelli.js) | — | — | — |
| taglio | sopracciglia | [capelli.js](../src/capelli.js) | — | — | — |
| taglio | trecce | [capelli.js](../src/capelli.js) | — | — | — |
| barba | ricrescita | [capelli.js](../src/capelli.js) | — | — | — |
| barba | barbacorta | [capelli.js](../src/capelli.js) | — | — | — |
| barba | barbapiena | [capelli.js](../src/capelli.js) | 6 | 8 | [Riflessi più morbidi sui ciuffi in controluce, con meno scintillio a distanza.](../prove/fogli/codex-barbe-luce.jpg) |
| barba | barbalunga | [capelli.js](../src/capelli.js) | 6 | 8 | [La barba segue la guancia senza la riga scura fra radici e ciocche. Verificare su neve al tramonto.](../prove/fogli/codex-barbe-luce.jpg) |
| barba | pizzetto | [capelli.js](../src/capelli.js) | — | — | — |
| barba | baffoni | [capelli.js](../src/capelli.js) | — | — | — |
| barba | soli_baffi | [capelli.js](../src/capelli.js) | — | — | — |
| volti | viso | [volti.js](../src/volti.js) · [pettine.js](../src/pettine.js) · [capelli.js](../src/capelli.js) | 6 | 8 | [Separazione delle ciocche e dei lineamenti in dialogo. Attaccatura ancora regolare.](../prove/fogli/codex-volti-vicini.jpg) |
| volti | iridi | [volti.js](../src/volti.js) | 6 | 8 | [Anello esterno ben separato, luci negli occhi in accordo con lo sguardo. Verificare le espressioni più esasperate.](../prove/fogli/codex-iridi.jpg) |
| volti | palpebre | [volti.js](../src/volti.js) | — | — | — |
| volti | denti | [volti.js](../src/volti.js) · [arcate.js](../src/arcate.js) | 5 | 8 | [Arcata curva e denti individuali. Verificare di lato durante un sorso.](../prove/fogli/codex-sorriso.jpg) |
| volti | bocca | [volti.js](../src/volti.js) · [labbra.js](../src/labbra.js) | 6 | 8 | [Lo spessore del labbro segue la risata. Angoli da rivedere in primissimo piano.](../prove/fogli/codex-facce-espressioni.jpg) |
| volti | orecchie | [volti.js](../src/volti.js) | — | — | — |
| mani-materia | pelle | [mani-materia.js](../src/mani-materia.js) | — | — | — |
| mani-materia | unghie | [mani-materia.js](../src/mani-materia.js) | — | — | — |
| mani-materia | guanto | [mani-materia.js](../src/mani-materia.js) | — | — | — |
| divisa | uniforme | [divisa.js](../src/divisa.js) | — | — | — |
| divisa | dotazione | [divisa.js](../src/divisa.js) | — | — | — |
| fantasma | fantasma | [fantasma.js](../src/fantasma.js) | — | — | — |
| sciatore | bambino | [sciatore.js](../src/sciatore.js) | — | — | — |
| sciatore | maestro | [sciatore.js](../src/sciatore.js) | — | — | — |

## Guardaroba e attrezzatura

| Tipo | Modello | Fonte | Prima | Dopo | Verifica |
|---|---|---|---:|---:|---|
| gambe-tavola | gambaleAllacciato | [gambe-tavola.js](../src/gambe-tavola.js) | — | — | — |
| tuta | Spigolo (spigolo) | [progressi.js](../src/progressi.js) | — | — | — |
| tuta | Ghiaccio (ghiaccio) | [progressi.js](../src/progressi.js) | — | — | — |
| tuta | Abete (abete) | [progressi.js](../src/progressi.js) | — | — | — |
| tuta | Lampone (lampone) | [progressi.js](../src/progressi.js) | — | — | — |
| tuta | Notte (notte) | [progressi.js](../src/progressi.js) | — | — | — |
| tuta | Neve (neve) | [progressi.js](../src/progressi.js) | — | — | — |
| tuta | Oro (oro) | [progressi.js](../src/progressi.js) | — | — | — |
| tuta | Vecchia scuola (vecchiascuola) | [trama.js](../src/trama.js) | — | — | — |
| tuta | Soccorso (soccorso) | [trama.js](../src/trama.js) | 6 | 8 | [Sparito il riflesso bianco su pantaloni e spalle. Da valutare al crepuscolo.](../prove/fogli/codex-tute-opache.jpg) |
| tuta | Sciolina (fonduta) | [trama.js](../src/trama.js) | — | — | — |
| tuta | La Discesa (discesa) | [trama.js](../src/trama.js) | — | — | — |
| tuta | Cordata (cordata) | [trama.js](../src/trama.js) | — | — | — |
| sci | Cresta (cresta) | [progressi.js](../src/progressi.js) · [attrezzi-grafiche.js](../src/attrezzi-grafiche.js) | — | — | — |
| sci | Laguna (laguna) | [progressi.js](../src/progressi.js) · [attrezzi-grafiche.js](../src/attrezzi-grafiche.js) | 7 | 8 | [Scende da 172 a 166 cm sul figurante con la giacca arancione. Presa in salto ricalibrata. Lo sgancio conserva la misura e la posa del modello vicino.](../prove/fogli/giro26-sagome-sci.jpg) |
| sci | Folletto (folletto) | [progressi.js](../src/progressi.js) · [attrezzi-grafiche.js](../src/attrezzi-grafiche.js) | 5 | 8 | [La misura della scuola si applica una sola volta. 119 cm nel caso fotografato contro gli 89 cm di prima. Anche nella sagoma segue la statura individuale. Resta diversa la piega del busto.](../prove/fogli/giro26-sagome-sci.jpg) |
| sci | Brace (brace) | [progressi.js](../src/progressi.js) · [attrezzi-grafiche.js](../src/attrezzi-grafiche.js) | — | — | — |
| sci | Larice (larice) | [progressi.js](../src/progressi.js) · [attrezzi-grafiche.js](../src/attrezzi-grafiche.js) | — | — | — |
| sci | Viola (viola) | [progressi.js](../src/progressi.js) · [attrezzi-grafiche.js](../src/attrezzi-grafiche.js) | 6 | 8 | [Lo sci segue la statura e la suola della sciatrice. In foto scende da 174 a 154 cm. Misura raccordata fino alla sagoma lontana, attacco ancora semplificato in distanza.](../prove/fogli/giro26-sagome-sci.jpg) |
| sci | Fuorivia (fuorivia) | [progressi.js](../src/progressi.js) · [attrezzi-grafiche.js](../src/attrezzi-grafiche.js) | — | — | — |
| sci | Cristallo (cristallo) | [progressi.js](../src/progressi.js) · [attrezzi-grafiche.js](../src/attrezzi-grafiche.js) | — | — | — |
| sci | Nuvola (nuvola) | [progressi.js](../src/progressi.js) · [attrezzi-grafiche.js](../src/attrezzi-grafiche.js) | — | — | — |
| sci | Nerofumo (nerofumo) | [progressi.js](../src/progressi.js) · [attrezzi-grafiche.js](../src/attrezzi-grafiche.js) | — | — | — |
| sci | Brunhilde (brunhilde) | [trama.js](../src/trama.js) | — | — | — |
| sci | Lamina (lamina) | [trama.js](../src/trama.js) | — | — | — |
| tavola | Cresta (t-cresta) | [progressi.js](../src/progressi.js) · [attrezzi-grafiche.js](../src/attrezzi-grafiche.js) | — | — | — |
| tavola | Marmotta (t-marmotta) | [progressi.js](../src/progressi.js) · [attrezzi-grafiche.js](../src/attrezzi-grafiche.js) | — | — | — |
| tavola | Gomma (t-gomma) | [progressi.js](../src/progressi.js) · [attrezzi-grafiche.js](../src/attrezzi-grafiche.js) | — | — | — |
| tavola | Larice (t-larice) | [progressi.js](../src/progressi.js) · [attrezzi-grafiche.js](../src/attrezzi-grafiche.js) | — | — | — |
| tavola | Lampo (t-lampo) | [progressi.js](../src/progressi.js) · [attrezzi-grafiche.js](../src/attrezzi-grafiche.js) | — | — | — |
| tavola | Fiocco (t-fiocco) | [progressi.js](../src/progressi.js) · [attrezzi-grafiche.js](../src/attrezzi-grafiche.js) | — | — | — |
| tavola | Notturna (t-notturna) | [progressi.js](../src/progressi.js) · [attrezzi-grafiche.js](../src/attrezzi-grafiche.js) | — | — | — |
| scarponi | Cresta (s-cresta) | [progressi.js](../src/progressi.js) · [scarponi.js](../src/scarponi.js) · [sagome-scarponi.js](../src/sagome-scarponi.js) · [fibbie-scarponi.js](../src/fibbie-scarponi.js) · [attrezzi-materia.js](../src/attrezzi-materia.js) | 5 | 9 | [Punta tonda e bassa, scafo in un getto solo, inserto morbido, quattro ganci. Stampe intere, con il bordo morbido anche da 20 cm.](../prove/fogli/recupero-scarponi-forma.jpg) |
| scarponi | Folletto (s-folletto) | [progressi.js](../src/progressi.js) · [scarponi.js](../src/scarponi.js) · [sagome-scarponi.js](../src/sagome-scarponi.js) · [fibbie-scarponi.js](../src/fibbie-scarponi.js) · [attrezzi-materia.js](../src/attrezzi-materia.js) | 5 | 9 | [Bolli tondi, non più ovali stirati, e forma da bambino vera.](../prove/fogli/recupero-scarponi-forma.jpg) |
| scarponi | Laguna (s-laguna) | [progressi.js](../src/progressi.js) · [scarponi.js](../src/scarponi.js) · [sagome-scarponi.js](../src/sagome-scarponi.js) · [fibbie-scarponi.js](../src/fibbie-scarponi.js) · [attrezzi-materia.js](../src/attrezzi-materia.js) | 5 | 9 | [Tre pezzi con linguettone a coste e fascia bassa di colore.](../prove/fogli/recupero-scarponi-forma.jpg) |
| scarponi | Brace (s-brace) | [progressi.js](../src/progressi.js) · [scarponi.js](../src/scarponi.js) · [sagome-scarponi.js](../src/sagome-scarponi.js) · [fibbie-scarponi.js](../src/fibbie-scarponi.js) · [attrezzi-materia.js](../src/attrezzi-materia.js) | 5 | 9 | [Una campitura nera sola sul fianco, costole stampate dello stesso colore.](../prove/fogli/recupero-scarponi-forma.jpg) |
| scarponi | Fuorivia (s-fuorivia) | [progressi.js](../src/progressi.js) · [scarponi.js](../src/scarponi.js) · [sagome-scarponi.js](../src/sagome-scarponi.js) · [fibbie-scarponi.js](../src/fibbie-scarponi.js) · [attrezzi-materia.js](../src/attrezzi-materia.js) | 5 | 9 | [Due ganci, inserto scuro e costole sottili. Le costole corte da vicino sono un poco sparse.](../prove/fogli/recupero-scarponi-forma.jpg) |
| morbidi | Duna (m-duna) | [progressi.js](../src/progressi.js) · [scarponi.js](../src/scarponi.js) · [sagome-scarponi.js](../src/sagome-scarponi.js) · [fibbie-scarponi.js](../src/fibbie-scarponi.js) · [attrezzi-materia.js](../src/attrezzi-materia.js) | 7 | 9 | [Occhielli e corda intrecciata, piede con riporto cucito. Verificare anche la ghetta in piega.](../prove/fogli/codex-scarponi-tavola-webgl.jpg) |
| morbidi | Ghiaccio (m-ghiaccio) | [progressi.js](../src/progressi.js) · [scarponi.js](../src/scarponi.js) · [sagome-scarponi.js](../src/sagome-scarponi.js) · [fibbie-scarponi.js](../src/fibbie-scarponi.js) · [attrezzi-materia.js](../src/attrezzi-materia.js) | 7 | 8 | [Profilo scuro attorno alla pelle bianca, il tessuto schiarisce molto al sole.](../prove/fogli/codex-scarponi-tavola.jpg) |
| morbidi | Larice (m-larice) | [progressi.js](../src/progressi.js) · [scarponi.js](../src/scarponi.js) · [sagome-scarponi.js](../src/sagome-scarponi.js) · [fibbie-scarponi.js](../src/fibbie-scarponi.js) · [attrezzi-materia.js](../src/attrezzi-materia.js) | 7 | 9 | [Il filo oro dei lacci ritorna sui passanti e sulla pelle del fianco.](../prove/fogli/codex-scarponi-tavola.jpg) |
| morbidi | Gomma (m-gomma) | [progressi.js](../src/progressi.js) · [scarponi.js](../src/scarponi.js) · [sagome-scarponi.js](../src/sagome-scarponi.js) · [fibbie-scarponi.js](../src/fibbie-scarponi.js) · [attrezzi-materia.js](../src/attrezzi-materia.js) | 7 | 8 | [Cavi e ghiera sono leggibili. La rotella resta piatta sulla faccia superiore.](../prove/fogli/codex-scarponi-regolazione-webgl.jpg) |
| morbidi | Notte (m-notte) | [progressi.js](../src/progressi.js) · [scarponi.js](../src/scarponi.js) · [sagome-scarponi.js](../src/sagome-scarponi.js) · [fibbie-scarponi.js](../src/fibbie-scarponi.js) · [attrezzi-materia.js](../src/attrezzi-materia.js) | 7 | 8 | [Passanti e guardolo indipendenti, il nero del rinforzo si perde sulla tomaia.](../prove/fogli/codex-scarponi-tavola.jpg) |
| testa | Casco (casco) | [progressi.js](../src/progressi.js) | — | — | — |
| testa | Larice (parco) | [progressi.js](../src/progressi.js) | — | — | — |
| testa | Pompon (pompon) | [progressi.js](../src/progressi.js) | — | — | — |
| testa | Saletta (gara) | [progressi.js](../src/progressi.js) | — | — | — |
| testa | Stube (jet) | [progressi.js](../src/progressi.js) | — | — | — |
| testa | Punte (punte) | [progressi.js](../src/progressi.js) | — | — | — |
| testa | Bora (bosco) | [progressi.js](../src/progressi.js) | — | — | — |
| testa | Visiera (visiera) | [progressi.js](../src/progressi.js) | — | — | — |
| testa | Stambecco (stambecco) | [progressi.js](../src/progressi.js) | — | — | — |
| testa | Bisnonno (cuoio) | [progressi.js](../src/progressi.js) | — | — | — |
| testa | Carbonio (carbonio) | [progressi.js](../src/progressi.js) | — | — | — |
| testa | Corona (corona) | [progressi.js](../src/progressi.js) | — | — | — |
| occhiali | Belvedere (o-sfera) | [progressi.js](../src/progressi.js) | — | — | — |
| occhiali | Bora (o-cilindro) | [progressi.js](../src/progressi.js) | — | — | — |
| occhiali | Terrazza (o-sportivi) | [progressi.js](../src/progressi.js) | — | — | — |
| occhiali | Prosit (o-classici) | [progressi.js](../src/progressi.js) | — | — | — |
| occhiali | Arancio (o-arancio) | [progressi.js](../src/progressi.js) | — | — | — |
| occhiali | Clac (o-calamita) | [progressi.js](../src/progressi.js) | — | — | — |
| occhiali | Slalom (o-gara) | [progressi.js](../src/progressi.js) | — | — | — |
| occhiali | Nebbia (o-sopra) | [progressi.js](../src/progressi.js) | — | — | — |
| occhiali | Ghiacciaio (o-ghiacciaio) | [progressi.js](../src/progressi.js) | — | — | — |
| occhiali | Bisnonna (o-aviatore) | [progressi.js](../src/progressi.js) | — | — | — |
| occhiali | Orizzonte (o-aperta) | [progressi.js](../src/progressi.js) | — | — | — |
| sciancratura sci | gigante | [attrezzi-forme.js](../src/attrezzi-forme.js) | — | — | — |
| sciancratura sci | slalom | [attrezzi-forme.js](../src/attrezzi-forme.js) | — | — | — |
| sciancratura sci | pista | [attrezzi-forme.js](../src/attrezzi-forme.js) | — | — | — |
| sciancratura sci | tuttofare | [attrezzi-forme.js](../src/attrezzi-forme.js) | — | — | — |
| sciancratura sci | libero | [attrezzi-forme.js](../src/attrezzi-forme.js) | — | — | — |
| sciancratura sci | fresca | [attrezzi-forme.js](../src/attrezzi-forme.js) | — | — | — |
| sciancratura sci | doppia | [attrezzi-forme.js](../src/attrezzi-forme.js) | — | — | — |
| sciancratura sci | salita | [attrezzi-forme.js](../src/attrezzi-forme.js) | — | — | — |
| sciancratura sci | bimbo | [attrezzi-forme.js](../src/attrezzi-forme.js) | — | — | — |
| profilo tavola | ognidove | [attrezzi-forme.js](../src/attrezzi-forme.js) | — | — | — |
| profilo tavola | direzionale | [attrezzi-forme.js](../src/attrezzi-forme.js) | — | — | — |
| profilo tavola | lamina | [attrezzi-forme.js](../src/attrezzi-forme.js) | — | — | — |
| profilo tavola | parco | [attrezzi-forme.js](../src/attrezzi-forme.js) | — | — | — |
| profilo tavola | pesce | [attrezzi-forme.js](../src/attrezzi-forme.js) | — | — | — |
| profilo tavola | bimba | [attrezzi-forme.js](../src/attrezzi-forme.js) | — | — | — |
| profilo tavola | mista | [attrezzi-forme.js](../src/attrezzi-forme.js) | — | — | — |
| bastone | gara | [attacchi.js](../src/attacchi.js) · [bastoni-forme.js](../src/bastoni-forme.js) | 8 | 9 | [Asta con fasce e scritte, manico liscio con costole di gomma, rotella tonda col mozzo intagliato.](../prove/fogli/recupero-bastoncini.jpg) |
| bastone | pista | [attacchi.js](../src/attacchi.js) · [bastoni-forme.js](../src/bastoni-forme.js) | 8 | 9 | [Asta con fasce e scritte, manico liscio con costole di gomma, rotella tonda col mozzo intagliato.](../prove/fogli/recupero-bastoncini.jpg) |
| bastone | carbonio | [attacchi.js](../src/attacchi.js) · [bastoni-forme.js](../src/bastoni-forme.js) | 8 | 9 | [Asta con fasce e scritte, manico liscio con costole di gomma, rotella tonda col mozzo intagliato.](../prove/fogli/recupero-bastoncini.jpg) |
| bastone | fresca | [attacchi.js](../src/attacchi.js) · [bastoni-forme.js](../src/bastoni-forme.js) | 8 | 9 | [Asta con fasce e scritte, manico liscio con costole di gomma, rotella tonda col mozzo intagliato.](../prove/fogli/recupero-bastoncini.jpg) |
| bastone | bimbo | [attacchi.js](../src/attacchi.js) · [bastoni-forme.js](../src/bastoni-forme.js) | 8 | 9 | [Asta con fasce e scritte, manico liscio con costole di gomma, rotella tonda col mozzo intagliato.](../prove/fogli/recupero-bastoncini.jpg) |
| attacchi | puntale | [attacchi.js](../src/attacchi.js) · [attacchi-finiture.js](../src/attacchi-finiture.js) | 6 | 8 | [Il cursore passa sotto la finestra numerata. Restano bordi molto netti intorno alla plastica.](../prove/fogli/codex-attacchi-materiali.jpg) |
| attacchi | talloniera | [attacchi.js](../src/attacchi.js) · [attacchi-finiture.js](../src/attacchi-finiture.js) | 6 | 9 | [Rinforzi della leva e sede del bastoncino con bordo metallico.](../prove/fogli/codex-attacchi.jpg) |
| attacchi | attaccoTavola | [attacchi.js](../src/attacchi.js) · [attacchi-finiture.js](../src/attacchi-finiture.js) | 6 | 8 | [Fasce e spoiler cambiano fra le livree. Le superfici grandi sono ancora molto uniformi.](../prove/fogli/codex-attacchi-tavola.jpg) |
| casco | monte | [caschi.js](../src/caschi.js) · [caschi-inserti.js](../src/caschi-inserti.js) | — | — | — |
| casco | gara | [caschi.js](../src/caschi.js) · [caschi-inserti.js](../src/caschi-inserti.js) | — | — | — |
| casco | jet | [caschi.js](../src/caschi.js) · [caschi-inserti.js](../src/caschi-inserti.js) | — | — | — |
| casco | parco | [caschi.js](../src/caschi.js) · [caschi-inserti.js](../src/caschi-inserti.js) | — | — | — |
| casco | bosco | [caschi.js](../src/caschi.js) · [caschi-inserti.js](../src/caschi-inserti.js) | — | — | — |
| casco | visiera | [caschi.js](../src/caschi.js) · [caschi-inserti.js](../src/caschi-inserti.js) | — | — | — |
| casco | cuoio | [caschi.js](../src/caschi.js) · [caschi-inserti.js](../src/caschi-inserti.js) | — | — | — |
| casco | bimbo | [caschi.js](../src/caschi.js) · [caschi-inserti.js](../src/caschi-inserti.js) | — | — | — |
| casco | soccorso | [caschi.js](../src/caschi.js) · [caschi-inserti.js](../src/caschi-inserti.js) | — | — | — |
| montatura | cilindro | [caschi.js](../src/caschi.js) · [caschi-inserti.js](../src/caschi-inserti.js) | — | — | — |
| montatura | sfera | [caschi.js](../src/caschi.js) · [caschi-inserti.js](../src/caschi-inserti.js) | — | — | — |
| montatura | aperta | [caschi.js](../src/caschi.js) · [caschi-inserti.js](../src/caschi-inserti.js) | — | — | — |
| montatura | calamita | [caschi.js](../src/caschi.js) · [caschi-inserti.js](../src/caschi-inserti.js) | — | — | — |
| montatura | gara | [caschi.js](../src/caschi.js) · [caschi-inserti.js](../src/caschi-inserti.js) | — | — | — |
| montatura | sopra | [caschi.js](../src/caschi.js) · [caschi-inserti.js](../src/caschi-inserti.js) | — | — | — |
| montatura | aviatore | [caschi.js](../src/caschi.js) · [caschi-inserti.js](../src/caschi-inserti.js) | — | — | — |
| montatura | ghiacciaio | [caschi.js](../src/caschi.js) · [caschi-inserti.js](../src/caschi-inserti.js) | — | — | — |
| montatura | classici | [caschi.js](../src/caschi.js) · [caschi-inserti.js](../src/caschi-inserti.js) | — | — | — |
| montatura | sportivi | [caschi.js](../src/caschi.js) · [caschi-inserti.js](../src/caschi-inserti.js) | — | — | — |
| berretto | pompon | [berretti.js](../src/berretti.js) | 7 | 8 | [Punto di raccolta in cima e fiocco sfilacciato.](../prove/fogli/codex-berretti.jpg) |
| berretto | trecce | [berretti.js](../src/berretti.js) | 7 | 8 | [Pompon e trecce terminano sulla calotta.](../prove/fogli/codex-berretti.jpg) |
| berretto | marinaio | [berretti.js](../src/berretti.js) | 7 | 8 | [Risvolto più pieno e coste sotto la toppa.](../prove/fogli/codex-berretti.jpg) |
| berretto | morbido | [berretti.js](../src/berretti.js) | 7 | 8 | [La lana in eccesso scende verso la nuca.](../prove/fogli/codex-berretti.jpg) |
| berretto | norvegese | [berretti.js](../src/berretti.js) | 7 | 8 | [Nappe, bordatura e copriorecchie più spessi.](../prove/fogli/codex-berretti.jpg) |
| berretto | cappellino | [berretti.js](../src/berretti.js) | 7 | 8 | [Bordo della visiera chiuso e fibbia passante.](../prove/fogli/codex-berretti.jpg) |
| berretto | fascia | [berretti.js](../src/berretti.js) | 7 | 8 | [Lana compressa lungo il bordo.](../prove/fogli/codex-berretti.jpg) |
| berretto | cappuccio | [berretti.js](../src/berretti.js) | 7 | 8 | [Patta, cordino e fermo posteriore.](../prove/fogli/codex-berretti.jpg) |
| copricapo | corona | [copricapi.js](../src/copricapi.js) | — | — | — |
| copricapo | pompon | [copricapi.js](../src/copricapi.js) | — | — | — |
| copricapo | punte | [copricapi.js](../src/copricapi.js) | — | — | — |
| copricapo | stambecco | [copricapi.js](../src/copricapi.js) | — | — | — |
| zaino | cresta | [zaini.js](../src/zaini.js) · [zaini-finiture.js](../src/zaini-finiture.js) | 8 | 9 | [Elastico della rete e affaccio della fibbia davanti visibili anche in curva. Da verificare la massima compressione.](../prove/fogli/codex-zaino-cresta.jpg) |
| zaino | vetta | [zaini.js](../src/zaini.js) · [zaini-finiture.js](../src/zaini-finiture.js) | 8 | 9 | [Sotto la patta si leggono le chiusure, il tubo dell’acqua termina sullo spallaccio.](../prove/fogli/codex-zaini.jpg) |
| zaino | lampo | [zaini.js](../src/zaini.js) · [zaini-finiture.js](../src/zaini-finiture.js) | 8 | 8 | [La zip segue la tasca ondulata. La zona bianca frontale resta molto uniforme.](../prove/fogli/codex-zaini.jpg) |
| zaino | rullo | [zaini.js](../src/zaini.js) · [zaini-finiture.js](../src/zaini-finiture.js) | 8 | 8 | [Le fettucce seguono le tasche. Da riprovare l’avvolgimento a sacco vuoto.](../prove/fogli/codex-zaini.jpg) |
| zaino | scuola | [zaini.js](../src/zaini.js) · [zaini-finiture.js](../src/zaini-finiture.js) | 8 | 9 | [Strisce chiare tese sulla tasca, senza grinze.](../prove/fogli/recupero-zaino-scuola.jpg) |
| sci-fermi | sci | [sci-fermi.js](../src/sci-fermi.js) | — | — | — |
| sci-fermi | tavola | [sci-fermi.js](../src/sci-fermi.js) | — | — | — |

## Rifugi, tavoli e bar

| Tipo | Modello | Fonte | Prima | Dopo | Verifica |
|---|---|---|---:|---:|---|
| rifugio | Kalcheralm | [rifugi-veri.js](../src/rifugi-veri.js) · [malghe-intagli.js](../src/malghe-intagli.js) | 8 | 9 | [Capriata aperta, portichetto con l'insegna e tenda bianca come nelle foto. Il dietro di tenda e capriata è stimato.](../prove/fogli/rifugi-dic-3-malghe-prima-dopo.jpg) |
| rifugio | Saxnerhütte | [rifugi-veri.js](../src/rifugi-veri.js) · [malghe-veranda.js](../src/malghe-veranda.js) | 8 | 9 | [Centro intonacato, ala e tetti color larice, frontone est scuro come nelle foto. Il piano alto resta poco profondo.](../prove/fogli/rifugi-dic-3-malghe-prima-dopo.jpg) |
| rifugio | Waldhütte | [rifugi-veri.js](../src/rifugi-veri.js) · [wald-testata.js](../src/wald-testata.js) · [malghe-intagli.js](../src/malghe-intagli.js) | 8 | 9 | [Via il pannello bianco inventato: testata ovest di tronchi con balcone. I particolari della testata sono stimati.](../prove/fogli/rifugi-dic-3-malghe-prima-dopo.jpg) |
| rifugio | Midls Kostn | [rifugi-veri.js](../src/rifugi-veri.js) · [malghe-portico.js](../src/malghe-portico.js) | 8 | 9 | [Rustico basso a sinistra e Blosegg color miele come nella foto. Il retro del rustico è stimato.](../prove/fogli/rifugi-dic-3-malghe-prima-dopo.jpg) |
| rifugio | Wasserfaller Alm | [rifugi-veri.js](../src/rifugi-veri.js) · [malghe-intagli.js](../src/malghe-intagli.js) | 8 | 9 | [Frontone miele, pub a dodici lati con vetri grandi, cappa a cappello e freccia del vento.](../prove/fogli/rifugi-dic-3-malghe-prima-dopo.jpg) |
| rifugio | Edelweisshütte | [rifugi-veri.js](../src/rifugi-veri.js) · [malghe-belvedere.js](../src/malghe-belvedere.js) · [insegna-edelweiss.js](../src/insegna-edelweiss.js) | 7 | 9 | [La targa sotto la trave ha staffe e stelle alpine separate dalle lettere. La fiancata resta stimata.](../prove/fogli/codex-insegne.jpg) |
| rifugio | Panorama-Hütte | [rifugi-veri.js](../src/rifugi-veri.js) · [panorama-passo.js](../src/panorama-passo.js) | 7 | 9 | [Era girata di un quarto e otto metri fuori posto. Ora frontone sul parcheggio, portico verso la statale e guardrail sul ciglio come dal satellite. Lato a tramontana stimato.](../prove/fogli/rifugi-dic-5-panorama-prima-dopo.jpg) |
| rifugio | Jaufenalm | [rifugi-veri.js](../src/rifugi-veri.js) | 9 | — | [Basamento in blocchi irregolari, balcone con ombra e tetto leggibile anche a distanza.](../prove/fogli/codex-rifugi-6.jpg) |
| rifugio | Enzianhütte | [rifugi-veri.js](../src/rifugi-veri.js) · [costa-enzian.js](../src/costa-enzian.js) · [malghe-intagli.js](../src/malghe-intagli.js) | 7 | 9 | [Era girata di un quarto e troppo larga. Ora casa, annesso di larice, balconi, lettere, ventaglio e bastione curvo seguono satellite e foto. Lato a levante e altezza del muro stimati.](../prove/fogli/rifugi-dic-4-enzian-prima-dopo.jpg) |
| rifugio | Bergrestaurant Rinneralm | [rifugi-veri.js](../src/rifugi-veri.js) · [rinneralm-facciata.js](../src/rinneralm-facciata.js) · [summit-insegna.js](../src/summit-insegna.js) · [segno-racines.js](../src/segno-racines.js) | 8 | 9 | [Portale bruno che sale a uno spigolo solo. Lo spessore della sala è stimato.](../prove/fogli/rifugi-dic-3-malghe-prima-dopo.jpg) |
| rifugio | Flecknerhütte | [rifugi-veri.js](../src/rifugi-veri.js) | 9 | 9 | [Lettere rosse, due righe e ombre delle persiane. Sotto il tetto il legno si legge bene.](../prove/fogli/codex-valle.jpg) |
| rifugio | Ratschingser Stub'n | [rifugi-veri.js](../src/rifugi-veri.js) | 8 | 8 | [Pianta e padiglione dalla veduta aerea del comprensorio, timpano miele su bianco. Il fianco est e il retro del padiglione sono stimati.](../prove/fogli/rifugi-dic-1-partenza-prima-dopo.jpg) |
| rifugio | Pizzeria zum Sepp | [rifugi-veri.js](../src/rifugi-veri.js) · [malghe-ospiti.js](../src/malghe-ospiti.js) | 8 | 9 | [Ala in intonaco e legno, camere e balconi riconoscibili. Mancano misure esatte degli arretramenti.](../prove/fogli/codex-sepp-wasser.jpg) |
| rifugio | Tenne Lodges | [rifugi-veri.js](../src/rifugi-veri.js) · [tenne-logge.js](../src/tenne-logge.js) | 8 | 9 | [Due file di frontoni come nella veduta aerea, ballatoi e cubo di vetro. Il corpo piano che li lega, il retro e la casetta a sinistra sono stimati.](../prove/fogli/rifugi-dic-2-paese-prima-dopo.jpg) |
| rifugio | capanna | [rifugi-veri.js](../src/rifugi-veri.js) | — | — | — |
| terrazza | Ratschingser Stub'n | [terrazza.js](../src/terrazza.js) | — | — | — |
| terrazza | Saxnerhütte | [terrazza.js](../src/terrazza.js) | — | — | — |
| terrazza | Kalcheralm | [terrazza.js](../src/terrazza.js) | — | — | — |
| chiosco | larice | [chiosco.js](../src/chiosco.js) | — | — | — |
| chiosco | baita | [chiosco.js](../src/chiosco.js) | — | — | — |
| chiosco | malga | [chiosco.js](../src/chiosco.js) | — | — | — |
| chiosco | stube | [chiosco.js](../src/chiosco.js) | — | — | — |
| chiosco | abete | [chiosco.js](../src/chiosco.js) | — | — | — |
| banco | spina | [chiosco.js](../src/chiosco.js) · [spina-chiosco.js](../src/spina-chiosco.js) | — | — | — |
| banco | caffe | [chiosco.js](../src/chiosco.js) | — | — | — |
| banco | cassa | [chiosco.js](../src/chiosco.js) | — | — | — |
| banco | pane | [chiosco.js](../src/chiosco.js) | — | — | — |
| banco | speck | [chiosco.js](../src/chiosco.js) | — | — | — |
| banco | salumi | [chiosco.js](../src/chiosco.js) | — | — | — |
| banco | fiori | [chiosco.js](../src/chiosco.js) | — | — | — |
| banco | botte | [chiosco.js](../src/chiosco.js) | — | — | — |
| servizio | bombardino | [cibi.js](../src/cibi.js) | — | — | — |
| servizio | grappa | [cibi.js](../src/cibi.js) | — | — | — |
| servizio | brule | [cibi.js](../src/cibi.js) | — | — | — |
| servizio | cioccolata | [cibi.js](../src/cibi.js) | — | — | — |
| servizio | te | [cibi.js](../src/cibi.js) | — | — | — |
| servizio | strudel | [cibi.js](../src/cibi.js) | — | — | — |
| servizio | canederli | [cibi.js](../src/cibi.js) | — | — | — |
| servizio | tagliere | [cibi.js](../src/cibi.js) | — | — | — |
| servizio | piatto | [cibi.js](../src/cibi.js) | — | — | — |
| servizio | ciotola | [cibi.js](../src/cibi.js) | — | — | — |
| servizio | asse | [cibi.js](../src/cibi.js) | — | — | — |
| servizio | boccone | [cibi.js](../src/cibi.js) | — | — | — |
| servizio | forchetta | [cibi.js](../src/cibi.js) | — | — | — |
| servizio | fetta | [cibi.js](../src/cibi.js) | — | — | — |
| servizio | stecca | [cibi.js](../src/cibi.js) | — | — | — |
| servizio | barretta | [cibi.js](../src/cibi.js) | — | — | — |
| servizio | panino | [cibi.js](../src/cibi.js) | — | — | — |
| oste | sughero | [oste.js](../src/oste.js) | — | — | — |
| oste | getto | [oste.js](../src/oste.js) | — | — | — |
| oste | coltello | [oste.js](../src/oste.js) | — | — | — |
| oste | speck | [oste.js](../src/oste.js) | — | — | — |
| consolle-festa | consolle | [consolle-festa.js](../src/consolle-festa.js) | 4 | 8 | [I piatti sono collegati al mixer con due cavi appoggiati e spinotti distinti. Restano da verificare il costo delle prese da vicino sulle GPU reali e i collegamenti ai diffusori.](../prove/fogli/giro26-consolle.jpg) |
| consolle-festa | bancoMixer | [consolle-festa.js](../src/consolle-festa.js) | 3 | 8 | [Quattro canali sotto le mani. Il livello delle spie segue il battito.](../prove/fogli/codex-palco-festa.jpg) |
| consolle-festa | piatto | [consolle-festa.js](../src/consolle-festa.js) | 4 | 8 | [Giradischi con solchi e contrappeso. Il disco ruota quando il DJ mette la musica.](../prove/fogli/codex-palco-festa.jpg) |
| consolle-festa | diffusore | [consolle-festa.js](../src/consolle-festa.js) | 4 | 8 | [Membrane profilate, griglia, maniglie, prese posteriori e piedini. Resta da controllare la risposta in controluce.](../prove/fogli/codex-palco-festa.jpg) |
| terrazza | chitarraSci | [terrazza.js](../src/terrazza.js) | — | — | — |
| terrazza | rastrelliera | [terrazza.js](../src/terrazza.js) | — | — | — |
| terrazza | pavimento | [pedana-festa.js](../src/pedana-festa.js) | — | — | — |
| pedana-festa | asse | [pedana-festa.js](../src/pedana-festa.js) | — | — | — |
| pedana-festa | bullone | [pedana-festa.js](../src/pedana-festa.js) | — | — | — |
| pedana-festa | staffa | [pedana-festa.js](../src/pedana-festa.js) | — | — | — |
| pedana-festa | chiodo | [pedana-festa.js](../src/pedana-festa.js) | — | — | — |
| pedana-festa | ritiro | [pedana-festa.js](../src/pedana-festa.js) | — | — | — |
| pedana-festa | neve | [pedana-festa.js](../src/pedana-festa.js) | — | — | — |
| pedana-festa | fiancata | [pedana-festa.js](../src/pedana-festa.js) | — | — | — |
| terrazza | banco | [banco-apres.js](../src/banco-apres.js) | — | — | — |
| terrazza | bottiglia | [banco-apres.js](../src/banco-apres.js) | — | — | — |
| terrazza | braciere | [braciere.js](../src/braciere.js) | — | — | — |
| terrazza | tinozza | [tinozza.js](../src/tinozza.js) | — | — | — |
| banco-apres | neve | [banco-apres.js](../src/banco-apres.js) | — | — | — |
| banco-apres | etichetta | [banco-apres.js](../src/banco-apres.js) | — | — | — |
| banco-apres | mensola | [banco-apres.js](../src/banco-apres.js) | — | — | — |
| banco-apres | piano | [banco-apres.js](../src/banco-apres.js) | — | — | — |
| spina-doppia | spinaDoppia | [spina-doppia.js](../src/spina-doppia.js) | — | — | — |
| spina-doppia | ferramenta | [spina-doppia.js](../src/spina-doppia.js) | — | — | — |
| braciere | catino | [braciere.js](../src/braciere.js) | — | — | — |
| braciere | supporto | [braciere.js](../src/braciere.js) | — | — | — |
| braciere | carboni | [braciere.js](../src/braciere.js) | — | — | — |
| braciere | ceppo | [braciere.js](../src/braciere.js) | — | — | — |
| tinozza | botte | [tinozza.js](../src/tinozza.js) | — | — | — |
| tinozza | gradini | [tinozza.js](../src/tinozza.js) | — | — | — |
| tinozza | stufa | [tinozza.js](../src/tinozza.js) | — | — | — |
| terrazza | pelle | [pelli-panca.js](../src/pelli-panca.js) | — | — | — |
| terrazza | sdraio | [sdraio.js](../src/sdraio.js) | — | — | — |
| sdraio | telaio | [sdraio.js](../src/sdraio.js) | — | — | — |
| sdraio | telo | [sdraio.js](../src/sdraio.js) | — | — | — |
| regia-piatti | regiaPiatti | [regia-piatti.js](../src/regia-piatti.js) | — | — | — |
| edile | cornice | [edile.js](../src/edile.js) | — | — | — |
| edile | ghiaccioli | [edile.js](../src/edile.js) | — | — | — |
| edile | coltre | [edile.js](../src/edile.js) | — | — | — |
| edile | nevaio | [edile.js](../src/edile.js) | — | — | — |
| edile | tetto | [edile.js](../src/edile.js) | — | — | — |
| edile | tettoia | [edile.js](../src/edile.js) | — | — | — |
| edile | camino | [edile.js](../src/edile.js) | — | — | — |
| edile | balcone | [edile.js](../src/edile.js) | — | — | — |
| edile | parapetto | [edile.js](../src/edile.js) | — | — | — |
| edile | terrazza | [edile.js](../src/edile.js) | — | — | — |
| edile | tavolo | [edile.js](../src/edile.js) · [pieghevoli.js](../src/pieghevoli.js) | — | — | — |
| edile | ombrellone | [edile.js](../src/edile.js) | — | — | — |
| edile | sciPiantati | [edile.js](../src/edile.js) | — | — | — |
| edile | rastrelliera | [edile.js](../src/edile.js) | — | — | — |
| edile | bandiera | [edile.js](../src/edile.js) | — | — | — |
| edile | legnaia | [edile.js](../src/edile.js) | — | — | — |
| edile | alberello | [edile.js](../src/edile.js) | — | — | — |
| edile | lavagna | [edile.js](../src/edile.js) | — | — | — |
| edile | slitta | [edile.js](../src/edile.js) · [slitta-legno.js](../src/slitta-legno.js) · [rifugi-veri.js](../src/rifugi-veri.js) | 5 | 8 | [Pattini curvi, corde e appoggio su neve e tavolato.](../prove/fogli/codex-slitte.jpg) |
| edile | fungo | [edile.js](../src/edile.js) | — | — | — |
| edile | pelle | [edile.js](../src/edile.js) | — | — | — |
| edile | panca | [edile.js](../src/edile.js) | — | — | — |
| edile | piatto | [edile.js](../src/edile.js) | — | — | — |
| edile | boccale | [edile.js](../src/edile.js) | — | — | — |
| edile | pancone | [edile.js](../src/edile.js) | — | — | — |
| edile | cavalletto | [edile.js](../src/edile.js) | — | — | — |
| edile | portacarte | [edile.js](../src/edile.js) | — | — | — |
| palco | palco | [palco.js](../src/palco.js) | — | — | — |
| lanterne | lanterna | [lanterne.js](../src/lanterne.js) | — | — | — |

## Paese e architettura

| Tipo | Modello | Fonte | Prima | Dopo | Verifica |
|---|---|---|---:|---:|---|
| chiesa | chiesa | [chiesa.js](../src/chiesa.js) | — | — | — |
| biglietteria | biglietteria | [biglietteria.js](../src/biglietteria.js) | — | — | — |
| facciate | cornicione | [facciate.js](../src/facciate.js) | — | — | — |
| facciate | cantonali | [facciate.js](../src/facciate.js) | — | — | — |
| facciate | marcapiano | [facciate.js](../src/facciate.js) | — | — | — |
| facciate | meridiana | [facciate.js](../src/facciate.js) | — | — | — |
| facciate | ingresso | [facciate.js](../src/facciate.js) | — | — | — |
| facciate | contatore | [facciate.js](../src/facciate.js) | — | — | — |
| facciate | parabola | [facciate.js](../src/facciate.js) | — | — | — |
| facciate | zoccolatura | [facciate.js](../src/facciate.js) | — | — | — |
| strade | carreggiata | [strade.js](../src/strade.js) | — | — | — |
| paese | parcheggio | [paese.js](../src/paese.js) | — | — | — |
| impronta | casa (-1220.9, -454.2) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (-1216.7, -435.8) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (-1212.7, -422.3) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (-1220.3, -419.3) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (-1224.6, -428.6) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (-1224.3, -436.8) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stallaRossa (1303.6, 246.2) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (1340.1, 272) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | casa (473.9, 564.2) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | chalet (503.1, 584.3) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | maso (21.9, 1001.7) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (-612.7, 758.3) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (-590, 735.1) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | solare (-1465.9, 1441.2) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | solare (-1460.6, 1427.4) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | casa (320.4, 1934.1) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (-186.3, 1540.3) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | giallo (583.8, 1625.6) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (504.5, 1862.2) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | chalet (-466.5, 1743.2) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | Leitnerhof (680, -1471.9) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | Berghotel (371.3, -1455.6) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | Unterdorf 21 (861.7, -1548.3) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | Unterdorf 29 (755.6, -1504.3) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | Unterdorf 16 (799.3, -1487.8) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | la casa accanto alla chiesa (469.9, -1415.6) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | chalet (-140.7, -971.3) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (-560.6, -1496.8) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | Unterdorf 15 (813.6, -1517.4) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | Hotel Schölzhorn (494.8, -1440.3) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | giallo (376.4, -1491.4) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | chalet (393.9, -1509.8) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | Unterdorf 19 (843.4, -1527.2) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | casa (-467.7, -1487.9) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | giallo (1189.6, -1694.6) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | chalet (164, -1589.4) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | maso (116.6, -1569.9) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (690.9, -1486.9) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (586.5, -1083.7) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | rosa (431.4, -1398.7) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | chalet (-152, -916.4) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | chalet (-467.6, -1453.9) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | chalet (-113.7, -586.6) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | Unterdorf 5 (806.5, -1447.1) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | maso (-38.6, -1504.8) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (-567.1, -1480.8) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | albergo (-164.4, -890.5) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | Berghotel, la casa dietro (351.5, -1471.5) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | maso (-141.1, -1458.2) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | maso (-489.3, -1471.2) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | garage (1169.2, -1673) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | Unterdorf 20 (827, -1542.5) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | maso (138.7, -1595.1) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | maso (-329.7, -1489.7) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | maso (341.4, -1498.7) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | chalet (-167.8, -1454.1) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (155.8, -1214.4) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | chalet (-133.5, -947.7) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | giallo (753.2, -1153.6) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (-147, -1440.5) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | casa (505.4, -1472.3) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | il maso dei Leitner (725.6, -1428.9) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | casa (532.6, -1488.5) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | casa (120.4, -1403.7) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | Unterdorf 9 (818.5, -1476) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | Unterdorf 14 (813.5, -1493.1) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | maso (-581.3, -1498.2) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (528.1, -1237.4) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | maso (-535.9, -1482.3) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | Unterdorf 18 (776.6, -1483.6) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | maso (166.9, -1625.6) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | Unterdorf 10 (787.3, -1460.8) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (-128.8, -1443) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | Hotel Alpenspitz (-275.8, -1481.9) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | Hotel Seeber (298.8, -1434.3) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | Pension Brunner (796.4, -1534.8) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | Pension Eisendle (786.2, -1507.8) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | chalet (570.5, -1263.8) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | albergo (-595.1, -1540.2) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | Berghotel, l'ingresso (415.8, -1436.9) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | Sporthotel Ratschings (377.2, -1367.1) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | Zirmaiderhof (772.9, -1528.7) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | Unterdorf 8 (842.2, -1461.2) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | Hotel Rosenheim (848.7, -1485.7) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | maso (1006.2, -1286) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | chalet (1064, -1289.4) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | casa (-104.9, -1454.9) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (-502.3, -1454.6) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | Via Colle 33, la schiera (-219.8, -1464.3) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | giallo (-197.3, -1497.4) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (-520.3, -1505.9) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | chalet (-185.8, -1460.7) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (-124.8, -1466.3) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | casa (-170.7, -1508.9) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | casa (378.2, -1542) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | albergo (7, -1263) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (27.8, -1269.6) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | albergo (345.8, -1295.8) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (-76.4, -1243.1) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | maso (141.7, -1247.8) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (149.5, -1233.9) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (421.9, -1520.7) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | maso (-54.3, -1248.5) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | il fienile lungo (755.6, -1424.2) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | casa (918.4, -1510.2) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (-191.4, -1301.4) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | la rimessa di Unterdorf 15 (816.8, -1508.7) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (356.1, -1515.7) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | casa (399.8, -1460.5) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (953.3, -1518.5) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (591.8, -1270.7) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (362.5, 485.6) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | maso (125.5, -1615.1) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | casa (139, -1576.1) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (-326.4, -1515.9) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (-886.5, 1451.9) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | giallo (-1541.1, 1369.7) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stallaRossa (659, 1808.6) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (-1363.8, 1891.6) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (-1224.6, 1827.3) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (-1008.1, 1749.7) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | giallo (-1016.2, 1754.8) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | Via Colle 8 (465.3, -1470.6) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | giallo (-1284.7, -1803.6) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | albergo (-959.9, -1542.3) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | casa (-1264, -1738) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | casa (-1177.8, -1628.5) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | albergo (-963.9, -1584.3) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | chalet (-932.5, -1537.4) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | albergo (-1285.2, -1781.2) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (-1324, -1797.8) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | albergo (-1304.3, -1811.2) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (-1413.1, 1735.7) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | casa (-1476.6, 1648.2) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (-61.2, -1232) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (-490, -1451.9) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (-810.7, -1615.5) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (-1350.8, -1810.4) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (-237.6, -1430.4) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (-995.5, -1541.9) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (-615.1, -1365.3) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (-610.2, -1352.7) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | Haus der Vereine (445.4, -1460.9) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | Via Gande, la schiera (-225.3, -1492.1) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | casa (186.3, -1606.4) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | Vigili del fuoco (893.6, -1355.2) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | maso (1042, -1285) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | garage (896.8, -1343.4) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (-102.8, -915.1) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | giallo (752, 154.8) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | casa (664.5, 244.1) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (615.2, 321.5) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (630.7, 366) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | chalet (-1142, -1035.1) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (-110.4, -1688.5) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | l'aparthotel dell'Alpenspitz (-272.3, -1436) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | l'aparthotel dell'Alpenspitz, a monte (-300, -1442.7) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (-350, -1500.9) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | Sporthotel, il padiglione (328, -1382.2) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | albergo (312.1, -1460) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | casa (126.6, -1583.9) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (104.6, -1564.5) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | casa (851.9, -1462.2) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | casa (862, -1468.8) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | il fienile di Unterdorf 12 (790.3, -1480.5) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | chalet (-90, -1170) | [case-vere.js](../src/case-vere.js) | — | — | — |
| impronta | stalla (-127, -1158) | [case-vere.js](../src/case-vere.js) | — | — | — |

## Cabine, seggiole e meccanica

| Tipo | Modello | Fonte | Prima | Dopo | Verifica |
|---|---|---|---:|---:|---|
| cancelli-nastro | cancelliNastro | [cancelli-nastro.js](../src/cancelli-nastro.js) | — | — | — |
| vano-scale | anello | [vano-scale.js](../src/vano-scale.js) | — | — | — |
| vano-scale | maniglia | [vano-scale.js](../src/vano-scale.js) | — | — | — |
| vano-scale | fianco | [vano-scale.js](../src/vano-scale.js) | — | — | — |
| vano-scale | pettine | [vano-scale.js](../src/vano-scale.js) | — | — | — |
| vano-scale | vanoScale | [vano-scale.js](../src/vano-scale.js) | — | — | — |
| stazione valle | Racines-Giovo | [stazioni.js](../src/stazioni.js) · [ponte-valle.js](../src/ponte-valle.js) · [biglietteria.js](../src/biglietteria.js) | 9 | 9 | [Massi del torrente tondi, granulosi e bagnati al piede, con la neve che sporge. Ponte libero, uffici e noleggio dietro i vetri.](../prove/fogli/impianti-vicino-1.jpg) |
| stazione monte | Racines-Giovo | [stazioni.js](../src/stazioni.js) · [segno-racines.js](../src/segno-racines.js) | 8 | 9 | [Salone col pavimento di cemento e cabine vere da vicino, appese a morsa e carrello. Oltre otto metri tornano sagome.](../prove/fogli/impianti-vicino-3.jpg) |
| cabinovia | Racines-Giovo · 8 posti | [veicoli.js](../src/veicoli.js) | — | — | — |
| stazione valle | Wasserfalleralm | [stazioni.js](../src/stazioni.js) | 8 | 9 | [Locale tecnico con grondaia, ghiaccioli, quadro elettrico e finestra. Fughe e rivetti sul guscio.](../prove/fogli/impianti-vicino-2.jpg) |
| stazione monte | Wasserfalleralm | [stazioni.js](../src/stazioni.js) | 8 | 9 | [Il locale di servizio ha porta, zoccolo, pluviale e quadro. Prima era una scatola bianca.](../prove/fogli/impianti-vicino-2.jpg) |
| seggiovia | Wasserfalleralm · 4 posti | [veicoli.js](../src/veicoli.js) | — | — | — |
| stazione valle | Saxner | [stazioni.js](../src/stazioni.js) | 9 | 9 | [Rimessa in lamiera grecata con vetri veri e officina dentro.](../prove/fogli/impianti-vicino-2.jpg) |
| stazione monte | Saxner | [stazioni.js](../src/stazioni.js) | 8 | — | [Le seggiole passano in modo leggibile davanti all’edificio. Il bordo della banchina si confonde con la neve.](../prove/fogli/codex-impianto-2.jpg) |
| seggiovia | Saxner · 6 posti | [veicoli.js](../src/veicoli.js) | — | — | — |
| stazione valle | Malga Calice | [stazioni.js](../src/stazioni.js) · [facciate-impianti.js](../src/facciate-impianti.js) | 8 | 9 | [Garitta arredata con porta a telaio, varchi incassati, spigoli che prendono luce.](../prove/fogli/impianti-gioco.jpg) |
| stazione monte | Malga Calice | [stazioni.js](../src/stazioni.js) | 8 | 9 | [Guscio scuro a pannelli con guarnizioni, rivetti e sportelli al posto della riga bianca spezzata.](../prove/fogli/impianti-vicino-1.jpg) |
| seggiovia | Malga Calice · 4 posti | [veicoli.js](../src/veicoli.js) | — | — | — |
| stazione valle | Rinneralm | [stazioni.js](../src/stazioni.js) · [facciate-impianti.js](../src/facciate-impianti.js) | 8 | 9 | [Pannelli staccati con le viti, sala comandi con banco, schermi e armadio.](../prove/fogli/impianti-seggiovie.jpg) |
| stazione monte | Rinneralm | [stazioni.js](../src/stazioni.js) · [garitta-rinneralm.js](../src/garitta-rinneralm.js) | 8 | 8 | [Collari sul pluviale, viti a taglio e griglia a lamelle. La posizione della griglia è stimata. Restano da verificare riflessi e contatto con la pensilina in stazione.](../prove/fogli/giro26-garitta.jpg) |
| seggiovia | Rinneralm · 6 posti | [veicoli.js](../src/veicoli.js) | — | — | — |
| stazione valle | Enzian | [stazioni.js](../src/stazioni.js) · [facciate-impianti.js](../src/facciate-impianti.js) | 9 | 9 | [Rimessa grecata col pavimento di cemento. Calcestruzzo con bolle piccole e vena delle tavole.](../prove/fogli/impianti-vicino-2.jpg) |
| stazione monte | Enzian | [stazioni.js](../src/stazioni.js) | 8 | — | [La copertura scura si stacca bene dal panorama. La garitta ripete il modello del Rinneralm.](../prove/fogli/codex-impianto-5.jpg) |
| seggiovia | Enzian · 8 posti | [veicoli.js](../src/veicoli.js) | — | — | — |
| stazione valle | Blosegg | [stazioni.js](../src/stazioni.js) | 8 | — | [Seggiola e nastro sono proporzionati. Da lontano i rami nascondono la struttura, verificare dall’altro lato.](../prove/fogli/codex-impianto-6.jpg) |
| stazione monte | Blosegg | [stazioni.js](../src/stazioni.js) | 8 | 9 | [Portale a doppio T imbullonato, bilancieri, cisterna coi fondi bombati.](../prove/fogli/impianti-vicino-2.jpg) |
| seggiovia | Blosegg · 2 posti | [veicoli.js](../src/veicoli.js) | — | — | — |
| annesso | Enzian | [stazioni.js](../src/stazioni.js) | — | — | — |
| annesso | Malga Calice | [stazioni.js](../src/stazioni.js) | — | — | — |
| annesso | Racines-Giovo | [stazioni.js](../src/stazioni.js) | — | — | — |
| annesso | Rinneralm | [stazioni.js](../src/stazioni.js) | — | — | — |
| annesso | Saxner | [stazioni.js](../src/stazioni.js) | — | — | — |
| veicoli | morsa | [veicoli.js](../src/veicoli.js) | — | — | — |
| veicoli | morsaFissa | [veicoli.js](../src/veicoli.js) | — | — | — |
| veicoli | barra | [veicoli.js](../src/veicoli.js) | — | — | — |
| veicoli | cupola | [veicoli.js](../src/veicoli.js) | — | — | — |
| veicoli | ante | [veicoli.js](../src/veicoli.js) | — | — | — |
| impianti | stazioni dall'alto | [stazioni.js](../src/stazioni.js) | 5 | 8 | [Gusci, depositi e garitte con forma e posto veri. Il deposito del Calice sta 5 metri più a nord per non chiudere una pista.](../prove/fogli/impianti-satellite.jpg) |
| impianti | mucchi sotto le gronde | [caduta-tetti.js](../src/caduta-tetti.js) | 0 | 9 | [Uno per ogni lastra scivolata, con zolle e blocchi. Non fermano chi ci passa; vicino ai passaggi sono più lisci.](../prove/fogli/mucchi-gronda.jpg) |
| impianti | neve sui tetti | [neve-tetti.js](../src/neve-tetti.js) | 5 | 9 | [Lastre di spessore diverso, bordi rotti a gradini, crepe, pezzi fermi in gronda, scandole vere sotto. A luce radente le onde del vento si vedono ancora un po' troppo.](../prove/fogli/tetti-neve.jpg) |
| impianti | pilone | [impianti.js](../src/impianti.js) | — | — | — |
| impianti | testaGiu | [impianti.js](../src/impianti.js) | — | — | — |
| impianti | testa | [impianti.js](../src/impianti.js) | — | — | — |
| impianti | materasso | [impianti.js](../src/impianti.js) | — | — | — |
| funi | fune | [funi.js](../src/funi.js) | — | — | — |
| meccanica | puleggia | [meccanica.js](../src/meccanica.js) · [cerchi-stazione.js](../src/cerchi-stazione.js) · [cinghie.js](../src/cinghie.js) · [freni-puleggia.js](../src/freni-puleggia.js) | 6 | 8 | [Testa dei bulloni, rondelle e smalto separato dal metallo. Le rondelle sono ancora a filo e il bordo si distingue a tratti.](../prove/fogli/giro26-giranti.jpg) |
| meccanica | armadio | [meccanica.js](../src/meccanica.js) · [cerchi-stazione.js](../src/cerchi-stazione.js) · [cinghie.js](../src/cinghie.js) · [freni-puleggia.js](../src/freni-puleggia.js) | — | — | — |
| meccanica | salaMacchine | [meccanica.js](../src/meccanica.js) · [cerchi-stazione.js](../src/cerchi-stazione.js) · [cinghie.js](../src/cinghie.js) · [freni-puleggia.js](../src/freni-puleggia.js) | — | — | — |
| meccanica | rotaia | [meccanica.js](../src/meccanica.js) · [cerchi-stazione.js](../src/cerchi-stazione.js) · [cinghie.js](../src/cinghie.js) · [freni-puleggia.js](../src/freni-puleggia.js) | — | — | — |
| meccanica | rulli | [meccanica.js](../src/meccanica.js) · [cerchi-stazione.js](../src/cerchi-stazione.js) · [cinghie.js](../src/cinghie.js) · [freni-puleggia.js](../src/freni-puleggia.js) | 6 | 8 | [Dado esagonale, tenuta e tacca sul disco rotante. Da controllare la leggibilità dei segni oltre i sette metri.](../prove/fogli/giro26-giranti.jpg) |
| meccanica | motoreABasso | [meccanica.js](../src/meccanica.js) · [cerchi-stazione.js](../src/cerchi-stazione.js) · [cinghie.js](../src/cinghie.js) · [freni-puleggia.js](../src/freni-puleggia.js) | — | — | — |

## Pista, gare e parco

| Tipo | Modello | Fonte | Prima | Dopo | Verifica |
|---|---|---|---:|---:|---|
| avviso | incrocio | [cartelli.js](../src/cartelli.js) · [protezioni-cartelli.js](../src/protezioni-cartelli.js) | 6 | 8 | [Imbottitura gialla con fibbie e calotta di neve sul montante.](../prove/fogli/codex-avviso.jpg) |
| avviso | rallentare | [cartelli.js](../src/cartelli.js) · [protezioni-cartelli.js](../src/protezioni-cartelli.js) | — | — | — |
| avviso | neve | [cartelli.js](../src/cartelli.js) · [protezioni-cartelli.js](../src/protezioni-cartelli.js) | — | — | — |
| avviso | pericolo | [cartelli.js](../src/cartelli.js) · [protezioni-cartelli.js](../src/protezioni-cartelli.js) | — | — | — |
| avviso | fine | [cartelli.js](../src/cartelli.js) · [protezioni-cartelli.js](../src/protezioni-cartelli.js) | — | — | — |
| avviso | battipista | [cartelli.js](../src/cartelli.js) · [protezioni-cartelli.js](../src/protezioni-cartelli.js) | — | — | — |
| cartelli | bollo | [cartelli.js](../src/cartelli.js) · [protezioni-cartelli.js](../src/protezioni-cartelli.js) | 6 | 8 | [Cinghie e sovrapposizione della tela visibili da entrambi i lati.](../prove/fogli/codex-palo-pista.jpg) |
| cartelli | cartellone | [cartelli.js](../src/cartelli.js) · [protezioni-cartelli.js](../src/protezioni-cartelli.js) | 6 | 8 | [Due protezioni sagomate con pieghe alle fibbie e neve chiusa sui tubi.](../prove/fogli/codex-protezione.jpg) |
| cartelli | paloBivio | [cartelli.js](../src/cartelli.js) | — | — | — |
| cartelli | insegna | [cartelli.js](../src/cartelli.js) | — | — | — |
| cartelli | striscione | [cartelli.js](../src/cartelli.js) | — | — | — |
| arredo | rete | [arredo.js](../src/arredo.js) | — | — | — |
| arredo | corda | [arredo.js](../src/arredo.js) | — | — | — |
| arredo | pontiNeve | [arredo.js](../src/arredo.js) | — | — | — |
| arredo | palo | [arredo.js](../src/arredo.js) | — | — | — |
| arredo | portale | [arredo.js](../src/arredo.js) | — | — | — |
| arredo | tornelli | [arredo.js](../src/arredo.js) | — | — | — |
| arredo | cartelliPiloni | [arredo.js](../src/arredo.js) | — | — | — |
| archi | arcoGonfiabile | [archi.js](../src/archi.js) | — | — | — |
| archi | traliccio | [archi.js](../src/archi.js) | — | — | — |
| archi | bandiera | [archi.js](../src/archi.js) | — | — | — |
| archi | fiamma | [archi.js](../src/archi.js) | — | — | — |
| archi | bandierine | [archi.js](../src/archi.js) | — | — | — |
| archi | cancelletto | [archi.js](../src/archi.js) · [cronometro-gara.js](../src/cronometro-gara.js) | 6 | 8 | [Supporti dell’asse, guarnizioni e spie visibili.](../prove/fogli/codex-cronometro.jpg) |
| archi | bacchetta | [archi.js](../src/archi.js) · [cronometro-gara.js](../src/cronometro-gara.js) | 6 | 8 | [Guaina e raccordo sul perno della partenza.](../prove/fogli/codex-cronometro.jpg) |
| archi | fotocellula | [archi.js](../src/archi.js) · [cronometro-gara.js](../src/cronometro-gara.js) | 5 | 8 | [Obiettivo incassato e testa orientabile. Piedi allineati e serraggi sulle tre gambe.](../prove/fogli/codex-cronometro.jpg) |
| archi | capanno | [archi.js](../src/archi.js) | — | — | — |
| archi | materassi | [archi.js](../src/archi.js) | — | — | — |
| archi | transenne | [archi.js](../src/archi.js) | — | — | — |
| archi | pannelloGara | [archi.js](../src/archi.js) | — | — | — |
| archi | podio | [archi.js](../src/archi.js) · [podio-gara.js](../src/podio-gara.js) | 6 | 8 | [Rinforzi angolari, tiranti e fissaggi dello sfondo.](../prove/fogli/codex-podio.jpg) |
| archi | tabellone | [archi.js](../src/archi.js) | — | — | — |
| porte-gara | porta | [porte-gara.js](../src/porte-gara.js) | 7 | 8 | [Rinforzi cuciti agli angoli, molla e cuffia sullo snodo.](../prove/fogli/codex-porta-gara.jpg) |
| parco-neve | astina | [parco-neve.js](../src/parco-neve.js) | — | — | — |
| parco-neve | trampolino | [parco-neve.js](../src/parco-neve.js) | — | — | — |
| parco-neve | boxParco | [parco-neve.js](../src/parco-neve.js) · [guide-parco.js](../src/guide-parco.js) | 6 | 8 | [Giunto stretto, sedi incassate e guide di bordo.](../prove/fogli/codex-parco.jpg) |
| parco-neve | portaParco | [parco-neve.js](../src/parco-neve.js) | — | — | — |
| monete | moneta | [monete.js](../src/monete.js) | 9 | — | [Smalto scuro, bordo zigrinato, lettere attorno al rilievo e riflessi distinti sullo spessore.](../prove/fogli/codex-prima-pista.jpg) |
| premi | stella | [premi.js](../src/premi.js) | 8 | 9 | [Le incisioni dorate si distinguono dalla faccia ghiacciata senza macchie nere.](../prove/fogli/codex-stella.jpg) |
| premi | pupazzo | [premi.js](../src/premi.js) | — | — | — |
| pedane | pedana | [pedane.js](../src/pedane.js) | 9 | 9 | [Restano le frecce sotto il ghiaccio, puliti i bordi in ombra.](../prove/fogli/codex-pista.jpg) |
| cubi | cubo | [cubi.js](../src/cubi.js) · [ghiaccio.js](../src/ghiaccio.js) · [colata.js](../src/colata.js) | 8 | 8 | [Bordo della neve raccordato alle colate, irregolarità e riflessi sul ghiaccio.](../prove/fogli/codex-ghiaccio.jpg) |
| ghiaccio | ghiaccio | [ghiaccio.js](../src/ghiaccio.js) | — | — | — |
| ghiaccio | scheggia | [ghiaccio.js](../src/ghiaccio.js) | — | — | — |
| ghiaccio | pacco | [ghiaccio.js](../src/ghiaccio.js) | — | — | — |
| contenuto | palla | [cubi.js](../src/cubi.js) | — | — | — |
| contenuto | pallone | [cubi.js](../src/cubi.js) | — | — | — |
| contenuto | tazza | [cubi.js](../src/cubi.js) | — | — | — |
| contenuto | yeti | [cubi.js](../src/cubi.js) | — | — | — |
| macchine | ventola | [macchine.js](../src/macchine.js) · [cannoni.js](../src/cannoni.js) · [cannone-guida.js](../src/cannone-guida.js) | — | — | — |
| macchine | lancia | [macchine.js](../src/macchine.js) · [cannoni.js](../src/cannoni.js) · [cannone-guida.js](../src/cannone-guida.js) | — | — | — |
| macchine | gattoNevi | [macchine.js](../src/macchine.js) | — | — | — |
| macchine | motoslitta | [macchine.js](../src/macchine.js) | — | — | — |
| macchine | akja | [macchine.js](../src/macchine.js) · [slitte-pista.js](../src/slitte-pista.js) · [soccorsi-pista.js](../src/soccorsi-pista.js) | 6 | 8 | [Cinghie, chiusure e giunti dei timoni.](../prove/fogli/codex-akja.jpg) |
| macchine | slittino | [macchine.js](../src/macchine.js) · [slitte-pista.js](../src/slitte-pista.js) | 5 | 8 | [Pattini e telai collegati, presa della fune.](../prove/fogli/codex-slittino.jpg) |
| macchine | sci | [macchine.js](../src/macchine.js) | — | — | — |
| macchine | rastrelliera | [macchine.js](../src/macchine.js) | — | — | — |
| macchine | cestino | [macchine.js](../src/macchine.js) · [arredo-piazzole.js](../src/arredo-piazzole.js) | 6 | 8 | [Cerniera del coperchio, bordo interno del sacco e bulloni sui sostegni.](../prove/fogli/codex-cestino.jpg) |
| macchine | panchina | [macchine.js](../src/macchine.js) · [arredo-piazzole.js](../src/arredo-piazzole.js) | 6 | 8 | [Pattini, viti e gambe seguono pendenza e terreno.](../prove/fogli/codex-panchina.jpg) |
| macchine | webcam | [macchine.js](../src/macchine.js) | — | — | — |

## Mezzi e azione

| Tipo | Modello | Fonte | Prima | Dopo | Verifica |
|---|---|---|---:|---:|---|
| auto | compatta | [macchine.json](../public/auto/macchine.json) · [macchine.bin](../public/auto/macchine.bin) | — | — | — |
| auto | due-volumi | [macchine.json](../public/auto/macchine.json) · [macchine.bin](../public/auto/macchine.bin) | — | — | — |
| auto | berlina | [macchine.json](../public/auto/macchine.json) · [macchine.bin](../public/auto/macchine.bin) | — | — | — |
| auto | familiare | [macchine.json](../public/auto/macchine.json) · [macchine.bin](../public/auto/macchine.bin) | — | — | — |
| auto | suv | [macchine.json](../public/auto/macchine.json) · [macchine.bin](../public/auto/macchine.bin) | — | — | — |
| auto | furgoncino | [macchine.json](../public/auto/macchine.json) · [macchine.bin](../public/auto/macchine.bin) | — | — | — |
| auto | pickup | [macchine.json](../public/auto/macchine.json) · [macchine.bin](../public/auto/macchine.bin) | — | — | — |
| auto | fuoristrada | [macchine.json](../public/auto/macchine.json) · [macchine.bin](../public/auto/macchine.bin) | — | — | — |
| armi | biathlon | [biathlon.bin](../public/armi/biathlon.bin) · [biathlon.json](../public/armi/biathlon.json) | — | — | — |
| armi | caccia | [caccia.bin](../public/armi/caccia.bin) · [caccia.json](../public/armi/caccia.json) | — | — | — |
| armi | doppietta | [doppietta.bin](../public/armi/doppietta.bin) · [doppietta.json](../public/armi/doppietta.json) | — | — | — |
| armi | neve | [neve.bin](../public/armi/neve.bin) · [neve.json](../public/armi/neve.json) | — | — | — |
| armi | pistola | [pistola.bin](../public/armi/pistola.bin) · [pistola.json](../public/armi/pistola.json) | — | — | — |
| mezzi | elicottero | [elicottero.bin](../public/mezzi/elicottero.bin) · [ricerca-elicottero.js](../src/ricerca-elicottero.js) · [elicottero.json](../public/mezzi/elicottero.json) | 6 | 8 | [Luce di ricerca orientabile e rotore di coda allineato al mozzo. Verificare di notte.](../prove/fogli/codex-veicoli.jpg) |
| mezzi | elicottero_lontano | [elicottero_lontano.bin](../public/mezzi/elicottero_lontano.bin) · [elicottero_lontano.json](../public/mezzi/elicottero_lontano.json) | — | — | — |
| mezzi | motoslitta | [motoslitta.bin](../public/mezzi/motoslitta.bin) · [meccanica-motoslitta.js](../src/meccanica-motoslitta.js) · [snodi-mezzi.js](../src/snodi-mezzi.js) · [motoslitta.json](../public/mezzi/motoslitta.json) | 5 | 8 | [Pattini e rinvii seguono le sospensioni. Da verificare la neve che resta nelle maglie.](../prove/fogli/codex-meccanica.jpg) |
| mezzi | motoslitta_lontano | [motoslitta_lontano.bin](../public/mezzi/motoslitta_lontano.bin) · [motoslitta_lontano.json](../public/mezzi/motoslitta_lontano.json) | — | — | — |
| mezzi | rotore | [rotore.bin](../public/mezzi/rotore.bin) · [rotore.json](../public/mezzi/rotore.json) | — | — | — |
| mezzi | rotore_lontano | [rotore_lontano.bin](../public/mezzi/rotore_lontano.bin) · [rotore_lontano.json](../public/mezzi/rotore_lontano.json) | — | — | — |
| mezzi | rotorino | [rotorino.bin](../public/mezzi/rotorino.bin) · [rotorino.json](../public/mezzi/rotorino.json) | — | — | — |
| mezzi | rotorino_lontano | [rotorino_lontano.bin](../public/mezzi/rotorino_lontano.bin) · [rotorino_lontano.json](../public/mezzi/rotorino_lontano.json) | — | — | — |
| lancio | granata | [armi-fatte.js](../src/armi-fatte.js) | — | — | — |
| lancio | granataNeve | [armi-fatte.js](../src/armi-fatte.js) | — | — | — |
| lancio | botti | [armi-fatte.js](../src/armi-fatte.js) | — | — | — |
| armi-modelli | bossolo | [armi-modelli.js](../src/armi-modelli.js) | — | — | — |
| armi-modelli | vampa | [armi-modelli.js](../src/armi-modelli.js) | — | — | — |

## Natura, animali e incontri

| Tipo | Modello | Fonte | Prima | Dopo | Verifica |
|---|---|---|---:|---:|---|
| minuzie | aghi | [minuzie.js](../src/minuzie.js) | — | — | — |
| minuzie | scorza | [minuzie.js](../src/minuzie.js) | — | — | — |
| minuzie | scheggia | [minuzie.js](../src/minuzie.js) | — | — | — |
| minuzie | sasso | [minuzie.js](../src/minuzie.js) | — | — | — |
| sassolini | Sassolini | [sassolini.js](../src/sassolini.js) | — | — | — |
| animale | cervo | [animali-specie.js](../src/animali-specie.js) · [cervo.dat](../public/animali/cervo.dat) · [animali-dettagli.js](../src/animali-dettagli.js) · [animali-profili.js](../src/animali-profili.js) | — | — | — |
| animale | capriolo | [animali-specie.js](../src/animali-specie.js) · [capriolo.dat](../public/animali/capriolo.dat) · [animali-dettagli.js](../src/animali-dettagli.js) · [animali-profili.js](../src/animali-profili.js) | — | — | — |
| animale | camoscio | [animali-specie.js](../src/animali-specie.js) · [camoscio.dat](../public/animali/camoscio.dat) · [animali-dettagli.js](../src/animali-dettagli.js) · [animali-profili.js](../src/animali-profili.js) | — | — | — |
| animale | stambecco | [animali-specie.js](../src/animali-specie.js) · [stambecco.dat](../public/animali/stambecco.dat) · [animali-dettagli.js](../src/animali-dettagli.js) · [animali-profili.js](../src/animali-profili.js) | — | — | — |
| animale | lupo | [animali-specie.js](../src/animali-specie.js) · [lupo.dat](../public/animali/lupo.dat) · [animali-dettagli.js](../src/animali-dettagli.js) · [animali-profili.js](../src/animali-profili.js) | 5 | 8 | [Gli occhi seguono il muso e le zampe restano in presa in corsa. Da rifinire il pelo sul collo.](../prove/fogli/codex-animali-lupo.jpg) |
| animale | volpe | [animali-specie.js](../src/animali-specie.js) · [volpe.dat](../public/animali/volpe.dat) · [animali-dettagli.js](../src/animali-dettagli.js) · [animali-profili.js](../src/animali-profili.js) | — | — | — |
| animale | cane | [animali-specie.js](../src/animali-specie.js) · [cane.dat](../public/animali/cane.dat) · [animali-dettagli.js](../src/animali-dettagli.js) · [animali-profili.js](../src/animali-profili.js) | — | — | — |
| animale | lepre | [animali-specie.js](../src/animali-specie.js) · [lepre.dat](../public/animali/lepre.dat) · [animali-dettagli.js](../src/animali-dettagli.js) · [animali-profili.js](../src/animali-profili.js) | — | — | — |
| animale | marmotta | [animali-specie.js](../src/animali-specie.js) · [marmotta.dat](../public/animali/marmotta.dat) · [animali-dettagli.js](../src/animali-dettagli.js) · [animali-profili.js](../src/animali-profili.js) | — | — | — |
| animale | aquila | [animali-specie.js](../src/animali-specie.js) · [aquila.dat](../public/animali/aquila.dat) · [animali-piume.js](../src/animali-piume.js) | 6 | 8 | [Remiganti distinte e zampe più leggibili. Verificare il passaggio dal battito alla planata.](../prove/fogli/codex-animali-ali.jpg) |
| animale | gracchio | [animali-specie.js](../src/animali-specie.js) · [gracchio.dat](../public/animali/gracchio.dat) · [animali-piume.js](../src/animali-piume.js) | 6 | 8 | [Remiganti distinte e zampe più leggibili. Verificare il passaggio dal battito alla planata.](../prove/fogli/codex-animali-ali.jpg) |
| bosco | ricco | [alberi.js](../src/alberi.js) | — | — | — |
| bosco | abete | [alberi.js](../src/alberi.js) · [natura-rami.js](../src/natura-rami.js) · [alberi-lontani.js](../src/alberi-lontani.js) | 4 | 8 | [La cima è unita al tronco. Da rifinire le punte di neve sul ramo più vicino.](../prove/fogli/codex-rami-webgl.jpg) |
| bosco | larice | [alberi.js](../src/alberi.js) · [natura-rami.js](../src/natura-rami.js) · [alberi-lontani.js](../src/alberi-lontani.js) | 5 | 8 | [La corteccia mantiene il volume fra i rami. I ramoscelli più fini scintillano.](../prove/fogli/codex-rami-webgl.jpg) |
| bosco | cembro | [alberi.js](../src/alberi.js) · [natura-rami.js](../src/natura-rami.js) · [alberi-lontani.js](../src/alberi-lontani.js) | 4 | 8 | [Giunti continui fino alla forcella. Da rivedere le superfici della neve viste dal basso.](../prove/fogli/codex-rami-webgl.jpg) |
| bosco | alberello | [alberi.js](../src/alberi.js) · [natura-rami.js](../src/natura-rami.js) · [alberi-lontani.js](../src/alberi-lontani.js) | — | — | — |
| bosco | cespuglio | [alberi.js](../src/alberi.js) | — | — | — |
| bosco | ceppo | [alberi.js](../src/alberi.js) | — | — | — |
| bosco | caduto | [alberi.js](../src/alberi.js) | — | — | — |
| bosco | zolla | [alberi.js](../src/alberi.js) | — | — | — |
| bosco | moncone | [alberi.js](../src/alberi.js) | — | — | — |
| massi | masso | [massi.js](../src/massi.js) · [natura-massi.js](../src/natura-massi.js) | 6 | 8 | [Appoggio più largo, strati leggibili e crosta in sommità. Controllare le spaccature.](../prove/fogli/codex-natura-massi.jpg) |
| neve-rami | neve | [neve-rami.js](../src/neve-rami.js) | — | — | — |
| paramassi | barriera | [paramassi.js](../src/paramassi.js) | — | — | — |
| paramassi | guardrail | [paramassi.js](../src/paramassi.js) · [lama-stradale.js](../src/lama-stradale.js) · [bordi.js](../src/bordi.js) | 4 | 8 | [Profilo ondulato, estremità ripiegata e staffe dei catarifrangenti.](../prove/fogli/codex-guardrail.jpg) |
| acqua | ruscello | [acqua.js](../src/acqua.js) | — | — | — |
| acqua | lago | [acqua.js](../src/acqua.js) | 5 | 8 | [Acqua scura con il riflesso dei monti veri. Il ghiaccio di riva è ancora piatto.](../prove/fogli/natura-lago.jpg) |
| acqua | Pali della recinzione sul lago | [acqua.js](../src/acqua.js) · [argine.js](../src/argine.js) | 4 | 8 | [Collari, occhielli e tiranti con punti di fissaggio visibili.](../prove/fogli/codex-argine.jpg) |
| acqua | Fili della recinzione sul lago | [acqua.js](../src/acqua.js) · [argine.js](../src/argine.js) | 4 | 8 | [Collari, occhielli e tiranti con punti di fissaggio visibili.](../prove/fogli/codex-argine.jpg) |
| cielo | volta | [cielo.js](../src/cielo.js) | — | — | — |
| cielo | nuvole | [nuvole.js](../src/nuvole.js) | 5 | 8 | [Vapore rado e velature tirate dal vento, col cielo che ci passa dentro; pochi cumuli leggeri. Tolti i blocchi pieni. Restano quadri rivolti a chi guarda: volandoci accanto si capirebbe.](../prove/fogli/natura-nuvole-2.jpg) |
| cielo | nuvole-alte | [cielo.js](../src/cielo.js) | 4 | 8 | [Densità lungo la visuale e attenuazione del sole. Da verificare la transizione ai cumuli lontani in movimento.](../prove/fogli/giro26-cielo.jpg) |
| montagne | versanti | [paesaggio.js](../src/paesaggio.js) | 6 | 8 | [Neve nei canalini, erba e sasso sui fili. Il bordo fra neve e bosco è netto da vicino.](../prove/fogli/natura-cielo.jpg) |
| bosco | lontano | [alberi-lontani.js](../src/alberi-lontani.js) | 5 | 8 | [Le terrazze sui versanti sono sparite.](../prove/fogli/natura-bosco.jpg) |
| natura | arbusti fuoripista | [mughi.js](../src/mughi.js) | 2 | 9 | [Punte disegnate ago per ago, piede che sfuma nella neve, da lontano chiome piene anche viste dall'alto. A 10-14 metri i mughi più bassi mostrano ancora le punte un po' staccate.](../prove/fogli/fuoripista-inverno.jpg) |
| natura | torre di legno | [torre-scoiattoli.js](../src/torre-scoiattoli.js) | 1 | 8 | [C'era una casa. Altezza stimata; non ci si sale.](../prove/fogli/fuoripista-inverno.jpg) |
| natura | neve posata | [neve-sopra.js](../src/neve-sopra.js) | 4 | 9 | [Lame del vento, grana e cristalli su tetti, impianti e rocce. Per la forma sui tetti vedi impianti/neve sui tetti.](../prove/fogli/fuoripista-rocce.jpg) |
| natura | rocce fuoripista | [rocce.js](../src/rocce.js) · [massi.js](../src/massi.js) · [rocce.bin](../public/rocce/rocce.bin) · [rocce.json](../public/rocce/rocce.json) | 3 | 9 | [Affioramenti e massi scolpiti, creste a blocchi, sassi veri sui pendii. Da vicinissimo in piena ombra la pietra resta scura.](../prove/fogli/fuoripista-rocce.jpg) |
| massi | pietra | [pietra.js](../src/pietra.js) | 5 | 8 | [Gneiss grigio senza vene da corteccia, tolte le scaglie di neve appese.](../prove/fogli/natura-sassi.jpg) |
| luce | raggi | [finitura.js](../src/finitura.js) | 5 | 8 | [Rimbalzo di colore e ombre sottili. Vedono solo ciò che è nell'inquadratura; da provare su AMD e telefono veri.](../prove/fogli/natura-raggi.jpg) |
| luce | riflessi | [luce.js](../src/luce.js) | 3 | 8 | [Ghiaccio, lago e vernici specchiano quello che è sullo schermo; il resto viene dal cielo calcolato. Da provare su AMD e telefono veri.](../prove/fogli/natura-riflessi.jpg) |
| bosco | sottobosco | [aperto.js](../src/aperto.js) | 4 | 8 | [Neve con aghi uno per uno e buche della neve scesa dai rami, al posto della macchia marrone. Mancano pigne e rametti in rilievo.](../prove/fogli/natura-bosco-2.jpg) |
| bosco | sfumature | [alberi.js](../src/alberi.js) | 4 | 8 | [Niente puntini fra un dettaglio e l'altro. Dove l'antialiasing manca del tutto il cambio è a scatti di un quarto.](../prove/fogli/natura-bosco-2.jpg) |
| neve | nevicata | [nevicata.js](../src/nevicata.js) | 3 | 8 | [Fiocchi veri, neve che si posa su cose e vestiti e cresce in pista. I solchi vecchi non si riempiono ancora alla vista.](../prove/fogli/natura-nevicata.jpg) |
| neve | vestiti | [neve-addosso.js](../src/neve-addosso.js) | 4 | 8 | [Spalle, maniche, zaino e casco si imbiancano; chi corre se la scrolla. Sui polpacci segue troppo le pieghe.](../prove/fogli/natura-vestiti.jpg) |
| orizzonte | montagne | [orizzonte.js](../src/orizzonte.js) · [orizzonte.dat](../public/racines/orizzonte.dat) | — | — | — |
| suolo | neve | [suolo.js](../src/suolo.js) | — | — | — |
| onda | Neve fresca spinta dagli sci | [onda.js](../src/onda.js) | — | — | — |
| scenografia | camoscio | [scenografia.js](../src/scenografia.js) | — | — | — |
| creature | volpe | [creature.js](../src/creature.js) | — | — | — |
| creature | spiritelli | [creature.js](../src/creature.js) | — | — | — |
| creature | balena | [creature.js](../src/creature.js) | — | — | — |
| yeti-corpo | yeti | [yeti-corpo.js](../src/yeti-corpo.js) | — | — | — |
| grotta | grotta | [grotta.js](../src/grotta.js) | — | — | — |
| galleria | tunnel | [galleria.js](../src/galleria.js) | — | — | — |
| galleria | cascata | [galleria.js](../src/galleria.js) | — | — | — |
| strane-forme | mammut | [strane-forme.js](../src/strane-forme.js) | — | — | — |
| strane-forme | gigante | [strane-forme.js](../src/strane-forme.js) | — | — | — |
| strane-forme | occhioGigante | [strane-forme.js](../src/strane-forme.js) | — | — | — |
| strane-forme | mano | [strane-forme.js](../src/strane-forme.js) | — | — | — |
| strane-forme | menhir | [strane-forme.js](../src/strane-forme.js) | — | — | — |
| strane-forme | porta | [strane-forme.js](../src/strane-forme.js) | — | — | — |
| strane-forme | battente | [strane-forme.js](../src/strane-forme.js) | — | — | — |
| strane-forme | soglia | [strane-forme.js](../src/strane-forme.js) | — | — | — |
| strane-forme | telefono | [strane-forme.js](../src/strane-forme.js) | — | — | — |
| strane-forme | cornetta | [strane-forme.js](../src/strane-forme.js) | — | — | — |
| strane-forme | sciatoreSotto | [strane-forme.js](../src/strane-forme.js) | — | — | — |
| strane-forme | gambaSotto | [strane-forme.js](../src/strane-forme.js) | — | — | — |
| strane-forme | disco | [strane-forme.js](../src/strane-forme.js) | — | — | — |
| strane-forme | lanterna | [strane-forme.js](../src/strane-forme.js) | — | — | — |
| strane-forme | tazza | [strane-forme.js](../src/strane-forme.js) | — | — | — |
| strane-forme | ceppo | [strane-forme.js](../src/strane-forme.js) | — | — | — |
| strane-forme | canna | [strane-forme.js](../src/strane-forme.js) | — | — | — |
| strane-forme | tana | [strane-forme.js](../src/strane-forme.js) | — | — | — |
| strane-forme | cometa | [strane-forme.js](../src/strane-forme.js) | — | — | — |

## Folla in pista, in paese e alle feste

| Tipo | Modello | Fonte | Prima | Dopo | Verifica |
|---|---|---|---:|---:|---|
| pantaloni-sagome | pantalone | [pantaloni-sagome.js](../src/pantaloni-sagome.js) · [toppe-pista.js](../src/toppe-pista.js) · [folla.js](../src/folla.js) | — | — | — |
| corporatura in pista | N. 0 · sci · casco monte · occhiali cilindro | [folla.js](../src/folla.js) | — | — | — |
| corporatura in pista | N. 1 · sci · casco bosco · occhiali sfera · zaino cresta | [folla.js](../src/folla.js) | — | — | — |
| corporatura in pista | N. 2 · sci · casco parco · occhiali aperta | [folla.js](../src/folla.js) | — | — | — |
| corporatura in pista | N. 3 · sci · berretto marinaio | [folla.js](../src/folla.js) | — | — | — |
| corporatura in pista | N. 4 · sci · casco gara · occhiali gara | [folla.js](../src/folla.js) | — | — | — |
| corporatura in pista | N. 5 · sci · casco visiera | [folla.js](../src/folla.js) | — | — | — |
| corporatura in pista | N. 6 · sci · casco bimbo · occhiali cilindro | [folla.js](../src/folla.js) | — | — | — |
| corporatura in pista | N. 7 · sci · berretto pompon · occhiali sfera | [folla.js](../src/folla.js) | — | — | — |
| corporatura in pista | N. 8 · tavola · casco parco · occhiali calamita | [folla.js](../src/folla.js) | — | — | — |
| corporatura in pista | N. 9 · tavola · casco bosco · occhiali sopra · zaino lampo | [folla.js](../src/folla.js) | — | — | — |
| a piedi | Vestito 17 · corpo 0 · sci in spalla | [folla.js](../src/folla.js) | — | — | — |
| a piedi | Vestito 33 · corpo 2 | [folla.js](../src/folla.js) | — | — | — |
| a piedi | Vestito 48 · corpo 4 · sci in spalla | [folla.js](../src/folla.js) | — | — | — |
| a piedi | Vestito 71 · corpo 5 | [folla.js](../src/folla.js) | — | — | — |
| alla festa | Vestito 3 · corpo 0 · boccale | [folla.js](../src/folla.js) | — | — | — |
| alla festa | Vestito 11 · corpo 2 · boccale | [folla.js](../src/folla.js) | — | — | — |
| alla festa | Vestito 26 · corpo 4 | [folla.js](../src/folla.js) | — | — | — |
| alla festa | Vestito 40 · corpo 5 · boccale | [folla.js](../src/folla.js) | — | — | — |
| alla festa | Vestito 57 · corpo 3 · boccale | [folla.js](../src/folla.js) | — | — | — |
| alla festa | Vestito 62 · corpo 7 | [folla.js](../src/folla.js) | — | — | — |
| alla festa | Vestito 75 · corpo 1 · boccale | [folla.js](../src/folla.js) | — | — | — |
| alla festa | Vestito 88 · corpo 0 | [folla.js](../src/folla.js) | — | — | — |
| in auto | Vestito 57 · posto 0 | [auto.js](../src/auto.js) | — | — | — |
| in auto | Vestito 62 · posto 1 | [auto.js](../src/auto.js) | — | — | — |
| in auto | Vestito 131 · posto 0 | [auto.js](../src/auto.js) | — | — | — |
| in auto | Vestito 206 · posto 1 | [auto.js](../src/auto.js) | — | — | — |
| in auto | Vestito 88 · posto 2 | [auto.js](../src/auto.js) | — | — | — |
| in auto | Vestito 40 · posto 3 | [auto.js](../src/auto.js) | — | — | — |
| carabiniere | c0 | [carabinieri.js](../src/carabinieri.js) | — | — | — |
| carabiniere | c1 | [carabinieri.js](../src/carabinieri.js) | — | — | — |
| carabiniere | c2 | [carabinieri.js](../src/carabinieri.js) | — | — | — |
| divisa | cinturone | [divisa.js](../src/divisa.js) | — | — | — |
| divisa | fondina | [divisa.js](../src/divisa.js) | — | — | — |
| divisa | portamanette | [divisa.js](../src/divisa.js) | — | — | — |
| divisa | radio | [divisa.js](../src/divisa.js) | — | — | — |
| divisa | microfono | [divisa.js](../src/divisa.js) | — | — | — |
| divisa | cavo | [divisa.js](../src/divisa.js) | — | — | — |
| corpi-pista | colletto | [corpi-pista.js](../src/corpi-pista.js) | — | — | — |
| componente della folla | busto | [folla.js](../src/folla.js) | — | — | — |
| componente della folla | braccio | [folla.js](../src/folla.js) | — | — | — |
| componente della folla | gamba | [folla.js](../src/folla.js) | — | — | — |
| componente della folla | viso | [folla.js](../src/folla.js) · [lineamenti-imbarco.js](../src/lineamenti-imbarco.js) | 5 | 8 | [Sulla cabinovia, giacca, viso e guanti ravvicinati. Da rifinire la presa.](../prove/fogli/codex-imbarco-ultra.jpg) |
| componente della folla | casco | [folla.js](../src/folla.js) | — | — | — |
| componente della folla | maschera | [folla.js](../src/folla.js) | — | — | — |
| componente della folla | berretto | [folla.js](../src/folla.js) | — | — | — |
| componente della folla | guanto | [folla.js](../src/folla.js) · [imbottiti.js](../src/imbottiti.js) · [presa-portasci.js](../src/presa-portasci.js) | 5 | 8 | [Mano libera smussata invece che a punta, polsino con il bordo pulito. Da 14 m in su le dita sono un volume solo.](../prove/fogli/recupero-mani-lontane.jpg) |
| componente della folla | scarpa | [folla.js](../src/folla.js) | 5 | 9 | [Punta tonda e collo scavato, colori uguali avvicinandosi.](../prove/fogli/recupero-scarponi-pista.jpg) |
| componente della folla | sci | [folla.js](../src/folla.js) | — | — | — |
| componente della folla | bastone | [folla.js](../src/folla.js) | — | — | — |
| componente della folla | capelli | [folla.js](../src/folla.js) | — | — | — |
| componente della folla | sciarpa | [folla.js](../src/folla.js) | — | — | — |
| componente della folla | zaino | [folla.js](../src/folla.js) | — | — | — |
| componente della folla | tazza | [folla.js](../src/folla.js) | — | — | — |
| componente della folla | tavola | [folla.js](../src/folla.js) | — | — | — |
| componente della folla | collo | [folla.js](../src/folla.js) | — | — | — |
| componente della folla | boccale | [folla.js](../src/folla.js) | — | — | — |
| componente della folla | birra | [folla.js](../src/folla.js) | — | — | — |
| componente della folla | imbottito | [folla.js](../src/folla.js) · [imbottiti.js](../src/imbottiti.js) · [fila-imbottita.js](../src/fila-imbottita.js) · [imbarco-npc.js](../src/imbarco-npc.js) | 5 | 8 | [Sulla cabinovia, giacca, viso e guanti ravvicinati. Da rifinire la presa.](../prove/fogli/codex-imbarco-ultra.jpg) |
| abito al bancone | Completo 1 · nastro | [abito-oste.js](../src/abito-oste.js) | — | — | — |
| abito al bancone | Completo 2 · camicia | [abito-oste.js](../src/abito-oste.js) | — | — | — |
| abito al bancone | Completo 3 · catenina | [abito-oste.js](../src/abito-oste.js) | — | — | — |
| abito al bancone | Completo 4 · bretelle · camicia | [abito-oste.js](../src/abito-oste.js) | — | — | — |
| abito al bancone | Completo 5 · catenina | [abito-oste.js](../src/abito-oste.js) | — | — | — |
| abito-oste | grembiule | [abito-oste.js](../src/abito-oste.js) | — | — | — |
| volti | occhiali | [volti.js](../src/volti.js) | — | — | — |
| volti | mandibola | [volti.js](../src/volti.js) | — | — | — |
| volti | lingua | [volti.js](../src/volti.js) | — | — | — |
| mani-oste | lana | [mani-oste.js](../src/mani-oste.js) | — | — | — |
| mani-oste | tela | [mani-oste.js](../src/mani-oste.js) | — | — | — |
| mani-addosso | polsino | [mani-addosso.js](../src/mani-addosso.js) | — | — | — |
| mani-addosso | laccio | [mani-addosso.js](../src/mani-addosso.js) | — | — | — |
| mani-addosso | appeso | [mani-addosso.js](../src/mani-addosso.js) | — | — | — |
| mani | cinghia | [mani.js](../src/mani.js) · [mani.bin](../public/mani/mani.bin) | — | — | — |
| mani | fibbia | [mani.js](../src/mani.js) · [mani.bin](../public/mani/mani.bin) | — | — | — |
| mani | passante | [mani.js](../src/mani.js) · [mani.bin](../public/mani/mani.bin) | — | — | — |
| attori | boccale | [attori.js](../src/attori.js) | — | — | — |
| attori | telecamera | [attori.js](../src/attori.js) | — | — | — |
| attori | thermos | [attori.js](../src/attori.js) | — | — | — |
| attori | quaderno | [attori.js](../src/attori.js) | — | — | — |
| attori | cartina | [attori.js](../src/attori.js) | — | — | — |
| attori | palla | [attori.js](../src/attori.js) | — | — | — |
| scenografia | palo | [scenografia.js](../src/scenografia.js) | — | — | — |
| scenografia | telo | [scenografia.js](../src/scenografia.js) | — | — | — |
| scenografia | torcia | [scenografia.js](../src/scenografia.js) | — | — | — |
| scenografia | slitta | [scenografia.js](../src/scenografia.js) | — | — | — |
| scenografia | rastrelliera | [scenografia.js](../src/scenografia.js) | — | — | — |
| scenografia | cassa | [scenografia.js](../src/scenografia.js) | — | — | — |
| scenografia | baracchino | [scenografia.js](../src/scenografia.js) | — | — | — |
| scenografia | faro | [scenografia.js](../src/scenografia.js) | — | — | — |
| panico | telefono | [panico.js](../src/panico.js) | — | — | — |
| panico | bastone | [panico.js](../src/panico.js) | — | — | — |
| cappelli-festa | tirolese | [cappelli-festa.js](../src/cappelli-festa.js) | — | — | — |
| cappelli-festa | colbacco | [cappelli-festa.js](../src/cappelli-festa.js) | — | — | — |
| cappelli-festa | corna | [cappelli-festa.js](../src/cappelli-festa.js) | — | — | — |

## Attrezzatura, mani e zaino aperto

| Tipo | Modello | Fonte | Prima | Dopo | Verifica |
|---|---|---|---:|---:|---|
| attacchi | freni | [attacchi.js](../src/attacchi.js) | 6 | 8 | [Le leve si ritirano sotto lo scarpone. Verificare lo sgancio in neve profonda.](../prove/fogli/codex-attacchi-materiali.jpg) |
| attacchi | daSalita | [attacchi.js](../src/attacchi.js) · [attacchi-finiture.js](../src/attacchi-finiture.js) | 4 | 9 | [I due perni entrano nelle ganasce. Si distinguono molle di ritorno, pulsante e alzatacco ripiegato.](../prove/fogli/codex-puntalini.jpg) |
| attacchi | laccio | [attacchi.js](../src/attacchi.js) | — | — | — |
| attacchi | cuscinetto | [attacchi.js](../src/attacchi.js) | — | — | — |
| zaini | spallacci | [zaini.js](../src/zaini.js) · [zaini-finiture.js](../src/zaini-finiture.js) | — | — | — |
| zaini | maniglia | [zaini.js](../src/zaini.js) · [zaini-finiture.js](../src/zaini-finiture.js) | — | — | — |
| zaini | cintura | [zaini.js](../src/zaini.js) · [zaini-finiture.js](../src/zaini-finiture.js) | — | — | — |
| zaini | cerniera | [zaini.js](../src/zaini.js) · [zaini-finiture.js](../src/zaini-finiture.js) | — | — | — |
| zaini | tascaAlta | [zaini.js](../src/zaini.js) · [zaini-finiture.js](../src/zaini-finiture.js) | — | — | — |
| zaini | tascaDavanti | [zaini.js](../src/zaini.js) · [zaini-finiture.js](../src/zaini-finiture.js) | — | — | — |
| zaini | tascheLaterali | [zaini.js](../src/zaini.js) · [zaini-finiture.js](../src/zaini-finiture.js) | — | — | — |
| zaini | rete | [zaini.js](../src/zaini.js) · [zaini-finiture.js](../src/zaini-finiture.js) | — | — | — |
| zaini | patta | [zaini.js](../src/zaini.js) · [zaini-finiture.js](../src/zaini-finiture.js) | — | — | — |
| zaini | rotolo | [zaini.js](../src/zaini.js) · [zaini-finiture.js](../src/zaini-finiture.js) | — | — | — |
| zaini | schienale | [zaini.js](../src/zaini.js) · [zaini-finiture.js](../src/zaini-finiture.js) | — | — | — |
| zaini | fondo | [zaini.js](../src/zaini.js) · [zaini-finiture.js](../src/zaini-finiture.js) | — | — | — |
| zaini | radio | [zaini.js](../src/zaini.js) · [zaini-finiture.js](../src/zaini-finiture.js) | — | — | — |
| zaini | fibbia | [zaini.js](../src/zaini.js) · [zaini-finiture.js](../src/zaini-finiture.js) | — | — | — |
| zaini | fischietto | [zaini.js](../src/zaini.js) · [zaini-finiture.js](../src/zaini-finiture.js) | — | — | — |
| marche | targa | [marche.js](../src/marche.js) | — | — | — |
| attrezzi-gente | attacco | [attrezzi-gente.js](../src/attrezzi-gente.js) · [agganci-sagome.js](../src/agganci-sagome.js) · [registro-gente.js](../src/registro-gente.js) | 4 | 8 | [Stampo completo in Ultra, regolazione della slitta e dei tamponi. Restano spigoli sul pedale della sagoma media.](../prove/fogli/giro26-attacchi.jpg) |
| attrezzi-gente | attaccoMorbido | [attrezzi-gente.js](../src/attrezzi-gente.js) · [agganci-sagome.js](../src/agganci-sagome.js) | 4 | 8 | [Cricchetto con spalle e lingua sollevata. Il risalto della fibbia media è ancora squadrato.](../prove/fogli/giro26-sagome.jpg) |
| attrezzi-forme | lamina | [attrezzi-forme.js](../src/attrezzi-forme.js) | — | — | — |
| scarponi | suola | [scarponi.js](../src/scarponi.js) | — | — | — |
| scarponi | gancio | [scarponi.js](../src/scarponi.js) · [fibbie-scarponi.js](../src/fibbie-scarponi.js) | 5 | 8 | [Leva e sede leggibili anche a dettaglio medio. Rivedere le ombre dei piccoli perni.](../prove/fogli/codex-scarponi-medio-webgl.jpg) |
| scarponi | ghetta | [scarponi.js](../src/scarponi.js) | — | — | — |
| scarponi | lacci | [scarponi.js](../src/scarponi.js) · [fibbie-scarponi.js](../src/fibbie-scarponi.js) | 5 | 8 | [Gli incroci passano a quote diverse. Da ricontrollare sui modelli più scuri.](../prove/fogli/codex-scarponi-tavola-webgl.jpg) |
| scarponi | manica | [scarponi.js](../src/scarponi.js) | — | — | — |
| fibbie-scarponi | fibbia | [fibbie-scarponi.js](../src/fibbie-scarponi.js) | 5 | 8 | [Apertura e perno leggibili. I riflessi sull’alluminio coprono i denti in luce radente.](../prove/fogli/codex-scarponi-sci-webgl.jpg) |
| fibbie-scarponi | occhiello | [fibbie-scarponi.js](../src/fibbie-scarponi.js) | 5 | 8 | [Foro passante con doppio bordo. Manca l’ombra del cordino nel punto di uscita.](../prove/fogli/codex-scarponi-tavola-webgl.jpg) |
| caschi | orecchio | [caschi.js](../src/caschi.js) | — | — | — |
| caschi | sottogola | [caschi.js](../src/caschi.js) | — | — | — |
| caschi | attacco | [caschi.js](../src/caschi.js) | — | — | — |
| caschi | visierina | [caschi.js](../src/caschi.js) | — | — | — |
| caschi | mentoniera | [caschi.js](../src/caschi.js) | — | — | — |
| caschi | visieraIntera | [caschi.js](../src/caschi.js) | — | — | — |
| caschi | lente | [caschi.js](../src/caschi.js) | — | — | — |
| caschi | elastico | [caschi.js](../src/caschi.js) | — | — | — |
| caschi | stanghette | [caschi.js](../src/caschi.js) | — | — | — |
| berretti | ciuffo | [berretti.js](../src/berretti.js) | — | — | — |
| berretti | etichetta | [berretti.js](../src/berretti.js) | — | — | — |
| berretti | peluria | [berretti.js](../src/berretti.js) | — | — | — |
| sacca | schienale | [sacca.js](../src/sacca.js) | — | — | — |
| sacca | fianco | [sacca.js](../src/sacca.js) | — | — | — |
| sacca | cerniera | [sacca.js](../src/sacca.js) | — | — | — |
| sacca | cursore | [sacca.js](../src/sacca.js) | — | — | — |
| sacca | taschini | [sacca.js](../src/sacca.js) | — | — | — |

## Arredi del banco, servizio e festa

| Tipo | Modello | Fonte | Prima | Dopo | Verifica |
|---|---|---|---:|---:|---|
| bottiglia sullo scaffale | Bordolese | [profili-bar.js](../src/profili-bar.js) | — | — | — |
| bottiglia sullo scaffale | Borgognotta | [profili-bar.js](../src/profili-bar.js) | — | — | — |
| bottiglia sullo scaffale | Renana alta | [profili-bar.js](../src/profili-bar.js) | — | — | — |
| bottiglia sullo scaffale | Amaro | [profili-bar.js](../src/profili-bar.js) | — | — | — |
| bottiglia sullo scaffale | Grappa sottile | [profili-bar.js](../src/profili-bar.js) | — | — | — |
| bottiglia sullo scaffale | Panciuta | [profili-bar.js](../src/profili-bar.js) | — | — | — |
| bottiglia sullo scaffale | Stretta in vita | [profili-bar.js](../src/profili-bar.js) | — | — | — |
| bottiglia sullo scaffale | Farmacia | [profili-bar.js](../src/profili-bar.js) | — | — | — |
| bottiglia sullo scaffale | A cono | [profili-bar.js](../src/profili-bar.js) | — | — | — |
| bottiglia sullo scaffale | Spumante | [profili-bar.js](../src/profili-bar.js) | — | — | — |
| bottiglia sullo scaffale | Rosolio bassa | [profili-bar.js](../src/profili-bar.js) | — | — | — |
| terrazza | acquaCalda | [terrazza.js](../src/terrazza.js) | — | — | — |
| chiosco | scandole | [chiosco.js](../src/chiosco.js) | — | — | — |
| chiosco | finestra | [chiosco.js](../src/chiosco.js) | — | — | — |
| chiosco | catasta | [chiosco.js](../src/chiosco.js) | — | — | — |
| chiosco | bicchieri | [chiosco.js](../src/chiosco.js) | — | — | — |
| chiosco | tazze | [chiosco.js](../src/chiosco.js) | — | — | — |
| chiosco | paiolo | [chiosco.js](../src/chiosco.js) | — | — | — |
| chiosco | lavagna | [chiosco.js](../src/chiosco.js) | — | — | — |
| chiosco | sedili | [chiosco.js](../src/chiosco.js) | — | — | — |
| chiosco | lanterne | [chiosco.js](../src/chiosco.js) | — | — | — |
| bancone | insegna | [bancone.js](../src/bancone.js) | — | — | — |
| bancone | segnale | [bancone.js](../src/bancone.js) | — | — | — |
| oste | bottiglia | [oste.js](../src/oste.js) | — | — | — |
| oste | bricco | [oste.js](../src/oste.js) | — | — | — |
| oste | straccio | [oste.js](../src/oste.js) | — | — | — |
| oste | pallotta | [oste.js](../src/oste.js) | — | — | — |
| mani-banco | gettone | [mani-banco.js](../src/mani-banco.js) | — | — | — |
| lavoretto | pila | [lavoretto.js](../src/lavoretto.js) | — | — | — |
| cibi | cucchiaio | [cibi.js](../src/cibi.js) | — | — | — |
| cibi | panna | [cibi.js](../src/cibi.js) | — | — | — |
| festa | scrittaGrande | [festa.js](../src/festa.js) | — | — | — |
| festa | festoni | [festa.js](../src/festa.js) | — | — | — |
| festa | bandiere | [festa.js](../src/festa.js) | — | — | — |
| festa | lampadine | [festa.js](../src/festa.js) | — | — | — |
| festa | palo | [festa.js](../src/festa.js) | — | — | — |
| festa | fisarmonica | [festa.js](../src/festa.js) | — | — | — |
| festa | pupazzo | [festa.js](../src/festa.js) | — | — | — |
| follie | passerella | [follie.js](../src/follie.js) | — | — | — |
| follie | tavoloCheCrolla | [follie.js](../src/follie.js) | — | — | — |
| follie | griglia | [follie.js](../src/follie.js) | — | — | — |
| edile | apertura | [edile.js](../src/edile.js) | — | — | — |
| edile | rami | [edile.js](../src/edile.js) | — | — | — |
| edile | cuscino | [edile.js](../src/edile.js) | — | — | — |
| edile | fiamma | [edile.js](../src/edile.js) | — | — | — |
| edile | lanterna | [edile.js](../src/edile.js) | — | — | — |
| edile | botte | [edile.js](../src/edile.js) | — | — | — |
| edile | menuMuro | [edile.js](../src/edile.js) | — | — | — |
| edile | festone | [edile.js](../src/edile.js) | — | — | — |
| edile | steccato | [edile.js](../src/edile.js) | — | — | — |
| edile | lucine | [edile.js](../src/edile.js) | — | — | — |

## Particolari di case, chiesa e terreno

| Tipo | Modello | Fonte | Prima | Dopo | Verifica |
|---|---|---|---:|---:|---|
| casa | soglia | [casa.js](../src/casa.js) | — | — | — |
| casa | croci | [casa.js](../src/casa.js) | — | — | — |
| casa | catasta | [casa.js](../src/casa.js) | — | — | — |
| casa | capanno | [casa.js](../src/casa.js) | — | — | — |
| casa | orto | [casa.js](../src/casa.js) | — | — | — |
| paese | abbaino | [paese.js](../src/paese.js) | — | — | — |
| strade | parapetto | [strade.js](../src/strade.js) | — | — | — |
| strade | muretto | [strade.js](../src/strade.js) | — | — | — |
| strade | scarpata | [strade.js](../src/strade.js) | — | — | — |
| strade | palina | [strade.js](../src/strade.js) | — | — | — |
| strade | steccato | [strade.js](../src/strade.js) | — | — | — |
| disegni | insegne | [disegni.js](../src/disegni.js) | — | — | — |
| disegni | fumo | [disegni.js](../src/disegni.js) | — | — | — |
| chiesa | navata | [chiesa.js](../src/chiesa.js) | — | — | — |
| chiesa | abside | [chiesa.js](../src/chiesa.js) | — | — | — |
| chiesa | campanile | [chiesa.js](../src/chiesa.js) | — | — | — |
| chiesa | guglia | [chiesa.js](../src/chiesa.js) | — | — | — |
| chiesa | camposanto | [chiesa.js](../src/chiesa.js) | — | — | — |
| appoggio | cumuli | [appoggio.js](../src/appoggio.js) | — | — | — |
| appoggio | mucchi | [appoggio.js](../src/appoggio.js) | — | — | — |
| appoggio | scarpate | [appoggio.js](../src/appoggio.js) | — | — | — |
| appoggio | vialetti | [appoggio.js](../src/appoggio.js) | — | — | — |
| scala-mobile | gradiniMobili | [scala-mobile.js](../src/scala-mobile.js) | — | — | — |
| scala-mobile | montaScale | [scala-mobile.js](../src/scala-mobile.js) | — | — | — |
| varchi-skipass | lettore | [varchi-skipass.js](../src/varchi-skipass.js) | — | — | — |
| varchi-skipass | antenna | [varchi-skipass.js](../src/varchi-skipass.js) | — | — | — |
| varchi-skipass | varchiSeggiovia | [varchi-skipass.js](../src/varchi-skipass.js) | — | — | — |
| varchi-skipass | varchiOvovia | [varchi-skipass.js](../src/varchi-skipass.js) | — | — | — |
| varchi-skipass | finisciCassa | [varchi-skipass.js](../src/varchi-skipass.js) | — | — | — |
| scale-rifugi | scalaRifugio | [scale-rifugi.js](../src/scale-rifugi.js) | — | — | — |
| scale-rifugi | tuboPiegato | [scale-rifugi.js](../src/scale-rifugi.js) | — | — | — |
| stazioni | carena | [stazioni.js](../src/stazioni.js) | — | — | — |
| stazioni | lama | [stazioni.js](../src/stazioni.js) | — | — | — |
| stazioni | imbarco | [stazioni.js](../src/stazioni.js) | — | — | — |
| stazioni | lettore | [stazioni.js](../src/stazioni.js) | — | — | — |
| stazioni | totem | [stazioni.js](../src/stazioni.js) | — | — | — |
| stazioni | sbarco | [stazioni.js](../src/stazioni.js) | — | — | — |
| stazioni | porta | [stazioni.js](../src/stazioni.js) | — | — | — |
| stazioni | panchina | [stazioni.js](../src/stazioni.js) | — | — | — |
| stazioni | cestino | [stazioni.js](../src/stazioni.js) | — | — | — |
| stazioni | casotto | [stazioni.js](../src/stazioni.js) | — | — | — |
| stazioni | casetta | [stazioni.js](../src/stazioni.js) | — | — | — |
| stazioni | tavolato | [stazioni.js](../src/stazioni.js) | — | — | — |
| stazioni | baracca | [stazioni.js](../src/stazioni.js) | — | — | — |
| stazioni | padiglione | [stazioni.js](../src/stazioni.js) | — | — | — |
| stazioni | salone | [stazioni.js](../src/stazioni.js) | 1 | 8 | [Assente nella mappa giocabile. Volume stimato 16 × 19 m fuori da Blosegg e 2b, pareti trasparenti, portone e panche. Non verificato sul posto.](../prove/fogli/giro26-salone-monte.jpg) |
| stazioni | binari | [stazioni.js](../src/stazioni.js) | 5 | 8 | [Nel salone ripristinato si vedono le quattro vie, i carrelli, i tiranti e 17 cabine sospese. Estremità delle guide ancora semplificate.](../prove/fogli/giro26-salone-dentro.jpg) |
| veicoli | braccio | [veicoli.js](../src/veicoli.js) | — | — | — |
| veicoli | molla | [veicoli.js](../src/veicoli.js) | — | — | — |
| veicoli | sedile | [veicoli.js](../src/veicoli.js) | — | — | — |
| veicoli | targaCabina | [veicoli.js](../src/veicoli.js) | — | — | — |
| veicoli | sciCabina | [veicoli.js](../src/veicoli.js) · [sci-portasci.js](../src/sci-portasci.js) · [portasci-npc.js](../src/portasci-npc.js) · [presa-portasci.js](../src/presa-portasci.js) | 4 | 8 | [Attacchi e scanalatura del paio appoggiato nel vano durante il passaggio al guanto.](../prove/fogli/codex-palmo.jpg) |
| veicoli | vetrata | [veicoli.js](../src/veicoli.js) | — | — | — |
| funi | cavoAlto | [funi.js](../src/funi.js) | — | — | — |
| meccanica | cinghia | [meccanica.js](../src/meccanica.js) · [cerchi-stazione.js](../src/cerchi-stazione.js) · [cinghie.js](../src/cinghie.js) · [freni-puleggia.js](../src/freni-puleggia.js) | — | — | — |
| meccanica | sottoPiano | [meccanica.js](../src/meccanica.js) · [cerchi-stazione.js](../src/cerchi-stazione.js) · [cinghie.js](../src/cinghie.js) · [freni-puleggia.js](../src/freni-puleggia.js) | — | — | — |
| impianti | ruota | [impianti.js](../src/impianti.js) | — | — | — |
| impianti | scarpata | [impianti.js](../src/impianti.js) | — | — | — |

## Discese guidate e mondo aperto

| Tipo | Modello | Fonte | Prima | Dopo | Verifica |
|---|---|---|---:|---:|---|
| pista guidata | 7 · Kalcher Alm | [racines.js](../src/racines.js) | — | — | — |
| pista guidata | Saxner I | [racines.js](../src/racines.js) | — | — | — |
| pista guidata | 16 · Saxner II | [racines.js](../src/racines.js) | — | — | — |
| pista guidata | Blosegg | [racines.js](../src/racines.js) | — | — | — |
| pista guidata | 2a · Rinneralm Profi | [racines.js](../src/racines.js) | — | — | — |
| pista guidata | Waldabfahrt | [racines.js](../src/racines.js) | — | — | — |
| pista guidata | Il Bosco | [piste.js](../src/piste.js) | — | — | — |
| pista guidata | Snowpark | [piste.js](../src/piste.js) | — | — | — |
| pista guidata | Il Muro | [piste.js](../src/piste.js) | — | — | — |
| pista guidata | Canalone Nero | [piste.js](../src/piste.js) | — | — | — |
| tratto del comprensorio | 16 · Saxner II · rossa · inizio -1541.3, 1276.7 | [mappa.json](../public/racines/mappa.json) | — | — | — |
| tratto del comprensorio | 5 · Collegamento Ratschungs Jaufen · blu · inizio 758.7, 1320 | [mappa.json](../public/racines/mappa.json) | — | — | — |
| tratto del comprensorio | 7 · Kalcher Alm I · rossa · inizio 1308.3, 1077.8 | [mappa.json](../public/racines/mappa.json) | — | — | — |
| tratto del comprensorio | 6 · Collegamento Jaufen-Ratschings · blu · inizio 984.6, 541.4 | [mappa.json](../public/racines/mappa.json) | — | — | — |
| tratto del comprensorio | Tratto senza nome · rossa · inizio 326.5, 685.6 | [mappa.json](../public/racines/mappa.json) | — | — | — |
| tratto del comprensorio | Tratto senza nome · rossa · inizio 742.8, 1330.1 | [mappa.json](../public/racines/mappa.json) | — | — | — |
| tratto del comprensorio | Saxner I · rossa · inizio -1541.3, 1276.7 | [mappa.json](../public/racines/mappa.json) | — | — | — |
| tratto del comprensorio | Wasserfalleralm · rossa · inizio -196, 1298.8 | [mappa.json](../public/racines/mappa.json) | — | — | — |
| tratto del comprensorio | 11 · Enzian I · rossa · inizio -195.3, 1305.8 | [mappa.json](../public/racines/mappa.json) | — | — | — |
| tratto del comprensorio | 2c · Piste 2C · rossa · inizio -195.3, 1305.8 | [mappa.json](../public/racines/mappa.json) | — | — | — |
| tratto del comprensorio | Blosegg · rossa · inizio 18.6, 513.6 | [mappa.json](../public/racines/mappa.json) | — | — | — |
| tratto del comprensorio | Collegamento Wasserfalleralm-Enzian · blu · inizio -696, 749.2 | [mappa.json](../public/racines/mappa.json) | — | — | — |
| tratto del comprensorio | Tratto senza nome · rossa · inizio -211.9, -813.7 | [mappa.json](../public/racines/mappa.json) | — | — | — |
| tratto del comprensorio | Saxner I · rossa · inizio -1076.9, 971.2 | [mappa.json](../public/racines/mappa.json) | — | — | — |
| tratto del comprensorio | Saxner II · rossa · inizio -1582.9, 1160.9 | [mappa.json](../public/racines/mappa.json) | — | — | — |
| tratto del comprensorio | Waldabfahrt · rossa · inizio -733, 339.3 | [mappa.json](../public/racines/mappa.json) | — | — | — |
| tratto del comprensorio | 6 · Collegamento Jaufen-Ratschings · blu · inizio 1343.6, 1060.1 | [mappa.json](../public/racines/mappa.json) | — | — | — |
| tratto del comprensorio | 5 · Collegamento Ratschungs Jaufen · blu · inizio 984.6, 541.4 | [mappa.json](../public/racines/mappa.json) | — | — | — |
| tratto del comprensorio | Enzian II · rossa · inizio -457.7, 1227.7 | [mappa.json](../public/racines/mappa.json) | — | — | — |
| tratto del comprensorio | 3 · Rinneralm II · rossa · inizio 742.8, 1330.1 | [mappa.json](../public/racines/mappa.json) | — | — | — |
| tratto del comprensorio | Tratto senza nome · blu · inizio 347.5, 513.8 | [mappa.json](../public/racines/mappa.json) | — | — | — |
| tratto del comprensorio | 9 · Kalcher Alm III · blu · inizio 1343.6, 1060.1 | [mappa.json](../public/racines/mappa.json) | — | — | — |
| tratto del comprensorio | Aberhamwiese · blu · inizio 299.6, -1058.4 | [mappa.json](../public/racines/mappa.json) | — | — | — |
| tratto del comprensorio | Tratto senza nome · rossa · inizio -271.5, -961.5 | [mappa.json](../public/racines/mappa.json) | — | — | — |
| tratto del comprensorio | Tratto senza nome · blu · inizio 89.1, 498.9 | [mappa.json](../public/racines/mappa.json) | — | — | — |
| tratto del comprensorio | Collegamento Wasserfalleralm-Enzian · blu · inizio -655.1, 638.3 | [mappa.json](../public/racines/mappa.json) | — | — | — |
| tratto del comprensorio | Blosegg · rossa · inizio -107.8, 477.8 | [mappa.json](../public/racines/mappa.json) | — | — | — |
| tratto del comprensorio | 2b · Piste 2b · rossa · inizio 758.7, 1320 | [mappa.json](../public/racines/mappa.json) | — | — | — |
| tratto del comprensorio | Collegamento Wasserfalleralm-Enzian · blu · inizio -107.8, 477.8 | [mappa.json](../public/racines/mappa.json) | — | — | — |
| tratto del comprensorio | 2 · Rinneralm I · rossa · inizio 546, 1191.9 | [mappa.json](../public/racines/mappa.json) | — | — | — |
| tratto del comprensorio | 2 · Rinneralm I · rossa · inizio 411, 943.3 | [mappa.json](../public/racines/mappa.json) | — | — | — |
| tratto del comprensorio | Tratto senza nome · rossa · inizio -272, 1299.2 | [mappa.json](../public/racines/mappa.json) | — | — | — |
| tratto del comprensorio | 12b · Enzian I · blu · inizio -58.3, 1187 | [mappa.json](../public/racines/mappa.json) | — | — | — |
| tratto del comprensorio | Tratto senza nome · rossa · inizio -1173.7, 669.4 | [mappa.json](../public/racines/mappa.json) | — | — | — |
| tratto del comprensorio | Collegamento Wasserfalleralm-Enzian · blu · inizio -603.2, 735.6 | [mappa.json](../public/racines/mappa.json) | — | — | — |
| tratto del comprensorio | Tratto senza nome · rossa · inizio -812, 778 | [mappa.json](../public/racines/mappa.json) | — | — | — |
| tratto del comprensorio | 2a · Rinneralm Profi · nera · inizio 411, 943.3 | [mappa.json](../public/racines/mappa.json) | — | — | — |
| mondo | volta | [mondo.js](../src/mondo.js) | — | — | — |
| mondo | manto | [mondo.js](../src/mondo.js) | — | — | — |
| mondo | pali | [mondo.js](../src/mondo.js) | — | — | — |
| mondo | dischi | [mondo.js](../src/mondo.js) | — | — | — |
| mondo | portaGigante | [mondo.js](../src/mondo.js) | — | — | — |
| mondo | gettoni | [mondo.js](../src/mondo.js) · [gettone-scuola.js](../src/gettone-scuola.js) | 6 | 9 | [Bordi in rilievo, smalto e cristallo separati. La losanga rimane leggibile anche da dietro.](../prove/fogli/codex-anello.jpg) |
| mondo | bandiera | [mondo.js](../src/mondo.js) | — | — | — |
| mondo | segnali | [mondo.js](../src/mondo.js) | — | — | — |
| mondo | arco | [mondo.js](../src/mondo.js) | — | — | — |
| mondo | striscia | [mondo.js](../src/mondo.js) | — | — | — |
| oggetti | vela | [oggetti.js](../src/oggetti.js) | — | — | — |
| oggetti | festoni | [oggetti.js](../src/oggetti.js) | — | — | — |
| oggetti | arco | [oggetti.js](../src/oggetti.js) | — | — | — |
| oggetti | gatto | [oggetti.js](../src/oggetti.js) | — | — | — |
| sfide-disegno | riga | [sfide-disegno.js](../src/sfide-disegno.js) | — | — | — |
| sfide-disegno | palla | [sfide-disegno.js](../src/sfide-disegno.js) | — | — | — |
| segnali | alone | [segnali.js](../src/segnali.js) | — | — | — |
| arredo | cartina | [arredo.js](../src/arredo.js) | — | — | — |
| bordi | palina | [bordi.js](../src/bordi.js) | — | — | — |
| recinti | recinto | [recinti.js](../src/recinti.js) | — | — | — |
| recinti | cordone | [recinti.js](../src/recinti.js) | — | — | — |
| parco-neve | tubo | [parco-neve.js](../src/parco-neve.js) · [guide-parco.js](../src/guide-parco.js) | 6 | 9 | [Selle sotto il piano di scorrimento. Il tubo resta libero fra gli imbocchi.](../prove/fogli/codex-parco.jpg) |
| parco-neve | zolla | [parco-neve.js](../src/parco-neve.js) | — | — | — |
| parco-neve | righeIngresso | [parco-neve.js](../src/parco-neve.js) | — | — | — |
| parco-neve | righeAtterraggio | [parco-neve.js](../src/parco-neve.js) | — | — | — |
| archi | riga | [archi.js](../src/archi.js) | — | — | — |
| archi | pennellata | [archi.js](../src/archi.js) | — | — | — |
| gare-aperte | faro | [gare-aperte.js](../src/gare-aperte.js) | — | — | — |
| sorprese | fascio | [sorprese.js](../src/sorprese.js) | — | — | — |
| pietra | roccione | [pietra.js](../src/pietra.js) | — | — | — |
| pietra | arcoRoccia | [pietra.js](../src/pietra.js) · [sassi.js](../src/sassi.js) | — | — | — |
| sassi | gigante | [sassi.js](../src/sassi.js) | — | — | — |
| filari | chiome | [filari.js](../src/filari.js) · [bosco.dat](../public/racines/bosco.dat) | — | — | — |
| rilievo | terreno | [rilievo.js](../src/rilievo.js) · [rilievo.dat](../public/racines/rilievo.dat) · [aperto.js](../src/aperto.js) | — | — | — |
| paesaggio | versanti | [paesaggio.js](../src/paesaggio.js) · [lontano.js](../src/lontano.js) · [paesaggio.json](../public/racines/paesaggio.json) · [paesaggio.dat](../public/racines/paesaggio.dat) | — | — | — |

## Percorsi segreti e relativi oggetti

| Tipo | Modello | Fonte | Prima | Dopo | Verifica |
|---|---|---|---:|---:|---|
| percorso | La Slavina | [percorsi-segreti.js](../src/percorsi-segreti.js) | — | — | — |
| percorso | I Giganti di Pietra | [percorsi-segreti.js](../src/percorsi-segreti.js) | — | — | — |
| percorso | Grotta dei Cristalli | [percorsi-segreti.js](../src/percorsi-segreti.js) | — | — | — |
| percorso | Sentiero degli Gnomi | [percorsi-segreti.js](../src/percorsi-segreti.js) | — | — | — |
| percorso | Bosco del Capriolo | [percorsi-segreti.js](../src/percorsi-segreti.js) | — | — | — |
| percorso | La Serpentina | [percorsi-segreti.js](../src/percorsi-segreti.js) | — | — | — |
| percorso | Il Bosco che si Accende | [percorsi-segreti.js](../src/percorsi-segreti.js) | — | — | — |
| percorso | La Pista dell’Aurora | [percorsi-segreti.js](../src/percorsi-segreti.js) | — | — | — |
| percorso | Il Tubo di Ghiaccio | [percorsi-segreti.js](../src/percorsi-segreti.js) | — | — | — |
| percorso | Dietro la Cascata | [percorsi-segreti.js](../src/percorsi-segreti.js) | — | — | — |
| percorso | La Pista Dimenticata | [percorsi-segreti.js](../src/percorsi-segreti.js) | — | — | — |
| percorsi-porte | tronco | [percorsi-porte.js](../src/percorsi-porte.js) | — | — | — |
| percorsi-porte | cumulo | [percorsi-porte.js](../src/percorsi-porte.js) | — | — | — |
| percorsi-porte | lanterna | [percorsi-porte.js](../src/percorsi-porte.js) | — | — | — |
| percorsi-porte | telaio | [percorsi-porte.js](../src/percorsi-porte.js) | — | — | — |
| percorsi-porte | portale | [percorsi-porte.js](../src/percorsi-porte.js) | — | — | — |
| percorsi-porte | medaglione | [percorsi-porte.js](../src/percorsi-porte.js) | — | — | — |
| percorsi-porte | uscita | [percorsi-porte.js](../src/percorsi-porte.js) | — | — | — |
| percorsi-porte | baule | [percorsi-porte.js](../src/percorsi-porte.js) · [baule.js](../src/baule.js) · [monete.js](../src/monete.js) | 4 | 8 | [Doghe, ferri e maniglie con coperchio mobile.](../prove/fogli/codex-baule.jpg) |
| percorsi-porte | traccia | [percorsi-porte.js](../src/percorsi-porte.js) | — | — | — |
| percorsi-porte | Monete ferme nel baule | [percorsi-porte.js](../src/percorsi-porte.js) · [baule.js](../src/baule.js) · [monete.js](../src/monete.js) | 5 | 8 | [Il premio usa lo stesso conio dei gettoni di Racines.](../prove/fogli/codex-baule.jpg) |
| percorsi-porte | Premio in volo dal baule | [percorsi-porte.js](../src/percorsi-porte.js) · [baule.js](../src/baule.js) · [monete.js](../src/monete.js) | 5 | 8 | [Il premio usa lo stesso conio dei gettoni di Racines.](../prove/fogli/codex-baule.jpg) |
| bosco-segreto | gnomo | [bosco-segreto.js](../src/bosco-segreto.js) | — | — | — |
| bosco-segreto | casetta | [bosco-segreto.js](../src/bosco-segreto.js) · [casette-gnomi.js](../src/casette-gnomi.js) | 4 | 8 | [Tre porte a doghe con finestre, cerniere e simboli distinti.](../prove/fogli/codex-gnomi.jpg) |
| bosco-segreto | civetta | [bosco-segreto.js](../src/bosco-segreto.js) | — | — | — |
| bosco-segreto | dosso | [bosco-segreto.js](../src/bosco-segreto.js) | — | — | — |
| bosco-segreto | troncoCaduto | [bosco-segreto.js](../src/bosco-segreto.js) | — | — | — |
| bosco-segreto | arco | [bosco-segreto.js](../src/bosco-segreto.js) | — | — | — |
| vie-nascoste | fungo | [vie-nascoste.js](../src/vie-nascoste.js) | — | — | — |
| vie-nascoste | lucciola | [vie-nascoste.js](../src/vie-nascoste.js) | — | — | — |
| vie-nascoste | alberiPiegati | [vie-nascoste.js](../src/vie-nascoste.js) | — | — | — |
| vie-nascoste | aurora | [vie-nascoste.js](../src/vie-nascoste.js) | — | — | — |
| vie-nascoste | skilift | [vie-nascoste.js](../src/vie-nascoste.js) | — | — | — |
| vie-nascoste | fune | [vie-nascoste.js](../src/vie-nascoste.js) | — | — | — |
| vie-nascoste | ancora | [vie-nascoste.js](../src/vie-nascoste.js) | — | — | — |
| vie-nascoste | slalom | [vie-nascoste.js](../src/vie-nascoste.js) | — | — | — |
| vie-nascoste | steccato | [vie-nascoste.js](../src/vie-nascoste.js) | — | — | — |
| vie-nascoste | baracca | [vie-nascoste.js](../src/vie-nascoste.js) | — | — | — |
| vie-nascoste | cronometro | [vie-nascoste.js](../src/vie-nascoste.js) | — | — | — |
| vie-nascoste | sci | [vie-nascoste.js](../src/vie-nascoste.js) | — | — | — |
| grotta | cristallo | [grotta.js](../src/grotta.js) | — | — | — |
| grotta | ghiacciolo | [grotta.js](../src/grotta.js) | — | — | — |
| grotta | fascio | [grotta.js](../src/grotta.js) | — | — | — |
| galleria | linguaDiGhiaccio | [galleria.js](../src/galleria.js) | — | — | — |
| galleria | gemma | [galleria.js](../src/galleria.js) | — | — | — |
| galleria | nicchia | [galleria.js](../src/galleria.js) | — | — | — |
| galleria | ghiacciolo | [galleria.js](../src/galleria.js) | — | — | — |
| slavina | fronte | [slavina.js](../src/slavina.js) | — | — | — |
| slavina | crepa | [slavina.js](../src/slavina.js) | — | — | — |
| slavina | coltre | [slavina.js](../src/slavina.js) | — | — | — |
| slavina | blocco | [slavina.js](../src/slavina.js) | — | — | — |
| yeti | palla | [yeti.js](../src/yeti.js) | — | — | — |
| yeti | orma | [yeti.js](../src/yeti.js) | — | — | — |
| yeti | zampata | [yeti.js](../src/yeti.js) | — | — | — |
| stranezze | occhialiPupazzo | [stranezze.js](../src/stranezze.js) | — | — | — |
| stranezze | scintille | [stranezze.js](../src/stranezze.js) | — | — | — |
| strane-forme | fascio | [strane-forme.js](../src/strane-forme.js) | — | — | — |
| animali | boccone | [animali.js](../src/animali.js) | — | — | — |
| animali-disegno | pelo | [animali-disegno.js](../src/animali-disegno.js) | — | — | — |
| animali-disegno | ciuffi | [animali-disegno.js](../src/animali-disegno.js) | — | — | — |

## Mezzi, rotture, tracce ed effetti nello spazio

| Tipo | Modello | Fonte | Prima | Dopo | Verifica |
|---|---|---|---:|---:|---|
| sfuse | Chiazze | [sfuse.js](../src/sfuse.js) | — | — | — |
| mobili | parti staccabili | [mobili.js](../src/mobili.js) | — | — | — |
| urti | sci sganciato | [urti.js](../src/urti.js) | — | — | — |
| mezzi | disco | [mezzi.js](../src/mezzi.js) | — | — | — |
| mezzi | discoT | [mezzi.js](../src/mezzi.js) | — | — | — |
| mezzi | fascio | [mezzi.js](../src/mezzi.js) | — | — | — |
| armi | scia | [armi.js](../src/armi.js) | — | — | — |
| granate | cratere | [granate.js](../src/granate.js) | — | — | — |
| granate | anello | [granate.js](../src/granate.js) | — | — | — |
| granate | onda | [granate.js](../src/granate.js) | — | — | — |
| armi-fatte | leva | [armi-fatte.js](../src/armi-fatte.js) | — | — | — |
| armi-fatte | spoletta | [armi-fatte.js](../src/armi-fatte.js) | — | — | — |
| armi-fatte | anello | [armi-fatte.js](../src/armi-fatte.js) | — | — | — |
| armi-fatte | fibbia | [armi-fatte.js](../src/armi-fatte.js) | — | — | — |
| armi-fatte | pulsante | [armi-fatte.js](../src/armi-fatte.js) | — | — | — |
| armi-fatte | miccia | [armi-fatte.js](../src/armi-fatte.js) | — | — | — |
| frammento | tubo | [schegge.js](../src/schegge.js) | — | — | — |
| frammento | asse | [schegge.js](../src/schegge.js) | — | — | — |
| frammento | lamiera | [schegge.js](../src/schegge.js) | — | — | — |
| frammento | coccio | [schegge.js](../src/schegge.js) | — | — | — |
| frammento | sci | [schegge.js](../src/schegge.js) | — | — | — |
| frammento | bastone | [schegge.js](../src/schegge.js) | — | — | — |
| frammento | cappello | [schegge.js](../src/schegge.js) | — | — | — |
| frammento | ramo | [schegge.js](../src/schegge.js) | — | — | — |
| frammento | ramoNudo | [schegge.js](../src/schegge.js) | — | — | — |
| frammento | ramoCiuffo | [schegge.js](../src/schegge.js) | — | — | — |
| frammento | stecco | [schegge.js](../src/schegge.js) | — | — | — |
| frammento | ciocco | [schegge.js](../src/schegge.js) | — | — | — |
| impronta sulla neve | zoccolo | [animali-tracce.js](../src/animali-tracce.js) | — | — | — |
| impronta sulla neve | zampa | [animali-tracce.js](../src/animali-tracce.js) | — | — | — |
| impronta sulla neve | lepre | [animali-tracce.js](../src/animali-tracce.js) | — | — | — |
| impronta sulla neve | uccello | [animali-tracce.js](../src/animali-tracce.js) | — | — | — |
| impronta sulla neve | solco | [animali-tracce.js](../src/animali-tracce.js) | — | — | — |
| impronta sulla neve | goccia | [animali-tracce.js](../src/animali-tracce.js) | — | — | — |
| impronta sulla neve | pozza | [animali-tracce.js](../src/animali-tracce.js) | — | — | — |
| impronta sulla neve | tana | [animali-tracce.js](../src/animali-tracce.js) | — | — | — |
| impronta sulla neve | scarpone | [animali-tracce.js](../src/animali-tracce.js) | — | — | — |
| muso articolato | cervo | [animali-musi.js](../src/animali-musi.js) | 6 | 8 | [Profilo più continuo tra fronte e canna nasale. Verificare al buio e mentre bruca.](../prove/fogli/codex-animali-musi.jpg) |
| muso articolato | capriolo | [animali-musi.js](../src/animali-musi.js) | 6 | 8 | [Profilo più continuo tra fronte e canna nasale. Verificare al buio e mentre bruca.](../prove/fogli/codex-animali-musi.jpg) |
| muso articolato | camoscio | [animali-musi.js](../src/animali-musi.js) | 6 | 8 | [Profilo più continuo tra fronte e canna nasale. Verificare al buio e mentre bruca.](../prove/fogli/codex-animali-musi.jpg) |
| muso articolato | stambecco | [animali-musi.js](../src/animali-musi.js) | 6 | 8 | [Profilo più continuo tra fronte e canna nasale. Verificare al buio e mentre bruca.](../prove/fogli/codex-animali-musi.jpg) |
| muso articolato | volpe | [animali-musi.js](../src/animali-musi.js) | 6 | 8 | [Profilo più continuo tra fronte e canna nasale. Verificare al buio e mentre bruca.](../prove/fogli/codex-animali-musi.jpg) |
| muso articolato | lupo | [animali-musi.js](../src/animali-musi.js) | — | — | — |
| fumo | fumo | [fumo.js](../src/fumo.js) | — | — | — |
| fumo | fuoco | [fumo.js](../src/fumo.js) | — | — | — |
| fumo | scintilla | [fumo.js](../src/fumo.js) | — | — | — |
| impronta | corpo | [impronta.js](../src/impronta.js) | — | — | — |
| finale | macchia | [finale.js](../src/finale.js) | — | — | — |
| tracce | scia | [tracce.js](../src/tracce.js) | — | — | — |
| solchi | solco | [solchi.js](../src/solchi.js) | — | — | — |
| zolle | zolla | [zolle.js](../src/zolle.js) | — | — | — |
| spruzzi | granello | [spruzzi.js](../src/spruzzi.js) | — | — | — |
| sangue | goccia | [sangue.js](../src/sangue.js) | — | — | — |
| festa | coriandoli | [festa.js](../src/festa.js) | — | — | — |
| notte | stelle | [notte.js](../src/notte.js) | — | — | — |
| notte | cupola | [notte.js](../src/notte.js) | — | — | — |
| notturna | pozza | [notturna.js](../src/notturna.js) | — | — | — |
| notturna | fiocchi | [notturna.js](../src/notturna.js) | — | — | — |
| meteo | precipitazioni | [meteo.js](../src/meteo.js) | — | — | — |
| vento | folata | [vento.js](../src/vento.js) | — | — | — |
| palle-neve | pallaPigiata | [palle-neve.js](../src/palle-neve.js) | — | — | — |
| palle-neve | PallaInMano | [palle-neve.js](../src/palle-neve.js) | — | — | — |
| palle-neve | Rotolone | [palle-neve.js](../src/palle-neve.js) | — | — | — |
| palle-neve | schianto | [palle-neve.js](../src/palle-neve.js) | — | — | — |
| palle-neve | buco | [palle-neve.js](../src/palle-neve.js) | — | — | — |
| palle-neve | Fronte | [palle-neve.js](../src/palle-neve.js) | — | — | — |

## Mezzi di pista, soccorso e tracce sulla neve

| Tipo | Modello | Fonte | Prima | Dopo | Verifica |
|---|---|---|---:|---:|---|
| gatto delle nevi | pista | [gatti.js](../src/gatti.js) · [mezzi-visti.js](../src/mezzi-visti.js) · [autisti.js](../src/autisti.js) | — | — | — |
| gatto delle nevi | verricello | [gatti.js](../src/gatti.js) · [mezzi-visti.js](../src/mezzi-visti.js) · [autisti.js](../src/autisti.js) | — | — | — |
| gatto delle nevi | navetta | [gatti.js](../src/gatti.js) · [mezzi-visti.js](../src/mezzi-visti.js) · [autisti.js](../src/autisti.js) | — | — | — |
| motoslitta | sportiva 1 | [slitte.js](../src/slitte.js) · [mezzi-visti.js](../src/mezzi-visti.js) · [autisti.js](../src/autisti.js) | — | — | — |
| motoslitta | sportiva 2 | [slitte.js](../src/slitte.js) · [mezzi-visti.js](../src/mezzi-visti.js) · [autisti.js](../src/autisti.js) | — | — | — |
| motoslitta | sportiva 3 | [slitte.js](../src/slitte.js) · [mezzi-visti.js](../src/mezzi-visti.js) · [autisti.js](../src/autisti.js) | — | — | — |
| motoslitta | montagna 1 | [slitte.js](../src/slitte.js) · [mezzi-visti.js](../src/mezzi-visti.js) · [autisti.js](../src/autisti.js) | — | — | — |
| motoslitta | montagna 2 | [slitte.js](../src/slitte.js) · [mezzi-visti.js](../src/mezzi-visti.js) · [autisti.js](../src/autisti.js) | — | — | — |
| motoslitta | montagna 3 | [slitte.js](../src/slitte.js) · [mezzi-visti.js](../src/mezzi-visti.js) · [autisti.js](../src/autisti.js) | — | — | — |
| gatti | pistone | [gatti.js](../src/gatti.js) | — | — | — |
| gatti | costola | [gatti.js](../src/gatti.js) | — | — | — |
| gatti | ruota | [gatti.js](../src/gatti.js) | — | — | — |
| gatti | vetri | [gatti.js](../src/gatti.js) | — | — | — |
| gatti | interno | [gatti.js](../src/gatti.js) | — | — | — |
| slitte | molla | [slitte.js](../src/slitte.js) | — | — | — |
| cannoni | galaverna | [cannoni.js](../src/cannoni.js) | — | — | — |
| cannoni | ghiaccioli | [cannoni.js](../src/cannoni.js) | — | — | — |
| cannoni | piede | [cannoni.js](../src/cannoni.js) | — | — | — |
| neve programmata | pennacchio | [getto.js](../src/getto.js) | — | — | — |
| incendio | lingua di fiamma | [incendio.js](../src/incendio.js) | — | — | — |
| incendio | sbuffo di fumo | [incendio.js](../src/incendio.js) | — | — | — |
| incendio | segno di bruciatura | [incendio.js](../src/incendio.js) | — | — | — |
| gatto delle nevi | accumulo sulla lama | [neve-lama.js](../src/neve-lama.js) | — | — | — |
| neve spostata | rilievo deformabile | [neve-mossa.js](../src/neve-mossa.js) | — | — | — |
| impronta sulla neve | slitta | [orme-mezzi.js](../src/orme-mezzi.js) | — | — | — |
| impronta sulla neve | montagna | [orme-mezzi.js](../src/orme-mezzi.js) | — | — | — |
| impronta sulla neve | cingoli | [orme-mezzi.js](../src/orme-mezzi.js) | — | — | — |
| impronta sulla neve | battuta | [orme-mezzi.js](../src/orme-mezzi.js) | — | — | — |
| ghiaccio del lago | lastra | [peso.js](../src/peso.js) | — | — | — |
| ghiaccio del lago | apertura | [peso.js](../src/peso.js) | — | — | — |
| ghiaccio del lago | crepe | [peso.js](../src/peso.js) | — | — | — |
| ghiaccio del lago | orlo | [peso.js](../src/peso.js) | — | — | — |
| sci lasciati | asta | [sci-lasciati.js](../src/sci-lasciati.js) | — | — | — |
| sci lasciati | bandierina | [sci-lasciati.js](../src/sci-lasciati.js) | — | — | — |
| sci lasciati | segnale luminoso | [sci-lasciati.js](../src/sci-lasciati.js) | — | — | — |
| sci lasciati | sci e bastoni posati | [sci-lasciati.js](../src/sci-lasciati.js) | — | — | — |
| sci lasciati | tavola posata | [sci-lasciati.js](../src/sci-lasciati.js) | — | — | — |
| soccorso in pista | sci a croce | [soccorsi-pista.js](../src/soccorsi-pista.js) | — | — | — |
| pieghevoli | snodo | [pieghevoli.js](../src/pieghevoli.js) | — | — | — |
| pieghevoli | telaio | [pieghevoli.js](../src/pieghevoli.js) | — | — | — |
| spina-chiosco | leva | [spina-chiosco.js](../src/spina-chiosco.js) | — | — | — |

## Trasporti

| Tipo | Modello | Fonte | Prima | Dopo | Verifica |
|---|---|---|---:|---:|---|
| paese | fermata del bus | [fermata.js](../src/fermata.js) | 0 | 8 | [Prima non c'era. Forma e posto dalla veduta aerea; interno, retro e orari sono stimati.](../prove/fogli/rifugi-dic-2-paese-prima-dopo.jpg) |
| paese | parcheggi | [paese.js](../src/paese.js) | 6 | 8 | [Quattro piazzali veri aggiunti. Mancano le macchine lungo la strada del rio.](../prove/fogli/rifugi-dic-2-paese-prima-dopo.jpg) |

## Après-ski e terrazze

| Tipo | Modello | Fonte | Prima | Dopo | Verifica |
|---|---|---|---:|---:|---|
| après | botte | [arredi-fini.js](../src/arredi-fini.js) | 2 | 9 | [Ventidue doghe col ventre, sei cerchi ribattuti, fondo incassato e cocchiume.](../prove/fogli/apres-legno.jpg) |
| après | catasta di legna | [arredi-fini.js](../src/arredi-fini.js) | 2 | 9 | [Ceppi spaccati incastrati uno per uno, con anelli, crepe e corteccia. Prima era un disegno su un pannello.](../prove/fogli/apres-legno.jpg) |
| après | tavolo tondo e sedie | [arredi-fini.js](../src/arredi-fini.js) | 2 | 8 | [Telaio di tubo e trecce vere. La trama dello schienale è ancora larga vista da mezzo metro.](../prove/fogli/apres-legno.jpg) |
| après | palco | [arredi-fini.js](../src/arredi-fini.js) | 4 | 9 | [Assi separate con viti, angolare e lampadine sul bordo.](../prove/fogli/apres-legno.jpg) |
| après | lavagna | [arredi-fini.js](../src/arredi-fini.js) | 6 | 9 | [Dietro è chiusa, con cerniere, catenella e gessi. Prima si leggeva il menu a rovescio.](../prove/fogli/apres-legno.jpg) |
| après | lanterna | [arredi-fini.js](../src/arredi-fini.js) | 4 | 8 | [Braccio a ricciolo, tettuccio a due falde, crociere. Il ricciolo in cima è ancora sfaccettato.](../prove/fogli/apres-luci-griglia.jpg) |
| après | candela e tovaglia | [arredi-fini.js](../src/arredi-fini.js) | 2 | 8 | [Bugia smaltata, cera che cola, tovaglia tessuta coi lembi che cadono.](../prove/fogli/apres-luci-griglia.jpg) |
| après | griglia | [arredi-fini.js](../src/arredi-fini.js) | 3 | 9 | [Graticola di tondini, brace che sfuma dal rosso alla cenere, salsicce arrostite.](../prove/fogli/apres-luci-griglia.jpg) |
| après | festone | [arredi-fini.js](../src/arredi-fini.js) | 3 | 8 | [Rami piegati lungo il cavo, con fiocco e luci. Gli aghi sono ancora un disegno su lamine: si vede sotto il mezzo metro.](../prove/fogli/apres-luci-griglia.jpg) |
| après | lucine | [arredi-fini.js](../src/arredi-fini.js) | 3 | 9 | [Lampadine a goccia col portalampada al posto degli ottaedri.](../prove/fogli/apres-luci-griglia.jpg) |
| après | stufa a fungo | [arredi-fini.js](../src/arredi-fini.js) | 4 | 9 | [Rete fitta, manopola, cappello col bordo e neve posata. Prima la neve era un foglio sghembo.](../prove/fogli/apres-caldo-acqua.jpg) |
| après | alberello in vaso | [arredi-fini.js](../src/arredi-fini.js) | 3 | 8 | [Diciassette giri di rami, il tronco non si vede più. Gli aghi restano lamine da vicinissimo.](../prove/fogli/apres-caldo-acqua.jpg) |
| après | acqua della tinozza | [tinozza.js](../src/tinozza.js) | 4 | 9 | [Onde vere e bollicine fini al posto dei bolli bianchi. Il bordo resta fermo sul legno.](../prove/fogli/apres-caldo-acqua.jpg) |
| après | tavolo che crolla | [crolli.js](../src/crolli.js) | 5 | 9 | [Assi separate, traverse, piedini e viti.](../prove/fogli/apres-caldo-acqua.jpg) |
| après | piatto servito | [piatto-vicino.js](../src/piatto-vicino.js) | 2 | 8 | [Porcellana col fondo chiuso e il filetto, würstel coi tagli, crauti a fili, senape. I canederli hanno ancora qualche faccetta e speck a triangolini.](../prove/fogli/apres-piatti.jpg) |
| après | cassa del chiosco | [cassa-chiosco.js](../src/cassa-chiosco.js) | 4 | 9 | [Fregi, medaglione, cassetto, manovella, importo leggibile dai due lati. I tasti sono ancora un po' sfaccettati dal lato dell'oste.](../prove/fogli/apres-banco.jpg) |
| après | macchina del caffè | [caffe-chiosco.js](../src/caffe-chiosco.js) | 3 | 9 | [Due gruppi coi portafiltri interi, griglia, manometro con le tacche, lance del vapore, tazzine col manico.](../prove/fogli/apres-banco.jpg) |

## Persone in pista e nella storia

| Tipo | Modello | Fonte | Prima | Dopo | Verifica |
|---|---|---|---:|---:|---|
| gente | visi-capelli-donna | [volti.js](../src/volti.js) | 4 | 8 | [Pelle ridipinta, lineamenti piu dolci, ciglia a peli, ciocche pettinate dalla riga; restano poche forme di viso di base e attaccatura un po netta con la coda](../prove/fogli/persone-visi-capelli.jpg) |
| gente | barbe-vento | [capelli.js](../src/capelli.js) | 5 | 8 | [Barbe piene e lunghe si piegano a ciocche con vento e movimento della testa; col vento forte sotto il labbro si vede la pelle](../prove/fogli/persone-barbe-vento.jpg) |
| gente | boccale-borraccia | [bevute.js](../src/bevute.js) | 5 | 8 | [Vetro con lenti e gocce, birra in piano, schiuma, borraccia col tappo appeso; restano vecchi il vassoio e i boccali fissi delle terrazze](../prove/fogli/persone-bevute-gioco.jpg) |
| gente | corpi-in-costume | [corpo-nudo.js](../src/corpo-nudo.js) | 3 | 8 | [Corpi rifatti in un pezzo solo, donna con forme sue, pelle uguale al viso; restano il gradino al polso e il cavallo dei pantaloncini](../prove/fogli/persone-corpi-costume.jpg) |
| scarponi | gente vicina | [scarpe-gente.js](../src/scarpe-gente.js) | 4 | 9 | [Lo stesso scarpone di chi gioca: punta tonda, linguetta larga, campitura sul fianco col nome, leve di traverso al piede.](../prove/fogli/recupero-scarponi-gente.jpg) |
| scarponi | gente media | [gusci-pista.js](../src/gusci-pista.js) | 4 | 9 | [Stessa forma e stessi colori, scarto di sagoma sotto il 3 per cento.](../prove/fogli/recupero-scarponi-gente.jpg) |
| scarponi | sagome lontane | [sagome-scarponi.js](../src/sagome-scarponi.js) | 5 | 9 | [Punta tonda e collo scavato, colori uguali avvicinandosi.](../prove/fogli/recupero-scarponi-pista.jpg) |
| gente | stoffe in pista | [luce-stoffa.js](../src/luce-stoffa.js) | 6 | 8 | [Tinte da filato, orlo pulito, stesse lenti e stessi calzoni a ogni distanza. Pieghe ancora deboli sul nero e a media distanza.](../prove/fogli/persone-stoffe-pista.jpg) |
| gente | gambe in pista | [pantaloni-sagome.js](../src/pantaloni-sagome.js) | 5 | 8 | [Gambe sotto le anche, pieghe che cadono, ghetta a ogni distanza. Da lontano la sagoma resta liscia.](../prove/fogli/persone-gambe-pista.jpg) |
| gente | vestiti della storia | [corpo-attore.js](../src/corpo-attore.js) | 5 | 8 | [Piumini a file piene e regolari, giacche stirate. Resta gonfia la manica a gomito molto chiuso.](../prove/fogli/persone-vestiti-storia.jpg) |
| gente | cose in mano nella storia | [cose-attori.js](../src/cose-attori.js) | 3 | 8 | [Boccale preso dal manico e portato alla bocca, thermos vero, cartina di carta piegata. Telecamera, quaderno e palla sono ancora quelli vecchi.](../prove/fogli/persone-prese-storia.jpg) |
| gente | maschera sul berretto | [attori.js](../src/attori.js) | 3 | 8 | [Maschera da sci con elastico sopra la lana, stanghette che arrivano all'orecchio.](../prove/fogli/persone-maschera-storia.jpg) |
| neve | colpi | [colpi.js](../src/colpi.js) | 2 | 8 | [La neve cade da ogni cosa urtata e lì resta spoglio. Le cornici modellate sopra i cartelli non si staccano ancora.](../prove/fogli/natura-colpi.jpg) |
| neve | bufera | [bufera.js](../src/bufera.js) | 4 | 8 | [Muri di neve, fiocchi coricati, cose e mobili leggeri che volano, vento che si sente. La gente alle feste continua a ballare come se niente fosse.](../prove/fogli/natura-bufera.jpg) |
| neve | orme sul legno | [orme-legno.js](../src/orme-legno.js) | 0 | 8 | [Suole coi tasselli, strisce di sci, neve portata col sereno; si riempiono nevicando. Sotto le strisce il legno resta un po' grigio.](../prove/fogli/natura-orme-legno.jpg) |

## Corpo in costume

| Tipo | Modello | Fonte | Prima | Dopo | Verifica |
|---|---|---|---:|---:|---|
| carne | braccio | [braccio.bin](../public/carne/braccio.bin) · [carne.js](../src/carne.js) | — | — | — |
| carne | gamba | [gamba.bin](../public/carne/gamba.bin) · [carne.js](../src/carne.js) | — | — | — |
| carne | lembo | [lembo.bin](../public/carne/lembo.bin) · [carne.js](../src/carne.js) | — | — | — |
| carne | torace | [torace.bin](../public/carne/torace.bin) · [carne.js](../src/carne.js) | — | — | — |
| carne | ventre | [ventre.bin](../public/carne/ventre.bin) · [carne.js](../src/carne.js) | — | — | — |

## Esterni dei rifugi e paese

| Tipo | Modello | Fonte | Prima | Dopo | Verifica |
|---|---|---|---:|---:|---|
| paese | insegne degli alberghi | [case-segni.js](../src/case-segni.js) | 4 | 8.5 | [Tutte leggibili di giorno e di sera, sul balcone o sulla torretta. Prima alcune erano nascoste o scure su scuro.](../prove/fogli/rifugi-alberghi-da-vicino.jpg) |
| rifugi | massi Edelweiss | [edelweiss.js](../src/edelweiss.js) | 3 | 8 | [Massi spaccati con gli strati e la neve che segue il sasso. Prima plastilina.](../prove/fogli/rifugi-alberghi-da-vicino.jpg) |
| strade | piazzale del passo | [strade.js](../src/strade.js) · [ciglio.js](../src/ciglio.js) | 3 | 8 | [Asfalto bagnato, neve battuta e ghiaino. Il bordo della strada resta un po' dritto.](../prove/fogli/rifugi-alberghi-da-vicino.jpg) |
| rifugi | Flecknerhütte fuori | [rifugi-veri.js](../src/rifugi-veri.js) | 6 | 8.5 | [Casa bassa e larga, veranda di assi grigie, terrazza a ponente come dal satellite. Stimati i lati nord ed est.](../prove/fogli/rifugi-dic-6-fleckner-prima-dopo.jpg) |
| rifugi | Jaufenalm fuori | [rifugi-veri.js](../src/rifugi-veri.js) | 6.5 | 8.5 | [Terrazza dritta lungo il frontone, fienile a mezzogiorno, ripiano col muretto e uscita libera. Stimato il lato nord.](../prove/fogli/rifugi-dic-7-jaufen-prima-dopo.jpg) |
| rifugi | Edelweisshütte fuori | [edelweiss.js](../src/edelweiss.js) | 5 | 9 | [Ponte di larice a ventaglio, vetrate piegate, terrazza bassa, passerella e portale come dal satellite. Stimati i sostegni e il posto esatto del portale.](../prove/fogli/rifugi-dic-8-edelweiss-prima-dopo.jpg) |
| paese | macchine | [auto.js](../src/auto.js) | 6 | 8 | [Targhe italiane inventate, cerchi e passaruota tondi, sale e fango sulla vernice opaca. I modelli di partenza restano semplici negli interni.](../prove/fogli/rifugi-20-macchine.jpg) |
| paese | strada | [strade.js](../src/strade.js) | 6 | 8 | [Marciapiede, strisce, fermata, lampioni, cartelli, sale e bagnato; gente che va in biglietteria, al pulmino e a spasso.](../prove/fogli/rifugi-21-paese.jpg) |
| paese | vialetti | [paese.js](../src/paese.js) | 5 | 8 | [Porfido bagnato, neve pestata, sponde a zolle; prima strisce grigie sfocate bucate dal terreno](../prove/fogli/rifugi-24-vialetti-e-strade.jpg) |
| paese | bordo-strada | [ciglio.js](../src/ciglio.js) | 5 | 7.5 | [Poltiglia, ghiaino e banco dello spazzaneve; prima un cordone liscio](../prove/fogli/rifugi-24-vialetti-e-strade.jpg) |
| paese | alberi | [alberi-paese.js](../src/alberi-paese.js) | 4 | 8 | [Rive del torrente, siepi e alberi soli come dal satellite; le latifoglie sono larici](../prove/fogli/rifugi-25-alberi-veri.jpg) |
| paese | neve sotto i tetti | [caduta-tetti.js](../src/caduta-tetti.js) | 4 | 8 | [Mucchi tondi con pezzi interi mezzi affondati, al posto delle lastre a spigoli.](../prove/fogli/paese-da-vicino.jpg) |
| paese | strade di notte | [marciapiedi.js](../src/marciapiedi.js) | 3 | 8 | [46 lampioni in più, bracci verso la strada, luce su neve e asfalto. Niente ombre proprie.](../prove/fogli/paese-da-vicino.jpg) |
| paese | muri | [casa.js](../src/casa.js) | 6 | 8 | [Ombra uniforme fra le finestre, senza spicchi a triangolo.](../prove/fogli/paese-da-vicino.jpg) |
| paese | scritte degli alberghi | [case-segni.js](../src/case-segni.js) | 4 | 7.5 | [Faretti sopra le sette scritte; al Seeber lettere chiare fuori dalle fioriere. Guardata da vicino solo questa.](../prove/fogli/paese-da-vicino.jpg) |
| gente | interni macchine e parcheggi | [abitacolo.js](../src/abitacolo.js) · [abitacoli.json](../public/auto/abitacoli.json) · [abitacoli.bin](../public/auto/abitacoli.bin) | 5 | 8 | [abitacoli veri con oggetti, vetri che riflettono il paese, nessuna macchina sulla strada](../prove/fogli/rifugi-23-interni-macchine.jpg) |

## Persone nella scena

| Tipo | Modello | Fonte | Prima | Dopo | Verifica |
|---|---|---|---:|---:|---|
| gente | trecce | [capelli.js](../src/capelli.js) | 5 | 8 | [Nascono dai capelli](../prove/fogli/persone-trecce-cappuccio.jpg) |
| gente | cappuccio-abbassato | [cappuccio-giacca.js](../src/cappuccio-giacca.js) | 4 | 8 | [Stoffa simulata, cuciture e orlo](../prove/fogli/persone-trecce-cappuccio.jpg) |
| gente | vestiti-donna | [persone-corpo.js](../src/persone-corpo.js) | 3 | 7 | [La stoffa cade dal petto e dietro](../prove/fogli/persone-vestiti-fianchi.jpg) |
| gente | fianchi | [persone-corpo.js](../src/persone-corpo.js) | 5 | 7 | [Linea unica dalla vita alla coscia](../prove/fogli/persone-vestiti-fianchi.jpg) |
| gente | persone-capelli-lontani | [telo-capelli.js](../src/telo-capelli.js) | 3 | 7 | [Oltre i 5 metri lunghi, caschetto, coda, chignon e trecce sono un telo chiuso, senza strisce né buchi. Le punte del caschetto sono ancora un po' squadrate.](../prove/fogli/persone-capelli-lontani.jpg) |
| gente | riprese-vicine | [regia.js](../src/regia.js) | 4 | 8 | [Dialoghi a figura intera, soprattutto col telefono in piedi. In orizzontale chi gioca sta di lato, tagliato dal bordo.](../prove/fogli/riprese-piu-larghe.jpg) |
| gente | impronte-scarponi | [passi-neve.js](../src/passi-neve.js) | 0 | 8 | [Suola incisa con risalti, pareti in ombra e orlo smosso, a ogni livello di qualità. Al banco c'è la fila di passi con cui si arriva. Per le altre persone vedi impronte-tutti.](../prove/fogli/impronte-scarponi.jpg) |
| gente | impronte-tutti | [orme-gente.js](../src/orme-gente.js) | 0 | 8 | [Chi cammina, scappa o sta in piedi sulla neve lascia le orme, con lo stesso disegno di chi gioca ma più leggero. Non sull'asfalto; sul legno ci pensa orme-legno.js.](../prove/fogli/impronte-tutti.jpg) |

## Stazione e tracciati nel bosco

| Tipo | Modello | Fonte | Prima | Dopo | Verifica |
|---|---|---|---:|---:|---|
| stazioni di sera | luci | [stazioni.js](../src/stazioni.js) · [luce.js](../src/luce.js) · [arredo.js](../src/arredo.js) | 6 | 9 | [Le lampade illuminano davvero imbarchi, garitte, rimesse e salone. Nessuna fa ombre proprie.](../prove/fogli/stazioni-di-sera.jpg) |
| stazioni di sera | tabellone e cartina | [cartelli.js](../src/cartelli.js) · [sostanze.js](../src/sostanze.js) · [stazioni.js](../src/stazioni.js) | 5 | 9 | [Il tabellone a led resta acceso e non riflette la luna; plafoniera sulla cartina.](../prove/fogli/stazioni-di-sera.jpg) |
| stazione | finestre-nastro | [stazioni.js](../src/stazioni.js) | 3 | 8 | [Vetro scuro con telaio, ante e davanzale al posto dei riquadri bianchi](../prove/fogli/rifugi-26-stazione-finestre.jpg) |
| bosco | posizioni | [alberi.dat](../public/racines/alberi.dat) · [aperto.js](../src/aperto.js) | 3 | 9 | [Ogni albero dove sta davvero: rilievo laser della Provincia e foto aerea 2023. Le specie restano decise dalla quota.](../prove/fogli/rifugi-27-alberi-montagna.jpg) |
| piste | tracciati | [mappa.json](../public/racines/mappa.json) · [aperto.js](../src/aperto.js) | 5 | 8 | [Nel bosco centro e larghezza seguono il corridoio vero. Sui prati alti resta la larghezza fissa.](../prove/fogli/rifugi-28-piste-vere.jpg) |

## Esterni, luci e paesaggio

| Tipo | Modello | Fonte | Prima | Dopo | Verifica |
|---|---|---|---:|---:|---|
| esterni | insegne dei rifugi | [lettere.js](../src/lettere.js) | 5 | 9 | [Lettere scolpite con lo smusso su tavole sagomate. I faretti non fanno ancora luce sul muro.](../prove/fogli/rifugi-insegne-vetri.jpg) |
| esterni | stanze dietro i vetri | [sostanze.js](../src/sostanze.js) | 4 | 8.5 | [Dieci stanze costruite in 3D, in scala e con la profondità. Molto di sbieco le righe del pavimento si piegano un poco.](../prove/fogli/rifugi-insegne-vetri.jpg) |
| esterni | striscione e bandierine | [striscione.js](../src/striscione.js) | 3 | 8.5 | [Tela appesa al cavo coi moschettoni, la muove il vento del posto.](../prove/fogli/striscione-vento.jpg) |
| esterni | facciata a valle | [facciata-valle.js](../src/facciata-valle.js) | 6 | 8.5 | [Finestre a nastro con le tende a lamelle, scossalina, pluviali, lampade. Gli uffici dietro restano semplici.](../prove/fogli/stazioni-esterni.jpg) |
| esterni | vele a monte | [stazioni.js](../src/stazioni.js) | 4 | 8.5 | [Vele a goccia con stecca e base, mosse dal vento.](../prove/fogli/stazioni-esterni.jpg) |
| bosco | specie | [alberi.js](../src/alberi.js) | 4 | 7 | [Specie dalla foto all'infrarosso e dalla carta dei boschi della Provincia; latifoglie lungo torrente, strada e siepi. Manca la forma di una latifoglia spoglia: per ora è il larice.](../prove/fogli/rifugi-30-specie.jpg) |
| piste | prati-alti | [mappa.json](../public/racines/mappa.json) | 5 | 9 | [Larghezza e centro dal registro ufficiale delle piste, dal terreno spianato visto dal laser e dai cespugli nella foto. Isole fuori pista rispettate.](../prove/fogli/rifugi-29-piste-alte.jpg) |
| esterni | steccati e ringhiere | [steccati-paese.js](../src/steccati-paese.js) | 4 | 8.5 | [Pali e mezzi tronchi uno diverso dall'altro, stanghe sfalsate e inchiodate, neve a mucchi. Da lontano resta la versione semplice.](../prove/fogli/steccati-portali.jpg) |
| esterni | transenne e casotti | [stazioni.js](../src/stazioni.js) | 4 | 8.5 | [Transenne coi piedi e le sbarre tonde, casotto di tavole vere coi cantonali.](../prove/fogli/steccati-portali.jpg) |
| percorsi | portali | [percorsi-porte.js](../src/percorsi-porte.js) | 4 | 8 | [Corteccia, anelli sulla testa segata, sassi scolpiti, tabella di tavole. Il fusto è liscio di profilo: la corteccia è disegnata, non scavata.](../prove/fogli/steccati-portali.jpg) |
| rifugi | braciere Rinneralm | [arredi-fini.js](../src/arredi-fini.js) | 3 | 8.5 | [Fuoco a lingue, tizzoni, cappa e piastre imbullonate. La fiamma non illumina ancora la gente attorno.](../prove/fogli/steccati-portali.jpg) |
| esterni | bandiere | [bandiere.js](../src/bandiere.js) | 3 | 8.5 | [Stoffa cucita che pende con la calma, si apre con la brezza e si tende in bufera. Quella di un'asta non tocca mai l'asta né si attorciglia.](../prove/fogli/bandiere-vento.jpg) |
| festa | lampadine e pali | [festa.js](../src/festa.js) | 4 | 8 | [Vetro dipinto col portalampada, pali di larice con la corteccia. Le lampadine non colorano ancora le assi sotto.](../prove/fogli/bandiere-vento.jpg) |
| rifugi | finestre di notte | [lumi.js](../src/lumi.js) | 2 | 8.5 | [Stanze calde che si leggono da fuori, qualche finestra dorme. Prima spente o bruciate a macchie.](../prove/fogli/notte-lumi.jpg) |
| rifugi | fuochi, lanterne e stufe | [focolare.js](../src/focolare.js) · [lanterne.js](../src/lanterne.js) · [fiamme.js](../src/fiamme.js) | 3 | 8 | [Schiariscono neve, muri e gente e il fuoco trema. Non fanno ombre proprie.](../prove/fogli/notte-lumi.jpg) |

## Geometrie e varianti fuori catalogo

| Tipo | Modello | Fonte | Prima | Dopo | Verifica |
|---|---|---|---:|---:|---|
| breccia | sezioni degli edifici danneggiati | [breccia.js](../src/breccia.js) | — | — | — |
| cabine-deposito | cabine in rimessa | [cabine-deposito.js](../src/cabine-deposito.js) | — | — | — |
| chiosco-rotto | cedimento del chiosco | [chiosco-rotto.js](../src/chiosco-rotto.js) | — | — | — |
| depositi-veri | deposito Calice e terrapieno | [depositi-veri.js](../src/depositi-veri.js) | — | — | — |
| enzian-bastione | piazzale e fioriera Enzian | [enzian-bastione.js](../src/enzian-bastione.js) | — | — | — |
| finiture | guscio, gronde e officina di stazione | [finiture.js](../src/finiture.js) | — | — | — |
| kalcher-fronte | portico e capriata Kalcher | [kalcher-fronte.js](../src/kalcher-fronte.js) | — | — | — |
| legno-tondo | stanghe e pali di legno | [legno-tondo.js](../src/legno-tondo.js) | — | — | — |
| pezzi-pilone | rulliere e passerelle | [pezzi-pilone.js](../src/pezzi-pilone.js) | — | — | — |
| pezzi-seggiola | giogo e poggiapiedi | [pezzi-seggiola.js](../src/pezzi-seggiola.js) | — | — | — |
| porta-viva | battenti mobili dei rifugi | [porta-viva.js](../src/porta-viva.js) | — | — | — |
| quadri-biglietteria | cartina e tabellone allo sportello | [quadri-biglietteria.js](../src/quadri-biglietteria.js) | — | — | — |
| rinforzi | contrassegni dei mezzi | [rinforzi.js](../src/rinforzi.js) | — | — | — |
| stubn-padiglione | padiglione vetrato | [stubn-padiglione.js](../src/stubn-padiglione.js) | — | — | — |
| telone | copertura del cassone | [telone.js](../src/telone.js) | — | — | — |
| tettoia-valle | tettoia e vano scala | [tettoia-valle.js](../src/tettoia-valle.js) | — | — | — |
| briciole-mucchi | granuli dei mucchi di neve | [briciole-mucchi.js](../src/briciole-mucchi.js) | — | — | — |
| colletti | neve ai piedi dei pali | [colletti.js](../src/colletti.js) | — | — | — |
| memoria-neve | persistenza dei solchi | [memoria-neve.js](../src/memoria-neve.js) | — | — | — |
| rametti | aghi e legno dei rametti | [rametti.js](../src/rametti.js) · [natura-rami.js](../src/natura-rami.js) · [alberi.js](../src/alberi.js) | — | — | — |
| scorza | superficie di tronchi, tavole e sassi | [scorza.js](../src/scorza.js) | — | — | — |
| frantumi | frammenti in volo | [frantumi.js](../src/frantumi.js) | — | — | — |
| spaccato | sezioni dei materiali | [spaccato.js](../src/spaccato.js) | — | — | — |
| spari | particelle e lampi | [spari.js](../src/spari.js) | — | — | — |
| sangue-muri | tracce sulle superfici | [sangue-muri.js](../src/sangue-muri.js) | — | — | — |
| sci-sganciati | sci dopo il distacco | [sci-sganciati.js](../src/sci-sganciati.js) · [lotta.js](../src/lotta.js) | — | — | — |
| manette | bracciali ai polsi | [manette.js](../src/manette.js) | — | — | — |
| mirino | tacche in movimento | [mirino.js](../src/mirino.js) | — | — | — |
| arti | arti articolati e distacco | [arti.js](../src/arti.js) | — | — | — |
| arti-fini | raccordo dei capi dopo il distacco | [arti-fini.js](../src/arti-fini.js) | — | — | — |
| mozzato | sezioni degli arti | [mozzato.js](../src/mozzato.js) | — | — | — |
| pistola-servizio | luce di servizio | [pistola-servizio.js](../src/pistola-servizio.js) | — | — | — |
| refurtiva | attrezzatura recuperata | [refurtiva.js](../src/refurtiva.js) | — | — | — |
| rotti | oggetti danneggiati e lenti | [rotti.js](../src/rotti.js) | — | — | — |
| scorte-forme | baule e supporti | [scorte-forme.js](../src/scorte-forme.js) | — | — | — |
| testa-nuda | casco e mascherina sganciati | [testa-nuda.js](../src/testa-nuda.js) | — | — | — |
| in-mano | oggetti dei passanti sulla pista | [in-mano.js](../src/in-mano.js) | — | — | — |
