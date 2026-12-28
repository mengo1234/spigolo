# Interno della bocca di tu e maestro

Ramo codex/mondo-lingua da origin/main 7d16bf23, integrato c68adf42 di codex/mondo-personaggi. Prenotazione in CANTIERE.md su origin/codex/mondo-locale. Cambia solo il codice della bocca in src/volti.js. Arcate, contorno delle labbra, palpebre e tempi dei gesti restano invariati.

## Diagnosi e intervento

Nei due labbra-apre dello studio 52397206733 risultano una fascia bianca sulla lingua, gola nera e smalto bruno. Entrambi gli atleti passano da VisoMio e conBocca. Il dorso era un rialzo della sfera della gola. Il materiale moltiplicava anche lo smalto per un colore bruno e attenuava tutta la luce fino all'8% in profondità. La superficie a incidenza radente poteva ancora riflettere una fascia chiara.

La lingua ha una superficie chiusa di 314 vertici, solco mediano e punta arrotondata dietro agli incisivi inferiori. Segue la mandibola e il dorso si solleva e arretra nella stretta. Le normali relative sono precalcolate per le due deformazioni attive. Il fondo arretrato ha un gradiente rosso scuro. Il materiale neutro distingue la rugosità dello smalto da quella delle mucose, limita il riflesso speculare e ricava un contributo diffuso dalla prima luce direzionale. Anche la bocca di daiVolto usa questo materiale. Nessuna luce aggiunta alla scena, nessuna nuova mesh da disegnare. Aumentano i vertici e i dati dei morph della sola bocca.

## Controlli ripetibili

- node prove/mondo-lingua.mjs usa i due modelli reali e attraversa riposo, apertura, bevuta, masticazione, sorriso e rilascio. Per modello 60 campioni su 360 passi. Distanza minima lungo Z di 2,86 mm fra punti vicini dei denti e della lingua, entro 1 mm in X e 2 mm in Y. Contributo massimo verticale della stretta di 1,00 mm. A fine apertura 270 raggi frontali centrali sulla sola geometria interna incontrano 28 volte i denti, 55 la lingua e 187 il fondo. Nessun vuoto nel campione.
- node prove/mondo-bocca.mjs verifica ancora le 20 corone e le due gengive su 438 passi. Separazione minima a riposo di 1,09 mm. Entrambe le prove e node --check superati.
- La prova innesta il codice sullo shader standard locale senza compilare GLSL. Le distanze campionate non escludono ogni contatto tra triangoli. Sul Mac ripetere tu-labbra-apre e maestro-labbra-apre con la stessa camera, luce neutra e radente. Controllare anche in ombra, in movimento durante bevuta e masticazione e sulle bocche di dialogo. Restano da verificare la resa dei materiali, l'occlusione delle labbra e il costo in gioco.

## Secondo passaggio dopo le viste di tre quarti

Integrati origin/main a 158b1255 e d56d2256 di codex/mondo-personaggi. Prenotazione in origin/codex/mondo-locale per l'interno in volti.js e arcate.js. Il bordo esterno, labbra.js, i moduli del parlato di Claude e le palpebre restano invariati. Viste di riferimento del giro 52405850010, maestro-interno-radente-38, tu-labbra-beve e maestro-labbra-apre.

Il fondo sferico intersecava la parete triangolata della testa. Ora la mucosa parte da una copia dei 48 punti del contorno con gli stessi nove movimenti e si chiude dietro la lingua. La cache è per geometria della testa perché i due contorni differiscono. La parete si restringe dietro i premolari. Il margine degli incisivi rientra di 0,27 mm sopra e 0,12 mm sotto, con una riduzione progressiva verso i denti posteriori e una transizione di colore alla mucosa. La lingua ha sezione più piatta, radice allargata, solco più profondo, margini asimmetrici e un movimento del dorso maggiore alla radice. Geometria preparata al montaggio, senza calcoli aggiuntivi per fotogramma. Il costo in memoria cresce con il numero di teste distinte.

### Misure Node

Eseguire node prove/mondo-lingua.mjs. Per il prima usare la stessa prova con LINGUA_PRIMA=1 e i moduli di d56d2256. Proiezione ortografica locale a ±38° al passo 35 di apertura e bevuta, campionando solo dentro il contorno proiettato. La prova distingue la parete scura preesistente tramite la UV 202/910 di d56d2256. Se cambia quella convenzione in labbra.js, aggiornare il riconoscimento nella prova. Il gioco legge il contorno della pelle indipendentemente da questa UV.

| Modello e gesto | Raggi interni ±38° | Prima superficie sulla vecchia parete, prima → dopo |
| --- | ---: | ---: |
| tu apre | 1317 | 784 → 0 |
| tu beve | 416 | 354 → 0 |
| maestro apre | 1332 | 630 → 0 |
| maestro beve | 434 | 374 → 0 |

Nessun vuoto nella griglia interna. Distanza in profondità fra punti vicini dei denti e della lingua di almeno 2,90 mm nel campione. node prove/mondo-bocca.mjs verifica 20 corone e due gengive, 438 passi, 1,45 mm di distanza fra arcate a riposo e 5,48 mm di margine minimo rispetto al profilo della pelle campionato. Questi controlli non misurano il colore renderizzato, la percezione del contatto alla gengiva o il movimento in prospettiva. Riprendere dopo l'unione con il bordo esterno le stesse viste, i due lati in luce radente e il passaggio fra apertura, bevuta, masticazione e sorriso. Per il parlato controllare anche vocali aperte e arrotondate, chiusura bilabiale e sorriso durante la frase.
