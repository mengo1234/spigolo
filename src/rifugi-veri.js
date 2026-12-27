// I quattordici rifugi di Racines-Giovo, uno per uno, modellati guardando gli edifici veri (Street View, foto pubbliche, satellite)
// sulle piante di OpenStreetMap. Nessuna immagine è stata copiata: forme, colori e materiali sono rifatti qui.
// +z è il davanti, 0,57 il piano di terrazze e pavimenti; il terreno sta attorno a 0,1.
import * as THREE from 'three'
import { casaOspiti, chiudiVeranda } from './malghe-ospiti.js'
import { abeteWald, fioriKalcher, genziana, tavolaWasser } from './malghe-intagli.js'
import { porticoMidls } from './malghe-portico.js'
import { colmoWald, imbottiWald, vetroOculo } from './wald-testata.js'
import { bordoBelvedere, portaleBelvedere } from './malghe-belvedere.js'
import { loggiaTenne, pilastroTenne, raccordiTenne, targaTenne } from './tenne-logge.js'
import { insegnaEdelweiss } from './insegna-edelweiss.js'
import { bancoSaxner, verandaSaxner } from './malghe-veranda.js'
import { bastioneEnzian, fioriera } from './enzian-bastione.js'
import { fronteRinneralm } from './rinneralm-facciata.js'
import { capriataKalcher, portichettoKalcher, tendaKalcher } from './kalcher-fronte.js'
import { zoccolatura, giunti } from './facciate.js'
import { finestrePanorama, frontePanorama, segnaleGiovo } from './panorama-passo.js'
import { padiglione } from './stubn-padiglione.js'
import { Cantiere, caso, corpo, faccia, fila, balcone, parapetto, terrazza, tavolo, ombrellone, sciPiantati, rastrelliera, bandiera, lanterna, botte, legnaia, alberello, lavagna, lucine, inPiedi, tetto, tettoia, camino, coltre, cuscino, rami, menuMuro, festone, slitta, fungo, panca, steccato } from './edile.js'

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

/** Tavola d'insegna appesa al muro (z = 0): legno sagomato, scritta, due ganci. */
const tabella = (C, M, testo, w, x, y, z, o = {}) => { const a = w * (o.alto ?? 0.2); C.in(1, () => { for (const l of [-1, 1]) C.asta([x + l * w * 0.36, y + a / 2 - 0.02, z], [x + l * w * 0.36, y + a / 2 + 0.16, z], 0.03, 0.03, M.ferroA) }); C.scatola(w * 0.94, a * 0.82, 0.05, o.legno ?? M.argento, x, y, z); C.scritta(testo, w, x, y, z + 0.032, { tavola: true, fondo: '#a9a196', ...o }) }
/** Il larice nuovo delle foto, chiaro e caldo: [assi coricate, assi in piedi]. */
const dorato = (M, hex = 0xf0b878, luce = 1.5) => [false, true].map((vert) => { const m = M.T('legno', hex, { vert, mosso: 0.06 }); m.c.multiplyScalar(luce); return m })
/** Bacheca col tettuccio: carta delle piste e listino sotto vetro, cornice smussata, due faretti a collo d'oca. Sta sul muro a z = 0. */
const bacheca = (C, M, legno, y = 1.98) => C.in(1, () => {
  C.scatola(1.36, 1.0, 0.04, M.vecchio, 0, y, 0.05); menuMuro(C, M, -0.32, y - 0.42, 0.06, 'carta', 0.56); menuMuro(C, M, 0.34, y - 0.4, 0.06, 'menu2', 0.56)
  for (const l of [-1, 1]) { C.smussa([l * 0.7, y - 0.56, 0.08], [l * 0.7, y + 0.56, 0.08], 0.09, 0.08, legno, 0.012, [1, 0, 0]); C.smussa([-0.76, y + l * 0.54, 0.085], [0.76, y + l * 0.54, 0.085], 0.09, 0.08, legno, 0.012); C.tondo([l * 0.36, y + 0.56, 0.06], [l * 0.36, y + 0.74, 0.26], 0.009, M.ferroA, 6); C.tondo([l * 0.36, y + 0.68, 0.3], [l * 0.36, y + 0.77, 0.25], 0.055, M.ferroA, 12, 0.022) }
  C.scatola(1.74, 0.03, 0.34, legno, 0, y + 0.68, 0.14, 0.22)
})
// ───────── Kalcheralm: capanna bassa di legno scurissimo, frontone verso la terrazza con le imposte ocra, portico di tronchi di fianco
function* kalcher(M) {
  const C = new Cantiere(), ocra = M.T('legno', 0xd09a3a), miele = M.T('legno', 0xa8683a), fin = (o) => ({ y: 0.95, w: 0.95, h: 1.0, ante: ocra, cornice: M.scuro, telaio: M.telaioLegno, ...o }), nera = [{ a: 2.75, m: M.T('legno', 0x54382a) }, { m: M.T('legno', 0x5e402e, { vert: true }), sp: 0.06 }], insegna = { fondo: '#d8d3c7', colore: '#7c2025', stile: 'gotica', alto: 0.27, sotto: '1850 m' }
  yield
  corpo(C, M, {
    x: 0.8, z: -5.6, w: 14.6, d: 17.6, h: 2.75, pend: 0.4, zoccolo: 0.3, fasce: { f: nera, r: nera, d: [{ m: miele }], s: [{ m: miele }] },
    ap: { f: [...[-5.6, -3.2, 3.2, 5.6].map((x) => fin({ x, fiori: Math.abs(x) < 4 ? 1 : 0 })), porta(0, { doppia: true, w: 1.7, m: M.vecchio, cornice: M.scuro, corona: true }), ...[-1.3, 1.3].map((x) => fin({ x, y: 3.45, w: 0.8, h: 0.8 }))], d: fila(4, 3.6, fin({ fiori: 1 })), s: fila(2, 3.4, fin({}), 4.6), r: fila(3, 3.4, fin({})) },
    copri: { manto: M.scandoleScure, sporto: 1.15, sf: 1.9, sfr: 1.1, legno: M.scuro, seme: 3, sp: 0.62 },
  })
  yield
  // l'ala col portico: pareti a tronchi color miele, il frontone di tronchi, l'insegna grigia con le lettere gotiche rosse
  corpo(C, M, { x: -8.2, z: -6.2, giro: -PI / 2, w: 6.6, d: 4.2, h: 2.5, pend: 0.42, fasce: [{ a: 2.5, m: miele, tronchi: 0.13 }, { m: M.T('legno', 0x9a5f36, { vert: true }), sp: 0.05 }], ap: { f: [porta(0.9, { m: M.vecchio, cornice: M.vecchio }), fin({ x: -1.6, croce: [2, 2] })], d: [], s: [fin({ x: 0 })] }, copri: { manto: M.scandoleScure, sporto: 0.8, sf: 2.2, sfr: 0, seme: 5, sp: 0.42, pluviali: false } })
  yield
  C.entro(-10.3, 0, -6.2, -PI / 2, () => {
    for (const l of [-2.9, 2.9]) { C.tondo([l, 0, 1.9], [l, 2.75, 1.9], 0.15, miele, 9); C.tondo([l, 2.0, 1.9], [l * 0.72, 2.75, 1.9], 0.08, miele, 7) } C.tondo([-3.4, 2.82, 1.9], [3.4, 2.82, 1.9], 0.15, miele, 9)
    // La capriata del portico sostiene le due falde, col puntone sotto il colmo.
    C.asta([0, 2.84, 1.9], [0, 4.28, 1.9], 0.16, 0.19, M.vecchio)
    for (const l of [-1, 1]) {
      C.asta([l * 3.46, 2.88, 1.9], [0, 4.33, 1.9], 0.18, 0.21, M.vecchio)
      C.asta([0, 2.94, 1.9], [l * 1.45, 3.69, 1.9], 0.105, 0.11, miele)
      C.in(1, () => {
        C.tondo([l * 2.9, 0.03, 1.9], [l * 2.9, 0.39, 1.9], 0.176, M.ferroA, 10)
        for (const y of [0.34, 2.81]) C.tondo([l * 2.9, y, 2.035], [l * 2.9, y, 2.09], 0.035, M.zinco, 6)
      })
    }
    fioriKalcher(C, M, 2.7, 0, 2.36, 1.98 + 0.032)
    tabella(C, M, 'Kalcher-Alm', 2.7, 0, 2.36, 1.98, insegna); lanterna(C, M, 0.05, 2.0, 0.14); menuMuro(C, M, 1.85, 1.3, 0.16, 'carta', 0.42); panca(C, M, -1.7, 0.45, 1.7, 0, 0, M.grigioP); alberello(C, M, 2.5, 0.75, 0, 1.3)
  })
  yield
  camino(C, M, 2.6, -8.5, 5, 7.3, { lato: 0.8 }); camino(C, M, -2.6, -3.4, 4.6, 6.7, { tipo: 'canna' })
  yield
  davanti(C, 0.8, -5.6, 0, 17.6, () => {
    // Il portico sulla terrazza resta libero davanti alle imposte e alle panche.
    // La falda è a 6,24 m in mezzeria e scende di 40 cm al metro.
    const abete = M.T('legno', 0xb0906a, { neve: 0.04 }), z = 1.24
    for (const l of [-1, 1]) {
      const x = l * 7.07
      C.scatola(0.35, 0.39, 0.35, M.pietraGrigia, x, 0.74, z)
      C.asta([x, 0.9, z], [x, 3.24, z], 0.22, 0.22, abete)
      C.asta([x, 2.31, z], [l * 6.05, 3.52, z], 0.14, 0.17, abete)
      C.asta([l * 7.24, 3.18, z], [l * 3.65, 4.61, z], 0.2, 0.2, abete)
      C.asta([l * 7.27, 0.89, 0.046], [l * 7.27, 3.21, 0.046], 0.13, 0.15, M.vecchio)
      C.in(1, () => {
        C.tocca(x, z, 0.18, 0.18, { y: 0.576 })
        C.scatola(0.242, 0.25, 0.232, M.ferroA, x, 1.03, z)
        for (const y of [1.01, 2.42, 3.22]) C.tondo([x, y, z + 0.095], [x, y, z + 0.14], 0.028, M.zinco, 6)
        for (let j = 0; j < 5; j++) {
          const v = 0.15 + j * 0.235
          C.asta([x, 0.58, v], [x, 1.27, v], 0.056, 0.226, abete)
        }
        C.scatola(0.16, 0.084, z, miele, x, 1.29, z / 2)
      })
    }
    // Lesene e travi ancorano la tabella al muro senza nascondere la sommità della porta.
    C.asta([-7.26, 3.22, 0.09], [7.26, 3.22, 0.09], 0.14, 0.18, abete)
    for (const l of [-1, 1]) C.asta([l * 2.26, 3.22, 0.085], [l * 2.26, 5.2, 0.085], 0.14, 0.12, abete)
    capriataKalcher(C, M, abete, (x) => 6.24 - 0.4 * Math.abs(x))
    portichettoKalcher(C, M, abete, () => { fioriKalcher(C, M, 2.9, 0, 2.99, 0.032); tabella(C, M, 'Kalcher-Alm', 2.9, 0, 2.99, 0, { ...insegna, alto: 0.2 }) })
    lanterna(C, M, -1.25, 2.05, 0.02); lanterna(C, M, 1.25, 2.05, 0.02); menuMuro(C, M, 1.75, 1.35, 0.02, 'menu', 0.55); panca(C, M, -4.4, 0.4, 2.6, 0.57, 0, M.grigioP); panca(C, M, 4.4, 0.4, 2.6, 0.57, 0, M.grigioP); alberello(C, M, -1.9, 0.55, 0.57, 1.5); alberello(C, M, 2.3, 0.55, 0.57, 1.5)
  })
  yield
  C.entro(15.5, 0, 6.4, -0.6, () => tendaKalcher(C, M))
  yield
  // la rimessa bianca col portone marrone e la soletta con la ringhiera; il chiosco giallo del bar in fondo alla terrazza
  corpo(C, M, { x: 12.7, z: -7.6, w: 6, d: 7, y: 0.15, h: 2.65, pend: 0, copri: null, base: M.cemento, zoccolo: 0.15, fasce: [{ m: M.intonaco }], ap: { f: [{ x: -0.9, y: 0.02, w: 2.9, h: 2.2, tipo: 'garage', m: M.rossiccio }, porta(1.95, { w: 0.9, h: 2, m: M.bianco, vetro: false })], d: [{ x: 0, y: 1.2, w: 1, h: 0.7, telaio: M.bianco }] } })
  yield
  C.scatola(6.6, 0.22, 7.8, M.cemento, 12.7, 2.9, -7.4); parapetto(C, M, [[9.6, -3.6], [15.9, -3.6], [15.9, -11.2]], 3.0, { tipo: 'stanghe', m: M.vecchio, legno: M.vecchio, alto: 0.9 })
  yield
  corpo(C, M, { x: 9.9, z: 10.7, giro: -PI / 2, w: 2.6, d: 2.2, h: 2.05, pend: 0.4, quota: null, base: null, fasce: [{ m: M.T('legno', 0xe0a93c, { vert: true }) }], ap: { f: [{ x: 0, y: 0.95, w: 1.9, h: 0.95, tipo: 'buia', cornice: ocra }], s: [porta(0, { w: 0.8, h: 1.85, m: ocra, vetro: false })] }, copri: { manto: M.scandoleScure, sporto: 0.35, sf: 0.75, sfr: 0.25, sp: 0.24, seme: 9, legno: M.scuro, gronda: false, travetti: 0, saette: false, ghiaccio: 0 } })
  yield
  C.entro(8.8, 0, 10.7, -PI / 2, () => { C.scatola(2.2, 0.07, 0.45, M.mieleP, 0, 1.5, 0.2); C.in(2, () => { for (let k = 0; k < 4; k++) C.tondo([-0.8 + k * 0.5, 1.54, 0.25], [-0.8 + k * 0.5, 1.7, 0.25], 0.045, M.birra, 7) }); C.scritta('Schirmbar', 1.5, 0, 2.62, 0.09, { stile: 'gotica', colore: '#5c2412', alto: 0.22 }) })
  yield
  terrazza(C, M, { x0: -9.5, x1: 11.6, z0: 3.2, z1: 12.4, piano: 'lastre', recinto: { tipo: 'stanghe', m: M.grigio, legno: M.grigio }, accesso: { quota: 0 }, varchi: [[-1.4, 1.8]] })
  yield
  tavoli(C, M, [[-7.2, 5.6], [-4.2, 5.6], [4.6, 5.8], [7.6, 5.8], [-7.2, 8.2], [-4.0, 8.2], [4.4, 8.4], [-6.8, 10.8], [-3.6, 10.8], [4.6, 11]], { tipo: 'birra', gente: 0.34, seme: 2 })
  yield
  for (const [x, z, m] of [[-5.7, 6.9, M.tela], [6.1, 7.1, M.verdone], [-5.2, 9.6, M.telaCrema], [3, 9.9, M.tela]]) ombrellone(C, M, x, z, { aperto: x < 0 && z < 7, m, r: 1.9 })
  yield
  lavagna(C, M, 2.3, 11.6, 0.57, 0.3); botte(C, M, -8.8, 4); fungo(C, M, 3, 7.4); fungo(C, M, -2.2, 6.8); legnaia(C, M, 14.6, -3.75, 1.7, 1.2, 0, 0.05); slitta(C, M, 7.4, 3.55, 0.57, 0, true); bandiera(C, M, 11.3, 13.2, 7.5)
  yield
  rastrelliera(C, M, -6.5, 13.4, 4.5, 2); rastrelliera(C, M, 5.4, 13.6, 4, 6); inPiedi(C, [[0.6, 13.73, 2.6, -0.005], [-1.9, 13.2, 1.2, 0.069], [2.8, 9.4, -2, 0.57]], 4); steccato(C, M, [[12.2, 12.6], [17.4, 10.4], [18.6, 2], [16.4, -3]], 0.05)
  yield
  C.sentiero([[-13, -6], [-14, -1], [-11, 4], [-10.4, 9]], 1.7); C.sentiero([[12, -3.4], [12.6, 2], [12.4, 8]], 1.6); C.persona(-13.6, 0.1, -4.8, 21, false, -1)
  return C.chiudi()
}

