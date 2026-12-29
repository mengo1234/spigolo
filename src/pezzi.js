// I pezzi veri degli edifici, quelli che si vedono da due a quindici metri: ogni pietra col suo contorno e il suo sbalzo, i cantonali che si
// legano agli spigoli, le assi con le fessure e i chiodi, i tronchi con le crepe e le teste che sporgono, le travi smussate coi cavicchi, gli
// intagli dei balconi con lo spessore, i telai sagomati, le scandole in gronda. Partono dalle commesse che edile.js lascia mentre monta la
// base, e la avvolgono: la base resta sotto, fa l'ombra ed è quello che si vede da lontano. Gira nel lavoratore, solo numeri.
import { caso, TAVOLE, STRATI, METRI } from './disegni-misure.js'
import { SASSI, CONCI, SCANDOLE } from './muri-forme.js'

const PI = Math.PI, CELLA = 8, lim = (v, a, b) => Math.max(a, Math.min(b, v))
const { sasso: SASSO, trave: TRAVE, testa: TESTA, legno: LEGNO, metallo: METALLO, tinta: TINTA } = STRATI

// ───────── Dove finiscono i vertici: un mucchio per cella di otto metri, i pezzi minuti a parte
class Mucchio {
  constructor(x, z, minuti) { this.x = x; this.z = z; this.minuti = minuti; this.n = 0; this.ni = 0; this.f = new Float32Array(5 * 512); this.b = new Uint8Array(12 * 512); this.i = new Uint32Array(2048) }
  vertice(x, y, z, a, b, c, u, v, col, k, strato, ao) {
    if ((this.n + 1) * 5 > this.f.length) { const f = new Float32Array(this.f.length * 2), q = new Uint8Array(this.b.length * 2); f.set(this.f); q.set(this.b); this.f = f; this.b = q }
    const p = this.n * 5, q = this.n * 12, f = this.f, B = this.b, l = 127 / (Math.hypot(a, b, c) || 1); f[p] = x; f[p + 1] = y; f[p + 2] = z; f[p + 3] = u; f[p + 4] = v
    B[q] = Math.round(a * l); B[q + 1] = Math.round(b * l); B[q + 2] = Math.round(c * l); for (let j = 0; j < 3; j++) B[q + 4 + j] = lim(Math.round(col[j] * k * 255), 0, 255); B[q + 7] = lim(Math.round(col[3] * 255), 0, 255)
    B[q + 8] = strato; B[q + 9] = lim(Math.round(ao * 255), 0, 255); return this.n++
  }
  tri(a, b, c) { if (this.ni + 3 > this.i.length) { const i = new Uint32Array(this.i.length * 2); i.set(this.i); this.i = i } this.i[this.ni++] = a; this.i[this.ni++] = b; this.i[this.ni++] = c }
  chiudi() {
    const n = this.n, p = new Float32Array(n * 3), u = new Float32Array(n * 2), nn = new Int8Array(n * 4), c = new Uint8Array(n * 4), s = new Uint8Array(n * 4)
    for (let k = 0; k < n; k++) { p.set(this.f.subarray(k * 5, k * 5 + 3), k * 3); u.set(this.f.subarray(k * 5 + 3, k * 5 + 5), k * 2); nn.set(this.b.subarray(k * 12, k * 12 + 3), k * 4); c.set(this.b.subarray(k * 12 + 4, k * 12 + 8), k * 4); s.set(this.b.subarray(k * 12 + 8, k * 12 + 12), k * 4) }
    return { p, u, n: nn, c, s, i: n < 65536 ? new Uint16Array(this.i.subarray(0, this.ni)) : this.i.slice(0, this.ni), x: this.x, z: this.z, r: CELLA / 2 + 0.6, minuti: this.minuti }
  }
}

// ───────── Un piano di lavoro: u e v sono i metri del disegno, h quanto si esce dal muro
/** Dalla commessa di un piano (o di un muro) al sistema del pezzo: `scambia` mette u lungo le assi in piedi. */
function piano(o, scambia) {
  const N = o.N, a = Math.abs(N[0]), b = Math.abs(N[1]), c = Math.abs(N[2]), asse = a > c && a > b ? 0 : b > a && b > c ? 1 : 2, q = o.p[0], d = N[0] * q[0] + N[1] * q[1] + N[2] * q[2], e = o.e
  if (o.assi) { // un piano che si porta dietro le sue misure (le falde)
    const g = (v) => [e[0] * v[0] + e[3] * v[1] + e[6] * v[2], e[1] * v[0] + e[4] * v[1] + e[7] * v[2], e[2] * v[0] + e[5] * v[1] + e[8] * v[2]], X = g(o.assi.U), Y = g(o.assi.V), Z = g(N), O = g(o.assi.O); for (let k = 0; k < 3; k++) O[k] += e[9 + k]
    return finisci(O, X, Y, Z, (p) => p, o.col, 1)
  }
  // le due coordinate del disegno, come le sceglie edile.js, e la terza che sta sul piano
  let U = [0, 0, 0], V = [0, 0, 0], O = [0, 0, 0]
  if (asse === 0) { O[0] = d / N[0]; U = [-N[2] / N[0], 0, 1]; V = [-N[1] / N[0], 1, 0] } else if (asse === 1) { O[1] = d / N[1]; U = [1, -N[0] / N[1], 0]; V = [0, -N[2] / N[1], 1] } else { O[2] = d / N[2]; U = [1, 0, -N[0] / N[2]]; V = [0, 1, -N[1] / N[2]] }
  if (scambia) [U, V] = [V, U]
  const g = (v) => [e[0] * v[0] + e[3] * v[1] + e[6] * v[2], e[1] * v[0] + e[4] * v[1] + e[7] * v[2], e[2] * v[0] + e[5] * v[1] + e[8] * v[2]], X = g(U), Y = g(V), Z = g(N), o3 = g(O); for (let k = 0; k < 3; k++) o3[k] += e[9 + k]
  const uv = (p) => { const r = asse === 0 ? [p[2], p[1]] : asse === 1 ? [p[0], p[2]] : [p[0], p[1]]; return scambia ? [r[1], r[0]] : r }
  return finisci(o3, X, Y, Z, uv, o.col, asse)
}
function finisci(o3, X, Y, Z, uv, col, asse) {
  const lu = Math.hypot(...X), lv = Math.hypot(...Y), dx = X.map((v) => v / lu), dy = Y.map((v) => v / lv)
  const giusto = (X[1] * Y[2] - X[2] * Y[1]) * Z[0] + (X[2] * Y[0] - X[0] * Y[2]) * Z[1] + (X[0] * Y[1] - X[1] * Y[0]) * Z[2] > 0
  return { P: (u, v, h) => [o3[0] + X[0] * u + Y[0] * v + Z[0] * h, o3[1] + X[1] * u + Y[1] * v + Z[1] * h, o3[2] + X[2] * u + Y[2] * v + Z[2] * h], N: (a, b, c) => [dx[0] * a + dy[0] * b + Z[0] * c, dx[1] * a + dy[1] * b + Z[1] * c, dx[2] * a + dy[2] * b + Z[2] * c], giusto, Z, asse, lu, lv, uv, col }
}
/** Taglia un poligono convesso [[x, y], …] col semipiano a·x + b·y ≤ c. */
function taglia(P, a, b, c) {
  const o = []; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], d = a * p[0] + b * p[1] - c, e = a * q[0] + b * q[1] - c; if (d <= 0) o.push(p); if ((d < 0 && e > 0) || (d > 0 && e < 0)) { const t = d / (d - e); o.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]) } } return o
}
const area = (P) => { let s = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; s += p[0] * q[1] - p[1] * q[0] } return s / 2 }
/** Un contorno in senso antiorario e i suoi semipiani. */
const semipiani = (R) => { const r = area(R) < 0 ? [...R].reverse() : R; return r.map((p, i) => { const q = r[(i + 1) % r.length], a = q[1] - p[1], b = p[0] - q[0]; return [a, b, a * p[0] + b * p[1]] }).filter(([a, b]) => Math.hypot(a, b) > 1e-5) }
const riquadro = (R) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of R) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y) } return [a, b, c, d] }

