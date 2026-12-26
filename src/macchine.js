// Le macchine della pista, rifatte come si vedono da due passi: cannone a ventola, lancia, gatto delle nevi, motoslitta, toboga di soccorso.
// Ogni funzione è un generatore: costruisce attorno all'origine (il davanti guarda +z) e ogni tanto cede il passo, così si fa a fette mentre si scia.
import { tipografia } from './sostanze.js'
import { cerchio, targa } from './banco.js'
import { cingolo } from './cingoli.js'
import { logoIn, stampaMarca } from './stampe-marche.js'
import { SCI, foglioAttrezzo, formaSci } from './attrezzi-grafiche.js'
import { sceltaGente } from './attrezzi-gente.js'

const PI = Math.PI, font = (px, peso = 800) => `${peso} ${px}px "Barlow Condensed", "Arial Narrow", sans-serif`
const T = (chiave, w, h, f) => tipografia().zona(chiave, w, h, f)
/** Una scritta su un fondo, larga quanto serve. */
export const scritta = (testo, w, h, fondo, colore, { px = h * 0.72, peso = 800, corsivo = false, orlo = null } = {}) => T(`m${testo}|${w}|${h}|${fondo}|${colore}`, w, h, (x) => {
  x.fillStyle = fondo; x.fillRect(0, 0, w, h); if (orlo) { x.strokeStyle = orlo; x.lineWidth = h * 0.06; x.strokeRect(h * 0.06, h * 0.06, w - h * 0.12, h - h * 0.12) }
  x.fillStyle = colore; x.font = (corsivo ? 'italic ' : '') + font(px, peso); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(testo, w / 2, h * 0.54, w * 0.92)
})
const pericolo = () => T('triangolo', 64, 64, (x) => { x.fillStyle = '#d9a514'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#17181a'; x.beginPath(); x.moveTo(32, 6); x.lineTo(60, 56); x.lineTo(4, 56); x.fill(); x.fillStyle = '#e9b41a'; x.beginPath(); x.moveTo(32, 15); x.lineTo(53, 52); x.lineTo(11, 52); x.fill(); x.fillStyle = '#17181a'; x.beginPath(); x.moveTo(35, 21); x.lineTo(25, 37); x.lineTo(32, 37); x.lineTo(28, 49); x.lineTo(40, 32); x.lineTo(33, 32); x.fill() })
const manopole = () => T('quadro', 128, 176, (x) => { // la porta del quadro: spie, tasti, etichette
  x.fillStyle = '#d4d6d3'; x.fillRect(0, 0, 128, 176); x.fillStyle = '#15191e'; x.fillRect(14, 16, 100, 52); x.fillStyle = '#5fc7a4'; x.fillRect(20, 22, 88, 26); x.fillStyle = '#0c2b22'; x.font = font(20, 700); x.fillText('-6,4°  82%', 24, 42)
  for (const [i, c] of ['#1f9a4a', '#c22a22', '#d99a16'].entries()) { x.fillStyle = '#555b60'; x.beginPath(); x.arc(30 + i * 34, 92, 12, 0, 7); x.fill(); x.fillStyle = c; x.beginPath(); x.arc(30 + i * 34, 92, 9, 0, 7); x.fill() }
  x.fillStyle = '#7b8084'; x.fillRect(16, 118, 96, 2); x.fillStyle = '#23282d'; x.font = font(15, 600); x.fillText('BUFERA 60 · 400 V', 18, 138); x.fillText('Vorsicht · Attenzione', 18, 158, 96)
})

/** Il piede comune di cannoni e lance: palo zincato, flangia bullonata, materasso allacciato, neve attorno. */
function piede(B, alto, colore) {
  B.con('#b9bfc4', 'zinco', 0.25).palo(0, 0, -0.4, alto, 0.105, 16)
  B.tornio([[0.24, 0.02], [0.245, 0.03], [0.245, 0.055], [0.23, 0.065], [0.12, 0.065]], 20)
  for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283 + 0.3; B.bullone(Math.cos(a) * 0.19, 0.07, Math.sin(a) * 0.19, 0.018, [-PI / 2, 0, 0]) }
  // materasso: spicchi di gommapiuma cuciti, un po' schiacciati, chiusi da tre cinghie
  const h = 2.16, y0 = -0.2, CINGHIE = [0.294, 0.586, 0.88], r = (a, v) => 0.285 + 0.016 * Math.abs(Math.sin(a * 4)) - CINGHIE.reduce((s, c) => s + 0.016 * Math.exp(-(((v - c) / 0.028) ** 2)), 0) - 0.03 * (Math.max(0, v - 0.95) / 0.05) ** 2 - 0.03 * (Math.max(0, 0.05 - v) / 0.05) ** 2
  B.con(colore, 'materasso', 0.35).griglia(B.tondo(40), B.grado > 1 ? 34 : 10, (u, v) => { const a = u * 2 * PI, R = r(a, v); return [Math.cos(a) * R, y0 + v * h, Math.sin(a) * R] }, { giro: true, rovescia: true, metri: [1.8, h] })
  B.tornio([[0.265, y0 + h - 0.004], [0.12, y0 + h - 0.012]], 24)
  if (B.grado) for (const v of CINGHIE) { B.con('#1b1d20', 'tessuto').tornio([[0.287, y0 + v * h - 0.022], [0.292, y0 + v * h - 0.02], [0.292, y0 + v * h + 0.02], [0.287, y0 + v * h + 0.022]], 28); B.con('#aeb4b8', 'alluminio').scatola([0.07, 0.055, 0.016], [0.11, y0 + v * h, 0.272], [0, 0.38, 0], 0.006) }
  B.con('#ffffff', 'pvc', 0.2).etichetta(stampaMarca('bufera', 256, 72, { fondo: colore, colore: '#f1f2ee', filo: '#8fe3ff' }), 0.306, -0.62, 0.62, 1.22, 1.52)
  B.cumulo(0, 0, 0.95, 0.17, 0.27, 2.2, 4)
}

/** Il cannone a ventola, sul palo: bocca con la corona degli ugelli, girante, griglia dietro, quadro elettrico, manichette. */
export function* ventola(B) {
  const GIALLO = '#d9a21c', NERO = '#1c1f22'
  piede(B, 2.42, '#1c3f78'); yield
  // ralla e forcella
  B.con('#6f767b', 'zinco').tornio([[0.12, 2.32], [0.2, 2.34], [0.2, 2.34], [0.2, 2.42], [0.23, 2.42], [0.23, 2.42], [0.23, 2.48], [0.2, 2.5], [0, 2.5]], 22)
  B.con(NERO, 'vernice', 0.5).scatola([0.42, 0.1, 0.26], [0, 2.55, 0], null, 0.02)
  for (const l of [-1, 1]) { B.curvo([[l * 0.12, 2.56, 0], [l * 0.42, 2.58, 0], [l * 0.6, 2.66, 0], [l * 0.655, 2.82, 0], [l * 0.655, 3.28, 0]], 0.052, 10); B.con('#8b9297', 'zinco', 0.3).tornio([[0, 0.05], [0.05, 0.05], [0.09, 0.035], [0.09, 0.035], [0.09, -0.06], [0.07, -0.07]], 16, [l * 0.67, 3.2, 0], [0, 0, -l * PI / 2]); B.bullone(l * 0.725, 3.2, 0, 0.03, [0, l * PI / 2, 0]); B.con(NERO, 'vernice', 0.5) }
  B.con('#a9afb4', 'alluminio').tubo([[0.3, 2.62, -0.3], [0.3, 2.94, -0.46]], 0.028, 8); B.con('#2a2d30', 'vernice').tubo([[0.3, 2.58, -0.26], [0.3, 2.78, -0.38]], 0.044, 8) // il martinetto dell'alzo
  yield
  yield* B.dentro([0, 3.2, 0], [-0.3, 0, 0], function* () {
    // la botte: bordo dietro a tromba, corpo che si stringe, labbro davanti, e la pelle interna
    B.con(GIALLO, 'vernice', 0.75).tornio([[0.50, -0.86], [0.585, -0.85], [0.6, -0.82], [0.59, -0.79], [0.55, -0.74], [0.535, -0.6], [0.525, -0.3], [0.525, -0.3], [0.532, -0.29], [0.532, -0.25], [0.525, -0.24], [0.525, -0.24], [0.505, 0.1], [0.475, 0.5], [0.475, 0.5], [0.483, 0.51], [0.483, 0.55], [0.474, 0.56], [0.465, 0.72]], 36, [0, 0, 0], [PI / 2, 0, 0])
    B.con('#3b3e40', 'vernice').tornio([[0.435, 0.8], [0.44, 0.6], [0.485, -0.2], [0.505, -0.6], [0.5, -0.86]], 30, [0, 0, 0], [PI / 2, 0, 0]); yield
    // corona: tre tubi d'acqua e gli ugelli d'ottone, inclinati verso il centro
    B.con('#aab0b4', 'alluminio', 0.2); for (const [R, z] of [[0.475, 0.72], [0.478, 0.79], [0.47, 0.86]]) B.anello(R, 0.036, [0, 0, z], null, 40, 8)
    B.con('#aab0b4', 'alluminio', 0.2).tornio([[0.44, 0.885], [0.455, 0.9], [0.49, 0.89], [0.5, 0.87]], 36, [0, 0, 0], [PI / 2, 0, 0])
    if (B.grado > 1) for (let c = 0; c < 3; c++) for (let k = 0; k < 20; k++) { const a = (k + c / 3) / 20 * 2 * PI, R = 0.452 - c * 0.004; B.con(c === 1 ? '#c9cdd0' : '#b88a3a', 'alluminio').tornio([[0.016, 0], [0.016, 0.022], [0.009, 0.03], [0.006, 0.03]], 6, [Math.cos(a) * R, Math.sin(a) * R, 0.73 + c * 0.07], [0.6 * 0, 0, a + PI / 2]) }
    yield
    // girante, raddrizzatori e motore al centro
    B.con('#2b2e31', 'vernice').tornio([[0, 0.62], [0.05, 0.6], [0.1, 0.5], [0.135, 0.36], [0.14, 0.3], [0.14, -0.4], [0.12, -0.5], [0.06, -0.56], [0, -0.57]], 20, [0, 0, 0], [PI / 2, 0, 0])
    const pale = B.grado ? 1 : 0; if (pale) for (let k = 0; k < 11; k++) { const a = k / 11 * 2 * PI; B.con('#b98c1e', 'vernice'); B.qui([0, 0, 0.32], [0, 0, a], () => B.griglia(1, 3, (u, v) => [0.13 + u * 0.33, Math.sin((v - 0.5) * 1.1) * 0.05, (v - 0.5) * 0.3], { metri: [0.33, 0.3] })) }
    if (pale) for (let k = 0; k < 9; k++) { const a = k / 9 * 2 * PI + 0.2; B.con('#8f969b', 'alluminio'); B.qui([0, 0, -0.45], [0, 0, a], () => B.griglia(3, 3, (u, v) => { const g = 0.85 - u * 0.45, l = (v - 0.5) * (0.24 - u * 0.05); return [0.12 + u * 0.36, Math.cos(g) * l + 0.02 * Math.sin(v * 3), Math.sin(g) * l] }, { metri: [0.36, 0.24] })) }
    yield
    // la griglia di dietro, bombata
    B.con('#23262a', 'vernice', 0.15); const bomba = (r) => -0.88 - 0.13 * (1 - (r / 0.56) ** 2); if (B.grado) { for (let r = B.grado > 1 ? 0.07 : 0.14; r < 0.565; r += B.grado > 1 ? 0.07 : 0.14) B.anello(r, 0.0055, [0, 0, bomba(r)], null, 26, 4); for (let k = 0; k < 10; k++) { const a = k / 10 * PI * 2; B.tubo([0.03, 0.2, 0.38, 0.55].map((r) => [Math.cos(a) * r, Math.sin(a) * r, bomba(r) - 0.006]), 0.007, 4, { tappi: false }) } }
    else B.disco(0.55, [0, 0, -0.86], [0, PI, 0])
    // compressore appeso sotto, con le alette, e la maniglia per puntarlo
    B.con(NERO, 'vernice', 0.3).scatola([0.44, 0.24, 0.52], [0, -0.66, -0.36], null, 0.03); if (B.grado > 1) for (let k = 0; k < 9; k++) B.scatola([0.46, 0.2, 0.012], [0, -0.66, -0.56 + k * 0.05], null, 0.003)
    B.con('#a9afb4', 'alluminio').curvo([[-0.3, 0.1, -0.86], [-0.34, 0.1, -1.05], [0.34, 0.1, -1.05], [0.3, 0.1, -0.86]].map(([x, y, z]) => [x * 1.5, y, z]), 0.016, 7)
    // il nome sui fianchi e il faro da lavoro
    const nome = stampaMarca('bufera', 320, 80, { fondo: GIALLO, colore: '#17233a', filo: '#fff7df' }); B.con('#ffffff', 'vernice'); for (const l of [-1, 1]) B.qui([0, 0, 0], [PI / 2, 0, 0], () => B.griglia(8, 2, (u, v) => { const t = l > 0 ? 1 - v : v, z = l > 0 ? 0.44 - u * 0.62 : -0.18 + u * 0.62, R = 0.4835 + (0.5 - z) * 0.071 + 0.003, a = l * (PI / 2) + (0.5 - t) * 0.42; return [Math.sin(a) * R, z, Math.cos(a) * R] }, { zona: nome, rovescia: false }))
    B.con(NERO, 'vernice', 0.6).scatola([0.16, 0.1, 0.07], [0.2, 0.62, 0.42], [-0.1, 0, 0], 0.014); B.con('#e9edf0', 'vetro').scatola([0.135, 0.075, 0.01], [0.2, 0.62, 0.458], [-0.1, 0, 0], 0.003)
    B.con('#eef2f9', 'neve').griglia(12, 18, (u, v) => { const z = -0.8 + v * 1.36, a = (u - 0.5) * 1.75 * (0.8 + 0.2 * Math.sin(v * 9 + 1)), k = Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2)) * Math.sqrt(Math.max(0, 1 - Math.max(0, Math.abs(2 * v - 1) - 0.75) ** 2 * 16)), R = 0.518 + (z < -0.6 ? (-0.6 - z) * 0.22 : (0.2 - Math.max(0.0, z)) * 0.06) + 0.082 * k * (0.85 + 0.2 * Math.sin(z * 6 + a * 3)); return [Math.sin(a) * R, Math.cos(a) * R, z] }, { metri: [0.9, 1.4], rovescia: true })
  }); yield
  // quadro elettrico, manichetta dell'acqua, cavi
  B.con('#cfd2cf', 'vernice', 0.5).scatola([0.42, 0.6, 0.24], [0, 1.75, -0.47], [0, PI, 0], 0.012, { davanti: manopole() }); B.con('#8b9297', 'zinco').scatola([0.46, 0.02, 0.29], [0, 2.065, -0.48], [-0.08, 0, 0], 0.004); B.cappello([0.42, 0.25], [0, 2.075, -0.48], [-0.08, 0, 0], 0.06, 5)
  B.con('#8b9297', 'zinco'); for (const y of [1.55, 1.95]) B.scatola([0.05, 0.05, 0.22], [0, y, -0.27], null, 0.006)
  B.con('#ffffff', 'rifrangente').scatola([0.1, 0.1, 0.003], [0.13, 1.58, -0.593], [0, PI, 0], 0.001, { davanti: pericolo() })
  B.con('#17191b', 'gomma', 0.3).curvo([[0.34, 0.14, -0.53], [0.342, 0.15, -0.43], [0.36, 0.3, -0.34], [0.385, 0.7, -0.31], [0.38, 1.3, -0.3], [0.42, 2.1, -0.24], [0.52, 2.7, -0.1], [0.56, 3.05, 0.25], [0.53, 3.35, 0.66]], 0.034, 9)
  B.con('#17191b', 'gomma', 0.2).curvo([[-0.12, 2.05, -0.45], [-0.2, 2.3, -0.42], [-0.18, 2.62, -0.42], [-0.05, 2.62, -0.46]], 0.016, 6); B.curvo([[-0.14, 1.44, -0.46], [-0.18, 1.0, -0.42], [-0.3, 0.4, -0.5], [-0.42, 0.0, -0.75]], 0.018, 6)
  // l'idrante che esce dalla neve
  B.con('#b0281f', 'vernice', 0.8).tornio([[0.1, -0.55], [0.1, 0.26], [0.13, 0.27], [0.13, 0.3], [0.09, 0.34], [0, 0.36]], 14, [0.36, 0, -0.72]); B.con('#8b9297', 'alluminio').tornio([[0.045, 0], [0.05, 0.09], [0.045, 0.1]], 10, [0.34, 0.14, -0.62], [PI / 2, 0, 0]); B.cumulo(0.36, -0.72, 0.4, 0.07, 0.1, 4, 4)
}

