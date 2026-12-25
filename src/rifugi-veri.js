// I quattordici rifugi di Racines-Giovo, uno per uno, modellati guardando gli edifici veri (Street View, foto pubbliche, satellite)
// sulle piante di OpenStreetMap. Nessuna immagine è stata copiata: forme, colori e materiali sono rifatti qui.
// +z è il davanti, 0,57 il piano di terrazze e pavimenti; il terreno sta attorno a 0,1.
import * as THREE from 'three'
import { Cantiere, caso, corpo, faccia, fila, balcone, parapetto, terrazza, tavolo, ombrellone, sciPiantati, rastrelliera, bandiera, lanterna, botte, legnaia, alberello, lavagna, lucine, inPiedi, tetto, tettoia, camino, coltre, cuscino } from './edile.js'

const PI = Math.PI
/** Un corpo col colmo parallelo alla facciata: `w` lungo il davanti, `d` la profondità; le facce si chiamano come sempre. */
function traverso(C, M, o) {
  const gira = (q) => (Array.isArray(q) ? q : q && { s: q.f, d: q.r, f: q.d, r: q.s })
  const fasce = Array.isArray(o.fasce) ? o.fasce : { s: o.fasce.f, d: o.fasce.r ?? o.fasce.f, f: o.fasce.d ?? o.fasce.f, r: o.fasce.s ?? o.fasce.f }
  return corpo(C, M, { ...o, w: o.d, d: o.w, giro: (o.giro ?? 0) + PI / 2, ap: gira(o.ap) ?? {}, fasce, muto: (o.muto ?? '').replace(/./g, (c) => ({ f: 's', r: 'd', d: 'f', s: 'r' })[c]) })
}
/** Monta qualcosa sulla facciata di un corpo dritto: x lungo la faccia, z in fuori. */
const davanti = (C, x, z, giro, d, fai) => C.entro(x, 0, z, giro, () => C.entro(0, 0, d / 2, 0, fai))
const porta = (x, o = {}) => ({ x, y: 0, w: 1.1, h: 2.12, tipo: 'porta', p: 0.2, ...o })
/** Tavoli in fila: [x, z, giro]. */
const tavoli = (C, M, lista, o) => lista.forEach(([x, z, giro = 0], k) => tavolo(C, M, { x, z, giro: giro + (caso(k * 3 + x) - 0.5) * 0.08, ...o, seme: k + (o.seme ?? 1) * 7 }))

// ───────── Kalcheralm: capanna bassa di legno scurissimo, frontone verso la terrazza con le imposte ocra, portico di tronchi di fianco
function kalcher(M) {
  const C = new Cantiere(), fin = (o) => ({ y: 0.95, w: 0.95, h: 1.0, ante: M.T('legno', 0xd09a3a), cornice: M.scuro, telaio: M.telaioLegno, ...o })
  corpo(C, M, {
    x: 0.8, z: -5.6, w: 14.6, d: 17.6, h: 2.75, pend: 0.4, zoccolo: 0.3, fasce: [{ a: 2.75, m: M.nero }, { m: M.scuroV, sp: 0.06 }],
    ap: { f: [...[-5.6, -3.2, 3.2, 5.6].map((x) => fin({ x })), porta(0, { doppia: true, w: 1.7, m: M.vecchio, cornice: M.scuro }), ...[-1.3, 1.3].map((x) => fin({ x, y: 3.3, w: 0.8, h: 0.8 }))], d: fila(4, 3.6, fin({ fiori: 1 })), s: fila(2, 3.4, fin({}), 4.6), r: fila(3, 3.4, fin({ ante: null })) },
    copri: { manto: M.scandoleScure, sporto: 1.15, sf: 1.9, sfr: 1.1, legno: M.scuro, seme: 3, sp: 0.5 },
  })
  // l'ala col portico di tronchi, il cartello con le lettere rosse
  corpo(C, M, { x: -8.2, z: -6.2, giro: -PI / 2, w: 6.6, d: 4.2, h: 2.5, pend: 0.42, fasce: [{ a: 2.5, m: M.scuro, tronchi: 0.13 }, { m: M.scuroV, sp: 0.05 }], ap: { f: [porta(0.9, { m: M.vecchio }), fin({ x: -1.6 })], d: [], s: [fin({ x: 0 })] }, copri: { manto: M.scandoleScure, sporto: 0.8, sf: 2.2, sfr: 0, seme: 5, sp: 0.42, pluviali: false } })
  C.entro(-10.3, 0, -6.2, -PI / 2, () => {
    for (const l of [-2.9, 2.9]) { C.tondo([l, 0, 1.9], [l, 2.75, 1.9], 0.15, M.vecchio, 9); C.tondo([l, 2.0, 1.9], [l * 0.72, 2.75, 1.9], 0.08, M.vecchio, 7) } C.tondo([-3.4, 2.82, 1.9], [3.4, 2.82, 1.9], 0.15, M.vecchio, 9)
    C.scatola(2.7, 0.55, 0.07, M.miele, 0, 3.28, 1.98); C.scritta('Kalcher-Alm', 2.4, 0, 3.3, 2.03, { colore: '#a8201c', serif: true }); lanterna(C, M, 1.75, 2.1, 0.02); C.scatola(1.6, 0.08, 0.4, M.vecchioP, -1.7, 0.5, 0.45); C.scatola(1.6, 0.4, 0.06, M.vecchio, -1.7, 0.25, 0.3)
  })
  camino(C, M, 2.6, -8.5, 5, 7.3, { lato: 0.8 }); camino(C, M, -2.6, -3.4, 4.6, 6.7, { tipo: 'canna' }); bandiera(C, M, 11.3, 10.6, 7.5)
  C.entro(0.8, 0, 3.2, 0, () => { C.scatola(3.4, 0.6, 0.07, M.miele, 0, 3.42, 0.12); C.scritta('Kalcher Alm', 3.2, 0, 3.42, 0.17, { colore: '#a8201c', serif: true }) })
  terrazza(C, M, { x0: -9.5, x1: 11.6, z0: 3.2, z1: 12.4, piano: 'lastre', recinto: { tipo: 'stanghe', m: M.vecchio, legno: M.vecchio }, varchi: [[-1.4, 1.8]] })
  tavoli(C, M, [[-7.2, 5.4], [-4.2, 5.4], [4.2, 5.4], [7.4, 5.4], [10, 5.4, PI / 2], [-7.2, 8.1], [-4.0, 8.1], [4.4, 8.1], [7.6, 8.1], [-6.8, 10.8], [-3.6, 10.8], [4.6, 10.8], [8, 10.8]], { tipo: 'birra', gente: 0.3, seme: 2 })
  for (const [x, z] of [[-5.7, 6.8], [5.9, 6.8], [-5.2, 9.5], [6.2, 9.6]]) ombrellone(C, M, x, z, { aperto: x < 0 && z < 7, m: M.azzurro, m2: M.tela, r: 1.8 })
  lavagna(C, M, 2.2, 11.6, 0.57, 0.3); botte(C, M, -9, 4); legnaia(C, M, 6.4, 3.35, 3.2, 1.0); rastrelliera(C, M, -6.5, 13.1, 4.5, 2); sciPiantati(C, M, 4, 13.2, 9, 0.4, 5, 0.1); inPiedi(C, [[0.6, 13.4, 2.6, 0.1], [-1.9, 13.2, 1.2, 0.1], [2.8, 9.4, -2, 0.57]], 4)
  C.sentiero([[-13, -6], [-14, -1], [-11, 4], [-10.4, 9]], 1.7); C.persona(-13.6, 0.1, -4.8, 21, false, -1)
  return C.chiudi()
}

// ───────── Saxnerhütte: lunga e bassa sotto un tetto carico; ala di legno miele col frontone, testata bianca con la scritta, pergola bianca, chiosco
function saxner(M) {
  const C = new Cantiere(), fin = (o) => ({ y: 0.85, w: 1.0, h: 1.15, ante: M.miele, cornice: M.legno, telaio: M.telaioLegno, ...o })
  traverso(C, M, {
    x: -3.2, z: -5.3, w: 19, d: 9.4, h: 2.75, pend: 0.42, fasce: { f: [{ a: 2.75, m: M.grigioV, sp: 0.04 }], s: [{ a: 2.8, m: M.intonaco }, { m: M.scandoleScure, sp: 0.06 }], d: [{ a: 2.75, m: M.miele }, { m: M.mieleV, sp: 0.05 }], r: [{ a: 9, m: M.intonaco }] },
    ap: { f: [porta(0.6, { m: M.scuro, cornice: M.vecchio }), fin({ x: -1.6 }), fin({ x: 2.6 })], s: [fin({ x: -2.6, ante: null }), fin({ x: 2.6, ante: null }), fin({ x: 0, y: 3.2, w: 0.8, h: 0.8, ante: null })], d: [fin({ x: 0, y: 3.1, w: 0.9, h: 0.9 })], r: fila(5, 3.4, fin({ ante: null })) },
    copri: { manto: M.scandoleGrigie, sporto: 1.25, sf: 1.3, sfr: 1.3, sp: 0.62, seme: 2, legno: M.vecchio },
  })
  C.entro(-12.7, 0, -5.3, -PI / 2, () => C.scritta('Saxnerhütte', 4.4, 0, 3.02, 0.03, { colore: '#6b3a1a', serif: true }))
  // il tratto di blocchi chiari a destra della porta, con la panca
  davanti(C, -3.2, -5.3, 0, 9.4, () => { faccia(C, M, { w: 5.2, y0: 0.57, cima: [[-2.6, 3.2], [2.6, 3.2]], fasce: [{ m: M.pietraChiara, sp: 0 }], ap: [] }); void 0 })
  C.entro(3.6, 0, -0.52, 0, () => { faccia(C, M, { w: 5.3, y0: 0.57, cima: [[-2.65, 3.3], [2.65, 3.3]], fasce: [{ m: M.pietraChiara }], ap: [{ x: -1.1, y: 1.45, w: 1.05, h: 1.1, cornice: M.legno, telaio: M.telaioLegno, p: 0.12, fiori: 1 }, { x: 1.2, y: 1.45, w: 1.05, h: 1.1, cornice: M.legno, telaio: M.telaioLegno, p: 0.12, fiori: 1 }] }); C.quad(M.pietraChiara, [-2.65, 0.57, -0.3], [-2.65, 0.57, 0], [-2.65, 3.3, 0], [-2.65, 3.3, -0.3]); C.quad(M.pietraChiara, [2.65, 0.57, 0], [2.65, 0.57, -0.3], [2.65, 3.3, -0.3], [2.65, 3.3, 0]); C.scatola(4.6, 0.08, 0.42, M.mieleP, 0, 1.02, 0.3); for (const u of [-2, 0, 2]) C.scatola(0.1, 0.42, 0.36, M.vecchio, u, 0.78, 0.3) })
  C.entro(-2.55, 0, -0.55, 0, () => { C.scatola(2.0, 0.5, 0.09, M.miele, 0, 2.98, 0.12); C.scritta('Saxnerhütte', 1.9, 0, 2.98, 0.18, { serif: true }); lanterna(C, M, 0.9, 2.3, 0.03) })
  // l'ala sul davanti, tutta miele
  corpo(C, M, { x: -10.1, z: 0.6, w: 6.6, d: 7.6, h: 2.8, pend: 0.44, fasce: [{ a: 2.7, m: M.miele }, { m: M.mieleV, sp: 0.06 }], muto: 'r', ap: { f: [fin({ x: -1.5, fiori: 1 }), fin({ x: 1.5, fiori: 1 }), fin({ x: 0, y: 3.05, w: 0.95, h: 0.95 })], s: fila(2, 2.8, fin({})), d: [fin({ x: 0.2 })] }, copri: { manto: M.scandoleGrigie, sporto: 1.0, sf: 1.5, sfr: -1, sp: 0.55, seme: 6, legno: M.vecchio } })
  C.entro(-10.1, 0, 4.4, 0, () => balcone(C, M, { y: 3.42, w: 4.4, p: 0.9, m: M.miele, legno: M.vecchio, fiori: 0.8 }))
  // la pergola bianca a vetri in fondo a destra
  C.impronta(9.2, -3.6, 5.2, 6)
  C.entro(9.2, 0, -3.6, 0, () => {
    C.scatola(5.3, 0.6, 6.1, M.pietraChiara, 0, 0.3, 0); for (const x of [-2.55, -0.85, 0.85, 2.55]) { for (const z of [-2.95, 2.95]) C.scatola(0.1, 2.5, 0.1, M.bianco, x, 1.8, z); C.asta([x, 3.05, 2.95], [x, 3.45, -2.95], 0.09, 0.14, M.bianco) }
    for (const z of [-2.95, -1, 1, 2.95]) C.asta([-2.6, 3.05 + (2.95 - z) * 0.068, z], [2.6, 3.05 + (2.95 - z) * 0.068, z], 0.09, 0.1, M.bianco)
    for (const z of [-1, 1]) C.scatola(0.1, 2.5, 0.1, M.bianco, 2.55, 1.85, z); for (const [a, b] of [[[-2.5, 2.95], [2.5, 2.95]], [[2.55, 2.9], [2.55, -2.9]]]) { C.quad(M.lastra, [a[0], 0.6, a[1]], [b[0], 0.6, b[1]], [b[0], 3, b[1]], [a[0], 3, a[1]]); C.asta([a[0], 1.6, a[1]], [b[0], 1.6, b[1]], 0.05, 0.05, M.bianco) }
    C.entro(0, 0, -3.05, 0, () => coltre(C, M, { a0: -2.7, a1: 2.7, b0: 0, b1: 6.15, base: (a, z) => 3.52 - z * 0.068, sp: 0.24, seme: 4 })); tavoli(C, M, [[-1.2, 1], [1.2, -1]], { tipo: 'pesante', y: 0.6, gente: 0.5 })
  })
  // il chiosco chiaro sulla terrazza
  corpo(C, M, { x: 11.2, z: 5.6, giro: -0.12, w: 3.6, d: 3, h: 2.3, pend: 0.36, fasce: [{ m: M.chiaroV }], ap: { f: [{ x: 0, y: 1.0, w: 2.5, h: 1.1, tipo: 'buia', cornice: M.miele }], s: [porta(0, { w: 0.9, h: 2, m: M.miele })] }, copri: { manto: M.scandole, sporto: 0.6, sf: 1.1, sfr: 0.4, sp: 0.32, seme: 8, legno: M.miele, gronda: false } })
  C.entro(11.2, 0, 5.6, -0.12, () => { C.scatola(2.9, 0.09, 0.5, M.mieleP, 0, 1.5, 1.7); for (let k = 0; k < 4; k++) C.in(2, () => C.tondo([-0.9 + k * 0.6, 1.55, 1.75], [-0.9 + k * 0.6, 1.72, 1.75], 0.05, M.birra, 7)) })
  camino(C, M, -6.2, -6.4, 4.3, 6.3, { lato: 0.8 }); camino(C, M, 2.8, -4.4, 4.3, 5.9, { tipo: 'canna' })
  terrazza(C, M, { x0: -6.6, x1: 13.4, z0: -0.6, z1: 13, m: M.mieleP, recinto: { tipo: 'stanghe', m: M.miele, legno: M.vecchio }, varchi: [[1.2, 4.6]], lati: { f: 1, d: 1, s: 1 } })
  tavoli(C, M, [[-4.6, 3], [-1.6, 3], [2.2, 3], [5.4, 3], [-4.6, 6], [-1.4, 6], [5.2, 6], [8, 6], [-4.4, 9], [-1.2, 9], [6, 9], [9.2, 9.4], [-4.2, 11.6], [-1, 11.6], [6.6, 11.6], [10, 11.6]], { m: M.mieleP, gente: 0.3, seme: 5 })
  for (const [x, z] of [[0.4, 4.6], [-3, 7.6], [7.2, 7.6], [-2.6, 10.4], [8, 10.6]]) ombrellone(C, M, x, z, { m: M.azzurro })
  rastrelliera(C, M, -4, 14, 4.6, 4); rastrelliera(C, M, 8, 14, 4.6, 7); inPiedi(C, [[2.4, 14.3, 2.4, 0.1], [3.6, 14.1, -1.8, 0.1], [2.9, 8.2, 0.6, 0.57]], 3); alberello(C, M, -1.3, 0.1); alberello(C, M, -3.8, 0.1); lavagna(C, M, 1, 12.2)
  return C.chiudi()
}

