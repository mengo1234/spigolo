// Un corpo con i muscoli: gli stessi quattordici punti di chi cade (cadere.js), ma finché sta in piedi ogni punto è tirato verso la posa che la persona vorrebbe avere.
// Un colpo dà velocità alla parte presa; le ossa la passano al resto, i muscoli la riprendono piano. Se cedono, gli stessi punti con la stessa velocità diventano la caduta.
import { Quaternion, Vector3 } from 'three'
import { Caduta } from './cadere.js'
import { INDICE as I } from './persone-corpo.js'
import { Matrix4 } from 'three'

export const AS = 0, AD = 1, VI = 2, SS = 3, SD = 4, TE = 5, GS = 6, GD = 7, MS = 8, MD = 9, KS = 10, KD = 11, CS = 12, CD = 13, N = 14, PASSO = 1 / 120
const OSSO = ['L_Thigh', 'R_Thigh', 'Spine1', 'L_UpperArm', 'R_UpperArm', 'Head', 'L_Forearm', 'R_Forearm', 'L_Hand', 'R_Hand', 'L_Calf', 'R_Calf', 'L_Foot', 'R_Foot'].map((n) => n)
const OSSA = [[AS, AD], [AS, VI], [AD, VI], [SS, SD], [SS, VI], [SD, VI], [SS, GS], [SD, GD], [GS, MS], [GD, MD], [AS, KS], [AD, KD], [KS, CS], [KD, CD]]
// quanto è pronto ogni muscolo (al secondo) e quanto rimbalza prima di fermarsi: il bacino regge, la testa e le braccia frustano
const PRONTO = [15, 15, 12, 9.5, 9.5, 9, 10, 10, 12, 12, 15, 15, 0, 0], FERMA = [0.85, 0.85, 0.75, 0.62, 0.62, 0.5, 0.7, 0.7, 0.8, 0.8, 0.8, 0.8, 1, 1]
const u = new Vector3(), v = new Vector3(), w = new Vector3(), M4 = new Matrix4(), qa = new Quaternion(), qb = new Quaternion(), qc = new Quaternion(), qd = new Quaternion(), qe = new Quaternion(), qf = new Quaternion(), uno = new Quaternion(), RA = []
// il collo: quanto si piega davvero rispetto al busto (radianti): indietro, avanti, di lato; e quanto si gira
const COLLO = { dietro: 0.72, avanti: 0.8, fianco: 0.66, gira: 1.15 }, morbido = (x, m) => (Math.abs(x) < 0.6 * m ? x : Math.sign(x) * m * (0.6 + 0.4 * Math.tanh((Math.abs(x) / m - 0.6) / 0.4))) // vicino al limite rallenta, non sbatte
const liscio = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
function telaio(q, p, s, d, alto, verso) {
  u.set(p[s * 3] - p[d * 3], p[s * 3 + 1] - p[d * 3 + 1], p[s * 3 + 2] - p[d * 3 + 2]).normalize(); v.set(p[alto * 3] - (p[s * 3] + p[d * 3]) / 2, p[alto * 3 + 1] - (p[s * 3 + 1] + p[d * 3 + 1]) / 2, p[alto * 3 + 2] - (p[s * 3 + 2] + p[d * 3 + 2]) / 2).multiplyScalar(verso)
  w.crossVectors(u, v).normalize(); v.crossVectors(w, u); return q.setFromRotationMatrix(M4.makeBasis(u, v, w))
}

