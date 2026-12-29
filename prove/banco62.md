# Giro 62 sulla Radeon 890M

Prova locale da una copia integrata con i moduli `prove/tratto62.js` e `prove/neve62.js`. Richiede Chrome, Node, dipendenze già installate e un profilo temporaneo di Chrome. Il copione comunica solo con il browser e il server locali. Per una sessione completamente isolata scollegare la rete prima di avviare Vite. Nessun caricamento di risultati o telemetria del banco.

Lasciare invariati Windows, driver, schermo e watt. Sul PC condiviso usare il turno di dieci minuti con un solo Chrome, senza chiudere programmi altrui. Prima di aprire il browser eseguire `bash C:/Progetti/Spigolo/.claude/worktrees/scheda.sh prendi codex 600` e verificare di avere il turno. Alla fine, anche dopo un errore, eseguire `bash C:/Progetti/Spigolo/.claude/worktrees/scheda.sh lascia codex`. Annotare driver, versione del browser, memoria riservata alla scheda e temperatura iniziale. Dalla radice del progetto, in tre finestre di Git Bash, nell'ordine.

1. `./node_modules/.bin/vite --host 127.0.0.1 --port 5410 --strictPort`
2. `PORTA=5410 APRE=ultra MISURA=1920x1080 ANGOLO=d3d11 node prove/giro-fluido.mjs apri`
3. Dopo la scritta «pronta», `node prove/banco62.mjs insieme`. Lasciare la finestra del gioco davanti. Alla fine, anche in caso di errore, `node prove/giro-fluido.mjs chiudi`. Fermare Vite con Ctrl+C nella prima finestra.

Una sola scelta per sessione, poi lasciare raffreddare. `insieme` confronta il prima e il dopo dei due interventi (ordine di visita dei triangoli e filtro direzionale) a Saxner e nel bosco. Per isolare un costo, `neve` alterna solo gli indici a Rinner e nel bosco, `dettaglio` alterna solo la nitidezza a Saxner e alla stazione. Il resto rimane nella versione di gioco. La verifica richiede Chrome con la 890M dichiarata da WebGL e Direct3D 11, Ultra nativo 1920 × 1080 e cronometro GPU.

Un passaggio di riscaldamento per posto, poi tre serie A1 B1 B2 A2, con 3 secondi di assestamento e 10 secondi di misura per tratto. Circa sei minuti dalla partenza del copione. Il limite di otto minuti interrompe i tratti troppo lunghi e conserva le serie già complete. Non include il caricamento iniziale del gioco.

In `prove/uscite/fluido/banco62-<tipo>-<ora>.json` leggere i tre delta per posto, media delle due B meno media delle due A di ogni serie. Per GPU e CPU un delta negativo indica meno millisecondi, per FPS e 1% lento conta un delta positivo. Escludere conclusioni su serie incomplete, con segni discordanti, carico visibilmente diverso o scarto inferiore alla variabilità A1/A2. Il banco richiede tempi GPU validi nell’80% dei fotogrammi. La mediana GPU sotto 22,22 ms da sola non dimostra 45 FPS. Controllare anche FPS, 1% lento, pause, geometrie e temperatura. Le foto di confronto a pari inquadratura vanno raccolte separatamente.
