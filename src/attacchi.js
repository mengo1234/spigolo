// Gli attacchi da sci (gara, pista, fuoripista, salita, bambini) e da tavola, i bastoni, e l'attrezzo intero in una maglia sola.
// Misure prese dallo scarpone: risalto davanti a z −0,186 (alto 19 mm), dietro a z 0,169 (30 mm), suola a quota SUOLA_SCI.
import * as THREE from 'three'
import { COSA, Officina, lamina, piegaCon, taglio, unite } from './attrezzi-forme.js'
import { SCI, TAVOLE, formaSci, formaTavola } from './attrezzi-grafiche.js'
import { SUOLA_SCI, superficieMorbida, telo } from './scarponi.js'
import { taratura, talloniera, appoggio, cinghia, puntalini } from './attacchi-finiture.js'

const C = COSA, P2 = Math.PI / 2, NERO = 0x15181c, FERRO = 0xc2c8ce, ORLO = 0.076 // la cima del risalto davanti
/** Una bandella in piedi (larga in verticale) che gira in pianta: punti [x, z], fra le quote y0 e y1. */
const parete = (o, punti, y0, y1, spessa, cosa, colore) => o.entro(0, 0, 0, -P2, 0, 0, () => o.fascia(punti.map(([x, z]) => [x, -z, (y0 + y1) / 2]), y1 - y0, spessa, cosa, colore, 16))

