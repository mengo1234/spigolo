// node prove/stazione-saxner.mjs — Saxner a valle, senza server o browser: tubi collegati, cartelli appoggiati e leggibili, nessuna faccia doppia, costo.
import assert from 'node:assert/strict'
import * as THREE from 'three'

globalThis.Worker = class { postMessage() {} }
const penna = new Proxy({ measureText: () => ({ width: 200 }), createLinearGradient: () => ({ addColorStop() {} }) }, { get: (o, k) => o[k] ?? (() => {}) })
globalThis.document = { fonts: { load: () => new Promise(() => {}) }, createElement: () => ({ getContext: () => penna, style: {} }) }

// La neve vera attorno alla stazione, rispetto alla base: x da −14 a 16, z da −16 a 30, ogni 2 metri (campionata dal rilievo del gioco).
const NEVE = [
  [2.85, 1.34, 0.39, 0.02, -0.05, -0.04, -0.05, -0.06, -0.07, -0.09, -0.14, -0.19, -0.25, -0.37, -0.57, -0.89],
  [2.48, 1.18, 0.34, 0.04, -0.04, -0.03, -0.01, -0.02, -0.02, -0.04, -0.07, -0.12, -0.2, -0.32, -0.55, -0.91],
  [1.93, 0.83, 0.19, -0.02, -0.05, -0.02, 0, 0, 0, 0, -0.02, -0.06, -0.14, -0.26, -0.49, -0.87],
  [1.27, 0.41, 0.01, -0.05, -0.02, 0, 0.01, 0.01, 0, 0.01, 0.01, -0.01, -0.08, -0.2, -0.42, -0.77],
  [0.85, 0.23, 0, -0.01, 0, 0, 0, 0, 0, 0, 0.02, 0.02, -0.03, -0.13, -0.33, -0.68],
  [0.64, 0.16, 0.02, -0.01, -0.01, 0, 0, 0, 0, 0, 0.01, 0.03, 0.03, -0.06, -0.26, -0.62],
  [0.43, 0.03, -0.07, -0.04, -0.01, 0, 0, 0, 0, 0, 0, 0.02, 0.05, 0, -0.19, -0.54],
  [0.24, -0.06, -0.1, -0.03, 0, 0, 0, 0, 0, 0, 0, 0, 0.03, 0.02, -0.12, -0.47],
  [0.16, -0.02, -0.03, -0.01, 0, 0, 0, 0, 0, 0, 0, 0, 0.02, 0.03, -0.1, -0.48],
  [0.17, 0.02, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.03, 0.05, 0.01, -0.18, -0.57],
  [0.18, -0.01, -0.03, 0, 0, 0, 0, 0, 0, 0, 0.01, 0.04, 0.04, -0.05, -0.27, -0.71],
  [0.2, 0.01, -0.02, -0.01, 0, 0, 0, 0, 0, 0.01, 0.02, 0, -0.01, -0.09, -0.37, -0.91],
  [0.24, 0.07, 0, -0.01, -0.01, 0, 0, 0, 0.01, 0.01, 0, 0, -0.03, -0.19, -0.59, -1.25],
  [0.25, 0.11, 0.03, 0, 0, 0, 0.01, 0.01, 0.01, 0, 0.01, 0.01, -0.12, -0.46, -1.01, -1.74],
  [0.22, 0.13, 0.07, 0.03, 0.01, 0.01, 0.01, 0, 0, 0.02, 0.01, -0.12, -0.42, -0.93, -1.58, -2.35],
  [0.23, 0.17, 0.12, 0.08, 0.05, 0.04, 0.02, 0.02, 0.03, 0.01, -0.14, -0.47, -0.94, -1.52, -2.21, -3.01],
  [0.29, 0.23, 0.19, 0.15, 0.11, 0.07, 0.07, 0.07, 0.01, -0.16, -0.48, -0.95, -1.54, -2.2, -2.93, -3.77],
  [0.35, 0.31, 0.28, 0.24, 0.18, 0.15, 0.14, 0.07, -0.15, -0.47, -0.9, -1.5, -2.24, -3.05, -3.85, -4.6],
  [0.4, 0.39, 0.36, 0.29, 0.24, 0.2, 0.12, -0.1, -0.44, -0.83, -1.44, -2.21, -3.11, -4.03, -4.81, -5.42],
  [0.43, 0.43, 0.4, 0.34, 0.26, 0.14, -0.06, -0.37, -0.77, -1.45, -2.2, -3.09, -4.04, -4.9, -5.57, -6.13],
  [0.4, 0.42, 0.41, 0.34, 0.19, 0, -0.23, -0.58, -1.37, -2.16, -3.04, -3.98, -4.83, -5.54, -6.14, -6.69],
  [0.38, 0.4, 0.36, 0.25, 0.08, -0.06, -0.31, -1.11, -1.95, -2.86, -3.77, -4.63, -5.39, -6.04, -6.61, -7.15],
  [0.37, 0.33, 0.24, 0.13, 0.12, -0.17, -0.9, -1.65, -2.53, -3.44, -4.29, -5.09, -5.83, -6.46, -7.02, -7.52],
  [0.32, 0.2, 0.15, 0.24, -0.22, -0.86, -1.53, -2.28, -3.08, -3.91, -4.73, -5.49, -6.2, -6.82, -7.33, -7.82]
]
// node prove/stazione-saxner.mjs rinneralm: le stesse prove sull'altra stazione, su un pendio inventato (il suo rilievo qui non c'è).
const RIN = process.argv[2] === 'rinneralm', IMP = RIN ? { nome: 'Rinneralm', posti: 6, quote: [1802, 2020] } : { nome: 'Saxner', posti: 6, quote: [1802, 2143] }
const suolo = RIN ? (x, z) => 0.012 * x - 0.03 * Math.max(0, z - 12) : (a, b) => { const u = Math.min(14.999, Math.max(0, (a + 14) / 2)), v = Math.min(22.999, Math.max(0, (b + 16) / 2)), i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j; return (NEVE[j][i] * (1 - f) + NEVE[j][i + 1] * f) * (1 - g) + (NEVE[j + 1][i] * (1 - f) + NEVE[j + 1][i + 1] * f) * g }
// Com'era prima di questo lavoro (commit 2c4c3504), stesso suolo: [triangoli, chiamate].
const PRIMA = RIN ? { media: [204514, 29], ultra: [214980, 29] } : { media: [187980, 33], ultra: [198446, 33] }, TETTO = RIN ? { media: 230000, ultra: 253000 } : { media: 236000, ultra: 271000 }