// ───────── Waldhütte: a boomerang, tronchi tondi e pannelli bianchi sui frontoni; in fondo il bar rotondo a spicchi gialli
function waldhuette(M) {
  const C = new Cantiere(), T = 0.13, fin = (o) => ({ y: 0.85, w: 1.15, h: 1.2, telaio: M.telaioLegno, cornice: M.vecchio, ...o }), G = -0.38
  // il braccio lungo verso est: gronda sulla terrazza, frontone bianco in testa
  traverso(C, M, { x: 12.4, z: -6.2, giro: 0.1, w: 24, d: 9.6, h: 2.85, pend: 0.42, fasce: { f: [{ a: 2.85, m: M.miele, tronchi: T }], d: [{ a: 2.85, m: M.miele, tronchi: T }, { m: M.mieleV }], s: [{ m: M.miele }], r: [{ m: M.vecchio, tronchi: T }] }, ap: { f: [...fila(9, 2.1, fin({}), 1.6), porta(-9.6, { m: M.vecchio })], d: [fin({ x: -3.6 }), fin({ x: 3.6 })], r: fila(6, 3.4, fin({ w: 0.95 })) }, muto: 's', copri: { manto: M.scandoleGrigie, sporto: 1.35, sf: 1.7, sfr: -0.5, sp: 0.55, legno: M.vecchio, seme: 2 } })
  const bianco = (scritta) => { // il pannello bianco che sale a gradoni sopra la linea del tetto, con l'occhio tondo
    const cima = [[-2.5, 3.9], [-1.7, 3.9001], [-1.6999, 5.1], [1.7, 5.1001], [1.7001, 3.9], [2.5, 3.9]]
    faccia(C, M, { w: 5, y0: 0.4, cima, fasce: [{ m: M.intonaco, sp: 0.24 }], ap: [-1.55, 0, 1.55].map((x) => ({ x, y: 1.4, w: 1.05, h: 1.25, telaio: M.telaioLegno, p: -0.15 })) })
    for (const l of [-1, 1]) { C.quad(M.intonaco, ...(l > 0 ? [[2.5, 0.4, 0.24], [2.5, 0.4, 0], [2.5, 3.9, 0], [2.5, 3.9, 0.24]] : [[-2.5, 0.4, 0], [-2.5, 0.4, 0.24], [-2.5, 3.9, 0.24], [-2.5, 3.9, 0]])) }
    C.tondo([0, 4.45, 0.2], [0, 4.45, 0.3], 0.4, M.vecchio, 16); C.tondo([0, 4.45, 0.28], [0, 4.45, 0.31], 0.32, M.antracite, 16); C.asta([-0.32, 4.45, 0.32], [0.32, 4.45, 0.32], 0.03, 0.04, M.vecchio); C.asta([0, 4.13, 0.32], [0, 4.77, 0.32], 0.03, 0.04, M.vecchio)
    if (scritta) C.scritta('Waldhütte', 3.6, 0, 3.35, 0.26, { abete: true, colore: '#5a3018' })
  }
  C.entro(12.4, 0, -6.2, 0.1, () => C.entro(12, 0, 0, PI / 2, () => bianco(true)))
  // il braccio corto, col frontone verso la pista
  corpo(C, M, { x: -1.4, z: -2.2, giro: G, w: 12, d: 18.4, h: 2.85, pend: 0.42, fasce: [{ a: 2.85, m: M.miele, tronchi: T }, { m: M.mieleV }], ap: { f: [fin({ x: -4.3 }), fin({ x: 4.3 })], s: fila(6, 2.8, fin({})), d: [porta(-6.4, { m: M.vecchio }), fin({ x: -4 }), fin({ x: -1.4 })], r: fila(3, 3, fin({})) }, copri: { manto: M.scandoleGrigie, sporto: 1.3, sf: 1.7, sfr: 1.2, sp: 0.55, legno: M.vecchio, seme: 5 } })
  C.entro(-1.4, 0, -2.2, G, () => C.entro(0, 0, 9.2, 0, () => bianco(true)))
  camino(C, M, 4.5, -7.2, 4.6, 7, { lato: 1, m: M.pietra }); camino(C, M, -2.8, 1.4, 4.4, 6.6, { lato: 0.8 })
  // l'aggiunta più bassa di assi grigie, accanto alla testata
  corpo(C, M, { x: 27.2, z: -8.4, giro: 0.1, w: 4.6, d: 5.4, y: 0.2, h: 2.2, pend: 0, copri: null, fasce: [{ m: M.grigioV }], ap: { f: [porta(0, { m: M.grigio })], d: [] } }); C.entro(27.2, 0, -8.4, 0.1, () => { C.scatola(5, 0.16, 5.8, M.vecchio, 0, 2.48, 0); coltre(C, M, { a0: -2.5, a1: 2.5, b0: -2.9, b1: 2.9, base: () => 2.55, sp: 0.4, seme: 3 }) })
  terrazza(C, M, { x0: 5.6, x1: 23, z0: -1.6, z1: 9.2, m: M.vecchioP, recinto: { tipo: 'stanghe', m: M.miele, legno: M.vecchio }, varchi: [[7, 10]], lati: { f: 1, d: 0, s: 1 } })
  tavoli(C, M, [8, 11.2, 14.4, 17.6, 20.8].flatMap((x) => [[x, 0.9], [x, 3.6], [x, 6.3]]).filter(([x, z]) => !(x < 10 && z > 5)), { tipo: 'birra', gente: 0.32, seme: 3 })
  for (const x of [9.6, 16, 22]) ombrellone(C, M, x, 5, { m: M.giallo })
  // il bar rotondo
  C.entro(28.4, 0, 6.2, 0, () => {
    const r = 4.3, n = 16; C.impronta(0, 0, r * 1.8, r * 1.8); C.tondo([0, -2.2, 0], [0, 0.57, 0], r + 0.15, M.pietra, 24); C.tondo([0, 0.57, 0], [0, 1.65, 0], 1.7, M.miele, 20); C.tondo([0, 1.65, 0], [0, 1.73, 0], 1.95, M.scuro, 20)
    for (let k = 0; k < n; k++) {
      const a = k / n * 2 * PI, b = (k + 1) / n * 2 * PI, P = (w, R, y) => [Math.sin(w) * R, y, Math.cos(w) * R], m = k % 2 ? M.tela : M.giallo, uv = [[0, 0], [0, 0], [0, 0], [0, 0]]
      C.asta(P(a, r, 0.57), P(a, r, 2.95), 0.09, 0.09, M.bianco); if (k !== 12 && k !== 13) C.quad(M.lastra, P(a, r, 0.62), P(b, r, 0.62), P(b, r, 1.9), P(a, r, 1.9)); C.asta(P(a, r, 1.92), P(b, r, 1.92), 0.05, 0.05, M.bianco)
      C.quad(m, P(a, r + 0.45, 2.75), P(b, r + 0.45, 2.75), P(b, 0.12, 4.9), P(a, 0.12, 4.9), uv); C.quad(m, P(b, r + 0.42, 2.72), P(a, r + 0.42, 2.72), P(a, 0.1, 4.86), P(b, 0.1, 4.86), uv); C.quad(m, P(a, r + 0.45, 2.42), P(b, r + 0.45, 2.42), P(b, r + 0.45, 2.75), P(a, r + 0.45, 2.75), uv); C.quad(m, P(b, r + 0.44, 2.42), P(a, r + 0.44, 2.42), P(a, r + 0.44, 2.75), P(b, r + 0.44, 2.75), uv)
      if (k % 3 === 0) C.in(2, () => { const q = P(a + 0.2, 2.6, 0); C.tondo([q[0], 0.57, q[2]], [q[0], 1.3, q[2]], 0.05, M.ferro, 6); C.tondo([q[0], 1.3, q[2]], [q[0], 1.38, q[2]], 0.2, M.vecchio, 10) })
    }
    C.metti(new THREE.SphereGeometry(0.17, 10, 8), M.giallo, 0, 5, 0); for (const a of [0.8, 2.4, 4, 5.4]) C.persona(Math.sin(a) * 2.9, 0.57, Math.cos(a) * 2.9, Math.floor(a * 9), false, a + PI)
  })
  rastrelliera(C, M, 12, 10.6, 5, 3); sciPiantati(C, M, 16, 10.6, 9, 0.4, 7, 0.1); inPiedi(C, [[8.6, 11, 2.7, 0.1], [23.8, 9, 1.2, 0.1], [-5.5, 11.4, 2.8, 0.1]], 5); legnaia(C, M, -8.6, -4, 4, 1.4, G - PI / 2, 0.2)
  C.sentiero([[8.5, 10], [4, 12], [-3, 12.6]], 2); C.sentiero([[9, 11], [18, 11.6], [24.5, 8.6]], 1.8)
  return C.chiudi()
}

