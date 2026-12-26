// Braccia e gambe che si rompono o si staccano, sui corpi con le ossa (persone-corpo.js). Il corpo resta uno: chi perde un avambraccio lo ha raccolto nel moncone,
// e il pezzo che vola via è la stessa stoffa e la stessa pelle, ritagliata dalla sua maglia, con una riga di ossa tutta sua.
// Solo adulti: chi chiama passa sempre da `protetto` (armi.js). Con il sangue spento dalle impostazioni non si stacca niente: ci si rompe e basta.
import * as THREE from 'three'
import { INDICE as I, PADRE, PESO, RIGA, datiOssa, datiTinte, comune } from './persone-corpo.js'
import { RITOCCHI, manda, spegni } from './persone-ossa.js'
import { perLivello } from './qualita.js'

export const PEZZI = { insieme: 6 }
perLivello(PEZZI, { leggera: { insieme: 2 }, media: { insieme: 4 }, ultra: { insieme: 10 } })
/** Gli arti: l'osso da cui comincia, quello dove finisce, quanto ne resta attaccato, quanto è grosso lì (m), quanto pesa quello che va via. */
export const ARTI = {
  braccioS: { osso: 'L_Forearm', fine: 'L_Hand', resta: 0.42, grosso: 0.046, massa: 1.6, punti: [6, 8], dice: 'braccio' }, braccioD: { osso: 'R_Forearm', fine: 'R_Hand', resta: 0.42, grosso: 0.046, massa: 1.6, punti: [7, 9], dice: 'braccio' },
  gambaS: { osso: 'L_Calf', fine: 'L_Foot', resta: 0.3, grosso: 0.062, massa: 5.2, punti: [10, 12], dice: 'gamba' }, gambaD: { osso: 'R_Calf', fine: 'R_Foot', resta: 0.3, grosso: 0.062, massa: 5.2, punti: [11, 13], dice: 'gamba' },
}
const V = () => new THREE.Vector3(), a = V(), b = V(), c = V(), d = V(), Q = new THREE.Quaternion(), M = new THREE.Matrix4(), SU = new THREE.Vector3(0, 1, 0), tra = (x, y) => x + Math.random() * (y - x)
const rami = new Map()
/** L'osso e tutto quello che gli sta attaccato. */
export function sotto(i) { let L = rami.get(i); if (!L) { L = [i]; for (let k = 0; k < L.length; k++) for (let j = 0; j < PADRE.length; j++) if (PADRE[j] === L[k] && !L.includes(j)) L.push(j); rami.set(i, L) } return L }
const giunto = (o, r, i, v) => { const j = i * 3, x = r[j], y = r[j + 1], z = r[j + 2], k = o + i * 12; return v.set(datiOssa[k] * x + datiOssa[k + 1] * y + datiOssa[k + 2] * z + datiOssa[k + 3], datiOssa[k + 4] * x + datiOssa[k + 5] * y + datiOssa[k + 6] * z + datiOssa[k + 7], datiOssa[k + 8] * x + datiOssa[k + 9] * y + datiOssa[k + 10] * z + datiOssa[k + 11]) }
/** Applica alla matrice dell'osso k la trasformazione m (3×3 per righe) attorno al punto p. */
function attorno(k, m, p) {
  const D = datiOssa; for (let col = 0; col < 4; col++) { let x = D[k + col], y = D[k + 4 + col], z = D[k + 8 + col]; if (col === 3) { x -= p.x; y -= p.y; z -= p.z } D[k + col] = m[0] * x + m[1] * y + m[2] * z + (col === 3 ? p.x : 0); D[k + 4 + col] = m[3] * x + m[4] * y + m[5] * z + (col === 3 ? p.y : 0); D[k + 8 + col] = m[6] * x + m[7] * y + m[8] * z + (col === 3 ? p.z : 0) }
}
const m9 = new Float64Array(9), PUNTO = 0.03, pieno = (e) => { m9.fill(0); m9[0] = m9[4] = m9[8] = e; return m9 }
/** Accorcia lungo v (unitario) di un fattore f. */
const corto = (v, f) => { const g = 1 - f; m9[0] = 1 - g * v.x * v.x; m9[1] = -g * v.x * v.y; m9[2] = -g * v.x * v.z; m9[3] = m9[1]; m9[4] = 1 - g * v.y * v.y; m9[5] = -g * v.y * v.z; m9[6] = m9[2]; m9[7] = m9[5]; m9[8] = 1 - g * v.z * v.z; return m9 }
const girato = (asse, ang) => { const e = M.makeRotationAxis(asse, ang).elements; m9[0] = e[0]; m9[1] = e[4]; m9[2] = e[8]; m9[3] = e[1]; m9[4] = e[5]; m9[5] = e[9]; m9[6] = e[2]; m9[7] = e[6]; m9[8] = e[10]; return m9 }

