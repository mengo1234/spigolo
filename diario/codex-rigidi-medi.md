# Scarponi da sci degli NPC a dettaglio medio

A persone: in `src/scarpe-gente.js` e `src/leve-gente.js` ho modificato il solo scarpone rigido di livello 1. Restano fermi le ossa, i pesi, l'impronta, gli attacchi, le tinte e la selezione dei livelli. Lavoro basato su `5a8f132`, aggiornato a `origin/main` `7f8bb48`. Non occorre applicare la modifica per gli snowboarder per provare gli sci.

A 16 m in Ultra il corpo di uno sciatore in pista usa già il livello 1. In modalità leggera è il modello che si incontra anche da vicino. Mancavano la patta fra i ganci, la nervatura a V e il perno laterale. Le piastrine piene mascheravano la forma delle leve. Ora il metatarso, il tallone e il collo del piede seguono il profilo del livello vicino. Le due leve inferiori hanno basi separate, staffa aperta, fulcro e dente. Le due superiori restano semplificate sotto la ghetta.

La pianta e il collo mantengono 18 sezioni, il polpaccio coperto ne usa 10 con un raccordo triangolato sui due assi. Tre anelli poco visibili cedono spazio ai dettagli. Il paio passa da 1.760 a 1.772 triangoli e da 1.492 a 1.574 vertici, 1.876 byte in più nei buffer, senza altri materiali o chiamate di disegno. Restano 7.768, 416 e 150 triangoli ai livelli 0, 2 e 3.

## Misure

- `node prove/rigidi-medi.mjs` confronta sei proiezioni ortogonali del piede sotto 112 mm, campionate a un millimetro. La differenza fra sagome è l'area non condivisa divisa per l'unione. Frontalmente scende dal 10,47% al 3,49% rispetto al livello 0. Nelle sei viste finali varia dall'1,67% al 3,49%. Cambia la classe di materiale sul 19,01–24,82% dell'unione, prima sul 34,11–56,59%. I riporti scuri del guscio coprono almeno 2.835 mm² proiettati, il metallo almeno 829 mm². La misura riguarda la geometria visibile, senza valutare i riflessi.
- `node prove/scarpe-gente.mjs` supera i 39.168 raggi. Nei casi a livello 1 restano almeno 2,15 mm all'orlo e 7,52 mm al gambetto in movimento. La verifica di intersezione dei triangoli in Blender trova un solo insieme connesso fra i 32 pezzi del piede.
- `node prove/contatto-aggancio.mjs` e `node prove/appoggi-pista.mjs` passano. Per 34 stampi e 4.688 appoggi gli scarti massimi sono 0,000 mm in altezza e 2,011 mm laterali, anche ripetendo la prova con l'innesto facoltativo per la tavola.

## Confronto

[Prima a sinistra, dopo a destra](../prove/fogli/codex-rigidi-medi-cpu.jpg). Blender su CPU, stessa luce e camera, geometria e normali del gioco. Il foglio isola il piede senza pantalone né attacco e usa materiali indicativi. Il bordo superiore aperto entra nella gamba nel gioco. Su PC e Pixel verificare la transizione in Ultra avvicinandosi da 16 a 12 m e tornando indietro. In modalità leggera osservare di tre quarti a 1–3 m la staffa sotto l'orlo in curva e i riflessi durante il cambio di spigolo. Restano da verificare la resa WebGL e la fluidità sul dispositivo.
