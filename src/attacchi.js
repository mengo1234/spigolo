import { forcella, linguetta, registro } from './attacchi-pin.js'
import { brugola as brugolaSci } from './viti-attacchi.js'
import { cremagliera, apriBraccio, fulcro, levaSagomata, levaSalita, pedale, pernoSalita, ponteSalita, puntale } from './attacchi-sci.js'
// Gli attacchi da sci (gara, pista, fuoripista, salita, bambini) e da tavola, i bastoni, e l'attrezzo intero in una maglia sola.
// Misure prese dallo scarpone: risalto davanti a z −0,186 (alto 19 mm), dietro a z 0,169 (30 mm), suola a quota SUOLA_SCI.
import * as THREE from 'three'
import { modellaBastone } from './bastoni-forme.js'
import { COSA, Officina, formaInScala, lamina, piegaCon, taglio, unite } from './attrezzi-forme.js'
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
  taratura(o,largo,q,c2,tipo)
  const naso = [[-0.297, 0.013 * largo, b, b + 0.014], [-0.29, 0.022 * largo, b - 0.001, b + 0.027], [-0.27, 0.031 * largo, b - 0.001, 0.0745 - q], [-0.244, 0.0365 * largo, b - 0.001, 0.0855 - q], [-0.216, 0.0365 * largo, b - 0.001, 0.0865 - q], [-0.2, 0.033 * largo, b - 0.001, 0.0845 - q], [-0.1905, 0.0285 * largo, b + 0.004, 0.081 - q]]
  o.corpo(naso, C.vernice, c1, { e: 0.42, lati: 20 })
  // la giunta fra i due mezzi gusci, e il bordo della cassa dove si avvita sulla piastra
  for (const s of [-1, 1]) { const g = s > 0 ? -0.1 : Math.PI + 0.1; o.riga(naso, 0.42, g, -0.288, -0.196, 0.00055, C.gomma, 0x07080a); o.riga(naso, 0.42, s > 0 ? -0.62 : Math.PI + 0.62, -0.286, -0.2, 0.0011, C.plastica, NERO) }
  if (!L) o.entro(0, 0.0887 - q, -0.2045, 0, Math.PI, 0, () => o.cime(0.0085, C.plastica, 0xd9dde2))
  o.corpo([[-0.216, 0.026, ORLO, 0.0885 - q], [-0.194, 0.0275, ORLO, 0.0875 - q], [-0.18, 0.0255, ORLO, 0.0845 - q], [-0.1765, 0.0215, ORLO, 0.0805]], C.plastica, NERO, { e: 0.35, lati: 14 })
  o.corpo([[-0.268, 0.0115, 0.072 - q, 0.0762 - q], [-0.25, 0.0145, 0.076, 0.0872 - q], [-0.222, 0.0145, 0.08, 0.0888 - q], [-0.214, 0.012, 0.08, 0.0885 - q]], C.vernice, c2, { e: 0.35, lati: 12 })
  if (L < 2) { if (L) o.scatola(0.0135, 0.0018, 0.0095, C.vetrino, 0xf2f4f6, 0, 0.0886 - q, -0.236); o.tondo([0, b + 0.012, L ? -0.3005 : -0.2992], [0, b + 0.012, -0.292], 0.0075, C.metallo, FERRO, 14); if (L) o.tondo([0, b + 0.012, -0.3012], [0, b + 0.012, -0.299], 0.003, C.gomma, 0x08090a, 4); else brugolaSci(o, 0, b + 0.012, -0.3012, 0.0066, -2) }
  for (const s of [-1, 1]) {
    parete(o, [[s * 0.027, -0.212], [s * 0.0395, -0.201], [s * 0.0465, -0.182], [s * 0.0452, -0.161]], S0 + 0.003, ORLO + 0.004 - q, 0.0095, C.vernice, c1); parete(o, [[s * 0.0415, -0.203], [s * 0.0498, -0.186], [s * 0.0505, -0.17]], S0 + 0.009, ORLO - 0.004, 0.0035, C.vernice, c2)
    if (L < 2) o.tondo([s * 0.0425, S0 + 0.002, -0.1585], [s * 0.0425, ORLO + 0.002, -0.1585], 0.0042, C.metallo, FERRO, 10)
  }
  o.scatola(0.058, S0 - 0.004 - b, 0.044, C.plastica, NERO, 0, (S0 - 0.004 + b) / 2, -0.158)
  if (!L) puntale(o, tipo, q, c2, b)
  else o.scatola(0.062, 0.0042, 0.04, C.metallo, 0xaab0b7, 0, S0 - 0.0021, -0.158, 0, 0, 0, 0.0014)
  // ── talloniera: binario dentato, pedale, torre, morso con le ali, leva con la fossetta per il bastone
  o.scatola(0.042, 0.007, 0.17, C.metallo, 0x9fa6ad, 0, b + 0.0032, 0.206, 0, 0, 0, 0.0015)
  if (!L) cremagliera(o,b)
  o.corpo([[0.1, 0.027, b, S0 - 0.004], [0.106, 0.031, b, S0 - 0.0006], [0.158, 0.031, b, S0 - 0.0006], [0.166, 0.028, b, S0 - 0.003]], C.plastica, NERO, { e: 0.3, lati: 12 })
  const torre = [[0.176, 0.026 * largo, b + 0.005, 0.078], [0.186, 0.0325 * largo, b + 0.004, 0.094], [0.212, 0.0345 * largo, b + 0.004, 0.103], [0.24, 0.032 * largo, b + 0.004, 0.098], [0.262, 0.025 * largo, b + 0.005, 0.072], [0.272, 0.016 * largo, b + 0.006, 0.05]]
  o.corpo(torre, C.vernice, c1, { e: 0.45, lati: 20 })
  for (const s of [-1, 1]) { o.riga(torre, 0.45, s > 0 ? -0.75 : Math.PI + 0.75, 0.182, 0.266, 0.0012, C.plastica, NERO); o.riga(torre, 0.45, s > 0 ? 1.12 : Math.PI - 1.12, 0.238, 0.268, 0.00055, C.gomma, 0x07080a) }
  if (!L) o.entro(0,.0582,.2765,.254,0,0,()=>brugolaSci(o,0,0,0,.0105,0,18,.015))
  else if (L < 2) { o.tondo([0, 0.062, 0.262], [0, 0.0585, 0.2755], 0.0105, C.metallo, FERRO, 16); o.tondo([0, 0.0588, 0.274], [0, 0.0582, 0.2765], 0.0042, C.gomma, 0x08090a, 4); o.scatola(0.012, 0.002, 0.011, C.vetrino, 0xf2f4f6, 0, 0.0985, 0.236, 0.3) }
  talloniera(o,largo,c2)
  if (!L) fulcro(o,largo)
  const alza = (v) => { const y0 = 0.098, z0 = 0.226, a = -0.41, dy = v.y - y0, dz = v.z - z0; v.y = y0 + dy * Math.cos(a) + dz * Math.sin(a); v.z = z0 + dz * Math.cos(a) - dy * Math.sin(a) }
  o.muovi = alza // quando ti stacchi il morso si alza e la leva va giù
  if (!L) o.scatola(.044,.002,.013,C.gomma,NERO,0,.08704,.154,0,0,0,.00045)
  o.corpo([[0.1455, 0.018, 0.0868, 0.0915], [0.15, 0.0265, 0.0868, 0.0985], [0.168, 0.0315 * largo, 0.0868, 0.1085], [0.192, 0.0335 * largo, 0.088, 0.1165], [0.214, 0.031 * largo, 0.094, 0.1185], [0.228, 0.026, 0.1, 0.1165]], C.vernice, c1, { e: 0.42, lati: 18 })
  for (const s of [-1, 1]) parete(o, [[s * 0.0375, 0.158], [s * 0.0425, 0.17], [s * 0.0405, 0.19], [s * 0.033, 0.204]], 0.066, 0.1, 0.0085, C.vernice, c1)
  o.entro(0, 0.1165, 0.232, 0.13, 0, 0, () => { // la leva
    appoggio(o,largo)
    if (!L) return levaSagomata(o,largo,c2,tipo)
    o.corpo([[-0.022, 0.0215, -0.004, 0.0045], [0, 0.0265 * largo, -0.0045, 0.0065], [0.05, 0.0265 * largo, -0.004, 0.0062], [0.074, 0.0235 * largo, -0.0035, 0.0055], [0.081, 0.016, -0.0025, 0.0035]], C.vernice, c2, { e: 0.36, lati: 16 }); o.metti(new THREE.CylinderGeometry(0.0098, 0.0112, 0.0022, L ? 12 : 20), C.gomma, 0x0d0f11, 0, 0.0062, 0.055); if (L < 2) for (const k of [-1, 0, 1]) o.scatola(0.03, 0.0016, 0.0032, C.gomma, 0x0d0f11, 0, 0.0066, 0.018 + k * 0.0075) })
  freni(o, b, mezza, c2, 0.128, 0.262)
}
/** I freni: chiusi stanno lungo i fianchi, sopra la lamina; senza scarpone scattano giù e fermano lo sci. */
function freni(o, b, mezza, colore, z0, z1) {
  const y0 = b + 0.012, gira = 0.92, fuori = 0.009, x1 = Math.max(mezza + 0.0105, 0.044)
  o.muovi = v => {
    const dy = v.y - y0, dz = v.z - z0, k = Math.min(1, Math.max(0, (dz + .004) / .05))
    v.y = y0 + dy * Math.cos(gira) - dz * Math.sin(gira)
    v.z = z0 + dz * Math.cos(gira) + dy * Math.sin(gira)
    // A solette accostate il braccio destro scavalca il sinistro dell'altro sci.
    // La piega arriva fino al pattino: anche le estremità larghe si
    // incastrano durante l'accostamento, una dentro e l'altra fuori.
    v.x += (Math.sign(v.x) * fuori + .0082) * k
  }
  if (!o.livello) pedale(o, y0, z0, z0 > .14, gira)
  for (const s of [-1, 1]) {
    o.filo([[s * 0.012, y0, z0], [s * (x1 - .007), y0, z0], [s * x1, y0 + 0.002, z0 + 0.017], [s * x1, y0 + 0.001, z1 - 0.05], [s * x1, y0, z1]], 0.0026, C.metallo, FERRO, { lati: 7, passi: 22, teso: 0.4 })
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
      o.corpo([[-0.020, 0.005, -0.001, 0.011, s * 0.026],
        [-0.014, 0.007, -0.002, 0.017, s * 0.027],
        [0.006, 0.007, -0.001, 0.015, s * 0.027],
        [0.011, 0.005, 0, 0.009, s * 0.025]], C.vernice, c1, { e: 0.38, lati: 10 })
      o.muovi = apriBraccio(s,b)
      o.entro(0.030 * s, 0.006, 0, 0, 0, -s * 0.345, () => {
        const alto = (h - 0.006) / Math.cos(0.345)
        if (!L) return forcella(o,alto,c2,s)
        o.corpo([[-0.021, 0.0045, -0.005, 0.019], [-0.009, 0.0064, -0.006, alto + 0.003],
          [0, 0.0068, -0.006, alto + 0.006], [0.006, 0.006, -0.006, alto + 0.004],
          [0.012, 0.0045, -0.005, 0.023]], C.vernice, c2, { e: 0.4, lati: 12 })
      })
      o.tondo([s * 0.049, h, 0], [s * 0.0355, h, 0], 0.0036, C.metallo, FERRO, 10, 0.0022)
      if (L < 2) {
        o.tondo([s * 0.039, h, 0], [s * 0.053, h, 0], 0.0065, C.metallo, 0x484d54, 16)
        if (!L) brugolaSci(o,s*.0544,h,0,.0049,s)
        else {
          o.tondo([s * 0.052, h, 0], [s * 0.054, h, 0], 0.0046, C.metallo, FERRO, 12)
          o.tondo([s * 0.053, h, 0], [s * 0.0541, h, 0], 0.0022, C.gomma, NERO, 6)
        }
      }
      o.muovi = null
      if (L < 2) pernoSalita(o,s)
    })
    o.filo([[s * 0.017, b + 0.008, -0.186], [s * 0.017, b + 0.009, -0.215]], 0.0052, C.metallo, 0x8d949b, { passi: 4 })
  }
  levaSalita(o, b, () => !L ? linguetta(o,c2) : o.corpo([[-0.062, 0.009, -0.0025, 0.0025], [-0.052, 0.0125, -0.003, 0.0035], [-0.012, 0.0145, -0.004, 0.0045], [0.004, 0.017, -0.004, 0.0045]], C.vernice, c2, { e: 0.35, lati: 12 }))
  // Gli stampi ridotti degli NPC usano la suola piana da 54,5 mm.
  const piano = S0 + (L ? -.0015 : .00042)
  if (!L) ponteSalita(o,b,piano,c2)
  else o.scatola(0.05, piano - b, 0.02, C.gomma, NERO, 0, (piano + b) / 2, -0.128, 0, 0, 0, 0.003)
  // dietro
  o.corpo([[0.168, 0.017, y - 0.001, b - 0.001], [0.176, 0.024, y - 0.001, b], [0.272, 0.024, y - 0.001, b], [0.28, 0.017, y - 0.001, b - 0.001]], C.vernice, c1, { e: 0.25, lati: 12 }); for (const [z, x] of [[0.184, 0.016], [0.184, -0.016], [0.266, 0.015], [0.266, -0.015]]) {
    if (L) o.vite(x, b - 0.0004, z)
    else brugolaSci(o,x,b+.00135,z,.0043,'su')
  }
  o.metti(new THREE.LatheGeometry([[0, 0], [0.0225, 0], [0.0232, 0.008], [0.0205, 0.012], [0.0205, 0.05], [0.0185, 0.056], [0, 0.057]].map(([r, h]) => new THREE.Vector2(r, h)), L === 2 ? 10 : 24), C.vernice, c1, 0, b, 0.222)
  if (!L) registro(o,b,c2)
  o.muovi = v => { v.z += .011 }
  o.scatola(0.032, 0.03, 0.026, C.vernice, c2, 0, S0 + 0.018, 0.206, 0, 0, 0, 0.005); for (const s of [-1, 1]) o.tondo([s * 0.0105, S0 + 0.018, 0.196], [s * 0.0105, S0 + 0.018, 0.1665], 0.0024, C.metallo, FERRO, 8)
  if (!L) for (const s of [-1,1]) o.tondo([s*.0105,.074,.195],[s*.0105,.074,.189],.0053,C.metallo,0x444c57,12,.0042)
  o.muovi = null
  o.entro(0, b + 0.06, 0.225, 0.12, 0, 0, () => { o.scatola(0.036, 0.006, 0.046, C.vernice, c2, 0, 0.001, 0, 0, 0, 0, 0.0025); o.scatola(0.028, 0.0055, 0.034, C.plastica, NERO, 0, 0.0068, 0.002, -0.05, 0, 0, 0.0022) }) // gli alzatacchi ripiegati
  freni(o, b - 0.003, mezza, c2, 0.142, 0.262)
}