/** Dopo che la posa ha scritto la sua riga: qui i guasti vincono sulla posa, qualunque sia. */
RITOCCHI.fa = (P, riga) => {
  const o = riga * RIGA; for (const g of P.guasti) {
    const A = ARTI[g.arto], i = I[A.osso], f = I[A.fine]; giunto(o, P.r, i, a); giunto(o, P.r, f, b); c.copy(b).sub(a); const L = c.length() || 1; c.divideScalar(L)
    if (g.via) { attorno(o + i * 12, corto(c, A.resta), a); d.copy(a).addScaledVector(c, L * A.resta); raccogli(o, i, d); if (g.tappo) { g.tappo.position.copy(d).addScaledVector(c, -0.012); g.tappo.quaternion.setFromUnitVectors(SU, c) } (g.fine ??= V()).copy(d); (g.verso ??= V()).copy(c) }
    else { const k = o + i * 12; b.set(g.asse[0], g.asse[1], g.asse[2]); b.set(datiOssa[k] * b.x + datiOssa[k + 1] * b.y + datiOssa[k + 2] * b.z, datiOssa[k + 4] * b.x + datiOssa[k + 5] * b.y + datiOssa[k + 6] * b.z, datiOssa[k + 8] * b.x + datiOssa[k + 9] * b.y + datiOssa[k + 10] * b.z); b.addScaledVector(c, -b.dot(c)).normalize(); girato(b, g.ang * (P.tieniArto ?? 1)); for (const j of sotto(i)) attorno(o + j * 12, m9, a) }
  }
}
/** Tutto quello che sta oltre l'osso i finisce in un punto: la mano (o lo scarpone) sparisce dentro il moncone. */
function raccogli(o, i, p) { for (const j of sotto(i)) if (j !== i) { const k = o + j * 12; for (let r = 0; r < 3; r++) { const v = r ? (r === 1 ? p.y : p.z) : p.x; datiOssa[k + r * 4] *= PUNTO; datiOssa[k + r * 4 + 1] *= PUNTO; datiOssa[k + r * 4 + 2] *= PUNTO; datiOssa[k + r * 4 + 3] = v } } }

// ───────── Dove si è spezzato: carne scura e bagnata, l'osso chiaro in mezzo, l'orlo irregolare
let carne = null, forma = null
function tappo(grosso) {
  carne ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0 }); if (!forma) {
    const P = [], C = [], X = [], N = 18, G = [[0, 0.30, 1], [0.24, 0.31, 1], [0.27, 0.10, 0], [0.62, 0.20, 0], [0.90, 0.02, 0], [1.02, -0.30, 0], [0.86, -0.72, 0]], caso = (n) => { const x = Math.sin(n * 91.7 + 3.1) * 43758.5; return x - Math.floor(x) }
    for (let g = 0; g < G.length; g++) for (let i = 0; i < N; i++) { const w = i / N * 6.2832, [r, y, osso] = G[g], s = osso ? 1 : 1 + 0.16 * (caso(g * 31 + i) - 0.5), k = caso(g * 7 + i * 3); P.push(Math.cos(w) * r * s, y + (osso ? 0.05 * (k - 0.5) : 0.16 * (k - 0.5)), Math.sin(w) * r * s); if (osso) C.push(0.62, 0.50, 0.38); else C.push(0.20 + 0.14 * k, 0.010 + 0.014 * k, 0.010 + 0.010 * k) }
    for (let g = 0; g < G.length - 1; g++) for (let i = 0; i < N; i++) { const u = g * N + i, v = g * N + (i + 1) % N; X.push(u, v, u + N, v, v + N, u + N) } forma = new THREE.BufferGeometry(); forma.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); forma.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); forma.setIndex(X); forma.computeVertexNormals()
  }
  const m = new THREE.Mesh(forma, carne); m.scale.setScalar(grosso); m.castShadow = true; m.frustumCulled = false; return m
}

