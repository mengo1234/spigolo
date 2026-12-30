// L'arto staccato, da vicino: si ricuce dai capi più fini della persona (non dalla maglia di media distanza con cui stava correndo), si taglia, e ogni triangolo
// si incurva seguendo le sue normali: guanto, scarpone e manica tornano tondi. Attorno al taglio la stoffa ha uno spessore, si apre e si sfilaccia.
// Lavora a fette mentre l'arto è ancora in volo; finché non ha finito si vede la forma di prima.
import { PRIMO } from './primo-vertice.js'
import * as THREE from 'three'
import { indici } from './ordine-triangoli.js'
import * as K from './persone-corpo.js'
import { vera } from './feriti-svelti.js'
import { perLivello } from './qualita.js'

/** triangoli: quanti al massimo per arto (sotto la metà si arrotonda ancora una volta) · ms: quanto lavora per volta. */
export const FINI = { triangoli: 15000, ms: 3 }
perLivello(FINI, { leggera: { triangoli: 9000, ms: 2 }, media: { triangoli: 15000, ms: 2 }, ultra: { triangoli: 32000, ms: 5 } })
/** La stoffa di chi è steso a terra: chi sta in piedi ha la neve fin dove affonda (luce.js), ma a uno sdraiato coprirebbe tutto. Stesso programma, un numero diverso. */
let bassa = null
export function daTerra(ombra = false) { bassa ??= (() => { const q = K.materiale(); q.m.userData.insieme = [1, 0.12]; return q })(); return ombra ? bassa.d : bassa.m }
/** Le maglie di un corpo passano alla stoffa da terra e tornano. o: { maglie } */
export function sdraia(o, giu) {
  if (giu) { const t = daTerra(); for (const m of o.maglie) if (m && vera(m.material) !== t) { o.dritta = vera(m.material); m.material = t } } // chi è ferito può avere addosso la gemella svelta: conta quella vera
  else if (o.dritta) { for (const m of o.maglie) if (m && vera(m.material) === bassa.m) m.material = o.dritta; o.dritta = null }
}
/** I capi da vicino si caricano prima: allo sparo devono esserci già. */
export const prepara = () => K.carica({ capi: [] }).catch(() => null)
const respiro = () => new Promise((r) => setTimeout(r, 0))
/** I capi che arrivano fin lì: niente testa, capelli, cappello, cappuccio, viso. */
const tocca = (c) => !/^testa|^corpo_/.test(c.n) && !(c.posto >= 5 && c.posto < 15) && !(c.posto >= 35 && c.posto < 40) && !(c.posto >= 45 && c.posto < 50) && c.posto < 55

/** Quanto ogni vertice sta oltre il taglio, lungo l'osso (m); -9 se non è di quell'arto. T: { p, n, segno, via }. */
export function oltre(P, T, mio = null) {
  const S = new Float32Array(P.count).fill(-9), { p, n, segno, via } = T
  for (let i = 0; i < S.length; i++) { if (mio && !mio(i)) continue; const x = P.getX(i); if (x * segno < 0) continue; const a = x - p.x, b = P.getY(i) - p.y, c = P.getZ(i) - p.z, s = a * n.x + b * n.y + c * n.z; if (s > 0.75 || Math.hypot(a - n.x * s, b - n.y * s, c - n.z * s) > via) continue; S[i] = s }
  return S
}
/** Una geometria con i soli triangoli dell'arto; margine: quanto si tiene anche prima del taglio. */
export function ritaglia(g, S, riga, margine = 0.03) {
  const I = indici(g), da = new Map(), idx = [], usa = (i) => { let q = da.get(i); if (q === undefined) da.set(i, (q = da.size)); return q }
  for (let i = 0; i < I.length; i += 3) { const a = I[i], b = I[i + 1], c = I[i + 2]; if (a !== b && b !== c && a !== c && S[a] > -9 && S[b] > -9 && S[c] > -9 && Math.max(S[a], S[b], S[c]) > -margine) idx.push(usa(a), usa(b), usa(c)) }
  if (idx.length < 60) return null; const G = new THREE.BufferGeometry()
  for (const [nome, A] of Object.entries(g.attributes)) { const z = A.itemSize, v = new A.array.constructor(da.size * z); for (const [i, j] of da) for (let q = 0; q < z; q++) v[j * z + q] = A.array[i * z + q]; if (nome === 'chi') for (let j = 0; j < da.size; j++) v[j * z + 1] = riga; G.setAttribute(nome, new THREE.BufferAttribute(v, z, A.normalized)) }
  G.setIndex(idx); return G
}