// ───────── Saxnerhütte: lunga e bassa sotto un tetto carico; ala di legno miele col frontone, testata bianca con la scritta, pergola bianca, chiosco
function* saxner(M) {
  const C = new Cantiere(), fin = (o) => ({ y: 0.85, w: 1.0, h: 1.15, ante: M.miele, cornice: M.legno, telaio: M.telaioLegno, ...o }), [arancio, arancioV] = dorato(M, 0xe89a58)
  yield
  traverso(C, M, {
    x: -3.2, z: -5.3, w: 19, d: 9.4, h: 2.75, pend: 0.42, fasce: { f: [{ a: 2.75, m: M.intonaco, sp: 0.04 }], s: [{ a: 2.8, m: M.intonaco }, { m: M.scandoleScure, sp: 0.06 }], d: [{ a: 2.75, m: M.intonaco }, { m: M.scuroV, sp: 0.05 }], r: [{ a: 9, m: M.intonaco }] },
    ap: { f: [porta(0.6, { m: M.scuro, cornice: M.vecchio, corona: true }), fin({ x: -1.6 }), fin({ x: 2.6 })], s: [fin({ x: -2.6, ante: null }), fin({ x: 2.6, ante: null }), fin({ x: 0, y: 3.2, w: 0.8, h: 0.8, ante: null })], d: [fin({ x: 0, y: 3.1, w: 0.9, h: 0.9 })], r: fila(5, 3.4, fin({ ante: null })) },
    copri: { manto: M.scandoleGrigie, sporto: 1.25, sf: 1.3, sfr: 1.3, sp: 0.62, seme: 2, legno: arancio },
  })
  yield
  C.entro(-12.7, 0, -5.3, -PI / 2, () => C.scritta('Saxnerhütte', 4.4, 0, 3.02, 0.03, { colore: '#5a2a10', serif: true, stile: 'rilievo' }))
  yield
  // il tratto bianco più sporgente a destra della porta, con la panca
  C.entro(3.6, 0, -0.52, 0, () => { faccia(C, M, { w: 5.3, y0: 0.57, cima: [[-2.65, 3.3], [2.65, 3.3]], fasce: [{ m: M.intonaco }], ap: [{ x: -1.1, y: 1.45, w: 1.05, h: 1.1, cornice: M.legno, telaio: M.telaioLegno, p: 0.12, fiori: 1 }, { x: 1.2, y: 1.45, w: 1.05, h: 1.1, cornice: M.legno, telaio: M.telaioLegno, p: 0.12, fiori: 1 }] }); C.quad(M.intonaco, [-2.65, 0.57, -0.3], [-2.65, 0.57, 0], [-2.65, 3.3, 0], [-2.65, 3.3, -0.3]); C.quad(M.intonaco, [2.65, 0.57, 0], [2.65, 0.57, -0.3], [2.65, 3.3, -0.3], [2.65, 3.3, 0]); C.scatola(4.6, 0.08, 0.42, M.mieleP, 0, 1.02, 0.3); for (const u of [-2, 0, 2]) C.scatola(0.1, 0.42, 0.36, M.vecchio, u, 0.78, 0.3) })
  yield
  C.entro(-2.55, 0, -0.55, 0, () => { tabella(C, M, 'Saxnerhütte', 1.5, 0, 2.86, 0.12, { serif: true, stile: 'incisa', fondo: '#ecca92', colore: '#3c1c0a', legno: M.chiaro }); lanterna(C, M, 0.9, 2.2, 0.03); menuMuro(C, M, -0.92, 1.62, 0.05, 'menu2', 0.44) })
  yield
  // l'ala sul davanti, tutta di larice arancio
  corpo(C, M, { x: -10.1, z: 0.6, w: 6.6, d: 7.6, h: 2.8, pend: 0.44, fasce: [{ a: 2.7, m: arancio }, { m: arancioV, sp: 0.06 }], muto: 'r', ap: { f: [fin({ x: -1.5, fiori: 1 }), fin({ x: 1.5, fiori: 1 }), fin({ x: 0, y: 3.05, w: 0.95, h: 0.95 })], s: fila(2, 2.8, fin({})), d: [fin({ x: 0.2 })] }, copri: { manto: M.scandoleGrigie, sporto: 1.0, sf: 1.5, sfr: -1, sp: 0.55, seme: 6, legno: arancio } })
  yield
  C.entro(-10.1, 0, 4.4, 0, () => balcone(C, M, { y: 3.42, w: 4.4, p: 0.9, m: arancio, legno: arancio, fiori: 0.8 }))
  yield
  // la pergola bianca a vetri in fondo a destra
  C.impronta(9.2, -3.6, 5.2, 6)
  yield
  C.entro(9.2, 0, -3.6, 0, () => {
    verandaSaxner(C, M)
    tavoli(C, M, [[-1.2, 1], [1.2, -1]], { tipo: 'pesante', y: 0.6, gente: 0.5 })
  })
  yield
  // Il chiosco di assi grigie, con lo sportello a tre luci verso la terrazza.
  corpo(C, M, {
    x: 11.2, z: 5.6, giro: -0.12, w: 3.6, d: 3, h: 2.3, pend: 0.1, fasce: [{ m: M.grigio }],
    ap: {
      f: [{ x: 0, y: 1.0, w: 2.5, h: 1.1, p: 0.34, tipo: 'vetrata', croce: [3, 1], sala: [2, 0.12, 0.87, true], cornice: M.miele, telaio: M.telaioLegno }],
      d: [{ x: 0.14, y: 1.1, w: 1.32, h: 0.92, telaio: M.telaioLegno, cornice: M.miele }],
      s: [porta(0, { w: 0.9, h: 2, m: M.miele })],
    },
    copri: { manto: M.scandole, sporto: 0.6, sf: 1.1, sfr: 0.4, sp: 0.32, seme: 8, legno: M.miele, gronda: false, saette: false },
  })
  yield
  C.entro(11.2, 0, 5.6, -0.12, () => bancoSaxner(C, M))
  yield
  camino(C, M, -6.2, -6.4, 4.3, 6.3, { lato: 0.8 }); camino(C, M, 2.8, -4.4, 4.3, 5.9, { tipo: 'canna' })
  yield
  terrazza(C, M, { x0: -6.6, x1: 13.4, z0: -0.6, z1: 13, m: M.mieleP, recinto: { tipo: 'stanghe', m: M.miele, legno: M.vecchio }, accesso: { quota: .006 }, varchi: [[1.2, 4.6]], lati: { f: 1, d: 1, s: 1 } })
  yield
  tavoli(C, M, [[-4.6, 3], [-1.6, 3], [2.2, 3], [5.4, 3], [-4.6, 6], [-1.4, 6], [5.2, 6], [8, 6], [-4.4, 9], [-1.2, 9], [6, 9], [9.2, 9.4], [-4.2, 11.6], [-1, 11.6], [6.6, 11.6], [10, 11.6]], { m: M.mieleP, gente: 0.3, seme: 5 })
  yield
  for (const [x, z] of [[0.4, 4.6], [-3, 7.6], [7.2, 7.6], [-2.6, 10.4], [8, 10.6]]) ombrellone(C, M, x, z, { m: M.azzurro })
  yield
  rastrelliera(C, M, -4, 14, 4.6, 4); rastrelliera(C, M, 8, 14, 4.6, 7); panca(C, M, -4.4, -0.15, 2.4, 0.57, 0, M.mieleP); fungo(C, M, 3.9, 7.6); fungo(C, M, -6, 10.4); slitta(C, M, 6.6, 0, 0.57, 0, true); botte(C, M, 12.6, 9.2); C.sentiero([[3, 14.2], [3.4, 18], [1.6, 22]], 2.2); steccato(C, M, [[-6.8, 13.4], [-11.6, 12.2], [-14.6, 7.2]], 0.05); inPiedi(C, [[2.4, 14.3, 2.4, 0.006], [3.6, 14.34, -1.8, 0.029], [2.9, 8.2, 0.6, 0.57]], 3); alberello(C, M, -0.9, 0.35, 0.57, 1.2); lavagna(C, M, 1, 12.2)
  return C.chiudi()
}

// ───────── Waldhütte: a boomerang, tronchi tondi e il pannello bianco sulla testata est; in fondo il bar rotondo a spicchi gialli
function* waldhuette(M) {
  const C = new Cantiere(), T = 0.13, fin = (o) => ({ y: 0.85, w: 1.15, h: 1.2, telaio: M.telaioLegno, cornice: M.vecchio, ...o }), G = -0.38
  yield
  // il braccio lungo verso est: gronda sulla terrazza, frontone bianco in testa
  traverso(C, M, { x: 12.4, z: -6.2, giro: 0.1, w: 24, d: 9.6, h: 2.85, pend: 0.42, fasce: { f: [{ a: 2.85, m: M.miele, tronchi: T }], d: [{ m: M.rossiccio, tronchi: T }], s: [{ m: M.miele }], r: [{ m: M.vecchio, tronchi: T }] }, ap: { f: [...fila(9, 2.1, fin({}), 1.6), porta(-9.6, { m: M.vecchio })], d: [-3.35, 3.35].map((x) => fin({ x, croce: [2, 2], fine: 0.05 })), r: fila(6, 3.4, fin({ w: 0.95 })) }, muto: 's', copri: { manto: M.scandoleGrigie, sporto: 1.35, sf: 1.7, sfr: -0.5, sp: 0.55, legno: M.vecchio, seme: 2 } })
  yield
  // Testata est, guardando dal bar tondo. Nella foto invernale il centro
  // intonacato occupa poco più di metà dei 9,6 m e arriva al filo del tetto.
  // Il pannello bianco è solo qui: il frontone verso la pista è di tronchi.
  const testata = (f) => C.entro(12.4, 0, -6.2, 0.1, () => C.entro(12, 0, 0, PI / 2, f))
  testata(() => {
    const z = 1.86, w = 5, h = 6.04, fianco = h - w * 0.21, occhio = 3.99
    const calce = M.T('intonaco', 0xfffcf6, { mosso: 0 }), orlo = M.T('tinta', 0xd6ac8a, { neve: 0 })
    C.impronta(0, z / 2, w, z)
    // Dividiamo il muro all'altezza del davanzale dell'oculo. Nella
    // porzione superiore rimane un foro circolare, con lo sguancio in ombra.
    const r = 0.42, vano = r + 0.03, basso = occhio - vano, alto = occhio + vano
    const aperture = [-1.02, 1.02].map((x, i) => ({
      x, y: 1.12, w: 1.06, h: 1.15, p: 0.245 - z, croce: [2, 2], fine: 0.052,
      telaio: M.ambra, soglia: M.grigio, spalla: M.perla, tipo: 'vetrata', sala: [4, 0.19 + i * 0.063, 0.996, false]
    }))
    faccia(C, M, { w, y0: 0.25, cima: [[-w / 2, basso], [w / 2, basso]], fasce: [{ m: calce, sp: z }], ap: aperture })
    zoccolatura(C, M.cemento, w, 0.25, 0.59, [], { passo: 1.25, sp: 0.035, z })
    for (const q of aperture) imbottiWald(C, M, q, z)
    for (const l of [-1, 1]) {
      const bordo = l * w / 2, ordina = (...p) => l > 0 ? p : p.reverse()
      C.quad(calce, ...ordina([l * vano, basso, z], [bordo, basso, z], [bordo, alto, z], [l * vano, alto, z]))
      C.quad(calce, ...ordina([0, alto, z], [bordo, alto, z], [bordo, fianco, z], [0, h, z]))
      C.quad(calce, ...ordina([bordo, 0.25, z], [bordo, 0.25, 0], [bordo, fianco, 0], [bordo, fianco, z]))
      // Il bordo incontra la copertura del corpo principale.
      C.quad(calce, ...ordina([0, h, z], [bordo, fianco, z], [bordo, fianco, 0], [0, h, 0]))
      C.quad(calce, ...ordina([bordo, fianco - 0.63, 0], [0, h - 0.63, 0], [0, h, 0], [bordo, fianco, 0]))
      C.in(1, () => {
        C.tondo([l * 1.98, 2.32, z], [l * 1.98, 2.32, z + 0.035], 0.071, M.ferroA, 10)
      })
      lanterna(C, M, l * 1.98, 2.08, z)
    }
    colmoWald(C, M, w, h, fianco, z)
    // Anelli concentrici, dal muro al vetro. I quattro angoli del quadrato
    // cadono esattamente sui vertici estremi delle diagonali.
    const anelli = [[r, z, calce], [0.412, z + 0.021, M.perla], [0.389, z + 0.052, orlo],
      [0.342, z + 0.052, M.panna], [0.325, z + 0.036, orlo], [0.302, z - 0.012, M.cemento],
      [0.273, z - 0.115, M.ambra], [0.239, z - 0.115, M.vecchio], [0.222, z - 0.147, M.ferroA]]
    const punto = (i, q) => {
      const a = i * PI / 16, x = Math.cos(a), y = Math.sin(a)
      const [d, prof] = q ?? [vano / Math.max(Math.abs(x), Math.abs(y)), z]
      return [x * d, occhio + y * d, prof]
    }
    for (let i = 0; i < 32; i++) {
      let fuori
      for (const q of anelli) {
        C.quad(q[2], punto(i, fuori), punto(i + 1, fuori), punto(i + 1, q), punto(i, q), null, undefined, { liscio: 1 })
        fuori = q
      }
    }
    C.tondo([0, occhio, z - 0.17], [0, occhio, z - 0.153], 0.231, M.pannello, 32)
    vetroOculo(C, M, occhio, z)
    C.in(1, () => C.metti(new THREE.TorusGeometry(0.231, 0.009, 5, 32), M.ottone, 0, occhio, z - 0.134))
    C.scritta('Waldhütte', 3.1, -0.37, 2.88, z + 0.012, { colore: '#865236', stile: 'rilievo', alto: 0.24 })
    abeteWald(C, M, z)
  })
  yield
  // il braccio corto, col frontone verso la pista
  corpo(C, M, { x: -1.4, z: -2.2, giro: G, w: 12, d: 18.4, h: 2.85, pend: 0.42, fasce: [{ a: 2.85, m: M.miele, tronchi: T }, { m: M.mieleV }], ap: { f: [-4.3, -1.5, 1.5, 4.3].map((x) => fin({ x, fiori: 1 })).concat([-0.75, 0.75].map((x) => fin({ x, y: 3.55, w: 0.9, h: 0.95 }))), s: fila(6, 2.8, fin({})), d: [porta(-6.4, { m: M.vecchio }), fin({ x: -4 }), fin({ x: -1.4 })], r: fila(3, 3, fin({})) }, copri: { manto: M.scandoleGrigie, sporto: 1.3, sf: 1.7, sfr: 1.2, sp: 0.55, legno: M.vecchio, seme: 5 } })
  yield
  C.entro(-1.4, 0, -2.2, G, () => C.entro(0, 0, 9.2, 0, () => {
    balcone(C, M, { y: 3.42, w: 4.6, p: 0.95, m: M.miele, legno: M.vecchio, fiori: 0.6 })
    C.entro(0, 0, 0.98, 0, () => tabella(C, M, 'Waldhütte', 3.0, 0, 3.0, 0.08, { stile: 'incisa', fondo: '#c79a63', colore: '#3c1c0a', legno: M.chiaro, alto: 0.2 }))
    for (const l of [-1, 1]) lanterna(C, M, l * 2.9, 2.1, 0.13)
  }))
  yield
  camino(C, M, 4.5, -7.2, 4.6, 7, { lato: 1, m: M.pietra }); camino(C, M, -2.8, 1.4, 4.4, 6.6, { lato: 0.8 })
  yield
  // L'annesso in assi è a destra della testata e lascia libere le finestre.
  // La sua posizione laterale è stimata. Impronta, porta e neve seguono la stessa posa.
  testata(() => C.entro(5.6, 0, 3.3, -PI / 2, () => {
    corpo(C, M, { w: 4.6, d: 5.4, y: 0.2, h: 2.2, pend: 0, copri: null, fasce: [{ m: M.grigioV }], ap: { f: [porta(0, { m: M.grigio })], d: [] } })
    C.scatola(5, 0.16, 5.8, M.vecchio, 0, 2.48, 0)
    coltre(C, M, { a0: -2.5, a1: 2.5, b0: -2.9, b1: 2.9, base: () => 2.55, sp: 0.4, seme: 3 })
  }))
  yield
  terrazza(C, M, { x0: 5.6, x1: 23, z0: -1.6, z1: 9.2, m: M.vecchioP, recinto: { tipo: 'stanghe', m: M.miele, legno: M.vecchio }, accesso: { quota: .1, tubo: true }, varchi: [[7, 10]], lati: { f: 1, d: 0, s: 1 } })
  yield
  tavoli(C, M, [8, 11.2, 14.4, 17.6, 20.8].flatMap((x) => [[x, 0.9], [x, 3.6], [x, 6.3]]).filter(([x, z]) => !(x < 10 && z > 5)), { tipo: 'birra', gente: 0.32, seme: 3 })
  yield
  for (const x of [9.6, 16, 22]) ombrellone(C, M, x, 5, { m: M.giallo })
  yield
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
  yield
  C.entro(12.4, 0, -6.2, 0.1, () => C.entro(-9.6, 0, 4.95, 0, () => { lanterna(C, M, -0.85, 2.05, 0); menuMuro(C, M, 1.5, 1.3, 0.24, 'menu', 0.5) })); panca(C, M, 8.6, -1.05, 2.2, 0.57, 0.1, M.mieleP); panca(C, M, 13, -1.45, 2.2, 0.57, 0.1, M.mieleP); alberello(C, M, 6.3, -0.6); fungo(C, M, 12.8, 7.8); fungo(C, M, 19.2, 7.8); lavagna(C, M, 6.4, 8.4, 0.57, 0.3); slitta(C, M, 22.2, -0.6, 0.57, 0.4); steccato(C, M, [[23.4, 10.4], [31, 11.6], [34, 6]], 0.05)
  yield
  rastrelliera(C, M, 12, 10.6, 5, 3); sciPiantati(C, M, 16, 10.6, 9, 0.4, 7, 0.1); inPiedi(C, [[8.6, 11, 2.7, 0.1], [23.8, 9, 1.2, 0.1], [-5.5, 11.4, 2.8, 0.1]], 5); legnaia(C, M, -8.6, -4, 4, 1.4, G - PI / 2, 0.2)
  yield
  C.sentiero([[8.5, 10], [4, 12], [-3, 12.6]], 2); C.sentiero([[9, 11], [18, 11.6], [24.5, 8.6]], 1.8)
  return C.chiudi()
}

// ───────── Midls Kostn: la casetta scura col frontone largo e le lettere bianche; dietro, alto e bianco e miele, il Gasthof Blosegg
function* midls(M) {
  const C = new Cantiere(), fin = (o) => ({ y: 0.95, w: 0.8, h: 0.9, telaio: M.telaioLegno, cornice: M.vecchio, ...o }), alta = (o) => ({ y: 0.9, w: 1.0, h: 1.25, cornice: M.miele, telaio: M.telaioLegno, ...o }), [oro, oroV] = dorato(M, 0xf2ba74)
  yield
  corpo(C, M, { x: 0.6, z: 4.4, w: 10.2, d: 8.2, y: 0.8, h: 2.45, pend: 0.32, zoccolo: 0.2, fasce: [{ a: 2.4, m: M.scuro }, { m: M.scuroV, sp: 0.07 }], ap: { f: [fin({ x: -3.9 }), fin({ x: -2.4, croce: [1, 1] }), fin({ x: -0.5, w: 1.03, sopra: true }), porta(3, { m: M.scuro })], s: fila(2, 3, fin({})), d: fila(2, 3, fin({})) }, copri: { manto: M.scandoleScure, sporto: 0.95, sf: 1.7, sfr: 0.6, sp: 0.42, legno: M.scuro, seme: 8 } })
  yield
  C.entro(0.6, 0.23, 8.5, 0, () => {
    C.scritta('MIDLS KOSTN', 4.4, 0, 3.45, 0.12, { colore: '#f6f3ec', alto: 0.16, stile: 'rilievo', serif: true })
  })
  C.entro(0.6, 0, 8.5, 0, () => porticoMidls(C, M))
  yield
  terrazza(C, M, { x0: -6.4, x1: 7.4, z0: 8.5, z1: 13.6, y: 0.8, m: M.vecchioP, muro: M.pietra, recinto: null, accesso: { quota: 1.135 }, varchi: [[2, 5]] })
  yield
  tavoli(C, M, [[-4.6, 10], [-1.6, 10], [0.9, 12.4], [-4.4, 12.5], [-1.8, 12.5], [6, 11.2, PI / 2]], { tipo: 'birra', y: 0.8, gente: 0.36, seme: 4 }); for (const [x, z] of [[-3, 11.3], [3.3, 12.6]]) ombrellone(C, M, x, z, { y: 0.8, m: M.arancione })
  yield
  botte(C, M, 6.4, 9.2, 0.8, M.scuro); panca(C, M, -2, 8.85, 2.2, 0.8, 0, M.vecchioP); lavagna(C, M, 5.4, 12.9, 0.8, -0.3); fungo(C, M, -6, 9.4, 0.8); alberello(C, M, 5.2, 9, 0.8, 1.3); alberello(C, M, 1.8, 9, 0.8, 1.3); slitta(C, M, -5.6, 8.58, 0.8, 0, true); steccato(C, M, [[7.8, 13.8], [11.4, 11], [11.8, 4]], 0.1); sciPiantati(C, M, -6, 15, 9, 0.38, 23, 0.15); inPiedi(C, [[3.6, 15.4, 2.6, 0.15], [5.2, 15, -1.6, 0.15], [2.2, 9.6, 0.5, 0.8]], 7)
  yield
  // il fienile basso a sinistra, col tetto carico di neve
  corpo(C, M, { x: -7.4, z: 2.6, giro: PI / 2, w: 5, d: 4.4, y: 0.5, h: 2.1, pend: 0.36, fasce: [{ m: M.grigioV }], ap: { f: [], s: [fin({ x: 0, y: 1, w: 0.7, h: 0.6, croce: [2, 1] })], d: [porta(0.8, { m: M.vecchio, vetro: false })], r: [] }, copri: { manto: M.scandole, sporto: 0.7, sf: 0.7, sfr: 0.4, sp: 0.5, legno: M.scuro, seme: 12, saette: false, pluviali: false } })
  yield
  // Gasthof Blosegg
  const T = corpo(C, M, {
    x: 1, z: -9.6, w: 15.8, d: 18.4, h: 8.5, pend: 0.36, y: 0.4, zoccolo: 0.5, base: M.pietraChiara, fasce: { f: [{ a: 5.7, m: M.intonaco }, { m: oro, sp: 0.1 }], r: [{ a: 5.7, m: M.intonaco }, { m: oroV, sp: 0.1 }], d: [{ a: 5.7, m: M.intonaco }, { m: oro, sp: 0.1 }], s: [{ a: 5.7, m: M.intonaco }, { m: oro, sp: 0.1 }] },
    ap: { f: [-5.6, -2.9, 2.9, 5.6].map((x) => alta({ x })).concat(porta(0, { m: M.miele }), [-5.6, -2, 2, 5.6].map((x) => alta({ x, y: 3.6, h: 1.4 })), [-5, -1.8, 1.8, 5].map((x) => alta({ x, y: 6.4, h: 1.4 })), [-1.6, 1.6].map((x) => alta({ x, y: 9.1, w: 0.9, h: 1.0 }))), d: [0, 2.85, 5.6].flatMap((y) => fila(5, 3.4, alta({ y: y + 0.9 }))), s: [0, 2.85, 5.6].flatMap((y) => fila(5, 3.4, alta({ y: y + 0.9 }))), r: [0, 2.85, 5.6].flatMap((y) => fila(4, 3.4, alta({ y: y + 0.9 }))) },
    copri: { manto: M.scandoleScure, sporto: 1.6, sf: 2.2, sfr: 1.4, sp: 0.6, legno: oro, seme: 1 },
  }); void T
  yield
  davanti(C, 1, -9.6, 0, 18.4, () => { balcone(C, M, { y: 3.3, w: 13.6, p: 1.25, m: oro, legno: oro, fiori: 0.7, pali: 5.9, taglio: 'barocco' }); balcone(C, M, { y: 6.1, w: 13.6, p: 1.25, m: oro, legno: oro, fiori: 0.5, taglio: 'barocco' }); balcone(C, M, { y: 8.85, w: 5.4, p: 1.0, m: oro, legno: oro, taglio: 'barocco' }); C.scritta('BLOSEGG', 3.4, 0, 11.05, 0.14, { colore: '#4a2a12', alto: 0.17, serif: true, stile: 'rilievo' }) })
  yield
  C.entro(1, 0, -9.6, PI / 2, () => C.entro(0, 0, 7.9, 0, () => { for (const y of [3.3, 6.1]) balcone(C, M, { x: 3, y, w: 9, p: 1.15, m: oro, legno: oro, fiori: 0.6, taglio: 'barocco' }) }))
  yield
  camino(C, M, 4, -12, 9.5, 12.6); camino(C, M, -2.4, -7, 9.5, 12.6)
  yield
  C.sentiero([[-7.4, 9.4], [-11.4, 6], [-11.2, 0.6], [-7.4, -1.4], [1, -0.1]], 1.7)
  return C.chiudi()
}

