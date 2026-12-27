// La neve sui tetti, com'è dopo qualche giorno: il vento la assottiglia da una parte e l'accumula dall'altra, cala verso la gronda e si apre in
// crepe, il bordo o ricade gonfio o si è spezzato a gradini, qualche lastra è venuta giù e ne resta un pezzo, con le briciole.
// Sono pezzi del Cantiere di edile.js (solo numeri: lavora anche fuori dalla pagina). La pelle, da vicino, gliela dà neve-sopra.js.
import * as THREE from 'three'
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js'
import { caso } from './disegni-misure.js'

const dolce = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }, misto = (a, b, t) => a + (b - a) * t
const sorte = (i, j) => { let n = Math.imul(i | 0, 374761393) + Math.imul(j | 0, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296 }
/** Un rumore morbido fra −1 e 1. */
const onda = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = dolce(0, 1, x - i), v = dolce(0, 1, y - j); return 2 * misto(misto(sorte(i, j), sorte(i + 1, j), u), misto(sorte(i, j + 1), sorte(i + 1, j + 1), u), v) - 1 }
const tondo = (d, r = 0.36) => { const t = 1 - Math.min(1, Math.max(0, d) / r); return Math.sqrt(Math.max(0, 1 - t * t)) }
/** Dove due righe si chiudono in un punto restano triangoli senza area: non si disegnano. */
const buoni = (p, I) => { const o = [], pari = (a, b) => Math.abs(p[a * 3] - p[b * 3]) + Math.abs(p[a * 3 + 1] - p[b * 3 + 1]) + Math.abs(p[a * 3 + 2] - p[b * 3 + 2]) < 1e-5; for (let i = 0; i < I.length; i += 3) if (!pari(I[i], I[i + 1]) && !pari(I[i + 1], I[i + 2]) && !pari(I[i], I[i + 2])) o.push(I[i], I[i + 1], I[i + 2]); return o }
/** Da punti e triangoli alla maglia: liscia dove la neve è tonda, con lo spigolo vivo dove si è spezzata. */
const posa = (C, M, pos, idx, spigolo = 0.95) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(buoni(pos, idx)); C.metti(toCreasedNormals(g, spigolo), M.neve) }
const rete = (righe, n, su) => { const I = []; for (let j = 0; j + 1 < righe; j++) for (let i = 0; i + 1 < n; i++) { const p = j * n + i; su ? I.push(p, p + n, p + n + 1, p, p + n + 1, p + 1) : I.push(p, p + n + 1, p + n, p, p + 1, p + n + 1) } return I }

