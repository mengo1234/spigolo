# Seconda proposta per la piantata della 43

Ramo isolato da c6964e5b. La prima proposta e il suo ramo restano intatti. Confronto con il suo diff, non con il gioco senza raccordo. Entrambi i diff sono completi e alternativi, da applicare separatamente al modulo di Claude con blob 20a20a7aea5c043d0d52e3ec586e4bfddf04c91e. Verificati i rami Claude pubblicati, nessun altro intervento sul modulo al preflight.

```sh
git apply --check prove/mondo-raccordo-piantata-2.diff
node --max-old-space-size=384 prove/mondo-raccordo-piantata-2.mjs
```

La prova carica in memoria le due versioni sullo stesso sorgente e misura la direzione normalizzata punta meno centro della presa. Su 52427339713, ramo raccordo, il calcolo dai punti del JSON restituisce 8,32666° e 8,37350° come stacco.log. Nel log piantata lo stacco successivo era ancora da 13,53° e 13,50° con circa 74 mm di salita.

## Cosa cambia

Quando un passo copre fra 12 e 16 cm alla scala dello sciatore, entra gradualmente una correzione per i carichi brevi. Il peso viene fissato all'inizio del gesto. Anticipo della punta fino a 1,5 mm in avvicinamento, fino a 6 mm di corsa supplementare della mano assorbiti nei primi centimetri di carico, poi risalita e arretramento meno rapidi. Nessun filtro, nessun intervento sulla camera. La prima prova con corsa più ampia portava il polso sinistro a 40,41 mm per passo contro 33,73. Scartata anche la correzione costante che peggiorava il polso a 120 Hz.

## Prova rapida su piano

Intera sequenza di 3 secondi, entrambe le mani, 6/8/10/12/14 m/s, 30/60/120 Hz. Verifiche automatiche sui 30 casi. Nessun aumento del massimo angolare dell'asta, del salto fra angoli consecutivi, dello spostamento massimo del polso, né dei massimi e delle medie quadratiche delle seconde differenze dei vettori asse e posizione del polso. Verificati separatamente al distacco angolo dell'asta, salita del puntale e passo del polso. Dove la correzione non entra, ad esempio a 120 Hz con queste velocità, le misure sono invariate.

A 60 Hz e 10 m/s, gradi per fotogramma, riferimento → seconda proposta.

| Lato | Ingresso | Massimo | Distacco | Massimo salto angolare | Salita al distacco |
| --- | --- | --- | --- | --- | --- |
| S, 51–53 | 2,641 → 2,669 | 8,290 → 8,024 | 3,289 → 3,236 | 5,649 → 5,355 | 20,08 → 13,35 mm |
| D, 123–125 | 2,644 → 2,672 | 8,310 → 8,043 | 3,318 → 3,267 | 5,666 → 5,371 | 19,93 → 13,20 mm |

Ancore identiche in posizione e fotogramma. Errore massimo rispetto all'ancora 0,00205 mm, slittamento massimo tra campioni consecutivi in carico 0,00098 mm arrotondato per eccesso. Se il carico dura un solo fotogramma si può controllare solo la distanza dall'ancora.

Il picco resta a 52/124. Riduzione di circa 0,27° sul piano. Resta da controllare sul pendio reale, soprattutto la quota al primo fotogramma libero e la sensibilità a un passo iniziale anomalo con frequenza variabile. Nessuna nuova ripresa, workflow o misura CPU.