// ───────── Le forme delle pietre, prese dal disegno (strumenti/muri.py), alleggerite dei punti che non si notano
function prepara({ metri, lista }, massimo) { // meno lati alle pietre piccole
  return lista.map(([q, mm]) => {
    let P = []; for (let i = 0; i < q.length; i += 2) P.push([q[i] / 4096 * metri, q[i + 1] / 4096 * metri])
    if (area(P) < 0) P.reverse(); const quanti = Math.min(massimo, area(P) < 0.015 ? 5 : area(P) < 0.035 ? 7 : area(P) < 0.07 ? 8 : massimo)
    while (P.length > quanti) { let m = 1e9, k = 0; P.forEach((p, i) => { const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length], s = Math.abs((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])); if (s < m) { m = s; k = i } }); P.splice(k, 1) }
    return { P, h: mm / 1000, b: riquadro(P) }
  })
}
const PIETRE = { pietra: { metri: SASSI.metri, l: prepara(SASSI, 10) }, conci: { metri: CONCI.metri, l: prepara(CONCI, 8) } }
const ROCCIA = [[1, 0.98, 0.94], [0.86, 0.85, 0.83], [1.1, 1.06, 0.98], [0.96, 0.86, 0.74], [0.78, 0.79, 0.81], [1.04, 0.95, 0.83]] // i toni dei cantonali

