// Caschi e occhiali da sci. casco(tipo, colori, dettaglio) e occhiali(tipo, colori, dettaglio, { casco, dove }) danno un gruppo pronto
// da appendere alla testa: origine al centro della testa, il viso guarda −z, misure in metri. dettaglio: 0 da vicino, 1 a media distanza, 2 da lontano.
// Il guscio ha uno spessore vero e le prese d'aria sono buchi: sotto si vede l'imbottitura. Vernici, disegni, graffi e adesivi stanno su una tela
// per casco; gomma, stoffa, spugna e fibbie sono le sostanze di sostanze.js. Così un casco costa due chiamate di disegno, gli occhiali altre due.
// ── Per gli altri file (firme stabili) ──
//   abbina(n, { bimbo })                                     → { casco, occhiali } che stanno bene insieme, sempre gli stessi per lo stesso n
//   vestiTesta(abbina(n), { larga, dettaglio, davanti })     → gruppo già a misura: larga = larghezza della testa (adulto 0.15–0.16), davanti = 1 se il viso guarda +z
//   testaLeggera(abbina(n), { larga, lod }) in src/folla.js  → una geometria sola per chi è lontano (circa 290 o 56 triangoli), col materiale materialeGente
import * as THREE from 'three'
import { seMosso } from './luce.js'
import { Banco, caso } from './banco.js'
import { sostanza, treTinte } from './sostanze.js'
import { fiamma } from './marche.js'
import { pelleTesta } from './pelle.js'
import { asole, cursore, fermo, guarnizione, lucidaLente, risvolto, padiglione, imbottitura, molletta, deflettori, ventilazione, cerniera, bordoVisiera } from './caschi-inserti.js'

/** I numeri della qualità. tela: lato lungo del disegno del guscio per i tre dettagli; giri e fette: quante facce ha il guscio. */
export const QUALITA_CASCHI = { tela: [2048, 1024, 512], giri: [96, 48, 28], fette: [30, 16, 10], lente: [36, 18, 10], ricordi: 24 }