import { articola, boccola, brugola, finisci, rinforzo, scalaDisco, telaio, spoiler, superficieFascia } from './attacco-snowboard.js'

/** L'attacco da tavola. Origine sul dorso della tavola; il piede sta SOTTOPIEDE più in alto. */
export const SOTTOPIEDE = 0.0235
export function attaccoTavola(lato, livello, c1, c2, leggero = false, su = SOTTOPIEDE, fino = !livello) {
  const o = new Officina(livello, fino), S = superficieMorbida(1), sopra = (f) => o.entro(0, su, 0, 0, 0, 0, f), L = livello, perni=[]
  o.entro(0,0,0,0,0,0,()=>montaAttacco(o,S,sopra,su,lato,L,c1,c2,leggero,perni),lato)
  return finisci(articola(o.geometria(3),lato,perni))
}

function montaAttacco(o,S,sopra,su,lato,L,c1,c2,leggero,perni) {
  const tampone=Math.min(.0232,su)
  // piastra col disco, cuscini sotto il piede, sponde che salgono
  o.corpo([[-0.128, 0.03, 0.0005, 0.008], [-0.122, 0.045, 0, 0.012], [-0.06, 0.0545, 0, 0.0135], [0.03, 0.0515, 0, 0.0135], [0.1, 0.0495, 0, 0.0135], [0.122, 0.04, 0, 0.012], [0.13, 0.026, 0.0005, 0.009]], C.plastica, c1, { e: 0.28, lati: 16 })
  o.metti(new THREE.CylinderGeometry(0.0385, 0.041, 0.0035, L === 2 ? 14 : 32), C.vernice, c2, 0, 0.0142, -0.004); for (const [x, z] of [[0.012, 0.016], [-0.012, 0.016], [0.012, -0.024], [-0.012, -0.024]]) brugola(o,x,.0156,z,.0054,.0023)
  o.corpo([[-0.126, 0.028, 0.012, 0.0195], [-0.118, 0.041, 0.012, tampone], [-0.056, 0.047, 0.012, tampone], [-0.05, 0.045, 0.012, 0.018]], C.gomma, 0x24292f, { e: 0.3, lati: 12 }); o.corpo([[0.045, 0.041, 0.012, 0.018], [0.052, 0.043, 0.012, tampone], [0.108, 0.04, 0.012, tampone], [0.12, 0.028, 0.012, 0.0195]], C.gomma, 0x24292f, { e: 0.3, lati: 12 })
  scalaDisco(o)
  if (L < 1) for (const z of [-.106,-.09,-.074,.066,.082,.098]) {
    for (const s of [-1,1]) o.scatola(.032,.0012,.0045,C.gomma,0x3a4149,s*.017,su-.0006,z,0,.21*s*Math.sign(z),0)
  }
  telaio(o,c1,c2)
  sopra(()=>{
    // L'archetto abbraccia il rinforzo del tallone e sale fino ai montanti.
    const tallone=(u,v)=>[7.12+u*1.28,Math.PI+.12+v*(Math.PI-.24)]
    const archetto=(t,a,h=0)=>S(t,a,h+.003+.005*Math.cos(a)**2)
    archetto.normale=S.normale
    telo(o,archetto,tallone,6,24,.0135,C.vernice,c2,{orlo:.004,fondo:.004})
    telo(o,archetto,tallone,6,24,.004,C.gomma,0x24292f,{chiusi:[0,0,0,0],rovescio:true})
    rinforzo(o,S,archetto)
    spoiler(o,S,c1,c2,leggero)
    const fascia=(tc,mezzaT,spessa,aCric,caviglia)=>{
      const A=superficieFascia(S,caviglia)
      const orlo=caviglia ? .62 :.44, fulcro=orlo-.06
      const piega=(u,v)=>{
        const a=-orlo+v*(Math.PI+2*orlo)
        return [tc(a)+(u*2-1)*mezzaT(a),a]
      }
      // Fissaggio interno e riscontro esterno alle due estremità della
      // fascia. Il perno della cerniera resta fermo durante l'apertura.
      for(const s of [-1,1]) {
        const a=s<0?Math.PI+fulcro:-fulcro
        const p=A(tc(a),a,spessa*.48)
        const x=s*(caviglia ? .071 :.070)
        o.tondo([s*Math.max(Math.abs(p.x),caviglia ? .053 :.0595),p.y,p.z],[x,p.y,p.z],.0065,C.metallo,FERRO,L?8:12)
        if(L<2) {
          boccola(o,Math.abs(x)-.004,p.y,p.z,s,.008,.006)
          brugola(o,x+s*.0016,p.y,p.z,.0053,.0021,0,-s*Math.PI/2)
        }
      }
      const H=A(tc(Math.PI+fulcro),Math.PI+fulcro,spessa*.48)
      H.x=Math.min(H.x,-.061)
      if(!L) {
        const dy=caviglia ? .0033 : 0
        o.tondo([H.x,H.y-dy,H.z-.008],[H.x,H.y+dy,H.z+.008],.0035,C.metallo,FERRO,8)
      }
      H.y+=su
      H.x*=lato
      const inizio=o.P.length/3
      // Le cuciture usano le distanze reali calcolate da telo. Il filo
      // corre anche sul risvolto della fascia quando si apre a libro.
      telo(o,A,piega,5,30,.0004,C.cuoio,0x1b1f24,{chiusi:[0,0,0,0],rovescio:true})
      telo(o,A,piega,8,30,u=>spessa*(.8+.2*Math.sin(Math.PI*u)),C.cuoio,c1,{orlo:.005,gonfio:.001,fondo:.0004})
      telo(o,A,(u,v)=>{
        const a=.75+v*(Math.PI-1.5)
        return [tc(a)+(u*2-1)*mezzaT(a)*.56,a]
      },6,19,spessa+.0024,C.stoffa,c2,{orlo:.004,fondo:spessa})
      telo(o,A,(u,v)=>{
        const a=-fulcro+v*(1+fulcro)
        return [tc(a)+(u*2-1)*(.13+.05*Math.max(0,Math.sin(a))),a]
      },4,15,spessa+.0032,C.plastica,0x24292f,{orlo:.002,fondo:spessa*.7})
      cinghia(o,A,telo,tc,mezzaT,spessa,aCric,c2)
      perni.push({inizio,fine:o.P.length/3,H,caviglia})
    }
    fascia(()=>6.2,a=>.24+.72*Math.max(0,Math.sin(a))**1.4,.0062,.42,true)
    fascia(a=>2.5-.25*Math.max(0,Math.sin(a)),a=>.3+.22*Math.max(0,Math.sin(a))**1.4,.0052,.4,false)
  })
}