export class Attivo extends Caduta {
  constructor(c, { ostacoli = [] } = {}) {
    super(c, { ostacoli }); this.o.set(this.p); this.B = new Float64Array(this.p); this.B0 = new Float64Array(this.p); this.V = new Float64Array(N * 3)
    this.molle = new Float64Array(N); this.forte = new Float64Array(N).fill(1); this.giu = false; this.tono = 1; this.peso = 1; this.nuovo = true; this.tieni = 0; this.tw = this.twv = 0; this.tl = this.tlv = 0; this.nq = new Float32Array(c.posa.q.length); this.attesa = 0
  }
  /** Velocità a un punto, in m/s nel sistema del gruppo. */
  spinge(i, x, y, z) { const j = i * 3, o = this.o; o[j] -= x * PASSO; o[j + 1] -= y * PASSO; o[j + 2] -= z * PASSO }
  /** Quanto si allenta un muscolo (0..1): torna da solo in mezzo secondo. */
  allenta(quanto, ...punti) { for (const i of punti) this.molle[i] = Math.max(this.molle[i], quanto) }
  velocita(i, o = {}) { const j = i * 3; o.x = (this.p[j] - this.o[j]) / PASSO; o.y = (this.p[j + 1] - this.o[j + 1]) / PASSO; o.z = (this.p[j + 2] - this.o[j + 2]) / PASSO; return o }

