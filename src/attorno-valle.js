// Le cose attorno all'entrata degli impianti, guardate in Street View: la sbarra del parcheggio, la garitta vetrata, il lampione a braccio, i cassonetti,
// l'aiuola col cordolo, il tombino, e il cavalletto che manda al negozio di sci. Stesso sistema della biglietteria: +z verso la strada, piano del piazzale a 0,40.
import { cuscino } from './edile.js'
import { abetino } from './arredi-fini.js'

const Y = 0.4, PI = Math.PI
const SBARRA = [-13.2, 15.4], GARITTA = [-16.4, 15.0], LAMPIONI = [[-9.4, 15.8], [15.6, 15.8]], CASSONETTI = [[10.35, 8.55], [11.75, 8.6]], AIUOLA = { x: 11.3, z: 15.3, w: 4.6, d: 1.2 }, CARTELLO = [9.3, 12.9]

/** I muri di queste cose, nelle coordinate della stazione: `ax` e `z0` sono l'origine della biglietteria. */
export function muriAttorno(muri, ax, z0) {
  const cassa = (x, z, w, d, alto, tipo = 'ferro') => muri.push({ p: [[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]].map(([a, b]) => [ax + a, z0 + b]), tipo, alto, chiuso: true })
  cassa(...GARITTA, 1.7, 1.5, 2.5); cassa(...SBARRA, 0.4, 0.34, 1.1); for (const p of LAMPIONI) cassa(...p, 0.24, 0.24, 5); for (const p of CASSONETTI) cassa(...p, 1.2, 0.8, 1.15); cassa(AIUOLA.x, AIUOLA.z, AIUOLA.w, AIUOLA.d, 0.5, 'legno'); cassa(...CARTELLO, 0.7, 0.5, 1.1, 'legno')
}

