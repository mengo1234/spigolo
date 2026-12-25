// La tavola, gli scarponi morbidi e gli attacchi, modellati pezzo per pezzo come gli sci, e il modo di metterli addosso.
// Origine della tavola: al centro, sulla neve; la punta guarda −z. Origine dello scarpone: sotto il piede, la punta guarda −z.
import * as THREE from 'three'
import { Banco, guscio, scatola, tinto } from './attrezzi.js'
import { limita } from './corpo.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), R = Math.PI / 180
export const MEZZA = 0.785, PASSO = 0.275, SOPRA = 0.036, LARGA = 0.128 // mezza lunghezza, dove stanno i piedi, quota della suola, mezza larghezza al centro
/** Gradi degli attacchi: davanti +15, dietro −9 (a papera), come chi va anche in switch. */
export const ATTACCHI = [15, -9]

/** Il profilo: mezza larghezza e quota del fondo lungo la tavola (z in metri). */
const largo = (z) => { const a = Math.abs(z), s = LARGA + 0.024 * Math.min(1, a / 0.6) ** 2, q = limita((a - 0.6) / (MEZZA - 0.6), 0, 1); return s * Math.sqrt(Math.max(0.0008, 1 - q ** 2.5)) }
const alto = (z) => { const a = Math.abs(z); return 0.072 * limita((a - 0.54) / (MEZZA - 0.54), 0, 1) ** 1.9 }

