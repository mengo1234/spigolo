# Tunnel di ghiaccio e villaggetto dei Krampus (Fabio, 29 dicembre 2026)

## Che cosa ha chiesto Fabio
- Fuori pista, negli spazi molto ampi dove non c'è niente: piccoli tunnel di ghiaccio, dentro un sacco di monete e cose carine. Tripla A.
- In una zona vuota e un po' nascosta, che non si vede subito: il villaggetto dei Krampus, fedeli a quelli veri, con carattere.
- Sono nomadi che vivono lì. NON lavorano per l'azienda dei cattivi (Valquieta). Sono rompiscatole e un po' bulli, un po' grezzi.
- Hanno il loro skatepark, pistine, salti fighissimi con cose rimediate: balle di paglia e simili.
- Vanno anche a sciare sulle piste. Non fanno niente, a meno che li guardi per un secondo: allora ti vengono incontro, cercano rissa o ti menano.
- Hanno una giornata intelligente: dopo la sciata tornano al villaggio, mangiano, dormono. Movimenti fluidi, non a scatti, non a copione.

## Come sono i Krampus veri (Tuifl in Alto Adige)
- Maschera di legno intagliata a mano, di solito cirmolo; tiglio in altre zone. Copre il capo, denti aguzzi, espressione feroce, spesso lingua fuori. Nella tradizione alcune sono anche comiche.
- Corna vere: capra o caprone, più di rado stambecco. Criniera di crine di cavallo.
- Tuta di pelliccia di capra o pecora, lunga e arruffata; guanti e stivali di cuoio o pelo.
- Cinturone largo di cuoio con campanacci grossi e pesanti sulla schiena: fanno anche da contrappeso alla maschera.
- Rametti di betulla (Rute) o coda di mucca, catene. Un costume completo può passare i 35 kg: il passo è pesante e le campane suonano a ogni passo.
- Vipiteno ha la sua sfilata il 5 dicembre; quella di Dobbiaco è detta la più antica dell'Alto Adige.
Fonti: suedtirol.info/it/it/stagioni/inverno/krampus · suedtirolerland.it/it/cultura-e-territorio/tradizione-e-cultura/san-nicolo-e-i-krampus · innsbruck.info/blog/en/art-culture/krampus-masks-costume-wood-carver-norbert-danler · maskmuseum.org (cercare Krampus) · atlasobscura.com/articles/what-is-krampus
Guardate le foto per capire forme e materiali, ma NON ricalcate la maschera di un intagliatore preciso e non scaricate immagini, texture o modelli: maschere nostre, fedeli alla tradizione. Nel repository nessuna foto altrui.

## Dove (calcolato sulla mappa vera, x e z del mondo)
- Villaggetto: **212, 1306** (cambiato dopo la verifica sul terreno: a 1560, 1532 non si arriva sciando, dalla riserva non si riparte). Conca chiusa su tre lati, vista da circa l'1% dei punti di pista entro 1,5 km. La pista più vicina è a circa 70 m: imbocco nord coperto con neve e palizzata. Punti esatti in krampus-posti.md e in `POSTI` (b19294ff).
- Tunnel: 6 posti aperti, 11-23 gradi, senza alberi: **-2140, 282 · -2140, 1232 · 2110, 1082 · 1160, 1732 · -790, 1732 · 1860, 1632** (posti trovati solo con pendenza e alberi: chi costruisce controlla che si arrivi e si riparta con gli sci, se no li sposta; uno va vicino al villaggio come indizio).
- Il passo di calcolo è 50 m: il punto esatto lo sceglie chi costruisce, guardando il terreno.

## Chi fa che cosa
| Pezzo | Chat | File nuovi |
| --- | --- | --- |
| Tunnel di ghiaccio, monete, premi | aereo | `src/tunnel-ghiaccio.js`, `src/tunnel-arredo.js` |
| Villaggetto, skatepark, pistine, salti, letti, fuoco | rifugi | `src/krampus-villaggio.js`, `src/krampus-park.js` |
| Maschere, corna, pelliccia, campanacci | parlato | `src/krampus-corpo.js`, `public/krampus/` |
| Movimenti, camminata pesante, sfida, rissa | gesti | `src/krampus-mosse.js` |
| Carattere, giornata, sguardo di un secondo, battute, memoria | trama | `src/krampus.js`, `src/krampus-giornata.js` |
| Campanacci, versi, voci, musica del campo | audio | `src/krampus-suoni.js` |
`src/krampus.js` (trama) è il punto d'aggancio col gioco: gli altri danno funzioni, non toccano main.js.

## Patto fra i pezzi
- Un Krampus = `{ id, nome, maschera, corna, pelo, k, umore, stato }`. Stati: dorme, siede, mangia, parla, park, vaInPista, scia, torna, sfida, rissa, stordito.
- Il villaggio esporta `POSTI`: letti, fuoco, tavolo, rampe (con ingresso e uscita), partenza verso la pista, arrivo al ritorno, ognuno con x, z, giro.
- Sono persone in costume: adulti, stesso scheletro della gente del gioco, peso e passo loro.
- Numero: due fatti da vicino con tutta la cura (il capo e il suo braccio destro), più quattro o cinque varianti con maschera, corna e pelo diversi.

## Sguardo e rissa
- Conta solo chi gioca, visuale centrata su di lui per un secondo entro circa 25 m. Prima si ferma e ti fissa, le campane tacciono; poi viene. Se distogli lo sguardo in tempo borbotta e lascia stare.
- Non è sempre uguale: chi ti spintona, chi ti ruba il berretto, chi ti sfida al park, chi mena. Si può scappare, scusarsi, accettare la sfida, menare. Se li batti ti rispettano, e se ne ricordano (memoria degli NPC che c'è già).
- Botte da commedia, senza sangue né morti. **Mai contro bambini, scuola sci e maestri: `protetto()` di armi.js vale anche per loro**; se c'è un bambino vicino si calmano, anzi gli fanno un inchino. Con Bomba ce l'hanno per rivalità, non per origine o lingua di qualcuno.

## Tunnel
- Si entra e si esce sciando, senza muri nascosti: bocca larga almeno 5 m, 25-60 m di lunghezza, curva dolce, mai buio pesto. Il terreno non si buca: il tunnel è un guscio di ghiaccio appoggiato e coperto di neve, col suo piano su cui si scia.
- Ghiaccio vero: blu in profondità, bolle, crepe, brina, stalattiti che tintinnano, luce che filtra. Ogni tunnel ha una sua idea (organo di stalattiti, lago gelato sotto i piedi, cosa congelata nel muro, spirale, sala con baule).
- Monete a file che guidano la linea, una rara nascosta, premi una volta sola per salvataggio. La telecamera resta dentro senza tagliare le pareti.

## Regole
Studio prima, partita alla fine. Al massimo 2 ms in più per tutto il villaggio e 1 ms per un tunnel in Ultra (30 fps bastano); fuori dalla vista costano quasi zero. Il voto lo dà la regia: sotto 8 non si pubblica.
