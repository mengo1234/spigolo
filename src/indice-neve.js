import { BufferAttribute } from 'three'

// Le posizioni e le gobbe cambiano per tassello. La triangolazione invece
// dipende solo dal numero di celle per lato, anche per i quattro orli.
const trame = new Map()
export function magliaNeve(n) {
  const W = n + 1
  const Tipo = W * (W + 4) <= 65535 ? Uint16Array : Uint32Array
  const I = new Tipo(6 * n * (n + 4))
  let p = 0
  for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) {
    const k = b * W + a
    I[p++] = k; I[p++] = k + W; I[p++] = k + 1
    I[p++] = k + 1; I[p++] = k + W; I[p++] = k + W + 1
  }
  let primo = W * W
  for (const [da, di, verso] of [[0, 1, 1], [n * W, 1, 0], [0, W, 0], [n, W, 1]]) {
    for (let t = 0; t < n; t++) {
      const a = da + t * di, b = a + di, c = primo + t, d = c + 1
      I[p++] = a; I[p++] = verso ? b : c; I[p++] = verso ? c : b
      I[p++] = b; I[p++] = verso ? d : c; I[p++] = verso ? c : d
    }
    primo += W
  }
  return I
}

export function indiceNeve(n) {
  if (!trame.has(n)) trame.set(n, magliaNeve(n))
  // Solo i dati CPU in lettura sono comuni. Ogni geometria registra e
  // libera il proprio buffer GPU, senza invalidare gli altri tasselli.
  return new BufferAttribute(trame.get(n), 1)
}