  // ───────── In piedi: i muscoli
  bersagli(c, L) { const P = c.posa, s = Math.sin(c.giro), q = Math.cos(c.giro), k = this.k; for (let i = 0; i < N; i++) { const b = I[OSSO[i]] * 3, j = i * 3, R = P.R, h = I.Head * 4; let x = P.P[b], y = P.P[b + 1], z = P.P[b + 2]; if (i === TE) { qa.set(R[h], R[h + 1], R[h + 2], R[h + 3]); u.set(0, 0.09, 0).applyQuaternion(qa); x += u.x; y += u.y; z += u.z } L[j] = c.x + (x * q + z * s) * k; L[j + 1] = P.y + y * k; L[j + 2] = c.z + (-x * s + z * q) * k } }
  regge(f, n) {
    const { p, o, B, B0, V, molle, forte, k } = this, h = PASSO, g = 9.81 * h * h
    for (let i = 0; i < N; i++) {
      const j = i * 3; molle[i] = Math.max(0, molle[i] - h * 2.3 * (0.35 + 0.65 * this.tono)); if (i >= CS) { for (let a = 0; a < 3; a++) { p[j + a] = B0[j + a] + (B[j + a] - B0[j + a]) * f; o[j + a] = p[j + a] - V[j + a] * h } continue }
      const t = Math.max(0.03, this.tono * (1 - molle[i])), r = PRONTO[i] * forte[i], K = r * r * t, D = 2 * FERMA[i] * r * Math.sqrt(t)
      for (let a = 0; a < 3; a++) { const m = B0[j + a] + (B[j + a] - B0[j + a]) * f, vel = (p[j + a] - o[j + a]) / h, acc = K * (m - p[j + a]) - D * (vel - V[j + a]); o[j + a] = p[j + a]; p[j + a] += vel * h + acc * h * h } if (i < GS) p[j + 1] -= g * (1 - t) * 0.55
    }
    for (let n = 0; n < 6; n++) {
      for (let i = 0; i < OSSA.length; i++) this.lega(OSSA[i][0], OSSA[i][1], this.L[i], this.L[i]); for (let i = 0; i < LIM.length; i++) this.lega(LIM[i][0], LIM[i][1], this.G[i][0], this.G[i][1], 0.6)
      for (const i of [CS, CD]) for (let a = 0; a < 3; a++) p[i * 3 + a] = B0[i * 3 + a] + (B[i * 3 + a] - B0[i * 3 + a]) * f
      telaio(qa, p, AS, AD, VI, 1); const fx = w.x, fy = w.y, fz = w.z; telaio(qb, p, SS, SD, VI, -1); const cx = w.x, cy = w.y, cz = w.z
      for (const [a, b, c, x, y, z, m] of [[AS, KS, CS, fx, fy, fz, 0.025], [AD, KD, CD, fx, fy, fz, 0.025], [SS, GS, MS, -cx, -cy, -cz, -0.05], [SD, GD, MD, -cx, -cy, -cz, -0.05]]) { const A = a * 3, B = b * 3, C = c * 3, d = (p[B] - (p[A] + p[C]) / 2) * x + (p[B + 1] - (p[A + 1] + p[C + 1]) / 2) * y + (p[B + 2] - (p[A + 2] + p[C + 2]) / 2) * z; const chiuso = m < 0 ? 1 - Math.hypot(p[C] - p[A], p[C + 1] - p[A + 1], p[C + 2] - p[A + 2]) / (this.L[6] + this.L[8]) : 0, M = m - Math.max(0, chiuso) * 0.6 /* un gomito già piegato può stare davanti: chi si copre il viso ce l'ha lì */; if (d < M * k) { const e = Math.min(0.006, (M * k - d) * 0.6); p[B] += x * e; p[B + 1] += y * e; p[B + 2] += z * e } }
      // mani, gomiti e busto non entrano nei tavoli e nei muri
      for (const q of this.ostacoli) { const s = Math.sin(q.giro ?? 0), c = Math.cos(q.giro ?? 0); if (Math.hypot(p[0] - q.x, p[2] - q.z) > 1.3 + (q.w + q.d) / 2) continue; for (let i = 0; i < CS; i++) { const j = i * 3, ux = (p[j] - q.x) * c - (p[j + 2] - q.z) * s, uz = (p[j] - q.x) * s + (p[j + 2] - q.z) * c, ex = q.w / 2 + 0.06 - Math.abs(ux), ez = q.d / 2 + 0.06 - Math.abs(uz); if (ex > 0 && ez > 0 && p[j + 1] - this.suolo0 < (q.alto ?? 0.75)) { const e = Math.min(ex, ez, 0.02), a = ex < ez ? Math.sign(ux) : 0, b = ex < ez ? 0 : Math.sign(uz); p[j] += (a * c + b * s) * e; p[j + 2] += (-a * s + b * c) * e } } }
    }
    for (let i = 0; i < CS; i++) { const j = i * 3, x = p[j] - o[j], y = p[j + 1] - o[j + 1], z = p[j + 2] - o[j + 2], l = Math.hypot(x, y, z), m = (i >= GS ? 11 : 7.5) * h; if (l > m) { const e = m / l; o[j] = p[j] - x * e; o[j + 1] = p[j + 1] - y * e; o[j + 2] = p[j + 2] - z * e } }
    // il collo non è uno spago: oltre un certo punto la testa si porta dietro le spalle
    { const m = (a) => (p[SS * 3 + a] + p[SD * 3 + a]) / 2; u.set(m(0) - p[VI * 3], m(1) - p[VI * 3 + 1], m(2) - p[VI * 3 + 2]).normalize(); v.set(p[TE * 3] - m(0), p[TE * 3 + 1] - m(1), p[TE * 3 + 2] - m(2)); const l = v.length() || 1, d = v.dot(u) / l, MIN = 0.62; if (d < MIN) { w.copy(v).addScaledVector(u, -d * l).normalize(); const s = Math.sqrt(1 - MIN * MIN); for (const [a, k] of [[0, 'x'], [1, 'y'], [2, 'z']]) { const e = ((u[k] * MIN + w[k] * s) * l - v[k]) * 0.35; p[TE * 3 + a] += e; p[SS * 3 + a] -= e * 0.12; p[SD * 3 + a] -= e * 0.12 } } }
    // la testa si gira e si piega sul collo per conto suo
    this.twv += (-(150 * this.tw) - 13 * this.twv) * h; this.tw += this.twv * h; this.tlv += (-(170 * this.tl) - 14 * this.tlv) * h; this.tl += this.tlv * h; this.tw = Math.max(-1, Math.min(1, this.tw)); this.tl = Math.max(-0.6, Math.min(0.6, this.tl))
  }