// ───────── Midls Kostn: la casetta scura col frontone largo e le lettere bianche; dietro, alto e bianco e miele, il Gasthof Blosegg
function midls(M) {
  const C = new Cantiere(), fin = (o) => ({ y: 0.95, w: 0.8, h: 0.9, telaio: M.telaio, cornice: M.scuro, ...o }), alta = (o) => ({ y: 0.9, w: 1.0, h: 1.25, cornice: M.miele, telaio: M.telaioLegno, ...o })
  corpo(C, M, { x: 0.6, z: 4.4, w: 10.2, d: 8.2, y: 0.8, h: 2.45, pend: 0.32, zoccolo: 0.2, fasce: [{ a: 2.4, m: M.scuro }, { m: M.scuroV, sp: 0.07 }], ap: { f: [fin({ x: -3.9 }), fin({ x: -2.4 }), fin({ x: -0.5 }), porta(3, { m: M.scuro })], s: fila(2, 3, fin({})), d: fila(2, 3, fin({})) }, copri: { manto: M.scandoleScure, sporto: 0.95, sf: 1.7, sfr: 0.6, sp: 0.42, legno: M.scuro, seme: 8 } })
  C.entro(0.6, 0.23, 8.5, 0, () => {
    C.scritta('MIDLS KOSTN', 4.4, 0, 3.45, 0.12, { colore: '#f6f3ec', alto: 0.16 })
    C.entro(3, 0, 1.6, 0, () => { tetto(C, M, { w: 2, d: 1.4, y: 2.5, pend: 0.5, sporto: 0.3, sf: 0.35, sfr: 0.3, manto: M.scandoleScure, sp: 0.26, gronda: false, saette: false, travetti: 0, ghiaccio: 0, seme: 4 }); faccia(C, M, { w: 2, y0: 2.45, cima: [[-1, 2.5], [0, 3], [1, 2.5]], fasce: [{ m: M.scuroV, sp: 0.7 }] }); for (const l of [-0.92, 0.92]) C.scatola(0.15, 2, 0.15, M.scuro, l, 1.5, 0.62); lanterna(C, M, 0.55, 1.9, -1.56) })
  })
  terrazza(C, M, { x0: -6.4, x1: 7.4, z0: 8.5, z1: 13.6, y: 0.8, m: M.vecchioP, muro: M.pietra, recinto: null, varchi: [[2, 5]] })
  tavoli(C, M, [[-4.6, 10], [-1.6, 10], [0.9, 12.4], [-4.4, 12.5], [-1.8, 12.5], [6, 11.2, PI / 2]], { tipo: 'birra', y: 0.8, gente: 0.36, seme: 4 }); for (const [x, z] of [[-3, 11.3], [1.3, 10.8]]) ombrellone(C, M, x, z, { y: 0.8, m: M.arancione })
  botte(C, M, 6.4, 9.2, 0.8, M.scuro); sciPiantati(C, M, -6, 15, 9, 0.38, 23, 0.15); inPiedi(C, [[3.6, 15.4, 2.6, 0.15], [5.2, 15, -1.6, 0.15], [2.2, 9.6, 0.5, 0.8]], 7)
  // Gasthof Blosegg
  const T = corpo(C, M, {
    x: 1, z: -9.6, w: 15.8, d: 18.4, h: 8.5, pend: 0.36, y: 0.4, zoccolo: 0.5, base: M.pietraChiara, fasce: { f: [{ a: 5.7, m: M.intonaco }, { m: M.miele, sp: 0.1 }], r: [{ a: 5.7, m: M.intonaco }, { m: M.mieleV, sp: 0.1 }], d: [{ m: M.intonaco }], s: [{ m: M.intonaco }] },
    ap: { f: [-5.6, -2.9, 2.9, 5.6].map((x) => alta({ x })).concat(porta(0, { m: M.miele }), [-5.6, -2, 2, 5.6].map((x) => alta({ x, y: 3.6, h: 1.4 })), [-5, -1.8, 1.8, 5].map((x) => alta({ x, y: 6.4, h: 1.4 })), [-1.6, 1.6].map((x) => alta({ x, y: 9.1, w: 0.9, h: 1.0 }))), d: [0, 2.85, 5.6].flatMap((y) => fila(5, 3.4, alta({ y: y + 0.9 }))), s: [0, 2.85, 5.6].flatMap((y) => fila(5, 3.4, alta({ y: y + 0.9 }))), r: [0, 2.85, 5.6].flatMap((y) => fila(4, 3.4, alta({ y: y + 0.9 }))) },
    copri: { manto: M.scandoleScure, sporto: 1.6, sf: 2.2, sfr: 1.4, sp: 0.6, legno: M.miele, seme: 1 },
  }); void T
  davanti(C, 1, -9.6, 0, 18.4, () => { balcone(C, M, { y: 3.3, w: 13.6, p: 1.25, m: M.miele, legno: M.miele, fiori: 0.7, pali: 5.9 }); balcone(C, M, { y: 6.1, w: 13.6, p: 1.25, m: M.miele, legno: M.miele, fiori: 0.5 }); balcone(C, M, { y: 8.85, w: 5.4, p: 1.0, m: M.miele, legno: M.miele }); C.scritta('BLOSEGG', 3.4, 0, 11.05, 0.14, { colore: '#f6ecd6', alto: 0.17 }) })
  C.entro(1, 0, -9.6, PI / 2, () => C.entro(0, 0, 7.9, 0, () => { for (const y of [3.3, 6.1]) balcone(C, M, { x: 3, y, w: 9, p: 1.15, m: M.miele, legno: M.miele, fiori: 0.6 }) }))
  camino(C, M, 4, -12, 9.5, 12.6); camino(C, M, -2.4, -7, 9.5, 12.6)
  C.sentiero([[-6.4, 8], [-8.5, 3], [-7.4, -0.6], [1, -0.1]], 1.7)
  return C.chiudi()
}

// ───────── Wasserfaller Alm: sotto scandole scure, sopra legno chiaro; balcone intagliato, la testata tutta vetro coi puntoni, il pub rotondo a festoni
function wasserfaller(M) {
  const C = new Cantiere(), fin = (o) => ({ y: 0.9, w: 1.0, h: 1.15, cornice: M.miele, telaio: M.telaioLegno, ...o })
  corpo(C, M, {
    x: -3, z: -1.2, giro: -0.06, w: 14.8, d: 18.6, h: 3.9, pend: 0.36, fasce: [{ a: 2.65, m: M.scandoleScure }, { m: M.larice, sp: 0.09 }],
    ap: { f: [porta(0, { doppia: true, w: 1.8, m: M.vecchio, cornice: M.miele }), ...[-5.6, -3.4, 3.4, 5.6].map((x) => fin({ x })), { x: -4.2, y: 3.45, w: 1.8, h: 1.4, tipo: 'vetrata', croce: [2, 1], cornice: M.miele }, { x: 0, y: 3.2, w: 3.2, h: 2.55, tipo: 'vetrata', croce: [4, 2], cornice: M.miele }, { x: 4.2, y: 3.45, w: 1.8, h: 1.4, tipo: 'vetrata', croce: [2, 1], cornice: M.miele }], s: [...fila(5, 3.3, fin({})), ...fila(4, 3.8, fin({ y: 2.95, h: 0.8 }))], d: [...fila(2, 2.6, fin({}), -5.6), porta(6.4, { m: M.vecchio })], r: [{ x: 0, y: 0.35, w: 11.5, h: 2.1, tipo: 'vetrata', croce: [8, 1], cornice: M.vecchio }, { x: 0, y: 2.85, w: 8, h: 1.6, tipo: 'vetrata', croce: [6, 1], cornice: M.vecchio }, { x: 0, y: 4.6, w: 3.2, h: 1.1, tipo: 'vetrata', croce: [2, 1], cornice: M.vecchio }] },
    copri: { manto: M.scandoleGrigie, sporto: 1.6, sf: 2.3, sfr: 1.9, sp: 0.6, legno: M.vecchio, seme: 9 },
    extra: () => { C.entro(0, 0, -9.3, PI, () => { for (const l of [-1, 1]) { C.tondo([l * 6, 0.5, 1.2], [l * 0.4, 5.9, 1.2], 0.13, M.vecchio, 8); C.tondo([l * 6.2, 0.4, 1.2], [l * 6.2, 4.4, 1.2], 0.15, M.vecchio, 8); C.tondo([l * 1.2, 0.5, 1.2], [l * 5.2, 3.9, 1.2], 0.1, M.vecchio, 8) } C.tondo([-6.6, 3.1, 1.2], [6.6, 3.1, 1.2], 0.13, M.vecchio, 8) }) },
  })
  C.entro(-3, 0, -1.2, -0.06, () => C.entro(0, 0, 9.3, 0, () => { balcone(C, M, { y: 3.35, w: 12.6, p: 1.35, m: M.larice, legno: M.vecchio, fiori: 0.8 }); tettoia(C, M, { x: 0, w: 3.4, p: 2.0, y: 2.95, pend: 0.2, pali: 2, legno: M.vecchio, manto: M.scandole, neve: 0.3 }); C.scatola(2.5, 0.5, 0.08, M.miele, 0, 2.72, 1.98); C.scritta('Wasserfaller Alm', 2.4, 0, 2.72, 2.04, { serif: true }) }))
  // l'ala verso valle
  traverso(C, M, { x: 7.6, z: -2, giro: -0.06, w: 8.2, d: 12.4, h: 3.0, pend: 0.36, fasce: [{ a: 2.0, m: M.scandoleScure }, { m: M.larice, sp: 0.08 }], ap: { f: [fin({ x: -1.4 }), fin({ x: 1.8 })], d: [...fila(3, 3.2, fin({})), fin({ x: 0, y: 3.4, w: 1.6, h: 1.1 })], r: fila(2, 3, fin({})) }, muto: 's', copri: { manto: M.scandoleGrigie, sporto: 1.3, sf: 1.5, sfr: 0, sp: 0.55, legno: M.vecchio, seme: 4 } })
  camino(C, M, 3.4, -4.4, 4.6, 7.4, { lato: 1.0, m: M.T('pietra', 0xc9886a) }); camino(C, M, -6, 2, 4.6, 6.6, { tipo: 'canna' })
  // il pub rotondo
  C.entro(-10.5, 0, 18.8, 0, () => {
    const n = 15, r = 5.6, L = 2 * r * Math.tan(PI / n), H = 3.0; C.impronta(0, 0, r * 1.85, r * 1.85)
    for (let k = 0; k < n; k++) C.entro(0, 0, 0, k / n * 2 * PI, () => C.entro(0, 0, r, 0, () => {
      faccia(C, M, { w: L, y0: 0.2, cima: [[-L / 2, H], [0, H + 0.75], [L / 2, H]], fasce: [{ a: 1.15, m: M.scandoleScure, sp: 0.05 }, { m: M.vecchio }], ap: [k === 3 ? { x: 0, y: 0.4, w: 1.15, h: 2.1, tipo: 'porta', m: M.scuro, cornice: M.miele } : { x: 0, y: 1.35, w: 1.35, h: 1.3, croce: [2, 2], cornice: M.miele, telaio: M.telaioLegno, luce: k % 3 !== 1 }] })
      C.quad(M.pietra, [-L / 2, -2.4, 0.08], [L / 2, -2.4, 0.08], [L / 2, 0.45, 0.08], [-L / 2, 0.45, 0.08]); C.asta([-L / 2, 0.2, 0.04], [-L / 2, H, 0.04], 0.2, 0.2, M.scuro)
      C.asta([0, H + 0.62, -0.1], [0, H + 0.62, 0.8], 0.13, 0.16, M.scuro)
    }))
    // il tetto a festoni: la gronda sale a punta sopra ogni finestra e si spegne verso il colmo
    const S = n * 6, giri = [6.75, 6.72, 6.5, 6.1, 5.4, 4.5, 3.5, 2.5, 1.6, 0.8], punta = (k) => 1 - Math.abs(((k / 6) % 1) * 2 - 1), gronda = (k) => H - 0.12 + 0.95 * punta(k + 3), y = (r, k) => { const t = Math.min(1, r / 6.6), cupola = H + 0.45 + 2.3 * Math.sqrt(Math.max(0, 1 - (t * 0.97) ** 2)); return cupola + (gronda(k) - (H + 0.45 + 2.3 * 0.243)) * t ** 5 }
    const crosta = (m, su, col) => { const p = [], I = []; giri.forEach((r, i) => { for (let k = 0; k <= S; k++) { const a = k / S * 2 * PI, q = su ? [0.02, 0.2, 0.34, 0.42, 0.46, 0.46, 0.46, 0.46, 0.46, 0.46][i] : 0; p.push(Math.sin(a) * r, y(r, k) + q, Math.cos(a) * r) } }); for (let i = 0; i + 1 < giri.length; i++) for (let k = 0; k < S; k++) { const a = i * (S + 1) + k, b = a + S + 1; col > 0 ? I.push(a, a + 1, b + 1, a, b + 1, b) : I.push(a, b + 1, a + 1, a, b, b + 1) } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(I); g.computeVertexNormals(); C.metti(g, m) }
    crosta(M.neve, true, 1); crosta(M.vecchioV, false, -1)
    for (let k = 0; k < S; k++) { const P = (j) => { const a = j / S * 2 * PI; return [Math.sin(a) * 6.72, y(6.72, j) + 0.02, Math.cos(a) * 6.72] }; C.asta(P(k), P(k + 1), 0.06, 0.2, M.scuro) }
    C.tondo([0, H + 1.6, 0], [0, H + 3.25, 0], 0.85, M.scuro, 12); C.metti(new THREE.ConeGeometry(1.35, 0.7, 12), M.scandoleScure, 0, H + 3.6, 0); C.metti(new THREE.SphereGeometry(1.25, 14, 7, 0, 7, 0, 1.4).scale(1, 0.5, 1), M.neve, 0, H + 3.45, 0)
  })
  terrazza(C, M, { x0: -4.2, x1: 12, z0: 8.4, z1: 16.6, m: M.vecchioP, recinto: { tipo: 'stanghe', m: M.vecchio, legno: M.vecchio }, varchi: [[1.6, 4.6]] })
  C.scatola(5.6, 0.12, 2, M.vecchioP, -6.8, 0.51, 9.6)
  tavoli(C, M, [[-2.4, 12.6], [0.4, 12.6], [5.4, 12.6], [8.4, 12.6], [11, 12.4, PI / 2], [-2.4, 15.3], [6, 15.3], [9, 15.3], [6.4, 10], [9.6, 10]], { gente: 0.34, seme: 6 }); for (const [x, z] of [[-1, 14], [7, 14], [10, 14], [7.9, 11.2]]) ombrellone(C, M, x, z)
  // la casetta con lo scivolo
  C.entro(15.6, 0, 12, -0.4, () => { for (const a of [-0.8, 0.8]) for (const b of [-0.8, 0.8]) C.scatola(0.12, 2.6, 0.12, M.vecchio, a, 1.3, b); C.scatola(1.8, 0.1, 1.8, M.vecchio, 0, 1.3, 0); parapetto(C, M, [[-0.8, 0.8], [-0.8, -0.8], [0.8, -0.8]], 1.35, { tipo: 'doghe', m: M.miele, alto: 0.7 }); tetto(C, M, { w: 1.7, d: 1.7, y: 2.6, pend: 0.8, sporto: 0.25, sf: 0.25, manto: M.scandole, sp: 0.22, gronda: false, saette: false, travetti: 0, ghiaccio: 0 }); C.quad(M.giallo, [-0.35, 0.15, 3.4], [0.35, 0.15, 3.4], [0.35, 1.35, 0.9], [-0.35, 1.35, 0.9]); for (const l of [-0.38, 0.38]) C.asta([l, 1.45, 0.9], [l, 0.25, 3.4], 0.05, 0.22, M.giallo) })
  rastrelliera(C, M, 8.5, 17.9, 5, 8); sciPiantati(C, M, -2.6, 17.7, 8, 0.4, 9, 0.1); inPiedi(C, [[3, 18.2, 2.8, 0.1], [4.4, 18.6, -2.2, 0.1], [-4.4, 21, -1.4, 0.1]], 6); bandiera(C, M, 12.6, 17.4, 7.5)
  C.sentiero([[3, 17.4], [0, 21], [-4.6, 19.8]], 1.9)
  return C.chiudi()
}