const PI = Math.PI, PI2 = PI * 2, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const lim = (x, a, b) => Math.min(b, Math.max(a, x)), sfuma = (a, b, x) => { const t = lim((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const monte = (x, c, l) => Math.exp(-(((x - c) / l) ** 2)), potenza = (x, e) => Math.sign(x) * Math.abs(x) ** e

// ───────── La testa vera: quanto sporge (mm) a ogni quota e direzione, misurata sui modelli del giocatore e del maestro (il più largo dei due)
const T_AZ = [0, 10, 20, 30, 45, 60, 75, 90, 110, 130, 150, 180].map((g) => g * PI / 180), T_Y = [0.1, 0.08, 0.06, 0.04, 0.02, 0, -0.01, -0.02, -0.03, -0.04, -0.05, -0.06, -0.07, -0.08, -0.1, -0.12]
const T_R = [[20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20], [88, 86, 82, 75, 62, 58, 56, 69, 73, 78, 87, 89], [93, 94, 93, 91, 85, 77, 75, 84, 89, 99, 103, 107], [99, 100, 100, 97, 91, 86, 86, 93, 102, 107, 116, 118],
  [108, 109, 107, 104, 96, 90, 89, 97, 104, 113, 120, 123], [113, 113, 113, 110, 96, 90, 89, 96, 105, 114, 121, 125], [115, 115, 117, 110, 97, 90, 88, 95, 105, 114, 121, 125], [115, 114, 114, 110, 97, 89, 86, 95, 104, 114, 120, 124],
  [114, 104, 105, 107, 97, 89, 84, 95, 102, 113, 120, 124], [119, 103, 106, 106, 98, 89, 83, 99, 102, 111, 119, 123], [126, 108, 108, 108, 99, 89, 84, 99, 104, 108, 116, 119], [135, 109, 111, 109, 100, 89, 84, 94, 104, 104, 112, 115],
  [139, 109, 111, 110, 99, 89, 84, 92, 99, 100, 108, 111], [138, 114, 109, 109, 97, 88, 82, 90, 96, 94, 102, 106], [120, 115, 108, 103, 93, 85, 78, 86, 87, 85, 94, 97], [120, 114, 107, 99, 88, 78, 68, 70, 72, 75, 83, 86]]
/** Quanto sporge la testa, in metri, alla quota y verso l'angolo az (0 davanti). */
export function testa(az, y) {
  az = Math.abs(Math.atan2(Math.sin(az), Math.cos(az))); let i = 0, j = 0; while (i < T_AZ.length - 2 && az > T_AZ[i + 1]) i++; while (j < T_Y.length - 2 && y < T_Y[j + 1]) j++
  const p = lim((az - T_AZ[i]) / (T_AZ[i + 1] - T_AZ[i]), 0, 1), q = lim((y - T_Y[j]) / (T_Y[j + 1] - T_Y[j]), 0, 1), r = (n) => T_R[n][i] + (T_R[n][i + 1] - T_R[n][i]) * p
  return (r(j) + (r(j + 1) - r(j)) * q) / 1000
}

// ───────── Le forme dei gusci
/** r: mezzi assi; fronte, orecchio, nuca: a che quota finisce il guscio; cima: quanto è piatto in alto; onda(a, s): nervature, in metri;
 *  prese: [a, s, mezza lunghezza, mezza larghezza, giro, cuneo] (gradi e radianti dalla cima), specchiate; morbide: orecchie di stoffa. */
export const CASCHI = {
  // tutta montagna: prese lunghe, due nervature, un frontino corto
  monte: { r: [0.116, 0.122, 0.139], fronte: 0.0135, orecchio: -0.026, nuca: -0.056, cima: 0.88, frontino: 0.012, morbide: true, rotella: true, sigla: 'CRESTA', finitura: 'opaca', grafica: 'cresta',
    onda: (a, s) => 0.0032 * monte(Math.sin(a) * Math.sin(s), 0, 0.2) * sfuma(1.5, 1.2, s) + 0.0022 * monte(Math.abs(Math.sin(a) * Math.sin(s)), 0.62, 0.1) * sfuma(1.45, 1.1, s) - 0.002 * sfuma(1.32, 1.36, s),
    prese: [[21, 0.82, 0.026, 0.0074, 0.12, 0.35], [47, 0.86, 0.026, 0.0072, 0.34, 0.35], [84, 0.6, 0.023, 0.0066, 0.85, 0.2], [128, 0.8, 0.028, 0.0076, -0.4, -0.3], [157, 0.82, 0.027, 0.0074, -0.12, -0.3]] },
  // da gara: guscio intero anche sulle orecchie, liscio, col paramento
  gara: { r: [0.117, 0.123, 0.142], fronte: 0.0145, orecchio: -0.1, nuca: -0.07, cima: 0.93, sigla: 'SALETTA GS', finitura: 'lucida', grafica: 'lampo', mentoniera: true, scende: 1.1,
    onda: (a, s) => 0.003 * monte(Math.abs(a), PI, 0.5) * monte(s, 1.45, 0.3) + 0.0025 * monte(Math.abs(a), 1.65, 0.38) * monte(s, 1.98, 0.28), prese: [[14, 1.02, 0.011, 0.0034, 0, 0], [98, 2.02, 0.0045, 0.0045, 0, 0], [84, 2.02, 0.0045, 0.0045, 0, 0], [91, 1.9, 0.0045, 0.0045, 0, 0], [91, 2.14, 0.0045, 0.0045, 0, 0]] },
  // jet: guscio duro fin sotto le orecchie, aderente, col paramento scuro lungo tutto il bordo e una riga in mezzo (il casco delle feste)
  jet: { r: [0.1165, 0.1235, 0.1405], fronte: 0.0145, orecchio: -0.092, nuca: -0.062, cima: 0.88, scende: 1.1, intero: true, sigla: 'STUBE', finitura: 'lucida', grafica: 'paramento', bordino: 0.0032,
    onda: (a, s) => 0.0022 * sfuma(1.36, 1.4, s) * sfuma(0.7, 1.1, Math.abs(a)) + 0.0028 * monte(Math.abs(a), 1.62, 0.36) * monte(s, 1.96, 0.3), prese: [[27, 0.74, 0.02, 0.0052, 0.3, 0.35], [60, 0.8, 0.02, 0.0052, 0.62, 0.3], [138, 0.8, 0.02, 0.0052, -0.4, -0.3]] },
  // da parco: tondo e corto, tutto uguale, buchi piccoli in fila
  parco: { r: [0.119, 0.122, 0.139], fronte: 0.015, orecchio: -0.018, nuca: -0.044, cima: 1, morbide: true, sigla: 'LARICE', finitura: 'opaca', grafica: 'schizzi', bordino: 0.0026,
    onda: () => 0, prese: [[38, 0.98, 0.0115, 0.0052, 1.57, 0], [90, 0.92, 0.0115, 0.0052, 1.57, 0], [142, 0.98, 0.0115, 0.0052, 1.57, 0], [64, 0.42, 0.01, 0.0048, 0.9, 0], [120, 0.42, 0.01, 0.0048, -0.9, 0]] },
  // da fuoripista: nuca lunga, spigoli, visierina regolabile avvitata
  bosco: { r: [0.117, 0.125, 0.144], fronte: 0.0165, orecchio: -0.03, nuca: -0.076, cima: 0.84, visierina: 0.034, morbide: true, rotella: true, sigla: 'BORA', finitura: 'opaca', grafica: 'curve',
    onda: (a, s) => { const x = Math.abs(Math.sin(a) * Math.sin(s)); return 0.0052 * sfuma(0.46, 0.38, x) * sfuma(1.42, 1.2, s) + 0.0042 * monte(x, 0.78, 0.09) * sfuma(1.5, 1.15, s) - 0.0032 * sfuma(1.38, 1.44, s) * sfuma(2.4, 1.6, Math.abs(a)) },
    prese: [[15, 0.84, 0.02, 0.0075, 0.15, 0.5], [45, 0.78, 0.031, 0.0082, 0.42, 0.4], [78, 0.98, 0.02, 0.0062, 1.0, 0.2], [122, 0.8, 0.03, 0.0082, -0.5, -0.4], [159, 0.9, 0.025, 0.0076, -0.12, -0.4], [165, 0.4, 0.018, 0.006, -0.1, -0.2]] },
  // con la visiera: la lente grande fa parte del casco e gira su due perni
  visiera: { r: [0.119, 0.123, 0.141], fronte: 0.034, orecchio: -0.028, nuca: -0.054, cima: 0.9, morbide: true, rotella: true, visiera: true, sigla: 'BELVEDERE', finitura: 'lucida', grafica: 'fascia',
    onda: (a, s) => 0.002 * sfuma(0.5, 0.44, Math.abs(Math.sin(a) * Math.sin(s))) * sfuma(1.4, 1.1, s), prese: [[40, 0.72, 0.017, 0.0045, 0.25, 0.3], [140, 0.8, 0.02, 0.005, -0.25, -0.3]] },
  // di cuoio, come nelle foto dei bisnonni: salsicciotti imbottiti, cuciture e paraorecchie allacciati
  cuoio: { r: [0.112, 0.118, 0.135], fronte: 0.012, orecchio: -0.03, nuca: -0.05, cima: 0.95, morbide: true, cuoio: true, sigla: '', finitura: 'cuoio', grafica: 'nessuna', bordino: 0.0034,
    onda: (a, s) => { const x = Math.sin(a) * Math.sin(s); return Math.abs(x) < 0.84 ? 0.0085 * Math.abs(Math.cos(x / 0.24 * PI * 0.5 * 0.857)) ** 0.6 * sfuma(1.45, 1.3, s) : 0 }, prese: [] },
  // da bambino: tondo, colori accesi, due orecchie da orso
  bimbo: { r: [0.119, 0.125, 0.139], fronte: 0.0145, orecchio: -0.022, nuca: -0.048, cima: 1, morbide: true, orso: true, rotella: true, sigla: 'ORSETTO', finitura: 'lucida', grafica: 'bolli',
    onda: () => 0, prese: [[30, 0.95, 0.011, 0.005, 0.2, 0], [150, 0.95, 0.011, 0.005, -0.2, 0]] },
  // del soccorso: chiaro, fasce che rimandano la luce, fermi per la lampada
  soccorso: { r: [0.118, 0.123, 0.141], fronte: 0.0145, orecchio: -0.028, nuca: -0.062, cima: 0.9, morbide: true, rotella: true, fasce: true, lampada: true, frontino: 0.008, sigla: 'SOCCORSO', finitura: 'lucida', grafica: 'nessuna',
    onda: (a, s) => 0.003 * sfuma(0.36, 0.28, Math.abs(Math.sin(a) * Math.sin(s))) * sfuma(1.42, 1.2, s), prese: [[28, 0.8, 0.015, 0.0045, 0.2, 0.2], [66, 0.8, 0.018, 0.005, 0.5, 0.2], [114, 0.8, 0.018, 0.005, -0.5, -0.2], [152, 0.8, 0.018, 0.005, -0.2, -0.2]] },
}
const S_MAX = PI / 2 + 0.92 // fin dove arriva la tela del disegno: da qui (radianti dalla cima) il guscio più lungo è già finito

const forme = new Map()
/** Le superfici di un casco: punto(a, s, e) con a = 0 davanti, s = radianti dalla cima (oltre un quarto di giro scende dritto), e = metri in fuori. */
export function forma(tipo = 'monte') {
  let F = forme.get(tipo); if (F) return F
  const T = CASCHI[tipo] ?? CASCHI.monte, [RX, RY, RZ] = T.r
  const bordo = (a) => { const q = Math.abs(a); return T.fronte + (T.orecchio - T.fronte) * sfuma(T.scende ?? 0.94, 1.36, q) + (T.nuca - T.orecchio) * sfuma(2.0, 2.75, q) }
  const verso = (y) => (y >= 0 ? Math.acos(Math.min(1, (y / RY) ** (1 / T.cima))) : PI / 2 - y / RY) // da quota a radianti
  const punto = (a, s, e = 0) => {
    const giu = Math.max(0, s - PI / 2), y = giu ? -giu * RY : RY * Math.cos(s) ** T.cima, w = giu ? 1 - 0.115 * giu - 0.13 * giu * giu : Math.sin(s)
    const nuca = 1 + 0.03 * Math.max(0, -Math.cos(a)) * w - 0.05 * giu * Math.max(0, -Math.cos(a)), d = e + T.onda(a, Math.min(s, 2.2)), n = Math.min(1, w)
    return [(RX * w + d * n) * Math.sin(a), y + d * Math.max(0, Math.cos(Math.min(s, PI / 2))), -(RZ * w * nuca + d * n) * Math.cos(a)]
  }
  const fondo = (a) => verso(bordo(a))
  /** Il punto a una certa quota: dove poggia l'elastico degli occhiali. */
  const quota = (a, y, e = 0) => punto(a, verso(y), e)
  // un giro piccolo attorno a un punto del guscio: metri sul piano tangente → (a, s)
  const vicino = (a0, s0, x, y) => { const c = [Math.sin(s0) * Math.sin(a0), Math.cos(s0), -Math.sin(s0) * Math.cos(a0)], e1 = [Math.cos(s0) * Math.sin(a0), -Math.sin(s0), -Math.cos(s0) * Math.cos(a0)], e2 = [Math.cos(a0), 0, Math.sin(a0)], d = c.map((q, i) => q + (x * e1[i] + y * e2[i]) / 0.128), L = Math.hypot(...d); return [Math.atan2(d[0], -d[2]), Math.acos(d[1] / L)] }
  const prese = []
  for (const l of [1, -1]) for (const [g, s, lungo, largo, giro, cuneo] of T.prese) prese.push((k, f = 1) => { // contorno: k 0–1 attorno, f = quanto più grande
    const t = k * PI2, x = lungo * potenza(Math.cos(t), 0.82), y = largo * potenza(Math.sin(t), 0.82) * (1 + cuneo * x / lungo), m = f * largo - largo, X = x + m * Math.cos(t), Y = (y + m * Math.sin(t)) * l, c = Math.cos(giro * l), q = Math.sin(giro * l)
    return vicino(l * g * PI / 180, s, X * c - Y * q, X * q + Y * c)
  })
  F = { T, tipo, bordo, verso, punto, fondo, quota, prese, vicino }; forme.set(tipo, F); return F
}

// ───────── La tela del guscio: vernice, disegni, nome, graffi, adesivi e i buchi delle prese
const ADESIVI = [['NEVE VIVA', '#14202b', '#ffd23b'], ['TRE CORNI', '#e8432e', '#ffffff'], ['malga 2100', '#f4efe2', '#2f5d3a'], ['ORSO', '#1f6f8b', '#ffffff'], ['+20 cm', '#ffffff', '#d62828'], ['STUBE', '#5b3a21', '#f5d9a8']]
const tele = new Map()
const mescola = (a, b, k) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()
function tela(F, C, dettaglio) {
  const chiave = `${F.tipo}|${JSON.stringify(C)}|${dettaglio}`; let t = tele.get(chiave); if (t) { tele.delete(chiave); tele.set(chiave, t); return t }
  const W = QUALITA_CASCHI.tela[dettaglio], H = W / 2, K = W / 2048, k = document.createElement('canvas'); k.width = W; k.height = H; const x = k.getContext('2d')
  const X = (a) => (0.5 - a / PI2) * W, Y = (s) => s / S_MAX * H, seme = (C.seme ?? 1) * 7.3, T = F.T
  const strada = (p) => { x.beginPath(); p.forEach(([a, s], i) => x[i ? 'lineTo' : 'moveTo'](X(a), Y(s))) }
  const piena = (p, c) => { x.fillStyle = c; strada(p); x.closePath(); x.fill() }
  const linea = (p, w, c) => { x.strokeStyle = c; x.lineWidth = w * K; strada(p); x.stroke() }
  /** Scrive sul guscio senza che la curva lo storca: (a, s) il centro, `alto` in metri. */
  const scritta = (testo, a, s, alto, c, { giro = 0, corpo = 'italic 800', contorno = null } = {}) => { x.save(); x.translate(X(a), Y(s)); x.scale(1 / Math.max(0.3, Math.sin(Math.min(s, PI / 2))) * W / (PI2 * 0.128), H / (S_MAX * 0.124)); x.rotate(giro); x.scale(1 / 1000, 1 / 1000); x.font = `${corpo} ${alto * 1000 * 1.35}px "Barlow Condensed", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; if (contorno) { x.strokeStyle = contorno; x.lineWidth = alto * 260; x.lineJoin = 'round'; x.strokeText(testo, 0, 0) } x.fillStyle = c; x.fillText(testo, 0, 0); x.restore() }
  const giri = (f, n = 72) => Array.from({ length: n + 1 }, (_, i) => { const a = -PI + i / n * PI2; return [a, f(a)] })
  x.fillStyle = C.base; x.fillRect(0, 0, W, H)
  const scuro = mescola(C.base, '#05070a', 0.62)
  if (C.finitura === 'carbonio') { // sarchiatura a due a due, come la fibra vera
    const q = Math.max(3, 9 * K); for (let j = 0; j * q < H; j++) for (let i = 0; i * q < W; i++) { const su = (i + j) % 4 < 2, g = su ? 30 + 12 * ((i + j) % 2) : 13 + 5 * (i % 2); x.fillStyle = `rgb(${g},${g + 1},${g + 3})`; x.fillRect(i * q, j * q, q + 0.5, q + 0.5) }
  }
  if (C.finitura === 'cuoio') { for (let i = 0; i < 5200; i++) { const q = caso(i, seme); x.fillStyle = q < 0.55 ? 'rgba(40,18,6,.10)' : 'rgba(255,214,160,.075)'; x.beginPath(); x.ellipse(caso(i, 2) * W, caso(i, 3) * H, (2 + 9 * q) * K, (1 + 5 * caso(i, 4)) * K, caso(i, 5) * 3, 0, 7); x.fill() } for (let i = 0; i < 26; i++) { const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, i % 3 ? 'rgba(30,12,4,.16)' : 'rgba(230,170,110,.2)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.save(); x.translate(caso(i, 8) * W, caso(i, 9) * H); x.scale((60 + 160 * caso(i, 10)) * K, (40 + 90 * caso(i, 11)) * K); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore() } }
  // i disegni: tutti nostri
  const g = C.grafica, R = C.riga, D = C.terzo ?? mescola(C.base, R, 0.5)
  if (g === 'cresta') { // le cime tutt'attorno, più piccole dietro
    const cime = (sotto, alto, n, f) => { const p = [[-PI, S_MAX]]; for (let i = 0; i <= n * 2; i++) p.push([-PI + i / (n * 2) * PI2, sotto - (i % 2 ? alto * (0.45 + 0.55 * caso(i % (n * 2), f)) : alto * 0.14 * caso(i % (n * 2), f + 1))]); p.push([PI, S_MAX]); return p }
    piena(cime(1.3, 0.42, 11, seme), D); piena(cime(1.44, 0.4, 14, seme + 3), R); piena(cime(1.62, 0.3, 17, seme + 5), scuro)
  } else if (g === 'curve') { x.save(); for (const [a, s, da] of [[-0.9, 0.8, 0.05], [2.2, 1.2, 0.08], [0.9, 1.5, 0.03]]) for (let i = 0; i < 13; i++) { const r = da + i * 0.052; linea(Array.from({ length: 61 }, (_, j) => { const t = j / 60 * PI2, q = r * (1 + 0.16 * Math.sin(t * 3 + a * 5 + i * 0.35) + 0.07 * Math.sin(t * 5 - i * 0.5)); return [a + Math.cos(t) * q * 1.5, s + Math.sin(t) * q] }), i % 4 ? 2.4 : 5, i % 4 ? D : R) } x.restore() } else if (g === 'lampo') { // strisce che partono dalla fronte e si aprono dietro
    for (const l of [-1, 1]) { const f = (s0, s1, w0, w1) => [...Array.from({ length: 25 }, (_, i) => { const t = i / 24; return [l * (0.12 + t * 2.95), s0 + (s1 - s0) * t ** 0.8 - w0 * (1 - t) - w1 * t] }), ...Array.from({ length: 25 }, (_, i) => { const t = 1 - i / 24; return [l * (0.12 + t * 2.95), s0 + (s1 - s0) * t ** 0.8 + w0 * (1 - t) + w1 * t] })]
      piena(f(1.18, 1.02, 0.012, 0.2), R); piena(f(1.24, 1.36, 0.008, 0.07), D); piena(f(1.27, 1.62, 0.006, 0.09), scuro) }
  } else if (g === 'fascia') { for (const [w, c] of [[0.42, D], [0.3, R]]) { const p = []; for (let i = 0; i <= 40; i++) p.push(F.vicino(0, PI / 2, 0, w * 0.1)); for (const l of [0, PI]) { const q = [[l, 0]]; for (let i = 0; i <= 30; i++) { const s = 0.05 + i / 30 * (S_MAX - 0.05); q.push([l + Math.min(1.5, Math.asin(Math.min(1, w * 0.5 / Math.max(0.05, Math.sin(Math.min(s, PI / 2)))))), s]) } for (let i = 30; i >= 0; i--) { const s = 0.05 + i / 30 * (S_MAX - 0.05); q.push([l - Math.min(1.5, Math.asin(Math.min(1, w * 0.5 / Math.max(0.05, Math.sin(Math.min(s, PI / 2)))))), s]) } piena(q, c); if (l) piena(q.map(([a, s]) => [a - PI2, s]), c) } x.fillStyle = c; x.fillRect(0, 0, W, Y(0.12)) }
  } else if (g === 'bolli') { for (let i = 0; i < 46; i++) { const s = Math.acos(1 - 1.25 * (i + 0.5) / 46), a = (i * 2.39996) % PI2 - PI, r = 0.05 + 0.055 * caso(i, seme); for (const o of [0, PI2, -PI2]) piena(Array.from({ length: 22 }, (_, j) => { const t = j / 22 * PI2; return [a + o + Math.cos(t) * r / Math.max(0.2, Math.sin(s)), s + Math.sin(t) * r] }), i % 3 === 0 ? D : R) }
  } else if (g === 'schizzi') { for (let i = 0; i < 420; i++) { const q = caso(i, seme), a = (caso(i, 21) - 0.5) * PI2, s = 0.15 + caso(i, 22) * 2.1, r = q > 0.96 ? 0.075 : 0.004 + 0.022 * q ** 4; piena(Array.from({ length: 14 }, (_, j) => { const t = j / 14 * PI2, w = r * (1 + 0.35 * caso(i, j + 40)); return [a + Math.cos(t) * w / Math.max(0.25, Math.sin(s)), s + Math.sin(t) * w] }), i % 5 < 3 ? R : D); if (q > 0.96) linea([[a, s], [a + 0.02, s + 0.16 + 0.12 * caso(i, 9)]], 7, i % 5 < 3 ? R : D) }
  } else if (g === 'schegge') { for (let i = 0; i < 90; i++) { const a = (caso(i, seme) - 0.5) * PI2, s = 0.2 + 2 * caso(i, 31), r = 0.09 + 0.2 * caso(i, 32), p = [0, 1, 2].map((j) => { const t = (j + caso(i, 33 + j) * 0.8) * 2.09; return [a + Math.cos(t) * r / Math.max(0.3, Math.sin(s)), s + Math.sin(t) * r * 0.7] }); piena(p, [R, D, scuro, mescola(C.base, '#ffffff', 0.25)][i % 4]) } }
  if (g === 'paramento') { // la riga che corre dalla fronte alla nuca, e il bordo scuro sotto un filo
    for (const [w, c] of [[0.2, D], [0.13, R]]) for (const l of [0, PI, -PI]) { const q = []; for (const v of [1, -1]) for (let i = 0; i <= 30; i++) { const s = 0.03 + (v > 0 ? i : 30 - i) / 30 * 1.5; q.push([l + v * Math.min(1.5, Math.asin(Math.min(1, w * 0.5 / Math.max(0.03, Math.sin(Math.min(s, PI / 2)))))), s]) } piena(q, c) }
    const y = (a) => F.fondo(a) - 0.17 - 0.1 * sfuma(0.9, 1.5, Math.abs(a)); piena([...giri(y, 144), [PI, S_MAX], [-PI, S_MAX]], scuro); linea(giri(y, 144), 9, R) }
  if (T.fasce) { for (const [a, b] of [[1.2, 1.29], [1.31, 1.35]]) piena([...giri(() => a), ...giri(() => b).reverse()], a < 1.3 ? '#d6dbe0' : R); for (let i = 0; i < 190; i++) { x.fillStyle = 'rgba(90,100,112,.35)'; x.fillRect(i / 190 * W, Y(1.2), 1.2 * K, Y(1.29) - Y(1.2)) } }
  // la parte bassa: un'altra tinta dietro un filo, come nei gusci a due pezzi
  if (!T.cuoio && !T.mentoniera && !T.intero && C.grafica !== 'cresta') { const y = T.fasce ? 1.5 : 1.42; x.globalAlpha = 0.9; piena([...giri((a) => y + 0.05 * Math.cos(a * 2)), [PI, S_MAX], [-PI, S_MAX]], C.finitura === 'carbonio' ? '#0b0c0e' : scuro); x.globalAlpha = 1; linea(giri((a) => y + 0.05 * Math.cos(a * 2)), 3, R) }
  if (T.cuoio) { x.setLineDash([9 * K, 5 * K]); for (const f of [0.24, 0.72]) for (const l of [-1, 1]) for (const d of [PI, 0]) linea(Array.from({ length: 30 }, (_, i) => { const s = Math.max(Math.asin(f) + 0.001, 0.25 + i / 29 * 1.05), a = Math.asin(Math.min(1, f / Math.sin(Math.min(s, PI / 2)))); return [d ? l * (PI - a) : l * a, s] }), 2.6, 'rgba(236,205,150,.85)'); linea(giri(() => 1.36), 3, 'rgba(236,205,150,.9)'); linea(giri(() => 1.4), 3, 'rgba(236,205,150,.9)'); x.setLineDash([]) }
  // il nome sui fianchi e dietro
  const chiaro = (c) => { const q = new THREE.Color(c); return q.r * 0.3 + q.g * 0.6 + q.b * 0.1 > 0.18 }, sopra = C.grafica === 'cresta' || C.finitura === 'carbonio' ? '#f4f6f8' : chiaro(C.base) ? '#12161b' : '#f4f6f8'
  const sigla = C.sigla ?? T.sigla // chi ha una divisa ci scrive il suo nome, e davanti la fiamma
  if (C.fiamma) { x.save(); x.translate(X(0), Y(1.13)); x.scale(1 / Math.sin(1.13) * W / (PI2 * 0.128) / 1000, H / (S_MAX * 0.124) / 1000); fiamma(x, 0, 0, 27, '#f3f5f7', '#b8121c'); x.restore() }
  if (sigla) { const s = C.grafica === 'cresta' ? 1.24 : T.mentoniera ? 1.2 : T.fasce ? 1.05 : 1.27, h = C.siglaAlta ?? (T.fasce ? 0.016 : 0.0135); for (const a of [-1.62, 1.62]) scritta(sigla, a, s, h, sopra, { contorno: T.mentoniera || C.grafica === 'cresta' ? scuro : null }); scritta(sigla, PI - 0.0001, T.fasce ? 1.05 : 1.16, h * 0.7, sopra); scritta(sigla, -PI + 0.0001, T.fasce ? 1.05 : 1.16, h * 0.7, sopra) }
  // adesivi di chi ne ha viste tante
  for (let i = 0; i < (C.adesivi ?? 0); i++) { const [t, f, c] = ADESIVI[Math.floor(caso(i, seme) * 6 + i) % 6], a = [2.3, -2.3, 0.98, -0.98][i % 4], s = [1.22, 1.22, 1.2, 1.2][i % 4]; x.save(); x.translate(X(a), Y(s)); x.scale(1 / Math.sin(s) * W / (PI2 * 0.128) / 1000, H / (S_MAX * 0.124) / 1000); x.rotate((caso(i, 6) - 0.5) * 0.7); x.font = '800 13px "Barlow Condensed", sans-serif'; const w = x.measureText(t).width + 10; x.fillStyle = '#fff'; x.beginPath(); x.roundRect(-w / 2 - 1.4, -10.4, w + 2.8, 20.8, 4); x.fill(); x.fillStyle = f; x.beginPath(); x.roundRect(-w / 2, -9, w, 18, 3); x.fill(); x.fillStyle = c; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, 0, 0.8); x.restore() }
  // graffi sottili e colpi, soprattutto in alto e dietro
  const usura = C.usura ?? 0.4; for (let i = 0; i < 90 * usura; i++) { const a = (caso(i, seme + 1) - 0.5) * PI2, s = 0.3 + 1.1 * caso(i, 51), l = 0.02 + 0.13 * caso(i, 52) ** 3, r = caso(i, 53) * PI; linea([[a, s], [a + Math.cos(r) * l, s + Math.sin(r) * l * 0.5]], 0.8 + 1.1 * caso(i, 54), i % 3 ? 'rgba(255,255,255,.17)' : 'rgba(0,0,0,.2)') }
  // i buchi, e un'ombra attorno
  for (const p of F.prese) { const c = (f) => { let prima = null; return Array.from({ length: 40 }, (_, i) => { let [a, s] = p(i / 40, f); if (prima !== null) { while (a - prima > PI) a -= PI2; while (a - prima < -PI) a += PI2 } prima = a; return [a, s] }) }; for (const o of [0, PI2, -PI2]) { const v = (q) => q.map(([a, s]) => [a + o, s]); x.globalAlpha = 0.35; piena(v(c(1.5)), '#000'); x.globalAlpha = 1; x.globalCompositeOperation = 'destination-out'; piena(v(c(0.98)), '#000'); x.globalCompositeOperation = 'source-over' } }
  t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = THREE.RepeatWrapping; tele.set(chiave, t)
  while (tele.size > QUALITA_CASCHI.ricordi) { const [vecchia, q] = tele.entries().next().value; q.dispose(); tele.delete(vecchia) } // se serve ancora, la scheda grafica la ricarica da sola
  return t
}

// ───────── Materiali
const FINITURE = { lucida: { roughness: 0.42, clearcoat: 1, clearcoatRoughness: 0.05, metalness: 0 }, opaca: { roughness: 0.58, clearcoat: 0.18, clearcoatRoughness: 0.5, metalness: 0 }, carbonio: { roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.03, metalness: 0.25 }, scaglie: { roughness: 0.36, clearcoat: 1, clearcoatRoughness: 0.05, metalness: 0.45 }, metallo: { roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.03, metalness: 0.9 }, cuoio: { roughness: 0.62, clearcoat: 0.12, clearcoatRoughness: 0.55, metalness: 0 } }
/** Neve e brina su caschi e lenti: 0 pulito, 1 appena usciti da una nevicata. Un numero solo per tutti. */
export const BRINA = { value: 0.12 }
export const RUMORE = 'float hc(vec3 p){ p=fract(p*.3183+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }\nfloat rc(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(hc(i),hc(i+vec3(1,0,0)),f.x),mix(hc(i+vec3(0,1,0)),hc(i+vec3(1,1,0)),f.x),f.y),mix(mix(hc(i+vec3(0,0,1)),hc(i+vec3(1,0,1)),f.x),mix(hc(i+vec3(0,1,1)),hc(i+vec3(1,1,1)),f.x),f.y),f.z); }\n'
function vernice(F, C, dettaglio) {
  const f = FINITURE[C.finitura] ?? FINITURE.lucida, m = new THREE.MeshPhysicalMaterial({ map: tela(F, C, dettaglio), alphaTest: 0.5, side: THREE.DoubleSide, shadowSide: THREE.BackSide, envMapIntensity: 1.5, ...f, clearcoat: dettaglio > 1 ? 0 : f.clearcoat }), scaglie = C.finitura === 'scaglie', buccia = C.finitura === 'cuoio' ? 1 : C.finitura === 'opaca' ? 0.16 : 0
  if (dettaglio < 2) m.onBeforeCompile = (s) => {
    s.uniforms.uBrina = BRINA
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ=position;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vQ; uniform float uBrina; ${RUMORE}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float bri=0.; { float n=rc(vQ*95.)*.55+rc(vQ*260.)*.45, su=vQ.y/.13; bri=smoothstep(1.02,1.3,uBrina*1.1+n*.75+su*.42-.12); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.88,.92,.97),bri); }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.9,bri);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        ${scaglie ? '{ vec3 q=floor(vQ*1900.); vec3 c=vec3(hc(q),hc(q+7.1),hc(q+13.7))-.5; float vicino=1.-smoothstep(.2,1.4,length(fwidth(vQ*1900.))*.5); normal=normalize(normal+c*.75*vicino); }' : ''}
        ${buccia ? `{ float e=.0009, v=1.-smoothstep(.25,1.2,length(fwidth(vQ))*1400.); vec3 p=vQ*${C.finitura === 'cuoio' ? '620.' : '1500.'}; vec3 gr=vec3(rc(p+vec3(.6,0,0))-rc(p-vec3(.6,0,0)),rc(p+vec3(0,.6,0))-rc(p-vec3(0,.6,0)),rc(p+vec3(0,0,.6))-rc(p-vec3(0,0,.6))); normal=normalize(normal-(viewMatrix*vec4(gr,0.)).xyz*${(buccia * 0.42).toFixed(3)}*v); }` : ''}`)
  }
  m.customProgramCacheKey = () => `casco${dettaglio < 2}${scaglie}${buccia}${C.finitura === 'cuoio'}${seMosso(m)}`; return m
}

/** Quello che sta attorno a chi scia, per i riflessi netti: cielo, cime, neve. Vuole RUMORE. */
export const FUORI = `vec3 fuori(vec3 r){ // quello che c'è attorno a chi scia: cielo, cime innevate con la roccia, neve
        float g=atan(r.x,r.z), cima=.17+.07*sin(g*2.+1.)+.055*abs(sin(g*4.5+.4))+.03*abs(sin(g*11.))+.008*sin(g*37.), e=r.y/max(.001,length(r.xz));
        vec3 cielo=mix(vec3(.62,.78,1.),vec3(.10,.24,.62),smoothstep(0.,.9,r.y)), neve=mix(vec3(.80,.87,1.),vec3(1.05,1.02,.96),.5+.5*sin(g*5.+e*9.));
        float roccia=smoothstep(.5,.72,rc(vec3(g*9.+e*6.,e*16.,1.)))*smoothstep(.02,.12,e);
        vec3 m=mix(neve,vec3(.16,.18,.23),roccia*.6); return mix(m,cielo,smoothstep(-.006,.006,e-cima)); }`
export const SOLE = new THREE.Vector3(-0.56, 0.47, 0.68).normalize()
/** La lente: dietro si vede l'occhio quanto basta; davanti riflette cielo, cime e neve, e la specchiatura cambia colore con l'angolo. */
export function lente({ colori = ['#ff7a18', '#ffd23b', '#38c172'], velo = 0.92, specchio = 1, fondo = '#1a1210', brina = BRINA } = {}) {
  const m = new THREE.MeshBasicMaterial({ transparent: true, side: THREE.DoubleSide }), c = (h) => ({ value: new THREE.Color(h) })
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uBrina: brina, uA: c(colori[0]), uB: c(colori[1] ?? colori[0]), uC: c(colori[2] ?? colori[1] ?? colori[0]), uFondo: c(fondo), uVelo: { value: velo }, uSpec: { value: specchio }, uSoleL: { value: SOLE } })
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 orlo; varying vec3 vO, vNl, vPl, vLoc;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=orlo; vLoc=position; mat4 mL=modelMatrix; vec3 nL=normal;\n#ifdef USE_INSTANCING\nmL=modelMatrix*instanceMatrix;\n#endif\nvNl=mat3(mL)*nL; vPl=(mL*vec4(position,1.)).xyz;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vO, vNl, vPl, vLoc; uniform vec3 uA,uB,uC,uFondo,uSoleL; uniform float uVelo,uSpec,uBrina; ${RUMORE}
      ${FUORI}`)
      .replace('#include <opaque_fragment>', `
      vec3 N=normalize(vNl), V=normalize(cameraPosition-vPl); if(dot(N,V)<0.) N=-N; // non gl_FrontFacing: three disegna le lenti in due passate e nella prima è rovescio
      { vec3 p=vLoc*420., i=floor(p); float h=hc(i); if(h>.985-.03*uBrina){ vec3 d=fract(p)-.5; float q=dot(d,d); if(q<.16) N=normalize(N+d*1.6*smoothstep(.16,.02,q)); } } // gocce
      float cos_=clamp(dot(N,V),0.,1.), fr=pow(1.-cos_,3.); vec3 R=reflect(-V,N); vec3 r=fuori(R);
      float t=clamp(vO.y*.62+.19+(1.-cos_)*.75+.10*vO.x*vO.x,0.,1.); vec3 vela=t<.5?mix(uA,uB,t*2.):mix(uB,uC,t*2.-1.);
      vec3 col=mix(uFondo*.5,r*vela*1.25,uSpec*(.62+.38*fr))+r*fr*.35+r*.035;
      float s=max(0.,dot(R,uSoleL)); col+=vec3(1.,.94,.84)*(pow(s,900.)*14.+pow(s,60.)*.35);
      float a=mix(uVelo,1.,fr*.7); a=max(a,min(1.,pow(s,500.)*4.));
      float nero=1.-smoothstep(1.0,1.5,vO.z); col=mix(col,vec3(.012)+r*.06,nero*.93); a=max(a,nero); // il bordo stampato
      float b=smoothstep(.75,1.15,uBrina*1.3+rc(vLoc*340.)*.5+rc(vLoc*90.)*.35-vO.z*.075); col=mix(col,vec3(.84,.89,.95),b*.75); a=max(a,b*.8); // brina, dai bordi
      outgoingLight=col; diffuseColor.a=a;
      #include <opaque_fragment>`)
  }
  m.customProgramCacheKey = () => 'lente'; return m
}