/** Una maglia con la sola parte dell'arto, legata alla riga nuova. */
function ritaglia(g, riga, nuova, ossa) {
  const chi = g.attributes.chi.array, oss = g.attributes.ossa4.array, pes = g.attributes.pesi4.array, X = g.index.array, da = new Map(), idx = [], si = new Uint8Array(256); for (const j of ossa) si[j] = 1
  const mio = (v) => { if (chi[v * 4 + 1] !== riga) return false; let s = 0; for (let j = 0; j < 4; j++) if (si[oss[v * 4 + j]]) s += pes[v * 4 + j]; return s > 128 }
  for (let k = 0; k < X.length; k += 3) { if (X[k] === X[k + 1] || !mio(X[k]) || !mio(X[k + 1]) || !mio(X[k + 2])) continue; for (let j = 0; j < 3; j++) { let n = da.get(X[k + j]); if (n === undefined) da.set(X[k + j], n = da.size); idx.push(n) } } if (!idx.length) return null
  const G = new THREE.BufferGeometry(); for (const n of ['position', 'normal', 'chi', 'uvp', 'ossa4', 'pesi4']) { const s = g.attributes[n], q = s.itemSize, A = new s.array.constructor(da.size * q); for (const [v, w] of da) for (let j = 0; j < q; j++) A[w * q + j] = s.array[v * q + j]; if (n === 'chi') for (let w = 0; w < da.size; w++) A[w * 4 + 1] = nuova; G.setAttribute(n, new THREE.BufferAttribute(A, q, s.normalized)) } G.setIndex(idx); return G
}