/** Attacco da sci. y: quota del dorso dello sci sotto lo scarpone; mezza: mezza larghezza dello sci lì. */
function daSci(o, tipo, y, mezza, c1, c2) {
  const L = o.livello, S0 = SUOLA_SCI, gara = tipo === 'gara', bimbo = tipo === 'bimbo', largo = tipo === 'libero' ? 1.12 : bimbo ? 0.92 : 1
  if (tipo === 'alpinismo') return daSalita(o, y, mezza, c1, c2)
  // piastra o binari
  if (gara) { o.corpo([[-0.272, 0.024, y - 0.001, y + 0.004], [-0.262, 0.0315, y - 0.001, y + 0.0095], [0.262, 0.0315, y - 0.001, y + 0.0095], [0.274, 0.024, y - 0.001, y + 0.004]], C.vernice, c1, { e: 0.22, lati: 12 }); if (L < 2) for (const z of [-0.1, -0.05, 0, 0.05]) o.scatola(0.03, 0.0012, 0.03, C.plastica, 0x2c3138, 0, y + 0.0098, z) } else {
    o.corpo([[-0.29, 0.02, y - 0.001, y + 0.003], [-0.28, 0.029 * largo, y - 0.001, y + 0.006], [-0.128, 0.031 * largo, y - 0.001, y + 0.006], [-0.118, 0.026, y - 0.001, y + 0.003]], C.plastica, NERO, { e: 0.25, lati: 12 }); o.corpo([[0.09, 0.024, y - 0.001, y + 0.003], [0.1, 0.029 * largo, y - 0.001, y + 0.006], [0.292, 0.027 * largo, y - 0.001, y + 0.006], [0.3, 0.02, y - 0.001, y + 0.003]], C.plastica, NERO, { e: 0.25, lati: 12 })
  }
  const b = y + (gara ? 0.0095 : 0.006); for (const [z, x] of [[-0.272, 0], [-0.142, 0.021], [-0.142, -0.021], [0.108, 0.021], [0.108, -0.021], [0.284, 0.014], [0.284, -0.014]]) o.vite(x, b - 0.0004, z, 0.0046)
  // ── puntale: carcassa, labbro sopra il risalto, ganasce coi rulli, appoggio che scorre, finestrella della taratura
  const q = bimbo ? 0.004 : 0
  taratura(o,largo,q,c2)
  o.corpo([[-0.297, 0.013 * largo, b, b + 0.014], [-0.29, 0.022 * largo, b - 0.001, b + 0.027], [-0.27, 0.031 * largo, b - 0.001, 0.0745 - q], [-0.244, 0.0365 * largo, b - 0.001, 0.0855 - q], [-0.216, 0.0365 * largo, b - 0.001, 0.0865 - q], [-0.2, 0.033 * largo, b - 0.001, 0.0845 - q], [-0.1905, 0.0285 * largo, b + 0.004, 0.081 - q]], C.vernice, c1, { e: 0.42, lati: 20 })
  o.corpo([[-0.216, 0.026, ORLO, 0.0885 - q], [-0.194, 0.0275, ORLO, 0.0875 - q], [-0.18, 0.0255, ORLO, 0.0845 - q], [-0.1765, 0.0215, ORLO, 0.0805]], C.plastica, NERO, { e: 0.35, lati: 14 })
  o.corpo([[-0.268, 0.0115, 0.072 - q, 0.0762 - q], [-0.25, 0.0145, 0.076, 0.0872 - q], [-0.222, 0.0145, 0.08, 0.0888 - q], [-0.214, 0.012, 0.08, 0.0885 - q]], C.vernice, c2, { e: 0.35, lati: 12 })
  if (L < 2) { o.scatola(0.0135, 0.0018, 0.0095, C.vetrino, 0xf2f4f6, 0, 0.0886 - q, -0.236); o.tondo([0, b + 0.012, -0.3005], [0, b + 0.012, -0.292], 0.0075, C.metallo, FERRO, 14); o.tondo([0, b + 0.012, -0.3012], [0, b + 0.012, -0.299], 0.003, C.gomma, 0x08090a, 4) }
  for (const s of [-1, 1]) {
    parete(o, [[s * 0.027, -0.212], [s * 0.0395, -0.201], [s * 0.0465, -0.182], [s * 0.0452, -0.161]], S0 + 0.003, ORLO + 0.004 - q, 0.0095, C.vernice, c1); parete(o, [[s * 0.0415, -0.203], [s * 0.0498, -0.186], [s * 0.0505, -0.17]], S0 + 0.009, ORLO - 0.004, 0.0035, C.vernice, c2)
    if (L < 2) o.tondo([s * 0.0425, S0 + 0.002, -0.1585], [s * 0.0425, ORLO + 0.002, -0.1585], 0.0042, C.metallo, FERRO, 10)
  }
  o.scatola(0.058, S0 - 0.004 - b, 0.044, C.plastica, NERO, 0, (S0 - 0.004 + b) / 2, -0.158); o.scatola(0.062, 0.0042, 0.04, C.metallo, 0xaab0b7, 0, S0 - 0.0021, -0.158, 0, 0, 0, 0.0014); if (L < 1) for (let k = -2; k <= 2; k++) o.scatola(0.052, 0.0008, 0.002, C.plastica, 0x33383e, 0, S0 + 0.0002, -0.158 + k * 0.007)
  // ── talloniera: binario dentato, pedale, torre, morso con le ali, leva con la fossetta per il bastone
  o.scatola(0.042, 0.007, 0.17, C.metallo, 0x9fa6ad, 0, b + 0.0032, 0.206, 0, 0, 0, 0.0015); if (L < 1) for (let k = 0; k < 9; k++) o.scatola(0.012, 0.0015, 0.0025, C.gomma, 0x0c0d0f, 0, b + 0.0072, 0.262 + k * 0.0034)
  o.corpo([[0.1, 0.027, b, S0 - 0.004], [0.106, 0.031, b, S0 - 0.0006], [0.158, 0.031, b, S0 - 0.0006], [0.166, 0.028, b, S0 - 0.003]], C.plastica, NERO, { e: 0.3, lati: 12 })
  o.corpo([[0.176, 0.026 * largo, b + 0.005, 0.078], [0.186, 0.0325 * largo, b + 0.004, 0.094], [0.212, 0.0345 * largo, b + 0.004, 0.103], [0.24, 0.032 * largo, b + 0.004, 0.098], [0.262, 0.025 * largo, b + 0.005, 0.072], [0.272, 0.016 * largo, b + 0.006, 0.05]], C.vernice, c1, { e: 0.45, lati: 20 })
  if (L < 2) { o.tondo([0, 0.062, 0.262], [0, 0.0585, 0.2755], 0.0105, C.metallo, FERRO, 16); o.tondo([0, 0.0588, 0.274], [0, 0.0582, 0.2765], 0.0042, C.gomma, 0x08090a, 4); o.scatola(0.012, 0.002, 0.011, C.vetrino, 0xf2f4f6, 0, 0.0985, 0.236, 0.3) }
  talloniera(o,largo,c2)
  const alza = (v) => { const y0 = 0.098, z0 = 0.226, a = -0.85, dy = v.y - y0, dz = v.z - z0; v.y = y0 + dy * Math.cos(a) + dz * Math.sin(a); v.z = z0 + dz * Math.cos(a) - dy * Math.sin(a) }
  o.muovi = alza // quando ti stacchi il morso si alza e la leva va giù
  o.corpo([[0.1455, 0.018, 0.0868, 0.0915], [0.15, 0.0265, 0.0868, 0.0985], [0.168, 0.0315 * largo, 0.0868, 0.1085], [0.192, 0.0335 * largo, 0.088, 0.1165], [0.214, 0.031 * largo, 0.094, 0.1185], [0.228, 0.026, 0.1, 0.1165]], C.vernice, c1, { e: 0.42, lati: 18 })
  for (const s of [-1, 1]) parete(o, [[s * 0.0375, 0.158], [s * 0.0425, 0.17], [s * 0.0405, 0.19], [s * 0.033, 0.204]], 0.066, 0.1, 0.0085, C.vernice, c1)
  o.entro(0, 0.1165, 0.232, 0.42, 0, 0, () => { // la leva
    appoggio(o,largo)
    o.corpo([[-0.022, 0.0215, -0.004, 0.0045], [0, 0.0265 * largo, -0.0045, 0.0065], [0.05, 0.0265 * largo, -0.004, 0.0062], [0.074, 0.0235 * largo, -0.0035, 0.0055], [0.081, 0.016, -0.0025, 0.0035]], C.vernice, c2, { e: 0.36, lati: 16 }); o.metti(new THREE.CylinderGeometry(0.0098, 0.0112, 0.0022, L ? 12 : 20), C.gomma, 0x0d0f11, 0, 0.0062, 0.055); if (L < 2) for (const k of [-1, 0, 1]) o.scatola(0.03, 0.0016, 0.0032, C.gomma, 0x0d0f11, 0, 0.0066, 0.018 + k * 0.0075) })
  freni(o, b, mezza, c2, 0.128, 0.262)
}
/** I freni: chiusi stanno lungo i fianchi, sopra la lamina; senza scarpone scattano giù e fermano lo sci. */
function freni(o, b, mezza, colore, z0, z1) {
  const y0 = b + 0.012, gira = 0.92, fuori = 0.009, x1 = Math.max(mezza - 0.0035, 0.036)
  o.muovi = (v) => { const dy = v.y - y0, dz = v.z - z0, k = Math.min(1, Math.max(0, (dz + 0.004) / 0.05)); v.y = y0 + dy * Math.cos(gira) - dz * Math.sin(gira); v.z = z0 + dz * Math.cos(gira) + dy * Math.sin(gira); v.x += Math.sign(v.x) * fuori * k }
  for (const s of [-1, 1]) {
    o.filo([[s * 0.012, y0 + 0.006, z0 + 0.004], [s * 0.03, y0 + 0.004, z0 + 0.004], [s * x1, y0 + 0.002, z0 + 0.03], [s * x1, y0 + 0.001, z1 - 0.05], [s * x1, y0, z1]], 0.0026, C.metallo, FERRO, { lati: 7, passi: 22, teso: 0.4 })
    o.corpo([[z1 - 0.036, 0.0034, y0 - 0.005, y0 + 0.0042, s * x1], [z1 - 0.028, 0.0058, y0 - 0.0078, y0 + 0.0062, s * x1], [z1 + 0.006, 0.0062, y0 - 0.0092, y0 + 0.0066, s * x1], [z1 + 0.018, 0.0036, y0 - 0.006, y0 + 0.004, s * x1]], C.plastica, colore, { e: 0.5, lati: 10 })
  }
  o.muovi = null
}
/** L'attacco leggero da salita: due perni davanti, torretta coi perni dietro, alzatacchi. */
function daSalita(o, y, mezza, c1, c2) {
  const S0 = SUOLA_SCI, b = y + 0.005, L = o.livello
  puntalini(o,b,c2)
  o.corpo([[-0.252, 0.018, y - 0.001, b - 0.001], [-0.244, 0.0265, y - 0.001, b], [-0.132, 0.0265, y - 0.001, b], [-0.124, 0.018, y - 0.001, b - 0.001]], C.vernice, c1, { e: 0.25, lati: 12 }); for (const [z, x] of [[-0.24, 0.016], [-0.24, -0.016], [-0.136, 0.018], [-0.136, -0.018], [-0.218, 0]]) o.vite(x, b - 0.0004, z)
  o.scatola(0.046, 0.016, 0.034, C.vernice, c1, 0, b + 0.007, -0.182, 0, 0, 0, 0.004)
  for (const s of [-1, 1]) { // i due bracci coi perni che entrano negli incavi della suola
    // La quota della punta conica dipende dalla suola. Il braccio nasce
    // sulla piastra e risale fino all'asse della bussola, anche a sci vuoto.
    const asse = S0 + 0.0105, h = asse - b
    o.entro(0, b, -0.168, 0, 0, 0, () => {
      o.corpo([[-0.021, 0.005, -0.001, 0.011, s * 0.026],
        [-0.014, 0.007, -0.002, 0.017, s * 0.027],
        [0.006, 0.007, -0.001, 0.015, s * 0.027],
        [0.012, 0.005, 0, 0.009, s * 0.025]], C.vernice, c1, { e: 0.38, lati: 10 })
      o.entro(0.030 * s, 0.006, 0, 0, 0, -s * 0.345, () => {
        const alto = (h - 0.006) / Math.cos(0.345)
        o.corpo([[-0.021, 0.0045, -0.005, 0.019], [-0.009, 0.0064, -0.006, alto + 0.003],
          [0, 0.0068, -0.006, alto + 0.006], [0.006, 0.006, -0.006, alto + 0.004],
          [0.012, 0.0045, -0.005, 0.023]], C.vernice, c2, { e: 0.4, lati: 12 })
      })
      o.tondo([s * 0.049, h, 0], [s * 0.0355, h, 0], 0.0036, C.metallo, FERRO, 10, 0.0022)
      if (L < 2) {
        o.tondo([s * 0.039, h, 0], [s * 0.053, h, 0], 0.0065, C.metallo, 0x484d54, 16)
        o.tondo([s * 0.052, h, 0], [s * 0.054, h, 0], 0.0046, C.metallo, FERRO, 12)
        o.tondo([s * 0.053, h, 0], [s * 0.0541, h, 0], 0.0022, C.gomma, NERO, 6)
        o.tondo([s * 0.018, 0.008, -0.006], [s * 0.038, 0.008, -0.006], 0.0043, C.metallo, FERRO, 12)
      }
    })
    o.filo([[s * 0.017, b + 0.008, -0.186], [s * 0.017, b + 0.009, -0.215]], 0.0052, C.metallo, 0x8d949b, { passi: 4 })
  }
  o.entro(0, b + 0.012, -0.2, -0.5, 0, 0, () => o.corpo([[-0.062, 0.009, -0.0025, 0.0025], [-0.052, 0.0125, -0.003, 0.0035], [-0.012, 0.0145, -0.004, 0.0045], [0.004, 0.017, -0.004, 0.0045]], C.vernice, c2, { e: 0.35, lati: 12 }))
  o.scatola(0.05, S0 - 0.0015 - b, 0.02, C.gomma, NERO, 0, (S0 - 0.0015 + b) / 2, -0.128, 0, 0, 0, 0.003)
  // dietro
  o.corpo([[0.168, 0.017, y - 0.001, b - 0.001], [0.176, 0.024, y - 0.001, b], [0.272, 0.024, y - 0.001, b], [0.28, 0.017, y - 0.001, b - 0.001]], C.vernice, c1, { e: 0.25, lati: 12 }); for (const [z, x] of [[0.184, 0.016], [0.184, -0.016], [0.266, 0.015], [0.266, -0.015]]) o.vite(x, b - 0.0004, z)
  o.metti(new THREE.LatheGeometry([[0, 0], [0.0225, 0], [0.0232, 0.008], [0.0205, 0.012], [0.0205, 0.05], [0.0185, 0.056], [0, 0.057]].map(([r, h]) => new THREE.Vector2(r, h)), L === 2 ? 10 : 24), C.vernice, c1, 0, b, 0.222)
  o.scatola(0.032, 0.03, 0.026, C.vernice, c2, 0, S0 + 0.018, 0.206, 0, 0, 0, 0.005); for (const s of [-1, 1]) o.tondo([s * 0.0105, S0 + 0.018, 0.196], [s * 0.0105, S0 + 0.018, 0.171], 0.0024, C.metallo, FERRO, 8)
  o.entro(0, b + 0.06, 0.225, 0.12, 0, 0, () => { o.scatola(0.036, 0.006, 0.046, C.vernice, c2, 0, 0.001, 0, 0, 0, 0, 0.0025); o.scatola(0.028, 0.0055, 0.034, C.plastica, NERO, 0, 0.0068, 0.002, -0.05, 0, 0, 0.0022) }) // gli alzatacchi ripiegati
  freni(o, b - 0.003, mezza, c2, 0.142, 0.262)
}