// ───────── Il casco
const PIENO = { u0: 0, u1: 1, v0: 0, v1: 1 }
const colori_ = (T, C = {}) => ({ base: '#1c4f9c', riga: '#f4f6f8', finitura: T.finitura, grafica: T.grafica, fodera: '#23272d', ...C })
/** Un casco intero. tipo: una chiave di CASCHI. colori: { base, riga, terzo, finitura, grafica, fodera, adesivi, usura, lente, seme, mento: [x, y, z] del mento se il collo è nudo }. */
export function casco(tipo = 'monte', colori = {}, dettaglio = 0) {
  const F = forma(tipo), T = F.T, C = colori_(T, colori), grado = 2 - dettaglio, G = new THREE.Group(), nu = QUALITA_CASCHI.giri[dettaglio], nv = QUALITA_CASCHI.fette[dettaglio], B = new Banco(grado), P = new Banco(grado)
  const uv = (a, s) => [0.5 - a / PI2, 1 - s / S_MAX], bordino = T.bordino ?? 0.0018, st = { zona: PIENO }
  // il guscio
  P.con('#ffffff','vernice')
  P.griglia(nu, nv, (u, v) => { const a = (u - 0.5) * PI2; return F.punto(a, Math.max(0.0008, v * F.fondo(a))) }, { ...st, giro: true, stampa: (u, v) => { const a = (u - 0.5) * PI2; return uv(a, v * F.fondo(a)) } })
  // i labbri delle prese: un rilievo appena, poi la parete che scende nello spessore
  const PROFILO = [[1.62, 0.0002], [1.38, 0.0013], [1.08, 0.001], [0.92, -0.003], [0.82, -0.0125]], np = [24, 14, 8][dettaglio]
  if (grado) for (const [n, p] of F.prese.entries()) {
    const rov = n >= F.prese.length / 2, zona = { zona: PIENO, giro: true, rovescia: rov, stampa: (u) => uv(...p(u, 1.75)) }
    P.griglia(np, 3, (u, v) => { const [f, e] = PROFILO[Math.round(v * 3)], [a, s] = p(u, f); return F.punto(a, s, e) }, zona)
    B.con('#15181c', 'gomma'); B.griglia(np, 1, (u, v) => { const [f, e] = PROFILO[3 + Math.round(v)], [a, s] = p(u, f); return F.punto(a, s, e) }, { giro: true, rovescia: rov, metri: [0.05, 0.01] })
    deflettori(B,F,p,n)
  }
  ventilazione(B,F,C)
  // sotto: la calotta di schiuma, che dalle prese si vede
  const orlo = (a) => F.fondo(a)
  B.con(mescola(C.fodera, '#0c0e11', 0.55), 'gomma'); B.griglia(nu >> 1, nv >> 1, (u, v) => { const a = (u - 0.5) * PI2; return F.punto(a, Math.max(0.0008, v * (orlo(a) - 0.02)), -0.0125 - T.onda(a, v * orlo(a))) }, { giro: true, metri: [0.8, 0.25] })
  imbottitura(B,F,C)
  // il bordo: gomma tonda, poi l'imbottitura che va a chiudersi sulla testa
  const B1 = [[0.0006, -0.022], [bordino, -0.006], [bordino + 0.0004, 0.012], [bordino - 0.001, 0.028], [-0.003, 0.036], [-0.0075, 0.03]]
  B.con(T.cuoio ? '#3a2010' : '#121417', T.cuoio ? 'tessuto' : 'gomma'); B.griglia(nu, B1.length - 1, (u, v) => { const a = (u - 0.5) * PI2, [e, s] = B1[Math.round(v * (B1.length - 1))]; return F.punto(a, orlo(a) + s, e) }, { giro: true, metri: [0.8, 0.015] })
  B.con(C.fodera, 'tessuto'); B.griglia(nu, B.grado===2 ? 6 : 4, (u, v) => { // dal bordo alla fronte: un cuscino di stoffa
    const a = (u - 0.5) * PI2, p = F.punto(a, orlo(a) + 0.02, -0.006), az = Math.atan2(p[0], -p[2]), r0 = Math.hypot(p[0], p[2]), sotto = Math.abs(a) < 1.2 || Math.abs(a) > 2.2 ? 0.004 : 0, y = p[1] - sotto * Math.sin(Math.min(1, v * 1.5) * PI) + Math.max(0, v - 0.66) * 0.07, r1 = Math.min(r0 - 0.002, testa(az, y) + 0.0015), k = Math.min(1, v * 1.5), r = r0 + (r1 - r0) * k
    return [Math.sin(az) * r, y, -Math.cos(az) * r]
  }, { giro: true, metri: [0.8, 0.05] })
  if (T.morbide) for (const l of [-1, 1]) orecchio(B, F, C, l)
  if (T.frontino) { const f = (u, v, e = 0) => { const a = (u - 0.5) * 2.1, k = Math.max(0, Math.cos(a * 1.45)) ** 0.75; return F.punto(a, orlo(a) - 0.1 * k + v * (0.1 * k + 0.01), 0.0006 + (0.0008 + T.frontino * v ** 1.6) * k + e) }, n = B.tondo(30); B.con(mescola(C.base, '#07090c', 0.8), 'pvc'); B.griglia(n, 6, f, { metri: [0.2, 0.02] }); B.tubo(Array.from({ length: n + 1 }, (_, i) => f(i / n, 1, -0.0011)), 0.0012, 6); B.griglia(n, 1, (u, v) => { const p = f(u, 1, -0.002), a = (u - 0.5) * 2.1, q = F.punto(a, orlo(a) + 0.02, -0.002); return p.map((x, i) => x + (q[i] - x) * v) }, { metri: [0.2, 0.01] }) }
  if (T.visierina) visierina(P, B, F, C, uv, st)
  if (T.mentoniera) mentoniera(B, C, F)
  if (T.orso) for (const l of [-1, 1]) { const [a, s] = [l * 0.92, 0.74], p = F.punto(a, s, -0.004), o = F.punto(a, s, 0.03), d = V(...o).sub(V(...p)).normalize(), q = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d)); P.qui(p, [q.x, q.y, q.z], () => P.griglia(18, 10, (u, v) => { const g = u * PI2, h = v * PI * 0.96, c = Math.cos(g), z = Math.sin(g), conca = z < 0 ? 0.4 : 1; return [c * Math.sin(h) * 0.026, 0.016 + Math.cos(h) * 0.026, z * Math.sin(h) * 0.013 * conca] }, { giro: true, rovescia: true, zona: PIENO, stampa: () => uv(2.0 * l, 0.02) })) }
  sottogola(B, F, C)
  dietro(B, F, C)
  if (T.lampada && grado) for (const a of [-0.3, 0.3, 2.6, -2.6]) attacco(B, F, a, F.verso(0.05), '#1a1d21')
  if (T.cuoio && grado) for (let i = 0; i < 8; i++) { const p = F.punto((i + 0.5) / 8 * PI2, 1.38, 0.0008); B.con('#b08a4a', 'zinco'); B.qui(p, [0, -(i + 0.5) / 8 * PI2 + PI, 0], () => B.tornio([[0, 0.0022], [0.0024, 0.0016], [0.0036, 0]], 8, [0, 0, 0], [PI / 2, 0, 0])) }
  const g = new THREE.Mesh(P.forma(), vernice(F, C, dettaglio)), c = new THREE.Mesh(B.forma(), sostanza()); for (const o of [g, c]) { o.castShadow = o.receiveShadow = true; o.userData.finito = true; G.add(o) }
  if (T.visiera) G.add(...visieraIntera(F, C, dettaglio))
  G.userData = { tipo, colori: C, dettaglio, forma: F }; return G
}

