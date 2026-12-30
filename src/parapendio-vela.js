// La vela del parapendio: trentasei cassoni di stoffa cuciti, bocche davanti, bordo di dietro che i freni tirano giù, funi a grappoli fino alle bretelle.
// È una maglia viva: respira col vento, si affloscia a terra, si gonfia salendo, si chiude da un lato. Nient'altro che forme: chi vola sta in parapendio.js.
//   v.aggiorna(s, dt, D)   s: { su, a, freni: [s, d], chiusa, lato, raccolta, carico, t, mani: [V3, V3] } nel sistema del pilota (x destra, y su, −z avanti; zero al petto)
import * as THREE from 'three'
import { SOSTANZE, sostanza, TAGLIA, tipografia } from './sostanze.js'
import { asta, cuci, di, forma, palla, scatola, cordone, anelloDi, tondo, bandierina } from './aereo-materia.js'
import { limita, liscio } from './parapendio-aria.js'
const { sin, cos, max, min, hypot, abs, PI, sqrt, floor } = Math
const CREMA = '#efe6cf', OTTANIO = '#17606b', ARANCIO = '#e8762a', SCURO = '#22272d', CORDA = '#a9a494', GIALLO = '#f0b92f'
export const FORMA = { cassoni: 36, passi: 4, giro: 23, arco: 1.08, raggio: 5.6, alta: 6.7, corda: 2.78, bretelle: 0.56, largo: 0.21 } // cassoni · punti per cassone · punti attorno al profilo · mezzo arco (rad) e raggio · metri sopra il petto · corda al centro · lunghezza e distanza delle bretelle
const { cassoni: NC, passi: K, giro: NP } = FORMA, COL = NC * K, VERT = COL * NP

