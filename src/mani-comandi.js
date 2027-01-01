// Le mani della gente (persone.js) su volante e manopole: palmo a contatto, dita chiuse attorno al tubo, polso in linea con l'avambraccio.
// È la stessa presa del protagonista (presa-volante.js), scritta per lo scheletro della folla. Tutto nello spazio della persona: x a sinistra, z avanti, misure già divise per la sua scala.
//   sulVolante(P, lato, W, ang, porta, k)    W: { o, y, z, r, pende } del mezzo; ang: angolo dall'alto, + a sinistra; porta(p): dal mezzo alla persona
//   sullaManopola(P, lato, dentro, fuori, porta)
//   tornano di quanti metri la mano non arriva (0 = presa piena)
import { INDICE as I } from './persone-corpo.js'

const R = Math.PI / 180, lim = (v, a, b) => Math.min(b, Math.max(a, v))
/** Il guanto pesante tiene la mano un po' più lontana dal tubo. */
export const guanti = (spec) => (spec.capi.some((c) => c.n.startsWith('guant')) ? 0.0025 : 0)
const croce = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], per = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], norma = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l) }
/** Dal polso al centro del tubo: lungo le dita e in fuori dal palmo, in metri veri. Trovati a numeri sulla mano cucita (prove/gente-ferma.mjs). */
export const PRESA = { lungo: 0.075, fuori: 0.034, dita: 0.47, pollice: 0.62, sbieco: -0.15, chiudi: [0, 1.35, 1.7] }
/** p: centro del tubo; N verso chi tiene; F dalla parte del dorso; tutti e due di traverso al tubo. f0…f1: quanto la mano può rotolare attorno, in radianti. */
function afferra(P, lato, p, N, F, [f0, f1], polo) {
  const k = P.scala, l = PRESA.lungo / k, h = (PRESA.fuori + (P.guanti ?? 0)) / k /* P.guanti: quanto è spesso il guanto, in metri */, m = P.M[lato], w = m.mano * 3, e = m.avambraccio * 3; let fi = (f0 + f1) / 2, sc = [0, 0, 0], Z, D, v
  for (let n = 0; n < 6; n++) {
    const c = Math.cos(fi), s = Math.sin(fi); Z = [0, 1, 2].map((i) => N[i] * c + F[i] * s); D = [0, 1, 2].map((i) => F[i] * c - N[i] * s); v = [0, 1, 2].map((i) => p[i] + Z[i] * l + D[i] * h)
    P.mano(lato, v[0] + sc[0], v[1] + sc[1], v[2] + sc[2], polo[0], polo[1], polo[2]); const g = [P.P[e] - P.P[w], P.P[e + 1] - P.P[w + 1], P.P[e + 2] - P.P[w + 2]]
    if (n < 5) { fi += (lim(Math.atan2(per(g, F), per(g, N)), f0, f1) - fi) * 0.8; for (let i = 0; i < 3; i++) sc[i] = lim(sc[i] + (v[i] - P.P[w + i]) * 0.8, -0.12, 0.12) } // il busto pieno sposta la mano in avanti (_davanti): qui la mano ha un posto solo
  }
  const T = croce(Z, D).map((q) => q * (lato === 'L' ? 1 : -1) * PRESA.sbieco)
  P.palmo(lato, -Z[0] + T[0], -Z[1] + T[1], -Z[2] + T[2], -D[0], -D[1], -D[2]); P.dita(lato, PRESA.dita - (P.guanti ? 0.19 : 0), PRESA.pollice)
  // indice e medio restavano tesi a forbice: si chiudono di più dalla seconda falange in poi, così girano attorno al tubo senza entrarci
  for (const { i, k: d, g, asse } of m.f) if (g && (d === 1 || d === 2)) { const q = P.q, o = i * 4, a = Math.acos(lim(q[o + 3], -1, 1)) * PRESA.chiudi[g], n = Math.sin(a); q[o] = asse[0] * n; q[o + 1] = asse[1] * n; q[o + 2] = asse[2] * n; q[o + 3] = Math.cos(a) }
  return Math.hypot(v[0] - P.P[w], v[1] - P.P[w + 1], v[2] - P.P[w + 2]) * k
}
export function sulVolante(P, lato, W, ang, porta = (q) => q, polo = null) {
  const x = Math.sin(ang), y = Math.cos(ang), c = Math.cos(W.pende), s = Math.sin(W.pende), O = porta([W.o, W.y, W.z]), a = porta([W.o + x * W.r, W.y + y * W.r * c, W.z + y * W.r * s]), n = porta([W.o, W.y + s, W.z - c]) // N: dal volante verso chi guida
  return afferra(P, lato, a, norma(n.map((v, i) => v - O[i])), norma(a.map((v, i) => v - O[i])), [2 * R, 60 * R], polo ?? [lato === 'L' ? 0.35 : -0.6, -1, -0.15])
}
export function sullaManopola(P, lato, dentro, fuori, porta = (q) => q, polo = null) {
  const a = porta(dentro), b = porta(fuori), T = norma(a.map((v, i) => v - b[i])), p = a.map((v, i) => (v + b[i]) / 2); let N = [0, 0.35, -0.94]; const q = per(N, T); N = norma(N.map((v, i) => v - T[i] * q)); let F = croce(T, N); if (F[1] < 0) F = F.map((v) => -v)
  return afferra(P, lato, p, N, F, [-32 * R, 40 * R], polo ?? [lato === 'L' ? 0.8 : -0.8, -0.8, -0.2])
}
/** Come si sistema sul sedile quella persona: chi è alto sta più giù e più sdraiato, chi ha le braccia corte porta avanti il sedile. Torna { y, z, lean } da aggiungere alla seduta di furto-auto.js. */
export function comodo(P, M, posto) {
  const k = P.scala, r = P.r, t = (a, b) => Math.hypot(r[a * 3] - r[b * 3], r[a * 3 + 1] - r[b * 3 + 1], r[a * 3 + 2] - r[b * 3 + 2]) * k, collo = (r[I.Neck * 3 + 1] - r[I.Pelvis * 3 + 1]) * k, capo = (r[I.Head * 3 + 1] - r[I.Neck * 3 + 1] + 0.264) * k, posta = M.tetto - 0.015 - M.siede.y; let lean = -7, y = 0
  for (; lean > -30 && collo * Math.cos(lean * R) + capo > posta - y; lean -= 0.5) y = Math.max(-0.055, posta - collo * Math.cos(lean * R) - capo)
  const guida = posto === 's', sp = (r[I.L_UpperArm * 3 + 1] - r[I.Pelvis * 3 + 1]) * k, Y = M.siede.y + y + sp * Math.cos(lean * R), Z = M.siede.z + sp * Math.sin(lean * R), W = M.volante, arto = (t(I.L_UpperArm, I.L_Forearm) + t(I.L_Forearm, I.L_Hand)) * 0.84, h = W.y + 0.05 - Y, z = guida ? lim(W.z - 0.055 - Math.sqrt(Math.max(0.01, arto * arto - h * h)) - Z, 0, 0.27) : 0.03
  return { y, z, lean: lean + 6 }
}
