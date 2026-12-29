// Lamiera curva per i mezzi grandi: una pianta chiusa (muso bombato, spigoli tondi) alzata lungo un profilo, coi vani di vetri, porte e ruote tagliati netti sulla superficie.
// Le coordinate sulla lamiera sono (s, v): s metri lungo il giro, 0 a metà del muso e positivo verso sinistra (+x); v l'altezza, e oltre la gronda i metri sul tetto.
//   lamiera({ X, davanti, dietro, bomba, raggio, ... })   P(s, v, fuori) → punto · lato(z, sinistra) → s sul fianco
//   ritaglia(P, vani, …)                                  la maglia con i vani aperti, o quella che riempie un vano
//   contorno(P, vano, sezione)                            guarnizioni, cornici, labbri dei passaruota
import * as THREE from 'three'

export function lamiera({ X, davanti, dietro, bomba = 0.12, raggio = 0.34, coda = 0.2, gronda = 2.62, tondo = 0.2, colmo = 0.07, rientra = () => 0, inclina = () => 0 }) {
  const M = [], fine = (davanti + dietro) / 2, arco = (cx, cz, r, a0, a1, n) => { for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; M.push([cx + Math.sin(a) * r, cz + Math.cos(a) * r, Math.sin(a), Math.cos(a)]) } }
  // mezzo giro, da metà muso a metà coda, dalla parte sinistra; il muso è un arco largo che entra tangente nello spigolo
  const L = X - raggio, piega = 2 * Math.atan2(bomba, L), R = bomba > 0.001 ? L / Math.sin(piega) : 1e6; for (let i = 0; i <= 10; i++) { const a = piega * i / 10; M.push([R * Math.sin(a), davanti - R + R * Math.cos(a), Math.sin(a), Math.cos(a)]) }
  { const cx = R * Math.sin(piega) - raggio * Math.sin(piega), cz = davanti - R + R * Math.cos(piega) - raggio * Math.cos(piega), k = (X - cx) / raggio; arco(0, 0, 1, piega, Math.PI / 2, 12); for (const p of M.slice(-13)) { p[0] = cx + p[0] * raggio * (1 + (k - 1) * p[2]); p[1] = cz + p[1] * raggio } }
  arco(X - coda, dietro + coda, coda, Math.PI / 2, Math.PI, 8); M.push([0, dietro, 0, -1]); let s = 0; M.forEach((p, i) => { if (i) s += Math.hypot(p[0] - M[i - 1][0], p[1] - M[i - 1][1]); p[4] = s }); const giro = s
  const pianta = (t) => { const m = t < 0 ? -1 : 1, u = Math.min(giro, Math.abs(t)); let a = 0, b = M.length - 1; while (b - a > 1) { const c = (a + b) >> 1; if (M[c][4] <= u) a = c; else b = c } const p = M[a], q = M[b], k = (u - p[4]) / (q[4] - p[4] || 1), nx = p[2] + (q[2] - p[2]) * k, nz = p[3] + (q[3] - p[3]) * k, l = Math.hypot(nx, nz) || 1; return [m * (p[0] + (q[0] - p[0]) * k), p[1] + (q[1] - p[1]) * k, m * nx / l, nz / l] }
  const alto = gronda + tondo * Math.PI / 2, cima = alto + X, mezza = (davanti - dietro) / 2
  /** Il punto sulla lamiera; `fuori` metri lungo la normale di pianta (o in su, sul tetto). */
  const P = (s, v, fuori = 0) => {
    const [x, z, nx, nz] = pianta(s); let d = rientra(Math.min(v, gronda)) + inclina(Math.min(v, gronda)) * Math.max(0, nz) ** 2, y = v, a = 0; if (v > gronda) { a = Math.min(Math.PI / 2, (v - gronda) / tondo); d += tondo * (1 - Math.cos(a)); y = gronda + tondo * Math.sin(a) }
    d -= fuori * Math.cos(a); y += fuori * Math.sin(a); let px = x - nx * d, pz = z - nz * d; if (v > alto) { const q = Math.min(1, (v - alto) / X); px *= 1 - q; pz = fine + (pz - fine) * (1 - q * X / mezza); y += colmo * (1 - (1 - q) ** 2) } return [px, y, pz]
  }
  const zs = M.filter((p) => p[2] > 0.9999), s0 = zs[0][4], z0 = zs[0][1]
  return { P, giro, pianta, gronda, alto, cima, lato: (z, sinistra) => (sinistra ? 1 : -1) * (s0 + (z0 - z)), M, muso: s0 }
}

