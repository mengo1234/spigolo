# Pantaloni degli sciatori e dei personaggi al rifugio

A persone: in `src/persone-corpo.js` applico `src/taglio-gambe.js` ai calzoni durante la cucitura. Restano il cavallo dell’abito e quello specifico della pista. Taglio centrato sulla rotula a 497 mm, svasatura sulla parte alta del gambetto, rientro sotto il ginocchio e polpaccio più pieno dietro. Il tessuto sopra gli 824 mm e sotto i 180 mm rimane nella posizione originaria.

Lo stesso taglio muove rinforzi e tasche insieme al pantalone. La normale segue la trasformazione della superficie. Nessun aggiornamento per fotogramma, nessun cambio a indici, ossa, pesi o posa.

`node prove/gambe-pista.mjs` controlla quattro corporature e quattro livelli, fra cui il bambino. La differenza fra la normale corretta e la perpendicolare alle tangenti misurate resta sotto 0,006 in prodotto scalare. Passano anche figurante-pista, tute-officina, pattini, giacche-pista e neve-npc.

Da esaminare in pista su Pixel la continuità fra i livelli mentre ci si avvicina. Le sagome semplificate di folla e la tuta dell’atleta hanno geometrie distinte.
