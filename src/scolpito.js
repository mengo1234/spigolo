// Scolpire un corpo morbido senza scaricare niente: si mettono insieme uova e bastoni che si fondono l'uno nell'altro
// (come la creta) e ne esce una maglia sola, liscia, con le normali vere, il colore sfumato e l'osso che muove ogni punto.
import * as THREE from 'three'

const E = new THREE.Euler(), Q = new THREE.Quaternion(), W = new THREE.Vector3()
/** uovo: { c:[x,y,z], r:[a,b,c], giro:[x,y,z], colore, luce, osso, k } — k: quanto si fonde con gli altri. */
export const uovo = (c, r, o = {}) => ({ c, r, giro: null, colore: '#fff', luce: 0, osso: 0, k: null, ...o })
/** bastone: da a (raggio ra) a b (raggio rb). */
export const bastone = (a, b, ra, rb, o = {}) => ({ a, b, ra, rb, colore: '#fff', luce: 0, osso: 0, k: null, ...o })
const prepara = (p) => { const C = new THREE.Color(p.colore); p.rgb = [C.r, C.g, C.b]; p.S = p.c ? [...p.c, Math.max(...p.r)] : [...p.a.map((v, i) => (v + p.b[i]) / 2), Math.hypot(...p.a.map((v, i) => v - p.b[i])) / 2 + Math.max(p.ra, p.rb)]; if (p.c && p.giro) p.m = new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(Q.setFromEuler(E.set(...p.giro)).clone().invert())); return p }
function lontano(p, x, y, z) {
  if (p.c) { let a = x - p.c[0], b = y - p.c[1], c = z - p.c[2]; if (p.m) { W.set(a, b, c).applyMatrix3(p.m); a = W.x; b = W.y; c = W.z } const [r, s, t] = p.r, k = Math.hypot(a / r, b / s, c / t), g = Math.hypot(a / (r * r), b / (s * s), c / (t * t)); return g < 1e-6 ? -Math.min(r, s, t) : k * (k - 1) / g }
  const ux = p.b[0] - p.a[0], uy = p.b[1] - p.a[1], uz = p.b[2] - p.a[2], q = Math.min(1, Math.max(0, ((x - p.a[0]) * ux + (y - p.a[1]) * uy + (z - p.a[2]) * uz) / (ux * ux + uy * uy + uz * uz)))
  return Math.hypot(x - p.a[0] - ux * q, y - p.a[1] - uy * q, z - p.a[2] - uz * q) - (p.ra + (p.rb - p.ra) * q)
}
/** Fonde i pezzi in una maglia. da/a: la scatola; passo: [x,y,z] della griglia; k: quanto è morbida la fusione; ombra: quanto lontano si cerca chi fa ombra (nelle pieghe il colore scurisce). */
export function scolpisci(pezzi, { da, a, passo, k = 0.1, ombra = 0 }) {
  pezzi.forEach(prepara); const [px, py, pz] = passo, nx = Math.ceil((a[0] - da[0]) / px) + 1, ny = Math.ceil((a[1] - da[1]) / py) + 1, nz = Math.ceil((a[2] - da[2]) / pz) + 1
  const largo = 2 * Math.max(px, py, pz) // chi è lontano di sicuro non si misura nemmeno
  const f = (x, y, z) => { let d = 1e9; for (let i = 0; i < pezzi.length; i++) { const p = pezzi[i], q = p.k ?? k, B = p.S, l = Math.hypot(x - B[0], y - B[1], z - B[2]) - B[3]; if (l > q + largo) { if (l < d) d = l; continue } const e = lontano(p, x, y, z), h = Math.max(0, q - Math.abs(d - e)) / q; d = Math.min(d, e) - h * h * q * 0.25 } return d }
  const F = new Float32Array(nx * ny * nz); let q = 0; for (let l = 0; l < nz; l++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) F[q++] = f(da[0] + i * px, da[1] + j * py, da[2] + l * pz)
  const id = new Int32Array(nx * ny * nz).fill(-1), P = [], ix = [], S = [1, nx, nx * ny]
  for (let l = 0; l < nz - 1; l++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { // un punto per ogni cubetto attraversato dalla pelle
    const o = i + nx * (j + ny * l); let n = 0, x = 0, y = 0, z = 0
    for (let e = 0; e < 12; e++) { const asse = e >> 2, u = e & 1, v = (e >> 1) & 1, b = (asse + 1) % 3, c = (asse + 2) % 3, da0 = o + u * S[b] + v * S[c], A = F[da0], B = F[da0 + S[asse]]; if (A < 0 === B < 0) continue; const t = A / (A - B), p = [0, 0, 0]; p[asse] = t; p[b] = u; p[c] = v; x += p[0]; y += p[1]; z += p[2]; n++ }
    if (n) { id[o] = P.length / 3; P.push(da[0] + (i + x / n) * px, da[1] + (j + y / n) * py, da[2] + (l + z / n) * pz) }
  }
  for (let l = 1; l < nz - 1; l++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const o = i + nx * (j + ny * l); for (let s = 0; s < 3; s++) { const A = F[o] < 0, B = F[o + S[s]] < 0; if (A === B) continue; const b = S[(s + 1) % 3], c = S[(s + 2) % 3], v = [id[o], id[o - b], id[o - b - c], id[o - c]]; if (v.some((q) => q < 0)) continue; if (A) ix.push(v[0], v[1], v[2], v[0], v[2], v[3]); else ix.push(v[0], v[2], v[1], v[0], v[3], v[2]) } }
  const n = P.length / 3, N = new Float32Array(n * 3), C = new Float32Array(n * 3), D = new Float32Array(n * 2), h = Math.min(px, py, pz) * 0.35, w = k * 0.45
  for (let i = 0; i < n; i++) {
    let x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], gx, gy, gz
    for (let g = 0; g < 3; g++) { const d = f(x, y, z); gx = f(x + h, y, z) - f(x - h, y, z); gy = f(x, y + h, z) - f(x, y - h, z); gz = f(x, y, z + h) - f(x, y, z - h); const m = Math.hypot(gx, gy, gz) || 1; gx /= m; gy /= m; gz /= m; if (g < 2) { x -= gx * d * 0.8; y -= gy * d * 0.8; z -= gz * d * 0.8 } }
    P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; N.set([gx, gy, gz], i * 3)
    let tot = 0, vicino = 1e9; for (const p of pezzi) { const d = lontano(p, x, y, z), a = Math.exp(-Math.max(0, d) / w); tot += a; C[i * 3] += p.rgb[0] * a; C[i * 3 + 1] += p.rgb[1] * a; C[i * 3 + 2] += p.rgb[2] * a; D[i * 2] += p.luce * a; if (d < vicino) { vicino = d; D[i * 2 + 1] = p.osso } }
    for (let c = 0; c < 3; c++) C[i * 3 + c] /= tot; D[i * 2] /= tot
    if (ombra) { const o = (Math.min(1, Math.max(0, f(x + gx * ombra, y + gy * ombra, z + gz * ombra) / ombra)) + Math.min(1, Math.max(0, f(x + gx * ombra * 0.4, y + gy * ombra * 0.4, z + gz * ombra * 0.4) / ombra / 0.4))) / 2, q = 0.38 + 0.62 * o; C[i * 3] *= q; C[i * 3 + 1] *= q * 1.02; C[i * 3 + 2] *= 0.25 + 0.75 * q }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('dati', new THREE.BufferAttribute(D, 2)); g.setIndex(ix); return g
}
/** Una maglia già fatta (occhi, foglie…) con gli stessi attributi, da unire a quella scolpita. */
export function pezzo(g, colore, luce, osso, [x, y, z] = [0, 0, 0], [a, b, c] = [0, 0, 0], s = [1, 1, 1]) {
  g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(a, b, c)), new THREE.Vector3(...s)))
  const n = g.attributes.position.count, K = new THREE.Color(colore), C = new Float32Array(n * 3), D = new Float32Array(n * 2); for (let i = 0; i < n; i++) { C.set([K.r, K.g, K.b], i * 3); D.set([luce, osso], i * 2) }
  g.deleteAttribute('uv'); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('dati', new THREE.BufferAttribute(D, 2)); return g
}
/** Si prepara quando il telefono non ha altro da fare; chi ne ha bisogno prima chiama la funzione che torna. */
export function conCalma(fai) { let v = null; const ora = () => (v ??= fai()); const quando = () => { if (v) return; if (globalThis.document?.body && !document.body.dataset.vivo) return void setTimeout(quando, 3000); (globalThis.requestIdleCallback ?? ((f) => setTimeout(f, 4000)))(ora, { timeout: 20000 }) }; setTimeout(quando, 3000); return ora } // mai mentre si apre la copertina: lì ogni attimo conta
