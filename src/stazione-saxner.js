// Saxner a valle, il tragitto dalla pista all'imbarco: portale, corsie, cartelli, condotte e pluviali fatti pezzo per pezzo.
// stazioni.js mette `C.vera` solo su questa stazione e salta i pezzi generici corrispondenti: le altre restano come sono.
// Misure dei tubi da edilizia comune (48, 80, 140 mm); la posizione di portale e corsie è quella di prima, i dettagli sono stimati.
import * as THREE from 'three'
import { FERRI, Tubi, fine } from './tubi-stazione.js'
import { Cartelli } from './cartelli-stazione.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { gronda } from './finiture.js'
import { lettere3D, misura } from './lettere.js'

const PI = Math.PI, DIST = 2.5, box = (w, h, d) => new THREE.BoxGeometry(w, h, d), v3 = (...p) => new THREE.Vector3(...p), D45 = Math.SQRT1_2
const ROSSO = { k: 'lucido', c: 0xcf241d }, STAFFA = { k: 'metallo', c: 0x9aa3ab }

/** porte: [x, z, raggio] dove si entra: lì la neve è calpestata e non ammucchiata.
 *  zT: il centro del tamburo; portale, tinta delle bande e metri di corsia cambiano da stazione a stazione. */
export function vera(C, porte = [], { zT = 2.2, portale = portaleSaxner, tinta = ROSSO, coda = 4 } = {}) {
  const T = new Tubi(C), K = new Cartelli(C, T)
  return (C.vera = { T, K, dossi: [], coda, tinta, portale: () => portale(C),
    varco: (x, z) => porte.reduce((q, [a, b, r]) => q * liscio(r * 0.45, r, Math.hypot(x - a, z - b)), 1),
    /** Quanto la neve riportata copre le orme in un punto: 1 = solo orme, 0 = solo neve pulita. */
    scoperto(x, z) { let q = 1; for (const f of this.dossi) q = Math.min(q, 1 - liscio(0.004, 0.045, f(x, z))); return q },
    chiudi(targhe) {
    // il comando d'emergenza sta sul tamburo tondo: si gira con lui invece di restare staccato
    K.avvisi(targhe.map((q) => { if (q.tipo !== 58) return { ...q, y: q.y > 4.8 ? q.y + 0.003 : q.y, dietro: Math.abs(Math.abs(q.x) - 1.8) < 0.01 ? 0.021 : q.tipo === 56 ? 0.012 : 0.0028 }; const g = Math.asin(q.x / 1.78); return { ...q, x: 1.79 * Math.sin(g), z: zT + 1.79 * Math.cos(g), ry: g, dietro: 0.018 } })); targhe.length = 0
    T.chiudi(); return K.chiudi()
  } })
}
/** Un palo tondo su plinto, piastra e tirafondi. Torna la quota del suolo. */
function palo(C, nome, x, z, r, alto, { lato = r * 2 + 0.2, plinto = [0.55, 0.25] } = {}) {
  const { T } = C.vera, s = C.suolo(x, z), [p, h] = plinto; C.add([[new RoundedBoxGeometry(p, h + 1.6, p, 2, 0.05), x, s + h / 2 - 0.8, z]], C.cemento); C.cumulo(x, z, p + 0.95, p + 0.95, 0.17); C.blocco(x, z, p, p)
  T.piastra(x, s + plinto[1], z, r, { lato, grosso: false }); T.tubo(nome, [[x, s + plinto[1] - 0.05, z], [x, alto, z]], r, { grosso: true, lati: fine() ? 20 : 12, capi: ['terra', 'tappo'], regge: 'plinto' }); return s
}