/** Ogni triangolo in quattro, coi punti nuovi sulla curva che passa per le normali (PN). Sugli spigoli vivi resta dritto, e ai due lati di una cucitura il punto è lo stesso: niente fessure. */
export function* incurva(g, lungo = 0) {
  const A = g.attributes, P = A.position.array, N = A.normal.array, I = g.index.array, n = A.position.count, W = new Uint32Array(n), chiavi = new Map()
  for (let i = 0; i < n; i++) { const k = `${Math.round(P[i * 3] * 2e4)},${Math.round(P[i * 3 + 1] * 2e4)},${Math.round(P[i * 3 + 2] * 2e4)}`; let w = chiavi.get(k); if (w === undefined) chiavi.set(k, (w = i)); W[i] = w; if (i % 4000 === 3999) yield }
  // le normali dei due capi di ogni spigolo, sommate su tutti i triangoli che lo toccano
  const sp = new Map(), ch = (a, b) => (a < b ? a * n + b : b * n + a), nor = (i, o) => { const x = N[i * 4], y = N[i * 4 + 1], z = N[i * 4 + 2], l = Math.hypot(x, y, z) || 1; o[0] = x / l; o[1] = y / l; o[2] = z / l; return o }, q = [0, 0, 0]
  for (let t = 0; t < I.length; t += 3) { if (t % 6000 === 5997) yield; for (let j = 0; j < 3; j++) { let a = I[t + j], b = I[t + (j + 1) % 3]; if (W[a] > W[b]) [a, b] = [b, a]; const k = ch(W[a], W[b]); let e = sp.get(k); if (!e) sp.set(k, (e = { a: W[a], b: W[b], na: [0, 0, 0], nb: [0, 0, 0], v: 0 })); nor(a, q); for (let c = 0; c < 3; c++) e.na[c] += q[c]; nor(b, q); for (let c = 0; c < 3; c++) e.nb[c] += q[c]; e.v++ } }
  let conto = 0; for (const e of sp.values()) {
    if (++conto % 3000 === 0) yield
    const la = Math.hypot(...e.na), lb = Math.hypot(...e.nb), piega = Math.min(la, lb) / e.v, ax = P[e.a * 3], ay = P[e.a * 3 + 1], az = P[e.a * 3 + 2], bx = P[e.b * 3], by = P[e.b * 3 + 1], bz = P[e.b * 3 + 2]; e.p = [(ax + bx) / 2, (ay + by) / 2, (az + bz) / 2]
    const k = Math.min(1, Math.max(0, (piega - 0.86) / 0.1)); if (!k || !la || !lb) continue; const dx = bx - ax, dy = by - ay, dz = bz - az, L = Math.hypot(dx, dy, dz), w1 = (dx * e.na[0] + dy * e.na[1] + dz * e.na[2]) / la, w2 = -(dx * e.nb[0] + dy * e.nb[1] + dz * e.nb[2]) / lb
    let ox = -(w1 * e.na[0] / la + w2 * e.nb[0] / lb) / 8, oy = -(w1 * e.na[1] / la + w2 * e.nb[1] / lb) / 8, oz = -(w1 * e.na[2] / la + w2 * e.nb[2] / lb) / 8; const m = Math.hypot(ox, oy, oz), f = k * (m > L * 0.14 ? L * 0.14 / m : 1); e.p[0] += ox * f; e.p[1] += oy * f; e.p[2] += oz * f
  }
  yield
  // il punto in mezzo prende i dati dai due capi; lo strato e il posto (che il disegno legge piatti, su Windows dal primo vertice, altrove dall'ultimo: src/primo-vertice.js) li prende dallo stesso vertice del triangolo
  const nomi = Object.keys(A), liste = {}; for (const k of nomi) { liste[k] = Array.from(A[k].array); yield }
  const mezzi = new Map(), idx = []; let conta = n
  const mezzo = (a, b, u) => {
    if (a > b) [a, b] = [b, a]; const c0 = A.chi.array, k = `${a},${b},${c0[u * 4]},${c0[u * 4 + 2]},${c0[u * 4 + 3]}`; let m = mezzi.get(k); if (m !== undefined) return m; mezzi.set(k, (m = conta++)); const e = sp.get(ch(W[a], W[b]))
    for (const nome of nomi) {
      const z = A[nome].itemSize, v = A[nome].array, L = liste[nome]
      if (nome === 'position') L.push(e.p[0], e.p[1], e.p[2]); else if (nome === 'chi') for (let j = 0; j < z; j++) L.push(v[u * z + j])
      else if (nome === 'normal') { const x = v[a * z] + v[b * z], y = v[a * z + 1] + v[b * z + 1], w = v[a * z + 2] + v[b * z + 2], l = 127 / (Math.hypot(x, y, w) || 1); L.push(Math.round(x * l), Math.round(y * l), Math.round(w * l)); if (z > 3) L.push(v[a * z + 3]) }
      else if (nome === 'ossa4') { const pe = A.pesi4.array, M = new Map(); for (const i of [a, b]) for (let j = 0; j < 4; j++) if (pe[i * 4 + j]) M.set(v[i * 4 + j], (M.get(v[i * 4 + j]) ?? 0) + pe[i * 4 + j] / 2); const S = [...M].sort((x, y) => y[1] - x[1]).slice(0, 4), s = S.reduce((x, y) => x + y[1], 0) || 1; let r = 255; const w = S.map((x) => { const q = Math.round(x[1] / s * 255); r -= q; return q }); if (w.length) w[0] += r; for (let j = 0; j < 4; j++) { L.push(S[j]?.[0] ?? 0); liste.pesi4.push(w[j] ?? 0) } }
      else if (nome !== 'pesi4') for (let j = 0; j < z; j++) { const q = (v[a * z + j] + v[b * z + j]) / 2; L.push(v instanceof Float32Array ? q : Math.round(q)) }
    } return m
  }
  for (let t = 0; t < I.length; t += 3) { if (t % 3000 === 2997) yield; const a = I[t], b = I[t + 1], c = I[t + 2], da = PRIMO ? a : c, ab = mezzo(a, b, da), bc = mezzo(b, c, da), ca = mezzo(c, a, da); idx.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca) }
  yield; const G = new THREE.BufferGeometry(); for (const k of nomi) { G.setAttribute(k, new THREE.BufferAttribute(new A[k].array.constructor(liste[k]), A[k].itemSize, A[k].normalized)); yield } G.setIndex(conta > 65535 ? new THREE.BufferAttribute(new Uint32Array(idx), 1) : idx); return G
}

