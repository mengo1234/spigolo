// I cannoni della neve programmata, costruiti come sono fatti davvero: lamiera calandrata con le flange imbullonate, forcella in piastra, ralla dentata,
// corona di ugelli, compressore alettato, valvole, attacchi rapidi, e addosso il ghiaccio che fanno da soli. Marca inventata.
// `solo` ('base' | 'testa') dà un pezzo per volta: la testa gira e si alza attorno a PERNO quando la si comanda.
import { tipografia } from './sostanze.js'
import { stampaMarca } from './stampe-marche.js'

const PI = Math.PI, PI2 = PI * 2, font = (px, peso = 700) => `${peso} ${px}px "Barlow Condensed", "Arial Narrow", sans-serif`
const T = (chiave, w, h, f) => tipografia().zona(chiave, w, h, f), caso = (a, b = 0) => { const n = Math.sin(a * 91.7 + b * 47.3) * 43758.5; return n - Math.floor(n) }
export const PERNO = 3.12, ALZO = 0.3
const GIALLO = '#cf9a17', SCURO = '#2a2e33', FERRO = '#8e959a', CROMO = '#b9c0c5', TELO = '#1f4a86', BLU = '#16243c'

const quadro = () => T('cannone-quadro', 176, 208, (x) => { // la porta del quadro di comando
  x.fillStyle = '#c9ccca'; x.fillRect(0, 0, 176, 208); x.fillStyle = '#1a1e23'; x.beginPath(); x.roundRect(18, 14, 140, 74, 6); x.fill(); x.fillStyle = '#0d2f3a'; x.fillRect(26, 22, 124, 44); x.fillStyle = '#8fe6d2'; x.font = font(26); x.textBaseline = 'middle'; x.fillText('-6,4°', 32, 37); x.fillText('82%', 100, 37); x.font = font(13, 600); x.fillText('BULBO UMIDO -7,6', 32, 57)
  for (let i = 0; i < 5; i++) { x.fillStyle = i === 1 ? '#5fd07f' : '#59636c'; x.fillRect(28 + i * 25, 73, 18, 8) }
  x.fillStyle = '#e3b81e'; x.beginPath(); x.arc(46, 122, 21, 0, 7); x.fill(); x.fillStyle = '#e3b81e'; x.fillRect(102, 101, 44, 42); x.fillStyle = '#22272c'; x.font = font(12, 600); x.fillText('EMERGENZA', 20, 154); x.fillText('0        I', 108, 154)
  x.fillStyle = '#eceeec'; x.fillRect(16, 166, 144, 32); x.strokeStyle = '#6a7074'; x.lineWidth = 1.5; x.strokeRect(16, 166, 144, 32); x.fillStyle = '#22272c'; x.font = font(14, 600); x.fillText('BUFERA 60   400 V   26 kW', 22, 176); x.fillText('Matr. 04417   IP 55', 22, 190)
})
const triangolo = () => T('cannone-pericolo', 72, 72, (x) => { x.fillStyle = '#e2b021'; x.fillRect(0, 0, 72, 72); x.fillStyle = '#15171a'; x.beginPath(); x.moveTo(36, 7); x.lineTo(67, 63); x.lineTo(5, 63); x.fill(); x.fillStyle = '#eab927'; x.beginPath(); x.moveTo(36, 18); x.lineTo(58, 58); x.lineTo(14, 58); x.fill(); x.fillStyle = '#15171a'; x.beginPath(); x.moveTo(39, 25); x.lineTo(28, 42); x.lineTo(35, 42); x.lineTo(31, 55); x.lineTo(45, 37); x.lineTo(37, 37); x.fill() })
const avviso = () => T('cannone-avviso', 224, 96, (x) => { x.fillStyle = '#eceeec'; x.fillRect(0, 0, 224, 96); x.fillStyle = '#e2b021'; x.fillRect(0, 0, 224, 30); x.fillStyle = '#15171a'; x.font = font(22, 800); x.textBaseline = 'middle'; x.textAlign = 'center'; x.fillText('ATTENZIONE  ·  ACHTUNG', 112, 16, 206); x.font = font(18, 600); x.fillText('Avvio automatico', 112, 48); x.fillText('Automatischer Anlauf', 112, 74) })

/** Ghiaccioli: punti [x, y, z] da cui pendono, lunghi a caso; `giu` è il verso del basso (la testa è inclinata). */
function ghiaccioli(B, punti, lungo, giu = [0, -1, 0], seme = 1) {
  if (!B.grado) return; B.con('#d3e4ef', 'ghiaccio'); punti.forEach(([x, y, z], i) => { const l = lungo * (0.25 + 0.95 * caso(i, seme) ** 2), r = 0.007 + 0.013 * caso(i, seme + 3) * Math.min(1, l / 0.12), s = (caso(i, seme + 5) - 0.5) * 0.02
    B.tubo([0, 0.12, 0.5, 0.85, 1].map((t) => [x + giu[0] * l * t + s * t, y + giu[1] * l * t + 0.004 * (1 - t), z + giu[2] * l * t]), (t) => Math.max(0.0012, r * (1 - t) ** 0.75 * (1 + 0.18 * Math.sin(t * 19 + i))), 6, { tappi: false }) })
}
/** La galaverna: una crosta gonfia e granulosa lungo una curva c(u) → [x, y, z] con sezione r. */
function galaverna(B, c, r, nu = 18, seme = 1) {
  if (!B.grado) return; const n = B.grado > 1 ? nu : nu >> 1; B.con('#e9f0f8', 'neve').griglia(n, 7, (u, v) => { const [x, y, z, ax = 0, ay = -1, az = 0, bx = 0, by = 0, bz = 1] = c(u), g = v * PI2, k = Math.sin(PI * Math.min(1, Math.max(0, u))) ** 0.45, q = r * k * (0.75 + 0.5 * caso(Math.round(u * n), Math.round(v * 7) % 7 + seme)), e = Math.cos(g) * q, f = Math.sin(g) * q; return [x + ax * e + bx * f, y + ay * e + by * f, z + az * e + bz * f] }, { giro: false, metri: [0.8, 0.3] })
}
/** Bulloni in cerchio attorno all'asse y del momento. */
const giroBulloni = (B, n, R, y, r = 0.013, da = 0) => { if (B.grado > 1) for (let k = 0; k < n; k++) { const a = da + k / n * PI2; B.bullone(Math.cos(a) * R, y, Math.sin(a) * R, r, [-PI / 2, 0, 0]) } }
/** Attacco rapido di una manichetta: raccordo, ghiera, due leve, e la manichetta infilata. */
const attacco = (B, r, dove, giro) => B.qui(dove, giro, () => { B.con(CROMO, 'alluminio', 0.15).tornio([[r * 1.05, -0.01], [r * 1.55, -0.008], [r * 1.55, 0.018], [r * 1.55, 0.018], [r * 1.28, 0.022], [r * 1.28, 0.05], [r * 1.28, 0.05], [r * 1.62, 0.053], [r * 1.62, 0.1], [r * 1.62, 0.1], [r * 1.22, 0.105], [r * 1.2, 0.15], [r * 1.02, 0.155]], 16); if (B.grado > 1) for (const l of [-1, 1]) B.con(FERRO, 'zinco').lastra(specchia(l, [[r * 1.6, 0.048], [r * 1.6 + 0.012, 0.048], [r * 1.6 + 0.014, 0.135], [r * 1.6 + 0.004, 0.14]]), 0.012) })
/** La stessa sagoma dall'altra parte, con i punti ancora in senso antiorario. */
const specchia = (l, P) => (l > 0 ? P : P.map(([x, y]) => [-x, y]).reverse())
const fascette = (B, l, r) => { if (B.grado > 1) for (const [p, g] of l) B.qui(p, g, () => B.con('#c5cacd', 'zinco').tornio([[r + 0.001, -0.008], [r + 0.004, -0.007], [r + 0.004, 0.007], [r + 0.001, 0.008]], 12)) }