const caso = (a, b = 0) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n) }
/** Quanto si è fuori da un vano: meno di zero dentro. Un rettangolo con gli angoli tondi { s0, s1, v0, v1, r } o un arco { s, v, r }. */
export function fuori(q, s, v) { if (q.s !== undefined) return Math.hypot(s - q.s, v - q.v) - q.r; const r = q.r ?? 0.06, a = Math.abs(s - (q.s0 + q.s1) / 2) - (q.s1 - q.s0) / 2 + r, b = Math.abs(v - (q.v0 + q.v1) / 2) - (q.v1 - q.v0) / 2 + r; return Math.hypot(Math.max(0, a), Math.max(0, b)) + Math.min(0, Math.max(a, b)) - r }
const righe = (da, a, fissi, passo) => { const L = [da, a, ...fissi.filter((q) => q > da && q < a)].sort((p, q) => p - q), R = []; for (const q of L) if (!R.length || q - R.at(-1) > 0.004) R.push(q); R[R.length - 1] = a; const F = []; R.forEach((q, i) => { if (i) { const n = Math.ceil((q - R[i - 1]) / passo); for (let k = 1; k < n; k++) F.push(R[i - 1] + (q - R[i - 1]) * k / n) } F.push(q) }); return F }
const tagli = (vani, asse) => vani.flatMap((q) => { const L = []; if (q.s !== undefined) { const c = asse ? q.v : q.s; for (let i = -9; i <= 9; i++) L.push(c + q.r * Math.sin(i * Math.PI / 18)) } else { const [a, b] = asse ? [q.v0, q.v1] : [q.s0, q.s1], r = q.r ?? 0.06; for (const t of [0, 0.08, 0.3, 0.6, 1]) L.push(a + r * t, b - r * t) } return L })

