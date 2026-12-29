// Le facciate delle case di qui, viste da vicino: le cornici dipinte attorno alle finestre, i cantonali, la meridiana, il numero civico,
// la cassetta delle lettere, la parabola, le persiane chiuse e gli avvolgibili. Tutto a pennellate piatte (un dito fuori dal muro) o in pochi
// pezzi: va nei particolari, che da lontano spariscono. Si lavora nel piano della facciata: x lungo il muro, z verso fuori.
const caso = (a, b = 0) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n) }
const PI = Math.PI, NZ = [0, 0, 1]
let TINTE
/** I colori a calce dei pittori di facciate: corpo, luce (il filo chiaro di sopra) e ombra (quello scuro di sotto). */
export function calce(M) {
  if (TINTE) return TINTE
  const t = (a, b, c) => ({ corpo: M.T('intonaco', a, { neve: 0, mosso: 0 }), luce: M.T('intonaco', b, { neve: 0, mosso: 0 }), ombra: M.T('intonaco', c, { neve: 0, mosso: 0 }) })
  return (TINTE = { ocra: t(0xd9ab5e, 0xf6e3b4, 0x8a6230), grigio: t(0xa9aba6, 0xe9eae6, 0x63666a), mattone: t(0xb8694c, 0xeccaae, 0x6a3222), salvia: t(0x93a384, 0xe3e8d2, 0x4d5c46), azzurro: t(0x8aa2b4, 0xe2eaee, 0x455a6c), bianco: t(0xf7f4ec, 0xffffff, 0xa7a39a) })
}
/** Un poligono convesso piatto sul muro, in senso antiorario. */
export function macchia(C, m, z, P) { const F = C.foglio(m), col = C.tinta(m), s = m.base.userData.metri, U = (p) => [p[0] / s, p[1] / s]; for (let k = 2; k < P.length; k++) { const a = P[0], b = P[k - 1], c = P[k]; C.tri(F, col, [a[0], a[1], z], [b[0], b[1], z], [c[0], c[1], z], NZ, NZ, NZ, U(a), U(b), U(c)) } }
const rett = (C, m, z, x0, y0, x1, y1) => { if (x1 - x0 > 1e-3 && y1 - y0 > 1e-3) macchia(C, m, z, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]) }
/** Una pennellata: spezzata di punti [x, y] con la sua larghezza (o una per punto). */
export function pennello(C, m, z, P, l) {
  const lato = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = (Array.isArray(l) ? l[i] : l) / 2; return [-(b[1] - a[1]) / d * w, (b[0] - a[0]) / d * w] })
  for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], u = lato[i - 1], v = lato[i]; macchia(C, m, z, [[a[0] - u[0], a[1] - u[1]], [b[0] - v[0], b[1] - v[1]], [b[0] + v[0], b[1] + v[1]], [a[0] + u[0], a[1] + u[1]]]) }
}
const giro = (cx, cy, r, a, b, n) => Array.from({ length: n + 1 }, (_, k) => { const t = a + (b - a) * k / n; return [cx + r * Math.cos(t), cy + r * Math.sin(t)] })
const ricciolo = (cx, cy, r, l) => Array.from({ length: 9 }, (_, k) => { const t = k / 8, a = -PI / 2 + t * PI * 1.9, q = r * (1 - 0.72 * t); return [cx + l * q * Math.cos(a), cy + q * Math.sin(a)] })