// ───────── Wasserfaller Alm: sotto scandole scure, sopra legno chiaro; balcone intagliato, la testata tutta vetro coi puntoni, il pub rotondo a festoni
function* wasserfaller(M) {
  const C = new Cantiere(), fin = (o) => ({ y: 0.9, w: 1.0, h: 1.15, cornice: M.miele, telaio: M.telaioLegno, ...o }), [oro, oroV] = dorato(M), vecchie = M.T('scandole', 0xb09878), bruciato = M.T('legno', 0xb8956c)
  // Tre campate sulla stessa sala. I due montanti che portano le terzere restano fuori dai vani.
  const vetrata = [[-2.65, 1.7], [0, 3.2], [2.65, 1.7]].map(([x, w]) => ({
    x, w, y: 2.98, h: 1.68, tipo: 'vetrata', croce: [x ? 2 : 4, 1], cornice: M.miele, bordo: 0.08,
    telaio: M.telaioScuro, sala: [2, (x - w / 2 + 3.5) / 7, (x + w / 2 + 3.5) / 7, false],
  }))
  yield
  corpo(C, M, {
    x: -3, z: -1.2, giro: -0.06, w: 14.8, d: 18.6, h: 3.9, pend: 0.36, fasce: [{ a: 2.65, m: vecchie }, { m: oro, sp: 0.09 }],
    ap: { f: [porta(0, { doppia: true, w: 1.8, m: M.vecchio, cornice: M.miele }), ...[-5.6, -3.4, 3.4, 5.6].map((x) => fin({ x })), ...vetrata], s: [...fila(5, 3.3, fin({})), ...fila(4, 3.8, fin({ y: 2.95, h: 0.8 }))], d: [...fila(2, 2.6, fin({}), -5.6), porta(6.4, { m: M.vecchio })], r: [{ x: 0, y: 0.35, w: 11.5, h: 2.1, tipo: 'vetrata', croce: [8, 1], cornice: M.vecchio }, { x: 0, y: 2.85, w: 8, h: 1.6, tipo: 'vetrata', croce: [6, 1], cornice: M.vecchio }, { x: 0, y: 4.6, w: 3.2, h: 1.1, tipo: 'vetrata', croce: [2, 1], cornice: M.vecchio }] },
    copri: { manto: M.scandoleGrigie, sporto: 1.6, sf: 2.3, sfr: 1.9, sp: 0.6, legno: bruciato, sotto: oroV, seme: 9 },
    extra: () => { C.entro(0, 0, -9.3, PI, () => { for (const l of [-1, 1]) { C.tondo([l * 6, 0.5, 1.2], [l * 0.4, 5.9, 1.2], 0.13, M.vecchio, 8); C.tondo([l * 6.2, 0.4, 1.2], [l * 6.2, 4.4, 1.2], 0.15, M.vecchio, 8); C.tondo([l * 1.2, 0.5, 1.2], [l * 5.2, 3.9, 1.2], 0.1, M.vecchio, 8) } C.tondo([-6.6, 3.1, 1.2], [6.6, 3.1, 1.2], 0.13, M.vecchio, 8) }) },
  })
  yield
  C.entro(-3, 0, -1.2, -0.06, () => C.entro(0, 0, 9.3, 0, () => {
    // Il balcone occupa solo la parte centrale, fra le due croci di larice.
    balcone(C, M, { y: 3.35, w: 7.6, p: 1.35, m: M.rovere, legno: M.vecchio, taglio: 'rombi' })
    const legno = { ...oro, neve: 0 }, trave = (a, b, w, p, m = legno) => C.smussa(a, b, w, p, m, 0.012, [0, 0, 1])
    const interno = 3.7, esterno = 7.3, base = 3.32, alto = 5.44, basso = alto - 0.36 * (esterno - interno)
    trave([-interno, alto, 0.31], [interno, alto, 0.31], 0.22, 0.25)
    trave([0, alto + 0.1, 0.31], [0, 6.9, 0.31], 0.21, 0.22)
    for (const l of [-1, 1]) {
      const a = l * interno, b = l * esterno
      // Lastre fisse sagomate sotto le falde. La casella della sala è la stessa di apertura() in edile.js.
      const punti = [[a, base], [b, base], [b, basso], [a, alto]]
      if (l < 0) punti.reverse()
      C.quad(M.vetro, ...punti.map(([x, y]) => [x, y, 0.145]), punti.map(([x, y]) =>
        [0.004 + 0.492 * (x - Math.min(a, b)) / (esterno - interno), 0.377 + 0.121 * (y - base) / (alto - base)]))
      trave([a, base, 0.31], [b, base, 0.31], 0.2, 0.25, M.vecchio)
      trave([a, alto, 0.31], [b, basso, 0.31], 0.22, 0.25)
      for (const [x, y] of [[a, alto], [b, basso]]) trave([x, base - 0.1, 0.31], [x, y + 0.12, 0.31], 0.22, 0.28)
      // Le diagonali sono accoppiate sullo spessore. Il perno cade all'incrocio effettivo del trapezio.
      const y0 = base + 0.06, y1 = alto - 0.06, y2 = basso - 0.06
      trave([a, y0, 0.255], [b, y2, 0.255], 0.18, 0.11)
      trave([a, y1, 0.365], [b, y0, 0.365], 0.18, 0.11)
      C.in(1, () => {
        const t = (y1 - y0) / (y1 + y2 - 2 * y0), x = a + t * (b - a), y = y0 + t * (y2 - y0)
        C.tondo([x, y, 0.418], [x, y, 0.43], 0.045, M.ferroA, 10)
        C.tondo([x, y, 0.43], [x, y, 0.45], 0.026, M.zinco, 6)
        // I due faretti scuri sopra la vetrata, rivolti verso il balcone.
        C.scatola(0.14, 0.06, 0.15, M.ferroA, l * 1.86, alto, 0.49)
        C.scatola(0.57, 0.1, 0.16, M.ferroA, l * 1.86, alto, 0.61)
        C.scatola(0.49, 0.015, 0.11, M.luce, l * 1.86, alto - 0.054, 0.61)
      })
    }
    tettoia(C, M, { x: 0, w: 3.4, p: 2.0, y: 2.95, pend: 0.2, pali: 2, legno: M.vecchio, manto: M.scandole, neve: 0.3 })
    tavolaWasser(C, M)
    lanterna(C, M, -1.4, 2.0, 0.05); lanterna(C, M, 1.4, 2.0, 0.05); menuMuro(C, M, 2.1, 1.25, 0.05, 'menu2', 0.55); alberello(C, M, -1.75, 0.55, 0.57, 1.5); alberello(C, M, 1.75, 1.4, 0.57, 1.5); festone(C, M, [-1.6, 2.35, 1.95], [1.6, 2.35, 1.95])
  }))
  yield
  // l'ala verso valle
  traverso(C, M, { x: 7.6, z: -2, giro: -0.06, w: 8.2, d: 12.4, h: 3.0, pend: 0.36, fasce: [{ a: 2.0, m: vecchie }, { m: bruciato, sp: 0.08 }], ap: { f: [fin({ x: -1.4 }), fin({ x: 1.8 })], d: [...fila(3, 3.2, fin({})), fin({ x: 0, y: 3.4, w: 1.6, h: 1.1 })], r: fila(2, 3, fin({})) }, muto: 's', copri: { manto: M.scandoleGrigie, sporto: 1.3, sf: 1.5, sfr: 0, sp: 0.55, legno: bruciato, seme: 4 } })
  yield
  camino(C, M, 3.4, -4.4, 4.6, 7.4, { lato: 1.0, m: M.T('pietra', 0xc9886a) }); camino(C, M, -6, 2, 4.6, 6.6, { tipo: 'canna' })
  yield
  // il pub rotondo
  C.entro(-10.5, 0, 18.8, 0, () => {
    const n = 12, r = 5.6, L = 2 * r * Math.tan(PI / n), H = 3.0; C.impronta(0, 0, r * 1.85, r * 1.85)
    for (let k = 0; k < n; k++) C.entro(0, 0, 0, k / n * 2 * PI, () => C.entro(0, 0, r, 0, () => {
      faccia(C, M, { w: L, y0: 0.2, cima: [[-L / 2, H], [0, H + 0.75], [L / 2, H]], fasce: [{ m: M.T('scandole', 0xd6a874) }], ap: [k === 3 ? { x: 0, y: 0.4, w: 1.15, h: 2.1, tipo: 'porta', m: M.scuro, cornice: M.miele } : { x: 0, y: 1.3, w: 2.1, h: 1.3, tipo: 'vetrata', croce: [k % 2 ? 2 : 1, 1], cornice: oro, telaio: M.telaioScuro, luce: k % 3 === 1 }] })
      C.quad(M.pietra, [-L / 2, -2.4, 0.08], [L / 2, -2.4, 0.08], [L / 2, 0.45, 0.08], [-L / 2, 0.45, 0.08]); C.asta([-L / 2, 0.2, 0.04], [-L / 2, H, 0.04], 0.2, 0.2, oro)
      if (k !== 3) C.entro(0, 0, 0.1, 0, () => { C.quad(M.scuroV, [-L / 2, 0.1, 0], [L / 2, 0.1, 0], [L / 2, 1.12, 0], [-L / 2, 1.12, 0]); C.asta([-L / 2, 1.14, 0.03], [L / 2, 1.14, 0.03], 0.16, 0.08, M.scuro) }) // la fascia scura al piede, come un parapetto
      C.asta([0, H + 0.62, -0.1], [0, H + 0.62, 0.8], 0.13, 0.16, M.scuro)
    }))
    // il tetto a festoni: la gronda sale a punta sopra ogni finestra e si spegne verso il colmo
    const S = n * 6, giri = [6.75, 6.72, 6.5, 6.1, 5.4, 4.5, 3.5, 2.5, 1.6, 0.8], punta = (k) => 1 - Math.abs(((k / 6) % 1) * 2 - 1), gronda = (k) => H - 0.12 + 0.95 * punta(k + 3), y = (r, k) => { const t = Math.min(1, r / 6.6), cupola = H + 0.45 + 2.3 * Math.sqrt(Math.max(0, 1 - (t * 0.97) ** 2)); return cupola + (gronda(k) - (H + 0.45 + 2.3 * 0.243)) * t ** 5 }
    const crosta = (m, su, col) => { const p = [], I = []; giri.forEach((r, i) => { for (let k = 0; k <= S; k++) { const a = k / S * 2 * PI, q = su ? [0.02, 0.2, 0.34, 0.42, 0.46, 0.46, 0.46, 0.46, 0.46, 0.46][i] : 0; p.push(Math.sin(a) * r, y(r, k) + q, Math.cos(a) * r) } }); for (let i = 0; i + 1 < giri.length; i++) for (let k = 0; k < S; k++) { const a = i * (S + 1) + k, b = a + S + 1; col > 0 ? I.push(a, a + 1, b + 1, a, b + 1, b) : I.push(a, b + 1, a + 1, a, b, b + 1) } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(I); g.computeVertexNormals(); C.metti(g, m) }
    crosta(M.neve, true, 1); crosta(M.vecchioV, false, -1)
    for (let k = 0; k < S; k++) { const P = (j) => { const a = j / S * 2 * PI; return [Math.sin(a) * 6.72, y(6.72, j) + 0.02, Math.cos(a) * 6.72] }; C.asta(P(k), P(k + 1), 0.06, 0.2, M.scuro) }
    // in cima la cappa del camino a forma di cappello, con la freccia che segna il vento
    C.tondo([0, H + 2.2, 0], [0, H + 3.3, 0], 1.5, M.scandoleGrigie, 12, 0.62); C.tondo([0, H + 3.2, 0], [0, H + 3.75, 0], 0.5, M.ferroA, 14); C.tondo([0, H + 3.75, 0], [0, H + 3.8, 0], 0.98, M.ferro, 18); C.tondo([0, H + 3.8, 0], [0, H + 4.3, 0], 0.56, M.ferro, 16, 0.5); C.tondo([0, H + 3.82, 0], [0, H + 3.92, 0], 0.575, M.rossiccio, 16)
    C.metti(new THREE.SphereGeometry(0.5, 14, 5, 0, 7, 0, 1.4).scale(1, 0.34, 1), M.neve, 0, H + 4.28, 0)
    C.tondo([0, H + 4.3, 0], [0, H + 4.95, 0], 0.025, M.ferroA, 6); C.asta([-0.95, H + 4.75, 0.2], [0.85, H + 4.75, -0.18], 0.035, 0.035, M.ferroA); C.quad(M.ferroA, [0.8, H + 4.62, -0.17], [1.15, H + 4.75, -0.245], [0.8, H + 4.88, -0.17], [0.8, H + 4.75, -0.17]); C.quad(M.ferroA, [0.8, H + 4.88, -0.172], [1.15, H + 4.75, -0.247], [0.8, H + 4.62, -0.172], [0.8, H + 4.75, -0.172])
  })
  yield
  terrazza(C, M, { x0: -4.2, x1: 12, z0: 8.4, z1: 16.6, m: M.vecchioP, recinto: { tipo: 'stanghe', m: M.vecchio, legno: M.vecchio }, accesso: { quota: .36 }, varchi: [[1.6, 4.6]] })
  yield
  C.scatola(5.6, 0.12, 2, M.vecchioP, -6.8, 0.51, 9.6)
  yield
  tavoli(C, M, [[-2.4, 12.6], [0.4, 12.6], [5.4, 12.6], [8.4, 12.6], [11, 12.4, PI / 2], [-2.4, 15.3], [6, 15.3], [9, 15.3], [6.4, 10], [9.6, 10]], { gente: 0.34, seme: 6 }); for (const [x, z] of [[-1, 14], [7, 14], [10, 14], [7.9, 11.2]]) ombrellone(C, M, x, z)
  yield
  // la casetta con lo scivolo
  C.entro(15.6, 0, 12, -0.4, () => { for (const a of [-0.8, 0.8]) for (const b of [-0.8, 0.8]) C.scatola(0.12, 2.6, 0.12, M.vecchio, a, 1.3, b); C.scatola(1.8, 0.1, 1.8, M.vecchio, 0, 1.3, 0); parapetto(C, M, [[-0.8, 0.8], [-0.8, -0.8], [0.8, -0.8]], 1.35, { tipo: 'doghe', m: M.miele, alto: 0.7 }); tetto(C, M, { w: 1.7, d: 1.7, y: 2.6, pend: 0.8, sporto: 0.25, sf: 0.25, manto: M.scandole, sp: 0.22, gronda: false, saette: false, travetti: 0, ghiaccio: 0 }); C.quad(M.giallo, [-0.35, 0.15, 3.4], [0.35, 0.15, 3.4], [0.35, 1.35, 0.9], [-0.35, 1.35, 0.9]); for (const l of [-0.38, 0.38]) C.asta([l, 1.45, 0.9], [l, 0.25, 3.4], 0.05, 0.22, M.giallo) })
  yield
  panca(C, M, 7, 5, 2.4, 0.57, -0.06, M.vecchioP); fungo(C, M, 4, 14); botte(C, M, 11.3, 9.2); lavagna(C, M, 0.9, 15.9, 0.57, 0.2); slitta(C, M, 9.6, 4.9, 0.203, -0.06, true, [-0.015, -0.008]); steccato(C, M, [[13.6, 17], [18.4, 16.4], [20.4, 9]], 0.05); rastrelliera(C, M, 8.5, 17.9, 5, 8); sciPiantati(C, M, -2.6, 17.7, 8, 0.4, 9, 0.1); inPiedi(C, [[3, 18.2, 2.8, 0.1], [4.4, 18.6, -2.2, 0.1], [-4.4, 21, -1.4, 0.1]], 6); bandiera(C, M, 12.6, 17.4, 7.5)
  yield
  C.sentiero([[3, 17.4], [0, 21], [-4.6, 19.8]], 1.9)
  return C.chiudi()
}