/** L'attacco da tavola. Origine sul dorso della tavola; il piede sta SOTTOPIEDE più in alto. */
export const SOTTOPIEDE = 0.0235
export function attaccoTavola(lato, livello, c1, c2, leggero = false) {
  const o = new Officina(livello), S = superficieMorbida(lato), su = SOTTOPIEDE, sopra = (f) => o.entro(0, su, 0, 0, 0, 0, f), L = livello
  // piastra col disco, cuscini sotto il piede, sponde che salgono
  o.corpo([[-0.128, 0.03, 0.0005, 0.008], [-0.122, 0.045, 0, 0.012], [-0.06, 0.0545, 0, 0.0135], [0.03, 0.0515, 0, 0.0135], [0.1, 0.0495, 0, 0.0135], [0.122, 0.04, 0, 0.012], [0.13, 0.026, 0.0005, 0.009]], C.plastica, c1, { e: 0.28, lati: 16 })
  o.metti(new THREE.CylinderGeometry(0.0385, 0.041, 0.0035, L === 2 ? 14 : 32), C.vernice, c2, 0, 0.0142, -0.004); for (const [x, z] of [[0.012, 0.016], [-0.012, 0.016], [0.012, -0.024], [-0.012, -0.024]]) o.vite(x, 0.0158, z, 0.0052)
  o.corpo([[-0.126, 0.028, 0.012, 0.0195], [-0.118, 0.041, 0.012, 0.0215], [-0.056, 0.047, 0.012, 0.0215], [-0.05, 0.045, 0.012, 0.018]], C.gomma, 0x24292f, { e: 0.3, lati: 12 }); o.corpo([[0.045, 0.041, 0.012, 0.018], [0.052, 0.043, 0.012, 0.0215], [0.108, 0.04, 0.012, 0.0215], [0.12, 0.028, 0.012, 0.0195]], C.gomma, 0x24292f, { e: 0.3, lati: 12 })
  if (L < 1) for (const z of [-0.106, -0.09, -0.074, 0.066, 0.082, 0.098]) o.scatola(0.062, 0.0012, 0.0045, C.gomma, 0x3a4149, 0, 0.0219, z)
  for (const s of [-1, 1]) { parete(o, [[s * 0.0525, -0.105], [s * 0.0605, -0.07], [s * 0.0592, -0.01], [s * 0.0568, 0.05], [s * 0.0562, 0.085]], 0.003, 0.046, 0.0068, C.plastica, c1); if (L < 2) { parete(o, [[s * 0.0632, -0.055], [s * 0.0634, -0.02], [s * 0.0615, 0.02]], 0.017, 0.034, 0.0022, C.vernice, c2); for (const z of [-0.088, 0.046]) o.tondo([s * 0.0535, 0.036, z], [s * 0.0655, 0.036, z], 0.0062, C.metallo, FERRO, 12) } }
  // archetto del tallone e ala: seguono lo scarpone, e l'ala ha la sua inclinazione in avanti
  sopra(() => {

    telo(o, S, (u, v) => [6.9 + u * 1.5, Math.PI + 0.12 + v * (Math.PI - 0.24)], 8, 30, 0.0115, C.vernice, c2, { orlo: 0.004 }); telo(o, S, (u, v) => [6.93 + u * 1.44, Math.PI + 0.13 + v * (Math.PI - 0.26)], 4, 20, 0.0003, C.gomma, 0x24292f, { chiusi: [0, 0, 0, 0], rovescio: true })
    const ala = (u, v) => { const w = (0.92 - 0.12 * u) * Math.sqrt(1 - 0.55 * u ** 7), b = (v * 2 - 1); return [8.15 + u * 4.3 - 0.35 * u * b * b, Math.PI * 1.5 + b * w] }
    telo(o, S, ala, 26, 22, (u, v) => 0.0125 + 0.0022 * Math.exp(-(((v - 0.5) / 0.09) ** 2)) + 0.0018 * Math.exp(-(((Math.abs(v - 0.5) - 0.36) / 0.06) ** 2)), C.plastica, c1, { orlo: 0.005, fondo: 0.0046 }); telo(o, S, ala, 26, 22, 0.0048, C.gomma, 0x24292f, { chiusi: [0, 0, 0, 0], rovescio: true })
    if (!leggero && L < 2) for (const s of [-1, 1]) for (const [a, b] of [[0.2, 0.42], [0.48, 0.72]]) telo(o, S, (u, v) => { const p = ala(a + (b - a) * u, 0.5 + s * (0.13 + 0.15 * v)); return p }, 6, 5, 0.0152, C.gomma, 0x090a0c, { orlo: 0.0025, fondo: 0.009 }) // feritoie
    telo(o, S, (u, v) => ala(0.8 + 0.12 * u, 0.28 + 0.44 * v), 4, 10, 0.0166, C.vernice, c2, { orlo: 0.003, fondo: 0.009 }); o.sopra(S.qui(9, Math.PI * 1.5, 0.0152), () => { o.scatola(0.02, 0.007, 0.028, C.vernice, c2, 0, 0.002, 0, 0, 0, 0, 0.002); o.scatola(0.012, 0.003, 0.012, C.metallo, FERRO, 0, 0.006, 0.004, 0, 0, 0, 0.001) }) // il cursore dell'inclinazione
    // fasce: imbottite, cucite, con la cremagliera che entra nella ganascia dalla parte di fuori
    const fascia = (tc, dentro, mezzaT, spessa, aCric) => {
      { const H = S(tc(Math.PI), Math.PI + 0.45).add(new THREE.Vector3(0, su, 0)), g = Math.sign(H.x) * 1.95; o.muovi = (v) => { const x = v.x - H.x, y = v.y - H.y; v.x = H.x + x * Math.cos(g) + y * Math.sin(g); v.y = H.y + y * Math.cos(g) - x * Math.sin(g) } } // senza il piede la fascia si apre all'infuori
      telo(o, S, (u, v) => { const a = -0.62 + v * (Math.PI + 1.24), w = mezzaT(a); return [tc(a) + (u * 2 - 1) * w, a] }, 10, 40, 0.0004, C.cuoio, 0x1b1f24, { chiusi: [0, 0, 0, 0], rovescio: true })
      telo(o, S, (u, v) => { const a = -0.62 + v * (Math.PI + 1.24), w = mezzaT(a); return [tc(a) + (u * 2 - 1) * w, a] }, 10, 40, (u) => spessa * (0.8 + 0.2 * Math.sin(Math.PI * u)), C.cuoio, c1, { orlo: 0.005, gonfio: 0.001, fondo: 0.0004 })
      telo(o, S, (u, v) => { const a = 0.75 + v * (Math.PI - 1.5), w = mezzaT(a) * 0.56; return [tc(a) + (u * 2 - 1) * w, a] }, 6, 24, spessa + 0.0024, C.stoffa, c2, { orlo: 0.004 })
      telo(o, S, (u, v) => { const a = -0.55 + v * 1.55, w = 0.13 + 0.05 * Math.max(0, Math.sin(a)); return [tc(a) + (u * 2 - 1) * w, a] }, 4, 16, spessa + 0.0032, C.plastica, 0x24292f, { orlo: 0.002 })
      if (L < 1) for (let k = 0; k < 9; k++) o.sopra(S.qui(tc(-0.3 + k * 0.06), -0.3 + k * 0.06, spessa + 0.0034), () => o.scatola(0.0016, 0.0016, 0.0085, C.plastica, 0x3d444c))
      cinghia(o,S,telo,tc,mezzaT,spessa,aCric)
      o.sopra(S.qui(tc(aCric), aCric, spessa + 0.003), () => { o.scatola(0.034, 0.0075, 0.021, C.metallo, 0x8c9299, 0, 0.0035, 0, 0, 0, 0, 0.002); for (const z of [-1, 1]) o.scatola(0.03, 0.0125, 0.0028, C.metallo, FERRO, 0.001, 0.006, z * 0.0112, 0, 0, 0, 0.001); o.tondo([-0.007, 0.0105, -0.0135], [-0.007, 0.0105, 0.0135], 0.0022, C.metallo, FERRO, 8); o.entro(-0.004, 0.0125, 0, 0, 0, 0.16, () => o.corpo([[-0.0095, 0.017, -0.001, 0.0015, 0.013], [-0.0085, 0.02, -0.0018, 0.0024, 0.013], [0.0085, 0.02, -0.0018, 0.0024, 0.013], [0.0095, 0.017, -0.001, 0.0015, 0.013]], C.vernice, c2, { e: 0.35, lati: 12 })) })
    }
    fascia(() => 6.2, 0, (a) => 0.24 + 0.72 * Math.max(0, Math.sin(a)) ** 1.4, 0.0062, 0.42); fascia((a) => 2.5 - 0.25 * Math.max(0, Math.sin(a)), 0, (a) => 0.3 + 0.22 * Math.max(0, Math.sin(a)) ** 1.4, 0.0052, 0.4)
  })
  o.muovi = null; return o.geometria(3)
}