  // ───────── Le gambe non reggono più
  /** Da qui comanda la fisica della caduta, con la velocità che il corpo ha già. come: ginocchia · seduto · gira · tronco · floscio. */
  crolla(c, { come = 'ginocchia', dx = 0, dz = 1, spinta = 0 } = {}) {
    if (this.giu) return; this.giu = true; this.come = come; this.t = 0; this.a = 0; this.fermo = 0; this.dorme = false; this.resto = 0; this.dq.set(c.posa.q); const l = Math.hypot(dx, dz) || 1; this.dx = dx / l; this.dz = dz / l; this.piede = [0, 1].map((i) => c.piedi[i].g); c.posa.piega = c.posa.lato = 0
    const k = Math.sign(this.twv || this.tw || (this.seme % 2 - 0.5)) || 1; for (let i = 0; i < CS; i++) { const h = Math.min(1.3, Math.max(0, (this.p[i * 3 + 1] - (this.suolo0 ?? c.y)) / (1.15 * this.k))); this.spinge(i, this.dx * spinta * h, 0, this.dz * spinta * h); if (come === 'gira') { const x = this.p[i * 3] - (this.p[0] + this.p[3]) / 2, z = this.p[i * 3 + 2] - (this.p[2] + this.p[5]) / 2; this.spinge(i, z * 5.5 * k, 0, -x * 5.5 * k) } }
  }
  tira(i, x, y, z, f) { if (this.giu && this.come === 'floscio') f *= i === TE ? 0.05 : 0.16; super.tira(i, x, y, z, f) }
  passo(suolo) {
    const { p, k, t } = this, S = (a, x, z, f) => { const j = a * 3, h = f * PASSO * PASSO; p[j] += (x - p[j]) * h; p[j + 2] += (z - p[j + 2]) * h }, ax = (p[0] + p[3]) / 2, az = (p[2] + p[5]) / 2
    if (this.come === 'ginocchia' && t < 0.55) { const f = 95 * (1 - liscio(0.38, 0.55, t)), cx = (p[36] + p[39]) / 2, cz = (p[38] + p[41]) / 2; for (const a of [AS, AD]) S(a, p[a * 3] + (cx - ax) * 0.8, p[a * 3 + 2] + (cz - az) * 0.8, f); for (const a of [SS, SD, TE]) S(a, p[a * 3] + (ax - (p[9] + p[12]) / 2) * 0.8 + this.dx * 0.05, p[a * 3 + 2] + (az - (p[11] + p[14]) / 2) * 0.8 + this.dz * 0.05, f * 0.8) }
    else if (this.come === 'seduto' && t < 0.5) { const f = 60 * (1 - liscio(0.35, 0.5, t)); for (const a of [AS, AD]) S(a, p[a * 3] + this.dx * 0.4 * k, p[a * 3 + 2] + this.dz * 0.4 * k, f); for (const a of [SS, SD, TE]) S(a, p[a * 3] - this.dx * 0.16 * k, p[a * 3 + 2] - this.dz * 0.16 * k, f) }
    super.passo(suolo); const G = this.gambe; if (G) for (let i = 0; i < N; i++) { const j = i * 3, x = p[j] - G.x, z = p[j + 2] - G.z, l = Math.hypot(x, z) || 1e-3, r = i === TE ? 0.3 : i < TE ? 0.29 : 0.2; if (l < r && p[j + 1] < G.y + 1.75) { const e = Math.min(0.012, r - l); p[j] += x / l * e; p[j + 2] += z / l * e } } // le gambe di chi gli sta davanti
  }

  /** Avanza la caduta; in piedi non fa niente: i conti si fanno dentro posa(), quando si sa dove vorrebbe stare il corpo. */
  avanti(c, dt, suolo) { this.suolo = suolo; if (this.giu) return super.avanti(c, dt * (this.tieni > 0 ? 0.12 : 1), suolo); this.suolo0 = suolo(c.x, c.z); this.attesa = dt; return false }

