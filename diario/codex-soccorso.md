# Akja di soccorso e slittino dei rifugi

Base di confronto `f407b67`, ramo `codex/soccorso-3d`.

A oggetti: in `src/macchine.js` ho delegato i due generatori a `src/slitte-pista.js`, mantenendo firme, tinta, stampa della croce bianca su verde, direzione e origine. Le altre macchine, la slitta di `edile.js` e la logica degli urti restano invariate.

## Dove si vedono

`src/arredo-pista.js` cerca spazio a monte di ogni impianto vicino alla motoslitta per un'akja. Presso i rifugi di indice pari dispone tre slittini a 85 cm fra loro dove trova una piazzola libera. In entrambi i casi `Scorta` inclina il modello sul pendio e lo abbassa di 2 cm. La prova impiega proprio queste due serie e le matrici che il gioco scrive per le istanze.

- L'akja conserva scafo arancione a doppia parete, testate protette, coperta verde, tre cinghie gialle, quattro stanghe smontabili e due croci. Il nuovo profilo appoggia su tre lame trapezoidali complanari. Le estremità rientrano nello spessore della vasca, calcolato sul reticolo del livello corrente. Manicotti e rivetti seguono la rastrematura. Le manopole di gomma hanno gole e battute sagomate.
- La coperta si comprime sotto le tre cinghie e si gonfia fra di esse, con pieghe oblique in rilievo, bordini e risvolti imbottiti alle estremità. Ogni cinghia scavalca il bordo fino alla traversa di due staffe a D. La fibbia superiore ha un pulsante rosso, un perno e un lembo trattenuto da passante.
- Lo slittino mantiene cinque assi sfalsate, i due traversi, la fune rossa con doppi avvolgimenti e l'innevamento. Ho piegato insieme il legno lamellare e il ferro lungo l'intera punta, completato le staffe di base, aggiunto tiranti, differenziato i toni del legno e separato la neve sulle assi per lasciare visibili le fughe. A distanza ho chiuso gli spigoli delle doghe dove mancavano gli smussi.

## Costi e collaudo

| Modello | Triangoli da lontano | A media distanza | Da vicino |
|---|---:|---:|---:|
| Akja prima | 2.926 | 4.354 | 8.592 |
| Akja dopo | 1.166 | 3.158 | 10.222 |
| Slittino prima | 360 | 1.040 | 4.432 |
| Slittino dopo | 314 | 802 | 4.432 |

Gli attributi dei vertici e gli indici delle sei geometrie passano da 787.920 a 772.308 byte, escluse le matrici delle istanze. Ogni modello usa ancora una maglia per livello e il materiale condiviso. Nessuna immagine aggiunta. L'akja da vicino costa 1.630 triangoli in più per esemplare. La riduzione a media e lunga distanza alleggerisce i gruppi visibili sullo sfondo.

`node prove/soccorso.mjs` superato. Controlla ingombri, materiale delle facce, presenza delle croci, raccordi delle stanghe, visibilità della coperta sotto le cinghie, lame, neve, fune, assi e urti. La vista dall'alto ha rivelato una punta di lamiera dentro la vasca. La nuova verifica dei vertici contro la faccia interna ha riprodotto il problema prima della correzione e passa dopo. Le tre lame dell'akja e i due pattini dello slittino entrano nella neve di 6 mm sul piano e di circa 5,8 mm sul pendio di prova. Visibilità e passaggi fra livelli verificati con leggera, media, alta e ultra. Superati anche `node prove/arredo-piazzole.mjs` e `git diff --check`.

## Foto ripetibili

Dalla copia già avviata, con una sola istanza di Chrome per volta, impostare `STATO=prima` sulla base e `STATO=dopo` sulla revisione. Il banco esistente fotografa insieme l'oggetto intero e tre particolari. Si possono ripetere le stesse viste passando 1 o 0 come ultimo argomento.

```bash
export PORTA=5420 L=760 A=530
mkdir -p prove/uscite
node prove/oggetti.mjs banco "prove/uscite/akja-${STATO}.jpg" macchine:akja '56,4.2,.31,1.3,40|-44,1.35,.285,.65,36,0,.24|118,.82,.16,.09,38,0,-.72|27,.69,.575,.14,41,.228,1.80' 2
node prove/oggetti.mjs banco "prove/uscite/slittino-${STATO}.jpg" macchine:slittino '52,1.65,.18,.51,40|-62,.74,.23,.27,39,0,.06|33,.71,.24,.14,36,0,.52|115,.65,.14,.08,39,0,-.3' 2
```

Le anteprime locali con rasterizzatore software permettono di verificare sagome e occlusioni. Per giudicare le trame e le ombre servono gli scatti WebGL. Sul Pixel 10 Pro XL verificare la prima comparsa della piazzola vicino alla motoslitta, lo scorrimento fra i tre slittini e lo scintillio dei piccoli rivetti in movimento. I limiti dei triangoli e delle memorie indicano il costo geometrico, il tempo di fotogramma sul telefono rimane da misurare.
