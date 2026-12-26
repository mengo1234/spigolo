// Il bordo delle labbra dei due modelli Rocketbox è composto da sedici
// segmenti. Smussa anche il profilo di ogni espressione, così quando l'attore
// apre la bocca il contorno non ridiventa esagonale. Nessun lavoro per quadro.
import { BufferAttribute } from 'three'

export function arrotondaLabbra(g) {
  const { position: P, uv: U } = g.attributes, I = g.index.array, n = P.count
  const zona = i => P.getZ(i) > .105 && Math.abs(P.getX(i)) < .030 && Math.abs(U.getY(i) * 1024 - 414) < 6
  const lati = new Map(), prima = new Map(), dopo = new Map()
  for (let i = 0; i < I.length; i += 3) for (let j = 0; j < 3; j++) {
    const a = I[i + j], b = I[i + (j + 1) % 3]
    if (zona(a) && zona(b)) lati.set(a * n + b, [a, b, I[i + (j + 2) % 3], i])
  }
  for (const [a, b] of lati.values()) if (!lati.has(b * n + a)) {
    prima.set(b, a)
    dopo.set(a, b)
  }
  if (dopo.size !== 16 || [...dopo.keys()].some(i => !prima.has(i))) return
  const facce = Array.from(I), campioni = []
  for (const [a, b] of dopo) {
    const [, , c, i] = lati.get(a * n + b), k = n + 2 * campioni.length
    facce[i] = a; facce[i + 1] = k; facce[i + 2] = c
    facce.push(k, k + 1, c, k + 1, b, c)
    campioni.push([prima.get(a), a, b, dopo.get(b)])
  }
  // Una parete scura dal bordo interno fino alla gola. Di tre quarti
  // si vede dietro gli incisivi. La giunzione usa le stesse deformazioni
  // delle labbra, con la tinta del cavo orale nelle due trame originali.
  const interno = new Map(), gola = new Map(), fondo = n + 6 * campioni.length
  for (const [j, [, a]] of campioni.entries()) {
    gola.set(a, n + 5 * campioni.length + j)
    for (const k of [a, n + 2 * j, n + 2 * j + 1]) interno.set(k, n + 2 * campioni.length + interno.size)
  }
  for (const [j, [, a, b]] of campioni.entries()) {
    const k = interno.get(a), da = gola.get(a), a1 = gola.get(b)
    facce.push(k + 1, k, da, k + 2, k + 1, da, a1, k + 2, da, interno.get(b), k + 2, a1, a1, da, fondo)
  }
  // Spline cubica uniforme. I pesi alle estremità sono condivisi tra i
  // segmenti. Gli indici dell'osso Head e i pesi rimangono quelli originali.
  function estendi(A, nome, profilo = false) {
    const ossa = nome === 'skinIndex' || nome === 'skinWeight'
    const B = A.array, m = A.itemSize
    const dati = new B.constructor((fondo + 1) * m)
    dati.set(B)
    for (const [j, [l, a, b, r]] of campioni.entries()) {
      const k = n + 2 * j
      for (let h = 0; h < m; h++) {
        const L = B[l * m + h], x = B[a * m + h], y = B[b * m + h], R = B[r * m + h]
        if (profilo) {
          dati[a * m + h] = (L + 4 * x + y) / 6
          dati[k * m + h] = (8 * L + 93 * x + 60 * y + R) / 162
          dati[(k + 1) * m + h] = (L + 60 * x + 93 * y + 8 * R) / 162
        } else if (ossa) {
          dati[k * m + h] = x
          dati[(k + 1) * m + h] = y
        } else {
          dati[k * m + h] = (2 * x + y) / 3
          dati[(k + 1) * m + h] = (x + 2 * y) / 3
        }
      }
    }
    for (const [i, j] of interno) dati.copyWithin(j * m, i * m, (i + 1) * m)
    for (const [i, j] of gola) {
      dati.copyWithin(j * m, i * m, (i + 1) * m)
      if (nome === 'position') {
        const verso = Math.sign(dati[dopo.get(i) * m] - dati[prima.get(i) * m])
        dati.set([1.52 * dati[i*m], dati[i*m+1] + verso * .018, .083], j * m)
      }
    }
    if (nome === 'uv') {
      for (let k = fondo - interno.size - gola.size; k <= fondo; k++) dati.set([202 / 1024, 910 / 1024], k * m)
    } else if (nome === 'position') dati.set([0, 1.607, .058], fondo * m)
    else if (nome === 'normal') dati.set([0, 0, 1], fondo * m)
    else if (nome === 'moto') {
      for (const i of interno.values()) for (let j = 0; j < m; j++) dati[fondo * m + j] += dati[i * m + j] / interno.size
    } else dati.copyWithin(fondo * m, (fondo - 1) * m, fondo * m)
    return new BufferAttribute(dati, m, A.normalized)
  }
  for (const [nome, A] of Object.entries(g.attributes)) g.setAttribute(nome, estendi(A, nome, nome === 'position'))
  g.morphAttributes.position = g.morphAttributes.position.map(a => estendi(a, 'moto', true))
  g.setIndex(facce)
}
