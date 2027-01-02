# Tasti · che cosa fa il corpo quando li premi · claude/spigolo-tasti

## L'elenco (1° gennaio 2027)
«Prima» è main prima di questo ramo. Nessun tasto ha cambiato mestiere.

| Tasto (tastiera · pad · telefono) | Dove | Che cosa fa il corpo | Prima | Adesso |
|---|---|---|---|---|
| Spazio · A · salto | sci | si schiaccia finché tieni, salta quando molli | un tocco in volo appena prima di terra andava perso | vale se è entro 0,16 s; sul telefono il bordo si riempie mentre carichi |
| | a piedi | piega le ginocchia e salta; in guardia schiva | bene | uguale |
| B (o E) · B · racchette | sci | spinge coi bastoni | sopra i 36 km/h niente | pianta un bastone, una volta di qua e una di là; il pulsante è spento |
| | tavola | spinge col piede | forte non faceva niente | molleggia sulle gambe |
| E · B · neve | a piedi | si china e raccoglie la neve | il pulsante non diceva quando era pronto | il bordo si svuota e torna pieno; con la palla in mano il pugno diventa «tira la palla» |
| Shift · RB · stella | in volo | presa | sul telefono a terra non faceva niente e sembrava acceso | a terra è spento, in volo si accende |
| Shift · RB · corri | a piedi | corre | bene | il pulsante resta acceso finché corri |
| Shift · L3 · leva oltre il bordo | sci | uovo | bene | uguale |
| Q · Y · parla | sci, tavola, piedi | | niente, se non c'era nessuno | alza un braccio e chiama; finché tieni, la mano saluta |
| I, Tab · X · zaino | | apre lo zaino o mangia | vuoto: solo la voce | la mano lo cerca sulla cinghia o sul fianco, la testa si gira |
| F · croce giù · scarpone | sci | si ferma e toglie gli sci | sopra i 27 km/h niente | guarda giù agli attacchi e si piega un poco |
| G · LB · cambia arma | | posa e riprende | senz'arma niente | cerca sul fianco |
| Y, N · croce destra e sinistra | | risponde | fuori dai dialoghi niente | sì e no con la testa |
| X · R3 · giù | a piedi, fermo armato | tocco: in ginocchio; tenuto: sdraiato | non si vedeva quanto tenere | il bordo si riempie, poi resta acceso finché sei basso |
| mouse destro · LT · mirino | | mira; in una lite alza la guardia | **sul telefono in una lite il pulsante della guardia era nascosto** | compare |
| mouse sinistro · RT · fuoco o pugno | | spara, tira pugni | il pugno non diceva quando era pronto | il bordo si svuota e torna pieno |
| M, Esc · pad | | telefono e pausa | vedi sotto | |

## Tasti che restavano incastrati
- In pausa (o cambiando finestra) con un tasto giù, il mondo non sentiva mai «lasciato»: al ritorno l'arma poteva sparare ancora o il corpo sdraiarsi da solo.
- Il tasto A che chiude la pausa faceva anche saltare. Ora un tasto premuto nei menu va lasciato prima di contare.
- Se il telefono perdeva un dito (chiamata, notifica) la levetta poteva restare morta.

## Come è fatto
- `src/risposte-corpo.js`: i cenni. Canali di `gesti-vivi.js`, quindi partono dalla posa e dalla velocità del momento; lato, forma e tempi cambiano ogni volta. Si attacca a `d.vesti` e, a piedi, dopo `postura.posa`: nessun file degli altri è toccato. Salto, mira, sparo, pugno, caduta, volo, dialogo e mezzi li fermano in 0,2 s.
- `src/comandi.js`: `rispondi` (quando serve un cenno), `libero` (le braccia sono sue?), `stati` (pieno, in ricarica, spento), `smetti` e `muti` (niente incastrato), `segnaGiu` (gli avvisi su PC e pad si abbassano).
- `src/comandi.css`: i pulsanti stanno su due archi attorno al salto, **gli stessi in piedi e di traverso, sugli sci e a piedi**. Con l'arma restano i posti di `armi.css`.

## Prove
- `node prove/risposte-corpo.mjs` (pochi secondi): strappi, raffiche di tasti, mai due uguali, tasti incastrati.
- `prove/spigolo-tasti.mjs prima|dopo`: 14 situazioni per 5 formati, con le misure. Pulsanti che si coprono o finiscono sulle altre cose: **21 prima, 0 dopo**. Poi `spigolo-tasti-partita.mjs`, dentro il gioco.

## Visto nel gioco (telefono in piedi e di traverso, PC; grafica leggera)
Sugli sci: chiama, cerca lo zaino, pianta il bastone, guarda gli attacchi. In tavola: chiama, molleggia. A piedi: chiama. Pulsanti: salto che si riempie, tutto spento in volo tranne la presa, neve che ricarica, pugno che diventa «tira la palla», arma.
Mac 53139869899, `comandi` e `salite`: tutto verde (pad finto, dita, tastiera, menu, gare). `avventura`/`fiato` rossa per le due cose già rosse su main: l'errore di `tunnel-ghiaccio.js` e «i piatti con la levetta».