/** La lancia: asta alta undici passi su un cardine, contrappeso, manichette fascettate, testa con le corone d'ugelli. */
export function* lancia(B) {
  piede(B, 2.2, '#1c3f78'); yield
  B.con('#8b9297', 'zinco', 0.3).tornio([[0.17, 2.185], [0.175, 2.19], [0.175, 2.212], [0.17, 2.217], [0, 2.217]], 24); for (let k = 0; k < (B.grado > 1 ? 8 : 0); k++) { const a = (k + 0.5) / 8 * 2 * PI; B.bullone(Math.cos(a) * 0.145, 2.219, Math.sin(a) * 0.145, 0.013, [-PI / 2, 0, 0]) }
  for (const l of [-1, 1]) { B.con('#8b9297', 'zinco', 0.3).qui([l * 0.096, 2.215, 0], [0, PI / 2, 0], () => B.lastra([[-0.115, 0], [0.115, 0], [0.115, 0.05], [0.066, 0.17], [0.045, 0.195], [0, 0.205], [-0.045, 0.195], [-0.066, 0.17], [-0.115, 0.05]], 0.016)); B.con('#6c7378', 'alluminio').tornio([[0, 0.026], [0.026, 0.024], [0.032, 0.012], [0.032, 0]], 6, [l * 0.105, 2.33, 0], [0, 0, -l * PI / 2]) }
  if (B.grado) B.qui([0.2, 2.02, 0.02], [0, 0, 0], () => { B.con('#c2551a', 'vernice', 0.2).tornio([[0.055, -0.05], [0.06, -0.045], [0.06, -0.036], [0.03, -0.034], [0.03, 0.034], [0.06, 0.036], [0.06, 0.045], [0.055, 0.05]], 18, [0, 0, 0], [0, 0, PI / 2]); B.con('#8b9297', 'zinco', 0.2).scatola([0.13, 0.012, 0.13], [-0.005, -0.068, 0], null, 0.003).tubo([[0.05, 0, 0], [0.085, 0, 0], [0.085, 0, 0], [0.09, -0.15, 0.04], [0.09, -0.15, 0.04], [0.15, -0.15, 0.04]], 0.009, 7); B.con('#17191b', 'gomma').tubo([[0.10, -0.15, 0.04], [0.165, -0.15, 0.04]], 0.015, 8) })
  yield* B.dentro([0, 2.33, 0], [0.3, 0, 0], function* () {
    B.con('#bcc3c8', 'alluminio', 0.2).tubo([[0, -0.75, 0], [0, 2.6, 0], [0, 2.6, 0], [0, 7.3, 0]], (t) => 0.062 - 0.026 * t, 12); B.tornio([[0.062, 2.5], [0.075, 2.51], [0.075, 2.68], [0.055, 2.7]], 14)
    B.con('#3a3e42', 'vernice', 0.2).tornio([[0, -1.02], [0.12, -1.0], [0.13, -0.98], [0.13, -0.62], [0.11, -0.6], [0.06, -0.6]], 16)
    B.con('#17191b', 'gomma').tubo([[0.05, -0.4, -0.07], [0.055, 2, -0.075], [0.045, 7.1, -0.05]], 0.021, 7).tubo([[-0.05, -0.4, -0.07], [-0.055, 2, -0.075], [-0.045, 7.1, -0.05]], 0.015, 6); if (B.grado) for (let y = 0.6; y < 7; y += 0.9) { B.con('#c9a21e', 'gomma').tornio([[0.066, -0.018], [0.082, -0.014], [0.082, 0.014], [0.066, 0.018]], 12, [0, y, -0.026]) }
    yield
    B.con('#c9ced2', 'alluminio', 0.5).tornio([[0.036, 7.25], [0.06, 7.3], [0.06, 7.3], [0.075, 7.33], [0.075, 7.42], [0.06, 7.45], [0.06, 7.5], [0.08, 7.53], [0.08, 7.62], [0.06, 7.65], [0.06, 7.7], [0.075, 7.73], [0.075, 7.8], [0.03, 7.86], [0, 7.865]], 18)
    if (B.grado > 1) for (const y of [7.375, 7.575, 7.765]) for (let k = 0; k < 6; k++) { const a = k / 6 * 2 * PI + y * 5; B.con('#b88a3a', 'alluminio').tornio([[0.014, 0], [0.014, 0.018], [0.007, 0.026], [0, 0.026]], 6, [Math.cos(a) * 0.078, y, Math.sin(a) * 0.078], [0, -a, -PI / 2]) }
    B.con('#c2551a', 'rifrangente'); for (const y of [1.2, 1.5]) B.tornio([[0.062, y], [0.064, y + 0.004], [0.063, y + 0.12], [0.06, y + 0.124]], 12)
  })
  B.con('#a9afb4', 'alluminio').tubo([[0, 1.95, 0.12], [0, 2.95, 0.42]], 0.022, 8); B.con('#2a2d30', 'vernice').tubo([[0, 1.86, 0.1], [0, 2.4, 0.26]], 0.036, 8)
  B.con('#1c3f78', 'vernice', 0.7).scatola([0.5, 1.22, 0.42], [0, 0.25, -0.62], null, 0.03); B.con('#ffffff', 'vernice').scatola([0.3, 0.09, 0.004], [0, 0.66, -0.832], [0, PI, 0], 0.001, { davanti: scritta('ACQUA · WASSER', 220, 48, '#1c3f78', '#eef1f4', { px: 28 }) }); B.con('#ffffff', 'rifrangente').scatola([0.12, 0.12, 0.003], [0.12, 0.46, -0.832], [0, PI, 0], 0.001, { davanti: pericolo() }); B.con('#9aa1a6', 'zinco').tubo([[-0.12, 0.42, -0.84], [-0.12, 0.42, -0.87], [-0.12, 0.54, -0.87], [-0.12, 0.54, -0.84]], 0.008, 6); B.cappello([0.5, 0.42], [0, 0.862, -0.62], null, 0.11, 2); B.cumulo(0, -0.66, 0.6, 0.1, 0.3, 6, 4)
  if (B.grado) { // sportello: fuga, cerniere, feritoie, zoccolo; i tubi entrano dal cielo con gli attacchi rapidi
    B.con('#0f1a2e', 'gomma').tubo([[-0.22, -0.30, -0.8325], [-0.22, 0.80, -0.8325], [-0.22, 0.80, -0.8325], [0.22, 0.80, -0.8325], [0.22, 0.80, -0.8325], [0.22, -0.30, -0.8325]], 0.0035, 4); B.con('#9aa1a6', 'zinco', 0.2); for (const y of [0.68, 0.1]) B.tubo([[0.228, y - 0.045, -0.838], [0.228, y + 0.045, -0.838]], 0.011, 8)
    if (B.grado > 1) for (const l of [-1, 1]) for (let k = 0; k < 5; k++) B.con('#132a55', 'vernice', 0.3).scatola([0.012, 0.012, 0.24], [l * 0.252, 0.60 + k * 0.036, -0.62], [0, 0, l * 0.5], 0.003)
    for (const [x, r] of [[0.14, 0.026], [-0.12, 0.018]]) { B.con('#a9b0b5', 'alluminio', 0.2).tornio([[r * 1.9, 0], [r * 1.9, 0.02], [r * 1.35, 0.025], [r * 1.35, 0.075], [r * 1.6, 0.08], [r * 1.6, 0.11], [r * 1.05, 0.115]], 16, [x, 0.86, -0.46]); for (const l of [-1, 1]) B.scatola([0.012, 0.05, 0.014], [x + l * r * 1.75, 0.915, -0.46], [0, 0, l * 0.18], 0.004) }
  }
  B.con('#17191b', 'gomma', 0.3).curvo([[0.14, 0.93, -0.46], [0.15, 1.15, -0.45], [0.2, 1.4, -0.36], [0.16, 1.75, -0.30], [0.08, 2.08, -0.2]], 0.026, 10); B.curvo([[-0.12, 0.93, -0.46], [-0.13, 1.12, -0.45], [-0.18, 1.4, -0.35], [-0.1, 1.82, -0.28], [-0.05, 2.08, -0.18]], 0.018, 8)
}