// ───────── Edelweisshütte: il rifugio nuovo infilato nel pendio, muri di massi, padiglione di vetro scuro col tetto-terrazza e i puntoni d'acciaio
function* edelweiss(M) {
  const C = new Cantiere(), roccia = M.pietraScura, H = 3.5
  yield
  C.entro(-2, 0, 3.5, PI - 0.3, () => { // qui +z guarda a ovest, verso la valle, come l'edificio vero
    // il padiglione
    corpo(C, M, { x: 0, z: 0, w: 25, d: 8.6, h: H, pend: 0, copri: null, base: { ...M.cemento, neve: 0 }, zoccolo: 0, giu: 4, fasce: [{ m: M.cemento }], ap: { f: [[-8.1, 5, true], [0, 4, false], [8.1, 2, true]].map(([x, k, viva]) => ({ x, y: 0.12, w: 7.7, h: 2.95, tipo: 'vetrata', croce: [5, 1], telaio: M.telaioScuro, p: 0.35, fine: 0.06, sala: [k, 0, 1, viva] })), d: [{ x: 0, y: 0.12, w: 7.6, h: 2.95, tipo: 'vetrata', croce: [4, 1], telaio: M.telaioScuro, luce: true }] } })
    C.scatola(26.6, 0.5, 10.6, M.cemento, 0, H + 0.78, 0.5); C.quad(M.vecchioP, [-13.3, H + 1.04, 5.8], [13.3, H + 1.04, 5.8], [13.3, H + 1.04, -4.8], [-13.3, H + 1.04, -4.8])
    // dietro l'edificio sta dentro il monte: il prato arriva al bordo del tetto (il terreno lo alza `dietro` in paese.js)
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
    C.entro(-16.6, 0, 4.1, 0, () => { C.asta([-3.4, 4.05, 0.2], [3.4, 4.05, 0.2], 0.5, 0.62, M.vecchio); insegnaEdelweiss(C, M); for (const l of [-2.6, 2.6]) C.scatola(0.5, 3.2, 0.5, M.antracite, l, 2.1, 0.25) })
    C.entro(-16.6, 0, 4.1, 0, () => portaleBelvedere(C, M))
    bordoBelvedere(C, M)
    camino(C, M, -11.4, -1.6, 4, 6.4, { lato: 1.2, m: M.antracite })
    const massi = (x0, x1, z, h, seme) => { for (let x = x0, k = 0; x < x1; k++) for (let y = -0.6, j = 0; y < h; j++) { const s = 0.62 + 0.5 * caso(k * 7 + j * 3 + seme); if (j === 0) x += s * 0.8; const g = new THREE.IcosahedronGeometry(s, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const f = 0.84 + 0.3 * caso(Math.round(p.getX(i) * 9) + Math.round(p.getY(i) * 7) * 3 + Math.round(p.getZ(i) * 5) * 5 + k); p.setXYZ(i, p.getX(i) * f * 1.15, p.getY(i) * f * 0.8, p.getZ(i) * f * 0.8) } g.computeVertexNormals(); C.metti(g, M.T('pietra', [0xb8b2a8, 0x9b9790, 0xc6bfb2][(k + j) % 3]), x + (j % 2) * 0.4, y + s * 0.6, z - y * 0.22, 0, caso(k + j) * 0.6); y += s * 1.12 } }
    massi(-26, -20.6, 4.2, 3.8, 1); C.impronta(-23.4, 1.6, 5.6, 5)
    // il tetto coperto di terra e neve che raccorda al monte
    C.entro(-17.5, 0, -3, 0, () => coltre(C, M, { a0: -9.5, a1: 5.2, b0: -5, b1: 6.6, base: (a, z) => 4.35 - 0.25 * Math.max(0, z - 2) * 0 + 0.06 * Math.sin(a), sp: 0.6, seme: 6 })); C.scatola(14.4, 4.3, 5.6, M.pietraScura, -19.6, 2.1, -5)
    C.sentiero([[-16.6, 5.4], [-16, 9], [-12, 12], [-3, 11]], 2.2); inPiedi(C, [[-14.4, 7, 2.6, 0.1], [-18.4, 7.6, 0.8, 0.1]], 9); rastrelliera(C, M, -8, 7.4, 5, 6); lavagna(C, M, -13.9, 5.4, 0.1, 0.4); for (const x of [-14.2, -19]) { C.scatola(0.7, 0.75, 0.7, M.antracite, x, 0.45, 4.75); rami(C, M, x - 0.45, x + 0.45, 0.9, 4.75) } bandiera(C, M, -11.6, 8.4, 8)
  })
  return C.chiudi()
}

// ───────── Panorama-Hütte: il chiosco di assi gialle col portichetto di lato, le imposte verdi e il cartello del passo
function* panorama(M) {
  const C = new Cantiere(), lam = M.T('metallo', 0xb4bfc6, { neve: 0.5 }), a = M.T('legno', 0xe6bc72, { vert: true }), ao = M.T('legno', 0xe0b46c), fin = (o) => ({ y: 0.95, w: 0.95, h: 1.05, telaio: M.bianco, cornice: ao, ante: M.verdone, croce: [2, 2], ...o })
  yield
  C.entro(0.4, 0.13, -1.6, -0.33, () => { // tutto alla quota dell'asfalto del piazzale
    corpo(C, M, { x: 1.3, w: 5.9, d: 9.6, h: 2.6, pend: 0, copri: null, zoccolo: 0.15, fasce: [{ m: a }], ap: { f: finestrePanorama(fin), s: [porta(1.8, { m: ao }), fin({ x: -1.4 })], d: fila(2, 3.6, fin({})), r: [fin({ x: 0 })] } })
    for (const f of [0, PI]) C.entro(0, 0, 0, f, () => C.entro(0, 0, 4.8, 0, () => faccia(C, M, { w: 8.6, y0: 3.1, cima: [[-4.3, 3.17], [0, 4.55], [4.3, 3.17]], fasce: [{ m: a, sp: 0.05 }] })))
    tetto(C, M, { w: 8.6, d: 9.6, y: 3.17, pend: 0.32, sporto: 0.7, sf: 1.5, sfr: 0.7, manto: lam, legno: ao, sp: 0.26, neve: 0.45, seme: 3, saette: false })
    for (const l of [-1, 1]) for (let z = -5.3; z < 6.25; z += 0.55) C.asta([l * 0.04, 4.71, z], [l * 4.98, 3.13, z], 0.05, 0.05, lam) // le coste della lamiera
    C.entro(0, 0, 4.8, 0, () => frontePanorama(C, M, ao))
    // il portico: pali, tavole con la carta e il listino
    for (const z of [-4.7, -1.6, 1.6, 4.7]) C.scatola(0.16, 3, 0.16, ao, -4.2, 1.6, z); C.asta([-4.2, 3.05, -4.8], [-4.2, 3.05, 4.8], 0.16, 0.18, ao); C.scatola(2.8, 0.2, 9.6, M.vecchioP, -3, 0.45, 0); C.entro(0, 0, 4.8, 0, () => panca(C, M, -3, 0.4, 1.8, 0.12, 0, M.mieleP)); slitta(C, M, 3.7, 5.2, 0.1303, 0, true); lavagna(C, M, 3.6, 6.4, 0.05, 0.4); C.impronta(-3, 0, 2.6, 9.6)
    C.entro(-1.68, 0, -3.25, -PI / 2, () => { bacheca(C, M, ao) })
    C.tondo([4.9, 0.3, -3], [4.9, 1.9, -3], 0.62, M.azzurro, 16); C.metti(new THREE.SphereGeometry(0.62, 14, 6, 0, 7, 0, 1.5).scale(1, 0.4, 1), M.neve, 4.9, 1.88, -3)
    tavoli(C, M, [[-1.8, 7.4], [1.6, 7.4], [4.6, 7.2, 0.1]], { tipo: 'birra', y: 0.12, gente: 0.45, seme: 9 })
    C.in(2, () => { for (const s of [-0.3, 0, 0.3]) C.tondo([-1.4, 0.85, 10 + s], [1.4, 0.85, 10 + s], 0.16, M.vecchio, 8); for (const l of [-1, 1]) C.tondo([l, 0.1, 10], [l, 0.75, 10], 0.24, M.vecchio, 9); cuscino(C, M, 2.8, 0.13, 0.9, 0, 0.98, 10) })
    C.sentiero([[1.2, 5.6], [0.4, 9], [-2, 12]], 2.4); C.sentiero([[-3, 5.4], [-2.4, 9]], 1.5); C.sentiero([[3.7, 4.9], [3.7, 7]], 1.3)
  })
  yield
  // il cartello marrone del passo su due pali a strisce
  C.entro(-7.6, 0.13, 6.2, 0.4, () => segnaleGiovo(C, M))
  yield
  C.entro(-7.2, 0.13, 1.4, 1.2, () => sciPiantati(C, M, 0, 0, 6, 0.4, 4, 0.1)); inPiedi(C, [[4.4, 9, 2.4, 0.13], [-3.4, 9.2, 1.4, 0.13]], 8); bandiera(C, M, 5.6, 5.6, 6.5)
  return C.chiudi()
}

// ───────── Jaufenalm: pietrame ocra e grigio sotto, assi slavate sopra coi pali scuri, il balcone di assi a fessura coi fiori, camini col cappello di lamiera
function* jaufenalm(M) {
  // Dal satellite: frontone di 9,2 m verso la terrazza, che gli corre davanti dritta; a mezzogiorno il fienile basso, sotto la terrazza un ripiano col muretto. Tramontana stimata.
  const C = new Cantiere(), arancio = M.T('legno', 0xb4642c), slavato = M.T('legno', 0xd0c0a8), slavatoV = M.T('legno', 0xd0c0a8, { vert: true }), grigio = M.T('legno', 0x94887a), fin = (o) => ({ y: 0.85, w: 1.05, h: 1.1, cornice: arancio, telaio: M.telaioLegno, spalla: M.pietra, ...o }), alta = (o) => fin({ y: 3.6, w: 0.95, h: 1.05, cornice: grigio, spalla: M.vecchio, ...o }), W = 9.2, D = 10.6
  const angoli = (L, y1) => { for (const x of [-L / 2 + 0.1, L / 2 - 0.1]) C.lista([x, 3.17, 0.14], [x, y1, 0.14], 0.24, 0.1, M.scuro) }
  yield
  corpo(C, M, {
    w: W, d: D, h: 5.2, pend: 0.36, zoccolo: 0.02, fasce: [{ a: 2.6, m: M.pietra }, { a: 5.2, m: slavato, sp: 0.1 }, { m: slavatoV, sp: 0.14 }],
    ap: { f: [fin({ x: -3.45, telaio: M.T('tinta', 0xb8602a), w: 1.2 }), fin({ x: -1.15, ante: arancio }), { ...porta(1.6, { m: arancio, w: 1.25, h: 2.2, corona: true }), arco: 0.5 }, fin({ x: 3.55, w: 0.95 }), alta({ x: -3.3 }), { x: -1.1, y: 2.95, w: 1.0, h: 2.0, cornice: grigio, telaio: M.telaioLegno, davanzale: false }, alta({ x: 1.2 }), alta({ x: 3.4 })], s: [...fila(3, 3.1, fin({ w: 0.8, h: 0.8, y: 1.1, ante: grigio })), ...fila(3, 3.1, alta({ w: 0.8, h: 0.9, ante: grigio }))], d: fila(3, 3.1, alta({ y: 3.75, w: 0.8, h: 0.9, ante: grigio })), r: [...fila(3, 2.7, fin({ w: 0.8, h: 0.8, y: 1.1, ante: grigio })), ...fila(3, 2.7, alta({ w: 0.8, h: 0.9, ante: grigio, fiori: 1 }))] },
    copri: { manto: M.scandoleNere, sporto: 1.05, sf: 1.7, sfr: 0.9, sp: 0.5, legno: grigio, seme: 4 },
  })
  yield
  C.entro(0, 0, 0, 0, () => {
    C.entro(0, 0, D / 2, 0, () => {
      angoli(W, 5.77); balcone(C, M, { y: 3.3, w: 8.9, p: 1.35, m: slavato, legno: grigio, fiori: 1, taglio: 'fessure' }); C.scritta('Jaufenalm', 3.2, 0, 6.12, 0.18, { colore: '#3a2417', serif: true, alto: 0.17, stile: 'rilievo' })
      for (const x of [-4.3, -2.35, 2.85, 4.3]) C.asta([x, 2.3, 0.02], [x, 3.12, 1.0], 0.13, 0.14, grigio)
      for (let k = 0; k < 9; k++) { const a = PI * (k + 0.5) / 9, c = Math.cos(a), q = Math.sin(a); C.entro(1.6 + c * 0.77, 2.45 + q * 0.42, 0.03, 0, () => C.asta([c * -0.16, q * -0.16, 0], [c * 0.16, q * 0.16, 0], 0.22, 0.12, M.conci, [0, 0, 1])) } // l'arco di conci sopra la porta
      menuMuro(C, M, 2.68, 1.3, 0.02, 'menu', 0.6); lanterna(C, M, 0.45, 2.0, 0.02); panca(C, M, -1.9, 0.42, 2.4, 0.57, 0, M.grigioP); alberello(C, M, 3.0, 0.7, 0.57, 1.1); slitta(C, M, 4.2, 0.12, 0.57, 0, true)
    })
    for (const x of [-PI / 2, PI]) C.entro(0, 0, 0, x, () => C.entro(0, 0, x === PI ? D / 2 : W / 2, 0, () => { const L = x === PI ? W : D; angoli(L, 5.77); C.lista([0, 3.17, 0.14], [0, 5.77, 0.14], 0.22, 0.1, M.scuro) }))
    for (const [x, z, y] of [[-1.25, 0.8, 8.35], [-1.35, -3.1, 8.2]]) { C.scatola(0.75, y - 6, 0.75, M.intonaco, x, (y + 6) / 2, z); C.scatola(0.85, 0.09, 0.85, M.cemento, x, y + 0.03, z); for (const l of [-0.34, 0.34]) C.scatola(0.05, 0.3, 0.7, M.ferro, x + l, y + 0.2, z); C.in(0, () => { for (let k = 0; k < 4; k++) { const a = k / 4 * PI, b = (k + 1) / 4 * PI, P = (w, q) => [x - Math.cos(w) * 0.42, y + 0.32 + Math.sin(w) * 0.2, z + q]; C.quad(M.lamiera, P(a, 0.44), P(b, 0.44), P(b, -0.44), P(a, -0.44)) } }); cuscino(C, M, 0.6, 0.12, 0.8, x, y + 0.5, z) }
    C.fuma(-1.25, 8.75, 0.8); camino(C, M, 3.1, -1.7, 5.8, 7.6, { tipo: 'canna', fuma: false })
    // il fienile basso di assi grigie sotto la gronda di mezzogiorno, con la falda che continua a scendere
    corpo(C, M, { x: W / 2 + 2.5, z: 0.1, giro: PI / 2, w: 7.4, d: 5, h: 2.05, pend: 0, mono: 1.35, fasce: [{ a: 0.7, m: M.pietra }, { m: M.grigioV }], ap: { f: [fin({ x: -2.3, w: 0.85, h: 0.8, cornice: grigio }), porta(0.6, { m: M.vecchio, vetro: false, doppia: true, w: 1.8 })], s: [porta(0.2, { m: M.scuro, vetro: false })], d: [fin({ x: 0, w: 0.8, h: 0.8, cornice: grigio })] }, muto: 'r', copri: { manto: M.scandoleNere, sporto: 0.4, sf: 0.6, neve: 0.42, legno: grigio } })
  })
  yield
  const stanghe = { tipo: 'stanghe', m: M.T('legno', 0xd8c8a8), legno: grigio }
  terrazza(C, M, { x0: -5.6, x1: 5.7, z0: D / 2, z1: 11.4, piano: 'lastre', recinto: stanghe, accesso: { quota: .281 }, varchi: [[-1.5, 1.5]] })
  yield
  // sotto la terrazza il ripiano battuto: il muretto di sasso dalla parte della valle, due tavoli e le stanghe
  C.entro(5.75, 0, 11.7, 0, () => parapetto(C, M, [[0, 0], [0, 5.4]], 0.18, { tipo: 'sasso', m: M.pietra, alto: 0.95 }))
  steccato(C, M, [[-5.6, 16.8], [-6.2, 12.2]], 0.3)
  C.entro(0, 0, 0, 0, () => tavoli(C, M, [[3.6, 14.2, PI / 2], [-3.7, 14.6, PI / 2]], { tipo: 'birra', y: 0.31, gente: 0.4, seme: 8 }))
  yield
  tavoli(C, M, [[-3.9, 7.5], [-3.9, 9.9], [3.7, 7.5], [3.7, 9.9]], { m: M.grigioP, gente: 0.38, seme: 3 })
  yield
  for (const [x, z] of [[-3.9, 8.7], [3.7, 8.7]]) ombrellone(C, M, x, z, { m: M.telaCrema, h: 3.1 })
  yield
  legnaia(C, M, -W / 2 - 0.12, -2.4, 3.4, 1.4, -PI / 2, 0.1); C.entro(-W / 2 - 2.4, 0, 3.2, 0.25, () => rastrelliera(C, M, 0, 0, 3, 4)); sciPiantati(C, M, -5.2, 12.1, 8, 0.4, 5, 0.28); inPiedi(C, [[1.1, 13.4, 2.6, 0.3], [2.1, 13.7, -2, 0.3]], 5); lavagna(C, M, 1.9, 10.7); fungo(C, M, 0.2, 7.3); bandiera(C, M, 8.2, 8.6, 7); botte(C, M, 5.05, 6)
  C.sentiero([[0, 12.2], [0.2, 15], [0, 21]], 2.4); C.sentiero([[W / 2 + 5.2, 0], [W / 2 + 8, 2]], 2)
  return C.chiudi()
}

