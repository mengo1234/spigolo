# Famiglia, giacche e piumini sulla panca

Ramo codex/mondo-vestiti-famiglia da 7348a7ef nella copia codex-mondo-abiti-npc. Main incluso, novita.sh fuori copia, PR e sovrapposizioni controllate. L'unico incrocio segnalato è src/orli.js sul ramo personale già alla base. Due righe di raccordo in orli.js, modulo src/abiti-npc-famiglia.js e prova prove/mondo-vestiti-famiglia.mjs. Nessun cambio a PERSONALE, animazioni, pantaloni, livelli o camere.

## Evidenza e intervento

52437174966 panca copione/scena a 120, Saxnerhütte. Sul lato vicino si legge soprattutto la coda arrotondata della giacca rossa, poco adattata alla seduta. La foto non basta a misurare il contatto né a giudicare la bambina nascosta. Ho ripreso dal copione i cinque posti sportivi e dai dati originali i semi. La bambina veste piumino liscio e ha flessione delle anche minore. Il bordo scende dietro secondo la minore delle due flessioni, con corsa ridotta per taglia piccola. La prima taratura lasciava solo circa 1 mm sul vello, ridotta la corsa adulta di 4 mm.

Solo guscio vicino posto 15 liscio, trapunta o righe. Le persone di pista hanno livello precedente -5 e sono escluse. Nessun cambiamento davanti, maniche, maglia o dirndl. La selezione è anatomica, anche altri NPC da rifugio con gli stessi capi e entrambe le anche flesse possono attivarla. Nessun identificativo di scena nello shader. Nessun triangolo o draw call in più. Letture celle 215, 212, 213 e 1 sul retro, anche per ombre. Costo GPU da verificare.

## Prove Node seriali

node prove/mondo-vestiti-famiglia.mjs e node prove/mondo-vestiti-personale.mjs superate. 15 campioni sportivi a 0, 60 e 120 passi e 15 di regressione. Nessun triangolo invertito rilevato. Minimi stimati in mm al passo 120, sul piano di legno per i due posti senza pelle e sulla superficie superiore della pelle per gli altri.

| Posto | Capo | Appoggio | Prima | Dopo |
| --- | --- | --- | ---: | ---: |
| T1 bambina 10124 | piumino | legno | 29 | 24 |
| T1 sciatrice 10141 | giacca | pelle | 19 | 5 |
| T2 sciatore 10158 | giacca | pelle | 18 | 5 |
| T2 piumino 10175 | piumino | legno | 37 | 23 |
| T2 sciatrice 10192 | giacca | pelle | 22 | 9 |

Mesh vicine, pose e pesi reali, tavoli in coordinate locali. Replica CPU dello skinning e raccordo al bacino, profilo scalare dal modulo. Raggi verticali ai vertici mossi sulla pelle generata da pelli-panca, senza fiocchi. Non include tutte le correzioni di snoda, vento, collisioni complete, tempo sincronizzato con la cattura o compilazione GPU. Nessuna garanzia di contatto continuo.

Su Mac riprendere panca scena e copione a 120 e controllare il retro della sciatrice con boccale, poi lato opposto per bambina e secondo tavolo. Verificare che il bordo non attraversi il vello e che non si stacchi quando il busto ruota. La foto originale non documenta abbastanza gli altri gomiti per giustificare ulteriori modifiche.