/** Attorno al taglio: la stoffa si apre a ventaglio, a lembi, e sotto ha il suo rovescio (lo spessore). */
export function sfrangia(g, T, centro, seme = Math.random() * 9) {
  const A = g.attributes, P = A.position, N = A.normal, S = oltre(P, { ...T, via: 9 }), n = P.count, { p } = T, asse = T.n, I = g.index.array, u = new THREE.Vector3(asse.y, -asse.x, 0.3).cross(asse).normalize(), w = u.clone().cross(asse), r = new THREE.Vector3()
  const { ovale: O } = T, attorno = (r) => { if (!O) return 0; const x = r.dot(O.X) / O.rx, z = r.dot(O.Z) / O.rz; return 1 / (Math.hypot(x, z) || 1) } // quanto è larga la carne da quella parte: la stoffa le sta sempre fuori
  const spinta = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const s = S[i]; if (s > 0.1 || s < -0.05) continue; r.set(P.getX(i), P.getY(i), P.getZ(i)).sub(centro); r.addScaledVector(asse, -r.dot(asse)); const l = r.length() || 1; r.divideScalar(l); const an = Math.atan2(r.dot(w), r.dot(u)), k = Math.max(0, 1 - Math.max(0, s) / 0.075), serve = attorno(r) * 1.07, fuori = l < serve ? (serve + (l - serve) * 0.08 - l) * Math.min(1, (0.1 - s) / 0.03) : 0, o = 0.5 + 0.5 * Math.sin(an * 3 + seme) * Math.sin(an * 7 + seme * 2.3), d = fuori + k * k * (0.0015 + 0.0085 * o) + k * 0.0012 * Math.sin(an * 23 + s * 160 + seme); spinta[i * 3] = r.x * d; spinta[i * 3 + 1] = r.y * d; spinta[i * 3 + 2] = r.z * d }
  for (let i = 0; i < n; i++) P.setXYZ(i, P.getX(i) + spinta[i * 3], P.getY(i) + spinta[i * 3 + 1], P.getZ(i) + spinta[i * 3 + 2])
  const da = new Map(), dentro = []; for (let t = 0; t < I.length; t += 3) if (Math.min(S[I[t]], S[I[t + 1]], S[I[t + 2]]) < 0.05) for (const j of [0, 2, 1]) { const i = I[t + j]; let q = da.get(i); if (q === undefined) da.set(i, (q = n + da.size)); dentro.push(q) } if (!da.size) return g
  const G = new THREE.BufferGeometry(); for (const [nome, X] of Object.entries(A)) { const z = X.itemSize, v = new X.array.constructor((n + da.size) * z); v.set(X.array); for (const [i, q] of da) for (let j = 0; j < z; j++) v[q * z + j] = nome === 'position' ? X.array[i * z + j] - N.array[i * 4 + j] / 127 * 0.0024 : nome === 'normal' && j < 3 ? -X.array[i * z + j] : X.array[i * z + j]; G.setAttribute(nome, new THREE.BufferAttribute(v, z, X.normalized)) }
  const tutti = [...I, ...dentro]; G.setIndex(n + da.size > 65535 ? new THREE.BufferAttribute(new Uint32Array(tutti), 1) : tutti); g.dispose(); return G
}

