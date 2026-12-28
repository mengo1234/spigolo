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

/** Come conCalma, per le forme grosse: fai è un generatore, e ogni yield è un punto dove ci si può fermare. Si prepara un pezzetto per volta mentre si scia; chi non può aspettare lo chiama e lo finisce. */
export function aFette(fai) {
  let v = null, G = null, stato = [so, brina]; const passo = () => { [so, brina] = stato; const r = (G ??= fai()).next(); stato = [so, brina]; if (r.done) { v = r.value; G = null } return !!v }, ora = () => { while (!v) passo(); return v }
  const quando = () => { if (v) return; if (globalThis.document?.body && !document.body.dataset.vivo) return void setTimeout(quando, 3000); if (!passo()) setTimeout(quando, 40) }; setTimeout(quando, 3500); ora.passo = passo; return ora
}
/** Mette la trama a una maglia, in metri veri: faccia per faccia, con la vena lungo il lato più lungo. attorno: il raggio a cui la trama gira attorno all'asse y, senza salti. */
export function vesti(g, s = [1, 1, 1], attorno = 0) {
  const P = g.attributes.position.array, I = g.index?.array, m = P.length / 3, n = I ? I.length : m, T = TAGLIA[so], scarto = abs(sin(++conto * 127.1) * 43.7) % 1, giri = max(1, round(2 * PI * attorno / T)), gia = new Int32Array(m * 4).fill(-1), V = new Uint32Array(n), G = new Float32Array(n * 4), J = new Uint32Array(n)
  g.computeBoundingBox(); const b = g.boundingBox, L = [(b.max.x - b.min.x) * s[0], (b.max.y - b.min.y) * s[1], (b.max.z - b.min.z) * s[2]], coppie = [0, 1, 2].map((a) => [0, 1, 2].filter((k) => k !== a).sort((x, y) => L[x] - L[y])), t = [0, 0, 0], u = [0, 0, 0], [sx, sy, sz] = s; let c = 0
  for (let i = 0; i < n; i += 3) {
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
/** Una scatola dagli spigoli smussati: sono quelli che prendono la luce. */
export const scatola = (w, h, d, c, dove, giro, r = 0.007) => pezzo(new RoundedBoxGeometry(w, h, d, 1, min(r, w * 0.3, h * 0.3, d * 0.3)), c, dove, giro)
export const palla = (r, c, dove, s, n = 20) => pezzo(new THREE.SphereGeometry(r, n, max(3, round(n * 0.65))), c, dove, [0, 0, 0], s)
export const tondo = (r0, r1, h, c, dove, giro, n = 20) => pezzo(new THREE.CylinderGeometry(r1, r0, h, n), c, dove, giro)
export const giro = (profilo, c, dove, storto, n = 28, s) => pezzo(new THREE.LatheGeometry(profilo.map((v) => new THREE.Vector2(...v)), n), c, dove, storto, s)
export const anelloDi = (R, r, c, dove, storto, n = 32) => pezzo(new THREE.TorusGeometry(R, r, 8, n), c, dove, storto)
/** Un'asta da a a b; schiaccia la fa a goccia. */
export function asta(a, b, r, c, schiaccia = 1, n = 10) {
  const v = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), g = vesti(new THREE.CylinderGeometry(r, r, v.length(), n).scale(1, 1, schiaccia))
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize())); return nudo(g, c, 0, 0, a.map((q, i) => (q + b[i]) / 2))
}
/** Una bandierina di tela a punta attaccata a un'asta: cucita fitta, e più è lontana dall'asta più il vento la sbatte. giu: pende da un filo invece che stare di lato. */
export function bandierina(lunga, alta, c, dove, gira = 0, giu = false) {
  const g = new THREE.PlaneGeometry(1, 1, 10, 4), P = g.attributes.position, A = []
  for (let i = 0; i < P.count; i++) { const u = P.getX(i) + 0.5, k = P.getY(i) * (1 - 0.94 * u) * alta, z = 0.03 * lunga * sin(u * 7) * u; if (giu) P.setXYZ(i, k, -u * lunga, z); else P.setXYZ(i, u * lunga, k - 0.10 * lunga * u * u, z); A.push(u * u * lunga * 0.55, 0) }
  g.computeVertexNormals(); g.setAttribute('dati', new THREE.Float32BufferAttribute(A, 2)); const o = vesti(g), F = o.attributes.dati.array, W = o.attributes.vento.array
  for (let i = 0; i < F.length / 2; i++) { const a = F[i * 2]; W.set([a * sin(gira), a * 0.22, a * cos(gira), (dove[0] * 0.7 + dove[2] * 0.4 + 9) % 1], i * 4) } return nudo(o, c, 0, 0, dove, [0, gira, 0])
}
/** Una maglia già colorata (scolpita o ritagliata) con la sostanza di adesso. */
export const vestita = (g, attorno = 0) => vesti(g, [1, 1, 1], attorno)
export function cuci(L) {
  const g = mergeGeometries(L.flat(3)), C = g.attributes.color, G = g.attributes.grana, n = C.count, K = new Float32Array(n * 4), U = new Float32Array(n * 2), b = tipografia().bianco, u = (b.u0 + b.u1) / 2, v = (b.v0 + b.v1) / 2
  for (let i = 0; i < n; i++) { K.set([C.getX(i), C.getY(i), C.getZ(i), G.getW(i)], i * 4); G.setW(i, 0); U[i * 2] = u; U[i * 2 + 1] = v }
  g.setAttribute('color', new THREE.BufferAttribute(K, 4)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.deleteAttribute('dati'); return g
}
export const maglia = (g, ombra = true) => { const m = new THREE.Mesh(g, sostanza()); m.castShadow = m.receiveShadow = ombra; return m }
