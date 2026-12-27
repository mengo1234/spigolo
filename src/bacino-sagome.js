// Bacino, glutei e attacco delle cosce delle sagome (folla.js). Una forma sola, descritta come campo: bacino, glutei e cosce fusi morbidi, come sotto la stoffa.
// Ci si appoggiano tre pelli: il bacino, la parte alta delle gambe (pantaloni-sagome.js) e il fondo della giacca. Così la coscia continua il gluteo senza scalino
// e l'orlo scende sopra al sedere invece di finirci dentro. Il numero dei punti non cambia mai, così le pose si mescolano. Misure in metri.
import { Vector3 } from 'three'
const LAT = [9, 5, 3], LON = [18, 10, 6], P = new Vector3(), D = new Vector3(), W = new Vector3()
const liscio = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) }, min = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25 }
const pronti = new WeakMap()
/** La forma di questa posa. campo(x, y, z, quale, tasca): quanto si è fuori (negativo = dentro); quale 0|1 = solo quella gamba, 2 = tutte e due. */
export function fianchi(J, C) {
  let F = pronti.get(J); if (F) return F
  const k = C.largo > 1 ? 1.12 : C.donna ? .955 : 1, su = J.su, X = J.assB.clone().addScaledVector(su, -J.assB.dot(su)).normalize(), Z = new Vector3().crossVectors(X, su), O = J.anca.clone().addScaledVector(su, -.012)
  const G = [0, 1].map((i) => { const h = J.anche[i].clone().addScaledVector(su, .012).sub(O), d = J.ginocchia[i].clone().sub(J.anche[i]), l = d.length(); d.normalize(); const piega = Math.max(0, d.dot(Z)), s = i ? -1 : 1; return { l, h: [h.dot(X), h.dot(su), h.dot(Z)], d: [d.dot(X), d.dot(su), d.dot(Z)], g: [s * .066 * k, -.034 - .030 * piega, -.040 + .004 * piega] } })
  const campo = (x, y, z, quale = 2, tasca = false) => {
    const ax = x / (.156 * k), ay = (y - .05) / .130, az = (z + .004) / (.114 * k), r = Math.sqrt(ax * ax + ay * ay + az * az); let f = (r - 1) * .118 * k
    for (let i = 0; i < 2; i++) {
      if (quale !== 2 && quale !== i) continue
      const { h, d, g, l } = G[i], a = x - h[0], b = y - h[1], c = z - h[2], t = Math.max(0, Math.min(tasca ? .20 : l * .8, a * d[0] + b * d[1] + c * d[2])), n = Math.hypot(a - d[0] * t, b - d[1] * t, c - d[2] * t)
      f = min(f, n - (.099 - .040 * t / l - (tasca ? .006 * liscio(.05, .12, t) + .055 * (t / .20) ** 3 : 0)) * k, .070)
      f = min(f, Math.hypot(x - g[0], (y - g[1]) * .82, z - g[2]) - .084 * k, .110) // il gluteo: largo e basso, scende nella coscia
    }
    return f
  }
  pronti.set(J, F = { campo, O, X, su, Z, piega: G.map((g) => Math.min(1, Math.hypot(Math.max(0, g.d[2]), .7 * g.d[0]))) }); return F
}
/** Porta v sulla pelle: se è più dentro di `fuori` esce lungo la direzione che lo allontana da c. massimo = quanto può uscire, rientra = quanto può tornare in dentro se sporge. */
export function appoggia(F, v, c, fuori, quale = 2, massimo = .07, rientra = 0) {
  D.subVectors(v, c); const l = D.length(); if (l < 1e-5) return v; D.divideScalar(l); let s = 0
  for (let q = 0; q < 8; q++) { P.copy(v).addScaledVector(D, s).sub(F.O); const m = fuori - F.campo(P.dot(F.X), P.dot(F.su), P.dot(F.Z), quale), era = s; s = Math.min(massimo, Math.max(-Math.min(rientra, l * .8), s + m)); if (Math.abs(s - era) < 1e-4) break }
  return v.addScaledVector(D, s)
}
/** Il fondo della giacca: dietro scende un po' di più, davanti sale quando la coscia si piega, e tutto l'orlo si posa sopra glutei e cosce. */
export function orloGiacca(J, C, t, a, v, c, e = 0) {
  if (t > .62) return v; const F = fianchi(J, C), alto = 1 - liscio(0, .40, t), s = Math.sin(a), dietro = Math.max(0, -s), davanti = Math.max(0, s), l = liscio(-.5, .5, Math.cos(a)), piega = F.piega[1] + (F.piega[0] - F.piega[1]) * l
  const su = J.seduto ? 0 : alto * ((C.largo > 1 ? .175 : .115) * piega * davanti - .062 * dietro ** 1.5); W.copy(c).addScaledVector(F.su, su); v.addScaledVector(F.su, su)
  // la giacca cade dritta: in vita la stoffa resta staccata dal corpo invece di stringere e riaprirsi a campana
  if (!J.seduto) { D.subVectors(v, W); const r = D.length() || 1; v.addScaledVector(D, .024 * liscio(.02, .26, t) * (1 - liscio(.36, .62, t)) * (.55 + .45 * Math.abs(Math.cos(a))) / r) }
  return appoggia(F, v, W, .010 + .004 * alto + (.012 + .020 * piega) * davanti * alto + e, 2, J.seduto ? .03 : .12)
}
export function bacino(B, J, C, lod, griglia, zona, uv) {
  const n = LAT[lod], m = LON[lod], F = fianchi(J, C)
  griglia(B, n, m, (i, j, v) => {
    const b = -Math.PI / 2 + (i / n) ** .9 * (Math.PI / 2 + .75), a = -Math.PI / 2 + j / m * Math.PI * 2, x = Math.cos(b) * Math.cos(a), y = Math.sin(b), z = Math.cos(b) * Math.sin(a)
    let da = .02, di = .36; for (let q = 0; q < 13; q++) { const c = (da + di) / 2; if (F.campo(x * c, y * c, z * c, 2, true) < 0) da = c; else di = c } // la forma è stellata: una bisezione basta
    v.copy(F.O).addScaledVector(F.X, x * da).addScaledVector(F.su, y * da).addScaledVector(F.Z, z * da)
  }, zona, uv)
}