/** Il piede: plinto, colonna flangiata, scaletta, e il materasso di protezione a quattro facce con cuciture, velcro e cinghie a cricchetto. */
function piede(B, alto, { r = 0.11, scala = true, telo = TELO } = {}) {
  const scuro = '#' + [1, 3, 5].map((i) => Math.round(parseInt(telo.slice(i, i + 2), 16) * 0.78).toString(16).padStart(2, '0')).join('') // orli, patta e coperchio: lo stesso telo, più in ombra
  B.con('#a9adab', 'pvc', 0.2).tornio([[0.46, -0.5], [0.46, 0.03], [0.44, 0.05], [0, 0.055]], 20) // il plinto di cemento, che quasi non si vede
  B.con('#b4babf', 'zinco', 0.2).palo(0, 0, -0.1, alto - 0.03, r, 24).tornio([[r, alto - 0.075], [r + 0.075, alto - 0.07], [r + 0.075, alto - 0.07], [r + 0.075, alto - 0.045], [r + 0.075, alto - 0.045], [r, alto - 0.04]], 26); giroBulloni(B, 8, r + 0.048, alto - 0.043)
  if (B.grado > 1) for (let k = 0; k < 4; k++) B.qui([0, 0, 0], [0, k * PI / 2 + PI / 4, 0], () => B.con('#a9afb4', 'zinco').lastra([[r - 0.004, alto - 0.19], [r + 0.012, alto - 0.19], [r + 0.068, alto - 0.078], [r - 0.004, alto - 0.078]], 0.01)) // i fazzoletti saldati
  const h = 1.98, y0 = -0.12, m = 0.265, raggio = 0.1, CINGHIE = [0.17, 0.5, 0.83]
  // il profilo in pianta: un quadrato dagli spigoli tondi, le facce un poco gonfie, rientrate dove passano le cinghie
  const pianta = (u, v) => { const a = u * PI2, c = Math.cos(a), s = Math.sin(a), n = 5.2, q = m / (Math.abs(c) ** n + Math.abs(s) ** n) ** (1 / n), faccia = Math.abs(Math.sin(2 * a)), gonfia = 0.017 * (1 - faccia ** 6) * Math.sin(PI * ((v * 3) % 1)) ** 0.6, cinta = CINGHIE.reduce((t, k) => t + 0.013 * Math.exp(-(((v - k) / 0.017) ** 2)), 0), orlo = 0.035 * (Math.max(0, v - 0.972) / 0.028) ** 2 + 0.03 * (Math.max(0, 0.03 - v) / 0.03) ** 2, piega = B.grado > 1 ? 0.0035 * Math.sin(a * 9 + v * 31) * Math.exp(-(CINGHIE.reduce((t, k) => Math.min(t, Math.abs(v - k)), 1) / 0.055)) : 0; const R = q + gonfia - cinta - orlo + piega; return [c * R, y0 + v * h, s * R] }
  B.con(telo, 'pvc', 0.22).griglia(B.tondo(64), B.grado > 1 ? 54 : B.grado ? 18 : 3, pianta, { giro: true, rovescia: true, metri: [2, h] })
  B.con(scuro, 'pvc', 0.4).griglia(B.tondo(32), 1, (u, v) => { const [x, , z] = pianta(u, 1); return [x * (1 - v * 0.62), y0 + h - v * 0.012, z * (1 - v * 0.62)] }, { giro: true, rovescia: true })
  if (B.grado) {
    for (const v of CINGHIE) { // tesa sopra il telo: passa dal punto più gonfio che ha attorno, coi bordi che rientrano
      B.con('#24272b', 'tessuto').griglia(B.tondo(64), 5, (u, w) => { const [x, y, z] = pianta(u, v), l = Math.hypot(x, z), fuori = Math.max(...[-0.026, -0.013, 0, 0.013, 0.026].map((d) => { const q = pianta(u, v + d); return Math.hypot(q[0], q[2]) })), e = Math.min(w, 1 - w), k = (fuori + (e < 0.1 ? -0.012 : 0.0045)) / l, h2 = w < 0.1 ? -0.024 : w > 0.9 ? 0.024 : (w - 0.5) * 0.078; return [x * k, y + h2, z * k] }, { giro: true, rovescia: true, metri: [2, 0.05] })
      B.qui([0.03, y0 + v * h, m + 0.012], null, () => { B.con(CROMO, 'zinco').scatola([0.085, 0.052, 0.012], [0, 0, 0.004], null, 0.004).scatola([0.05, 0.034, 0.02], [0.012, 0, 0.014], [0, 0.18, 0], 0.005); if (B.grado > 1) B.palo(-0.03, 0.013, -0.024, 0.024, 0.007, 8); B.con('#24272b', 'tessuto').scatola([0.035, 0.17, 0.003], [-0.055, -0.07, 0.006], [0.05, 0, 0.06], 0.001) }) }
    // la patta di velcro sullo spigolo dietro e i bordini cuciti sopra e sotto
    B.con(scuro, 'pvc', 0.2); for (const v of [0.985, 0.012]) B.tubo(Array.from({ length: B.tondo(40) + 1 }, (_, i, a) => { const p = pianta(i / B.tondo(40), v); return [p[0] * 1.012, p[1], p[2] * 1.012] }), 0.008, 6, { tappi: false })
    B.griglia(2, 12, (u, v) => { const [x, y, z] = pianta(0.65 + u * 0.05, 0.03 + v * 0.94), l = Math.hypot(x, z); return [x * (1 + 0.006 / l), y, z * (1 + 0.006 / l)] }, { rovescia: true, metri: [0.12, 1.9] })
  }
  B.con('#ffffff', 'pvc', 0.12).griglia(12, 6, (u, v) => { const q = 0.605 + v * 0.115, [x, , z] = pianta(0.165 + u * 0.17, q), l = Math.hypot(x, z); return [x * (1 + 0.006 / l), y0 + q * h, z * (1 + 0.006 / l)] }, { zona: stampaMarca('bufera', 300, 84, { fondo: '#e9ebe7', colore: BLU, filo: '#2f86c9' }), rovescia: true, stampa: (u, v) => [1 - u, v] })
  if (scala && B.grado) { // i gradini saldati sopra il materasso
    B.con('#9aa1a6', 'zinco', 0.4); for (let k = 0; k < 2; k++) { const y = 2.05 + k * 0.2, l = k ? 1 : -1; B.tubo([[l * (r - 0.01), y, 0], [l * (r + 0.15), y, 0], [l * (r + 0.15), y, 0], [l * (r + 0.15), y + 0.035, 0]], 0.0095, 7) }
  }
  B.cappello([0.42, 0.42], [0, y0 + h - 0.012, 0], null, 0.045, 3); B.cumulo(0, 0, 0.98, 0.2, 0.27, 2.2, 4)
}

