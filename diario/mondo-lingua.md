# Interno della bocca di tu e maestro

Ramo codex/mondo-lingua da origin/main 7d16bf23, integrato c68adf42 di codex/mondo-personaggi. Prenotazione in CANTIERE.md su origin/codex/mondo-locale. Cambia solo il codice della bocca in src/volti.js. Arcate, contorno delle labbra, palpebre e tempi dei gesti restano invariati.

## Diagnosi e intervento

Nei due labbra-apre dello studio 52397206733 risultano una fascia bianca sulla lingua, gola nera e smalto bruno. Entrambi gli atleti passano da VisoMio e conBocca. Il dorso era un rialzo della sfera della gola. Il materiale moltiplicava anche lo smalto per un colore bruno e attenuava tutta la luce fino all'8% in profondità. La superficie a incidenza radente poteva ancora riflettere una fascia chiara.

La lingua ha una superficie chiusa di 314 vertici, solco mediano e punta arrotondata dietro agli incisivi inferiori. Segue la mandibola e il dorso si solleva e arretra nella stretta. Le normali relative sono precalcolate per le due deformazioni attive. Il fondo arretrato ha un gradiente rosso scuro. Il materiale neutro distingue la rugosità dello smalto da quella delle mucose, limita il riflesso speculare e ricava un contributo diffuso dalla prima luce direzionale. Anche la bocca di daiVolto usa questo materiale. Nessuna luce aggiunta alla scena, nessuna nuova mesh da disegnare. Aumentano i vertici e i dati dei morph della sola bocca.

## Controlli ripetibili

- node prove/mondo-lingua.mjs usa i due modelli reali e attraversa riposo, apertura, bevuta, masticazione, sorriso e rilascio. Per modello 60 campioni su 360 passi. Distanza minima lungo Z di 2,86 mm fra punti vicini dei denti e della lingua, entro 1 mm in X e 2 mm in Y. Contributo massimo verticale della stretta di 1,00 mm. A fine apertura 270 raggi frontali centrali sulla sola geometria interna incontrano 28 volte i denti, 55 la lingua e 187 il fondo. Nessun vuoto nel campione.
- node prove/mondo-bocca.mjs verifica ancora le 20 corone e le due gengive su 438 passi. Separazione minima a riposo di 1,09 mm. Entrambe le prove e node --check superati.
- La prova innesta il codice sullo shader standard locale senza compilare GLSL. Le distanze campionate non escludono ogni contatto tra triangoli. Sul Mac ripetere tu-labbra-apre e maestro-labbra-apre con la stessa camera, luce neutra e radente. Controllare anche in ombra, in movimento durante bevuta e masticazione e sulle bocche di dialogo. Restano da verificare la resa dei materiali, l'occlusione delle labbra e il costo in gioco.
