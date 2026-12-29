// Che cosa simula il sarto: la tela della giacca di chi gioca (la maglia vera del gioco), il corpo su cui cade, le pose e i movimenti veri.
// Il corpo per gli urti sono pezzi chiusi e pieni: capsule per braccia e cosce, un tronco a fette che segue la schiena. Sui gusci aperti la stoffa si incastra.
import * as T from 'three'
import { tu, posaIdeale } from '../../prove/giocatore-nodo.mjs'
import { pose } from './pose.mjs'
export { tu }
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
const A = tu.atleta, M = A.maglia, OSSA = M.skeleton.bones, INV = M.skeleton.boneInverses, SCALA = A.scala
const I = Object.fromEntries(OSSA.map((b, i) => [b.name, i])), posto = (n) => V().setFromMatrixPosition(INV[I[n]].clone().invert())
export const scala = SCALA, ossa = OSSA.map((b) => b.name)
export const snodi = Object.fromEntries(['L', 'R'].map((l) => { const S = posto(l + '_UpperArm'), E = posto(l + '_Forearm'), H = posto(l + '_Hand'); return [l, { S, E, H, k: E.clone().sub(S).normalize(), h: H.clone().sub(E).normalize() }] }))

/** La tela: i vertici della giacca senza pezze cucite, saldati dove coincidono. chi: per ogni vertice della tuta il suo punto (−1 se non è tela). */
export function tela() {
  const g = M.geometry, P = g.attributes.position, D = g.attributes.disegno, Z = g.attributes.paramento, X = g.index.array, chi = new Int32Array(P.count).fill(-1), id = new Map(), pos = [], pesi = []
  const S = g.attributes.skinIndex, W = g.attributes.skinWeight
  for (let i = 0; i < P.count; i++) {
    const w = D.getW(i); if (w < .5 || w > 1.5 || Z && Z.getX(i) + Z.getY(i) > 0) continue
    const k = [P.getX(i), P.getY(i), P.getZ(i)].map((x) => Math.round(x * 2e4)).join(); let n = id.get(k)
    if (n === undefined) { id.set(k, n = pos.length / 3); pos.push(P.getX(i), P.getY(i), P.getZ(i)); pesi.push(Array.from({ length: 4 }, (_, j) => [S.getComponent(i, j), W.getComponent(i, j)])) } chi[i] = n
  }
  const p = (i) => V(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); let F = []
  for (let t = 0; t < X.length; t += 3) { const f = [chi[X[t]], chi[X[t + 1]], chi[X[t + 2]]]; if (f.some((x) => x < 0) || new Set(f).size < 3) continue; const [a, b, c] = f.map(p), l = Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)); if (l > .06) continue; if (b.sub(a).cross(c.sub(a)).length() < 1e-9) continue; F.push(f) }
  return { pos, pesi, F, chi }
}

