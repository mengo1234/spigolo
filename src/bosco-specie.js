// Le latifoglie invernali usano le biforcazioni nude del larice. Il segno
// della tinta viaggia nel verde delle istanze e nella tinta del cartello.
// Al colore va il valore assoluto. Nessun attributo o modello aggiuntivo.
const TINTE = [1, 1.08, 1, -0.86, 0.62]
export const tintaBosco = (specie, tinta) => tinta * TINTE[specie]

// Stringi i palchi bassi e apri le spalle, senza stringere il piede o
// spostare la cima. La fase locale cambia anche la quota della spalla.
export function profilo(y, fase, latifoglia) {
  return latifoglia
    ? 6.6 * y * (y - (.46 + .013 * fase)) * (1 - y) * (1.25 - y)
    : .12 * Math.sin(y * 5 + fase)
}

// La fase negativa contiene già la quota di raccordo calcolata nel vertice.
// Stessa funzione nei vertici vicini e nella lettura inversa da lontano.
export const PROFILO = `
float profiloBosco(float y, float fase) {
  return fase<0.
    ? 6.6*y*(y+fase)*(1.-y)*(1.25-y)
    : .12*sin(y*5.+fase);
}`