// ───────── Edelweisshütte: il rifugio nuovo infilato nel pendio, muri di massi, padiglione di vetro scuro col tetto-terrazza e i puntoni d'acciaio
function edelweiss(M) {
  const C = new Cantiere(), roccia = M.pietraScura, H = 3.5
  C.entro(-2, 0, 3.5, PI - 0.3, () => { // qui +z guarda a ovest, verso la valle, come l'edificio vero
    // il padiglione
    corpo(C, M, { x: 0, z: 0, w: 25, d: 8.6, h: H, pend: 0, copri: null, base: M.cemento, zoccolo: 0.1, giu: 4, fasce: [{ m: M.cemento }], ap: { f: [{ x: 0, y: 0.12, w: 24, h: 2.95, tipo: 'vetrata', croce: [14, 1], telaio: M.telaioScuro, p: 0.35, fine: 0.06, luce: false }], d: [{ x: 0, y: 0.12, w: 7.6, h: 2.95, tipo: 'vetrata', croce: [4, 1], telaio: M.telaioScuro, luce: true }] } })
    C.scatola(26.6, 0.5, 10.6, M.cemento, 0, H + 0.78, 0.5); C.quad(M.vecchioP, [-13.3, H + 1.04, 5.8], [13.3, H + 1.04, 5.8], [13.3, H + 1.04, -4.8], [-13.3, H + 1.04, -4.8])
    // la terrazza che sporge, su puntoni inclinati, e quella più bassa
    C.impronta(16.4, 1, 7, 8); C.scatola(8, 0.42, 9.6, M.cemento, 17, H + 0.8, 0.8); C.quad(M.vecchioP, [13.3, H + 1.03, 5.6], [21, H + 1.03, 5.6], [21, H + 1.03, -4], [13.3, H + 1.03, -4])
    C.scatola(8.6, 0.34, 6.4, M.cemento, 17, 0.4, 2.6); C.quad(M.vecchioP, [12.7, 0.58, 5.8], [21.3, 0.58, 5.8], [21.3, 0.58, -0.6], [12.7, 0.58, -0.6]); parapetto(C, M, [[12.7, 5.7], [21.2, 5.7], [21.2, -0.5]], 0.58, { tipo: 'vetro', alto: 1.05 })
    for (const z of [-2, 4]) for (const [a, b] of [[13.4, 16], [13.4, 20.4]]) C.tondo([a, -3, z - 0.6], [b, H + 0.6, z], 0.13, M.ferro, 8); for (const [a, b] of [[13, 15.4], [13, 20]]) C.tondo([a, -4.5, 2.8], [b, 0.25, 4.6], 0.12, M.ferro, 8)
    parapetto(C, M, [[-13.2, 5.7], [21, 5.7], [21, -3.9]], H + 1.05, { tipo: 'vetro', alto: 1.1 }); parapetto(C, M, [[-13.2, -4.7], [-13.2, 5.7]], H + 1.05, { tipo: 'vetro', alto: 1.1 })
    C.in(1, () => { for (let x = -12; x < 21; x += 2.3) C.scatola(0.09, 0.14, 0.09, M.giallo, x, H + 2.22, 5.7) })
    for (let k = 0; k < 13; k++) tavolo(C, M, { x: -10.8 + (k % 7) * 4.4, z: k < 7 ? 3.6 : 0.2, y: H + 1.05, seme: k + 3, gente: 0.3, m: M.rovere })
    for (const x of [-8.6, 0.4, 9]) ombrellone(C, M, x, 1.9, { y: H + 1.05, m: M.telaCrema })
    // l'ingresso: portale scuro fra due muri di massi, la trave col nome
    corpo(C, M, { x: -16.6, z: 0.6, w: 7.4, d: 7, h: 3.9, pend: 0, copri: null, base: M.cemento, fasce: [{ m: M.antracite }], ap: { f: [{ x: 0, y: 0, w: 3.6, h: 2.75, tipo: 'vetrata', croce: [3, 1], telaio: M.telaioScuro, p: 0.9, luce: true }] } })
    C.entro(-16.6, 0, 4.1, 0, () => { C.asta([-3.4, 4.05, 0.2], [3.4, 4.05, 0.2], 0.5, 0.62, M.vecchio); C.scritta('EDELWEISSHÜTTE', 5.4, 0, 4.05, 0.47, { colore: '#f3ede0', alto: 0.1 }); for (const l of [-2.6, 2.6]) C.scatola(0.5, 3.2, 0.5, M.antracite, l, 2.1, 0.25) })
    camino(C, M, -11.4, -1.6, 4, 6.4, { lato: 1.2, m: M.antracite })
    const massi = (x0, x1, z, h, seme) => { for (let x = x0, k = 0; x < x1; k++) for (let y = -0.6, j = 0; y < h; j++) { const s = 0.62 + 0.5 * caso(k * 7 + j * 3 + seme); if (j === 0) x += s * 0.8; const g = new THREE.IcosahedronGeometry(s, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const f = 0.84 + 0.3 * caso(Math.round(p.getX(i) * 9) + Math.round(p.getY(i) * 7) * 3 + Math.round(p.getZ(i) * 5) * 5 + k); p.setXYZ(i, p.getX(i) * f * 1.15, p.getY(i) * f * 0.8, p.getZ(i) * f * 0.8) } g.computeVertexNormals(); C.metti(g, M.T('pietra', [0xb8b2a8, 0x9b9790, 0xc6bfb2][(k + j) % 3]), x + (j % 2) * 0.4, y + s * 0.6, z - y * 0.22, 0, caso(k + j) * 0.6); y += s * 1.12 } }
    massi(-26, -20.6, 4.2, 3.8, 1); C.impronta(-23.4, 1.6, 5.6, 5)
    // il tetto coperto di terra e neve che raccorda al monte
    C.entro(-17.5, 0, -3, 0, () => coltre(C, M, { a0: -9.5, a1: 5.2, b0: -5, b1: 6.6, base: (a, z) => 4.35 - 0.25 * Math.max(0, z - 2) * 0 + 0.06 * Math.sin(a), sp: 0.6, seme: 6 })); C.scatola(14.4, 4.3, 5.6, M.pietraScura, -19.6, 2.1, -5)
    C.sentiero([[-16.6, 5.4], [-16, 9], [-12, 12], [-3, 11]], 2.2); inPiedi(C, [[-14.4, 7, 2.6, 0.1], [-18.4, 7.6, 0.8, 0.1]], 9); rastrelliera(C, M, -8, 7.4, 5, 6); bandiera(C, M, -11.6, 8.4, 8)
  })
  return C.chiudi()
}

// ───────── Panorama-Hütte: il chiosco di assi gialle col portichetto di lato, le imposte verdi e il cartello del passo
function panorama(M) {
  const C = new Cantiere(), a = M.T('legno', 0xe6bc72, { vert: true }), ao = M.T('legno', 0xe0b46c), fin = (o) => ({ y: 0.95, w: 0.95, h: 1.05, telaio: M.bianco, cornice: ao, ante: M.verdone, croce: [2, 2], ...o })
  C.entro(0.4, 0, -1.6, -0.33, () => {
    corpo(C, M, { x: 1.3, w: 5.9, d: 9.6, h: 2.6, pend: 0, copri: null, zoccolo: 0.15, fasce: [{ m: a }], ap: { f: [fin({ x: -1.5 }), fin({ x: 1.6, w: 1.5, croce: [3, 2], anta: 0.5 })], s: [porta(1.8, { m: ao }), fin({ x: -1.4 })], d: fila(2, 3.6, fin({})), r: [fin({ x: 0 })] } })
    for (const f of [0, PI]) C.entro(0, 0, 0, f, () => C.entro(0, 0, 4.8, 0, () => faccia(C, M, { w: 8.6, y0: 3.1, cima: [[-4.3, 3.17], [0, 4.55], [4.3, 3.17]], fasce: [{ m: a, sp: 0.05 }] })))
    tetto(C, M, { w: 8.6, d: 9.6, y: 3.17, pend: 0.32, sporto: 0.7, sf: 1.5, sfr: 0.7, manto: M.scandoleGrigie, legno: ao, sp: 0.42, seme: 3, saette: false })
    C.entro(0, 0, 4.8, 0, () => { for (const x of [-4.1, 0, 4.1]) for (const [k, l] of [[0, 1.25], [0.28, 0.85], [0.56, 0.45]]) C.asta([x, (x ? 3.0 : 4.1) - k - 0.35, 0], [x, (x ? 3.0 : 4.1) - k * 0.2 - 0.06, l], 0.12, 0.13, ao); C.scatola(3.2, 0.62, 0.06, M.bianco, 0.6, 3.52, 0.12); C.scritta('PANORAMA-HÜTTE', 3.0, 0.6, 3.62, 0.17, { colore: '#1f4a34', alto: 0.12 }); C.scritta('CHIOSCO PANORAMA', 2.2, 0.6, 3.34, 0.17, { colore: '#1f4a34', alto: 0.1 }) })
    // il portico: pali, tavole con la carta e il listino
    for (const z of [-4.7, -1.6, 1.6, 4.7]) C.scatola(0.16, 3, 0.16, ao, -4.2, 1.6, z); C.asta([-4.2, 3.05, -4.8], [-4.2, 3.05, 4.8], 0.16, 0.18, ao); C.scatola(2.8, 0.2, 9.6, M.vecchioP, -3, 0.45, 0); C.impronta(-3, 0, 2.6, 9.6)
    C.entro(-1.68, 0, -2.4, -PI / 2, () => { C.scatola(1.5, 1.1, 0.05, ao, 0, 2, 0.05); C.quad(M.bianco, [-0.68, 1.5, 0.085], [0.68, 1.5, 0.085], [0.68, 2.5, 0.085], [-0.68, 2.5, 0.085]); for (const [u, v, w, h, m] of [[-0.3, 2.1, 0.5, 0.5, M.verde], [0.25, 1.9, 0.6, 0.35, M.azzurro], [0.3, 2.3, 0.4, 0.2, M.rosso]]) C.quad(m, [u - w / 2, v - h / 2, 0.09], [u + w / 2, v - h / 2, 0.09], [u + w / 2, v + h / 2, 0.09], [u - w / 2, v + h / 2, 0.09]) })
    C.tondo([4.9, 0.3, -3], [4.9, 1.9, -3], 0.62, M.azzurro, 16); C.metti(new THREE.SphereGeometry(0.62, 14, 6, 0, 7, 0, 1.5).scale(1, 0.4, 1), M.neve, 4.9, 1.88, -3)
    tavoli(C, M, [[-1.8, 7.4], [1.6, 7.4], [4.6, 7.2, 0.1]], { tipo: 'birra', y: 0.12, gente: 0.45, seme: 9 })
    C.in(2, () => { for (const s of [-0.3, 0, 0.3]) C.tondo([-1.4, 0.85, 10 + s], [1.4, 0.85, 10 + s], 0.16, M.vecchio, 8); for (const l of [-1, 1]) C.tondo([l, 0.1, 10], [l, 0.75, 10], 0.24, M.vecchio, 9); cuscino(C, M, 2.8, 0.13, 0.9, 0, 0.98, 10) })
    C.sentiero([[1.2, 5.6], [0.4, 9], [-2, 12]], 2.4); C.sentiero([[-3, 5.4], [-2.4, 9]], 1.5)
  })
  // il cartello marrone del passo su due pali a strisce
  C.entro(-7.6, 0, 6.2, 0.4, () => { for (const l of [-1, 1]) for (let k = 0; k < 6; k++) C.tondo([l, k * 0.5 - 0.2, 0], [l, k * 0.5 + 0.3, 0], 0.05, k % 2 ? M.bianco : M.rosso, 7); C.scatola(2.5, 1.0, 0.05, M.T('tinta', 0x6b3d1c), 0, 2.4, 0.07); C.scritta('Jaufenpass', 2.2, 0, 2.62, 0.11, { colore: '#ffffff' }); C.scritta('Passo Giovo', 2.2, 0, 2.18, 0.11, { colore: '#ffffff' }); cuscino(C, M, 2.5, 0.1, 0.14, 0, 2.9, 0.07) })
  sciPiantati(C, M, 6, 7.6, 6, 0.4, 4, 0.1); inPiedi(C, [[4.4, 9, 2.4, 0.1], [-3.4, 9.2, 1.4, 0.1]], 8); bandiera(C, M, 8.4, 3.4, 6.5)
  return C.chiudi()
}

