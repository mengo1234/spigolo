// La bottega dello scultore: superfici morbide al posto dei solidi incollati. Si scolpisce fondendo forme (campo di distanza e reti di
// superficie), si tornisce qualunque cosa abbia due coordinate, e una materia sola sa fare legno con le venature, pasta, vetro pieno e metallo.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const caso = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }
const h3 = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296 }
/** Rumore morbido nello spazio, 0..1. */
export function rumore(x, y, z = 0) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let u = x - X, v = y - Y, w = z - Z; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); w *= w * (3 - 2 * w)
  const f = (a, b, k) => a + (b - a) * k
  return f(f(f(h3(X, Y, Z), h3(X + 1, Y, Z), u), f(h3(X, Y + 1, Z), h3(X + 1, Y + 1, Z), u), v), f(f(h3(X, Y, Z + 1), h3(X + 1, Y, Z + 1), u), f(h3(X, Y + 1, Z + 1), h3(X + 1, Y + 1, Z + 1), u), v), w)
}
export const nuvole = (x, y, z, n = 4) => { let s = 0, a = 0.5; for (let i = 0; i < n; i++) { s += a * rumore(x, y, z); x = x * 2.03 + 7.1; y = y * 2.03 + 3.3; z = z * 2.03 + 5.7; a *= 0.5 } return s / (1 - 2 * a) }

// ───────── Fondere forme: ogni forma è una distanza
export const F = {
  /** Osso con due raggi. */
  osso(a, b, r0, r1) { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = dx * dx + dy * dy + dz * dz || 1; return (x, y, z) => { const u = x - a[0], v = y - a[1], w = z - a[2]; let t = (u * dx + v * dy + w * dz) / l; t = t < 0 ? 0 : t > 1 ? 1 : t; const p = u - dx * t, q = v - dy * t, s = w - dz * t; return Math.sqrt(p * p + q * q + s * s) - (r0 + (r1 - r0) * t) } },
  uovo(c, r) { const m = Math.min(...r); return (x, y, z) => { const p = (x - c[0]) / r[0], q = (y - c[1]) / r[1], s = (z - c[2]) / r[2]; return (Math.sqrt(p * p + q * q + s * s) - 1) * m } },
  cassa(c, h, r) { return (x, y, z) => { const p = Math.abs(x - c[0]) - h[0] + r, q = Math.abs(y - c[1]) - h[1] + r, s = Math.abs(z - c[2]) - h[2] + r, a = Math.max(p, 0), b = Math.max(q, 0), d = Math.max(s, 0); return Math.sqrt(a * a + b * b + d * d) + Math.min(0, Math.max(p, q, s)) - r } },
}
const unisci = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25 }
/** Fonde le forme con raccordi morbidi; con `togli` scava. */
export const fondiForme = (L, k = 0.05, togli = [], kt = 0.02) => (x, y, z) => { let d = 1e9; for (const f of L) d = unisci(d, f(x, y, z), k); for (const f of togli) d = -unisci(-d, f(x, y, z), kt); return d }