function geometria() {
  const n = 96, pos = [], uv = [], gruppi = [[], [], [], []] // grafica, fianco, lamine, soletta
  const sez = [[1, 0, 2], [1.004, 0.24, 1], [0.99, 0.3, 1], [0.972, 0.9, 0], [0.95, 1, 0], [0.6, 1.06, 0], [0.2, 1.08, 0], [-0.2, 1.08, 0], [-0.6, 1.06, 0], [-0.95, 1, 0], [-0.972, 0.9, 1], [-0.99, 0.3, 1], [-1.004, 0.24, 2], [-1, 0, 2], [-0.975, -0.01, 3], [0.975, -0.01, 2]], k = sez.length
  for (let i = 0; i <= n; i++) {
    const u = i / n * 2 - 1, z = MEZZA * Math.sign(u) * (1 - (1 - Math.abs(u)) ** 1.35), w = largo(z), y = alto(z), sp = 0.0068 + 0.0058 * Math.exp(-((z / 0.42) ** 2)) // più fitta in punta, dove la forma gira
    for (const [a, q] of sez) { pos.push(a * w, y + q * sp, z); uv.push(a * w / 0.31 + 0.5, 0.5 - z / (2 * MEZZA)) }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = i * k + j, b = i * k + (j + 1) % k; gruppi[sez[j][2]].push(a, b, a + k, b, b + k, a + k) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(gruppi.flat())
  const o = g.toNonIndexed(); let da = 0; gruppi.forEach((q, m) => { o.addGroup(da, q.length, m); da += q.length })
  // normali morbide dentro ogni materiale, spigolo netto dove cambia
  o.computeVertexNormals(); const N = o.attributes.normal, P = o.attributes.position
  for (const { start, count } of o.groups) {
    const somma = new Map(), chiave = (i) => `${P.getX(i).toFixed(5)},${P.getY(i).toFixed(5)},${P.getZ(i).toFixed(5)}`
    for (let i = start; i < start + count; i++) { const c = chiave(i), s = somma.get(c) ?? somma.set(c, V()).get(c); s.x += N.getX(i); s.y += N.getY(i); s.z += N.getZ(i) }
    for (const s of somma.values()) s.normalize()
    for (let i = start; i < start + count; i++) { const s = somma.get(chiave(i)); N.setXYZ(i, s.x, s.y, s.z) }
  }
  // tre forme dosate dalla posa: incurvata sulla lamina, punta che esce dalla fresca, tavola che si carica prima di un ollie (sulla coda)
  const F = [0, 1, 2].map(() => new Float32Array(P.count * 3))
  for (let i = 0; i < P.count; i++) { const z = P.getZ(i), a = Math.abs(z); F[0][i * 3 + 1] = 0.024 * (a / 0.6) ** 2; F[1][i * 3 + 1] = 0.16 * Math.max(0, -z / MEZZA) ** 1.8 - 0.05 * Math.max(0, z / MEZZA) ** 1.8; F[2][i * 3 + 1] = 0.13 * Math.max(0, (z - 0.2) / MEZZA) ** 1.5 }
  o.morphTargetsRelative = true; o.morphAttributes.position = F.map((f) => new THREE.BufferAttribute(f, 3)); return o
}

/** Il disegno della tavola, coi colori scelti nell'armadio: creste, curve di livello e il nome per lungo. La punta è in alto. */
export function graficaTavola([a, b, c]) {
  const W = 512, H = 2048, t = document.createElement('canvas'); t.width = W; t.height = H; const x = t.getContext('2d')
  const forma = (colore, p) => { x.fillStyle = colore; x.beginPath(); p.forEach(([u, v], i) => x[i ? 'lineTo' : 'moveTo'](u * W, v)); x.fill() }
  x.fillStyle = a; x.fillRect(0, 0, W, H)
  const curve = (cx, cy, da, fin, colore, passo = 26) => { x.strokeStyle = colore; x.lineWidth = 3; for (let r = da; r < fin; r += passo) { x.beginPath(); for (let i = 0; i <= 90; i++) { const u = i / 90 * Math.PI * 2, q = r * (1 + 0.15 * Math.sin(u * 3 + r * 0.017) + 0.06 * Math.sin(u * 5 - r * 0.03)); x[i ? 'lineTo' : 'moveTo'](cx + Math.cos(u) * q, cy + Math.sin(u) * q * 1.3) } x.stroke() } }
  // il sole grande dietro la punta, tagliato dalle creste
  x.fillStyle = b; x.beginPath(); x.arc(W * 0.5, 430, 232, 0, 7); x.fill(); curve(W * 0.5, 430, 30, 232, 'rgba(0,0,0,.13)', 34)
  forma(c, [[0, 640], [0.13, 520], [0.24, 590], [0.42, 392], [0.55, 520], [0.66, 460], [0.84, 600], [1, 500], [1, 720], [0, 720]])
  forma(a, [[0, 700], [0.1, 610], [0.27, 700], [0.42, 520], [0.5, 610], [0.61, 570], [0.8, 690], [1, 600], [1, 900], [0, 900]])
  forma(b, [[0.42, 520], [0.5, 610], [0.455, 640], [0.43, 590], [0.39, 640], [0.36, 590]]) // la luce sulla cima
  curve(W * 0.78, 1080, 30, 420, 'rgba(255,255,255,.07)')
  // coda: le stesse cime rovesciate
  x.save(); x.translate(W, H); x.rotate(Math.PI)
  forma(b, [[0, 520], [0.18, 380], [0.3, 460], [0.5, 270], [0.62, 380], [0.75, 330], [1, 500], [1, 0], [0, 0]]); forma(c, [[0, 410], [0.18, 270], [0.3, 350], [0.5, 160], [0.62, 270], [0.75, 220], [1, 390], [1, 0], [0, 0]])
  x.restore()
  const scritta = (testo, y, px, corpo, colore) => { x.save(); x.translate(px * W, y); x.rotate(-Math.PI / 2); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `italic 800 ${corpo}px "Barlow Condensed", sans-serif`; x.fillStyle = colore; x.fillText(testo, 0, 0); x.restore() }
  scritta('SPIGOLO', 1090, 0.33, 150, c); scritta('CRESTA 156', 1150, 0.62, 52, b)
  x.fillStyle = 'rgba(255,255,255,.4)'; for (const y of [590, 1458]) for (const u of [0.43, 0.57]) for (let k = -2; k <= 2; k++) { x.beginPath(); x.arc(u * W, y + k * 24, 4, 0, 7); x.fill() } // gli inserti degli attacchi
  const o = new THREE.CanvasTexture(t); o.colorSpace = THREE.SRGBColorSpace; o.anisotropy = 8; return o
}

/** Sul tavolo di lavoro: un tubo morbido che passa per i punti, schiacciato. */
const nastro = (punti, larga, spessa, n = 26) => { // striscia bombata: larghezza lungo z, spessore verso fuori
  const c = new THREE.CatmullRomCurve3(punti.map((p) => V(...p))), pos = [], idx = [], L = 7
  for (let i = 0; i <= n; i++) {
    const p = c.getPointAt(i / n), t = c.getTangentAt(i / n), lato = V(0, 0, 1).addScaledVector(t, -t.z).normalize(), f = V().crossVectors(lato, t).normalize()
    const w = typeof larga === 'function' ? larga(i / n) : larga
    for (let j = 0; j <= L; j++) { const a = j / L * Math.PI * 2, u = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.6, v = Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.6; const q = p.clone().addScaledVector(lato, u * w / 2).addScaledVector(f, v * spessa / 2); pos.push(q.x, q.y, q.z) }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < L; j++) { const q = i * (L + 1) + j, w = q + L + 1; idx.push(q, w, q + 1, q + 1, w, w + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); return g
}

/** L'attacco: piastra, disco, tallone, ala alta inclinata e due fasce imbottite con le ganasce. */
function attacco(lato, C) {
  const b = new Banco(), nero = 0x15181c, grigio = 0x3a4149, metti = (g, col, ...q) => b.metti(tinto(g.index ? g.toNonIndexed() : g, col), C.plastica, ...q)
  metti(scatola(0.098, 0.014, 0.225, 0.006), nero, 0, 0.007, 0.0); metti(scatola(0.082, 0.007, 0.205, 0.003), grigio, 0, 0.0165, -0.002)
  metti(new THREE.CylinderGeometry(0.047, 0.05, 0.005, 28), nero, 0, 0.0205, -0.006)
  for (const s of [-1, 1]) metti(scatola(0.012, 0.03, 0.2, 0.005), nero, s * 0.053, 0.022, 0.004, 0, 0, -s * 0.08)
  // l'archetto del tallone gira dietro lo scarpone
  metti(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.056, 0.035, 0.05], [-0.057, 0.062, 0.096], [-0.034, 0.078, 0.135], [0, 0.082, 0.146], [0.034, 0.078, 0.135], [0.057, 0.062, 0.096], [0.056, 0.035, 0.05]].map((p) => V(...p))), 40, 0.0085, 8), C.accento)
  // l'ala: una pala curva che sale sul polpaccio, con le feritoie
  const n = 14, m = 16, pos = [], idx = []
  for (const f of [0, 1]) for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
    const v = i / n, u = j / m * 2 - 1, w = (0.05 + 0.012 * Math.sin(v * 2.4)) * Math.sqrt(1 - 0.72 * v ** 6), r = 0.076 + f * (0.0065 + 0.003 * (1 - u * u)), a = u * w / 0.062
    pos.push(Math.sin(a) * r * 0.86 + lato * 0.004 * v, 0.045 + v * (0.205 - 0.03 * Math.abs(u) ** 3), 0.062 + Math.cos(a) * r + v * 0.028)
  }
  const S = (n + 1) * (m + 1)
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = i * (m + 1) + j, w = q + m + 1, buco = i > 3 && i < 10 && (j === 5 || j === 10); if (buco) continue; idx.push(q, w, q + 1, q + 1, w, w + 1, S + q, S + q + 1, S + w, S + q + 1, S + w + 1, S + w) }
  for (let i = 0; i < n; i++) for (const j of [0, m]) { const q = i * (m + 1) + j, w = q + m + 1; idx.push(...(j ? [q, w, S + q, S + q, w, S + w] : [q, S + q, w, S + q, S + w, w])) }
  for (let j = 0; j < m; j++) { const q = n * (m + 1) + j; idx.push(q, S + q, q + 1, q + 1, S + q, S + q + 1) }
  const ala = new THREE.BufferGeometry(); ala.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ala.setIndex(idx); ala.computeVertexNormals(); ala.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); metti(ala, nero)
  metti(scatola(0.03, 0.03, 0.012, 0.004), grigio, 0, 0.115, 0.158)
  // la fascia della caviglia e quella della punta, con le imbottiture e la cricca
  metti(nastro([[lato * 0.063, 0.052, 0.045], [lato * 0.066, 0.092, 0.018], [lato * 0.044, 0.132, -0.012], [0, 0.146, -0.024], [-lato * 0.044, 0.132, -0.012], [-lato * 0.066, 0.092, 0.018], [-lato * 0.063, 0.052, 0.045]], (t) => 0.026 + 0.03 * Math.sin(Math.PI * t) ** 1.6, 0.011), nero)
  metti(nastro([[lato * 0.05, 0.121, -0.012], [lato * 0.026, 0.147, -0.022], [-lato * 0.026, 0.147, -0.022], [-lato * 0.05, 0.121, -0.012]], 0.03, 0.012), C.accento)
  metti(nastro([[lato * 0.06, 0.026, -0.085], [lato * 0.058, 0.055, -0.112], [lato * 0.03, 0.08, -0.128], [0, 0.085, -0.133], [-lato * 0.03, 0.08, -0.128], [-lato * 0.058, 0.055, -0.112], [-lato * 0.06, 0.026, -0.085]], (t) => 0.02 + 0.024 * Math.sin(Math.PI * t) ** 1.4, 0.009), nero)
  for (const [y, z, k] of [[0.098, 0.014, 1], [0.052, -0.106, 0.8]]) { metti(scatola(0.012, 0.03 * k, 0.026 * k, 0.004), grigio, -lato * 0.07 * (k < 1 ? 0.9 : 1), y, z, 0, 0, lato * 0.35); b.metti(scatola(0.006, 0.034 * k, 0.014, 0.002), C.metallo, -lato * 0.077 * (k < 1 ? 0.9 : 1), y + 0.004, z, 0, 0, lato * 0.35) }
  for (const s of [-1, 1]) b.metti(new THREE.CylinderGeometry(0.006, 0.006, 0.006, 12), C.metallo, s * 0.062, 0.046, 0.046, 0, 0, Math.PI / 2)
  return b.monta(new THREE.Group())
}