/** Rifà la geometria di m (una maglia già ritagliata) da vicino. vivo(): serve ancora? Torna quanti triangoli ha alla fine, o 0. */
export async function rifinisci(m, { spec, riga, T, centro, vivo = () => true }) {
  let t0 = performance.now(), peggio = 0; const molla = async () => { peggio = Math.max(peggio, performance.now() - t0); await respiro(); t0 = performance.now() }
  const passi = async (f) => { let r; while (!(r = f.next()).done) if (performance.now() - t0 > FINI.ms) { await molla(); if (!vivo()) return null } return r.value }
  let G = null
  if (spec) { await K.carica(spec); t0 = performance.now(); if (!vivo()) return 0; const capi = spec.capi.filter(tocca), g = capi.length && await passi(K.cuciPiano([{ ...spec, capi, riga }], 0)); if (g) { await molla(); G = ritaglia(g, oltre(g.attributes.position, T), riga, 0.05); g.dispose() } }
  G ??= m.geometry.clone(); for (let k = 0; k < 2 && G.index.count / 3 * 4 <= FINI.triangoli * (k ? 1 : 1.7); k++) { await molla(); const q = await passi(incurva(G)); if (!q) { G.dispose(); return 0 } G.dispose(); G = q }
  await molla(); if (!vivo()) { G.dispose(); return 0 } G = sfrangia(G, T, centro); peggio = Math.max(peggio, performance.now() - t0); m.userData.peggio = peggio; const prima = m.geometry; m.geometry = G; prima.dispose(); return G.index.count / 3
}