/** Un cuscinetto di neve su davanzali, cappelli dei camini, tavoli: bordo basso, fianco tondo, cima bombata e un po' sbilenca. */
export function cuscino(C, M, w, h, d, x, y, z, giro = 0) {
  C.entro(x, y, z, giro, () => {
    const F = C.foglio(M.neve), col = [M.neve.c.r, M.neve.c.g, M.neve.c.b, 1], A = [[-1, -1], [-1, 1], [1, 1], [1, -1]], m = Math.min(w, d), r = Math.min(0.46 * m, 1.1 * h), O = [0, 0], s = w * 7.1 + x * 3.3 + z * 5.7 + y
    if (m > 0.42) { // quelli grandi (pilastri, camini) si vedono da vicino: una cupola tonda e un po' sbilenca, col bordo che ondeggia
      const N = 20, J = 6, pos = [], idx = []
      for (let j = 0; j <= J; j++) for (let i = 0; i < N; i++) { const a = i / N * 2 * Math.PI, c = Math.cos(a), t = Math.sin(a), e = j / J * Math.PI / 2, q = Math.cos(e) ** 0.62, u = 1 / (Math.abs(c) ** 5 + Math.abs(t) ** 5) ** 0.2, R = q * u * (1 - 0.05 * (1 + Math.sin(a * 3 + s)) * (j ? 1 : 0.6)); pos.push(c * R * w / 2 + 0.05 * w * Math.sin(s) * Math.sin(e), h * Math.sin(e) ** 0.8 * (0.94 + 0.13 * Math.sin(c * R * 2.3 + s) * Math.cos(t * R * 2 + s * 2)), t * R * d / 2) }
      for (let j = 0; j < J; j++) for (let i = 0; i < N; i++) { const p = j * N + i, n = j * N + (i + 1) % N; idx.push(p, p + N, n + N, p, n + N, n) }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); C.metti(g, M.neve); return
    }
    const storto = A.map((_, k) => [1 + 0.26 * (caso(s + k * 2.3) - 0.5), 0.16 * r * (caso(s + k * 4.1) - 0.2)])
    const giri = (m > 0.3 ? [[0, 0, 0.25], [0.3, 0.72, 0.75], [1, 1, 1]] : [[0, 0, 0.3], [0.7, 1, 1]]).map(([q, e, l]) => A.map(([a, b], k) => { const n = [a * (1 - l) * 0.8, 0.3 + l, b * (1 - l) * 0.8], v = Math.hypot(...n), [alto, rientro] = storto[k]; return [[a * (w / 2 - r * q - rientro), h * e * (e > 0 ? alto : 1), b * (d / 2 - r * q - rientro)], n.map((c) => c / v)] }))
    const q4 = (a, b, c, e) => { C.tri(F, col, a[0], b[0], c[0], a[1], b[1], c[1], O, O, O); C.tri(F, col, a[0], c[0], e[0], a[1], c[1], e[1], O, O, O) }
    for (let j = 0; j + 1 < giri.length; j++) for (let k = 0; k < 4; k++) q4(giri[j][k], giri[j][(k + 1) % 4], giri[j + 1][(k + 1) % 4], giri[j + 1][k])
    q4(...giri.at(-1))
  })
}

/** La coltre di neve su una falda (o su due): `base(a,b)` quota sotto, `punto(a,b,y)` nello spazio; lo spessore cala a quarto di tondo sui bordi liberi. */
export function coltre(C, M, { a0, a1, b0, b1, base, punto = (a, b, y) => [a, y, b], sp = 0.4, seme = 0, liberi = [1, 1, 1, 1], fino = null, dir = 1 }) {
  const fitti = (p, q, l0, l1, passo) => { const o = []; for (const d of [0, 0.03, 0.12, 0.3]) { if (l0) o.push(p + d); if (l1) o.push(q - d) } const n = Math.max(1, Math.round((q - p) / passo)); for (let i = 0; i <= n; i++) o.push(p + (q - p) * i / n); return [...new Set(o.map((v) => +v.toFixed(3)))].filter((v) => v >= p - 1e-3 && v <= q + 1e-3).sort((i, j) => i - j).filter((v, i, A) => !i || v - A[i - 1] > 0.02 || v === q) }
  const A = fitti(a0, a1, liberi[0], liberi[1], fino ? 2.1 : 0.95), B = fitti(b0, b1, liberi[2], liberi[3], fino ? 0.5 : 0.95), pos = [], largo = Math.max(1, a1 - a0)
  for (const b of B) for (const a0v of A) {
    const k = fino ? fino(a0v, b) : 1 + 0.012 * onda(b * 0.9 + seme * 3, a0v > 0 ? 2.5 : 7.5), a = a0v * k // il bordo si ritira a onde
    const e = Math.min(liberi[0] ? tondo(a0v - a0, 0.34) : 1, liberi[1] ? tondo(a1 - a0v, 0.34) : 1, liberi[2] ? tondo(b - b0, 0.34) : 1, liberi[3] ? tondo(b1 - b, 0.34) : 1)
    const vento = 1 + 0.16 * Math.min(1, largo / 5) * (dolce(a0, a1, a0v) * 2 - 1), gonfio = vento + 0.26 * onda(a / 2.1 + seme * 1.7, b / 1.8 + seme) + 0.1 * onda(a / 0.8 - seme, b / 0.75)
    pos.push(...punto(a, b, base(a, b) - 0.03 + e * sp * gonfio))
  }
  posa(C, M, pos, rete(B.length, A.length, dir > 0))
}

