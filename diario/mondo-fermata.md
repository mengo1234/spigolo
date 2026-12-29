# Fermata del bus in paese

Ramo codex/mondo-fermata da 01fb7b9ee5e5ace0e644783a2e54a3562d5cf0c5. Gruppo edifici. Voce paese/fermata del bus in strumenti/censimento-3d.mjs e diario/voti-3d.json, voto storico 8 a pari merito. Scritte degli alberghi superate da insegne degli alberghi, ciglio già affrontato in 7c3a51d9 e strade in corso da Claude. Parcheggi esclusi anche per i lavori sui mezzi.

Controllati CANTIERE, note del giro, diari di fluidità e nitidezza, diario precedente, novità, PR, sovrapposizioni e differenze dalla base comune sui rami Claude. Nessun intervento sulle strade, sulle stazioni o sulla libreria edile. In src/fermata.js tocco solo la fermata vicina. Bandiere e tetto distante restano invariati.

## Sporto della pensilina

L'intradosso a 2,78 m era una sola superficie larga 11,1 m, con uno sporto di 95 cm. Cinque travi in larice attraversano la zona d'attesa. Sui muri chiusi emergono solo le teste, con passo di 80 cm. Quattro travi diagonali in legno invecchiato seguono gli angoli delle falde. Il taglio smussato usa le venature esistenti. Ripristino il seme delle tinte dell'isolato. Posizione e ingombro restano quelli della veduta aerea 42 già riportati dal modello. La carpenteria è una stima, senza riscontro fotografico da sotto.

## Controlli Windows

- Node 24, `node --max-old-space-size=256 prove/mondo-fermata.mjs`. Montaggio prima e dopo con Cantiere raccolto. Prima presa da prima/src/fermata.js quando presente, altrimenti da Git alla base indicata.
- 11 196 → 12 064 triangoli grezzi. 31 pezzi da 28 triangoli, solo muratura0. Vertici precedenti identici, stesse impronte, seme e gruppi. Verificati valori finiti, verso e area delle facce aggiunte, limiti dello sporto e quote inferiori 2,59 e 2,575 m con 189 raggi, compresi i vuoti.
- Modello isolato su piano. Raggi verso 11 teste dalla strada e dalla piazzola, 5 dal fianco, 2 nel movimento di 16 posizioni. Controllo di proiezione a secco e sintassi Node e Bash. Nessun browser, build o workflow locale.

## Ripresa Mac a cura del coordinatore

Dal checkout dopo, esporre sul server prima la base e poi il candidato, PORTA=5410, CHROME impostato, ANGOLO=metal. Eseguire in ordine `bash prove/mondo-foto-fermata.sh prima` e, cambiato server, `bash prove/mondo-foto-fermata.sh dopo`. Aggiungere --secco per il piano senza browser. Solo sul dopo eseguire anche la prova Node.

Ultra nativo 1920×1080. Fermata a (265,2 m, −1376 m), rotazione −14°. Strada frontale a 15 m, piazzola a sinistra e fianco vetrato da destra con occhio a 1,72 m sul terreno. Studio dal marciapiede con occhio a 1,58 m rispetto alla fermata. Ore 12 e 17.30. In prove/uscite/mondo/{prima,dopo}-fermata si attendono 8 fissi, 16 JPG in movimento sotto gronda a mezzogiorno e campioni.json. Confronto automatico di camera, mira e profilo. Sette campioni sincronizzati per vista fissa, da confrontare insieme a triangoli e chiamate della scena.

Verificare occlusioni in partita, leggibilità dei vuoti sotto la gronda, ombre sulla panca, eventuali scintillii alle intersezioni e costo dopo la suddivisione delle superfici. I conteggi grezzi precedono la rifinitura del gioco. Voto e confronto visivo indipendenti ancora da fare.