/** Il portale: due pali, il traliccio, l'insegna a lettere scatolate con bordo e retro, i faretti con la loro linea elettrica, gli obblighi sui pali. */
export function portaleSaxner(C, z = 16.4) {
  const { T, K } = C.vera, X = [-DIST - 4.16, -DIST + 4.16], r = 0.07, y0 = Math.min(C.suolo(X[0], z), C.suolo(X[1], z)), yb = y0 + 2.98, ya = y0 + 3.86, rc = 0.04
  for (const [i, x] of X.entries()) palo(C, 'palo del portale ' + (i + 1), x, z, r, y0 + 4.02)
  for (const [n, y] of [['basso', yb], ['alto', ya]]) T.tubo('corrente ' + n, [[X[0] + r - 0.004, y, z], [X[1] - r + 0.004, y, z]], rc, { grosso: true, lati: fine() ? 16 : 10, capi: ['saldato', 'saldato'] })
  const n = 10, passo = (X[1] - X[0] - 0.3) / n
  for (let k = 0; k < n; k++) { const a = X[0] + 0.15 + k * passo, b = a + passo, su = k % 2; T.tubo('diagonale ' + k, [[a + 0.03, su ? ya - rc * 0.8 : yb + rc * 0.8, z], [b - 0.03, su ? yb + rc * 0.8 : ya - rc * 0.8, z]], 0.017, { lati: 8, capi: ['saldato', 'saldato'] }) }
  { // l'insegna: lamiera bianca col telaio, dietro quattro montanti stretti ai correnti
    const L = 5.6, H = 0.95, y = y0 + 3.43, zp = z + 0.0855, zf = zp + 0.015
    C.add([[box(L, H, 0.03), -DIST, y, zp]], C.bianco); C.add([...[-1, 1].flatMap((s) => [[box(L + 0.012, 0.034, 0.042), -DIST, y + s * (H / 2 - 0.011), zp], [box(0.034, H - 0.056, 0.0415), -DIST + s * (L / 2 - 0.011), y, zp]])], STAFFA, false)
    const m = []; for (const u of [-2.45, -0.82, 0.82, 2.45]) { m.push([box(0.05, H - 0.07, 0.034), -DIST + u, y, z + 0.0545]); for (const q of [yb, ya]) T.collare(v3(-DIST + u, q, z), v3(1, 0, 0), rc, { w: 0.062, m: FERRI.dado, verso: [0, 1, 0] }) } C.minuto(m, STAFFA)
    C.scritta('Saxner', `Seggiovia 6 posti · 6er-Sesselbahn${C.quote}`, 5.3, -DIST, y, zf - 0.032, 0)
    K.lista.push({ nome: 'insegna del portale', zona: null, centro: [-DIST, y, zf], giro: 0, w: L, h: H, su: 'pali', pali: [[-DIST - 2.45, yb, z, rc], [-DIST + 2.45, yb, z, rc]], dietro: 0.03, sp: 0.03 })
  }
  // i faretti e la loro linea: dal plinto lungo il palo, una scatola in cima, poi sul corrente
  for (const [i, u] of [-2.2, 2.2].entries()) { const a = -DIST + u
    T.tubo('braccio del faretto ' + (i + 1), [[a, ya + rc * 0.6, z], [a, y0 + 4.24, z + 0.02], [a, y0 + 4.3, z + 0.6], [a, y0 + 4.15, z + 0.81]], 0.018, { R: 0.12, lati: 8, capi: ['saldato', 'dentro'] })
    C.minuto([[box(0.62, 0.05, 0.15), a, y0 + 4.13, z + 0.82, -0.35], [box(0.64, 0.008, 0.18), a, y0 + 4.163, z + 0.815, -0.35], ...[-2, -1, 0, 1, 2].map((k) => [box(0.012, 0.03, 0.13), a + k * 0.1 + 0.05, y0 + 4.18, z + 0.81, -0.35])], C.scuro); C.minuto([[box(0.54, 0.012, 0.09), a, y0 + 4.1, z + 0.805, -0.35]], C.luce); C.lume(a, y0 + 4.05, z + 0.8, 2.1, '#fff0d6', { giu: 1, forza: 1.7 }) }
  const q = 0.081 * D45, s = C.suolo(X[1], z); T.guaina('linea del portale, palo', [[X[1] - q, s + 0.15, z - q], [X[1] - q, ya - 0.03, z - q]], 0.011, { verso: [D45, 0, D45], ogni: 0.9 }); T.pressacavo(v3(X[1] - q, ya - 0.06, z - q), v3(0, -1, 0), 0.011)
  C.minuto([[box(0.16, 0.12, 0.07), X[1] - 0.12, ya, z - 0.07], [box(0.1, 0.09, 0.06), -DIST + 2.2, ya, z - 0.066]], STAFFA)
  T.guaina('linea del portale, corrente', [[X[1] - 0.17, ya, z - 0.0512], [-DIST - 2.12, ya, z - 0.0512], [-DIST - 2.2, ya + 0.07, z]], 0.011, { verso: [0, 0, 1], ogni: 0.8, R: 0.04, capi: ['dentro', 'dentro'] })
  // quel che si deve fare sulla seggiovia, due per palo
  for (const [x, su, giu] of [[X[0], 'barra', 'punte'], [X[1], 'bimbo', 'zaino']]) for (const [zona, y] of [[su, 2.36], [giu, 1.68]]) K.metti(zona, x, y0 + y, z + 0.115, 0, { w: 0.47, h: 0.615, pali: [[0, -0.115, r]] })
}