/** Un pezzo di lastra rimasto sulla falda: pianta spezzata a cinque o sei lati, fianchi a strati, cima un po' inclinata. `p` = (a, b, y) => punto, `su` come in nevaio. */
function zolla(C, M, p, { a, b, ra, rb, T, seme, su }) {
  const lati = 5 + (caso(seme) > 0.5 ? 1 : 0), giro = caso(seme + 1) * 6, V = [], G = []; for (let i = 0; i < lati; i++) { const t = giro + (i + 0.55 * (caso(seme + i * 1.9) - 0.5)) * 2 * Math.PI / lati, l = 0.78 + 0.34 * caso(seme + i * 2.7); V.push([Math.cos(t) * ra * l, Math.sin(t) * rb * l]) }
  for (let i = 0; i < lati; i++) { const c = V[i], d = V[(i + 1) % lati], m = 0.42 + 0.2 * caso(seme + i * 3.3), k = 0.88 + 0.16 * caso(seme + i * 5.1); G.push(c, [misto(c[0], d[0], m) * k, misto(c[1], d[1], m) * k]) }
  const n = G.length, pos = [], I = [], pa = 0.3 * (caso(seme + 4) - 0.3), pb = 0.35 * (caso(seme + 6) - 0.5)
  for (const [l, y] of [[1.06, -0.03], [0.99, 0.3], [1.02, 0.36], [0.93, 0.82], [0.74, 1]]) G.forEach(([x, z], i) => pos.push(...p(a + x * l, b + z * l, y < 0 ? y : T * y * (1 + pa * x / ra + pb * z / rb + 0.12 * (caso(seme + i * 7.7) - 0.5)))))
  pos.push(...p(a, b, T * 1.03)); for (let j = 0; j < 4; j++) for (let i = 0; i < n; i++) { const k = (i + 1) % n, q = j * n; su ? I.push(q + i, q + n + i, q + n + k, q + i, q + n + k, q + k) : I.push(q + i, q + n + k, q + n + i, q + i, q + k, q + n + k) }
  for (let i = 0; i < n; i++) su ? I.push(4 * n + i, 5 * n, 4 * n + (i + 1) % n) : I.push(4 * n + i, 4 * n + (i + 1) % n, 5 * n); posa(C, M, pos, I, 0.7)
}
const SASSO = new THREE.IcosahedronGeometry(1, 1)
/** Le briciole: quello che si è sbriciolato quando la neve si è rotta. */
function briciole(C, M, p, dove, seme) {
  C.in(1, () => { for (const [i, [a, b, r]] of dove.entries()) { const g = SASSO.clone(), P = g.attributes.position, s = seme * 5.3 + i * 1.7; for (let k = 0; k < P.count; k++) { const f = 0.72 + 0.5 * sorte(Math.round(P.getX(k) * 9) + i * 7, Math.round(P.getY(k) * 9) * 31 + Math.round(P.getZ(k) * 9)); P.setXYZ(k, P.getX(k) * r * f * 1.25, P.getY(k) * r * f * 0.8, P.getZ(k) * r * f) } g.computeVertexNormals(); C.metti(g, M.neve, ...p(a, b, r * 0.25), 0.3 * caso(s), caso(s + 1) * 6, 0.3 * caso(s + 2)) } })
}

/** La neve di un tetto, a falde: `falde` = [{ m: larghezza della falda dal colmo, p: (a, b, y) => punto }] (una o due, col colmo in comune), da `b0` a `b1` lungo il colmo.
 *  Il bordo non è mai dritto: si divide in lastre, e ognuna o sporge gonfia oltre la gronda, o si è spezzata netta, o è scivolata giù e lascia vedere il tetto.
 *  Torna per ogni falda le lastre { da, a, E: fin dove arriva }, che servono alle scandole scoperte. */
