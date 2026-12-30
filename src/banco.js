// Il banco da lavoro: si costruisce pezzo per pezzo (tubi, scatole smussate, lastre, teli, cumuli di neve) e alla fine viene fuori una maglia sola.
// Gli spigoli sono sempre arrotondati: è la riga di luce sullo smusso che fa sembrare vera una cosa. `grado`: 2 da vicino, 1 a media distanza, 0 sagoma.
import { primoDavanti } from './primo-vertice.js'
import * as THREE from 'three'
import { SOSTANZE, TAGLIA, TRE, sostanza, tipografia } from './sostanze.js'

const PI2 = Math.PI * 2, C = new THREE.Color(), A = new THREE.Vector3(), B = new THREE.Vector3(), D = new THREE.Vector3(), N = new THREE.Vector3(), U = new THREE.Vector3(), W = new THREE.Vector3()
export const caso = (a, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v) }
const NEVE = '#eef2f9'
const colori = new Map() // colore → [r, g, b] lineari 0–255
const lin = (c) => { let q = colori.get(c); if (!q) { C.set(c); colori.set(c, (q = [C.r * 255, C.g * 255, C.b * 255])) } return q }

export class Banco {
  constructor(grado = 2, suolo = () => 0) {
    this.grado = grado; this.suolo = suolo; this.n = 0; this.k = 0; this.cap = 4096; this.P = new Float32Array(this.cap * 3); this.N = new Int8Array(this.cap * 4); this.T = new Float32Array(this.cap * 2); this.G = new Float32Array(this.cap * 4); this.C = new Uint8Array(this.cap * 4); this.O = new Int8Array(this.cap * 4); this.I = new Uint32Array(this.cap * 3)
    this.M = new THREE.Matrix4(); this.pila = []; this.t = { colore: '#ffffff', s: 'liscio', brina: 0, segni: 0, peso: 0, vento: null, tre: null }; this.rgb = lin('#ffffff'); this.so = 0; this.scarto = 0; this.bianco = tipografia().bianco; this.bu = (this.bianco.u0 + this.bianco.u1) / 2; this.bv = (this.bianco.v0 + this.bianco.v1) / 2
  }
  /** Da qui in poi: colore, sostanza, neve che ci si ferma sopra (0–1), segni, vento (x, y, z) → [dx, dy, dz, fase] in metri; tre: [fondo, scritta, filo], i colori di una stampa a tre tinte (sostanze.js). */
  con(colore, s = 'liscio', brina = 0, { segni = 0, peso = 0, vento = null, tre = null } = {}) { Object.assign(this.t, { colore, s, brina, segni, peso, vento, tre: tre && tre.map((c) => new THREE.Color(c).getHex()) }); this.rgb = lin(colore); this.so = SOSTANZE[s]; this.taglia = TAGLIA[this.so]; return this }
  /** Sposta il banco: posizione, giro (x, y, z) e, dentro f, tutto sta in quelle coordinate. */
  qui([x = 0, y = 0, z = 0], giro, f, scala = 1) { const [a = 0, b = 0, c = 0] = giro ?? []; this.pila.push(this.M); this.M = this.M.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(a, b, c, 'YXZ')), typeof scala === 'number' ? new THREE.Vector3(scala, scala, scala) : new THREE.Vector3(...scala))); f(this); this.M = this.pila.pop(); return this }
  /** Come qui(), ma per un pezzo di generatore: yield* B.dentro(pos, giro, function* () { … }). */
  *dentro(pos, giro, f) { let su; this.qui(pos, giro, () => { su = this.M }); this.pila.push(this.M); this.M = su; yield* f(this); this.M = this.pila.pop() }
  cresci() { const c = (this.cap *= 2); for (const [k, F, n] of [['P', Float32Array, 3], ['N', Int8Array, 4], ['T', Float32Array, 2], ['G', Float32Array, 4], ['C', Uint8Array, 4], ['O', Int8Array, 4]]) { const v = new F(c * n); v.set(this[k]); this[k] = v } }
  /** Un vertice: posizione, normale, trama (metri), stampa (0–1 nella zona, o niente). */
  v(x, y, z, nx, ny, nz, gu = 0, gv = 0, u, w, z0 = null) {
    if (this.n >= this.cap) this.cresci()
    const i = this.n++, e = this.M.elements, t = this.t; let o = null
    if (t.vento) o = t.vento(x, y, z)
    this.P[i * 3] = e[0] * x + e[4] * y + e[8] * z + e[12]; this.P[i * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; this.P[i * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]
    let a = e[0] * nx + e[4] * ny + e[8] * nz, b = e[1] * nx + e[5] * ny + e[9] * nz, c = e[2] * nx + e[6] * ny + e[10] * nz; const L = 127 / (Math.hypot(a, b, c) || 1); this.N[i * 4] = a * L; this.N[i * 4 + 1] = b * L; this.N[i * 4 + 2] = c * L
    if (u === undefined) { this.T[i * 2] = this.bu; this.T[i * 2 + 1] = this.bv } else if (z0) { this.T[i * 2] = z0.u0 + (z0.u1 - z0.u0) * u; this.T[i * 2 + 1] = z0.v0 + (z0.v1 - z0.v0) * w } else { this.T[i * 2] = u; this.T[i * 2 + 1] = w }
    this.G[i * 4] = gu / this.taglia + this.scarto; this.G[i * 4 + 1] = gv / this.taglia + this.scarto * 1.7; this.G[i * 4 + 2] = this.so + 16 * t.segni; this.G[i * 4 + 3] = t.peso
    const q = this.rgb; this.C[i * 4] = q[0] + 0.5; this.C[i * 4 + 1] = q[1] + 0.5; this.C[i * 4 + 2] = q[2] + 0.5; this.C[i * 4 + 3] = t.brina * 255
    if (o) { a = e[0] * o[0] + e[4] * o[1] + e[8] * o[2]; b = e[1] * o[0] + e[5] * o[1] + e[9] * o[2]; c = e[2] * o[0] + e[6] * o[1] + e[10] * o[2]; this.O[i * 4] = a * 254; this.O[i * 4 + 1] = b * 254; this.O[i * 4 + 2] = c * 254; this.O[i * 4 + 3] = (((o[3] ?? 0) % 1 + 1) % 1) * 127 }
    if (t.tre && u !== undefined) { const [f, c, n] = t.tre; this.G[i * 4 + 2] += 16 * TRE; this.G[i * 4 + 3] = c; for (const [k, su] of [16, 8, 0].entries()) { this.C[i * 4 + k] = f >> su & 255; this.O[i * 4 + k] = Math.round((n >> su & 255) / 255 * 254) - 127 } }
    return i
  }
  tri(a, b, c) { if (this.k + 3 > this.I.length) { const v = new Uint32Array(this.I.length * 2); v.set(this.I); this.I = v } this.I[this.k++] = a; this.I[this.k++] = b; this.I[this.k++] = c }
  quad(a, b, c, d) { this.tri(a, b, c); this.tri(a, c, d) }
  get lati() { return this.grado === 2 ? 1 : this.grado === 1 ? 0.6 : 0.4 }
  tondo(n) { return Math.max(3, Math.round(n * this.lati)) }

  /** Da mettere in uv: la neve svanisce a granelli verso l'orlo. f(u, v): 0 piena, 1 niente; g(u, v): la trama. */
  svanisce(f, g) { return (u, v) => { this.t.brina = Math.min(1, Math.max(0, f(u, v))); return g(u, v) } }

  /** Una superficie qualsiasi: p(u, v) → [x, y, z], con u e v da 0 a 1. Le normali vengono dalle differenze (cioè dalla forma vera). */
  griglia(nu, nv, p, { zona = null, metri = [1, 1], giro = false, rovescia = false, uv = null, stampa = null } = {}) {
    const W1 = nu + 1, Q = new Float32Array(W1 * (nv + 1) * 3), da = this.n
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = p(i / nu, j / nv), k = (j * W1 + i) * 3; Q[k] = q[0]; Q[k + 1] = q[1]; Q[k + 2] = q[2] }
    const s = rovescia ? -1 : 1
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const i0 = i ? i - 1 : giro ? nu - 1 : 0, i1 = i < nu ? i + 1 : giro ? 1 : nu, j0 = Math.max(0, j - 1), j1 = Math.min(nv, j + 1), a = (j * W1 + i0) * 3, b = (j * W1 + i1) * 3, c = (j0 * W1 + i) * 3, d = (j1 * W1 + i) * 3, k = (j * W1 + i) * 3
      let ux = Q[b] - Q[a], uy = Q[b + 1] - Q[a + 1], uz = Q[b + 2] - Q[a + 2]; if (ux * ux + uy * uy + uz * uz < 1e-10) { const o = (j < nv ? W1 : -W1) * 3; ux = Q[b + o] - Q[a + o]; uy = Q[b + o + 1] - Q[a + o + 1]; uz = Q[b + o + 2] - Q[a + o + 2] } // i poli, dove una fila intera è un punto solo
      const vx = Q[d] - Q[c], vy = Q[d + 1] - Q[c + 1], vz = Q[d + 2] - Q[c + 2]
      const u = i / nu, v = j / nv, g = uv ? uv(u, v) : [u * metri[0], v * metri[1]], st = zona ? (stampa ? stampa(u, v) : [u, v]) : null
      this.v(Q[k], Q[k + 1], Q[k + 2], (uy * vz - uz * vy) * s, (uz * vx - ux * vz) * s, (ux * vy - uy * vx) * s, g[0], g[1], st?.[0], st?.[1], zona === true ? null : zona)
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = da + j * W1 + i, b = a + 1, c = b + W1, d = a + W1; if (rovescia) this.quad(a, d, c, b); else this.quad(a, b, c, d) }
    return this
  }

  /** Una scatola dagli spigoli arrotondati. stampe: { davanti, dietro, sopra } porta una zona stampata su quella faccia. */
  scatola([w, h, d], [x = 0, y = 0, z = 0] = [], giro = null, r = 0.008, stampe = null) {
    const f = () => {
      this.scarto = caso(this.n, w * 7 + h) ; const X = w / 2, Y = h / 2, Z = d / 2; r = Math.min(r, X * 0.9, Y * 0.9, Z * 0.9); const n0 = this.n, P = (a, b, c, na, nb, nc, gu, gv, u, v, zo) => this.v(a, b, c, na, nb, nc, gu, gv, u, v, zo)
      // sei facce: assi (a = verso u, b = verso v); la vena del legno corre sul lato lungo
      const F = [[2, 1, 0, 1, 'davanti'], [2, -1, 0, 1, 'dietro'], [0, 1, 2, 1, 'destra'], [0, -1, 2, 1, 'sinistra'], [1, 1, 0, 2, 'sopra'], [1, -1, 0, 2, 'sotto']], M = [X, Y, Z]
      for (const [n, s, a, b, nome] of F) {
        const verso = (n === 2 ? s : n === 0 ? -s : s), zo = stampe?.[nome]
        for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          const c = [0, 0, 0], o = [0, 0, 0]; c[n] = M[n] * s; c[a] = p * verso * (M[a] - r); c[b] = q * (n === 1 ? -1 : 1) * (M[b] - r); o[n] = s; const lungo = M[a] > M[b]
          if (zo) P(...c, ...o, p * M[a], q * M[b], (p + 1) / 2, (q + 1) / 2, zo); else P(...c, ...o, lungo ? c[b] : c[a], lungo ? c[a] : c[b])
        }
        const i = this.n - 4; this.quad(i, i + 1, i + 2, i + 3)
      }
      // gli smussi uniscono i vertici delle facce: le normali diverse fanno il tondo
      if (r > 0.0005) {
        if (this.grado) { this.angoli(n0, F, X, Y, Z, r) }
      }
      this.scarto = 0
    }
    return giro || x || y || z ? this.qui([x, y, z], giro ?? [], f) : (f(), this)
  }
  angoli(n0, F, X, Y, Z, r) {
    // l'indice del vertice della faccia (asse n, segno s) nell'angolo (sx, sy, sz)
    const t = (this._tab ??= (() => { const T = {}; F.forEach(([n, s, a, b], k) => { const verso = n === 2 ? s : n === 0 ? -s : s; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([p, q], j) => { const c = [0, 0, 0]; c[n] = s; c[a] = p * verso; c[b] = q * (n === 1 ? -1 : 1); T[`${n}${c}`] = k * 4 + j }) }); return T })())
    const i = (n, x, y, z) => n0 + t[`${n}${[x, y, z]}`], gira = (a, b, c, d) => { // verso giusto: la normale media guarda fuori
      const P = this.P, q = (k, o) => P[k * 3 + o], ux = q(b, 0) - q(a, 0), uy = q(b, 1) - q(a, 1), uz = q(b, 2) - q(a, 2), vx = q(c, 0) - q(a, 0), vy = q(c, 1) - q(a, 1), vz = q(c, 2) - q(a, 2)
      const s = (uy * vz - uz * vy) * (this.N[a * 4] + this.N[c * 4]) + (uz * vx - ux * vz) * (this.N[a * 4 + 1] + this.N[c * 4 + 1]) + (ux * vy - uy * vx) * (this.N[a * 4 + 2] + this.N[c * 4 + 2]); if (d === undefined) { if (s > 0) this.tri(a, b, c); else this.tri(a, c, b) } else if (s > 0) this.quad(a, b, c, d); else this.quad(a, d, c, b) }
    for (const p of [-1, 1]) for (const q of [-1, 1]) {
      gira(i(1, -1, p, q), i(1, 1, p, q), i(2, 1, p, q), i(2, -1, p, q)); gira(i(0, p, -1, q), i(0, p, 1, q), i(2, p, 1, q), i(2, p, -1, q)); gira(i(0, p, q, -1), i(0, p, q, 1), i(1, p, q, 1), i(1, p, q, -1))
      for (const s of [-1, 1]) gira(i(0, p, q, s), i(1, p, q, s), i(2, p, q, s))
    }
  }

  /** Un tubo lungo i punti dati, con raggio r (o r(t)); chiude le estremità con un tappo tondo. */
  tubo(punti, r, lati = 10, { tappi = true, storta = 0, zona = null } = {}) {
    const n = punti.length, L = this.tondo(lati), R = typeof r === 'function' ? r : () => r; let lungo = 0; this.scarto = caso(this.n, 3); const da = this.n
    // il riferimento gira il meno possibile da un anello all'altro
    A.set(...punti[1]).sub(D.set(...punti[0])).normalize(); U.set(0, 1, 0); if (Math.abs(A.y) > 0.92) U.set(1, 0, 0); W.crossVectors(A, U).normalize(); U.crossVectors(W, A).normalize()
    for (let i = 0; i < n; i++) {
      const a = punti[Math.max(0, i - 1)], b = punti[Math.min(n - 1, i + 1)], p = punti[i]; B.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize()
      U.addScaledVector(B, -U.dot(B)).normalize(); W.crossVectors(B, U); if (i) lungo += Math.hypot(p[0] - punti[i - 1][0], p[1] - punti[i - 1][1], p[2] - punti[i - 1][2])
      const q = R(i / (n - 1)), giro = this.so === 11 ? this.taglia : Math.max(1, Math.round(PI2 * q / this.taglia * 2) / 2) * this.taglia
      for (let k = 0; k <= L; k++) { const g = k / L * PI2, c = Math.cos(g), s = Math.sin(g), nx = U.x * c + W.x * s, ny = U.y * c + W.y * s, nz = U.z * c + W.z * s; this.v(p[0] + nx * q, p[1] + ny * q, p[2] + nz * q, nx, ny, nz, k / L * giro, lungo, zona ? k / L : undefined, zona ? i / (n - 1) : undefined, zona) }
    }
    const S = L + 1; for (let i = 0; i + 1 < n; i++) for (let k = 0; k < L; k++) { const a = da + i * S + k; this.quad(a, a + 1, a + 1 + S, a + S) }
    if (tappi && this.grado && L > 3) for (const e of [0, n - 1]) { const p = punti[e], o = punti[e ? n - 2 : 1]; B.set(p[0] - o[0], p[1] - o[1], p[2] - o[2]).normalize(); const q = R(e ? 1 : 0), h = Math.min(q * 0.35, 0.02), c = this.v(p[0] + B.x * h, p[1] + B.y * h, p[2] + B.z * h, B.x, B.y, B.z), g = da + e * S; for (let k = 0; k < L; k++) if (e) this.tri(g + k, g + k + 1, c); else this.tri(g + k + 1, g + k, c) }
    this.scarto = 0; return this
  }
  /** Un tubo piegato dolcemente: la curva passa per tutti i punti. */
  curvo(punti, r, lati = 10, passi = 5, altro) {
    const n = Math.max(1, Math.round(passi * this.lati)), P = (i) => punti[Math.max(0, Math.min(punti.length - 1, i))], out = []
    for (let i = 0; i + 1 < punti.length; i++) for (let k = 0; k < n; k++) { const t = k / n, a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2); out.push([0, 1, 2].map((q) => { const m = (c[q] - a[q]) * 0.42, w = (d[q] - b[q]) * 0.42; return b[q] * (1 + 2 * t) * (1 - t) ** 2 + m * t * (1 - t) ** 2 + c[q] * t * t * (3 - 2 * t) + w * t * t * (t - 1) })) }
    out.push(punti.at(-1)); return this.tubo(out, r, lati, altro)
  }
  palo(x, z, y0, y1, r, lati = 12) { return this.tubo([[x, y0, z], [x, y1, z]], r, lati) }
  /** Una fune che pende fra due punti. */
  fune(a, b, r, pancia = 0.1, passi = 8, lati = 5) { const n = Math.max(2, this.grado === 2 ? passi : passi >> 1); return this.tubo(Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - pancia * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t] }), r, lati, { tappi: false }) }
  /** Un solido tornito attorno a y: profilo [[raggio, y], …]; un punto ripetuto fa uno spigolo vivo. */
  tornio(profilo, lati = 20, dove = [0, 0, 0], giro = [], { zona = null, avvolta = null } = {}) {
    // avvolta: [y0, y1], la stampa gira attorno al pezzo e va da y0 a y1; senza, è vista da sopra
    // il profilo si può dare dal basso o dall'alto: la pelle guarda sempre fuori
    let area = 0; for (let i = 1; i < profilo.length; i++) area += (profilo[i][0] + profilo[i - 1][0]) * (profilo[i][1] - profilo[i - 1][1]); if (area < 0) profilo = [...profilo].reverse()
    return this.qui(dove, giro, () => {
      const L = this.tondo(lati), da = this.n, S = L + 1; let s = 0
      profilo.forEach(([r, y], i) => {
        if (i) s += Math.hypot(r - profilo[i - 1][0], y - profilo[i - 1][1])
        const uguale = (a, b) => a && b && Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-6; let a = profilo[i - 1], b = profilo[i + 1]; if (!a || uguale(a, profilo[i])) a = profilo[i]; if (!b || uguale(b, profilo[i])) b = profilo[i]
        const ny = -(b[0] - a[0]), nr = b[1] - a[1], giri = Math.max(1, Math.round(PI2 * r / this.taglia)) * this.taglia
        for (let k = 0; k <= L; k++) { const g = k / L * PI2, c = Math.cos(g), z = Math.sin(g); this.v(r * c, y, r * z, nr * c, ny, nr * z, k / L * giri, s, zona ? (avvolta ? k / L : 0.5 + r * z / (this.rz ?? 1) / 2) : undefined, zona ? (avvolta ? (y - avvolta[0]) / (avvolta[1] - avvolta[0]) : 0.5 + r * c / (this.rz ?? 1) / 2) : undefined, zona) }
      })
      for (let i = 0; i + 1 < profilo.length; i++) for (let k = 0; k < L; k++) { const a = da + i * S + k; this.quad(a, a + S, a + S + 1, a + 1) }
    })
  }
  disco(r, dove, giro, zona, lati = 28) { return this.qui(dove, giro, () => { const L = this.tondo(lati), c = this.v(0, 0, 0, 0, 0, 1, 0, 0, zona ? 0.5 : undefined, 0.5, zona); for (let k = 0; k <= L; k++) { const g = k / L * PI2, x = Math.cos(g), y = Math.sin(g); this.v(x * r, y * r, 0, 0, 0, 1, x * r, y * r, zona ? 0.5 + x / 2 : undefined, 0.5 + y / 2, zona); if (k) this.tri(c, c + k, c + k + 1) } }) }

  /** Una lastra sagomata: contorno di punti [x, y] in senso antiorario, spessa `d`, con il bordo tondo; stampa davanti e dietro. */
  lastra(contorno, d, { davanti = null, dietro = null, riquadro = null, orlo = null, r = 0.003 } = {}) {
    const n = contorno.length, x0 = riquadro?.[0] ?? Math.min(...contorno.map((p) => p[0])), x1 = riquadro?.[2] ?? Math.max(...contorno.map((p) => p[0])), y0 = riquadro?.[1] ?? Math.min(...contorno.map((p) => p[1])), y1 = riquadro?.[3] ?? Math.max(...contorno.map((p) => p[1])), Z = d / 2
    const mx = contorno.reduce((s, p) => s + p[0], 0) / n, my = contorno.reduce((s, p) => s + p[1], 0) / n, t = { ...this.t }, facce = []
    const shape = (this.convessa !== false) ? null : THREE.ShapeUtils.triangulateShape(contorno.map(([a, b]) => new THREE.Vector2(a, b)), [])
    for (const s of [1, -1]) {
      const zo = s > 0 ? davanti : dietro, da = this.n, vena = this.so === 5; if (!zo && (davanti || dietro)) this.con(orlo?.[0] ?? t.colore, orlo?.[1] ?? t.s, t.brina, { ...t, segni: t.segni & ~10 }) // il dorso senza stampa ha il colore del bordo
      const vt = (x, y) => this.v(x, y, s * Z, 0, 0, s, vena ? y : x, vena ? x : y, zo ? (s > 0 ? x - x0 : x1 - x) / (x1 - x0) : undefined, (y - y0) / (y1 - y0), zo)
      if (!shape) vt(mx, my); for (const [x, y] of contorno) vt(x + (mx - x) * r / (Math.hypot(mx - x, my - y) || 1), y + (my - y) * r / (Math.hypot(mx - x, my - y) || 1)); facce.push(shape ? da : da + 1)
      if (shape) for (const [a, b, c] of shape) s > 0 ? this.tri(da + a, da + b, da + c) : this.tri(da + a, da + c, da + b); else for (let k = 0; k < n; k++) { const a = da + 1 + k, b = da + 1 + (k + 1) % n; s > 0 ? this.tri(da, a, b) : this.tri(da, b, a) }
      this.con(t.colore, t.s, t.brina, t)
    }
    if (orlo) this.con(orlo[0], orlo[1] ?? t.s, orlo[2] ?? t.brina, { ...t, segni: t.segni & ~10 }); let lungo = 0; const da = this.n
    for (let k = 0; k <= n; k++) { const p = contorno[k % n], a = contorno[(k + n - 1) % n], b = contorno[(k + 1) % n], nx = b[1] - a[1], ny = a[0] - b[0]; if (k) lungo += Math.hypot(p[0] - a[0], p[1] - a[1]); for (const z of [Z, -Z]) this.v(p[0], p[1], z * 0.9, nx, ny, z * 6, lungo, z) }
    for (let k = 0; k < n; k++) { const a = da + k * 2; this.quad(a, a + 1, a + 3, a + 2); if (this.grado > 1) { const i = facce[0] + k, j = facce[0] + (k + 1) % n; this.quad(i, a, a + 2, j); const p = facce[1] + k, q = facce[1] + (k + 1) % n; this.quad(p, q, a + 3, a + 1) } }
    Object.assign(this.t, t); this.con(t.colore, t.s, t.brina, t); return this
  }

  /** Una carrozzeria: sezioni { z, y0, y1, w0, w1, r } (fondo e tetto larghi w0 e w1, spigoli tondi r) unite da pelle liscia, con le testate smussate. */
  carena(sezioni, { k = 4, testate = [0.04, 0.04], x = 0, zona = null } = {}) {
    k = Math.max(1, Math.round(k * this.lati)); const S = [], stringi = (q, d, z) => ({ z, y0: q.y0 + d, y1: q.y1 - d, w0: q.w0 - 2 * d, w1: q.w1 - 2 * d, r: Math.max(0.004, q.r - d * 0.6) }), a = sezioni[0], b = sezioni.at(-1), [ta, tb] = testate
    if (ta) S.push(stringi(a, ta, a.z), stringi(a, ta * 0.3, a.z + ta * 0.3 * Math.sign(b.z - a.z)), { ...a, z: a.z + ta * Math.sign(b.z - a.z) }); else S.push(a); S.push(...sezioni.slice(1, -1)); if (tb) S.push({ ...b, z: b.z - tb * Math.sign(b.z - a.z) }, stringi(b, tb * 0.3, b.z - tb * 0.3 * Math.sign(b.z - a.z)), stringi(b, tb, b.z)); else S.push(b)
    const giro = (q) => { const p = [], h = q.y1 - q.y0, r = Math.min(q.r, h * 0.49, q.w0 * 0.49, q.w1 * 0.49), A = [[1, q.y1, q.w1, 0], [-1, q.y1, q.w1, 0.25], [-1, q.y0, q.w0, 0.5], [1, q.y0, q.w0, 0.75]]; for (const [s, y, w, g0] of A) for (let i = 0; i <= k; i++) { const g = (g0 + i / k * 0.25) * PI2; p.push([x + s * (w / 2 - r) + Math.cos(g) * r, (y === q.y1 ? y - r : y + r) + Math.sin(g) * r, q.z]) } p.push(p[0]); return p }
    const R = S.map(giro), nu = R[0].length - 1; this.scarto = caso(this.n, 5); const verso = b.z > a.z
    this.griglia(nu, S.length - 1, (u, v) => R[Math.round(v * (S.length - 1))][Math.round(u * nu)], { giro: true, rovescia: !verso, uv: (u, v) => { const p = R[Math.round(v * (S.length - 1))][Math.round(u * nu)]; return [p[2], Math.abs(p[0] - x) > Math.abs(p[1]) ? p[1] : p[0] + p[1]] } })
    for (const e of [0, 1]) { const Q = R[e ? S.length - 1 : 0], q = S[e ? S.length - 1 : 0], n = (e ? 1 : -1) * (verso ? 1 : -1), c = this.v(x, (q.y0 + q.y1) / 2, q.z, 0, 0, n, 0, 0), i0 = this.n; for (const p of Q) this.v(...p, 0, 0, n, p[0], p[1]); for (let i = 0; i < nu; i++) n > 0 ? this.tri(c, i0 + i, i0 + i + 1) : this.tri(c, i0 + i + 1, i0 + i) }
    this.scarto = 0; return this
  }
  /** Un anello di tubo (toro) attorno a z. */
  anello(R, r, [x, y, z] = [0, 0, 0], giro = null, lati = 24, sez = 6) { const L = Math.max(6, Math.round(lati * (this.lati + 1) / 2)); return this.qui([x, y, z], giro ?? [], () => this.tubo(Array.from({ length: L + 1 }, (_, i) => [Math.cos(i / L * PI2) * R, Math.sin(i / L * PI2) * R, 0]), r, sez, { tappi: false })) }
  /** Un'etichetta curva appoggiata su un cilindro (asse y) di raggio r: da angolo a0 a a1 (0 = verso +z), quote y0–y1. */
  etichetta(zona, r, a0, a1, y0, y1, passi = 10) { return this.griglia(Math.max(3, Math.round(passi * this.lati)), 1, (u, v) => { const a = a0 + (a1 - a0) * u; return [Math.sin(a) * r, y0 + (y1 - y0) * v, Math.cos(a) * r] }, { zona, metri: [(a1 - a0) * r, y1 - y0] }) }

  // ───────── Minuterie
  /** Una vite a testa tonda con la rondella, rivolta verso +z. */
  bullone(x, y, z, r = 0.012, giro = null) { if (this.grado < 2) return this; const t = { ...this.t }; this.con('#c3c8cc', 'zinco'); this.qui([x, y, z], giro ?? [], () => { this.tornio([[0, 0.9 * r], [0.55 * r, 0.8 * r], [0.8 * r, 0.4 * r], [0.82 * r, 0.18 * r], [0.82 * r, 0.18 * r], [1.35 * r, 0.16 * r], [1.4 * r, 0]], 8, [0, 0, 0], [Math.PI / 2, 0, 0]) }); this.con(t.colore, t.s, t.brina, t); return this }
  /** La fascetta che stringe un palo di raggio r (asse y) e tiene un cartello davanti (+z). */
  fascetta(y, r, x = 0, z = 0) { if (!this.grado) return this; const t = { ...this.t }; this.con('#b4babf', 'zinco'); this.tornio([[r + 0.001, y - 0.016], [r + 0.0055, y - 0.015], [r + 0.0055, y + 0.015], [r + 0.001, y + 0.016]], 14, [x, 0, z]); for (const l of [-1, 1]) { this.scatola([0.022, 0.03, 0.03], [x + l * (r + 0.012), y, z + 0.004], null, 0.003); this.bullone(x + l * (r + 0.012), y, z - 0.012, 0.008, [0, Math.PI, 0]) } this.con(t.colore, t.s, t.brina, t); return this }
  /** La neve che si è posata su una superficie piana: gonfia in mezzo, tonda ai bordi, che sporge appena. */
  cappello([w, d], [x, y, z], giro = null, alto = 0.07, seme = 1) {
    if (this.grado > 1 && Math.min(w, d) < 0.085 && Math.max(w, d) > 0.25) return this.filo([w, d], [x, y, z], giro, alto, seme)
    const t = { ...this.t }; this.con(NEVE, 'neve', 0); const nu = Math.max(4, Math.min(22, Math.round((w / 0.09 + 4) * this.lati))), nv = Math.max(4, Math.min(14, Math.round((d / 0.07 + 5) * this.lati))), R = Math.min(w, d) / 2
    this.qui([x, y, z], giro ?? [], () => this.griglia(nu + 2, nv + 2, (u, v) => {
      const i = u * (nu + 2), j = v * (nv + 2), f = (q, n) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, (q - 1) / n))), U0 = f(i, nu), V0 = f(j, nv), bordo = i < 0.5 || j < 0.5 || i > nu + 1.5 || j > nv + 1.5
      const a = Math.min(U0, 1 - U0) * w, b = Math.min(V0, 1 - V0) * d, giu = (q, r) => Math.sqrt(Math.max(0, 1 - (1 - Math.min(1, q / r)) ** 2)), ka = giu(a, R), kb = giu(b, R), X = (U0 - 0.5) * w * (1 - 0.14 * (1 - kb) * 2 * R / w), Z = (V0 - 0.5) * d * (1 - 0.14 * (1 - ka) * 2 * R / d)
      const k = (ka * kb) ** 0.55, onda = 0.86 + 0.2 * Math.sin(X * 5.3 + seme * 7) * Math.sin(X * 2.1 + Z * 4 + seme) + 0.07 * Math.sin(X * 17 + seme * 3 + Z * 11), fuori = 0.010 * (1 + Math.sin(X * 9 + Z * 7 + seme)), m = bordo ? 0.985 : 1 + 0.02 * (1 - k)
      return [X * m * (1 + fuori / w), bordo ? -0.014 : k * alto * onda + 0.005, Z * m * (1 + fuori / d)]
    }, { metri: [w, d], rovescia: true })); this.con(t.colore, t.s, t.brina, t); return this
  }
  /** La neve su un bordo sottile (lamiera, asse, cornice): un cordone irregolare che sporge, si assottiglia, manca a tratti e muore alle punte. */
  filo([w, d], [x, y, z], giro = null, alto = 0.03, seme = 1) {
    const t = { ...this.t }, lungo = Math.max(w, d), stretto = Math.min(w, d), n = Math.min(64, Math.round(lungo / 0.03) + 6), k = 7; this.con(NEVE, 'neve', 0)
    const o = (s, f, p) => 0.5 + 0.5 * Math.sin(s * f + seme * p + 1.7 * Math.sin(s * f * 0.37 + seme * 1.9)), vivo = (u) => { const s = u * lungo, q = Math.min(u, 1 - u) * lungo, manca = o(s, 4.3, 2.1) * 0.55 + o(s, 9.7, 3.7) * 0.45; return Math.sqrt(Math.min(1, q / 0.05 / (0.7 + o(seme, 3, u > 0.5 ? 5 : 7)))) * Math.min(1, Math.max(0.10, (manca - 0.13) * 5)) * (0.55 + 0.35 * o(s, 13, 1.3) + 0.20 * o(s, 29, 4.1) + 0.05 * o(s, 61, 2.7)) }
    this.qui([x, y, z], giro ?? [], () => this.griglia(n, k, (u, v) => {
      const s = (u - 0.5) * lungo, e = vivo(u), a = v * Math.PI, fuori = 0.5 * stretto + 0.012 * e * (0.6 + 0.8 * o(s, 17, 6.1)), h = alto * 1.25 * e, g = Math.sin(a) ** 0.8, c = Math.cos(a) * fuori * (e < 0.02 ? 0.2 : 1) * (1 + 0.10 * Math.sin(a * 3 + s * 40)), giu = -0.010 * e * o(s, 23, 2.2) * (1 - g) ** 2
      return w >= d ? [s, h * g + giu - 0.001, c] : [-c, h * g + giu - 0.001, s]
    }, { metri: [lungo, stretto * 2], rovescia: true })); this.con(t.colore, t.s, t.brina, t); return this
  }
  /** Il collare di neve attorno a un piede: conca scavata dal vento a ridosso, poi una spalla bassa e larga che muore nella neve attorno, con qualche zolla. */
  cumulo(x, z, r = 0.35, alto = 0.10, dentro = 0.04, seme = x * 3.1 + z * 7.7, segni = 4 /* SUOLO: segue il pendio e resta giù se l'oggetto vola via */, fitto = 1) {
    { const e = this.M.elements; (this.piedi ??= []).push([e[0] * x + e[8] * z + e[12], e[2] * x + e[10] * z + e[14], r, alto, dentro]) } // dove la neve si alza: lo legge src/colletti.js
    const t = { ...this.t }; this.con('#e4eaf4', 'neve', 0, { segni }); const L = this.tondo(26 * fitto), K = [0, 0.09, 0.20, 0.34, 0.54, 0.80, 1.12], n = this.grado > 1 ? 6 * fitto : 3, y0 = this.suolo, sottile = this.manto /* piantato nel mondo aperto: il dosso largo lo mette src/colletti.js, qui resta la neve stretta contro il piede */, A0 = alto * (sottile ? 0.4 : 0.8), f = (k) => Math.exp(-(((k - 0.17) / 0.36) ** 2))
    const quota = (a, k) => A0 * (0.74 + 0.26 * Math.sin(a + 2.5 + seme)) * (k < 0.17 ? 0.50 + 0.50 * Math.sin(k / 0.17 * 1.57) : f(k)) * (1 + 0.10 * Math.sin(a * 5 + seme * 5 + k * 4) * Math.sin(k * 4) + 0.06 * Math.sin(a * 9 - k * 11 + seme) * Math.min(1, k * 5)) + 0.014 * (1 - k) - 0.012 * Math.max(0, k - 0.75) * 3
    const raggio = (a) => r * (sottile ? 0.4 : 1.12) * (1 + 0.20 * Math.sin(a * 2 + seme) + 0.09 * Math.sin(a * 3 + seme * 2.3)), punto = (a, k) => { const q = dentro + (raggio(a) - dentro) * k, X = x + Math.cos(a) * q, Z = z + Math.sin(a) * q; return [X, y0(X, Z) + quota(a, k), Z] }
    this.griglia(L, n, (u, v) => { const w = v * 6, i = Math.min(5, Math.floor(w + 1e-6)); return punto(u * PI2, K[i] + (K[i + 1] - K[i]) * (w - i)) }, { giro: true, uv: this.svanisce((u, v) => ((v - 0.52) / 0.46) ** 1.5 || 0, (u, v) => [Math.cos(u * PI2) * v * r, Math.sin(u * PI2) * v * r]) })
    this.con(t.colore, t.s, t.brina, t); return this
  }
  /** La crosta di neve soffiata che il vento appiccica su un lato di un palo dritto (asse y): r(y) il raggio, verso l'angolo da cui soffia. Manca a tratti e muore alle punte. */
  crosta(x, z, r, y0, y1, verso = 0, spesso = 0.011, seme = 1, segni = 0) {
    if (this.grado < 2) return this; const t = { ...this.t }, R = typeof r === 'function' ? r : () => r, n = Math.round((y1 - y0) / 0.035), o = (s, f, p) => 0.5 + 0.5 * Math.sin(s * f + seme * p + 1.9 * Math.sin(s * f * 0.41 + seme * 1.3)); this.con('#e9eef7', 'neve', 0, { ...t, segni })
    this.griglia(6, n, (u, v) => {
      const y = y0 + (y1 - y0) * v, s = u * 2 - 1, c = Math.min(1, Math.max(0, (o(y, 5.3, 2.1) * 0.6 + o(y, 12.7, 3.3) * 0.4 - 0.30) * 3.4)) * Math.min(1, v * n / 2, (1 - v) * n / 2), a = verso + s * (0.45 + 0.65 * c) + 0.25 * Math.sin(y * 7 + seme), h = R(y) - 0.0015 + (spesso * c * (0.6 + 0.5 * o(y, 23, 1.7) + 0.2 * Math.sin(y * 60 + s * 3)) + 0.0014) * Math.sqrt(Math.max(0, 1 - s * s)) * (c > 0.02 ? 1 : 0)
      return [x + Math.cos(a) * h, y - 0.004 * c * Math.abs(s), z + Math.sin(a) * h]
    }, { metri: [0.05, y1 - y0], rovescia: true }); this.con(t.colore, t.s, t.brina, t); return this
  }

  get tri3() { return this.k / 3 }
  forma() {
    const g = new THREE.BufferGeometry(), n = this.n; { const T = new Float32Array(n); for (let i = 0; i < n; i++) T[i] = this.G[i * 4 + 2]; primoDavanti(this.I.subarray(0, this.k), new Uint8Array(T.buffer)) } // fra due sostanze decide il vertice di prima
    g.setAttribute('position', new THREE.BufferAttribute(this.P.slice(0, n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.N.slice(0, n * 4), 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(this.T.slice(0, n * 2), 2)); g.setAttribute('grana', new THREE.BufferAttribute(this.G.slice(0, n * 4), 4)); g.setAttribute('color', new THREE.BufferAttribute(this.C.slice(0, n * 4), 4, true)); g.setAttribute('vento', new THREE.BufferAttribute(this.O.slice(0, n * 4), 4, true))
    g.setIndex(new THREE.BufferAttribute(n < 65536 ? new Uint16Array(this.I.subarray(0, this.k)) : this.I.slice(0, this.k), 1)); this.P = this.N = this.T = this.G = this.C = this.O = this.I = null; return g
  }
  maglia(ombra = true) { const m = new THREE.Mesh(this.forma(), sostanza()); m.castShadow = ombra; m.receiveShadow = true; return m }
}

/** Il contorno di un rettangolo dagli angoli tondi, per lastra(). */
export function targa(w, h, r = 0.03, k = 4) { const p = []; for (const [cx, cy, a] of [[1, -1, -0.25], [1, 1, 0], [-1, 1, 0.25], [-1, -1, 0.5]]) for (let i = 0; i <= k; i++) { const g = (a + i / k * 0.25) * PI2; p.push([cx * (w / 2 - r) + Math.cos(g) * r, cy * (h / 2 - r) + Math.sin(g) * r]) } return p }
export const cerchio = (r, n = 32) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * PI2) * r, Math.sin(i / n * PI2) * r])
