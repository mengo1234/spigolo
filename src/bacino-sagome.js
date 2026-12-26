// Il bacino delle sagome (folla.js): un pezzo solo che scende dalla vita, fa i glutei e il cavallo e avvolge l'attacco delle due cosce.
// Prima era un tubo chiuso a palla infilato fra le gambe, e da dietro si vedeva. Qui la forma è una pelle tesa sopra bacino, glutei e cosce fuse insieme:
// per ogni direzione si cerca dove finisce. Il numero dei punti non cambia mai, così le pose si mescolano. Misure in metri.
import { Vector3 } from 'three'
const LAT = [9, 5, 3], LON = [18, 10, 6], Zz = new Vector3(), X = new Vector3(), O = new Vector3()
const min = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25 }
/** orlo: { rx, rz, giu } mezza larghezza, mezza profondità e quota sotto l’anca dell’orlo della giacca. */
export function bacino(B, J, C, lod, griglia, zona, uv, orlo) {
  const n = LAT[lod], m = LON[lod], k = C.largo > 1 ? 1.12 : C.donna ? .955 : 1, su = J.su; X.copy(J.assB).addScaledVector(su, -J.assB.dot(su)).normalize(); Zz.crossVectors(X, su); O.copy(J.anca).addScaledVector(su, -.012)
  // le cosce viste dal bacino: attacco, direzione, e due palle per i glutei che restano dietro anche quando la gamba si piega
  const G = [0, 1].map((i) => { const h = J.anche[i].clone().addScaledVector(su, .012).sub(O), d = J.ginocchia[i].clone().sub(J.anche[i]).normalize(), piega = Math.max(0, d.dot(Zz)); return { h: [h.dot(X), h.dot(su), h.dot(Zz)], d: [d.dot(X), d.dot(su), d.dot(Zz)], g: [(i ? -1 : 1) * .074 * k, -.040 - .020 * piega, -.030 - .012 * piega] } })
  const campo = (x, y, z) => {
    const ax = x / (.158 * k), ay = (y - .05) / .125, az = (z + .004) / (.112 * k), r = Math.sqrt(ax * ax + ay * ay + az * az); let f = (r - 1) * .115 * k
    for (const { h, d, g } of G) {
      const a = x - h[0], b = y - h[1], c = z - h[2], t = Math.max(0, Math.min(.21, a * d[0] + b * d[1] + c * d[2])), l = Math.hypot(a - d[0] * t, b - d[1] * t, c - d[2] * t)
      f = min(f, l - (.104 - .155 * t * t / .21 - .020 * t) * k, .055); f = min(f, Math.hypot(x - g[0], (y - g[1]) * .94, z - g[2]) - .086 * k, .070)
    }
    return f
  }
  griglia(B, n, m, (i, j, v) => {
    const b = -Math.PI / 2 + (i / n) ** .9 * (Math.PI / 2 + .75), a = -Math.PI / 2 + j / m * Math.PI * 2, x = Math.cos(b) * Math.cos(a), y = Math.sin(b), z = Math.cos(b) * Math.sin(a)
    let da = .02, di = .36; for (let q = 0; q < 13; q++) { const c = (da + di) / 2; if (campo(x * c, y * c, z * c) < 0) da = c; else di = c } // la forma è stellata: una bisezione basta
    let px = x * da, pz = z * da; const py = y * da, sotto = orlo && py - .012 > -orlo.giu - .015 ? Math.hypot(px / (orlo.rx - .014), pz / (orlo.rz - .014)) : 0; if (sotto > 1) { px /= sotto; pz /= sotto } // sotto la giacca non deve bucarla
    v.copy(O).addScaledVector(X, px).addScaledVector(su, py).addScaledVector(Zz, pz)
  }, zona, uv)
}