export function nevaio(C, M, { falde, b0, b1, sp = 0.42, seme = 1, ritiro = 1, testate = [1, 1], scivola = 0.22, piana = false }) {
  const r = (k) => caso(seme * 7.3 + k * 3.91), L = b1 - b0, fette = falde.map((f, q) => {
    const o = []; let b = b0; for (let k = 0; b < b1 - 0.01; k++) {
      const i = k + q * 40, l = 0.9 + 3.4 * r(i) ** 1.4, fine = b1 - b - l < 0.8 ? b1 : b + l, t = r(i + 7), capo = b === b0 || fine === b1
      const sporge = t < 0.5 ? 0.1 + 0.18 * r(i + 11) : t < 0.8 ? -0.02 + 0.1 * r(i + 11) : -0.08 - 0.42 * r(i + 11), giu = !capo && t > 1 - scivola * 0.7 && f.m > 3 && L > 7 // una lastra intera è venuta giù
      if (piana) o.push({ da: b, a: fine, E: f.m + 0.12 + 0.09 * r(i + 11), rotta: 0, crepa: 0 }) // su una falda quasi piatta la neve non scivola: un bordo solo, a onde
      else { const E = giu ? f.m * (0.34 + 0.3 * r(i + 13)) : ritiro < 1 ? f.m * ritiro * (0.86 + 0.2 * r(i + 11)) : f.m + sporge; o.push({ da: b, a: fine, E, giu, rotta: giu || t >= 0.8 || ritiro < 1 ? 1 : 0, crepa: !giu && sp > 0.2 && f.m > 2.4 && fine - b > 2.6 && r(i + 17) > 0.52 ? 0.22 + 0.4 * r(i + 19) : 0 }) }
      b = fine
    } return o })
  const passo = L > 9 ? 0.4 : 0.34, B = [b0, b0 + 0.05, b0 + 0.16, b0 + 0.36, b1 - 0.36, b1 - 0.16, b1 - 0.05, b1]; for (let k = 1, n = Math.max(1, Math.round(L / passo)); k < n; k++) B.push(b0 + (k + 0.36 * (r(k + 90) - 0.5)) * L / n)
  for (const o of fette) for (const z of o) if (z.rotta) for (let d = z.da + 0.24, k = 0; d < z.a - 0.12; d += 0.17 + 0.12 * r(k + 300), k++) B.push(d)
  const vivo = (a, z) => a.rotta || z.rotta, NETTO = 0.07; for (const o of fette) o.forEach((z, k) => { if (k && vivo(o[k - 1], z)) B.push(z.da - NETTO, z.da + NETTO) })
  const saldi = new Set(fette.flatMap((o) => o.flatMap((z, k) => (k && vivo(o[k - 1], z) ? [+(z.da - NETTO).toFixed(3), +(z.da + NETTO).toFixed(3)] : [])))) // qui il gradino fra due lastre è vivo: queste righe restano
  const st = [...new Set(B.map((v) => +v.toFixed(3)))].sort((a, b) => a - b).filter((v, i, A) => v >= b0 - 1e-3 && v <= b1 + 1e-3 && (saldi.has(v) || i === 0 || i === A.length - 1 || (v - A[i - 1] > 0.045 && A[i + 1] - v > 0.03)))
  /** Le misure della lastra in b; vicino al confine quelle delle due vicine sfumano (piano se sono intere, di colpo se una si è rotta). */
  const qui = (q, b) => {
    const Z = fette[q], i = Math.max(0, Z.findIndex((o) => b <= o.a)), z = Z[i], entro = (j) => (vivo(Z[j - 1], Z[j]) ? NETTO : 0.55), j = i > 0 && b - z.da < entro(i) ? i : i + 1 < Z.length && z.a - b < entro(i + 1) ? i + 1 : 0
    if (!j) return z; const A = Z[j - 1], D = Z[j], l = entro(j), t = dolce(-l, l, b - D.da); return { E: misto(A.E, D.E, t), rotta: misto(A.rotta, D.rotta, t), crepa: z.crepa, da: z.da, a: z.a }
  }
  const profilo = (f, q, b) => {
    const z = qui(q, b), ro = z.rotta, segno = q ? 1 : -1, e = Math.min(testate[0] ? tondo(b - b0) : 1, testate[1] ? tondo(b1 - b) : 1), n1 = onda(b / 1.15 + seme * 3, q * 9 + 2.5), n2 = onda(b / 0.37 + seme, q * 9 + 5.5)
    const E = Math.max(0.5, z.E + misto(0.085 * n1 + 0.03 * n2, 0.2 * n1 + 0.13 * n2, ro)), lato = f.m > 1.5 ? (r(200) > 0.5 ? 1 : -1) * segno : 0
    // sottovento si accumula, al colmo il vento la pela, verso la gronda la neve che cala fa un'onda
    const alto = (a) => sp * e * (1 + dolce(0.1, 1.4, a) * 0.17 * lato - 0.2 * (1 - dolce(0, 0.75, a)) * (falde.length > 1 ? 1 : 0) + 0.24 * onda(segno * a / 1.9 + seme * 2.3, b / 2.3 - seme) + 0.09 * onda(segno * a / 0.7 + seme, b / 0.62) + 0.13 * Math.exp(-(((E - a) / 0.55 - 1.3) ** 2)) * (f.m > 1.5 ? 1 : 0))
    const T = sp * e, w = z.crepa ? dolce(0.1, 1.5, Math.min(b - z.da, z.a - b)) : 0, cr = z.crepa * E + 0.12 * n1, X = [0, 0.1, 0.25, 0.41, 0.58, 0.74, 0.89].map((t) => t * (E - 0.62 * T)), P = []
    X.forEach((a, k) => { const c = k === 2 ? cr - 0.1 : k === 3 ? cr : k === 4 ? cr + 0.08 : a, u = k >= 2 && k <= 4 ? misto(a, c, w) : a; P.push([u, alto(u) * (k === 3 ? 1 - 0.55 * w : k === 4 ? 1 - 0.09 * w : 1) - 0.02]) }) // la crepa: la lastra comincia a staccarsi, il labbro di sotto è già sceso
    const o = alto(E - 0.3 * T), S = Math.max(0, E - f.m) * 0.55, g = 0.02 * n2
    const intera = [[E - 0.44 * T, o * 0.97 - S * 0.1], [E - 0.17 * T, o * 0.85 - S * 0.45], [E - 0.01 * T, o * 0.6 - S * 0.85], [E + 0.03 * T, o * 0.33 - S * 1.05], [E - 0.08 * T, T * 0.05 - S * 1.1], [Math.min(E - 0.16, f.m - 0.02), -0.03]]
    const rotta = [[E - 0.34 * T, o], [E - 0.03 + g, o * 0.97], [E + 0.015 + g, o * 0.72], [E - 0.045 - g, o * 0.6], [E + 0.03, o * 0.27], [E - 0.01, -0.03]] // gli strati di nevicate diverse si rompono a gradini
    intera.forEach(([a, y], k) => P.push([misto(a, rotta[k][0], ro), misto(y, rotta[k][1], ro)])); // il fianco del canale lasciato da una lastra non è mai dritto
    let v = 0, bo = 0; for (const [i, c] of fette[q].entries()) if (i && vivo(fette[q][i - 1], c)) { const d = Math.abs(b - c.da); if (d < 0.7 && 1 - d / 0.7 > v) { v = 1 - d / 0.7; bo = c.da } }
    return P.map(([a, y]) => f.p(a, v ? b + v * dolce(0.2, 0.9, a) * (0.3 * onda(a / 1.3 + bo * 3, seme * 2.5) + 0.12 * onda(a / 0.36 + bo * 7, seme)) : b, y))
  }
  const righe = st.map((b) => falde.length > 1 ? [...profilo(falde[0], 0, b)].reverse().concat(profilo(falde[1], 1, b).slice(1)) : profilo(falde[0], 0, b)), n = righe[0].length, p0 = righe[0][0], p1 = righe[1][0], pn = righe[0][Math.floor(n / 2) + (falde.length > 1 ? 1 : 2)], pm = righe[0][Math.floor(n / 2)]
  // da che parte guarda: il pezzo in cima deve guardare in su
  const u = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], v = [pn[0] - pm[0], pn[1] - pm[1], pn[2] - pm[2]], su = u[2] * v[0] - u[0] * v[2] > 0
  posa(C, M, righe.flat(2), rete(righe.length, n, su))
  // quello che è rimasto per strada: un pezzo della lastra fermo più giù, e le briciole
  falde.forEach((f, q) => { const verso = falde.length > 1 && !q ? !su : su; fette[q].forEach((z, k) => {
    const s = seme * 3.1 + q * 17 + k * 2.7, l = z.a - z.da, libero = f.m - z.E, B = []; if (!z.rotta || libero < 0.12) return
    if (z.giu && libero > 1.1 && caso(s) > 0.25) for (let i = 0, N = 1 + Math.floor(3 * caso(s + 1)); i < N; i++) { const g = i ? 0.45 + 0.3 * caso(s + i * 3) : 0.8 + 0.3 * caso(s + 2), ra = Math.min(0.62 * g, libero * 0.3), rb = Math.min(0.8 * g, l * 0.34), giu = caso(s + i * 2.3 + 4) ** 0.5; zolla(C, M, f.p, { a: z.E + ra + 0.1 + (libero - 2 * ra - 0.2) * giu, b: z.da + rb + 0.1 + (l - 2 * rb - 0.2) * ((caso(s + 3) + i * 0.41) % 1), ra, rb, T: sp * (0.34 + 0.34 * g), seme: s + i * 11, su: verso }) }
    for (let i = 0, N = Math.min(16, Math.round(l * (z.giu ? 4 : 2.2))); i < N; i++) B.push([z.E + 0.1 + (libero - 0.12) * caso(s + i * 1.3) ** 1.5, z.da + 0.1 + (l - 0.2) * caso(s + i * 2.9 + 5), Math.min(sp * 0.42, 0.03 + 0.12 * caso(s + i * 4.7) ** 2.4)])
    briciole(C, M, f.p, B, s)
  }) })
  return fette
}
/** Il tubo fermaneve con le sue staffe e, dietro, la neve che ha trattenuto: un cordone a gobbe che ogni tanto manca. `p` = (a, b, y) => punto sulla falda. */
export function fermaneve(C, M, p, { a, b0, b1, seme = 1 }) {
  C.tondo(p(a, b0, 0.13), p(a, b1, 0.13), 0.024, M.zinco, 5); const N = Math.max(2, Math.round((b1 - b0) / 1.1)); for (let k = 0; k <= N; k++) { const b = misto(b0 + 0.06, b1 - 0.06, k / N); C.in(1, () => C.asta(p(a - 0.2, b, 0.03), p(a, b, 0.14), 0.035, 0.012, M.zinco)); C.in(1, () => C.asta(p(a, b, 0), p(a, b, 0.17), 0.012, 0.045, M.zinco)) }
  const n = Math.max(4, Math.round((b1 - b0) / 0.36)), pos = [], q = p(a, b0, 0), v = p(a, b1, 0), w = p(a - 1, b0, 0)
  for (let k = 0; k <= n; k++) { const b = misto(b0, b1, k / n), h = Math.max(0, 0.13 + 0.17 * onda(b / 1.5 + seme * 4.1, 3.5) + 0.05 * onda(b / 0.4, seme)) * tondo(Math.min(b - b0, b1 - b), 0.4), l = h > 0.01 ? 0.14 + h * 2.1 : 0; for (const [i, y] of [[1, -0.03], [0.62, 0.55], [0.26, 1], [0.08, 0.86], [-0.06, 0.4], [0, -0.03]]) pos.push(...p(a - i * l, b, y > 0 ? h * y : y)) }
  posa(C, M, pos, rete(n + 1, 6, (v[2] - q[2]) * (q[0] - w[0]) - (v[0] - q[0]) * (q[2] - w[2]) > 0), 1.2)
}
