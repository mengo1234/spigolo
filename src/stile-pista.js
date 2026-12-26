// Come si muove ognuno mentre scia, sopra le mosse comuni di folla.js: mani larghe o raccolte, schiena dritta o curva, molleggio, testa che ti cerca, gesti.
// Lavora sui punti di corpi-pista.js (metri, davanti = +z, la sinistra = +x): 0 bacino, 3 su, 6 avanti, 9 mani, 15 gomiti, 41 testa, 59 bastoni.
import * as THREE from 'three'
const V = () => new THREE.Vector3(), caso = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }, limita = (x, a, b) => Math.min(b, Math.max(a, x))
/** [mani larghe, mani alte, mani avanti, schiena (+ curva in avanti), molleggio, quanto oscilla] in metri e radianti, per carattere. */
const MODI = {
  tranquillo: [0.02, -0.07, -0.05, -0.07, 0.016, 0.6], prudente: [0.07, 0.03, 0.08, 0.1, 0.006, 0.3], imbranato: [0.17, 0.13, 0.02, -0.12, 0.02, 1.7], curioso: [0.04, -0.02, -0.02, -0.09, 0.022, 0.9], testardo: [0.06, -0.03, 0.02, 0.05, 0.01, 0.4],
  esperto: [0.01, 0.02, 0.07, 0.03, 0.024, 0.35], garista: [-0.04, 0.05, 0.1, 0.12, 0.012, 0.3], velocista: [-0.09, 0.07, 0.13, 0.18, 0.006, 0.2], giocoliere: [0.12, 0.0, -0.04, -0.05, 0.045, 1.3], bimbo: [0.13, 0.07, 0.03, -0.02, 0.028, 1.2],
}
/** I gesti: per braccio [fuori, su, avanti] e quanto è teso; t = secondi. s = la mano sinistra, d = la destra. */
const GESTI = {
  saluta: (t) => ({ d: [0.45 + 0.35 * Math.sin(t * 9), 0.95, 0.2, 0.95] }),
  indicaS: (t) => ({ s: [1, 0.12 + 0.08 * Math.sin(t * 8), 0.3, 1] }), indicaD: (t) => ({ d: [1, 0.12 + 0.08 * Math.sin(t * 8), 0.3, 1] }),
  alt: (t) => ({ d: [0.2, 0.25 + 0.06 * Math.sin(t * 4), 0.95, 0.8] }), pollice: () => ({ d: [0.3, 0.35, 0.85, 0.72] }),
  pugno: (t) => ({ d: [0.25, 0.75 + 0.16 * Math.sin(t * 15), 0.6, 0.75] }), esulta: (t) => ({ s: [0.5, 0.95, 0.1 + 0.1 * Math.sin(t * 12), 1], d: [0.5, 0.95, 0.1 - 0.1 * Math.sin(t * 12), 1] }),
  sbraccia: (t) => ({ s: [0.95, 0.15 + 0.6 * Math.sin(t * 10), 0.6 * Math.cos(t * 10), 0.95], d: [0.95, 0.15 - 0.6 * Math.sin(t * 9 + 1), -0.6 * Math.cos(t * 9 + 1), 0.95] }),
  croce: (t) => ({ s: [-0.35, 0.95, 0.25 + 0.05 * Math.sin(t * 5), 0.95], d: [-0.35, 0.95, 0.35 - 0.05 * Math.sin(t * 5), 0.95] }), // braccia incrociate in alto: fermatevi, c'è uno a terra
  filma: () => ({ s: [0.1, 0.12, 0.95, 0.72], d: [0.1, 0.12, 0.95, 0.72] }), telefona: () => ({ d: [0.42, 0.42, 0.12, 0.5] }),
  // le mani di chi aspetta: la maschera, i guanti, il colletto, la neve sui calzoni, le mani battute, la schiena, un sorso
  occhiali: (t) => ({ d: [-0.5, 0.62 + 0.05 * Math.sin(t * 5.3), 0.56, 0.66] }), guanti: (t) => ({ s: [-0.34, -0.42 + 0.05 * Math.sin(t * 6.1), 0.8, 0.76], d: [-0.3 + 0.1 * Math.sin(t * 4.7), -0.5, 0.8, 0.78] }), collo: (t) => ({ s: [-0.55, 0.12 + 0.06 * Math.sin(t * 4), 0.6, 0.6] }),
  spolvera: (t) => ({ s: [0.02, -0.92, 0.3 + 0.2 * Math.sin(t * 11), 1.05] }), batte: (t) => { const a = Math.abs(Math.sin(t * 6.7)); return { s: [-0.32 + 0.3 * a, -0.3, 0.85, 0.78], d: [-0.32 + 0.3 * a, -0.3, 0.85, 0.78] } }, schiena: (t) => ({ s: [0.45, -0.85, -0.42, 0.85], d: [0.45, -0.85, -0.42 + 0.03 * Math.sin(t * 3), 0.85] }), beve: (t) => ({ d: [-0.42, 0.42 + 0.06 * Math.sin(t * 2), 0.62, 0.62] }),
  afferra: () => ({ d: [0.25, -0.9, 0.25, 1.15], s: [0.85, 0.55, 0.1, 1] }),
}
const su = V(), fr = V(), sx = V(), a = V(), b = V(), sp = V(), q = new THREE.Quaternion(), g = new THREE.Quaternion()