## Non visto, e difetti rimasti
- Non visto: un telefono vero (la vibrazione) e un pad vero; il pulsante della guardia dentro una lite vera; la grafica Ultra (le foto dei Mac da questa chat non si scaricano).
- Lo sguardo agli attacchi, da dietro, resta un cenno piccolo.

## Il secondo pezzo: scavalcare e guidare
- A piedi davanti a un ostacolo basso il salto diventa «Scavalca» o «Sali» (figura e nome; su PC e pad una lastra col tasto). Chiede a `scavalca.trova` sette volte al secondo; una lettura a vuoto si perdona, così il nome non lampeggia.
- Alla guida ogni pulsante dice che cosa fa: Derapa, Lama su, Lama giù, Scendi, Clacson (che sul telefono non c'era), al cannone Spara neve e Lascia. I cartellini doppi spariscono, resta «Da dentro». Accanto a un mezzo la palla di neve diventa la mano.
- **Difetto trovato e tolto, c'era anche online:** `body.guida` prendeva lo stile del riquadro `.guida` della scuola sci (bordo, maschera ondulata in cima, margini).
- Visto dal vivo: motoslitta e gatto (salire, guidare, scendere), staccionata scavalcata, terrazza salita, zaino a piedi.
- Cenni a raffica: la mano arriva al massimo a 5,8 m/s su 1500 copioni; la prova usa copioni numerati (`SEME=`).

## Il terzo pezzo: il motivo, i carabinieri, le cose viste solo nello studio
- **Non si può, e perché:** ogni pulsante spento tiene il suo motivo (`stati`), e se lo tocchi scuote la testa e lo scrive per 1,3 secondi (`perche`).
- **Braccato** (`braccato`): a piedi, ricercato, con una pattuglia entro 45 metri. Corri, Giù (di corsa o in volo «Buttati», soglia `CORRE` di scivolata.js), Scavalca, Arrenditi. Si fanno da parte zaino, parla e, senz'arma, la neve. «Arrenditi» è un pulsante nuovo solo sullo schermo: manda `resa` come E tenuto; il bordo si riempie in 0,85 s, le mani salgono anche in ginocchio. Su PC e pad gli stessi nomi su una lastra, i tasti sono quelli di sempre.
- Su PC l'avviso «Scavalca» finiva sotto il cartellino del mezzo: ora stanno uno sopra l'altro.
- **Visto dal vivo:** pattuglia vera, corsa, buttarsi, resa fino all'arresto; cannone preso, neve sparata, lasciato; avviso su PC con «Scavalca» e «Sali».
- Prove in partita: `CASI=cannone,braccato,pc,guida,muro node prove/spigolo-tasti-partita.mjs`.
- Non visto dal vivo: le scritte dei motivi (solo nello studio) e la lastra dei carabinieri su PC e pad (solo nello studio).

## Il quarto pezzo: i comandi si imparano quando servono
- `src/si-impara.js`: sette lezioni (arrenditi, buttati, scavalca, tira, corri, giù, neve). Ognuna arriva quando quel comando serve, resta 3,4 secondi, una volta sola nella vita (`spigolo-impara` nel browser), con 7 secondi di pace fra l'una e l'altra. «Arrenditi» può passare prima. Chi un comando lo ha già usato da sé non se lo sente spiegare; una lezione interrotta prima di poterla leggere si ridice.
- Sul telefono la scritta sta sopra i pulsanti e quello giusto pulsa; su PC e pad sta in basso col tasto, e se la lastra dice già il comando non si ripete. Con un dialogo, un film, una caduta o un altro avviso sullo schermo aspetta.
- **Difetto trovato giocando:** «corri» risultava già imparato solo camminando, perché il passo svelto supera la soglia della corsa. Ora guarda il comando, non la velocità.
- **«I piatti con la levetta» rossa:** sbagliava la prova. Aspettava 9 secondi un piatto che ne dura quasi 11 (i canederli), e il vassoio non partiva mai. Ora aspetta la fine del pasto; la stessa correzione l'ha fatta anche la chat del bar. Sul Mac (53286252178) verde, +25 gettoni.
- La prova delle lezioni falliva a volte perché gli altri avvisi vanno a tempo vero e la prova a tempo finto: ora li lascia finire.
- Prove: `node prove/si-impara.mjs`; nel gioco `CASI=impara,braccato node prove/spigolo-tasti-partita.mjs`.
- Non visto dal vivo: le lezioni «scavalca», «buttati» e «giù» (solo nella prova di logica), e tutte le lezioni su PC e pad; un telefono e un pad veri.
- Sul codice finale, unito a main: `impara` verde quattro volte di fila, `braccato` verde, studio dei pulsanti 25 scene per 5 formati con 0 difetti. Il giro sui Mac è precedente agli ultimi ritocchi delle lezioni. Lì resta rossa «i lupi arrivano prima del titolo» (13,4 secondi, limite 13): è del finale, non dei tasti.