  // ───────── Dai punti alle ossa
  posa(c) {
    if (this.giu) return super.posa(c)
    const P = c.posa, I3 = I; P.avanti(); this.bersagli(c, this.B); if (this.nuovo) { this.B0.set(this.B); this.V.fill(0); this.nuovo = false }
    const dt = this.attesa; this.attesa = 0; if (dt > 0) {
      const n = Math.max(1, Math.round(dt / PASSO)), vv = 1 / (n * PASSO); for (let j = 0; j < N * 3; j++) this.V[j] = Math.max(-9, Math.min(9, (this.B[j] - this.B0[j]) * vv))
      if (this.tieni > 0) { this.tieni -= dt; this.B0.set(this.B) } else { for (let i = 1; i <= n; i++) this.regge(i / n); this.B0.set(this.B) } this.t += dt
    }
    const { p, k, B } = this, s = Math.sin(c.giro), co = Math.cos(c.giro), Lo = this.lo ??= new Float64Array(N * 3), Lm = this.lm ??= new Float64Array(N * 3), R = P.R, q = P.q, r = P.r
    for (let i = 0; i < N; i++) { const j = i * 3; for (const [L, a] of [[Lo, p], [Lm, B]]) { const x = a[j] - c.x, z = a[j + 2] - c.z; L[j] = (x * co - z * s) / k; L[j + 1] = (a[j + 1] - P.y) / k; L[j + 2] = (x * s + z * co) / k } }
    this.nq.set(q); const nb = [P.bx, P.by, P.bz], di = (i, o) => o.set(R[i * 4], R[i * 4 + 1], R[i * 4 + 2], R[i * 4 + 3]), met = (i, Q) => P.orienta(i, Q.x, Q.y, Q.z, Q.w), S = ['Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'L_Foot', 'R_Foot', 'Pelvis'].map((n, i) => di(I3[n], RA[i] ??= new Quaternion()))
    telaio(qa, Lo, AS, AD, VI, 1).multiply(telaio(qb, Lm, AS, AD, VI, 1).invert()); telaio(qc, Lo, SS, SD, VI, -1).multiply(telaio(qb, Lm, SS, SD, VI, -1).invert()); if (qa.dot(qc) < 0) qc.set(-qc.x, -qc.y, -qc.z, -qc.w)
    met(I.Pelvis, qd.copy(qa).multiply(S[7])); v.set((r[I.L_Thigh * 3] + r[I.R_Thigh * 3]) / 2 - r[0], (r[I.L_Thigh * 3 + 1] + r[I.R_Thigh * 3 + 1]) / 2 - r[1], (r[I.L_Thigh * 3 + 2] + r[I.R_Thigh * 3 + 2]) / 2 - r[2]).applyQuaternion(qd); P.bx = (Lo[0] + Lo[3]) / 2 - v.x - r[0]; P.by = (Lo[1] + Lo[4]) / 2 - v.y - r[1]; P.bz = (Lo[2] + Lo[5]) / 2 - v.z - r[2]
    met(I.Spine, qd.copy(qa).slerp(qc, 0.33).multiply(S[0])); met(I.Spine1, qd.copy(qa).slerp(qc, 0.7).multiply(S[1])); met(I.Spine2, qd.copy(qc).multiply(S[2]))
    // la testa: la direzione del collo dai punti, più quanto si è girata per conto suo
    const verso = (L, o) => o.set(L[TE * 3] - (L[SS * 3] + L[SD * 3]) / 2, L[TE * 3 + 1] - (L[SS * 3 + 1] + L[SD * 3 + 1]) / 2, L[TE * 3 + 2] - (L[SS * 3 + 2] + L[SD * 3 + 2]) / 2).normalize(); qe.setFromUnitVectors(verso(Lm, new Vector3()), verso(Lo, u)); qb.setFromAxisAngle(u, this.tw); qe.premultiply(qb); telaio(qb, Lo, SS, SD, VI, -1); qb.setFromAxisAngle(w, this.tl); qe.premultiply(qb)
    // rispetto al busto la testa resta dentro quello che un collo sa fare
    { const petto = qa.copy(qc).multiply(S[2]), capo = qb.copy(qe).multiply(S[4]), r = petto.invert().multiply(capo); u.set(0, 1, 0).applyQuaternion(r); const a = Math.acos(Math.max(-1, Math.min(1, u.y))), n = Math.hypot(u.x, u.z) || 1, ax = u.z / n * a, az = -u.x / n * a; qd.setFromAxisAngle(w.set(u.z, 0, -u.x).normalize(), a); if (a < 1e-4) qd.identity(); const t = qf.copy(qd).invert().multiply(r); let g = 2 * Math.atan2(t.y, t.w); if (g > Math.PI) g -= 2 * Math.PI; else if (g < -Math.PI) g += 2 * Math.PI
      const X = morbido(ax, ax < 0 ? COLLO.dietro : COLLO.avanti), Z = morbido(az, COLLO.fianco), m = Math.hypot(X, Z), gg = morbido(g, COLLO.gira); this.collo = m; if (Math.abs(m - a) > 1e-4 || gg !== g) { qd.identity(); if (m > 1e-5) qd.setFromAxisAngle(w.set(X / m, 0, Z / m), m); qb.setFromAxisAngle(v.set(0, 1, 0), gg); qe.copy(qc).multiply(S[2]).multiply(qd).multiply(qb).multiply(uno.copy(S[4]).invert()) } uno.identity() }
    met(I.Neck, qd.copy(qc).slerp(qe, 0.5).multiply(S[3])); met(I.Head, qd.copy(qe).multiply(S[4])); P.avanti()
    for (const [l, a, g, m, h, n, f, i] of [['L', SS, GS, MS, AS, KS, CS, 0], ['R', SD, GD, MD, AD, KD, CD, 1]]) {
      const due = (A, B, C, da, a1, a2, a3) => P.due(I[l + da], I[l + a1], I[l + a2], Lo[C * 3], Lo[C * 3 + 1], Lo[C * 3 + 2], Lo[B * 3] - (Lo[A * 3] + Lo[C * 3]) / 2, Lo[B * 3 + 1] - (Lo[A * 3 + 1] + Lo[C * 3 + 1]) / 2 + a3, Lo[B * 3 + 2] - (Lo[A * 3 + 2] + Lo[C * 3 + 2]) / 2)
      due(a, g, m, '_UpperArm', '_Forearm', '_Hand', 0); due(h, n, f, '_Thigh', '_Calf', '_Foot', 0); met(I[l + '_Foot'], qd.copy(S[5 + i]))
    }
    if (this.peso < 1) { const e = this.peso, a = this.nq; for (let i = 0; i < q.length; i += 4) { const g = q[i] * a[i] + q[i + 1] * a[i + 1] + q[i + 2] * a[i + 2] + q[i + 3] * a[i + 3] < 0 ? -1 : 1; let n = 0; for (let j = 0; j < 4; j++) { q[i + j] = q[i + j] * e + a[i + j] * g * (1 - e); n += q[i + j] ** 2 } n = 1 / Math.sqrt(n || 1); for (let j = 0; j < 4; j++) q[i + j] *= n } P.bx = nb[0] + (P.bx - nb[0]) * e; P.by = nb[1] + (P.by - nb[1]) * e; P.bz = nb[2] + (P.bz - nb[2]) * e }
  }
}
const LIM = [[AS, SS], [AD, SD], [AS, SD], [AD, SS], [TE, SS], [TE, SD], [TE, VI], [KS, KD], [CS, CD], [MS, MD], [MS, VI], [MD, VI], [GS, VI], [GD, VI], [KS, SS], [KD, SD], [CS, AD], [CD, AS], [MS, TE], [MD, TE]] // stesso ordine di cadere.js: i limiti sono in this.G