/** Dal campo alla superficie: reti di superficie con i vertici riportati sulla forma e le normali vere. A fette, per non fermare il gioco. */
export function* scolpisciPiano(f, da, a, q) {
  const n = [0, 1, 2].map((i) => Math.ceil((a[i] - da[i]) / q) + 1), [X, Y, Z] = n, D = new Float32Array(X * Y * Z), id = (i, j, k) => i + X * (j + Y * k)
  for (let k = 0; k < Z; k++) { for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++) D[id(i, j, k)] = f(da[0] + i * q, da[1] + j * q, da[2] + k * q); yield }
  const V = new Int32Array(X * Y * Z).fill(-1), P = [], I = [], C = new Float32Array(8)
  for (let k = 0; k + 1 < Z; k++) { for (let j = 0; j + 1 < Y; j++) for (let i = 0; i + 1 < X; i++) {
    let m = 0; for (let c = 0; c < 8; c++) { C[c] = D[id(i + (c & 1), j + ((c >> 1) & 1), k + (c >> 2))]; if (C[c] < 0) m |= 1 << c } if (m === 0 || m === 255) continue
    let sx = 0, sy = 0, sz = 0, t = 0
    for (let c = 0; c < 8; c++) for (const b of [1, 2, 4]) if (!(c & b)) { const e = c | b; if ((C[c] < 0) !== (C[e] < 0)) { const w = C[c] / (C[c] - C[e]); sx += (c & 1) + (b === 1 ? w : 0); sy += ((c >> 1) & 1) + (b === 2 ? w : 0); sz += (c >> 2) + (b === 4 ? w : 0); t++ } }
    V[id(i, j, k)] = P.length / 3; P.push(da[0] + (i + sx / t) * q, da[1] + (j + sy / t) * q, da[2] + (k + sz / t) * q)
  } yield }
  for (let k = 1; k + 1 < Z; k++) { for (let j = 1; j + 1 < Y; j++) for (let i = 1; i + 1 < X; i++) {
    const d0 = D[id(i, j, k)] < 0, quad = (a, b, c, d, giro) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (giro) I.push(a, b, c, a, c, d); else I.push(a, c, b, a, d, c) }
    if (d0 !== D[id(i + 1, j, k)] < 0) quad(V[id(i, j - 1, k - 1)], V[id(i, j, k - 1)], V[id(i, j, k)], V[id(i, j - 1, k)], d0)
    if (d0 !== D[id(i, j + 1, k)] < 0) quad(V[id(i - 1, j, k - 1)], V[id(i - 1, j, k)], V[id(i, j, k)], V[id(i, j, k - 1)], d0)
    if (d0 !== D[id(i, j, k + 1)] < 0) quad(V[id(i - 1, j - 1, k)], V[id(i, j - 1, k)], V[id(i, j, k)], V[id(i - 1, j, k)], d0)
  } }
  const N = new Float32Array(P.length), e = q * 0.35
  for (let v = 0; v < P.length; v += 3) {
    for (let g = 0; g < 2; g++) { const x = P[v], y = P[v + 1], z = P[v + 2], d = f(x, y, z), a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e), l = Math.hypot(a, b, c) || 1; if (!g) { const s = Math.max(-q, Math.min(q, d)); P[v] -= a / l * s; P[v + 1] -= b / l * s; P[v + 2] -= c / l * s } else { N[v] = a / l; N[v + 1] = b / l; N[v + 2] = c / l } }
    if (v % 900 === 0) yield
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setIndex(I); return g
}
export function scolpisci(...q) { const G = scolpisciPiano(...q); let r = G.next(); while (!r.done) r = G.next(); return r.value }