// ───────── Enzianhütte: falda verso la strada e genziana fra le finestre, balconi verso valle.
function* enzian(M) {
  // Dal satellite e dalle foto: casa lunga e stretta col colmo verso la statale, la facciata con la porta e le lettere guarda a
  // ponente, il frontone di legno scuro guarda la strada. Il lato a levante non si vede in nessuna foto: è stimato.
  const C = new Cantiere(), [, assi] = dorato(M, 0xe0b48c, 1.75), larice = M.T('legno', 0xc08a52), grigio = M.T('legno', 0xc1a06b, { vert: true })
  const fin = (o) => ({ y: 0.95, w: 1.0, h: 1.2, telaio: M.telaioLegno, cornice: M.perla, ...o }), su = (o) => fin({ y: 3.7, ...o }), nera = (o) => ({ y: 2.98, w: 1.05, h: 1.98, tipo: 'finestra', telaio: M.telaioLegno, cornice: M.scuro, ante: M.scuro, davanzale: false, ...o })
  const calce = [{ m: M.intonaco }], W = 8.6, D = 12.9, giro = 0.288, casa = (fai) => C.entro(-4.46, 0, -3.01, giro, fai), ponente = (fai) => casa(() => C.entro(-W / 2, 0, 0, -PI / 2, fai))
  yield
  casa(() => corpo(C, M, {
    w: W, d: D, h: 5.5, pend: 0.52, base: M.pietra, zoccolo: 0.3, giu: 3,
    fasce: { f: [{ a: 5.02, m: M.intonaco }, { m: M.scuroV, sp: 0.16 }], d: calce, s: calce, r: calce },
    ap: {
      s: [porta(1.55, { m: M.vecchio, cornice: M.vecchio, w: 1.15 }), nera({ x: -1.75 }), su({ x: 0.45, y: 3.85, w: 0.66, h: 1.15 }), su({ x: 2.0, y: 3.85, w: 0.66, h: 1.15 }), nera({ x: 3.75 }), nera({ x: 5.45 }),
        fin({ x: 3.6, ante: larice, fiori: 1, w: 0.95 }), fin({ x: 5.45, ante: larice, fiori: 1, w: 0.95 })],
      f: [...fila(3, 2.7, fin({ ante: larice })), ...[-2.1, 0, 2.1].map((x) => su({ x, w: 0.9, h: 1.05 })), ...[-1.15, 1.15].map((x) => fin({ x, y: 5.4, w: 0.72, h: 0.82, cornice: M.perla }))],
      d: [...fila(4, 2.9, fin({})), ...fila(4, 2.9, su({}))],
      r: [...fila(3, 2.6, fin({ w: 0.9 })), ...fila(3, 2.6, su({ w: 0.9 })), ...[-0.95, 0.95].map((x) => fin({ x, y: 5.75, w: 0.62, h: 0.72 }))],
    },
    copri: { manto: M.scandoleArdesia, sporto: 1.05, sf: 1.15, sfr: 1.15, sp: 0.4, legno: M.scuro, seme: 7, neve: 0.95, saette: false },
    extra: (T) => { // i pannelli sulla falda a ponente, vicino al colmo
      const q = (x) => T.q(x) + 0.5
      for (let i = 0; i < 4; i++) { const z = -3.6 + i * 1.08, e = z + 1.02; C.quad(M.pannello, [-2.9, q(2.9), z], [-2.9, q(2.9), e], [-1.2, q(1.2), e], [-1.2, q(1.2), z]); for (const v of [z, e]) C.asta([-2.92, q(2.92) - 0.02, v], [-1.18, q(1.18) - 0.02, v], 0.035, 0.05, M.zinco); for (const u of [2.92, 1.18]) C.asta([-u, q(u) - 0.02, z], [-u, q(u) - 0.02, e], 0.035, 0.05, M.zinco) }
      camino(C, M, -0.75, 3.3, 7.2, 9.35, { lato: 0.55 })
    },
  }))
  yield
  // l'annesso di assi di larice, col suo tetto di tegole e la gronda
  ponente(() => {
    corpo(C, M, {
      x: -3.45, z: 1.45, w: 6.2, d: 2.9, h: 2.02, mono: 0.62, base: M.pietra, zoccolo: 0.06, giu: 1.6, fasce: [{ m: assi, sp: 0.03 }], muto: 'r', quota: 0,
      ap: { f: [{ x: 2.35, y: 1.05, w: 0.46, h: 0.42, telaio: M.vecchio, cornice: M.vecchio, davanzale: true }], d: [], s: [porta(0.2, { m: M.vecchio, cornice: M.vecchio, w: 0.95 })] },
      copri: { manto: M.scandoleArdesia, sporto: 0.42, sf: 0.55, legno: M.scuro, neve: 0.26, seme: 4 },
    })
    const x0 = -6.95, x1 = 0.05, y = 2.42, z = 3.52
    for (const x of [-6.55, -0.35]) C.smussa([x, 0.5, 2.9], [x, 2.6, 2.9], 0.12, 0.12, assi, 0.012)
    C.in(1, () => { C.tondo([x0, y, z], [x1, y, z], 0.062, M.lamiera, 10); C.tondo([x0 + 0.12, y - 0.04, z], [x0 + 0.34, y - 0.34, 2.98], 0.038, M.lamiera, 8); C.tondo([x0 + 0.34, y - 0.32, 2.98], [x0 + 0.34, 0.1, 2.98], 0.038, M.lamiera, 8); for (const h of [0.6, 1.7]) C.scatola(0.12, 0.035, 0.12, M.zinco, x0 + 0.34, h, 2.97) })
  })
  yield
  ponente(() => {
    for (const [x, w] of [[-3.15, 4.3], [4.5, 3.95]]) balcone(C, M, { x, y: 3.42, w, p: 1.15, m: grigio, legno: M.grigio, fiori: 0.85, taglio: 'fessure' })
    genziana(C, M, 1.3, 3.98, 0.5)
    C.scritta('ENZIANHÜTTE', 1.95, 1.36, 3.24, 0.026, { colore: '#211e1d', alto: 0.24, sotto: '2.000 M' })
    lanterna(C, M, 2.38, 2.35, 0.02); menuMuro(C, M, 0.56, 1.35, 0.02, 'menu', 0.4)
    C.scatola(0.5, 0.36, 0.42, M.vecchio, 0.62, 0.76, 0.32); rami(C, M, 0.34, 0.9, 1.0, 0.32)
    panca(C, M, -2.5, 3.3, 2.3, 0.1, 0, M.legno);
    fioriera(C, M, 1.05, 4.3, -PI / 2, 1.1)
  })
  yield
  yield* bastioneEnzian(C, M)
  casa(() => slitta(C, M, 1.35, D / 2 + 0.3, 0.57, 0, true))
  yield
  // i tavoli seguono la casa: due fila contro la facciata, gli altri a ventaglio verso il ciglio
  const g = giro - PI / 2
  tavoli(C, M, [[-9.35, 2.3, g], [-8.7, 4.75, g], [-12.9, 2.4, g], [-12.1, 5.5, g], [-16.2, 3.3, g + 0.1], [-15.2, 6.6, g + 0.35]], { gente: 0.33, seme: 2, m: M.legnoP })
  yield
  tavoli(C, M, [[-9, 8.3, 0.1], [-5.3, 7.3, giro], [-1.9, 6.4, giro], [1.7, 4.6, giro + 0.15]], { gente: 0.33, seme: 5, m: M.vecchioP })
  ombrellone(C, M, -10.6, 3.9, {}); ombrellone(C, M, -14.3, 4.7, {}); ombrellone(C, M, -7.2, 8.9, { aperto: true, r: 1.5 }); ombrellone(C, M, -3.6, 8.4, { aperto: true, r: 1.5 })
  yield
  fioriera(C, M, -11.6, -0.55, g); fioriera(C, M, -18.6, 1.2, 0.02 - PI / 2, 1.8); fioriera(C, M, -17.6, 7.2, -0.45, 1.6)
  fungo(C, M, -6.6, 6.4); botte(C, M, 5.6, 4.6); lavagna(C, M, -13.6, -1.1)
  // fuori: lo spiazzo delle macchine a tramontana, la stradina che arriva da levante e il suo steccato
  C.sentiero([[-15.3, -2.6], [-15.4, -6], [-13.5, -11.5], [-4, -13.5], [6, -9], [16, -7.5]], 2.4); C.sentiero([[5.8, -2.6], [5.9, -5], [7, -8.4]], 2)
  steccato(C, M, [[9.3, -2], [14.7, -4.6], [19.5, -6.4]], 0.05)
  rastrelliera(C, M, -18.6, -4.4, 3.4, 3); sciPiantati(C, M, 2.4, -3.1, 5, 0.4, 3, 0.1); inPiedi(C, [[-14.2, -4.6, 2.8, 0.1], [-12.9, -4.9, 1, 0.1]], 2); bandiera(C, M, 8.2, -3.4, 8.5)
  return C.chiudi({ suolo: -5 }) // il piede del bastione riceve luce anche sotto la quota del piazzale
}

// ───────── Bergrestaurant Rinneralm, oggi il ristorante nuovo: volume rosso piegato su vetrate, fascia bianca, portale d'acciaio nero
function* rinneralm(M) {
  const C = new Cantiere(), W = 18.6, R = M.T('metallo', 0x8a2623, { neve: 0.55 }), Rv = M.T('tinta', 0x8e2724)
  yield
  C.entro(0, 0, -5.5, 0, () => {
    C.impronta(0, -1.5, 2 * W, 19)
    const alto = (x) => (x < 4 ? 7 + (x + W) / (4 + W) * 3.6 : 10.6 - (x - 4) / (W - 4) * 2.9), Z1 = 8, Z0 = -11
    // piano terra: vetro e intonaco, l'ingresso
    const vero = (o) => ({ tipo: 'vetrata', telaio: M.telaioScuro, ...o }), basse = [vero({ x: -13.85, y: 0.7, w: 5.3, h: 2.6, croce: [4, 1], sala: [2, 0, 1, true] }), vero({ x: -8.2, y: 0.7, w: 5.3, h: 2.6, croce: [4, 1], sala: [3, 0, 1, true] }), vero({ x: -1.4, y: 0.57, w: 5.2, h: 2.75, croce: [4, 1], p: 0.7, sala: [4, 0, 1, true] }), vero({ x: 7.05, y: 0.7, w: 5.6, h: 2.6, croce: [4, 1], sala: [3, 1, 0, true] }), vero({ x: 13, y: 0.7, w: 5.6, h: 2.6, croce: [4, 1], sala: [5, 0, 1, false] })]
    faccia(C, M, { w: 2 * W - 2, y0: 0.2, cima: [[-W + 1, 3.9], [W - 1, 3.9]], fasce: [{ m: M.intonaco }], ap: basse })
    C.in(1, () => { zoccolatura(C, M.antracite, 2 * W - 2, 0.575, 0.69, basse.filter((q) => q.y < 0.6), { passo: 1.4 }); giunti(C, M.intonaco, 2 * W - 2, 0.7, 3.7, basse, { passo: 2.55, fori: true }) })
    C.quad(M.lastre, [-W, 0.575, 8.3], [W, 0.575, 8.3], [W, 0.575, -0.05], [-W, 0.575, -0.05]) // il lastricato al riparo della balconata
    for (const x of [-4.3, 1.5]) alberello(C, M, x, 0.55, 0.57, 1.7, M.antracite)
    // la balconata bianca
    C.scatola(2 * W + 1, 0.34, 11.2, M.cemento, 0, 3.98, 2.6); C.quad(M.vecchio, [-W - 0.45, 3.75, -2.9], [W + 0.45, 3.75, -2.9], [W + 0.45, 3.75, 7.98], [-W - 0.45, 3.75, 7.98])
    { const fuga = M.T('tinta', 0x2a2b2e, { neve: 0 }), chiaro = M.T('intonaco', 0xe9e6df, { neve: 0 }), n = 16, l = (2 * W + 1) / n; C.scatola(2 * W + 1, 1.02, 0.16, fuga, 0, 4.5, 8.1)
      for (let k = 0; k < n; k++) { const x = -W - 0.5 + (k + 0.5) * l; C.scatola(l - 0.03, 0.86, 0.05, { ...chiaro, c: chiaro.c.clone().multiplyScalar(0.93 + 0.09 * caso(k * 3.1)) }, x, 4.6, 8.2); C.in(1, () => { for (const a of [-1, 1]) for (const b of [4.27, 4.93]) C.tondo([x + a * (l / 2 - 0.13), b, 8.22], [x + a * (l / 2 - 0.13), b, 8.234], 0.014, M.zinco, 6) }) } // lastre distanziate, coi loro bulloni
      C.asta([-W - 0.5, 5.07, 8.12], [W + 0.5, 5.07, 8.12], 0.3, 0.05, M.zinco); C.asta([-W - 0.5, 4.02, 8.2], [W + 0.5, 4.02, 8.2], 0.09, 0.22, M.antracite); C.asta([-W - 0.5, 3.86, 8.16], [W + 0.5, 3.86, 8.16], 0.05, 0.12, M.vecchio)
      for (let k = 0; k <= 12; k++) { const x = -W + k * (2 * W) / 12; C.asta([x, 3.67, -0.1], [x, 3.67, 7.9], 0.1, 0.16, M.vecchio) } } // le travi che reggono la balconata
    for (const l of [-1, 1]) C.scatola(0.24, 1.15, 8, M.intonaco, l * (W + 0.4), 4.55, 4.1); cuscino(C, M, 2 * W + 1, 0.1, 0.26, 0, 5.12, 8.1)
    for (let x = -15.6; x <= 16; x += 6.24) { C.tondo([x, 0.1, 7.2], [x, 3.85, 7.2], 0.16, M.ferro, 14); C.in(1, () => { C.scatola(0.52, 0.04, 0.52, M.ferro, x, 0.6, 7.2); C.scatola(0.46, 0.05, 0.46, M.ferro, x, 3.79, 7.2); for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) C.tondo([x + i * 0.2, 0.62, 7.2 + j * 0.2], [x + i * 0.2, 0.655, 7.2 + j * 0.2], 0.026, M.zinco, 6); for (const z of [2.2, 5]) { C.tondo([x + 2.2, 3.7, z], [x + 2.2, 3.76, z], 0.13, M.zinco, 12, 0.13, false); C.tondo([x + 2.2, 3.71, z], [x + 2.2, 3.76, z], 0.11, M.luce, 12) } }) }
    fronteRinneralm(C, M, W, Z1, alto, Rv)
    // fianchi e retro
    for (const l of [-1, 1]) C.entro(l * W, 0, -1.5, l * PI / 2, () => { const a = l > 0 ? 7.7 : 7, ap = [{ x: 0, y: 0.8, w: 7, h: 2.3, tipo: 'vetrata', croce: [5, 1], telaio: M.telaioScuro, sala: [l > 0 ? 5 : 4, 0, 1, true] }, { x: l * -5, y: 4.6, w: 5, h: 1.7, tipo: 'vetrata', croce: [3, 1], telaio: M.telaioScuro, sala: [l > 0 ? 3 : 2, 0, 1, l > 0] }]; C.in(1, () => { zoccolatura(C, M.antracite, 19, 0.1, 0.72, ap, { passo: 1.35 }); giunti(C, M.intonaco, 19, 0.74, 3.98, ap, { passo: 2.4, righe: [2.05], fori: true }) }); faccia(C, M, { w: 19, y0: 0.1, cima: [[-9.5, a], [9.5, a]], fasce: [{ a: 4, m: M.intonaco }, { m: Rv, sp: 0.06 }], ap }) })
    C.entro(0, 0, Z0, PI, () => faccia(C, M, { w: 2 * W, y0: 0.1, cima: [[-W, 7.7], [W, 7]], fasce: [{ a: 4, m: M.intonaco }, { m: Rv, sp: 0.06 }], ap: [...fila(5, 5, { y: 1.2, w: 1.6, h: 1.1, telaio: M.telaioScuro }), { x: 12, y: 0.2, w: 3.4, h: 2.8, tipo: 'garage', m: M.grigio }] }))
    for (const [x, z, w, d] of [[-W, Z1, 0, 0]]) void [x, z, w, d]
    // il tetto piegato: due falde sul davanti, il triangolo che scende dietro
    const P = [2.6, 10.4, -3.4], A = [-W - 0.2, 7.05, Z1 + 0.1], B = [4, 10.65, Z1 + 0.1], D = [W + 0.2, 7.75, Z1 + 0.1], E = [W + 0.2, 7.75, Z0 - 0.2], G = [-W - 0.2, 7.05, Z0 - 0.2]
    for (const [a, b, c, d] of [[A, B, P, G], [B, D, E, P], [G, P, E, E]]) C.quad(R, a, b, c, d)
    const tri = (a, b, c, x, z) => { const D3 = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]), u = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / D3, v = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / D3, w = 1 - u - v; return u > -1e-3 && v > -1e-3 && w > -1e-3 ? u * a[1] + v * b[1] + w * c[1] : null }
    const tettoY = (x, z) => tettoG(Math.max(-W - 0.19, Math.min(W + 0.19, x)), Math.max(Z0 - 0.19, Math.min(Z1 + 0.09, z))), tettoG = (x, z) => tri(A, B, P, x, z) ?? tri(A, P, G, x, z) ?? tri(B, D, E, x, z) ?? tri(B, E, P, x, z) ?? tri(G, P, E, x, z) ?? 7
    coltre(C, M, { a0: -W - 0.1, a1: W + 0.1, b0: Z0 - 0.1, b1: Z1 - 0.35, base: tettoY, sp: 0.36, seme: 2 })
    for (const [x, z] of [[0.4, -1.4], [6, -0.6]]) { const y = tettoY(x,z)
      C.scatola(1.5, 1.52, 2.2, Rv, x, y + 0.45, z)
      C.scatola(1.58, .08, 2.28, R, x, y + 1.24, z)
      C.in(1, () => {
        for (const i of [-1,1]) {
          C.scatola(.55,.53,.04,M.ferroA,x+i*.336,y+.83,z+1.108)
          for(let k=0;k<6;k++) C.scatola(.55,.045,.086,Rv,x+i*.336,y+.61+k*.087,z+1.144)
        }
      })
      cuscino(C, M, 1.6, 0.14, 2.3, x, y+1.3, z) }
    tavoli(C, M, [-14, -9.5, -5, 8, 12.5, 16].map((x) => [x, 6.6]), { tipo: 'tondo', y: 4.15, gente: 0.3 })
  })
  yield
  terrazza(C, M, { x0: -20, x1: 20, z0: 2.6, z1: 17.6, piano: 'lastre', muro: M.cemento, recinto: { tipo: 'vetro', alto: 1.05 }, accesso: { quota: .1 }, varchi: [[-4, 2]], lati: { f: 1, d: 1, s: 1 } })
  yield
  // il portale scuro attorno al fuoco: quattro gambe grosse e piegate, il telaio in alto che sale verso uno spigolo solo
  C.entro(-9.4, 0.57, 9.8, 0, () => { const bruno = M.T('metallo', 0x35292a, { neve: 0.5 }), P = [[-3.1, 2.4], [3.1, 2.4], [3.1, -2.4], [-3.1, -2.4]], Q = [[-1.75, 3.7, 1.45], [1.75, 4.95, 1.45], [1.75, 4.1, -1.45], [-1.75, 3.55, -1.45]]
    P.forEach(([x, z], k) => { const q = Q[k]; C.smussa([x, 0, z], q, 0.46, 0.5, bruno, 0.02, [0, 0, 1]); C.smussa(q, Q[(k + 1) % 4], 0.4, 0.44, bruno, 0.02, [0, 1, 0]); C.scatola(0.8, 0.05, 0.8, M.ferro, x, 0.025, z); C.in(1, () => { C.tocca(x, z, 0.36, 0.36, { y: 0.006 }); for (const a of [-0.31, 0.31]) for (const b of [-0.31, 0.31]) C.tondo([x + a, 0.05, z + b], [x + a, 0.09, z + b], 0.03, M.zinco, 6) }) })
    C.tondo([0, 0, 0], [0, 0.55, 0], 0.9, M.ferro, 14); C.tondo([0, 0.55, 0], [0, 0.6, 0], 0.75, M.buio, 14); C.tondo([0, 3.2, 0], [0, 4.4, 0], 0.5, M.ferro, 10, 0.25) })
  yield
  tavoli(C, M, [-17, -4.4, 3.4, 7, 10.6, 14.2, 17.8].flatMap((x) => [[x, 5.4], [x, 8.6], [x, 11.8], [x, 15]]).filter(([x, z]) => !(x > -6 && x < 3 && z > 13)), { m: M.scuroP, gente: 0.24, seme: 4 }); tavoli(C, M, [[-13, 15], [-9.4, 15]], { m: M.scuroP, gente: 0.4, seme: 9 })
  yield
  for (const [x, z] of [[5.2, 7], [12.4, 7], [8.8, 13.4], [16, 13.4]]) ombrellone(C, M, x, z, { aperto: true, m: M.tela, r: 2, h: 2.8 })
  yield
  for (const [x, z] of [[-6.2, 7.2], [5.2, 10.2], [12.4, 10.2], [-14.6, 11]]) fungo(C, M, x, z); lavagna(C, M, 2.8, 16.8, 0.57, -0.3); C.sentiero([[-1, 18.4], [-1.6, 22], [1, 26]], 3); rastrelliera(C, M, -12, 19, 6, 2); rastrelliera(C, M, 7, 19, 6, 5); rastrelliera(C, M, 14.5, 19, 5, 9); sciPiantati(C, M, -7, 19.2, 8, 0.4, 5, 0.1); inPiedi(C, [[-1, 19.4, 2.7, 0.1], [1.4, 19, -2.6, 0.1], [0, 11, 0.4, 0.57], [-3, 13, 1.7, 0.57]], 3); bandiera(C, M, 21.4, 17, 5.4); bandiera(C, M, 21.4, 14.4, 5.4, [M.verde, M.bianco, M.rosso].slice(0, 3))
  return C.chiudi()
}

