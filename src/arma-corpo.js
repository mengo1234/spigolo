// L'arma e il corpo non si attraversano: un corpo semplice (busto, zaino e casco a fette) respinge l'arma, e il gomito si apre quando il calcio gli passerebbe dentro.
// Le misure vengono dalla tuta e dallo zaino veri (prove/arma-corpo.mjs le ricontrolla sulle maglie). Coordinate del petto: x a destra, y in su, z avanti, in metri.
import * as THREE from 'three'
import { limita } from './corpo.js'
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
/** Fette dal basso: [altezza, mezza larghezza, davanti, dietro]; e: quanto è squadrata (2 ellisse). */
const FETTE = {
  busto: { e: 3.6, f: [[-.5, .225, .13, -.16], [-.4, .222, .176, -.166], [-.3, .2, .146, -.205], [-.2, .218, .12, -.248], [-.1, .222, .112, -.281], [0, .214, .105, -.306], [.1, .212, .083, -.294], [.16, .2, .045, -.255], [.21, .13, 0, -.19], [.3, .088, -.004, -.193], [.34, .05, -.05, -.15]] },
  zaino: { e: 4, f: [[-.42, .19, -.1, -.34], [-.35, .2, -.1, -.4], [-.25, .205, -.1, -.436], [-.1, .18, -.1, -.458], [0, .16, -.1, -.458], [.1, .155, -.1, -.416], [.15, .15, -.1, -.368], [.2, .146, -.1, -.214]] },
}
const F = [0, 0, 0], N = V()
/** Quanto un punto è dentro una fetta; la strada per uscire va in N. */
function dentro(C, x, y, z, piu = 0) {
  const f = C.f, n = f.length; if (y <= f[0][0] || y >= f[n - 1][0]) return 0; let i = 1; while (f[i][0] < y) i++
  const a = f[i - 1], b = f[i], k = (y - a[0]) / (b[0] - a[0]); for (let j = 0; j < 3; j++) F[j] = a[j + 1] + (b[j + 1] - a[j + 1]) * k
  const c = (F[1] + F[2]) / 2, h = (F[1] - F[2]) / 2 + piu, u = Math.abs(x) / (F[0] += piu), v = Math.abs(z - c) / h; if (u >= 1 || v >= 1) return 0
  const s = u ** C.e + v ** C.e; if (s >= 1) return 0; const r = s ** (1 / C.e), g = Math.max(r, .02) ** (C.e - 1)
  N.set(u ** (C.e - 1) / g / F[0] * (x < 0 ? -1 : 1), 0, v ** (C.e - 1) / g / h * (z < c ? -1 : 1)); const l = N.length() || 1; N.divideScalar(l); return (1 - r) / l
}
/** I punti che contano di un'arma: per ogni fettina lungo la canna, quelli più in fuori in sedici direzioni. Si fa una volta, quando arriva il modello. */
const CO = Array.from({ length: 16 }, (_, j) => Math.cos(j * Math.PI / 8)), SI = Array.from({ length: 16 }, (_, j) => Math.sin(j * Math.PI / 8))
export function punti(g) {
  const passo = .035, H = new Map(), p = V(), dove = (o, M) => { if (o.isMesh && !/cinghia|tessuto|corda|cuoio/.test(o.name)) { const P = o.geometry.attributes.position; for (let i = 0; i < P.count; i++) { p.fromBufferAttribute(P, i).applyMatrix4(M); const k = Math.round(p.z / passo); let q = H.get(k); if (!q) H.set(k, (q = new Float64Array(64).fill(-9))); for (let j = 0; j < 16; j++) { const d = p.x * CO[j] + p.y * SI[j], n = j * 4; if (d > q[n] + 1e-5) { q[n] = d; q[n + 1] = p.x; q[n + 2] = p.y; q[n + 3] = p.z } } } } for (const c of o.children) if (c.visible) { c.updateMatrix(); dove(c, new THREE.Matrix4().multiplyMatrices(M, c.matrix)) } }
  for (const c of g.children) if (c.name !== 'munizione' && !c.isLight && c.visible) { c.updateMatrix(); dove(c, c.matrix.clone()) }
  const L = []; for (const q of H.values()) { const visti = new Set(); for (let n = 0; n < 64; n += 4) if (q[n] > -9) { const k = Math.round(q[n + 1] * 1e3) + ',' + Math.round(q[n + 2] * 1e3) + ',' + Math.round(q[n + 3] * 1e3); if (!visti.has(k)) { visti.add(k); L.push(V(q[n + 1], q[n + 2], q[n + 3])) } } } return L
}
/** Gli stessi punti, più quelli del pezzo che si muove (un otturatore aperto finisce dove prima non c'era niente). */
export function puntiOra(U, g, mobile) {
  const o = U.pezzi[mobile]; if (!U.punti) { const b = U.pezzi.bipiede, vede = b?.visible; if (b) b.visible = false /* si apre e si chiude: contato aperto teneva il fucile staccato dallo zaino */; U.punti = punti(g); if (b) b.visible = vede } if (!o) return U.punti
  if (U.mobile !== mobile) { U.mobile = mobile; const f = new THREE.Group(); f.children = [Object.assign(o.clone(true), { visible: true })]; f.children[0].position.set(0, 0, 0); f.children[0].quaternion.identity(); U.suoi = punti(f); U.tutti = [...U.punti, ...U.suoi.map((p) => p.clone())] }
  const n = U.punti.length; U.suoi.forEach((p, i) => U.tutti[n + i].copy(p).applyQuaternion(o.quaternion).add(o.position)); return U.tutti
}
const X = V(), T = V(), D = V(), W = V(), K = V(), AB = V()
/** Sposta l'arma quanto basta perché nessun punto stia nel busto, nello zaino o nel casco. morbido: quanto può affondare nella stoffa. Torna di quanto l'ha mossa. */
export function respingi(g, P, { petto, assS, su, fronte, zaino, testa, onda, ossa, cede = 0 }, morbido = .008) {
  if (!P?.length) return 0; const Q = (respingi.Q ??= []); while (Q.length < P.length) Q.push(V()); let mossa = 0
  for (let i = 0; i < P.length; i++) { T.copy(P[i]).applyQuaternion(g.quaternion).add(g.position).sub(petto); Q[i].set(T.dot(assS), T.dot(su), T.dot(fronte)) }
  D.set(0, 0, 0)
  for (let giro = 0; giro < 16; giro++) {
    let m = 0; for (let i = 0; i < P.length; i++) { const q = Q[i], x = q.x + D.x, y = q.y + D.y, z = q.z + D.z, o = onda ? limita(y / .45 + 1, 0, 1) : 0, xb = o ? x - onda.x * o : x, zb = o ? z - onda.z * o : z // il petto vero va avanti e di lato con la schiena, il bacino no
      let d = dentro(FETTE.busto, xb, y, zb, zaino ? .008 : 0) /* gli spallacci */ - morbido; if (d > m) { m = d; X.copy(N) }
      if (zaino && (d = dentro(FETTE.zaino, xb, y, zb) - morbido - cede) > m) { m = d; X.copy(N) }
      if (testa) { W.set(x - testa.x, y - testa.y, z - testa.z); const l = W.length(), giu = testa.su && testa.fianco ? W.dot(testa.su) : 0, r = .142 - .053 * Math.min(1, Math.max(0, -giu / .055)); /* il casco finisce all'orecchio: sotto c'è la guancia, e lì il calcio si appoggia */ if (testa.fianco) { if (r > l) { d = Math.sqrt(Math.max(0, r * r - W.y * W.y - W.z * W.z)) - W.x + .004; if (d > .004 && d > m) { m = d; X.set(1, 0, 0) } } } /* alla spalla scivola di fianco al viso, mai su sopra la testa: quanto basta, in un passo solo */ else if ((d = r - l) > m && l > .01) { m = d; X.copy(W).divideScalar(l) } }
      if (ossa) for (const o of ossa) if (o.r > 0) { W.set(x, y, z); K.subVectors(W, o.a); AB.subVectors(o.b, o.a); const t = limita(K.dot(AB) / (AB.lengthSq() || 1), 0, 1); K.addScaledVector(AB, -t); const l = K.length(); if ((d = o.r - l) > m && l > .004) { m = d; X.copy(K).divideScalar(l) } } }
    if (m < .0015) break; D.addScaledVector(X, m); mossa += m
  }
  if (mossa) g.position.addScaledVector(assS, D.x).addScaledVector(su, D.y).addScaledVector(fronte, D.z); return mossa
}
/** Quanto un braccio entra nel busto: l'avambraccio per intero, il braccio solo dalla metà in giù (sopra è attaccato). a, b, c: spalla, gomito, polso nelle coordinate dello sciatore. */
export function braccioNelBusto(a, b, c, B, piu = .045) {
  let m = 0; for (let i = 0; i < 6; i++) { if (i < 2) T.copy(a).lerp(b, .6 + i * .25); else T.copy(b).lerp(c, (i - 2) / 3); T.sub(B.petto); const y = T.dot(B.su), w = limita(y / .45 + 1, 0, 1); m = Math.max(m, dentro(FETTE.busto, T.dot(B.assS) - B.onda.x * w, y, T.dot(B.fronte) - B.onda.z * w, piu)) } return m
}
const A1 = V(), U1 = V(), U2 = V(), E = V()
const lontano = (p, a, b) => { const x = b.x - a.x, y = b.y - a.y, z = b.z - a.z, u = p.x - a.x, v = p.y - a.y, w = p.z - a.z, t = limita((u * x + v * y + w * z) / (x * x + y * y + z * z), 0, 1); return Math.sqrt((u - x * t) ** 2 + (v - y * t) ** 2 + (w - z * t) ** 2) }
/** Da che parte sta il gomito: fra sedici posti sul cerchio che il braccio permette, il più vicino a `vuole` che non attraversa l'arma né il busto. spalla e polso nelle coordinate dello sciatore; memo: il verso di prima. */
export function gomito(spalla, polso, vuole, g, P, B, memo, dt, mano = null, [om, av] = [.3125, .2962]) {
  A1.subVectors(polso, spalla); const l = limita(A1.length(), .08, om + av - .004); A1.normalize(); const a = (om * om - av * av + l * l) / (2 * l), h = Math.sqrt(Math.max(.0004, om * om - a * a))
  U1.copy(vuole).addScaledVector(A1, -vuole.dot(A1)); if (U1.lengthSq() < 1e-6) U1.set(1, 0, 0); U1.normalize(); U2.crossVectors(A1, U1); const Q = (gomito.Q ??= []); let n = 0
  for (const p of P) { const q = (Q[n] ??= V()).copy(p).applyQuaternion(g.quaternion).add(g.position); if (q.distanceTo(spalla) < .75 && (mano ? T.subVectors(q, polso).dot(mano) > -.01 : q.distanceTo(polso) > (memo.vicino ?? .115))) n++ }
  let meglio = 1e9, th = 0; const prima = memo.th ?? 0
  for (let k = memo.th === undefined ? -8 : -9; k < 8; k++) { const t = k < -8 ? prima : k * Math.PI / 8; /* prima dov'era: se va ancora bene ci resta, e non trema */ E.copy(spalla).addScaledVector(A1, a).addScaledVector(U1, Math.cos(t) * h).addScaledVector(U2, Math.sin(t) * h)
    const b = braccioNelBusto(spalla, E, polso, B); T.copy(E).sub(B.petto); const dietro = T.dot(B.fronte) < -.32 ? .03 : 0
    const resta = Math.max(0, b - .004) * 8 + dietro + .035 * (1 - Math.cos(t)) + .02 * (1 - Math.cos(t - prima)) + (mano && !memo.libera ? .07 * (1 - T.copy(E).sub(polso).normalize().dot(mano)) : 0) + (memo.giu ? Math.max(0, T.copy(E).sub(spalla).dot(B.su) - .06) * 1.4 : 0) + (memo.terra ? memo.terra * Math.max(0, E.y - .13) * 1.5 : 0) /* sdraiati: il gomito sta sulla neve, non per aria */; // l'avambraccio segue la mano: il polso non si spezza
    const tetto = Math.min(meglio, memo.tetto ?? 1e9) - (k > -8 && th === prima ? .012 : 0); if (resta >= tetto) continue; const basta = (tetto - resta) / 6 + .006; let m = 0 // appena un angolo perde, si smette di contarlo: i punti sono tanti
    for (let i = 0; i < n && m < basta; i++) m = Math.max(m, .06 - lontano(Q[i], spalla, E), .06 - lontano(Q[i], E, polso))
    const v = Math.max(0, m - .006) * 6 + resta
     if (v < tetto) { meglio = v; th = t } }
  memo.costo = meglio; let d = th - prima; d = Math.atan2(Math.sin(d), Math.cos(d)); memo.th = memo.th === undefined ? th : prima + d * (1 - Math.exp(-dt * 60)); vuole.copy(U1).multiplyScalar(Math.cos(memo.th)).addScaledVector(U2, Math.sin(memo.th)); (memo.g ??= V()).copy(spalla).addScaledVector(A1, a).addScaledVector(vuole, h); return vuole
}