const { metti } = await import('../src/qualita.js'), { Tubi } = await import('../src/tubi-stazione.js'), { zone } = await import('../src/cartelli-stazione.js'), { stazione } = await import('../src/stazioni.js')
const V = (...p) => new THREE.Vector3(...p), chiave = (p, i) => { let s = ''; for (let k = 0; k < 3; k++) s += Math.round((p[i + k] + p[i + 3 + k] + p[i + 6 + k]) * 3000) + ','; return s }

// Chi ha fatto che cosa: ogni pezzo della tubisteria sa a quale tubo appartiene, ogni pezzo nuovo passa da stazione-saxner.js.
const propri = new Map(), nuovi = new Set(); let corrente = null
{ const tubo = Tubi.prototype.tubo, m0 = Tubi.prototype.metti
  Tubi.prototype.tubo = function (nome, ...r) { const p = corrente; corrente = nome; const q = tubo.call(this, nome, ...r); corrente = p; return q }
  Tubi.prototype.metti = function (g, ...r) {
    if (!this.C.spiato) { const add = this.C.add; this.C.spiato = true; this.C.add = (pezzi, ...q) => { if (/src\/(stazione-saxner|tubi-stazione|cartelli-stazione)/.test(new Error().stack)) for (const [geo, x = 0, y = 0, z = 0, a = 0, b = 0, c = 0] of pezzi) for (const k of triangoli(geo, new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(a, b, c)), V(1, 1, 1)))) nuovi.add(k); return add(pezzi, ...q) } }
    m0.call(this, g, ...r); if (corrente) { if (!propri.has(corrente)) propri.set(corrente, new Set()); for (const k of triangoli(g)) propri.get(corrente).add(k) } return g } }
