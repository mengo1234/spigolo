// La tinta di ogni specie: abete, larice, cirmolo, latifoglia, secco in piedi.
// La latifoglia ha il suo stampo (src/latifoglia.js): non serve più riconoscerla dal segno.
const TINTE = [1, 1.08, 1, .92, .62]
export const tintaBosco = (specie, tinta) => tinta * TINTE[specie]

// Quanto si allarga o si stringe ogni albero alle varie altezze, a modo suo.
export const profilo = (y, fase) => .12 * Math.sin(y * 5 + fase)

// Stessa funzione nei vertici vicini e nella lettura inversa da lontano.
export const PROFILO = `
float profiloBosco(float y, float fase) { return .12*sin(y*5.+fase); }`
