# Appoggi in divisa e in azione

Base `7b7217b` con `origin/main` a `7f8bb48`. Ho controllato la selezione degli attori nella scena. La scuola, i maestri e i soccorritori che sciano in `gente-pista.js` passano da `CorpiPista`, dove lo stampo per gli scarponi calzati è già in uso. Chi soccorre a piedi nasconde gli sci, che restano oggetti distinti sulla neve. La pattuglia attivata da `carabinieri.js` usa invece `CorpiVeri`, come gli sciatori in azione senza un corpo vicino già pronto.

A persone: `src/corpo-vero.js` è in lavorazione su `claude/peaceful-heisenberg-54f1tc`. L'innesto resta separato in `diario/innesti-pc/contatto-divisa.patch`, insieme alle asserzioni aggiuntive per `prove/pattini.mjs`. Ho verificato la patch in memoria e applicandola a una copia dei due file di `origin/main`. I sorgenti condivisi sono invariati. In gioco questi interventi saranno attivi dopo l'integrazione.

## Che cosa cambia

- `src/appoggi-divisa.js` riusa il taglio della scarpa da pista secondo la statura. L'innesto seleziona il modello calzato di `attrezzi-gente.js` anche per le tre divise e per i cambi di equipaggiamento quando un corpo viene riutilizzato.
- Nelle pose di caduta il generatore alza lo sci perché la coda non attraversi la neve. Prima la caviglia restava alla quota precedente. Ora si interpola la base di appoggio e si riporta la caviglia sul suo asse dopo la rotazione. I punti di mani, bastoni e resto del corpo rimangono nel formato di Claude. Le sue reazioni all'urto agiscono dopo il raccordo.
- Nella prova da supino il primo tentativo di riaggancio sollevava il bacino da 140 a 202 mm. Per le cadute da seduto e di schiena, se la gamba non arriva, lo sci si avvicina al corpo piegando il ginocchio e mantenendo la quota della coda. La posa finale riporta il bacino a 140 mm. L'altro scarpone si libera come prima, così come le due suole in motoslitta.

## Prove

`node prove/appoggi-divisa.mjs` funziona già sul ramo, indipendentemente dall'innesto. Nelle 40 mosse sono verificati 69 appoggi, 11 sganci o predellini e 793 transizioni con scarto massimo inferiore a 0,001 mm.

Una volta libero il file, con il modulo e la taratura di `7b7217b` presenti, verificare con `git apply --check diario/innesti-pc/contatto-divisa.patch` prima di `git apply diario/innesti-pc/contatto-divisa.patch`. Prove eseguite con l'innesto in memoria e gli scarponi vicini di `4fd7da5`.

- `node prove/pattini.mjs` supera 1 032 appoggi, 65 016 vertici, 168 sganci e 24 passaggi sui predellini. Gli scarti verticali massimi in curva interpolata, volo all'indietro, supino e seduto passano rispettivamente da 6,36, 176,85, 249,17 e 230,63 mm a meno di 0,001 mm. La verifica aggiuntiva controlla anche gli assi orizzontali, gli intermedi delle cadute e l'altezza del bacino.
- `node prove/divisa.mjs` mantiene l'aderenza alla radio e la continuità del cavo sulle tre corporature ai due livelli.
- `node prove/appoggi-soccorso.mjs` misura 0,00012 mm di scarto in appoggio e 2,43 mm di passo massimo durante il cambio degli sci.
- Controllo locale delle reazioni di Claude con quattro pose a terra, otto variazioni e 121 istanti ciascuna. Lo scarto tridimensionale massimo resta sotto 0,001 mm sul piede agganciato.

## Foto e limiti

[Confronto in discesa e da supino](../prove/fogli/codex-contatto-divisa.jpg) con lo stesso agente, seme 5, posa `P.sci` e `P.supino`. Le maglie sono esportate dalle matrici delle ossa, dalla geometria di sci e attacchi e dalle tinte dell'uniforme. Camera prospettica a 48° verticali come sul PC orizzontale, inquadrature fisse tra le versioni. Il render CPU di Blender usa illuminazione e materiali semplificati per leggere gli incastri. I dettagli procedurali dei tessuti e la neve dinamica vanno verificati in WebGL dopo l'integrazione. Sul telefono controllare la transizione fra sagoma e corpo con le ossa, soprattutto quando la pattuglia scende dalla motoslitta.