/** L'orecchio di stoffa imbottita: un cuscino che esce da sotto il guscio e copre l'orecchio fino alla mascella. */
const L_OR = [1.12, 2.18] // da che angolo a che angolo
export const fondoOrecchio = (a) => { const l = lim((Math.abs(a) - (L_OR[0] + L_OR[1]) / 2) / ((L_OR[1] - L_OR[0]) / 2), -1, 1); return -0.103 + 0.052 * Math.abs(l) ** 2.6 }
/** La pelle del cuscino: segue il guscio ma non sta mai più in dentro dell'orecchio vestito. */
export function pelleOrecchio(F, a, y, e) { const f = F.quota(a, y, e), az = Math.atan2(f[0], -f[2]), r = Math.max(Math.hypot(f[0], f[2]), testa(az, y) + 0.0165 * sfuma(0, 0.3, (F.bordo(a) + 0.012 - y) / 0.06) + e); return [Math.sin(az) * r, y, -Math.cos(az) * r] }
function orecchio(B, F, C, l) {
  const sopra = (a, y, e) => pelleOrecchio(F, a, y, e)
  const [a0, a1] = L_OR, cuoio = F.T.cuoio, col = cuoio ? mescola(C.base, '#1a0c04', 0.25) : C.fodera, n = B.tondo(22)
  const giro = (u, v) => { // v 0–1: fuori in alto → fuori in basso → sotto → dentro
    const a = l * (a0 + (a1 - a0) * u), su = F.bordo(a) + 0.012, giu = fondoOrecchio(a), k = Math.min(1, v / 0.62), y = su + (giu - su) * Math.sin(k * PI / 2) ** 0.9, gonfio = Math.sin(PI * Math.min(1, u * 1.0)) ** 0.5 * Math.sin(PI * (0.2 + 0.8 * k)) , f = sopra(a, y, -0.0035 + 0.0065 * gonfio), az = Math.atan2(f[0], -f[2]), r0 = Math.hypot(f[0], f[2])
    if (v <= 0.62) return f
    const q = (v - 0.62) / 0.38, yy = giu - 0.004 * Math.sin(q * PI) + 0.03 * Math.max(0, q - 0.5) * 2, r = r0 + (Math.min(r0 - 0.004, testa(az, yy) + 0.002) - r0) * Math.min(1, q * 1.6); return [Math.sin(az) * r, yy, -Math.cos(az) * r]
  }
  B.con(col, 'tessuto'); B.griglia(n, B.tondo(20), giro, { rovescia: l < 0, metri: [0.12, 0.13] })
  padiglione(B, giro, l, cuoio)
}

