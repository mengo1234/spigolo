# Controtempo al soccorso in terrazza

Ramo codex/mondo-controtempo da 2b30db6c, origin/main 01fb7b9e incluso.
Preflight con novita.sh, PR e sovrapposizioni. Solo copioni e diario.

Nel giro Mac 52437174966 i due JSON di ciascun piano hanno gli stessi 35 semi
nello stesso ordine e scarto massimo zero fra le matrici. Nel soccorso il
maestro è già in primo piano nel controllo senza coppia. Il seme 10668
corrisponde per posizione alla figura rossa (testa stimata a 1081, -231 px,
distanza circa 1,6 m). La visuale dai piedi taglia anche le scarpe del ferito.

SOCCORSO seleziona la camera per l'intero piano di soccorso nel gioco.
Senza opzione restano vista e nomi originali. La laterale è di fronte a chi
si inginocchia, a quota 1,42 m, con campo verticale di 48°. La vista alta
a quota 2,36 m con campo di 43° controlla la sovrapposizione delle mani.
Nessuno spostamento o filtro di visibilità aggiunto. Panca e studio invariati.
Si ripete l'intera sequenza per ogni vista, così il gioco calcola la visibilità
dalla camera scelta. Le due pagine copione e scena condividono la stessa
inquadratura. Identico aggancio iniziale a festa.prima di 2b30db6c, attese e passi.

## Ripetizione Mac

Con Vite del ramo già attivo, eseguire dalla radice in serie.

```bash
PORTA=5410 SOCCORSO=laterale bash prove/mondo-terrazza.sh dopo
PORTA=5410 SOCCORSO=alta bash prove/mondo-terrazza.sh dopo
```

In prove/uscite/mondo/ cercare dopo-terrazza-soccorre-laterale-copione-120.jpg
e il corrispondente scena, poi alta. I file panca si riscrivono a ogni giro.
Il JSON del copione riporta in punti i centri stimati dei palmi e i riferimenti
delle caviglie del ferito, in pixel più profondità normalizzata. La prova
controlla che restino nel quadro nelle due nuove viste. Per il film completo
usare la stessa variabile con mondo-foto-rifugi.sh prima e dopo sui rispettivi
server. I piani di soccorso in gioco hanno il suffisso laterale o alta.

## Verifiche senza browser

- Entrambi i copioni in modalità --secco per originale, laterale e alta.
  860 nomi distinti per film, 719, 481 e 241 passi dei tre piani del banco
  oltre alle attese. Superata anche prove/mondo-orologio-festa.mjs.
- Simulazione Node in memoria con Caduta e pose dei semi 7 e 5, senza maglie
  né renderer. A 4 s le matrici della coppia sono identiche. A 1600 × 900 le
  ordinate originali dei piedi sono 973 e 1036. Nella laterale si proiettano
  a (440,638) e (489,512), i palmi a (982,469) e (926,458). Nella vista alta
  i piedi cadono a (448,645) e (465,457), i palmi a (982,411) e (922,447).
- La proiezione non verifica le occlusioni. Controllare sulle immagini Mac
  il contatto su spalla e petto e la separazione fra scarpe e gambe del maestro.
  Nessun workflow o browser avviato.