/** Una pezza di lamiera fra s0…s1 e v0…v1 senza i vani, o (`solo`) quello che sta dentro un vano stretto di `margine`. `scosta` la porta in fuori o in dentro, `rovescio` la gira verso l'interno. */
export function ritaglia(C, o) { const G = ritaglio(C, o); let r; do r = G.next(); while (!r.done); return r.value }
/** Lo stesso a pezzetti, per le lamiere grandi: si ferma ogni tanto e lascia passare il fotogramma. */
export function* ritaglio(C, { s0 = -C.giro, s1 = C.giro, v0 = 0.3, v1 = C.cima, vani = [], solo = null, margine = 0, scosta = 0, rovescio = false, passo = 0.7, passoV = 0.4, pieghe = [] }) {
  const f = solo ? (s, v) => -fuori(solo, s, v) - margine : (s, v) => { let m = 9; for (const q of vani) m = Math.min(m, fuori(q, s, v)); return m - margine }, strette = solo ? [margine ? { ...solo, ...(solo.s !== undefined ? { r: solo.r - margine } : { s0: solo.s0 + margine, s1: solo.s1 - margine, v0: solo.v0 + margine, v1: solo.v1 - margine, r: Math.max(0.01, (solo.r ?? 0.06) - margine) }) } : solo] : vani
  if (solo) { const q = strette[0]; if (q.s !== undefined) { s0 = q.s - q.r; s1 = q.s + q.r; v0 = Math.max(v0, q.v - q.r); v1 = q.v + q.r } else { s0 = q.s0; s1 = q.s1; v0 = q.v0; v1 = q.v1 } }
  const curva = C.M.filter((_, i) => i < C.M.length - 1).flatMap((p) => [p[4], -p[4]]), tondo = []; for (let i = 0; i <= 5; i++) tondo.push(C.gronda + (C.alto - C.gronda) * i / 5); for (let i = 1; i <= 5; i++) tondo.push(C.alto + (C.cima - C.alto) * i / 5)
  const S = righe(s0, s1, [...curva, ...tagli(strette, 0)], passo), V = righe(v0, v1, [...tondo, ...pieghe, ...tagli(strette, 1)], passoV), pos = [], nor = [], uv = [], ind = [], visti = new Map(), A = new THREE.Vector3(), B = new THREE.Vector3(), segno = rovescio ? -1 : 1
  const punto = (s, v) => { const k = Math.round(s * 4000) * 65536 + Math.round(v * 4000); let i = visti.get(k); if (i !== undefined) return i; i = pos.length / 3; visti.set(k, i); pos.push(...C.P(s, v, scosta)); const e = 0.004, a = C.P(s - e, v), b = C.P(s + e, v), c = C.P(s, v - e), d = C.P(s, Math.min(C.cima - 0.001, v + e)); A.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); B.set(d[0] - c[0], d[1] - c[1], d[2] - c[2]); A.cross(B); if (A.lengthSq() < 1e-14) A.set(0, 1, 0); A.normalize().multiplyScalar(segno); nor.push(A.x, A.y, A.z); uv.push(s / (2 * C.giro) + 0.5, v / C.cima); return i }
  const F = []; for (const s of S) { if (F.length % 16 === 15) yield; F.push(V.map((v) => f(s, v))) }
  for (let i = 0; i + 1 < S.length; i++) { if (i % 6 === 5) yield; for (let j = 0; j + 1 < V.length; j++) {
    const q = [[S[i], V[j], F[i][j]], [S[i + 1], V[j], F[i + 1][j]], [S[i + 1], V[j + 1], F[i + 1][j + 1]], [S[i], V[j + 1], F[i][j + 1]]], T = []
    if (q.every((p) => p[2] < 1e-5)) continue; for (let k = 0; k < 4; k++) { const a = q[k], b = q[(k + 1) % 4], da = a[2] >= -1e-5, db = b[2] >= -1e-5; if (da) T.push(punto(a[0], a[1])); if (da !== db) { const u = a[2] / (a[2] - b[2]); if (u > 0.002 && u < 0.998) T.push(punto(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u)) } }
    for (let k = 2; k < T.length; k++) if (T[0] !== T[k - 1] && T[k - 1] !== T[k] && T[0] !== T[k]) { if (rovescio) ind.push(T[0], T[k], T[k - 1]); else ind.push(T[0], T[k - 1], T[k]) }
  } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ind); return g
}