/** Il cinturino: nasce dalle orecchie, passa sotto la mascella, la fibbia a calamita da una parte. */
function sottogola(B, F, C) {
  const cuoio = F.T.cuoio, y0 = -0.09
  // Un nastro solo da un orecchio all'altro, steso sotto la mascella. Il giro è la sezione vera delle due teste
  // (il più largo fra giocatore e maestro) col piano che va dai lobi alla gola: lungo i due bordi, ogni 10°, in mm.
  const GIU = [-0.6936, -0.7204], AVANTI = [0.7204, -0.6936]
  const BORDI = [[84, 80, 77.5, 79, 83, 88, 95, 104, 113, 116], [85, 83, 82.5, 85, 89, 94.5, 103.2, 114.2, 122.3, 124]]
  const raggio = (g, k) => { const L = BORDI[k], q = Math.min(g, 180 - g) / 10, i = Math.min(8, Math.floor(q)), t = q - i, v = (j) => L[j < 0 ? 1 : j > 9 ? 18 - j : j], [A, D, E, H] = [v(i - 1), v(i), v(i + 1), v(i + 2)]; return D + 0.5 * t * (E - A + t * (2 * A - 5 * D + 4 * E - H + t * (3 * (D - E) + H - A))) }
  /** g: gradi da un orecchio (0) all'altro (180); h: da −1 (gola) a 1 (mento); e: quanto sporge dalla pelle. */
  const vestito = (g, h, e) => {
    e += 0.0072 * sfuma(26, 46, Math.min(g, 180 - g)) // qui passa sopra lo scaldacollo, che è spesso 7 mm
    const r0 = raggio(g, 0), r1 = raggio(g, 1), r = (r0 + (r1 - r0) * (h + 1) / 2) / 1000, x = Math.cos(g * PI / 180), q = Math.sin(g * PI / 180), k = (r1 - r0) / 15, l = Math.hypot(1, k)
    const lungo = (a, b) => [x * a, GIU[0] * q * a + AVANTI[0] * b, GIU[1] * q * a + AVANTI[1] * b], p = lungo(r, h * 0.0075), n = lungo(1 / l, -k / l)
    return { p: [p[0] + n[0] * e, y0 + 0.002 + p[1] + n[1] * e, p[2] + n[2] * e], n: V(...n) }
  }
  // Col collo nudo si vede tutto il giro: scende davanti alle orecchie e passa sotto il mento, senza toccare le guance.
  const nudo = (g, h, e) => {
    const [mx, my, mz] = C.mento, giro = (k) => { const t = k * PI / 180, c = Math.cos(t), q = Math.max(0, Math.sin(t)) ** 0.62; return [mx * q + (0.074 + 0.025 * (1 - q) ** 3) * potenza(c, 0.8) * (1 - 0.05 * q), y0 + (my - y0) * q, mz * q - 0.012 * (1 - q), q] }
    const p = giro(g), a = giro(Math.max(0.5, g - 1)), b = giro(Math.min(179.5, g + 1)), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]
    return { p: [p[0] + n[0] * e, p[1] + n[1] * e, p[2] - h * 0.0082 * (0.74 + 0.26 * p[3])], n: V(n[0], n[1], 0) }
  }
  const steso = C.mento ? nudo : vestito, da = C.mento ? 0.6 : 6 // il capo sparisce sotto il paraorecchie
  const PROFILO = [[-1.02, 0.0012], [-0.95, 0.0033], [0, 0.0036], [0.95, 0.0033], [1.02, 0.0012]]
  B.con(cuoio ? '#4a2a14' : '#1b1f24', cuoio ? 'tessuto' : 'corda'); B.griglia(B.tondo(44), 4, (u, v) => steso(da + (180 - 2 * da) * u, ...PROFILO[Math.round(v * 4)]).p, { metri: [0.3, 0.018] })
  if (C.mento) B.griglia(B.tondo(44), 1, (u, v) => steso(da + (180 - 2 * da) * u, 1.02 - 2.04 * v, 0.0011).p, { metri: [0.3, 0.018] }) // il rovescio, che col collo nudo si vede
  if (!B.grado) return
  const posa = (g, e, fai) => { const m = steso(g, 0, e), a = steso(g - 3, 0, e).p, b = steso(g + 3, 0, e).p, d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), n = m.n.addScaledVector(d, -m.n.dot(d)).normalize(), r = new THREE.Euler().setFromRotationMatrix(new THREE.Matrix4().makeBasis(d, V().crossVectors(n, d), n), 'YXZ'); B.qui(m.p, [r.x, r.y, r.z], fai) }
  // Il cuscinetto morbido dove il nastro tocca la gola: sborda dai due lati, coi capi tondi.
  B.con(cuoio ? '#6b4526' : C.fodera, 'tessuto'); const morbido = B.tondo(18), traverso = B.grado === 2 ? 6 : 4
  B.griglia(morbido, traverso, (u, v) => { const t = 2 * u - 1, w = 2 * v - 1, orlo = Math.sqrt(Math.max(0, 1 - Math.abs(t) ** 6)), piena = Math.max(0, (1 - Math.abs(w) ** 4) * orlo); return steso(90 + 27 * t, w * (0.35 + 1.05 * orlo), 0.0006 + 0.0046 * Math.sqrt(piena)).p }, { metri: [0.1, 0.022] })
  // La fibbia a calamita sta di lato, sotto la guancia: si apre con una mano sola, anche coi guanti.
  posa(38, 0.0042, () => {
    B.con(cuoio ? '#b08a4a' : '#22262b', cuoio ? 'zinco' : 'pvc'); B.scatola([0.025, 0.0205, 0.0062], [0, 0, 0], null, 0.0024)
    B.con(C.riga, 'pvc'); B.scatola([0.006, 0.0125, 0.0074], [0.003, 0, 0], null, 0.0014)
    fermo(B, cuoio)
  })
  // Dall'altra parte il passante che regola la lunghezza, e il capo del nastro che avanza.
  posa(143, 0.0042, () => {
    B.con(cuoio ? '#b08a4a' : '#2a2f35', cuoio ? 'zinco' : 'pvc'); for (const s of [-1, 0, 1]) B.scatola([0.0026, 0.0205, 0.0034], [s * 0.006, 0, 0.0003], null, 0.001)
    for (const s of [-1, 1]) B.scatola([0.0146, 0.0024, 0.0034], [0, s * 0.0092, 0.0003], null, 0.001)
    if (B.grado < 2) return
    B.con(cuoio ? '#4a2a14' : '#1b1f24', cuoio ? 'tessuto' : 'corda'); B.griglia(6, 2, (u, v) => [-0.004 - 0.026 * u, (2 * v - 1) * 0.0072, 0.0018 + 0.002 * Math.sin(PI * u)], { metri: [0.03, 0.016], rovescia: true })
  })
}

/** Un fermo piccolo sul guscio, dritto rispetto alla superficie. */
function attacco(B, F, a, s, colore) { const p = F.punto(a, s, 0.002); B.con(colore, 'pvc'); B.qui(p, [0, -a, 0], () => { B.scatola([0.013, 0.02, 0.006], [0, 0, 0], [Math.max(0, PI / 2 - s) * 0.8, 0, 0], 0.0018); B.scatola([0.017, 0.005, 0.005], [0, 0.004, -0.004], [Math.max(0, PI / 2 - s) * 0.8, 0, 0], 0.0015) }) }

/** Dietro: il laccetto che ferma l'elastico degli occhiali e la rotella che stringe. */
function dietro(B, F, C) {
  const cuoio = F.T.cuoio, y = 0.004, L = (dy, e) => F.quota(PI, y + dy, e), w = 0.0085
  B.con(cuoio ? '#4a2a14' : '#15181c', cuoio ? 'tessuto' : 'corda'); B.griglia(4, 12, (u, v) => { const t = v, e = 0.0025 + 0.0058 * Math.sin(PI * t) ** 0.4, p = L(0.034 - 0.066 * t, e); return [p[0] + (0.5 - u) * 2 * w, p[1], p[2]] }, { metri: [0.02, 0.07], rovescia: false })
  if (!B.grado) return
  B.con(cuoio ? '#b08a4a' : '#2a2f35', cuoio ? 'zinco' : 'pvc'); const p = L(-0.029, 0.007); B.qui(p, [0, 0, 0], () => B.tornio([[0, 0.0036], [0.0048, 0.0032], [0.0064, 0.0014], [0.0068, 0]], 16, [0, 0, 0], [PI / 2, 0, 0])); const q = L(0.034, 0.003); B.scatola([0.024, 0.009, 0.004], q, [-0.35, 0, 0], 0.0014)
  molletta(B,L,C,cuoio)
  if (!F.T.rotella) return
  const f = F.punto(PI, F.fondo(PI) - 0.02, 0.001), z = testa(PI, f[1] - 0.012) + 0.0085; B.con('#1b1e22', 'pvc'); B.scatola([0.074, 0.017, 0.006], [0, f[1] - 0.007, z - 0.003], [0.1, 0, 0], 0.0028); B.con('#30353b', 'gomma')
  B.qui([0, f[1] - 0.008, z], [], () => { const n = B.tondo(22); B.griglia(n * 2, 3, (u, v) => { const g = u * PI2, d = (Math.round(u * n * 2) % 2 ? 0.0128 : 0.0139), k = Math.round(v * 3); return [Math.cos(g) * (k === 3 ? 0.009 : d), Math.sin(g) * (k === 3 ? 0.009 : d), [0, 0.006, 0.0085, 0.0095][k]] }, { giro: true, metri: [0.08, 0.01] }); B.con('#1b1e22', 'pvc'); B.disco(0.0092, [0, 0, 0.0095]); B.con(C.riga, 'pvc'); B.scatola([0.0022, 0.009, 0.0012], [0, 0.002, 0.0099], null, 0.0004) })
}

function visierina(P, B, F, C, uv, st) {
  const l = F.T.visierina, f = (u, v, e) => { const a = (u - 0.5) * 2.05, k = Math.max(0, Math.cos(a * 1.5)) ** 0.6, s = F.verso(0.036 + 0.006 * a * a), p = F.punto(a, s + v * 0.09 * k, 0.003), av = l * k * v ** 0.9; return [p[0] + Math.sin(a) * av * 0.4, p[1] + e + 0.004 * k * Math.cos(a * 1.5) * v - 0.004 * v * v, p[2] - Math.cos(a * 0.6) * av] }
  P.griglia(26, 8, (u, v) => f(u, v, 0.0014 + 0.0022 * Math.cos((u - 0.5) * 18) * v * 0.3), { ...st, stampa: (u, v) => uv((u - 0.5) * 1.6, 1.6 + v * 0.05) })
  B.con('#101215', 'gomma'); B.griglia(26, 3, (u, v) => f(u, 1 - v, -0.0012), { metri: [0.2, 0.06] }); B.tubo(Array.from({ length: 27 }, (_, i) => f(i / 26, 1, 0.0001)), 0.0017, 6)
  if (B.grado) for (const s of [-1, 1]) { const p = F.punto(s * 0.9, F.verso(0.036), 0.0062); B.bullone(...p, 0.0036, [0, -s * 0.9 + PI, 0]) }
}

/** Il paramento da slalom: un arco davanti al mento, fissato ai lati, con la guaina morbida dove potrebbe toccare. */
function mentoniera(B, C, F) {
  const pt = [], n = 24; for (let i = 0; i <= n; i++) { const q = i / n * 2 - 1, k = Math.abs(q), g = q * PI * 0.5, e = Math.cos(g); pt.push([0.112 * Math.sin(g), -0.074 - 0.03 * e ** 0.8, -0.03 - 0.142 * e ** 0.8]) }
  B.con('#c9ced4', 'alluminio'); B.tubo(pt, 0.0046, 12); B.con('#101215', 'gomma'); B.tubo(pt.slice(6, 19), 0.0072, 12); B.con(C.riga, 'pvc'); B.tubo(pt.slice(11, 14), 0.0076, 12)
  for (const s of [0, n]) { const p = pt[s], l = s ? 1 : -1; B.con('#1b1e22', 'pvc'); B.scatola([0.007, 0.024, 0.036], [p[0] + l * 0.0005, p[1], p[2] + 0.012], [0, l * 0.12, 0], 0.003); if (B.grado) for (const z of [0.002, 0.022]) B.bullone(p[0] + l * (0.0043 + 0.12 * (z - 0.012)), p[1], p[2] + z, 0.004, [0, l * (PI / 2 - 0.12), 0]) }
}