// ---- il corpo
const pezzi = { pos: [], pesi: [], F: [] }
function sfoglia(anelli, pesi, chiudi = true) { // anelli: liste di punti nello stesso verso; pesi: per anello [[osso, peso]…]
  const n = anelli[0].length, o = pezzi.pos.length / 3; anelli.forEach((a, i) => a.forEach((q) => { pezzi.pos.push(q.x, q.y, q.z); pezzi.pesi.push(pesi[i]) }))
  for (let i = 0; i + 1 < anelli.length; i++) for (let j = 0; j < n; j++) { const a = o + i * n + j, b = o + i * n + (j + 1) % n, c = a + n, d = b + n; pezzi.F.push([a, b, d], [a, d, c]) }
  if (chiudi) for (const [i, su] of [[0, 0], [anelli.length - 1, 1]]) { const c = V(); anelli[i].forEach((q) => c.add(q)); c.divideScalar(n); const k = pezzi.pos.length / 3; pezzi.pos.push(c.x, c.y, c.z); pezzi.pesi.push(pesi[i]); for (let j = 0; j < n; j++) { const a = o + i * n + j, b = o + i * n + (j + 1) % n; pezzi.F.push(su ? [a, b, k] : [b, a, k]) } }
}
function capsula(a, b, ra, rb, osso, ovale = 1) { // da a a b, tonda in punta; anelli contrari al verso dell'asse perché le facce guardino in fuori
  const k = b.clone().sub(a), l = k.length(); k.normalize(); const u = V(0, 0, 1).addScaledVector(k, -k.z).normalize(), v = V().crossVectors(k, u), R = [], N = 20
  const anello = (t, r) => R.push(Array.from({ length: N }, (_, j) => { const q = j / N * 2 * Math.PI; return a.clone().addScaledVector(k, t).addScaledVector(u, Math.cos(q) * r).addScaledVector(v, Math.sin(q) * r * ovale) }))
  for (const s of [-85, -60, -35, -12]) anello(Math.sin(s * Math.PI / 180) * ra, Math.cos(s * Math.PI / 180) * ra)
  for (let i = 0; i <= 8; i++) anello(l * i / 8, ra + (rb - ra) * i / 8)
  for (const s of [12, 35, 60, 85]) anello(l + Math.sin(s * Math.PI / 180) * rb, Math.cos(s * Math.PI / 180) * rb)
  sfoglia(R, R.map(() => [[I[osso], 1]]))
}
export function corpo({ manica = .036 } = {}) {
  pezzi.pos.length = 0; pezzi.pesi.length = 0; pezzi.F.length = 0
  // il tronco: [y, mezza larghezza, dietro, davanti], misurato sul corpo vero con addosso lo strato sotto
  const TR = [[.80, .150, .100, .110], [.86, .165, .118, .125], [.92, .158, .112, .125], [.98, .150, .098, .125], [1.05, .148, .092, .128], [1.13, .153, .098, .132], [1.21, .160, .110, .136], [1.29, .166, .120, .134], [1.36, .165, .124, .122], [1.42, .140, .112, .092], [1.46, .100, .092, .060], [1.50, .062, .070, .045], [1.54, .055, .062, .045]]
  const OS = [['Pelvis', .895], ['Spine', 1.015], ['Spine1', 1.168], ['Spine2', 1.321], ['Neck', 1.521]], pesi = (y) => { let i = 0; while (i < 4 && y > OS[i + 1][1]) i++; if (y <= OS[0][1] || i === 4) return [[I[OS[i][0]], 1]]; const t = (y - OS[i][1]) / (OS[i + 1][1] - OS[i][1]), s = i === 3 ? 0 : t; return [[I[OS[i][0]], 1 - s], [I[OS[i + 1][0]], s]] }
  const N = 40; sfoglia(TR.map(([y, x, d, f]) => Array.from({ length: N }, (_, j) => { const q = j / N * 2 * Math.PI, c = Math.cos(q), s = Math.sin(q), e = (v, p) => Math.sign(v) * Math.abs(v) ** p; return V(e(s, .85) * x, y, e(c, .85) * (c > 0 ? f : d) - .004) })), TR.map(([y]) => pesi(y)))
  for (const l of ['L', 'R']) {
    const C = posto(l + '_Clavicle'), S = posto(l + '_UpperArm'), E = posto(l + '_Forearm'), H = posto(l + '_Hand'), K = posto(l + '_Thigh'), G = posto(l + '_Calf')
    capsula(C.clone().add(V(0, -.035, .004)), S.clone().add(V(0, -.012, 0)), .050, .050, l + '_Clavicle'); capsula(S.clone().add(V(0, -.008, 0)), E, manica + .012, manica + .003, l + '_UpperArm'); capsula(E, H.clone().lerp(E, .06), manica + .003, manica - .008, l + '_Forearm')
    capsula(K.clone().add(V(Math.sign(K.x) * .006, -.03, .004)), G, .092, .070, l + '_Thigh')
  }
  return { pos: Float32Array.from(pezzi.pos), pesi: pezzi.pesi.slice(), F: pezzi.F.slice() }
}