/** Il portale di Rinneralm: due ritti e una trave di larice nelle scarpe di ferro, saette, l'insegna appesa sotto e una barra di luce. */
export function portaleLarice(C, z = 16.4) {
  const { T, K } = C.vera, X = [-DIST - 4.16, -DIST + 4.16], y0 = Math.min(C.suolo(X[0], z), C.suolo(X[1], z)), a = 0.1, yt = y0 + 3.86, h = 0.32, sotto = yt - h / 2
  const legno = (w, k, d) => new RoundedBoxGeometry(w, k, d, 1, 0.012), ferro = [], dadi = [], P = 0.62
  for (const [i, x] of X.entries()) {
    const s = C.suolo(x, z), base = s + 0.36, d = i ? -1 : 1; C.add([[new RoundedBoxGeometry(P, 1.86, P, 2, 0.05), x, s + 0.26 - 0.93, z]], C.cemento); C.cumulo(x, z, P + 0.95, P + 0.95, 0.17); C.blocco(x, z, P, P)
    C.add([[legno(2 * a, sotto - base + 0.01, 2 * a), x, (sotto + base) / 2, z]], C.larice)
    ferro.push([box(0.34, 0.014, 0.34), x, s + 0.266, z], [box(0.05, 0.1, 0.05), x, s + 0.315, z], [box(0.24, 0.012, 0.24), x, base - 0.006, z]); for (const l of [-1, 1]) { ferro.push([box(0.008, 0.3, 0.13), x + l * (a + 0.004), base + 0.14, z]); for (const v of [0.08, 0.22]) dadi.push([new THREE.CylinderGeometry(0.014, 0.014, 0.012, 6), x + l * (a + 0.013), base + v, z, 0, 0, PI / 2]); for (const m of [-1, 1]) dadi.push([new THREE.CylinderGeometry(0.013, 0.013, 0.024, 6), x + l * 0.135, s + 0.284, z + m * 0.135]) }
    // la saetta, dal ritto alla trave, e la squadra imbullonata sul retro
    const L = 0.78, c = L * D45 / 2; C.add([[legno(0.11, L + 0.1, 0.12), x + d * (a + c), sotto - c, z, 0, 0, -d * PI / 4]], C.larice3)
    ferro.push([box(0.15, 0.44, 0.008), x, sotto - 0.05, z - a - 0.004]); for (const v of [-0.2, -0.1, 0.06, 0.13]) dadi.push([new THREE.CylinderGeometry(0.013, 0.013, 0.012, 6), x, sotto + v, z - a - 0.013, PI / 2])
  }
  const larga = X[1] - X[0] + 0.9; C.add([[legno(larga, h, 0.2), -DIST, yt, z]], C.larice); C.minuto([[box(larga + 0.06, 0.012, 0.27), -DIST, yt + h / 2 + 0.006, z], ...[-1, 1].map((l) => [box(larga + 0.06, 0.04, 0.008), -DIST, yt + h / 2 - 0.012, z + l * 0.131])], STAFFA) // la scossalina che ripara la trave
  C.add([[new RoundedBoxGeometry(larga - 0.4, 0.09, 0.22, 2, 0.04), -DIST - 0.12, yt + h / 2 + 0.05, z]], C.neve)
  { // l'insegna, appesa con tre bandelle
    const L = 5.0, H = 0.86, y = sotto - 0.09 - H / 2, zf = z + 0.0155; C.add([[box(L, H, 0.03), -DIST, y, z]], C.bianco); C.add([-1, 1].flatMap((s) => [[box(L + 0.012, 0.034, 0.042), -DIST, y + s * (H / 2 - 0.011), z], [box(0.034, H - 0.056, 0.0415), -DIST + s * (L / 2 - 0.011), y, z]]), STAFFA, false)
    for (const u of [-2, 0, 2]) { ferro.push([box(0.06, 0.38, 0.006), -DIST + u, sotto - 0.05, z - 0.024], [box(0.06, 0.006, 0.09), -DIST + u, sotto - 0.003, z - 0.06]); for (const v of [-0.13, -0.2]) dadi.push([new THREE.CylinderGeometry(0.009, 0.009, 0.008, 6), -DIST + u, sotto + v, z - 0.031, PI / 2]) }
    C.scritta('Rinneralm', `Seggiovia 6 posti · 6er-Sesselbahn${C.quote}`, 4.7, -DIST, y, zf - 0.0005, 0)
    K.lista.push({ nome: 'insegna del portale', zona: null, centro: [-DIST, y, zf], giro: 0, w: L, h: H, su: 'appeso', ganci: [-2, 0, 2].map((u) => [-DIST + u, sotto - 0.02, z - 0.024]), dietro: 0.03, sp: 0.03 })
  }
  // la barra di luce sotto la trave, con la linea che sale dietro il ritto
  C.minuto([[box(4.7, 0.05, 0.07), -DIST, sotto + 0.05, z + 0.137]], C.scuro); C.minuto([[box(4.6, 0.01, 0.045), -DIST, sotto + 0.0215, z + 0.139]], C.luce); for (const u of [-1.6, 1.6]) C.lume(-DIST + u, sotto - 0.05, z + 0.3, 2.0, '#fff0d6', { giu: 1, forza: 1.5 })
  const s = C.suolo(X[1], z), v = z - a - 0.0118; T.guaina('linea del portale, ritto', [[X[1] - 0.085, s + 0.15, v], [X[1] - 0.085, sotto - 0.32, v]], 0.011, { verso: [0, 0, 1], ogni: 0.7 }); T.pressacavo(v3(X[1] - 0.085, sotto - 0.35, v), v3(0, -1, 0), 0.011); ferro.push([box(0.1, 0.1, 0.05), X[1] - 0.052, sotto - 0.3, z - a - 0.026])
  C.minuto(ferro, STAFFA); C.minuto(dadi, { k: 'metalloD', c: 0x7c858d })
  for (const [x, su, giu] of [[X[0], 'bimbo', 'barra'], [X[1], 'zaino', 'punte']]) for (const [zona, y] of [[su, 2.3], [giu, 1.64]]) K.metti(zona, x, y0 + y, z + a + 0.0225, 0, { w: 0.45, h: 0.589, muro: 0.022 })
}