/** Il dritto fuori: per i solidi lo dice il volume, per i fogli si guarda da sopra. */
function raddrizza(P, I, chiusa) {
  let cx = 0, cy = 0, cz = 0, V = 0, A = 0, Y = 0; const n = P.length / 3; for (let i = 0; i < P.length; i += 3) { cx += P[i] / n; cy += P[i + 1] / n; cz += P[i + 2] / n }
  for (let t = 0; t < I.length; t += 3) { const [a, b, c] = [I[t] * 3, I[t + 1] * 3, I[t + 2] * 3], ax = P[a] - cx, ay = P[a + 1] - cy, az = P[a + 2] - cz, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; V += ax * nx + ay * ny + az * nz; A += Math.hypot(nx, ny, nz); Y += ny }
  const pieno = V / (A ** 1.5 || 1); if (Math.abs(pieno) > 0.02 ? pieno < 0 : !chiusa && Y < 0) for (let t = 0; t < I.length; t += 3) { const q = I[t + 1]; I[t + 1] = I[t + 2]; I[t + 2] = q }
}
/** Una superficie da due coordinate 0..1: f(u, v) → [x, y, z]. chiusa: u gira in tondo. */
export function velo(f, nu, nv, chiusa = true) {
  const P = [], I = [], U = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { P.push(...f(i / nu, j / nv)); U.push(i / nu, j / nv) }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; I.push(a, b, c, b, d, c) }
  raddrizza(P, I, chiusa); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals()
  if (chiusa) { const n = g.attributes.normal; for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), b = a + nu, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z) || 1; n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l) } }
  return g
}
/** Al tornio: profilo [raggio, altezza] addolcito, dal basso verso l'alto. storto(angolo, t, r) ritocca il raggio. */
export function tornio(punti, { lati = 40, giri = 0, storto = null, duro = false } = {}) {
  const c = new THREE.CatmullRomCurve3(punti.map(([r, y]) => new THREE.Vector3(r, y, 0)), false, 'centripetal'), nv = giri || (duro ? punti.length - 1 : punti.length * 5), p = new THREE.Vector3()
  return velo((u, v) => { if (duro) { const k = Math.min(punti.length - 2, Math.floor(v * nv + 1e-6)), t = v * nv - k; p.set(punti[k][0] + (punti[k + 1][0] - punti[k][0]) * t, punti[k][1] + (punti[k + 1][1] - punti[k][1]) * t, 0) } else c.getPoint(v, p); const a = -u * Math.PI * 2, r = Math.max(0, storto ? storto(a, v, p.x) : p.x); return [Math.cos(a) * r, p.y, Math.sin(a) * r] }, lati, nv)
}
/** Palla modellata: r(direzione) in ogni verso. */
export const pallina = (r, nu = 40, nv = 26) => velo((u, v) => { const a = -u * Math.PI * 2, b = (v - 0.5) * Math.PI, d = [Math.cos(b) * Math.cos(a), Math.sin(b), Math.cos(b) * Math.sin(a)], k = typeof r === 'function' ? r(...d) : r; return [d[0] * k, d[1] * k, d[2] * k] }, nu, nv)
/** Un pezzo segato con gli spigoli stondati: due segmenti per spigolo, facce piane. */
export function pezzo(w, h, d, r = 0.006) {
  r = Math.min(r, w / 2.05, h / 2.05, d / 2.05); const P = [], N = [], I = [], s = Math.SQRT1_2
  // sulle tre coordinate: esterno-r, e lo smusso tondo con normali interpolate
  for (const [ax, u, v] of [[0, 1, 2], [1, 2, 0], [2, 0, 1]]) for (const l of [-1, 1]) {
    const H = [w / 2, h / 2, d / 2], base = P.length / 3, U = [-H[u], -H[u] + r, H[u] - r, H[u]], W = [-H[v], -H[v] + r, H[v] - r, H[v]]
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const p = [0, 0, 0], n = [0, 0, 0], bu = i === 0 ? -1 : i === 3 ? 1 : 0, bv = j === 0 ? -1 : j === 3 ? 1 : 0, q = bu && bv ? 1 / Math.sqrt(3) : s; p[u] = U[i] - (bu ? bu * r * (1 - q) : 0); p[v] = W[j] - (bv ? bv * r * (1 - q) : 0); p[ax] = l * (H[ax] - (bu || bv ? r * (1 - q) : 0)); n[ax] = l; n[u] = bu; n[v] = bv; const L = Math.hypot(...n); P.push(...p); N.push(n[0] / L, n[1] / L, n[2] / L) }
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const a = base + j * 4 + i, b = a + 1, c = a + 4, e = c + 1; if (l > 0) I.push(a, b, c, b, e, c); else I.push(a, c, b, b, c, e) }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g
}
/** Un filo o un ramo lungo una curva. */
export const filo = (punti, r, lati = 12, passi = 0) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punti.map((p) => new THREE.Vector3(...p))), passi || punti.length * 8, r, lati)