/** I bastoni: asta che si assottiglia, impugnatura, rotella per il terreno, puntale. Origine nel pugno, il puntale guarda −y, a −1,113. */
export const BASTONI = {
  gara: { r: 0.0088, rotella: 0.026, manico: NERO, curva: 0 }, pista: { r: 0.0084, rotella: 0.031, manico: NERO }, carbonio: { r: 0.0064, rotella: 0.029, manico: 0x0e1012, sottile: true },
  fresca: { r: 0.0086, rotella: 0.052, manico: 0x2b2f34, telescopio: true }, bimbo: { r: 0.0078, rotella: 0.036, manico: 0x23303c },
}
export function geometriaBastone(id, livello = 0) {
  const D = SCI[id] ?? SCI.cresta, B = BASTONI[D.bastone] ?? BASTONI.pista, o = new Officina(livello), lati = livello === 2 ? 7 : 16, giro = (p, cosa, c, n = lati) => o.metti(new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), n), cosa, c)
  const r = B.r, fondo = B.sottile ? 0.0042 : 0.0049; giro([[fondo, -1.06], [fondo + 0.0004, -0.98], [r * 0.82, -0.7], [r, -0.32], [r, -0.07]], C.vernice, D.asta, livello === 2 ? 6 : 12)
  for (const [y, h, c] of [[-0.14, 0.05, D.c1], [-0.176, 0.01, D.c2], [-0.193, 0.005, D.c2], [-0.66, 0.05, D.c2], [-0.7, 0.012, D.c1]]) { const q = y < -0.5 ? r * 0.84 : r; giro([[q + 0.0004, y - h / 2], [q + 0.0004, y + h / 2]], C.vernice, c, livello === 2 ? 6 : 12) }
  if (B.telescopio) { giro([[r, -0.565], [r + 0.0052, -0.56], [r + 0.0056, -0.525], [r, -0.518]], C.plastica, NERO); o.scatola(0.009, 0.034, 0.0055, C.vernice, D.c2, 0, -0.542, r + 0.006, 0, 0, 0, 0.0016) } // la chiusura che regola la lunghezza
  // impugnatura: gomma con le onde per le dita, testa larga, vite del laccio
  giro([[r + 0.0003, -0.086], [0.0165, -0.077], [0.0138, -0.058], [0.0162, -0.042], [0.0143, -0.027], [0.017, -0.011], [0.0152, 0.004], [0.0176, 0.021], [0.0163, 0.041], [0.0186, 0.06], [0.0222, 0.074], [0.0213, 0.085], [0.0135, 0.0915], [0, 0.0925]], C.gomma, B.manico)
  o.corpo([[-0.004, 0.0085, 0.066, 0.083], [0.018, 0.009, 0.068, 0.0885], [0.0305, 0.006, 0.072, 0.0855]], C.gomma, B.manico, { e: 0.6, lati: 12 }); o.scatola(0.0125, 0.0055, 0.022, C.vernice, D.c2, 0, 0.0915, 0.011, 0, 0, 0, 0.0022); o.metti(new THREE.TorusGeometry(0.0171, 0.0019, 5, lati), C.vernice, D.c2, 0, 0.057, 0, P2)
  if (livello < 1) for (let k = 0; k < 7; k++) for (const s of [-1, 1]) o.scatola(0.0012, 0.0016, 0.011, C.gomma, 0x2c3138, s * 0.0158, -0.05 + k * 0.0145, 0)
  // rotella
  const y = -1.012, R = B.rotella; giro([[fondo, -1.036], [0.0098, -1.03], [0.0115, -1.013], [0.0088, -0.99], [fondo + 0.0006, -0.972]], C.plastica, NERO)
  if (D.bastone === 'gara') giro([[0.009, y - 0.012], [R, y + 0.004], [R * 0.92, y + 0.0075], [0.009, y + 0.002]], C.plastica, D.c2)
  else { const n = D.bastone === 'fresca' ? 6 : 4; o.metti(new THREE.TorusGeometry(R, R > 0.04 ? 0.0036 : 0.003, livello === 2 ? 4 : 7, livello === 2 ? 12 : 30), C.plastica, NERO, 0, y, 0, P2); for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2; o.entro(0, y, 0, 0, a, 0, () => o.corpo([[0.007, 0.0045, -0.0035, 0.003], [R * 0.6, 0.0032, -0.0022, 0.0018], [R, 0.0042, -0.002, 0.002]], C.plastica, k % 2 ? D.c2 : NERO, { e: 0.5, lati: 8 })) } }
  giro([[0, -1.113], [0.0016, -1.1115], [0.0021, -1.1], [0.0046, -1.082], [0.0058, -1.062], [0.0052, -1.05]], C.metallo, 0xd2d6da, livello === 2 ? 6 : 12)
  return o.geometria()
}