export function pezzi(commesse, cielo, suolo) {
  const celle = new Map()
  let M = null
  /** Il mucchio dove sta il punto p (coordinate dell'edificio). */
  const qui = (p, minuti = false) => { const i = Math.floor(p[0] / CELLA), j = Math.floor(p[2] / CELLA), k = (i + 500) * 2000 + (j + 500) * 2 + (minuti ? 1 : 0); let m = celle.get(k); if (!m) celle.set(k, (m = new Mucchio((i + 0.5) * CELLA, (j + 0.5) * CELLA, minuti))); return (M = m) }
  /** Sotto la neve non serve scolpire niente. */
  const sepolto = (x, y, z) => { if (!suolo) return false; const { x0, z0, P, nx, nz, h } = suolo, i = lim(Math.round((x - x0) / P), 0, nx - 1), j = lim(Math.round((z - z0) / P), 0, nz - 1); return y < h[j * nx + i] - 0.12 }
  const luce = (p, n) => { const l = Math.hypot(...n) || 1; return cielo(p[0], p[1], p[2], n[0] / l, n[1] / l, n[2] / l) }

  /** Una pietra: anello al filo del muro, anello più stretto in fuori, tappo. `P` in metri del piano (antiorario), `h` lo sbalzo; `bordo(i)` può cambiare l'anello di sotto. */
  function pietra(F, P, h, seme, { strato, metri, tono = null, scarto = 0, smusso = 0.011, A = 1, du = 0, dv = 0, spigolo = null }) {
    const n = P.length, c = [0, 0]; for (const p of P) { c[0] += p[0] / n; c[1] += p[1] / n }
    const col = tono ? [F.col[0] * tono[0], F.col[1] * tono[1], F.col[2] * tono[2], F.col[3]] : F.col, px = (caso(seme) - 0.5) * 0.16, py = (caso(seme + 7) - 0.62) * 0.2, giu = M.n, s = F.giusto ? 1 : -1
    for (let i = 0; i < n; i++) {
      const a = P[(i + n - 1) % n], p = P[i], b = P[(i + 1) % n]; let ex = b[0] - a[0], ey = b[1] - a[1]; const l = Math.hypot(ex, ey) || 1, dx = ey / l, dy = -ex / l
      const r = Math.min(smusso * (0.7 + 0.8 * caso(seme + i * 3.1)), 0.32 * Math.hypot(p[0] - c[0], p[1] - c[1])), hh = h * (0.74 + 0.4 * caso(seme + i * 5.3)) + scarto, q = [p[0] - dx * r, p[1] - dy * r], ang = spigolo?.(i)
      if (ang) { // sull'angolo del muro la pietra gira: niente anello al filo, ma lo spigolo stondato a metà
        const x = F.P(ang[0], p[1], ang[1]), m = F.N(0.7, 0, 0.72), m2 = F.N(0.2, 0, 0.98), y = F.P(ang[2], q[1], ang[3])
        M.vertice(...x, ...(ang[4] < 0 ? F.N(-0.7, 0, 0.72) : m), (ang[0] + du) / metri, (p[1] + dv) / metri, col, 1, strato, A); M.vertice(...y, ...(ang[4] < 0 ? F.N(-0.2, 0, 0.98) : m2), (ang[2] + du) / metri, (q[1] + dv) / metri, col, 1, strato, A); continue
      }
      M.vertice(...F.P(p[0], p[1], 0), ...F.N(dx, dy, 0.42), (p[0] + du) / metri, (p[1] + dv) / metri, col, 1, strato, A * 0.5)
      M.vertice(...F.P(q[0], q[1], hh), ...F.N(dx * 0.5 + px, dy * 0.5 + py, 0.9), (q[0] + du) / metri, (q[1] + dv) / metri, col, 1, strato, A)
    }
    const tri = (a, b, c) => (s > 0 ? M.tri(a, b, c) : M.tri(a, c, b))
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = giu + i * 2, b = giu + j * 2; tri(a, b, b + 1); tri(a, b + 1, a + 1) }
    for (let i = 1; i + 1 < n; i++) tri(giu + 1, giu + i * 2 + 1, giu + i * 2 + 3)
  }

  /** Un muro di sassi o di conci dentro un contorno convesso, coi buchi delle aperture; `sx`/`dx`: a quel capo il muro gira l'angolo. */
  function muratura(o, F, R, buchi) {
    const { metri, l } = PIETRE[o.tipo], [x0, y0, x1, y1] = riquadro(R), S = semipiani(R), strato = STRATI[o.tipo], alto = o.alto ?? 1
    if (F.asse === 1 && F.Z[1] > 0) return // un piano di pietra calpestato resta liscio
    for (let j = Math.floor(y0 / metri) - 1; j <= Math.floor(y1 / metri); j++) for (let i = Math.floor(x0 / metri) - 1; i <= Math.floor(x1 / metri); i++) l.forEach((q, k) => {
      const X = i * metri, Y = j * metri; if (q.b[2] + X < x0 || q.b[0] + X > x1 || q.b[3] + Y < y0 || q.b[1] + Y > y1) return
      let P = q.P.map((p) => [p[0] + X, p[1] + Y]); for (const [a, b, c] of S) { P = taglia(P, a, b, c); if (P.length < 3) return }
      for (const b of buchi) {
        const r = riquadro(P); if (r[2] <= b[0] || r[0] >= b[2] || r[3] <= b[1] || r[1] >= b[3]) continue
        const v = [taglia(P, 1, 0, b[0] - 0.004), taglia(P, -1, 0, -b[2] - 0.004), taglia(P, 0, 1, b[1] - 0.004), taglia(P, 0, -1, -b[3] - 0.004)].filter((p) => p.length > 2).map((p) => [area(p), p]).sort((a, b) => b[0] - a[0])[0]; if (!v) return; P = v[1]
      }
      const A = area(P); if (A < 0.0011) return
      const c = P.reduce((s, p) => [s[0] + p[0] / P.length, s[1] + p[1] / P.length], [0, 0]), w = F.P(c[0], c[1], 0); if (sepolto(...w)) return
      qui(w); pietra(F, P, Math.min(0.03 * alto, q.h * (o.tipo === 'pietra' ? 1 : 1.35) * alto) * Math.min(1, 0.55 + A * 18), k * 1.7 + i * 5.1 + j * 9.3, { strato, metri, A: luce(w, F.Z), smusso: o.tipo === 'pietra' ? 0.012 : 0.008 })
    })
    for (const lato of [-1, 1]) if (lato < 0 ? o.sx : o.dx) cantonale(o, F, lato < 0 ? x0 : x1, lato, y0, y1, S, buchi, alto)
  }
  /** I massi squadrati dello spigolo: uno lungo e uno corto, a file alterne sulle due facce, così si legano. Le file partono sempre dalla stessa quota. */
  function cantonale(o, F, x, lato, y0, y1, S, buchi, alto) {
    const h = 0.042 * Math.max(1, alto * 0.8)
    for (let j = 0, y = -6; y < y1 && j < 90; j++) {
      const f = 0.2 + 0.14 * caso(j * 3.7 + 1), a = Math.max(y, y0), b = Math.min(y + f, y1); y += f; if (b - a < 0.09) continue
      const lungo = (j + (o.par ? 1 : 0)) % 2, L = (lungo ? 0.4 : 0.21) + 0.09 * caso(j * 5.1 + (o.par ?? 0)), seme = j * 7.1 + x * 3 + (o.par ?? 0) * 2, r = (k) => (caso(seme + k * 2.3) - 0.5) * 0.024, g = 0.007
      const xi = x - lato * L, m = (a + b) / 2, w = F.P(x - lato * L / 2, m, 0); if (sepolto(...w) || S.some(([p, q, c]) => p * (x - lato * 0.05) + q * b > c + 1e-3 * Math.hypot(p, q)) || buchi.some((q) => q[1] < b && q[3] > a && q[0] < Math.max(x, xi) && q[2] > Math.min(x, xi))) continue
      // antiorario partendo dal basso dentro; i tre punti sullo spigolo coincidono con quelli dell'altra faccia
      const e = (k) => 0.006 * (caso(j * 9.7 + k * 4.1) - 0.5), P = [[xi + r(1), a + g + Math.abs(r(2)) * 0.5], [x - lato * L * 0.5, a + g + Math.abs(r(3)) * 0.4], [x, a + g], [x, m + r(4)], [x, b - g], [x - lato * L * 0.45, b - g - Math.abs(r(5)) * 0.4], [xi + r(6), b - g - Math.abs(r(7)) * 0.5], [xi + r(8) * 1.6, m]]
      const sulbordo = (i) => i >= 2 && i <= 4; let Q = P, mappa = (i) => i; if (lato < 0) { Q = [...P].reverse(); mappa = (i) => P.length - 1 - i }
      qui(w); pietra(F, Q, h, seme, { strato: SASSO, metri: METRI.sasso, tono: ROCCIA[Math.floor(caso(j * 2.9 + Math.abs(x)) * 6)].map((v) => v * (o.tipo === 'pietra' ? 0.8 : 1)), smusso: 0.016, A: luce(w, F.Z), du: seme * 0.37, dv: seme * 0.71, spigolo: (i) => { const k = mappa(i); if (!sulbordo(k)) return null; const t = 0.006 + 0.008 * caso(j * 3.3 + k) + e(k), H = h; return [x + lato * (H - t * 0.55), H - t * 0.55, x + lato * (H - t * 2.6), H, lato] } })
    }
  }

  // ───────── Assi
  /** Dove una fila orizzontale [v0, v1] sta dentro il contorno convesso: i due capi, sotto e sopra. */
  const tratto = (S, v) => { let a = -1e9, b = 1e9; for (const [p, q, c] of S) { const t = c - q * v; if (Math.abs(p) < 1e-9) { if (t < -1e-6) return null } else if (p > 0) b = Math.min(b, t / p); else a = Math.max(a, t / p) } return a < b ? [a, b] : null }
  /** Una parete, un soffitto o un tavolato: un'asse per volta, ognuna col suo spessore, la sua curva, le giunte e i chiodi. u corre lungo le assi. */
  function assi(o, F, R, buchi) {
    contorni(o, F, R, buchi)
    const L = METRI.legno / TAVOLE, S = semipiani(R), [, y0, , y1] = riquadro(R), sdraiate = F.asse === 1, aperta = !sdraiate && !o.vert
    for (let k = Math.floor(y0 / L + 1e-4); k * L < y1 - 0.012; k++) {
      const v0 = Math.max(k * L, y0), v1 = Math.min((k + 1) * L, y1); if (v1 - v0 < 0.02) continue
      const e = 0.004, su = tratto(S, v1 - e) ?? tratto(S, v0 + (v1 - v0) * 0.5), giu = tratto(S, v0 + e) ?? su; if (!su || !giu) continue
      let pezzi = [[giu[0], giu[1], su[0], su[1], v0, v1]]
      for (const b of buchi) if (b[1] < v1 - 0.01 && b[3] > v0 + 0.01) pezzi = pezzi.flatMap(([a, c, d, f, p, q]) => { if (b[2] <= a || b[0] >= c) return [[a, c, d, f, p, q]]; const r = []; if (b[0] - a > 0.05) r.push([a, b[0], d, b[0], p, q]); if (c - b[2] > 0.05) r.push([b[2], c, b[2], f, p, q]); if (b[1] - p > 0.03) r.push([b[0], b[2], b[0], b[2], p, b[1]]); if (q - b[3] > 0.03) r.push([b[0], b[2], b[0], b[2], b[3], q]); return r })
      for (const [a, c, d, f, p, q] of pezzi) { // ogni fila si spezza in assi lunghe da tre a cinque metri
        const s = k * 3.17 + (o.vert ? 40 : 0); let u = a, d0 = d
        for (let i = Math.floor(a / 4.2) - 1; u < c - 0.02; i++) { // le giunte stanno in punti fissi della fila: dove il muro è diviso in due (sotto il colmo) l'asse resta la stessa
          const g = 4.2 * i + 1.7 * caso(s + i * 7.3); if (g < u + 0.14) continue; const fine = g > c - 0.14 ? c : g; asse(F, u, fine, d0, fine === c ? f : fine, p, q, s + i * 1.7, { aperta, sdraiate, capo: u > a, coda: fine < c }); u = d0 = fine; if (fine === c) break
        }
      }
      if (o.vert && !sdraiate && k * L > y0 + 0.03) { // il coprigiunto sulla fessura fra due assi in piedi
        const t = tratto(S, k * L); if (!t) continue; let tr = [t]; for (const b of buchi) if (b[1] < k * L + 0.02 && b[3] > k * L - 0.02) tr = tr.flatMap(([a, c]) => (b[2] <= a || b[0] >= c ? [[a, c]] : [[a, b[0]], [b[2], c]].filter(([i, j]) => j - i > 0.1)))
        for (const [a, c] of tr) coprigiunto(F, o.anta ? a + 0.012 : a - 0.012 * caso(k * 3.3), o.anta ? c - 0.012 : c, k * L + 0.006 * (caso(k * 1.9) - 0.5), k)
      }
    }
  }
  /** Dove le teste delle assi arrivano a un'apertura senza cornice: un listello dritto le copre. u = da che parte sta, `l` verso il muro. */
  function coprifilo(F, u, l, v0, v1, col, seme) {
    const w = F.P(u, (v0 + v1) / 2, 0); if (sepolto(...w)) return; qui(w); const L = 0.056, h = 0.04, m = METRI.legno, dv = caso(seme) * 3, tono = 0.8 + 0.3 * caso(seme + 5), b = M.n, a = u, c = u + l * L
    for (const v of [v0, v1]) { const A = luce(F.P((a + c) / 2, v, 0), F.Z); for (const [x, z, nu, nz, ao] of [[a, -0.03, -l, 0.1, 0.6], [a, h - 0.006, -l, 0.35, 0.95], [a + l * 0.006, h, -l * 0.3, 1, 1], [c - l * 0.006, h, l * 0.3, 1, 1], [c, h - 0.006, l, 0.35, 0.9], [c, 0, l, 0.1, 0.45]]) M.vertice(...F.P(x, v, z), ...F.N(nu, 0, nz), v / m + dv, (x - u + dv) / m, col, tono, LEGNO, A * ao) }
    const dritto = F.giusto === l > 0; for (let j = 0; j < 5; j++) { const p = b + j, q = p + 6; dritto ? (M.tri(p, p + 1, q + 1), M.tri(p, q + 1, q)) : (M.tri(p, q + 1, p + 1), M.tri(p, q, q + 1)) }
    const t = M.n; for (const [x, z] of [[a, 0], [a, h], [c, h], [c, 0]]) M.vertice(...F.P(x, v1, z), ...F.N(0, 1, 0), v1 / m, x / m, col, 0.7, LEGNO, 0.8); dritto ? (M.tri(t, t + 1, t + 2), M.tri(t, t + 2, t + 3)) : (M.tri(t, t + 2, t + 1), M.tri(t, t + 3, t + 2))
    for (let v = v0 + 0.09; v < v1; v += 0.5) chiodo(F, (a + c) / 2, v, h + 0.001, 0.005)
  }
  function asse(F, a, c, d, f, v0, v1, seme, { aperta, sdraiate, capo, coda }) {
    const w = F.P((a + c) / 2, (v0 + v1) / 2, 0); if (sepolto(...w) || c - a < 0.03) return
    // aperta: sotto sporge e sopra rientra, come le assi accavallate; le altre stanno piatte
    const r = (k) => caso(seme * 1.3 + k * 2.7), n = Math.max(1, Math.min(4, Math.round((c - a) / 1.5))), zb = sdraiate ? 0.005 + 0.004 * r(1) : aperta ? 0.021 + 0.009 * r(1) : 0.007 + 0.008 * r(1), zt = aperta ? 0.004 + 0.005 * r(2) : zb - 0.002 * r(2), g0 = 0.0022 + 0.002 * r(3), g1 = 0.0022 + 0.003 * r(4), t = 0.0045, om = aperta ? Math.min(0.034, (v1 - v0) * 0.3) : 0.012, tono = 0.8 + 0.34 * r(5)
    const sotto = sdraiate && F.Z[1] < 0 // un soffitto: ai fianchi delle assi il sole non arriva mai
    const da = capo ? 0.002 + 0.003 * r(6) : 0, a_ = coda ? 0.002 + 0.003 * r(7) : 0, m = METRI.legno, s = F.giusto; qui(w); const base = M.n, col = F.col
    for (let i = 0; i <= n; i++) {
      const q = i / n, ub = a + da + (c - a_ - a - da) * q, ut = d + da + (f - a_ - d - da) * q, onda = 0.0022 * Math.sin(q * 5 + r(8) * 9) + (i && i < n ? 0.002 * (r(i + 9) - 0.5) : 0.003 * (r(i + 9) - 0.35)), y0 = v0 + g0 + 0.0016 * (r(i + 13) - 0.5), y1 = v1 - g1 + 0.0016 * (r(i + 17) - 0.5), A = luce(F.P((ub + ut) / 2, (y0 + y1) / 2, 0), F.Z)
      for (const [u, v, h, nv, nz, ao] of [[ub, y0, 0, -1, 0.2, 0.42], [ub, y0, zb - t + onda, -1, 0.35, 0.62], [ub, y0 + t, zb + onda, -0.25, 1, 1], [ut, y1 - om, zt + (zb - zt) * om / (v1 - v0) + onda, 0.05, 1, 1], [ut, y1 - (aperta ? 0 : t), zt + onda, 0.12, 1, aperta ? 0.34 : 0.75], [ut, y1, 0, 1, 0.2, 0.4]]) M.vertice(...F.P(u, v, h), ...F.N(0, sotto ? nv * 0.12 : nv + (aperta ? 0.05 : 0), nz), u / m, v / m, col, tono, LEGNO, A * ao)
    }
    const tri = (x, y, z) => (s ? M.tri(x, y, z) : M.tri(x, z, y))
    for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) { const p = base + i * 6 + j, q = p + 6; tri(p, q, q + 1); tri(p, q + 1, p + 1) }
    for (const [i, l] of [[0, -1], [n, 1]]) { const b = M.n; for (const j of [0, 1, 2, 3, 4, 5]) { const p = (base + i * 6 + j) * 5, k = (base + i * 6 + j) * 12; M.vertice(M.f[p], M.f[p + 1], M.f[p + 2], ...F.N(sotto ? l * 0.12 : l, 0, sotto ? 1 : 0.1), M.f[p + 3], M.f[p + 4], col, 0.62, LEGNO, M.b[k + 9] / 255 * 0.8) } for (let j = 1; j < 5; j++) (l > 0) === s ? M.tri(b, b + j, b + j + 1) : M.tri(b, b + j + 1, b + j) }
    if (sdraiate && F.Z[1] > 0) return
    for (const [u, si] of [[a + 0.045, 1], [c - 0.045, 1], [(a + c) / 2, c - a > 1.6]]) if (si) for (const v of v1 - v0 > 0.1 ? [v0 + 0.03, v1 - 0.03] : [(v0 + v1) / 2]) chiodo(F, u, v + 0.006 * (caso(u * 9 + v) - 0.5), zb + (zt - zb) * (v - v0) / (v1 - v0) + 0.001)
  }
  const FERRO = [0.05, 0.042, 0.036, 0]
  function chiodo(F, u, v, h, r = 0.0045) { const w = F.P(u, v, h); qui(w, true); const b = M.n; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) M.vertice(...F.P(u + i * r, v + j * r, h - 0.001), ...F.N(i, j, 0.6), 0, 0, FERRO, 1, METALLO, 0.9); M.vertice(...F.P(u, v, h + r * 0.55), ...F.Z, 0, 0, FERRO, 1.6, METALLO, 1); for (let i = 0; i < 4; i++) F.giusto ? M.tri(b + i, b + (i + 1) % 4, b + 4) : M.tri(b + (i + 1) % 4, b + i, b + 4) }
  function coprigiunto(F, a, c, v, seme) {
    const w = F.P((a + c) / 2, v, 0); if (sepolto(...w)) return; const l = 0.021 + 0.004 * caso(seme), h = 0.021 + 0.005 * caso(seme + 3), n = Math.max(1, Math.round((c - a) / 1.6)), m = METRI.legno, tono = 0.84 + 0.26 * caso(seme * 2.1), dv = 0.03 + caso(seme) * 2; qui(w); const base = M.n
    for (let i = 0; i <= n; i++) { const u = a + (c - a) * i / n, y = v + 0.004 * (caso(seme + i * 3) - 0.5), A = luce(F.P(u, y, 0), F.Z); for (const [d, z, nv, nz, ao] of [[-l, 0, -1, 0.1, 0.45], [-l, h - 0.006, -1, 0.35, 0.9], [-l + 0.006, h, -0.3, 1, 1], [l - 0.006, h, 0.3, 1, 1], [l, h - 0.006, 1, 0.35, 0.9], [l, 0, 1, 0.1, 0.45]]) M.vertice(...F.P(u, y + d, z), ...F.N(0, nv, nz), u / m + dv, (y + d + dv) / m, F.col, tono, LEGNO, A * ao) }
    for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) { const p = base + i * 6 + j, q = p + 6; F.giusto ? (M.tri(p, q, q + 1), M.tri(p, q + 1, p + 1)) : (M.tri(p, q + 1, q), M.tri(p, p + 1, q + 1)) }
    const b = M.n; for (const [d, z] of [[-l, 0], [-l, h], [l, h], [l, 0]]) M.vertice(...F.P(a, v + d, z), ...F.N(-1, 0, 0), a / m, (v + d) / m, F.col, 0.5, LEGNO, 0.7); F.giusto ? (M.tri(b, b + 1, b + 2), M.tri(b, b + 2, b + 3)) : (M.tri(b, b + 2, b + 1), M.tri(b, b + 3, b + 2))
    for (let u = a + 0.2; u < c - 0.05; u += 0.85) chiodo(F, u, v, h + 0.001, 0.0055)
  }
  /** Un muro di scandole: ogni scandola è un cuneo, spesso in basso. */
  function contorni(o, F, R, buchi) {
    const S = semipiani(R); for (const b of buchi) { if (b[4] || S.some(([p, q, c]) => p * (b[0] + b[2]) / 2 + q * (b[1] + b[3]) / 2 > c)) continue; for (const [u, l] of [[b[0], -1], [b[2], 1]]) coprifilo(F, u, l, b[1] - 0.03, b[3] + 0.03, o.col, u * 7.3 + b[1]) }
  }
  function scandole(o, F, R, buchi) {
    if (!o.vert) contorni(o, F, R, buchi)
    const { metri, file, lista } = SCANDOLE, [x0, y0, x1, y1] = riquadro(R), S = semipiani(R), a = metri / file
    for (let j = Math.floor(y0 / metri); j <= Math.floor(y1 / metri); j++) for (let i = Math.floor(x0 / metri) - 1; i <= Math.floor(x1 / metri); i++) lista.forEach(([p, q, riga, giu, mm], k) => {
      let u0 = i * metri + p / 4096 * metri + 0.002, u1 = i * metri + q / 4096 * metri - 0.002; const v0 = Math.max(y0, j * metri + riga * a - giu / 4096 * metri), v1 = Math.min(y1, j * metri + (riga + 1) * a); if (u1 < x0 || u0 > x1 || v1 - v0 < 0.02) return
      const t = tratto(S, v1 - 0.01); if (!t) return; u0 = Math.max(u0, t[0]); u1 = Math.min(u1, t[1]); if (u1 - u0 < 0.02) return
      for (const b of buchi) if (b[1] < v1 - 0.02 && b[3] > v0 + 0.02) { if (u0 >= b[0] && u1 <= b[2]) return; if (u0 < b[0] && u1 > b[0]) u1 = b[0]; else if (u0 < b[2] && u1 > b[2]) u0 = b[2] }
      const w = F.P((u0 + u1) / 2, v0, 0); if (sepolto(...w)) return; qui(w); const A = luce(w, F.Z), z = mm / 1000 * 1.5 + 0.004, st = 0.004 * (caso(k + i) - 0.5), m = metri, b = M.n, tono = 0.9 + 0.2 * caso(k * 1.7 + i * 3 + j), pt = [[u0, v0, z + st], [u1, v0, z - st], [u1, v1, 0.0025], [u0, v1, 0.0025]]
      for (const [u, v, h] of pt) M.vertice(...F.P(u, v, h), ...F.N(st * 9, 0.12, 1), u / m, v / m, F.col, tono, STRATI.scandole, A)
      for (const [u, v, h] of [[u0, v0, 0], [u1, v0, 0], [u1, v0, z - st], [u0, v0, z + st]]) M.vertice(...F.P(u, v, h), ...F.N(0, -1, 0.15), u / m, (v + 0.02) / m, F.col, 0.55 * tono, STRATI.scandole, A * 0.7)
      for (const [u, l] of [[u0, -1], [u1, 1]]) for (const [v, h] of [[v0, z], [v1, 0.0025], [v0, 0]]) M.vertice(...F.P(u, v, h), ...F.N(l, 0, 0.2), u / m, v / m, F.col, 0.6 * tono, STRATI.scandole, A * 0.7)
      const T = (x, y, q) => (F.giusto ? M.tri(b + x, b + y, b + q) : M.tri(b + x, b + q, b + y)); T(0, 1, 2); T(0, 2, 3); T(4, 5, 6); T(4, 6, 7); T(8, 9, 10); T(11, 13, 12)
    })
  }

  // ───────── Travi e tronchi: il sistema è l'asse del pezzo (X, Y di traverso)
  function asseDi(o) {
    const e = o.e, g = (v) => [e[0] * v[0] + e[3] * v[1] + e[6] * v[2], e[1] * v[0] + e[4] * v[1] + e[7] * v[2], e[2] * v[0] + e[5] * v[1] + e[8] * v[2]], A = g(o.A), B = g(o.B); for (let k = 0; k < 3; k++) { A[k] += e[9 + k]; B[k] += e[9 + k] }
    const L = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]), T = [(B[0] - A[0]) / L, (B[1] - A[1]) / L, (B[2] - A[2]) / L], X = g(o.X), Y = g(o.Y)
    return { A, L, T, X, Y, P: (s, x, y) => [A[0] + T[0] * s + X[0] * x + Y[0] * y, A[1] + T[1] * s + X[1] * x + Y[1] * y, A[2] + T[2] * s + X[2] * x + Y[2] * y], N: (t, x, y) => [T[0] * t + X[0] * x + Y[0] * y, T[1] * t + X[1] * x + Y[1] * y, T[2] * t + X[2] * x + Y[2] * y] }
  }
  const casella = (seme) => { const k = Math.floor(caso(seme) * 16); return [(k % 4 + 0.5) / 4, (Math.floor(k / 4) + 0.5) / 4] }
  /** Una trave squadrata: spigoli smussati a mano, teste col legno di testa, cavicchi dove si incastra. */
  function trave(o) {
    if (o.masso) return masso(o); const D = asseDi(o), { L } = D; if (L < 0.12) return; const grossa = Math.min(o.lx, o.ly) >= 0.075, sm = o.piatta ? 0.006 : lim(Math.min(o.lx, o.ly) * 0.1, 0.006, 0.02), e = sm * 0.62, m = METRI.trave, seme = o.n * 1.31
    if (sepolto(D.A[0], Math.max(D.A[1], D.A[1] + D.T[1] * L), D.A[2])) return
    const hx = o.lx / 2 + e, hy = o.ly / 2 + e, n = Math.max(1, Math.min(6, Math.round(L / (grossa ? 1.6 : 2.4)))), col = o.col, stratoL = grossa ? TRAVE : LEGNO, dv = grossa ? caso(seme) * 2 : (o.tav + 0.12) / TAVOLE * METRI.legno, tono = 0.92 + 0.16 * caso(seme + 5)
    // il contorno a otto lati, coi punti doppi sugli smussi perché la faccia resti piatta
    const G = [[-hx + sm, hy, 0, 1], [hx - sm, hy, 0, 1], [hx, hy - sm, 1, 0], [hx, -hy + sm, 1, 0], [hx - sm, -hy, 0, -1], [-hx + sm, -hy, 0, -1], [-hx, -hy + sm, -1, 0], [-hx, hy - sm, -1, 0]], faccie = o.piatta ? [7, 0, 1, 2, 3, 4, 5] : [0, 1, 2, 3, 4, 5, 6, 7]
    let da = 0; const per = [0]; for (let i = 1; i <= 8; i++) { da += Math.hypot(G[i % 8][0] - G[i - 1][0], G[i % 8][1] - G[i - 1][1]); per.push(da) }
    const est = L + 2 * e * 0.6
    for (let i = 0; i < n; i++) { // un tratto per volta, così i pezzi lunghi stanno nella cella giusta
      const s0 = -e * 0.6 + est * i / n, s1 = -e * 0.6 + est * (i + 1) / n; qui(D.P((s0 + s1) / 2, 0, 0)); const b = M.n, st = (s, k) => (k > 0 && k < n ? [(caso(seme + k * 3.1) - 0.5) * 0.005, (caso(seme + k * 4.7) - 0.5) * 0.005] : [0, 0])
      for (const [s, k] of [[s0, i], [s1, i + 1]]) { const [ox, oy] = grossa ? st(s, k) : [0, 0]; for (let j = 0; j <= 8; j++) { const q = G[j % 8], [nx, ny] = [q[2] * 0.94 + Math.sign(q[0]) * 0.34, q[3] * 0.94 + Math.sign(q[1]) * 0.34], p = D.P(s, q[0] + ox, q[1] + oy), N = D.N(0, nx, ny); M.vertice(...p, ...N, s / m + o.u0, (per[j] + dv) / m, col, tono, stratoL, luce(D.P(s, 0, 0).map((v, z) => v + (D.X[z] * nx * o.lx + D.Y[z] * ny * o.ly) * 0.35), N)) } }
      for (const j of faccie) { const a = b + j, c = a + 9; M.tri(a, c + 1, c); M.tri(a, a + 1, c + 1) }
    }
    if (o.piatta) return
    for (const l of [-1, 1]) { // le teste
      const s = l < 0 ? -e * 0.6 : L + e * 0.6, w = D.P(s, 0, 0); qui(w); const b = M.n, [cu, cv] = casella(seme + l), r = 0.105 / Math.max(hx, hy), N = D.N(l, 0, 0), A = luce(w, N), c = [col[0] * 1.05, col[1], col[2] * 0.96, col[3]]
      for (const q of G) M.vertice(...D.P(s + l * 0.003, q[0] * 0.985, q[1] * 0.985), ...N, cu + q[0] * r, cv + q[1] * r, c, grossa ? 1.35 : 1, TESTA, A); for (let j = 1; j < 7; j++) l < 0 ? M.tri(b, b + j + 1, b + j) : M.tri(b, b + j, b + j + 1)
    }
    if (!o.posta && o.lx >= 0.1 && o.ly >= 0.1 && L > 0.7) for (const s of [0.09, L - 0.09]) for (const l of [-1, 1]) for (const d of o.ly > 0.17 ? [-0.05, 0.05] : [0]) cavicchio(D, s + d * 0.4, l * hx, d, l, col)
  }
  function cavicchio(D, s, x, y, l, col) { const w = D.P(s, x, y); qui(w, true); const b = M.n, r = 0.0115, c = [col[0] * 1.5, col[1] * 1.4, col[2] * 1.25, 0]; for (let k = 0; k < 7; k++) { const a = k / 7 * 2 * PI, u = Math.cos(a), v = Math.sin(a); M.vertice(...D.P(s + u * r * 1.15, x - l * 0.002, y + v * r * 1.15), ...D.N(u, l * 0.3, v), 0, 0, c, 0.6, TINTA, 0.55); M.vertice(...D.P(s + u * r * 0.85, x + l * 0.008, y + v * r * 0.85), ...D.N(u * 0.4, l, v * 0.4), 0, 0, c, 1, TINTA, 1) } for (let k = 0; k < 7; k++) { const p = b + k * 2, q = b + ((k + 1) % 7) * 2; l < 0 ? (M.tri(p, q, q + 1), M.tri(p, q + 1, p + 1)) : (M.tri(p, q + 1, q), M.tri(p, p + 1, q + 1)) } for (let k = 1; k < 6; k++) l < 0 ? M.tri(b + 1, b + k * 2 + 1, b + k * 2 + 3) : M.tri(b + 1, b + k * 2 + 3, b + k * 2 + 1) }
  /** Un masso squadrato (conci d'arco, soglie, gradini): facce appena bombate, spigoli scheggiati. */
  function masso(o) {
    const D = asseDi(o), { L } = D, w = D.P(L / 2, 0, 0), seme = o.n * 2.3, m = METRI.sasso * 3.2, e = 0.004; if (sepolto(...w)) return; const n = Math.max(1, Math.round(L / 0.5)), hx = o.lx / 2 + e, hy = o.ly / 2 + e, t0 = ROCCIA[Math.floor(caso(seme) * 6)], col = o.col.map((v, k) => (k < 3 ? v * (0.6 + 0.4 * t0[k]) : v)), tono = 1.05 + 0.22 * caso(seme + 3), sm = Math.min(0.022, o.lx * 0.16, o.ly * 0.16), t = (k) => (caso(seme + k * 1.9) - 0.5) * 0.009, du = seme * 0.31, dv = seme * 0.17
    const G = [[-1, 1, 1, 0], [1, 1, -1, 0], [1, 1, 0, -1], [1, -1, 0, 1], [1, -1, -1, 0], [-1, -1, 1, 0], [-1, -1, 0, 1], [-1, 1, 0, -1]], S = []; for (let i = 0; i <= n; i++) S.push(i ? i < n ? L * i / n : L + e - sm : -e + sm); qui(w)
    const anello = (s, k, r) => { const b = M.n; let per = 0, pp = null; for (let j = 0; j <= 8; j++) { const [a, c, d, f] = G[j % 8], q = [(a * hx + d * sm * (0.8 + 0.9 * caso(seme + j % 8 + k * 3)) + t(j % 8 + k)) * r, (c * hy + f * sm * (0.8 + 0.9 * caso(seme + j % 8 * 2 + k * 5)) + t(j % 8 + k + 9)) * r]; if (pp) per += Math.hypot(q[0] - pp[0], q[1] - pp[1]); pp = q; const N = D.N(r < 1 ? Math.sign(s - L / 2) * 0.6 : 0, d ? a * 0.3 : a, d ? c : c * 0.3); M.vertice(...D.P(s, ...q), ...N, (s + du) / m, (per + dv) / m, col, tono, SASSO, luce(D.P(s, q[0] * 0.6, q[1] * 0.6), N) * (r < 1 ? 0.8 : 1)) } return b }
    const R = [anello(-e, 20, 0.93), ...S.map((s, i) => anello(s, i, 1)), anello(L + e, 21, 0.93)]
    for (let i = 0; i + 1 < R.length; i++) for (let j = 0; j < 8; j++) { const a = R[i] + j, c = R[i + 1] + j; M.tri(a, c + 1, c); M.tri(a, a + 1, c + 1) }
    for (const l of [-1, 1]) { const s = l < 0 ? -e : L + e, N = D.N(l, 0, 0), A = luce(D.P(s, 0, 0), N), b = M.n; for (let j = 0; j < 8; j++) { const p = ((l < 0 ? R[0] : R.at(-1)) + j) * 5, x = G[j][0] * hx * 0.93, y = G[j][1] * hy * 0.93; M.vertice(M.f[p], M.f[p + 1], M.f[p + 2], ...N, (x + du) / m, (y + dv) / m, col, tono, SASSO, A) } for (let j = 1; j < 7; j++) l < 0 ? M.tri(b, b + j + 1, b + j) : M.tri(b, b + j, b + j + 1) }
  }
  /** Un tronco: mai tondo giusto, con la crepa da ritiro che lo apre per il lungo e gli anelli in testa. */
  function tronco(o) {
    const D = asseDi(o), { L } = D; if (L < 0.1) return; const seme = o.n * 1.7, lati = o.r > 0.1 ? 12 : 9, n = Math.max(1, Math.min(8, Math.round(L / 1.1))), m = METRI.trave, dv = caso(seme) * 2, fuori = o.fuori, crepa = o.r > 0.075, fessa = fuori ? 0.5 + 1.2 * caso(seme + 2) : caso(seme + 2) * 6.28, tono = 0.9 + 0.2 * caso(seme + 9)
    // gli angoli: solo il davanti se dietro c'è il muro; attorno alla crepa due punti stretti
    let A = []; if (fuori) for (let k = 0; k <= lati * 0.62; k++) A.push(fuori + (-1.9 + 3.8 * k / Math.floor(lati * 0.62))); else for (let k = 0; k <= lati; k++) A.push(k / lati * 2 * PI)
    const fa = fuori ? fuori + (fessa - 1.1) * 0.8 : fessa; if (crepa) { A = A.filter((a) => Math.abs(a - fa) > 0.17); A.push(fa - 0.1, fa, fa + 0.1); A.sort((a, b) => a - b) }
    for (let i = 0; i < n; i++) {
      const s0 = L * i / n, s1 = L * (i + 1) / n, w = D.P((s0 + s1) / 2, 0, 0); if (sepolto(...w)) continue; qui(w); const b = M.n
      for (const [s, k] of [[s0, i], [s1, i + 1]]) {
        const t = s / L, r = (o.r + (o.r2 - o.r) * t) * (1.02 + 0.05 * (caso(seme + k * 2.3) - 0.35)), ox = (caso(seme + k * 3.7) - 0.5) * o.r * 0.07, oy = (caso(seme + k * 5.9) - 0.5) * o.r * 0.07, aperto = crepa ? Math.sin(PI * lim(t * 1.1 - 0.05, 0.02, 0.98)) ** 0.5 : 0
        A.forEach((a, j) => { const c = crepa && Math.abs(a - fa) < 1e-6, la = crepa && Math.abs(Math.abs(a - fa) - 0.1) < 1e-6 ? fa + (a - fa) * (0.25 + 0.9 * aperto) : a, q = r * (1 + 0.025 * Math.sin(a * 3 + seme) + 0.016 * Math.sin(a * 5 + k)) * (c ? 1 - 0.2 * aperto : 1), x = Math.cos(la), y = Math.sin(la), N = D.N(0, x, y); M.vertice(...D.P(s, ox + x * q, oy + y * q), ...N, s / m + o.u0, (a * o.r + dv) / m, o.col, c ? 0.4 : tono, TRAVE, luce(D.P(s, x * o.r * 0.8, y * o.r * 0.8), N) * (c ? 0.35 : 1)) })
      }
      const N = A.length; for (let j = 0; j + 1 < N; j++) { const a = b + j, c = a + N; M.tri(a, c + 1, c); M.tri(a, a + 1, c + 1) }
    }
    if (o.tappi) for (const l of [-1, 1]) testa(D, l < 0 ? 0 : L, l, l < 0 ? o.r : o.r2, o.col, seme + l)
  }
  function testa(D, s, l, r, col, seme) {
    const w = D.P(s, 0, 0), N = D.N(l, 0, 0); if (sepolto(...w)) return; qui(w); const A = luce(D.P(s + l * 0.05, 0, 0), N), b = M.n, K = 12, [cu, cv] = casella(seme), g_ = (col[0] + col[1] + col[2]) / 3, vecchia = 0.35 + 0.3 * caso(seme + 11), c = [Math.min(1, (col[0] * (1 - vecchia) + g_ * vecchia) * 1.3), Math.min(1, (col[1] * (1 - vecchia) + g_ * vecchia) * 1.36), Math.min(1, (col[2] * (1 - vecchia) + g_ * vecchia) * 1.4), col[3]], in_ = l * (0.004 + 0.006 * caso(seme + 3))
    M.vertice(...D.P(s + in_, 0, 0), ...N, cu, cv, c, 1.15, TESTA, A)
    for (let k = 0; k < K; k++) { const a = k / K * 2 * PI, x = Math.cos(a), y = Math.sin(a), q = r * (1.02 + 0.03 * (caso(seme + k) - 0.5)); M.vertice(...D.P(s + in_, x * (q - 0.008), y * (q - 0.008)), ...D.N(l, x * 0.25, y * 0.25), cu + x * 0.108, cv + y * 0.108, c, 1, TESTA, A); M.vertice(...D.P(s - l * 0.006, x * q, y * q), ...D.N(l * 0.5, x, y), cu + x * 0.118, cv + y * 0.118, c, 0.8, TESTA, A) }
    for (let k = 0; k < K; k++) { const p = b + 1 + k * 2, q = b + 1 + ((k + 1) % K) * 2; if (l > 0) { M.tri(b, p, q); M.tri(p, p + 1, q + 1); M.tri(p, q + 1, q) } else { M.tri(b, q, p); M.tri(p, q + 1, p + 1); M.tri(p, q, q + 1) } }
  }

  // ───────── Balconi, finestre e gronde: qui il sistema è quello della commessa
  const sistema = (o) => { const e = o.e; return { P: (x, y, z) => [e[0] * x + e[3] * y + e[6] * z + e[9], e[1] * x + e[4] * y + e[7] * z + e[10], e[2] * x + e[5] * y + e[8] * z + e[11]], N: (x, y, z) => [e[0] * x + e[3] * y + e[6] * z, e[1] * x + e[4] * y + e[7] * z, e[2] * x + e[5] * y + e[8] * z] } }
  /** Un quadrilatero piatto con la sua normale (antiorario visto da fuori). */
  function faccetta(S, a, b, c, d, n, U, col, tono, strato, ao) { const k = M.n; [a, b, c, d].forEach((p, i) => M.vertice(...S.P(...p), ...S.N(...n), ...U[i], col, tono, strato, ao)); M.tri(k, k + 1, k + 2); M.tri(k, k + 2, k + 3) }
  const px = (t) => t / 256 * 0.84 // dai punti del ritaglio ai metri
  /** Quanto è scavata l'asse sul fianco, per ogni taglio: [quota nel ritaglio, scavo] sul bordo pari e dispari; gli stessi numeri del disegno in disegni.js. */
  const mezzaluna = (c, r, h) => [[c - h, 0], [c - h * 0.86, r * 0.5], [c - h * 0.5, r * 0.87], [c, r], [c + h * 0.5, r * 0.87], [c + h * 0.86, r * 0.5], [c + h, 0]]
  const TAGLI = {
    cuori: [[...mezzaluna(112, 7, 7), ...mezzaluna(176, 5, 40)], [[78, 0], [80, 7], [83, 11], [88, 13], [94, 10], [104, 0], ...mezzaluna(176, 5, 26)]],
    fessure: [[[62, 0], [62.5, 3], [128, 5], [195.5, 3], [196, 0]]], rombi: [[...mezzaluna(56, 6, 6), [84, 0], [108, 13], [132, 0], [142, 0], [142.5, 2.6], [199.5, 2.6], [200, 0]]],
    barocco: [[[-4, 0.46], [20, 0.46], [34, 0.3], [52, 0.46], [78, 0.47], [104, 0.24], [128, 0.2], [150, 0.36], [176, 0.47], [206, 0.44], [222, 0.28], [236, 0.46], [262, 0.46]].map(([v, h]) => [v, (0.5 - h) * 51.2])],
  }
  /** Il parapetto intagliato: ogni asse è un pezzo di legno spesso due centimetri e mezzo, col fianco sagomato. */
  function intagli(o) {
    const S = sistema(o), T = TAGLI[o.taglio] ?? TAGLI.cuori, H = o.su - o.giu, bordo = (k) => T[k % T.length], alla = (B, v) => { if (v <= B[0][0]) return o.taglio === 'barocco' ? B[0][1] : 0; for (let i = 1; i < B.length; i++) if (v <= B[i][0]) { const [a, b] = [B[i - 1], B[i]]; return a[1] + (b[1] - a[1]) * (v - a[0]) / (b[0] - a[0] || 1) } return o.taglio === 'barocco' ? B.at(-1)[1] : 0 }
    for (let k = 0; ; k++) {
      const u0 = o.p + Math.floor(k / 5) * 0.84 + px((k % 5) * 51.2), u1 = Math.min(o.q, u0 + px(51.2)); if (u1 - u0 < 0.05) break; const w = S.P((u0 + u1) / 2, (o.giu + o.su) / 2, o.z); if (sepolto(...S.P((u0 + u1) / 2, o.su, o.z))) continue; qui(w)
      const L = bordo(k % 5), R = bordo(k % 5 + 1), V = [...new Set([0, ...L.map((q) => q[0]), ...R.map((q) => q[0]), 256])].filter((v) => v >= 0 && v <= 256).sort((a, b) => a - b), seme = o.n + k * 1.7, g = 0.0022 + 0.002 * caso(seme), sb = 0.003 * (caso(seme + 3) - 0.5), tono = 0.92 + 0.3 * caso(seme + 1), m = METRI.legno, dv = Math.floor(caso(seme + 2) * TAVOLE) * m / TAVOLE + 0.012, f = o.z + 0.0125 + sb, r = o.z - 0.0125 + sb, A = [luce(w, S.N(0, 0, 1)), luce(w, S.N(0, 0, -1))]
      const righe = V.map((v) => { const y = o.su - v / 256 * H; return [u0 + g + px(Math.max(0, alla(L, v) - 0.4)), u1 - g - px(Math.max(0, alla(R, v) - 0.4)), y] }), b = M.n, c = 0.004
      for (const [a, d, y] of righe) { // davanti (col filo smussato), fianchi, dietro
        const U = (x) => [y / m + caso(seme) * 3, (x - u0 + dv) / m]
        M.vertice(...S.P(a, y, f - c), ...S.N(-0.9, 0, 0.45), ...U(a), o.col, tono, LEGNO, A[0] * 0.8); M.vertice(...S.P(a + c, y, f), ...S.N(-0.2, 0, 1), ...U(a + c), o.col, tono, LEGNO, A[0]); M.vertice(...S.P(d - c, y, f), ...S.N(0.2, 0, 1), ...U(d - c), o.col, tono, LEGNO, A[0]); M.vertice(...S.P(d, y, f - c), ...S.N(0.9, 0, 0.45), ...U(d), o.col, tono, LEGNO, A[0] * 0.8)
        M.vertice(...S.P(a, y, r), ...S.N(-0.9, 0, -0.45), ...U(a + 0.02), o.col, tono, LEGNO, A[1] * 0.7); M.vertice(...S.P(d, y, r), ...S.N(0.9, 0, -0.45), ...U(d - 0.02), o.col, tono, LEGNO, A[1] * 0.7); M.vertice(...S.P(a, y, r), ...S.N(0, 0, -1), ...U(a), o.col, tono, LEGNO, A[1]); M.vertice(...S.P(d, y, r), ...S.N(0, 0, -1), ...U(d), o.col, tono, LEGNO, A[1])
      }
      for (let i = 0; i + 1 < righe.length; i++) { const p = b + i * 8, q = p + 8; const Q = (x, y) => { M.tri(q + x, q + y, p + y); M.tri(q + x, p + y, p + x) }; Q(0, 1); Q(1, 2); Q(2, 3); Q(4, 0); Q(3, 5); Q(7, 6) }
    }
  }
  /** Un profilo che gira attorno a un riquadro, unito a quarantacinque gradi: `prof` = [[in dentro dal bordo, quanto esce], …] dal bordo verso il centro. */
  function giro(S, x0, y0, x1, y1, z, prof, col, strato, tono, ao, m) {
    const du = caso(x0 * 7 + y0 * 3) * 2; for (let l = 0; l < 4; l++) for (let i = 0; i + 1 < prof.length; i++) {
      const [d, h] = prof[i], [e, k] = prof[i + 1], n0 = -(k - h), n1 = e - d, q = Math.hypot(n0, n1) || 1, c = n0 / q, zz = n1 / q, A = (d) => (l === 0 ? [[x0 + d, y0 + d], [x1 - d, y0 + d]] : l === 1 ? [[x1 - d, y0 + d], [x1 - d, y1 - d]] : l === 2 ? [[x1 - d, y1 - d], [x0 + d, y1 - d]] : [[x0 + d, y1 - d], [x0 + d, y0 + d]]), v = [[0, 1], [-1, 0], [0, -1], [1, 0]][l], [a, b] = A(d), [f, g] = A(e), U = (p, w) => [((l % 2 ? p[1] : p[0]) + du) / m, (w + l * 0.23) / m]
      faccetta(S, [...a, z + h], [...b, z + h], [...g, z + k], [...f, z + k], [v[0] * c, v[1] * c, zz], [U(a, d), U(b, d), U(g, e), U(f, e)], col, tono, strato, ao * (h < 0.03 && k < 0.03 ? 0.6 : 1))
    }
  }
  /** La finestra: controtelaio, un'anta per ogni vetro col suo battente, traversine tonde, gocciolatoio e cerniere. */
  function telaio(o) {
    const S = sistema(o), { x0, x1, y0, y1, z, nx, ny, t } = o, w = S.P((x0 + x1) / 2, (y0 + y1) / 2, z); if (sepolto(w[0], w[1] + (y1 - y0) / 2, w[2])) return; qui(w); const A = Math.max(0.55, luce(S.P((x0 + x1) / 2, (y0 + y1) / 2, z + 0.3), S.N(0, 0, 1))), strato = o.legnoso ? LEGNO : TINTA, m = METRI.legno, col = o.legnoso ? [Math.min(1, o.col[0] * 1.7), Math.min(1, o.col[1] * 2.1), Math.min(1, o.col[2] * 2.8), 0] : o.col, W = (x1 - x0) / nx
    giro(S, x0, y0, x1, y1, z, [[0, 0.118], [t * 0.34, 0.118], [t * 0.42, 0.112], [t * 0.5, 0.098]], col, strato, 1, A, m)
    for (let k = 0; k < nx; k++) {
      const a = x0 + k * W, b = a + W, ia = k ? 0.003 : t * 0.44, ib = k < nx - 1 ? 0.003 : t * 0.44, la = t * 1.02
      giro(S, a + ia, y0 + t * 0.44, b - ib, y1 - t * 0.44, z, [[0, 0.09], [0.004, 0.106], [la - 0.026, 0.106], [la - 0.02, 0.1], [la - 0.016, 0.088], [la - 0.004, 0.08], [la, 0.066], [la, 0.012]], col, strato, 1.04, A, m)
      for (let j = 1; j < ny; j++) { const y = y0 + j * (y1 - y0) / ny, q = 0.017, c0 = a + ia + la - 0.004, c1 = b - ib - la + 0.004; for (const [p, h, r, k2, n] of [[-q, 0.01, -q, 0.055, [0, -1, 0]], [-q, 0.055, -q * 0.4, 0.071, [0, -0.7, 0.7]], [-q * 0.4, 0.071, q * 0.4, 0.071, [0, 0, 1]], [q * 0.4, 0.071, q, 0.055, [0, 0.7, 0.7]], [q, 0.055, q, 0.01, [0, 1, 0]]]) faccetta(S, [c0, y + p, z + h], [c1, y + p, z + h], [c1, y + r, z + k2], [c0, y + r, z + k2], n, [[c0 / m, p / m], [c1 / m, p / m], [c1 / m, r / m], [c0 / m, r / m]], col, 1, strato, A * (n[1] < 0 ? 0.7 : 1)) }
      const g0 = a + ia + 0.02, g1 = b - ib - 0.02, y = y0 + t * 0.44 + la * 0.42 // il gocciolatoio
      faccetta(S, [g0, y, z + 0.128], [g1, y, z + 0.128], [g1, y + 0.03, z + 0.106], [g0, y + 0.03, z + 0.106], [0, 0.6, 0.8], [[0, 0], [1, 0], [1, 0.02], [0, 0.02]], col, 1.02, strato, A); faccetta(S, [g0, y - 0.012, z + 0.106], [g1, y - 0.012, z + 0.106], [g1, y, z + 0.128], [g0, y, z + 0.128], [0, -0.9, 0.4], [[0, 0], [1, 0], [1, 0.02], [0, 0.02]], col, 0.7, strato, A)
      qui(w, true); const cx = k < nx / 2 ? a + ia - 0.004 : b - ib + 0.004; for (const yy of [y0 + 0.16, y1 - 0.16]) for (const [g, h] of [[-0.04, -0.014], [-0.012, 0.012], [0.014, 0.04]]) for (const s of [-1, 1]) { const u = s < 0 ? cx - 0.006 : cx, v = s < 0 ? cx : cx + 0.006, p = z + (s < 0 ? 0.108 : 0.128), q = z + (s < 0 ? 0.128 : 0.108); faccetta(S, [u, yy + g, p], [v, yy + g, q], [v, yy + h, q], [u, yy + h, p], [s * 0.8, 0, 0.6], [[0, 0], [0, 0], [0, 0], [0, 0]], [0.1, 0.095, 0.09, 0], 1, METALLO, A) } /* tre nocche di ferro scuro */; qui(w)
    }
  }
  /** Le scandole in gronda: tre strati di tavolette, ognuna con la sua larghezza e la punta un po' più in dentro o in fuori. */
  function gronda(o) {
    const S0 = sistema(o), G = o.piatta ? (a, y, b) => [b, y, a] : (a, y, b) => [o.l * a, y, b], g = !o.piatta && o.l > 0, S = { P: (a, y, b) => S0.P(...G(a, y, b)), N: (a, y, b) => S0.N(...G(a, y, b)) }, m = METRI.scandole, q = Math.hypot(1, o.pend), nx = o.pend / q, ny = 1 / q
    for (let j = 0; j < 3; j++) for (let b = o.z0 + 0.06 * caso(j * 3), k = 0; b < o.z1 - 0.02; k++) {
      const l = 0.09 + 0.1 * caso(k * 2.3 + j * 7 + o.n), e = Math.min(o.z1, b + l) - 0.003, seme = k * 1.9 + j * 11 + o.n, x = o.m + 0.1 - j * 0.028 + 0.03 * (caso(seme) - 0.5), i = o.m - 0.16, giu = -0.004 + j * 0.017, sp = 0.015 + 0.005 * caso(seme + 2), y = (a) => o.y - o.pend * (a - o.m) + giu, tono = 0.8 + 0.4 * caso(seme + 4), sto = 0.006 * (caso(seme + 5) - 0.5), w = S.P(x, y(x), (b + e) / 2)
      if (sepolto(...w)) { b += l; continue } qui(w); const A = Math.max(0.5, luce(S.P(x + 0.1, y(x), (b + e) / 2), S.N(1, 0, 0))), F = (p, n, t, c) => { const u = [p[0], p[1], p[2], p[3]], z = M.n; u.forEach((v) => M.vertice(...S.P(...v), ...S.N(...n), (v[2] + o.n) / m, (-v[0] + v[1] * 0.5) / m, o.col, t, STRATI.scandole, A * c)); g !== !!o.piatta ? (M.tri(z, z + 2, z + 1), M.tri(z, z + 3, z + 2)) : (M.tri(z, z + 1, z + 2), M.tri(z, z + 2, z + 3)) }
      const P = (a, h, c) => [a, y(a) + h + (c === b ? sto : -sto), c]
      F([P(x, 0, b), P(x, sp, b), P(x, sp, e), P(x, 0, e)], [1, 0.1, 0], tono * 0.85, 1); F([P(i, 0, b), P(x, 0, b), P(x, 0, e), P(i, 0, e)], [-nx, -ny, 0], tono * 0.7, 0.75); if (j === 2 || true) F([P(x, sp, b), P(i, sp, b), P(i, sp, e), P(x, sp, e)], [nx, ny, 0], tono, 1)
      F([P(i, 0, b), P(i, sp, b), P(x, sp, b), P(x, 0, b)], [0, 0, -1], tono * 0.6, 0.8); F([P(x, 0, e), P(x, sp, e), P(i, sp, e), P(i, 0, e)], [0, 0, 1], tono * 0.6, 0.8); b += l
    }
  }

  const ALTRI = { trave, tronco, intagli, telaio, gronda }
  const VESTI = { pietra: muratura, conci: muratura, legno: assi, scandole }
  for (const o of commesse) {
    if (ALTRI[o.k]) ALTRI[o.k](o)
    else if (o.k === 'piano') {
      const F = piano(o, o.tipo === 'legno' && o.vert), R = (o.R ?? o.p).map((p) => F.uv(p)), A = Math.abs(area(R)); if (A < 0.04) continue; const [a, b, c, d] = riquadro(R); if (Math.min((c - a) * F.lu, (d - b) * F.lv) < 0.1) continue
      VESTI[o.tipo](o, F, R, (o.buchi ?? []).map((q) => { const [p, r] = [F.uv([q[0], q[1], 0]), F.uv([q[2], q[3], 0])]; return [Math.min(p[0], r[0]), Math.min(p[1], r[1]), Math.max(p[0], r[0]), Math.max(p[1], r[1]), q[4]] }))
    }
  }
  return [...celle.values()].filter((m) => m.ni).map((m) => m.chiudi())
}