const VISIERA = { colori: ['#1f4560', '#3f7ea6', '#5f6fb8'], velo: 0.9, specchio: 0.75, fondo: '#141a20' }
function visieraIntera(F, C, dettaglio) {
  const n = QUALITA_CASCHI.lente[dettaglio], B = new Banco(2 - dettaglio), A = 1.42
  const f = (u, v, e = 0) => { const a = (u - 0.5) * 2 * A, l = Math.abs(a) / A, naso = Math.exp(-((a / 0.2) ** 2)), y1 = 0.046 - 0.034 * l ** 3, y0 = -0.066 + 0.02 * naso + 0.05 * l ** 3.2, y = y1 + (y0 - y1) * v; const p = F.quota(a, Math.max(y, 0), 0.0065 + e), giu = Math.max(0, -y); return [p[0] * (1 + 0.04 * (1 - l)), y, p[2] - 0.007 * (1 - l * l) - 0.05 * giu * Math.cos(a)] }
  const g = lamina(n, 12, f, (u, v) => { const l = Math.abs(2 * u - 1); return [2 * u - 1, 1 - v, Math.min((1 - l) * A * 130, Math.min(v, 1 - v) * 95)] }), o = new THREE.Mesh(g, lente({ ...VISIERA, ...C.lente })); o.renderOrder = 2; o.userData.finito = true
  B.con('#101215', 'gomma'); B.tubo([...Array.from({ length: n + 1 }, (_, i) => f(i / n, 0)), ...Array.from({ length: n + 1 }, (_, i) => f(1 - i / n, 1))], 0.0022, 7); B.con(C.riga, 'pvc'); if (B.grado) B.scatola([0.05, 0.004, 0.006], f(0.5, 0, 0.003), [0.3, 0, 0], 0.0018)
  bordoVisiera(B,f,n)
  // la spugna sul naso e sugli zigomi, che chiude col viso
  B.con('#1a1d21', 'materasso'); B.griglia(n, 2, (u, v) => { const p = f(0.06 + u * 0.88, 0.985), az = Math.atan2(p[0], -p[2]), r0 = Math.hypot(p[0], p[2]) - 0.002, r = r0 + (Math.min(r0, testa(az, p[1]) + 0.001) - r0) * v; return [Math.sin(az) * r, p[1] + 0.003 * Math.sin(v * PI), -Math.cos(az) * r] }, { metri: [0.25, 0.03], rovescia: true })
  for (const l of [-1, 1]) { const p = f(l < 0 ? 0.03 : 0.97, 0.45, 0.002); B.con('#23282e', 'pvc'); B.qui(p, [0, l * PI / 2 - l * 0.15, 0], () => { B.tornio([[0, 0.007], [0.011, 0.006], [0.014, 0.002], [0.014, 0]], 20, [0, 0, 0], [PI / 2, 0, 0]); B.con(C.riga, 'pvc'); B.anello(0.0105, 0.0009, [0, 0, 0.0062]) }) }
  const c = new THREE.Mesh(B.forma(), sostanza()); c.castShadow = true; c.userData.finito = true; return [c, o]
}

/** Una pelle sottile con normali e, per ogni vertice, dove sta sulla lente (x, y da −1/0 a 1) e a quanti mm·½ dal bordo. */
function lamina(nu, nv, p, orlo) {
  const g = new THREE.BufferGeometry(), P = [], O = [], I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { P.push(...p(i / nu, j / nv)); O.push(...orlo(i / nu, j / nv)) }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; I.push(a, a + 1, b, a + 1, b + 1, b) }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('orlo', new THREE.Float32BufferAttribute(O, 3)); g.setIndex(I); g.computeVertexNormals(); return g
}

// ───────── Gli occhiali
/** alto, basso: mezza altezza della lente sopra e sotto gli occhi; lato: fin dove gira (radianti); angoli: quanto sono squadrati; bombo: quanto è tonda in verticale;
 *  telaio: spessore; naso: [alto, largo]; scuri: quanto lascia vedere gli occhi; elastico: altezza della fascia. */
export const OCCHIALI = {
  cilindro: { nome: 'BORA', alto: 0.0285, basso: 0.031, lato: 1.05, angoli: 7, bombo: 0.0004, telaio: 0.0066, naso: [0.017, 0.2], elastico: 0.04, colori: ['#ff5a1f', '#ffc02e', '#4fd08a'] },
  sfera: { nome: 'BELVEDERE', alto: 0.031, basso: 0.033, lato: 1.08, angoli: 3.4, bombo: 0.0075, telaio: 0.0058, naso: [0.018, 0.21], elastico: 0.04, colori: ['#1565ff', '#23c4ff', '#b46bff'] },
  aperta: { nome: 'ORIZZONTE', alto: 0.0325, basso: 0.035, lato: 1.05, angoli: 4.2, bombo: 0.006, telaio: 0, naso: [0.02, 0.19], elastico: 0.042, colori: ['#c7d2dc', '#eef3f7', '#7fc8ff'] },
  calamita: { nome: 'CLAC', alto: 0.03, basso: 0.0325, lato: 1.08, angoli: 5, bombo: 0.0032, telaio: 0.0062, naso: [0.018, 0.2], elastico: 0.04, calamite: true, colori: ['#13a36b', '#8be04a', '#ffe14a'] },
  gara: { nome: 'SALETTA', alto: 0.0305, basso: 0.0275, lato: 1.04, angoli: 4.5, bombo: 0.0008, telaio: 0.0056, naso: [0.015, 0.19], elastico: 0.036, colori: ['#d61f3a', '#ff6a3d', '#ffc23d'] },
  sopra: { nome: 'DUE VISTE', alto: 0.0325, basso: 0.036, lato: 0.985, angoli: 6, bombo: 0.0022, telaio: 0.0078, naso: [0.023, 0.215], elastico: 0.042, fondo: 0.006, velo: 0.5, colori: ['#ffb765', '#ffd9a0', '#ffe9c9'], specchio: 0.12, tinta: '#c9662a' },
  aviatore: { nome: '', tonde: 0.0272, telaio: 0.0042, elastico: 0.024, cuoio: true, velo: 0.34, specchio: 0.05, colori: ['#e9e2c6', '#fff7dd', '#ffffff'], tinta: '#8a6a30' },
  ghiacciaio: { nome: '', tonde: 0.0252, telaio: 0.0018, stanghette: true, paraocchi: true, velo: 0.95, specchio: 0.14, colori: ['#4a4038', '#8a7a66', '#b9c6d2'], tinta: '#0c0a08' },
  classici: { nome: '', tonde: 0.0278, alta: 0.0205, angoli: 3.2, telaio: 0.0021, stanghette: true, tinto: true, velo: 0.93, specchio: 0.2, colori: ['#33404c', '#5b6b78', '#9fb0bd'], tinta: '#0b0d10' },
  sportivi: { nome: '', alto: 0.018, basso: 0.0225, lato: 0.80, angoli: 3, bombo: 0.002, telaio: 0.0026, naso: [0.018, 0.17], stanghette: true, mezza: true, colori: ['#7b2dff', '#ff4fa3', '#ffb13d'] },
}
const YC = -0.0285, LX = 0.101, LZ = 0.1345 // quota degli occhi, e la curva su cui stanno le montature
/** Le taglie delle maschere: larga e alta rispetto alla media. */
export const MISURE = { piccola: [0.94, 0.97], media: [1, 1], larga: [1.05, 1.02], bimbo: [1.04, 0.95] }
const SCHIACCIA = 0.0005, LANA = 0.0022 // quanto affonda la spugna nella pelle e nella lana
const tagliate = new Map()
/** La maschera di quella taglia; sugli occhi il bordo alto sale fino al casco che ha sopra. */
function taglio(tipo, misura, F, dove) {
  const O = OCCHIALI[tipo] ?? OCCHIALI.sfera, M = MISURE[misura] ?? MISURE.media; if (O.stanghette || O.tonde) return O
  const n = [tipo, misura, dove === 'occhi' && F ? F.tipo : ''].join(); let q = tagliate.get(n); if (q) return q
  q = { ...O, alto: O.alto * M[1], basso: O.basso * M[1], lato: O.lato * M[0], naso: [O.naso[0] + 0.0085, O.naso[1] + 0.06], cala: 0.0035, zeta: LZ + 0.004, ...(misura === 'bimbo' && { sale: 0.06 }), ...(dove === 'occhi' && F && { cala: 0.0008, angoli: Math.max(O.angoli, 4.5) }) } // col casco l'angolo alto non scende: lì si vedeva la tempia
  if (dove === 'occhi' && F) { const su = lim(F.T.fronte - 0.0012 - YC - (O.telaio || 0.0066) - q.alto, 0, 0.009); q.alto += su }
  tagliate.set(n, q); return q
}

/** Dove poggiano: P(a, s, k, d) = a lato (0 davanti), s su (metri), k da 0 (pelle o guscio) a 1 (piano della lente), d ancora più in fuori. */
export function appoggio(dove, F, { pelle = testa, lana = null, zeta = LZ } = {}) {
  if (dove === 'casco' && lana) { // sulla lana: la maschera segue la fronte del berretto, larga quanto è davvero
    const T = lana.palla, y0 = 0.056 + 0.6 * lana.corto, s0 = lana.verso(0, y0), R0 = T(0, s0), giro = 0.112 / (R0 * Math.sin(s0)), su = (a, s) => { const r = T(a, s); return [Math.sin(s) * Math.sin(a) * r, Math.cos(s) * r, -Math.sin(s) * Math.cos(a) * r] }
    const P = (a, s, k, d = 0) => {
      const g = a * giro, q = s0 - s / R0, e = 0.06, p = su(g, q), u = su(g + e, q), v = su(g - e, q), w = su(g, q + e), z = su(g, q - e), ax = u[0] - v[0], ay = u[1] - v[1], az = u[2] - v[2], bx = w[0] - z[0], by = w[1] - z[1], bz = w[2] - z[2]
      let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; const l = Math.hypot(nx, ny, nz) * Math.sign(nx * p[0] + ny * p[1] + nz * p[2]) || 1, h = k * 0.0165 + d - LANA * (1 - k); return [p[0] + nx / l * h, p[1] + ny / l * h, p[2] + nz / l * h]
    }
    return Object.assign(P, { giro, y0, s0, R0 })
  }
  if (dove === 'casco') { const c = F.verso(0.062); return Object.assign((a, s, k, d = 0) => F.punto(a * 0.94, c - s / 0.128, Math.max(0.0005, k * 0.021 + d) + (k ? 0.004 : 0)), { giro: 0.94 }) }
  if (dove === 'collo') return (a, s, k, d = 0) => { const r = 0.084 + k * 0.022 + d, t = 0.5; return [r * 1.12 * Math.sin(a), -0.168 + s * Math.cos(t) - 0.012 * Math.cos(a), -(r + 0.012) * Math.cos(a) - s * Math.sin(t) * Math.cos(a)] }
  return (a, s, k, d = 0) => { const y = YC + s, x = (LX + d) * Math.sin(a), z = (zeta + d) * Math.cos(a), az = Math.atan2(x, z), r1 = Math.hypot(x, z), r0 = Math.min(r1 - 0.002, pelle(az, y) - SCHIACCIA), r = r0 + (r1 - r0) * k; return [Math.sin(az) * r, y, -Math.cos(az) * r] }
}
/** Il contorno di una lente: t 0–1 in senso orario visto da davanti (chi guarda vede +x a sinistra), f metri in fuori. I punti stanno a passo costante. */
const contorni = new Map()
export function contorno(O) {
  if (O.alta) return (t, f = 0, l = 1) => { const g = t * PI2, e = 2 / O.angoli; return [l * 0.292 + potenza(Math.cos(g), e) * (O.tonde + f) / 0.12, potenza(Math.sin(g), e) * (O.alta + f) * (1 + 0.07 * l * Math.cos(g))] } // le due lenti squadrate di sempre
  if (O.tonde) return (t, f = 0, l = 1) => { const g = t * PI2, r = O.tonde + f; return [l * 0.292 + Math.cos(g) * r / 0.12, Math.sin(g) * r] }
  const n = O.angoli, p = (g, f = 0) => { const c0 = Math.cos(g), s0 = Math.sin(g), r = (Math.abs(c0) ** n + Math.abs(s0) ** n) ** (-1 / n), c = r * c0, s = r * s0, a = c * (O.lato + f / 0.12), naso = s < 0 ? (O.naso[0]) * Math.exp(-((a / (O.naso[1] + f * 2)) ** 2)) * sfuma(0.2, 0.75, -s) : 0; return [a, s > 0 ? s * (O.alto + f) - (O.cala ?? 0.0035) * Math.abs(c) ** 3 : s * (O.basso + f) + 0.004 * Math.abs(c) ** 2 * -s + naso] }
  let T = contorni.get(O); if (!T) {
    const M = 1440, l = [0]; let q = p(0); for (let i = 1; i <= M; i++) { const w = p(i / M * PI2); l.push(l[i - 1] + Math.hypot((w[0] - q[0]) * 0.12, w[1] - q[1])); q = w }
    T = new Float32Array(361); for (let k = 0, i = 0; k <= 360; k++) { const v = k / 360 * l[M]; while (i < M - 1 && l[i + 1] < v) i++; T[k] = (i + (v - l[i]) / (l[i + 1] - l[i] || 1)) / M * PI2 } contorni.set(O, T)
  }
  return (t, f = 0) => { t = (t % 1 + 1) % 1 * 360; const i = Math.min(359, Math.floor(t)); return p(T[i] + (T[i + 1] - T[i]) * (t - i), f) }
}

