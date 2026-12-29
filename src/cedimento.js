// Come va giù chi scia: venti punti con il loro peso (corpo, punte e code degli sci, puntali) legati dalle ossa, sulla neve vera e sul pendio.
// Niente pose scritte: il colpo prende dove arriva, le gambe cedono, le mani cercano terra, gli sci si impuntano, torcono la gamba e si sganciano.
// A terra chi è cosciente si tiene la ferita, si rannicchia, prova a trascinarsi. Il corpo lo veste chi chiama `scrivi` (scontro-conti.js → vivacizza).
// Lo stesso principio della caduta dei rifugi (cadere.js), rifatto per la velocità e la pendenza.
import * as THREE from 'three'

const AS = 0, AD = 1, VI = 2, SS = 3, SD = 4, TE = 5, GS = 6, GD = 7, MS = 8, MD = 9, KS = 10, KD = 11, CS = 12, CD = 13, PS = 14, TS = 15, PD = 16, TD = 17, BS = 18, BD = 19, N = 20, PASSO = 1 / 120, G = 9.81
const PESO = [11, 11, 14, 9, 9, 5.5, 2.4, 2.4, 1.4, 1.4, 7, 7, 4.5, 4.5, 1.1, 1.1, 1.1, 1.1, 0.12, 0.12], RAGGIO = [0.115, 0.115, 0.12, 0.09, 0.09, 0.125, 0.05, 0.05, 0.045, 0.045, 0.07, 0.07, 0.085, 0.085, 0.012, 0.012, 0.012, 0.012, 0.012, 0.012]
const PRESA = [1, 1, 1, 1, 1, 0.8, 1.2, 1.2, 1.3, 1.3, 1.2, 1.2, 1.4, 1.4, 0.5, 0.7, 0.5, 0.7, 0.6, 0.6] // quanto morde la neve, rispetto alla stoffa
const LEGGERO = PESO.map((m) => 1 / m), LATO = 0.095, SPALLA = 0.185, BUSTO = 0.47, VITA = 0.23, TESTA = 0.255, BRACCIO = 0.285, AVAMBRACCIO = 0.25, COSCIA = 0.43, TIBIA = 0.42, PUNTA = 0.86, CODA = 0.74, ASTA = 1.06, SUOLA = 0.13
const OSSA = [[AS, AD, 2 * LATO], [SS, SD, 2 * SPALLA], [SS, GS, BRACCIO], [SD, GD, BRACCIO], [GS, MS, AVAMBRACCIO], [GD, MD, AVAMBRACCIO], [AS, KS, COSCIA], [AD, KD, COSCIA], [KS, CS, TIBIA], [KD, CD, TIBIA], [AS, VI, Math.hypot(LATO, VITA)], [AD, VI, Math.hypot(LATO, VITA)], [SS, VI, Math.hypot(SPALLA, BUSTO - VITA)], [SD, VI, Math.hypot(SPALLA, BUSTO - VITA)]]
const H = Math.hypot(SPALLA - LATO, BUSTO), O = Math.hypot(SPALLA + LATO, BUSTO), LIMITI = [[AS, SS, H * 0.8, H * 1.04], [AD, SD, H * 0.8, H * 1.04], [AS, SD, O * 0.84, O * 1.05], [AD, SS, O * 0.84, O * 1.05], [TE, SS, 0.265, 0.36], [TE, SD, 0.265, 0.36], [TE, VI, 0.43, 0.5], [KS, KD, 0.15, 0.95], [CS, CD, 0.16, 1.3], [MS, MD, 0.1, 9], [MS, VI, 0.17, 9], [MD, VI, 0.17, 9], [GS, VI, 0.19, 9], [GD, VI, 0.19, 9], [KS, SS, 0.3, 9], [KD, SD, 0.3, 9], [CS, AS, 0.52, 9], [CD, AD, 0.52, 9], [MS, TE, 0.15, 9], [MD, TE, 0.15, 9], [SS, MS, 0.25, 9], [SD, MD, 0.25, 9]] // ginocchio e gomito: con la tuta imbottita non si chiudono del tutto
const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion(), u = V(), v = V(), w = V(), s = V(), f = V(), x = V(), z = V(), t1 = V(), qa = Q(), qb = Q(), qc = Q(), M4 = new THREE.Matrix4(), INV = new THREE.Matrix4(), Y = new THREE.Vector3(0, 1, 0)
const liscio = (a, b, k) => { const q = Math.min(1, Math.max(0, (k - a) / (b - a))); return q * q * (3 - 2 * q) }, base = (o, a, b, c) => o.setFromRotationMatrix(M4.makeBasis(a, b, c))