// ---- le pose
const mat = () => OSSA.map((b, i) => new T.Matrix4().multiplyMatrices(b.matrixWorld, INV[i]).multiply(M.bindMatrix))
/** L'osso del braccio gira su se stesso come vuole il gomito (torsione() in giunti.js): per gli urti gli si toglie quel giro, se no trascina la manica. g: i due angoli. */
export const dritte = (R, g) => { ['L', 'R'].forEach((l, i) => { const { S, k } = snodi[l], m = new T.Matrix4().makeTranslation(S.x, S.y, S.z).multiply(new T.Matrix4().makeRotationAxis(k, g[i])).multiply(new T.Matrix4().makeTranslation(-S.x, -S.y, -S.z)), o = I[l + '_UpperArm']; R[o] = R[o].clone().multiply(m) }); return R }
/** Quanto è lontano lo zaino (spallacci, schienale, cintura) da un punto della giacca a riposo, in metri: lì sotto la stoffa è schiacciata e non si muove. */
const CASE = new Map(), LC = .03, chiave = (a, b, c) => a + ',' + b + ',' + c
if (tu.zaino?.maglia) { const p = tu.zaino.maglia.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const q = [p.getX(i), p.getY(i), p.getZ(i)], k = chiave(...q.map((x) => Math.floor(x / LC))); (CASE.get(k) ?? CASE.set(k, []).get(k)).push(q) } }
export function zainoVicino(x, y, z) { const c = [x, y, z].map((v) => Math.floor(v / LC)); let m = LC; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let d = -1; d < 2; d++) for (const q of CASE.get(chiave(c[0] + a, c[1] + b, c[2] + d)) ?? []) m = Math.min(m, Math.hypot(q[0] - x, q[1] - y, q[2] - z)); return m }
export const giri = () => A.giri.slice()
const foto = () => OSSA.concat(A.radice, OSSA[0].parent).map((b) => ({ b, q: b.quaternion.clone(), p: b.position.clone() }))
tu.gruppo.updateMatrixWorld(true)
export const tutte = []; A.gruppo.traverse((o) => { if (o.isBone) tutte.push(o) })
const scatta = () => { tu.gruppo.updateMatrixWorld(true); return tutte.map((b) => ({ q: b.quaternion.clone(), p: b.position.clone() })) }
const piano = { altezza: () => 0, normale: () => V(0, 1, 0) }
/** Lo scheletro com'è cucito: braccia aperte a 45 gradi. */
const RIPOSO = tutte.map((b) => ({ q: A.legame[b.name].l.clone(), p: null }))
export const POSE = pose(posaIdeale)
export function posa(nome) { tu.applica(POSE[nome]); tu.colloca(0, 0, piano, 0); return scatta() }
/** Le matrici (riposo → mondo) mentre dallo scheletro cucito si va alla posa Q. u: 0…1 */
export function verso(Q, u) {
  const s = u * u * (3 - 2 * u); tutte.forEach((b, i) => { b.quaternion.slerpQuaternions(RIPOSO[i].q, Q[i].q, s); b.position.copy(Q[i].p) }); tu.gruppo.updateMatrixWorld(true); const R = mat(); R.giri = A.giri.map((g) => g * s); return R
}
export const adesso = mat
/** Dallo scheletro cucito a una posa registrata Q, col gruppo messo in G e il bacino tenuto nell'origine. */
export function versoOssa(Q, u, G, g) {
  const s = u * u * (3 - 2 * u); tutte.forEach((b, i) => { b.quaternion.slerpQuaternions(RIPOSO[i].q, Q[i].q, s); b.position.copy(Q[i].p) }); tu.gruppo.matrixAutoUpdate = false; tu.gruppo.matrix.copy(G); tu.gruppo.matrixWorldNeedsUpdate = true; tu.gruppo.updateMatrixWorld(true)
  const c = A.B.Pelvis.getWorldPosition(V()), m = new T.Matrix4().makeTranslation(-c.x, -c.y, -c.z), R = mat().map((x) => m.clone().multiply(x)); R.giri = g.map((x) => x * s); return R
}
/** Applica le matrici a una lista di punti a riposo. */
export function anima(pos, pesi, R, out = new Float32Array(pos.length)) {
  for (let i = 0; i < pesi.length; i++) { const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2]; let X = 0, Y = 0, Z = 0; for (const [o, w] of pesi[i]) { if (!w) continue; const e = R[o].elements; X += w * (e[0] * x + e[4] * y + e[8] * z + e[12]); Y += w * (e[1] * x + e[5] * y + e[9] * z + e[13]); Z += w * (e[2] * x + e[6] * y + e[10] * z + e[14]) } out[i * 3] = X; out[i * 3 + 1] = Y; out[i * 3 + 2] = Z }
  return out
}
