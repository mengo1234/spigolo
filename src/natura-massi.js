// Bordo arrotondato del deposito di neve sui massi vicini. I due anelli
// condividono i vertici tra facce contigue, comprese le chiazze sulle cenge.
// Si costruiscono solo all'avvio, una volta per stampo.
import * as THREE from 'three'

export function orloDelManto(g) {
  const pos = g.attributes.position, p = Array.from(pos.array)
  const w = Array.from(g.attributes.cappa.array), I = g.index.array, facce = []
  const cache = new Map(), soglia = .43
  const tratti = []
  const chiaro = i => w[i] >= soglia
  function bordo(a, b) {
    // Si procede sempre dalla pietra alla neve.
    const lo = chiaro(a) ? b : a, hi = lo === a ? b : a
    const k = lo * pos.count + hi
    let j = cache.get(k)
    if (j === undefined) {
      cache.set(k, j = w.length)
      const t = THREE.MathUtils.clamp((soglia - w[lo]) / (w[hi] - w[lo]), .29, .71)
      const carico = THREE.MathUtils.smoothstep(w[hi] - w[lo], .05, .85)
      // Un incavo alla base raccoglie l'umidità. Sopra, la neve sporge
      // sotto il proprio peso. La spinta è radiale per non ripiegare la maglia.
      const aggiungi = (u, r, cap) => {
        for (let d = 0; d < 3; d++) {
          const x = p[3 * lo + d], y = p[3 * hi + d]
          p.push((x + (y - x) * u) * (1 + r * carico))
        }
        w.push(cap)
      }
      aggiungi(t - .16, -.010, Math.max(w[lo], .23))
      aggiungi(t + .16, .046, Math.min(w[hi], .68))
    }
    return lo === a ? [j, j + 1] : [j + 1, j]
  }

  for (let i = 0; i < I.length; i += 3) {
    let a = I[i], b = I[i + 1], c = I[i + 2]
    if (chiaro(a) === chiaro(b) && chiaro(b) === chiaro(c)) {
      facce.push(a, b, c)
      continue
    }
    // A è il vertice isolato dal bordo, B e C stanno sull'altro lato.
    if (chiaro(a) === chiaro(b)) [a, b, c] = [c, a, b]
    else if (chiaro(a) === chiaro(c)) [a, b, c] = [b, c, a]
    const [d, e] = bordo(a, b), [f, h] = bordo(a, c)
    tratti.push([d, f], [e, h])
    facce.push(a, d, f, d, e, h, d, h, f, e, b, c, e, c, h)
  }
  // Arrotonda lungo le due curve, senza spianare la sezione trasversale.
  const prima = p.slice()
  for (const [a, b] of tratti) for (let d = 0; d < 3; d++) {
    const delta = (prima[3 * b + d] - prima[3 * a + d]) * .09
    p[3 * a + d] += delta
    p[3 * b + d] -= delta
  }
  g.setIndex(facce)
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3))
  g.setAttribute('cappa', new THREE.Float32BufferAttribute(w, 1))
  g.deleteAttribute('normal')
}