/** Il cannone a ventola sulla torre. */
export function* ventola(B, solo = null, { telo, botte = GIALLO, giunti = '#b98912' } = {}) {
  const X = 0.60 // mezza luce della forcella
  if (solo !== 'testa') {
    piede(B, 2.3, { telo }); yield
    // l'idrante: colonnina flangiata con la valvola a sfera, il manometro e il gomito
    B.qui([0.62, 0, -0.42], [0, 0.35, 0], () => {
      B.con('#a9afb4', 'zinco', 0.35).palo(0, 0, -0.4, 0.42, 0.052, 16).tornio([[0.05, 0.4], [0.098, 0.402], [0.098, 0.402], [0.098, 0.42], [0.098, 0.42], [0.098, 0.438], [0.098, 0.438], [0.052, 0.44]], 22); giroBulloni(B, 6, 0.078, 0.44, 0.011)
      B.con('#8c2a22', 'vernice', 0.35).tornio([[0.052, 0.44], [0.06, 0.46], [0.078, 0.5], [0.078, 0.55], [0.06, 0.59], [0.05, 0.61]], 20); B.con(CROMO, 'alluminio').palo(0, 0.0, 0.6, 0.655, 0.016, 10); B.con('#a3281f', 'vernice', 0.5).lastra([[-0.02, 0.636], [0.21, 0.66], [0.225, 0.672], [0.21, 0.684], [-0.02, 0.66]], 0.024)
      B.con('#a9afb4', 'zinco', 0.3).curvo([[0, 0.53, 0.05], [0, 0.53, 0.1], [0, 0.55, 0.15], [0, 0.6, 0.165]], 0.042, 14); attacco(B, 0.036, [0, 0.61, 0.166], null)
      B.con(CROMO, 'alluminio').tubo([[-0.06, 0.53, 0], [-0.12, 0.53, 0], [-0.12, 0.53, 0], [-0.12, 0.575, 0]], 0.009, 8); B.con(SCURO, 'gomma').tornio([[0, -0.018], [0.04, -0.018], [0.044, -0.012], [0.044, 0.012], [0.04, 0.016]], 18, [-0.12, 0.62, 0], [PI / 2, 0, 0]); B.con('#eef1f0', 'vetro').disco(0.038, [-0.12, 0.62, 0.017], [0, 0, 0]); B.con('#b3261d', 'liscio').scatola([0.026, 0.004, 0.002], [-0.112, 0.628, 0.0185], [0, 0, 0.7], 0.001)
      ghiaccioli(B, [[0.03, 0.4, 0.06], [-0.04, 0.4, 0.07], [0.07, 0.4, 0.02], [0, 0.5, 0.12]], 0.16, undefined, 4)
    }); B.cumulo(0.62, -0.42, 0.42, 0.1, 0.09, 4, 4); yield
    // il quadro: cassa con tetto spiovente, guarnizione, cerniere, chiusura, fungo d'emergenza, interruttore giallo e rosso
    B.qui([0, 1.62, -0.45], [0, PI, 0], () => {
      B.con('#bfc4c4', 'vernice', 0.28).scatola([0.5, 0.62, 0.22], [0, 0, 0], null, 0.012); B.con('#1b1e21', 'gomma').scatola([0.474, 0.594, 0.006], [0, 0, 0.111], null, 0.002); B.con('#c9ccca', 'vernice', 0.16).scatola([0.462, 0.582, 0.02], [0, 0, 0.121], null, 0.006, { davanti: quadro() })
      B.con('#9da4a8', 'zinco', 0.3).qui([0, 0.33, 0.02], [0.14, 0, 0], () => B.scatola([0.54, 0.012, 0.31], [0, 0, 0], null, 0.003).scatola([0.54, 0.03, 0.006], [0, -0.012, 0.153], null, 0.002)); B.cappello([0.5, 0.28], [0, 0.337, 0.02], [0.14, 0, 0], 0.075, 5)
      if (B.grado) { B.con('#a81f18', 'gomma').tornio([[0.012, 0], [0.014, 0.022], [0.036, 0.026], [0.038, 0.038], [0.03, 0.046], [0, 0.05]], 18, [-0.11, -0.045, 0.131], [PI / 2, 0, 0]).scatola([0.022, 0.06, 0.028], [0.096, -0.045, 0.14], [0, 0, 0.75], 0.007); B.con(FERRO, 'zinco'); for (const y of [-0.2, 0.2]) B.palo(-0.238, 0.124, y - 0.035, y + 0.035, 0.009, 8); B.con(SCURO, 'gomma').scatola([0.022, 0.1, 0.026], [0.208, 0.09, 0.14], null, 0.007) }
      B.con('#24282c', 'gomma'); if (B.grado > 1) for (const x of [-0.16, -0.07, 0.03, 0.14]) B.tornio([[0.022, 0], [0.022, -0.015], [0.017, -0.017], [0.017, -0.04], [0.011, -0.045]], 10, [x, -0.31, 0])
      B.con('#8e959a', 'zinco'); for (const y of [-0.2, 0.2]) B.scatola([0.3, 0.04, 0.02], [0, y, -0.12], null, 0.004).scatola([0.06, 0.036, 0.24], [0, y, -0.23], null, 0.004)
    }); B.con('#ffffff', 'rifrangente', 0.1).scatola([0.1, 0.1, 0.003], [0.251, 1.7, -0.45], [0, PI / 2, 0], 0.001, { davanti: triangolo() })
    // i cavi: dal quadro alla testa, e la spina rossa che va alla presa nella neve
    B.con('#1b1d1f', 'gomma', 0.12).curvo([[0.16, 1.27, -0.45], [0.17, 1.17, -0.46], [0.3, 1.13, -0.42], [0.33, 1.5, -0.3], [0.24, 2.1, -0.17], [0.15, 2.36, -0.13]], 0.013, 8).curvo([[0.07, 1.27, -0.45], [0.08, 1.14, -0.46], [0.26, 1.09, -0.42], [0.3, 1.5, -0.27], [0.21, 2.1, -0.15], [0.12, 2.36, -0.12]], 0.009, 7)
    B.curvo([[-0.14, 1.27, -0.45], [-0.15, 1.1, -0.46], [-0.3, 0.8, -0.44], [-0.36, 0.35, -0.5], [-0.46, 0.09, -0.62], [-0.64, 0.06, -0.72], [-0.86, -0.02, -0.7]], 0.017, 9)
    if (B.grado) B.qui([-0.31, 0.74, -0.443], [0.03, 0, -0.16], () => { B.con('#a3281f', 'pvc').tornio([[0.02, -0.13], [0.03, -0.12], [0.036, -0.02], [0.036, -0.02], [0.046, -0.015], [0.046, 0.02], [0.046, 0.02], [0.036, 0.025], [0.033, 0.1], [0.02, 0.12]], 14); B.con(SCURO, 'gomma').tornio([[0.021, 0.115], [0.021, 0.16], [0.018, 0.165]], 10) })
    yield
  }
  // ── la testa: ralla, forcella, botte
  if (solo !== 'base') {
    B.con('#7c8388', 'zinco', 0.15).tornio([[0.1, 2.3], [0.21, 2.302], [0.21, 2.302], [0.21, 2.33], [0.21, 2.33], [0.185, 2.334], [0.185, 2.38], [0.22, 2.384], [0.22, 2.384], [0.22, 2.412], [0.22, 2.412], [0, 2.416]], 32)
    if (B.grado > 1) for (let k = 0; k < 44; k++) { const a = k / 44 * PI2; B.scatola([0.016, 0.03, 0.018], [Math.cos(a) * 0.19, 2.357, Math.sin(a) * 0.19], [0, -a, 0], 0.003) } // la corona dentata
    giroBulloni(B, 10, 0.2, 2.413, 0.01)
    B.con('#30557f', 'vernice', 0.3).tornio([[0.05, -0.09], [0.062, -0.085], [0.062, 0.09], [0.05, 0.1]], 16, [0.0, 2.36, 0.28], [0, 0, 0]).tornio([[0.03, 0.1], [0.05, 0.102], [0.05, 0.22], [0.035, 0.235], [0, 0.236]], 14, [0, 2.36, 0.28]) // il motorino che la gira
    // la forcella: traversa scatolata e due fianchi in piastra tagliata, con i fazzoletti
    B.con(SCURO, 'vernice', 0.34).scatola([X * 2 + 0.03, 0.085, 0.16], [0, 2.46, 0], null, 0.012); yield
    for (const l of [-1, 1]) {
      B.con(SCURO, 'vernice', 0.26).qui([l * X, 0, 0], [0, PI / 2, 0], () => { B.lastra([[-0.12, 2.42], [0.12, 2.42], [0.125, 2.52], [0.075, 2.78], [0.068, PERNO - 0.06], [0.1, PERNO + 0.01], [0.092, PERNO + 0.06], [0.05, PERNO + 0.098], [-0.05, PERNO + 0.098], [-0.092, PERNO + 0.06], [-0.1, PERNO + 0.01], [-0.068, PERNO - 0.06], [-0.075, 2.78], [-0.125, 2.52]], 0.014) })
      if (B.grado) { B.con(SCURO, 'vernice', 0.3).qui([0, 0, 0], null, () => B.lastra(specchia(l, [[0.4, 2.495], [X - 0.004, 2.495], [X - 0.004, 2.68]]), 0.012)); B.con(FERRO, 'zinco', 0.1).tornio([[0, 0.052], [0.026, 0.05], [0.032, 0.036], [0.032, 0.036], [0.066, 0.034], [0.07, 0.028], [0.07, 0.006]], 20, [l * X, PERNO, 0], [0, 0, -l * PI / 2]); if (B.grado > 1) for (let k = 0; k < 6; k++) { const a = k / 6 * PI2; B.bullone(l * (X + 0.034), PERNO + Math.cos(a) * 0.05, Math.sin(a) * 0.05, 0.009, [0, l * PI / 2, 0]) } }
    }
    B.con('#ffffff', 'pvc', 0.08).scatola([0.24, 0.1, 0.002], [0, 2.462, -0.0812], [0, PI, 0], 0.0008, { davanti: avviso() })
    // il martinetto elettrico dell'alzo
    const m0 = [0.34, 2.53, -0.02], m1 = [0.34, 2.86, -0.43]; B.con('#3a4046', 'vernice', 0.2).tubo([m0, m0.map((q, j) => q + (m1[j] - q) * 0.62)], 0.034, 14); B.con(CROMO, 'alluminio').tubo([m0.map((q, j) => q + (m1[j] - q) * 0.6), m1], 0.017, 10); B.con('#30557f', 'vernice', 0.2).tornio([[0.036, -0.09], [0.042, -0.085], [0.042, 0.07], [0.03, 0.082], [0, 0.083]], 14, [0.4, 2.58, -0.05], [0.9, 0, 0]); yield
    yield* B.dentro([0, PERNO, 0], [-ALZO, 0, 0], function* () {
      const asse = [0, 0, 0], giu = [0, -Math.cos(ALZO), -Math.sin(ALZO)]
      // la botte in tre pezzi: tromba d'aspirazione, corpo, cono; fra l'uno e l'altro due flange con i bulloni
      B.con(botte, 'vernice', 0.3).tornio([[0.602, -0.80], [0.612, -0.806], [0.618, -0.796], [0.612, -0.782], [0.585, -0.76], [0.545, -0.70], [0.52, -0.63], [0.51, -0.56], [0.508, -0.52]], 48, asse, [PI / 2, 0, 0])
      B.tornio([[0.508, -0.488], [0.508, -0.30], [0.514, -0.292], [0.514, -0.268], [0.508, -0.26], [0.508, 0.05], [0.514, 0.058], [0.514, 0.082], [0.508, 0.09], [0.508, 0.262]], 48, asse, [PI / 2, 0, 0]); B.tornio([[0.508, 0.292], [0.504, 0.34], [0.482, 0.52], [0.476, 0.585]], 48, asse, [PI / 2, 0, 0]); yield
      for (const z of [-0.504, 0.277]) { B.con(giunti, 'vernice', 0.35).tornio([[0.506, z - 0.017], [0.542, z - 0.016], [0.542, z - 0.016], [0.542, z - 0.002], [0.542, z - 0.002], [0.539, z], [0.542, z + 0.002], [0.542, z + 0.002], [0.542, z + 0.016], [0.542, z + 0.016], [0.506, z + 0.017]], 48, asse, [PI / 2, 0, 0]); if (B.grado > 1) for (let k = 0; k < 20; k++) { const a = (k + 0.5) / 20 * PI2; B.bullone(Math.cos(a) * 0.527, Math.sin(a) * 0.527, z + 0.017, 0.0085, null) } }
      B.con('#33373a', 'vernice').tornio([[0.445, 0.7], [0.452, 0.58], [0.49, 0.28], [0.49, -0.5], [0.52, -0.66], [0.598, -0.797]], 40, asse, [PI / 2, 0, 0]); yield
      if (B.grado) { // golfari per sollevarla, e il collarino del perno rinforzato sulla botte
        B.con(FERRO, 'zinco', 0.2); for (const z of [-0.38, 0.17]) { B.scatola([0.05, 0.012, 0.05], [0, 0.512, z], null, 0.003); B.anello(0.027, 0.0075, [0, 0.55, z], [0, PI / 2, 0], 14, 7) }
        for (const l of [-1, 1]) B.con(giunti, 'vernice', 0.2).tornio([[0.12, -0.012], [0.12, 0.012], [0.1, 0.022], [0.075, 0.026], [0.07, 0.085], [0, 0.086]], 26, [l * 0.505, 0, 0], [0, 0, -l * PI / 2])
      }
      // la corona: tre gradini d'alluminio attorno alla bocca, ognuno col suo giro di ugelli
      B.con('#6d757b', 'alluminio', 0.12).tornio([[0.474, 0.575], [0.575, 0.58], [0.588, 0.59], [0.588, 0.59], [0.588, 0.655], [0.588, 0.655], [0.58, 0.662], [0.562, 0.664], [0.562, 0.664], [0.558, 0.706], [0.558, 0.706], [0.55, 0.712], [0.53, 0.714], [0.53, 0.714], [0.526, 0.754], [0.526, 0.754], [0.518, 0.76], [0.49, 0.762], [0.49, 0.762], [0.486, 0.79], [0.478, 0.796], [0.456, 0.796], [0.446, 0.788], [0.443, 0.7]], 56, asse, [PI / 2, 0, 0])
      const GIRI = [[0.571, 0.660, 30, '#c8ced2'], [0.540, 0.711, 30, '#b48b45'], [0.504, 0.760, 26, '#c8ced2']]; if (B.grado > 1) for (const [c, [R, z, n, col]] of GIRI.entries()) { for (let k = 0; k < n; k++) { const a = (k + c * 0.5) / n * PI2, x = Math.cos(a) * R, y = Math.sin(a) * R; B.qui([x, y, z], [0, 0, a - PI / 2], () => B.qui([0, 0, 0], [PI / 2 + 0.16, 0, 0], () => { B.con(col, 'alluminio').tornio([[0.0125, -0.006], [0.0125, 0.013], [0.0125, 0.013], [0.0085, 0.015], [0.0085, 0.024], [0.007, 0.026]], 6); B.con('#1a1c1e', 'gomma').tornio([[0.007, 0.0262], [0, 0.0235]], 6) })) } yield }
      else if (B.grado) for (const [R, z, , col] of GIRI) B.con(col, 'alluminio').anello(R, 0.011, [0, 0, z + 0.008], null, 34, 4)
      // dentro: alette raddrizzatrici sottili, l'ogiva del motore, le pale profilate
      B.con('#4a5055', 'vernice').tornio([[0, 0.56], [0.045, 0.545], [0.09, 0.5], [0.125, 0.42], [0.14, 0.3], [0.142, 0.2], [0.142, 0.2], [0.142, -0.3], [0.142, -0.3], [0.15, -0.31], [0.15, -0.52], [0.135, -0.58], [0.08, -0.625], [0, -0.64]], 28, asse, [PI / 2, 0, 0])
      if (B.grado) for (let k = 0; k < 9; k++) B.qui(asse, [0, 0, k / 9 * PI2 + 0.17], () => { B.con('#7d8489', 'alluminio').griglia(3, 6, (u, v) => { const g = v * PI2, s = Math.cos(g), t = Math.sin(g); return [0.13 + u * 0.352, t * 0.0045 + 0.03 * Math.max(0, -s) ** 2, 0.33 + s * 0.17 * (1 - 0.18 * u)] }, { giro: false, metri: [0.35, 0.5] }) })
      yield
      if (B.grado) for (let k = 0; k < 8; k++) B.qui([0, 0, -0.42], [0, 0, k / 8 * PI2], () => B.con('#a2a9ad', 'alluminio').griglia(B.grado > 1 ? 7 : 3, B.grado > 1 ? 14 : 8, (u, v) => { const g = v * PI2, corda = (0.135 - 0.035 * u) * (u > 0.96 ? 0.9 : 1), x = Math.cos(g) * corda, y = Math.sin(g) * 0.012 * (1 - 0.5 * u) * (1 + 0.8 * Math.cos(g)) + 0.022 * (1 - (x / corda) ** 2), a = 1.02 - 0.62 * u, falce = 0.05 * u * u; return [0.14 + u * 0.342, x * Math.cos(a) - y * Math.sin(a) + falce, x * Math.sin(a) + y * Math.cos(a)] }, { giro: false, rovescia: true, metri: [0.34, 0.3] }))
      yield
      // la griglia: filo sottile a cerchi fitti e raggi, bombata, con la cornice e quattro squadrette
      const bomba = (r) => -0.812 - 0.1 * (1 - (r / 0.6) ** 2); B.con('#3b4045', 'vernice', 0.3)
      if (B.grado) { const p = B.grado > 1 ? 0.044 : 0.1; for (let r = p; r < 0.6; r += p) B.anello(r, 0.0032, [0, 0, bomba(r)], null, 34, 4); for (let k = 0; k < 12; k++) { const a = k / 12 * PI2; B.tubo([0.03, 0.2, 0.38, 0.5, 0.602].map((r) => [Math.cos(a) * r, Math.sin(a) * r, bomba(r) + 0.005]), 0.0042, 5, { tappi: false }) } B.anello(0.602, 0.009, [0, 0, -0.81], null, 44, 7).disco(0.05, [0, 0, bomba(0) - 0.004], [0, PI, 0]) } else B.disco(0.6, [0, 0, -0.81], [0, PI, 0])
      yield
      // sotto la botte: telaio, compressore alettato con la sua ventola, filtro dell'aria, gruppo valvole
      B.con(SCURO, 'vernice', 0.12); for (const l of [-1, 1]) B.qui([l * 0.19, 0, 0], [0, PI / 2, 0], () => B.lastra([[-0.12, -0.7], [0.44, -0.7], [0.45, -0.68], [0.45, -0.475], [0.36, -0.475], [0.3, -0.58], [0.02, -0.58], [-0.04, -0.475], [-0.13, -0.475]], 0.008))
      B.scatola([0.38, 0.008, 0.56], [0, -0.7, -0.16], null, 0.002)
      B.con('#30557f', 'vernice', 0.18).qui([-0.03, -0.6, -0.36], [PI / 2, 0, 0], () => { const P = []; for (let k = 0; k < (B.grado > 1 ? 11 : 3); k++) { const y = k * (B.grado > 1 ? 0.02 : 0.073); P.push([0.078, y], [0.078, y + 0.008], [0.092, y + 0.009], [0.092, y + 0.014], [0.078, y + 0.015]) } B.tornio([[0.05, -0.012], [0.09, -0.01], [0.09, -0.002], ...P, [0.086, 0.222], [0.06, 0.24], [0, 0.242]], 22); B.con(SCURO, 'vernice', 0.2).tornio([[0, -0.075], [0.07, -0.072], [0.094, -0.055], [0.096, -0.012], [0.09, -0.01]], 22) })
      B.con('#d5d9d8', 'pvc', 0.1).tornio([[0, -0.06], [0.04, -0.06], [0.046, -0.05], [0.046, 0.05], [0.04, 0.06], [0, 0.06]], 18, [0.125, -0.635, -0.3], [PI / 2, 0, 0])
      B.con(CROMO, 'alluminio', 0.15).scatola([0.3, 0.075, 0.075], [0, -0.63, 0.03], null, 0.008); if (B.grado) for (const x of [-0.1, 0, 0.1]) { B.con(SCURO, 'gomma').scatola([0.044, 0.06, 0.05], [x, -0.565, 0.03], null, 0.006); B.con(CROMO, 'alluminio').palo(x, 0.03, -0.594, -0.53, 0.008, 8) }
      if (B.grado) for (const [k, x] of [-0.1, 0, 0.1].entries()) { B.con('#1b1d1f', 'gomma', 0.18).curvo([[x, -0.63, 0.066], [x * 1.05, -0.64, 0.16], [x * 1.7, -0.625, 0.34], [x * 2.1, -0.585, 0.5], [x * 2.2, -0.535, 0.582]], 0.0125, 8); B.con(CROMO, 'alluminio').tornio([[0.018, -0.03], [0.018, 0.012], [0.014, 0.014]], 6, [x * 2.2, -0.536, 0.572], [PI / 2, 0, 0]) }
      yield
      // l'adesivo sui fianchi, il faro, la maniglia, la neve sul dorso
      const nome = stampaMarca('bufera', 400, 100, { fondo: BLU, colore: '#f2f1ea', filo: '#7fd0ee' }), lungo = 0.50, z0 = -0.235
      for (const l of [-1, 1]) B.con('#ffffff', 'pvc', 0.1).griglia(3, 7, (u, v) => { const a = l * (PI / 2 - 0.62) + (0.5 - v) * 0.24 * l, R = 0.5165; return [Math.sin(a) * R, Math.cos(a) * R, z0 + (l > 0 ? 1 - u : u) * lungo] }, { zona: nome, rovescia: true, stampa: (u, v) => [u, v] })
      for (const l of [-1, 1]) B.con('#ffffff', 'rifrangente', 0.1).griglia(3, 2, (u, v) => { const a = l * 1.86 + (0.5 - v) * 0.22 * l, R = 0.5165; return [Math.sin(a) * R, Math.cos(a) * R, -0.16 + (l > 0 ? 1 - u : u) * 0.11] }, { zona: triangolo(), rovescia: true, stampa: (u, v) => [u, v] })
      if (B.grado) { B.con(SCURO, 'vernice', 0.3).qui([0.17, 0.585, 0.33], [0.22, 0, 0], () => { B.scatola([0.17, 0.1, 0.045], [0, 0.03, 0.02], null, 0.012); if (B.grado > 1) for (let k = 0; k < 7; k++) B.scatola([0.006, 0.084, 0.02], [-0.066 + k * 0.022, 0.03, -0.01], null, 0.002); B.con('#dfe7ec', 'vetro').scatola([0.146, 0.076, 0.004], [0, 0.03, 0.043], null, 0.002); B.con(FERRO, 'zinco'); for (const l of [-1, 1]) B.scatola([0.006, 0.1, 0.022], [l * 0.09, -0.01, 0.015], null, 0.002) }) }
      B.con(CROMO, 'alluminio', 0.2); if (B.grado) for (const l of [-1, 1]) B.curvo([[l * 0.42, -0.31, -0.55], [l * 0.5, -0.37, -0.62], [l * 0.5, -0.37, -0.86], [l * 0.42, -0.31, -0.93]].map(([x, y, z]) => [x, y, z + 0.12]), 0.011, 8)
      B.con('#eef2f9', 'neve').griglia(16, 24, (u, v) => { const z = -0.73 + v * 1.24, larga = 0.62 + 0.16 * Math.sin(v * 11 + 1) + 0.1 * Math.sin(v * 23), a = (u - 0.5) * 2 * larga, k = Math.max(0, 1 - (2 * u - 1) ** 2) ** 0.55 * Math.max(0, 1 - Math.abs(2 * v - 1) ** 7) ** 0.6, R = 0.512 + 0.1 * Math.max(0, (-0.6 - z) / 0.2) ** 1.6 + (0.064 + 0.018 * Math.sin(z * 9 + a * 4)) * k - 0.006 * (1 - k); return [Math.sin(a) * R, Math.cos(a) * R, z] }, { metri: [0.8, 1.3], rovescia: true })
      // il ghiaccio che si fa da solo: galaverna sotto la corona e sulla griglia, candele che pendono dritte
      galaverna(B, (u) => { const a = -PI / 2 + (u - 0.5) * 1.9, R = 0.578; return [Math.cos(a) * R, Math.sin(a) * R, 0.625, Math.cos(a), Math.sin(a), 0] }, 0.042, 26, 2)
      ghiaccioli(B, Array.from({ length: B.grado > 1 ? 22 : 9 }, (_, i, L) => { const a = -PI / 2 + ((i + 0.6 * caso(i, 7)) / (B.grado > 1 ? 22 : 9) - 0.5) * 1.75; return [Math.cos(a) * 0.6, Math.sin(a) * 0.6, 0.6 + 0.05 * caso(i, 9)] }), 0.24, giu, 5)
      ghiaccioli(B, Array.from({ length: B.grado > 1 ? 9 : 4 }, (_, i) => [-0.17 + 0.34 * caso(i, 11), -0.703, -0.4 + 0.5 * caso(i, 13)]), 0.13, giu, 8)
    }); yield
    // l'acqua: dal giunto rotante della ralla al gruppo valvole
    B.con('#1b1d1f', 'gomma', 0.2).curvo([[-0.2, 2.5, 0.06], [-0.26, 2.62, 0.16], [-0.24, 2.6, 0.24], [-0.17, 2.505, 0.205]], 0.02, 9)
    ghiaccioli(B, [[-0.5, 2.417, 0.05], [-0.44, 2.417, 0.06], [-0.3, 2.417, -0.06], [0.47, 2.417, 0.06], [0.52, 2.417, 0.03]], 0.14, undefined, 3)
  }
  if (solo !== 'testa') { // la manichetta: dall'idrante sale lungo la torre, fermata da tre fascette
    B.con('#1b1d1f', 'gomma', 0.25).curvo([[0.677, 0.715, -0.264], [0.677, 0.78, -0.264], [0.68, 0.92, -0.262], [0.62, 1.12, -0.2], [0.4, 1.42, -0.09], [0.315, 1.7, -0.04], [0.25, 1.95, -0.02], [0.15, 2.08, 0.03], [0.142, 2.2, 0.05], [0.14, 2.31, 0.05]], 0.034, 12, 6)
    if (B.grado) for (const y of [2.1, 2.2]) B.con('#c5cacd', 'zinco').tornio([[0.036, -0.012], [0.041, -0.011], [0.041, 0.011], [0.036, 0.012]], 14, [0.144, y, 0.045]).scatola([0.05, 0.02, 0.012], [0.105, y, 0.04], [0, 0.3, 0], 0.003)
  }
}

