// Un braccio o una gamba che se ne vanno: la doppietta da vicino, una granata addosso. Solo adulti, solo col sangue acceso, e mai per caso.
// La maglia non si tocca: nella riga delle ossa c'è scritto dove passa il taglio, e la pelle oltre il taglio non si disegna (ferite-ossa.js).
// L'arto è una copia di quei triangoli con una riga sua; sui due capi c'è la carne vera, con l'osso. Il moncone zampilla col battito, sempre meno.
import * as THREE from 'three'
import { INDICE, RIGA, RIPOSO, comune, datiOssa, datiTinte } from './persone-corpo.js'
import { manda, spegni } from './persone-ossa.js'
import { senzaPiede } from './luce.js'

export const ARTI = [['L_Forearm', 'L_Hand', 0.17], ['R_Forearm', 'R_Hand', 0.17], ['L_Calf', 'L_Foot', 0.3], ['R_Calf', 'R_Foot', 0.3]]
const SEGNO = 206 * 4, LIV = 215 * 4, SPARSI = 5, V = () => new THREE.Vector3(), a = V(), b = V(), c = V(), w = V(), Y = V().set(0, 1, 0), M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), Q = new THREE.Quaternion(), fra = (x, y) => x + Math.random() * (y - x), caso = () => Math.random()
/** Quando un colpo porta via un arto. e: quello di azione.travolto; parte: dove è arrivato. */
export const puoMozzare = (e, parte) => (e.come === 'sparo' ? !!e.rosa && (e.dist ?? 99) <= 8 && e.forza >= 1.05 && (parte === 'braccio' || parte === 'gamba') : e.come === 'botto' && e.k > 0.72)
const asse = (k, da, a_) => { da.fromArray(RIPOSO[INDICE[ARTI[k][0]]]); a_.fromArray(RIPOSO[INDICE[ARTI[k][1]]]) }

/** La carne del taglio: orlo di pelle, grasso, muscolo a fasci, due ossa spezzate. Raggio 1, il davanti è +y. */
let carni = null
function carne() {
  if (carni) return carni; const P = [], C = [], I = [], col = new THREE.Color(), h = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s) }, n = 30, giri = 9
  const metti = (x, y, z, r, g, b_) => { P.push(x, y, z); col.setRGB(r, g, b_); C.push(col.r, col.g, col.b); return P.length / 3 - 1 }
  for (let j = 0; j <= giri; j++) for (let i = 0; i < n; i++) { // dal centro all'orlo, e l'ultimo giro si infila dentro la manica
    const u = Math.min(1, j / (giri - 1)), g = i / n * 6.2832, f = 0.5 + 0.5 * Math.sin(g * 5 + 2 * Math.sin(g * 2)), rr = j === giri ? 0.97 : u * (0.9 + 0.08 * h(i, 3)), fascio = h(Math.floor(i / 2), j), y = j === giri ? -0.7 : (0.24 * (1 - u * u) * (0.5 + 0.8 * f) + (h(i, j) - 0.5) * 0.24 * (u < 0.96 ? 1 : 0.6) + (u > 0.9 ? 0.16 * f - 0.05 : 0)), s = u > 0.93 ? 2 : u > 0.82 ? 1 : 0, k = 0.55 + 0.6 * fascio
    metti(Math.cos(g) * rr, y, Math.sin(g) * rr, ...(s === 2 ? [0.26 * k, 0.03 * k, 0.028 * k] : s === 1 ? [0.5 * k, 0.2 * k, 0.09 * k] : [0.24 * k, 0.008 * k, 0.01 * k]))
  }
  for (let j = 0; j < giri; j++) for (let i = 0; i < n; i++) { const p = j * n + i, q = j * n + (i + 1) % n; I.push(p, q, p + n, q, q + n, p + n) }
  for (const [x, z, r, alto, m] of [[0.2, 0.1, 0.25, 0.75, 12], [-0.36, -0.14, 0.15, 0.4, 9]]) { // l'osso: scheggiato in cima, scuro dentro
    const da = P.length / 3; for (let j = 0; j < 4; j++) for (let i = 0; i < m; i++) { const g = i / m * 6.2832, y = [-0.3, alto * (0.3 + 0.95 * h(i, 7)), alto * (0.25 + 0.95 * h(i, 7)), alto * 0.12][j], rr = r * [1, 0.94, 0.62, 0.5][j], t = j === 0 ? [0.3, 0.05, 0.04] : j === 3 ? [0.16, 0.01, 0.012] : [0.6, 0.5 - 0.3 * h(i, 9), 0.38 - 0.27 * h(i, 9)]; metti(x + Math.cos(g) * rr, y, z + Math.sin(g) * rr, ...t) }
    for (let j = 0; j < 3; j++) for (let i = 0; i < m; i++) { const p = da + j * m + i, q = da + j * m + (i + 1) % m; I.push(p, p + m, q, q, p + m, q + m) } const fondo = metti(x, alto * 0.1, z, 0.12, 0.008, 0.01); for (let i = 0; i < m; i++) I.push(da + 3 * m + i, fondo, da + 3 * m + (i + 1) % m)
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals()
  return (carni = { g, m: senzaPiede(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.24, metalness: 0, side: THREE.DoubleSide }), 0.35) })
}