// ───────── La materia: colore per vertice, e dentro `grana` le coordinate della venatura, che cosa è e quanto è lucido
export const MATERIA = { liscio: 0, legno: 1, pasta: 2, vetro: 3 }
/** Un foglio che si vede da tutte e due le parti. */
export function duefacce(g) {
  const p = g.attributes.position, n = g.attributes.normal, N = p.count, P = new Float32Array(N * 6), M = new Float32Array(N * 6), I = [...g.index.array], k = I.length; P.set(p.array); P.set(p.array, N * 3); M.set(n.array); for (let i = 0; i < N * 3; i++) M[N * 3 + i] = -n.array[i]
  for (let t = 0; t < k; t += 3) I.push(I[t] + N, I[t + 2] + N, I[t + 1] + N); const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.BufferAttribute(P, 3)); r.setAttribute('normal', new THREE.BufferAttribute(M, 3)); r.setIndex(I); return r
}
/** Dà a una forma colore e materia. colore: testo o f(x, y, z, nx, ny, nz) → [r,g,b] lineari o testo. lungo: l'asse delle venature. */
export function materia(g, colore, { tipo = 'liscio', ruvido = 0.6, metallo = 0, lungo = null, scala = 1, seme = 0, doppio = false } = {}) {
  if (doppio) g = duefacce(g)
  if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i)); const p = g.attributes.position, n = g.attributes.normal, N = p.count, C = new Float32Array(N * 3), G = new Float32Array(N * 4), c = new THREE.Color(), fissa = typeof colore !== 'function' && new THREE.Color(colore)
  g.computeBoundingBox(); const B = g.boundingBox, L = [B.max.x - B.min.x, B.max.y - B.min.y, B.max.z - B.min.z], k = lungo ?? L.indexOf(Math.max(...L)), s1 = caso(seme * 3.7 + 1) * 7, s2 = caso(seme * 5.3 + 2) * 7
  for (let i = 0; i < N; i++) {
    const q = [p.getX(i), p.getY(i), p.getZ(i)], m = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))]
    if (fissa) c.copy(fissa); else { const z = colore(...q, n.getX(i), n.getY(i), n.getZ(i)); if (Array.isArray(z)) c.setRGB(...z); else c.set(z) } c.toArray(C, i * 3)
    // la venatura corre lungo il pezzo; di traverso si usa la coordinata che gira attorno
    const [a, b] = [0, 1, 2].filter((x) => x !== k), traverso = m[a] > m[b] ? q[b] + 0.31 : q[a]
    G[i * 4] = (traverso * 1.9 + s1) * scala; G[i * 4 + 1] = (q[k] * 0.42 + s2) * scala; if (tipo === 'pasta') { G[i * 4] = (m[1] > 0.6 ? q[0] : q[0] + q[2]) * 9 * scala + s1; G[i * 4 + 1] = (m[1] > 0.6 ? q[2] : q[1]) * 9 * scala + s2 } G[i * 4 + 2] = MATERIA[tipo]; G[i * 4 + 3] = Math.min(0.99, ruvido) + (metallo ? 1 : 0)
  }
  g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('grana', new THREE.BufferAttribute(G, 4)); for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'color', 'grana'].includes(a)) g.deleteAttribute(a)
  return g
}
export const fondiMaterie = (L) => mergeGeometries(L.flat(3).filter(Boolean))
export const poni = (g, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) => g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(...s)))