/** Il giro di un vano come fascia: `sezione` è una fila di [metri verso l'esterno del vano, metri in fuori dalla lamiera]. */
export function contorno(C, q, sezione, { v0 = -9, aperto = false } = {}) {
  const G = []; if (q.s !== undefined) { const n = 40; for (let i = 0; i <= n; i++) { const a = -0.62 + (Math.PI + 1.24) * i / n; if (q.v + Math.sin(a) * q.r >= v0 - 1e-6) G.push([q.s + Math.cos(a) * q.r, q.v + Math.sin(a) * q.r, Math.cos(a), Math.sin(a)]) } aperto = true } else {
    const r = q.r ?? 0.06; for (const [cs, cv, a0] of [[q.s1 - r, q.v1 - r, 0], [q.s0 + r, q.v1 - r, 1], [q.s0 + r, q.v0 + r, 2], [q.s1 - r, q.v0 + r, 3]]) { const prima = G.at(-1); if (prima) lungo(G, prima, [cs + r * Math.cos(a0 * Math.PI / 2), cv + r * Math.sin(a0 * Math.PI / 2)]); for (let i = 0; i <= 5; i++) { const a = (a0 + i / 5) * Math.PI / 2; G.push([cs + r * Math.cos(a), cv + r * Math.sin(a), Math.cos(a), Math.sin(a)]) } } lungo(G, G.at(-1), G[0]); G.push([...G[0]]) }
  function lungo(L, a, b) { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.12); for (let i = 1; i < n; i++) L.push([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2], a[3]]) }
  const pos = [], ind = [], n = sezione.length; for (const [s, v, ds, dv] of G) for (const [o, h] of sezione) pos.push(...C.P(s + ds * o, v + dv * o, h)); for (let i = 0; i + 1 < G.length; i++) for (let j = 0; j + 1 < n; j++) { const a = i * n + j, b = a + n; ind.push(a, a + 1, b, b, a + 1, b + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ind); const N = g.toNonIndexed(); N.computeVertexNormals(); void aperto; return liscia(N)
}
/** Normali lisce dove la piega è dolce, spigolo dove è netta. */
export function liscia(g, taglio = 0.72) {
  if (g.index) g = g.toNonIndexed(); g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal, K = new Map(), k = (i) => `${Math.round(p.getX(i) * 2000)},${Math.round(p.getY(i) * 2000)},${Math.round(p.getZ(i) * 2000)}`; for (let i = 0; i < p.count; i++) { const c = k(i); let l = K.get(c); if (!l) K.set(c, (l = [])); l.push(i) }
  const N = new Float32Array(p.count * 3), a = new THREE.Vector3(), b = new THREE.Vector3(), t = new THREE.Vector3(); for (const L of K.values()) for (const i of L) { a.fromBufferAttribute(n, i); t.set(0, 0, 0); for (const j of L) { b.fromBufferAttribute(n, j); if (a.dot(b) > taglio) t.add(b) } t.normalize(); N.set([t.x, t.y, t.z], i * 3) } g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); return g
}