// ───────── Jaufenalm: pietra sotto, travi color miele sopra, il balcone di assi chiare su tutto il frontone
function jaufenalm(M) {
  const C = new Cantiere(), fin = (o) => ({ y: 0.8, w: 1.05, h: 1.15, cornice: M.miele, telaio: M.telaioLegno, ...o }), g = -0.4
  corpo(C, M, {
    x: -1, z: -3, giro: g, w: 11.4, d: 10.6, h: 5.2, pend: 0.36, zoccolo: 0.02, fasce: [{ a: 2.6, m: M.pietra }, { a: 5.2, m: M.miele, sp: 0.1 }, { m: M.mieleV, sp: 0.16 }],
    ap: { f: [fin({ x: -3.6, ante: M.vecchio }), fin({ x: -1.2, ante: M.vecchio }), porta(1.6, { m: M.vecchio, cornice: M.miele }), fin({ x: 4.1, ante: M.vecchio }), fin({ x: -4 , y: 3.6 }), { x: -1.4, y: 2.95, w: 1.0, h: 2.0, cornice: M.miele, telaio: M.telaioLegno, davanzale: false }, fin({ x: 1.4, y: 3.6 }), fin({ x: 4, y: 3.6 }), fin({ x: 0, y: 5.6, w: 0.85, h: 0.85 })], s: [...fila(3, 3.1, fin({ ante: M.vecchio })), ...fila(3, 3.1, fin({ y: 3.5 }))], d: [...fila(2, 3.6, fin({ y: 3.5 }))], r: [...fila(3, 3, fin({})), ...fila(3, 3, fin({ y: 3.5 }))] },
    copri: { manto: M.scandoleNere, sporto: 1.35, sf: 1.9, sfr: 1.1, sp: 0.52, legno: M.miele, seme: 4 },
  })
  C.entro(-1, 0, -3, g, () => {
    C.entro(0, 0, 5.3, 0, () => { balcone(C, M, { y: 3.3, w: 11, p: 1.35, m: M.chiaro, legno: M.miele, fiori: 1, tipo: 'doghe' }); C.scatola(2.9, 0.52, 0.07, M.scuro, 0, 5.95, 0.24); C.scritta('JAUFENALM', 2.7, 0, 5.95, 0.29, { colore: '#f3e6c8', serif: true, alto: 0.17 }) })
    camino(C, M, -2.7, 1.4, 6, 8.4, { lato: 0.75 }); camino(C, M, -2.9, -2.6, 6, 8.2, { lato: 0.75 })
    // le due aggiunte basse
    corpo(C, M, { x: 8.3, z: -1.8, w: 5.6, d: 6.4, h: 2.5, pend: 0, mono: 1.1, fasce: [{ m: M.vecchioV }], ap: { f: [fin({ x: -1.2, w: 0.85 }), porta(1.3, { m: M.scuro })], d: [fin({ x: 0 })] }, muto: 's', copri: { manto: M.scandoleNere, sporto: 0.5, sf: 0.8, neve: 0.42, legno: M.vecchio } })
    corpo(C, M, { x: -7.2, z: -3, w: 3.2, d: 4.2, h: 2.2, pend: 0, mono: 0.7, fasce: [{ m: M.pietra }], ap: { f: [porta(0, { w: 0.95, m: M.scuro })] }, muto: 'd', copri: { manto: M.scandoleNere, sporto: 0.4, sf: 0.6, neve: 0.4, legno: M.vecchio } })
  })
  terrazza(C, M, { x0: -7, x1: 8.6, z0: 2.4, z1: 11.6, m: M.vecchioP, recinto: { tipo: 'stanghe', m: M.vecchio, legno: M.vecchio }, varchi: [[-0.4, 2.4]] })
  tavoli(C, M, [[-5, 5.6], [-5, 8.3], [4.6, 5.2], [7, 7.6, PI / 2], [4.4, 8], [-1.8, 7.4]], { m: M.scuroP, gente: 0.36, seme: 3 }); tavoli(C, M, [[-4.8, 10.6], [5, 10.5]], { tipo: 'birra', gente: 0.5, seme: 8 })
  for (const [x, z, m] of [[-3.4, 6.8, M.azzurro], [3, 6.7, M.rosso], [6.2, 9.5, M.azzurro]]) ombrellone(C, M, x, z, { m })
  legnaia(C, M, -8.7, -0.6, 2.6, 1.3, g - PI / 2, 0.1); sciPiantati(C, M, -5.6, 12.7, 10, 0.4, 5, 0.1); inPiedi(C, [[1.4, 13, 2.6, 0.1], [2.6, 13.3, -2, 0.1]], 5); lavagna(C, M, 3, 10.8); bandiera(C, M, 9.6, 11.2, 7); botte(C, M, 8, 3.4); alberello(C, M, -6.2, 3.6)
  return C.chiudi()
}

// ───────── Enzianhütte: casa bianca alta, triangolo di assi scure sul frontone, imposte scure e il balcone lungo
function enzian(M) {
  const C = new Cantiere(), fin = (o) => ({ y: 0.95, w: 1.0, h: 1.2, telaio: M.telaioLegno, cornice: M.T('legno', 0xc87a34), ante: M.scuro, ...o })
  corpo(C, M, {
    x: -2, z: -5, w: 11.8, d: 12.8, h: 5.6, pend: 0.46, base: M.pietra, zoccolo: 0.4, fasce: [{ a: 5.75, m: M.intonaco }, { m: M.scuroV, sp: 0.2 }],
    ap: { f: [porta(0.2, { m: M.vecchio, cornice: M.scuro, w: 1.2 }), fin({ x: -3.9 }), fin({ x: -1.9 }), fin({ x: 2.6 }), fin({ x: 4.5 }), ...[-3.9, -1.3, 1.3, 3.9].map((x) => fin({ x, y: 3.75, fiori: 1 })), { x: -0.1, y: 6.1, w: 1.0, h: 1.9, cornice: M.miele, telaio: M.telaioLegno, davanzale: false }, fin({ x: 2, y: 6.35, w: 0.8, h: 0.95, ante: null }), fin({ x: -2.2, y: 6.35, w: 0.8, h: 0.95, ante: null })], d: [...fila(5, 2.3, fin({ ante: null, w: 0.85 })), ...fila(6, 2.0, fin({ y: 3.75, w: 0.85, anta: 0.42, fiori: 1 }))], s: [...fila(4, 2.9, fin({})), ...fila(4, 2.9, fin({ y: 3.75 }))], r: [...fila(3, 3, fin({})), ...fila(3, 3, fin({ y: 3.75 })), fin({ x: 0, y: 6.4 })] },
    copri: { manto: M.scandoleArdesia, sporto: 1.15, sf: 1.5, sfr: 0.9, sp: 0.46, legno: M.scuro, seme: 7, neve: 0.95 },
  })
  C.entro(-2, 0, 1.4, 0, () => { balcone(C, M, { y: 6.25, x: 0, w: 4.2, p: 1.1, m: M.vecchio, legno: M.scuro, fiori: 0.6 }); tettoia(C, M, { x: 0.2, w: 2.6, p: 1.5, y: 3.35, pend: 0.24, saette: true, legno: M.scuro, manto: M.scandoleArdesia, neve: 0.26 }); C.scritta('Enzianhütte', 4.6, -0.1, 3.72 + 0.36, 0.03, { colore: '#23456e', serif: true, alto: 0.13 }) })
  C.entro(-7.9, 0, -5, -PI / 2, () => balcone(C, M, { y: 3.3, w: 11.8, p: 1.25, m: M.vecchio, legno: M.scuro, fiori: 0.5 }))
  // i pannelli solari sulla falda
  for (let i = 0; i < 4; i++) { const u = 2.3, z = -8.6 + i * 1.25, q = (x) => 6.17 + 0.46 * (5.9 - x) + 0.2 + 0.5; C.quad(M.T('metallo', 0x1c2a44, { neve: 0.15 }), [u + 1.75, q(u + 1.75), z + 1.15], [u + 1.75, q(u + 1.75), z], [u, q(u), z], [u, q(u), z + 1.15]) }
  camino(C, M, -4.4, -3, 7.2, 9.7, { lato: 0.75 }); camino(C, M, 0.2, -8, 7.8, 10, { tipo: 'canna' })
  // la terrazza di ghiaia coi pilastrini di pietra
  terrazza(C, M, { x0: -10, x1: 9.4, z0: 1.4, z1: 10.4, piano: 'lastre', recinto: { tipo: 'stanghe', m: M.vecchio, legno: M.vecchio }, varchi: [[-1.4, 1.4]], giu: 4 })
  for (const x of [-10, -5.8, -1.7, 1.7, 5.6, 9.4]) { C.scatola(0.55, 1.35, 0.55, M.pietra, x, 1.2, 10.4); cuscino(C, M, 0.6, 0.16, 0.6, x, 1.88, 10.4) }
  tavoli(C, M, [[-7.6, 4.4], [-4.4, 4.4], [4, 4.4], [7.2, 4.4], [-7.4, 7.6], [-4.2, 7.6], [4.2, 7.8], [7.4, 7.8]], { gente: 0.33, seme: 2, m: M.vecchioP }); for (const [x, z] of [[-6, 6], [5.6, 6.2]]) ombrellone(C, M, x, z)
  C.scatola(3, 0.09, 0.42, M.vecchioP, -4.9, 1, 1.75); for (const x of [-6.1, -3.7]) C.scatola(0.1, 0.4, 0.36, M.scuro, x, 0.77, 1.75); sciPiantati(C, M, 3, 11.4, 9, 0.4, 3, 0.1); inPiedi(C, [[0.4, 12, 2.8, 0.1], [-1.6, 12.2, 1, 0.1]], 2); lavagna(C, M, 2.4, 2.6); bandiera(C, M, 8.8, 0.4, 8.5)
  return C.chiudi()
}