/** Lo scarpone morbido: suola di gomma coi tacchetti, puntale, tomaia, linguetta, lacci e una rotella. Il gambale è a parte e segue la tibia. */
export const CAVIGLIA = V(0, 0.105, 0.05)
function scarpone(lato, C) {
  const G = new THREE.Group(), b = new Banco(), s = new Banco(), suola = 0x1a1d21, tela = C.scarpa, scuro = 0x23282e
  const metti = (banco, g, col, m = C.pelle, ...q) => banco.metti(tinto(g.index ? g.toNonIndexed() : g, col), m, ...q)
  // piede: sezioni dal tallone alla punta [z, x, mezza larghezza, basso, alto]
  const piede = [[0.122, 0, 0.018, 0.028, 0.07], [0.116, 0, 0.036, 0.02, 0.1], [0.095, 0, 0.043, 0.018, 0.13], [0.06, 0, 0.0455, 0.018, 0.148], [0.02, lato * 0.001, 0.046, 0.018, 0.142], [-0.03, lato * 0.002, 0.049, 0.018, 0.118], [-0.08, lato * 0.002, 0.053, 0.018, 0.096], [-0.12, lato * -0.001, 0.05, 0.02, 0.082], [-0.148, lato * -0.004, 0.039, 0.023, 0.07], [-0.163, lato * -0.006, 0.02, 0.03, 0.056]]
  metti(b, guscio(piede.length, 26, (i, c, n) => { const [z, x, w, y0, y1] = piede[i]; return [x - c * w * (n > 0 ? 1 - 0.2 * n * n : 1), (y0 + y1) / 2 + n * (y1 - y0) / 2, z] }), tela)
  // suola: più larga della tomaia, col bordo e i tacchetti
  const giro = [[0.128, 0, 0.02], [0.118, 0, 0.04], [0.09, 0, 0.0475], [0.03, 0, 0.047], [-0.03, lato * 0.002, 0.051], [-0.085, lato * 0.002, 0.056], [-0.13, lato * -0.002, 0.05], [-0.158, lato * -0.005, 0.034], [-0.171, lato * -0.006, 0.014]]
  metti(b, guscio(giro.length, 16, (i, c, n) => [giro[i][1] - c * giro[i][2], 0.0145 + n * 0.012 + (i > 6 ? (i - 6) * 0.0025 : 0), giro[i][0]]), suola)
  for (const [z, w] of [[0.1, 0.07], [0.078, 0.078], [0.055, 0.08], [-0.02, 0.084], [-0.045, 0.09], [-0.07, 0.094], [-0.095, 0.092], [-0.12, 0.082]]) metti(b, scatola(w, 0.006, 0.013, 0.002), suola, C.pelle, 0, 0.0015, z)
  // rinforzo di gomma su punta e tallone
  metti(b, guscio(5, 22, (i, c, n) => { const [z, x, w, y0, y1] = [[-0.098, lato * 0.001, 0.0535, 0.018, 0.062], [-0.122, 0, 0.0515, 0.02, 0.066], [-0.148, lato * -0.004, 0.0405, 0.022, 0.066], [-0.163, lato * -0.006, 0.0225, 0.028, 0.058], [-0.168, lato * -0.006, 0.01, 0.034, 0.05]][i]; return [x - c * w, (y0 + y1) / 2 + n * (y1 - y0) / 2, z] }), scuro)
  metti(b, guscio(4, 18, (i, c, n) => { const [z, w, y1] = [[0.129, 0.018, 0.062], [0.12, 0.038, 0.074], [0.1, 0.0455, 0.076], [0.078, 0.047, 0.06]][i]; return [-c * w, 0.018 + (n * 0.5 + 0.5) * (y1 - 0.018), z] }), scuro)
  // lacci sul collo del piede
  for (let k = 0; k < 4; k++) { const z = -0.062 + k * 0.026, y = 0.108 + k * 0.0115; metti(b, nastro([[-0.03, y - 0.008, z + 0.004], [0, y + 0.006, z], [0.03, y - 0.008, z + 0.004]], 0.006, 0.005, 10), 0xd8dde3); for (const q of [-1, 1]) b.metti(scatola(0.006, 0.006, 0.011, 0.002), C.metallo, q * 0.031, y - 0.008, z + 0.004) }
  b.monta(G)
  // gambale: dalla caviglia a metà polpaccio, con la linguetta, l'imbottitura in cima, i lacci e la rotella
  const gamb = new THREE.Group(), dentro = new THREE.Group(); gamb.position.copy(CAVIGLIA); dentro.position.copy(CAVIGLIA).negate(); gamb.add(dentro); G.add(gamb); G.userData.gamba = gamb
  const tubo = [[0.088, 0.044, 0.052, 0.05], [0.115, 0.0475, 0.057, 0.05], [0.15, 0.051, 0.06, 0.051], [0.19, 0.0535, 0.0625, 0.053], [0.23, 0.0565, 0.066, 0.055], [0.262, 0.059, 0.069, 0.057], [0.274, 0.0575, 0.067, 0.057]]
  metti(s, guscio(tubo.length, 28, (i, c, n) => [c * tubo[i][1], tubo[i][0] + (n > 0 ? 0.012 * n : -0.004 * n) * (i > 4 ? 1 : 0), tubo[i][3] + n * tubo[i][2]]), tela)
  metti(s, guscio(6, 28, (i, c, n) => { const [y, r] = [[0.258, 0.003], [0.268, 0.0065], [0.28, 0.006], [0.287, 0.001], [0.284, -0.008], [0.262, -0.012]][i]; return [c * (0.0585 + r), y + 0.01 * n, 0.057 + n * (0.0685 + r)] }), scuro)
  metti(s, nastro([[0, 0.112, -0.012], [0, 0.17, -0.0135], [0, 0.23, -0.0165], [0, 0.298, -0.019]].map(([x, y, z]) => [x, y, z]), 0.01, 0.05), scuro)
  for (let k = 0; k < 5; k++) { const y = 0.135 + k * 0.029, z = -0.0105 - k * 0.0018; metti(s, nastro([[-0.034, y - 0.004, z + 0.016], [0, y + 0.007, z - 0.008], [0.034, y - 0.004, z + 0.016]], 0.006, 0.005, 10), 0xd8dde3); for (const q of [-1, 1]) s.metti(scatola(0.007, 0.009, 0.007, 0.002), C.metallo, q * 0.035, y - 0.004, z + 0.017) }
  s.metti(new THREE.CylinderGeometry(0.0135, 0.0145, 0.01, 20), C.metallo, lato * 0.057, 0.215, 0.03, 0, 0, Math.PI / 2); metti(s, new THREE.CylinderGeometry(0.0105, 0.0105, 0.013, 14), C.accento, C.plastica, lato * 0.059, 0.215, 0.03, 0, 0, Math.PI / 2)
  metti(s, nastro([[0.05, 0.25, 0.09], [0.0, 0.254, 0.13], [-0.05, 0.25, 0.09]], 0.004, 0.016, 12), C.accento)
  s.monta(dentro); return G
}

