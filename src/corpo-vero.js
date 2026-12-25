// Il corpo con le ossa (persone-corpo.js) per chi scia vicino a te: carabinieri, chi scappa, chi cade. Le mosse sono le stesse della gente in pista
// (figure-azione.js, folla.js): di ognuna si tengono i punti — bacino, mani, piedi, sci, bastoni — e il corpo ci arriva con la cinematica inversa.
// Da lontano resta il corpo leggero di folla.js: si passa dall'uno all'altro sciogliendo.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import * as K from './persone-corpo.js'
import { Posa, spegni } from './persone-ossa.js'
import { Carne } from './ferite-ossa.js'
import { protetto } from './armi.js'
import { mosseSpavento } from './figure-azione.js'
import { tinteggia, vesti } from './persone-guardaroba.js'
import { officina as O } from './folla.js'
import { Banco, bastone, materiali, piede, attrezziPronti } from './attrezzi.js'
import { casco, occhiali } from './caschi.js'
import { misuraCapo } from './persone.js'
import { geometriaSci } from './sciatore.js'

const N = 76, LIV = 215 * 4, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), Y = V(0, 1, 0), MEZZO = Q().setFromAxisAngle(Y, Math.PI), M4 = new THREE.Matrix4(), VICINI = 4
const QUATERNI = [33, 37, 41, 51, 55], TALLONE = 0.055
/** I numeri di una mossa. */
function punti(mossa, prima) {
  const J = O.giunti(mossa), o = new Float32Array(N), v = (i, q) => { o[i] = q.x; o[i + 1] = q.y; o[i + 2] = q.z }, r = (i, q) => { o[i] = q.x; o[i + 1] = q.y; o[i + 2] = q.z; o[i + 3] = q.w }
  v(0, J.anca); v(3, J.su); v(6, J.fr); v(71, J.assB); r(41, J.qTesta); const S = J.sci ?? J.piedi.map((f) => ({ p: f.p.clone().add(V(0, -O.SUOLA, 0).applyQuaternion(f.q)), q: f.q })), B = J.bastoni ?? []
  for (let i = 0; i < 2; i++) { v(9 + i * 3, J.mani[i]); v(15 + i * 3, J.gomiti[i]); v(21 + i * 3, J.ginocchia[i]); v(27 + i * 3, J.piedi[i].p); r(33 + i * 4, J.piedi[i].q); v(45 + i * 3, S[i].p); r(51 + i * 4, S[i].q); const b = B[i] ?? { p: V(0, -0.6, 0), d: V(0, 0, 1) }; v(59 + i * 3, b.p); v(65 + i * 3, b.d.clone().normalize()); o[74 + i] = b.p.distanceTo(J.mani[i]) < 0.12 ? 1 : 0 }
  if (prima) for (const i of QUATERNI) { let d = 0; for (let k = 0; k < 4; k++) d += o[i + k] * prima[i + k]; if (d < 0) for (let k = 0; k < 4; k++) o[i + k] *= -1 } return o
}
export function puntiDi(mosse) { const L = []; for (const m of mosse) L.push(punti(m, L[0])); return L }