/** Le corsie della coda: tubo da 48 a doppio corrente, i capi curvi scendono nei manicotti, bande rosse. `x`: dove stanno; z0…z1 dai varchi alla pista. */
export function corsie(C, x, z0, z1) {
  const { T, tinta } = C.vera, r = 0.024, zm = (z0 + z1) / 2
  const manicotto = (a, z) => { const y = C.suolo(a, z); C.minuto([[new THREE.CylinderGeometry(0.036, 0.04, 0.34, 14), a, y - 0.06, z]], STAFFA); C.piede(a, z, 0.12, 0.12) }
  const banda = (p, t) => T.metti(T.posa(new THREE.CylinderGeometry(r + 0.0012, r + 0.0012, 0.14, fine() ? 16 : 10, 1, true).rotateX(PI / 2), p, t), tinta, { ombra: false })
  x.forEach((a, i) => {
    const y = (z) => C.suolo(a, z), alto = Math.max(y(z0), y(zm), y(z1)) + 1.0, lungo = v3(0, 0, 1), nome = 'corsia ' + (i + 1)
    T.tubo(nome, [[a, y(z0) - 0.25, z0], [a, alto, z0], [a, alto, z1], [a, y(z1) - 0.25, z1]], r, { R: 0.22, capi: ['terra', 'terra'] })
    T.tubo(nome + ', corrente basso', [[a, alto - 0.48, z0 + r * 0.8], [a, alto - 0.48, z1 - r * 0.8]], 0.017, { capi: ['saldato', 'saldato'] })
    T.tubo(nome + ', montante', [[a, y(zm) - 0.25, zm], [a, alto - r * 0.8, zm]], r, { capi: ['terra', 'saldato'] })
    for (const z of [z0, zm, z1]) manicotto(a, z); for (const z of [z0 + 0.6, zm - 0.6, zm + 0.6, z1 - 0.6]) banda(v3(a, alto, z), lungo); for (const z of [z0, z1]) banda(v3(a, y(z) + 0.62, z), v3(0, 1, 0))
    C.G.userData.muri.push({ p: [[a, z0], [a, z1]], tipo: 'ferro', alto: 1.05 })
  })
}

/** I due cartelli su palo: la tessera fuori dalla corsia di sinistra, l'imbarco di fianco al tappeto, oltre il giro delle seggiole. Nessuno dei due sta davanti a chi arriva. */
export function cartelliFila(C) {
  const { T, K } = C.vera, r = 0.03
  for (const [nome, x, z, alto, lista] of [['tessera', -5.42, 14.7, 2.62, [['tessera', 2.36, 0.9, 0.356]]], ['imbarco', -0.02, 7.95, 2.98, [['vieta', 2.62, 0.5, 0.561], ['imbarco', 2.03, 0.7, 0.55]]]]) {
    const s = C.suolo(x, z); T.tubo('palo del cartello ' + nome, [[x, s - 0.4, z], [x, s + alto, z]], r, { capi: ['terra', 'tappo'], regge: 'manicotto', grosso: true })
    C.minuto([[new THREE.CylinderGeometry(0.044, 0.05, 0.4, 14), x, s - 0.05, z]], STAFFA); C.piede(x, z, 0.12, 0.12); C.G.userData.muri.push({ p: [[x - 0.05, z - 0.05], [x + 0.05, z - 0.05], [x + 0.05, z + 0.05], [x - 0.05, z + 0.05]], tipo: 'ferro', alto: 2.4, chiuso: true })
    for (const [zona, y, w, h] of lista) K.metti(zona, x, s + y, z + 0.072, 0, { w, h, pali: [[0, -0.072, r]] })
  }
}

/** La pedana del nastro finita ai bordi: scivoli di gomma che scendono sulla neve invece di un gradino, pettini d'alluminio dove la gomma gira
 *  sul rullo, bulloni sui profili, gomma a coste davanti. w: larghezza del nastro; z0, zN: i due capi. */