/** I bastoni: asta che si assottiglia, impugnatura, rotella per il terreno, puntale. Origine nel pugno, il puntale guarda −y, a −1,113. */
export const BASTONI = {
  gara: { r: 0.0088, rotella: 0.026, manico: 0x24282e, curva: 0 }, pista: { r: 0.0084, rotella: 0.031, manico: 0x24282e }, carbonio: { r: 0.0064, rotella: 0.029, manico: 0x1c1f23, sottile: true },
  fresca: { r: 0.0086, rotella: 0.052, manico: 0x2b2f34, telescopio: true }, bimbo: { r: 0.0078, rotella: 0.036, manico: 0x23303c },
}
export function geometriaBastone(id, livello = 0, tinte = null, sobrio = false) { // tinte: { asta, c1, c2 } al posto di quelle dello sci
  const D = { ...(SCI[id] ?? SCI.cresta), ...tinte }, o = new Officina(livello); o.sobrio = sobrio
  modellaBastone(o, D, BASTONI[D.bastone] ?? BASTONI.pista, SCI[id] ? id : 'cresta')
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
  if (o.fino && !F.rondine) { // il para-coda di alluminio ribattuto, e in punta la placca di plastica che prende i colpi
    const z1 = F.dietro - 0.003, z0 = z1 - (tipo === 'gara' ? 0.034 : 0.026), alto = F.alza[1] < 0.03
    if (alto) piastra(z0, z1, 0.84, 0.0011, C.metallo, 0x8d959e, [[z0 + 0.012, 0.5]], 0.3)
    piastra(-F.avanti + 0.006, -F.avanti + 0.03, 0.72, 0.0012, C.plastica, c1, [[-F.avanti + 0.02, 0.36]], 0.45)
  }
  if (tipo === 'gara') { const P = 0.4 - F.avanti; piastra(P, -0.315, 0.62, 0.0021, C.metallo, 0x4a5159, [[P + 0.015, 0], [P + 0.07, 0.62], [-0.38, 0.62], [-0.33, 0]]); piastra(0.33, 0.56, 0.6, 0.0021, C.metallo, 0x4a5159, [[0.345, 0], [0.42, 0.62], [0.5, 0.62], [0.545, 0]]); piastra(P + 0.035, -0.35, 0.2, 0.0034, C.gomma, c2, []); piastra(0.36, 0.53, 0.2, 0.0034, C.gomma, c2, []) } // piastre di alluminio e smorzatore
  else if (tipo === 'pista') { piastra(-0.46, -0.32, 0.46, 0.0017, C.plastica, c1, [[-0.445, 0], [-0.335, 0]]); piastra(-0.43, -0.35, 0.17, 0.0027, C.vernice, c2, []) }
  else if (tipo === 'alpinismo') { o.scatola(0.02, 0.0026, 0.03, C.metallo, FERRO, 0, cima(K - 0.02) + 0.0008, K - 0.02, 0, 0, 0, 0.001); o.vite(0, cima(K - 0.02) + 0.0016, K - 0.026); o.vite(0, cima(K - 0.02) + 0.0016, K - 0.013) } // il gancio delle pelli
  else for (const z of [-T * 0.98, K * 0.98]) for (const s of [-1, 1]) { const x = s * largo(z) * 0.55; o.metti(new THREE.CylinderGeometry(0.0055, 0.0062, 0.0014, 14), C.metallo, FERRO, x, cima(z) + 0.0002, z); o.metti(new THREE.CylinderGeometry(0.0026, 0.0026, 0.0003, 8), C.metallo, 0x70767d, x, cima(z) + 0.001, z) } // le borchie che tengono insieme gli strati sulle spatole
}
/** Uno sci (con l'attacco) o una tavola (col cuscinetto per il piede libero e il laccio): una maglia sola, tre forme: punta, coda, e «aperto» per lo sci o «carica» per la tavola. */
export function geometriaAttrezzo(id, livello = 0, suPersona = false) {
  if (!id.startsWith('t-')) {
    const D = SCI[id] ?? SCI.cresta, F = suPersona ? formaInScala(formaSci(id)) : formaSci(id), y = F.alto * 1.055, o = new Officina(livello, true); daSci(o, F.attacco, y, F.larghi[1] / 2, D.c1, D.c2)
    for (let i=1;i<o.T.length;i+=2) if(o.T[i]<7) o.T[i]+=10
    ferramenta(o, F, F.attacco, D.c1, D.c2)
    return unite([lamina(F, { livello, fianco: D.fianco, ombre: [[-0.3, -0.12, 0.034], [0.09, 0.3, 0.032]] }), piegaCon(o.geometria(3), F)])
  }
  const D = TAVOLE[id] ?? TAVOLE['t-cresta'], F = formaTavola(id), y = taglio(F, 0.06).sp * 1.025, o = new Officina(livello, true), n = livello === 2 ? 2 : 3
  // cuscinetto antiscivolo dove poggia il piede libero salendo sugli impianti
  o.corpo([[0.03, 0.038, y - 0.001, y + 0.0022], [0.034, 0.045, y - 0.001, y + 0.0032], [0.116, 0.045, y - 0.001, y + 0.0032], [0.12, 0.038, y - 0.001, y + 0.0022]], C.gomma, 0x1b1f24, { e: 0.25, lati: 10 }); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) o.metti(new THREE.ConeGeometry(0.0065, 0.006, livello === 2 ? 4 : 6), C.gomma, D.c2, (i - (n - 1) / 2) * 0.026, y + 0.0058, 0.075 + (j - (n - 1) / 2) * 0.024, 0, 0.4, 0)
  o.filo([[0.054, y + 0.01, -0.2], [0.075, y + 0.004, -0.17], [0.082, y + 0.0028, -0.12], [0.07, y + 0.0028, -0.085], [0.05, y + 0.003, -0.1], [0.046, y + 0.009, -0.15]], 0.0022, C.laccio, D.c2, { passi: 22, chiuso: false }); o.scatola(0.008, 0.007, 0.014, C.metallo, FERRO, 0.071, y + 0.004, -0.09); ferramenta(o, F, null, D.c1, D.c2, true)
  const g = unite([lamina(F, { livello, fianco: D.fianco, tavola: true, ombre: [[-0.4, -0.15, 0.058], [0.15, 0.4, 0.058]] }), piegaCon(o.geometria(3), F)]), P = g.attributes.position, c = g.morphAttributes.position[2]
  for (let i = 0; i < P.count; i++) c.setY(i, 0.13 * Math.max(0, (P.getZ(i) - 0.2) / F.dietro) ** 1.5); return g // la coda che si carica prima di un ollie
}