export function stile(o, X, n, dt, tempo) {
  const m = MODI[n.tipo] ?? MODI.tranquillo, k = o.k, e = n.i * 3.17, u = (j) => (caso(e + j) - 0.5) * 2, S = o.stile ??= { w: 0, molla: 0, guarda: 0, fase: caso(e) * 6, ultimo: null }
  const vivo = n.stato !== 'fermo' && n.stato !== 'parte' ? 1 : 0, h = Math.min(0.1, dt), liscia = (x, y, f) => x + (y - x) * (1 - Math.exp(-h * f)); S.vivo = liscia(S.vivo ?? vivo, vivo, 4); S.fase += h * (5 + 3 * caso(e + 9)) * (0.6 + 0.05 * (n.vc ?? 0))
  su.fromArray(X, 3).normalize(); fr.fromArray(X, 6); fr.addScaledVector(su, -fr.dot(su)).normalize(); sx.crossVectors(su, fr)
  // il portamento: ognuno il suo, sempre
  const w = S.vivo, larghe = (m[0] + 0.035 * u(1)) * w * k, alte = (m[1] + 0.03 * u(2)) * w * k, avanti = (m[2] + 0.03 * u(3)) * w * k, dondola = m[5] * w * k, storta = 0.022 * u(5) * w * k, bilico = (n.sbilancia > 0 ? Math.min(1, n.sbilancia) : 0)
  S.molla = liscia(S.molla, Math.max(n.molla ?? 0, 0), 16); const giu = -Math.abs(Math.sin(S.fase * 0.5)) * m[4] * w * k - 0.2 * S.molla * k
  X[1] += giu; const schiena = (m[3] + 0.05 * u(4)) * w + 0.3 * S.molla + 0.2 * bilico * Math.sin(tempo * 7 + e)
  g.setFromAxisAngle(sx, schiena); su.applyQuaternion(g); fr.applyQuaternion(g); g.setFromAxisAngle(fr, 0.03 * dondola / k * Math.sin(S.fase * 0.5 + 1) + 0.25 * bilico * Math.sin(tempo * 9 + e * 2)); su.applyQuaternion(g)
  // la testa ti cerca, e le spalle la seguono un poco
  S.guarda = liscia(S.guarda, n.sguardo ?? 0, 9); if (Math.abs(S.guarda) > 0.01) { g.setFromAxisAngle(su, limita(S.guarda, -1.35, 1.35) * 0.85); q.fromArray(X, 41).normalize().premultiply(g).toArray(X, 41); g.setFromAxisAngle(su, S.guarda * 0.2); fr.applyQuaternion(g) }
  sx.crossVectors(su, fr); su.toArray(X, 3); fr.toArray(X, 6)
  // le braccia: il portamento, e sopra il gesto se c'è
  const G = n.gesto; if (G) S.ultimo = G; const entra = G ? Math.min(1, G.t / 0.22, Math.max(0, (G.dura - G.t) / 0.3)) : 0; S.w = liscia(S.w, entra, 14); const A = S.w > 0.01 && S.ultimo ? GESTI[S.ultimo.nome]?.(S.ultimo.t) : null
  for (let i = 0; i < 2; i++) {
    const l = i ? -1 : 1, p = 9 + i * 3, c = 15 + i * 3, onda = Math.sin(S.fase * 0.5 + i * 2.4)
    a.copy(sx).multiplyScalar(l * larghe).addScaledVector(su, alte + (i ? storta : -storta) + 0.022 * dondola * onda).addScaledVector(fr, avanti + 0.02 * dondola * Math.cos(S.fase * 0.5 + i * 2)); a.y += giu
    const D = A?.[i ? 'd' : 's']; let mx = a.x, my = a.y, mz = a.z
    if (D) { // la mano va dove dice il gesto, partendo dalla spalla
      sp.fromArray(X, 0).addScaledVector(su, 0.47 * k).addScaledVector(sx, l * 0.19 * k); b.copy(sx).multiplyScalar(l * D[0]).addScaledVector(su, D[1]).addScaledVector(fr, D[2]).normalize(); const L = 0.53 * k * D[3]
      const tx = sp.x + b.x * L - X[p], ty = sp.y + b.y * L - X[p + 1], tz = sp.z + b.z * L - X[p + 2], f = S.w; mx += (tx - mx) * f; my += (ty - my) * f; mz += (tz - mz) * f
      const gx = sp.x + b.x * L * 0.5 + sx.x * l * 0.08 * k, gy = sp.y + b.y * L * 0.5 - 0.09 * k, gz = sp.z + b.z * L * 0.5 - fr.z * 0.05 * k; X[c] += (gx - X[c]) * f; X[c + 1] += (gy - X[c + 1]) * f; X[c + 2] += (gz - X[c + 2]) * f
      const t = 65 + i * 3; X[t] += (0.12 * l - X[t]) * f * 0.8; X[t + 1] += (-1 - X[t + 1]) * f * 0.8; X[t + 2] += (-0.25 - X[t + 2]) * f * 0.8 // il bastone pende dalla mano
    } else { X[c] += a.x * 0.7; X[c + 1] += a.y * 0.6; X[c + 2] += a.z * 0.5 }
    X[p] += mx; X[p + 1] += my; X[p + 2] += mz; if (X[74 + i]) { X[59 + i * 3] += mx; X[60 + i * 3] += my; X[61 + i * 3] += mz }
  }
}
