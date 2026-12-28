// Le pose di chi va in montagna a piedi. Si sommano a quelle di movimenti.js (cammina, sta, parla…): prima si chiama l'azione, poi queste spostano busto, testa e mani.
// k va da 0 a 1 ed è quanto la posa c'è: entra ed esce piano, il resto lo fanno le molle del corpo. Metri e gradi, nel sistema della persona.
import { B, canta, liscio, vaga } from './movimenti.js'

const { sin, cos, min, max, abs, PI } = Math, frac = (x) => x - Math.floor(x), lerp = (a, b, k) => a + (b - a) * k, caso = (n) => frac(sin(n * 127.1 + 311.7) * 43758.5453)
/** Un braccio: mano p, direzione delle dita d, palmo q, dita f, gomito g. Scritto per il sinistro, il destro è allo specchio. m: la mano sta ferma nel mondo (1) o segue il busto (0). */
function braccio(c, i, k, p, d, q, f, g, m = 0) {
  if (k <= 0) return; const s = i ? -1 : 1, T = c.T, o = i ? B.R : B.L, L = [s * p[0], p[1], p[2], s * g[0], g[1], g[2], s * d[0], d[1], d[2], s * q[0], q[1], q[2], f[0], f[1]]
  for (let j = 0; j < 14; j++) T[o + j] = lerp(T[o + j], L[j], k); if (m) T[i ? B.mR : B.mL] = max(T[i ? B.mR : B.mL], m * k)
}
/** Quanto una cosa che dura T secondi c'è adesso, con l'entrata e l'uscita. */
export const dura = (t, T, su = 0.6, giu = su) => liscio(0, su, t) * (1 - liscio(T - giu, T, t))