export function pedana(C, { xc, w, z0, zN }) {
  const GOMMA = { k: 'opacoD', c: 0x20252a }, COSTE = { k: 'opacoD', c: 0x31373d }, GIALLO = { k: 'opacoD', c: 0xd9a514 }, ALLU = { k: 'metalloD', c: 0xaab2b9 }
  // uno scivolo: dal bordo alto [a, b] scende di fianco per `sporge`, col piede sotto la neve
  const scivoli = [], scivolo = (ax, az, bx, bz, y, nx, nz, sporge) => {
    const n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 1.2)), g = new THREE.BufferGeometry(), pos = []
    for (let k = 0; k < n; k++) { const q = [k / n, (k + 1) / n].map((t) => { const x = ax + (bx - ax) * t, z = az + (bz - az) * t; return [[x, y, z], [x + nx * sporge, Math.min(y - 0.05, C.suolo(x + nx * sporge, z + nz * sporge) - 0.03), z + nz * sporge]] }); pos.push(...q[0][0], ...q[0][1], ...q[1][0], ...q[1][0], ...q[0][1], ...q[1][1]) }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); if (g.attributes.normal.getY(0) < 0) { for (let i = 0; i < pos.length; i += 9) for (let k = 0; k < 3; k++) [pos[i + 3 + k], pos[i + 6 + k]] = [pos[i + 6 + k], pos[i + 3 + k]]; g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals() }
    g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); scivoli.push([g])
  }
  const X = w / 2 + 0.35, a = z0 - 0.25, b = zN + 0.25, M = (w + 1.2) / 2, d = zN + 1.85
  for (const l of [-1, 1]) scivolo(xc + l * X, a, xc + l * X, b, 0.0995, l, 0, 0.34); for (const l of [-1, 1]) scivolo(xc + l * M, b, xc + l * M, d, 0.0595, l, 0, 0.26); scivolo(xc - M, d, xc + M, d, 0.0595, 0, 1, 0.3); scivolo(xc - X, a, xc + X, a, 0.0995, 0, -1, 0.34)
  // gli angoli fra uno scivolo e l'altro: un triangolo dallo spigolo ai due piedi
  const angolo = (x, z, y, lx, lz, sx, sz) => { const piede = (u, v) => [u, Math.min(y - 0.05, C.suolo(u, v) - 0.03), v], q = [piede(x + lx * sx, z), piede(x, z + lz * sz)], g = new THREE.BufferGeometry(); if (lx * lz > 0) q.reverse(); g.setAttribute('position', new THREE.Float32BufferAttribute([x, y, z, ...q[0], ...q[1]], 3)); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(6), 2)); scivoli.push([g]) }
  for (const l of [-1, 1]) { angolo(xc + l * M, d, 0.0595, l, 1, 0.26, 0.3); angolo(xc + l * X, a, 0.0995, l, -1, 0.34, 0.34) }
  scivoli.push([box(2 * M - 0.01, 0.006, d - b - 0.01), xc, 0.0596, (b + d) / 2]) // sul piano sotto si posava la neve e, fra una costa e l'altra, sembrava un passaggio pedonale
  C.add(scivoli, GOMMA, false)
  const ferro = [], bulloni = [], giallo = [], coste = []
  for (const l of [-1, 1]) { giallo.push([box(0.055, 0.006, zN - z0 + 0.3), xc + l * (w / 2 + 0.16), 0.103, (z0 + zN) / 2]); if (fine()) for (let z = z0 + 0.2; z < zN; z += 0.8) bulloni.push([new THREE.CylinderGeometry(0.013, 0.013, 0.008, 6), xc + l * (w / 2 + 0.05), 0.154, z]) }
  for (const [z, v] of [[z0, -1], [zN, 1]]) { ferro.push([box(w, 0.012, 0.13), xc, 0.128, z + v * 0.085]); if (fine()) for (let u = -w / 2 + 0.03; u < w / 2; u += 0.06) ferro.push([box(0.022, 0.006, 0.05), xc + u, 0.133, z - v * 0.002]); if (fine()) for (let u = -w / 2 + 0.15; u < w / 2; u += 0.6) bulloni.push([new THREE.CylinderGeometry(0.011, 0.011, 0.006, 6), xc + u, 0.137, z + v * 0.11]) }
  for (let z = b + 0.1; z < d - 0.04; z += fine() ? 0.085 : 0.17) coste.push([box(2 * M - 0.12, 0.012, 0.032), xc, 0.063, z])
  C.minuto(ferro, ALLU); C.minuto(bulloni, STAFFA); C.minuto(giallo, GIALLO); C.minuto(coste, COSTE)
}

