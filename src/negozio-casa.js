// I muri e i mobili del negozio di sci, guardati nelle vetrine vere sotto le arcate: stanza bianca e bassa, colonne tonde, pavimento grigio coi tappeti
// rossi, doghe di larice coi ganci, banco. La merce la appende negozio-merce.js. Il nome è inventato.
import { Matrix4 } from 'three'
import { rastrelliera } from './edile.js'
import { STANZA, APERTURE } from './negozio-misure.js'

const PI = Math.PI
/** Dentro le tre aperture a piano strada: niente disegno dietro ai vetri, si vede il negozio. */
export const aperturaNegozio = (k, F) => ({ x: 0, y: F + APERTURE[k].y, w: APERTURE[k].w, h: APERTURE[k].h, tipo: 'vuota', p: STANZA.muro })

export function negozioCasa(C, M) {
  const { W, D, H, muro, piano } = STANZA, N = (h, b = 'tinta') => M.T(b, h, { neve: 0, mosso: 0 }), bianco = N(0xe9e8e4, 'intonaco'), pav = N(0x8d9092, 'intonaco'), telaio = N(0x23272b, 'metallo'), gomma = N(0x1d2023, 'tessuto'), via = 0.035
  const muro4 = (m, a, b, c, d) => C.quad(m, a, b, c, d), X = W + via, Z = -D - via, su = H + via, giu = piano - 0.045
  // da lontano, finché la stanza vera (negozio-stanza.js) non è arrivata: una scatola vuota, tre dita più in fuori
  muro4(pav, [-X, giu, 0.1], [X, giu, 0.1], [X, giu, Z], [-X, giu, Z]); muro4(bianco, [-X, su, Z], [X, su, Z], [X, su, 0], [-X, su, 0])
  muro4(bianco, [-X, 0, Z], [X, 0, Z], [X, su, Z], [-X, su, Z]); muro4(bianco, [-X, 0, 0], [-X, 0, Z], [-X, su, Z], [-X, su, 0]); muro4(bianco, [X, 0, Z], [X, 0, 0], [X, su, 0], [X, su, Z])
  const zi = -muro + via, pieno = (x0, x1, y0, y1) => muro4(bianco, [x1, y0, zi], [x0, y0, zi], [x0, y1, zi], [x1, y1, zi]); let u = -X
  for (const a of APERTURE) { const l = a.x - a.w / 2, r = a.x + a.w / 2; pieno(u, l, 0, su); if (a.y) pieno(l, r, 0, a.y); pieno(l, r, a.y + a.h, su); u = r } pieno(u, X, 0, su)
  // le vetrine: telai sottili di metallo scuro con la gola, i vetri coi cordoni di gomma, il davanzale di pietra; la porta a due ante, quella di destra aperta
  const zv = -0.12, lista = (a, b, l = 0.05, s = 0.09) => C.asta(a, b, l, s, telaio, [0, 0, 1]), filo = (a, b) => C.asta(a, b, 0.012, 0.05, gomma, [0, 0, 1])
  const lastra = (x0, x1, y0, y1, z) => { C.quad(M.lastra, [x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]); C.in(1, () => { for (const x of [x0, x1]) filo([x, y0, z], [x, y1, z]); for (const y of [y0, y1]) filo([x0, y, z], [x1, y, z]) }) }
  for (const a of APERTURE) {
    const l = a.x - a.w / 2, r = a.x + a.w / 2, y0 = a.y, y1 = a.y + a.h
    for (const x of [l + 0.025, r - 0.025]) lista([x, y0, zv], [x, y1, zv]); lista([l, y1 - 0.025, zv], [r, y1 - 0.025, zv])
    C.in(1, () => { for (const x of [l + 0.062, r - 0.062]) C.asta([x, y0, zv - 0.01], [x, y1, zv - 0.01], 0.024, 0.045, telaio, [0, 0, 1]) })
    if (!a.porta) { lista([l, y0 + 0.025, zv], [r, y0 + 0.025, zv]); const m = a.x < 0 ? l + a.w * 0.36 : r - a.w * 0.36; lista([m, y0, zv], [m, y1, zv], 0.045); lastra(l + 0.05, m - 0.022, y0 + 0.05, y1 - 0.05, zv); lastra(m + 0.022, r - 0.05, y0 + 0.05, y1 - 0.05, zv); C.scatola(a.w + 0.08, 0.05, 0.3, M.lastre, a.x, y0 - 0.02, 0.06); C.in(1, () => C.scatola(a.w + 0.06, 0.014, 0.012, telaio, a.x, y0 - 0.052, 0.2)); continue }
    const w = a.w / 2 - 0.05, anta = (scritta) => {
      for (const x of [0.035, w - 0.035]) lista([x, 0.03, 0], [x, 2.2, 0], 0.07, 0.05); lista([0.07, 0.11, 0], [w - 0.07, 0.11, 0], 0.17, 0.05); lista([0.07, 2.165, 0], [w - 0.07, 2.165, 0], 0.07, 0.05); lastra(0.07, w - 0.07, 0.195, 2.13, 0)
      C.in(1, () => {
        for (const z of [-0.065, 0.065]) { C.tondo([w - 0.11, 0.72, z], [w - 0.11, 1.52, z], 0.014, M.inox, 14); for (const y of [0.8, 1.44]) C.tondo([w - 0.11, y, 0], [w - 0.11, y, z], 0.009, M.inox, 10) } // il maniglione passante
        for (const y of [0.3, 1.15, 2.0]) C.tondo([0, y - 0.05, 0], [0, y + 0.05, 0], 0.016, M.inox, 12); C.scatola(0.05, 0.06, 0.012, M.inox, w - 0.036, 1.04, 0.03); C.tondo([w - 0.036, 1.04, 0.03], [w - 0.036, 1.04, 0.045], 0.011, M.ottone ?? M.inox, 10)
        C.scritta(scritta, scritta.length * 0.052, w / 2, 1.62, 0.006, { colore: '#f4f1e8', alto: 0.07 })
      })
    }
    C.entro(l + 0.05, 0, zv, 0, () => anta('Aperto')); C.entro(r - 0.05, 0, zv, PI - 1.32, () => anta('Offen'))
    C.in(1, () => { C.scatola(0.24, 0.05, 0.06, telaio, 0, y1 - 0.075, zv + 0.02); C.scatola(a.w - 0.1, 0.022, 0.24, M.inox, a.x, piano - 0.004, -0.13) }) // l'occhio della porta e la soglia
  }
  // le lampade del gioco, per la merce e per chi sta dentro: la stanza ha già la sua luce
  for (const z of [-1.5, -4.3]) for (const x of [-4.2, 0, 4.2]) C.lume(x, H - 0.55, z, 3.4, '#fff1dc', { giu: 1, forza: 1.15 })
}
/** Fuori: le tavole azzurre coi nomi sulle travi delle tre arcate, la bandiera a disco, le lampade, il pavimento di lastre, la soglia, gli sci a noleggio. */
export function insegnaNegozio(C, M) {
  const N = (h, b = 'tinta', o = {}) => M.T(b, h, { neve: 0, mosso: 0, ...o }), blu = N(0x2c302e), fumo = [0x8a6748, 0x7a5a3f, 0x957252].map((h) => N(h, 'legno', { mosso: 0.07 })), avorio = '#f3ead6', bronzo = '#b9985f', scuro = N(0x23272b, 'metallo'), rovere = N(0xc99a63, 'legno', { mosso: 0.06 }), z = 1.545, piano = STANZA.piano
  // le tavole: larice affumicato in un telaio di ferro, lettere spesse staccate dal legno sui loro perni, sopra le lampade a collo d'oca, sotto il filo di luce che di notte bagna la vetrina
  const tavola = (x, w, scrivi) => C.entro(x, 2.6, z, 0, () => {
    C.scatola(w, 0.46, 0.03, scuro, 0, 0, -0.012); for (let k = 0; k < 3; k++) C.smussa([-w / 2 + 0.006, (k - 1) * 0.151, 0.012], [w / 2 - 0.006, (k - 1) * 0.151, 0.012], 0.026, 0.146, fumo[(k + (w > 3.3 ? Math.round(x) : 0) + 9) % 3], 0.004, [0, 1, 0], true)
    for (const l of [-1, 1]) { C.scatola(w + 0.05, 0.026, 0.085, scuro, 0, l * 0.243, 0.004); C.scatola(0.026, 0.46, 0.085, scuro, l * (w / 2 + 0.012), 0, 0.004) }
    C.scatola(w - 0.2, 0.014, 0.03, M.luce, 0, -0.262, -0.005); C.lume(0, -0.5, 0.1, 2.6, '#ffe6bd', { giu: 1, forza: 0.7 }); scrivi()
    C.in(1, () => { for (const a of [-1, 1]) for (const b of [-1, 1]) C.tondo([a * (w / 2 - 0.06), b * 0.151, 0.02], [a * (w / 2 - 0.06), b * 0.151, 0.032], 0.012, M.ferroA ?? scuro, 6) })
    C.in(1, () => { for (const u of [-0.32, 0.32]) { const X = u * w, P = [[X, 0.25, 0.02], [X, 0.36, 0.06], [X, 0.40, 0.18], [X, 0.36, 0.29], [X, 0.30, 0.325]]; for (let i = 1; i < P.length; i++) C.tondo(P[i - 1], P[i], 0.0085, scuro, 10); C.tondo([X, 0.25, 0.012], [X, 0.25, 0.026], 0.03, scuro, 18); C.tondo([X, 0.315, 0.330], [X, 0.238, 0.296], 0.028, scuro, 22, 0.085); C.tondo([X, 0.243, 0.298], [X, 0.239, 0.296], 0.068, M.luce, 20); C.lume(X, 0.16, 0.36, 1.5, '#ffe0b0', { forza: 0.55 }) } })
  })
  const lettere = (t, w, x, y, o) => { C.scritta(t, w, x, y, 0.052, o); C.in(1, () => { for (let k = 0, n = Math.max(3, Math.round(w / 0.2)); k < n; k++) C.tondo([x + (k / (n - 1) - 0.5) * w * 0.86, y, 0.024], [x + (k / (n - 1) - 0.5) * w * 0.86, y, 0.042], 0.005, scuro, 8) }) } // staccate di due dita: l'ombra cade sul legno
  const dipinta = (t, w, x, y, o) => C.cartelli.push([t, w, new Matrix4().copy(C.M4).multiply(new Matrix4().makeTranslation(x, y, 0.029)), o]) // le righe piccole sono a pennello sul legno: in rilievo, da sotto, il fianco riempie i vuoti fra le lettere
  tavola(0, 3.36, () => { lettere('LAMINA', 1.7, -0.62, 0, { colore: avorio, alto: 0.2, spesso: 0.07 }); C.scatola(0.012, 0.3, 0.008, N(0xb9985f, 'metallo'), 0.42, 0, 0.03); dipinta('Sport · Noleggio', 1.12, 1.04, 0.08, { colore: avorio, alto: 0.15 }); dipinta('Skiverleih', 1.12, 1.04, -0.085, { colore: avorio, alto: 0.15 }) })
  tavola(-4.35, 3.36, () => lettere('Sci · Ski · Tavole', 2.5, 0, 0, { colore: avorio, alto: 0.105, spesso: 0.06 })); tavola(4.35, 3.36, () => lettere('Scarponi · Schuhe', 2.5, 0, 0, { colore: avorio, alto: 0.105, spesso: 0.06 }))
  // il disco che sporge dal pilastro, letto da chi arriva lungo la strada
  C.entro(2.175, 2.05, 1.62, 0, () => {
    C.scatola(0.12, 0.34, 0.02, scuro, 0, 0.2, 0.01); C.tondo([0, 0.32, 0.01], [0, 0.32, 0.78], 0.014, scuro, 12); C.tondo([0, 0.06, 0.02], [0, 0.32, 0.3], 0.009, scuro, 10)
    C.tondo([-0.03, -0.06, 0.48], [0.03, -0.06, 0.48], 0.3, blu, 40); for (const u of [0.3, 0.66]) C.tondo([0, 0.2, u], [0, 0.31, u], 0.006, scuro, 8)
    for (const l of [-1, 1]) { C.tondo([l * 0.020, -0.06, 0.48], [l * 0.027, -0.06, 0.48], 0.314, scuro, 40, 0.314); C.entro(l * 0.036, -0.06, 0.48, l * PI / 2, () => { C.scritta('LAMINA', 0.46, 0, 0.045, 0, { colore: avorio, alto: 0.24 }); C.scritta('Ski', 0.3, 0, -0.11, 0, { colore: bronzo, alto: 0.32 }) }) }
  })
  // attorno a porta e vetrine una cornice di rovere, e ai lati della porta due lampade
  for (const a of APERTURE) { const l = a.x - a.w / 2, r = a.x + a.w / 2, y1 = a.y + a.h, y0 = a.porta ? piano - 0.05 : a.y; for (const x of [l - 0.045, r + 0.045]) C.smussa([x, y0, 0.035], [x, y1 + 0.09, 0.035], 0.09, 0.1, rovere, 0.008); C.smussa([l, y1 + 0.045, 0.035], [r, y1 + 0.045, 0.035], 0.1, 0.09, rovere, 0.008) }
  for (const l of [-1, 1]) C.entro(l * 1.42, 1.86, 0.01, 0, () => { C.scatola(0.09, 0.2, 0.02, scuro, 0, 0, 0.01); C.tondo([0, 0, 0.02], [0, 0, 0.09], 0.012, scuro, 10); C.tondo([0, -0.13, 0.1], [0, 0.13, 0.1], 0.042, scuro, 24, 0.042, false); C.tondo([0, -0.128, 0.1], [0, -0.12, 0.1], 0.038, M.luce, 20); C.tondo([0, 0.12, 0.1], [0, 0.128, 0.1], 0.038, M.luce, 20); C.lume(0, -0.35, 0.22, 2.2, '#ffdca8', { giu: 1, forza: 0.8 }) })
  // gli orari accanto alla porta
  C.in(1, () => C.entro(1.42, 1.25, 0.02, 0, () => { C.scatola(0.3, 0.4, 0.014, scuro, 0, 0, 0); C.scatola(0.27, 0.37, 0.006, N(0xf4f1e8), 0, 0, 0.009); C.scritta('Orari', 0.22, 0, 0.115, 0.014, { colore: '#2c302e', alto: 0.34 }); C.scritta('8:00 – 18:30', 0.23, 0, 0.0, 0.014, { colore: '#23272b', alto: 0.17 }); C.scritta('ogni giorno', 0.2, 0, -0.07, 0.014, { colore: '#23272b', alto: 0.17 }) }))
  // il portico: lastre di pietra posate a corsi sfalsati, spazzate dalla neve, e lo zerbino davanti alla porta
  const tinte = [0xa9a59c, 0x9c9a94, 0xb3ada1, 0x959289, 0xa39c92].map((h) => N(h, 'conci', { mosso: 0.05 })); C.scatola(12.4, 0.2, 2.3, N(0x5b5954, 'intonaco'), 0, piano - 0.135, 1.13)
  for (let k = 0, zz = 0.03; zz < 2.25; k++) { const d = 0.44; for (let x = -6.2 - (k % 2) * 0.35; x < 6.2;) { const w = 0.62 + 0.3 * Math.abs(Math.sin(x * 7.1 + k * 3.7)), a = Math.max(-6.2, x), b = Math.min(6.2, x + w); if (b - a > 0.08) C.smussa([a + 0.006, piano - 0.045, zz + d / 2], [b - 0.006, piano - 0.045, zz + d / 2], 0.05, d - 0.012, tinte[Math.floor(Math.abs(Math.sin(x * 13 + k * 5)) * 4.99)], 0.006, [0, 1, 0], true); x = b } zz += d }
  C.in(1, () => { C.scatola(1.5, 0.018, 0.8, N(0x23262a, 'tessuto'), 0, piano - 0.012, 0.62); for (let k = 0; k < 19; k++) C.scatola(1.44, 0.008, 0.018, N(0x34383d, 'tessuto'), 0, piano, 0.27 + k * 0.039) })
  // gli sci a noleggio appoggiati fra la porta e la vetrina degli scarponi
  C.entro(-1.45, piano - 0.02, 0.4, 0, () => rastrelliera(C, M, 0, 0, 0.66, 4))
}