/** Quello che sta avvitato o incollato sul dorso lontano dagli attacchi: piastre di alluminio, viti, borchie, para-coda. y segue il dorso, che sale verso le spatole. */
function ferramenta(o, F, tipo, c1, c2, tavola) {
  if (o.livello === 2) return; const cima = (z) => { const t = taglio(F, z); return t.y + t.sp * (tavola ? 1.028 : 1.066) }, largo = (z) => taglio(F, z).w
  /** Una piastra sottile che segue il dorso, con le sue viti. k: quanta larghezza copre. */
  const piastra = (z0, z1, k, alta, cosa, colore, viti, e = 0.22) => { const n = 7, S = []; for (let i = 0; i <= n; i++) { const z = z0 + (z1 - z0) * i / n, f = i === 0 || i === n ? 0.72 : 1; S.push([z, largo(z) * k * f, cima(z) - 0.0015, cima(z) + alta * (i === 0 || i === n ? 0.3 : 1)]) } o.corpo(S, cosa, colore, { e, lati: 12 }); for (const [z, u] of viti) for (const s of u ? [-1, 1] : [0]) o.vite(s * largo(z) * k * u, cima(z) + alta - 0.0006, z, 0.0034) }
  if (tavola) { // le bussole filettate, a file di quattro: quelle libere si vedono attorno agli attacchi
    for (const s of [-1, 1]) for (const z of [0.15, 0.19, 0.36, 0.4]) for (const x of [-0.02, 0.02]) { const Z = s * z; o.metti(new THREE.CylinderGeometry(0.0052, 0.0056, 0.0008, 12), C.metallo, FERRO, x, cima(Z) + 0.0002, Z); o.metti(new THREE.CylinderGeometry(0.003, 0.003, 0.0003, 8), C.gomma, 0x08090a, x, cima(Z) + 0.0007, Z) }
    return
  }
  const T = F.tocca[0], K = F.tocca[1]
  if (tipo === 'gara') { const P = 0.4 - F.avanti; piastra(P, -0.315, 0.62, 0.0021, C.metallo, 0x4a5159, [[P + 0.015, 0], [P + 0.07, 0.62], [-0.38, 0.62], [-0.33, 0]]); piastra(0.33, 0.56, 0.6, 0.0021, C.metallo, 0x4a5159, [[0.345, 0], [0.42, 0.62], [0.5, 0.62], [0.545, 0]]); piastra(P + 0.035, -0.35, 0.2, 0.0034, C.gomma, c2, []); piastra(0.36, 0.53, 0.2, 0.0034, C.gomma, c2, []) } // piastre di alluminio e smorzatore
  else if (tipo === 'pista') { piastra(-0.46, -0.32, 0.46, 0.0017, C.plastica, c1, [[-0.445, 0], [-0.335, 0]]); piastra(-0.43, -0.35, 0.17, 0.0027, C.vernice, c2, []) }
  else if (tipo === 'alpinismo') { o.scatola(0.02, 0.0026, 0.03, C.metallo, FERRO, 0, cima(K - 0.02) + 0.0008, K - 0.02, 0, 0, 0, 0.001); o.vite(0, cima(K - 0.02) + 0.0016, K - 0.026); o.vite(0, cima(K - 0.02) + 0.0016, K - 0.013) } // il gancio delle pelli
  else for (const z of [-T * 0.98, K * 0.98]) for (const s of [-1, 1]) { const x = s * largo(z) * 0.55; o.metti(new THREE.CylinderGeometry(0.0055, 0.0062, 0.0014, 14), C.metallo, FERRO, x, cima(z) + 0.0002, z); o.metti(new THREE.CylinderGeometry(0.0026, 0.0026, 0.0003, 8), C.metallo, 0x70767d, x, cima(z) + 0.001, z) } // le borchie che tengono insieme gli strati sulle spatole
}
/** Uno sci (con l'attacco) o una tavola (col cuscinetto per il piede libero e il laccio): una maglia sola, tre forme: punta, coda, e «aperto» per lo sci o «carica» per la tavola. */
export function geometriaAttrezzo(id, livello = 0) {
  if (!id.startsWith('t-')) {
    const D = SCI[id] ?? SCI.cresta, F = formaSci(id), y = F.alto * 1.055, o = new Officina(livello); daSci(o, F.attacco, y, F.larghi[1] / 2, D.c1, D.c2); ferramenta(o, F, F.attacco, D.c1, D.c2)
    return unite([lamina(F, { livello, fianco: D.fianco, ombre: [[-0.3, -0.12, 0.034], [0.09, 0.3, 0.032]] }), piegaCon(o.geometria(3), F)])
  }
  const D = TAVOLE[id] ?? TAVOLE['t-cresta'], F = formaTavola(id), y = taglio(F, 0.06).sp * 1.025, o = new Officina(livello), n = livello === 2 ? 2 : 3
  // cuscinetto antiscivolo dove poggia il piede libero salendo sugli impianti
  o.corpo([[0.03, 0.038, y - 0.001, y + 0.0022], [0.034, 0.045, y - 0.001, y + 0.0032], [0.116, 0.045, y - 0.001, y + 0.0032], [0.12, 0.038, y - 0.001, y + 0.0022]], C.gomma, 0x1b1f24, { e: 0.25, lati: 10 }); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) o.metti(new THREE.ConeGeometry(0.0065, 0.006, livello === 2 ? 4 : 6), C.gomma, D.c2, (i - (n - 1) / 2) * 0.026, y + 0.0058, 0.075 + (j - (n - 1) / 2) * 0.024, 0, 0.4, 0)
  o.filo([[0.054, y + 0.01, -0.2], [0.075, y + 0.004, -0.17], [0.082, y + 0.0028, -0.12], [0.07, y + 0.0028, -0.085], [0.05, y + 0.003, -0.1], [0.046, y + 0.009, -0.15]], 0.0022, C.laccio, D.c2, { passi: 22, chiuso: false }); o.scatola(0.008, 0.007, 0.014, C.metallo, FERRO, 0.071, y + 0.004, -0.09); ferramenta(o, F, null, D.c1, D.c2, true)
  const g = unite([lamina(F, { livello, fianco: D.fianco, tavola: true, ombre: [[-0.4, -0.15, 0.058], [0.15, 0.4, 0.058]] }), piegaCon(o.geometria(3), F)]), P = g.attributes.position, c = g.morphAttributes.position[2]
  for (let i = 0; i < P.count; i++) c.setY(i, 0.13 * Math.max(0, (P.getZ(i) - 0.2) / F.dietro) ** 1.5); return g // la coda che si carica prima di un ollie
}