/** Le travi della rulliera in un pezzo, coi giunti a flangia, e il palo in mezzo sulla sua piastra. */
export function traviUscita(C, da, a, tinta) {
  const { T } = C.vera, n = 4
  for (const l of [-1, 1]) {
    const q = (z, h) => [l * (DIST - 0.2), C.corda(z) + h, z], Z = Array.from({ length: n + 1 }, (_, k) => da + (a - da) * k / n), lato = l < 0 ? 'salita' : 'discesa'
    for (const [nome, h, r] of [['trave', 0.42, 0.085], ['corrente', 0.24, 0.04]]) T.tubo(`${nome} della rulliera, ${lato}`, Z.map((z) => q(z, h)), r, { m: tinta, R: 4, grosso: true, capi: ['tappo', 'tappo'], regge: 'traversa del palo', lati: fine() ? 16 : 8 })
    for (let k = 1; k < n; k++) { const A = v3(...q(Z[k] + 0.4, 0.42)), B = v3(...q(Z[k] - 0.4, 0.42)), t = B.sub(A).normalize(); if (Math.abs(Z[k] - (a + 1.3)) > 0.3) T.flangia(v3(...q(Z[k], 0.42)), t, 0.085, { n: 6, orlo: 0.036, m: tinta }) }
    const anime = []; for (let z = da - 0.45; z > a; z -= 0.6) anime.push([box(0.012, 0.13, 0.12), l * (DIST - 0.2), C.corda(z) + 0.315, z]); C.minuto(anime, tinta)
  }
  const z = a + 1.3; T.piastra(0, C.suolo(0, z) + 0.35, z, 0.3, { lato: 0.88, n: 8, tonda: true, m: tinta })
}
/** Le basi flangiate delle due colonne sotto il guscio, le linee elettriche che salgono. */
export function colonne(C) {
  const { T } = C.vera
  T.piastra(0, C.suolo(0, 1.4) + 0.3, 1.4, 0.28, { lato: 0.92, n: 8, tonda: true }); T.piastra(0, C.suolo(0, -7.2) + 0.3, -7.2, 0.27, { lato: 0.9, n: 8, tonda: true })
  for (const [i, r] of [0.016, 0.0125].entries()) { const g = PI * (1.25 + 0.5 * i), d = 0.28 + r + 0.0008, x = Math.cos(g) * d, z = 1.4 + Math.sin(g) * d; T.guaina('linea della colonna ' + (i + 1), [[x, C.suolo(0, 1.4) + 0.2, z], [x, 2.95, z]], r, { verso: [-Math.cos(g), 0, -Math.sin(g)], ogni: 0.62 }) }
}
/** Il nome sui due fianchi: lettere scatolate sui perni invece della decalcomania. */
export function nomeFianchi(C, W) {
  for (const l of [-1, 1]) {
    const z = l > 0 ? -2.2 : -0.8, y = 4.04; // a destra più indietro: davanti ci passa la condotta
    C.scritta('Saxner', `Seggiovia 6 posti${C.quote}`, 5.4, l * (W + 0.005), y, z, l * PI / 2)
    const p = []; for (let u = -1.7; u < 2.3; u += 0.4) for (const h of [3.7, 4.14]) p.push([new THREE.CylinderGeometry(0.008, 0.008, 0.09, 6), l * (W - 0.005), h, z - l * u, 0, 0, PI / 2]); C.minuto(p, STAFFA)
  }
}
/** La condotta bianca che porta i cavi dal guscio alla casetta: gomito a spicchi, flange, collare al guscio, conversa sul tetto, sella col suo palo. */
export function condotta(C, { x, z, w, h }) {
  const { T } = C.vera, r = 0.62, Z = 1.5, xg = 7.4, tetto = C.suolo(x, z) - 0.05 + h + 0.24, lati = fine() ? 32 : 18, B = C.bianco
  T.tubo('condotta bianca', [[3.9, 4.3, Z], [xg, 4.3, Z], [xg, tetto - 0.3, Z]], r, { m: B, R: 0.8, spicchi: 4, lati, grosso: true, capi: ['dentro', 'dentro'] })
  T.tubo('manica nel guscio', [[3.95, 4.3, Z], [4.46, 4.3, Z]], r + 0.028, { m: B, lati, grosso: true, capi: ['dentro', 'dentro'] }); T.metti(T.posa(new THREE.RingGeometry(r - 0.002, r + 0.028, lati), v3(4.46, 4.3, Z), v3(1, 0, 0)), FERRI.gomma, { ombra: false }); T.collare(v3(4.4, 4.3, Z), v3(1, 0, 0), r + 0.028, { w: 0.05, gomma: true, verso: [0, 0, 1] })
  T.flangia(v3(5.05, 4.3, Z), v3(1, 0, 0), r, { n: 16, orlo: 0.06, sp: 0.016, m: B, grosso: true })
  // la conversa: lamiera a cono sul tetto, stretta al tubo da una fascetta sopra la neve
  T.metti(new THREE.CylinderGeometry(r + 0.012, r + 0.27, 0.4, lati, 1, true).translate(xg, tetto + 0.19, Z), STAFFA, { grosso: true }); T.collare(v3(xg, tetto + 0.37, Z), v3(0, 1, 0), r + 0.012, { w: 0.045, gomma: true, verso: [-1, 0, 0] })
  // la sella
  const xs = 5.72; palo(C, 'palo della sella', xs, Z, 0.057, 4.3 - r - 0.06, { plinto: [0.6, 0.22] }); T.collare(v3(xs, 4.3, Z), v3(1, 0, 0), r, { w: 0.16, sp: 0.01, gomma: true, verso: [0, 0, 1] }); C.minuto([[box(0.2, 0.012, 0.36), xs, 4.3 - r - 0.022, Z], ...[-1, 1].map((l) => [box(0.012, 0.16, 0.3), xs + l * 0.075, 4.3 - r - 0.085, Z])], STAFFA)
  { // il nome sulla casetta, fra i vetri e la gronda: pannello sui distanziali, lettere a rilievo
    const X = x - w / 2, y = C.suolo(x, z) - 0.05 + 2.735, f = 0.235, t = 'SAXNER SA6', L = misura(t, 'marca', 0.05) * f + 0.24, zs = 3.1
    C.add([[box(0.022, 0.265, L), X - 0.047, y, zs]], C.bianco, false); C.minuto([-1, 0, 1].flatMap((k) => [-1, 1].map((q) => [new THREE.CylinderGeometry(0.009, 0.009, 0.06, 8), X - 0.018, y + q * 0.1, zs + k * (L / 2 - 0.05), 0, 0, PI / 2])), STAFFA)
    C.add([[lettere3D(t, 'marca', f, 0, 0, 0.016, 0.003, 0.05).translate(0, 0, 0.056), X, y, zs, 0, -PI / 2, 0]], { k: 'lucidoL', c: '#14336b' }, false)
    C.vera.K.lista.push({ nome: 'Saxner SA6', zona: null, centro: [X - 0.058, y, zs], giro: -PI / 2, w: L, h: 0.265, su: 'muro', dietro: 0.058, sp: 0.022 })
  }
}
/** Gronda, pluviale con le staffe e guaine dei quadri della casetta a tetto piano. */
export function scarichiCasetta(C, { x, z, w, d, s, h, verso }) {
  const l = -verso, D = d + 0.7, gx = x + l * ((w + 0.7) / 2 + 0.075), y = s + h + 0.04; gronda(C, [gx, y, z - D / 2], [gx, y, z + D / 2], C.suolo(gx, z + D / 2 - 0.2) - 0.06, [-l, 0]); staffe(C, gx - l * 0.27, x + l * w / 2, z + D / 2 - 0.18, s, y)
  salita(C, 'guaina del quadro, casetta', [x - w * 0.3, z - d / 2 - 0.05], s, s + 1.1, [0, 0, 1])
}
/** Lo stesso per il casotto; k = la parete di dietro. */
export function scarichiCasotto(C, { x, z, w, d, s, h, l0 }) {
  const D = d + 0.5, gx = x - l0 * ((w + 0.5) / 2 + 0.075), y = s + h + 0.1; gronda(C, [gx, y, z - D / 2], [gx, y, z + D / 2], C.suolo(gx, z + D / 2 - 0.2) - 0.06, [l0, 0]); staffe(C, gx + l0 * 0.27, x - l0 * w / 2, z + D / 2 - 0.18, s, y)
  salita(C, 'guaina del quadro, casotto', [x - l0 * (w / 2 + 0.05), z - d * 0.3], s, s + 1.2, [l0, 0, 0])
}
/** Le staffe che tengono il pluviale (raggio 0,04) alla parete. */
function staffe(C, px, muro, z, s, y) {
  const { T } = C.vera, l = Math.sign(px - muro), p = [], corta = Math.abs(px - muro) - 0.04
  for (let h = s + 0.75; h < y - 0.5; h += 0.8) { const Z = Math.min(z, z); T.collare(v3(px, h, Z), v3(0, 1, 0), 0.04, { w: 0.03, sp: 0.004, verso: [0, 0, 1] }); if (corta > 0.004) p.push([box(corta + 0.012, 0.02, 0.024), muro + l * (corta / 2), h, Z]); p.push([box(0.006, 0.09, 0.05), muro + l * 0.003, h, Z]) } C.minuto(p, STAFFA)
}
/** Una guaina che sale da terra a un quadro: manicotto in basso, pressacavo in cima. */
function salita(C, nome, [x, z], s, cima, verso) {
  const { T } = C.vera, r = 0.018; T.guaina(nome, [[x, Math.min(s, C.suolo(x, z)) - 0.25, z], [x, cima + 0.03, z]], r, { verso, ogni: 0.45, m: FERRI.plastica }); T.pressacavo(v3(x, cima, z), v3(0, -1, 0), r)
  C.minuto([[new THREE.CylinderGeometry(0.03, 0.034, 0.3, 12), x, C.suolo(x, z) - 0.02, z]], STAFFA)
}

