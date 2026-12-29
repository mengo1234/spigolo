// A caldo fra due misure. Solo gli indici dei tasselli, inalterati i buffer,
// il materiale e il numero di triangoli. La scena crea tasselli anche in moto.
import { magliaNeve } from '../src/indice-neve.js'
const ordini = [new Map(), new Map()]
function scegli(o, prima) {
  const n = o.userData.n, i = o.geometry?.index
  if (!(n >= 32) || !i || i.count !== n * (n + 4) * 6) return 0
  const m = ordini[+prima]
  if (!m.has(n)) m.set(n, magliaNeve(n, !prima))
  if (i.array !== m.get(n)) {
    i.array = m.get(n)
    i.needsUpdate = true
  }
  return 1
}
function arrivato(e) { scegli(e.child, true) }
export function primaNeve62(ap, prima) {
  const g = ap.gruppoNeve
  g.removeEventListener('childadded', arrivato)
  if (prima) g.addEventListener('childadded', arrivato)
  let quanti = 0
  for (const o of g.children) quanti += scegli(o, !!prima)
  return quanti
}