// ───────── Bergrestaurant Rinneralm, oggi il ristorante nuovo: volume rosso piegato su vetrate, fascia bianca, portale d'acciaio nero
function rinneralm(M) {
  const C = new Cantiere(), W = 18.6, R = M.T('metallo', 0x8a2623, { neve: 0.55 }), Rv = M.T('tinta', 0x8e2724), fronte = [[-W, 7.0], [4, 10.6], [W, 7.7]], pancia = [[-W, 5.7], [2.5, 7.3], [9, 4.9], [13.5, 6.7], [W, 6.2]]
  C.entro(0, 0, -5.5, 0, () => {
    C.impronta(0, -1.5, 2 * W, 19)
    const alto = (x) => (x < 4 ? 7 + (x + W) / (4 + W) * 3.6 : 10.6 - (x - 4) / (W - 4) * 2.9), Z1 = 8, Z0 = -11
    // piano terra: vetro e intonaco, l'ingresso
    faccia(C, M, { w: 2 * W - 2, y0: 0.2, cima: [[-W + 1, 3.9], [W - 1, 3.9]], fasce: [{ m: M.intonaco }], ap: [{ x: -11, y: 0.7, w: 11, h: 2.6, tipo: 'vetrata', croce: [7, 1], telaio: M.telaioScuro }, { x: -1.4, y: 0.57, w: 5.2, h: 2.75, tipo: 'vetrata', croce: [4, 1], telaio: M.telaioScuro, p: 0.7, luce: true }, { x: 10, y: 0.7, w: 11.6, h: 2.6, tipo: 'vetrata', croce: [8, 1], telaio: M.telaioScuro }] })
    C.scritta('Entrance', 1.9, -1.4, 3.55, 0.03, { colore: '#3a3d40', alto: 0.16 })
    // la balconata bianca
    C.scatola(2 * W + 1, 0.34, 11.2, M.cemento, 0, 3.98, 2.6); C.scatola(2 * W + 1, 1.15, 0.24, M.intonaco, 0, 4.55, 8.1); for (const l of [-1, 1]) C.scatola(0.24, 1.15, 8, M.intonaco, l * (W + 0.4), 4.55, 4.1); cuscino(C, M, 2 * W + 1, 0.1, 0.26, 0, 5.12, 8.1)
    for (let x = -15.6; x <= 16; x += 6.24) C.tondo([x, 0.1, 7.2], [x, 3.85, 7.2], 0.16, M.ferro, 10)
    // il piano di sopra, tutto vetro sotto la fascia piegata
    C.entro(0, 0, 5.2, 0, () => { const n = 22; for (let k = 0; k < n; k++) { const x0 = -W + 0.6 + k * (2 * W - 1.2) / n, x1 = x0 + (2 * W - 1.2) / n; C.entro((x0 + x1) / 2, 0, 0, 0, () => faccia(C, M, { w: x1 - x0, y0: 4.1, cima: [[-(x1 - x0) / 2, 7.4], [(x1 - x0) / 2, 7.4]], fasce: [{ m: M.telaioScuro }], ap: [{ x: 0, y: 4.2, w: x1 - x0 - 0.1, h: 3.1, tipo: 'vetrata', croce: [1, 1], telaio: M.telaioScuro, p: 0.05 }] })) } })
    const F = (x, q) => { for (let i = 1; i < q.length; i++) if (x <= q[i][0]) return q[i - 1][1] + (q[i][1] - q[i - 1][1]) * (x - q[i - 1][0]) / (q[i][0] - q[i - 1][0]); return q.at(-1)[1] }
    for (let k = 0; k < 62; k++) { const x0 = -W + k * 0.6, x1 = x0 + 0.6; C.quad(Rv, [x0, F(x0, pancia), Z1], [x1, F(x1, pancia), Z1], [x1, alto(x1), Z1], [x0, alto(x0), Z1]); C.in(1, () => C.asta([x0, F(x0, pancia), Z1 + 0.03], [x0, alto(x0), Z1 + 0.03], 0.035, 0.06, Rv, [0, 0, 1])) }
    for (let i = 1; i < pancia.length; i++) { const [a, b] = [pancia[i - 1], pancia[i]]; C.quad(M.antracite, [a[0], a[1], 5], [b[0], b[1], 5], [b[0], b[1], Z1], [a[0], a[1], Z1]) } for (let i = 1; i < 3; i++) C.asta([...fronte[i - 1], Z1 + 0.05], [...fronte[i], Z1 + 0.05], 0.12, 0.3, R)
    C.scritta('SUMMIT', 4.4, 6.2, 8.5, Z1 + 0.1, { colore: '#ffffff', alto: 0.4 })
    // fianchi e retro
    for (const l of [-1, 1]) C.entro(l * W, 0, -1.5, l * PI / 2, () => { const a = l > 0 ? 7.7 : 7; faccia(C, M, { w: 19, y0: 0.1, cima: [[-9.5, a], [9.5, a]], fasce: [{ a: 4, m: M.intonaco }, { m: Rv, sp: 0.06 }], ap: [{ x: 0, y: 0.8, w: 7, h: 2.3, tipo: 'vetrata', croce: [5, 1], telaio: M.telaioScuro }, { x: l * -5, y: 4.6, w: 5, h: 1.7, tipo: 'vetrata', croce: [3, 1], telaio: M.telaioScuro }] }) })
    C.entro(0, 0, Z0, PI, () => faccia(C, M, { w: 2 * W, y0: 0.1, cima: [[-W, 7.7], [W, 7]], fasce: [{ a: 4, m: M.intonaco }, { m: Rv, sp: 0.06 }], ap: [...fila(5, 5, { y: 1.2, w: 1.6, h: 1.1, telaio: M.telaioScuro }), { x: 12, y: 0.2, w: 3.4, h: 2.8, tipo: 'garage', m: M.grigio }] }))
    for (const [x, z, w, d] of [[-W, Z1, 0, 0]]) void [x, z, w, d]
    // il tetto piegato: due falde sul davanti, il triangolo che scende dietro
    const P = [2.6, 10.4, -3.4], A = [-W - 0.2, 7.05, Z1 + 0.1], B = [4, 10.65, Z1 + 0.1], D = [W + 0.2, 7.75, Z1 + 0.1], E = [W + 0.2, 7.75, Z0 - 0.2], G = [-W - 0.2, 7.05, Z0 - 0.2]
    for (const [a, b, c, d] of [[A, B, P, G], [B, D, E, P], [G, P, E, E]]) C.quad(R, a, b, c, d)
    const tri = (a, b, c, x, z) => { const D3 = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]), u = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / D3, v = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / D3, w = 1 - u - v; return u > -1e-3 && v > -1e-3 && w > -1e-3 ? u * a[1] + v * b[1] + w * c[1] : null }
    const tettoY = (x, z) => tri(A, B, P, x, z) ?? tri(A, P, G, x, z) ?? tri(B, D, E, x, z) ?? tri(B, E, P, x, z) ?? tri(G, P, E, x, z) ?? 7
    coltre(C, M, { a0: -W - 0.1, a1: W + 0.1, b0: Z0 - 0.1, b1: Z1 - 0.35, base: tettoY, sp: 0.36, seme: 2 })
    for (const [x, z] of [[0.4, -1.4], [6, -0.6]]) { C.scatola(1.5, 1.6, 2.2, Rv, x, tettoY(x, z) + 0.8, z); cuscino(C, M, 1.6, 0.2, 2.3, x, tettoY(x, z) + 1.6, z) }
    tavoli(C, M, [-14, -9.5, -5, 8, 12.5, 16].map((x) => [x, 6.6]), { tipo: 'tondo', y: 4.15, gente: 0.3 })
  })
  terrazza(C, M, { x0: -20, x1: 20, z0: 2.6, z1: 17.6, piano: 'lastre', muro: M.cemento, recinto: { tipo: 'vetro', alto: 1.05 }, varchi: [[-4, 2]], lati: { f: 1, d: 1, s: 1 } })
  // il portale d'acciaio nero attorno al fuoco
  C.entro(-9.4, 0.57, 9.8, 0, () => { const P = [[-3, -2.4], [3, -2.4], [3, 2.4], [-3, 2.4]], Q = [[-1.7, -1.3], [1.7, -1.3], [1.7, 1.3], [-1.7, 1.3]]; P.forEach(([x, z], k) => { const [u, v] = Q[k], [u2, v2] = Q[(k + 1) % 4], [x2, z2] = P[(k + 1) % 4]; C.asta([x, 0, z], [u, 4.4, v], 0.3, 0.3, M.ferro); C.asta([u, 4.4, v], [u2, 4.4, v2], 0.26, 0.26, M.ferro); C.asta([x * 0.86, 1.4, z * 0.86], [x2 * 0.74, 3.1, z2 * 0.74], 0.16, 0.16, M.ferro) }); C.tondo([0, 0, 0], [0, 0.55, 0], 0.9, M.ferro, 14); C.tondo([0, 0.55, 0], [0, 0.6, 0], 0.75, M.buio, 14); C.tondo([0, 3.2, 0], [0, 4.4, 0], 0.5, M.ferro, 10, 0.25) })
  tavoli(C, M, [-17, -4.4, 3.4, 7, 10.6, 14.2, 17.8].flatMap((x) => [[x, 5.4], [x, 8.6], [x, 11.8], [x, 15]]).filter(([x, z]) => !(x > -6 && x < 3 && z > 13)), { m: M.scuroP, gente: 0.24, seme: 4 }); tavoli(C, M, [[-13, 15], [-9.4, 15]], { m: M.scuroP, gente: 0.4, seme: 9 })
  for (const [x, z] of [[5.2, 7], [12.4, 7], [8.8, 13.4], [16, 13.4]]) ombrellone(C, M, x, z, { aperto: true, m: M.tela, r: 2, h: 2.8 })
  rastrelliera(C, M, -12, 19, 6, 2); rastrelliera(C, M, 7, 19, 6, 5); rastrelliera(C, M, 14.5, 19, 5, 9); sciPiantati(C, M, -7, 19.2, 8, 0.4, 5, 0.1); inPiedi(C, [[-1, 19.4, 2.7, 0.1], [1.4, 19, -2.6, 0.1], [0, 11, 0.4, 0.57], [-3, 13, 1.7, 0.57]], 3); bandiera(C, M, 21.4, 17, 8.5); bandiera(C, M, 21.4, 14.4, 8.5, [M.verde, M.bianco, M.rosso].slice(0, 3))
  return C.chiudi()
}

// ───────── Flecknerhütte: pietra chiara sotto, scandole vissute sopra, tetto di scandole grigie, la veranda bianca verso valle
function fleckner(M) {
  const C = new Cantiere(), fin = (o) => ({ y: 0.95, w: 0.85, h: 0.95, telaio: M.telaio, ante: M.chiaro, croce: [2, 2], ...o })
  corpo(C, M, {
    x: 0, z: -5.2, giro: -0.02, w: 13.2, d: 17.8, h: 5.1, pend: 0.5, zoccolo: 0.02, fasce: [{ a: 2.7, m: M.pietraChiara }, { m: M.T('scandole', 0xb06a3c), sp: 0.09 }],
    ap: { f: [porta(-0.6, { m: M.vecchio, cornice: M.vecchio }), fin({ x: -4.6 }), fin({ x: -2.8 }), fin({ x: 2 }), fin({ x: 4.4 }), ...[-4.4, -1.5, 1.5, 4.4].map((x) => fin({ x, y: 3.5 })), ...[-1.4, 1.4].map((x) => fin({ x, y: 5.9 }))], s: [...fila(5, 3.2, fin({})), ...fila(6, 2.8, fin({ y: 3.5 }))], d: [...fila(4, 3.2, fin({}), 2), ...fila(6, 2.8, fin({ y: 3.5 }))], r: [...fila(3, 3.6, fin({ y: 3.5 })), fin({ x: 0, y: 5.9 })] },
    copri: { manto: M.scandoleGrigie, sporto: 1.25, sf: 1.5, sfr: 1.2, sp: 0.44, legno: M.vecchio, seme: 5, travetti: 0.7 },
  })
  C.entro(0, 0, 3.7, 0, () => { C.scatola(3.4, 0.6, 0.07, M.miele, 0, 5.75, 0.2); C.scritta('Flecknerhütte', 3.2, 0, 5.75, 0.25, { serif: true, alto: 0.17 }); C.scritta('2100 m', 1.1, 0, 5.28, 0.12, { colore: '#f6efe0', alto: 0.22 }); tettoia(C, M, { x: -0.6, w: 3, p: 1.7, y: 3.2, pend: 0.24, pali: 2, legno: M.vecchio, manto: M.scandoleGrigie, neve: 0.28 }) })
  // l'aggiunta bassa contro il frontone di dietro e la veranda di assi bianche a valle
  C.entro(0, 0, -14.1, PI, () => corpo(C, M, { x: 0, z: 1.9, w: 9, d: 3.8, h: 2.3, pend: 0, mono: 1.3, fasce: [{ m: M.pietraChiara }], ap: { f: [porta(2, { m: M.vecchio }), fin({ x: -2 })] }, muto: 'r', copri: { manto: M.scandoleGrigie, sporto: 0.5, sf: 0.7, neve: 0.4, legno: M.vecchio } }))
  corpo(C, M, { x: 9, z: -3, w: 4.8, d: 9, h: 2.35, pend: 0, giro: 0, fasce: [{ a: 1.0, m: M.T('legno', 0xf0ece2, { vert: true }) }, { m: M.T('legno', 0xf0ece2) }], copri: null, ap: { f: [{ x: 0, y: 1.0, w: 3.8, h: 1.1, tipo: 'vetrata', croce: [4, 1], telaio: M.bianco }], d: [{ x: 0, y: 1.0, w: 7.6, h: 1.1, tipo: 'vetrata', croce: [8, 1], telaio: M.bianco }] }, muto: 's' })
  C.entro(6.6, 0, -3, PI / 2, () => tettoia(C, M, { w: 9.8, p: 5.3, y: 3.75, pend: 0.14, manto: M.scandoleGrigie, legno: M.bianco, neve: 0.36 }))
  camino(C, M, 2.8, -8, 7, 9.7, { lato: 0.8, m: M.pietraChiara }); camino(C, M, -2.6, -3.6, 7, 9.4, { tipo: 'canna' })
  terrazza(C, M, { x0: -8.8, x1: 10.4, z0: 3.7, z1: 12, piano: 'lastre', recinto: { tipo: 'stanghe', m: M.T('legno', 0xe9e4d8), legno: M.grigio }, varchi: [[-1.6, 1.4]] })
  tavoli(C, M, [[-6.6, 6], [-3.6, 6], [3.6, 6], [6.8, 6], [-6.4, 9.2], [-3.4, 9.2], [3.8, 9.2], [7, 9.2]], { gente: 0.36, seme: 1, m: M.vecchioP }); for (const [x, z] of [[-5, 7.6], [5.4, 7.6]]) ombrellone(C, M, x, z, { m: M.rosso })
  bandiera(C, M, -9.6, 11.4, 8); legnaia(C, M, -6.7, -9, 5, 1.6, -PI / 2, 0.1); sciPiantati(C, M, -7, 13, 9, 0.4, 6, 0.1); sciPiantati(C, M, 3.6, 13.1, 8, 0.4, 12, 0.1); inPiedi(C, [[0.4, 13.6, 2.6, 0.1], [-1.4, 13.4, 1.4, 0.1]], 6); lavagna(C, M, 1.8, 11.2)
  return C.chiudi()
}