// ───────── Pareti vissute
const caso = (n) => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v) }
const liscio = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
const rumore = (x) => { const i = Math.floor(x), f = x - i, k = f * f * (3 - 2 * f); return caso(i) * (1 - k) + caso(i + 1) * k }
/** Una pelle a quadretti a 4 mm dalla parete, col suo sporco nei colori dei vertici: ogni pannello ha un tono, sotto la gronda e sotto davanzali e
 *  griglie cola, in basso c'è lo schizzo della neve sporca. A, B: i due capi in pianta, da sinistra a destra visti da fuori; sotto: [u, y, larga, forte] da dove cola. */
export function sporca(C, A, B, y0, y1, m, { passo = 0.4, sotto = [], schizzo = 0.5, seme = 1 } = {}) {
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / L, uz = (B[1] - A[1]) / L, nx = -uz, nz = ux, col = new THREE.Color(), base = new THREE.Color(m.c), sale = new THREE.Color(0x77736a), ruggine = new THREE.Color(0x7d6a55)
  // le colate: ognuna col suo posto, lunghezza, larghezza e forza; mai a passo fisso
  const colate = [...sotto.map(([u, y, w, f]) => ({ u, y, w, f, l: 0.5 + 0.5 * f }))]; for (let u = 0.2 * caso(seme), k = 0; u < L; u += 0.16 + 0.85 * caso(seme + ++k * 1.7) ** 2) colate.push({ u, y: y1, w: 0.018 + 0.05 * caso(seme + k * 2.3), f: 0.12 + 0.5 * caso(seme + k * 3.1) ** 2, l: 0.25 + 1.5 * caso(seme + k * 4.9) ** 2 })
  const U = new Set([0, L]); for (let u = 0; u < L; u += fine() ? 0.23 : 0.34) U.add(u); for (const c of colate) for (const d of [-c.w, 0, c.w]) if (c.u + d > 0 && c.u + d < L) U.add(c.u + d); const us = [...U].sort((a, b) => a - b).filter((u, i, a) => !i || u - a[i - 1] > 0.006 || u === L)
  const righe = fine() ? 9 : 7, H = y1 - y0, pos = [], nor = [], tinte = [], idx = []
  for (const u of us) for (let j = 0; j <= righe; j++) {
    const t = j / righe, y = y0 + H * (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2), p = Math.floor(u / passo + 0.001), g = 0.965 + 0.05 * caso(seme * 7 + p * 5.1); let s = 0, r = 0
    for (const c of colate) { const d = Math.abs(u - c.u) / c.w, giu = c.y - y; if (d < 1.6 && giu > -0.02) s += c.f * Math.exp(-d * d * 1.6) * (1 - liscio(c.l * 0.35, c.l, giu)) * liscio(-0.02, 0.1, giu) }
    const alto = 0.10 + schizzo * (0.35 + 0.65 * rumore(u * 2.3 + seme) * (0.6 + 0.4 * rumore(u * 7.1 + seme * 3))); r = (1 - liscio(alto * 0.3, alto, y - y0)) * (0.45 + 0.3 * rumore(u * 5.3 + 9)); const umido = 0.10 * liscio(0.22, 0, y1 - y) * (0.5 + 0.5 * rumore(u * 1.7 + seme * 5))
    col.copy(base).multiplyScalar(g).lerp(ruggine, Math.min(0.42, s * 0.5)).lerp(sale, Math.min(0.5, r * 0.6 + umido)); pos.push(A[0] + ux * u + nx * 0.004, y, A[1] + uz * u + nz * 0.004); nor.push(nx, 0, nz); tinte.push(col.r, col.g, col.b)
  }
  const n = righe + 1; for (let i = 0; i + 1 < us.length; i++) for (let j = 0; j < righe; j++) { const a = i * n + j; idx.push(a, a + n, a + 1, a + 1, a + n, a + n + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(tinte, 3)); g.setIndex(idx); g.type = 'PlaneGeometry'; g.userData.asse = 1
  C.add([[g]], m, false)
}
/** Le quattro pareti della casetta e la porta di servizio. */
export function casettaVissuta(C, { x, z, w, d, s, h, muro }) {
  const X = w / 2, Z = d / 2, y0 = s + 0.571, y1 = s + h - 0.001, q = (a, b, o) => sporca(C, a, b, y0, y1, muro, o), f = w * 0.27
  q([x - X, z + Z], [x + X, z + Z], { seme: 3, sotto: [[X + f - 0.4, s + 1.31, 0.03, 0.8], [X + f + 0.36, s + 1.31, 0.04, 0.6], [X + f, s + 0.7, 0.16, 0.5], [X - w * 0.41, s + 1.22, 0.06, 0.5]] })
  q([x + X, z - Z], [x - X, z - Z], { seme: 11, sotto: [[X + w * 0.27, s + h - 0.78, 0.2, 0.7], [X + w * 0.3, s + 1.1, 0.05, 0.6]] })
  q([x + X, z + Z], [x + X, z - Z], { seme: 23, schizzo: 0.75 }); q([x - X, z - Z], [x - X, z + Z], { seme: 37, schizzo: 0.35 })
  { // la porta di servizio: lamiera con la zoccolatura graffiata, le feritoie, le cerniere, la guarnizione
    const u = x + w * 0.2, zr = z - Z - 0.045; sporca(C, [u + 0.455, zr], [u - 0.455, zr], s + 0.42, s + 2.11, C.pannello, { passo: 2, schizzo: 0.5, seme: 51, sotto: [[0.455, s + 1.45, 0.07, 0.35], [0.8, s + 1.05, 0.03, 0.5]] })
    C.minuto([[box(0.86, 0.27, 0.006), u, s + 0.26, zr - 0.004], ...[0.42, 1.9].map((y) => [box(0.05, 0.12, 0.03), u + 0.46, s + y, zr - 0.012])], C.chiaro); C.minuto([...[0, 1, 2, 3].map((k) => [box(0.34, 0.012, 0.012), u, s + 0.52 + k * 0.045, zr - 0.007, 0.5]), [box(0.91, 0.014, 0.012), u, s + 0.105, zr - 0.006]], C.nero)
  }
}
/** Il casotto: dietro pannelli interi, sugli altri lati solo il parapetto sotto i vetri. */
export function casottoVissuto(C, { x, z, w, d, s, h, l0, muro }) {
  const k = x - l0 * w / 2, f = x + l0 * w / 2, Z = d / 2, dietro = l0 > 0 ? [[k, z - Z], [k, z + Z]] : [[k, z + Z], [k, z - Z]], fronte = l0 > 0 ? [[f, z + Z], [f, z - Z]] : [[f, z - Z], [f, z + Z]]
  sporca(C, ...dietro, s + 0.13, s + h - 0.01, muro, { passo: d / 10, seme: 61, sotto: [[Z - l0 * d * 0.3, s + 1.2, 0.05, 0.6], [Z + l0 * d * 0.24, s + h - 1.02, 0.22, 0.6]] }); sporca(C, ...fronte, s + 0.13, s + 1.115, muro, { passo: d / 10, seme: 67 })
  for (const l of [-1, 1]) sporca(C, [x - l * w / 2, z + l * Z], [x + l * w / 2, z + l * Z], s + 0.13, s + 1.115, muro, { passo: 9, seme: 71 + l })
}