// Il profilo: dal bordo di dietro sopra la schiena fino al naso, e sotto di nuovo indietro. [quanto indietro 0..1, quanto in alto, è sopra]
const PROFILO = Array.from({ length: NP }, (_, j) => { const q = j / (NP - 1) * 2 - 1, sopra = q < 0, c = 1 - cos(abs(q) * PI / 2), t = 5 * 0.17 * (0.2969 * sqrt(c) - 0.126 * c - 0.3516 * c * c + 0.2843 * c ** 3 - 0.1036 * c ** 4); return [c, sopra ? t * 1.22 : -t * 0.62, sopra] })
const viva = (n) => new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage)
function vestiViva(g, n, C, G, W) { const b = typeof document === 'undefined' ? { u0: 0, u1: 0, v0: 0, v1: 0 } : tipografia().bianco, U = new Float32Array(n * 2); for (let i = 0; i < n; i++) { U[i * 2] = (b.u0 + b.u1) / 2; U[i * 2 + 1] = (b.v0 + b.v1) / 2 } g.setAttribute('normal', viva(n)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setAttribute('color', new THREE.BufferAttribute(C, 4)); g.setAttribute('grana', new THREE.BufferAttribute(G, 4)); g.setAttribute('vento', new THREE.BufferAttribute(W, 4)) }
const corda = (u) => FORMA.corda * sqrt(max(0, 1 - (0.955 * u) ** 2)) ** 0.85
/** L'asse di una bretella, dal moschettone alla cima: tesa verso la vela, o molle che passa dietro la spalla e pende. ang: quanto la vela sta indietro · m: quanto è molle. Riempie 25 terne [y, z, angolo]. */
export const ASSE_B = 24
export function asseBretella(ang, m, o) { let y = 0, z = 0; for (let i = 0; i <= ASSE_B; i++) { const t = i / ASSE_B, a = ang * (1 - m) + (1.25 + (PI - 1.25) * liscio(0.04, 0.42, t)) * m; if (i) { y += cos(a) * FORMA.bretelle / ASSE_B; z += sin(a) * FORMA.bretelle / ASSE_B } o[i * 3] = y; o[i * 3 + 1] = z; o[i * 3 + 2] = a } return o }
const ASB = new Float32Array((ASSE_B + 1) * 3)
/** Un punto della bretella disegnata dritta (x, y, z), portato dove sta adesso. */
export function sullaBretella(A, m, x, y, z, o) { const B = FORMA.bretelle, t = limita(y / B, 0, 1), i = min(ASSE_B - 1, floor(t * ASSE_B)), k = t * ASSE_B - i, j = i * 3, a = A[j + 2] + (A[j + 5] - A[j + 2]) * k, e = y - t * B, c = cos(a), s = sin(a); o[0] = x + 0.05 * m * sin(PI / 2 * min(1, t * 2.5)); o[1] = A[j] + (A[j + 3] - A[j]) * k + e * c - z * s; o[2] = A[j + 1] + (A[j + 4] - A[j + 1]) * k + e * s + z * c; o[3] = a; return o }
/** Piega la maglia di una bretella: posizioni e normali di partenza restano da parte. */
export function piegaBretella(M, A, m) { const g = M.geometry, P = g.attributes.position, N = g.attributes.normal, u = M.userData, o = [0, 0, 0, 0]; u.P ??= P.array.slice(); u.N ??= N.array.slice(); for (let i = 0; i < P.count; i++) { const k = i * 3; sullaBretella(A, m, u.P[k], u.P[k + 1], u.P[k + 2], o); P.array[k] = o[0]; P.array[k + 1] = o[1]; P.array[k + 2] = o[2]; const c = cos(o[3]), s = sin(o[3]), ny = u.N[k + 1], nz = u.N[k + 2]; N.array[k + 1] = ny * c - nz * s; N.array[k + 2] = ny * s + nz * c } P.needsUpdate = N.needsUpdate = true }
const caso = (n) => { const s = sin(n * 127.1) * 43758.5453; return s - floor(s) }

// ───────── Le funi: per lato quattro grappoli su tre file, più il ventaglio dei freni
const GRAPPOLI = []; for (const l of [-1, 1]) for (const [fila, dove] of [0.10, 0.36, 0.64].entries()) for (const u of [0.13, 0.38, 0.62, 0.86]) GRAPPOLI.push({ l, fila, c: dove, u: u * l, rami: [-0.075, 0.075] })
const FRENI = [-1, 1].flatMap((l) => [0.22, 0.42, 0.6, 0.76, 0.9].map((u) => ({ l, u: u * l })))
const NODI = 5, FACCE = 4, TRATTI = GRAPPOLI.length * 3 + FRENI.length + 4 // un tronco e due rami per grappolo · il ventaglio · le due mandate dei freni, in due pezzi
const GIRO4 = Array.from({ length: FACCE }, (_, q) => [cos(q * 2 * PI / FACCE), sin(q * 2 * PI / FACCE)])

export class Vela {
  constructor() {
    const C = new Float32Array(VERT * 4), G = new Float32Array(VERT * 4), W = new Float32Array(VERT * 4), I = [], tg = TAGLIA[SOSTANZE.tessuto], T = Object.fromEntries([['o', OTTANIO], ['a', ARANCIO], ['c', CREMA], ['s', SCURO], ['g', GIALLO]].map(([k, c]) => [k, new THREE.Color(c)]))
    this.u = new Float32Array(COL); this.gobba = new Float32Array(COL); this.sfatti = new Float32Array(VERT * 3); this.fissi = new Float32Array(VERT * 4) // sfatti: come resta quando ci cade da sola · fissi: dove si adagia a terra, e quanto si gonfiano le pieghe
    for (let n = 0; n < NC; n++) for (let k = 0; k < K; k++) {
      const col = n * K + k, u = ((n + k / (K - 1)) / NC) * 2 - 1, r = abs((n + 0.5) / NC * 2 - 1); this.u[col] = u; this.gobba[col] = sin(PI * k / (K - 1)); const c = corda(u)
      for (let j = 0; j < NP; j++) {
        const i = col * NP + j, [q, , sopra] = PROFILO[j], bocca = !sopra && q > 0.004 && q < 0.075 && r < 0.9, freccia = r // i colori cambiano sulle cuciture, mai in mezzo a un cassone
        const t = bocca ? T.s : sopra ? (freccia > 0.80 ? T.a : freccia > 0.72 ? T.c : freccia > 0.40 ? T.o : freccia > 0.33 ? T.c : freccia > 0.12 ? T.a : T.g) : (freccia > 0.72 ? T.a : T.c), e = k % (K - 1) ? 1 : 0.82
        C.set([t.r * e, t.g * e, t.b * e, 0], i * 4); G.set([(u + 1) * 6.0 / tg, q * c / tg + (sopra ? 0 : 0.5), SOSTANZE.tessuto, 0], i * 4); const m = 0.035 * max(0, q - 0.75) * 4; W.set([0, m, m * 0.4, caso(n)], i * 4)
        const a = caso(n * 3 + 1), b = caso(j + n * 7); const X = u * 4.9 + 0.07 * sin(q * 7 + u * 21), Z = (1 - q) * c, onda = (0.5 + 0.5 * sin(X * 3.7 + 1.9 * sin(Z * 1.6 + X * 0.7))) ** 2, fine = (0.5 + 0.5 * sin(X * 9.1 - Z * 2.3 + 2 * sin(X * 1.3))) ** 3; void a; void b
        this.fissi.set([X, 0.035 + (0.15 * onda + 0.06 * fine) * (0.45 + 0.55 * sin(PI * min(1, q * 0.9 + 0.05))) + 0.025 * this.gobba[col] + (sopra ? 0 : 0.03), 0, caso(n * 5 + j * 11)], i * 4)
        { const cresta = (v) => 1 - abs(sin(v)), xs = u * (4.35 + 0.35 * sin(u * 3.1 + 1)) + 0.16 * sin(q * 5.2 + u * 8.3) + 0.07 * sin(q * 13 + n * 1.7), zs = 5.05 + (1 - q) * c * 0.62 + 0.42 * sin(u * 4.3 + 0.6) + 0.17 * sin(u * 13.7 + 2) + 0.09 * sin(xs * 9 + q * 6), orlo = 0.25 + 0.75 * sin(PI * min(1, q * 0.86 + 0.08)), aria = 0.05 + 0.11 * caso(n * 3 + 1) ** 2 // l'aria rimasta dentro, diversa da cassone a cassone
          this.sfatti.set([xs, 0.03 + orlo * (0.24 * cresta(xs * 1.55 + 1.5 * sin(zs * 1.7 + xs * 0.6)) ** 3 + 0.13 * cresta(xs * 3.9 - zs * 2.1 + 1.2 * sin(xs * 1.1)) ** 2 + 0.05 * cresta(zs * 6.5 + xs * 1.9) ** 2 + aria * this.gobba[col]) + (sopra ? 0.045 : 0), zs], i * 3) }
        if (k < K - 1 && j < NP - 1) I.push(i, i + 1, i + NP, i + NP, i + 1, i + NP + 1)
      }
    }
    const g = this.g = new THREE.BufferGeometry(); this.p = viva(VERT); g.setAttribute('position', this.p); vestiViva(g, VERT, C, G, W); g.setIndex(I); this.m = new THREE.Mesh(g, sostanza()); this.m.castShadow = this.m.receiveShadow = true; this.m.frustumCulled = false
    const n = TRATTI * NODI * FACCE, f = this.f = new THREE.BufferGeometry(), FC = new Float32Array(n * 4), FG = new Float32Array(n * 4), J = [], K0 = new THREE.Color(CORDA), K1 = new THREE.Color(ARANCIO)
    for (let s = 0; s < TRATTI; s++) { const c = s >= GRAPPOLI.length * 3 ? K1 : K0; for (let i = 0; i < NODI * FACCE; i++) { const o = (s * NODI * FACCE + i) * 4; FC.set([c.r, c.g, c.b, 0], o); FG.set([i % FACCE / FACCE, floor(i / FACCE) * 14, SOSTANZE.corda, 0], o) } for (let k = 0; k < NODI - 1; k++) for (let q = 0; q < FACCE; q++) { const a = (s * NODI + k) * FACCE + q, b = (s * NODI + k) * FACCE + (q + 1) % FACCE; J.push(a, b, a + FACCE, b, b + FACCE, a + FACCE) } }
    this.fp = viva(n); f.setAttribute('position', this.fp); vestiViva(f, n, FC, FG, new Float32Array(n * 4)); f.setIndex(J); this.funi = new THREE.Mesh(f, sostanza()); this.funi.castShadow = this.funi.receiveShadow = true; /* lo stesso programma della stoffa: aprendola in volo le funi ci sono dal primo fotogramma */ this.funi.frustumCulled = false
    this.nodi = new Float32Array(TRATTI * NODI * 3); this.o = new THREE.Group(); this.o.add(this.m, this.funi); this.o.userData.senzaPiede = true
  }
  /** suolo(x, z): la neve nel sistema della vela, o null in volo. */
  aggiorna(s, D = 14, suolo = null) {
    const P = this.p.array, F = this.fissi, R0 = FORMA.raggio, t = s.t, a = limita(s.a, 0, 1.1), bassa = 1 - liscio(0.02, 0.5, s.su), ang = (1 - s.su) * PI / 2, ca = cos(ang), sa = sin(ang), rac = s.raccolta ?? 0, vivo = s.scuote ?? 0, tocca = s.su < 0.999 && suolo, apre = s.apre ?? 1, tesa = s.tesa ?? 1, disfa = s.sfatta ?? 0, SF = this.sfatti
    for (let col = 0, o = 0, i = 0; col < COL; col++) {
      const u = this.u[col], go = this.gobba[col], lato = u < 0 ? 0 : 1, fr = s.freni[lato] * liscio(0.05, 0.4, abs(u)), c = corda(u), chiude = s.chiusa > 0 && (u < 0 ? -1 : 1) === s.lato ? liscio(0.62 - s.chiusa * 0.9, 0.95 - s.chiusa * 0.5, abs(u)) * min(1, s.chiusa * 2.6) : 0
      const th = u * FORMA.arco * (1 - 0.05 * (1 - a)), st = sin(th), ct = cos(th), gonfio = a * (1 - 0.85 * chiude) * (1 + 0.018 * sin(t * 2.1 + u * 3)), onda = vivo * 0.05 * sin(t * 11 + u * 9), freccia = 0.30 * u * u, giu = chiude * 1.9
      for (let j = 0; j < NP; j++, i++, o += 3) {
        const q = PROFILO[j][0], h = PROFILO[j][1] * c * gonfio * (1 + 0.16 * go * (1 - q * 0.6)) + 0.028 * go * gonfio * (PROFILO[j][2] ? 1 : -1), dietro = max(0, (q - 0.68) / 0.32), tira = fr * 0.62 * dietro ** 1.4 * c * 0.42 + onda * dietro, r = R0 + h - tira
        let x = st * r * (1 - 0.42 * chiude), y = FORMA.alta - R0 + ct * r - giu, z = (q - 0.30) * c * (1 - 0.10 * fr * dietro) + freccia + chiude * 0.8
        if (apre < 1) { const w = 1 - apre, grinza = sin(u * 58 + q * 3) * w; x = x * apre + 0.10 * w * sin(u * 23 + q * 9); z = z * (0.30 + 0.70 * apre) + 0.16 * grinza; y = (y - (1 - Math.abs(u)) * 0.5 * w + 0.5 * w * q + 0.12 * grinza * sin(t * 31 + u * 7)) * tesa } // si spalanca da un fagotto lungo, la stoffa sbatte
        if (s.su < 0.999) { // dietro alle spalle: ruota attorno al petto; in basso si adagia sulla neve, bordo di dietro verso chi parte
          const y1 = y * ca - z * sa * 0.9, z1 = y * sa + z * ca; y = y1; z = z1
          if (bassa > 0) { const k = i * 4, m = i * 3; let X = F[k], Z = 5.0 + (1 - q) * c * 0.94 + 0.35 * u * u, H = F[k + 1]; if (disfa) { X += (SF[m] - X) * disfa; H += (SF[m + 1] - H) * disfa; Z += (SF[m + 2] - Z) * disfa } const Y = suolo ? suolo(X, Z) + H : -1.2; x += (X - x) * bassa; z += (Z - z) * bassa; y += (Y - y) * bassa }
          if (rac > 0) { const k = liscio(0, 1, rac), X = 0.46 * u + 0.05 * sin(q * 5), Z = 1.12 + 0.52 * (q - 0.5) * (1 - 0.45 * u * u) + 0.03 * sin(u * 23), piega = 0.5 + 0.5 * sin(u * 62 + q * 2.2), Y = (suolo ? suolo(X, Z) : -1.2) + 0.035 + (0.09 + 0.20 * piega ** 0.7) * (1 - 0.7 * u * u) * sin(PI * limita(0.12 + 0.76 * q, 0, 1)) + (PROFILO[j][2] ? 0.012 : 0); x += (X - x) * k; z += (Z - z) * k; y += (Y - y) * k + 0.10 * sin(PI * k) } // raccolta a fisarmonica fra le braccia, una piega per cassone
          if (tocca) y = max(y, suolo(x, z) + 0.03 + (F[i * 4 + 1] * (1 - disfa) + SF[i * 3 + 1] * disfa) * bassa)
        }
        P[o] = x; P[o + 1] = y; P[o + 2] = z
      }
    }
    this.p.needsUpdate = true; this.luce(); this.tendi(s, D, tocca ? suolo : null)
  }
  /** Il punto della vela a quell'apertura, sotto il profilo: ci si legano le funi. */
  sotto(u, q, o) { const col = min(COL - 1, max(0, Math.round((u + 1) / 2 * NC) * K)), j = min(NP - 1, Math.round((NP - 1) / 2 * (1 + Math.acos(1 - q) / (PI / 2)))), i = (min(COL - 1, col) * NP + j) * 3, P = this.p.array; o[0] = P[i]; o[1] = P[i + 1]; o[2] = P[i + 2]; return o }
  tendi(s, D, suolo) {
    const B = FORMA.bretelle, L = FORMA.largo, A = [0, 0, 0], E = [0, 0, 0], M = [0, 0, 0], T = [0, 0, 0]; let n = 0; const molle = 1 - liscio(0.15, 0.7, s.su), rac = liscio(0.1, 0.7, s.raccolta ?? 0)
    const filo = (a, b, lenta) => { for (let k = 0; k < NODI; k++) { const u = k / (NODI - 1), o = (n * NODI + k) * 3, g = sin(PI * u); let x = a[0] + (b[0] - a[0]) * u + g * lenta * 0.30 * sin(n * 2.4), y = a[1] + (b[1] - a[1]) * u - g * lenta * 0.5, z = a[2] + (b[2] - a[2]) * u; if (suolo) { x += 0.10 * lenta * g * sin(u * 9 + n); y = max(y, suolo(x, z) + 0.028) } const F = this.nodi; F[o] = x; F[o + 1] = y; F[o + 2] = z } n++ }
    const mb = s.molle ?? 0, AB = asseBretella((1 - s.su) * PI / 2, mb, ASB), O = [0, 0, 0, 0], cima = (l, x, y, z) => { sullaBretella(AB, mb, x, y, z, O); T[0] = l * (L + O[0]); T[1] = O[1]; T[2] = O[2]; if (suolo) T[1] = max(T[1], suolo(T[0], T[2]) + 0.03) } // le funi partono dalla cima vera delle bretelle
    for (const q of GRAPPOLI) { cima(q.l, 0.02 * q.fila, B, -0.02 + 0.022 * q.fila); this.sotto(q.u, q.c, A); this.sotto(q.u + q.rami[1], q.c, E); const k = 0.66; for (let i = 0; i < 3; i++) M[i] = T[i] + ((A[i] + E[i]) / 2 - T[i]) * k; if (rac) for (let i = 0; i < 3; i++) M[i] += (T[i] - M[i]) * rac; if (suolo) M[1] = max(M[1], suolo(M[0], M[2]) + 0.012); filo(T, M, molle); filo(M, this.sotto(q.u + q.rami[0], q.c, A), molle * 0.4); filo(M, this.sotto(q.u + q.rami[1], q.c, A), molle * 0.4) }
    for (const l of [0, 1]) { const S = l ? 1 : -1; A[0] = S * 1.35; A[1] = FORMA.alta * 0.62; A[2] = 0.95; if (s.su < 0.999) { const c = cos((1 - s.su) * PI / 2), e = sin((1 - s.su) * PI / 2), y = A[1]; A[1] = y * c - A[2] * e; A[2] = y * e + A[2] * c } if (rac) { A[0] *= 1 - rac * 0.8; A[2] += (0.9 - A[2]) * rac; A[1] += (0 - A[1]) * rac } if (suolo) A[1] = max(A[1], suolo(A[0], A[2]) + 0.012)
      for (const q of FRENI) if (q.l === S) filo(A, this.sotto(q.u, 0.995, E), 0.12 * (1 - s.freni[l]) + molle * 0.5); cima(S, 0.05, B * 0.92, 0.005); filo(T, A, 0.10 * (1 - s.freni[l]) + molle); const m = s.mani?.[l]; if (m) { const x = T[0] - m.x, y = T[1] - m.y, z = T[2] - m.z, l = 0.112 / (hypot(x, y, z) || 1); E[0] = m.x + x * l; E[1] = m.y + y * l; E[2] = m.z + z * l } else { E[0] = T[0]; E[1] = T[1] - 0.05; E[2] = T[2] } filo(E, T, 0.03) }
    this.tubi(D)
  }
  tubi(D) { // mai più sottili di mezzo punto da lontano
    const r0 = max(0.0008, D * 0.0003), F = this.nodi, P = this.fp.array, N = this.f.attributes.normal.array
    for (let s = 0; s < TRATTI; s++) { const r = s >= GRAPPOLI.length * 3 ? r0 * 1.1 : r0; for (let k = 0; k < NODI; k++) {
      const i = (s * NODI + k) * 3, a = (s * NODI + max(0, k - 1)) * 3, b = (s * NODI + min(NODI - 1, k + 1)) * 3; let tx = F[b] - F[a], ty = F[b + 1] - F[a + 1], tz = F[b + 2] - F[a + 2]; const l = hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l
      const piano = abs(ty) < 0.9; let ux = piano ? -tz : 0, uy = piano ? 0 : tz, uz = piano ? tx : -ty; const m = hypot(ux, uy, uz) || 1; ux /= m; uy /= m; uz /= m; const vx = ty * uz - tz * uy, vy = tz * ux - tx * uz, vz = tx * uy - ty * ux
      for (let q = 0; q < FACCE; q++) { const c = GIRO4[q][0], e = GIRO4[q][1], o = (i / 3 * FACCE + q) * 3, nx = ux * c + vx * e, ny = uy * c + vy * e, nz = uz * c + vz * e; P[o] = F[i] + nx * r; P[o + 1] = F[i + 1] + ny * r; P[o + 2] = F[i + 2] + nz * r; N[o] = nx; N[o + 1] = ny; N[o + 2] = nz } } }
    this.fp.needsUpdate = this.f.attributes.normal.needsUpdate = true
  }
  /** Le normali dai vicini della griglia, cassone per cassone: la cucitura resta un taglio netto. */
  luce() {
    const P = this.p.array, N = this.g.attributes.normal, n = N.array, riga = NP * 3
    for (let col = 0, i = 0; col < COL; col++) { const k = col % K, su = k ? -riga : 0, giu = k < K - 1 ? riga : 0; for (let j = 0; j < NP; j++, i++) {
      const o = i * 3, a = o + (j ? -3 : 0), b = o + (j < NP - 1 ? 3 : 0), c = o + su, d = o + giu, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[d] - P[c], vy = P[d + 1] - P[c + 1], vz = P[d + 2] - P[c + 2]; const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, m = 1 / (sqrt(x * x + y * y + z * z) || 1); n[o] = x * m; n[o + 1] = y * m; n[o + 2] = z * m } }
    N.needsUpdate = true
  }
  togli() { this.g.dispose(); this.f.dispose(); this.o.removeFromParent() }
}

// ───────── L'imbrago, nel sistema del petto (y lungo la schiena, −z avanti): schienale, spallacci, cinghia del petto, bretelle con i moschettoni
export const dorso = forma('paraDorso', () => {
  const P = []; di('tessuto'); P.push(scatola(0.40, 0.56, 0.13, OTTANIO, [0, -0.20, 0.215], [0.06, 0, 0], 0.055), scatola(0.33, 0.26, 0.07, SCURO, [0, -0.28, 0.285], [0.10, 0, 0], 0.03), scatola(0.30, 0.030, 0.012, ARANCIO, [0, -0.10, 0.288], [0.06, 0, 0]))
  for (const l of [-1, 1]) { P.push(cinghia([[l * 0.12, 0.10, 0.175], [l * 0.128, 0.155, 0.06], [l * 0.135, 0.130, -0.086], [l * 0.150, -0.01, -0.149], [l * 0.187, -0.17, -0.114], [l * 0.205, -0.30, 0.04]], 0.046, SCURO)); P.push(cinghia([[l * 0.185, -0.17, -0.10], [l * 0.205, -0.10, -0.06], [l * 0.21, 0, -0.02]], 0.034, ARANCIO)) }
  P.push(cinghia([[-0.155, -0.045, -0.150], [-0.06, -0.05, -0.171], [0.06, -0.05, -0.171], [0.155, -0.045, -0.150]], 0.030, SCURO)); di('gomma'); P.push(scatola(0.055, 0.040, 0.016, '#15181c', [0, -0.05, -0.179], [0, 0, 0], 0.005))
  di('zinco'); for (const l of [-1, 1]) P.push(anelloDi(0.022, 0.0045, '#c9ced3', [l * 0.21, 0.012, -0.015], [0, 0, 0], 24)); return cuci(P)
})
export const seduta = forma('paraSeduta', () => { const P = []; di('tessuto'); P.push(scatola(0.42, 0.075, 0.42, OTTANIO, [0, -0.135, -0.05], [-0.06, 0, 0], 0.035), scatola(0.36, 0.10, 0.20, SCURO, [0, -0.165, 0.07], [0, 0, 0], 0.045)); return cuci(P) })
/** I cosciali: restano legati al bacino anche quando la seduta si ripiega dietro le gambe. */
export const cosciali = forma('paraCosciali', () => { const P = []; di('tessuto'); for (const l of [-1, 1]) P.push(cinghia([[l * 0.20, -0.13, -0.20], [l * 0.16, 0.05, -0.17], [l * 0.10, 0.06, -0.14], [l * 0.05, -0.08, -0.12]], 0.040, SCURO), cinghia([[l * 0.205, -0.12, -0.10], [l * 0.21, 0.02, 0.0], [l * 0.208, 0.17, 0.03]], 0.040, ARANCIO)); return cuci(P) })
/** Una bretella: tre nastri che si aprono verso le tre file di funi, con le maglie d'acciaio in cima e la puleggia del freno. */
export const bretella = forma('paraBretella', () => { const P = [], B = FORMA.bretelle; for (const i of [0, 1, 2]) { di('tessuto'); P.push(cinghia([0, 0.33, 0.67, 1].map((t) => [0.02 * i * t, 0.01 + (B - 0.03) * t, (-0.02 + 0.022 * i) * t]), 0.020, i === 0 ? ARANCIO : SCURO)); di('zinco'); P.push(anelloDi(0.010, 0.0024, '#c9ced3', [0.02 * i, B - 0.012, -0.02 + 0.022 * i], [0, 0.6, 0], 14)) } P.push(anelloDi(0.012, 0.003, '#8e959a', [0.05, B * 0.92, 0.005], [0, PI / 2, 0], 14)); return cuci(P) })
/** La maniglia del freno: un anello di nastro con l'anima di plastica, da stringere nel pugno. */
export const maniglia = forma('paraManiglia', () => { di('gomma'); const P = [tondo(0.0115, 0.0115, 0.112, SCURO, [0, 0, 0], [0, 0, PI / 2], 18)]; di('tessuto'); P.push(cordone([[-0.058, 0, 0], [-0.062, 0.030, 0], [-0.046, 0.072, 0], [0, 0.112, 0], [0.046, 0.072, 0], [0.062, 0.030, 0], [0.058, 0, 0]], 0.0042, ARANCIO, 40, 9)); return cuci(P) })
/** La manica a vento del prato di partenza: il palo resta fermo, la calza si gira e si riempie. */
export const palo = forma('paraPalo', () => { di('zinco', 0.2); const P = [asta([0, -0.4, 0], [0, 3.6, 0], 0.028, '#b9bec2', 1, 14), anelloDi(0.17, 0.008, '#8e959a', [0.17, 3.5, 0], [0, PI / 2, 0], 24)]; di('vernice', 0.5); P.push(palla(0.045, ARANCIO, [0, 3.63, 0])); return cuci(P) })
export const calza = forma('paraCalza', () => { di('tessuto'); const L = 1.5, n = 30, m = 22, X = [], I = [], C = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const t = i / n, a = j / m * 2 * PI, r = 0.17 - 0.085 * t + 0.006 * sin(t * 40) * t; X.push(t * L, r * sin(a), r * cos(a)); const c = new THREE.Color(floor(t * 5) % 2 ? CREMA : ARANCIO); C.push(c.r, c.g, c.b); if (i < n && j < m) { const p = i * (m + 1) + j; I.push(p, p + m + 1, p + 1, p + 1, p + m + 1, p + m + 2) } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(X, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('dati', new THREE.Float32BufferAttribute(new Float32Array(X.length / 3 * 2), 2)); g.setIndex(I); g.computeVertexNormals(); return cuci([vestitaCalza(g)]) })
import { vestita } from './aereo-materia.js'
function vestitaCalza(g) { return vestita(g, 0.12) }
/** Un nastro piatto che segue quei punti, girato verso fuori. */
function cinghia(punti, w, c) {
  const q = new THREE.CatmullRomCurve3(punti.map((v) => new THREE.Vector3(...v))), n = 22, X = [], C = [], I = [], k = new THREE.Color(c), T = new THREE.Vector3(), N = new THREE.Vector3(), B = new THREE.Vector3(), CENTRO = new THREE.Vector3(0, -0.1, 0.05), s = 0.0035
  for (let i = 0; i <= n; i++) { const p = q.getPoint(i / n); q.getTangent(i / n, T); N.copy(p).sub(CENTRO).setY(p.y > 0.08 ? 0.3 : 0); N.addScaledVector(T, -N.dot(T)).normalize(); B.crossVectors(T, N); for (const [b, h] of [[-1, 0], [-1, 1], [1, 1], [1, 0]]) { X.push(p.x + B.x * b * w / 2 + N.x * h * s * 2, p.y + B.y * b * w / 2 + N.y * h * s * 2, p.z + B.z * b * w / 2 + N.z * h * s * 2); C.push(k.r, k.g, k.b) } if (i < n) for (let j = 0; j < 4; j++) { const a = i * 4 + j, d = i * 4 + (j + 1) % 4; I.push(a, a + 4, d, d, a + 4, d + 4) } }
  const g0 = new THREE.BufferGeometry(); g0.setAttribute('position', new THREE.Float32BufferAttribute(X, 3)); g0.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g0.setAttribute('dati', new THREE.Float32BufferAttribute(new Float32Array(X.length / 3 * 2), 2)); g0.setIndex(I); const g = g0.toNonIndexed(); g.computeVertexNormals(); return vestita(g)
}
void bandierina