/** La gomma d'inverno e il cerchio in acciaio di un mezzo pesante, col perno all'origine: { gomma, cerchio } come geometrie a colori. `dentro` rovescia la campana (asse dietro, gemellate). */
export function ruotaPesante(r, w, dentro = false) {
  const col = (g, h, scuro = null) => { if (g.index) g = g.toNonIndexed(); const c = new THREE.Color(h), d = new THREE.Color(scuro ?? h), a = [], p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = scuro === null ? 0 : caso(Math.round(p.getX(i) * 60), Math.round(p.getY(i) * 60) + Math.round(p.getZ(i) * 60) * 7); a.push(c.r + (d.r - c.r) * k, c.g + (d.g - c.g) * k, c.b + (d.b - c.b) * k) } g.setAttribute('color', new THREE.Float32BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g }
  const giro = (L, n = 48) => new THREE.LatheGeometry(L.map(([a, b]) => new THREE.Vector2(a, b)), n).rotateZ(-Math.PI / 2), h = w / 2, rc = r * 0.58, gomma = [], cerchio = [], unisci = (L) => { const n = L.reduce((s, g) => s + g.attributes.position.count, 0), G = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'color']) { const a = new Float32Array(n * 3); let o = 0; for (const g of L) { a.set(g.attributes[k].array, o); o += g.attributes[k].array.length } G.setAttribute(k, new THREE.BufferAttribute(a, 3)) } return G }
  const spalla = (m, x) => [[rc, -m * 0.72], [rc + 0.012, -m * 0.84], [rc + (r - rc) * 0.35, -m], [rc + (r - rc) * 0.62, -m * 1.0], [r - 0.045, -m * 0.93], [r - 0.018, -m * 0.84], [r - 0.014, 0], [r - 0.018, m * 0.84], [r - 0.045, m * 0.93], [rc + (r - rc) * 0.62, m], [rc + (r - rc) * 0.35, m], [rc + 0.012, m * 0.84], [rc, m * 0.72]].map(([a, b]) => [a, b + x])
  const ruote = dentro ? [[w * 0.42, w * 0.33], [w * 0.42, -w * 0.62]] : [[h, 0]]
  for (const [m, x] of ruote) { gomma.push(col(liscia(giro(spalla(m, x)), 0.5), 0x1a1c1e, 0x24272a)); const n = 38; for (let i = 0; i < n; i++) for (const [q, lar, o] of [[-0.66, 0.36, 0], [-0.21, 0.36, 0.5], [0.23, 0.36, 0.15], [0.67, 0.36, 0.62]]) gomma.push(col(new THREE.BoxGeometry(m * lar, 0.017, r * 2 * Math.PI / n * 0.70).rotateY(0.22 * Math.sign(q)).translate(x + q * m, r - 0.0085, 0).rotateX((i + o) * Math.PI * 2 / n), 0x202326, 0x2c3034)); for (const s of [1, -1]) gomma.push(col(new THREE.TorusGeometry(rc + (r - rc) * 0.55, 0.0035, 4, 48).rotateY(Math.PI / 2).translate(x + s * m * 1.0, 0, 0), 0x303437)) }
  const L = 0xb4b9bb, x1 = dentro ? w * 0.33 + w * 0.42 * 0.72 : h * 0.72, fondo = dentro ? x1 - 0.17 : x1 - 0.02; cerchio.push(col(liscia(giro([[rc + 0.004, x1 + 0.012], [rc - 0.012, x1 + 0.016], [rc - 0.022, x1 - 0.004], [rc - 0.03, x1 - 0.03], [rc - 0.045, fondo + (dentro ? 0.02 : -0.055)], [rc * 0.80, fondo + (dentro ? 0 : -0.045)], [rc * 0.56, fondo + (dentro ? -0.004 : 0.012)], [rc * 0.40, fondo + (dentro ? 0 : 0.02)], [rc * 0.40, fondo + 0.045], [rc * 0.33, fondo + 0.06], [0.001, fondo + 0.066]]), 0.6), L, 0x9aa0a3)); cerchio.push(col(giro([[rc, x1], [rc - 0.02, x1 - 0.03], [rc - 0.02, -h * (dentro ? 1.9 : 0.72)]]), 0x6d7376))
  for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, foro = new THREE.CylinderGeometry(rc * 0.105, rc * 0.105, 0.02, 14).rotateZ(Math.PI / 2).translate(fondo + (dentro ? 0.004 : -0.022), rc * 0.70, 0).rotateX(a); cerchio.push(col(foro, 0x0c0d0e)); cerchio.push(col(new THREE.TorusGeometry(rc * 0.11, 0.004, 5, 14).rotateY(Math.PI / 2).translate(fondo + (dentro ? 0.014 : -0.012), rc * 0.70, 0).rotateX(a), 0x8d9396)); cerchio.push(col(new THREE.CylinderGeometry(0.015, 0.017, 0.034, 6).rotateZ(-Math.PI / 2).translate(fondo + (dentro ? 0.012 : 0.03), rc * 0.485, 0).rotateX(a + 0.31), 0x5b6063)) }
  return { gomma: unisci(gomma), cerchio: unisci(cerchio) }
}

/** Un pannello luminoso a puntini, come quelli veri. */
export function puntini(testo, w, h, { colore = '#ffb52e', righe: n = 16 } = {}) {
  if (typeof document === 'undefined') return null; const m = Math.round(n * w / h), a = document.createElement('canvas'); a.width = m; a.height = n; const x = a.getContext('2d', { willReadFrequently: true }); if (!x?.getImageData) return null; x.fillStyle = '#000'; x.fillRect(0, 0, m, n); x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.textAlign = 'center'; x.font = `700 ${Math.round(n * 0.86)}px Arial, sans-serif`; x.fillText(testo, m / 2, n * 0.55, m * 0.96)
  const D = x.getImageData(0, 0, m, n).data, k = 12, c = document.createElement('canvas'); c.width = m * k; c.height = n * k; const y = c.getContext('2d'); y.fillStyle = '#060708'; y.fillRect(0, 0, c.width, c.height); for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const l = D[(j * m + i) * 4]; y.fillStyle = l > 110 ? colore : '#15120c'; y.beginPath(); y.arc((i + 0.5) * k, (j + 0.5) * k, k * 0.4, 0, 7); y.fill() } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t
}