// ───────── Flecknerhütte: pietra chiara sotto, scandole vissute sopra, tetto basso di scandole grigie; a mezzogiorno la veranda di assi ingrigite, con la porta sul fianco verso la terrazza di lastre
// Pianta dal satellite, veranda dalla foto dell'entrata. Tramontana e levante sono stimati.
function* fleckner(M) {
  const C = new Cantiere(), fin = (o) => ({ y: 0.95, w: 0.85, h: 0.95, telaio: M.telaio, ante: M.chiaro, croce: [2, 2], ...o }), X = -1.2, F = 6, W = 11.4, D = 10.2, H = 4.75, P = 0.36
  const grigia = M.T('legno', 0xc2b292, { mosso: 0.05 }), ritto = M.T('legno', 0xb0a080, { vert: true }), vetro = (o) => ({ y: 0.98, h: 1.05, tipo: 'vetrata', croce: [1, 1], telaio: ritto, ...o })
  yield
  corpo(C, M, {
    x: X, z: F - D / 2, w: W, d: D, h: H, pend: P, zoccolo: 0.02, fasce: [{ a: 2.7, m: M.pietraChiara }, { m: M.T('scandole', 0xa27a5a), sp: 0.09 }],
    ap: { f: [-4.3, -1.5, 1.5, 4.3].map((x) => fin({ x, y: 3.5 })), s: [...[-3.1, 0.3].map((x) => fin({ x })), ...fila(4, 2.4, fin({ y: 3.4 }))], d: [...fila(3, 3, fin({})), ...fila(4, 2.4, fin({ y: 3.4 }))], r: [porta(2.4, { m: M.vecchio, cornice: M.vecchio }), fin({ x: -3.2 }), fin({ x: -0.6 }), ...fila(3, 3.3, fin({ y: 3.5 }))] },
    copri: { manto: M.scandoleGrigie, sporto: 1.05, sf: 1.1, sfr: 0.9, sp: 0.44, legno: M.vecchio, seme: 5, travetti: 0.7 },
  })
  yield
  davanti(C, X, F - D / 2, 0, D, () => {
    const colore = '#682819', y = 5.86
    C.smussa([-1.96, y, 0.158], [1.96, y, 0.158], 0.082, 0.888, M.chiaro, 0.018)
    C.scritta('Flecknerhütte', 3.8, 0, y + 0.123, 0.205, { stile: 'gotica', colore, alto: 0.161 })
    C.scritta('am Jaufenpass', 1.84, 0.809, y - 0.279, 0.205, { colore, alto: 0.134 })
    C.scritta('2100 m', 0.824, -1.332, y - 0.279, 0.205, { colore, alto: 0.25 })
  })
  yield
  // la veranda: assi larghe coricate fra i ritti, una falda sola che scende a valle; a ponente vetrata, porta d'assi e due vetri
  const vz = 8.9, vd = 5.8, vw = 9.8, vx = -0.7, basso = 2.2, sale = 0.95, giuV = (u) => 0.57 + basso + sale * (0.5 - u / vd)
  corpo(C, M, {
    x: vx, z: vz, w: vw, d: vd, h: basso, pend: 0, mono: sale, muto: 'r', zoccolo: 0.02, fasce: [{ m: grigia }],
    ap: { s: [vetro({ x: -1.72, w: 1.75 }), porta(-0.02, { w: 1.05, h: 2.0, m: M.vecchio, cornice: ritto }), vetro({ x: 1.12, w: 0.86 }), vetro({ x: 2.15, w: 0.94 })], f: fila(4, 2.36, vetro({ w: 2.04 })), d: [vetro({ x: -1.3, w: 1.9 }), vetro({ x: 1.3, w: 1.9 })] },
    copri: { manto: M.scandoleGrigie, sporto: 0.55, sf: 0.75, neve: 0.36, legno: grigia, seme: 7 },
  })
  yield
  const telaio = (su, ritti, L) => { // ritti e correnti dell'ossatura, a vista come nella foto
    for (const u of ritti) C.asta([u, 0.5, 0.05], [u, su(u) - 0.1, 0.05], 0.15, 0.1, ritto, [0, 0, 1])
    C.lista([-L / 2, 1.44, 0.055], [L / 2, 1.44, 0.055], 0.13, 0.06, grigia)
  }
  C.entro(vx - vw / 2, 0, vz, -PI / 2, () => {
    for (const u of [-2.75, -0.7, 0.64, 1.62, 2.72]) C.asta([u, 0.5, 0.05], [u, giuV(u) - 0.1, 0.05], 0.15, 0.1, ritto, [0, 0, 1])
    for (const [a, b] of [[-2.75, -0.7], [0.64, 2.72]]) { C.lista([a, 1.45, 0.06], [b, 1.45, 0.06], 0.13, 0.07, ritto); C.lista([a, 2.68, 0.06], [b, 2.68, 0.06], 0.11, 0.07, ritto) }
    lanterna(C, M, -0.92, 2.72, 0.12)
    lavagna(C, M, 1.35, 1.0); alberello(C, M, 2.25, 0.62, 0.57, 1.1); C.tondo([-1.0, 0.57, 0.42], [-1.0, 1.32, 0.42], 0.13, M.vecchio, 9)
  })
  C.entro(vx, 0, vz + vd / 2, 0, () => telaio(() => 0.57 + basso, [-4.78, -2.36, 0, 2.36, 4.78], vw))
  C.entro(vx + vw / 2, 0, vz, PI / 2, () => telaio((u) => giuV(-u), [-2.75, 0, 2.75], vd))
  yield
  camino(C, M, -1.6, -1.9, 6, 8.7, { lato: 0.8, m: M.pietraChiara }); camino(C, M, -3.9, 0.4, 5.6, 7.8, { lato: 0.62, m: M.pietraChiara }); camino(C, M, 2.4, 0.2, 5.4, 7.6, { tipo: 'canna' })
  yield
  // la terrazza di lastre a ponente, con le stanghe, e il ripostiglio basso dietro lo spigolo
  const legno = { tipo: 'stanghe', m: M.T('legno', 0xe9e4d8), legno: M.grigio }
  terrazza(C, M, { x0: -17, x1: -5.6, z0: 2.2, z1: 12.4, piano: 'lastre', recinto: legno, lati: { f: 1, s: 1 }, accesso: { quota: .27 }, varchi: [[-10.4, -7.4]] })
  parapetto(C, M, [[-17, 2.2], [-7.1, 2.2]], 0.57, legno)
  corpo(C, M, { x: -8.3, z: -3, w: 2.6, d: 3.2, h: 1.9, y: 0.3, pend: 0.3, zoccolo: 0.1, fasce: [{ m: grigia }], ap: { f: [porta(0, { w: 0.9, h: 1.8, m: M.vecchio, cornice: M.vecchio })] }, copri: { manto: M.scandoleGrigie, sporto: 0.35, sf: 0.4, neve: 0.6, legno: M.vecchio, gronda: false, saette: false } })
  yield
  tavoli(C, M, [[-15, 4.6], [-11.8, 4.4], [-8.9, 4.6], [-15, 7.6], [-11.9, 7.5], [-15, 10.5], [-12.1, 10.5]], { gente: 0.36, seme: 1, m: M.vecchioP }); for (const [x, z] of [[-13.4, 6.05], [-13.5, 9.1]]) ombrellone(C, M, x, z, { m: M.rosso })
  yield
  C.entro(-6.9, 0, 3.7, -PI / 2, () => slitta(C, M, 0, 0.1, 0.57, 0, true))
  bandiera(C, M, 8.4, 12.8, 8); legnaia(C, M, 4.6, -0.4, 5, 1.6, PI / 2, 0.1); sciPiantati(C, M, -16, 13.4, 9, 0.4, 6, 0.1); sciPiantati(C, M, -6.4, 13.4, 8, 0.4, 12, 0.1); inPiedi(C, [[-8.6, 14.4, 2.6, 0.1], [-10.2, 14.2, 1.4, 0.1]], 6); fungo(C, M, -9.2, 10.6); botte(C, M, -16.4, 3); C.sentiero([[-8.9, 13.2], [-8, 16.4], [-10, 20]], 2.2); C.sentiero([[1.2, -4.6], [1.4, -9]], 1.4); steccato(C, M, [[-5.4, 13.2], [0, 14.6], [4.4, 14], [7.4, 11], [7.6, 4]], 0.05)
  return C.chiudi()
}