function triangoli(g, M = null) { const q = (g.index ? g.toNonIndexed() : g.clone()); if (M) q.applyMatrix4(M); const p = q.attributes.position.array, R = []; for (let i = 0; i < p.length; i += 9) R.push(chiave(p, i)); return R }

const guasti = [], male = (...a) => guasti.push(a.join(' ')), punto = V(), T3 = new THREE.Triangle()
for (const livello of ['media', 'ultra']) {
  metti(livello); propri.clear(); nuovi.clear()
  const S = stazione(IMP, 'valle', { suolo, manto: true }); S.updateMatrixWorld()
  const maglie = []; let tri = 0, chiamate = 0
  S.traverse((o) => { if (!o.isMesh || !o.material) return; const g = o.geometry, n = (g.index?.count ?? g.attributes.position.count) / 3; tri += n; chiamate += Array.isArray(o.material) ? g.groups.length : 1; for (const [k, a] of Object.entries(g.attributes)) if (!a.array.every(Number.isFinite)) male(livello, 'attributo non finito', k); if (o.material.colorWrite !== false && g.attributes.normal) maglie.push(o) })
  // tutti i triangoli che si vedono, in una griglia
  const P = [], K = [], C = [], griglia = new Map(), L = 0.5, cella = (x, y, z) => Math.floor(x / L) + ',' + Math.floor(y / L) + ',' + Math.floor(z / L)
  for (const o of maglie) { if (o.name === 'giranti' || !(o.geometry.attributes.mat || o.name === 'Cartelli')) continue; const g = o.geometry, q = g.index ? g.toNonIndexed() : g, p = q.attributes.position.array, c = q.attributes.color?.array
    for (let i = 0; i < p.length; i += 9) { const t = P.length; P.push(p.subarray(i, i + 9)); K.push(chiave(p, i)); C.push(c ? [0, 1, 2].map((k) => Math.round(c[i + k] * 300)).join() : 'stampa'); const a = [0, 1, 2].map((k) => Math.floor(Math.min(p[i + k], p[i + 3 + k], p[i + 6 + k]) / L)), b = [0, 1, 2].map((k) => Math.floor(Math.max(p[i + k], p[i + 3 + k], p[i + 6 + k]) / L)); for (let x = a[0]; x <= b[0]; x++) for (let y = a[1]; y <= b[1]; y++) for (let z = a[2]; z <= b[2]; z++) { const k = x + ',' + y + ',' + z; griglia.has(k) ? griglia.get(k).push(t) : griglia.set(k, [t]) } } }
  /** La cosa più vicina a un punto, saltando i pezzi del tubo stesso. */
  const vicino = (q, salta, fino = 0.3) => { let d = fino; const visti = new Set(); for (const x of [-fino, 0, fino]) for (const y of [-fino, 0, fino]) for (const z of [-fino, 0, fino]) visti.add(cella(q.x + x, q.y + y, q.z + z)); for (const k of visti) for (const t of griglia.get(k) ?? []) { if (salta?.has(K[t])) continue; const p = P[t]; T3.a.fromArray(p, 0); T3.b.fromArray(p, 3); T3.c.fromArray(p, 6); d = Math.min(d, T3.closestPointToPoint(q, punto).distanceTo(q)) } return d }

  // 1. i tubi: ogni capo entra, muore o è tenuto da qualcosa
  const tubi = S.userData.tubi, nomi = new Set(tubi.map((t) => t.nome)); assert.equal(nomi.size, tubi.length, 'nomi doppi')
  for (const t of tubi) {
    t.capi.forEach((c, i) => { const q = V(...t.punti.at(i ? -1 : 0)), s = suolo(q.x, q.z); if (c === 'terra') { if (q.y > s + 0.31) male(livello, t.nome, 'non arriva a terra:', q.y - s) } else if (c === 'tappo') { if (!t.regge) male(livello, t.nome, 'tappo senza sostegno') } else { const d = vicino(q, propri.get(t.nome), Math.max(0.12, t.r * 1.2)); if (d > t.r * 1.05 + 0.012) male(livello, t.nome, 'capo', i, c, 'staccato', d.toFixed(3)) } })
    if (t.capi.includes('tappo')) { let d = 9; for (let i = 1; i < t.punti.length; i++) for (let k = 0; k <= 40; k++) d = Math.min(d, vicino(V(...t.punti[i - 1]).lerp(V(...t.punti[i]), k / 40), propri.get(t.nome), t.r + 0.05)); if (d > t.r + 0.015) male(livello, t.nome, 'non tocca niente', d) }
    for (let i = 1; i + 1 < t.punti.length; i++) { const a = V(...t.punti[i]).sub(V(...t.punti[i - 1])).normalize(), b = V(...t.punti[i + 1]).sub(V(...t.punti[i])).normalize(), g = Math.acos(Math.min(1, a.dot(b))) * 57.3; if (g > (t.spicchi ? 23 : 24)) male(livello, t.nome, 'curva a scatti', g.toFixed(0)) }
  }

  // 2. i cartelli: appoggio, retro, quota, stampa diritta
  const cartelli = S.userData.cartelli, raggio = new THREE.Raycaster(), corpi = maglie.filter((o) => o.geometry.attributes.mat), solidi = corpi.map((o) => { const m = new THREE.Mesh(o.geometry, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); return m })
  for (const q of cartelli) {
    const n = V(Math.sin(q.giro), 0, Math.cos(q.giro)), destra = V(Math.cos(q.giro), 0, -Math.sin(q.giro)), c = V(...q.centro), s = suolo(c.x, c.z)
    if (q.pali) { if (q.pali.length < 1) male(q.nome, 'senza pali'); for (const [x, y, z, r] of q.pali) { const quota = y || c.y, v = V(x, quota, z); if (vicino(v, null, r + 0.05) > r + 0.01) male(livello, q.nome, 'il palo non c’è'); const dietro = -v.sub(c).dot(n) - r; if (dietro < 0 || dietro > 0.08) male(livello, q.nome, 'lontano dal palo', dietro) } if (c.y - q.h / 2 - s < 1.2) male(livello, q.nome, 'troppo basso', c.y - q.h / 2 - s) } else if (q.ganci) { for (const g of q.ganci) { if (vicino(V(...g), null, 0.05) > 0.006) male(livello, q.nome, 'gancio che non c’è'); const v = V(g[0], c.y + q.h / 2 - 0.03, g[2]); if (vicino(v, null, 0.05) > 0.006) male(livello, q.nome, 'gancio che non arriva') } if (c.y - q.h / 2 - s < 2.3) male(livello, q.nome, 'ci si batte la testa') } else {
      raggio.set(c.clone().addScaledVector(n, -q.dietro + 0.0005), n.clone().negate()); raggio.near = 0; raggio.far = 0.03; if (!raggio.intersectObjects(solidi, false).length) male(livello, q.nome, 'niente dietro', q.centro.map((v) => v.toFixed(2)))
    }
    if (q.pali) { // guardato da dietro, accanto al palo, c'è una lamiera e non il rovescio della stampa
      raggio.set(c.clone().addScaledVector(n, -0.5).addScaledVector(destra, q.w * 0.36).add(V(0, q.h * 0.07, 0)), n); raggio.far = 0.6; const h = raggio.intersectObjects(solidi, false)[0]; if (!h) male(livello, q.nome, 'senza retro') }
  }
  const F = maglie.find((o) => o.name === 'Cartelli'), p = F.geometry.attributes.position, uv = F.geometry.attributes.uv, N = F.geometry.attributes.normal, { LARGA, ALTA, ZONE } = zone(), A = V(), B = V(), D = V()
  for (let i = 0; i < p.count; i += 3) {
    A.fromBufferAttribute(p, i); B.fromBufferAttribute(p, i + 1).sub(A); D.fromBufferAttribute(p, i + 2).sub(A); const n = V().fromBufferAttribute(N, i), destra = V(0, 1, 0).cross(n), a = [B.dot(destra), B.y], b = [D.dot(destra), D.y], u = [1, 2].map((k) => uv.getX(i + k) - uv.getX(i)), v = [1, 2].map((k) => uv.getY(i + k) - uv.getY(i)), det = a[0] * b[1] - a[1] * b[0]
    if (Math.abs(det) < 1e-9) continue; const ux = (u[0] * b[1] - u[1] * a[1]) / det, uy = (a[0] * u[1] - b[0] * u[0]) / det, vy = (a[0] * v[1] - b[0] * v[0]) / det
    if (det < 0 || ux <= 0 || vy <= 0 || Math.abs(uy) > 1e-3) male(livello, 'stampa specchiata o storta al triangolo', i / 3)
    const c = [0, 1, 2].map((k) => [uv.getX(i + k) * LARGA, (1 - uv.getY(i + k)) * ALTA]); if (!Object.values(ZONE).some(([x, y, w, h]) => c.every(([s, t]) => s >= x && s <= x + w && t >= y && t <= y + h))) male(livello, 'stampa fuori dalla sua zona')
  }
  const Z = Object.entries(ZONE); for (const [i, [n, a]] of Z.entries()) { if (a[0] + a[2] > LARGA || a[1] + a[3] > ALTA) male('zona fuori tela', n); for (const [m, b] of Z.slice(i + 1)) if (a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3]) male('zone sovrapposte', n, m) }

  // 3. due facce di colore diverso, girate dalla stessa parte, nello stesso posto: sfarfallano. Si guarda ogni pezzo nuovo contro tutto il resto.
  const piani = new Map(), nt = V(), e1 = V(), e2 = V(); let doppie = 0, guardati = 0
  const dati = P.map((q, t) => { e1.set(q[3] - q[0], q[4] - q[1], q[5] - q[2]); e2.set(q[6] - q[0], q[7] - q[1], q[8] - q[2]); nt.crossVectors(e1, e2); const a = nt.length(); if (a < 2e-6) return null; nt.divideScalar(a); const n = nt.toArray(), d = nt.x * q[0] + nt.y * q[1] + nt.z * q[2], k = n.map((v) => Math.round(v * 50)).join(), f = Math.round(d / 0.0004); for (const w of [f - 1, f, f + 1]) { const c = k + '|' + w; piani.has(c) ? piani.get(c).push(t) : piani.set(c, [t]) } return { n, d, k: k + '|' + f } })
  const sovrapposti = (a, b, n) => { const i = Math.abs(n[0]) > 0.6 ? 1 : 0, j = Math.abs(n[2]) > 0.6 ? 1 : 2, Q = [a, b].map((q) => [0, 3, 6].map((k) => [q[k + i], q[k + j]])); for (const T of Q) for (let k = 0; k < 3; k++) { const u = T[k], v = T[(k + 1) % 3], x = v[1] - u[1], y = u[0] - v[0], l = Math.hypot(x, y) || 1, r = Q.map((M) => M.map(([s, t]) => (s * x + t * y) / l)); if (Math.max(...r[0]) - 0.0015 <= Math.min(...r[1]) || Math.max(...r[1]) - 0.0015 <= Math.min(...r[0])) return false } return true }
  const visti = new Set(), dove = []
  for (let t = 0; t < P.length; t++) { if (!dati[t] || !(nuovi.has(K[t]) || C[t] === 'stampa')) continue; guardati++
    for (const u of piani.get(dati[t].k) ?? []) { if (u === t || C[u] === C[t] || !dati[u] || visti.has(u * 1e6 + t)) continue; visti.add(t * 1e6 + u); const a = dati[t], b = dati[u]; if (a.n[0] * b.n[0] + a.n[1] * b.n[1] + a.n[2] * b.n[2] < 0.9998 || Math.abs(b.n[0] * P[t][0] + b.n[1] * P[t][1] + b.n[2] * P[t][2] - b.d) > 0.0003 || !sovrapposti(P[t], P[u], a.n)) continue; doppie++; const chi = [...P[t].slice(0, 3)].map((v) => v.toFixed(1)).join('/') + ' ' + C[t] + ' contro ' + C[u] + ' verso ' + a.n.map((v) => v.toFixed(0)); if (dove.length < 12 && !dove.includes(chi)) dove.push(chi) } }
  if (doppie) male(livello, doppie, 'facce coincidenti:', dove.join(' · '))
  assert(guardati > 5000, 'i pezzi nuovi non sono stati riconosciuti')

  // 4. ci si urta dove si vede, e fra le corsie si passa
  const muri = S.userData.muri, dentro = (x, z) => muri.some((m) => m.chiuso && Math.min(...m.p.map((q) => q[0])) <= x && Math.max(...m.p.map((q) => q[0])) >= x && Math.min(...m.p.map((q) => q[1])) <= z && Math.max(...m.p.map((q) => q[1])) >= z)
  for (const t of tubi.filter((t) => t.regge === 'plinto')) if (!dentro(t.punti[0][0], t.punti[0][2])) male(livello, t.nome, 'si attraversa')
  const X = muri.filter((m) => !m.chiuso && m.p.length === 2 && m.p[0][0] === m.p[1][0] && m.p[0][1] === 11.4).map((m) => m.p[0][0]).sort((a, b) => a - b); if (X.length !== 3) male(livello, 'corsie senza collisione', X.length); for (let i = 1; i < X.length; i++) if (X[i] - X[i - 1] - 0.76 < 1.2) male(livello, 'corsia stretta')

  // 5. chi arriva vede l'imbarco, e dalla fila si legge il cartello: niente davanti, e fuori dal giro delle seggiole
  const libero = (a, b, salvo) => { const v = b.clone().sub(a), l = v.length(); raggio.set(a, v.divideScalar(l)); raggio.near = 0.05; raggio.far = l - 0.12; return !raggio.intersectObjects(solidi, false).length }
  const trova = (nome) => cartelli.find((q) => q.nome === nome), im = trova('imbarco'), te = trova('tessera'), vi = trova('vieta'); if (!im || !te || !vi) male(livello, 'manca un cartello su palo'); else {
    let visto = 0, tanti = 0; for (const x of [-3.6, -1.5]) for (const z of [11, 13, 15.8]) for (const q of [im, vi]) for (const [a, b] of [[-0.42, 0.42], [0.42, 0.42], [-0.42, -0.42], [0.42, -0.42], [0, 0]]) { tanti++; visto += libero(V(x, 1.62, z), V(q.centro[0] + a * q.w, q.centro[1] + b * q.h, q.centro[2])) } if (visto < tanti * 0.9) male(livello, 'dalla fila il cartello d’imbarco si vede solo per', (visto / tanti * 100).toFixed(0) + '%')
    if (Math.hypot(im.centro[0], im.centro[2] - 2.2) < 2.5 + 1.95 + 0.5) male(livello, 'cartello nel giro delle seggiole'); if (te.centro[0] + te.w / 2 > -4.58 - 0.3) male(livello, 'la tessera sporge sulla corsia'); if (te.centro[1] - te.h / 2 - suolo(te.centro[0], te.centro[2]) < 2.1) male(livello, 'la tessera è ad altezza di testa')
    for (const [x, z] of [[-3.5, 21], [-2.5, 24], [-1.5, 19.6]]) { const o = V(x, 1.7, z), d = V(-2.5, 1.3, 3).sub(o); for (const q of [te, im, vi]) { const k = (q.centro[2] - z) / d.z, p = o.clone().addScaledVector(d, k); if (Math.abs(p.x - q.centro[0]) < q.w / 2 + 0.2 && Math.abs(p.y - q.centro[1]) < q.h / 2 + 0.2) male(livello, q.nome, 'copre l’imbarco a chi arriva') } }
  }
  const [t0, c0] = PRIMA[livello]; console.log(`${livello}: ${tubi.length} tubi, ${cartelli.length} cartelli, ${guardati} triangoli nuovi confrontati; triangoli ${t0} → ${tri} (${tri > t0 ? '+' : ''}${Math.round((tri / t0 - 1) * 100)}%), chiamate ${c0} → ${chiamate}`)
  if (tri > TETTO[livello]) male(livello, 'troppi triangoli', tri); if (chiamate > c0) male(livello, 'troppe chiamate', chiamate)
}
// 6. contro una corsia sotto i 15 km/h ci si ferma o si scivola via, da ogni parte e con ogni aiuto; forte si cade
{ const { Barriere } = await import('../src/barriere.js'), { cadi } = await import('../src/caduta.js'); assert(typeof cadi === 'function'); const scena = new THREE.Scene(), S = stazione(IMP, 'valle', { suolo, manto: true }); scena.add(S); const B = new Barriere(scena, suolo); let prove = 0, cadute = 0, lente = 0, dentro = 0, tocchi = 0
  for (const kmh of [4, 8, 12, 14.9, 45]) for (const attrezzo of ['sci', 'tavola']) for (const x of [-4.58, -2.5, -0.42]) for (let g = 0; g < 360; g += 15) { if (Math.abs(Math.sin(g / 57.29578)) * 1.4 < 0.45) continue /* partirebbe già dentro il tubo */; const a = g / 57.29578, d = { x: x + Math.sin(a + Math.PI) * 1.4, z: 13.4 - Math.cos(a + Math.PI) * 1.4, y: 0, v: kmh / 3.6, rotta: a, corsa: a, moto: a, attrezzo, aiuto: 0, cade: true, spigolo: 0, eventi: [], gradi: 0 }; B.presa = null; B.fermo = B.lascia = 0; prove++
    for (let t = 0; t < 1.2; t += 1 / 60) { const x0 = d.x, z0 = d.z, r = d.caduta?.direzione ?? d.corsa ?? (attrezzo === 'tavola' ? d.moto : d.rotta); d.x += Math.sin(r) * d.v / 60; d.z -= Math.cos(r) * d.v / 60; tocchi += B.ferma(d, x0, z0, 1 / 60) ? 1 : 0; if (d.z > 11.4 && d.z < 15.4 && (d.x - x) * (x0 - x) < 0) { dentro++; (globalThis.PASSATI ??= {})[`${kmh} ${attrezzo} ${d.caduta ? 'caduto' : 'in piedi'}`] = (globalThis.PASSATI[`${kmh} ${attrezzo} ${d.caduta ? 'caduto' : 'in piedi'}`] ?? 0) + 1 } }
    if (d.caduta && kmh < 15) lente++, male('si cade a', kmh, 'km/h', attrezzo, g); if (d.caduta) cadute++ }
  if (!tocchi || !cadute) male('le corsie non fermano nessuno', tocchi, cadute); if (dentro) male('si attraversa una corsia', dentro, JSON.stringify(globalThis.PASSATI)); console.log(`corsie: ${prove} arrivi, cadute sotto i 15 km/h: ${lente}, ${cadute} cadute a 45`) }
// 7. le altre stazioni restano come sono (a monte serve la folla, che qui non si carica)
for (const [nome, capo] of [['Enzian', 'valle'], ['Blosegg', 'valle']]) if (stazione({ nome, posti: 6 }, capo, {}).userData.tubi) male(nome, capo, 'ha preso i pezzi di Saxner a valle')
if (guasti.length) { console.log(guasti.join('\n')); console.log(guasti.length + ' guasti'); process.exit(1) }
console.log(IMP.nome + ': tutto a posto'); process.exit(0)
