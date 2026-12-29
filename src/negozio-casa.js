// I muri e i mobili del negozio di sci, guardati nelle vetrine vere sotto le arcate: stanza bianca e bassa, colonne tonde, pavimento grigio coi tappeti
// rossi, doghe di larice coi ganci, banco. La merce la appende negozio-merce.js. Il nome è inventato.
import { STANZA, APERTURE } from './negozio-misure.js'

const PI = Math.PI
/** Dentro le tre aperture a piano strada: niente disegno dietro ai vetri, si vede il negozio. */
export const aperturaNegozio = (k, F) => ({ x: 0, y: F + APERTURE[k].y, w: APERTURE[k].w, h: APERTURE[k].h, tipo: 'vuota', p: STANZA.muro })

export function negozioCasa(C, M) {
  const { W, D, H, muro, piano } = STANZA, N = (h, b = 'tinta') => M.T(b, h, { neve: 0, mosso: 0 }), bianco = N(0xe9e8e4, 'intonaco'), pav = N(0x8d9092, 'intonaco'), rosso = N(0xa3262a, 'tessuto'), nero = N(0x1d2023, 'tessuto'), telaio = N(0xf0f0ec), acciaio = N(0xaeb4b8, 'metallo'), scuro = N(0x2a2e33, 'metallo'), larice = N(0xf2dcb8, 'legno'), blu = N(0x173a78)
  const muro4 = (m, a, b, c, d) => C.quad(m, a, b, c, d)
  // la scatola della stanza, vista da dentro
  muro4(pav, [-W, piano, 0.1], [W, piano, 0.1], [W, piano, -D], [-W, piano, -D]); muro4(bianco, [-W, H, -D], [W, H, -D], [W, H, 0], [-W, H, 0])
  muro4(bianco, [-W, 0, -D], [W, 0, -D], [W, H, -D], [-W, H, -D]); muro4(bianco, [-W, 0, 0], [-W, 0, -D], [-W, H, -D], [-W, H, 0]); muro4(bianco, [W, 0, -D], [W, 0, 0], [W, H, 0], [W, H, -D])
  const pieno = (x0, x1, y0, y1) => muro4(bianco, [x1, y0, -muro], [x0, y0, -muro], [x0, y1, -muro], [x1, y1, -muro]); let u = -W
  for (const a of APERTURE) { const l = a.x - a.w / 2, r = a.x + a.w / 2; pieno(u, l, 0, H); if (a.y) pieno(l, r, 0, a.y); pieno(l, r, a.y + a.h, H); u = r } pieno(u, W, 0, H)
  C.scatola(2 * W, 0.09, 0.02, scuro, 0, piano + 0.045, -D + 0.012); for (const l of [-1, 1]) C.scatola(0.02, 0.09, D, scuro, l * (W - 0.012), piano + 0.045, -D / 2)
  // i vetri nei telai bianchi, la porta a due ante con quella di destra aperta verso dentro
  const zv = -0.12, lista = (a, b, l = 0.07, s = 0.07) => C.asta(a, b, l, s, telaio, [0, 0, 1])
  const lastra = (x0, x1, y0, y1, z) => C.quad(M.lastra, [x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z])
  for (const a of APERTURE) {
    const l = a.x - a.w / 2, r = a.x + a.w / 2, y0 = a.y, y1 = a.y + a.h
    for (const x of [l + 0.035, r - 0.035]) lista([x, y0, zv], [x, y1, zv]); lista([l, y1 - 0.035, zv], [r, y1 - 0.035, zv])
    if (!a.porta) { lista([l, y0 + 0.035, zv], [r, y0 + 0.035, zv]); for (const k of [1, 2]) lista([l + k * a.w / 3, y0, zv], [l + k * a.w / 3, y1, zv], 0.055); for (let k = 0; k < 3; k++) lastra(l + k * a.w / 3 + 0.03, l + (k + 1) * a.w / 3 - 0.03, y0 + 0.06, y1 - 0.06, zv); C.scatola(a.w, 0.04, 0.34, telaio, a.x, y0 - 0.005, -0.2); continue }
    const w = a.w / 2 - 0.05, anta = () => { for (const x of [0.05, w - 0.05]) lista([x, 0.03, 0], [x, 2.2, 0], 0.09, 0.045); for (const y of [0.13, 1.02, 2.15]) lista([0.09, y, 0], [w - 0.09, y, 0], y < 0.2 ? 0.2 : 0.09, 0.045); lastra(0.1, w - 0.1, 0.23, 0.97, 0); lastra(0.1, w - 0.1, 1.07, 2.1, 0); C.in(1, () => { for (const z of [-0.05, 0.05]) C.tondo([w - 0.055, 0.86, z], [w - 0.055, 1.3, z], 0.013, M.inox, 10) }) }
    C.entro(l + 0.05, 0, zv, 0, anta); C.entro(r - 0.05, 0, zv, PI - 1.32, anta)
    C.scatola(1.8, 0.012, 1.1, nero, 0, piano + 0.008, -0.86)
  }
  for (const [x, z, w, d] of [[-4.6, -3.3, 1.1, 4.4], [4.7, -3.6, 1.0, 3.6]]) C.scatola(w, 0.012, d, rosso, x, piano + 0.006, z)
  // le colonne bianche e la luce: tre file di plafoniere lunghe e i faretti sopra la merce
  for (const x of [-1.75, 1.75]) C.tondo([x, 0, -3.1], [x, H, -3.1], 0.16, bianco, 20)
  for (const z of [-1.5, -4.3]) for (const x of [-4.2, 0, 4.2]) { C.scatola(2.3, 0.05, 0.16, telaio, x, H - 0.03, z); C.scatola(2.24, 0.012, 0.12, M.luce, x, H - 0.06, z); C.lume(x, H - 0.55, z, 3.4, '#fff1dc', { giu: 1, forza: 1.15 }) }
  // le pareti a doghe coi ganci: sci a sinistra, tavole in fondo, scarponi a destra
  const doghe = (L, y0, y1) => { const n = Math.round((y1 - y0) / 0.15), p = (y1 - y0) / n; for (let k = 0; k < n; k++) C.scatola(L, p - 0.018, 0.03, larice, 0, y0 + (k + 0.5) * p, 0.02); C.scatola(L, y1 - y0, 0.012, scuro, 0, (y0 + y1) / 2, 0.004) }
  const titolo = (t, L, y) => { C.scatola(L, 0.3, 0.05, blu, 0, y, 0.03); C.scritta(t, Math.min(L * 0.6, t.length * 0.15), 0, y, 0.06, { colore: '#ffd23f', alto: 0.17 }) }
  C.entro(-W, 0, -3.07, PI / 2, () => { doghe(5.3, 0.14, 2.4); titolo('Sci · Ski', 5.3, 2.58); C.scatola(5.3, 0.1, 0.28, scuro, 0, 0.27, 0.14); C.in(1, () => { for (let k = 0; k < 10; k++) for (const l of [-1, 1]) C.asta([(k - 4.5) * 0.5 + l * 0.115, 1.42, 0.03], [(k - 4.5) * 0.5 + l * 0.115, 1.45, 0.17], 0.016, 0.016, acciaio) }) })
  C.entro(-3.9, 0, -D, 0, () => { doghe(3.5, 0.14, 2.4); titolo('Tavole · Boards', 3.5, 2.58); C.scatola(3.5, 0.1, 0.26, scuro, 0, 0.4, 0.13) })
  C.entro(W, 0, -2.95, -PI / 2, () => { doghe(5.0, 0.14, 2.4); titolo('Scarponi · Schuhe', 5.0, 2.58); for (const y of [1.2, 0.66]) { C.scatola(4.9, 0.03, 0.42, larice, 0, y - 0.017, 0.24); C.scatola(4.9, 0.012, 0.03, M.luce, 0, y - 0.04, 0.4) } })
  // in fondo a destra i caschi sulle mensole illuminate
  C.entro(4.12, 0, -D, 0, () => { doghe(3.9, 0.14, 2.4); titolo('Caschi · Helme', 3.9, 2.58); for (const y of [1.62, 1.17]) { C.scatola(3.7, 0.03, 0.4, larice, 0, y - 0.017, 0.24); C.scatola(3.7, 0.012, 0.03, M.luce, 0, y - 0.04, 0.4) } for (const x of [-1.45, -0.5, 0.5, 1.45]) C.scatola(0.86, 0.62, 0.4, bianco, x, 0.44, 0.24) })
  // le due isole in mezzo: racchette a sinistra, occhiali a destra
  C.entro(-2.35, 0, -2.55, 0, () => { C.scatola(2.3, 0.16, 0.6, scuro, 0, 0.1, 0); C.scatola(2.3, 1.7, 0.05, larice, 0, 1.0, 0); C.scatola(2.3, 0.05, 0.1, blu, 0, 1.87, 0); C.scatola(2.1, 0.03, 0.16, acciaio, 0, 1.66, 0.06); C.in(1, () => C.scritta('Racchette', 1.0, 0, 1.76, 0.032, { colore: '#173a78', alto: 0.12 })) })
  C.entro(3.12, 0, -2.75, 0, () => { C.scatola(2.4, 0.16, 0.62, scuro, 0, 0.1, 0); C.scatola(2.4, 0.86, 0.56, bianco, 0, 0.58, 0); C.scatola(2.4, 0.86, 0.05, larice, 0, 1.42, -0.02); for (const y of [1.5, 1.2]) C.scatola(2.3, 0.02, 0.2, telaio, 0, y - 0.075, 0.12); C.scatola(2.4, 0.05, 0.1, blu, 0, 1.87, 0); C.in(1, () => C.scritta('Occhiali', 0.9, 0, 1.74, 0.012, { colore: '#173a78', alto: 0.12 })) })
  // il banco con la cassa, chi ci lavora, gli scaffali delle scatole dietro
  C.entro(0, 0, -4.35, 0, () => {
    C.scatola(2.5, 0.92, 0.6, larice, 0, 0.47, 0); C.scatola(2.6, 0.045, 0.7, telaio, 0, 0.955, 0); C.scatola(2.3, 0.6, 0.02, blu, 0, 0.5, 0.31); C.scritta('Lamina', 1.0, 0, 0.5, 0.325, { colore: '#ffd23f', alto: 0.24 })
    C.in(1, () => { C.scatola(0.4, 0.27, 0.025, scuro, -0.7, 1.2, -0.08, 0, PI); C.scatola(0.05, 0.12, 0.05, scuro, -0.7, 1.03, -0.08); C.scatola(0.085, 0.03, 0.16, scuro, -0.2, 1.0, 0.1, 0.4); C.scatola(0.3, 0.012, 0.21, telaio, 0.3, 0.985, 0.05, 0, 0.2); C.tondo([0.85, 0.98, 0.05], [0.85, 1.1, 0.05], 0.045, blu, 14); for (let k = 0; k < 4; k++) C.tondo([0.85 + 0.02 * Math.cos(k * 1.6), 1.02, 0.05 + 0.02 * Math.sin(k * 1.6)], [0.85 + 0.034 * Math.cos(k * 1.6), 1.17, 0.05 + 0.034 * Math.sin(k * 1.6)], 0.004, k % 2 ? rosso : scuro, 6) })
    C.persona(0.35, piano, -0.72, 433, false, 0.08)
  })
  C.entro(0, 0, -D, 0, () => { for (const x of [-1.95, -0.65, 0.65, 1.95]) C.scatola(0.04, 2.2, 0.36, telaio, x, 1.12, 0.19); for (let q = 0; q < 6; q++) { const y = 0.12 + q * 0.42; C.scatola(3.9, 0.03, 0.36, telaio, 0, y, 0.19); if (q < 5) C.in(1, () => { for (let k = 0; k < 12; k++) { const r = Math.abs(Math.sin(q * 7.3 + k * 3.1)); if (r < 0.12) continue; C.scatola(0.27, 0.13 + 0.12 * r, 0.3, N([0x2f3e50, 0xb9b2a2, 0xe7e4dc, 0x8c2a28, 0x3f6a86, 0xd8a83a][(q * 5 + k * 3) % 6]), -1.78 + k * 0.325, y + 0.085 + 0.06 * r, 0.19) } }) } })
  // la panca per provare gli scarponi, coi cuscini rossi, e il calzascarpe
  C.entro(4.35, 0, -3.7, 0, () => { C.scatola(0.46, 0.07, 1.7, rosso, 0, 0.44, 0); C.scatola(0.44, 0.03, 1.66, larice, 0, 0.39, 0); for (const l of [-1, 1]) C.scatola(0.4, 0.36, 0.05, scuro, 0, 0.19, l * 0.7) })
  // nelle vetrine: i cubi bianchi coi cartelli dei prezzi, e il manifesto
  for (const [x, w] of [[-4.9, 0.9], [-3.8, 0.7], [3.9, 0.7], [5.0, 0.9]]) C.scatola(w, 0.3, 0.42, bianco, x, 0.17, -0.62)
}
/** Fuori: la tavola azzurra col nome giallo sulla trave dell'arcata di mezzo, il tappeto e il cavalletto coi prezzi. */
export function insegnaNegozio(C, M) {
  const blu = M.T('tinta', 0x173a78, { neve: 0.1, mosso: 0 }), giallo = '#ffd23f'
  C.scatola(3.3, 0.4, 0.05, blu, 0, 2.62, 1.54); C.scritta('Lamina', 1.25, -0.95, 2.63, 1.57, { colore: giallo, alto: 0.24 }); C.scritta('Sport · Skiverleih · Noleggio', 1.75, 0.65, 2.63, 1.57, { colore: '#ffffff', alto: 0.1 })
}