export function* attornoValle(C, M) {
  const no = (b, h, o = {}) => M.T(b, h, { neve: 0, mosso: 0.03, ...o }), ferro = M.zinco, nero = no('tinta', 0x26292d), grigio = no('tinta', 0xb9bdc0), giallo = no('tinta', 0xe2b51c), bianco = no('tinta', 0xf1f2f0), cemento = M.T('intonaco', 0xaaa79f, { neve: 0 })
  // la sbarra: cassetta grigia smussata col tettuccio e lo sportello, il braccio alzato a fasce gialle e bianche, il lettore dei biglietti col suo tettino
  C.entro(SBARRA[0], Y, SBARRA[1], 0, () => {
    C.scatola(0.62, 0.1, 0.54, cemento, 0, 0.0, 0); C.smussa([0, 0.05, 0], [0, 1.02, 0], 0.36, 0.3, grigio, 0.02, [0, 0, 1]); C.scatola(0.42, 0.05, 0.36, nero, 0, 1.045, 0); C.in(1, () => { C.scatola(0.29, 0.62, 0.008, no('tinta', 0xa7abaf), 0, 0.5, 0.153); C.tondo([0.11, 0.55, 0.15], [0.11, 0.55, 0.165], 0.014, ferro, 10); C.scatola(0.3, 0.07, 0.01, giallo, 0, 0.9, 0.153) })
    C.tondo([0, 0.86, -0.19], [0, 0.86, -0.27], 0.075, nero, 18); const A = 1.36, c = Math.cos(A), s = Math.sin(A), p = (t) => [0, 0.86 + s * t, -0.24 - c * t]; C.asta(p(-0.35), p(0.1), 0.05, 0.12, nero, [1, 0, 0])
    for (let k = 0; k < 9; k++) C.asta(p(0.1 + k * 0.42), p(0.1 + (k + 1) * 0.42), 0.034, 0.09, k % 2 ? bianco : giallo, [1, 0, 0]); C.scatola(0.04, 0.02, 0.1, nero, ...p(3.89))
    C.entro(-1.2, 0, 0.1, 0, () => { C.scatola(0.4, 0.08, 0.36, cemento, 0, 0, 0); C.smussa([0, 0.04, 0], [0, 1.28, 0], 0.27, 0.2, grigio, 0.018, [0, 0, 1]); C.scatola(0.34, 0.035, 0.3, nero, 0, 1.31, 0.02, 0.12); C.in(1, () => { C.scatola(0.17, 0.12, 0.012, nero, 0, 1.1, 0.103); C.scatola(0.13, 0.08, 0.006, M.luce, 0, 1.1, 0.11); C.tondo([0, 0.94, 0.1], [0, 0.94, 0.114], 0.026, no('tinta', 0x2d8b4a), 16); C.scatola(0.12, 0.012, 0.012, nero, 0, 0.83, 0.104); C.scritta('P', 0.12, 0, 0.6, 0.105, { colore: '#1d4c9a', alto: 0.14 }) }) })
  })
  yield
  // la garitta: zoccolo a pannelli azzurri, vetri su quattro lati, tetto piatto che sporge, il banco e la luce dentro
  C.entro(...((g) => [g[0], Y, g[1]])(GARITTA), 0, () => {
    const W = 1.6, D = 1.4, az = no('metallo', 0x7fa6bf), te = no('metallo', 0xeef1f2), H = 2.36
    C.scatola(W + 0.16, 0.12, D + 0.16, cemento, 0, 0.02, 0); C.scatola(W + 0.42, 0.13, D + 0.42, te, 0, H + 0.06, 0); C.scatola(W + 0.44, 0.03, D + 0.44, nero, 0, H + 0.0, 0); cuscino(C, M, W + 0.3, 0.14, D + 0.3, 0, H + 0.12, 0); C.scatola(W - 0.1, 0.02, D - 0.1, no('tinta', 0x5b554e), 0, 0.1, 0)
    for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) C.asta([x * (W / 2 - 0.03), 0.08, z * (D / 2 - 0.03)], [x * (W / 2 - 0.03), H, z * (D / 2 - 0.03)], 0.06, 0.06, te)
    for (const [w, d, g] of [[W, D, 0], [W, D, PI], [D, W, PI / 2], [D, W, -PI / 2]]) C.entro(0, 0, 0, g, () => { const z = d / 2 - 0.03, a = w / 2 - 0.05; C.scatola(w - 0.1, 0.86, 0.035, az, 0, 0.52, z); for (const y of [0.97, 1.86]) C.asta([-a, y, z], [a, y, z], 0.045, 0.05, te); C.asta([0, 0.97, z], [0, 1.86, z], 0.035, 0.045, te); C.quad(M.lastra, [-a, 0.99, z], [a, 0.99, z], [a, H - 0.02, z], [-a, H - 0.02, z]); C.in(1, () => { for (const x of [-a / 2, a / 2]) C.scatola(w / 2 - 0.16, 0.7, 0.012, no('metallo', 0x8fb4cb), x, 0.52, z + 0.022) }) })
    C.in(1, () => { C.scatola(W - 0.2, 0.035, 0.42, M.miele, 0, 1.0, D / 2 - 0.3); C.scatola(0.38, 0.26, 0.025, nero, -0.3, 1.2, D / 2 - 0.3, 0, PI - 0.2); C.scatola(0.24, 0.05, 0.16, bianco, 0.32, 1.05, D / 2 - 0.3); C.scatola(0.42, 0.06, 0.42, nero, 0.1, 0.58, -0.12); C.scatola(0.4, 0.45, 0.05, nero, 0.1, 0.86, -0.34); C.tondo([0.1, 0.1, -0.12], [0.1, 0.56, -0.12], 0.03, ferro, 10); C.scatola(0.9, 0.025, 0.1, M.luce, 0, H - 0.04, 0) }); C.lume(0, 2.0, 0.9, 2.2, '#ffe9cf', { forza: 0.7 })
  })
  yield
  // i lampioni a braccio curvo
  for (const [x, z] of LAMPIONI) C.entro(x, Y, z, 0, () => { C.tondo([0, -0.3, 0], [0, 0.9, 0], 0.085, ferro, 16); C.tondo([0, 0.9, 0], [0, 5.4, 0], 0.062, ferro, 16, 0.045); C.tondo([0, 0.88, 0], [0, 0.93, 0], 0.095, ferro, 16); C.in(1, () => { C.scatola(0.1, 0.26, 0.012, no('tinta', 0x9ba1a5), 0, 0.55, 0.083); for (let k = 0; k < 4; k++) C.tondo([0.13 * Math.cos(k * PI / 2 + 0.78), 0, 0.13 * Math.sin(k * PI / 2 + 0.78)], [0.13 * Math.cos(k * PI / 2 + 0.78), 0.05, 0.13 * Math.sin(k * PI / 2 + 0.78)], 0.014, ferro, 6) }); C.scatola(0.36, 0.02, 0.36, ferro, 0, 0.01, 0)
    let da = [0, 5.4, 0]; for (let k = 1; k <= 8; k++) { const t = k / 8 * PI / 2, a = [0, 5.4 + 0.75 * Math.sin(t), -1.3 * (1 - Math.cos(t))]; C.tondo(da, a, 0.042, ferro, 12); da = a } C.smussa([0, 6.13, -1.2], [0, 6.17, -1.95], 0.26, 0.1, nero, 0.02); C.scatola(0.18, 0.015, 0.5, M.luce, 0, 6.095, -1.62); C.lume(0, 5.6, -1.6, 4.5, '#ffe2b4', { giu: 1, forza: 1.1 }) })
  // i cassonetti con le ruote, contro la pietra: corpo rastremato, coperchio, maniglie, costole
  for (const [k, [x, z]] of CASSONETTI.entries()) C.entro(x, Y, z, k ? 0.05 : -0.03, () => { const t = k ? no('tinta', 0x2f5b3c) : nero, S = [[0.5, 0.33, 0.2], [0.58, 0.38, 0.98]], q = (s, [a, b, y]) => [s[0] * a, y, s[1] * b], L = [[-1, 1], [1, 1], [1, -1], [-1, -1]]; for (let i = 0; i < 4; i++) { const a = L[i], b = L[(i + 1) % 4]; C.quad(t, q(a, S[0]), q(b, S[0]), q(b, S[1]), q(a, S[1])) } C.quad(t, q(L[3], S[0]), q(L[2], S[0]), q(L[1], S[0]), q(L[0], S[0]))
    C.scatola(1.24, 0.05, 0.84, t, 0, 0.99, 0); C.scatola(1.18, 0.09, 0.74, t, 0, 1.05, -0.02, -0.06); cuscino(C, M, 1.1, 0.09, 0.66, 0, 1.09, -0.02); C.in(1, () => { for (const u of [-0.36, -0.12, 0.12, 0.36]) C.asta([u, 0.24, 0.345], [u * 1.1, 0.95, 0.385], 0.035, 0.02, t); C.tondo([-0.4, 1.0, 0.45], [0.4, 1.0, 0.45], 0.014, ferro, 8); for (const u of [-0.4, 0.4]) C.tondo([u, 1.0, 0.4], [u, 1.0, 0.45], 0.012, ferro, 6); C.scatola(0.3, 0.2, 0.004, bianco, 0, 0.66, 0.374, -0.05) })
    for (const u of [-0.42, 0.42]) for (const v of [-0.25, 0.25]) { C.tondo([u - 0.02, 0.09, v], [u + 0.02, 0.09, v], 0.09, no('tinta', 0x17181a), 16); C.asta([u, 0.1, v], [u, 0.21, v], 0.07, 0.03, ferro) } })
  yield
  // l'aiuola: cordolo di pietra, neve dentro e tre abetini
  C.entro(AIUOLA.x, Y, AIUOLA.z, 0, () => { const { w, d } = AIUOLA, pi = M.T('conci', 0xb4aea4, { neve: 0.1 }); for (const l of [-1, 1]) { C.smussa([-w / 2, 0.12, l * (d / 2 - 0.08)], [w / 2, 0.12, l * (d / 2 - 0.08)], 0.16, 0.34, pi, 0.02); C.smussa([l * (w / 2 - 0.08), 0.12, -d / 2 + 0.16], [l * (w / 2 - 0.08), 0.12, d / 2 - 0.16], 0.16, 0.34, pi, 0.02) } cuscino(C, M, w - 0.3, 0.16, d - 0.3, 0, 0.2, 0) })
  for (const [k, [u, h]] of [[-1.5, 1.7], [0.1, 1.25], [1.45, 1.95]].entries()) C.entro(AIUOLA.x + u, Y + 0.2, AIUOLA.z, k * 1.9, () => abetino(C, M, h, M.vecchio, 3 + k))
  // il cavalletto del negozio, coi due pannelli blu, e il tombino di ghisa
  C.entro(CARTELLO[0], Y, CARTELLO[1], -0.35, () => { const blu = no('tinta', 0x1c4694); for (const l of [-1, 1]) C.entro(0, 0, 0, l > 0 ? 0 : PI, () => { C.scatola(0.62, 1.02, 0.02, blu, 0, 0.53, 0.17, -0.27); for (const x of [-0.32, 0.32]) C.asta([x, 0, 0.31], [x, 1.07, 0.025], 0.03, 0.03, ferro); C.asta([-0.32, 1.05, 0.03], [0.32, 1.05, 0.03], 0.03, 0.03, ferro); C.asta([-0.32, 0.05, 0.3], [0.32, 0.05, 0.3], 0.03, 0.03, ferro) })
    C.in(1, () => { for (const [t, w, y, a, c] of [['Lamina', 0.5, 0.86, 0.13, '#ffd23f'], ['Sci · Scarponi', 0.5, 0.64, 0.07, '#ffffff'], ['Caschi · Racchette', 0.52, 0.52, 0.06, '#ffffff'], ['20 m →', 0.42, 0.3, 0.12, '#ffd23f']]) for (const l of [0, PI]) if (!l || t !== '20 m →') C.entro(0, 0, 0, l, () => C.scritta(t, w, 0, y, 0.187 + (0.53 - y) * 0.277, { colore: c, alto: a })) }) })
  C.in(1, () => C.entro(3.4, Y + 0.004, 13.9, 0, () => { C.tondo([0, -0.02, 0], [0, 0.004, 0], 0.36, no('metallo', 0x4b4a48), 32); C.tondo([0, 0, 0], [0, 0.009, 0], 0.31, no('metallo', 0x5a5856), 32); for (let k = -3; k <= 3; k++) { const l = Math.sqrt(0.085 - (k * 0.075) ** 2) * 0.95; C.scatola(l * 2, 0.007, 0.022, no('metallo', 0x6b6966), 0, 0.011, k * 0.075) } }))
}