// ───────── Ratschingser Stub'n: frontone ambra coi trafori tondi e la tavola bianca, le lettere gotiche rosse sul muro, la pergola; a destra il bar ottagonale di vetro con la guglia
function* stubn(M) {
  const C = new Cantiere(), ambra = M.T('legno', 0xf2bf80, { mosso: 0.05 }), ambraV = M.T('legno', 0xf2bf80, { vert: true, mosso: 0.055 }), rosso = '#7e1512', fin = (o) => ({ y: 0.9, w: 0.95, h: 1.15, cornice: ambra, telaio: M.telaioLegno, ...o }), chiara = M.T('pietra', 0xffffff); chiara.c = new THREE.Color(1.75, 1.66, 1.5)
  yield
  // Il corpo grande col colmo verso la pista. Pianta e tetti dalle vedute 38 e 42 del panorama: a sinistra la casa resta indietro, a destra
  // le sta davanti il corpo basso a filo del muro, e verso est esce un secondo frontone bianco con la capriata a vista.
  const W = 18.6, X = 0.4, R = -15.3, F = -5.85, D = 12.2, sabbia = M.T('intonaco', 0xd9cfb8), crema = M.T('tinta', 0xf3ead6), bruna = M.T('scandole', 0x8a5638)
  C.impronta(X, -4.6, W, 3, 0, false, 0, 1.05); C.impronta(X, -8.2, W, 4.4, 0, false, F) // la neve si ammucchia a due livelli: sopra la terrazza, sotto la strada; davanti alle arcate è spalata
  corpo(C, M, { x: X, z: R + D / 2, w: W, d: D, h: 3.5, pend: 0.4, giu: 6.4, quota: null, base: chiara, zoccolo: 0.02, muto: 'r', fasce: { f: [{ a: 2.55, m: M.panna }, { m: ambraV, sp: 0.1 }], d: [{ m: M.panna }], s: [{ a: 2.55, m: M.panna }, { m: ambraV, sp: 0.1 }] }, ap: { f: [fin({ x: -7.4, w: 1.15, telaio: M.telaioScuro }), porta(-4.75, { w: 1.5, h: 2.15, doppia: true, m: M.vecchio, cornice: M.scuro }), fin({ x: -1.95, w: 1.05, telaio: M.telaioScuro }), fin({ x: -2.7, y: 3.55, w: 1.1, h: 1.15, telaio: M.telaioScuro }), fin({ x: -0.55, y: 3.55, w: 1.1, h: 1.15, telaio: M.telaioScuro })], s: fila(4, 2.7, fin({})), d: fila(2, 2.6, fin({}), -4.2) }, copri: { manto: bruna, sporto: 0.95, sf: 1.55, sfr: 1.9, sp: 0.5, legno: ambra, sotto: ambra, seme: 2 } })
  yield
  davanti(C, X, R + D / 2, 0, D, () => {
    // Il frontone di larice: il cordolo sopra l'intonaco, il cavalletto a croce sotto la falda, i listelli ai due capi delle finestre.
    C.asta([-9.32, 3.16, 0.13], [0.1, 3.16, 0.13], 0.11, 0.2, ambra)
    for (const x of [-6.2, -3.85, 0.55]) C.asta([x, 3.24, 0.135], [x, 7.42 - 0.4 * Math.abs(x) - 0.12, 0.135], 0.07, 0.13, ambra, [0, 0, 1])
    for (const l of [-1, 1]) C.lista([-5.02 - l * 0.98, 3.3, 0.165 + l * 0.004], [-5.02 + l * 0.98, 5.02, 0.165 + l * 0.004], 0.17, 0.06, M.miele)
    C.in(1, () => {
      C.tondo([-5.02, 4.16, 0.19], [-5.02, 4.16, 0.245], 0.06, M.vecchio, 10)
      for (let x = -9.0; x < 0.2; x += 0.9) C.scatola(0.12, 0.17, 0.26, M.miele, x, 3.0, 0.1) // le teste dei travetti del solaio
      for (const x of [-5.95, -3.35, -0.95]) lanterna(C, M, x, 2.02, 0.025)
      for (const x of [-2.7, -0.55]) for (const l of [-1, 1]) C.lista([x + l * 0.72, 3.98, 0.15], [x + l * 0.72, 5.4, 0.15], 0.1, 0.035, M.miele)
    })
  })
  yield
  // l'ala di traverso verso la cabinovia: intonaco fino in cima, la trave a quota di gronda, il monaco e i puntoni staccati dal muro
  const ala = { x: 6.6, z: -9.4, w: 9.2, d: 9.6 }
  corpo(C, M, { ...ala, giro: PI / 2, h: 3.15, pend: 0.37, giu: 6.4, quota: null, base: chiara, zoccolo: 0.02, muto: 'r', fasce: [{ m: M.panna }], ap: { f: [...[-3.0, -1.55, 0, 1.55, 3.0].map((x) => fin({ x, y: 1.5, w: Math.abs(x) === 1.55 ? 0.75 : 1.2, h: 1.0 })), fin({ x: -2.6, y: -2.6, w: 1.1, h: 1.2 }), fin({ x: 2.6, y: -2.6, w: 1.1, h: 1.2 })], d: [fin({ x: 3.6 })], s: [fin({ x: -3.2 })] }, copri: { manto: bruna, neve: 0.66, sporto: 0.9, sf: 1.35, sfr: 0, sp: 0.38, legno: ambra, sotto: ambra, seme: 8, saette: false } })
  yield
  davanti(C, ala.x, ala.z, PI / 2, ala.d, () => {
    const su = 0.57 + 3.15, colmo = su + 0.37 * 4.6, q = (x) => colmo - 0.37 * Math.abs(x)
    C.asta([-4.75, su - 0.36, 0.28], [4.75, su - 0.36, 0.28], 0.24, 0.24, ambra); C.asta([0, su - 0.2, 0.3], [0, colmo - 0.16, 0.3], 0.2, 0.24, ambra)
    for (const l of [-1, 1]) {
      C.asta([l * 4.7, su - 0.2, 0.28], [0, colmo - 0.12, 0.28], 0.2, 0.22, ambra); C.asta([l * 0.95, su - 0.22, 0.32], [-l * 0.62, q(0.62) - 0.16, 0.32 + l * 0.05], 0.15, 0.19, M.miele)
      // i finestrini a trapezio che seguono la falda
      const [a, b] = [l * 1.05, l * 2.75], y0 = su - 0.02, P = [[a, y0], [b, y0], [b, q(b) - 0.42], [a, q(a) - 0.42]], O = l > 0 ? P : [P[1], P[0], P[3], P[2]]
      C.quad(M.vetro, ...O.map(([x, y]) => [x, y, 0.02]), [[0.02, 0.39], [0.48, 0.39], [0.48, 0.48], [0.02, 0.48]])
      for (let k = 0; k < 4; k++) C.lista([...P[k], 0.045], [...P[(k + 1) % 4], 0.045], 0.09, 0.07, ambra)
      C.lista([(a + b) / 2, y0, 0.04], [(a + b) / 2, q((a + b) / 2) - 0.42, 0.04], 0.05, 0.05, ambra)
      C.in(1, () => { for (const x of [0.5, 2.3, 4.2]) C.scatola(0.2, 0.26, 0.34, M.miele, l * x, su - 0.36, 0.1); C.tondo([l * 0.16, su - 0.03, 0.4], [l * 0.16, su - 0.03, 0.44], 0.03, M.ferroA, 6) })
    }
    C.in(1, () => { C.tondo([0, su + 0.62, 0.42], [0, su + 0.62, 0.47], 0.07, M.vecchio, 10); C.scatola(0.16, 0.1, 0.2, M.bianco, 0, su - 0.12, 0.5) })
  })
  yield
  // il lato della strada, guardato in Street View: due piani di pietra chiara a mosaico con le arcate alte, l'insegna sul pilastro, il ballatoio lungo tutta la casa, il timpano intagliato con la bandiera
  C.entro(X, 0, R, PI, () => {
    const arc = [-6.7, -2.35, 2.0], L = 3.6, H = W / 2, alto = 4.07, colmo = alto + 0.4 * H
    faccia(C, M, { w: W + 0.14, y0: F - 1.6, cima: [[-H - 0.07, 0.42], [H + 0.07, 0.42]], fasce: [{ a: null, m: chiara, sp: 0.12 }], ap: arc.map((x) => ({ x, y: F, w: L, h: 5.45, tipo: 'buia', arco: 0.62, p: 1.7, spalla: chiara })) })
    C.scatola(5.2, 7, 0.4, chiara, 6.75, F + 2.75, 0.22); C.scatola(5.36, 0.12, 0.56, M.lastre, 6.75, 0.46, 0.24)
    for (const [k, x] of arc.entries()) C.entro(x, 0, -1.55, 0, () => {
      faccia(C, M, { w: L, y0: F, cima: [[-L / 2, -0.2], [L / 2, -0.2]], fasce: [{ a: null, m: M.panna }], ap: [k === 1 ? { x: 0, y: F, w: 1.9, h: 2.2, tipo: 'porta', doppia: true, m: M.scuro, cornice: M.scuro } : { x: 0, y: F + 0.35, w: 2.9, h: 1.85, tipo: 'vetrata', n: 3, telaio: M.bianco, luce: true }, { x: 0, y: F + 3.05, w: 2.5, h: 1.45, tipo: 'vetrata', n: 3, telaio: M.telaioLegno, luce: k !== 0 }] })
      C.scatola(L, 0.24, 1.5, M.scuro, 0, F + 2.62, 0.75); parapetto(C, M, [[-L / 2, 1.5], [L / 2, 1.5]], F + 2.74, { m: ambra, legno: ambra, alto: 0.95, taglio: 'fessure', neve: false })
      C.scatola(1.7, 0.2, 0.24, M.scuro, 0, F + 3.72, 1.66); rami(C, M, -0.8, 0.8, F + 3.84, 1.66)
    })
    // l'insegna bianca centinata col nome in gotico
    C.entro(6.75, -1.75, 0.44, 0, () => { C.scatola(4.5, 1.05, 0.06, crema, 0, 0, 0); C.metti(new THREE.CylinderGeometry(0.95, 0.95, 0.06, 20, 1, false, -PI / 2, PI).rotateX(-PI / 2).scale(1, 0.42, 1), crema, 0, 0.52, 0); C.scritta("Ratschingser Stub'n", 4.2, 0, -0.06, 0.045, { colore: '#5c1318', stile: 'gotica', alto: 0.2 }); C.in(1, () => { for (const [x, y] of [[-0.09, 0.62], [0.05, 0.66], [0.13, 0.58], [-0.02, 0.55]]) C.tondo([x, y, 0.03], [x, y, 0.05], 0.05, M.azzurro, 8); for (const l of [-1, 1]) C.tondo([l * 0.24, 0.6, 0.03], [l * 0.24, 0.6, 0.045], 0.07, M.abete, 6) }) })
    // l'ultimo piano bianco con le cornici sabbia e il timpano
    faccia(C, M, { w: W, y0: 0.42, cima: [[-H, alto], [0, colmo], [H, alto]], fasce: [{ a: 3.0, m: M.panna }, { a: null, m: ambraV, sp: 0.12 }], ap: [...[3.1, 5.4, 7.7].map((x) => ({ x, y: 1.35, w: 1.15, h: 1.2, cornice: sabbia, telaio: M.telaioLegno, fiori: 1 })), ...[-8, -6.2].map((x) => ({ x, y: 1.45, w: 0.8, h: 1.0, cornice: sabbia, telaio: M.telaioLegno })), { x: -3.4, y: 0.62, w: 1.9, h: 2.05, tipo: 'vetrata', n: 2, telaio: M.telaioLegno }, { x: 0.3, y: 0.62, w: 1.2, h: 2.05, tipo: 'vetrata', n: 1, telaio: M.telaioLegno }, { x: -0.6, y: 3.72, w: 1.8, h: 1.9, tipo: 'vetrata', n: 2, telaio: M.telaioLegno, luce: true }] })
    balcone(C, M, { x: 0, y: 0.45, w: W + 0.3, p: 1.25, m: ambra, legno: M.vecchio, fiori: 1, taglio: 'fessure' })
    balcone(C, M, { x: -0.6, y: 3.5, w: 5.4, p: 1.35, m: ambra, legno: ambra, fiori: 1, taglio: 'barocco' })
    for (const x of [1.5, 4.25, 6.55, -5.1]) lanterna(C, M, x, 2.0, 0.02)
    C.in(1, () => { // le travi intagliate a croce di sant'Andrea sulle assi del timpano, coi mensoloni
      for (const x of [-5.6, 3.9, 5.7]) { const t = colmo - 0.4 * Math.abs(x) - 0.62, b = 3.2, h = t - b, a = 0.62; if (h < 0.5) continue; for (const l of [-1, 1]) C.lista([x - l * a, b, 0.17], [x + l * a, t, 0.17], 0.17, 0.08, M.chiaro); C.tondo([x, b + h / 2, 0.17], [x, b + h / 2, 0.23], 0.14, M.chiaro, 10) }
      for (let x = -8; x <= 8.1; x += 1.6) C.scatola(0.14, 0.2, 0.3, M.miele, x, 3.0, 0.2)
      for (const l of [-1, 1]) C.asta([l * 2.4, 4.9, 0.2], [l * 0.2, 6.6, 1.5], 0.16, 0.16, ambra)
      // la bandiera del Tirolo appesa di sbieco
      C.asta([1.5, 4.6, 1.4], [0.7, 6.3, 2.3], 0.05, 0.05, M.bianco); for (const [k, m] of [[0, M.drappoBianco], [1, M.drappoRosso]]) { const P = (t, u) => [1.5 - 0.8 * t + 0.5 * u, 4.6 + 1.7 * t - 0.72 * u, 1.42 + 0.9 * t + 0.05 * Math.sin(t * 7)]; const q = [P(0.12, k + 1), P(0.95, k + 1), P(0.95, k), P(0.12, k)]; C.quad(m, ...q); C.quad(m, ...q.reverse()) }
    })
    // davanti: il muretto curvo di pietra, il paletto del divieto di sosta, i vasi
    const curva = []; for (let k = 0; k <= 8; k++) { const t = k / 8; curva.push([4.1 - 9.2 * t, 0.5 + 4.6 * Math.sin(Math.min(1, t * 1.25) * PI / 2), 1.25 - 0.45 * t]) }
    for (let k = 0; k < 8; k++) { const [a, b, h] = curva[k], [c, d, e] = curva[k + 1], n = [(d - b), -(c - a)], l = Math.hypot(...n), nx = -n[0] / l * 0.2, nz = -n[1] / l * 0.2, y = F - 0.7
      const f = [[a - nx, b - nz], [c - nx, d - nz], [c + nx, d + nz], [a + nx, b + nz]], q = (i, j, hi, hj) => C.quad(chiara, [f[i][0], y, f[i][1]], [f[j][0], y, f[j][1]], [f[j][0], F + hj, f[j][1]], [f[i][0], F + hi, f[i][1]]); q(1, 0, e, h); q(3, 2, h, e); if (!k) q(0, 3, h, h); if (k === 7) q(2, 1, e, e)
      C.quad(M.lastre, [f[0][0], F + h, f[0][1]], [f[1][0], F + e, f[1][1]], [f[2][0], F + e, f[2][1]], [f[3][0], F + h, f[3][1]]); C.quad(M.lastre, [f[3][0], F + h, f[3][1]], [f[2][0], F + e, f[2][1]], [f[1][0], F + e, f[1][1]], [f[0][0], F + h, f[0][1]])
      cuscino(C, M, l * 0.98, 0.17, 0.44, (a + c) / 2, F + (h + e) / 2 - 0.01, (b + d) / 2, Math.atan2(-(d - b), c - a)) }
    C.in(1, () => { const x = 5.6, z = 1.6; C.tondo([x, F - 0.3, z], [x, F + 1.95, z], 0.03, M.zinco, 8); C.tondo([x, F + 1.75, z + 0.03], [x, F + 1.75, z + 0.05], 0.3, M.vermiglio, 18); C.tondo([x, F + 1.75, z + 0.05], [x, F + 1.75, z + 0.06], 0.24, M.azzurro, 18); C.lista([x - 0.17, F + 1.92, z + 0.07], [x + 0.17, F + 1.58, z + 0.07], 0.06, 0.02, M.vermiglio) })
    for (const x of [-4.52, -0.18]) { C.scatola(0.5, 0.5, 0.5, M.vecchio, x, F + 0.25, 0.42); C.in(1, () => rami(C, M, x - 0.24, x + 0.24, F + 0.6, 0.42)) }
  })
  yield
  // davanti, a destra: il corpo basso del bar, bianco fin sotto la gronda e sopra il frontone di larice a tavole coricate; tegole brune con la neve a chiazze
  const B = { x: 4.75, z: -1.3, w: 9.5, d: 6 }
  corpo(C, M, { ...B, h: 2.62, pend: 0.42, zoccolo: 0.02, base: chiara, fasce: { f: [{ a: 2.62, m: M.panna }, { m: ambra, sp: 0.1 }], d: [{ m: M.panna }], s: [{ m: M.panna }] }, ap: { f: [fin({ x: -3.0, y: 0.95, w: 1.25, h: 0.88 }), fin({ x: -0.95, y: 0.95, w: 1.25, h: 0.88 }), porta(1.55, { w: 1.05, h: 1.96, m: ambra, cornice: ambra }), fin({ x: 3.6, y: 0.95, w: 0.95, h: 0.88 })], d: [{ x: 0.4, y: 0.98, w: 3.4, h: 1.05, tipo: 'buia', cornice: ambra, p: 0.7, spalla: ambra }], s: [fin({ x: 1.2 })] }, muto: 'r', copri: { manto: bruna, neve: 0.5, sporto: 0.85, sf: 1.7, sfr: 0.3, sp: 0.3, legno: ambra, sotto: ambra, seme: 6, travetti: 0.62, saette: false } })
  yield
  C.entro(B.x, 0, 1.7, 0, () => {
    C.scritta("Ratschingser Stub'n", 3.7, -0.7, 2.845, 0.02, { colore: rosso, stile: 'gotica', alto: 0.155 })
    // Il cordolo e la capriata bassa: il monaco con i due puntoni sta nel vertice, fuori dal filo delle tavole.
    C.asta([-4.84, 3.24, 0.13], [4.84, 3.24, 0.13], 0.11, 0.17, ambra); C.asta([-1.7, 4.18, 0.16], [1.7, 4.18, 0.16], 0.12, 0.16, M.miele); C.asta([0, 4.2, 0.17], [0, 5.02, 0.17], 0.14, 0.16, M.miele, [0, 0, 1])
    for (const l of [-1, 1]) C.asta([l * 0.12, 4.26, 0.175], [l * 0.95, 4.72, 0.175], 0.1, 0.12, M.miele)
    C.in(1, () => {
      for (let x = -4.4; x < 4.6; x += 0.8) C.scatola(0.12, 0.15, 0.24, M.miele, x, 3.08, 0.09)
      for (const x of [-4.25, 2.6]) lanterna(C, M, x, 2.0, 0.025); menuMuro(C, M, 0.42, 1.3, 0.02, 'menu', 0.5)
      C.asta([0, 5.02, 0.24], [0, 4.94, 0.62], 0.035, 0.035, M.ferroA); C.tondo([0, 4.94, 0.62], [0, 4.82, 0.62], 0.05, M.ferroA, 8, 0.14, false); C.scatola(0.12, 0.05, 0.12, M.luce, 0, 4.84, 0.62)
    })
  })
  yield
  // Il banco all'aperto gira attorno allo spigolo: doghe verticali fra montanti, una croce nei due riquadri di testa, il piano che sporge.
  const banco = (L, crocette) => {
    const n = Math.round(L / 1.15), p = L / n
    C.asta([0, 1.62, 0], [L, 1.62, 0], 0.62, 0.075, { ...ambra, neve: 0.12 }); C.asta([0, 1.545, 0.24], [L, 1.545, 0.24], 0.05, 0.08, M.miele); C.asta([0, 0.64, 0.17], [L, 0.64, 0.17], 0.09, 0.13, M.vecchio)
    C.quad({ ...ambraV, neve: 0 }, [0, 0.58, 0.16], [L, 0.58, 0.16], [L, 1.58, 0.16], [0, 1.58, 0.16]); C.quad({ ...M.vecchioV, neve: 0 }, [L, 0.58, -0.2], [0, 0.58, -0.2], [0, 1.58, -0.2], [L, 1.58, -0.2])
    for (const x of [0, L]) C.scatola(0.06, 1.0, 0.36, ambra, x, 1.08, -0.02)
    for (let k = 0; k <= n; k++) C.asta([k * p, 0.58, 0.19], [k * p, 1.56, 0.19], 0.1, 0.07, ambra)
    C.in(1, () => { for (let k = 0; k < n; k++) { const a = k * p + 0.08, b = (k + 1) * p - 0.08; if (crocette.includes(k)) for (const l of [0, 1]) C.lista([l ? a : b, 0.76, 0.185 + l * 0.006], [l ? b : a, 1.48, 0.185 + l * 0.006], 0.1, 0.03, M.miele); else for (const y of [0.8, 1.44]) C.lista([a, y, 0.18], [b, y, 0.18], 0.07, 0.025, M.miele) } C.tondo([0.1, 0.86, 0.34], [L - 0.1, 0.86, 0.34], 0.026, M.ottone, 8) })
    C.tocca(L / 2, 0, L / 2, 0.22, { y: 0.592, sfuma: 0.18 })
  }
  C.entro(0.7, 0, 3.5, 0, () => banco(8.2, [0, 6]))
  C.entro(9.55, 0, 3.1, PI / 2, () => banco(3.4, [2]))
  C.in(1, () => { // nello sporto del bar gli scaffali col legno chiaro dietro il banco
    for (const y of [1.62, 2.0, 2.36]) C.scatola(0.24, 0.035, 3.2, ambra, 8.98, y, -1.7)
    for (let k = 0; k < 22; k++) { const y = 1.64 + 0.37 * (k % 2), z = -3.2 + k * 0.142, h = 0.2 + 0.07 * caso(k * 3.3); C.tondo([8.98, y, z], [8.98, y + h * 0.68, z], 0.034, [M.verdone, M.ambra, M.terracotta][k % 3], 7); C.tondo([8.98, y + h * 0.68, z], [8.98, y + h, z], 0.03, [M.verdone, M.ambra, M.terracotta][k % 3], 7, 0.012) }
  })
  yield
  camino(C, M, 1.9, -7.2, 6.2, 8.9); camino(C, M, -2.4, -10.2, 5.8, 8.2, { tipo: 'canna' }); camino(C, M, 7.0, -0.9, 3.4, 5.0, { lato: 0.55, m: M.crema, fuma: false }) // e la parabola sul corpo basso
  C.in(1, () => { C.tondo([8.6, 3.2, -2.6], [8.6, 4.5, -2.6], 0.03, M.zinco, 8); C.tondo([8.6, 4.5, -2.5], [8.63, 4.54, -2.36], 0.05, M.perla, 18, 0.36); C.asta([8.6, 4.36, -2.42], [8.62, 4.5, -1.95], 0.02, 0.02, M.zinco); C.scatola(0.07, 0.07, 0.1, M.ferroA, 8.62, 4.5, -1.93) })
  yield
  // il padiglione a vetri, al posto che ha nella veduta aerea: a destra della casa, un poco più indietro, con due grandi teli blu in mezzo
  C.pila.push(C.M4.clone()); C.M4.multiply(new THREE.Matrix4().makeRotationY(-0.2).setPosition(19.4, 0, -4.9))
  yield* padiglione(C, M, { ambra })
  C.M4 = C.pila.pop()
  yield
  terrazza(C, M, { x0: 10.1, x1: 15.6, z0: -6.6, z1: 3.2, piano: 'lastre' })
  for (const z of [-3.9, 0.2]) ombrellone(C, M, 12.6, z, { aperto: true, m: M.azzurro, m2: M.azzurro, r: 1.95, h: 2.75 })
  tavoli(C, M, [[12.6, -2.4], [12.4, 1.6]], { tipo: 'tondo', gente: 0.5, seme: 9 })
  yield
  // le file di panche da birreria sulla neve, fra il padiglione e la tettoia della cabinovia
  tavoli(C, M, [0, 1, 2, 3, 4].flatMap((k) => [[14.6 + k * 1.95, 2.9, Math.PI / 2], [14.2 + k * 1.95, 6, Math.PI / 2]]), { tipo: 'birra', y: 0.36, m: M.miele, gente: 0.22, seme: 21 })
  yield
  C.sentiero([[17.4, 1.2], [13, 5], [11.4, 10], [3, 13]], 2)
  yield
  terrazza(C, M, { x0: -8.9, x1: 10.1, z0: -3.1, z1: 9.4, piano: 'lastre', accesso: { quota: .41 }, varchi: [[-3.6, -0.6]] }) // un cortile selciato aperto sulla neve, senza ringhiera
  yield
  C.entro(-7.2, 0.57, -0.6, 0, () => C.in(2, () => { C.tondo([0, 0.9, 0], [0, 0.96, 0], 0.5, M.miele, 14); for (const w of [0.5, 2.6, 4.7]) C.entro(Math.sin(w) * 0.85, 0, Math.cos(w) * 0.85, 0, () => { C.tondo([0, 0, 0], [0, 0.66, 0], 0.03, M.ferro, 6); C.tondo([0, 0.66, 0], [0, 0.74, 0], 0.18, M.rosso, 10) }) })); botte(C, M, -7.2, -0.6, 0.57)
  yield
  const dehors = { ...M, arancioP: M.T('legno', 0xe9933d, { neve: 0.08, mosso: 0.06 }), verde: M.T('metallo', 0x22523b, { neve: 0.13 }) }
  tavoli(C, dehors, [[-6.6, 5.8], [1.6, 5.8], [5, 6.2], [-6.4, 8], [1.4, 8.1], [4.7, 8.1]], { tipo: 'birra', gente: 0.38, seme: 5 }); tavoli(C, M, [[-7.0, 2.4]], { tipo: 'tondo', gente: 0.4 }); for (const [x, z] of [[-4.9, 6.9], [7.9, 7.1]]) ombrellone(C, M, x, z, { aperto: true, m: M.tela, r: 1.7 })
  yield
  rastrelliera(C, M, 3.6, 10.6, 4.4, 3); rastrelliera(C, M, -6.8, 10.6, 3.4, 5); inPiedi(C, [[-1.8, 10.4, 2.7, 0.417], [-2.8, 5, 0.4, 0.57]], 8); lavagna(C, M, -0.1, 8.8, 0.57, -0.2); fungo(C, M, -4.2, 1.6); panca(C, M, -1.9, -2.6, 1.8, 0.57, 0, M.mieleP); alberello(C, M, -3.4, -2.6, 0.57, 1.3)
  return C.chiudi()
}

// ───────── Pizzeria zum Sepp: casa bianca col frontone largo sulla strada, due balconi miele, sotto le arcate di pietra; accanto la casa moderna
function* sepp(M) {
  const C = new Cantiere(), fin = (o) => ({ y: 0.9, w: 1.05, h: 1.3, cornice: M.miele, telaio: M.telaioLegno, ...o }), pf = (o) => ({ y: 0.1, w: 1.1, h: 2.1, cornice: M.miele, telaio: M.telaioLegno, davanzale: false, ...o }), y = 3.3
  yield
  // lo zoccolo di pietra con le arcate, e sopra la terrazza
  corpo(C, M, { x: -2.6, z: 0, w: 20.6, d: 14.6, y: 0.1, h: 3.2, pend: 0, copri: null, base: M.pietra, zoccolo: 0.1, fasce: [{ m: M.pietraChiara }], ap: { f: [-8, -4.9, -1.8, 1.3].map((x) => ({ x, y: 0.55, w: 2.2, h: 2.1, arco: 0.55, croce: [3, 1], telaio: M.telaioScuro, davanzale: false, p: 0.28, luce: true, tipo: 'vetrata' })).concat({ x: 4.4, y: 0.05, w: 1.4, h: 2.4, tipo: 'porta', m: M.vecchio, doppia: true }), s: fila(3, 4, { y: 1, w: 1, h: 1, telaio: M.telaioScuro }) } })
  yield
  C.quad(M.lastre, [-12.9, y + 0.02, 7.3], [7.7, y + 0.02, 7.3], [7.7, y + 0.02, 0], [-12.9, y + 0.02, 0]); C.scatola(20.9, 0.22, 0.5, M.pietraScura, -2.6, y - 0.05, 7.35)
  yield
  C.entro(0, 0, 0, 0, () => parapetto(C, M, [[-12.8, 7.2], [7.6, 7.2]], y + 0.02, { tipo: 'assi', m: M.miele, legno: M.miele, alto: 0.95, taglio: 'barocco' }))
  yield
  tavoli(C, M, [[-10.8, 5.4], [-7.8, 5.4], [-4.8, 5.4], [-1.8, 5.4]], { y: y + 0.04, gente: 0.35, m: M.mieleP, seme: 3 }); for (const x of [-9.6, -0.2]) ombrellone(C, M, x, 5.6, { y: y + 0.04 }); C.entro(-4.4, 0, 3.5, 0, () => { menuMuro(C, M, 1.1, y + 0.75, 0.02, 'menu', 0.6); lanterna(C, M, -0.85, y + 1.9, 0.02); lanterna(C, M, 0.85, y + 1.9, 0.02) })
  yield
  corpo(C, M, {
    x: -4.4, z: -2.2, w: 15.4, d: 11.4, y, h: 5.9, pend: 0.36, base: null, fasce: [{ m: M.intonaco }], ap: { f: [...[-5.6, -2.8].map((x) => pf({ x })), porta(0, { m: M.miele }), ...[2.8, 5.6].map((x) => pf({ x })), ...[-5.6, -2.8, 0, 2.8, 5.6].map((x) => pf({ x, y: 3.1 })), ...[-2.2, 2.2].map((x) => fin({ x, y: 6.35, w: 0.95, h: 1.1 }))], s: [0, 3].flatMap((q) => fila(3, 3.4, fin({ y: q + 0.95 }))), d: [3].flatMap((q) => fila(3, 3.4, fin({ y: q + 0.95 }))), r: [0, 3].flatMap((q) => fila(4, 3.4, fin({ y: q + 0.95 }))) },
    copri: { manto: M.scandoleScure, sporto: 1.5, sf: 2.4, sfr: 1.1, sp: 0.46, legno: M.miele, seme: 3, neve: 0.95 },
  })
  yield
  C.entro(-4.4, 0, 3.5, 0, () => { balcone(C, M, { y: y + 3.0, w: 14.6, p: 1.35, m: M.miele, legno: M.miele, fiori: 1, taglio: 'barocco' }); balcone(C, M, { y: y + 6.0, w: 7.6, p: 1.15, m: M.miele, legno: M.miele, fiori: 0.7, taglio: 'barocco' }); C.scritta('Pizzeria zum Sepp', 6.4, 0, y + 2.62, 0.04, { colore: '#7a2a12', serif: true, stile: 'gotica', alto: 0.1 }) })
  yield
  for (const [x, z] of [[-8, -3], [-6.6, -5], [-1.4, -4], [0.6, -1.4]]) camino(C, M, x, z, 10, 12.6, { lato: 0.7 })
  yield
  // la veranda di vetro
  C.entro(5.6, 0, 1.2, 0, () => {
    C.impronta(0, 0, 4.6, 6.4)
    for (const x of [-2.2, -0.75, 0.75, 2.2]) {
      C.scatola(0.1, 2.5, 0.1, M.bianco, x, y + 1.25, 3.1)
      C.asta([x, y + 2.55, 3.1], [x, y + 3.3, -3], 0.09, 0.13, M.bianco)
    }
    // Il palo d'angolo è già nella fila di fronte.
    for (const z of [-1.4, 0.8]) C.scatola(0.1, 2.6, 0.1, M.bianco, 2.2, y + 1.3, z)
    C.quad(M.lastra, [-2.2, y, 3.1], [2.2, y, 3.1], [2.2, y + 2.5, 3.1], [-2.2, y + 2.5, 3.1])
    C.quad(M.lastra, [2.2, y, 3.1], [2.2, y, -3], [2.2, y + 2.5, -3], [2.2, y + 2.5, 3.1])
    chiudiVeranda(C, M, y)
    C.entro(0, 0, -3, 0, () => coltre(C, M, { a0: -2.3, a1: 2.3, b0: 0, b1: 6.2, base: (a, z) => y + 3.36 - z * 0.122, sp: 0.22, seme: 3 }))
    tavoli(C, M, [[0, 1], [0, -1.4]], { y, gente: 0.6, m: M.mieleP })
  })
  yield
  yield* casaOspiti(C, M)
  yield
  C.sentiero([[1.8, 7.8], [1.8, 11]], 2.2); inPiedi(C, [[3.5, 9.7, 2.4, 0], [2.2, 9.9, -2.4, 0]], 2); alberello(C, M, 0.7, 7.9, 0.24); alberello(C, M, 2.9, 7.9, 0.24); lavagna(C, M, 4.6, 8.6, -0.1, 0.2)
  return C.chiudi()
}

