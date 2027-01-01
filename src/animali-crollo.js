// Quando un animale cade non recita una posa: le articolazioni diventano punti con un peso, legati fra loro, che cadono, rimbalzano poco,
// scivolano dove il pendio li porta e si fermano come capita. All'inizio i muscoli tengono ancora un attimo, poi mollano.
import { N_OSSA, OSSO as K, terna, per } from './animali-corpo.js'
const N = 25, L0 = 11, GAMBE = [['omeroS', 'radioS', 'metaAS', 'piedeAS'], ['omeroD', 'radioD', 'metaAD', 'piedeAD'], ['femoreS', 'tibiaS', 'metaPS', 'piedePS'], ['femoreD', 'tibiaD', 'metaPD', 'piedePD']]
const M9 = new Float32Array(9), A3 = new Float32Array(9)
/** Terna da «avanti» e «di lato» (per colonne: lato, su, avanti). */
function base(m, o, fx, fy, fz, sx, sy, sz) {
  let n = 1 / (Math.hypot(fx, fy, fz) || 1); fx *= n; fy *= n; fz *= n; const q = fx * sx + fy * sy + fz * sz; sx -= fx * q; sy -= fy * q; sz -= fz * q; n = Math.hypot(sx, sy, sz); if (n < 1e-5) { sx = 1; sy = sz = 0; n = 1 } sx /= n; sy /= n; sz /= n
  m[o] = sx; m[o + 1] = sy; m[o + 2] = sz; m[o + 3] = fy * sz - fz * sy; m[o + 4] = fz * sx - fx * sz; m[o + 5] = fx * sy - fy * sx; m[o + 6] = fx; m[o + 7] = fy; m[o + 8] = fz
}
/** R[o] = A · B0ᵀ */
function daRiposo(R, o, A, a, B, b) { for (let c = 0; c < 3; c++) for (let j = 0; j < 3; j++) R[o + c * 3 + j] = A[a + j] * B[b + c] + A[a + 3 + j] * B[b + 3 + c] + A[a + 6 + j] * B[b + 6 + c] }

