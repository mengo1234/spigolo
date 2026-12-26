// Le due arcate dei volti da vicino. Una banda in coordinate della testa
// per dente, dalla gengiva al bordo che gira verso l'interno della bocca.
// Tutto confluisce nello stesso stampo di lingua e gola.
import { Color } from 'three'

const ANGOLI = [[0, .34, .61, .86, 1.07, 1.25], [0, .25, .48, .74, 1, 1.25]]
const LUNGHEZZE = [[9.5, 8.6, 9.2, 8.1, 7.7], [7.6, 7.8, 8, 7.2, 6.8]]
const PROFILO = [
  // altezza sulla corona, sporgenza in mm, allargamento, smalto, luce
  [0, -.62, 1, 0, .44],
  [.19, -.10, 1, .90, .64],
  [.61, .18, 1, 1, .90],
  [.90, -.12, .98, 1, .96],
  [1, -.54, .93, 1, .87],
  [.96, -1.72, .87, .97, .44],
]
const LATO = [-1, -.89, -.61, -.24, .24, .61, .89, 1]

export function arcate(P, C, I, sotto, bocca) {
  const w = new Color(), smalto = new Color('#e7decf'), gengiva = new Color('#8a3b3c')
  for (const giu of [0, 1]) for (const lato of [-1, 1]) for (let d = 0; d < 5; d++) {
    const A = ANGOLI[giu], centro = (A[d] + A[d + 1]) / 2, mezzo = (A[d + 1] - A[d]) / 2
    const inizio = sotto.length, r = giu ? .94 : 1, direzione = giu ? 1 : -1
    const base = bocca + (giu ? -.0105 : .0072), canino = d === 2
    const L = LUNGHEZZE[giu][d] + .1 * lato * Math.cos(d * 4 + giu)
    for (const [t, dorso, largo, bianco, luce] of PROFILO) for (const u of LATO) {
      const bordo = u ** 4, angolo = lato * (centro + mezzo * largo * u)
      const solco = bordo * (.31 + .24 * t) + (canino ? .94 * u * u : .16 * u * u)
      const h = (L - solco + .12 * u) * t
      const fuori = (dorso - .40 * u * u - .27 * bordo + (canino ? .23 : 0)) * .001
      P.push(Math.sin(angolo) * (.0235 * r + fuori), base + direzione * h * .001, .0945 + Math.cos(angolo) * (.0272 * r + fuori))
      sotto.push(giu)
      // Lo smalto trasmette più luce sull'orlo e negli spazi fra i denti
      // arriva meno luce che sugli incisivi centrali.
      w.copy(gengiva).lerp(smalto, bianco).multiplyScalar(luce * (1 - .41 * bordo) * (1 - .49 * centro ** 2))
      C.push(w.r, w.g, w.b * (.96 + .09 * t))
    }
    const n = LATO.length
    for (let j = 0; j < PROFILO.length - 1; j++) for (let i = 0; i < n - 1; i++) {
      const a = inizio + j * n + i, b = a + 1, c = a + n, e = c + 1
      if (lato === direzione) I.push(a, b, c, b, e, c)
      else I.push(a, c, b, b, c, e)
    }
  }
}