// ───────── Ratschingser Stub'n: due frontoni sfalsati, il portico con le croci di legno, il padiglione ottagonale con la guglia
function stubn(M) {
  const C = new Cantiere(), fin = (o) => ({ y: 0.9, w: 0.95, h: 1.15, cornice: M.miele, telaio: M.telaioLegno, ...o })
  corpo(C, M, { x: -2.2, z: -7.4, w: 11.4, d: 8.6, h: 4.9, pend: 0.44, fasce: [{ a: 2.9, m: M.intonaco }, { a: 5, m: M.miele, sp: 0.09 }, { m: M.mieleV, sp: 0.13 }], ap: { f: [fin({ x: -4.4 }), ...[-3.8, -1.3, 1.3, 3.8].map((x) => fin({ x, y: 3.6, w: 0.85, h: 1 })), fin({ x: 0, y: 5.6, w: 0.8, h: 0.8 })], s: [...fila(3, 2.6, fin({})), ...fila(3, 2.6, fin({ y: 3.6, h: 1 }))], d: [...fila(3, 2.6, fin({ y: 3.6, h: 1 }))], r: [...fila(4, 2.6, fin({})), ...fila(4, 2.6, fin({ y: 3.6, h: 1 }))] }, copri: { manto: M.scandoleScure, sporto: 1.1, sf: 1.4, sfr: 0.9, sp: 0.5, legno: M.vecchio, seme: 2 } })
  corpo(C, M, { x: 1.8, z: -0.9, w: 10.4, d: 5.2, h: 2.75, pend: 0.42, fasce: [{ a: 2.75, m: M.intonaco }, { m: M.mieleV, sp: 0.1 }], ap: { f: [fin({ x: -3.8 }), fin({ x: -1.7 }), porta(0.4, { m: M.vecchio, cornice: M.miele }), fin({ x: 2.6 }), fin({ x: 4.2 }), fin({ x: 0, y: 3.35, w: 0.8, h: 0.75 })], d: [fin({ x: 0 })], s: [fin({ x: 0 })] }, muto: 'r', copri: { manto: M.scandoleScure, sporto: 1.0, sf: 2.9, sfr: 0.4, sp: 0.5, legno: M.vecchio, seme: 6 } })
  C.entro(1.8, 0, 1.7, 0, () => {
    C.scatola(5.2, 0.66, 0.06, M.bianco, 0, 3.12, 2.64); C.scritta("Ratschingser Stub'n", 4.9, 0, 3.12, 2.69, { colore: '#a8201c', serif: true, alto: 0.13 })
    for (const x of [-5, -1.9, 1.9, 5]) C.scatola(0.18, 2.9, 0.18, M.vecchio, x, 1.75, 2.5); C.asta([-5.3, 3.05, 2.5], [5.3, 3.05, 2.5], 0.18, 0.22, M.vecchio); parapetto(C, M, [[-5, 2.5], [-1.9, 2.5]], 0.57, { tipo: 'croci', m: M.miele, legno: M.vecchio, alto: 0.95 }); parapetto(C, M, [[1.9, 2.5], [5, 2.5]], 0.57, { tipo: 'croci', m: M.miele, legno: M.vecchio, alto: 0.95 })
    C.in(1, () => { for (const x of [-3.4, 3.4]) { C.tondo([x, 2.2, 2.5], [x, 2.9, 2.5], 0.01, M.ferro, 4); C.metti(new THREE.IcosahedronGeometry(0.28, 1), M.abete, x, 2.15, 2.5); for (let k = 0; k < 5; k++) C.metti(new THREE.OctahedronGeometry(0.06, 0), M.rosso, x + Math.sin(k * 1.9) * 0.24, 2.2 + 0.1 * Math.cos(k * 3), 2.5 + Math.cos(k * 1.9) * 0.24) } })
  })
  camino(C, M, -4.6, -8, 6, 8.6); camino(C, M, 0.6, -9, 6.2, 8.4, { tipo: 'canna' })
  // l'ottagono di vetro con la guglietta
  C.entro(-6.2, 0, 1.1, 0, () => {
    const r = 2.3, n = 8, L = 2 * r * Math.tan(PI / n), uv = null; C.impronta(0, 0, 4.4, 4.4)
    for (let k = 0; k < n; k++) C.entro(0, 0, 0, k / n * 2 * PI, () => { C.entro(0, 0, r, 0, () => faccia(C, M, { w: L, y0: -1.5, cima: [[-L / 2, 3], [L / 2, 3]], fasce: [{ a: 1.35, m: M.panna, sp: 0.03 }, { m: M.bianco }], ap: [k === 1 ? { x: 0, y: 0.57, w: 1.1, h: 2.15, tipo: 'porta', m: M.bianco } : { x: 0, y: 1.45, w: L - 0.3, h: 1.35, tipo: 'vetrata', croce: [2, 1], telaio: M.bianco, luce: k % 2 === 0 }] })); const a = PI / n, P = (R, y, s) => [s * R * Math.tan(a), y, R]; C.quad(M.scandoleArdesia, P(r + 0.4, 2.92, -1), P(r + 0.4, 2.92, 1), P(0.7, 4.3, 1), P(0.7, 4.3, -1), uv); C.quad(M.vetro, P(0.66, 4.25, -1), P(0.66, 4.25, 1), P(0.66, 4.85, 1), P(0.66, 4.85, -1), [[0.05, 0.55], [0.2, 0.55], [0.2, 0.7], [0.05, 0.7]]); C.quad(M.scandoleArdesia, P(0.86, 4.8, -1), P(0.86, 4.8, 1), P(0.03, 6.9, 1), P(0.03, 6.9, -1)) })
    C.metti(new THREE.LatheGeometry([[0.72, 4.42], [1.2, 4.28], [2, 3.72], [2.6, 3.2], [2.78, 2.98]].reverse().map(([a, b]) => new THREE.Vector2(a, b)), 8, PI / 8), M.neve); C.metti(new THREE.SphereGeometry(0.12, 8, 6), M.giallo, 0, 7, 0)
  })
  terrazza(C, M, { x0: -8.6, x1: 8.6, z0: 1.7, z1: 9.4, m: M.vecchioP, recinto: { tipo: 'croci', m: M.miele, legno: M.vecchio }, varchi: [[0.6, 3.6]] })
  tavoli(C, M, [[-1.6, 6], [5, 6], [7.4, 5.6, PI / 2], [-6.4, 5.4], [-4.2, 7.9], [-1.2, 8.1], [5, 8.1], [-7, 7.9]], { tipo: 'birra', gente: 0.36, seme: 5 }); for (const [x, z] of [[-3.2, 6.4], [6.2, 7.1]]) ombrellone(C, M, x, z, { aperto: true, m: M.tela, r: 1.6 })
  rastrelliera(C, M, -4.4, 10.3, 4.4, 3); inPiedi(C, [[2, 10.2, 2.7, 0.1], [3, 5, 0.4, 0.57]], 8); lavagna(C, M, 4, 8.8, 0.57, -0.2)
  return C.chiudi()
}

// ───────── Pizzeria zum Sepp: casa bianca col frontone largo sulla strada, due balconi miele, sotto le arcate di pietra; accanto la casa moderna
function sepp(M) {
  const C = new Cantiere(), fin = (o) => ({ y: 0.9, w: 1.05, h: 1.3, cornice: M.miele, telaio: M.telaioLegno, ...o }), pf = (o) => ({ y: 0.1, w: 1.1, h: 2.1, cornice: M.miele, telaio: M.telaioLegno, davanzale: false, ...o }), y = 3.3
  // lo zoccolo di pietra con le arcate, e sopra la terrazza
  corpo(C, M, { x: -2.6, z: 0, w: 20.6, d: 14.6, y: 0.1, h: 3.2, pend: 0, copri: null, base: M.pietra, zoccolo: 0.1, fasce: [{ m: M.pietraChiara }], ap: { f: [-8, -4.9, -1.8, 1.3].map((x) => ({ x, y: 0.55, w: 2.2, h: 2.1, arco: 0.55, croce: [3, 1], telaio: M.telaioScuro, davanzale: false, p: 0.28, luce: true, tipo: 'vetrata' })).concat({ x: 4.4, y: 0.05, w: 1.4, h: 2.4, tipo: 'porta', m: M.vecchio, doppia: true }), s: fila(3, 4, { y: 1, w: 1, h: 1, telaio: M.telaioScuro }) } })
  C.quad(M.lastre, [-12.9, y + 0.02, 7.3], [7.7, y + 0.02, 7.3], [7.7, y + 0.02, 0], [-12.9, y + 0.02, 0]); C.scatola(20.9, 0.22, 0.5, M.pietraScura, -2.6, y - 0.05, 7.35)
  C.entro(0, 0, 0, 0, () => parapetto(C, M, [[-12.8, 7.2], [7.6, 7.2]], y + 0.02, { tipo: 'assi', m: M.miele, legno: M.miele, alto: 0.95 }))
  tavoli(C, M, [[-10.8, 5.4], [-7.8, 5.4], [-4.8, 5.4], [-1.8, 5.4]], { y: y + 0.04, gente: 0.35, m: M.mieleP, seme: 3 }); for (const x of [-9.3, -3.3]) ombrellone(C, M, x, 5.2, { y: y + 0.04 })
  corpo(C, M, {
    x: -4.4, z: -2.2, w: 15.4, d: 11.4, y, h: 5.9, pend: 0.36, base: null, fasce: [{ m: M.intonaco }], ap: { f: [...[-5.6, -2.8].map((x) => pf({ x })), porta(0, { m: M.miele }), ...[2.8, 5.6].map((x) => pf({ x })), ...[-5.6, -2.8, 0, 2.8, 5.6].map((x) => pf({ x, y: 3.1 })), ...[-2.2, 2.2].map((x) => fin({ x, y: 6.35, w: 0.95, h: 1.1 }))], s: [0, 3].flatMap((q) => fila(3, 3.4, fin({ y: q + 0.95 }))), d: [3].flatMap((q) => fila(3, 3.4, fin({ y: q + 0.95 }))), r: [0, 3].flatMap((q) => fila(4, 3.4, fin({ y: q + 0.95 }))) },
    copri: { manto: M.scandoleScure, sporto: 1.5, sf: 2.4, sfr: 1.1, sp: 0.46, legno: M.miele, seme: 3, neve: 0.95 },
  })
  C.entro(-4.4, 0, 3.5, 0, () => { balcone(C, M, { y: y + 3.0, w: 14.6, p: 1.35, m: M.miele, legno: M.miele, fiori: 1 }); balcone(C, M, { y: y + 6.0, w: 7.6, p: 1.15, m: M.miele, legno: M.miele, fiori: 0.7 }); C.scritta('Pizzeria zum Sepp', 6.4, 0, y + 2.62, 0.04, { colore: '#7a3a1a', serif: true, alto: 0.09 }) })
  for (const [x, z] of [[-8, -3], [-6.6, -5], [-1.4, -4], [0.6, -1.4]]) camino(C, M, x, z, 10, 12.6, { lato: 0.7 })
  // la veranda di vetro
  C.entro(5.6, 0, 1.2, 0, () => { C.impronta(0, 0, 4.6, 6.4); for (const x of [-2.2, -0.75, 0.75, 2.2]) { C.scatola(0.1, 2.5, 0.1, M.bianco, x, y + 1.25, 3.1); C.asta([x, y + 2.55, 3.1], [x, y + 3.3, -3], 0.09, 0.13, M.bianco) } for (const z of [-1.4, 0.8, 3.1]) C.scatola(0.1, 2.6, 0.1, M.bianco, 2.2, y + 1.3, z); C.quad(M.lastra, [-2.2, y, 3.1], [2.2, y, 3.1], [2.2, y + 2.5, 3.1], [-2.2, y + 2.5, 3.1]); C.quad(M.lastra, [2.2, y, 3.1], [2.2, y, -3], [2.2, y + 2.5, -3], [2.2, y + 2.5, 3.1]); C.entro(0, 0, -3, 0, () => coltre(C, M, { a0: -2.3, a1: 2.3, b0: 0, b1: 6.2, base: (a, z) => y + 3.36 - z * 0.122, sp: 0.22, seme: 3 })); tavoli(C, M, [[0, 1], [0, -1.4]], { y, gente: 0.6, m: M.mieleP }) })
  // la casa nuova degli ospiti
  corpo(C, M, { x: 12.4, z: -2.6, w: 8.6, d: 11, y: 0, h: 8.7, pend: 0.32, base: M.cemento, zoccolo: 0.1, fasce: { f: [{ a: 5.9, m: M.intonaco }, { m: M.chiaroV, sp: 0.08 }], r: [{ m: M.intonaco }], d: [{ a: 5.9, m: M.intonaco }, { m: M.chiaroV, sp: 0.08 }], s: [{ m: M.intonaco }] }, ap: { f: [0, 3, 6].flatMap((q) => fila(2, 3.6, { y: q + 0.12, w: 2.6, h: 2.2, tipo: 'vetrata', croce: [3, 1], telaio: M.telaioScuro })), d: [0, 3, 6].flatMap((q) => fila(3, 3.2, { y: q + 0.9, w: 1.4, h: 1.3, telaio: M.telaioScuro })) }, copri: { manto: M.scandoleArdesia, sporto: 0.9, sf: 1.3, sfr: 0.8, sp: 0.42, legno: M.chiaro, seme: 8 } })
  C.entro(12.4, 0, 2.9, 0, () => { for (const q of [3, 6]) { C.scatola(8.2, 0.2, 1.4, M.cemento, 0, q, 0.7); parapetto(C, M, [[-4.1, 1.35], [4.1, 1.35]], q + 0.1, { tipo: 'ferro' }) } })
  C.sentiero([[1.8, 7.8], [1.8, 11]], 2.2); inPiedi(C, [[3.4, 9.6, 2.4, -0.4], [2.2, 9.8, -2.4, -0.4]], 2); alberello(C, M, 0.7, 7.9, 0.05); alberello(C, M, 2.9, 7.9, 0.05); lavagna(C, M, 4.6, 8.6, -0.1, 0.2)
  return C.chiudi()
}

