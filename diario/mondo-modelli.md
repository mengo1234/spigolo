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
