// Nell'operaio di folla.js. L'attacco e la livrea dipendono dal paio assegnato
// al passeggero. La lunghezza e la posizione sulla spalla dipendono dal corpo.
import { portata } from './attrezzi-gente.js'
import { formaSci } from './attrezzi-grafiche.js'
import { taglio } from './attrezzi-forme.js'

export function sciDelPasseggero(id, sagoma, livello) {
  // La matrice usata nel portasci ha l'origine a metà lunghezza. Come per
  // le rastrelliere si adattano le estremità, lasciando rigida la piastra.
  const g = portata(id, { livello }).clone()
  const { position: p } = g.attributes, F = formaSci(id), rigido = .35
  const sposta = (sagoma.dietro - sagoma.avanti) / 2
  for (let i = 0; i < p.count; i++) {
    const z = p.getZ(i), x = p.getX(i)
    let v = z
    if (Math.abs(z) > rigido) {
      const estremo = z > 0 ? 'avanti' : 'dietro'
      const k = (sagoma[estremo] - rigido) / (F[estremo] - rigido)
      v = Math.sign(z) * (rigido + (Math.abs(z) - rigido) * k)
      // Una coda rialzata da freestyle non deve sfondare la vaschetta.
      const curva = taglio(sagoma, -v).y - taglio(F, -z).y
      p.setX(i, x + Math.sign(x) * curva)
    }
    p.setZ(i, v + sposta)
  }
  g.computeVertexNormals()
  g.computeBoundingBox()
  g.computeBoundingSphere()
  g.userData.zone = []
  g.morphAttributes = { position: [], normal: [] }
  return g
}
