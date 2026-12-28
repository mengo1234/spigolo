// Dalle forme scolpite alle sostanze vere del gioco (src/sostanze.js): vernice scrostata, legno venato, tela che lascia passare il sole, corda, gomma, gonfiabile.
// di('legno', 0.2) vale per tutti i pezzi fatti da lì in poi; cuci() li unisce in una maglia sola, cioè una chiamata di disegno.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { pezzo as nudo } from './scolpito.js'
import { SOSTANZE, sostanza, TAGLIA, tipografia } from './sostanze.js'
const { PI, abs, atan2, max, min, round, sin, cos } = Math
let so = 0, brina = 0, conto = 0
/** Da qui in poi: di che cosa è fatto, e quanta neve ci si ferma sopra (0–1). */
export const di = (nome, neve = 0) => { so = SOSTANZE[nome]; brina = neve }

/** Quanto si scolpisce fitto adesso: 1 da vicino, meno per le versioni da lontano. n(20) = venti lati da vicino. */
export const GRANA = { k: 1 }, LIVELLI = [1, 0.5, 0.25], PEZZI = new Map(), pronte = new Map()
export const n = (lati, minimo = 6) => max(minimo, round(lati * GRANA.k)), fitto = (passo) => passo * GRANA.k ** -0.62
/** Una forma col suo nome. fai la scolpisce (anche a generatore) col dettaglio di GRANA; la funzione che torna dà la maglia del livello chiesto: quella dell'operaio se è arrivata, se no la fa qui. */
export function forma(nome, fai, livelli = 1) {
  const tutta = () => { const r = fai(); if (!r?.next) return r; let q = r.next(); while (!q.done) q = r.next(); return q.value }; PEZZI.set(nome, { fai: tutta, livelli })
  return (i = 0) => { i = min(i, livelli - 1); const mia = pronte.get(nome + i); if (mia) return mia; if (typeof Worker !== 'undefined') for (let k = 0; k < livelli; k++) { const g = pronte.get(nome + k); if (g) return g }
    const prima = GRANA.k, stato = [so, brina]; GRANA.k = typeof Worker === 'undefined' ? LIVELLI[i] : min(0.4, LIVELLI[i]); const g = tutta(); GRANA.k = prima; [so, brina] = stato; pronte.set(nome + i, g); return g }
}
/** I numeri dell'operaio tornano maglia. Il bianco delle stampe lo sa solo la pagina. */
export function arrivata({ nome, i, A, M, I }) {
  const g = new THREE.BufferGeometry(); for (const k in A) g.setAttribute(k, new THREE.BufferAttribute(...A[k])); for (const k in M) g.morphAttributes[k] = M[k].map((a) => new THREE.BufferAttribute(a, 3)); g.setIndex(new THREE.BufferAttribute(I, 1)); bianca(g); pronte.set(nome + i, g)
}
function bianca(g) { if (typeof document === 'undefined') return; const b = tipografia().bianco, U = g.attributes.uv.array, u = (b.u0 + b.u1) / 2, v = (b.v0 + b.v1) / 2; for (let i = 0; i < U.length; i += 2) { U[i] = u; U[i + 1] = v } }
/** Cambia maglia con la distanza, con un po' di gioco perché non balli sul confine. */
export function scegli(m, fai, D, soglie) { let i = 0; const ora = m.userData.livello ?? 0; while (i < soglie.length && D > soglie[i] * (ora > i ? 0.92 : 1.08)) i++; m.userData.livello = i; const g = fai(i); if (m.geometry !== g) { m.geometry = g; m.updateMorphTargets?.() } }
/** Mette la trama a una maglia, in metri veri: faccia per faccia, con la vena lungo il lato più lungo. attorno: il raggio a cui la trama gira attorno all'asse y, senza salti. */
export function vesti(g, s = [1, 1, 1], attorno = 0) {
  const P = g.attributes.position.array, I = g.index?.array, m = P.length / 3, nI = I ? I.length : m, T = TAGLIA[so], scarto = abs(sin(++conto * 127.1) * 43.7) % 1, giri = max(1, round(2 * PI * attorno / T)), gia = new Int32Array(m * 4).fill(-1), V = new Uint32Array(nI), G = new Float32Array(nI * 4), J = new Uint32Array(nI)
  g.computeBoundingBox(); const b = g.boundingBox, L = [(b.max.x - b.min.x) * s[0], (b.max.y - b.min.y) * s[1], (b.max.z - b.min.z) * s[2]], coppie = [0, 1, 2].map((a) => [0, 1, 2].filter((k) => k !== a).sort((x, y) => L[x] - L[y])), t = [0, 0, 0], u = [0, 0, 0], [sx, sy, sz] = s; let c = 0
  for (let i = 0; i < nI; i += 3) {
    for (let k = 0; k < 3; k++) t[k] = (I ? I[i + k] : i + k) * 3
    let asse = 0; if (attorno) { for (let k = 0; k < 3; k++) u[k] = atan2(P[t[k]] * sx, P[t[k] + 2] * sz) / (2 * PI); const alto = max(u[0], u[1], u[2]); for (let k = 0; k < 3; k++) if (alto - u[k] > 0.5) u[k] += 1 }
    else { const [A, B, C] = t, ex = (P[B] - P[A]) * sx, ey = (P[B + 1] - P[A + 1]) * sy, ez = (P[B + 2] - P[A + 2]) * sz, fx = (P[C] - P[A]) * sx, fy = (P[C + 1] - P[A + 1]) * sy, fz = (P[C + 2] - P[A + 2]) * sz, nx = abs(ey * fz - ez * fy), ny = abs(ez * fx - ex * fz), nz = abs(ex * fy - ey * fx); asse = nx > ny && nx > nz ? 0 : ny > nz ? 1 : 2 }
    const q = coppie[asse][0], w = coppie[asse][1]
    for (let k = 0; k < 3; k++) { const v = t[k], d = v / 3 * 4 + (attorno ? (u[k] > 0.5 ? 1 : 0) : asse); let j = gia[d]; if (j < 0) { j = gia[d] = c++; V[j] = v / 3; const o = j * 4; if (attorno) { G[o] = u[k] * giri; G[o + 1] = P[v + 1] * sy / T + scarto } else { G[o] = P[v + q] * s[q] / T + scarto; G[o + 1] = P[v + w] * s[w] / T + scarto * 1.7 } G[o + 2] = so; G[o + 3] = brina } J[i + k] = j }
  }
  const o = new THREE.BufferGeometry()
  for (const nome of ['position', 'normal', 'color', 'dati']) { const A = g.attributes[nome]; if (!A) continue; const z = A.itemSize, F = new Float32Array(c * z), S = A.array; for (let i = 0; i < c; i++) for (let k = 0; k < z; k++) F[i * z + k] = S[V[i] * z + k]; o.setAttribute(nome, new THREE.BufferAttribute(F, z)) }
  o.setAttribute('grana', new THREE.BufferAttribute(G.slice(0, c * 4), 4)); o.setAttribute('vento', new THREE.BufferAttribute(new Float32Array(c * 4), 4)); o.setIndex(new THREE.BufferAttribute(J, 1)); return o
}
export const pezzo = (g, colore, dove, giro, s = [1, 1, 1]) => nudo(vesti(g, s), colore, 0, 0, dove, giro, s)
/** Una scatola dagli spigoli tondi: sono quelli che prendono la luce. */
export const scatola = (w, h, d, c, dove, giro, r = 0.009) => pezzo(new RoundedBoxGeometry(w, h, d, GRANA.k > 0.9 && max(w, h, d) > 0.12 ? 2 : 1, min(r, w * 0.32, h * 0.32, d * 0.32)), c, dove, giro)
export const palla = (r, c, dove, s, l = 32) => pezzo(new THREE.SphereGeometry(r, n(l), max(3, round(n(l) * 0.65))), c, dove, [0, 0, 0], s)
export const giro = (profilo, c, dove, storto, l = 44, s) => pezzo(new THREE.LatheGeometry(profilo.map((v) => new THREE.Vector2(...v)), n(l, 8)), c, dove, storto, s)
/** Un cilindro coi bordi smussati. */
export const tondo = (r0, r1, h, c, dove, storto, l = 30) => { const b = min(r0 * 0.15, r1 * 0.15, h * 0.2, 0.008), H = h / 2; return giro([[1e-4, -H], [r0 - 2 * b, -H], [r0 - b, -H], [r0, b - H], [r0, 2 * b - H], [r1, H - 2 * b], [r1, H - b], [r1 - b, H], [r1 - 2 * b, H], [1e-4, H]], c, dove, storto, l) }
export const anelloDi = (R, r, c, dove, storto, l = 48) => pezzo(new THREE.TorusGeometry(R, r, n(14), n(l, 10)), c, dove, storto)
/** Un cordone o un tubo morbido che passa per quei punti. */
export const cordone = (punti, r, c, tratti = 24, lati = 10) => pezzo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punti.map((v) => new THREE.Vector3(...v))), n(tratti), r, n(lati, 4)), c)
/** Un'asta da a a b; schiaccia la fa a goccia. */
export function asta(a, b, r, c, schiaccia = 1, l = 14) {
  const v = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), g = vesti(new THREE.CylinderGeometry(r, r, v.length(), n(l, 4)).scale(1, 1, schiaccia))
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize())); return nudo(g, c, 0, 0, a.map((q, i) => (q + b[i]) / 2))
}
/** Una bandierina di tela a punta, col suo spessore, attaccata a un'asta: cucita fitta, e più è lontana dall'asta più il vento la sbatte. giu: pende da un filo invece che stare di lato. */
export function bandierina(lunga, alta, c, dove, gira = 0, giu = false) {
  const g = new THREE.BoxGeometry(1, 1, 1, n(16), n(6, 2), 1), P = g.attributes.position, A = []
  for (let i = 0; i < P.count; i++) { const u = P.getX(i) + 0.5, k = P.getY(i) * (1 - 0.94 * u) * alta, z = 0.03 * lunga * sin(u * 7) * u + P.getZ(i) * 0.005; if (giu) P.setXYZ(i, k, -u * lunga, z); else P.setXYZ(i, u * lunga, k - 0.10 * lunga * u * u, z); A.push(u * u * lunga * 0.55, 0) }
  g.computeVertexNormals(); g.setAttribute('dati', new THREE.Float32BufferAttribute(A, 2)); const o = vesti(g), F = o.attributes.dati.array, W = o.attributes.vento.array
  for (let i = 0; i < F.length / 2; i++) { const a = F[i * 2]; W.set([a * sin(gira), a * 0.22, a * cos(gira), (dove[0] * 0.7 + dove[2] * 0.4 + 9) % 1], i * 4) } return nudo(o, c, 0, 0, dove, [0, gira, 0])
}
/** Una maglia già colorata (scolpita o ritagliata) con la sostanza di adesso. */
export const vestita = (g, attorno = 0) => vesti(g, [1, 1, 1], attorno)
export function cuci(L) {
  const g = mergeGeometries(L.flat(3)), C = g.attributes.color, G = g.attributes.grana, N = C.count, K = new Float32Array(N * 4), U = new Float32Array(N * 2)
  for (let i = 0; i < N; i++) { K.set([C.getX(i), C.getY(i), C.getZ(i), G.getW(i)], i * 4); G.setW(i, 0) }
  g.setAttribute('color', new THREE.BufferAttribute(K, 4)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.deleteAttribute('dati'); bianca(g); return g
}
export const maglia = (g, ombra = true) => { const m = new THREE.Mesh(g, sostanza()); m.castShadow = m.receiveShadow = ombra; return m }