export class Mozzati {
  /** quota(x, z): la neve o il pavimento; righe(): le righe libere delle ossa. */
  constructor({ mondo, sangue, quota, righe }) { Object.assign(this, { M: mondo, sangue, quota, righe, monchi: [], sparsi: [], quanti: 0 }) }
  /** La carne pronta: si prepara prima, senza scatti al momento dello sparo. */
  scalda() { if (this.caldo) return; this.caldo = true; const { g, m } = carne(), o = new THREE.Mesh(g, m); o.scale.setScalar(1e-4); o.frustumCulled = false; o.castShadow = o.receiveShadow = true; this.finta = o; this.M.scena.add(o) }
  /** Quale arto: quello colpito, o uno a caso per lo scoppio. Torna 0-3 (braccio sinistro, destro, gamba sinistra, destra) e a che punto. */
  quale(e, parte, f) {
    if (e.come === 'botto') { const g = caso() < 0.65; return [(g ? 2 : 0) + (caso() * 2 | 0), g ? fra(0.08, 0.22) : fra(0.2, 0.45)] }
    a.fromBufferAttribute(f.g.attributes.position, f.i); const k = (parte === 'gamba' ? 2 : 0) + (a.x > 0 ? 0 : 1); asse(k, b, c); c.sub(b); const t = a.sub(b).dot(c) / c.lengthSq(); return [k, Math.min(parte === 'gamba' ? 0.22 : 0.6, Math.max(parte === 'gamba' ? 0.06 : 0.16, t)) /* sopra lo scarpone, sotto il ginocchio */]
  }
  /**
   * Stacca. maglia: quella che si vede adesso; riga: la sua riga; chi: di chi è (una chiave) · vx, vy, vz: la spinta. Torna { osso, i, k } o null.
   * visto(): il corpo dettagliato si vede adesso?
   */
  stacca(chi, { maglia, riga, k, t, vx, vy, vz, corre = [0, 0], visto = () => true }) {
    const R = riga * RIGA, D = datiOssa; if (!this.sangue.acceso || !maglia || !D[R] && !D[R + 1] && !D[R + 2]) return null
    const gia = this.monchi.filter((m) => m.riga === riga); if (gia.length > 1 || gia.some((m) => m.k === k)) return null
    // dove passa il taglio nella pelle a riposo: il centro e il raggio veri, presi dai vertici
    const g = maglia.geometry, A = g.attributes, chiR = A.chi, da = V(), n = V(), via = ARTI[k][2]; asse(k, da, n); n.sub(da); const lungo = n.length(); n.divideScalar(lungo); const p = da.clone().addScaledVector(n, lungo * t), segno = Math.sign(da.x), S = new Float32Array(A.position.count).fill(-9), centro = V(); let quanti = 0
    for (let i = 0; i < S.length; i++) { if (chiR.getY(i) !== riga) continue; a.fromBufferAttribute(A.position, i); if (a.x * segno < 0) continue; b.copy(a).sub(p); const s = b.dot(n); if (b.addScaledVector(n, -s).length() > via || s > 0.75) continue; S[i] = s; if (Math.abs(s) < 0.045) { centro.add(b); quanti++ } }
    if (quanti) centro.divideScalar(quanti); let raggio = 0; for (let i = 0; i < S.length; i++) if (Math.abs(S[i]) < 0.045 && S[i] > -9) { a.fromBufferAttribute(A.position, i).sub(p); a.addScaledVector(n, -a.dot(n)).sub(centro); raggio += a.length() } raggio = quanti ? Math.min(k > 1 ? 0.085 : 0.062, raggio / quanti) : k > 1 ? 0.07 : 0.05; centro.add(p)
    const libero = gia.length ? 2 : 1; D[R + SEGNO + libero] = k + 1 + t; manda(riga)
    const tappo = (verso) => { const { g, m } = carne(), o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.matrixAutoUpdate = false; const d = n.clone().multiplyScalar(verso); return { o, riposo: new THREE.Matrix4().compose(centro.clone().addScaledVector(d, -0.012), Q.setFromUnitVectors(Y, d), a.set(raggio, raggio * 0.6, raggio)) } }
    const T = tappo(1); maglia.parent.add(T.o); const m = { chi, riga, k, t: 0, visto, T, casa: maglia.parent, cella: R + SEGNO + libero, codice: D[R + SEGNO + libero], osso: INDICE[ARTI[k][0]], pozza: 0, p: V(), d: V() }; this.monchi.push(m); this.segui(m); this.quanti++
    this.arto({ maglia, riga, k, S, tappo, vx, vy, vz, corre, n, centro, lungo, t }); this.scoppio(m, vx, vy, vz); return { osso: k > 1 ? 'gamba' : 'braccio', i: k % 2, k, m }
  }
  /** La matrice di un osso, da riposo al corpo. */
  osso(o, riga, i) { const D = datiOssa, r = riga * RIGA + i * 12; return o.set(D[r], D[r + 1], D[r + 2], D[r + 3], D[r + 4], D[r + 5], D[r + 6], D[r + 7], D[r + 8], D[r + 9], D[r + 10], D[r + 11], 0, 0, 0, 1) }
  segui(m) { const o = m.T.o; o.visible = m.visto(); this.osso(o.matrix, m.riga, m.osso).multiply(m.T.riposo); o.updateWorldMatrix(true, false); m.p.setFromMatrixPosition(o.matrixWorld); m.d.setFromMatrixColumn(o.matrixWorld, 1).normalize() }
  arto({ maglia, riga, k, S, tappo, vx, vy, vz, corre, n, centro, lungo, t }) {
    const L = this.righe(); if (!L || L.length < 6) return; const g = maglia.geometry, I = g.index.array, da = new Map(), idx = [], usa = (i) => { let q = da.get(i); if (q === undefined) da.set(i, (q = da.size)); return q }
    for (let i = 0; i < I.length; i += 3) if (S[I[i]] > -9 && S[I[i + 1]] > -9 && S[I[i + 2]] > -9 && Math.max(S[I[i]], S[I[i + 1]], S[I[i + 2]]) > -0.03) idx.push(usa(I[i]), usa(I[i + 1]), usa(I[i + 2])); if (idx.length < 60) return
    const sua = L.pop(), G = new THREE.BufferGeometry(); for (const [nome, A] of Object.entries(g.attributes)) { const z = A.itemSize, v = new A.array.constructor(da.size * z); for (const [i, j] of da) for (let q = 0; q < z; q++) v[j * z + q] = A.array[i * z + q]; if (nome === 'chi') for (let j = 0; j < da.size; j++) v[j * z + 1] = sua; G.setAttribute(nome, new THREE.BufferAttribute(v, z, A.normalized)) } G.setIndex(idx)
    datiOssa.copyWithin(sua * RIGA, riga * RIGA, (riga + 1) * RIGA); const D = sua * RIGA; datiOssa.fill(0, D + SEGNO, D + SEGNO + 4); datiOssa[D + SEGNO] = 1; datiOssa[D + SEGNO + 1] = k + 1 + t; datiOssa[D + SEGNO + 3] = 1; datiOssa[D + LIV + 2] = 1; datiOssa[D + LIV + 3] = 0; datiOssa[D + 7] += 900; datiOssa[D + 13 * 12 + 7] += 900 /* bacino e testa stanno altrove: vicino alla camera si scioglie la persona, non l'arto */; manda(sua); const s4 = datiTinte.length / (datiOssa.length / RIGA); datiTinte.copyWithin(sua * s4, riga * s4, (riga + 1) * s4); comune.tinteT.value.needsUpdate = true
    const m = new THREE.Mesh(G, maglia.material); m.customDepthMaterial = maglia.customDepthMaterial; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.matrixAutoUpdate = false; maglia.updateWorldMatrix(true, false); const M0 = maglia.matrixWorld.clone(), T = tappo(-1); this.osso(T.o.matrix, sua, INDICE[ARTI[k][0]]).multiply(T.riposo); m.add(T.o); this.M.scena.add(m)
    // si muove come un bastone con due capi: il taglio e la punta
    this.osso(M, sua, INDICE[ARTI[k][0]]); const A = centro.clone().applyMatrix4(M).applyMatrix4(M0), B = centro.clone().addScaledVector(n, lungo * (1 - t) + (k > 1 ? 0.02 : 0.1)).applyMatrix4(M).applyMatrix4(M0), l = A.distanceTo(B), q = { m, riga: sua, L, k, M0, A0: A.clone(), v0: B.clone().sub(A).normalize(), A, B, l, r: k > 1 ? [0.06, 0.05] : [0.04, 0.035], vA: V(), vB: V(), t: 0, giro: new THREE.Quaternion(), dir: B.clone().sub(A).normalize(), x: A.x, z: A.z }
    q.vA.set(vx * 0.9 + corre[0] + fra(-1, 1), Math.max(1.6, vy) + fra(0.8, 2.2), vz * 0.9 + corre[1] + fra(-1, 1)); q.vB.copy(q.vA).add(a.set(fra(-3.5, 3.5), fra(-1, 3.5), fra(-3.5, 3.5))); this.sparsi.push(q); if (this.sparsi.length > SPARSI) this.leva(0)
  }
  leva(i) { const q = this.sparsi.splice(i, 1)[0]; q.m.removeFromParent(); q.m.geometry.dispose(); spegni(q.riga); q.L.push(q.riga) }
  /** Il momento in cui si stacca: una nuvola densa, brandelli, e il ventaglio lungo per terra. */
  scoppio(m, vx, vy, vz) { const S = this.sangue, l = Math.hypot(vx, vz) || 1, q = m.p; S.schizzo(q.x, q.y, q.z, vx / l, 0.12, vz / l, 1.5); S.getto?.(q, { x: vx / l, y: 0.5, z: vz / l }, 1.6, 16); S.brandelli?.(q, vx, vy, vz, 9) }
  passo(dt) {
    const S = this.sangue
    for (let i = this.monchi.length - 1; i >= 0; i--) {
      const m = this.monchi[i]; m.t += dt; if (datiOssa[m.cella] !== m.codice || !m.casa) { m.T.o.removeFromParent(); this.monchi.splice(i, 1); continue } // la persona non c'è più, o è tornata intera
      this.segui(m); const battito = Math.max(0, Math.sin(m.t * (8.6 - Math.min(3, m.t * 0.16)))) ** 3, forza = Math.exp(-m.t / 7) * battito, h = m.p.y - this.quota(m.p.x, m.p.z)
      if (m.t < 26 && caso() < dt * (6 + 70 * forza)) S.getto?.(m.p, m.d, 0.35 + 1.1 * forza, 1 + (2 * forza | 0))
      const l = m.px === undefined ? 0 : Math.hypot(m.p.x - m.px, m.p.z - m.pz); m.px = m.p.x; m.pz = m.p.z; m.v = (m.v ?? 0) + (l / Math.max(dt, 1e-3) - (m.v ?? 0)) * Math.min(1, dt * 5)
      if (h < 0.4 && m.v > 0.35) S.striscia(m, m.p.x, m.p.z, Math.min(1, 0.45 + m.v / 7)); if (h < 0.5 && m.v < 0.3 && m.t > 0.8 && m.pozza < 2 && m.t > m.pozza * 3.5) { S.macchia(m.p.x + m.d.x * 0.12, m.p.z + m.d.z * 0.12, 0, m.pozza ? 1.9 : 1.05, m.pozza ? 1.6 : 0.9, undefined, 1, m.pozza ? 15 : 3); m.pozza++ }
    }
    for (let i = this.sparsi.length - 1; i >= 0; i--) {
      const q = this.sparsi[i]; q.t += dt; if (this.via?.(q.A) > 130) { this.leva(i); continue } if (q.fermo) continue
      const passi = Math.max(1, Math.ceil(dt * 120)), h = dt / passi; for (let s = 0; s < passi; s++) {
        for (const [P, v, r] of [[q.A, q.vA, q.r[0]], [q.B, q.vB, q.r[1]]]) { v.y -= 9.81 * h; P.addScaledVector(v, h); const y = this.quota(P.x, P.z) + r; if (P.y < y) { P.y = y; if (v.y < -2.2 && !q.tonfo) { q.tonfo = true; this.tonfo?.(P) } v.y = v.y < -1 ? -v.y * 0.18 : 0; const e = 0.05, gx = (this.quota(P.x + e, P.z) - this.quota(P.x - e, P.z)) / (2 * e), gz = (this.quota(P.x, P.z + e) - this.quota(P.x, P.z - e)) / (2 * e), f = Math.exp(-h * 5.5); v.x = (v.x - gx * 9.81 * h * 0.6) * f; v.z = (v.z - gz * 9.81 * h * 0.6) * f } }
        a.copy(q.B).sub(q.A); const d = a.length() || 1e-5; a.divideScalar(d); const e = (d - q.l) / 2; q.A.addScaledVector(a, e); q.B.addScaledVector(a, -e); const u = b.copy(q.vB).sub(q.vA).dot(a) / 2; q.vA.addScaledVector(a, u); q.vB.addScaledVector(a, -u)
      }
      a.copy(q.B).sub(q.A).normalize(); q.giro.premultiply(Q.setFromUnitVectors(q.dir, a)); q.dir.copy(a); q.m.matrix.makeTranslation(q.A.x, q.A.y, q.A.z).multiply(M.makeRotationFromQuaternion(q.giro)).multiply(M2.makeTranslation(-q.A0.x, -q.A0.y, -q.A0.z)).multiply(q.M0); q.m.matrixWorldNeedsUpdate = true
      const l = Math.hypot(q.A.x - q.x, q.A.z - q.z), alto = q.A.y - this.quota(q.A.x, q.A.z), v = q.vA.length(); if (alto > 0.15 ? caso() < dt * 26 : l > 0.22) { q.x = q.A.x; q.z = q.A.z; if (alto > 0.15) S.getto?.(q.A, w.copy(q.dir).negate(), 0.3, 1); else S.macchia(q.A.x, q.A.z, 3, fra(0.16, 0.34)) }
      q.quieto = v < 0.12 && alto < 0.12 ? (q.quieto ?? 0) + dt : 0; if (q.quieto > 0.4) { q.fermo = true; S.macchia(q.A.x - q.dir.x * 0.05, q.A.z - q.dir.z * 0.05, 0, 0.5, 0.42, undefined, 1, 6) }
    }
  }
  /** Tutti interi, niente in giro. */
  azzera() { for (const m of this.monchi) { if (datiOssa[m.cella] === m.codice) { datiOssa[m.cella] = 0; manda(m.riga) } m.T.o.removeFromParent() } this.monchi.length = 0; while (this.sparsi.length) this.leva(0) }
}