/** La lancia: braccio d'alluminio lungo nove metri su un cavalletto a molla di gas, con la testa a tre corone d'ugelli e il ghiaccio in cima. */
export function* lancia(B, solo = null, { telo } = {}) {
  if (solo !== 'testa') {
    piede(B, 2.24, { scala: false, telo }); yield
    // l'armadio delle valvole, su due gambe
    B.qui([0, 0, -0.66], [0, PI, 0], () => {
      B.con('#a9afb4', 'zinco', 0.3); for (const l of [-1, 1]) B.scatola([0.045, 0.9, 0.045], [l * 0.2, 0.0, 0], null, 0.004)
      B.con('#bfc4c4', 'vernice', 0.35).scatola([0.54, 0.7, 0.3], [0, 0.66, 0], null, 0.014); B.con('#1b1e21', 'gomma').scatola([0.504, 0.664, 0.006], [0, 0.66, 0.151], null, 0.002); B.con('#c6cac9', 'vernice', 0.2).scatola([0.492, 0.652, 0.02], [0, 0.66, 0.16], null, 0.007)
      B.con('#9da4a8', 'zinco', 0.3).qui([0, 1.03, 0.01], [0.12, 0, 0], () => B.scatola([0.6, 0.012, 0.4], [0, 0, 0], null, 0.003).scatola([0.6, 0.032, 0.006], [0, -0.013, 0.197], null, 0.002)); B.cappello([0.56, 0.36], [0, 1.037, 0.01], [0.12, 0, 0], 0.1, 2)
      B.con('#ffffff', 'pvc', 0.12).scatola([0.34, 0.085, 0.002], [0, 0.83, 0.171], null, 0.0008, { davanti: stampaMarca('bufera', 300, 75, { fondo: '#eceeec', colore: BLU, filo: '#2f86c9' }) }).scatola([0.26, 0.112, 0.002], [-0.06, 0.62, 0.171], null, 0.0008, { davanti: avviso() }); B.con('#ffffff', 'rifrangente').scatola([0.1, 0.1, 0.002], [0.15, 0.62, 0.171], null, 0.0008, { davanti: triangolo() })
      if (B.grado) { B.con(FERRO, 'zinco'); for (const y of [0.42, 0.9]) B.palo(-0.253, 0.163, y - 0.04, y + 0.04, 0.0095, 8); B.con(SCURO, 'gomma').scatola([0.022, 0.12, 0.028], [0.215, 0.72, 0.18], null, 0.007); if (B.grado > 1) for (const l of [-1, 1]) for (let k = 0; k < 6; k++) B.con('#8d9496', 'vernice', 0.1).scatola([0.01, 0.009, 0.2], [l * 0.272, 0.82 + k * 0.022, 0], [0, 0, l * 0.5], 0.002) }
    })
    for (const [x, r] of [[0.13, 0.026], [-0.11, 0.017]]) attacco(B, r, [x, 1.01, -0.6], null); B.cumulo(0, -0.66, 0.66, 0.12, 0.3, 6, 4); yield
    B.con('#1b1d1f', 'gomma', 0.25).curvo([[0.13, 1.14, -0.6], [0.135, 1.27, -0.59], [0.2, 1.5, -0.42], [0.2, 1.78, -0.35], [0.1, 2.04, -0.26], [0.055, 2.2, -0.17], [0.05, 2.36, -0.09]], 0.026, 11, 6).curvo([[-0.11, 1.12, -0.6], [-0.115, 1.24, -0.59], [-0.17, 1.5, -0.42], [-0.18, 1.78, -0.34], [-0.1, 2.02, -0.24], [-0.055, 2.18, -0.16], [-0.05, 2.36, -0.09]], 0.016, 9, 6)
    // il cavalletto: due piastre sagomate e la molla a gas
    B.con('#9aa1a6', 'zinco', 0.25).tornio([[0.05, 2.2], [0.19, 2.202], [0.19, 2.202], [0.19, 2.222], [0.19, 2.222], [0, 2.226]], 28); giroBulloni(B, 8, 0.158, 2.224, 0.011)
    for (const l of [-1, 1]) { B.con('#9aa1a6', 'zinco', 0.2).qui([l * 0.092, 2.22, 0], [0, PI / 2, 0], () => B.lastra([[-0.13, 0], [0.13, 0], [0.13, 0.04], [0.085, 0.12], [0.06, 0.26], [0.035, 0.29], [-0.035, 0.29], [-0.06, 0.26], [-0.085, 0.12], [-0.13, 0.04]], 0.012)); B.con(FERRO, 'zinco').tornio([[0, 0.034], [0.024, 0.033], [0.03, 0.02], [0.03, 0.02], [0.044, 0.018], [0.044, 0.006]], 18, [l * 0.092, 2.46, 0], [0, 0, -l * PI / 2]) }
    if (B.grado) { B.qui([0.15, 2.06, 0.1], [0, 0.3, 0], () => { B.con(FERRO, 'zinco', 0.2).scatola([0.07, 0.14, 0.012], [0, 0, -0.045], null, 0.003).scatola([0.012, 0.12, 0.09], [-0.035, 0, 0], null, 0.003).scatola([0.012, 0.12, 0.09], [0.035, 0, 0], null, 0.003); B.con('#6d757b', 'alluminio').tornio([[0.02, -0.03], [0.026, -0.028], [0.026, 0.028], [0.02, 0.03]], 16, [0, 0, 0], [0, 0, PI / 2]); B.con(FERRO, 'zinco').tubo([[0.035, 0, 0], [0.075, 0, 0], [0.075, 0, 0], [0.08, -0.17, 0.02]], 0.008, 7); B.con(SCURO, 'gomma').tubo([[0.08, -0.165, 0.02], [0.15, -0.165, 0.02]], 0.013, 10) }) } // il verricello a mano
    yield
  }
  if (solo !== 'base') yield* B.dentro([0, 2.46, 0], [0.3, 0, 0], function* () {
    // il braccio: due tubi infilati uno nell'altro, con la fascia di giunzione e il contrappeso di piastre
    B.con('#aeb5ba', 'alluminio', 0.14).tubo([[0, -0.78, 0], [0, 3.05, 0]], 0.062, 20).tubo([[0, 3.0, 0], [0, 6.1, 0]], 0.05, 18).tubo([[0, 6.05, 0], [0, 7.32, 0]], 0.038, 16)
    for (const [y, r] of [[3.02, 0.062], [6.07, 0.05]]) { B.con(FERRO, 'zinco', 0.2).tornio([[r, y - 0.11], [r + 0.009, y - 0.108], [r + 0.009, y - 0.108], [r + 0.009, y + 0.02], [r + 0.009, y + 0.02], [r - 0.012, y + 0.034]], 22); if (B.grado > 1) for (const h of [-0.08, -0.02]) { B.scatola([0.05, 0.026, 0.018], [r + 0.02, y + h, 0], null, 0.003); B.bullone(r + 0.034, y + h, 0.01, 0.008, null) } }
    B.con('#3a4046', 'vernice', 0.35); for (let k = 0; k < (B.grado ? 5 : 1); k++) B.scatola([0.24, 0.24, B.grado ? 0.034 : 0.19], [0, -0.86, -0.08 + k * 0.04], null, 0.007); if (B.grado > 1) for (const [x, y] of [[-0.08, -0.79], [0.08, -0.79], [-0.08, -0.93], [0.08, -0.93]]) B.bullone(x, y, 0.1, 0.011, null)
    yield
    // manichette e cavo legati al braccio
    B.con('#1b1d1f', 'gomma', 0.2).tubo([[0.05, -0.1, -0.09], [0.05, 0.2, -0.082], [0.05, 3, -0.08], [0.042, 3.2, -0.07], [0.04, 6, -0.066], [0.03, 6.3, -0.055], [0.026, 7.0, -0.05], [0.02, 7.27, -0.03]], 0.024, 9).tubo([[-0.05, -0.1, -0.09], [-0.05, 0.2, -0.082], [-0.05, 3, -0.078], [-0.04, 3.2, -0.066], [-0.04, 6, -0.062], [-0.028, 6.3, -0.05], [-0.024, 7.3, -0.046]], 0.015, 8).tubo([[0, 0.1, -0.075], [0, 3, -0.073], [0, 6, -0.06], [0, 7.4, -0.046]], 0.006, 5)
    if (B.grado) for (let y = 0.5; y < 7.2; y += 0.8) { const r = y < 3 ? 0.062 : y < 6 ? 0.05 : 0.038; B.con('#1f2225', 'gomma').griglia(B.tondo(18), 1, (u, v) => { const a = u * PI2, c = Math.cos(a), s = Math.sin(a), k = s < 0 ? 1 + 0.75 * -s : 1; return [c * (r + 0.022 * (s < 0 ? 1 : 0.15)), y + (v - 0.5) * 0.022, s * (r + 0.004) * k * (s < 0 ? 1.0 : 1)] }, { giro: true, rovescia: true }) }
    B.con('#c2551a', 'rifrangente'); for (const y of [1.15, 1.42]) B.tornio([[0.0625, y], [0.0635, y + 0.002], [0.0635, y + 0.11], [0.0625, y + 0.112]], 20)
    yield
    // la testa: tre dischi con gli ugelli, il collo fra l'uno e l'altro, il cappuccio e il sensore del vento
    B.con('#c1c7cb', 'alluminio', 0.3).tornio([[0.038, 7.24], [0.052, 7.26], [0.052, 7.30], ...[7.33, 7.5, 7.67].flatMap((y) => [[0.046, y - 0.02], [0.046, y - 0.02], [0.074, y], [0.078, y + 0.006], [0.078, y + 0.006], [0.078, y + 0.062], [0.078, y + 0.062], [0.07, y + 0.07], [0.046, y + 0.075], [0.046, y + 0.075]]), [0.046, 7.8], [0.04, 7.83], [0, 7.845]], 28)
    if (B.grado > 1) for (const [c, y] of [7.367, 7.537, 7.707].entries()) for (let k = 0; k < 8; k++) { const a = (k + c * 0.5) / 8 * PI2; B.con(c === 1 ? '#c8ced2' : '#b48b45', 'alluminio').tornio([[0.012, 0], [0.012, 0.014], [0.012, 0.014], [0.008, 0.016], [0.007, 0.024]], 6, [Math.cos(a) * 0.076, y, Math.sin(a) * 0.076], [0, -a, -PI / 2]); B.con('#17191b', 'gomma').tornio([[0.0065, 0.0243], [0, 0.022]], 6, [Math.cos(a) * 0.076, y, Math.sin(a) * 0.076], [0, -a, -PI / 2]) }
    if (B.grado) { B.con(FERRO, 'zinco').tornio([[0.038, 6.94], [0.046, 6.942], [0.046, 6.978], [0.038, 6.98]], 16); for (const x of [-0.05, 0.05]) B.tubo([[x * 0.8, 6.96, 0.02], [x, 6.96, 0.1]], 0.009, 7); B.con(SCURO, 'vernice', 0.4).scatola([0.13, 0.075, 0.05], [0, 6.96, 0.115], [0.9, 0, 0], 0.01); B.con('#dfe7ec', 'vetro').qui([0, 6.96, 0.12], [0.9, 0, 0], () => B.scatola([0.11, 0.056, 0.004], [0, 0, 0.021], null, 0.002)) }
    const giu = [0, -Math.cos(0.3), Math.sin(0.3)]; galaverna(B, (u) => { const a = -0.4 + u * (PI + 0.8); return [Math.cos(a) * 0.07, 7.36 + 0.03 * Math.sin(u * 9), Math.sin(a) * 0.07, Math.cos(a), 0, Math.sin(a), 0, 1, 0] }, 0.042, 16, 6); galaverna(B, (u) => { const a = 0.1 + u * 2.7; return [Math.cos(a) * 0.066, 7.56, Math.sin(a) * 0.066, Math.cos(a), 0, Math.sin(a), 0, 1, 0] }, 0.03, 14, 9)
    ghiaccioli(B, Array.from({ length: B.grado > 1 ? 16 : 6 }, (_, i) => { const a = 0.2 + 2.7 * caso(i, 21); return [Math.cos(a) * 0.085, 7.33 + (i % 3) * 0.17, Math.sin(a) * 0.085] }), 0.3, giu, 12)
  }); if (solo !== 'base') { B.con('#2c3136', 'vernice', 0.2).tubo([[0, 2.0, 0.235], [0, 2.78, 0.31]], 0.027, 14); B.con('#d3d8dc', 'alluminio').tubo([[0, 2.77, 0.309], [0, 3.32, 0.362]], 0.012, 9); B.con(FERRO, 'zinco', 0.2).scatola([0.07, 0.08, 0.15], [0, 2.0, 0.175], null, 0.01).scatola([0.06, 0.07, 0.09], [0, 3.32, 0.335], [0.3, 0, 0], 0.01); if (B.grado > 1) for (const [y, z] of [[2.0, 0.235], [3.32, 0.362]]) for (const l of [-1, 1]) B.bullone(l * 0.036, y, z, 0.013, [0, l * PI / 2, 0]) }
}