/** La cornice dipinta di una finestra. `forma` = fascia, orecchie, timpano, volute. Se ci sono le imposte si dipinge solo sopra e sotto. */
export function cornicione(C, M, q, forma, T, z = 0.006) {
  const { x, y, w, h } = q, a = x - w / 2, b = x + w / 2, su = y + h, f = 0.13, e = forma === 'fascia' ? 0 : 0.07, libera = !q.ante, z2 = z + 0.004, giu = q.davanzale === false ? 0 : 0.05
  if (q.arco) { const r = w / 2; pennello(C, T.corpo, z + 0.012, [[a - f / 2, y], ...giro(x, su - r, r + f / 2, PI, 0, 12), [b + f / 2, y]], f); pennello(C, T.ombra, z + 0.016, [[a - f, y], ...giro(x, su - r, r + f, PI, 0, 12), [b + f, y]], 0.022); return }
  if (libera) {
    rett(C, T.corpo, z, a - f, y - giu, a, su); rett(C, T.corpo, z, b, y - giu, b + f, su)
    rett(C, T.ombra, z2, b + f - 0.02, y - giu, b + f, su); rett(C, T.luce, z2, a - f, y - giu, a - f + 0.018, su)
  }
  const L = libera ? f + e : 0.02 // la fascia di sopra, con le orecchie
  rett(C, T.corpo, z, a - L, su, b + L, su + f); rett(C, T.luce, z2, a - L, su + f - 0.02, b + L, su + f); rett(C, T.ombra, z2, a - L, su, a - L + e, su + 0.018); rett(C, T.ombra, z2, b + L - e, su, b + L, su + 0.018)
  if (e && libera) for (const l of [-1, 1]) { const o = l < 0 ? a - L : b + L; rett(C, T.corpo, z, Math.min(o, o - l * e), su - 0.17, Math.max(o, o - l * e), su); rett(C, T.ombra, z2, Math.min(o, o - l * e), su - 0.19, Math.max(o, o - l * e), su - 0.17) }
  const Y = su + f
  if (forma === 'orecchie') { macchia(C, T.luce, z2 + 0.002, [[x - 0.06, su - 0.0], [x + 0.06, su], [x + 0.1, Y + 0.07], [x - 0.1, Y + 0.07]]); rett(C, T.ombra, z2 + 0.003, x + 0.075, su + 0.02, x + 0.09, Y + 0.05) }
  if (forma === 'timpano') { // il frontoncino a due falde con la goccia in mezzo
    const l = w / 2 + L, A = [x - l, Y + 0.03], B = [x + l, Y + 0.03], S = [x, Y + 0.3]; macchia(C, T.luce, z, [[A[0] + 0.1, A[1]], [B[0] - 0.1, B[1]], [x, S[1] - 0.05]]); pennello(C, T.corpo, z2, [A, S, B], 0.075); pennello(C, T.ombra, z2 + 0.002, [[A[0], A[1] + 0.045], [x, S[1] + 0.045], [B[0], B[1] + 0.045]], 0.018); macchia(C, T.ombra, z2 + 0.002, giro(x, Y + 0.12, 0.05, 0, 2 * PI, 8).slice(0, 8))
  }
  if (forma === 'volute') for (const l of [-1, 1]) { // due riccioli che si guardano e la conchiglia
    pennello(C, T.corpo, z2, [[x + l * (w / 2 + L - 0.03), Y + 0.015], [x + l * w * 0.36, Y + 0.07], [x + l * w * 0.2, Y + 0.17], [x + l * 0.09, Y + 0.2]], [0.03, 0.07, 0.08, 0.05]); pennello(C, T.ombra, z2 + 0.002, ricciolo(x + l * (w / 2 + L - 0.13), Y + 0.1, 0.085, l), 0.02)
    for (const k of [0.3, 0.9]) macchia(C, k > 0.5 ? T.corpo : T.luce, z2 + 0.003, [[x, Y + 0.12], ...giro(x, Y + 0.13, 0.17, PI / 2 - l * k - 0.27, PI / 2 - l * k + 0.27, 2)])
  }
  // sotto il davanzale: la mensola dipinta, dritta o a grembiule
  const g = y - 0.07, m = w / 2 + (libera ? f : 0.02); rett(C, T.corpo, z, x - m, g - 0.1, x + m, g); rett(C, T.ombra, z2, x - m, g - 0.12, x + m, g - 0.1)
  if (forma === 'volute' || forma === 'orecchie') { const P = [[x - m * 0.62, g - 0.11], [x - m * 0.4, g - 0.2], [x, g - 0.27], [x + m * 0.4, g - 0.2], [x + m * 0.62, g - 0.11]]; macchia(C, T.corpo, z, P); pennello(C, T.ombra, z2, P, 0.018); macchia(C, T.luce, z2, giro(x, g - 0.16, 0.04, 0, 2 * PI, 8).slice(0, 8)) }
}
/** I cantonali: conci dipinti uno lungo e uno corto su per lo spigolo. L = larghezza della facciata; da, a = quote. */
export function cantonali(C, T, L, da, a, ap, z = 0.005) {
  const H = 0.38, n = Math.floor((a - da) / H); if (n < 2) return
  for (const l of [-1, 1]) for (let k = 0; k < n; k++) {
    const largo = k % 2 ? 0.34 : 0.52, y = da + k * H, o = l * (L / 2 - 0.05), x0 = Math.min(o, o - l * largo), x1 = Math.max(o, o - l * largo); if (ap.some((q) => q.x + q.w / 2 + (q.ante ? 0.6 : 0.2) > x0 && q.x - q.w / 2 - (q.ante ? 0.6 : 0.2) < x1 && q.y - 0.2 < y + H && q.y + q.h + 0.2 > y)) continue
    rett(C, T.corpo, z, x0, y + 0.025, x1, y + H - 0.005); rett(C, T.ombra, z + 0.004, x0, y + 0.012, x1, y + 0.03); rett(C, T.luce, z + 0.004, x0, y + H - 0.022, x1, y + H - 0.005)
  }
}
/** Una fascia in rilievo lungo tutta la facciata, interrotta da porte e finestre. */
export function marcapiano(C, T, L, y, alto, ap) {
  let u = -L / 2 - 0.02; const pezzo = (a, b) => { if (b - a > 0.15) C.in(1, () => { C.lista([a, y, 0.02], [b, y, 0.02], alto, 0.035, T.corpo); rett(C, T.ombra, 0.006, a, y - alto / 2 - 0.03, b, y - alto / 2) }) }
  for (const q of ap.filter((q) => q.y < y + alto && q.y + q.h > y - alto).sort((a, b) => a.x - b.x)) { pezzo(u, q.x - q.w / 2 - 0.12); u = Math.max(u, q.x + q.w / 2 + 0.12) } pezzo(u, L / 2 + 0.02)
}
/** Un posto libero largo w e alto h su una facciata: né finestre (con le imposte e la cornice) né balconi. Torna il centro o null. */
export function vuoto(L, ap, balconi, hp, w, h, y0, y1, seme = 0) {
  const B = []
  for (const q of ap) { const m = (q.ante ? 0.68 : 0.32) + (q.tipo === 'porta' ? 0.75 : 0); B.push([q.x - q.w / 2 - m, q.y - 0.42, q.x + q.w / 2 + m, q.y + q.h + (q.tipo === 'porta' ? 1 : 0.48)]) }
  for (const [k, f, o] of balconi) B.push([o * L - L * f / 2, k * hp - 0.45, o * L + L * f / 2, k * hp + 2.6])
  const nx = Math.max(1, Math.floor((L - 1.1 - w) / 0.45)), ny = Math.max(1, Math.floor((y1 - y0 - h) / 0.4)); let b = null
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = (i / nx - 0.5) * (L - 1.1 - w), y = y0 + h / 2 + (y1 - y0 - h) * j / ny; if (y1 - y0 < h || L - 1.1 < w || B.some((r) => x + w / 2 > r[0] && x - w / 2 < r[2] && y + h / 2 > r[1] && y - h / 2 < r[3])) continue; const v = caso(i * 3.1 + j * 7.7, seme) + j * 0.3; if (!b || v > b.v) b = { x, y, v } }
  return b
}
/** La meridiana: riquadro dipinto, sole, ventaglio delle ore e lo gnomone di ferro (che fa ombra davvero solo per l'occhio). */
export function meridiana(C, M, x, y, T, w = 1.5) {
  const h = w * 0.86, z = 0.006, a = w / 2, b = h / 2, cy = y + b * 0.5, B = calce(M).bianco
  rett(C, T.corpo, z, x - a, y - b, x + a, y + b); rett(C, B.luce, z + 0.004, x - a + 0.09, y - b + 0.09, x + a - 0.09, y + b - 0.09)
  for (const [p, q, r, s, m] of [[-a, -b, a, -b + 0.022, T.ombra], [a - 0.022, -b, a, b, T.ombra], [-a, b - 0.02, a, b, T.luce], [-a, -b, -a + 0.02, b, T.luce]]) rett(C, m, z + 0.005, x + p, y + q, x + r, y + s)
  const R = w * 0.4, r = w * 0.2; pennello(C, T.corpo, z + 0.008, giro(x, cy, R, -PI + 0.12, -0.12, 14), 0.075); pennello(C, T.ombra, z + 0.01, giro(x, cy, R + 0.045, -PI + 0.12, -0.12, 14), 0.014); pennello(C, T.ombra, z + 0.01, giro(x, cy, R - 0.045, -PI + 0.12, -0.12, 14), 0.014)
  for (let k = 1; k < 12; k++) { const t = -PI + k * PI / 12, c = Math.cos(t), s = Math.sin(t); pennello(C, T.ombra, z + 0.012, [[x + c * r, cy + s * r], [x + c * (R + (k % 3 ? 0.02 : 0.07)), cy + s * (R + (k % 3 ? 0.02 : 0.07))]], k % 3 ? 0.011 : 0.02) }
  const O = calce(M).ocra; for (let k = 0; k < 12; k++) { const t = k * PI / 6 + 0.26; macchia(C, O.corpo, z + 0.014, [[x + 0.09 * Math.cos(t - 0.2), cy + 0.09 * Math.sin(t - 0.2)], [x + 0.17 * Math.cos(t), cy + 0.17 * Math.sin(t)], [x + 0.09 * Math.cos(t + 0.2), cy + 0.09 * Math.sin(t + 0.2)]]) }
  macchia(C, O.corpo, z + 0.016, giro(x, cy, 0.1, 0, 2 * PI, 12).slice(0, 12)); macchia(C, O.luce, z + 0.018, giro(x - 0.015, cy + 0.015, 0.06, 0, 2 * PI, 10).slice(0, 10))
  C.tondo([x, cy, 0], [x + 0.05, cy - 0.3, 0.3], 0.008, M.ferroA, 5); C.tondo([x + 0.05, cy - 0.3, 0.3], [x + 0.03, cy - 0.34, 0.02], 0.005, M.ferroA, 4)
}
/** Le cifre e le poche lettere che servono, a tratti in un riquadro 1 × 1,6. */
const SEGNI = { 0: [[0.15, 0.1, 0, 0.4, 0, 1.2, 0.15, 1.5, 0.75, 1.5, 0.9, 1.2, 0.9, 0.4, 0.75, 0.1, 0.15, 0.1]], 1: [[0.15, 1.15, 0.5, 1.5, 0.5, 0.05]], 2: [[0.03, 1.2, 0.2, 1.5, 0.7, 1.5, 0.88, 1.2, 0.75, 0.85, 0.02, 0.1, 0.92, 0.1]], 3: [[0.05, 1.4, 0.3, 1.52, 0.75, 1.45, 0.85, 1.15, 0.65, 0.85, 0.35, 0.82], [0.65, 0.85, 0.9, 0.5, 0.75, 0.15, 0.3, 0.07, 0.02, 0.22]], 4: [[0.7, 0.05, 0.7, 1.5, 0.02, 0.5, 0.95, 0.5]], 5: [[0.85, 1.5, 0.15, 1.5, 0.08, 0.85, 0.6, 0.95, 0.88, 0.65, 0.8, 0.2, 0.4, 0.07, 0.03, 0.2]], 6: [[0.8, 1.45, 0.4, 1.4, 0.08, 0.9, 0.03, 0.4, 0.25, 0.08, 0.7, 0.1, 0.9, 0.45, 0.7, 0.85, 0.25, 0.85, 0.05, 0.55]], 7: [[0.03, 1.5, 0.9, 1.5, 0.35, 0.05]], 8: [[0.45, 0.83, 0.12, 1.1, 0.2, 1.45, 0.7, 1.45, 0.78, 1.1, 0.45, 0.83, 0.05, 0.5, 0.15, 0.1, 0.75, 0.1, 0.85, 0.5, 0.45, 0.83]], 9: [[0.1, 0.15, 0.5, 0.15, 0.82, 0.6, 0.88, 1.15, 0.65, 1.5, 0.2, 1.48, 0.02, 1.15, 0.2, 0.78, 0.65, 0.78, 0.86, 1.05]], C: [[0.9, 1.35, 0.55, 1.52, 0.15, 1.3, 0.03, 0.8, 0.15, 0.25, 0.55, 0.05, 0.9, 0.22]], M: [[0.02, 0.05, 0.1, 1.5, 0.48, 0.6, 0.85, 1.5, 0.95, 0.05]], B: [[0.05, 0.05, 0.05, 1.5, 0.6, 1.45, 0.75, 1.15, 0.6, 0.85, 0.05, 0.82], [0.6, 0.85, 0.88, 0.5, 0.7, 0.1, 0.05, 0.05]], '+': [[0.2, 0.75, 0.75, 0.75], [0.47, 0.45, 0.47, 1.05]] }
export function cifre(C, m, testo, x, y, z, alto, spesso = 0.13) {
  const s = alto / 1.6, passo = 1.25 * s; let u = x - (testo.length * passo - 0.3 * s) / 2
  for (const c of testo) { for (const L of SEGNI[c] ?? []) { const P = []; for (let k = 0; k < L.length; k += 2) P.push([u + L[k] * s, y + (L[k + 1] - 0.8) * s]); pennello(C, m, z, P, spesso * s * 1.6) } u += passo }
}
/** Accanto alla porta: il numero smaltato, la cassetta delle lettere, il campanello; sopra, il gesso dei Re Magi. */
export function ingresso(C, M, q, y, numero, seme) {
  const l = -1, x = q.x + l * (q.w / 2 + 0.44), r = (k) => caso(seme, 90 + k), smalto = r(0) > 0.45
  // la targa sta fra il piede del puntone della tettoia (1,83-1,93), che prima la copriva a metà, e la cassetta, scesa di dieci centimetri per lasciarle aria
  const yn = y + 1.67, segno = smalto ? M.bianco : M.telaioScuro; C.scatola(0.25, 0.19, 0.014, M.telaioScuro, x, yn, 0.007); C.scatola(0.244, 0.184, 0.012, M.bianco, x, yn, 0.016); C.scatola(0.232, 0.172, 0.004, smalto ? M.azzurro : M.bianco, x, yn, 0.023)
  for (const v of [-1, 1]) { C.scatola(0.216, 0.0035, 0.002, segno, x, yn + v * 0.076, 0.0258); C.scatola(0.0035, 0.1555, 0.002, segno, x + v * 0.1063, yn, 0.0258); C.scatola(0.010, 0.010, 0.006, M.inox, x + v * 0.094, yn, 0.027) } // il filetto e le due viti
  cifre(C, segno, String(numero), x, yn, 0.0275, 0.108)
  const m = [M.ferroA, M.bianco, M.rosso, M.rame, M.inox][Math.floor(r(1) * 5)], yb = y - 0.1; C.scatola(0.3, 0.34, 0.11, m, x, yb + 1.35, 0.06); C.scatola(0.33, 0.03, 0.14, m, x, yb + 1.535, 0.07); C.scatola(0.21, 0.022, 0.006, M.buio, x, yb + 1.46, 0.118); C.scatola(0.05, 0.05, 0.006, M.ottone, x + 0.09, yb + 1.26, 0.118) // la buca e la serratura
  C.scatola(0.07, 0.14, 0.02, M.inox, q.x + l * (q.w / 2 + 0.2), y + 1.42, 0.012); C.scatola(0.025, 0.025, 0.012, M.bianco, q.x + l * (q.w / 2 + 0.2), y + 1.44, 0.026)
  if (r(2) > 0.35) cifre(C, M.bianco, '20C+M+B26', q.x, y + 2.23, 0.075, 0.055, 0.1) // i Tre Re passano a gennaio: il gesso resta tutto l'anno
}
/** Il quadro dei contatori, il rubinetto del giardino e la presa d'aria: le cose da niente di un muro abitato. */
export function contatore(C, M, x, y) { C.scatola(0.5, 0.66, 0.05, M.telaio, x, y, 0.025); C.scatola(0.44, 0.6, 0.012, M.bianco, x, y, 0.054); C.scatola(0.12, 0.1, 0.008, M.vetroScuro ?? M.ferroA, x + 0.08, y + 0.14, 0.062); C.scatola(0.04, 0.05, 0.02, M.ferroA, x - 0.17, y, 0.062); C.scatola(0.03, 0.7, 0.03, M.zinco, x + 0.15, y - 0.68, 0.02) }
/** Una parabola su una staffa; `verso` = angolo in pianta di dove guarda, rispetto alla facciata. */
export function parabola(C, M, x, y, verso, r = 0.38) {
  const z = 0.46; C.asta([x, y - 0.1, 0], [x, y - 0.1, z], 0.045, 0.045, M.zinco); C.tondo([x, y - 0.16, z], [x, y + 0.12, z], 0.024, M.zinco, 6); C.scatola(0.16, 0.2, 0.02, M.zinco, x, y - 0.1, 0.012)
  const d = [Math.sin(verso) * 0.82, 0.57, Math.cos(verso) * 0.82], P = (t, o = 0) => [x + d[0] * t, y + 0.06 + d[1] * t + o, z + d[2] * t]
  C.tondo(P(0.02), P(0.05), r * 0.55, M.telaio, 14, r * 0.86); C.tondo(P(0.05), P(0.1), r * 0.86, M.telaio, 14, r, false); C.tondo(P(0.1), P(0.102), r, M.bianco, 14, r * 0.97)
  C.tondo(P(0.06, -r * 0.9), P(0.46, -0.12), 0.012, M.zinco, 5); C.tondo(P(0.42, -0.1), P(0.52, -0.1), 0.035, M.bianco, 6) // il braccio e la testina
}
/** Persiane accostate (due ante sopra la finestra) o avvolgibile calato di una parte (0–1). */
export function chiusura(C, M, q, m) {
  const { x, y, w, h } = q
  if (q.chiusa) { for (const l of [-1, 1]) { const c = x + l * w / 4; C.lista([c, y - 0.02, 0.0], [c, y + h + 0.02, 0.0], w / 2 - 0.012, 0.045, m); for (const d of [0.16, 0.84]) C.lista([c - w / 4 + 0.03, y + d * h, 0.034], [c + w / 4 - 0.03, y + d * h, 0.034], 0.085, 0.03, m); C.lista([c - l * w * 0.17, y + h * 0.2, 0.03], [c + l * w * 0.17, y + h * 0.8, 0.03], 0.065, 0.024, m) } return }
  const giu = y + h * (1 - q.cala), z = -0.1; C.quad(m, [x - w / 2, giu, z], [x + w / 2, giu, z], [x + w / 2, y + h, z], [x - w / 2, y + h, z])
  for (let v = giu + 0.055; v < y + h - 0.02; v += 0.055) rett(C, M.telaioScuro, z + 0.003, x - w / 2, v - 0.005, x + w / 2, v + 0.005); C.scatola(w, 0.05, 0.03, m, x, giu, z + 0.005)
}
/** Lo zoccolo di lastre in rilievo al piede di un muro: lastre staccate di un dito, il labbro di sopra che butta fuori l'acqua. Dalla quota y0 a y1, aperto dove ci sono porte. */
export function zoccolatura(C, m, L, y0, y1, ap, { passo = 1.1, sp = 0.035, orlo = m, z = 0 } = {}) {
  const giu = ap.filter((q) => q.y < y1 - 0.02 && q.y + q.h > y0).sort((a, b) => a.x - b.x), scuro = { ...m, c: m.c.clone().multiplyScalar(0.32), neve: 0 }; let u = -L / 2
  const tratto = (a, b) => {
    if (b - a < 0.12) return; const n = Math.max(1, Math.round((b - a) / passo)), l = (b - a) / n
    C.quad(scuro, [a, y0, z + 0.008], [b, y0, z + 0.008], [b, y1, z + 0.008], [a, y1, z + 0.008])
    for (let k = 0; k < n; k++) { const v = 0.9 + 0.18 * caso(a * 3.7 + k, L); C.scatola(l - 0.012, y1 - y0 - 0.008, sp, { ...m, c: m.c.clone().multiplyScalar(v) }, a + (k + 0.5) * l, (y0 + y1) / 2 - 0.004, z + sp / 2) }
    C.scatola(b - a + 0.02, 0.03, sp + 0.03, orlo, (a + b) / 2, y1 + 0.012, z + (sp + 0.03) / 2)
  }
  for (const q of giu) { tratto(u, q.x - q.w / 2 - 0.03); u = Math.max(u, q.x + q.w / 2 + 0.03) } tratto(u, L / 2)
}
/** I giunti di un muro gettato a pannelli (o le fughe di dilatazione di un intonaco): solchi scuri col filo di luce sotto; `fori` = i quattro fori dei casseri per pannello. */
export function giunti(C, m, L, y0, y1, ap, { passo = 2.4, righe = [], fori = false, z = 0.003 } = {}) {
  const ombra = { ...m, c: m.c.clone().multiplyScalar(0.3), neve: 0, mosso: 0 }, luce = { ...m, c: m.c.clone().multiplyScalar(1.22), neve: 0, mosso: 0 }, n = Math.max(1, Math.round(L / passo)), l = L / n, libero = (a, b, c, d) => !ap.some((q) => q.x + q.w / 2 + 0.04 > a && q.x - q.w / 2 - 0.04 < b && q.y + q.h + 0.04 > c && q.y - 0.04 < d)
  const solco = (a, b, c, d, stende) => { if (!libero(a, b, c, d)) return; rett(C, ombra, z, a, c, b, d); stende ? rett(C, luce, z + 0.001, a, c - 0.004, b, c + 0.001) : rett(C, luce, z + 0.001, b - 0.001, c, b + 0.004, d) }
  const Y = [y0, ...righe.filter((y) => y > y0 && y < y1), y1]
  const corre = (da, a, vero, fai) => { let u = null; for (let v = da; v < a - 1e-3; v += 0.25) { const w = Math.min(a, v + 0.25); if (vero(v, w)) u ??= v; else if (u !== null) { fai(u, v); u = null } } if (u !== null) fai(u, a) }
  for (let k = 1; k < n; k++) { const x = -L / 2 + k * l; corre(y0, y1, (a, b) => libero(x - 0.006, x + 0.006, a, b), (a, b) => solco(x - 0.006, x + 0.006, a, b, false)) }
  for (const y of Y.slice(1, -1)) corre(-L / 2, L / 2, (a, b) => libero(a, b, y - 0.006, y + 0.006), (a, b) => solco(a, b, y - 0.006, y + 0.006, true))
  if (fori) for (let k = 0; k < n; k++) for (let i = 1; i < Y.length; i++) for (const a of [0.24, 0.76]) { const x = -L / 2 + (k + a) * l, y = (Y[i - 1] + Y[i]) / 2; if (!libero(x - 0.06, x + 0.06, y - 0.06, y + 0.06)) continue; macchia(C, luce, z, giro(x, y - 0.003, 0.021, 0, 2 * PI, 10).slice(0, 10)); macchia(C, ombra, z + 0.001, giro(x, y, 0.017, 0, 2 * PI, 10).slice(0, 10)) }
}