/** Le misure a riposo, una volta per specie. */
function riposo(O) {
  if (O.crollo) return O.crollo
  const r = O.r, G = (n) => [r[K[n] * 3], r[K[n] * 3 + 1], r[K[n] * 3 + 2]], q = []
  const sS = G('omeroS'), aS = G('femoreS'), go = G('radioS'), sc = G('scapolaS')
  q.push(sS, G('omeroD'), aS, G('femoreD'), [0, sc[1] * 1.02, sS[2] * 0.55 + sc[2] * 0.45], [0, go[1] * 0.97, sS[2] * 0.5 + go[2] * 0.5], [0, aS[1] * 0.80, aS[2] * 0.75], G('collo2'), G('testa'), [...O.muso], [...O.codaF])
  for (const g of GAMBE) for (let i = 1; i < 4; i++) q.push(G(g[i]))
  const te = G('testa'), pu = O.S.punte ?? [0, te[1], te[2]]; q.push([pu[0], pu[1], pu[2]], [-pu[0], pu[1], pu[2]]) // le punte dei palchi: toccano terra prima della testa e la tengono di lato
  const P = new Float32Array(N * 3); q.forEach((v, i) => P.set(v, i * 3)); const h = O.anca, D = (a, b) => Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1], P[a * 3 + 2] - P[b * 3 + 2]), leg = []
  const lega = (a, b, min, max, forza, muscolo = 0) => leg.push([a, b, D(a, b) * min, D(a, b) * max, forza, muscolo])
  for (let a = 0; a < 7; a++) for (let b = a + 1; b < 7; b++) lega(a, b, 1, 1, 1)
  for (const a of [0, 1, 4, 5]) lega(a, 7, 0.94, 1.05, 0.7); lega(7, 8, 1, 1, 1); lega(8, 9, 1, 1, 1); lega(4, 8, 0.72, 1.12, 0.6); lega(5, 8, 0.80, 1.12, 0.8); lega(5, 9, 0.85, 1.25, 0.8); lega(6, 8, O.S.colloCorto ?? 1.18, 1.5, 0.45); lega(2, 8, 1.05, 1.45, 0.2); lega(3, 8, 1.05, 1.45, 0.2); lega(7, 9, 0.8, 1.15, 0.8); lega(2, 10, 0.9, 1.1, 0.5); lega(3, 10, 0.9, 1.1, 0.5)
  for (const c of [23, 24]) for (const a of [7, 8, 9]) lega(a, c, 1, 1, O.S.punte ? 1 : 0); lega(23, 24, 1, 1, O.S.punte ? 1 : 0)
  for (let l = 0; l < 4; l++) {
    const p = l, a = L0 + l * 3, altro = l ^ 1, lungo = D(p, a) + D(a, a + 1), lungo2 = D(a, a + 1) + D(a + 1, a + 2)
    lega(p, a, 1, 1, 1); lega(a, a + 1, 1, 1, 1); lega(a + 1, a + 2, 1, 1, 1); leg.push([p, a + 1, lungo * 0.58, lungo * 0.985, 1, 0]); leg.push([a, a + 2, lungo2 * 0.55, lungo2 * 0.99, 1, 0]); lega(altro, a, 0.86, 1.25, 0.8); lega(l < 2 ? 5 : 6, a, 0.7, 1.6, 0.6); leg.push([L0 + (altro) * 3 + 2, a + 2, h * 0.10, 9, 0.5, 0])
    lega(p, a + 2, 1, 1, 0.25, 1); lega(l < 2 ? 4 : 6, a + 1, 1, 1, 0.2, 1) // i muscoli che tengono la gamba dritta, finché tengono
    const m = O.S.distesa ?? (l < 2 ? 0.80 : 0.86), m2 = O.S.distesa ?? 0.86; leg.push([p, a + 1, 0, lungo * m, 0.14, 2]); leg.push([a, a + 2, 0, lungo2 * m2, 0.14, 2]) // e quando mollano la zampa si piega da sola, floscia: niente gambe tese da tavolino
  }
  const T0 = new Float32Array(9), side = P[0] - P[3]; void side
  base(T0, 0, (P[0] + P[3]) / 2 - (P[6] + P[9]) / 2, (P[1] + P[4]) / 2 - (P[7] + P[10]) / 2, (P[2] + P[5]) / 2 - (P[8] + P[11]) / 2, 1, 0, 0)
  const seg = {}, S0 = (n, a, b) => { const t = new Float32Array(9); base(t, 0, b[0] - a[0], b[1] - a[1], b[2] - a[2], 1, 0, 0); seg[n] = t }
  S0('collo1', G('collo1'), G('collo2')); S0('collo2', G('collo2'), G('testa')); S0('testa', G('testa'), [...O.muso]); S0('coda1', G('coda1'), [...O.codaF])
  for (const g of GAMBE) for (let i = 0; i < 3; i++) S0(g[i], G(g[i]), G(g[i + 1]))
  const raggi = new Float32Array(N).fill(0.034 * h); raggi[0] = raggi[1] = raggi[2] = raggi[3] = 0.115 * h; raggi[4] = 0.05 * h; raggi[5] = raggi[6] = 0.075 * h; raggi[23] = raggi[24] = O.S.punte ? -0.10 * h : -9; raggi[7] = 0.10 * h; raggi[8] = 0.075 * h; raggi[9] = 0.035 * h
  return (O.crollo = { P, leg, T0, seg, raggi, mezzoS: [(P[0] + P[3]) / 2, (P[1] + P[4]) / 2, (P[2] + P[5]) / 2], mezzoA: [(P[6] + P[9]) / 2, (P[7] + P[10]) / 2, (P[8] + P[11]) / 2] })
}