export class Cedimento {
  /**
   * X: i punti del corpo adesso (corpo-vero.js) · corpo: l'oggetto che lo porta · suolo(x, z) · vx, vz: quanto correva · colpo: { x, y, z, vx, vy, vz } la spinta e dov'è arrivata (raggio: quanto si allarga)
   * cosciente 0-1 · male 0-2 · parte e lato: dove fa male · tavola · bastoni: li ha ancora
   */
  constructor(X, corpo, suolo, { vx = 0, vz = 0, colpo = null, cosciente = 1, male = 1, parte = 'busto', lato = 1, tavola = false, bastoni = true, taglia = 1, striscia = false } = {}) {
    Object.assign(this, { corpo, suolo, cosciente, male, parte, lato, tavola, taglia, trascina: striscia, t: 0, a: 0, resto: 0, colpi: 0, botta: 0, aria: false, peso: 1, prono: false, vx, vz, vy: 0, fermo: 0, monco: null }); this.S = Array.from({ length: 16 }, Math.random)
    const p = this.p = new Float64Array(N * 3), k = taglia; corpo.updateWorldMatrix(true, false); const W = corpo.matrixWorld, met = (i, a) => { a.applyMatrix4(W); p[i * 3] = a.x; p[i * 3 + 1] = a.y; p[i * 3 + 2] = a.z }, X3 = (o, i) => o.fromArray(X, i)
    X3(s, 3).normalize(); X3(f, 6); f.addScaledVector(s, -f.dot(s)).normalize(); x.crossVectors(s, f); X3(w, 71); if (w.lengthSq() < 0.1) w.copy(x); w.normalize(); X3(u, 0)
    met(AS, v.copy(u).addScaledVector(w, LATO * k)); met(AD, v.copy(u).addScaledVector(w, -LATO * k)); met(VI, v.copy(u).addScaledVector(s, VITA * k)); met(SS, v.copy(u).addScaledVector(s, BUSTO * k).addScaledVector(x, SPALLA * k)); met(SD, v.copy(u).addScaledVector(s, BUSTO * k).addScaledVector(x, -SPALLA * k)); met(TE, v.copy(u).addScaledVector(s, (BUSTO + TESTA) * k).addScaledVector(f, 0.03 * k))
    for (let i = 0; i < 2; i++) { met(GS + i, X3(v, 15 + i * 3)); met(MS + i, X3(v, 9 + i * 3)); met(KS + i, X3(v, 21 + i * 3)); met(CS + i, X3(v, 27 + i * 3)) }
    // gli sci: punta e coda, con il piede in mezzo; i bastoni: il puntale
    this.sci = [!tavola, !tavola]; this.aste = [0, 1].map((i) => bastoni && !tavola && X[74 + i] > 0.5); this.legami = []; const lega = (a, b, l) => this.legami.push([a, b, l * k])
    if (tavola) { u.fromArray(X, 76); qa.fromArray(X, 79).normalize(); this.tavola = { q0: qa.clone() }; met(PS, v.set(0, 0, 0.76 * k).applyQuaternion(qa).add(u)); met(TS, v.set(0, 0, -0.76 * k).applyQuaternion(qa).add(u)); const a = 0.27, h = SUOLA; lega(PS, TS, 1.52); for (const [c, q] of [[CS, -a], [CD, a]]) { lega(c, PS, Math.hypot(0.76 - q, h)); lega(c, TS, Math.hypot(0.76 + q, h)) } lega(CS, CD, 2 * a) }
    else for (let i = 0; i < 2; i++) { qa.fromArray(X, 51 + i * 4).normalize(); u.fromArray(X, 45 + i * 3); met(PS + i * 2, v.set(0, 0, PUNTA * k).applyQuaternion(qa).add(u)); met(TS + i * 2, v.set(0, 0, -CODA * k).applyQuaternion(qa).add(u)); const c = CS + i, g = KS + i, P = PS + i * 2, T = TS + i * 2, hy = SUOLA + TIBIA * 0.97, hz = TIBIA * 0.22; lega(P, T, PUNTA + CODA); lega(c, P, Math.hypot(PUNTA, SUOLA)); lega(c, T, Math.hypot(CODA, SUOLA)); lega(g, P, Math.hypot(PUNTA - hz, hy)); lega(g, T, Math.hypot(CODA + hz, hy)) }
    for (let i = 0; i < 2; i++) if (this.aste[i]) { u.fromArray(X, 65 + i * 3).normalize(); met(BS + i, v.fromArray(X, 59 + i * 3).addScaledVector(u, ASTA * k)) } else for (let j = 0; j < 3; j++) p[(BS + i) * 3 + j] = p[(MS + i) * 3 + j]
    // la velocità di ognuno: la corsa di tutti, più il colpo che prende soprattutto lì vicino
    const o = this.o = new Float64Array(p); let somma = 0, tot = 0; const pesi = PESO.map((m, i) => { if (!colpo) return 0; const d = Math.hypot(p[i * 3] - colpo.x, p[i * 3 + 1] - colpo.y, p[i * 3 + 2] - colpo.z), g = Math.exp(-((d / (colpo.raggio ?? 0.42)) ** 2)); somma += g * m; tot += m; return g }), cresce = colpo ? Math.min(2.6, tot / Math.max(0.01, somma)) : 0
    this.normale(); const vy = corpo.matrixWorld.elements[13] - suolo(corpo.matrixWorld.elements[12], corpo.matrixWorld.elements[14]) < 0.4 ? this.gx * vx + this.gz * vz : 0 // chi scendeva corre lungo il pendio: in orizzontale prenderebbe il volo
    for (let i = 0; i < N; i++) { const g = colpo ? 0.35 + 0.65 * pesi[i] * cresce : 0, h = i >= CS ? 0.3 : 1; o[i * 3] -= (vx + (colpo ? colpo.vx * g * h : 0)) * PASSO; o[i * 3 + 1] -= (vy + (colpo ? colpo.vy * g * h : 0)) * PASSO; o[i * 3 + 2] -= (vz + (colpo ? colpo.vz * g * h : 0)) * PASSO }
    const forte = Math.hypot(vx, vz) + (colpo ? Math.hypot(colpo.vx, colpo.vz) : 0) * 1.4; this.sgancia = [0, 1].map((i) => (this.S[i] < Math.min(0.94, 0.25 + forte * 0.07) ? 0.12 + this.S[i + 2] * 0.6 : 99)); this.molla = [0, 1].map((i) => 0.25 + this.S[i + 4] * 1.1) // quando lascia il bastone
    x.set(vx + (colpo?.vx ?? 0), 0, vz + (colpo?.vz ?? 0)); if (x.lengthSq() < 0.01) x.set(this.S[6] - 0.5, 0, this.S[7] - 0.5); x.normalize(); this.dx = x.x; this.dz = x.z; this.zoppa = parte === 'gamba' ? (lato > 0 ? 0 : 1) : -1; this.qT = null; this.testa0 = new THREE.Quaternion(); this.X0 = X.slice(); this.normale(); this.teste(X)
  }
  /** La testa rispetto al petto, com'era prima del colpo. */
  teste(X) { s.fromArray(X, 3).normalize(); f.fromArray(X, 6); f.addScaledVector(s, -f.dot(s)).normalize(); x.crossVectors(s, f); base(qa, x, s, f); this.testa0.copy(qa).invert().multiply(qb.fromArray(X, 41).normalize()) }
  normale() { const p = this.p, a = (p[0] + p[3]) / 2, b = (p[2] + p[5]) / 2, e = 0.7, S = this.suolo; this.gx = (S(a + e, b) - S(a - e, b)) / (2 * e); this.gz = (S(a, b + e) - S(a, b - e)) / (2 * e); const l = 1 / Math.sqrt(1 + this.gx ** 2 + this.gz ** 2); this.nx = -this.gx * l; this.ny = l; this.nz = -this.gz * l }
  tira(i, X, Y_, Z, k, smorza = 0.04) { const { p, o } = this, j = i * 3, h = k * PASSO * PASSO; for (const [q, m] of [[X, 0], [Y_, 1], [Z, 2]]) { const g = j + m; p[g] += (q - p[g]) * h; const vm = (p[m] - o[m]); o[g] += (p[g] - o[g] - vm) * smorza } }
  lega(a, b, min, max, forza = 1) { const p = this.p, A = a * 3, B = b * 3, dx = p[B] - p[A], dy = p[B + 1] - p[A + 1], dz = p[B + 2] - p[A + 2], d = Math.sqrt(dx*dx + dy*dy + dz*dz) || 1e-6; if (d >= min && d <= max) return 0; const wa = LEGGERO[a], wb = LEGGERO[b], e = d - (d < min ? min : max), g = e / d / (wa + wb) * forza; p[A] += dx * g * wa; p[A + 1] += dy * g * wa; p[A + 2] += dz * g * wa; p[B] -= dx * g * wb; p[B + 1] -= dy * g * wb; p[B + 2] -= dz * g * wb; return e }
  /** Una giuntura che non si piega oltre: `b` va di `e` verso X, Y_, Z e gli altri due rinculano, `a` per la parte `fa` e `c` per il resto. Senza rinculo il corpo si spingeva da solo e ripartiva da terra. */
  leva(a, b, c, fa, X, Y_, Z, e) { const p = this.p, A = a * 3, B = b * 3, C = c * 3, fc = 1 - fa, g = e / (LEGGERO[b] + fa * fa * LEGGERO[a] + fc * fc * LEGGERO[c]), ha = g * fa * LEGGERO[a], hb = g * LEGGERO[b], hc = g * fc * LEGGERO[c]; p[A] -= X * ha; p[A + 1] -= Y_ * ha; p[A + 2] -= Z * ha; p[B] += X * hb; p[B + 1] += Y_ * hb; p[B + 2] += Z * hb; p[C] -= X * hc; p[C + 1] -= Y_ * hc; p[C + 2] -= Z * hc }
  /** Lo sci o il bastone di quel punto è ancora attaccato? */
  addosso(i) { return i < PS || (this.tavola ? i < PD : i < BS ? this.sci[i < PD ? 0 : 1] : this.aste[i - BS]) }
  /** Quanta energia di moto ha addosso, sci e bastoni compresi finché li ha. */
  moto(n) { const { p, o } = this; let e = 0; for (let i = 0; i < n; i++) if (this.addosso(i)) { const j = i * 3; e += PESO[i] * ((p[j] - o[j]) ** 2 + (p[j + 1] - o[j + 1]) ** 2 + (p[j + 2] - o[j + 2]) ** 2) } return e }
  /** Il davanti del petto e del bacino, dai punti. */
  davanti(o, a, b, giu, su) { const p = this.p; u.set(p[a * 3] - p[b * 3], p[a * 3 + 1] - p[b * 3 + 1], p[a * 3 + 2] - p[b * 3 + 2]); v.set((p[su * 3] + p[(su + (su === SS ? 1 : 0)) * 3] - p[giu * 3] - p[(giu + (giu === AS ? 1 : 0)) * 3]) / 2, (p[su * 3 + 1] + p[(su + (su === SS ? 1 : 0)) * 3 + 1] - p[giu * 3 + 1] - p[(giu + (giu === AS ? 1 : 0)) * 3 + 1]) / 2, (p[su * 3 + 2] + p[(su + (su === SS ? 1 : 0)) * 3 + 2] - p[giu * 3 + 2] - p[(giu + (giu === AS ? 1 : 0)) * 3 + 2]) / 2); return o.crossVectors(u, v).normalize() }
  un() {
    const { p, o, t, S, taglia: k } = this, g = G * PASSO * PASSO, quieto = this.a && t - this.a > 0.5, n = this.tavola ? 16 : N; let mx = 0, my = 0, mz = 0, mm = 0
    for (let i = 0; i < 14; i++) { const j = i * 3, m = PESO[i]; mx += (p[j] - o[j]) * m; my += (p[j + 1] - o[j + 1]) * m; mz += (p[j + 2] - o[j + 2]) * m; mm += m } mx /= mm; my /= mm; mz /= mm; const V1 = Math.hypot(mx, my, mz) / PASSO; this.v = V1
    const fr = this.colpi > 3 ? (V1 < 1.5 ? 0.982 : 0.993) : 0.9985, max = 30 * PASSO // si smorza il moto di ognuno rispetto agli altri, non la corsa di tutti
    for (let i = 0; i < n; i++) { const j = i * 3; let a = mx + (p[j] - o[j] - mx) * fr, b = my + (p[j + 1] - o[j + 1] - my) * fr, c = mz + (p[j + 2] - o[j + 2] - mz) * fr; const ra = a - mx, rb = b - my, rc = c - mz, rl = Math.sqrt(ra*ra + rb*rb + rc*rc), rm = 7 * PASSO; if (rl > rm) { const e = rm / rl; a = mx + ra * e; b = my + rb * e; c = mz + rc * e } /* nessun arto è una frusta */ const l = Math.sqrt(a*a + b*b + c*c); if (l > max) { a *= max / l; b *= max / l; c *= max / l } o[j] = p[j]; o[j + 1] = p[j + 1]; o[j + 2] = p[j + 2]; p[j] += a; p[j + 1] += b - g; p[j + 2] += c }
    const da = this.prima ??= new Float64Array(N * 3); da.set(o) // dov'era davvero ogni punto: `o` poi cambia, quando la neve lo rimette fuori
    const fb = this.davanti(z, AS, AD, AS, VI), bx = fb.x, by = fb.y, bz = fb.z, fc = this.davanti(w, SS, SD, VI, SS), cx = fc.x, cy = fc.y, cz = fc.z; this.prono = cx * this.nx + cy * this.ny + cz * this.nz < 0
    const tono = this.cosciente * (this.a ? Math.max(0.1, Math.exp(-(t - this.a) * 2.2)) : 1)
    // i riflessi: le mani vanno dove si sta per cadere, il mento rientra; in aria ci si raccoglie
    if (tono > 0.12 && t > 0.05) { const e = tono * 110 * liscio(0.05, 0.2, t); for (const [m, q, l] of [[MS, SS, 1], [MD, SD, -1]]) { const Z = q * 3, lx = (p[SS * 3] - p[SD * 3]) * 0.3, lz = (p[SS * 3 + 2] - p[SD * 3 + 2]) * 0.3, X = p[Z] + this.dx * 0.4 * k + lx * l, W = p[Z + 2] + this.dz * 0.4 * k + lz * l; this.tira(m, X, Math.max(p[Z + 1] - 0.4 * k, this.quota(X, W) + 0.04), W, e, 0.02) } this.tira(TE, p[TE * 3] + cx * 0.22, p[TE * 3 + 1] + cy * 0.22 + 0.04, p[TE * 3 + 2] + cz * 0.22, tono * 60, 0) }
    // le gambe cedono, una prima dell'altra; quella ferita di schianto; chi perde i sensi va giù tutto insieme
    if (!this.a || t - this.a < 0.6) for (const [a, c, i] of [[AS, CS, 0], [AD, CD, 1]]) { const zop = this.zoppa === i, da = zop ? 0.01 : this.cosciente < 0.2 ? 0.02 : 0.05 + 0.2 * S[8 + i], in_ = zop ? 0.16 : this.cosciente < 0.2 ? 0.2 : 0.42, giu = 1 - (zop ? 0.55 : this.cosciente < 0.2 ? 0.52 : 0.34 + 0.16 * S[10 + i]) * liscio(da, da + in_, t); this.lega(a, c, 0, (COSCIA + TIBIA) * k * giu, zop ? 0.35 : 0.2) }
    this.alza = 0; if (quieto && V1 < 3) this.soffre(cx, cy, cz)
    const posa = this.a ? liscio(1, 2.5, t - this.a) : 0, corsa = posa && this.moto(n); this.colpi = 0; const h = this.h ??= new Float64Array(N * 3); for (let i = 0; i < n; i++) { const j = i * 3; h[j] = p[j]; h[j + 2] = p[j + 2]; h[j + 1] = this.quota(p[j], p[j + 2]) } const { gx, gz, nx, ny, nz } = this, mu = (0.42 + Math.min(0.6, 0.09 * t) + 0.12 * Math.max(0, t - 6) + 0.0016 * V1 * V1) * (1 - 0.85 * this.alza), sc = this.sci
    for (let it = 0; it < 7; it++) {
      for (const osso of OSSA) this.lega(osso[0], osso[1], osso[2] * k, osso[2] * k)
      for (const limite of LIMITI) this.lega(limite[0], limite[1], limite[2] * k, limite[3] * k, 0.6)
      for (const L of this.legami) { const i = L[0] >= PS ? L[0] : L[1], q = this.tavola ? -1 : i < PD ? 0 : 1; if (q >= 0 && !sc[q]) continue; const e = this.lega(L[0], L[1], L[2], L[2], 0.8); if (it === 6 && q >= 0 && (e > 0.1 || e < -0.1) && t > 0.08) this.sgancia[q] = Math.min(this.sgancia[q], t) } // troppa leva: l'attacco si apre
      for (let i = 0; i < 2; i++) if (this.aste[i]) this.lega(MS + i, BS + i, ASTA * k, ASTA * k)
      // ginocchia e gomiti si piegano da una parte sola; la coscia non va dietro la schiena
      for (const [a, b, c, X, Y_, Z, m] of [[AS, KS, CS, bx, by, bz, 0.02], [AD, KD, CD, bx, by, bz, 0.02], [SS, GS, MS, -cx, -cy, -cz, -0.02], [SD, GD, MD, -cx, -cy, -cz, -0.02]]) { const A = a * 3, B = b * 3, C = c * 3, d = (p[B] - (p[A] + p[C]) / 2) * X + (p[B + 1] - (p[A + 1] + p[C + 1]) / 2) * Y_ + (p[B + 2] - (p[A + 2] + p[C + 2]) / 2) * Z; if (d < m * k) this.leva(a, b, c, 0.5, X, Y_, Z, Math.min(0.008, (m * k - d) * 0.6)) }
      for (const [a, b, c] of [[AS, KS, SS], [AD, KD, SD]]) { const A = a * 3, B = b * 3, C = c * 3, d = (p[B] - p[A]) * bx + (p[B + 1] - p[A + 1]) * by + (p[B + 2] - p[A + 2]) * bz, m = -0.1 * k; if (d < m) { const sx = p[C] - p[A], sy = p[C + 1] - p[A + 1], sz = p[C + 2] - p[A + 2], giu = -((p[B] - p[A]) * sx + (p[B + 1] - p[A + 1]) * sy + (p[B + 2] - p[A + 2]) * sz), r = Math.max(0, giu / (sx * sx + sy * sy + sz * sz)); this.leva(b, a, c, 1 / (1 + r), -bx, -by, -bz, Math.min(0.006, (m - d) * 0.5) / (1 + r)) } }
      for (let i = 0; i < n; i++) {
        if (!this.addosso(i)) continue
        const j = i * 3, q = h[j + 1] + gx * (p[j] - h[j]) + gz * (p[j + 2] - h[j + 2]) + RAGGIO[i] * k / ny - p[j + 1]; if (q <= 0) continue; const d = q * ny
        if (it === 0) { if (i < 14) { const urto = -((p[j] - o[j]) * nx + (p[j + 1] - o[j + 1]) * ny + (p[j + 2] - o[j + 2]) * nz) / PASSO; if (i <= TE) this.botta = Math.max(this.botta, urto) } if (i <= TE) this.colpi++ }
        p[j] += nx * d; p[j + 1] += ny * d; p[j + 2] += nz * d; let a = p[j] - o[j], b = p[j + 1] - o[j + 1], c = p[j + 2] - o[j + 2]; const e = a * nx + b * ny + c * nz; a -= nx * e; b -= ny * e; c -= nz * e; const l = Math.sqrt(a*a + b*b + c*c), pr = mu * PRESA[i] * d + (this.a && i < PS ? 4e-5 : 0), m = l > pr ? pr / l : 1; p[j] -= a * m; p[j + 1] -= b * m; p[j + 2] -= c * m
        if (e > 0 && it === 6) { o[j] += nx * e * 0.86; o[j + 1] += ny * e * 0.86; o[j + 2] += nz * e * 0.86 } // la neve non rimbalza
      }
      if (this.pareti?.length) this.controIlMuro(n, it)
    }
    // dopo i vincoli: chi è sbalzato molto più in fretta del corpo resta indietro: nessuno scatto
    const freno = (max) => {
      let ax = 0, ay = 0, az = 0, si = false; for (let i = 0; i < 14; i++) { const j = i * 3, m = PESO[i] / mm; ax += (p[j] - da[j]) * m; ay += (p[j + 1] - da[j + 1]) * m; az += (p[j + 2] - da[j + 2]) * m }
      for (let i = 0; i < 14; i++) { const j = i * 3, a = p[j] - da[j] - ax, b = p[j + 1] - da[j + 1] - ay, c = p[j + 2] - da[j + 2] - az, l = Math.sqrt(a*a + b*b + c*c), m = max * PASSO; if (l > m) { const e = (l - m) / l; p[j] -= a * e; p[j + 1] -= b * e; p[j + 2] -= c * e; si = true } } return si
    }
    if (freno(6.2)) { for (let q = 0; q < 3; q++) for (const [a, b, l] of OSSA) this.lega(a, b, l * k, l * k); freno(6.5); for (let i = 0; i < 14; i++) { const j = i * 3, q = h[j + 1] + gx * (p[j] - h[j]) + gz * (p[j + 2] - h[j + 2]) + RAGGIO[i] * k / ny - 0.05 - p[j + 1]; if (q > 0) p[j + 1] += q } } // le ossa, tirando, non lo rilanciano; e sotto la neve non si va
    { // gli sci puntati nella neve non fanno da catapulta: un rimbalzo piccolo sì, metri di volo no. Chi volava già (uno scoppio, un dosso) continua
      let ax = 0, ay = 0, az = 0; for (let i = 0; i < 14; i++) { const j = i * 3, m = PESO[i] / mm; ax += (p[j] - da[j]) * m; ay += (p[j + 1] - da[j + 1]) * m; az += (p[j + 2] - da[j + 2]) * m }
      const su = ax * nx + ay * ny + az * nz, max = Math.max((1.5 + 0.05 * V1) * PASSO, mx * nx + my * ny + mz * nz), e = su - max; if (e > 0) for (let i = 0; i < n; i++) { const j = i * 3; p[j] -= nx * e; p[j + 1] -= ny * e; p[j + 2] -= nz * e }
    }
    // caduto, e a terra da un po': ossa, giunture e neve correggono dov'è, non lo rilanciano. Chi era incastrato in tensione, quando si libera si assesta e basta: l'energia nuova viene solo dal peso e dai muscoli
    if (posa) { const e = this.moto(n); if (e > corsa) { const q = (1 - Math.sqrt(corsa / e)) * posa; for (let i = 0; i < n * 3; i++) o[i] += (p[i] - o[i]) * q } }
    // Attrito torsionale quando il busto tocca terra. Il volo è libero.
    if (this.colpi) this.frenaAvvitamento(nx, ny, nz, mm)
    if (!this.a && this.colpi >= 1) this.a = t || PASSO; this.t += PASSO
  }
  /** I muri vicini, se chi lo crea li dà: pareti = [{ x, y, z, nx, nz, largo }]. Ci si sbatte e ci si scivola contro; chi era già oltre (la punta di uno sci) non viene sbalzato. */
  controIlMuro(n, it) {
    const { p, o } = this; for (const w of this.pareti) { const lungo = (j) => Math.abs((p[j] - w.x) * -w.nz + (p[j + 2] - w.z) * w.nx) < w.largo; w.oltre ??= Array.from({ length: n }, (_, i) => (p[i * 3] - w.x) * w.nx + (p[i * 3 + 2] - w.z) * w.nz < -0.02)
      for (let i = 0; i < n; i++) { const j = i * 3, d = RAGGIO[i] * this.taglia + 0.03 - ((p[j] - w.x) * w.nx + (p[j + 2] - w.z) * w.nz); if (w.oltre[i]) { if (d <= 0) w.oltre[i] = false; continue } if (d <= 0 || d > 0.7 || !lungo(j)) continue
        p[j] += w.nx * d; p[j + 2] += w.nz * d; if (it === 0 && i <= TE) this.botta = Math.max(this.botta, -((p[j] - o[j]) * w.nx + (p[j + 2] - o[j + 2]) * w.nz) / PASSO + d / PASSO); const e = (p[j] - o[j]) * w.nx + (p[j + 2] - o[j + 2]) * w.nz; if (e > 0 && it === 6) { o[j] += w.nx * e * 0.9; o[j + 2] += w.nz * e * 0.9; o[j + 1] += (p[j + 1] - o[j + 1]) * 0.06 } } }
  }
  /** Riduce solo la componente che gira attorno alla normale alla pista.
   * In Verlet il passo precedente o contiene la velocità. Correggerlo
   * attorno al baricentro lascia invariata la quantità di moto lineare. */
  frenaAvvitamento(nx, ny, nz, massa) {
    const { p, o } = this
    let x = 0, y = 0, z = 0
    for (let i = 0; i < 14; i++) {
      const j = 3 * i, m = PESO[i] / massa
      x += p[j] * m; y += p[j+1] * m; z += p[j+2] * m
    }
    let inerzia = 0, momento = 0
    for (let i = 0; i < 14; i++) {
      const j = 3 * i, a = p[j]-x, b = p[j+1]-y, c = p[j+2]-z
      const u = ny*c-nz*b, v = nz*a-nx*c, w = nx*b-ny*a
      inerzia += PESO[i] * (u*u + v*v + w*w)
      momento += PESO[i] * (u*(p[j]-o[j]) + v*(p[j+1]-o[j+1]) + w*(p[j+2]-o[j+2]))
    }
    if (inerzia < 1e-6) return
    const passo = momento / inerzia
    const attrito = 1.6 + .6 * this.colpi
    const tolto = passo - Math.max(-4 * PASSO, Math.min(4 * PASSO, passo * Math.exp(-attrito * PASSO)))
    for (let i = 0; i < 14; i++) {
      const j = 3 * i, a = p[j]-x, b = p[j+1]-y, c = p[j+2]-z
      o[j] += tolto * (ny*c-nz*b)
      o[j+1] += tolto * (nz*a-nx*c)
      o[j+2] += tolto * (nx*b-ny*a)
    }
  }
  /** Chi è cosciente e si è fatto male: la mano sulla ferita, le ginocchia che salgono, il busto che gira; qualcuno si trascina. */
  soffre(cx, cy, cz) {
    const { p, S, taglia: k, male, parte } = this, q = this.t - this.a - 0.5; if (this.cosciente < 0.15) return
    const forza = male === 2 ? Math.exp(-q / 16) : 1, dentro = liscio(0, 1.1, q) * forza * (male ? 1 : 0.35), T = this.t, su = (a, b, m) => p[a * 3 + m] + (p[b * 3 + m] - p[a * 3 + m]) * 0.5, trascina = this.trascina && q > 2.2 && q < 13 ? liscio(2.2, 3.2, q) * (1 - liscio(11, 13, q)) * forza : 0; this.striscia = trascina
    if (this.riparo) { // a terra per paura: le mani sulla nuca, le gambe raccolte, ogni tanto un'occhiata
      const w = 200 * liscio(0, 0.5, q), alza = Math.max(0, Math.sin(T * 0.8 + S[10] * 6)) ** 8
      for (let i = 0; i < 2; i++) this.tira(MS + i, p[TE * 3] - cx * 0.1 + (p[(SS + i) * 3] - p[(SD - i) * 3]) * 0.16, p[TE * 3 + 1] + 0.12 + 0.004 * Math.sin(T * 40 + i), p[TE * 3 + 2] - cz * 0.1 + (p[(SS + i) * 3 + 2] - p[(SD - i) * 3 + 2]) * 0.16, w, 0.08)
      this.lega(AS, CS, 0, 0.62 * k, 0.03 * liscio(0, 1, q)); this.tira(TE, p[TE * 3], p[TE * 3 + 1] + 0.1 * alza, p[TE * 3 + 2], 60 * alza, 0.02); return
    }
    if (trascina > 0.02) { // a pancia in giù, un braccio avanti e poi l'altro: il corpo si tira dietro le gambe
      const lx = p[SS * 3] - p[AS * 3] + p[SD * 3] - p[AD * 3], lz = p[SS * 3 + 2] - p[AS * 3 + 2] + p[SD * 3 + 2] - p[AD * 3 + 2], l = Math.hypot(lx, lz) || 1, ux = lx / l, uz = lz / l
      if (!this.prono) { if (this.colpi) { const a = S[12] > 0.5 ? 0 : 1, g = trascina * 26 * PASSO * PASSO, d = (a ? 1 : -1) * -0.45 * g; for (const [i, s_] of [[SS, 1], [AS, 0.8], [KS, 0.8]]) { const A = (i + a) * 3, B = (i + 1 - a) * 3; p[A + 1] += g * s_; p[A] -= uz * d * s_; p[A + 2] += ux * d * s_; p[B] += uz * d * s_; p[B + 2] -= ux * d * s_ } } } // per girarsi fa leva a terra: un fianco va su e di qua, l'altro di là. In aria non c'è niente su cui spingere
      else { this.alza = Math.min(1, 2 * trascina) * Math.max(0, 1 - this.v / 0.45); for (let i = 0; i < 2; i++) { if (this.monco && this.monco.osso === 'braccio' && this.monco.i === i) continue; const w = (T * 0.55 + i * 0.5) % 1, avanti = w < 0.4, M = MS + i, Z = SS + i, e = 0.42 * k; if (avanti) this.tira(M, p[Z * 3] + ux * e, this.quota(p[Z * 3] + ux * e, p[Z * 3 + 2] + uz * e) + 0.05 + 0.13 * Math.sin(w / 0.4 * Math.PI), p[Z * 3 + 2] + uz * e, 190 * trascina, 0.05); else { const g = trascina * 14 * PASSO * PASSO * Math.sin((w - 0.4) / 0.6 * Math.PI) * Math.max(0, 1 - this.v / 0.45) /* striscia, non scivola: in discesa non prende velocità */; for (let r = 0; r < 14; r++) if (r !== M) { p[r * 3] += ux * g; p[r * 3 + 2] += uz * g } const c = (KS + 1 - i) * 3; p[c] += ux * g * 3; p[c + 2] += uz * g * 3 } } } // la gamba opposta spinge; il peso sta sulle braccia e il busto striscia leggero, se no l'attrito lo inchioda
      this.tira(TE, p[TE * 3] + ux * 0.06, p[TE * 3 + 1] + 0.12, p[TE * 3 + 2] + uz * 0.06, 90 * trascina, 0.03); return
    }
    const l = this.lato > 0 ? 0 : 1, altra = 1 - l, avanti = (m, a, b, c, d = 0.13) => this.tira(m, a + cx * d * k, Math.max(b + cy * d * k, this.quota(a, c) + 0.05), c + cz * d * k, 260 * dentro, 0.06)
    if (parte === 'gamba') { const K = (KS + l) * 3, A = (AS + l) * 3; for (let i = 0; i < 2; i++) avanti(MS + i, p[K] * 0.62 + p[A] * 0.38, p[K + 1] * 0.62 + p[A + 1] * 0.38, p[K + 2] * 0.62 + p[A + 2] * 0.38, 0.07 + i * 0.03) }
    else if (parte === 'braccio') avanti(MS + altra, su(GS + l, MS + l, 0) * 0.6 + p[(GS + l) * 3] * 0.4, su(GS + l, MS + l, 1) * 0.6 + p[(GS + l) * 3 + 1] * 0.4, su(GS + l, MS + l, 2) * 0.6 + p[(GS + l) * 3 + 2] * 0.4, 0.05)
    else if (parte === 'testa') { avanti(MS + l, p[TE * 3], p[TE * 3 + 1], p[TE * 3 + 2], 0.12); if (S[13] > 0.4) avanti(MS + altra, p[TE * 3], p[TE * 3 + 1], p[TE * 3 + 2], 0.13) }
    else { avanti(MS + l, p[VI * 3], p[VI * 3 + 1], p[VI * 3 + 2], 0.16); avanti(MS + altra, p[VI * 3], p[VI * 3 + 1], p[VI * 3 + 2], 0.18) }
    // si rannicchia a ondate, una gamba più dell'altra
    for (let i = 0; i < 2; i++) { const o = 0.5 + 0.5 * Math.sin(T * (1.5 + S[9]) + i * 1.9 + S[8] * 6), c = parte === 'gamba' && i === l ? 0.62 : 1 - (0.2 + 0.24 * o); this.lega(AS + i, CS + i, 0, (COSCIA + TIBIA) * k * (1 - (1 - c) * dentro), 0.03); if (parte === 'busto' || S[14] > 0.5) this.lega(KS + i, SS + i, 0, (0.92 - 0.3 * o * dentro) * k, 0.02) }
    const g = dentro * 5.5 * PASSO * PASSO * Math.sin(T * 1.15 + S[10] * 6) * (0.6 + 0.4 * Math.sin(T * 0.43)); p[SS * 3 + 1] += g; p[SD * 3 + 1] -= g; p[AS * 3 + 1] += g * 0.5; p[AD * 3 + 1] -= g * 0.5; p[TE * 3 + 1] += dentro * 5 * PASSO * PASSO * Math.max(0, Math.sin(T * 0.9 + S[11] * 6))
  }
  quota(X, Z) { return this.suolo(X, Z) }
  /** Un quadro. Torna la velocità del bacino, in metri al secondo. */
  avanti(dt) {
    this.normale(); this.resto = Math.min(0.1, this.resto + dt); const p = this.p; while (this.resto >= PASSO) { this.un(); this.resto -= PASSO }
    const o = this.o; this.vx = (p[0] + p[3] - o[0] - o[3]) / 2 / PASSO; this.vy = (p[1] + p[4] - o[1] - o[4]) / 2 / PASSO; this.vz = (p[2] + p[5] - o[2] - o[5]) / 2 / PASSO; this.x = (p[0] + p[3]) / 2; this.z = (p[2] + p[5]) / 2; let basso = 9; for (let i = 0; i < 14; i++) basso = Math.min(basso, p[i * 3 + 1] - this.quota(p[i * 3], p[i * 3 + 2]) - RAGGIO[i]); this.aria = basso > 0.08; this.alto = Math.max(0, basso)
    for (let i = 0; i < 2; i++) { if (this.aste[i] && this.t > this.molla[i]) this.aste[i] = false; if (this.sci[i] && this.t > this.sgancia[i]) { this.sci[i] = false; this.via?.(i) } } return Math.hypot(this.vx, this.vz)
  }
  /** Un altro corpo, o la sua spinta, lo sposta tutto intero. */
  sposta(dx, dz, dvx = 0, dvz = 0) { const { p, o } = this; for (let i = 0; i < N; i++) { p[i * 3] += dx; p[i * 3 + 2] += dz; o[i * 3] += dx - dvx * PASSO; o[i * 3 + 2] += dz - dvz * PASSO } }
  /** Dove guarda, da terra: le mosse che vengono dopo partono da qui. */
  verso(a = AS, b = SS) { const p = this.p; return Math.atan2(p[b * 3] + p[b * 3 + 3] - p[a * 3] - p[a * 3 + 3], p[b * 3 + 2] + p[b * 3 + 5] - p[a * 3 + 2] - p[a * 3 + 5]) }
  versoPiedi() { return this.verso(AS, CS) }
  /** Dov'è lo sci i nel mondo: posizione e verso, per farlo volare via da solo. */
  dovSci(i, pos, q) { const p = this.p, P = (PS + i * 2) * 3, T = (TS + i * 2) * 3, K = (KS + i) * 3; f.set(p[P] - p[T], p[P + 1] - p[T + 1], p[P + 2] - p[T + 2]).normalize(); s.set(p[K] - p[T], p[K + 1] - p[T + 1], p[K + 2] - p[T + 2]); s.addScaledVector(f, -s.dot(f)).normalize(); x.crossVectors(s, f); base(q, x, s, f); pos.set(p[T], p[T + 1], p[T + 2]).addScaledVector(f, CODA * this.taglia) }
  /** Da qui il corpo torna alle mosse disegnate, in `quanto` secondi: resta com'è finito e si scioglie. */
  esce(quanto = 1.1) { if (this.fine) return; this.fine = { t: 0, quanto, X: null } }
  /** I punti nel sistema di chi porta il corpo, al posto di quelli della mossa. */
  scrivi(X) {
    const F = this.fine, e = F ? 1 - liscio(0, F.quanto, F.t) : 1; if (e <= 0) return; let da
    if (!F && this.t < 0.1 && this.X0.length === X.length) X.set(this.X0) // si parte da com'era messo davvero: chi era ancora a terra e viene urtato di nuovo non passa per la posa in piedi
    if (F?.X) da = F.X; else {
      da = this.fatta?.length === X.length ? this.fatta : (this.fatta = new Float32Array(X.length)); da.set(X); const { p, taglia: k } = this; this.corpo.updateWorldMatrix(true, false); INV.copy(this.corpo.matrixWorld).invert(); const L = this.lo ??= Array.from({ length: N }, V); for (let i = 0; i < N; i++) L[i].set(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]).applyMatrix4(INV)
      const met = (i, a) => a.toArray(da, i), petto = (o) => { u.copy(L[SS]).add(L[SD]).multiplyScalar(0.5); v.copy(L[AS]).add(L[AD]).multiplyScalar(0.5); s.copy(u).sub(v).normalize(); x.copy(L[SS]).sub(L[SD]); x.addScaledVector(s, -x.dot(s)).normalize(); f.crossVectors(x, s); return base(o, x, s, f) }
      petto(qa); met(0, v); met(3, s); met(6, f); w.copy(L[AS]).sub(L[AD]).normalize(); met(71, w)
      // la testa: come stava sul petto, più quanto il collo si è piegato
      z.copy(L[TE]).sub(u).normalize(); t1.set(0, 0.99, 0.12).normalize().applyQuaternion(qa); qb.setFromUnitVectors(t1, z).multiply(qa).multiply(qc.copy(this.testa0).slerp(ID, liscio(0, 0.5, this.t))); qb.toArray(da, 41)
      for (let i = 0; i < 2; i++) {
        met(9 + i * 3, L[MS + i]); met(15 + i * 3, L[GS + i]); met(21 + i * 3, L[KS + i]); met(27 + i * 3, L[CS + i])
        if (this.tavola) { /* sotto */ } else {
          if (this.sci[i]) { f.copy(L[PS + i * 2]).sub(L[TS + i * 2]).normalize(); s.copy(L[KS + i]).sub(L[CS + i]) } else { s.copy(L[KS + i]).sub(L[CS + i]).normalize(); f.copy(L[AS]).add(L[AD]).multiplyScalar(0.5); f.copy(L[AS + i]).sub(L[KS + i]); f.addScaledVector(s, -f.dot(s)); if (f.lengthSq() < 0.004) f.crossVectors(w, s); f.normalize(); if (f.dot(t1.crossVectors(w, s)) < -0.2) f.multiplyScalar(-1); f.addScaledVector(s, -0.22) } // lo scarpone è rigido: il piede segue lo stinco
          f.normalize(); s.addScaledVector(f, -s.dot(f)).normalize(); x.crossVectors(s, f); base(qb, x, s, f); qb.toArray(da, 33 + i * 4); qb.toArray(da, 51 + i * 4); v.copy(L[CS + i]).addScaledVector(s, -SUOLA * k); met(45 + i * 3, v)
        }
        if (this.aste[i]) { met(59 + i * 3, L[MS + i]); u.copy(L[BS + i]).sub(L[MS + i]).normalize(); met(65 + i * 3, u); da[74 + i] = 1 } else { da[74 + i] = 0; da[59 + i * 3] = 0; da[60 + i * 3] = -3; da[61 + i * 3] = 0 }
      }
      if (this.tavola) { f.copy(L[PS]).sub(L[TS]).normalize(); s.copy(L[KS]).add(L[KD]).multiplyScalar(0.5).sub(u.copy(L[CS]).add(L[CD]).multiplyScalar(0.5)); s.addScaledVector(f, -s.dot(f)).normalize(); x.crossVectors(s, f); base(qb, x, s, f); qb.toArray(da, 79); u.addScaledVector(s, -SUOLA * k); met(76, u); for (let i = 0; i < 2; i++) { qb.toArray(da, 33 + i * 4); qb.toArray(da, 51 + i * 4) } }
      if (F) F.X = da.slice()
    }
    const dentro = F ? e : liscio(0, 0.1, this.t), n = X.length; for (const i of QUATERNI) { if (i + 3 >= n) continue; let d = 0; for (let q = 0; q < 4; q++) d += X[i + q] * da[i + q]; const g = d < 0 ? -1 : 1; for (let q = 0; q < 4; q++) X[i + q] += (da[i + q] * g - X[i + q]) * dentro } for (let i = 0; i < n; i++) if (!SALTA.has(i)) X[i] += (da[i] - X[i]) * (i === 74 || i === 75 || (i > 58 && i < 71) ? (F && e < 0.999 ? (e > 0.5 ? 1 : 0) : 1) : dentro)
  }
}
const ID = new THREE.Quaternion(), QUATERNI = [33, 37, 41, 51, 55, 79], SALTA = new Set(QUATERNI.flatMap((i) => [i, i + 1, i + 2, i + 3]))