/** In salita il busto va avanti e lo sguardo resta sulla strada, in discesa si sta indietro e si molleggia. g: pendenza nel verso del passo; stanco 0–1. */
export function pendio(c, g, stanco, k = 1) {
  const T = c.T, su = max(0, g), giu = max(0, -g); T[B.sx] += k * (min(19, su * 46) + 5 * stanco * min(1, su * 5) - min(5, giu * 13)); T[B.tx] += k * (-min(9, su * 22) + 7 * stanco * min(1, su * 4) + min(7, giu * 18)); T[B.brx] += k * min(7, su * 16)
  T[B.ginocchia] += k * (0.018 * min(1, giu * 4) + 0.012 * stanco); T[B.largo] += k * 0.02 * min(1, giu * 4); T[B.bocca] = max(T[B.bocca], k * 0.3 * stanco * min(1, su * 5))
}
/** Come tiene le mani mentre sale: i pollici negli spallacci, le mani che spingono sulle cosce quando è ripido, o libere. */
export function maniInSalita(c, stile, g, k = 1) {
  if (stile === 'spallacci') { const q = k * (0.65 + 0.35 * liscio(0.05, 0.2, g)); for (const i of [0, 1]) braccio(c, i, q, [0.112, 1.262, 0.142], [-0.35, 0.9, -0.15], [0.1, 0, -1], [0.72, 0.5], [1, -0.85, 0.05]) }
  else if (stile === 'cosce') { const q = k * liscio(0.24, 0.36, g); if (q > 0) for (const i of [0, 1]) { const f = c.piedi[i], a = f.t < 1 ? 0.35 : 1; braccio(c, i, q * a, [0.13, 0.80, 0.27], [-0.1, -0.75, 0.65], [0, -0.7, -0.7], [0.2, 0.15], [1, 0.2, -0.5]) } }
  else if (stile === 'tasche') for (const i of [0, 1]) braccio(c, i, k * (1 - liscio(0.12, 0.22, abs(g))), [0.212, 0.978, 0.055], [-0.25, -0.8, 0.5], [-0.8, 0, -0.4], [0.25, 0.2], [1, -0.1, -0.8])
}
/** Senza fiato: chino, mani sulle ginocchia, il petto che va su e giù; oppure mani sui fianchi e testa indietro. */
export function fiato(c, t, k, chino = true) {
  const T = c.T, r = sin(t * 3.1 + c.s), q = 0.5 + 0.5 * r; T[B.sorriso] *= 1 - k; T[B.bocca] = max(T[B.bocca], k * (0.22 + 0.2 * q)); T[B.spL] += k * 5 * q; T[B.spR] += k * 5 * q
  if (chino) { T[B.sx] += k * (43 - 3.4 * r); T[B.brx] += 15 * k; T[B.bz] -= 0.11 * k; T[B.tx] += k * (-6 + 9 * vaga(t * 0.4, c.s)); T[B.ginocchia] += 0.085 * k; T[B.largo] += 0.055 * k; for (const i of [0, 1]) braccio(c, i, k, [0.155, 0.60, 0.215], [-0.12, -0.72, 0.62], [-0.2, -0.45, -0.85], [0.22, 0.25], [1, -0.1, -0.35], 1) }
  else { T[B.sx] -= k * (4 + 2.2 * r); T[B.tx] -= k * (7 - 3 * r); for (const i of [0, 1]) braccio(c, i, k, [0.185, 1.045, 0.035], [-0.35, -0.5, 0.75], [-0.9, 0, -0.3], [0.3, 0.2], [1, 0.05, -0.55]) }
}
/** Una mano su un fianco, o tutte e due. */
export function fianchi(c, k, quali = 3) { for (const i of [0, 1]) if (quali & (1 << i)) braccio(c, i, k, [0.185, 1.045, 0.035], [-0.35, -0.5, 0.75], [-0.9, 0, -0.3], [0.3, 0.2], [1, 0.05, -0.55]) }
/** Indica un punto lontano (x, y, z nel sistema del gruppo) col braccio teso. */
export function indica(c, t, k, x, y, z) {
  const p = c.locale({}, x, y, z), a = max(-1.25, min(1.25, Math.atan2(p.x, p.z))), i = a < 0 ? 1 : 0, s = i ? -1 : 1, e = max(-0.12, min(0.35, Math.atan2(p.y - 1.4, Math.hypot(p.x, p.z)))), r = 0.56, m = 0.012 * sin(t * 2.2 + c.s), w = s * a
  braccio(c, i, k, [0.17 + r * sin(w) * 0.85, 1.42 + r * sin(e) + m, 0.05 + r * cos(w)], [sin(w), sin(e), cos(w)], [-cos(w) * 0.3, -0.95, sin(w) * 0.3], [0.62, 0.1], [0.6, -1, -0.2]); c.guarda(x, y, z, 0.85 * k); c.T[i ? B.spR : B.spL] += 6 * k
}
/** Alza la mano e la muove due o tre volte; i = quale. */
export function alzaMano(c, t, k, i, alta = 0) { const u = sin(t * 8.4 + c.s) * k; braccio(c, i, k, [0.30 + 0.045 * u, 1.46 + 0.16 * alta, 0.25], [0.12 + 0.35 * u, 1, 0.05], [0, 0.05, 1], [0.12, 0.35], [0.9, -1, -0.1]); c.T[i ? B.spR : B.spL] += 5 * k; c.T[B.sorriso] = max(c.T[B.sorriso], 0.85 * k) }
/** Un cenno col capo. f 0–1. */
export function cenno(c, f) { const q = sin(PI * min(1, max(0, f))); c.T[B.tx] += 13 * q * q; c.T[B.sorriso] = max(c.T[B.sorriso], 0.7 * q) }
/** Parla: la bocca, e una mano che accompagna. */
export function parlando(c, t, k, mano = c.seme & 1) { canta(c, t * 2.05 + c.s, 0.6 * k); const g = liscio(0.25, 0.8, vaga(t * 1.25, c.s) * 0.5 + 0.5) * k; braccio(c, mano, g, [0.25, 1.13, 0.30], [-0.1, 0.25, 0.9], [-0.6, 0.65, 0], [0.24, 0.2], [0.9, -1, -0.1]); c.T[B.tx] += 3.2 * k * sin(t * 2.7 + c.s) }
/** Si sfila i guanti, un dito per volta, e poi li infila in tasca. f 0–1 lungo tutto il gesto. */
export function sfilaGuanti(c, f) {
  const k = liscio(0, 0.08, f) * (1 - liscio(0.93, 1, f)), i = f < 0.46 ? 0 : 1, u = frac(f / 0.46), tira = liscio(0.62, 0.86, u), dito = 0.012 * sin(u * 34) * (1 - liscio(0.5, 0.62, u)), tasca = liscio(0.88, 0.95, f)
  braccio(c, i, k * (1 - tasca), [0.035, 1.12, 0.285], [-0.75, 0.25, 0.45], [0, -0.75, -0.6], [0.12, 0.1], [1, -0.9, 0]); braccio(c, 1 - i, k * (1 - tasca), [-0.055 + 0.10 * tira + dito, 1.145 + 0.02 * tira, 0.315 + 0.03 * tira], [-0.85, 0, 0.1], [0, -0.9, -0.3], [0.62, 0.6], [1, -0.9, 0.1]); if (tasca > 0) braccio(c, 1, k * tasca, [0.212, 0.978, 0.055], [-0.25, -0.8, 0.5], [-0.8, 0, -0.4], [0.25, 0.2], [1, -0.1, -0.8]); c.T[B.tx] += 17 * k; c.T[B.sx] += 4 * k
}
/** Legge un cartello lì davanti (x, y, z): si china un poco, gli occhi scorrono le righe, ogni tanto un dito le segue. */
export function legge(c, t, k, x, y, z) {
  const T = c.T, r = frac(t * 0.085 + c.s), riga = frac(t * 0.42 + c.s), segue = liscio(0.55, 0.62, r) * (1 - liscio(0.84, 0.92, r)) * k; T[B.sx] += 11 * k; T[B.brx] += 5 * k; c.guarda(x, y + 0.92 - 0.42 * r, z, 0.9 * k); T[B.ty] += 5 * k * (riga - 0.5) * 2; T[B.gx] += 9 * k * (riga - 0.5)
  if (c.seme & 1) fianchi(c, k * (1 - segue), 2); else for (const i of [0, 1]) braccio(c, i, k * (1 - segue), [0.05, 0.955, -0.165], [-0.7, -0.6, -0.1], [0, 0, -1], [0.35, 0.3], [1, 0, -0.7])
  if (segue > 0) braccio(c, 1, segue, [0.06 - 0.12 * riga, 1.18 - 0.22 * r, 0.52], [-0.1, 0.35, 0.95], [0, -1, 0.2], [0.6, 0.1], [0.8, -1, 0])
}
/** Fa una foto agli altri: il telefono nella destra col vetro verso di sé, all'altezza degli occhi, l'altra mano sotto a tenerlo fermo; si sposta e si china per farli stare tutti. */
export function scatta(c, t, k) {
  const T = c.T, m = 0.016 * vaga(t * 0.9, c.s), su = 0.012 * vaga(t * 0.6, c.s + 5), tocca = liscio(0.86, 0.9, frac(t * 0.31 + c.s)) * (1 - liscio(0.93, 0.97, frac(t * 0.31 + c.s)))
  braccio(c, 1, k, [0.075 + m, 1.585 + su, 0.40], [-0.2, 0.95, 0.1], [-0.3, 0, -1], [0.55, 0.5], [1, -0.9, 0.1]); braccio(c, 0, k, [0.045 - m, 1.455 + su + 0.02 * tocca, 0.345], [-0.75, 0.35, 0.5], [-0.1, 0.85, -0.45], [0.3, 0.3], [0.9, -1, 0.1])
  T[B.sx] += 5 * k; T[B.tx] += 3 * k; T[B.ginocchia] += 0.03 * k; T[B.bx] += 0.03 * k * sin(t * 0.7 + c.s); T[B.sorriso] = max(T[B.sorriso], 0.5 * k)
}
/** In posa: ognuno a modo suo, e nessuno sta fermo davvero. */
export function inFoto(c, t, k) {
  const T = c.T, q = Math.floor(caso(c.seme * 3.7) * 4); T[B.sorriso] = max(T[B.sorriso], k); T[B.bocca] = max(T[B.bocca], 0.22 * k); T[B.tz] += k * (caso(c.seme) - 0.5) * 16
  if (q === 0) alzaMano(c, t, k * 0.95, c.seme & 1, 1); else if (q === 1) fianchi(c, k); else if (q === 2) { const i = c.seme & 1; braccio(c, i, k, [0.20, 1.40, 0.30], [0.05, 1, 0.1], [0, 0, 1], [0.2, 0.9], [0.8, -1, 0]); fianchi(c, k, 2 - i) }
}
/** Brontola dietro a uno che è passato troppo vicino: un braccio che si apre e ricade, la testa che scuote. f 0–1. */
export function brontola(c, t, f, x, y, z) { const T = c.T, k = dura(f, 1, 0.14, 0.3), i = c.seme & 1, su = liscio(0.08, 0.26, f) * (1 - liscio(0.55, 0.8, f)); c.guarda(x, y, z, 0.9 * k); braccio(c, i, su, [0.42, 1.30, 0.26], [0.35, 0.35, 0.85], [-0.2, 0.95, 0.1], [0.12, 0.1], [0.9, -1, -0.2]); T[B.ty] += 7 * sin(t * 9) * liscio(0.6, 0.7, f) * (1 - liscio(0.9, 1, f)); T[B.broncio] = max(T[B.broncio], 0.85 * k); T[B.sorriso] *= 1 - k; T[B.bocca] = max(T[B.bocca], k * 0.4 * abs(sin(t * 7))); T[B.spL] += 7 * su; T[B.spR] += 7 * su }
/** Si volta di scatto e si ritrae: qualcosa di veloce passa accanto. */
export function trasale(c, k, x, y, z) { c.guarda(x, y, z, k); c.T[B.stupore] = max(c.T[B.stupore], 0.6 * k); c.T[B.spL] += 6 * k; c.T[B.spR] += 6 * k; c.T[B.sx] -= 3 * k; c.T[B.ginocchia] += 0.02 * k }
/** Seduto a riposare: mani sulle gambe, schiena molle. sed = quota della seduta. */
export function riposa(c, t, sed) { const T = c.T, q = sed / c.k, u = vaga(t * 0.12, c.s); T[B.sx] += 5 + 5 * u; for (const i of [0, 1]) braccio(c, i, 1, [0.13, q + 0.185, 0.34], [-0.25, -0.12, 0.95], [0, -1, -0.1], [0.22, 0.2], [1, -0.3, -0.5], 0.6); T[B.sorriso] = max(T[B.sorriso], 0.3) }
/** Coi bastoncini: le mani davanti ai fianchi, chiuse sulla manopola; avanza quella del bastone in volo. u: −1 dietro … 1 avanti. */
export function impugna(c, i, u, k = 1) { braccio(c, i, k, [0.265, 1.055 + 0.05 * max(0, u), 0.17 + 0.15 * u], [0.02, 0.1, 1], [-1, 0, 0.05], [0.85, 0.75], [0.6, -1, -0.45]) }