// ───────── Tenne Lodges: la fila di frontoni ripidi tutti a scandole, ognuno dietro la sua griglia di pali e balconi, la scatola di vetro, i garage sotto
function tenne(M) {
  const C = new Cantiere(), S = M.T('scandole', 0xa8794f), pal = M.larice, P = 0.84, passo = 2.95
  const fienile = (x, z, w, h, livelli, o = {}) => {
    const d = o.d ?? 12, L = o.y ?? 0.57, cima = L + h + P * w / 2
    const vetrate = Array.from({ length: livelli }, (_, k) => ({ x: 0, y: k * passo + 0.12, w: Math.min(w - 1.5, k * passo + 2.6 > h ? Math.max(1.6, 2 * (h + P * w / 2 - k * passo - 2.75) / P) : 99), h: 2.4, tipo: 'vetrata', croce: [Math.max(2, Math.round((w - 1.5) / 1.25)), 1], telaio: M.telaioLegno, p: 0.3 }))
    corpo(C, M, { x, z, w, d, quota: o.quota, y: L, h, pend: P, base: M.pietraChiara, zoccolo: 0.3, fasce: { f: [{ m: S }], r: [{ m: S }], d: [{ a: 2.5, m: M.pietraChiara }, { m: S, sp: 0.07 }], s: [{ a: 2.5, m: M.pietraChiara }, { m: S, sp: 0.07 }] }, ap: { f: vetrate, r: [0, 1].flatMap((k) => fila(2, w / 2.4, { y: k * passo + 0.9, w: 1.1, h: 1.3, cornice: M.miele })), d: [0, 1].flatMap((k) => fila(3, 3.4, { y: k * passo + 0.9, w: 0.9, h: 1.3, cornice: M.miele })), s: [0, 1].flatMap((k) => fila(3, 3.4, { y: k * passo + 0.9, w: 0.9, h: 1.3, cornice: M.miele })) }, copri: { manto: M.scandoleArdesia, sporto: 0.55, sf: 2.05, sfr: 0.6, sp: 0.36, legno: M.vecchio, seme: x, saette: false, neve: 0.95, pluviali: false, ghiaccio: 0.35 } })
    C.entro(x, 0, z + d / 2, 0, () => { // la griglia davanti al vetro
      const zz = 1.5, n = Math.round(w / 1.55); for (let k = 0; k <= n; k++) { const u = -w / 2 + 0.16 + k * (w - 0.32) / n, t = L + h + P * (w / 2 - Math.abs(u)) - 0.12; C.tondo([u, L - 0.6, zz], [u, t, zz], k % n ? 0.085 : 0.13, pal, 8, 0.075) }
      for (let k = 1; k < livelli; k++) { const yy = L + k * passo - 0.1, larg = Math.min(w - 0.2, 2 * (h + P * w / 2 - k * passo - 1.1) / P); if (larg > 1.8) balcone(C, M, { y: yy, w: larg, p: 1.42, m: M.larice, legno: M.vecchio, alto: 0.95 }) }
      for (let k = 1; k <= livelli; k++) { const yy = L + k * passo - 0.35, l = Math.min(w, 2 * (h + P * w / 2 + L - yy) / P) - 0.2; if (l > 1) C.asta([-l / 2, yy, zz], [l / 2, yy, zz], 0.13, 0.17, pal) }
      C.asta([0, cima - 1.6, zz], [0, cima - 0.1, zz], 0.16, 0.16, pal)
    })
  }
  fienile(-35.5, -5.5, 8.6, 5.6, 3); fienile(-26.2, -6.6, 9.2, 6.4, 3); fienile(-16.4, -5.2, 8.6, 5.4, 3); fienile(-6.6, -5.6, 10.6, 6.6, 4, { d: 14 })
  // la scatola di vetro inclinata accanto al frontone più grande
  C.entro(2.6, 0, -4.6, 0, () => {
    corpo(C, M, { x: 0, z: 0, w: 6.6, d: 11, h: 7.8, pend: 0, copri: null, base: M.pietraChiara, fasce: [{ a: 2.8, m: M.pietraChiara }, { a: 3.6, m: S, sp: 0.08 }, { a: 5.6, m: M.antracite }, { m: S, sp: 0.08 }], ap: { f: [{ x: 0, y: 0.1, w: 4.4, h: 2.4, tipo: 'vetrata', croce: [3, 1], telaio: M.telaioScuro, luce: true }] } })
    C.entro(0, 0, 5.5, 0, () => { for (const [y0, y1] of [[3.9, 6.2]]) { const f = 1.9, G = [[-3.2, y0, f], [3.2, y0, f - 0.5], [3.2, y1 + 0.5, f + 0.1], [-3.2, y1, f + 0.6]], u = [[0.02, 0.27], [0.48, 0.27], [0.48, 0.49], [0.02, 0.49]]; C.quad(M.vetro, ...G, u); C.quad(M.antracite, [-3.2, y0, 0], [3.2, y0, 0], [3.2, y0, f - 0.5], [-3.2, y0, f]); C.quad(M.vetro, [3.2, y0, f - 0.5], [3.2, y0, 0], [3.2, y1 + 0.5, 0], [3.2, y1 + 0.5, f + 0.1], u); C.quad(M.vetro, [-3.2, y0, 0], [-3.2, y0, f], [-3.2, y1, f + 0.6], [-3.2, y1, 0], u); C.quad(M.scandoleArdesia, G[3], G[2], [3.2, y1 + 1, 0], [-3.2, y1 + 1, 0]); for (let k = 0; k <= 4; k++) { const t = k / 4, a = [-3.2 + 6.4 * t, y0, f - 0.5 * t + 0.03], b = [-3.2 + 6.4 * t, y1 + 0.5 * t, f + 0.6 - 0.5 * t + 0.03]; C.asta(a, b, 0.08, 0.08, M.ferro) } C.asta(G[0], G[1], 0.2, 0.35, S); C.asta(G[3], G[2], 0.2, 0.3, S) } })
    coltre(C, M, { a0: -3.5, a1: 3.5, b0: -5.7, b1: 5.7, base: () => 8.42, sp: 0.42, seme: 5 }); C.scatola(7, 0.24, 11.4, M.vecchio, 0, 8.36, 0)
  })
  fienile(11.4, -5.8, 11.4, 7.0, 4, { d: 14 })
  // a destra il terreno scende: i garage di pietra portano gli ultimi due frontoni
  corpo(C, M, { x: 28.6, z: -5.4, w: 21.6, d: 13.4, quota: -5.9, y: -5.3, h: 5.6, pend: 0, copri: null, base: M.pietraChiara, giu: 2, zoccolo: 0.1, fasce: [{ m: M.pietraChiara }], ap: { f: [-7.4, -3.7, 0].map((x) => ({ x, y: 0.1, w: 2.9, h: 2.5, tipo: 'garage', m: M.vecchio })).concat({ x: 6, y: 0.4, w: 5, h: 2.6, tipo: 'vetrata', croce: [4, 1], telaio: M.telaioScuro }), d: fila(3, 3.6, { y: 1.2, w: 1.1, h: 1.3 }) } }); C.quad(M.vecchioP, [17.8, 0.33, 1.3], [39.4, 0.33, 1.3], [39.4, 0.33, -12], [17.8, 0.33, -12]); parapetto(C, M, [[17.9, 1.2], [39.3, 1.2], [39.3, -1]], 0.35, { tipo: 'assi', m: M.larice, legno: M.vecchio })
  fienile(23.6, -6.8, 9.0, 5.6, 3, { d: 10, y: 0.4, quota: null }); fienile(34, -6.4, 9.0, 5.2, 3, { d: 10, y: 0.4, quota: null })
  C.scritta('TENNE LODGES', 5, 11.4, 3.02, 1.74 + 0.02, { colore: '#f2e6cf', alto: 0.1 }); for (const [x, z] of [[-9, -7], [14, -7], [-27, -8]]) camino(C, M, x, z, 9.6, 13.2, { lato: 0.8, m: S })
  // davanti: spiazzo, palizzata, qualche masso
  C.impronta(-10.6, 6.2, 55, 12.6, 0, true); C.ripido = [0, 3]
  for (const [a, b] of [[-38, -2.6], [3.6, 17]]) { C.quad(M.pietraChiara, [a, -7, 12.8], [b, -7, 12.8], [b, 0.35, 12.6], [a, 0.35, 12.6]); C.scatola(b - a, 0.16, 0.6, M.lastre, (a + b) / 2, 0.4, 12.45); cuscino(C, M, b - a, 0.2, 0.56, (a + b) / 2, 0.47, 12.45) }
  C.quad(M.pietraChiara, [17, -7, 12.8], [17, -7, 1], [17, 0.35, 1], [17, 0.35, 12.6]); C.quad(M.pietraChiara, [-38, -7, 1], [-38, -7, 12.8], [-38, 0.35, 12.6], [-38, 0.35, 1])
  for (let k = 0; k < 24; k++) C.scatola(6.2, 0.6, 0.42, { ...M.lastre, neve: 0.55 }, 0.5, -0.2 - k * 0.2, 12.5 + k * 0.33); for (const l of [-2.6, 3.6]) C.quad(M.pietraChiara, ...(l > 0 ? [[l, -7, 12.7], [l, -7, 20.7], [l, -4.4, 20.7], [l, 0.35, 12.7]].reverse() : [[l, -7, 12.7], [l, -7, 20.7], [l, -4.4, 20.7], [l, 0.35, 12.7]]))
  parapetto(C, M, [[-38, 12.2], [-20, 12.2], [-2.8, 12.2]], 0.05, { tipo: 'doghe', m: M.vecchio, legno: M.vecchio, alto: 1.05 }); parapetto(C, M, [[3.8, 12.2], [16.6, 12.2]], 0.05, { tipo: 'doghe', m: M.vecchio, legno: M.vecchio, alto: 1.05 })
  for (const [x, z] of [[-31, 4.6], [-21, 5], [6.4, 4.6], [-12, 5]]) alberello(C, M, x, z, 0.1, 1.7); tavoli(C, M, [[-7, 4.4], [12, 4.2]], { gente: 0.4, y: 0.1 }); sciPiantati(C, M, 5, 5.4, 6, 0.4, 2, 0.1); inPiedi(C, [[2.6, 4.4, 0.6, 0.1], [0.8, 4.8, 2.6, 0.1]], 1)
  C.sentiero([[2.6, 1.6], [1.4, 6], [0.5, 12.3]], 2.4)
  return C.chiudi()
}

/** La capanna dei pendii d'allenamento: legno scuro, terrazza raccolta. */
function capanna(M) {
  const C = new Cantiere(), fin = (o) => ({ y: 0.9, w: 0.95, h: 1.1, cornice: M.miele, ante: M.miele, telaio: M.telaio, ...o })
  corpo(C, M, { x: 0, z: -0.8, w: 11, d: 8, h: 2.85, pend: 0.48, fasce: [{ a: 1.0, m: M.pietra }, { a: 2.85, m: M.vecchio, tronchi: 0.13 }, { m: M.legnoV, sp: 0.06 }], ap: { f: [porta(0, { m: M.scuro, cornice: M.miele }), fin({ x: -3.6, fiori: 1 }), fin({ x: 3.6, fiori: 1 }), fin({ x: -1.4, y: 3.5, w: 0.8, h: 0.9 }), fin({ x: 1.4, y: 3.5, w: 0.8, h: 0.9 })], s: fila(2, 3, fin({})), d: fila(2, 3, fin({})), r: fila(2, 4, fin({})) }, copri: { manto: M.scandoleGrigie, sporto: 1.1, sf: 1.7, sp: 0.55, legno: M.vecchio, seme: 3 } })
  C.entro(0, 0, 3.2, 0, () => { balcone(C, M, { y: 3.5, w: 6.4, p: 1, m: M.miele, legno: M.vecchio, fiori: 0.8 }) }); camino(C, M, 2.4, -2, 4.6, 7, { m: M.pietra, lato: 0.9 })
  terrazza(C, M, { x0: -8.6, x1: 8.6, z0: 3.2, z1: 9.4, m: M.vecchioP, recinto: { tipo: 'stanghe', m: M.miele, legno: M.vecchio }, varchi: [[-1.4, 1.4]] }); tavoli(C, M, [[-6, 5.6], [-3.4, 7.6], [4, 5.6], [6.4, 7.8]], { gente: 0.4, seme: 2 }); ombrellone(C, M, -4.8, 7, { aperto: true, m: M.rosso, m2: M.tela }); ombrellone(C, M, 5.2, 7)
  sciPiantati(C, M, 2.4, 10.2, 9, 0.4, 5, 0.05); rastrelliera(C, M, -5, 10.2, 4, 3); lucine(C, M, [-8.4, 3.4, 9.2], [8.4, 3.4, 9.2], 22, 0.5); for (const x of [-8.5, 8.5]) C.scatola(0.12, 3, 0.12, M.vecchio, x, 2, 9.3)
  return C.chiudi()
}

export const VERI = {
  Kalcheralm: kalcher, Saxnerhütte: saxner, Waldhütte: waldhuette, 'Midls Kostn': midls, 'Wasserfaller Alm': wasserfaller, Edelweisshütte: edelweiss, 'Panorama-Hütte': panorama,
  Jaufenalm: jaufenalm, Enzianhütte: enzian, 'Bergrestaurant Rinneralm': rinneralm, Flecknerhütte: fleckner, "Ratschingser Stub'n": stubn, 'Pizzeria zum Sepp': sepp, 'Tenne Lodges': tenne, capanna,
}