/** Chi: { P: Posa, riga, maglie: [le maglie che si vedono], padre: dove stanno, righe: le righe libere }. */
export class Arti {
  constructor(mondo) { this.M = mondo; this.pezzi = [] }
  ha(P, arto) { return P.guasti?.some((g) => g.arto === arto) }
  via(P, arto) { return P.guasti?.some((g) => g.arto === arto && g.via) }
  /** Si rompe: gomito o ginocchio piegati da una parte dove non si piegano. */
  rompi(chi, arto, quanto = 1) { if (this.ha(chi.P, arto)) return false; const s = Math.random() < 0.5 ? 1 : -1; (chi.P.guasti ??= []).push({ arto, asse: arto.startsWith('braccio') ? [tra(-0.3, 0.3), tra(-0.3, 0.3), 1] : [tra(-0.25, 0.25), 0, 1], ang: s * tra(0.65, 1.25) * quanto }); return true }
  /** Si stacca. v: la spinta [x, y, z]. Torna il pezzo, o null se non c'è posto. */
  stacca(chi, arto, v) {
    const { P, riga } = chi, A = ARTI[arto], F = this.M.persone?.sfuse, i = I[A.osso], f = I[A.fine]; if (!F || i === undefined || this.via(P, arto) || !chi.righe?.length) return null; if (this.pezzi.length >= PEZZI.insieme) this.togli(this.pezzi[0])
    if (P.guasti) P.guasti = P.guasti.filter((g) => g.arto !== arto); const maglia = chi.maglie.find((m) => m?.visible && m.geometry?.index) ?? chi.maglie.find((m) => m?.geometry?.index); if (!maglia) return null
    P.avanti(); P.scrivi(riga); const nuova = chi.righe.pop(), ossa = sotto(i), G = ritaglia(maglia.geometry, riga, nuova, ossa); if (!G) { chi.righe.push(nuova); return null }
    const o = nuova * RIGA, SL = datiTinte.length / PESO.posti; datiOssa.copyWithin(o, riga * RIGA, (riga + 1) * RIGA); datiTinte.copyWithin(nuova * SL, riga * SL, (riga + 1) * SL); comune.tinteT.value.needsUpdate = true
    giunto(o, P.r, i, a); giunto(o, P.r, f, b); const verso = c.copy(b).sub(a).normalize().clone(), taglio = a.clone().lerp(b, A.resta), mano = b.clone(); attorno(o + i * 12, corto(verso, 1 - A.resta), mano)
    const si = new Set(ossa); for (let j = 0; j < PADRE.length + 2; j++) if (!si.has(j)) { const k = o + j * 12; for (let r = 0; r < 3; r++) { datiOssa[k + r * 4] *= PUNTO; datiOssa[k + r * 4 + 1] *= PUNTO; datiOssa[k + r * 4 + 2] *= PUNTO; datiOssa[k + r * 4 + 3] = [taglio.x, taglio.y, taglio.z][r] } } manda(nuova)
    // il pezzo diventa una cosa del mondo: il suo sistema sta a metà, girato come l'osso
    maglia.updateWorldMatrix(true, false); const lungo = mano.distanceTo(taglio) + (A.dice === 'gamba' ? 0.10 : 0.13), W = maglia.matrixWorld, centro = taglio.clone().addScaledVector(verso, lungo / 2).applyMatrix4(W), vw = verso.clone().transformDirection(W); Q.setFromUnitVectors(SU, vw); const m = new THREE.Matrix4().compose(centro, Q, new THREE.Vector3(1, 1, 1)), dentro = m.clone().invert().multiply(W)
    const pelle = new THREE.Mesh(G, maglia.material); pelle.customDepthMaterial = maglia.customDepthMaterial; pelle.castShadow = pelle.receiveShadow = true; pelle.frustumCulled = false; pelle.matrixAutoUpdate = false; pelle.matrix.copy(dentro); pelle.renderOrder = maglia.renderOrder
    const g = new THREE.Group(), t = tappo(A.grosso); t.position.copy(taglio).addScaledVector(verso, 0.012).applyMatrix4(dentro); t.quaternion.setFromUnitVectors(SU, new THREE.Vector3(0, -1, 0)); g.add(pelle, t); this.M.scena.add(g)
    const k = A.dice === 'gamba' ? [0.075, lungo / 2, 0.10] : [0.05, lungo / 2, 0.05], q = F.lancia('arto', m, v, [tra(-9, 9), tra(-4, 4), tra(-9, 9)], { o: g, R: { massa: A.massa, di: 'stoffa', aria: 0.05 }, scatola: { c: new THREE.Vector3(), m: k } }); const pz = { q, g, riga: nuova, righe: chi.righe, G, arto, t: 0, perde: 1 }
    if (!q) { this.libera(pz); return null } q.fine = () => this.libera(pz); this.pezzi.push(pz)
    const G_ = { arto, via: true, tappo: tappo(A.grosso) }; (chi.padre ?? maglia.parent).add(G_.tappo); (P.guasti ??= []).push(G_); P.scrivi(riga); return pz
  }
  libera(p) { if (p.via) return; p.via = true; p.g.removeFromParent(); p.G.dispose(); spegni(p.riga); p.righe.push(p.riga); const i = this.pezzi.indexOf(p); if (i >= 0) this.pezzi.splice(i, 1) }
  togli(p) { const F = this.M.persone?.sfuse; if (F && F.tutte.includes(p.q)) F.togli(p.q); this.libera(p) }
  /** Il corpo torna intero: chi lo aveva se n'è andato, e un altro lo userà. */
  sana(P) { if (!P?.guasti) return; for (const g of P.guasti) g.tappo?.removeFromParent(); P.guasti = null; P.tieniArto = 1 }
  /** Dove finisce il moncone, nel mondo. */
  moncone(g, o, padre) { padre.updateWorldMatrix(true, false); return o.copy(g.fine ?? a.set(0, 0, 0)).applyMatrix4(padre.matrixWorld) }
  passo(dt, S) { // il pezzo gocciola finché vola e sporca la neve dove si ferma
    for (const p of [...this.pezzi]) { p.t += dt; const c = p.q.c, l = S?.d ? Math.hypot(c.p[0] - S.d.x, c.p[2] - S.d.z) : 0; if (l > 170) { this.togli(p); continue } if (p.perde <= 0 || !this.sangue?.acceso) continue; const v = Math.hypot(...c.v); if (v > 0.8) { if (Math.random() < dt * 26) this.sangue.gocciola({ x: c.p[0], y: c.p[1], z: c.p[2] }, c.v[0] * 0.5, c.v[2] * 0.5) } else if (p.t > 0.5) { p.perde = 0; this.sangue.macchia(c.p[0], c.p[2], 0, 0.2, undefined, undefined, 0.95, 6) } }
  }
  azzera() { for (const p of [...this.pezzi]) this.togli(p) }
}