export class Crollo {
  /** Dalla posa in cui si trova. (vx, vz): come andava; (sx, sy, sz): la spinta del colpo; lato: da che parte cede (±1). */
  constructor(corpo, vx, vz, suolo, { sx = 0, sy = 0, sz = 0, lato = 1, molle = 0.45, affonda = 0 } = {}) {
    this.C = corpo; this.D = riposo(corpo.O); this.suolo = suolo; this.t = 0; this.fermo = false; this.quieto = 0; this.molle = molle; this.fondo = affonda; this.scivolato = 0
    const { P: r0 } = this.D, k = corpo.k, x = this.x = new Float32Array(N * 3), v = this.v = new Float32Array(N * 3), T = 2 * 9, R = corpo.R, B = corpo.P, r = corpo.O.r
    const da = (i, osso) => { for (let j = 0; j < 3; j++) x[i * 3 + j] = B[osso * 3 + j] }, col = (i, osso) => { const o = osso * 9, dx = (r0[i * 3] - r[osso * 3]) * k, dy = (r0[i * 3 + 1] - r[osso * 3 + 1]) * k, dz = (r0[i * 3 + 2] - r[osso * 3 + 2]) * k; for (let j = 0; j < 3; j++) x[i * 3 + j] = B[osso * 3 + j] + R[o + j] * dx + R[o + 3 + j] * dy + R[o + 6 + j] * dz }
    void T; da(0, K.omeroS); da(1, K.omeroD); da(2, K.femoreS); da(3, K.femoreD); col(4, 2); col(5, 2); col(6, 0); da(7, K.collo2); da(8, K.testa); x.set(corpo.muso, 27); da(10, K.coda3)
    for (const i of [23, 24]) col(i, K.testa); this.corna = corpo.O.S.punte && corpo.corna > 0.3
    this.lato = lato; this.sotto = corpo.O.anca * k < 0.25 ? 0.16 * corpo.O.anca * k : 0; // le zampe corte di lepri e marmotte affondano, il corpo si corica
    GAMBE.forEach((g, l) => { for (let i = 1; i < 4; i++) da(L0 + l * 3 + i - 1, K[g[i]]) })
    const c = Math.cos(corpo.rotta), s = Math.sin(corpo.rotta), h = corpo.O.anca * k
    // La spinta trasversale prevale. Se arriva di fronte, il fianco a valle
    // perde per primo l'appoggio. Le mucche conservano la dinamica del recinto.
    const S = corpo.O.S
    this.fauna = !S.campana
    this.appoggi = 0
    this.freno = 5.2
    if (this.fauna) {
      const d = S.raggio * k, dx = c * d, dz = -s * d
      const dislivello = suolo(corpo.x - dx, corpo.z - dz) - suolo(corpo.x + dx, corpo.z + dz)
      const spinta = sx * c - sz * s
      if (Math.abs(dislivello) > .12 * d && Math.abs(spinta) < Math.abs(dislivello / d)) this.lato = lato = Math.sign(dislivello)
      // Tempo di caduta proporzionale alla radice dell'altezza dell'anca.
      // In neve soffice un animale basso affonda in proporzione di più.
      this.molle *= Math.max(.55, Math.min(1.15, Math.sqrt(h / .8)))
      this.freno += 4 * Math.min(.5, affonda / h)
    }
    for (let i = 0; i < N; i++) { const alto = Math.max(0, Math.min(1.3, (x[i * 3 + 1] - corpo.y) / h)); v[i * 3] = vx * (0.55 + 0.45 * alto) + sx * (i < 10 ? 1 : 0.4) + c * lato * 0.9 * alto; v[i * 3 + 1] = sy; v[i * 3 + 2] = vz * (0.55 + 0.45 * alto) + sz * (i < 10 ? 1 : 0.4) - s * lato * 0.9 * alto }
    this.p = new Float32Array(N * 3)
  }
  get dove() { return this.x }
  passo(dt) {
    if (this.fermo || !(dt > 0)) return false /* a tempo fermo le velocità sarebbero 0/0 */
    const { x, v, p, D } = this, k = this.C.k, quanti = this.corna ? N : 23, giri = Math.max(1, Math.min(4, Math.ceil(dt / 0.0084))), h = dt / giri
    for (let g = 0; g < giri; g++) {
      this.t += h; const muscolo = Math.max(0, 1 - this.t / this.molle), molle = Math.min(1, Math.max(0, this.t / this.molle - 0.6))
      // Senza contatto non c'è una leva per rovesciarsi. Il peso passa
      // dalle zampe al fianco quando cedono i muscoli.
      if (this.fauna ? this.appoggi && !this.sulFianco && muscolo < .5 : this.t > this.molle * 0.5 && this.t < 4.5) {
        const lx = x[0] - x[3], ly = x[1] - x[4], lz = x[2] - x[5], n = Math.hypot(lx, ly, lz) || 1; let c = ly / n; const verso = Math.abs(c) > 0.2 ? Math.sign(c) : -this.lato, q = Math.min(0.5, Math.max(0, 0.985 - Math.abs(c)) * 3) * (this.sotto ? 38 : 26) * h * verso, sx = lx / n * q * 0.5, sz = lz / n * q * 0.5
        for (const i of [0, 2]) v[i * 3 + 1] += q; for (const i of [1, 3]) v[i * 3 + 1] -= q; for (const l of verso > 0 ? [0, 2] : [1, 3]) v[(L0 + l * 3 + 2) * 3 + 1] -= q * 0.6; for (const i of [4]) { v[i * 3] -= sx * 1.4; v[i * 3 + 2] -= sz * 1.4 } for (const i of [5, 6]) { v[i * 3] += sx; v[i * 3 + 2] += sz }
        for (let l = 0; l < 4; l++) for (let j = 0; j < 3; j++) { const o = (L0 + l * 3 + j) * 3; v[o] += sx * 1.2; v[o + 2] += sz * 1.2 }
      }
      for (let i = 0; i < N * 3; i += 3) { p[i] = x[i]; p[i + 1] = x[i + 1]; p[i + 2] = x[i + 2]; v[i + 1] -= 9.81 * h; const f = Math.exp(-h * 0.5); v[i] *= f; v[i + 1] *= f; v[i + 2] *= f; x[i] += v[i] * h; x[i + 1] += v[i + 1] * h; x[i + 2] += v[i + 2] * h }
      for (let n = 0; n < 7; n++) {
        for (const q of D.leg) {
          if (this.fauna && q[1] >= quanti) continue // nessuna leva di palchi assenti
          const f = q[5] === 1 ? q[4] * muscolo : q[5] === 2 ? q[4] * molle : q[4]; if (f <= 0) continue
          const a = q[0] * 3, b = q[1] * 3; let dx = x[b] - x[a], dy = x[b + 1] - x[a + 1], dz = x[b + 2] - x[a + 2]; const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-4, min = q[2] * k, max = q[3] * k, e = d < min ? d - min : d > max ? d - max : 0; if (!e) continue
          const wa = q[0] < 7 ? 0.25 : 1, wb = q[1] < 7 ? 0.25 : 1, s = f * e / d / (wa + wb); dx *= s; dy *= s; dz *= s; x[a] += dx * wa; x[a + 1] += dy * wa; x[a + 2] += dz * wa; x[b] -= dx * wb; x[b + 1] -= dy * wb; x[b + 2] -= dz * wb
        }
        for (let i = 0; i < quanti; i++) { const o = i * 3, y = this.suolo(x[o], x[o + 2]) - this.fondo * (i < 11 ? 0.6 : 0.1) - (i > 10 ? this.sotto : 0) + D.raggi[i] * k; if (x[o + 1] < y) x[o + 1] = y }
      }
      let mosso = 0
      this.appoggi = 0
      for (let i = 0; i < N; i++) {
        const o = i * 3; v[o] = (x[o] - p[o]) / h; v[o + 1] = (x[o + 1] - p[o + 1]) / h; v[o + 2] = (x[o + 2] - p[o + 2]) / h; const l = Math.hypot(v[o], v[o + 1], v[o + 2]); if (l > 25) { const q = 25 / l; v[o] *= q; v[o + 1] *= q; v[o + 2] *= q }
        const y = this.suolo(x[o], x[o + 2]) - this.fondo * (i < 11 ? 0.6 : 0.1) - (i > 10 ? this.sotto : 0) + D.raggi[i] * k
        if (i < quanti && x[o + 1] < y + 0.012) { // tocca la neve: striscia, e il pelo frena più di uno sci
          if (i < 7 || (i >= L0 && i < 23)) this.appoggi++
          if (i < 2 && Math.abs(x[1] - x[4]) > .8 * Math.hypot(x[0] - x[3], x[1] - x[4], x[2] - x[5])) this.sulFianco = true
          const f = Math.max(0, 1 - (this.freno * h) / Math.max(0.05, Math.hypot(v[o], v[o + 2]))) * Math.exp(-h * 1.2); v[o] *= f; v[o + 2] *= f; if (v[o + 1] > 0) v[o + 1] *= 0.2
        }
        if (i < 7) mosso = Math.max(mosso, Math.hypot(v[o], v[o + 1], v[o + 2]))
      }
      this.quieto = (!this.fauna || this.appoggi) && mosso < (this.sotto ? 0.03 : 0.10) ? this.quieto + h : 0
    }
    this.andatura = Math.hypot(v[0], v[2]); if ((this.quieto > 0.9 && this.t > 1.2) || this.t > 14) this.fermo = true
    this.scrivi(); return true
  }
  /** Dai punti alle ossa del corpo. */
  scrivi() {
    const { x, D, C } = this, { R, P, k } = C, r = C.O.r, m = (a, b, j) => (x[a * 3 + j] + x[b * 3 + j]) / 2
    const sx = m(0, 1, 0), sy = m(0, 1, 1), sz = m(0, 1, 2), ax = m(2, 3, 0), ay = m(2, 3, 1), az = m(2, 3, 2), fx = sx - ax, fy = sy - ay, fz = sz - az, l1x = x[0] - x[3], l1y = x[1] - x[4], l1z = x[2] - x[5], l0x = x[6] - x[9], l0y = x[7] - x[10], l0z = x[8] - x[11]
    const tronco = (i, lx, ly, lz, px, py, pz, q) => { base(M9, 0, fx, fy, fz, lx, ly, lz); daRiposo(R, i * 9, M9, 0, D.T0, 0); const o = i * 9, dx = (r[i * 3] - q[0]) * k, dy = (r[i * 3 + 1] - q[1]) * k, dz = (r[i * 3 + 2] - q[2]) * k; P[i * 3] = px + R[o] * dx + R[o + 3] * dy + R[o + 6] * dz; P[i * 3 + 1] = py + R[o + 1] * dx + R[o + 4] * dy + R[o + 7] * dz; P[i * 3 + 2] = pz + R[o + 2] * dx + R[o + 5] * dy + R[o + 8] * dz }
    tronco(0, l0x, l0y, l0z, ax, ay, az, D.mezzoA); tronco(2, l1x, l1y, l1z, sx, sy, sz, D.mezzoS); tronco(1, l0x + l1x, l0y + l1y, l0z + l1z, sx, sy, sz, D.mezzoS)
    const osso = (n, padre, i) => { const o = K[n]; C.attacca(o, padre); const a = o * 3; base(M9, 0, x[i * 3] - P[a], x[i * 3 + 1] - P[a + 1], x[i * 3 + 2] - P[a + 2], l1x, l1y, l1z); daRiposo(R, o * 9, M9, 0, D.seg[n], 0) }
    osso('collo1', 2, 7); osso('collo2', K.collo1, 8); osso('testa', K.collo2, 9); osso('coda1', 0, 10)
    const segue = (i, p) => { R.copyWithin(i * 9, p * 9, p * 9 + 9); C.attacca(i, p) }
    segue(6, 5); segue(7, 5); segue(8, 5); segue(30, 5); segue(10, 9); segue(11, 10); segue(K.scapolaS, 2); segue(K.scapolaD, 2)
    if (C.collo !== 1) for (let i = 3; i < 5; i++) for (let j = 0; j < 3; j++) R[i * 9 + j] *= C.collo
    if (C.corna !== 1) for (let j = 270; j < 279; j++) R[j] *= C.corna
    for (let l = 0; l < 4; l++) {
      const g = GAMBE[l], a = L0 + l * 3, dietro = l > 1; let px = x[l * 3], py = x[l * 3 + 1], pz = x[l * 3 + 2]
      for (let i = 0; i < 3; i++) { const o = K[g[i]], q = (a + i) * 3; P[o * 3] = px; P[o * 3 + 1] = py; P[o * 3 + 2] = pz; if (dietro) base(M9, 0, x[q] - px, x[q + 1] - py, x[q + 2] - pz, l0x, l0y, l0z); else base(M9, 0, x[q] - px, x[q + 1] - py, x[q + 2] - pz, l1x, l1y, l1z); daRiposo(R, o * 9, M9, 0, D.seg[g[i]], 0); px = x[q]; py = x[q + 1]; pz = x[q + 2] }
      const o3 = K[g[3]], cede = Math.min(1, Math.max(0, (this.t - this.molle * 0.6) * 2.5)) * (dietro ? 0.45 : 0.7); C.attacca(o3, K[g[2]]); terna(A3, 0, 0, cede, 0); per(R, o3 * 9, R, K[g[2]] * 9, A3, 0) // la nocca senza più tendine che tira
    }
    C.x = (sx + ax) / 2; C.z = (sz + az) / 2; C.muso[0] = x[27]; C.muso[1] = x[28]; C.muso[2] = x[29]; if (C.O.S.campana) C.terra = this.suolo(x[21], x[23])
  }
}
export { N_OSSA }