/** Il gatto delle nevi. Largo 4,3 m con la lama; la cabina guarda +z. */
export function* gattoNevi(B, tinta = '#a81d1a', numero = '7', solo = null) {
  const NERO = '#1a1c1f', FERRO = '#8b9297', G = B.grado, G2 = G > 1, si = (p) => !solo || solo === p // solo: un pezzo per volta, per quello che si guida (src/mezzi-visti.js)
  if (solo === 'costola') { B.con('#aeb4b9', 'alluminio', 0.45).scatola([0.98, 0.03, 0.075], [0, 0.055, 0], null, 0.008).scatola([0.96, 0.075, 0.016], [0, 0.1, 0], null, 0.004); return }
  // ── cingoli: nastri di gomma, costole d'alluminio con la lama, ruote gommate, ruota motrice
  if (si('corpo')) for (const l of [-1, 1]) {
    const X = l * 1.42, L = 0.98, P = cingolo(-1.75, 1.7, 0.02, 0.92, 0.172), n = P.length
    B.con('#17191b', 'gomma', 0.3); for (const dx of [-0.34, 0, 0.34]) B.griglia(4, G2 ? n : n >> 1, (u, v) => { const q = P[Math.round(v * n) % n], k = [[-0.09, 0], [-0.09, 0.022], [0.09, 0.022], [0.09, 0], [-0.09, 0]][Math.round(u * 4)]; return [X + dx + k[0], q[0] + q[2] * (k[1] + 0.02), q[1] + q[3] * (k[1] + 0.02)] }, { metri: [0.5, 7] })
    if (G2) yield
    B.con('#aeb4b9', 'alluminio', 0.45); if (!solo) P.forEach(([y, z, ny, nz], i) => { if (!G2 && i % 2) return; const a = Math.atan2(nz, ny); B.qui([X, y + ny * 0.055, z + nz * 0.055], [a, 0, 0], () => { B.scatola([L, 0.03, 0.075], [0, 0, 0], null, 0.008); if (B.grado) B.scatola([L * 0.98, 0.075, 0.016], [0, 0.045, 0], null, 0.004) }) }); yield
    for (let k = 0; k < 5; k++) { const z = -1.36 + k * 0.68; for (const dx of G2 ? [-0.18, 0.18] : [0.18]) { B.qui([X + dx * l, 0.36, z], [0, 0, -l * PI / 2], () => { B.con('#1c1e20', 'gomma', 0.3).tornio([[0.2, -0.07], [0.29, -0.075], [0.31, -0.05], [0.31, 0.05], [0.29, 0.075], [0.2, 0.07]], 22); B.con(tinta, 'vernice', 0.3).tornio([[0.2, 0.05], [0.16, 0.02], [0.08, 0.035], [0.08, 0.035], [0.07, 0.07], [0, 0.075]], 18); if (G2 && dx > 0) for (let b = 0; b < 5; b++) { const a = b / 5 * 2 * PI; B.bullone(Math.cos(a) * 0.12, 0.03, Math.sin(a) * 0.12, 0.014, [-PI / 2, 0, 0]) } }) } }
    for (const [z, r] of [[-1.78, 0.36], [1.72, 0.33]]) B.qui([X + 0.1 * l, 0.47, z], [0, 0, -l * PI / 2], () => { B.con('#3a3d40', 'vernice', 0.2).tornio([[0, 0.09], [0.1, 0.09], [0.12, 0.05], [r - 0.06, 0.03], [r - 0.05, 0.08], [r - 0.05, 0.08], [r, 0.075], [r, -0.09]], 22); if (G2) for (let b = 0; b < 12; b++) { const a = b / 12 * 2 * PI; B.scatola([0.06, 0.14, 0.05], [Math.cos(a) * r, 0, Math.sin(a) * r], [0, -a, 0], 0.01) } })
    // parafango: una lamiera piegata sopra il cingolo, con la pedana zigrinata
    const giuPara = (z) => Math.max(0, (z - 1.7) / 0.42) ** 2 * 0.24 + Math.max(0, (-1.75 - z) / 0.35) ** 2 * 0.2, SEZ = [[0.93, 0.0], [1.40, 0.012], [1.84, 0.006], [1.905, -0.004], [1.938, -0.028], [1.95, -0.065], [1.95, -0.125], [1.93, -0.128], [1.925, -0.07], [1.90, -0.034], [1.84, -0.022], [0.93, -0.022]]
    B.con(tinta, 'vernice', 0.42).griglia(SEZ.length - 1, G2 ? 26 : 12, (u, v) => { const z = 2.12 - v * 4.2, q = SEZ[Math.round(u * (SEZ.length - 1))]; return [l * q[0], 1.11 + q[1] - giuPara(z), z] }, { metri: [1.3, 4.2], rovescia: l < 0 })
    if (G) for (const v of [0, 1]) { const z = 2.12 - v * 4.2; B.con('#17191b', 'gomma', 0.3).tubo(SEZ.slice(0, 7).map(([x, y]) => [l * x, 1.10 + y - giuPara(z), z]), 0.013, 6) }
    if (G2) { for (let k = 0; k < 7; k++) B.bullone(l * 1.952, 1.015, 1.5 - k * 0.5, 0.013, [0, l * PI / 2, 0]); B.con('#2a2d30', 'vernice', 0.2); for (const z of [1.35, 0, -1.35]) B.tubo([[l * 0.85, 0.93, z], [l * 1.25, 1.05, z], [l * 1.9, 1.07, z]], 0.02, 6) }
    B.cappello([0.62, 1.35], [l * 1.38, 1.118, -0.95], null, 0.075, 11 + l); B.cappello([0.34, 1.1], [l * 1.14, 1.118, 0.75], null, 0.05, 15 + l)
    B.con('#33373a', 'gomma', 0.6).scatola([0.5, 0.02, 1.1], [l * 1.58, 1.125, 0.55], null, 0.006)
    if (G2) { B.con(NERO, 'gomma', 0.2); B.griglia(4, 3, (u, v) => [l * (0.96 + u * 0.96), 0.92 - v * 0.42, -2.10 - 0.05 * Math.sin(v * 2)], { metri: [1, 0.4] }) }
    yield
  }
  // ── telaio e carrozzeria
  if (si('corpo')) {
  B.con('#26292c', 'vernice', 0.2).carena([{ z: -2.0, y0: 0.42, y1: 1.0, w0: 1.5, w1: 1.7, r: 0.06 }, { z: 1.9, y0: 0.42, y1: 1.0, w0: 1.5, w1: 1.7, r: 0.06 }])
  B.con(tinta, 'vernice', 0.85).carena([{ z: -0.62, y0: 1.0, y1: 1.62, w0: 1.86, w1: 1.86, r: 0.09 }, { z: 0.9, y0: 1.0, y1: 1.62, w0: 1.86, w1: 1.84, r: 0.1 }, { z: 1.5, y0: 1.0, y1: 1.52, w0: 1.8, w1: 1.7, r: 0.13 }, { z: 1.88, y0: 1.02, y1: 1.34, w0: 1.66, w1: 1.5, r: 0.14 }], { testate: [0.03, 0.08], k: 5 }); yield
  // muso: griglia, fari, targhetta
  B.qui([0, 1.17, 1.9], [0.02, 0, 0], () => { B.con(NERO, 'gomma').scatola([0.92, 0.2, 0.03], [0, 0, 0], null, 0.01); if (B.grado) { B.con('#3b3f43', 'vernice'); for (let k = -3; k <= 3; k++) B.scatola([0.88, 0.012, 0.022], [0, k * 0.027, 0.014], [0.5, 0, 0], 0.003) } })
  for (const l of [-1, 1]) { B.qui([l * 0.62, 1.2, 1.87], [-0.05, l * 0.2, 0], () => { B.con(NERO, 'gomma').scatola([0.26, 0.17, 0.08], [0, 0, 0], null, 0.03); for (const x of [-0.056, 0.062]) { B.con('#c9d0d6', 'alluminio').tornio([[0.052, 0.002], [0.060, 0.014], [0.066, 0.014], [0.067, -0.01]], 18, [x, 0, 0.040], [PI / 2, 0, 0]); B.con('#8397a6', 'vetro').tornio([[0, 0.026], [0.034, 0.021], [0.054, 0.008]], 18, [x, 0, 0.040], [PI / 2, 0, 0]); B.con('#fbf6e6', 'rifrangente').tornio([[0, 0.006], [0.018, 0.004], [0.022, 0]], 12, [x, 0, 0.063], [PI / 2, 0, 0]) } if (G2) for (const q of [-0.112, 0.112]) B.bullone(q, 0.062, 0.041, 0.007) }) }
  // ── cabina: vetro che gira attorno, montanti, tetto con la barra dei fari
  const vet = [{ z: -0.56, y0: 1.58, y1: 2.6, w0: 1.72, w1: 1.52, r: 0.1 }, { z: 0.35, y0: 1.58, y1: 2.66, w0: 1.78, w1: 1.56, r: 0.12 }, { z: 0.78, y0: 1.58, y1: 2.62, w0: 1.76, w1: 1.5, r: 0.16 }, { z: 1.12, y0: 1.56, y1: 2.12, w0: 1.62, w1: 1.52, r: 0.2 }, { z: 1.3, y0: 1.54, y1: 1.72, w0: 1.48, w1: 1.42, r: 0.08 }]
  B.con('#1b2a36', 'vetro', 0.12).carena(vet, { testate: [0.02, 0.02], k: 6 })
  B.con(tinta, 'vernice', 0.5)
  const orlo = (q, l, alto) => [l * ((alto ? q.w1 : q.w0) / 2 - (alto ? q.r * 0.28 : 0) + 0.008), alto ? q.y1 - q.r * 0.28 + 0.004 : q.y0 + 0.02, q.z]
  for (const l of [-1, 1]) { B.tubo([orlo(vet[0], l, false), orlo(vet[0], l, true)], 0.05, 8); B.curvo([orlo(vet[4], l, true), orlo(vet[3], l, true), orlo(vet[2], l, true)], 0.034, 8); B.tubo([[l * 0.895, 1.62, 0.34], [l * 0.785, 2.6, 0.34]], 0.03, 8) }
  B.con('#1a1c1f', 'gomma', 0.1); for (const l of [-1, 1]) { B.tubo([[l * 0.9, 1.64, -0.42], [l * 0.9, 1.64, 0.28], [l * 0.797, 2.54, 0.28], [l * 0.79, 2.54, -0.42], [l * 0.9, 1.64, -0.42]], 0.012, 5); B.scatola([0.03, 0.04, 0.16], [l * 0.905, 1.86, 0.16], null, 0.01) } // guarnizione e maniglia della porta
  yield
  B.con('#e4e6e4', 'vernice', 0.9).carena([{ z: -0.68, y0: 2.6, y1: 2.74, w0: 1.62, w1: 1.52, r: 0.06 }, { z: 0.3, y0: 2.64, y1: 2.79, w0: 1.68, w1: 1.56, r: 0.07 }, { z: 0.98, y0: 2.61, y1: 2.72, w0: 1.6, w1: 1.46, r: 0.05 }], { testate: [0.03, 0.04] })
  B.con(NERO, 'vernice', 0.6).tubo([[-0.78, 2.74, 0.82], [-0.74, 2.85, 0.84], [0.74, 2.85, 0.84], [0.78, 2.74, 0.82]], 0.02, 7)
  for (let k = -3; k <= 3; k++) if (k || G2) { B.qui([k * 0.22, 2.87, 0.88], [0.12, 0, 0], () => { B.con(NERO, 'alluminio', 0.4).scatola([0.18, 0.12, 0.08], [0, 0, 0], null, 0.016); B.con('#f2f5f7', 'vetro').scatola([0.155, 0.095, 0.012], [0, 0, 0.042], null, 0.004); if (G2) { B.con('#565b5f', 'alluminio'); for (let q = -2; q <= 2; q++) B.scatola([0.006, 0.1, 0.03], [q * 0.032, 0, -0.045], null, 0.001) } }) }
  B.con('#c4620c', 'vetro').tornio([[0.062, 0], [0.065, 0.03], [0.06, 0.12], [0.04, 0.145], [0, 0.15]], 16, [0.55, 2.8, -0.3]); B.con(NERO, 'gomma').tornio([[0.08, -0.03], [0.08, 0.004], [0.06, 0.012]], 16, [0.55, 2.8, -0.3])
  B.con(NERO, 'gomma').tubo([[-0.5, 2.74, -0.5], [-0.5, 3.5, -0.62]], 0.008, 4) // antenna
  B.cappello([1.3, 0.9], [0, 2.77, -0.12], null, 0.06, 4)
  for (const l of [-1, 1]) { B.con(NERO, 'vernice', 0.4).curvo([[l * 0.8, 2.52, 0.7], [l * 1.02, 2.56, 0.92], [l * 1.1, 2.5, 0.95], [l * 1.1, 2.1, 0.95]], 0.014, 6); B.scatola([0.22, 0.34, 0.07], [l * 1.1, 2.24, 0.95], [0, l * 0.16, 0], 0.03); B.con('#c8d4dd', 'vetro').scatola([0.19, 0.3, 0.008], [l * 1.1, 2.24, 0.912], [0, l * 0.16, 0], 0.003) }
  if (G2) { B.con(NERO, 'gomma').tubo([[0.1, 1.72, 1.33], [0.02, 1.98, 1.2], [-0.1, 2.36, 1.0]], 0.009, 4); B.tubo([[-0.02, 2.05, 1.18], [-0.24, 2.5, 0.92]], 0.012, 4) }
  yield
  // ── cassone dietro: cofano motore con le feritoie, scarico, ringhiera, verricello coperto
  B.con(tinta, 'vernice', 0.9).carena([{ z: -2.05, y0: 1.0, y1: 1.72, w0: 1.8, w1: 1.62, r: 0.08 }, { z: -0.64, y0: 1.0, y1: 1.94, w0: 1.86, w1: 1.68, r: 0.1 }], { testate: [0.05, 0.02], k: 5 })
  B.con(NERO, 'vernice', 0.3); for (const l of [-1, 1]) { B.scatola([0.02, 0.34, 0.9], [l * 0.92, 1.4, -1.3], [0, 0, l * 0.09], 0.006); if (G2) { B.con('#2e3235', 'vernice'); for (let k = 0; k < 7; k++) B.scatola([0.03, 0.014, 0.86], [l * (0.94 - k * 0.0045), 1.26 + k * 0.045, -1.3], [0, 0, l * 0.5], 0.003); B.con(NERO, 'vernice', 0.3) } }
  B.con('#8d9397', 'alluminio').curvo([[-0.62, 1.8, -0.8], [-0.62, 2.35, -0.82], [-0.62, 2.52, -0.95]], 0.055, 12); B.con('#4c5053', 'vernice').tornio([[0.07, 1.9], [0.085, 1.92], [0.085, 2.24], [0.07, 2.26]], 14, [-0.62, 0, -0.81])
  B.con('#c9ced2', 'alluminio', 0.5); for (const l of [-1, 1]) B.curvo([[l * 0.8, 1.76, -1.95], [l * 0.8, 2.12, -1.95], [l * 0.8, 2.2, -1.86], [l * 0.8, 2.2, -1.0], [l * 0.8, 1.88, -0.95]], 0.02, 8); B.tubo([[-0.8, 2.12, -1.95], [0.8, 2.12, -1.95]], 0.02, 8)
  // la testata: griglia del radiatore, sportelli, fanali rossi, strisce d'ingombro, fari da lavoro sulla ringhiera
  B.con(NERO, 'vernice', 0.3).scatola([0.92, 0.42, 0.03], [0, 1.40, -2.10], null, 0.012); if (G) { B.con('#34393d', 'vernice', 0.3); for (let k = 0; k < (G2 ? 9 : 5); k++) B.scatola([0.88, 0.016, 0.03], [0, 1.225 + k * (G2 ? 0.044 : 0.088), -2.122], [0.6, 0, 0], 0.003) }
  for (const l of [-1, 1]) { B.con('#1f2326', 'gomma').scatola([0.13, 0.26, 0.04], [l * 0.68, 1.34, -2.105], null, 0.015); B.con('#c0241c', 'rifrangente').scatola([0.10, 0.105, 0.02], [l * 0.68, 1.405, -2.128], null, 0.008); B.con('#e08a1a', 'rifrangente').scatola([0.10, 0.085, 0.02], [l * 0.68, 1.285, -2.128], null, 0.008); if (G) { B.con(NERO, 'vernice', 0.2).scatola([0.17, 0.10, 0.09], [l * 0.52, 2.18, -1.99], [-0.35, 0, 0], 0.02); B.con('#eef4f8', 'rifrangente').scatola([0.145, 0.078, 0.01], [l * 0.52, 2.163, -2.035], [-0.35, 0, 0], 0.004) } if (G2) { for (const y of [1.12, 1.64]) B.bullone(l * 0.52, y, -2.105, 0.014, [0, PI, 0]); B.con('#0c0d0f', 'gomma').tubo([[l * 0.565, 1.08, -2.102], [l * 0.565, 1.63, -2.095]], 0.004, 4) } }
  if (G) { const z = T('strisce', 256, 32, (c) => { c.fillStyle = '#e9e6dc'; c.fillRect(0, 0, 256, 32); c.fillStyle = '#b3221c'; for (let k = -1; k < 9; k++) { c.beginPath(); c.moveTo(k * 32, 32); c.lineTo(k * 32 + 16, 32); c.lineTo(k * 32 + 48, 0); c.lineTo(k * 32 + 32, 0); c.fill() } }); B.con('#ffffff', 'rifrangente', 0.2).scatola([1.3, 0.09, 0.012], [0, 1.095, -2.108], [0, PI, 0], 0.003, { davanti: z }) }
  B.cappello([1.35, 1.0], [0, 1.80, -1.42], [-0.16, 0, 0], 0.12, 7); yield
  }
  // ── lama: pala curva con coste dietro, alette, coltello d'acciaio, martinetti
  if (si('lama')) {
  B.qui([0, 0.62, 2.95], [0.05, 0, 0], () => {
    const pala = (x, v) => { const a = (v - 0.42) * 1.75, k = Math.max(0, Math.abs(x) - 1.55); return [x, Math.sin(a) * 0.68 - 0.06, 0.42 - Math.cos(a) * 0.42 + k * 0.62 * (1 - 0.1 * v) - 0.12] }
    B.con(tinta, 'vernice', 0.55).griglia(G2 ? 26 : 12, G2 ? 10 : 5, (u, v) => pala((u - 0.5) * 4.3, v), { metri: [4.3, 1.2] }); B.griglia(G2 ? 26 : 12, G2 ? 10 : 5, (u, v) => { const p = pala((u - 0.5) * 4.3, v); return [p[0], p[1], p[2] - 0.035] }, { metri: [4.3, 1.2], rovescia: true })
    B.con('#8b9297', 'alluminio', 0.3); for (const v of [0, 1]) B.tubo(Array.from({ length: 13 }, (_, i) => { const p = pala((i / 12 - 0.5) * 4.3, v); return [p[0], p[1], p[2] - 0.017] }), v ? 0.024 : 0.03, 6)
    if (G2) for (const x of [-1.9, -1.15, -0.4, 0.4, 1.15, 1.9]) { B.con(tinta, 'vernice', 0.4); B.tubo(Array.from({ length: 6 }, (_, i) => { const p = pala(x, 0.06 + i * 0.17); return [p[0], p[1], p[2] - 0.07] }), 0.04, 6) }
    if (G2) for (let x = -1.8; x <= 1.81; x += 0.45) B.bullone(x, pala(x, 0.07)[1], pala(x, 0.07)[2] + 0.004, 0.018, [-0.7, 0, 0])
    B.con('#e9ebe8', 'pvc', 0.3).griglia(10, 1, (u, v) => { const p = pala((u - 0.5) * 1.9, 0.56 + v * 0.26); return [p[0], p[1], p[2] + 0.006] }, { zona: scritta('RACINES', 440, 79, tinta, '#f2f2ec', { corsivo: true }) })
    if (!solo) B.con('#e4eaf4', 'neve').griglia(30, 8, (u, v) => { const x = (u - 0.5) * 4.0, p = pala(x, 0.04), e = Math.min(1, (2.0 - Math.abs(x)) * 2.2); return [x, -0.62 - 0.12 * v + e * (0.30 + 0.09 * Math.sin(x * 3.1) + 0.05 * Math.sin(x * 7.7)) * Math.cos(v * 1.57) ** 1.4 + 0.03 * Math.sin(x * 13 + v * 9), p[2] - 0.03 + v * 0.62] }, { metri: [4, 0.8], rovescia: true })
  })
  B.con('#33373a', 'vernice', 0.2); for (const l of [-1, 1]) { B.tubo([[l * 0.55, 0.66, 1.75], [l * 0.62, 0.52, 2.72]], 0.07, 8); B.con('#2a2d30', 'vernice').tubo([[l * 0.3, 0.98, 1.8], [l * 0.42, 0.98, 2.3]], 0.05, 8); B.con('#d5dade', 'alluminio').tubo([[l * 0.42, 0.98, 2.3], [l * 0.52, 0.96, 2.72]], 0.026, 8); B.con(NERO, 'gomma').curvo([[l * 0.22, 0.95, 1.85], [l * 0.24, 1.15, 2.15], [l * 0.4, 1.05, 2.5]], 0.014, 5); B.con('#33373a', 'vernice', 0.2) }
  B.scatola([1.7, 0.2, 0.18], [0, 0.6, 2.62], null, 0.03); yield
  }
  // ── fresa dietro: carter, albero coi denti, pettine di gomma che lascia le righe
  if (si('fresa')) {
  B.con('#33373a', 'vernice', 0.2); for (const l of [-1, 1]) { B.tubo([[l * 0.5, 0.75, -1.95], [l * 0.55, 0.72, -2.7]], 0.06, 8); B.con('#d5dade', 'alluminio').tubo([[l * 0.35, 1.25, -2.05], [l * 0.4, 0.9, -2.65]], 0.026, 8); B.con('#33373a', 'vernice', 0.2) }
  B.con(tinta, 'vernice', 0.85).griglia(8, 8, (u, v) => { const a = 0.25 + v * 2.2; return [(u - 0.5) * 4.1, 0.42 + Math.sin(a) * 0.42, -2.88 + Math.cos(a) * 0.46] }, { metri: [4.1, 1.1] })
  const fianco = [...Array.from({ length: 11 }, (_, i) => { const a = 0.2 + i * 0.225; return [2.88 - Math.cos(a) * 0.48, 0.42 + Math.sin(a) * 0.45] }), [3.2, 0.24], [3.08, 0.14], [2.6, 0.14], [2.42, 0.3]].reverse()
  for (const l of [-1, 1]) { B.qui([l * 2.06, 0, 0], [0, PI / 2, 0], () => { B.con('#2b2f33', 'vernice', 0.45).lastra(fianco, 0.022); if (G2) for (const [x, y] of [[2.6, 0.62], [3.1, 0.62], [2.88, 0.34], [2.62, 0.26]]) for (const f of [-1, 1]) B.bullone(x, y, f * 0.012, 0.018, f < 0 ? [0, PI, 0] : null) }); B.con('#8b9297', 'zinco', 0.3).tornio([[0.11, 0], [0.11, 0.03], [0.05, 0.05], [0, 0.05]], 16, [l * 2.07, 0.32, -2.88], [0, 0, -l * PI / 2]).scatola([0.05, 0.035, 0.75], [l * 2.06, 0.12, -2.86], null, 0.01) }
  B.con('#5b6064', 'alluminio').tubo([[-2.02, 0.32, -2.88], [2.02, 0.32, -2.88]], 0.13, 12); if (G2) for (let k = 0; k < 40; k++) { const a = k * 2.4; B.scatola([0.05, 0.1, 0.03], [-1.95 + k * 0.1, 0.32 + Math.sin(a) * 0.17, -2.88 + Math.cos(a) * 0.17], [-a + PI / 2, 0, 0], 0.006) }
  B.con('#202326', 'gomma', 0.5).griglia(G2 ? 80 : 20, 4, (u, v) => { const x = (u - 0.5) * 4.1; return [x, 0.5 - v * 0.46 + (v > 0.7 && G2 ? 0.02 * Math.cos(x * 60) : 0), -3.24 - v * 0.46 - 0.05 * Math.sin(v * 3)] }, { metri: [4.1, 0.6] })
  B.cappello([3.7, 0.3], [0, 0.83, -2.9], null, 0.07, 9); yield
  }
  // ── scritte sui fianchi e gradini
  if (!si('corpo')) return
  B.con('#ffffff', 'vernice'); const nome = scritta('PISTE · PISTEN', 330, 62, tinta, '#f2f2ec', { corsivo: true }), num = T(`gatto${numero}`, 96, 96, (x) => { x.fillStyle = '#f2f2ec'; x.fillRect(0, 0, 96, 96); x.fillStyle = tinta; x.font = font(84); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(numero, 48, 53) })
  for (const l of [-1, 1]) { B.scatola([1.1, 0.2, 0.004], [l * 0.934, 1.3, 0.28], [0, l * PI / 2, 0], 0.001, { davanti: nome }); B.scatola([0.3, 0.3, 0.004], [l * 0.93, 1.33, -0.42 + 0.0], [0, l * PI / 2, 0], 0.001, { davanti: num }) }
  B.con('#5b6064', 'alluminio', 0.7); for (const l of [-1, 1]) for (const [y, x] of [[1.13, 1.95]]) B.scatola([0.12, 0.025, 0.42], [l * x, y - 0.18, 0.55], null, 0.006)
  // la neve smossa e pressata attorno
  if (!solo)   for (const [x, z, r] of [[-1.42, 2.35, 0.6], [1.42, 2.35, 0.62], [-2.0, 0.6, 0.5], [2.02, -0.5, 0.55], [-1.5, -2.2, 0.5], [1.4, -2.25, 0.5]]) B.cumulo(x, z, r, 0.1, 0)
}

