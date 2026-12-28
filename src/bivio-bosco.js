// Il Bivio della Ghiandaia: non una via, una rete. Tre linee dentro lo stesso bosco che si dividono, si incrociano e si ritrovano.
// Tutto si misura su una spina di mezzo (s metri dall'ingresso, l metri a sinistra): ogni linea è uno scostamento f(s) da lì, col suo profilo di neve.
//   morbida   gobbette da pompare, nessun salto                         tecnica   curve in sponda, due dossi e un salto che si può evitare
//   nascosta  si stacca dalla morbida: nessun cartello, solo penne azzurre
// Tre campanacci, uno per zona: per suonarli tutti in una discesa bisogna cambiare linea. Il larice in fondo alla radura accende un lume per ognuno.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { fondi, metti, solido, stampa, tinto, tubo } from './oggetti.js'
import { cumulo, lanterna, telaio, traccia, tronco } from './percorsi-porte.js'
import { accendi } from './lumi.js'
import { TESORI } from './progressi.js'
import { medagliePremio } from './monete.js'

const limita = (v, a, b) => Math.min(b, Math.max(a, v)), liscio = (a, b, x) => { const t = limita((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
/** Da punti [s, valore] a una curva morbida, ferma sui punti. */
const curva = (P) => (s) => { if (s <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (s < P[i][0]) { const [a, v] = P[i - 1], [b, w] = P[i], t = (s - a) / (b - a); return v + (w - v) * t * t * (3 - 2 * t) } return P.at(-1)[1] }
const sopra = (a, b, c, d) => (s) => liscio(a, b, s) * (1 - liscio(c, d, s))

/** Le misure del bivio, tutte in metri dall'ingresso. */
export const BIVIO = {
  salto: { labbro: 200, rincorsa: 12, alto: 0.95, lato: 2.6 }, basso: -2.6, // la via piega a sinistra: la rampa sta all'interno, così chi vola largo atterra in mezzo. il salto sta su mezza via, il passaggio basso sull'altra metà
  larghi: [172, 240], radura: [262, 326], larice: 349, penne: [58, 96],
  dossi: [[84, 0.42], [102, 0.42]],
  campane: [{ ramo: 'nascosta', s: 110, l: 0, f: 523 }, { ramo: 'tecnica', s: 232, l: 0, f: 659 }, { s: 304, l: 9, f: 784 }],
  rara: { ramo: 'nascosta', s: 122, id: 'bivio:rara' },
  tratti: [[66, 118], [160, 246], [330, 420]],
}
const oscilla = sopra(158, 172, 178, 190), onda = (a, b, k) => sopra(a, a + 14, b - 14, b), S1 = onda(62, 120), S3 = onda(330, 372)
const FORMA = {
  morbida: { da: 0, a: 9999, f: curva([[22, 0], [64, -7.5], [104, -7.5], [160, 7.5], [238, 7.5], [274, 3], [322, 3], [354, 6.5], [366, 6.5], [418, -6], [420, -6], [456, 0]]), rilievo: (s) => 0.17 * Math.sin(s / 2.55) * (sopra(66, 76, 108, 118)(s) + sopra(162, 172, 232, 244)(s) + sopra(350, 356, 408, 418)(s)) },
  tecnica: { da: 0, a: 9999, f: (() => { const b = curva([[22, 0], [64, 7.5], [104, 7.5], [160, -7.5], [238, -7.5], [274, -3], [322, -3], [354, -6.5], [366, -6.5], [418, 6], [420, 6], [456, 0]]); return (s) => b(s) + 1.5 * Math.sin((s - 62) / 7.2) * S1(s) + 0.9 * Math.sin((s - 330) / 7) * S3(s) })(), rilievo: (s, d) => BIVIO.dossi.reduce((q, [c, h]) => q + (s > c - 9 && s < c + 0.8 ? h * (s < c ? ((s - c + 9) / 9) ** 1.6 : 1 - (s - c) / 0.8) * liscio(-2.6, -1.2, d) : 0), 0) }, // sul lato destro si passa rasoterra
  nascosta: { da: 58, a: 162, f: curva([[58, -7.5], [94, -21], [120, -21], [160, -7.5]]), rilievo: () => 0 },
}

/** La classe nasce dentro percorsi-segreti.js, che le passa la via normale: così nessuno dei due file aspetta l'altro. */
export function creaRete(Via) {
  return class Rete extends Via {
    constructor(dati, quota) {
      super(dati, quota); this.rete = true; const n = this.n
      this.rami = Object.entries(FORMA).map(([id, F]) => {
        const R = { id, ...F, a: Math.min(F.a, this.lunga) }, X = [], Z = [], Q = [], C = []
        for (let i = 0; i <= n; i++) { const p = this.posto(i * 2, R.f(i * 2)); X.push(p.x); Z.push(p.z); Q.push(quota(p.x, p.z)); C.push(limita((quota(p.x + p.tz * 7, p.z - p.tx * 7) - quota(p.x - p.tz * 7, p.z + p.tx * 7)) / 14, -0.3, 0.3)) }
        for (let k = 0; k < 60; k++) for (const V of [Q, C]) { let prima = V[0]; for (let i = 1; i < n; i++) { const q = V[i]; V[i] = (prima + 2 * q + V[i + 1]) / 4; prima = q } }
        const D = X.map((_, i) => { const a = Math.max(0, i - 1), b = Math.min(n, i + 1), x = X[b] - X[a], z = Z[b] - Z[a], m = Math.hypot(x, z) || 1; return [x / m, z / m] })
        const K = D.map((_, i) => { const [a, b] = D[Math.max(0, i - 3)], [d, e] = D[Math.min(n, i + 3)]; return Math.asin(limita(a * e - b * d, -1, 1)) / 12 })
        return Object.assign(R, { X, Z, Q, C, K, D })
      })
      // dove due linee si avvicinano la neve è la stessa: agli incroci si arriva alla stessa quota, senza scalini
      for (const V of ['Q', 'C']) { const nuove = this.rami.map((R) => R[V].map((q, i) => { let W = 0, H = 0; for (const O of this.rami) { if (i * 2 < O.da || i * 2 > O.a) continue; const w = 1 - liscio(1.5, 13, Math.abs(R.f(i * 2) - O.f(i * 2))); W += w; H += w * O[V][i] } return W ? H / W : q })); this.rami.forEach((R, k) => { R[V] = nuove[k] }) }
      for (const { Q } of this.rami) { for (let k = 0; k < 6; k++) { let prima = Q[0]; for (let i = 1; i < n; i++) { const q = Q[i]; Q[i] = (prima + 2 * q + Q[i + 1]) / 4; prima = q } } for (let i = 1; i <= n; i++) Q[i] = Math.min(Q[i], Q[i - 1] - 0.18) }
      this.ramo = Object.fromEntries(this.rami.map((R) => [R.id, R])); this.raggio += 30
      this.sgomberi = [[BIVIO.larice, 0.5, 4.5]] // dove c'è qualcosa in piedi fra due linee
    }
    /** Metà larghezza in più: attorno al salto, nella radura. */
    largo(id, s) { return (id === 'tecnica' ? 2.7 * sopra(BIVIO.larghi[0], BIVIO.larghi[0] + 14, BIVIO.larghi[1] - 12, BIVIO.larghi[1])(s) : 0) + 7.5 * sopra(BIVIO.radura[0], BIVIO.radura[0] + 18, BIVIO.radura[1] - 16, BIVIO.radura[1])(s) }
    attivi(s) { return this.rami.filter((R) => s >= R.da && s <= R.a) }
    /** Quanto sei fuori dalla neve buona: 0 dentro una linea qualsiasi, poi i metri dal suo bordo. */
    scarto(s, l) { let d = 1e9; for (const R of this.rami) if (s >= R.da && s <= R.a) d = Math.min(d, Math.max(0, Math.abs(l - R.f(s)) - this.largo(R.id, s))); return d }
    pulito(s, l) { return this.sgomberi.some(([a, b, r]) => Math.hypot(s - a, l - b) < r) }
    profilo(R, s, d) {
      const u = limita(s / 2, 0, this.n), i = Math.min(this.n - 1, u | 0), t = u - i, m = (V) => V[i] + (V[i + 1] - V[i]) * t
      let q = m(R.Q) + (R.id === 'tecnica' ? 0.45 - 0.37 * sopra(160, 178, 226, 246)(s) : 0.45) * m(R.C) * limita(d, -9, 9) + limita(m(R.K) * d * (R.id === 'tecnica' ? 6 : 3.5), -0.8, 0.8) + R.rilievo(s, d)
      if (R.id === 'tecnica') { const J = BIVIO.salto, x = s - J.labbro; if (x > -J.rincorsa && x < 1.1) q += J.alto * (x < 0 ? (1 + x / J.rincorsa) ** 2 : 1 - x / 1.1) * liscio(-0.9, 1.3, d) }
      return q
    }
    fondo(s, l) {
      let W = 0, H = 0
      for (const R of this.rami) { if (s < R.da || s > R.a) continue
        const d = l - R.f(s), a = Math.max(0.6, Math.abs(d) - 0.6 * this.largo(R.id, s)), w = (R.id === 'nascosta' ? liscio(R.da, R.da + 10, s) * (1 - liscio(R.a - 10, R.a, s)) : 1) / a ** 4
        if (w > 0) { W += w; H += w * this.profilo(R, s, d) } }
      return H / W
    }
    /** Un punto su una linea: d metri a sinistra della linea stessa, con la direzione della linea. */
    su(id, s, d = 0) { const R = this.ramo[id], p = this.posto(s, R.f(s) + d), a = this.posto(s - 1, R.f(s - 1)), b = this.posto(s + 1, R.f(s + 1)), m = Math.hypot(b.x - a.x, b.z - a.z) || 1; return { x: p.x, z: p.z, tx: (b.x - a.x) / m, tz: (b.z - a.z) / m } }

    /** Con gli sci piatti segui la linea su cui sei; se curvi, quella verso cui vai. Di suo è la morbida: le altre si scelgono. */
    guida(x, z, rotta, e, v) {
      const q = this.posto(e.s), fx = Math.sin(rotta), fz = -Math.cos(rotta), dritto = fx * q.tx + fz * q.tz; if (dritto < 0.1) return null
      const lato = fx * q.tz - fz * q.tx, avanti = 6 + v * 0.2, l = e.l + limita(lato / dritto, -1, 1) * avanti
      let scelto = null, D = 1e9
      for (const R of this.attivi(e.s + 2)) { const d = Math.max(0, Math.abs(l - R.f(Math.min(R.a, e.s + avanti))) - 0.5 * this.largo(R.id, e.s)) - (R.id === this.scelta ? 3 : 0) - (R.id === 'morbida' ? 0.4 : 0); if (d < D) { D = d; scelto = R } }
      if (!scelto) return null; this.scelta = scelto.id
      const s = Math.min(this.lunga + 6, e.s + 5 + v * 0.5), d = e.l - scelto.f(e.s); let tieni = limita(d * 0.3, -1, 1)
      if (scelto.id === 'tecnica') { const k = sopra(BIVIO.larghi[0], BIVIO.larghi[0] + 12, BIVIO.salto.labbro + 12, BIVIO.larghi[1])(s); tieni += ((l - scelto.f(Math.min(scelto.a, e.s + avanti)) > 0.6 ? BIVIO.salto.lato : BIVIO.basso) - tieni) * k } // sul salto o di fianco: scegli tu entrando, di suo il passaggio basso
      const larga = this.largo('morbida', s); if (larga > 1) tieni = limita(d * 0.85, -larga, larga) // nella radura vai dove vuoi
      const a = this.posto(s, scelto.f(s) + tieni); return Math.atan2(a.x - x, z - a.z)
    }
  }
}

/** I tronchi che reggono un campanaccio: due ai lati della linea; nella radura uno solo, dalla parte del bosco, così in mezzo non c'è niente. */
export const pali = (c) => (c.ramo ? [-1, 1] : [1]), largoPalo = (c) => (c.ramo === 'tecnica' ? 7.4 : 4.6)
/** Le monete: [s, l, alto]. Un arco invita allo stacco, uno premia la curva in sponda, le file stanno nel fondo delle gobbette. */
export function monete(V) {
  const M = [], su = (id, s, d, alto) => M.push([s, V.ramo[id].f(s) + d, alto]), J = BIVIO.salto
  for (let s = 72; s <= 104; s += 8) su('morbida', s, 0, 0.9)
  for (let s = 176; s <= 228; s += 8) if (s < 200 || s > 206) su('morbida', s, 0, 0.9)
  for (let k = 0; k < 5; k++) su('tecnica', 66 + k * 3.4, -0.9, 0.9) // il fuori della prima sponda
  for (const [ds, alto] of [[-9, 0.9], [-5, 0.9], [2.5, 2.7], [5, 2.95], [7.5, 2.9]]) su('tecnica', J.labbro + ds, J.lato, alto) // il primo invita al labbro, l'arco si prende solo in volo
  for (let k = 0; k < 4; k++) su('tecnica', J.labbro - 6 + k * 5, BIVIO.basso, 0.9) // chi passa sotto non resta a mani vuote
  for (let k = 0; k < 4; k++) su('nascosta', 96 + k * 5, 0, 0.9)
  for (let s = 360; s <= 408; s += 8) { su('morbida', s, 0, 0.9); if (Math.abs(s - 390) > 12) su('tecnica', s, s < 380 ? 1.4 : 0, 0.9) }
  return M
}

const penna = (x, y, z, giro, k) => mergeGeometries([ // la remigante azzurra barrata della ghiandaia, piantata nella neve
  ...[0, 1, 2, 3, 4].map((i) => tinto(metti(new THREE.BoxGeometry(0.075 - i * 0.008, 0.052, 0.008), [0, 0.1 + i * 0.055, 0]), i % 2 ? '#17233c' : '#3f9be6')), tinto(metti(new THREE.BoxGeometry(0.034, 0.05, 0.008), [0, 0.375, 0]), '#f3f6fa'), tubo([0, -0.08, 0], [0, 0.38, 0], 0.006, '#e9e2d2', 5)].map((g) => g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.22, giro, 0.3)), new THREE.Vector3(k, k, k)))))