/** Occhiali o maschera. tipo: una chiave di OCCHIALI. colori: { telaio, fascia, scritta, lente: { colori, velo, specchio, fondo } }.
 *  dove: 'occhi', 'casco' (alzati) o 'collo'; casco: la forma su cui gira l'elastico (null = testa senza casco). */
export function occhiali(tipo = 'sfera', colori = {}, dettaglio = 0, { casco: su = 'monte', dove = 'occhi', sopra = 0, lana = null, pelle = null, misura = 'media', brina = BRINA } = {}) {
  if (lana) su = null
  const grado = 2 - dettaglio, F = forma(su ?? 'monte'), O = taglio(tipo, misura, su && F, dove), G = new THREE.Group(), B = new Banco(grado)
  const C = { telaio: O.cuoio ? '#5b3318' : '#16191d', fascia: O.cuoio ? '#4a2a14' : '#1b1f25', scritta: '#f4f6f8', filo: '#ff7a18', ...colori }, L = { colori: O.colori, velo: O.velo ?? 0.94, specchio: O.specchio ?? 1, fondo: O.tinta ?? '#17100d', ...colori.lente }
  const P = appoggio(dove, F, { lana, zeta: O.zeta, pelle: pelle ?? (O.zeta ? pelleTesta() : testa) }), K = contorno(O), nt = [88, 44, 22][dettaglio], lati = O.tonde ? [1, -1] : [1], sotto = O.fondo ?? 0, nr = [7, 4, 2][dettaglio]
  const vetri = []
  for (const l of lati) {
    // la lente: dal bordo al centro, bombata
    const fuori = O.telaio ? 0.0006 : 0.0062, c0 = O.tonde ? [l * 0.292, 0] : [0, 0]
    const superficie = (t, q) => {
      const [a, s] = K(t, fuori, l), A = c0[0] + (a - c0[0]) * q, h = s * q
      const u = (a - c0[0]) / (O.lato ?? .6), v = s / .034
      // Un raccordo progressivo al bordo mantiene la curvatura anche sopra il naso.
      const m = O.tonde ? 1-q*q : (1-u*u*q*q)*(1-v*v*q*q) - (1-u*u)*(1-v*v)*q**4
      return P(A, h, 1, sotto + (O.bombo ?? .001) * m + (O.telaio ? 0 : .0036))
    }
    const g = lenteGeo(nt, nr, superficie, (t,q) => {
      const [a,s] = K(t,0,l)
      return [(a-c0[0]) * q / (O.lato ?? .6), .5 + s/.066*q, (1-q)*14 + (O.telaio ? 1.3 : 0)]
    })
    if (grado) lucidaLente(g, nt, nr, superficie)
    vetri.push(g)
    // la montatura: un profilo che gira attorno alla lente [in fuori, k, d]
    const giro = (prof, col, sos, metri = [0.4, 0.02], solo = null) => { B.con(col, sos); const n = prof.length - 1; B.griglia(nt, n, (u, v) => { const [f, k, d] = prof[Math.round(v * n)], [a, s] = K(solo ? solo[0] + (solo[1] - solo[0]) * u : u, f, l); return P(a, s, k, d + (k === 1 ? sotto : 0)) }, { giro: !solo, metri, rovescia: true }) }
    const r = O.telaio
    if (O.stanghette) { giro([[-0.0012, 1, 0.0006], [0, 1, 0.0016], [r, 1, 0.001], [r + 0.0003, 1, -0.0012], [0.0002, 1, -0.0022]], O.mezza || O.tinto ? C.telaio : '#a9afb5', O.mezza || O.tinto ? 'pvc' : 'zinco', [0.3, 0.006], O.mezza ? [0, 0.5] : null) } else if (r) {
      const cornice = [[-.0018,1,.0012],[-.0004,1,.0026],[r*.5,1,.0026],[r*.86,1,.0008],[r,1,-.0028]]
      const fianco = [[r*.96,.62,0],[r*.7,.4,0]]
      if (grado===2 && !O.tonde) {
        giro(cornice, C.telaio,'pvc')
        asole(B, P, K, C, r, sotto, nt)
        giro(fianco,C.telaio,'pvc')
      } else giro([...cornice,...fianco], C.telaio, O.cuoio ? 'tessuto' : 'pvc')
      giro([[r * 0.62, 0.42, 0], [r * 0.9, 0.3, 0], [r * 0.95, 0.1, 0], [r * 0.5, 0, 0], [0.0004, 0.03, 0], [-0.0016, 0.3, 0], [-0.0008, 0.94, 0]], O.cuoio ? '#c9b48c' : '#22262b', O.cuoio ? 'tessuto' : 'materasso')
      if (grado === 2 && !O.cuoio) { giro([[r * 0.64, 0.425, 0], [r * 0.9, 0.4, 0], [r * 0.9, 0.365, 0]], C.filo, 'tessuto') } // il filo colorato fra telaio e spugna
    } else { // senza montatura: la lente sporge, sotto c'è una struttura scura rientrata
      giro([[0.0062, 1, 0.0036], [0.0066, 1, 0.0024], [0.0055, 1, 0.001], [0.001, 1, -0.001], [0.0028, 0.7, 0], [0.0032, 0.42, 0]], '#0e1013', 'pvc'); giro([[0.003, 0.44, 0], [0.0058, 0.32, 0], [0.006, 0.1, 0], [0.003, 0, 0], [0.0012, 0.03, 0], [-0.0006, 0.3, 0], [0.0008, 0.96, 0]], '#22262b', 'materasso')
    }
    guarnizione(B, giro, O, C)
    if (O.paraocchi) { // la pelle ai lati, che tiene fuori il riverbero
      B.con('#3c2414', 'tessuto'); B.griglia(14, 4, (u, v) => { const t = l > 0 ? -0.2 + u * 0.4 : 0.3 + u * 0.4, [a, s] = K(t, 0.0012 + v * 0.004, 1), aa = l > 0 ? a : a - 0.584; return P(aa + l * v * 0.12, s * (1 - 0.12 * v), 1 - 0.86 * v, 0) }, { metri: [0.04, 0.03], rovescia: l > 0 })
    }
    if (O.cuoio && grado === 2) { B.con('#e6cd98', 'corda'); for (let i = 0; i < 26; i++) { const q = (t) => { const [a, s] = K(t, r * 0.7, l); return P(a, s, 1, 0.0022) }; B.tubo([q(i / 26), q(i / 26 + 0.022)], 0.00055, 5, { tappi: false }) } }
  }
  if (O.tonde) { const y = O.stanghette ? 0.006 : 0; B.con(O.stanghette && !O.tinto ? '#a9afb5' : C.telaio, O.tinto ? 'pvc' : O.stanghette ? 'zinco' : 'tessuto'); const a = 0.292 - O.tonde / 0.12 - 0.01; B.curvo([P(-a, y, 1, 0), P(-a * 0.5, y + 0.004, 1, 0.003), P(0, y + 0.0055, 1, 0.0045), P(a * 0.5, y + 0.004, 1, 0.003), P(a, y, 1, 0)], O.stanghette ? 0.0013 : 0.0035, 8) }
  if (O.mezza && grado) { B.con('#2a2e33', 'gomma'); for (const l of [-1, 1]) B.curvo([P(l * 0.07, -0.001, 1, -0.004), P(l * 0.1, -0.008, 0.5, 0), P(l * 0.13, -0.014, 0.1, 0)], 0.0026, 7) }
  if (O.calamite && grado) for (const l of [-1, 1]) for (const s of [0.013, -0.013]) { const p = P(l * (O.lato - 0.03), s, 1, 0.0032); B.con('#b9bfc5', 'zinco'); B.qui(p, [0, -l * O.lato + PI, 0], () => B.tornio([[0, 0.0014], [0.0026, 0.0012], [0.0031, 0]], 12, [0, 0, 0], [PI / 2, 0, 0])) }
  if (O.stanghette) stanghette(B, P, O, C, dove)
  else elastico(B, P, O, C, F, dove, su, sopra, lana)
  const geo = vetri.length > 1 ? unisciLenti(vetri) : vetri[0], v = new THREE.Mesh(geo, lente({ ...L, brina })), c = new THREE.Mesh(B.forma(), sostanza()); v.renderOrder = 3; c.castShadow = c.receiveShadow = true; v.userData.finito = c.userData.finito = true
  G.add(c, v); G.userData = { tipo, colori: C, dettaglio, dove, casco: su, impronta: O.zeta && dove !== 'collo' ? impronta(tipo, { casco: su, dove, lana, misura }) : null }
  if (G.userData.impronta?.punto) c.geometry.setAttribute('spugna', G.userData.impronta.segna(c.geometry.attributes.position)); return G
}
/** Dove poggia una maschera. Sugli occhi: punto(t, f) = [angolo, quota, raggio] del bordo di dentro (f 0) e di fuori (1), segna() dice a ogni vertice quanto segue la pelle.
 *  Sulla lana: lontano(a, s) = metri fuori da dove preme (negativo: sotto), preme(a, s) = quanto. */