// ───────── L'attrezzatura: sci con attacco, bastoni e casco, ognuno una maglia sola coi colori sui vertici
const colora = (o, dove) => { o.updateMatrixWorld(true); o.traverse((m) => { if (!m.isMesh) return; const g0 = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(), L = Array.isArray(m.material) ? m.material : [m.material], n = g0.attributes.position.count, c = new Float32Array(n * 3), l = new Float32Array(n * 2), G = L.length > 1 ? g0.groups : [{ start: 0, count: n, materialIndex: 0 }]
  for (const q of G) { const t = L[q.materialIndex]; for (let i = q.start; i < q.start + q.count; i++) { c[i * 3] = t.color.r; c[i * 3 + 1] = t.color.g; c[i * 3 + 2] = t.color.b; l[i * 2] = t.clearcoat ? Math.min(t.roughness, 0.24) : t.roughness; l[i * 2 + 1] = t.metalness ?? 0 } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', g0.attributes.position.clone()); g.setAttribute('normal', g0.attributes.normal.clone()); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('ruvo', new THREE.BufferAttribute(l, 2)); g.applyMatrix4(m.matrixWorld); dove.push(g) }); return dove }
let vernice = null
const smalto = (sua) => { if (vernice && !sua) return vernice; const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, side: THREE.DoubleSide, envMapIntensity: 1.2 })
  m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 ruvo; varying vec2 vRuvo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRuvo=ruvo;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vRuvo;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vRuvo.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vRuvo.y;') }; m.customProgramCacheKey = () => 'smalto'; if (!sua) vernice = m; return m }
const PEZZI = new Map()
/** colori: { casco, riga, sci: [grafica, fianco], asta } */
function attrezzi(colori) {
  const k = JSON.stringify(colori); let q = PEZZI.get(k); if (q) return q
  const M = materiali('tu'), pieno = (c, r = 0.3) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, clearcoat: 0.8 }); M.acceso.color.set(colori.riga); M.attacco.color.set(0x1c222a)
  const sci = (i) => { const o = new THREE.Group(), g = geometriaSci(); g.morphAttributes = {}; const s = new THREE.Mesh(g, [pieno(colori.sci[0], 0.22), pieno(colori.sci[1]), M.metallo, M.nero]); s.position.y = 0.01; o.add(s); const f = new Banco(); for (const [z, l] of [[-0.62, 0.1], [-0.5, 0.03], [0.34, 0.06]]) f.metti(new THREE.BoxGeometry(0.062, 0.002, l), pieno(colori.sci[1]), 0, 0.0325 + (z < -0.55 ? -0.006 : 0), z); f.monta(o); o.add(piede(M, i ? 1 : -1).userData.attacco); return o }
  q = { sci: [0, 1].map((i) => mergeGeometries(colora(sci(i), []))), asta: mergeGeometries(colora(bastone(M, pieno(colori.asta, 0.3)), [])) }; PEZZI.set(k, q); return q
}

/** Casco e mascherina di src/caschi.js in una finezza: le maglie sono in comune, la vernice è tinta su chi la vuole sua. */
const CAPI = new Map()
function capo(colori, fine) {
  const k = JSON.stringify([colori.casco, colori.occhi, fine]); let q = CAPI.get(k); if (!q) { const { tipo, ...C } = colori.casco, a = casco(tipo, C, fine), b = occhiali('cilindro', colori.occhi, fine, { casco: tipo }); q = [...a.children, ...b.children]; q[0].userData.vernice = true; CAPI.set(k, q) }
  const G = new THREE.Group(); for (const m of q) { const c = m.clone(); c.userData = { ...m.userData, condivisa: true }; if (m.userData.vernice && colori.proprio) { c.material = m.material.clone(); c.material.onBeforeCompile = m.material.onBeforeCompile; c.material.customProgramCacheKey = m.material.customProgramCacheKey; G.userData.vernice = c.material } G.add(c) } return G
}

// ───────── Una persona
const su = V(), fr = V(), sx = V(), ab = V(), a = V(), b = V(), c = V(), t = V(), qT = Q(), qB = Q(), qP = Q(), q = Q(), q2 = Q(), base = (o, x, y, z) => o.setFromRotationMatrix(M4.makeBasis(x, y, z))
const SPL = Q().setFromAxisAngle(Y, -0.28), SPR = Q().setFromAxisAngle(Y, 0.28)
/** Fissa come sta un osso nel mondo della persona; i figli si rifanno con avanti(). */
const fissa = (P, i, w) => { const p = K.PADRE[i], R = P.R; if (p >= 0) { q2.set(-R[p * 4], -R[p * 4 + 1], -R[p * 4 + 2], R[p * 4 + 3]).multiply(w); P.q[i * 4] = q2.x; P.q[i * 4 + 1] = q2.y; P.q[i * 4 + 2] = q2.z; P.q[i * 4 + 3] = q2.w } else { P.q[i * 4] = w.x; P.q[i * 4 + 1] = w.y; P.q[i * 4 + 2] = w.z; P.q[i * 4 + 3] = w.w } R[i * 4] = w.x; R[i * 4 + 1] = w.y; R[i * 4 + 2] = w.z; R[i * 4 + 3] = w.w }

export class CorpiVeri {
  constructor(mondo, sangue) { this.M = mondo; this.sangue = sangue; this.liberi = []; this.tutti = []; this.fa = Promise.resolve() }
  get persone() { return this.M.persone }
  /** Un corpo vestito così (nome uguale, vestito uguale). Torna null finché non è pronto: intanto si vede quello leggero. */
  chiedi(nome, { spec, colori, mosse }) {
    const i = this.liberi.findIndex((o) => o.nome === nome); if (i >= 0) return this.liberi.splice(i, 1)[0]
    this.inCorso ??= new Set(); if (this.inCorso.size || !this.persone?.righe.length || this.tutti.length >= 11 || this.tutti.filter((o) => o.nome === nome).length >= 3) return null; this.inCorso.add(nome); this.fa = this.fa.then(() => this.cuci(nome, spec(), colori, mosse)).catch((e) => console.warn('[corpo]', e)).finally(() => this.inCorso.delete(nome)); return null
  }
  async cuci(nome, spec, colori, mosse) {
    await K.carica(); await K.caricaTrame(); await attrezziPronti; const C = this.persone; if (!C?.righe.length) return; const respiro = () => new Promise((r) => setTimeout(r, 0)), riga = C.righe.pop(); tinteggia(spec, riga); spegni(riga)
    const o = { nome, riga, spec, mosse, P: new Posa(spec.forma, spec.scala), X: new Float32Array(N), g: new THREE.Group(), maglie: [], mix: 0, L: 1 }, A = attrezzi(colori); await respiro()
    for (const l of [0, 1]) { const f = K.cuciPiano([{ ...spec, riga }], l); let r, t0 = performance.now(); while (!(r = f.next()).done) if (performance.now() - t0 > 3) { await respiro(); t0 = performance.now() } const m = new THREE.Mesh(r.value, C.mat.m); m.customDepthMaterial = C.mat.d; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.condivisa = true; o.maglie.push(m); o.g.add(m); await respiro() }
    const pezzo = (g) => { const m = new THREE.Mesh(g, colori.proprio ? smalto(true) : smalto()); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.condivisa = true; o.g.add(m); return m }; o.sci = A.sci.map(pezzo); o.aste = [0, 1].map(() => pezzo(A.asta)); if (colori.casco) { o.caschi = []; for (const f of C.Q?.caschi ?? [1, 2]) { const c = capo(colori, f); o.g.add(c); o.caschi.push(c); await respiro() } o.misura = misuraCapo(spec.forma) } o.g.visible = false; o.carne = new Carne(riga, () => o.maglie[1]); this.tutti.push(o); this.liberi.push(o)
  }
  /** Lascia il corpo: torna quello leggero. */
  lascia(n) { const o = n.ossuto; if (!o) return; o.g.visible = false; o.g.removeFromParent(); o.mix = 0; o.carne.lava(); this.liberi.push(o); n.ossuto = null; n.maglie[0].parent.visible = true }
  /** A ogni quadro, per chi è vicino. n: { corpo, maglie } di gente-pista; w: i pesi delle mosse. */
  veste(n, chi, w, dist, dt) {
    this.conta(); if (dist > 34 || (!n.ossuto && this.usati >= VICINI + 2)) { if (n.ossuto) { n.ossuto.mix -= dt * 5; if (n.ossuto.mix <= 0 || dist > 60) return this.lascia(n) } else return } else if (!n.ossuto) { if (dist > 28) return; const o = this.chiedi(chi.nome, chi); if (!o) return; n.ossuto = o; o.mix = 0; n.corpo.add(o.g); chi.tingi?.(o); o.nato = true } else n.ossuto.mix = Math.min(1, n.ossuto.mix + dt * 5)
    const o = n.ossuto, L = dist < (o.L ? 6.5 : 7.5) ? 0 : 1, D = K.datiOssa, k = o.riga * K.RIGA + LIV; o.L = L; o.g.visible = true; D[k] = L; D[k + 1] = -5; D[k + 2] = o.mix; D[k + 3] = 1; o.maglie[0].visible = !L; o.maglie[1].visible = !!L; n.maglie[0].parent.visible = o.mix < 1; const cose = o.mix > 0.5; for (const m of [...o.sci, ...o.aste]) m.visible = cose; if (o.caschi) o.caschi.forEach((c, i) => { c.visible = cose && i === L })
    this.posa(o, w, chi); if (o.nato) { o.nato = false; this.eredita(n, o) }
  }
  /** Era già ferito quando era lontano: le stesse ferite passano sul corpo nuovo, nel punto più vicino. */
  eredita(n, o) {
    const m = n.maglie[1] ?? n.maglie[0], F = m.material?.userData?.sangue, f = n.azione?.fer; if (!F || !this.sangue?.acceso) return; const p = m.geometry.attributes.position.array, G = { m: o.carne, i: -1, j: -1, riserva: f }
    F.posti.forEach((v, k) => {
      if (!v.w) return; let i = 0, d = 1e9; for (let q = 0; q < p.length; q += 3) { const l = (p[q] - v.x) ** 2 + (p[q + 1] - v.y) ** 2 + (p[q + 2] - v.z) ** 2; if (l < d) { d = l; i = q / 3 } }
      const q = o.carne.vicino(this.sangue.dove({ m, i, j: -1 }, a)); if (!q) return; const tipo = F.tempi[k].w, nato = F.nati?.[k]; this.sangue.segna(o.carne, q.p, v.w, tipo, 0.25); const W = o.carne.ferite, u = W.posti.findIndex((x) => x.x === q.p.x && x.y === q.p.y && x.z === q.p.z); if (u >= 0 && nato) W.nati[u] = { ...nato }
      G.g = q.g; if (G.i < 0) G.i = q.i; else if (tipo === 1) G.j = q.i
    })
    if (f && !f.g && G.i >= 0) n.azione.fer = G
  }
  /** Uno sciatore a cui sta succedendo qualcosa (panico.js). */
  sciatore(n, P, C, w, dist, dt) {
    if (n.tavola || protetto(n)) return; const nome = `pista${C.donna ? 'D' : 'U'}${C.berretto ? 'b' : ''}`, h = (c) => c.getHex(), t = (parte, k = 0) => h(O.tinta(P, O.PARTE[parte] * 64 + k))
    this.veste(n, { nome, mosse: this.mosse ??= puntiDi(mosseSpavento()), spec: pista(C.donna, C.berretto), colori: C.berretto ? { ...COLORI_PISTA, casco: null } : COLORI_PISTA, tingi: (o) => {
      const S = K.POSTO, A = t('busto', 10), B = t('busto', 4), c = t('busto', 8), g = t('gamba', 4), q = t('guanto'); [A, B, c, c].forEach((x, i) => K.tingi(o.riga, S.sopra + i, x, 0.6)); [g, g, t('gamba', 3), g].forEach((x, i) => K.tingi(o.riga, S.gambe + i, x, 0.68)); [q, q, q].forEach((x, i) => K.tingi(o.riga, S.guanti + i, x, 0.7)); if (C.berretto) [t('berretto', 0), t('berretto', 1)].forEach((x, i) => K.tingi(o.riga, S.cappello + i, x, 0.95)); for (const c of o.caschi ?? []) c.userData.vernice?.color.copy(O.tinta(P, O.PARTE.casco * 64)); for (const s of o.sci) s.material.color.copy(O.tinta(P, O.PARTE.busto * 64 + 10)).lerp(new THREE.Color(1, 1, 1), 0.25)
    } }, w, dist, dt)
  }
  posa(o, w, chi = {}) {
    const X = o.X, F = o.mosse, P = o.P, k = P.scala, I = K.INDICE; let s = 1; for (let i = 1; i < w.length; i++) s -= w[i]; for (let j = 0; j < N; j++) X[j] = F[0][j] * s; for (let i = 1; i < w.length; i++) if (w[i] > 0.003 || w[i] < -0.003) { const f = F[i], u = w[i]; if (f) for (let j = 0; j < N; j++) X[j] += f[j] * u }
    P.azzera(); su.fromArray(X, 3).normalize(); fr.fromArray(X, 6); fr.addScaledVector(su, -fr.dot(su)).normalize(); sx.crossVectors(su, fr); base(qT, sx, su, fr); ab.fromArray(X, 71); ab.addScaledVector(su, -ab.dot(su)).normalize(); base(qB, ab, su, a.crossVectors(ab, su)); qP.copy(qB).slerp(qT, 0.3)
    P.avanti(); for (const [n, u] of [['Pelvis', 0], ['Spine', 0.25], ['Spine1', 0.65], ['Spine2', 1]]) fissa(P, I[n], q.copy(qP).slerp(qT, u)); q.fromArray(X, 41).normalize(); fissa(P, I.Neck, qB.copy(qT).slerp(q, 0.5)); fissa(P, I.Head, q)
    // il bacino va dove dice la mossa, ma scende se le gambe non arrivano ai piedi
    P.avanti(); const h = P.L.caviglia + 0.022 / k, sopra = P.P, A = [I.L_Thigh * 3, I.R_Thigh * 3], lg = (P.L.coscia + P.L.stinco) * 0.995; for (let j = 0; j < 3; j++) a.setComponent(j, X[j] / k - (sopra[A[0] + j] + sopra[A[1] + j]) / 2)
    const cav = o.cav ??= [V(), V()], qp = o.qp ??= [Q(), Q()]; for (let i = 0; i < 2; i++) { qp[i].fromArray(X, 33 + i * 4).normalize(); cav[i].set(0, -O.SUOLA, 0).applyQuaternion(qp[i]); cav[i].x += X[27 + i * 3]; cav[i].y += X[28 + i * 3]; cav[i].z += X[29 + i * 3]; cav[i].divideScalar(k).add(b.set(0, h, 0).applyQuaternion(qp[i])) }
    for (let g = 0; g < 4; g++) for (let i = 0; i < 2; i++) { b.fromArray(sopra, A[i]).add(a); const d = b.distanceTo(cav[i]) - lg; if (d > 0) a.addScaledVector(c.copy(cav[i]).sub(b).normalize(), d) }
    P.bx = a.x; P.by = a.y; P.bz = a.z; P.avanti()
    for (let i = 0; i < 2; i++) { const l = i ? 'R' : 'L'; P.due(I[l + '_Thigh'], I[l + '_Calf'], I[l + '_Foot'], cav[i].x, cav[i].y, cav[i].z, X[21 + i * 3] - X[0], X[22 + i * 3] - X[1] + 0.05, X[23 + i * 3] - X[2] + 0.02); fissa(P, I[l + '_Foot'], q.copy(qp[i]).multiply(i ? SPR : SPL)) }
    for (let i = 0; i < 2; i++) {
      const l = i ? 'R' : 'L', S = i ? -1 : 1, u = I[l + '_UpperArm'] * 3, m = a.set(X[9 + i * 3], X[10 + i * 3], X[11 + i * 3]).divideScalar(k), g = b.set(X[15 + i * 3], X[16 + i * 3], X[17 + i * 3]).divideScalar(k); P.mano(l, m.x, m.y, m.z, g.x - (sopra[u] + m.x) / 2, g.y - (sopra[u + 1] + m.y) / 2, g.z - (sopra[u + 2] + m.z) / 2)
      const f = c.copy(m).sub(g).normalize(), tiene = X[74 + i], v = f.dot(su), z = Math.abs(v); t.copy(su).multiplyScalar(1 - z).addScaledVector(v > 0 ? sx : fr, z * (v > 0 ? -S : 1)); if (tiene > 0.02) t.lerp(b.set(-X[65 + i * 3], -X[66 + i * 3], -X[67 + i * 3]), tiene)
      t.addScaledVector(f, -t.dot(f)).normalize(); b.crossVectors(f, t).multiplyScalar(S); P.palmo(l, f.x, f.y, f.z, b.x, b.y, b.z); const pugno = Math.max(tiene, chi.pugno ?? 0); P.dita(l, 0.22 + 0.66 * pugno, 0.2 + 0.4 * pugno)
    }
    P.viso(chi.viso ?? {}); P.avanti(); P.scrivi(o.riga)
    for (let i = 0; i < 2; i++) { const e = o.sci[i]; e.quaternion.fromArray(X, 51 + i * 4).normalize().multiply(MEZZO); e.position.set(0, 0, -TALLONE).applyQuaternion(e.quaternion); e.position.x += X[45 + i * 3]; e.position.y += X[46 + i * 3]; e.position.z += X[47 + i * 3]; const d = o.aste[i]; P.punto(a, I[(i ? 'R' : 'L') + '_Hand'], 0, 0, 0); b.fromArray(X, 65 + i * 3).normalize(); d.quaternion.setFromUnitVectors(c.set(0, -1, 0), b); d.position.fromArray(X, 59 + i * 3); if (X[74 + i] > 0.5) { P.punto(t, I[(i ? 'R' : 'L') + '_Finger2'], 0, 0, 0); d.position.set(a.x, a.y, a.z).lerp(t, 0.9); c.fromArray(X, 59 + i * 3); d.position.lerp(c, 1 - X[74 + i]) } }
    if (o.caschi) { const h2 = I.Head, [alto, largo] = o.misura, c = o.caschi[o.L]; P.punto(a, h2, 0, alto + 0.004, 0.01 * largo - 0.004); c.position.copy(a); c.quaternion.fromArray(P.R, h2 * 4).multiply(MEZZO); c.scale.setScalar(largo * k) }
  }
  conta() { let n = 0; for (const o of this.tutti) if (o.g.parent) n++; this.usati = n }
}

/** Il carabiniere: blu notte, banda rossa, nessuno stemma. */
export const divisa = (seme) => () => {
  const s = vesti('sciatore', seme, { cappello: true, casco: true }), P = K.POSTO, D = K.DISEGNO, BLU = 0x16264f, SCURO = 0x0d1733, ROSSO = 0xc4141f; s.capi = [...s.capi.filter((c) => c.n.startsWith('testa')), { n: 'giacca', posto: P.sopra, disegno: D.banda }, { n: 'calzoni', posto: P.gambe, disegno: D.banda, taglia: 0.89, stringi: [0.8, 0.87, -0.024] }, { n: 'guanti', posto: P.guanti, disegno: D.liscio }, { n: 'scarponi', posto: P.scarponi, disegno: D.scarpone }]
  const cinque = (p, a, b, c, d, r) => [a, b, c, d].forEach((h, i) => s.tinte.push([p + i, h, r])); cinque(P.sopra, BLU, SCURO, ROSSO, ROSSO, 0.6); cinque(P.gambe, SCURO, SCURO, ROSSO, SCURO, 0.66); cinque(P.guanti, 0x15181e, 0x15181e, 0x15181e, 0x15181e, 0.7); cinque(P.scarponi, 0x1a1d22, 0x2a2f38, ROSSO, 0x121315, 0.36); s.num.push([P.viso + 1, 0.5, 0.5, 0.5, 1]); s.scala = Math.min(1.04, Math.max(0.98, s.scala)); return s
}
export const COLORI_DIVISA = { casco: { tipo: 'monte', base: '#f1f3f6', riga: '#c4141f', terzo: '#f1f3f6', finitura: 'lucida', grafica: 'fascia', seme: 3 }, occhi: { telaio: '#14181f', fascia: '#16264f', filo: '#c4141f' }, riga: 0xc4141f, sci: [0x16264f, 0xc4141f], asta: 0xdfe3e8 }

/** Chi scia: giacca, calzoni, guanti e casco; i colori arrivano dalla persona di folla.js che sostituisce. */
const COLORI_PISTA = { casco: { tipo: 'monte', base: '#ffffff', riga: '#c8ccd2', terzo: '#7a808a', finitura: 'opaca', grafica: 'curve', seme: 8 }, occhi: { telaio: '#17191d', fascia: '#17191d', filo: '#c8ccd2' }, riga: 0xc8ccd2, sci: [0xffffff, 0x30343a], asta: 0xc9ced5, proprio: true }
const pista = (donna, berretto) => () => {
  const s = vesti(donna ? 'sciatrice' : 'sciatore', donna ? 14 : 31, { cappello: !berretto, casco: !berretto }), P = K.POSTO, D = K.DISEGNO; s.capi = [...s.capi.filter((c) => c.n.startsWith('testa') || (berretto && ['lunghi', 'coda'].includes(c.n))), { n: 'giacca', posto: P.sopra, disegno: D.liscio }, { n: 'calzoni', posto: P.gambe, disegno: D.liscio, taglia: 0.89, stringi: [0.8, 0.87, -0.024] }, { n: 'guanti', posto: P.guanti, disegno: D.liscio }, { n: 'scarponi', posto: P.scarponi, disegno: D.scarpone }]
  if (berretto) s.capi.push({ n: 'berretto', posto: P.cappello, disegno: D.maglia }); [0x23272e, 0xdfe1e2, 0xc02026, 0x121315].forEach((x, i) => s.tinte.push([P.scarponi + i, x, 0.38])); return s
}