/** La motoslitta del soccorso piste. */
export function* motoslitta(B, tinta = '#b8281c', solo = null) {
  const NERO = '#1a1c1f', G = B.grado, G2 = G > 1, curva = (K) => (t) => { t = Math.min(0.9999, Math.max(0, t)) * (K.length - 1); const i = Math.floor(t), f = t - i, a = K[Math.max(0, i - 1)], b = K[i], c = K[i + 1], d = K[Math.min(K.length - 1, i + 2)]; return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a))) }
  if (solo === 'costola') { B.con('#17191b', 'gomma', 0.3).scatola([0.43, 0.042, 0.014], [0, 0.016, 0], null, 0.004); return }
  if (!solo || solo === 'corpo') {
  // cingolo coi ramponi, pattini e ruote di rinvio
  const P = cingolo(-1.15, 0.12, 0.015, 0.36, 0.075), n = P.length
  B.con('#17191b', 'gomma', 0.3).griglia(1, n, (u, v) => { const q = P[Math.round(v * n) % n]; return [(u - 0.5) * 0.44, q[0], q[1]] }, { metri: [0.44, 3], rovescia: true }); if (!solo) P.forEach(([y, z, ny, nz], i) => { if (i % 2 && !G2) return; B.qui([0, y + ny * 0.016, z + nz * 0.016], [Math.atan2(nz, ny), 0, 0], () => { B.scatola([0.43, 0.042, 0.014], [0, 0, 0], null, 0.004) }) })
  for (const l of [-1, 1]) { B.con('#c9a21e', 'vernice', 0.2).curvo([[l * 0.17, 0.065, -1.12], [l * 0.17, 0.065, 0.02], [l * 0.17, 0.15, 0.19]], 0.017, 7); B.con('#8b9297', 'alluminio').curvo([[l * 0.17, 0.08, -0.85], [l * 0.17, 0.28, -0.55]], 0.014, 6).curvo([[l * 0.17, 0.08, -0.15], [l * 0.17, 0.30, 0.05]], 0.014, 6); for (const [z, y, r] of [[-1.03, 0.185, 0.115], [-0.62, 0.125, 0.07], [-0.22, 0.125, 0.07], [0.02, 0.24, 0.09]]) { B.con(NERO, 'gomma', 0.1).tornio([[r * 0.72, 0.022], [r * 0.94, 0.02], [r, 0.012], [r, -0.012], [r * 0.94, -0.02]], 20, [l * 0.225, y, z], [0, 0, -l * PI / 2]); B.con('#a9b0b5', 'alluminio').tornio([[0, 0.028], [r * 0.2, 0.027], [r * 0.24, 0.012], [r * 0.6, 0.008], [r * 0.74, 0.02]], 16, [l * 0.225, y, z], [0, 0, -l * PI / 2]); if (G2) for (let k = 0; k < 5; k++) { const a = k / 5 * 2 * PI; B.con('#101214', 'gomma').disco(r * 0.13, [l * 0.236, y + Math.sin(a) * r * 0.43, z + Math.cos(a) * r * 0.43], [0, l * PI / 2, 0], null, 10) } } } yield
  // tunnel d'alluminio, pedane bucate, paraneve
  B.con('#9da4a9', 'alluminio', 0.25).carena([{ z: -1.44, y0: 0.40, y1: 0.55, w0: 0.56, w1: 0.50, r: 0.025 }, { z: 0.2, y0: 0.40, y1: 0.57, w0: 0.56, w1: 0.50, r: 0.025 }], { testate: [0.006, 0.006] })
  for (const l of [-1, 1]) { B.qui([l * 0.375, 0.315, -0.42], [0, 0, l * 0.06], () => { B.con('#2a2d30', 'vernice', 0.3).scatola([0.19, 0.018, 1.45], [0, 0, 0], null, 0.006); B.tubo([[l * 0.095, 0.004, -0.72], [l * 0.095, 0.004, 0.72]], 0.014, 8); if (G2) for (let k = 0; k < 11; k++) for (const x of [-0.045, 0.035]) { B.con('#8b9297', 'alluminio').anello(0.024, 0.005, [x, 0.011, -0.62 + k * 0.125], [PI / 2, 0, 0], 12, 5); B.con('#0d0e10', 'gomma').disco(0.021, [x, 0.0105, -0.62 + k * 0.125], [-PI / 2, 0, 0], null, 10) } }); if (G2) for (let k = 0; k < 9; k++) B.bullone(l * 0.272, 0.445, -1.36 + k * 0.17, 0.008, [0, l * PI / 2, 0]) }
  B.con(NERO, 'gomma', 0.3).griglia(6, 6, (u, v) => [(u - 0.5) * (0.50 - 0.05 * v), 0.52 - v * 0.42, -1.44 - 0.10 * v - 0.02 * Math.cos((u - 0.5) * 5)], { metri: [0.5, 0.4] }); yield
  // la sella: imbottita, col bordino cucito e l'inserto rosso
  const su = curva([0.785, 0.825, 0.835, 0.825, 0.775, 0.765, 0.775, 0.795, 0.80]), lato = curva([0.19, 0.215, 0.215, 0.20, 0.185, 0.18, 0.17, 0.155, 0.14]), sella = (a, t, f = 0) => { const e = Math.min(1, Math.min(t, 1 - t) * 14 + 0.02) ** 0.45, c = Math.cos(a), s = Math.sin(a), h = su(t) - 0.55, p = (q) => Math.sign(q) * Math.abs(q) ** 0.62, w = lato(t) * (1 - 0.16 * Math.max(0, s)); return [(w * e + f) * p(c), 0.55 + (h * (0.4 + 0.6 * e) + f) * Math.max(0, p(s)), -1.16 + t * 1.24] }
  B.con('#1d1f22', 'pvc', 0.5).griglia(G2 ? 26 : 12, G2 ? 34 : 14, (u, v) => sella(-0.05 + u * (PI + 0.1), v), { metri: [0.7, 1.2], rovescia: true }); if (G) for (const l of [-1, 1]) { const A = (t, da) => (l > 0 ? da : PI - da); B.con(tinta, 'pvc', 0.3).griglia(3, 18, (u, v) => sella(A(v, 0.12 + 0.34 * (l > 0 ? u : 1 - u)), 0.05 + v * 0.80, 0.004), { metri: [0.1, 1], rovescia: true }); B.con('#d9d6cc', 'corda').tubo(Array.from({ length: 24 }, (_, i) => sella(A(0, 0.47), 0.04 + i / 23 * 0.83, 0.005)), 0.004, 5) } yield
  // la carena: cofano stretto, spalla viva che corre fino al muso, fianco scavato per la presa d'aria; sotto, la vasca nera
  const Zc = curva([-0.06, 0.12, 0.32, 0.54, 0.76, 0.97, 1.14, 1.255]), PX = [null, curva([0.17, 0.205, 0.215, 0.21, 0.195, 0.175, 0.145, 0.105]), curva([0.285, 0.345, 0.372, 0.375, 0.362, 0.335, 0.285, 0.205]), curva([0.300, 0.375, 0.412, 0.425, 0.415, 0.385, 0.325, 0.235]), curva([0.28, 0.345, 0.38, 0.392, 0.382, 0.352, 0.295, 0.21])]
  const PY = [curva([0.885, 0.945, 0.935, 0.875, 0.785, 0.685, 0.585, 0.515]), curva([0.865, 0.918, 0.905, 0.842, 0.752, 0.655, 0.560, 0.497]), curva([0.715, 0.745, 0.735, 0.700, 0.645, 0.578, 0.508, 0.462]), curva([0.56, 0.55, 0.535, 0.51, 0.48, 0.452, 0.428, 0.415]), curva([0.42, 0.385, 0.365, 0.355, 0.35, 0.352, 0.362, 0.375])]
  // h: 0 in cima al cofano, 0,5 la spalla, 1 il filo della vasca; l: il lato
  const nudo = (h, t, l) => { const v = (k, P) => (k < 0 ? (P === PX ? -P[1](t) : P[1](t)) : k === 0 && P === PX ? 0 : P[Math.min(4, k)](t)), q = Math.min(3.9999, h * 4), i = Math.floor(q), f = q - i, c = (P) => { const [A, C, D, E] = [i - 1, i, i + 1, i + 2].map((k) => v(k, P)); return C + 0.5 * f * (D - A + f * (2 * A - 5 * C + 4 * D - E + f * (3 * (C - D) + E - A))) }; return [l * c(PX), c(PY), Zc(t)] }
  const morbida = (x, a, b) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x) }, presa = (h, t) => morbida(h, 0.60, 0.67) * morbida(-h, -0.92, -0.85) * morbida(t, 0.31, 0.35) * morbida(-t, -0.56, -0.50)
  const pelle = (h, t, l, f = 0) => { const p = nudo(h, t, l), e = 0.012, a1 = nudo(Math.min(1, h + e), t, l), a0 = nudo(Math.max(-0.02, h - e), t, l), b1 = nudo(h, Math.min(1, t + e), l), b0 = nudo(h, Math.max(0, t - e), l), U = a1.map((x, i) => x - a0[i]), V = b1.map((x, i) => x - b0[i]); let n = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]]; const L = Math.hypot(...n) * -l || 1; n = n.map((x) => x / L); const k = f + 0.013 * Math.exp(-(((h - 0.5) / 0.045) ** 2)) * morbida(t, 0, 0.1) + 0.010 * Math.exp(-(((h - 0.17) / 0.06) ** 2)) * morbida(t, 0.05, 0.3) - 0.032 * presa(h, t); return p.map((x, i) => x + n[i] * k) }
  const livrea = (l) => T('motoPelle' + l, 336, 200, (x) => { x.scale(0.8, 0.8) // sinistra = verso la sella, giù = verso la vasca
    x.fillStyle = tinta; x.fillRect(0, 0, 420, 250); const g = x.createLinearGradient(0, 0, 0, 250); g.addColorStop(0, 'rgba(255,255,255,.06)'); g.addColorStop(1, 'rgba(0,0,0,.18)'); x.fillStyle = g; x.fillRect(0, 0, 420, 250)
    x.fillStyle = '#ece9df'; x.beginPath(); x.moveTo(0, 136); x.lineTo(250, 138); x.lineTo(420, 122); x.lineTo(420, 130); x.lineTo(262, 156); x.lineTo(0, 158); x.fill(); x.fillStyle = '#17191c'; x.beginPath(); x.moveTo(0, 163); x.lineTo(264, 161); x.lineTo(420, 134); x.lineTo(420, 138); x.lineTo(272, 168); x.lineTo(0, 170); x.fill()
    x.beginPath(); x.moveTo(0, 250); x.lineTo(0, 236); x.lineTo(300, 230); x.lineTo(420, 214); x.lineTo(420, 250); x.fill(); x.fillStyle = '#ece9df'; x.beginPath(); x.ellipse(64, 201, 25, 27, 0, 0, 7); x.fill(); x.fillStyle = '#17233a'; x.font = font(44, 800, true); x.textAlign = 'center'; x.textBaseline = 'middle'; x.save(); x.translate(62, 203); x.scale(-l, 1); x.fillText('4', 0, 0); x.restore(); x.save(); x.translate(218, 100); x.scale(-l, 1); logoIn(x, 'lumacone', 0, 0, 200, 46, { colore: '#ece9df', fondo: tinta, taglio: false }); x.restore()
    x.fillStyle = 'rgba(30,20,18,.5)'; for (let i = 0; i < 60; i++) { const c = (k) => { const v = Math.sin(i * 12.9 + k * 78.2) * 43758.5; return v - Math.floor(v) }; x.fillRect(260 + c(1) * 160, 130 + c(2) * 110, 1 + 2 * c(3), 1 + c(4)) } })
  const nh = G2 ? 34 : G ? 11 : 7, nt = G2 ? 40 : G ? 13 : 7; for (const l of [-1, 1]) B.con('#ffffff', 'vernice', 0.5).griglia(nh, nt, (u, v) => pelle(u, v, l), { rovescia: l > 0, uv: (u, v) => [u * 0.9, v * 1.3], zona: livrea(l), stampa: (u, v) => [v, 1 - u] })
  // il muso: la bocca nera con le alette, chiusa dentro un labbro del colore del cofano
  const giroMuso = (u) => (u < 0.5 ? nudo(1 - u * 2, 1, -1) : nudo(u * 2 - 1, 1, 1)), stretto = (u, k, z) => { const p = giroMuso(u), y0 = 0.435; return [p[0] * k, y0 + (p[1] - y0) * k, 1.255 + z] }
  B.con(tinta, 'vernice', 0.3).griglia(G2 ? 40 : 16, 4, (u, v) => stretto(u, 1 - 0.20 * v * v, 0.048 * Math.sin(v * PI / 2)), { metri: [0.7, 0.1], rovescia: true }); B.con('#0e0f11', 'gomma').griglia(G2 ? 40 : 16, 3, (u, v) => stretto(u, 0.80 * (1 - v), 0.048 - 0.030 * Math.min(1, v * 2)), { metri: [0.6, 0.2], rovescia: true }); if (G) for (let k = 0; k < 3; k++) B.con('#3a3e43', 'pvc').tubo([[-0.13 + k * 0.012, 0.408 + k * 0.026, 1.288], [0, 0.410 + k * 0.026, 1.296], [0.13 - k * 0.012, 0.408 + k * 0.026, 1.288]], 0.0065, 6)
  // la vasca di plastica nera, col labbro sotto il cofano, e la chiusura verso la sella
  B.con('#1f2125', 'pvc', 0.25).griglia(G2 ? 22 : 10, G2 ? 20 : 8, (u, v) => { const l = u < 0.5 ? -1 : 1, q = Math.abs(u * 2 - 1), p = nudo(1, v, l), k = q > 0.5 ? 1 - 0.16 * ((1 - q) / 0.5) ** 1.5 : q * 2 * 0.84, giu = 0.115 * (1 - 0.45 * v * v); return [p[0] * (k + 0.012), p[1] + 0.012 - giu * Math.min(1, (1 - q) * 2.6) ** 0.7, p[2] - 0.01 + (v > 0.95 ? 0.02 : 0)] }, { metri: [0.9, 1.3] })
  B.con('#17191b', 'pvc', 0.2).griglia(G2 ? 30 : 12, 4, (u, v) => { const p = u < 0.5 ? nudo(1 - u * 2, 0, -1) : nudo(u * 2 - 1, 0, 1), k = 1 - v * 0.55; return [p[0] * k, 0.62 + (p[1] - 0.62) * k, p[2] + 0.02 * Math.sin(v * PI) - 0.07 * v] }, { metri: [1, 0.4] }); yield
  for (const l of [-1, 1]) {
    const linea = (f, r, m = 20) => B.tubo(Array.from({ length: m }, (_, i) => f(i / (m - 1))), r, 4)
    // la presa d'aria: fondo nero e sei lamelle inclinate col loro spessore
    B.con('#0b0c0e', 'gomma').griglia(6, 8, (u, v) => pelle(0.655 + 0.205 * (l > 0 ? u : 1 - u), 0.335 + 0.195 * v, l, 0.003), { metri: [0.2, 0.3] }); if (G) for (let k = 0; k < 6; k++) { B.con('#2c3034', 'pvc', 0.1).griglia(G2 ? 7 : 3, 4, (u, v) => { const g = v * PI, h = 0.645 + 0.225 * u; return pelle(h, 0.345 + k * 0.034 + 0.030 * (0.5 - 0.5 * Math.cos(g)) + 0.035 * (u - 0.5), l, 0.008 + 0.020 * Math.sin(g) ** 0.6) }, { metri: [0.2, 0.05], rovescia: l > 0 }) }
    // i fari: palpebra nera, parabola, vetro bombato
    const occhio = (h0, t0, rh, rt, storto, f, gobba, n = 20) => B.griglia(G2 ? n : 10, G2 ? 5 : 3, (u, v) => { const a = u * 2 * PI, c = Math.cos(a), q = Math.sin(a), e = (x) => Math.sign(x) * Math.abs(x) ** 0.72, H = e(c) * rh * v, Q = e(q) * rt * v; return pelle(h0 + H + Q * storto, t0 + Q, l, f + gobba * (1 - v * v)) }, { giro: true, metri: [0.3, 0.1], rovescia: l < 0 })
    B.con('#121417', 'vetro'); occhio(0.415, 0.865, 0.115, 0.105, -0.5, 0.0035, 0.006); if (G) { for (const [t0, r] of [[0.825, 0.040], [0.905, 0.034]]) { const h0 = 0.435 - (t0 - 0.825) * 0.55; B.con('#c9d0d6', 'alluminio'); occhio(h0, t0, r * 1.75, r, 0, 0.0085, 0.003, 16); B.con('#7f93a3', 'vetro'); occhio(h0, t0, r * 1.45, r * 0.84, 0, 0.0105, 0.007, 16); B.con('#fbf6e6', 'rifrangente'); occhio(h0, t0, r * 0.62, r * 0.36, 0, 0.0165, 0.003, 12) } B.con('#e0701c', 'rifrangente'); occhio(0.60, 0.80, 0.022, 0.050, 0.0, 0.004, 0.005, 12) }
    if (G2) { // fughe dei pannelli, viti a testa tonda, gancio di gomma del cofano, specchietto
      B.con('#0c0d0f', 'gomma'); linea((t) => pelle(0.30 + 0.70 * t, 0.285, l, 0.0002), 0.0024); linea((t) => pelle(0.335, 0.285 + 0.42 * t, l, 0.0002), 0.0024); linea((t) => pelle(0.335 + 0.24 * t, 0.705 + 0.05 * t, l, 0.0002), 0.0024, 9)
      for (const [h, t] of [[0.56, 0.24], [0.95, 0.24], [0.95, 0.62], [0.58, 0.62], [0.95, 0.88], [0.38, 0.33]]) { const p = pelle(h, t, l, 0.001); B.bullone(p[0], p[1], p[2], 0.0085, [h < 0.5 ? -0.9 : 0, l * 1.35, 0]) }
      { const p = pelle(0.93, 0.44, l, 0.01), q = pelle(1, 0.44, l, 0.008); B.con('#101113', 'gomma').tubo([p, [(p[0] + q[0]) / 2 + l * 0.008, (p[1] + q[1]) / 2, p[2]], [q[0], q[1] - 0.045, q[2]]], 0.011, 8); B.con('#a9b0b5', 'alluminio').scatola([0.012, 0.022, 0.05], [q[0], q[1] - 0.05, q[2]], null, 0.004) }
    }
    if (G) { B.con('#1a1c1f', 'pvc', 0.2).curvo([[l * 0.265, 0.875, 0.30], [l * 0.36, 0.955, 0.27], [l * 0.395, 1.005, 0.245]], 0.009, 7, 4); B.qui([l * 0.425, 1.025, 0.235], [0.05, l * 0.12, l * 0.06], () => { B.griglia(16, 8, (u, v) => { const a = u * 2 * PI, t = v * PI / 2; return [Math.cos(a) * Math.cos(t) * 0.078, Math.sin(a) * Math.cos(t) * 0.047, Math.sin(t) * 0.035] }, { giro: true, metri: [0.4, 0.1] }); B.con('#dfe7ee', 'alluminio').griglia(16, 2, (u, v) => { const a = u * 2 * PI; return [Math.cos(a) * 0.069 * v, Math.sin(a) * 0.039 * v, -0.003] }, { giro: true, rovescia: true, metri: [0.2, 0.05] }) }) }
  } yield
  // paraurti di tubo con gli attacchi
  B.con('#23262a', 'vernice', 0.5).curvo([[-0.30, 0.335, 0.98], [-0.255, 0.33, 1.24], [-0.13, 0.355, 1.395], [0.13, 0.355, 1.395], [0.255, 0.33, 1.24], [0.30, 0.335, 0.98]], 0.0155, 9); if (G) for (const l of [-1, 1]) B.tubo([[l * 0.10, 0.372, 1.26], [l * 0.13, 0.356, 1.393]], 0.011, 7)
  // il parabrezza: lastra fumé avvolgente con spessore, angoli tondi, fascia nera imbullonata al piede
  const lastra = (u, v, f = 0) => { const q = (u - 0.5) * 2, w = 0.305 - 0.055 * v, h = v * (0.405 - 0.075 * Math.max(0, Math.abs(q) - 0.62) ** 1.4 * 6); return [q * w * (1 - 0.05 * v * Math.max(0, Math.abs(q) - 0.8) * 5), 0.905 + h * 0.86 - 0.070 * q * q, 0.405 - h * 0.62 - 0.150 * q * q + 0.05 * v * v + f] }, gu = G2 ? 26 : 10, gv = G2 ? 10 : 4
  B.con('#35485a', 'vetro', 0.10); for (const f of G2 ? [0.0025, -0.0025] : [0]) B.griglia(gu, gv, (u, v) => lastra(u, v, f), { metri: [0.8, 0.5], rovescia: f < 0 }); if (G) { B.con('#1a1c1f', 'gomma').tubo([...Array.from({ length: 11 }, (_, i) => lastra(0, i / 10)), ...Array.from({ length: 25 }, (_, i) => lastra((i + 0.5) / 25.5, 1)), ...Array.from({ length: 11 }, (_, i) => lastra(1, 1 - i / 10))], 0.0055, 6); B.con('#15171a', 'pvc', 0.3).griglia(gu, 2, (u, v) => { const p = lastra(u, v * 0.17, 0.006); return p }, { metri: [0.8, 0.06] }); if (G2) for (const u of [0.06, 0.27, 0.5, 0.73, 0.94]) { const p = lastra(u, 0.085, 0.008), q = (u - 0.5) * 2; B.bullone(p[0], p[1], p[2], 0.010, [-0.5, q * 0.85, 0]) } }
  // il cruscotto: consolle nera sotto il manubrio con i due strumenti
  B.con(NERO, 'pvc', 0.1).scatola([0.29, 0.075, 0.20], [0, 0.945, 0.115], [0.55, 0, 0], 0.03); if (G) B.con('#ffffff', 'vetro').qui([0, 0.992, 0.142], [0.55, 0, 0], () => B.qui([0, 0, 0], [-PI / 2, 0, 0], () => B.lastra(targa(0.24, 0.12, 0.03, 4), 0.012, { davanti: T('motoCruscotto', 120, 60, (x) => { x.scale(0.75, 0.75); x.fillStyle = '#0d0f12'; x.fillRect(0, 0, 160, 80); for (const [cx, t] of [[42, 'km/h'], [118, 'giri']]) { x.strokeStyle = '#c9d0d6'; x.lineWidth = 2; x.beginPath(); x.arc(cx, 40, 30, 0, 7); x.stroke(); for (let i = 0; i < 11; i++) { const a = 2.4 + i * 0.44; x.beginPath(); x.moveTo(cx + Math.cos(a) * 24, 40 + Math.sin(a) * 24); x.lineTo(cx + Math.cos(a) * 28, 40 + Math.sin(a) * 28); x.stroke() } x.strokeStyle = '#ff5a2a'; x.lineWidth = 3; x.beginPath(); x.moveTo(cx, 40); x.lineTo(cx - 17, 52); x.stroke(); x.fillStyle = '#c9d0d6'; x.font = font(11, 600); x.textAlign = 'center'; x.fillText(t, cx, 64) } x.fillStyle = '#6fe0a0'; x.fillRect(74, 36, 12, 7) }), orlo: ['#1a1c1f', 'pvc'] }))); yield
  }
  if (!solo || solo === 'manubrio') {
  // manubrio: tubo curvo, manopole, leva del freno, paramani
  B.con('#8b9297', 'alluminio').tubo([[0, 0.92, 0.12], [0, 1.09, 0.03]], 0.021, 9); B.con(NERO, 'gomma').scatola([0.16, 0.055, 0.05], [0, 1.095, 0.025], [0.3, 0, 0], 0.02); B.con('#23262a', 'vernice').curvo([[-0.41, 1.09, -0.12], [-0.27, 1.125, -0.03], [-0.09, 1.10, 0.03], [0.09, 1.10, 0.03], [0.27, 1.125, -0.03], [0.41, 1.09, -0.12]], 0.0125, 8, 4)
  for (const l of [-1, 1]) { B.con(NERO, 'gomma', 0.1).curvo([[l * 0.285, 1.122, -0.04], [l * 0.41, 1.09, -0.12]], (t) => 0.0185 + (G2 ? 0.0014 * Math.sin(t * 90) : 0), 10, 14); if (G) { B.con('#a9b0b5', 'alluminio').curvo([[l * 0.265, 1.12, 0.005], [l * 0.33, 1.115, 0.012], [l * 0.40, 1.095, -0.055]], 0.006, 6); B.con(l > 0 ? tinta : tinta, 'pvc', 0.25).griglia(10, 6, (u, v) => { const t = u; return [l * (0.20 + 0.235 * t), 1.115 - 0.035 * t + (v - 0.5) * 0.115 * Math.sin((0.12 + 0.88 * t) * PI * 0.93) ** 0.5, 0.055 - 0.115 * t * t + 0.018 * Math.sin(v * PI)] }, { metri: [0.25, 0.1], rovescia: l < 0 }) } } yield
  }
  // sci di plastica con la lamina, fusello, doppi triangoli e ammortizzatore con la molla
  if (!solo || solo === 'corpo' || solo === 'pattino') for (const l of solo === 'pattino' ? [1] : [-1, 1]) {
    const X = l * 0.52, punta = (v) => Math.max(0, v - 0.66) / 0.34; if (solo !== 'corpo') { B.con('#23262a', 'pvc', 0.2); for (const f of [0, 1]) B.griglia(G2 ? 10 : 4, G2 ? 26 : 10, (u, v) => { const q = (u - 0.5) * 2, s = punta(v), w = 0.085 * (1 - 0.45 * s ** 2) * (v < 0.05 ? 0.75 + 5 * v : 1); return [X + q * w, 0.028 + 0.22 * s ** 1.9 + (f ? 0.010 + 0.022 * (1 - q * q) + 0.012 * Math.exp(-((Math.abs(q) - 0.8) ** 2) * 60) : -0.004 * (1 - q * q)), 0.30 + v * 1.16] }, { metri: [0.17, 1.1], rovescia: !!f })
    B.con('#8b9297', 'alluminio').tubo([[X, 0.018, 0.55], [X, 0.018, 1.0]], 0.008, 6); B.con(tinta, 'gomma').curvo([[X, 0.055, 1.02], [X, 0.17, 1.16], [X, 0.255, 1.32], [X, 0.262, 1.43]], 0.0125, 8, 4)
    B.con('#2a2d30', 'vernice', 0.1).scatola([0.055, 0.075, 0.18], [X, 0.075, 0.80], null, 0.018); if (G2) B.bullone(X + l * 0.03, 0.078, 0.81, 0.014, [0, l * PI / 2, 0]) } if (solo === 'pattino') return
    B.con('#a9b0b5', 'alluminio').tubo([[X, 0.07, 0.81], [l * 0.485, 0.40, 0.73]], 0.021, 10)
    B.con('#2a2d30', 'vernice', 0.15); for (const [y, z, h] of [[0.20, 0.90, 0.28], [0.20, 0.58, 0.28], [0.365, 0.86, 0.42], [0.365, 0.62, 0.42]]) B.tubo([[l * 0.49, y, 0.755], [l * 0.24, h, z]], 0.0125, 7); B.con('#8b9297', 'alluminio').tubo([[l * 0.48, 0.29, 0.79], [l * 0.2, 0.36, 0.72]], 0.009, 6)
    const a = [l * 0.455, 0.235, 0.755], b = [l * 0.295, 0.60, 0.70], q = (t) => a.map((k, i) => k + (b[i] - k) * t); B.con('#a9b0b5', 'alluminio').tubo([q(0), q(0.55)], 0.013, 8); B.con('#c9a21e', 'vernice').tubo([q(0.5), q(1)], 0.022, 10); if (G) { const N = G2 ? 90 : 30, dx = [Math.cos(0.41) * l, 0.0, 0]; B.con(tinta, 'vernice', 0.1).tubo(Array.from({ length: N }, (_, i) => { const t = i / (N - 1), g = t * 2 * PI * 7, p = q(0.12 + 0.70 * t); return [p[0] + Math.cos(g) * 0.033 * Math.abs(dx[0]), p[1] + Math.cos(g) * 0.033 * 0.40 * l, p[2] + Math.sin(g) * 0.033] }), 0.0055, 5) }
  } yield
  if (solo && solo !== 'corpo') return
  // dietro: maniglione, fanale, cassetta del pronto soccorso legata con le cinghie, targhe
  B.con('#23262a', 'vernice', 0.5).curvo([[-0.24, 0.50, -1.32], [-0.25, 0.60, -1.52], [-0.12, 0.64, -1.58], [0.12, 0.64, -1.58], [0.25, 0.60, -1.52], [0.24, 0.50, -1.32]], 0.0145, 8); B.con('#8a1410', 'rifrangente').scatola([0.26, 0.035, 0.02], [0, 0.535, -1.455], null, 0.008)
  B.con('#d8d4c4', 'pvc', 0.55).scatola([0.40, 0.20, 0.27], [0, 0.665, -1.31], null, 0.035); B.con('#c9c4b2', 'pvc', 0.3).scatola([0.412, 0.02, 0.282], [0, 0.715, -1.31], null, 0.008); B.con('#ffffff', 'pvc').scatola([0.13, 0.13, 0.003], [0, 0.65, -1.446], [0, PI, 0], 0.001, { davanti: croce() }); if (G) for (const x of [-0.12, 0.12]) { B.con('#17191b', 'tessuto').scatola([0.028, 0.208, 0.280], [x, 0.666, -1.31], null, 0.004); B.con('#8b9297', 'zinco').scatola([0.036, 0.03, 0.008], [x, 0.70, -1.452], null, 0.003) }
  const tar = scritta('SOCCORSO PISTE', 300, 46, '#e9e6dc', '#8e1f1b'); for (const l of [-1, 1]) B.con('#ffffff', 'rifrangente', 0.1).qui([l * 0.268, 0.488, -0.62], [0, l * PI / 2, 0], () => B.qui([0, 0, 0], [0.176, 0, 0].map((v) => -v), () => B.scatola([0.56, 0.086, 0.003], [0, 0, 0.006], null, 0.001, { davanti: tar })))
  B.cappello([0.37, 0.25], [0, 0.762, -1.31], null, 0.05, 3); if (!solo) B.cumulo(0, -0.5, 0.75, 0.05, 0.12, 4)
}
const croce = () => T('croce', 64, 64, (x) => { x.fillStyle = '#1c7a46'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#f5f5f0'; x.fillRect(25, 10, 14, 44); x.fillRect(10, 25, 44, 14) }) // bianca su verde: pronto soccorso

/** L'akja: il toboga del soccorso, scafo di vetroresina con le stanghe, telo allacciato, cinghie. */
export function* akja(B, tinta = '#c4481e') {
  const scafo = (u, v, d = 0) => { const z = -1.05 + v * 2.1, punta = Math.max(0, Math.abs(v - 0.5) - 0.32) / 0.18, w = (0.28 - 0.13 * punta ** 1.6) - d, a = (u - 0.5) * PI * 1.06, su = 0.30 * punta ** 2; return [Math.sin(a) * w, 0.03 + su * 0.75 + d + (1 - Math.cos(a) ** 1) * (0.26 - su * 0.4) * 0.95, z] }
  B.con(tinta, 'pvc', 0.4).griglia(B.grado > 1 ? 14 : 8, B.grado > 1 ? 26 : 12, (u, v) => scafo(u, v), { metri: [0.8, 2.1], rovescia: false }); B.con('#8f3414', 'pvc', 0.2).griglia(10, 20, (u, v) => scafo(u, v, 0.012), { metri: [0.8, 2.1], rovescia: true })
  B.con('#2a2d30', 'gomma', 0.3); for (const u of [0, 1]) B.tubo(Array.from({ length: 22 }, (_, i) => scafo(u, i / 21)), 0.014, 7); B.con('#8b9297', 'alluminio'); for (const x of [-0.12, 0, 0.12]) B.tubo(Array.from({ length: 12 }, (_, i) => [x * 0.9, scafo(0.5, 0.06 + i * 0.08)[1] - 0.012 + x * x, scafo(0.5, 0.06 + i * 0.08)[2]]), 0.01, 5); yield
  // il ferito non c'è: il materassino e la coperta sotto il telo
  B.con('#2f5a49', 'tessuto', 0.55).griglia(12, 24, (u, v) => { const a = (u - 0.5) * PI, g = Math.sin(Math.PI * Math.min(1, v * 1.02)) ** 0.35; return [Math.sin(a) * 0.255 * (0.62 + 0.38 * g), 0.27 + Math.cos(a) * (0.11 + 0.025 * Math.sin(v * 23) + 0.02 * Math.sin(v * 9 + 1)) * g, -0.86 + v * 1.72] }, { metri: [0.6, 1.7], rovescia: true })
  const telo = (a, z, f) => { const v = (z + 0.86) / 1.72, g = Math.sin(Math.PI * Math.min(1, v * 1.02)) ** 0.35; return [Math.sin(a) * (0.255 * (0.62 + 0.38 * g) + f), 0.27 + Math.cos(a) * ((0.11 + 0.025 * Math.sin(v * 23) + 0.02 * Math.sin(v * 9 + 1)) * g + f), z] }
  for (const z of [-0.55, 0, 0.55]) { // la cinghia segue la coperta, scende al bordo e si aggancia a un anello
    B.con('#d8b321', 'tessuto', 0.2).griglia(18, 3, (u, v) => { const a = (u - 0.5) * PI * 1.02, p = telo(a, z + (v - 0.5) * 0.05, 0.007 + 0.003 * Math.sin(v * PI)); return p }, { metri: [0.6, 0.05], rovescia: true }); const c = telo(0.2, z, 0.014); B.qui(c, [0, 0, -0.2], () => { B.con('#aeb4b8', 'alluminio').scatola([0.066, 0.010, 0.07], [0, 0, 0], null, 0.004); B.con('#b3261e', 'pvc').scatola([0.024, 0.008, 0.030], [0, 0.008, 0], null, 0.003) })
    if (B.grado) for (const l of [-1, 1]) { const q = scafo(l > 0 ? 1 : 0, (z + 1.05) / 2.1); B.con('#8b9297', 'zinco').anello(0.024, 0.005, [q[0] + l * 0.012, q[1] - 0.03, z], [0, PI / 2, 0], 14, 6); B.bullone(q[0] + l * 0.004, q[1] - 0.055, z, 0.009, [0, l * PI / 2, 0]) }
  }
  // le due testate: labbro di gomma che chiude lo scafo; stanghe infilate nei manicotti imbullonati
  for (const v of [0, 1]) { B.con('#2a2d30', 'gomma', 0.3).tubo(Array.from({ length: 17 }, (_, i) => scafo(i / 16, v)), 0.014, 7); B.con(tinta, 'pvc', 0.5).griglia(12, 4, (u, w) => { const p = scafo(u, v ? 0.985 : 0.015), k = 1 - w; return [p[0] * k, p[1] + (0.235 - p[1]) * w * 0.55, p[2] - (v ? 1 : -1) * 0.10 * w] }, { metri: [0.3, 0.2], rovescia: !v }) }
  for (const e of [-1, 1]) for (const l of [-1, 1]) {
    B.con('#b9bfc4', 'alluminio', 0.3).curvo([[l * 0.236, 0.250, e * 0.66], [l * 0.232, 0.285, e * 0.86], [l * 0.24, 0.42, e * 1.15], [l * 0.25, 0.62, e * 1.75], [l * 0.25, 0.66, e * 1.95]], 0.015, 10)
    B.con('#3a3e43', 'vernice', 0.2).tubo([[l * 0.236, 0.250, e * 0.66], [l * 0.233, 0.275, e * 0.82]], 0.022, 10); if (B.grado > 1) for (const z of [0.69, 0.78]) B.bullone(l * 0.258, 0.255 + (z - 0.66) * 0.15, e * z, 0.008, [0, l * PI / 2, 0])
    B.con('#1c1e20', 'gomma').tubo([[l * 0.25, 0.632, e * 1.79], [l * 0.25, 0.637, e * 1.81], [l * 0.25, 0.662, e * 1.95], [l * 0.25, 0.665, e * 1.97]], 0.0205, 10)
  }
  const scudo = croce(); for (const l of [-1, 1]) B.con('#ffffff', 'pvc').griglia(6, 6, (u, v) => { const p = scafo(l > 0 ? 0.80 + 0.13 * v : 0.20 - 0.13 * v, 0.60 + (l > 0 ? 0.5 - u : u - 0.5) * 0.062); return [p[0] + l * 0.004, p[1] - 0.001, p[2]] }, { zona: scudo, metri: [0.13, 0.13] })
}

/** Lo slittino di legno, come quelli che si noleggiano ai rifugi. */
export function* slittino(B) {
  const LEGNO = '#a87342'; for (const l of [-1, 1]) {
    B.con(LEGNO, 'legno', 0.3).curvo([[l * 0.2, 0.05, -0.5], [l * 0.2, 0.045, 0.3], [l * 0.195, 0.09, 0.52], [l * 0.18, 0.2, 0.66], [l * 0.15, 0.33, 0.68]], 0.019, 8); B.con('#8b9297', 'alluminio').tubo([[l * 0.2, 0.026, -0.5], [l * 0.2, 0.022, 0.3], [l * 0.195, 0.066, 0.53]], 0.012, 5)
    B.con(LEGNO, 'legno', 0.4); for (const z of [-0.34, 0.22]) B.tubo([[l * 0.2, 0.05, z], [l * 0.15, 0.27, z]], 0.017, 7)
    for (let k = 0; k < 3; k++) if (l > 0 || k) B.scatola([0.056, 0.019, 1.02 - 0.03 * k], [l * k * 0.082, 0.292, -0.05 + 0.006 * k * l], [0, l * k * 0.004, 0], 0.0085)
  }
  for (const z of [-0.34, 0.22]) B.scatola([0.4, 0.026, 0.04], [0, 0.268, z], null, 0.006); B.tubo([[-0.15, 0.33, 0.68], [0.15, 0.33, 0.68]], 0.016, 7); for (const z of [-0.34, 0.22]) for (let k = -2; k <= 2; k++) B.bullone(k * 0.082, 0.302, z, 0.006, [-PI / 2, 0, 0])
  if (B.grado) for (const l of [-1, 1]) for (const z of [-0.34, 0.22]) { // ferri che tengono le gambe, sotto e sopra, con le loro viti
    B.con('#7f868b', 'zinco', 0.2); B.tubo([[l * 0.199, 0.070, z - 0.028], [l * 0.199, 0.074, z], [l * 0.199, 0.070, z + 0.028]], 0.0215, 9); B.tubo([[l * 0.158, 0.232, z], [l * 0.153, 0.256, z]], 0.0195, 9); if (B.grado > 1) { B.bullone(l * 0.219, 0.074, z, 0.0055, [0, l * PI / 2, 0]); B.bullone(l * 0.176, 0.244, z, 0.0055, [0, l * PI / 2, 0]) }
  }
  if (B.grado > 1) for (const l of [-1, 1]) { B.con('#b3261e', 'corda').anello(0.019, 0.0062, [l * 0.128, 0.33, 0.68], [0, PI / 2, 0], 14, 6).anello(0.019, 0.0062, [l * 0.117, 0.33, 0.68], [0, PI / 2 + 0.15, 0], 14, 6); B.con('#8b9297', 'alluminio').tubo([[l * 0.2, 0.034, -0.502], [l * 0.2, 0.05, -0.512], [l * 0.2, 0.068, -0.502]], 0.010, 6) }
  B.con('#b3261e', 'corda').fune([-0.122, 0.315, 0.695], [0.122, 0.315, 0.695], 0.006, 0.24, 14); B.cappello([0.37, 0.5], [0.01, 0.300, -0.22], [0, 0.05, 0], 0.04, 8)
}

const esa = (c) => '#' + c.toString(16).padStart(6, '0'), sciDi = (i) => sceltaGente(i * 7 + 2).sci
/** Uno sci in piedi, appoggiato: gli stessi disegni e misure di quelli che si portano (attrezzi-grafiche.js), punta che curva, attacco, anima di legno sul fianco. */
export function sci(B, i) {
  const id = sciDi(i), D = SCI[id], F = formaSci(id), L = F.avanti + F.dietro, W = Math.max(...F.larghi) / 2, p = (u, v0, d) => { const v = 1 - (1 - v0) ** 1.7, y = v * L, k = Math.max(0, v - 0.93) / 0.07, w = W * (1 - 0.32 * Math.sin(Math.min(1, v / 0.93) * PI) ** 2) * Math.sqrt(Math.max(0, 1 - k ** 2.4)); return [(u - 0.5) * 2 * Math.max(0.004, w), y, d + 0.075 * (Math.max(0, v - 0.88) / 0.12) ** 1.7 + 0.012 * Math.sin(v * PI)] }
  const z = T('sci-' + id, 48, 512, (x) => { const f = foglioAttrezzo(id, 512), k = f.image; x.drawImage(k, 0, 0, k.width / 2, k.height, 0, 0, 48, 512); f.dispose() })
  B.con('#ffffff', 'liscio', 0.12).griglia(2, B.grado > 1 ? 18 : 5, (u, v) => p(u, v, 0.007), { zona: z, stampa: (u, v) => [u, 1 - (1 - v) ** 1.7], metri: [0.1, L] }); B.con('#26292c', 'pvc', 0.1).griglia(2, B.grado > 1 ? 18 : 5, (u, v) => p(u, v, -0.007), { metri: [0.1, L], rovescia: true }); B.con('#c3a06a', 'legno'); for (const l of [0, 1]) B.griglia(1, B.grado > 1 ? 18 : 5, (u, v) => p(l, v, l ? 0.007 - u * 0.014 : -0.007 + u * 0.014), { metri: [0.014, L], rovescia: false })
  if (B.grado) { B.con(esa(D.c1), 'gomma', 0.3).scatola([0.062, 0.1, 0.045], [0, L * 0.4, 0.042], null, 0.012).scatola([0.066, 0.075, 0.05], [0, L * 0.4 + 0.34, 0.044], null, 0.014); B.con('#8b9297', 'alluminio').scatola([0.05, 0.38, 0.01], [0, L * 0.4 + 0.17, 0.024], null, 0.003) }
}
/** La rastrelliera: cavalletti di larice, traverse coi pioli, sci e bastoncini appoggiati. */
export function* rastrelliera(B, quanti = 9) {
  const LEGNO = '#7a5b41', W = 2.6
  for (const l of [-1, 1]) { B.con(LEGNO, 'legno', 0.35).scatola([0.09, 1.5, 0.09], [l * W / 2, 0.62, -0.18], [0.22, 0, 0], 0.012).scatola([0.09, 1.5, 0.09], [l * W / 2, 0.62, 0.3], [-0.3, 0, 0], 0.012); B.bullone(l * (W / 2 + 0.046), 1.2, 0.06, 0.018, [0, l * PI / 2, 0]); B.cumulo(l * W / 2, -0.36, 0.26, 0.07, 0.05).cumulo(l * W / 2, 0.5, 0.26, 0.07, 0.05) }
  B.con(LEGNO, 'legno', 0.6).scatola([W + 0.3, 0.1, 0.09], [0, 1.24, 0.03], null, 0.014).scatola([W + 0.1, 0.09, 0.06], [0, 0.32, 0.33], null, 0.012); B.cappello([W + 0.24, 0.1], [0, 1.29, 0.03], null, 0.045, 2)
  B.con('#a87342', 'legno'); if (B.grado) for (let k = 0; k <= 14; k++) B.tubo([[-W / 2 + 0.1 + k * (W - 0.2) / 14, 1.23, 0.06], [-W / 2 + 0.1 + k * (W - 0.2) / 14, 1.27, 0.23]], 0.013, 6); yield
  for (let i = 0; i < quanti; i++) { const x = -W / 2 + 0.24 + i * (W - 0.46) / Math.max(1, quanti - 1); for (const d of [0, 0.055]) B.qui([x + d * 1.1 - 0.02, 0.0, 0.5 + d * 0.3], [-0.31 + 0.02 * Math.sin(i * 7), 0.12 * Math.sin(i * 5 + d * 30), 0.03 * Math.sin(i * 3)], () => sci(B, i)); if (i % 2 === 0 && B.grado) for (const d of [0, 0.03]) { B.con(esa(SCI[sciDi(i)].asta), 'alluminio').tubo([[x + 0.13 + d, 0, 0.5], [x + 0.14 + d, 1.12, 0.17]], 0.0085, 6); B.con('#1c1e20', 'gomma').tubo([[x + 0.14 + d, 1.12, 0.17], [x + 0.142 + d, 1.25, 0.13]], 0.015, 6); B.tornio([[0.005, 0.015], [0.045, 0], [0.05, -0.004]], 10, [x + 0.13 + d, 0.07, 0.48]) } yield }
}
/** Il cestino della pista: tamburo di doghe con l'anello d'acciaio, coperchio con la neve, sacco. */
export function* cestino(B) {
  B.con('#7a5b41', 'legno', 0.3); const n = B.tondo(18); for (let k = 0; k < n; k++) { const a = k / n * 2 * PI; B.scatola([2 * PI * 0.245 / n - 0.008, 0.66, 0.024], [Math.sin(a) * 0.245, 0.5, Math.cos(a) * 0.245], [0, a, 0], 0.005) }
  B.con('#1d1f21', 'pvc').tornio([[0.225, 0.2], [0.23, 0.84], [0.262, 0.85], [0.266, 0.8]], 22); B.con('#8b9297', 'zinco', 0.3); for (const y of [0.28, 0.72]) B.tornio([[0.256, y - 0.016], [0.262, y - 0.014], [0.262, y + 0.014], [0.256, y + 0.016]], 26)
  B.palo(-0.33, 0, -0.3, 1.16, 0.024).scatola([0.09, 0.02, 0.05], [-0.29, 0.5, 0], null, 0.004); B.con('#2f5a49', 'vernice', 0.9).tornio([[0.3, 1.06], [0.31, 1.07], [0.3, 1.09], [0.2, 1.15], [0.08, 1.18], [0, 1.185]], 24); B.con('#8b9297', 'zinco'); for (const a of [0.8, 2.4, 4.4]) B.tubo([[Math.sin(a) * 0.24, 0.82, Math.cos(a) * 0.24], [Math.sin(a) * 0.27, 1.07, Math.cos(a) * 0.27]], 0.008, 5)
  const N = (x, z) => 1.115 + 0.075 - (x * x + z * z) * 0.62; B.con('#eef2f9', 'neve').tornio([[0, 1.27], [0.1, 1.262], [0.2, 1.23], [0.27, 1.17], [0.285, 1.12], [0.27, 1.095]], 20)
  B.con('#ffffff', 'vernice').etichetta(T('rifiuti', 160, 120, (x) => { x.fillStyle = '#2f5a49'; x.fillRect(0, 0, 160, 120); x.fillStyle = '#f0efe8'; x.font = font(34); x.textAlign = 'center'; x.fillText('RIFIUTI', 80, 48); x.font = font(28, 600); x.fillText('ABFALL', 80, 84); x.fillRect(30, 98, 100, 3) }), 0.268, -0.42, 0.42, 0.42, 0.58); B.cumulo(0, 0, 0.5, 0.1, 0.24)
}
/** La panchina di larice col panorama davanti. */
export function* panchina(B) {
  const L = '#8c6038'; for (const l of [-1, 1]) { B.con(L, 'legno', 0.3).scatola([0.1, 0.62, 0.12], [l * 0.66, 0.16, 0.16], null, 0.014).scatola([0.1, 1.12, 0.1], [l * 0.66, 0.42, -0.26], [-0.16, 0, 0], 0.014).scatola([0.08, 0.09, 0.56], [l * 0.66, 0.42, -0.02], null, 0.012); B.bullone(l * 0.702, 0.42, -0.24, 0.016, [0, l * PI / 2, 0]).bullone(l * 0.702, 0.42, 0.16, 0.016, [0, l * PI / 2, 0]); B.cumulo(l * 0.66, 0.16, 0.26, 0.08, 0.06).cumulo(l * 0.66, -0.24, 0.24, 0.07, 0.05) }
  for (let k = 0; k < 4; k++) B.con(L, 'legno', 0.55).scatola([1.72, 0.045, 0.115], [0, 0.488, -0.17 + k * 0.128], null, 0.012); for (let k = 0; k < 3; k++) B.scatola([1.72, 0.12, 0.036], [0, 0.66 + k * 0.145, -0.252 - k * 0.024], [-0.16, 0, 0], 0.012)
  B.cappello([1.5, 0.34], [0.05, 0.51, -0.02], null, 0.1, 3); B.cappello([1.66, 0.05], [0, 1.015, -0.315], null, 0.045, 6)
  B.con('#ffffff', 'legno', 0.1, { segni: 8 }).scatola([0.6, 0.085, 0.004], [0, 0.806, -0.252], [-0.16, 0, 0], 0.001, { davanti: T('belvedere', 320, 46, (x) => { x.fillStyle = '#b98a58'; x.fillRect(0, 0, 320, 46); x.fillStyle = '#4b2c14'; x.font = font(34, 700); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('BELVEDERE · AUSSICHT', 160, 25, 300) }) })
}
/** La webcam sul palo, con lo schermo antineve, l'antenna e il pannello solare. */
export function* webcam(B) {
  B.con('#b9bfc4', 'zinco', 0.3).palo(0, 0, -0.4, 4.1, 0.045, 14); B.tornio([[0.045, 4.1], [0.05, 4.11], [0.03, 4.14], [0, 4.145]], 12); B.con('#d9dbd8', 'vernice', 0.8).scatola([0.3, 0.4, 0.2], [0, 2.3, -0.15], null, 0.014); B.fascetta(2.42, 0.045).fascetta(2.18, 0.045); B.cappello([0.3, 0.2], [0, 2.5, -0.15], null, 0.05, 2)
  if (B.grado > 1) { // l'armadietto si apre: sportello col suo labbro, cerniere, serratura, passacavi, tettuccio e targhetta
    const z = -0.252; B.con('#e2e4e0', 'vernice', 0.5).scatola([0.272, 0.372, 0.012], [0, 2.296, z], null, 0.006); B.con('#3a3f43', 'gomma').scatola([0.28, 0.38, 0.006], [0, 2.296, z + 0.006], null, 0.002); B.con('#c9ccc8', 'vernice', 0.4).scatola([0.33, 0.01, 0.235], [0, 2.503, -0.16], [-0.05, 0, 0], 0.004)
    B.con('#9aa1a6', 'zinco'); for (const y of [2.17, 2.42]) B.tubo([[0.139, y - 0.022, z - 0.002], [0.139, y + 0.022, z - 0.002]], 0.007, 8).scatola([0.03, 0.036, 0.003], [0.122, y, z - 0.007], null, 0.001)
    B.con('#23272a', 'plastica').tornio([[0, 0.012], [0.015, 0.012], [0.018, 0], [0.018, -0.003]], 14, [-0.104, 2.30, z - 0.006], [-PI / 2, 0, 0]); B.con('#c9ced2', 'acciaio').scatola([0.003, 0.016, 0.003], [-0.104, 2.30, z - 0.0185], null, 0)
    B.con('#e8c21a', 'pvc').scatola([0.07, 0.062, 0.002], [0.02, 2.40, z - 0.0065], null, 0.001); B.con('#1a1c1e', 'pvc').tubo([[0.026, 2.42, z - 0.009], [0.010, 2.400, z - 0.009], [0.028, 2.400, z - 0.009], [0.012, 2.378, z - 0.009]], 0.0028, 4)
    B.con('#6d757b', 'zinco'); for (let k = 0; k < 4; k++) B.scatola([0.09, 0.004, 0.006], [0.02, 2.185 + k * 0.014, z - 0.008], [0.5, 0, 0], 0.001)
    B.con('#17191b', 'gomma'); for (const x of [-0.06, 0.04]) B.tornio([[0.010, -0.03], [0.014, -0.028], [0.014, -0.014], [0.018, -0.013], [0.018, 0]], 8, [x, 2.10, -0.12])
  }
  B.con('#8b9297', 'zinco').tubo([[0, 3.86, 0], [0, 3.88, 0.2], [0, 3.82, 0.3]], 0.02, 10); B.fascetta(3.86, 0.045); if (B.grado > 1) { B.con('#c9ced2', 'acciaio').tornio([[0, 0.026], [0.018, 0.022], [0.027, 0.006], [0.027, -0.006], [0.018, -0.022], [0, -0.026]], 14, [0, 3.825, 0.305]); B.con('#8b9297', 'zinco').scatola([0.09, 0.008, 0.10], [0, 3.80, 0.32], [0.12, 0, 0], 0.003); for (const x of [-0.032, 0.032]) B.bullone(x, 3.804, 0.35, 0.007) }
  B.qui([0, 3.72, 0.38], [0.12, 0, 0], () => { B.con('#e6e7e4', 'vernice', 0.5).carena([{ z: -0.2, y0: -0.07, y1: 0.07, w0: 0.14, w1: 0.13, r: 0.04 }, { z: 0.17, y0: -0.07, y1: 0.07, w0: 0.14, w1: 0.13, r: 0.04 }]); B.con('#dcdedb', 'vernice', 0.9).scatola([0.18, 0.008, 0.5], [0, 0.09, 0.05], null, 0.003); B.con('#15181b', 'vetro').tornio([[0, 0.01], [0.035, 0.008], [0.05, 0]], 18, [0, 0, 0.17], [PI / 2, 0, 0]); B.con('#1c1e20', 'gomma').tornio([[0.05, 0], [0.052, 0.012], [0.06, 0.012], [0.06, 0]], 18, [0, 0, 0.168], [PI / 2, 0, 0]); B.cappello([0.16, 0.42], [0, 0.094, 0.03], null, 0.04, 3) })
  B.con('#8b9297', 'zinco'); for (const x of [-0.16, 0.16]) B.tubo([[x, 3.24, -0.09], [x * 0.35, 3.05, -0.03]], 0.011, 7); B.fascetta(3.05, 0.045).fascetta(3.24, 0.045);
  B.qui([0, 3.15, -0.18], [-0.95, PI, 0], () => { B.con('#8b9297', 'alluminio', 0.5).scatola([0.62, 0.44, 0.03], [0, 0, 0], null, 0.004); B.con('#141f38', 'vetro', 0.2).scatola([0.59, 0.41, 0.004], [0, 0, 0.016], null, 0.001); if (B.grado > 1) { B.con('#9aa1a6', 'alluminio'); for (let k = -2; k <= 2; k++) B.scatola([0.003, 0.41, 0.002], [k * 0.1, 0, 0.0185], null, 0); for (const k of [-1, 0, 1]) B.scatola([0.59, 0.003, 0.002], [0, k * 0.1, 0.0185], null, 0) } })
  B.con('#17191b', 'gomma').curvo([[0.05, 2.1, -0.1], [0.055, 1.2, -0.03], [0.055, 0, -0.03]], 0.01, 5).curvo([[0.04, 2.5, -0.12], [0.055, 3, -0.03], [0.03, 3.7, 0.05], [0, 3.7, 0.18]], 0.008, 5)
  B.con('#ffffff', 'vernice').scatola([0.24, 0.2, 0.004], [0, 1.62, 0.05], null, 0.001, { davanti: T('webcam', 192, 160, (x) => { x.fillStyle = '#f0f1ee'; x.fillRect(0, 0, 192, 160); x.fillStyle = '#1c3f78'; x.fillRect(0, 0, 192, 46); x.fillStyle = '#fff'; x.font = font(32); x.textAlign = 'center'; x.fillText('WEBCAM', 96, 34); x.fillStyle = '#20262d'; x.font = font(22, 600); x.fillText('Area videoripresa', 96, 84, 176); x.fillText('Videoüberwachung', 96, 114, 176); x.font = font(17, 500); logoIn(x, 'vadopiano', 96, 141, 150, 26, { colore: '#20262d', filo: '#f0f1ee' }) }) }); B.fascetta(1.62, 0.045)
  B.cumulo(0, 0, 0.42, 0.1, 0.05)
}