export function impronta(tipo, { casco: su = 'monte', dove = 'occhi', lana = null, misura = 'media' } = {}) {
  const F = su && !lana ? forma(su) : null, O = taglio(tipo, misura, F, dove), K = contorno(O), r = (O.telaio || 0.006) * 0.95, P = appoggio(dove, F ?? forma('monte'), { lana, zeta: O.zeta, pelle: pelleTesta() })
  const orma = Array.from({ length: 96 }, (_, i) => K(i / 96, r / 2)), vicino = (a, s) => { let m = 1e9, k = 0; for (let i = 0; i < 96; i++) { const x = (orma[i][0] - a) * 0.12, y = orma[i][1] - s, d = x * x + y * y; if (d < m) { m = d; k = i } } return [Math.sqrt(m), k] }
  if (dove === 'casco') { if (!lana) return null; const h = O.elastico / 2, da = (O.lato - 0.035) * P.giro, a0 = da + 0.12 * (PI - da), y1 = lineaFascia(dove, lana, P, O)
    const fascia = (a, s, larga = false) => { const q = Math.abs(a); return Math.max(Math.abs(Math.cos(s) * lana.palla(a, s) - y1(q)) - h, ((larga ? da - 0.12 : a0) - q) * 0.12) }, telaio = (a, s) => vicino(a / P.giro, (P.s0 - s) * P.R0)[0] - r / 2 - 0.001
    return { lana, telaio, fascia, lontano: (a, s) => Math.min(telaio(a, s), fascia(a, s, true)), preme: (a, s) => { const t = telaio(a, s); return t < 0.001 || t < fascia(a, s, true) ? LANA : 0.0045 } } }
  const punto = (t, f) => { const [a, s] = K(t, f * r), p = P(a, s, 0, 0); return [Math.atan2(p[0], -p[2]), p[1], Math.hypot(p[0], p[2])] }
  const segna = (p) => { const n = p.count, q = new Float32Array(n * 3), base = pelleTesta(), Z = O.zeta
    for (let i = 0; i < n; i++) {
      const x = p.getX(i), y = p.getY(i), z = -p.getZ(i), R = Math.hypot(x, z), az = Math.atan2(x, z), a = Math.atan2(x / LX, z / Z); if (z < 0 || Math.abs(a) > O.lato + 0.12) continue
      const r1 = Math.hypot(LX * Math.sin(a), Z * Math.cos(a)), r0 = base(az, y) - SCHIACCIA, w = lim(1 - (R - r0) / (r1 - r0), 0, 1) * sfuma(O.lato + 0.12, O.lato + 0.06, Math.abs(a)); if (w < 0.01) continue
      const s = y - YC, [, k] = vicino(a, s), D = K(k / 96, 0), E = K(k / 96, r), ex = (E[0] - D[0]) * 0.12, ey = E[1] - D[1], e = ex * ex + ey * ey, f = e ? lim(((a - D[0]) * 0.12 * ex + (s - D[1]) * ey) / e, 0, 1) : 0
      let t = k; { const A = orma[(k + 95) % 96], C = orma[(k + 1) % 96], tx = (C[0] - A[0]) * 0.12, ty = C[1] - A[1], l = tx * tx + ty * ty; t = k + lim(((a - orma[k][0]) * 0.12 * tx + (s - orma[k][1]) * ty) / l * 2, -0.5, 0.5) }
      q[i * 3] = (t + 96) % 96; q[i * 3 + 1] = f; q[i * 3 + 2] = w
    }
    return new THREE.BufferAttribute(q, 3) }
  return { sotto: SCHIACCIA, punto, segna, O, P, K, r }
}
/** La quota del centro della fascia, girando dal telaio (angolo q) alla nuca. */
function lineaFascia(dove, lana, P, O) {
  const c = P.giro ?? 1, da = ((O.tonde ? 0.292 + O.tonde / 0.12 : O.lato) - 0.035) * c, alto = dove === 'casco' ? (lana ? P.y0 : 0.062) : YC, su = dove === 'collo' ? 0.02 : dove === 'casco' ? (lana ? 0.003 - P.y0 : -0.05) : 0.031
  return (q) => alto + su * sfuma(0.05, 0.85, (q - da) / (PI - da))
}
function lenteGeo(nt, nr, p, orlo) {
  const g = new THREE.BufferGeometry(), P = [...p(0, 0)], O = [...orlo(0, 0)], I = []
  for (let j = 1; j <= nr; j++) for (let i = 0; i < nt; i++) { const q = (j / nr) ** 0.75; P.push(...p(i / nt, q)); O.push(...orlo(i / nt, q)) }
  const T = (a, b, c) => I.push(a, c, b), k = (j, i) => 1 + (j - 1) * nt + (i % nt); for (let i = 0; i < nt; i++) { T(0, k(1, i), k(1, i + 1)); for (let j = 1; j < nr; j++) { T(k(j, i), k(j + 1, i), k(j + 1, i + 1)); T(k(j, i), k(j + 1, i + 1), k(j, i + 1)) } }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('orlo', new THREE.Float32BufferAttribute(O, 3)); g.setIndex(I); g.computeVertexNormals(); return g
}
function unisciLenti(l) { const g = new THREE.BufferGeometry(), n = l[0].attributes.position.count; for (const k of ['position', 'normal', 'orlo']) { const a = new Float32Array(n * 6); a.set(l[0].attributes[k].array); a.set(l[1].attributes[k].array, n * 3); g.setAttribute(k, new THREE.BufferAttribute(a, 3)) } g.setIndex([...l[0].index.array, ...Array.from(l[1].index.array, (i) => i + n)]); return g }

/** La superficie più esterna del casco, guscio o cuscino che sia. */
function sulCasco(F, a, y, e) {
  const g = F.quota(a, y, e), q = Math.abs(a); if (!F.T.morbide || y > F.bordo(a) + 0.016) return g
  const k = sfuma(1.0, 1.16, q) * (1 - sfuma(2.14, 2.34, q)) * sfuma(0.016, 0.004, y - F.bordo(a)), c = pelleOrecchio(F, a, y, e + 0.0036); return Math.hypot(c[0], c[2]) > Math.hypot(g[0], g[2]) ? g.map((x, i) => x + (c[i] - x) * k) : g
}
/** La fascia: esce dal telaio, passa sul guscio seguendone la forma, e dietro sta nel laccetto. Il nome è tessuto. */
function elastico(B, P, O, C, F, dove, su, sopra = 0, lana = null) {
  const h = O.elastico / 2, alto = dove === 'casco' ? P.y0 ?? 0.062 : YC, giro = P.giro ?? 1, linea = lineaFascia(dove, lana, P, O), a0 = O.tonde ? 0.292 + O.tonde / 0.12 : O.lato, n = B.tondo(36)
  const fuori = (a, y) => dove === 'collo' ? P(a, y - YC, 0.1, 0) : su ? sulCasco(F, a, y, 0.0036) : lana ? (() => { const r = lana.giro(a, y) - 0.0012; return [Math.sin(a) * r, y, -Math.cos(a) * r] })() : (() => { const r = testa(a, y) + 0.004 + sopra * (1 - 0.26 * Math.max(0, -Math.cos(a))); return [Math.sin(a) * r, y, -Math.cos(a) * r] })()
  // una stampa per modello: i colori di chi la porta stanno sulla maglia. Con una stampa per ogni terna di colori la tela si riempiva in due minuti di paese
  const fascia = treTinte(`fascia:${O.cuoio ? 'cuoio' : O.nome}`, 512, 48, (x, w, H, T) => {
    x.fillStyle = T.fondo; x.fillRect(0, 0, w, H); if (O.cuoio) { x.strokeStyle = T.segno; x.setLineDash([7, 5]); x.lineWidth = 1.6; for (const y of [5, H - 5]) { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke() } x.setLineDash([]); return }
    x.fillStyle = T.filo; x.fillRect(0, 5, w, 3); x.fillRect(0, H - 8, w, 3); x.fillStyle = T.segno; x.font = 'italic 800 27px "Barlow Condensed", sans-serif'; x.textBaseline = 'middle'; x.textAlign = 'center'; for (const u of [0.17, 0.5, 0.83]) x.fillText(O.nome, w * u, H / 2 + 1, w * .235)
  }, O.cuoio ? { scuro: 0, chiaro: 0 } : undefined)
  for (const l of [1, -1]) {
    const via = (u, w) => { const a = (a0 - 0.035) * giro + (PI - (a0 - 0.035) * giro) * u, k = sfuma(0, O.sale ?? 0.13, u) /* sul casco piccolo sale prima: se no l'imbottitura della tempia la bucava */, y = linea(a) + w * h * (0.82 + 0.18 * k), da = P(l * a / giro, y - alto, 0.8, 0), A = fuori(l * a, y); return da.map((q, i) => q + (A[i] - q) * k) }
    B.con('#ffffff', 'tessuto', 0, { tre: [C.fascia, O.cuoio ? '#e6cd98' : C.scritta, C.filo] }); B.griglia(n, B.grado===2 ? 3 : 2, (u, v) => via(u, 1 - 2 * v), { zona: fascia, stampa: (u, v) => [l > 0 ? 1 - u : u, 1 - v], metri: [0.33, h * 2], rovescia: l < 0 })
    risvolto(B,via,n,h,O.cuoio)
    if (!B.grado) continue
    // l'attacco snodato al telaio e il passante per regolarla
    const p = via(0.012, 0), q = via(0.05, 0), g = Math.atan2(p[0], -p[2]); B.con(O.cuoio ? '#b08a4a' : C.telaio, O.cuoio ? 'zinco' : 'pvc'); B.qui([(p[0] + q[0]) / 2, p[1], (p[2] + q[2]) / 2], [0, -g + PI, 0], () => { for (const y of [h * 0.86, -h * 0.86]) B.scatola([0.013, 0.0045, 0.0052], [0, y, 0.001], null, 0.0016); for (const x of [-0.0055, 0.0055]) B.scatola([0.0032, h * 1.9, 0.005], [x, 0, 0.0012], null, 0.0014); cerniera(B,C,O,h,l) })
    cursore(B, via, O, C, h)
  }
}
/** Le stanghette: dalla lente alla tempia, poi dentro il casco sopra l'orecchio; con il cordino dietro il collo. */
function stanghette(B, P, O, C, dove) {
  const a0 = O.tonde ? 0.292 + O.tonde / 0.12 + 0.02 : O.lato
  for (const l of [1, -1]) {
    const v = (g, y, d) => { const r = testa(g, YC + y) + d; return [l * Math.sin(g) * r, YC + y + (dove === 'casco' ? 0.09 : 0), -Math.cos(g) * r] }, da = P(l * a0, 0.004, 1, -0.001), pt = dove === 'occhi' ? [da, v(a0 + 0.28, 0.005, 0.0075), v(1.4, 0.005, 0.0035), v(1.75, 0.004, 0.003), v(2.0, -0.008, 0.003)] : [da, P(l * (a0 + 0.2), 0.004, 0.6), P(l * (a0 + 0.5), 0.002, 0.2), P(l * (a0 + 0.8), 0, 0.12)]
    B.con(O.mezza || O.tinto ? C.telaio : '#a9afb5', O.mezza || O.tinto ? 'pvc' : 'zinco'); B.curvo(pt, O.mezza ? (t) => 0.0032 - 0.0008 * t : 0.0012, 8); B.con('#1a1d21', 'gomma'); B.tubo(pt.slice(-2), 0.0026, 7)
    if (B.grado) { B.con('#c3c8cc', 'zinco'); B.scatola([0.004, 0.006, 0.005], da, [0, -l * a0, 0], 0.001) }
  }
}

/** La lente arancio da brutto tempo, quasi senza specchio: sta bene con la montatura del colore del casco. */
export const ARANCIO = { colori: ['#e0701e', '#f39a34', '#ffc266'], velo: 0.8, specchio: 0.24, fondo: '#a8480f' }
// ───────── Abbinamenti: chi porta che cosa. Lo stesso numero dà sempre la stessa persona.
const TINTE = ['#eef1f4', '#16191e', '#c02026', '#1c4f9c', '#5d646e', '#f2b90f', '#e8578a', '#12806a', '#7b2d8e', '#ff6a1a', '#8fcf2a', '#2aa7c9']
/** Un casco e degli occhiali che stanno bene insieme, sempre gli stessi per lo stesso numero. */
export function abbina(n, { bimbo = false } = {}) {
  const c = (k) => caso(n * 1.7 + 3, k), scegli = (l, k) => l[Math.floor(c(k) * l.length) % l.length], tipo = bimbo ? 'bimbo' : scegli(['monte', 'monte', 'bosco', 'parco', 'parco', 'gara', 'visiera', 'monte', 'bosco', 'cuoio', 'jet', 'jet'], 1), base = scegli(TINTE, 2); let riga = scegli(TINTE, 3); if (riga === base) riga = base === '#eef1f4' ? '#16191e' : '#eef1f4'
  return { casco: { tipo, colori: tipo === 'cuoio' ? { base: scegli(['#7a4a26', '#5b3318', '#8a5a34'], 2), riga: '#e6cd98' } : { base, riga, terzo: scegli(TINTE, 4), finitura: scegli(['opaca', 'opaca', 'lucida', 'lucida', 'scaglie', 'carbonio'], 5), grafica: tipo === 'jet' ? 'paramento' : scegli(['cresta', 'curve', 'lampo', 'fascia', 'schizzi', 'schegge', 'nessuna'], 6), adesivi: Math.floor(c(7) * 3.4), usura: c(8), seme: n } },
    occhiali: { tipo: tipo === 'cuoio' ? 'aviatore' : tipo === 'visiera' ? null : bimbo ? 'cilindro' : scegli(['cilindro', 'sfera', 'sfera', 'aperta', 'calamita', 'gara', 'sopra'], 9), colori: tipo === 'cuoio' ? {} : { fascia: scegli(['#1b1f25', '#f1f3f5', base], 10), scritta: c(10) < 0.34 || base !== '#eef1f4' ? '#f4f6f8' : '#16191e', filo: riga, ...(tipo === 'jet' && { telaio: riga, lente: ARANCIO }) } } }
}

/** Le stesse forme su una testa più piccola di quella del giocatore (che ha il passamontagna): larga = larghezza della testa in metri, da orecchio a orecchio. */
export const misura = (larga = 0.156) => { const k = larga / 0.156; return { scala: new THREE.Vector3(0.885 * k, 0.84 * k, 0.885 * k), su: 0.027 * k } }
/** Casco e occhiali pronti per una testa qualunque: origine al centro della testa. cosa: quello che dà abbina(n); davanti: 1 se il viso guarda +z, −1 se guarda −z. Da lontano: testaLeggera() di src/folla.js. */
export function vestiTesta({ casco: c, occhiali: o }, { larga = 0.156, dettaglio = 1, davanti = 1 } = {}) {
  const g = new THREE.Group(), m = misura(larga); if (c) g.add(casco(c.tipo, c.colori, dettaglio)); if (o?.tipo) g.add(occhiali(o.tipo, o.colori, dettaglio, { casco: c?.tipo ?? 'monte', dove: o.dove }))
  g.scale.copy(m.scala); g.position.y = m.su; const fuori = new THREE.Group(); fuori.add(g); if (davanti > 0) g.rotation.y = Math.PI; return fuori
}