/** Tutto quello che serve per scendere in tavola, da attaccare a uno Sciatore. Costruito una volta sola, alla prima scelta. */
export class Tavola {
  constructor(tu) {
    this.tu = tu; const C = { accento: 0xf08a12, scarpa: 0x5a4a3c, plastica: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.46, metalness: 0.05 }), pelle: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.74 }), metallo: new THREE.MeshStandardMaterial({ color: 0xc3c9d0, metalness: 0.92, roughness: 0.28 }) }
    const g = this.gruppo = new THREE.Group()
    this.mat = [new THREE.MeshPhysicalMaterial({ map: graficaTavola(['#17222f', '#f08a12', '#eef2f6']), roughness: 0.24, clearcoat: 1, clearcoatRoughness: 0.1 }), new THREE.MeshPhysicalMaterial({ color: 0xb9640a, roughness: 0.34, clearcoat: 0.6 }), new THREE.MeshStandardMaterial({ color: 0xd4d9de, metalness: 0.95, roughness: 0.2 }), new THREE.MeshStandardMaterial({ color: 0x2a3038, roughness: 0.55 })]
    this.lama = new THREE.Mesh(geometria(), this.mat); this.lama.castShadow = this.lama.receiveShadow = true; g.add(this.lama)
    this.attacchi = [0, 1].map((i) => { const a = attacco(i ? 1 : -1, C); g.add(a); return a })
    this.scarponi = [0, 1].map((i) => scarpone(i ? 1 : -1, C))
    this.addosso = false; this.colori = 'cresta'
  }
  /** Mette la tavola ai piedi (o rimette gli sci). */
  metti(si) {
    if (si === this.addosso) return; this.addosso = si; const tu = this.tu
    if (si) { tu.gruppo.add(this.gruppo); tu.piedi.forEach((p, i) => p.add(this.scarponi[i])) } else { tu.gruppo.remove(this.gruppo); tu.piedi.forEach((p, i) => p.remove(this.scarponi[i])) }
    for (const p of tu.piedi) for (const o of p.children) if (!this.scarponi.includes(o)) o.visible = !si // sci, attacchi e scarponi rigidi restano lì, spenti
    for (const b of tu.bastoni) b.visible = !si
    if (tu.fine) tu.dettaglio(tu.fine)
  }
  colora({ id, c, fianco }) { if (id === this.colori) return; this.colori = id; this.mat[0].map.dispose(); this.mat[0].map = graficaTavola(c); this.mat[1].color.set(fianco) }

  /** Dopo la posa: la tavola sotto i piedi, gli attacchi girati per chi la usa, il gambale sulla tibia. */
  segui(T) {
    const g = this.gruppo; g.position.copy(T.centro); g.quaternion.copy(T.q); const m = this.lama.morphTargetInfluences; m[0] = T.curva ?? 0; m[1] = T.galla ?? 0; m[2] = T.carica ?? 0
    this.lama.rotation.y = T.rovescia ? Math.PI : 0 // il disegno resta fermo sulla tavola quando si va in switch
    if (T.rovescia) { m[1] *= -1; m[2] = 0 }
    for (const i of [0, 1]) { this.attacchi[i].position.set(0, 0.0125, T.z[i]); this.attacchi[i].rotation.set(0, T.gira[i], 0) }
    const A = this.tu.atleta
    for (const i of [0, 1]) {
      const P = this.tu.piedi[i], s = this.scarponi[i].userData.gamba, inv = P.quaternion.clone().invert(), a = A ? A.gambe[i].caviglia : this.tu.punti.cav[i], k = A ? A.gambe[i].ginocchio : this.tu.punti.ginocchia[i]
      const v = k.clone().sub(a).applyQuaternion(inv).normalize(); s.quaternion.setFromUnitVectors(V(0, 1, 0), v.lerp(V(0, 1, -0.2).normalize(), 0.12).normalize())
      const p = a.clone().sub(P.position).applyQuaternion(inv); s.position.set(p.x, CAVIGLIA.y, p.z - 0.005)
    }
  }
}
/** Il verso del piede sulla tavola: la punta guarda dove dice l'angolo dell'attacco. `F` +1 petto a destra, −1 a sinistra; davanti = piede avanti. */
export const giroPiede = (F, davanti) => -F * (90 - ATTACCHI[davanti ? 0 : 1]) * R
