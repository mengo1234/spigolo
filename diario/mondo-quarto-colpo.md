# Copione Mac del quarto colpo

Ramo codex/mondo-quarto-colpo da 7f73e8e1. Prima 9dd547fa105191620a3333f0f267b73098d6b7b3, dopo questo ramo. Preflight novita.sh scaglionato, main 01fb7b9e compreso, PR, CANTIERE, sovrapposizioni e Claude verificati. Solo prove e diario.

Tema per il coordinatore `quarto-colpo`. Dalla radice dopo, Node 24, dipendenze del repo. La prova secca usa prima/src/sciatore.js se disponibile oppure git show 9dd547fa. Le due versioni differiscono nel gioco solo per Sciatore e il nuovo modulo IK. Sul Mac tenere la stessa cartella di uscita e lanciare il copione dalla radice dopo anche mentre serve Vite della base.

```sh
node --max-old-space-size=320 prove/mondo-quarto-colpo.mjs --secco
export PORTA=5410 ANGOLO=metal CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
# Con server di 9dd547fa
bash prove/mondo-foto-quarto-colpo.sh prima
# Chiudere il server prima, avviare quello dopo sulla stessa porta
bash prove/mondo-foto-quarto-colpo.sh dopo
node prove/mondo-quarto-colpo.mjs --verifica
```

Per un archivio estratto passare a --verifica anche la cartella contenente i JSON e sequenze. In prove/uscite/mondo ci sono prima-quarto-colpo.json e dopo-quarto-colpo.json, 296 coppie JPG in sequenze e quarto-colpo-coppie.json per il montaggio. Suffisso a per profilo +1 e b per −1. Due viste a 1600×900, profilo sinistro e tre quarti anteriore sinistro, quadri 66–79 e 148–170 a 60 Hz. Guardare Fuorivia a al 75 e al 159, Fuorivia b al 155–170, poi Cresta a e b. Controllare manica, lacciolo e ingombro presso il ginocchio. Le distanze numeriche sono dall'asse del bastone al centro del ginocchio.

La pagina avvia giretto, ferma il ciclo e usa scena, fisica, giocatore, attrezzatura e renderer reali Ultra. Una fascia graduata di prova sospesa sopra Racines riproduce il profilo sinusoidale del banco di accelerazione, con righe ogni 10 cm e mezzo metro. Campionamento della superficie ogni 2 cm. Non è il percorso Saxner II. La camera segue gli sci. Si confrontano la posa escluso il braccio corretto, le matrici, i comandi, c.up, posizione, quaternione, proiezione, presa e rotazione relativa dei polsi. Si interrompe per errori WebGL o se escono dal campo ginocchia, polsi, gomiti e puntali.

Secco superato in Windows su quattro discese da 181 quadri per versione. Quarto impulso da 6,632 a 6,936 m/s, quota dopo 0,109–0,247 mm, deriva XZ al 156 inferiore a 0,001 mm. In ogni quadro ripreso almeno una vista separa i centri delle ginocchia di 130 px o più in proiezione. Occlusioni effettive e rendering ancora da verificare su Mac. Nessun browser o workflow locale.