let _grana = null
/** Una tela sola: rosso e verde il legno (tinta e rilievo), blu le macchie, alfa le briciole. Si ripete senza cuciture. */
export function grana() {
  if (_grana) return _grana; const L = 256, d = new Uint8Array(L * L * 4), per = (x, y, fx, fy, s) => { // rumore che si chiude ai bordi
    const u = x / L * fx, v = y / L * fy, X = Math.floor(u), Y = Math.floor(v); let a = u - X, b = v - Y; a *= a * (3 - 2 * a); b *= b * (3 - 2 * b); const h = (i, j) => h3(((i % fx) + fx) % fx, ((j % fy) + fy) % fy, s); return (h(X, Y) * (1 - a) + h(X + 1, Y) * a) * (1 - b) + (h(X, Y + 1) * (1 - a) + h(X + 1, Y + 1) * a) * b }
  for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
    let sx = x + 16 * (per(x, y, 4, 2, 1) - 0.5) + 5 * (per(x, y, 9, 5, 2) - 0.5), nodo = 0
    for (const [a, b, r] of [[70, 60, 13], [190, 170, 9]]) { let u = x - a, v = (y - b) * 0.55; u -= Math.round(u / L) * L; v -= Math.round(v / (L * 0.55)) * L * 0.55; const q = Math.exp(-(u * u + v * v) / (r * r)); nodo = Math.max(nodo, q); sx += Math.sign(u || 1) * 16 * Math.exp(-(u * u + v * v) / (r * r * 5)) }
    const giri = 0.5 + 0.5 * Math.sin(sx / L * Math.PI * 2 * 11 + 3 * per(x, y, 3, 2, 3)), fibra = per(x, y, 96, 5, 4) * 0.6 + per(x, y, 128, 11, 5) * 0.4, poro = per(x, y, 110, 16, 6) > 0.86 ? 1 : 0, crepa = Math.max(0, 1 - Math.abs(per(x, y, 7, 2, 7) - 0.5) * 60) * (per(x, y, 5, 4, 8) > 0.6 ? 1 : 0), i = (y * L + x) * 4
    d[i] = 255 * Math.min(1, Math.max(0, 0.36 + 0.3 * giri ** 1.6 + 0.3 * fibra - 0.18 * poro - 0.4 * nodo - 0.35 * crepa)); d[i + 1] = 255 * Math.min(1, Math.max(0, 0.45 + 0.22 * giri + 0.36 * (fibra - 0.5) - 0.24 * poro - 0.5 * crepa - 0.1 * nodo))
    d[i + 2] = 255 * (0.5 * per(x, y, 8, 8, 9) + 0.3 * per(x, y, 19, 19, 10) + 0.2 * per(x, y, 43, 43, 11)); d[i + 3] = 255 * (0.45 * per(x, y, 26, 26, 12) + 0.35 * per(x, y, 61, 61, 13) + 0.2 * per(x, y, 120, 120, 14))
  }
  const t = (_grana = new THREE.DataTexture(d, L, L)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t
}
/** La materia da mettere addosso alle forme. lampade: luci calde vicine [[x, y, z, forza]...] in coordinate dell'oggetto, senza accendere luci vere. */
export function ricco({ lampade = [], ...resto } = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, envMapIntensity: 1.15, ...resto }), n = lampade.length; m.userData.lampade = { value: lampade.map((l) => new THREE.Vector4(...l)) }; m.userData.acceso = { value: 1 }
  m.onBeforeCompile = (s) => {
    s.uniforms.tGrana = { value: grana() }; if (n) { s.uniforms.uLamp = m.userData.lampade; s.uniforms.uAcceso = m.userData.acceso }
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 grana; varying vec4 vGr; varying vec3 vQui, vNq;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGr=grana; vQui=position; vNq=normal;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform sampler2D tGrana; varying vec4 vGr; varying vec3 vQui, vNq; ${n ? `uniform vec4 uLamp[${n}]; uniform float uAcceso;` : ''}
      float gLegno, gPasta, gVetro; float gAlto(vec4 g){ return g.g*gLegno*.0022+g.a*gPasta*.0016; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      gLegno=1.-min(1.,abs(vGr.z-1.)); gPasta=1.-min(1.,abs(vGr.z-2.)); gVetro=max(0.,vGr.z-2.); vec4 G0=texture2D(tGrana,vGr.xy);
      diffuseColor.rgb*=mix(1.,.42+1.05*G0.r,gLegno); diffuseColor.rgb*=mix(1.,.72+.36*G0.b+.24*G0.a,gPasta);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=fract(vGr.w)+gLegno*(.12-.25*G0.g);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=step(1.,vGr.w);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec2 gx=dFdx(vGr.xy), gy=dFdy(vGr.xy); float h0=gAlto(G0), hx=gAlto(texture2D(tGrana,vGr.xy+gx))-h0, hy=gAlto(texture2D(tGrana,vGr.xy+gy))-h0; vec3 px=dFdx(-vViewPosition), py=dFdy(-vViewPosition), r1=cross(py,normal), r2=cross(normal,px); float det=dot(px,r1)*faceDirection; normal=normalize(abs(det)*normal-sign(det)*(hx*r1+hy*r2)); }
      float gBordo=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.2); diffuseColor.rgb*=mix(1.,mix(1.05,.1,gBordo),gVetro);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      totalEmissiveRadiance+=diffuseColor.rgb*gVetro*.16*(1.-gBordo);
      ${n ? `for(int i=0;i<${n};i++){ vec3 l=uLamp[i].xyz-vQui; float d2=dot(l,l); totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.56,.22)*uLamp[i].w*uAcceso*(.3+.7*max(0.,dot(vNq,l/sqrt(d2))))/(.12+d2*2.4); }` : ''}`)
  }
  m.customProgramCacheKey = () => `ricco${n}`; return m
}
/** Vetro sottile: trasparente di fronte, pieno di riflessi sui bordi. */
export function cristallo(spesso = false) {
  const m = new THREE.MeshStandardMaterial({ color: 0xf2f8ff, roughness: 0.035, metalness: 0, transparent: true, depthWrite: false, envMapIntensity: 1.7, side: THREE.DoubleSide })
  // Nei recipienti torniti le pareti sono doppie. Alle incidenze radenti
  // si allunga il cammino nel vetro. Attenuare la luce diffusa lascia
  // intatti i riflessi del cielo anche davanti alla neve in pieno sole.
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `
    float bordo=pow(clamp(1.-abs(dot(normal,normalize(vViewPosition))),0.,1.),2.4);
    float luce=max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b);
    ${spesso ? `
      outgoingLight -= totalDiffuse * mix(vec3(.79,.71,.67),vec3(.98,.95,.93),sqrt(bordo));
      diffuseColor.a=clamp(.065+.62*bordo+max(0.,luce-.95)*.55,0.,.94);
    ` : 'diffuseColor.a=clamp(.02+.5*bordo+max(0.,luce-.95)*.8,0.,.95);'}
#include <opaque_fragment>`) }
  m.customProgramCacheKey = () => spesso ? 'cristallo-spesso' : 'cristallo'; return m
}
