# Spirale radio, revisione di e5d47e30

Ramo codex/mondo-spirale. Fetch, main già incluso, novita.sh, PR e controllo sovrapposizioni sui quattro percorsi. In ordine-triangoli.js la maschera opzionale conserva i vertici richiesti e lascia il comportamento precedente agli altri capi. Il blocco completo del cavo protegge le normali ma mantiene 1360 triangoli in tutte le fasce. Liberando tutti gli anelli dispari ho riprodotto 103 incidenze discordanti nella fascia da 3 mm.

In divisa.js e spirale-radio.js cambio solo i vincoli del semplificatore al montaggio della dotazione L0. Tengo i due terminali, gli anelli pari, la curva esterna, la cucitura coerente e tutti i risvolti. La tabella usa cinque bit per anello dispari. Rimane il blocco integrale se cambiano passi o lati. Nessuna modifica alle prove esistenti, ai dati dei vertici, agli indici pieni, al livello 1 o al codice per fotogramma.

## Prove Node 24, seriali

- node prove/mondo-spirale.mjs --maschera ricostruisce la selezione sul tubo quantizzato con il semplificatore del gioco. Scarta tagli trasversali, salti di anelli oltre due passi, prodotto scalare sotto 0,4 e scarti sopra 0,68 mm. La prima selezione riduceva di 136 e 144 triangoli ma perdeva fino a 0,082 mm di raggio locale. Ho ribloccato le 11 sezioni interessate.
- Risultato sui semi 5, 12, 23 in 51 pose ciascuno, inclusi nove intermedi di pressione. Nessun calo della distanza minima fra centro e superficie sui 135 anelli interni di ogni posa. Minimi 1,018 / 0,923 / 1,053 mm. Massima distanza dei campioni liberi dalla superficie semplificata 0,634 mm. Nessun bordo aperto fuori dai terminali. Indici estranei al cavo identici nelle quattro fasce. Si tratta di campioni sulla geometria, senza misure della luce o del tempo GPU.
- node prove/divisa.mjs e node prove/mondo-divise-moto.mjs passano. Nessuna normale inversa, distanze tasto-guanto 0,1–0,8 mm, estremi entro 0,2 mm. La vecchia mondo-divise-servizio.mjs fallisce alla riga 115 sulla soglia di spostamento della cintura di 3,5 mm rispetto a 050e1d46. Riprodotto anche caricando con registerHooks il divisa.js originale di e5d47e30.

| Fascia | Cavo prima → dopo | Dotazione prima → dopo | Vertici stimati con cache 14 |
|---|---:|---:|---:|
| Piena | 1360 → 1360 | 5992 → 5992 | 8195 → 8195 |
| 0,8 mm | 1360 → 1360 | 5900 → 5900 | 8117 → 8117 |
| 1,6 mm | 1360 → 1268 | 5706 → 5614 | 7939 → 7899 |
| 3 mm | 1360 → 1260 | 5308 → 5208 | 7571 → 7524 |

Buffer indici della dotazione isolata a 16 bit da 137436 a 136284 byte. Tabella precalcolata in modulo, stessa maschera per capo. Rieseguire la selezione se cambiano curva, quantizzazione o semplificatore. Sul Mac controllare le spire in controluce durante il passaggio fra fasce e la salita del guanto. Nessun rendering o workflow locale.
