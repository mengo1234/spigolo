// La figura lontana della pista ha una tinta sola per zona. Qui ogni zona prende la media di quello che il corpo vero ha in quel punto:
// la ricetta è giaccaNeve (giacche-pista.js), misurata sul corpo cucito. Prima la figura lontana aveva colori suoi, e al cambio le spalle, gli avambracci e gli scarponi cambiavano tinta.
// Se cambia il taglio di giaccaNeve: node prove/colori-lontani.mjs tabella   riscrive le righe da mettere qui.
/** Una riga per fantasia; dodici zone del busto (0-11), cinque del braccio (12-16). Ogni zona: quanto giacca/secondo/terzo/tela scura dei rinforzi. */
export const RICETTA = [
  '0.55/0/0/0 0.55/0/0/0 1/0/0/0 0.5/0/0/0.63 1/0/0/0 0.71/0/0/0.37 1/0/0/0 0.78/0/0/0.28 1/0/0/0 1/0/0/0 1/0/0/0 1/0/0/0 1/0/0/0 1/0/0/0 0.93/0/0/0.09 0.33/0/0/0.84 0.5/0/0/0',
  '0.55/0/0/0 0.55/0/0/0 0.98/0/0.02/0 0.46/0/0.04/0.63 0.99/0.01/0/0 0.61/0.03/0.07/0.37 0.54/0.23/0.23/0 0.42/0.18/0.18/0.28 0.04/0.78/0.17/0 0/1/0/0 0/0.99/0.01/0 0/1/0/0 0/1/0/0 0/0.98/0.01/0 0.53/0.15/0.24/0.09 0.3/0/0.02/0.84 0/0.5/0/0',
  '0.55/0/0/0 0.55/0/0/0 0.98/0/0.02/0 0.46/0/0.04/0.63 0.22/0.78/0/0 0.15/0.49/0.06/0.37 0.12/0.37/0.52/0 0.43/0.39/0.05/0.17 0.17/0.2/0.63/0 0/1/0/0 0.21/0.35/0.44/0 0/1/0/0 0/1/0/0 0.02/0.98/0/0 0.71/0.15/0.06/0.09 0.3/0/0.02/0.84 0.5/0/0/0',
  '0.55/0/0/0 0.55/0/0/0 0.89/0.11/0/0 0/0.5/0/0.63 0.99/0.01/0/0 0.04/0.67/0/0.37 0.77/0.23/0/0 0.02/0.76/0/0.28 0.22/0.78/0/0 0/1/0/0 0.01/0.99/0/0 0/1/0/0 0/1/0/0 0.02/0.98/0/0 0.71/0.21/0/0.09 0.3/0.02/0/0.84 0/0.5/0/0',
  '0/1/0/0 0/1/0/0 0/0.98/0.02/0 0/0.46/0.04/0.63 0/1/0/0 0/0.64/0.06/0.37 0.68/0.32/0/0 0.43/0.28/0.07/0.28 1/0/0/0 1/0/0/0 1/0/0/0 1/0/0/0 1/0/0/0 1/0/0/0 0.85/0.02/0.06/0.09 0.03/0.28/0.02/0.84 0.5/0/0/0',
  '0.55/0/0/0 0.55/0/0/0 0/0.98/0.02/0 0/0.46/0.04/0.63 0/0.22/0.78/0 0/0.15/0.56/0.37 0.55/0.04/0.41/0 0.1/0.11/0.66/0.17 0.66/0.2/0.14/0 0/1/0/0 0.48/0.35/0.17/0 0/1/0/0 0/1/0/0 0/0.98/0.02/0 0.54/0.15/0.23/0.09 0.3/0/0.02/0.84 0.5/0/0/0',
  '0.55/0/0/0 0.55/0/0/0 0.98/0/0.02/0 0.46/0/0.04/0.63 1/0/0/0 0.64/0/0.07/0.37 0.77/0/0.23/0 0.6/0/0.18/0.28 0.83/0/0.17/0 1/0/0/0 0.99/0/0.01/0 1/0/0/0 1/0/0/0 0.99/0/0.01/0 0.68/0/0.24/0.09 0.3/0/0.02/0.84 0.5/0/0/0',
].map((r) => r.split(' ').map((z) => z.split('/').map(Number)))
const SCURO = [.012 * .42, .019 * .42, .032 * .42]
/** Il colore (THREE.Color, lineare) di una zona della giacca: colori = [giacca, secondo, terzo]. */
export function giaccaLontana(fantasia, zona, colori, fuori) {
  const w = RICETTA[fantasia][zona], [a, b, c] = colori, m = (k, s) => a[k] * w[0] + b[k] * w[1] + c[k] * w[2] + s * w[3]
  return fuori.setRGB(m('r', SCURO[0]), m('g', SCURO[1]), m('b', SCURO[2]))
}
/** Lo scarpone da sci di corpi-pista.js: guscio del suo colore, suola e gambetto quasi neri, leve del colore della giacca. */
export const SCARPONE = { 1: 0x121315, 2: 0x17191d }