export function creaBivio(K) {
  const { V, G, altezza } = K, T = { solidi: [], teli: [] }, dove = (s, l) => { const p = V.posto(s, l); return [p.x, altezza(p.x, p.z), p.z, p] }
  V.monete.push(...monete(V))
  // le tracce: una per linea; la nascosta ne ha una sola, sottile
  for (const [id, da, a, k] of [['morbida', 0, V.lunga, 1], ['tecnica', 44, V.lunga - 14, 1]]) traccia({ V: { posto: (s, l) => V.su(id, s + da, l), P: V.P, lunga: a - da, tipo: 'bosco', ostacoli: [], nascosta: !da && false }, G, altezza })
  { const [a, b] = BIVIO.penne; for (let s = a, i = 0; s <= b; s += 4.2, i++) { const p = V.su('nascosta', s, i % 2 ? 0.9 : 0.35), y = altezza(p.x, p.z); T.solidi.push(penna(p.x, y, p.z, i * 1.9, 1.5)) }
    for (let s = a - 2; s < 158; s += 1.1) { const p = V.su('nascosta', s), q = V.su('nascosta', s + 0.8); T.solidi.push(tubo([p.x, altezza(p.x, p.z) + 0.012, p.z], [q.x, altezza(q.x, q.z) + 0.012, q.z], 0.035, '#b9cbe6', 5)) } }
  // il labbro del salto si legge da lontano: due rami di pino, e una corda bassa che divide la rampa dal passaggio
  { const J = BIVIO.salto; for (const d of [J.lato + 1.9, 0.1]) { const p = V.su('tecnica', J.labbro - 0.5, d), y = altezza(p.x, p.z); T.solidi.push(tubo([p.x, y - 0.3, p.z], [p.x, y + 0.75, p.z], 0.022, '#d8b878', 8), tubo([p.x, y + 0.6, p.z], [p.x, y + 0.78, p.z], 0.04, V.colore, 10)) } }

  // i campanacci, appesi a un arco di tronchi: si passa sotto e suonano. Quello della radura sta di lato, bisogna andarci
  const campane = BIVIO.campane.map((c, i) => {
    const l = (c.ramo ? V.ramo[c.ramo].f(c.s) : 0) + c.l, p = c.ramo ? V.su(c.ramo, c.s, c.l) : V.posto(c.s, l), w = largoPalo(c), y = altezza(p.x, p.z), lati = pali(c).map((q) => { const x = p.x + p.tz * w * q, z = p.z - p.tx * w * q; return [x, altezza(x, z), z] }), cima = Math.max(y + 3.7, ...lati.map((q) => q[1] + 3.2)), braccio = lati[1] ? [lati[1][0], cima, lati[1][2]] : [p.x - p.tz * 0.6, cima + 0.12, p.z + p.tx * 0.6]
    for (const [k, [x, b, z]] of lati.entries()) { T.solidi.push(tronco([x, b - 0.5, z], [x, cima + 0.25, z], 0.15, i * 3 + k), cumulo(0.45, [x, b, z], 0.5, k + i)); V.ostacoli.push([x, z, 0.75]) }
    T.solidi.push(tronco([lati[0][0], cima, lati[0][2]], braccio, 0.11, i + 40, true, 9))
    const o = new THREE.Group(); o.position.set(p.x, cima - 0.1, p.z); o.rotation.y = Math.atan2(p.tx, p.tz)
    const bronzo = new THREE.LatheGeometry([[0.001, 0], [0.13, -0.01], [0.17, -0.07], [0.19, -0.24], [0.24, -0.42], [0.255, -0.45], [0.235, -0.45], [0.17, -0.24], [0.001, -0.06]].map(([a, b]) => new THREE.Vector2(a, b)), 20).scale(1.2, 1.2, 0.95).translate(0, -0.42, 0).toNonIndexed()
    const m = fondi([tinto(bronzo, '#b98a3a'), tubo([0, 0.05, 0], [0, -0.44, 0], 0.03, '#5a3218', 8), tubo([0, -0.6, 0], [0, -0.98, 0], 0.018, '#2a2f3a', 6), tinto(metti(new THREE.SphereGeometry(0.055, 10, 8), [0, -1, 0]), '#2a2f3a')]); m.matrixAutoUpdate = true; o.add(m); G.add(o)
    return { ...c, l, m, colpo: -9, presa: false }
  })

  // il larice della radura, vecchio e senza aghi, con tre lanterne spente
  const lumi = []; { const [x, y, z, p] = dove(BIVIO.larice, 0.5), S = { solidi: [], teli: [] }; V.ostacoli.push([x, z, 1.15]); T.solidi.push(cumulo(1.3, [x, y, z], 0.35, 5))
    T.solidi.push(tronco([x, y - 0.6, z], [x + 0.15, y + 3.4, z], 0.42, 3, false, 14), tronco([x + 0.15, y + 3.3, z], [x - 0.1, y + 7.6, z + 0.2], 0.27, 4, false, 11), tronco([x - 0.1, y + 7.5, z + 0.2], [x + 0.2, y + 10.6, z], 0.12, 5, false, 8))
    for (const [i, [lato, su, lungo]] of [[-1, 3.1, 1.9], [1, 3.9, 1.8], [-1, 4.8, 1.35]].entries()) {
      const a = [x + p.tz * lato * 0.2, y + su, z - p.tx * lato * 0.2], b = [x + p.tz * lato * lungo - p.tx * 0.4, y + su + 0.45, z - p.tx * lato * lungo - p.tz * 0.4]; T.solidi.push(tronco(a, b, 0.09, i + 60, true, 8), tubo([b[0], b[1], b[2]], [b[0], b[1] - 0.45, b[2]], 0.013, '#1c1f26', 5))
      const L = { solidi: [], teli: [] }; lanterna(L, [b[0], b[1] - 0.95, b[2]], '#ffd27a', 1.5); S.solidi.push(...L.solidi); const g = new THREE.Group(); g.visible = false; g.add(new THREE.Mesh(mergeGeometries(L.teli), stampa())); accendi(g, L.lumi); G.add(g); lumi.push(g) }
    for (const [i, [a, h, r]] of [[0.6, 5.6, 1.7], [2.2, 6.3, 1.5], [3.9, 6.9, 1.3], [5.3, 7.7, 1.1], [1.3, 8.5, 0.9], [4.5, 9.1, 0.7]].entries()) T.solidi.push(tronco([x, y + h, z], [x + Math.cos(a) * r, y + h + 0.35, z + Math.sin(a) * r], 0.06, i + 70, true, 6))
    T.solidi.push(...S.solidi) }

  // la moneta rara: una sola volta nella vita del salvataggio
  const R = BIVIO.rara, pr = V.su(R.ramo, R.s, -1.2), rara = medagliePremio(1, 1); rara.frustumCulled = false; { const o = new THREE.Object3D(); rara.userData.gira = (t) => { o.position.set(pr.x, altezza(pr.x, pr.z) + 1.05 + 0.08 * Math.sin(t * 2), pr.z); o.rotation.y = t * 1.6; o.scale.setScalar(1.7); o.updateMatrix(); rara.setMatrixAt(0, o.matrix); rara.instanceMatrix.needsUpdate = true }; rara.userData.gira(0); G.add(rara) }
  G.add(fondi(T.solidi, solido()))

  const suonate = () => campane.filter((c) => c.presa).length
  return Object.assign(cervello(V, campane, { x: pr.x, z: pr.z, id: R.id }), {
    anima(t) {
      rara.visible = !TESORI.preso(R.id); if (rara.visible) rara.userData.gira(t)
      for (const c of campane) { if (c.nuova) { c.nuova = false; c.colpo = t } const q = t - c.colpo; c.m.rotation.x = q < 6 ? 0.55 * Math.sin(q * 7) * Math.exp(-q * 0.8) : 0.03 * Math.sin(t * 1.1 + c.f) }
      const n = suonate(); lumi.forEach((g, i) => { g.visible = i < n })
    },
  })
}

