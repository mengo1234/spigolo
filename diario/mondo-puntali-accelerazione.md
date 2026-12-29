# Accelerazione e puntali sui cambi di pendenza

Ramo `codex/mondo-puntali-accelerazione`, gioco invariato da `63f90c6c03193a54a03099e9821f8f7d196e33d3`. Main 01fb7b9e compreso. Controllati novita.sh, PR, sovrapposizioni e rami recenti Claude. Aggiunti soltanto questo diario e `prove/mondo-puntali-accelerazione.mjs`.

## Riproduzione

```sh
node --max-old-space-size=320 prove/mondo-puntali-accelerazione.mjs
node --max-old-space-size=320 prove/mondo-puntali-accelerazione.mjs --tutti
```

Windows, Node 24, 60 Hz. Quattro discese seriali da 181 quadri. DiscesaLibera.passo con fisica, accelerazione, attriti e colpi reali. Solo v iniziale imposta a 2 m/s. Comandi sintetici di leva centrata, Battuta ai quadri 12, 40, 78 e 116. Impulsi 23, 66, 110, 155 in ogni serie. Anima, equilibra, scheletro e guanti del giocatore, collocazione alla quota di gioco. Controlli di presa mano-manico e assenza di cadute o volo. Due equipaggiamenti con carattere, scarponi e geometrie dei bastoni del gioco. Cresta da gara e Fuorivia da salita con bastone da fresca.

Pista battuta analitica rettilinea. Tangente della pendenza pari a tan(6°) più o meno una sinusoide di ampiezza 0,055 con periodo spaziale 6 m. Entrambi i profili attraversano 2,87–9,10°. Al primo impulso il profilo +1 diventa più ripido, il −1 si addolcisce. Cambia la curvatura anche a pendenza quasi uguale.

Quota in mm come minimo su tutti i vertici della maglia visibile, distanza verticale proiettata sulla normale locale. Negativo sotto la neve. Per ogni impulso la finestra va da otto quadri prima a tredici dopo. Il cammino somma i passi tangenziali in spazio mondo della punta nominale con entrambi gli estremi entro 1 mm o sotto neve. Un quadro isolato o nessun contatto dà un trattino. Il passo all'impulso è sempre riportato separatamente. La flessione firmata confronta asse −Z della mano e avambraccio, segno dalla proiezione dell'asta sull'avambraccio. Delta è la rotazione relativa mano/polso su ciascuno dei due intervalli adiacenti all'impulso.

Con --tutti ogni riga quadro contiene set, profilo, lato, quadro, m/s, pendenza in gradi, quota minima, passo tangenziale, flessione, delta, quota del medesimo vertice sul piano tangente sotto gli sci e distanza longitudinale in metri (+Z dietro).

## Misure

| Set e profilo | Primo quadro ≥7 m/s | Minimo lato 0 mm @ quadro | Minimo lato 1 mm @ quadro | Cammino massimo per appoggio 0 / 1 mm |
|---|---:|---:|---:|---:|
| Cresta +1 | 168 | −4,23 @73 | −7,57 @74 | 172,66 / 223,16 |
| Fuorivia +1 | 160 | −3,70 @73 | −6,71 @74 | 176,28 / 231,63 |
| Cresta −1 | 169 | −7,40 @29 | −5,73 @29 | 174,96 / 111,17 |
| Fuorivia −1 | 158 | −8,43 @30 | −5,58 @29 | 144,81 / 112,54 |

53 campioni lato-quadro negativi nelle finestre. Nei quattro casi peggiori per ciascun lato lo stesso vertice dista +0,86–0,88 mm dal piano sotto gli sci. Al minimo assoluto è 0,58 m dietro il riferimento dello sciatore. L'errore è spiegato dalla differenza fra quel piano e la quota effettiva sotto il puntale. La massima deriva cumulata di 231,63 mm è sul lato 1 Fuorivia +1 fra 66 e 74. Il massimo passo fra due campioni di appoggio è 50,18 mm sul lato 0 Cresta −1 nella terza spinta.

12 finestre lato-impulso su 32 senza campioni entro 1 mm. Sono il primo impulso sul profilo +1 e tutte le quarte spinte. Al quadro 155 la velocità è 6,63–6,94 m/s, già nella dissolvenza della correzione fra 6 e 7 m/s. La maglia è 15,31–31,18 mm sopra la neve all'impulso. Il passo di 112,28 mm di Fuorivia −1 lato 1 avviene in aria.

| Flessione in gradi al quadro dell'impulso, lato 0 / 1 | 23 | 66 | 110 | 155 |
|---|---:|---:|---:|---:|
| Cresta +1 | 1,19 / 1,94 | −9,95 / −10,45 | −11,04 / −10,33 | −11,96 / −13,39 |
| Fuorivia +1 | 1,23 / 1,98 | −10,39 / −10,90 | −11,02 / −10,30 | −12,30 / −13,78 |
| Cresta −1 | 1,09 / 1,89 | −8,65 / −9,13 | −12,14 / −11,33 | −12,26 / −13,66 |
| Fuorivia −1 | 1,14 / 1,94 | −9,20 / −9,68 | −12,13 / −11,29 | −13,29 / −14,68 |

Massima rotazione relativa adiacente all'impulso 4,34° fra 154 e 155, Fuorivia −1 lato 1. Flessione −10,34° → −14,68° → −15,66°. Il log riporta tutti i terzetti.

## Limiti

La prova misura difetti presenti, senza correggerli. Non certifica la superficie renderizzata, intersezioni fra vertici, la neve deformabile o l'effetto con input corporeo. Nessuna ripresa, workflow o browser. Sul Mac controllare in particolare i quadri 23–30 e 66–74 di profilo e il rilascio del quarto colpo.