// ───────── Tenne Lodges, su due file come dalla veduta aerea 42 del comprensorio: al livello della strada un piano di pilastroni di pietrame coi vani scuri;
// sopra, a sbalzo, i fienili a scandole con la loggia a tutta altezza e i pali di larice. Davanti due frontoni gemelli, i ballatoi, il frontone grande,
// due più stretti, il cubo di vetro e, arretrato, l'ultimo; dietro, un piano più su, altri tre. Il corpo piano che li lega e il retro sono stimati.
function* tenne(M) {
  const C = new Cantiere(), S = M.T('scandole', 0x9a7056), pal = M.T('legno', 0xd3a16a), P = 0.84, passo = 2.9, B = 4.3, SU = B + 5.5
  /** Un fienile: `B` è la quota del suo primo pavimento, la facciata piatta sta a z + d/2. */
  const fienile = (x, z, w, h, livelli, o = {}) => {
    const d = o.d ?? 12, L = o.y ?? B, k0 = o.piani ?? 1, lato = [k0 - 1, k0].filter((k) => k >= 0)
    corpo(C, M, { x, z, w, d, quota: null, y: L, h, pend: P, giu: 0.25, base: S, zoccolo: 0.02, fasce: [{ m: S }], muto: 'f', ap: { r: [0, 1].flatMap((k) => fila(2, w / 2.4, { y: k * passo + 0.9, w: 1.1, h: 1.3, cornice: M.miele })), d: lato.flatMap((k) => fila(3, 3.4, { y: k * passo + 0.9, w: 0.9, h: 1.3, cornice: M.miele })), s: lato.flatMap((k) => fila(3, 3.4, { y: k * passo + 0.9, w: 0.9, h: 1.3, cornice: M.miele })) }, copri: { manto: M.scandoleArdesia, sporto: 0.16, sf: 0.16, sfr: 0.6, sp: 0.36, legno: S, seme: x, saette: false, neve: 0.95, pluviali: false, ghiaccio: 0.35, travetti: 0 } })
    C.entro(x, 0, z + d / 2, 0, () => loggiaTenne(C, M, { x, w, h, L, P, livelli, S, pal }))
  }
  /** Il piano terra: pilastroni di pietrame, dietro i vani scuri e le vetrate, sopra la trave. */
  const terra = (x0, x1, z, prof, vani, giu = 0, capi = [1.4, 1.4]) => { // `capi` = quanto sono larghi i pilastri alle due testate
    const w = x1 - x0, y1 = B - 0.05; C.entro((x0 + x1) / 2, giu, z, 0, () => {
      C.impronta(0, -prof / 2, w, prof); C.scatola(w + 0.3, 0.45, 1.1, M.vecchio, 0, y1 - giu - 0.2, -0.5); C.quad(M.vecchio, [-w / 2, y1 - giu - 0.4, -prof], [w / 2, y1 - giu - 0.4, -prof], [w / 2, y1 - giu - 0.4, 0], [-w / 2, y1 - giu - 0.4, 0])
      const n = vani.length, L = w / n; for (let k = 0; k <= n; k++) { const u = -w / 2 + k * L, l = k % n ? 1.1 : capi[k ? 1 : 0]; pilastroTenne(C, M, Math.max(-w / 2 + l / 2, Math.min(w / 2 - l / 2, u)), l, y1 - giu) }
      vani.forEach((v, k) => C.entro(-w / 2 + (k + 0.5) * L, 0, v === 'garage' ? -1.4 : -2.4, 0, () => { const l = L + 0.1, h = y1 - giu - 0.3; faccia(C, M, { w: l, y0: 0, cima: [[-l / 2, h], [l / 2, h]], fasce: [{ m: v === 'muro' ? M.pietraGrigia : M.antracite }], ap: v === 'garage' ? [{ x: 0, y: 0, w: l - 1.5, h: 2.7, tipo: 'garage', m: M.vecchio }] : v === 'vetro' ? [{ x: 0, y: 0.15, w: l - 1.3, h: h - 0.6, tipo: 'vetrata', croce: [Math.max(2, Math.round(l / 1.4)), 1], telaio: M.telaioScuro, luce: true }] : v === 'porta' ? [{ x: 0, y: 0, w: 2, h: 2.5, tipo: 'porta', doppia: true, m: M.miele, cornice: pal }] : [] }) }))
      for (const l of [-1, 1]) C.quad(M.pietraGrigia, ...(l > 0 ? [[w / 2, -2, 0], [w / 2, -2, -prof], [w / 2, y1 - giu, -prof], [w / 2, y1 - giu, 0]] : [[-w / 2, -2, -prof], [-w / 2, -2, 0], [-w / 2, y1 - giu, 0], [-w / 2, y1 - giu, -prof]])); C.quad(M.pietraGrigia, [w / 2, -2, -prof], [-w / 2, -2, -prof], [-w / 2, y1 - giu, -prof], [w / 2, y1 - giu, -prof])
    })
  }
  yield
  terra(-33.8, -15.7, 1.6, 11, ['garage', 'muro', 'garage', 'garage']); terra(-15.7, -11.2, 0.4, 9, ['porta'], 0, [0.4, 0.5]); terra(-11.2, -0.1, 0.4, 11, ['vetro', 'vetro'], 0, [0.6, 0.8])
  yield
  terra(-0.1, 9.35, 0.8, 12, ['vetro', 'vetro'], 0, [0.6, 0.6]); terra(9.35, 13.85, 0.8, 12, ['porta'], 0, [0.5, 0.5]); terra(13.85, 23.3, 0.8, 12, ['vetro', 'vetro'], 0, [0.6, 1.4])
  yield
  fienile(-29.4, -3.9, 8.4, 5.6, 2); fienile(-20.4, -2.9, 9.4, 6.0, 3, { d: 11 }); yield; fienile(-5.9, -5.4, 11.2, 6.6, 3, { d: 13.6 }); fienile(4.55, -3.6, 7.4, 5.3, 2, { d: 9.2 }); fienile(12.55, -3.6, 7.8, 5.5, 2, { d: 9.2 })
  yield
  // i ballatoi fra i gemelli e il frontone grande: due piani di porte finestre arretrate, assi in piedi rustiche, sopra il tetto piano con la neve
  C.entro(-13.6, 0, 0, 0, () => {
    const w = 4.36
    C.entro(0, 0, -2.2, 0, () => faccia(C, M, { w, y0: B - 0.3, cima: [[-w / 2, B + 5.9], [w / 2, B + 5.9]], fasce: [{ m: S }], ap: [0, 1].flatMap((k) => [-1.05, 1.05].map((x) => ({ x, y: B + 0.05 + k * passo, w: 1.7, h: 2.25, tipo: 'vetrata', croce: [2, 1], telaio: M.telaioScuro, luce: k === 0 }))) }))
    for (const k of [0, 1]) { C.scatola(w, 0.2, 2.5, M.vecchio, 0, B + k * passo - 0.08, -1.0); C.scatola(w, 0.03, 2.3, M.vecchioP, 0, B + k * passo + 0.03, -1.05); C.asta([-w / 2, B + 0.06 + k * passo, 0.2], [w / 2, B + 0.06 + k * passo, 0.2], 0.1, 0.12, pal); C.asta([-w / 2, B + 0.86 + k * passo, 0.16], [w / 2, B + 0.86 + k * passo, 0.16], 0.06, 0.09, pal); for (let u = -w / 2 + 0.08; u < w / 2; u += 0.17) C.asta([u, B - 0.02 + k * passo, 0.22], [u + 0.03 * caso(u * 9), B + 0.94 + k * passo + 0.12 * caso(u * 7 + k), 0.22], 0.14, 0.03, k ? pal : M.miele, [0, 0, 1]) }
    C.scatola(w, 0.34, 2.9, M.vecchio, 0, B + 5.95, -0.85); C.scatola(w, 0.3, 8, S, 0, B + 5.95, -6); cuscino(C, M, w, 0.34, 9.6, 0, B + 6.1, -4.3)
  })
  yield
  // il cubo di scandole e vetro, i giunti fra i frontoni
  raccordiTenne(C, M, S, B, [[-0.32, 0.88], [8.22, 8.68], [16.42, 17.0]])
  C.entro(20.1, 0, -4.6, 0, () => {
    corpo(C, M, { x: 0, z: 0, w: 6.4, d: 9, y: B, h: 5.6, quota: null, pend: 0, copri: null, base: null, fasce: [{ m: S }], ap: { f: [{ x: 0, y: 0.5, w: 5.2, h: 4.4, tipo: 'vetrata', croce: [4, 2], telaio: M.telaioScuro, luce: true, p: 0.5 }], d: [{ x: 1.6, y: 0.5, w: 4.6, h: 4.4, tipo: 'vetrata', croce: [3, 2], telaio: M.telaioScuro, luce: true, p: 0.5 }] } })
    coltre(C, M, { a0: -3.3, a1: 3.3, b0: -4.6, b1: 4.6, base: () => B + 5.62, sp: 0.42, seme: 5 }); C.scatola(6.7, 0.24, 9.4, M.vecchio, 0, B + 5.6, 0)
  })
  yield
  // a destra il terreno scende: la rampa del garage nel muro di pietra e, più indietro, l'ultimo frontone
  terra(23.4, 37, -3.4, 12, ['garage', 'vetro', 'vetro'], -0.7); C.quad(M.vecchioP, [23.4, B - 0.02, -3.4], [37, B - 0.02, -3.4], [37, B - 0.02, -15], [23.4, B - 0.02, -15]); parapetto(C, M, [[23.5, -3.5], [27.6, -3.5]], B, { m: M.larice, legno: M.vecchio, taglio: 'barocco' })
  yield
  fienile(32.2, -9.2, 8.8, 5.6, 2, { d: 12 })
  // a sinistra la casetta bassa
  C.impronta(-37.2, -4.4, 5.6, 8); corpo(C, M, { x: -37.2, z: -4.4, w: 5.6, d: 8, quota: null, y: 2.3, h: 2.7, giu: 3.6, pend: P, base: M.pietraGrigia, zoccolo: 0.02, fasce: [{ m: S }], ap: { f: [{ x: 0, y: 0.7, w: 2.2, h: 1.5, telaio: M.telaioScuro, cornice: pal }] }, copri: { manto: M.scandoleArdesia, sporto: 0.16, sf: 0.16, sfr: 0.3, sp: 0.36, legno: S, seme: 3, saette: false, neve: 0.95, pluviali: false, ghiaccio: 0.35, travetti: 0 } })
  yield
  // la seconda fila: il corpo piano infilato nel pendio, con la neve sopra, e i tre frontoni che ne escono
  C.impronta(-3, -15.4, 60, 10.4); corpo(C, M, { x: -3, z: -15.4, w: 60, d: 10.4, y: 0, h: SU - 0.12, giu: 1, quota: null, pend: 0, copri: null, base: M.pietraGrigia, zoccolo: 0.3, fasce: [{ m: S }], muto: 'f', ap: {} })
  C.quad(S, [-33, B, -10.2], [27, B, -10.2], [27, SU - 0.12, -10.2], [-33, SU - 0.12, -10.2]); C.scatola(60.3, 0.26, 10.7, M.vecchio, -3, SU - 0.16, -15.4); for (let k = 0; k < 6; k++) cuscino(C, M, 10.04, 0.36, 10.4, -28 + k * 10, SU - 0.04, -15.4)
  yield
  fienile(-26.6, -16.2, 7.6, 4.9, 2, { d: 9, y: SU }); fienile(-16.6, -16.4, 9.8, 5.2, 2, { d: 10, y: SU }); yield; fienile(6.6, -16.2, 9, 5.0, 2, { d: 9, y: SU })
  yield
  for (const [x, z] of [[-10.4, -12.6], [0.4, -12.8], [19, -13]]) camino(C, M, x, z, SU - 0.2, SU + (x < 15 ? 4.4 : 2), { lato: 0.8, m: S })
  yield
  // lo spiazzo: la targa scura col nome, l'isola col mugo dentro il cordolo, lo steccatino, i tavoli del pianterreno
  C.entro(-13.4, 0, -2, 0, () => { for (const l of [-1, 1]) lanterna(C, M, l * 1.45, 1.75, 0.02) })
  C.entro(1.6, 0, 9.6, 0, () => targaTenne(C, M))
  yield
  C.entro(-7.6, 0, 7.6, 0, () => { C.tondo([0, -0.4, 0], [0, 0.28, 0], 2.1, M.conci, 16); cuscino(C, M, 3.4, 0.3, 3.4, 0, 0.26, 0); for (let k = 0; k < 5; k++) { const w = k * 1.26, q = 0.5 + 0.5 * caso(k); for (const f of [0, PI / 2]) C.entro(Math.sin(w) * 1.1, 0.3, Math.cos(w) * 1.1, f + k, () => C.in(2, () => C.ritaglia(M.stampa, 'cassetta', [-0.8, 0.1, 0], [0.8, 0.1, 0], [0.8, 0.5 + q, 0], [-0.8, 0.5 + q, 0]))) } })
  yield
  steccato(C, M, [[-20, 10.4], [-12, 10.6]], 0, { alto: 0.7 }); steccato(C, M, [[8, 10.2], [16, 9.6]], -0.3, { alto: 0.7 }); tavoli(C, M, [[-9.4, 4], [-5.6, 4], [5, 4.6], [16.4, 4.6]], { gente: 0.4, y: 0.1 }); for (const x of [-7.5, 18.4]) ombrellone(C, M, x, 4.3, { y: 0.1, aperto: true, m: M.telaCrema })
  yield
  for (const [x, z] of [[-15.4, 2.2], [-11.3, 1.8], [9.3, 2.3], [13.9, 2.3]]) alberello(C, M, x, z, 0.1, 1.7); sciPiantati(C, M, 3.4, 5.4, 6, 0.4, 2, 0.05); inPiedi(C, [[2.6, 4.4, 0.6, 0.1], [0.8, 4.8, 2.6, 0.1]], 1); C.sentiero([[-13.4, 1], [-11.6, 5], [-3.6, 7], [-2.4, 12]], 2.4); C.sentiero([[11.6, 1.6], [10, 6], [5.4, 12]], 2.2)
  return C.chiudi()
}

/** La capanna dei pendii d'allenamento: legno scuro, terrazza raccolta. */
function* capanna(M) {
  const C = new Cantiere(), fin = (o) => ({ y: 0.9, w: 0.95, h: 1.1, cornice: M.miele, ante: M.miele, telaio: M.telaio, ...o })
  yield
  corpo(C, M, { x: 0, z: -0.8, w: 11, d: 8, h: 2.85, pend: 0.48, fasce: [{ a: 1.0, m: M.pietra }, { a: 2.85, m: M.vecchio, tronchi: 0.13 }, { m: M.legnoV, sp: 0.06 }], ap: { f: [porta(0, { m: M.scuro, cornice: M.miele }), fin({ x: -3.6, fiori: 1 }), fin({ x: 3.6, fiori: 1 }), fin({ x: -1.4, y: 3.5, w: 0.8, h: 0.9 }), fin({ x: 1.4, y: 3.5, w: 0.8, h: 0.9 })], s: fila(2, 3, fin({})), d: fila(2, 3, fin({})), r: fila(2, 4, fin({})) }, copri: { manto: M.scandoleGrigie, sporto: 1.1, sf: 1.7, sp: 0.55, legno: M.vecchio, seme: 3 } })
  yield
  C.entro(0, 0, 3.2, 0, () => { balcone(C, M, { y: 3.5, w: 6.4, p: 1, m: M.miele, legno: M.vecchio, fiori: 0.8 }) }); camino(C, M, 2.4, -2, 4.6, 7, { m: M.pietra, lato: 0.9 })
  yield
  terrazza(C, M, { x0: -8.6, x1: 8.6, z0: 3.2, z1: 9.4, m: M.vecchioP, recinto: { tipo: 'stanghe', m: M.miele, legno: M.vecchio }, varchi: [[-1.4, 1.4]] }); tavoli(C, M, [[-6, 5.6], [-3.4, 7.6], [4, 5.6], [6.4, 7.8]], { gente: 0.4, seme: 2 }); ombrellone(C, M, -4.8, 7, { aperto: true, m: M.rosso, m2: M.tela }); ombrellone(C, M, 5.2, 7)
  yield
  sciPiantati(C, M, 2.4, 10.2, 9, 0.4, 5, 0.05); rastrelliera(C, M, -5, 10.2, 4, 3); lucine(C, M, [-8.4, 3.4, 9.2], [8.4, 3.4, 9.2], 22, 0.5); for (const x of [-8.5, 8.5]) C.scatola(0.12, 3, 0.12, M.vecchio, x, 2, 9.3)
  return C.chiudi()
}

/** I modelli: ognuno si monta a passi (un `yield` fra un pezzo e l'altro), così chi scia non sente lo scatto. */
export const VERI = {
  Kalcheralm: kalcher, Saxnerhütte: saxner, Waldhütte: waldhuette, 'Midls Kostn': midls, 'Wasserfaller Alm': wasserfaller, Edelweisshütte: edelweiss, 'Panorama-Hütte': panorama,
  Jaufenalm: jaufenalm, Enzianhütte: enzian, 'Bergrestaurant Rinneralm': rinneralm, Flecknerhütte: fleckner, "Ratschingser Stub'n": stubn, 'Pizzeria zum Sepp': sepp, 'Tenne Lodges': tenne, capanna,
}
