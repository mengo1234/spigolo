// Il volante di chi guida, da mezzo metro: corona in pelle con la presa forata, il poggiapollici e le cuciture incrociate, razze sagomate coi tasti, cuscino dell'airbag, piantone e leve.
// Prende il posto di quello dell'abitacolo solo sull'auto (o sul gatto) che stai guidando. Nessun marchio: lo stemma è il profilo di una cima.
//   volanteVero(W, luce)  → { g (gira col volante), fermo (piantone e leve), togli() }   W: { volante: { o, y, z, r, pende } }
import * as THREE from 'three'
import { Bozza, COSA, materiaFine } from './materie-dentro.js'
import { direzioneLeva } from './presa-volante.js'

export const TUBO = 0.0155
const PI = Math.PI, R0 = PI / 180, lim = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { const t = lim((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }, camp = (x, s) => Math.exp(-((x / s) ** 2))
const NERA = [0.026, 0.026, 0.028], FORATA = [0.03, 0.03, 0.032], SCURA = [0.02, 0.021, 0.023], PIANO = [0.006, 0.006, 0.007], SATIN = [0.42, 0.43, 0.45], FILO = [0.36, 0.35, 0.33]
/** Un contorno ad angoli tondi: a, b mezze misure, n quanto è squadrato, tr quanto si allarga in alto. */
const squadro = (a, b, n = 4, tr = 0) => (u) => { const w = u * 2 * PI, c = Math.cos(w), s = Math.sin(w), y = Math.sign(s) * Math.abs(s) ** (2 / n) * b; return [Math.sign(c) * Math.abs(c) ** (2 / n) * a * (1 + tr * y / b), y] }

let FOGLIO = null
const ICONE = ['piu', 'meno', 'avanti', 'indietro', 'telefono', 'voce', 'velocita', 'annulla', 'ok', 'pagina', 'fari', 'tergi', 'airbag', 'res', 'set', 'clacson']
/** I simboli dei tasti: sedici caselle 4 × 4, bianco su nero. */
function simboli() {
  if (FOGLIO) return FOGLIO; const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512); g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 8; g.lineCap = g.lineJoin = 'round'
  const linea = (...L) => { g.beginPath(); for (const [i, [x, y]] of L.entries()) i ? g.lineTo(x, y) : g.moveTo(x, y); g.stroke() }, testo = (t, px) => { g.font = `700 ${px}px system-ui, "Segoe UI", Roboto, Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 0, 2) }, arco = (x, y, r, a, b) => { g.beginPath(); g.arc(x, y, r, a, b); g.stroke() }
  const D = { piu: () => { linea([-26, 0], [26, 0]); linea([0, -26], [0, 26]) }, meno: () => linea([-26, 0], [26, 0]), avanti: () => { for (const x of [-20, 6]) { g.beginPath(); g.moveTo(x, -20); g.lineTo(x + 22, 0); g.lineTo(x, 20); g.fill() } linea([34, -20], [34, 20]) }, indietro: () => { for (const x of [20, -6]) { g.beginPath(); g.moveTo(x, -20); g.lineTo(x - 22, 0); g.lineTo(x, 20); g.fill() } linea([-34, -20], [-34, 20]) },
    telefono: () => { g.lineWidth = 15; g.beginPath(); g.arc(14, -14, 38, PI * 0.56, PI * 0.94); g.stroke(); linea([-23, -6], [-16, -20]); linea([4, 24], [18, 16]) }, voce: () => { g.beginPath(); g.roundRect(-11, -34, 22, 40, 11); g.fill(); arco(0, -4, 22, 0, PI); linea([0, 18], [0, 32]) }, velocita: () => { arco(0, 8, 30, PI * 0.9, PI * 2.1); linea([0, 8], [15, -10]); linea([-38, -26], [-26, -16]) }, annulla: () => { arco(0, 0, 28, 0, 7); linea([-19, 19], [19, -19]) }, ok: () => testo('OK', 44), pagina: () => { for (const y of [-18, 0, 18]) linea([-26, y], [26, y]) },
    fari: () => { g.beginPath(); g.moveTo(-4, -24); g.quadraticCurveTo(-42, 0, -4, 24); g.closePath(); g.stroke(); for (const y of [-20, -7, 7, 20]) linea([10, y], [38, y]) }, tergi: () => { g.beginPath(); g.moveTo(-40, 14); g.quadraticCurveTo(0, -46, 40, 14); g.lineTo(22, 28); g.quadraticCurveTo(0, 4, -22, 28); g.closePath(); g.stroke(); linea([4, 24], [-14, -18]) }, airbag: () => testo('AIRBAG', 27), res: () => testo('RES', 36), set: () => testo('SET', 36), clacson: () => { linea([-34, 0], [-10, 0]); g.beginPath(); g.moveTo(-10, -9); g.quadraticCurveTo(14, -8, 28, -26); g.lineTo(28, 26); g.quadraticCurveTo(14, 8, -10, 9); g.closePath(); g.fill() } }
  ICONE.forEach((n, i) => { g.save(); g.translate(64 + (i % 4) * 128, 64 + (i >> 2) * 128); g.lineWidth = 8; D[n](); g.restore() })
  FOGLIO = new THREE.CanvasTexture(c); FOGLIO.flipY = false; FOGLIO.anisotropy = 8; FOGLIO.colorSpace = THREE.NoColorSpace; return FOGLIO
}
/** Un simbolo grande `l` metri, in posa. */
const simbolo = (B, nome, l, posa, colore = PIANO) => { const i = ICONE.indexOf(nome), x = (i % 4) / 4, y = (i >> 2) / 4; B.foglio((u, v) => posa([(u - 0.5) * l, (0.5 - v) * l, 0]), 1, 1, { colore, cosa: COSA.stampa, uv: (u, v) => [x + (0.02 + u * 0.96) / 4, y + (0.02 + v * 0.96) / 4], rovescia: true }) }

function ruota(B, R) {
  // ── la corona: angoli dall'alto, + a destra di chi guida
  const cuci = [-122, -58, 58, 122], tagli = [...new Set([...Array.from({ length: 145 }, (_, i) => i * 2.5 - 180), ...cuci.flatMap((c) => [-0.9, -0.45, 0, 0.45, 0.9].map((d) => c + d))])].sort((a, b) => a - b).map((a) => (a + 180) / 360), ang = (u) => (u * 360 - 180) * R0
  const dito = (a) => camp(Math.abs(a / R0) - 60, 9), solco = (a) => cuci.reduce((s, c) => s + camp(a / R0 - c, 0.42), 0), presa = (a) => Math.abs(a / R0) > 58 && Math.abs(a / R0) < 122
  const pelle = (a, w, su = 0) => { const den = 0.5 - 0.5 * Math.cos(w), /* 1 dalla parte del mozzo */ dav = 0.5 + 0.5 * Math.sin(w), r = TUBO + su + 0.0026 * dito(a) * den * dav - 0.0011 * solco(a) - 0.0009 * camp(((w - PI * 0.86 + 3 * PI) % (2 * PI)) - PI, 0.09), t = R + Math.cos(w) * r, z = Math.sin(w) * r; return [Math.sin(a) * t, Math.cos(a) * t, z] }
  // w: 0 fuori, π/2 verso chi guida, π verso il mozzo
  const giri = [...Array.from({ length: 21 }, (_, i) => i / 20), 0.415, 0.43, 0.445].sort((a, b) => a - b)
  B.foglio((v, u) => pelle(ang(v), giri[Math.round(u * 23)] * 2 * PI), 0, 23, { tagli, chiusa: [true, true], colore: (v) => (presa(ang(v)) ? FORATA : NERA), cosa: (v, u) => { const w = giri[Math.round(u * 23)], a = ang(v); return presa(a) && w < 0.38 ? COSA.forata : COSA.pelle }, uv: (v, u) => [ang(v) * R, giri[Math.round(u * 23)] * 2 * PI * TUBO], rovescia: true })
  // le cuciture incrociate, sul fianco verso il mozzo dalla parte di chi guida
  const n = 208; for (let i = 0; i < n; i++) { const a = (i / n * 360 - 180) * R0, e = 0.0026 / R, c0 = PI * 0.86, d = 0.17; if (cuci.some((c) => Math.abs(a / R0 - c) < 0.9)) continue; for (const s of [-1, 1]) B.tubo([pelle(a, c0 + s * d, -0.0003), pelle(a + e * 0.5, c0 + s * d * 0.5, 0.0006), pelle(a + e, c0 + s * 0.01, -0.0002)], 0.00042, 4, { colore: FILO, cosa: COSA.filo }) }
  // ── il guscio dietro il cuscino, e il cuscino
  const orlo = squadro(0.082, 0.066, 3.4, 0.1); B.piastra(orlo, 72, { alto: 0.013, orlo: 0.008, fondo: -0.028, giri: 5, colore: SCURA, cosa: COSA.morbida, posa: ([x, y, z]) => [x, y - 0.004, z] })
  const cus = squadro(0.0745, 0.0585, 3.6, 0.1); B.piastra(cus, 96, { alto: 0.024, orlo: 0.009, bomba: 0.0085, fondo: 0.006, giri: 7, cuore: 12, colore: NERA, cosa: COSA.morbida, posa: ([x, y, z]) => [x, y - 0.004, z - 0.0016 * (camp(y + 0.026 + 0.09 * x * x * 10, 0.0016) * sm(0.066, 0.05, Math.abs(x)))] })
  B.tubo(Array.from({ length: 97 }, (_, i) => { const [x, y] = squadro(0.0778, 0.0618, 3.5, 0.1)(i / 96); return [x, y - 0.004, 0.0125] }), 0.0011, 6, { colore: SATIN, cosa: COSA.satinato })
  // lo stemma: un anello e lo spigolo
  const zS = 0.0318; B.tubo(Array.from({ length: 49 }, (_, i) => [Math.cos(i / 48 * 2 * PI) * 0.0185, Math.sin(i / 48 * 2 * PI) * 0.0185 + 0.002, zS + 0.0002]), 0.0013, 8, { colore: [0.6, 0.61, 0.63], cosa: COSA.cromo, piatto: 0.8 })
  B.piastra(squadro(0.0176, 0.0176, 2), 40, { alto: 0.0004, orlo: 0.0003, fondo: -0.004, giri: 2, cuore: 3, colore: PIANO, cosa: COSA.nero, posa: ([x, y, z]) => [x, y + 0.002, z + zS] })
  { const L = [[-0.0118, -0.0052], [-0.0030, 0.0092], [0.0014, 0.0022], [0.0044, 0.0058], [0.0118, -0.0052], [-0.0118, -0.0052]]; for (let j = 0; j < 5; j++) { const a = L[j], b = L[j + 1]; B.tubo([a, [mix(a[0], b[0], 0.5), mix(a[1], b[1], 0.5)], b].map(([x, y]) => [x, y + 0.002, zS + 0.001]), 0.0009, 6, { colore: [0.62, 0.63, 0.65], cosa: COSA.cromo, tappi: true }) } }
  simbolo(B, 'airbag', 0.024, ([x, y]) => [x, y - 0.049, 0.0222 + 0.0003 * x], NERA)
  // ── le razze di lato: larghe al mozzo, strette alla corona, appena sotto le ore 3 e 9
  for (const s of [-1, 1]) {
    const linea = (t) => { const r = mix(0.052, R - 0.004, t), a = mix(94, 103, sm(0, 1, t)) * R0; return [s * Math.sin(a) * r, Math.cos(a) * r, mix(0.012, 0.001, sm(0.1, 0.95, t))] }, largo = (t) => mix(0.0345, 0.0135, sm(0.05, 0.8, t)) + 0.004 * sm(0.86, 1, t), giro = (t, w, su = 0) => { const p = linea(t), q = linea(t + 0.01), dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), c = Math.cos(w), e = Math.sin(w), h = largo(t) + su; return [p[0] - dy / l * Math.sign(c) * Math.abs(c) ** 0.6 * h * s, p[1] + dx / l * Math.sign(c) * Math.abs(c) ** 0.6 * h * s, p[2] + Math.sign(e) * Math.abs(e) ** 0.7 * (0.0068 + su)] }
    B.foglio((u, v) => giro(v, u * 2 * PI), 28, 18, { colore: SCURA, cosa: COSA.morbida, chiusa: [true, false], rovescia: s < 0 })
    // il pannello nero lucido coi tasti, dentro una cornice satinata
    const q = linea(0.36), P = ([x, y, z]) => { const t = 0.36 + s * x / 0.127, p = linea(t); return [p[0], p[1] + y, p[2] + 0.0066 + z] }, forma = (u) => { const [x, y] = squadro(0.0315, 0.0222, 3.2)(u); return [x, y * (1 - 0.30 * (s * x / 0.0315))] }
    B.piastra(forma, 56, { alto: 0.0014, orlo: 0.001, fondo: -0.004, giri: 3, cuore: 5, colore: PIANO, cosa: COSA.nero, posa: P }); B.tubo(Array.from({ length: 57 }, (_, i) => P([...forma(i / 56).map((v) => v * 1.02), 0.0006])), 0.0009, 6, { colore: SATIN, cosa: COSA.satinato })
    const tasto = (x, y, a, b, nome) => { B.piastra(squadro(a, b, 3.5), 28, { alto: 0.0031, orlo: 0.0008, bomba: -0.0004, fondo: 0, giri: 3, cuore: 3, colore: [0.017, 0.018, 0.02], cosa: [0.42, 0, 0], posa: ([u, v, z]) => P([x + u, y + v, z]) }); simbolo(B, nome, Math.min(a, b) * 2.1, ([u, v]) => P([x + u, y + v, 0.0029]), [0.017, 0.018, 0.02]) }
    const m = -s * 0.004; tasto(m, 0, 0.0062, 0.0056, s > 0 ? 'velocita' : 'ok'); tasto(m, 0.0128, 0.0088, 0.0046, s > 0 ? 'res' : 'piu'); tasto(m, -0.0128, 0.0088, 0.0046, s > 0 ? 'set' : 'meno'); tasto(m - 0.0148, 0, 0.0056, 0.0084, s > 0 ? 'annulla' : 'indietro'); tasto(m + 0.0148, 0, 0.0056, 0.0084, s > 0 ? 'telefono' : 'avanti')
  }
  // ── la razza di sotto: due bracci satinati che si aprono verso la corona
  for (const s of [-1, 1]) { const L = Array.from({ length: 13 }, (_, i) => { const t = i / 12; return [s * mix(0.021, 0.036, t * t), -mix(0.058, Math.sqrt(R * R - 0.036 ** 2) - 0.003, t), mix(0.010, 0.001, sm(0, 1, t))] }); B.tubo(L, (t) => mix(0.0088, 0.0068, sm(0, 0.7, t)) + 0.0022 * sm(0.85, 1, t), 14, { colore: SATIN, cosa: COSA.satinato, piatto: 0.55 }); B.tubo(L.slice(1, -1).map(([x, y, z]) => [x, y, z + 0.0042]), 0.0016, 6, { colore: PIANO, cosa: COSA.nero }) }
}
/** Il volantino da lavoro del gatto delle nevi: gomma liscia con le tacche sotto, tre razze di lamiera coi fori, coperchio col clacson e il pomello per girarlo in fretta. */
function volantino(B, R) {
  const giri = 20, gomma = (a, w) => { const tacca = Math.max(0, Math.cos(a * 60)) ** 4 * Math.max(0, -Math.sin(w)) * 0.0010, r = TUBO - tacca, t = R + Math.cos(w) * r; return [Math.sin(a) * t, Math.cos(a) * t, Math.sin(w) * r] }
  B.foglio((u, v) => gomma(u * 2 * PI, v * 2 * PI), 300, giri, { chiusa: [true, true], colore: [0.028, 0.029, 0.031], cosa: COSA.gomma, uv: (u, v) => [u * 2 * PI * R, v * 2 * PI * TUBO], rovescia: true })
  for (const g of [62, 180, 298]) { const a = g * R0, e = [Math.sin(a), Math.cos(a)], n = [-e[1], e[0]], r0 = 0.026, r1 = R - 0.006, largo = (t) => mix(0.021, 0.0145, sm(0, 0.9, t)), alto = (t) => mix(-0.010, 0, sm(0.15, 0.95, t))
    const banda = (z) => (u, v) => { const r = mix(r0, r1, u), q = (v - 0.5) * 2 * largo(u); return [e[0] * r + n[0] * q, e[1] * r + n[1] * q, alto(u) + z * (1 - Math.abs(v - 0.5) ** 6 * 20)] }
    for (const [z, rov] of [[0.0021, false], [-0.0021, true]]) B.foglio(banda(z), 14, 8, { colore: SATIN, cosa: COSA.satinato, rovescia: rov }); for (const [t, l] of [[0.42, 0.0076], [0.62, 0.0062], [0.79, 0.0048]]) { const r = mix(r0, r1, t); B.piastra(squadro(l, l, 2), 24, { alto: 0.0004, orlo: 0.0003, fondo: -0.0002, giri: 2, cuore: 2, colore: [0.004, 0.004, 0.005], cosa: COSA.gomma, posa: ([x, y, z]) => [e[0] * r + x, e[1] * r + y, alto(t) + 0.0022 + z] }); B.tubo(Array.from({ length: 25 }, (_, i) => [e[0] * r + Math.cos(i / 12 * PI) * l, e[1] * r + Math.sin(i / 12 * PI) * l, alto(t) + 0.0026]), 0.0007, 5, { colore: SATIN, cosa: COSA.satinato }) } }
  B.piastra(squadro(0.043, 0.043, 2.3), 64, { alto: 0.010, orlo: 0.007, fondo: -0.026, giri: 6, cuore: 4, colore: SCURA, cosa: COSA.morbida }); B.piastra(squadro(0.0315, 0.0315, 2), 56, { alto: 0.0165, orlo: 0.004, bomba: 0.0025, fondo: 0.006, giri: 5, cuore: 6, colore: [0.022, 0.022, 0.024], cosa: COSA.gomma }); simbolo(B, 'clacson', 0.026, ([x, y]) => [x, y, 0.0192 - (x * x + y * y) * 2.2], [0.022, 0.022, 0.024])
  for (let i = 0; i < 3; i++) { const a = (i * 120 + 2) * R0; B.piastra(squadro(0.0032, 0.0032, 2), 12, { alto: 0.0022, orlo: 0.0008, fondo: 0, giri: 2, cuore: 2, colore: SATIN, cosa: COSA.satinato, posa: ([x, y, z]) => [Math.sin(a) * 0.0375 + x, Math.cos(a) * 0.0375 + y, 0.0088 + z] }) }
  const p = [Math.sin(42 * R0) * R, Math.cos(42 * R0) * R]; B.tubo([[p[0], p[1], 0.010], [p[0], p[1], 0.030]], 0.0062, 14, { colore: SATIN, cosa: COSA.satinato, asse: [1, 0, 0] }); B.tubo(Array.from({ length: 15 }, (_, i) => [p[0], p[1], 0.028 + i * 0.0026]), (t) => 0.0195 * Math.sqrt(Math.max(0.03, 1 - (t * 1.75 - 0.80) ** 2)), 28, { colore: [0.024, 0.024, 0.026], cosa: COSA.morbida, tappi: true, asse: [1, 0, 0] })
}
/** Sotto il volantino: il soffietto e la levetta che lo inclina. */
function colonna(B) {
  B.tubo(Array.from({ length: 41 }, (_, i) => [0, 0, -0.024 - i * 0.0019]), (t) => 0.031 + 0.006 * t + 0.0032 * Math.cos(t * 2 * PI * 7), 32, { colore: [0.018, 0.018, 0.02], cosa: COSA.gomma, asse: [1, 0, 0] })
  B.tubo([[0.03, -0.012, -0.075], [0.07, -0.02, -0.078], [0.098, -0.022, -0.074]], 0.0046, 10, { colore: SATIN, cosa: COSA.satinato }); B.tubo([[0.092, -0.022, -0.075], [0.104, -0.0225, -0.073], [0.122, -0.023, -0.071]], (t) => 0.0078 + 0.0014 * Math.sin(t * PI), 14, { colore: [0.30, 0.035, 0.02], cosa: COSA.morbida, tappi: true })
}
/** La leva della lama: z lungo la leva dal perno, y verso chi guida, x alla sua destra. Asta, impugnatura liscia dove chiude la mano, testa coi pulsanti e il bilanciere sotto il pollice. */
function manopolaLama(B) {
  const D = (z) => [0, 0, z], tondo = { asse: [1, 0, 0] }, nera = { colore: [0.022, 0.023, 0.025], cosa: COSA.morbida, ...tondo }
  B.tubo([D(0.006), D(0.075)], 0.0098, 16, { colore: SATIN, cosa: COSA.satinato, ...tondo }); B.tubo(Array.from({ length: 9 }, (_, i) => D(0.058 + i * 0.0022)), (t) => 0.0125 + 0.0125 * Math.sin(Math.min(1, t * 1.5) * PI / 2), 28, { ...nera, tappi: true })
  B.tubo(Array.from({ length: 13 }, (_, i) => D(0.072 + i * 0.0078)), 0.0188, 28, { ...nera, cosa: COSA.gomma }); for (let i = 0; i < 9; i++) B.tubo([D(0.083 + i * 0.0078), D(0.0852 + i * 0.0078)], 0.0191, 28, { colore: [0.014, 0.014, 0.015], cosa: COSA.gomma, ...tondo })
  const testa = (t) => mix(0.0188, 0.0262, sm(0, 0.35, t)) * Math.sqrt(Math.max(0.02, 1 - Math.max(0, (t - 0.62) / 0.40) ** 2.4)), L = Array.from({ length: 19 }, (_, i) => { const t = i / 18; return [0.002 * t, -0.006 * t * t, 0.164 + 0.052 * t] }); B.tubo(L, testa, 32, { ...nera, piatto: 0.92, tappi: true })
  // la faccia verso il pollice, coi comandi della lama e della fresa
  const su = ([x, y, z]) => [x, 0.0215 + z - 0.004 + y * -0.30, 0.190 + y]; B.piastra(squadro(0.0185, 0.0165, 3), 40, { alto: 0.0062, orlo: 0.0016, fondo: -0.006, giri: 3, cuore: 4, colore: PIANO, cosa: COSA.nero, posa: su, rovescia: true })
  const tasto = (x, y, a, b, c, h = 0.0098) => B.piastra(squadro(a, b, 2.6), 24, { alto: h, orlo: 0.0011, bomba: -0.0006, fondo: 0.005, giri: 3, cuore: 3, colore: c, cosa: [0.4, 0, 0], posa: ([u, v, z]) => su([x + u, y + v, z]), rovescia: true })
  tasto(-0.0098, 0.0072, 0.0046, 0.0046, [0.62, 0.32, 0.02]); tasto(0.0098, 0.0072, 0.0046, 0.0046, [0.30, 0.31, 0.32]); tasto(0, -0.0082, 0.0046, 0.0046, [0.42, 0.03, 0.02]); tasto(0, 0.0052, 0.0036, 0.0078, [0.05, 0.052, 0.056], 0.0115); tasto(-0.0108, -0.0078, 0.0030, 0.0030, [0.05, 0.30, 0.10]); tasto(0.0108, -0.0078, 0.0030, 0.0030, [0.30, 0.31, 0.32])
}
/** Piantone e leve: stanno fermi mentre il volante gira. */
function piantone(B) {
  const giro = (u, v) => { const w = u * 2 * PI, k = sm(0, 0.25, v), n = 3.2, c = Math.cos(w), s = Math.sin(w); return [Math.sign(c) * Math.abs(c) ** (2 / n) * mix(0.046, 0.062, k) * (1 + 0.012 * v), Math.sign(s) * Math.abs(s) ** (2 / n) * mix(0.040, 0.050, k) - 0.004 - 0.03 * v * v, -0.027 - v * 0.2] }
  B.foglio(giro, 48, 12, { colore: SCURA, cosa: COSA.morbida, chiusa: [true, false], uv: (u, v) => [u * 0.33, v * 0.2] }); B.piastra((u) => giro(u, 0).slice(0, 2), 48, { alto: 0, orlo: 0.003, fondo: -0.003, giri: 3, cuore: 2, colore: SCURA, cosa: COSA.morbida, posa: ([x, y, z]) => [x, y, z - 0.027] })
  for (const s of [-1, 1]) B.tubo(Array.from({ length: 8 }, (_, i) => { const p = giro(s > 0 ? 0 : 0.5, i / 7); return [p[0] + s * 0.0003, p[1], p[2]] }), 0.0008, 5, { colore: [0.004, 0.004, 0.004], cosa: COSA.gomma })
  for (const s of [-1, 1]) {
    const L = (t) => [s * mix(0.045, 0.168, t), 0.012 + 0.024 * t + 0.006 * t * t, -0.062 + 0.014 * sm(0.2, 1, t)], tratto = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => L(mix(a, b, i / n))), r = (t) => mix(0.0105, 0.0072, sm(0, 0.5, t)) + 0.0014 * sm(0.55, 0.75, t)
    B.tubo(tratto(0, 0.6, 10), (t) => r(t * 0.6), 14, { colore: SCURA, cosa: COSA.morbida, piatto: 0.72 }); B.tubo(tratto(0.605, 0.625, 1), 0.0084, 14, { colore: SATIN, cosa: COSA.satinato, piatto: 0.72 })
    B.tubo(tratto(0.63, 0.98, 8), (t) => 0.0088 + 0.0006 * Math.sin(t * PI), 14, { colore: SCURA, cosa: COSA.morbida, piatto: 0.74, tappi: true }); for (let i = 0; i < 5; i++) { const t = 0.86 + i * 0.022; B.tubo(tratto(t, t + 0.006, 1), 0.0098, 12, { colore: [0.012, 0.012, 0.013], cosa: COSA.gomma, piatto: 0.74 }) }
    const c = L(0.74); simbolo(B, s < 0 ? 'fari' : 'tergi', 0.012, ([x, y]) => [c[0] + x, c[1] + y * 0.8 + 0.0246 * x * s, c[2] + 0.0074], SCURA)
  }
}
const CASA = new THREE.Matrix4()
export function volanteVero(M, luce) {
  const W = M.volante, c = Math.cos(W.pende), s = Math.sin(W.pende), m = materiaFine(luce); luce.u.tStampe.value = simboli(); CASA.makeBasis(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, c, s), new THREE.Vector3(0, s, -c)).setPosition(W.o, W.y, W.z)
  const A = new Bozza(), B = new Bozza(); if (M.leva) { volantino(A, W.r); colonna(B) } else { ruota(A, W.r); piantone(B) } const g = A.maglia(m), fermo = B.maglia(m); for (const o of [g, fermo]) { o.matrixAutoUpdate = false; o.matrix.copy(CASA); o.name = 'volante-vero' }
  let leva = null, muovi = () => {}
  if (M.leva) { const D = new Bozza(), L = M.leva, X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(); manopolaLama(D); leva = D.maglia(m); leva.matrixAutoUpdate = false; leva.name = 'leva-lama'
    muovi = (l) => { direzioneLeva(L, l?.a, l?.b, Z); Y.set(0, 0, -1).addScaledVector(Z, Z.z).normalize(); X.crossVectors(Y, Z); leva.matrix.makeBasis(X, Y, Z).setPosition(...L.perno); leva.matrixWorldNeedsUpdate = true }; muovi() }
  return { g, fermo, leva, muovi, m, togli() { for (const o of [g, fermo, leva]) if (o) { o.removeFromParent(); o.geometry.dispose() } m.dispose() } }
}
