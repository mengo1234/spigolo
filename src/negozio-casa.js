// I muri e i mobili del negozio di sci, guardati nelle vetrine vere sotto le arcate: stanza bianca e bassa, colonne tonde, pavimento grigio coi tappeti
// rossi, doghe di larice coi ganci, banco. La merce la appende negozio-merce.js. Il nome è inventato.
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
  C.entro(0, 0, -4.35, 0, () => C.persona(0.35, piano, -0.72, 433, false, 0.08))
  // le lampade del gioco, per la merce e per chi sta dentro: la stanza ha già la sua luce
  for (const z of [-1.5, -4.3]) for (const x of [-4.2, 0, 4.2]) C.lume(x, H - 0.55, z, 3.4, '#fff1dc', { giu: 1, forza: 1.15 })
}
/** Fuori: la tavola azzurra col nome giallo sulla trave dell'arcata di mezzo, il tappeto e il cavalletto coi prezzi. */
export function insegnaNegozio(C, M) {
  const blu = M.T('tinta', 0x173a78, { neve: 0.1, mosso: 0 }), giallo = '#ffd23f'
  C.scatola(3.3, 0.4, 0.05, blu, 0, 2.62, 1.54); C.scritta('Lamina', 1.25, -0.95, 2.63, 1.57, { colore: giallo, alto: 0.24 }); C.scritta('Sport · Skiverleih · Noleggio', 1.75, 0.65, 2.63, 1.57, { colore: '#ffffff', alto: 0.1 })
}