/** Le regole, senza disegno: le usano il gioco e le prove. */
export function cervello(V, campane = BIVIO.campane.map((c) => ({ ...c, l: (c.ramo ? V.ramo[c.ramo].f(c.s) : 0) + c.l })), rara = { ...V.su(BIVIO.rara.ramo, BIVIO.rara.s, -1.2), id: BIVIO.rara.id }) {
  let filate = 0, sporco = false, tratto = 0, prima = 0
  const quante = () => campane.filter((c) => c.presa).length
  return {
    inizio(A) { for (const c of campane) c.presa = false; filate = 0; tratto = 0; sporco = false; prima = A?.s ?? 0; V.scelta = 'morbida' },
    passo(dt, d, A, qui) {
      const out = []; if (!qui) return out
      for (const c of campane) if (!c.presa && !d.caduta && prima <= c.s && qui.s >= c.s && Math.abs(qui.l - c.l) < (c.ramo ? 4.6 + V.largo(c.ramo, c.s) * 0.6 : 4.6)) { c.presa = c.nuova = true; out.push({ tipo: 'nota', f: c.f }); if (quante() === campane.length) out.push({ tipo: 'balena' }) }
      if (!d.caduta && Math.hypot(d.x - rara.x, d.z - rara.z) < 1.9 && TESORI.prendi(rara.id)) out.push({ tipo: 'volpe' })
      // la discesa fluida: un tratto intero senza cadere, senza frenare e senza piantarsi vale, su qualunque linea e senza saltare
      const t = BIVIO.tratti[tratto]; if (t && qui.s >= t[0]) { if (d.caduta || d.v < 4.5 || Math.abs(d.derapata ?? 0) + (d.spazza ?? 0) > 0.3 || qui.a > V.P.mezza + 1.5) sporco = true; if (qui.s >= t[1]) { if (!sporco) { filate++; out.push({ tipo: 'spirito', n: filate * 2 }) } tratto++; sporco = false } }
      prima = qui.s; return out
    },
    gioco: () => [quante(), campane.length], fila: () => filate,
    scritta: () => (quante() ? `Campanacci ${quante()}/${campane.length}` : null),
  }
}
