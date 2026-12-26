// Partenza e arrivo delle gare: archi gonfiabili con cuciture e compressore, portali di traliccio col telone allacciato, bandiere, cancelletto,
// cronometro, materassi, transenne, podio. Tutto guarda −z (chi arriva da monte); x di traverso, y in su, z verso valle.
// Ogni funzione è un generatore che lavora su un Banco: così la scorta (src/scorta.js) lo costruisce a fette nei tre livelli.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { tipografia } from './sostanze.js'
import { caso, targa } from './banco.js'

const PI = Math.PI
export const font = (px, peso = 800, corsivo = false) => `${corsivo ? 'italic ' : ''}${peso} ${px}px "Barlow Condensed", "Arial Narrow", sans-serif`
export const T = (chiave, w, h, f) => tipografia().zona(chiave, w, h, f)
const scuro = (c, k) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString()
/** Gli sponsor della valle: tutti inventati. [nome, fondo, scritta, sotto] */
export const SPONSOR = [['NEVALTA', '#1c3f78', '#f2f1ea', 'sci e attacchi'], ['STUBENGLUT', '#6e2417', '#f3e3c2', 'speck · käse · brot'], ['TREVETTE', '#f0efe8', '#1d5c4a', 'acqua di fonte'], ['BRINA', '#d9a21c', '#17233a', 'neve dal 1987'], ['LUMEKRISTALL', '#23272c', '#d8e2ea', 'occhiali · brillen'], ['FÖHN 9', '#f0efe8', '#b3261e', 'radio valle']]
export const sponsor = (i) => { const [n, a, b, s] = SPONSOR[((i % 6) + 6) % 6]; return T(`sp${n}`, 384, 112, (x) => { x.fillStyle = a; x.fillRect(0, 0, 384, 112); x.fillStyle = b; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = font(66, 800, i % 2); x.fillText(n, 192, 48, 350); x.font = font(23, 600); x.fillText(s, 192, 93); x.fillRect(24, 91, 92 - s.length * 1.5, 2); x.fillRect(268 + s.length * 1.5, 91, 92 - s.length * 1.5, 2) }) }
const quadri = (x, a, b, n, m, l) => { for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { x.fillStyle = (i + j) % 2 ? '#f2f2ee' : '#15171a'; x.fillRect(a + i * l, b + j * l, l + 0.5, l + 0.5) } }
/** La scritta della traversa: il fondo è il telo stesso, così non si vede dove finisce la stampa. */
const traversa = (testo, sotto, colore, scacchi) => T(`tr${testo}|${colore}`, 880, 80, (x) => {
  x.scale(880 / 1024, 80 / 92)
  x.fillStyle = colore; x.fillRect(0, 0, 1024, 92); if (scacchi) { quadri(x, 6, 0, 6, 4, 23); quadri(x, 1024 - 144, 0, 6, 4, 23) }
  x.fillStyle = '#f4f3ee'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = font(sotto ? 62 : 86, 800, true); x.fillText(testo, 512, sotto ? 34 : 49, scacchi ? 660 : 940); if (sotto) { x.font = font(24, 600); x.fillText(sotto, 512, 76, 640) }
})
const gamba = (testo, colore) => T(`ga${testo}|${colore}`, 96, 384, (x) => { x.fillStyle = colore; x.fillRect(0, 0, 96, 384); x.save(); x.translate(50, 192); x.rotate(-PI / 2); x.fillStyle = '#f4f3ee'; x.font = font(78, 800, true); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(testo, 0, 0, 360); x.restore() })

/** L'arco gonfiabile. mezzo: metà della luce fra gli assi delle gambe; il tubo è largo un metro e sotto si passa in piedi. */
export function* arcoGonfiabile(B, { mezzo = 5, alto = 5.5, colore = '#b3221c', testo = 'PARTENZA', sotto = '', scacchi = false, lato = 'START', R = 0.5 }) {
  const smusso = 1.15, cy = alto - R, su = B.suolo, G = B.grado, n = G === 2 ? 30 : G === 1 ? 18 : 9
  const mosso = (x, y) => { const k = Math.max(0, y) / alto; return [0.028 * k * k, 0, 0.075 * k ** 1.5, 0.1] }, vento = { vento: mosso }
  // l'asse del tubo: gamba, smusso, traversa, smusso, gamba; agli angoli le due pelli si tagliano sulla bisettrice, come cucite
  const P = [[-mezzo, su(-mezzo, 0) - 0.12], [-mezzo, cy - smusso], [-mezzo + smusso, cy], [mezzo - smusso, cy], [mezzo, cy - smusso], [mezzo, su(mezzo, 0) - 0.12]]
  const dir = P.slice(1).map((p, i) => { const a = p[0] - P[i][0], b = p[1] - P[i][1], L = Math.hypot(a, b); return [a / L, b / L, L] })
  const taglio = (i) => { if (!i || i === 5) return [0, 0]; const a = dir[i - 1], b = dir[i], g = Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]); return [Math.tan(g / 2), 1] } // di quanto avanza l'anello per ogni metro verso l'interno
  const pelle = (i, a0, a1, zona, col, s0 = 0, s1 = 1, stampa) => { // un settore del tratto i: angoli da a0 a a1 (0 = verso −z, 90° = fuori/in su)
    const [dx, dy, L] = dir[i], nx = -dy, ny = dx, pan = Math.max(1, Math.round(L / 1.02)), t0 = taglio(i)[0], t1 = taglio(i + 1)[0], m = Math.max(1, Math.round((a1 - a0) / 6.283 * n)), giri = Math.max(1, Math.round((s1 - s0) * pan * (G === 2 ? 7 : G === 1 ? 4 : 1)))
    B.con(zona ? '#ffffff' : col, 'gonfiato', 0.55, vento)
    B.griglia(m, giri, (u, v) => {
      const s = s0 + (s1 - s0) * v, q = s * pan, d = Math.abs(q - Math.round(q)) * L / pan, a = a0 + (a1 - a0) * u, r = R * (1 - (G ? 0.055 * Math.exp(-((d / 0.075) ** 2)) : 0) + 0.006 * Math.sin(a * 3 + q * 2.1)), h = Math.sin(a) * r, l = s * L - (s < 0.5 ? t0 * h * (1 - 2 * s) * -1 : t1 * h * (2 * s - 1))
      return [P[i][0] + dx * l + nx * h, P[i][1] + dy * l + ny * h, -Math.cos(a) * r]
    }, { zona, stampa, giro: Math.abs(a1 - a0 - 2 * PI) < 0.01, uv: (u, v) => [(a0 + (a1 - a0) * u) * R, (s0 + (s1 - s0) * v) * pan * 1.1] })
  }
  const bianco = '#e9e9e4', nero = '#1b1d20', K = 0.98
  for (const i of [0, 4]) { // le gambe: grembiule nero in basso, un anello bianco, la scritta verso chi arriva e dietro
    const giu = i ? [1, 0.88, 0.76, 0.70] : [0, 0.12, 0.24, 0.30], ord = (a, b) => [Math.min(a, b), Math.max(a, b)], z = gamba(lato, colore)
    pelle(i, -PI, PI, null, nero, ...ord(giu[0], giu[1])); pelle(i, -PI, PI, null, bianco, ...ord(giu[1], giu[2])); const [a, b] = ord(giu[2], i ? 0 : 1)
    for (const f of [0, PI]) pelle(i, f - K, f + K, z, colore, a, b, (u, v) => { return i ? [1 - u, 1 - v] : [u, v] }); pelle(i, K, PI - K, null, colore, a, b); pelle(i, PI + K, 2 * PI - K, null, colore, a, b); yield
  }
  for (const i of [1, 3]) pelle(i, -PI, PI, null, bianco); const z = traversa(testo, sotto, colore, scacchi)
  const J = 0.28 // le scritte guardano un poco in basso, verso chi arriva
  pelle(2, -K - J, K - J, z, colore, 0, 1, (u, v) => [1 - v, u]); pelle(2, PI - K + J, PI + K + J, z, colore, 0, 1, (u, v) => [v, 1 - u]); pelle(2, K - J, PI - K + J, null, colore); pelle(2, PI + K + J, 2 * PI - K - J, null, colore); yield
  // la neve rimasta sopra: una cresta a chiazze, più spessa dove il telo fa sella
  const L = 2 * (mezzo - smusso) - 0.3; B.con('#eef2f9', 'neve', 0, vento).griglia(G ? 60 : 16, G ? 8 : 3, (u, v) => { const x = (u - 0.5) * L, q = Math.max(0, 0.5 + 0.7 * Math.sin(x * 1.1 + mezzo) + 0.4 * Math.sin(x * 2.7)), e0 = Math.min(1, q * 1.3) * Math.min(1, (0.5 - Math.abs(u - 0.5)) * 9), e = e0 * e0 * (3 - 2 * e0), a = (v - 0.5) * 2 * (0.35 + 0.4 * e), r = R * (0.985 + 0.0) + (0.015 + 0.10 * e) * Math.sqrt(Math.max(0, 1 - (2 * v - 1) ** 2)) - (1 - e) * 0.03; return [x, cy + Math.cos(a) * r, Math.sin(a) * r] }, { metri: [L, 0.8], rovescia: true })
  for (const [k, l] of [-1, 1].entries()) {
    const x = l * mezzo, y = su(x, 0); B.cumulo(x, 0, 1.15, 0.16, 0.42, k + 1)
    if (!G) continue
    // zavorre: due sacchi d'acqua a cavallo del grembiule, con la cinghia
    for (const f of [-1, 1]) { const yz = su(x, f * 0.72); B.con('#c2551a', 'pvc', 0.6).qui([x, yz + 0.14, f * 0.72], [0, 0.1 * f * l, 0], () => B.griglia(16, 10, (u, v) => { const a = u * 2 * PI, e = Math.sin(v * PI) ** 0.42; return [(v - 0.5) * 0.95, Math.sin(a) * 0.17 * e * (1 + 0.1 * Math.sin(v * 9)) * (Math.sin(a) < 0 ? 0.8 : 1), Math.cos(a) * 0.23 * e] }, { giro: true, metri: [1.2, 0.95], rovescia: true })); if (G > 1) { B.con('#1c1e21', 'tessuto').griglia(14, 1, (u, v) => { const a = u * PI; return [x + (v - 0.5) * 0.05, yz + 0.14 + Math.sin(a) * 0.185, f * 0.72 + Math.cos(a) * 0.245] }, { metri: [0.7, 0.05], rovescia: false }); const q0 = [x, yz + 0.315, f * 0.66], q1 = [x, y + 0.60, f * (R + 0.022)]; B.griglia(2, 6, (u, v) => [x + (u - 0.5) * 0.045, q0[1] + (q1[1] - q0[1]) * v, q0[2] + (q1[2] - q0[2]) * v - f * 0.02 * Math.sin(v * PI)], { metri: [0.045, 0.4], rovescia: f < 0 }); B.con('#23262a', 'pvc', 0.1).qui([x, y + 0.68, 0], [], () => B.griglia(6, 4, (u, v) => { const a = (f > 0 ? 0 : PI) + (u - 0.5) * 0.36; return [Math.sin(a) * (R + 0.007), (v - 0.5) * 0.2, Math.cos(a) * (R + 0.007)] }, { metri: [0.18, 0.2] })); B.con('#c3c8cc', 'zinco').anello(0.03, 0.005, [x, y + 0.605, f * (R + 0.02)], null, 14, 6) } }
    // tiranti: dall'anello cucito sullo smusso ai picchetti, col fiocco arancione e il tenditore
    for (const f of [-1, 1]) {
      const a = [l * (mezzo - 0.32), cy - 0.55, f * R * 0.98], px = l * (mezzo + 1.9), pz = f * 2.5, b = [px, su(px, pz) + 0.12, pz], p = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 0.06 * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]
      B.con('#1c1e21', 'tessuto', 0, vento).scatola([0.16, 0.16, 0.012], a, null, 0.004); B.con('#d8d6cc', 'corda', 0.1, { vento: (x, y) => { const k = Math.max(0, y - b[1]) / (a[1] - b[1]), m = mosso(0, a[1]); return [m[0] * k, 0.03 * k * (1 - k), m[2] * k, 0.1] } }).tubo(Array.from({ length: 9 }, (_, i) => p(i / 8)), 0.008, 5)
      B.con('#8b9297', 'zinco', 0.3).tubo([[px + l * 0.06, b[1] + 0.12, pz + f * 0.05], [px - l * 0.12, b[1] - 0.4, pz - f * 0.1]], 0.014, 6); B.cumulo(px, pz, 0.24, 0.05, 0.03)
      if (G > 1) { const q = p(0.86); B.con('#23262a', 'gomma').scatola([0.03, 0.07, 0.02], q, [0.4, 0, 0.5], 0.005); const w = p(0.6); B.con('#d9541a', 'tessuto', 0, { vento: (x, y) => { const k = (w[1] - y) / 0.4; return [0.03 * k, 0, 0.09 * k, k * 0.3] } }).griglia(2, 6, (u, v) => [w[0] + (u - 0.5) * 0.06, w[1] - v * 0.4, w[2] + 0.02 * Math.sin(v * 7)], { metri: [0.06, 0.4], rovescia: true }) }
    }
  }
  yield
  // il compressore dietro la gamba, col tubo corrugato, e il cavo che va al generatore
  const cx = -(mezzo + 1.35), cz = 1.35, y = su(cx, cz); if (!G) return
  B.qui([cx, y, cz], [0, 0.5, 0], () => {
    B.con('#d9a21c', 'vernice', 0.5).tornio([[0.2, -0.2], [0.3, -0.18], [0.33, -0.1], [0.33, 0.12], [0.3, 0.2], [0.24, 0.22]], 26, [0, 0.4, 0], [PI / 2, 0, 0]); B.con('#1c1f22', 'gomma').tornio([[0.22, 0.2], [0.05, 0.16], [0, 0.16]], 20, [0, 0.4, 0], [PI / 2, 0, 0]); if (G > 1) { for (let r = 0.05; r < 0.24; r += 0.045) B.anello(r, 0.004, [0, 0.4, 0.225], null, 20, 4); for (let k = 0; k < 6; k++) { const a = k * PI / 3; B.tubo([[0, 0.4, 0.228], [Math.cos(a) * 0.24, 0.4 + Math.sin(a) * 0.24, 0.222]], 0.005, 4) } }
    B.con('#23262a', 'vernice', 0.3); for (const l of [-1, 1]) B.curvo([[l * 0.22, 0.03, -0.26], [l * 0.22, 0.03, 0.26], [l * 0.22, 0.2, 0.22], [l * 0.24, 0.3, 0.05]], 0.016, 7); B.scatola([0.22, 0.13, 0.2], [0.1, 0.75, 0], null, 0.02); B.con('#b3261e', 'gomma').scatola([0.04, 0.02, 0.03], [0.1, 0.82, 0.04], null, 0.004); B.curvo([[-0.14, 0.72, -0.12], [-0.14, 0.86, -0.1], [-0.14, 0.86, 0.1], [-0.14, 0.72, 0.12]], 0.014, 7); B.con('#ffffff', 'vernice').scatola([0.17, 0.07, 0.003], [0.1, 0.75, 0.101], null, 0.001, { davanti: sponsor(3) })
  }); B.cumulo(cx, cz, 0.7, 0.06, 0)
  const tb = Array.from({ length: 40 }, (_, i) => { const t = i / 39, X = cx + 0.3 + (-(mezzo + 0.42) - cx - 0.3) * t, Z = cz - 0.12 + (0.24 - cz + 0.12) * t; return [X, su(X, Z) + 0.4 - 0.22 * Math.sin(t * PI), Z] }); B.con('#8d9196', 'gonfiato', 0.35).tubo(tb, (t) => 0.115 + (G > 1 ? 0.011 * Math.sin(t * 118) : 0), 14); B.con('#1c1e21', 'tessuto').tornio([[0.135, -0.03], [0.14, 0], [0.135, 0.03]], 16, tb[38], [PI / 2, -0.75, 0])
  const gx = cx - 1.7, gz = cz + 1.2, gy = su(gx, gz); if (G > 1) B.con('#c2551a', 'gomma', 0.2).curvo([[cx + 0.1, y + 0.72, cz], [cx - 0.35, y + 0.03, cz + 0.2], [cx - 0.9, su(cx - 0.9, cz + 0.3) + 0.015, cz + 0.3], [cx - 1.2, su(cx - 1.2, cz + 0.9) + 0.015, cz + 0.9], [gx + 0.3, gy + 0.3, gz]], 0.012, 6)
  yield* generatore(B, gx, gz, 0.4); B.con('#1c1e21', 'tessuto', 0.2); B.vita = 0
}
/** Un piccolo generatore nel telaio di tubo. */
function* generatore(B, x, z, giro) {
  const y = B.suolo(x, z) + 0.02; B.qui([x, y, z], [0, giro, 0], () => {
    B.con('#23262a', 'vernice', 0.4); for (const l of [-1, 1]) B.curvo([[l * 0.32, 0.04, -0.22], [l * 0.32, 0.46, -0.22], [l * 0.32, 0.5, 0], [l * 0.32, 0.46, 0.22], [l * 0.32, 0.04, 0.22], [l * 0.32, 0.03, 0], [l * 0.32, 0.04, -0.22]], 0.016, 7); for (const [a, b] of [[0.46, -0.22], [0.46, 0.22], [0.04, -0.22], [0.04, 0.22]]) B.tubo([[-0.32, a, b], [0.32, a, b]], 0.014, 6)
    B.con('#a3231c', 'vernice', 0.8).scatola([0.56, 0.15, 0.38], [0, 0.4, 0], null, 0.05); B.con('#33373b', 'alluminio', 0.2).scatola([0.26, 0.26, 0.3], [-0.14, 0.18, 0], null, 0.02); B.con('#8b9297', 'alluminio').tornio([[0, 0.12], [0.1, 0.11], [0.12, 0.08], [0.12, -0.1], [0, -0.12]], 16, [0.15, 0.18, 0], [0, 0, PI / 2]); if (B.grado > 1) for (let k = 0; k < 6; k++) B.scatola([0.27, 0.01, 0.31], [-0.14, 0.09 + k * 0.035, 0], null, 0.002)
    B.cappello([0.5, 0.34], [0, 0.475, 0], null, 0.05, 3)
  }); B.cumulo(x, z, 0.75, 0.07, 0); yield
}

/** Il portale di traliccio delle discese: americana d'alluminio, telone teso con gli elastici, zavorre di cemento. */
export function* traliccio(B, { mezzo = 5, alto = 5.9, colore = '#1c3f78', testo = 'ARRIVO', sotto = 'ZIEL', scacchi = false }) {
  const su = B.suolo, G = B.grado, S = 0.29, D = S / 2, ALU = '#b9bfc4'
  const trave = (a, b) => { // una trave a sezione quadrata: quattro correnti e le diagonali a zigzag
    const d = [b[0] - a[0], b[1] - a[1], 0], L = Math.hypot(...d), giro = Math.atan2(-d[0], d[1]); B.qui([a[0], a[1], a[2] ?? 0], [0, 0, giro], () => {
      B.con(ALU, 'alluminio', 0.35); for (const x of [-D, D]) for (const z of [-D, D]) B.tubo([[x, 0, z], [x, L, z]], 0.025, G > 1 ? 9 : 5, { tappi: false })
      const n = Math.round(L / 0.42); if (G) for (let i = 0; i < n; i++) { const y0 = i / n * L, y1 = (i + 1) / n * L, v = i % 2 ? 1 : -1; for (const z of [-D, D]) B.tubo([[-D * v, y0, z], [D * v, y1, z]], 0.0095, 5, { tappi: false }); for (const x of [-D, D]) B.tubo([[x, y0, D * v], [x, y1, -D * v]], 0.0095, 5, { tappi: false }) } else B.con('#9aa1a6', 'alluminio').scatola([S * 0.55, L, S * 0.55], [0, L / 2, 0], null, 0.01)
      if (G > 1) for (let y = 2; y < L - 0.4; y += 2) for (const x of [-D, D]) for (const z of [-D, D]) { B.con('#8b9297', 'zinco', 0.2).tornio([[0.026, y - 0.05], [0.035, y - 0.045], [0.035, y + 0.045], [0.026, y + 0.05]], 9, [x, 0, z]); B.con('#d9a21c', 'zinco').scatola([0.006, 0.05, 0.09], [x, y, z], null, 0.002) }
    })
  }
  const cima = alto - 0.18; for (const l of [-1, 1]) { const x = l * mezzo, y = su(x, 0); trave([x, y - 0.1], [x, cima + 0.15]); yield }
  trave([-mezzo + 0.16, cima], [mezzo - 0.16, cima]); yield
  for (const l of [-1, 1]) {
    const x = l * mezzo, y = su(x, 0); B.con('#a9afb4', 'alluminio', 0.7).scatola([0.36, 0.36, 0.36], [x, cima, 0], null, 0.03)
    B.con('#8f918c', 'vernice', 0.7); for (const f of [-1, 1]) { const yz = su(x, f * 0.62); B.scatola([0.75, 0.42, 0.5], [x, yz + 0.14, f * 0.6], [0, 0.04 * f, 0], 0.03); B.con('#1c1e21', 'tessuto').scatola([0.06, 0.03, 0.52], [x, yz + 0.355, f * 0.6], null, 0.006); B.con('#8f918c', 'vernice', 0.7) }
    B.cappello([0.7, 0.42], [x, su(x, -0.6) + 0.35, -0.62], null, 0.09, 2); B.cumulo(x, 0, 1.35, 0.15, 0.35, l + 3)
    // materasso attorno al piede
    B.con('#c2551a', 'materasso', 0.35).tornio([[0.26, y + 0.02], [0.33, y + 0.05], [0.33, y + 1.0], [0.315, y + 1.02], [0.33, y + 1.04], [0.33, y + 1.92], [0.27, y + 1.97], [0.2, y + 1.97]], 18, [x, 0, 0]); B.con('#1c1e21', 'tessuto'); for (const h of [0.4, 1.5]) B.tornio([[0.331, y + h], [0.337, y + h + 0.004], [0.337, y + h + 0.046], [0.331, y + h + 0.05]], 18, [x, 0, 0])
    for (const f of [-1, 1]) { const px = l * (mezzo + 1.9), pz = f * 2.2, b = su(px, pz); B.con('#5d6266', 'zinco').tubo([[x, cima - 0.1, 0], [px, b + 0.1, pz]], 0.006, 5); if (G) { B.con('#8b9297', 'zinco', 0.2).tubo([[px + l * 0.05, b + 0.2, pz], [px - l * 0.1, b - 0.4, pz]], 0.014, 6); B.cumulo(px, pz, 0.24, 0.05, 0.03) } }
  }
  B.cappello([2 * mezzo - 0.5, 0.26], [0, cima + D + 0.02, 0], null, 0.075, 4); yield
  // i due teloni: grinze che partono dagli occhielli, elastici alla trave, orlo cucito
  const W = 2 * mezzo - 0.95, H = 1.06, y0 = cima - 0.24 - H, z = telone(testo, sotto, colore, scacchi), n = Math.round(W / 0.55)
  for (const f of [-1, 1]) {
    const gonfio = (u, v) => { const q = u * n, d = Math.abs(q - Math.round(q)), t = (1 - v) ** 0; return f * (D + 0.035 + 0.055 * Math.sin(PI * u) * Math.sin(PI * v) + (G ? 0.016 * Math.cos(q * 2 * PI) * ((2 * v - 1) ** 4) + 0.006 * Math.sin(u * 37 + v * 9) : 0)) }
    B.con('#ffffff', 'pvc', 0.2, { vento: (x, y) => { const v = (y - y0) / H, u = (x + W / 2) / W; return [0, 0, 0.045 * Math.sin(PI * Math.max(0, Math.min(1, u))) * Math.sin(PI * Math.max(0, Math.min(1, v))), u * 0.7] } }).griglia(G > 1 ? n * 6 : G ? n * 2 : 6, G > 1 ? 12 : 4, (u, v) => { const x = (f < 0 ? 0.5 - u : u - 0.5) * W; return [x, y0 + H * v - 0.012 * Math.abs(Math.sin(u * n * PI)) * (v > 0.9 ? 1 : v < 0.1 ? -1 : 0), gonfio(u, v)] }, { zona: z, metri: [W, H] })
    if (G > 1) for (let k = 0; k <= n; k++) for (const v of [0, 1]) { const x = (k / n - 0.5) * W, y = y0 + v * H; B.con('#8b9297', 'alluminio').anello(0.013, 0.004, [x * 0.995, y + (v ? -0.03 : 0.03), f * (D + 0.05)], null, 10, 4); if (v) B.con('#1c1e21', 'gomma').tubo([[x * 0.995, y - 0.03, f * (D + 0.052)], [x * 0.995, cima - D + 0.02, f * (D + 0.027)]], 0.005, 4) }
  }
  B.con('#5d6266', 'zinco').tubo([[-mezzo + D, y0 + 0.02, 0], [mezzo - D, y0 + 0.02, 0]], 0.012, 6)
}
const telone = (testo, sotto, colore, scacchi) => T(`te${testo}|${colore}`, 1024, 116, (x) => {
  const g = x.createLinearGradient(0, 0, 1024, 0); g.addColorStop(0, colore); g.addColorStop(1, scuro(colore, 0.55)); x.fillStyle = g; x.fillRect(0, 0, 1024, 116); x.globalAlpha = 0.16; x.fillStyle = '#fff'; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(690 + i * 70, 116); x.lineTo(760 + i * 70, 0); x.lineTo(782 + i * 70, 0); x.lineTo(712 + i * 70, 116); x.fill() } x.globalAlpha = 1
  if (scacchi) { quadri(x, 0, 0, 7, 6, 19.4); quadri(x, 1024 - 136, 0, 7, 6, 19.4) } x.fillStyle = '#f4f3ee'; x.fillRect(0, 108, 1024, 4); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = font(82, 800, true); x.fillText(testo, 512, 44, scacchi ? 700 : 980); x.font = font(24, 600); x.fillText(sotto, 512, 92, 640)
})

/** La bandiera a goccia: asta di fibra che si piega, telo con le pieghe del vento, base a croce coi pesi. */
export const stampaVela = (testo, fondo, sopra) => T(`ve${testo}|${fondo}`, 128, 512, (x) => {
  x.fillStyle = fondo; x.fillRect(0, 0, 128, 512); x.fillStyle = sopra; x.beginPath(); x.moveTo(0, 0); x.lineTo(128, 0); x.lineTo(128, 96); x.lineTo(0, 150); x.fill(); x.fillStyle = '#f4f3ee'; x.beginPath(); x.moveTo(0, 158); x.lineTo(128, 104); x.lineTo(128, 114); x.lineTo(0, 168); x.fill()
  x.save(); x.translate(64, 330); x.rotate(-PI / 2); x.font = font(88, 800, true); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(testo, 0, 4, 320); x.restore()
})
export function bandiera(B, [x, z], { alto = 4.8, largo = 0.95, verso = 1, zona }) {
  const y = B.suolo(x, z), G = B.grado, curva = (v) => (v > 0.66 ? ((v - 0.66) / 0.34) ** 2 : 0), asta = (v) => 0.012 * Math.sin(v * PI) * alto + curva(v) * largo * 0.86, q = (v) => 0.17 + 0.83 * v - 0.075 * curva(v)
  const fase = caso(x, z)
  const onda = (px, py) => { const u = Math.max(0, Math.min(1, (px - x) * verso / largo)), v = (py - y) / alto; return [0.03 * v * v, 0, 0.17 * u ** 1.2 * (0.35 + 0.65 * Math.sin(Math.min(1, v) * PI)) + 0.05 * v * v, fase - u * 0.16 - v * 0.1] }
  B.con('#2a2d30', 'pvc', 0, { vento: (px, py) => { const v = (py - y) / alto; return [0.03 * v * v, 0, 0.05 * v * v, fase] } }).tubo(Array.from({ length: 15 }, (_, i) => { const v = i / 14, h = i ? q((i - 1) / 13) * alto : -0.1; return [x + verso * (i ? asta((i - 1) / 13) : 0), y + h, z] }), (t) => 0.02 - 0.012 * t, 7)
  B.con('#ffffff', 'tessuto', 0, { vento: onda }).griglia(G > 1 ? 10 : G ? 5 : 2, G > 1 ? 30 : 12, (u, v) => {
    const a = asta(v), f = Math.max(a + 0.03, largo * (0.90 + 0.1 * Math.sin(v * 2.6)) - curva(v) * largo * 0.06 - 0.12 * largo * (v < 0.1 ? (1 - v / 0.1) ** 2 : 0)); const px = a + (f - a) * u; return [x + verso * px, y + q(v) * alto, z + 0.055 * u * Math.sin(u * 5 - v * 13 + fase * 9) + 0.02 * u * Math.sin(v * 31 + u * 4)]
  }, { zona, stampa: (u, v) => [verso > 0 ? 1 - u : u, v], metri: [largo, alto], rovescia: verso < 0 })
  if (!G) return
  if (G > 1) { B.con('#f1f0ea', 'tessuto', 0, { vento: onda }); for (let k = 0; k < 7; k++) { const v = k / 7, p = asta(v); B.scatola([0.05, 0.03, 0.03], [x + verso * p, y + q(v) * alto, z], null, 0.006) } }
  B.con('#23262a', 'vernice', 0.5); for (const a of [0.4, 0.4 + PI / 2]) B.scatola([0.86, 0.03, 0.045], [x, y + 0.035, z], [0, a, 0], 0.006); B.con('#2a2d30', 'gomma', 0.7).tornio([[0.12, 0.02], [0.33, 0.03], [0.37, 0.08], [0.33, 0.15], [0.12, 0.16]], 20, [x, y, z]); B.tornio([[0.028, 0], [0.034, 0.02], [0.034, 0.3], [0.026, 0.32]], 9, [x, y, z]); B.cumulo(x, z, 0.62, 0.08, 0.18, fase * 9)
}
const orlata = () => T('fiamma', 48, 48, (x) => { x.scale(0.75, 0.75); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 64, 64); x.fillStyle = 'rgba(0,0,0,.20)'; x.fillRect(0, 0, 5, 64); x.fillRect(59, 0, 5, 64); x.fillRect(0, 0, 64, 5); x.fillStyle = 'rgba(0,0,0,.38)'; for (let i = 0; i < 64; i += 4) { x.fillRect(6, i, 1, 2); x.fillRect(57, i, 1, 2); x.fillRect(i, 7, 2, 1) } })
/** Una fiamma di stoffa orlata: lato lungo da p(0) a p(1) (s da 0 a 1), punta a distanza `lungo` nella direzione `giu`, che ondeggia lungo `fuori`. Pieghe che nascono dai due capi e si aprono verso la punta. */
export function fiamma(B, colore, p, { largo, lungo, giu, fuori, seme = 0, vento, punta = 0.07, brina = 0 }) {
  const G = B.grado, nu = G > 1 ? 8 : G ? 4 : 2, nv = G > 1 ? 9 : G ? 4 : 1, a = seme * 6.3
  B.con(colore, 'tessuto', brina, { vento }).griglia(nu, nv, (u, v) => {
    const s = 0.5 + (u - 0.5) * (1 - v * (1 - punta)), c = p(s), w = u - 0.5, o = largo * v ** 0.8 * (0.15 * Math.sin(a + v * 3.4) + 0.11 * Math.sin(u * 9 + a * 2 + v * 1.5) * (1 - 0.55 * v) + 0.05 * Math.sin(u * 17 - v * 4 + a)) + (G > 1 && v === 0 ? 0 : 0), q = lungo * v * (1 - 0.10 * Math.abs(w) - 0.05 * Math.sin(a * 3) * v)
    return [c[0] + giu[0] * q + fuori[0] * o, c[1] + giu[1] * q + fuori[1] * o, c[2] + giu[2] * q + fuori[2] * o]
  }, { metri: [largo, lungo], rovescia: true, zona: orlata(), stampa: (u, v) => [u, 1 - v] })
  if (G > 1) B.con(colore, 'tessuto', brina, { vento }).tubo([0, 0.25, 0.5, 0.75, 1].map((t) => p(t)), (t) => 0.0105 + 0.0025 * Math.sin(t * 9 + a), 7, { tappi: false }) // la guaina in cui passa la fune
}
/** Un filo di bandierine di stoffa fra due punti: pende, e ogni triangolo si torce per conto suo. */
export function bandierine(B, a, b, { colori = ['#b3221c', '#e0b021', '#1c4f9c', '#eceae2', '#1d7a4c'], pancia = 0.4, passo = 0.42, corda = ['#e5e3da', 0.006] } = {}) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(3, Math.round(L / passo)), p = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - pancia * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t], dx = (b[0] - a[0]) / L, dz = (b[2] - a[2]) / L
  const filo = (t) => 0.05 * 4 * t * (1 - t); B.con(corda[0], 'corda', 0, { vento: (x, y, z) => { const t = Math.abs(b[0] - a[0]) > Math.abs(b[2] - a[2]) ? (x - a[0]) / (b[0] - a[0]) : (z - a[2]) / (b[2] - a[2]), k = filo(Math.max(0, Math.min(1, t))); return [-dz * k, 0, dx * k, 0.2] } }).tubo(Array.from({ length: B.grado > 1 ? 17 : 9 }, (_, i) => p(i / (B.grado > 1 ? 16 : 8))), corda[1], B.grado > 1 ? 6 : 4, { tappi: false }); if (!B.grado) return
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, w = 0.30, h = 0.36, c = p(t), k = filo(t), ps = caso(i, L), storto = 0.25 * (ps - 0.5)
    fiamma(B, colori[i % colori.length], (s) => p(t + (s - 0.5) * w / L), { largo: w, lungo: h, giu: [dx * storto, -1, dz * storto], fuori: [-dz, 0, dx], seme: ps, vento: (x, y, z) => { const v = Math.min(1, Math.max(0, (c[1] - y) / h)), m = k + 0.10 * v ** 1.6; return [-dz * m, 0.02 * v, dx * m, 0.2 + v * (0.12 + 0.2 * ps)] } })
  }
}

/** Il cancelletto: due paletti robusti, le molle, il sensore; la bacchetta è a parte perché si apre. */
export function* cancelletto(B, z = 0.35) {
  for (const l of [-1, 1]) { const x = l * 0.5, y = B.suolo(x, z); B.con('#b3221c', 'vernice', 0.5).tornio([[0.055, -0.3], [0.055, 0.55], [0.05, 0.62], [0.03, 0.645], [0, 0.65]], 16, [x, y, z]); B.con('#f1f0ea', 'rifrangente', 0.2).tornio([[0.056, 0.32], [0.0575, 0.322], [0.0575, 0.40], [0.056, 0.402]], 16, [x, y, z]); B.con('#23262a', 'vernice').scatola([0.08, 0.11, 0.08], [x - l * 0.01, y + 0.52, z + 0.06], null, 0.014); B.con('#8b9297', 'alluminio').tornio([[0.022, 0.44], [0.022, 0.6]], 10, [x - l * 0.05, y, z + 0.06]); B.cumulo(x, z, 0.3, 0.08, 0.06) } yield
  B.con('#17191b', 'gomma').curvo([[0.52, B.suolo(0.52, z) + 0.5, z + 0.1], [0.75, B.suolo(0.75, z) + 0.06, z + 0.25], [1.4, B.suolo(1.4, z - 0.2) + 0.02, z - 0.2], [2.4, B.suolo(2.4, -0.4) + 0.02, -0.4]], 0.009, 5)
}
export function bacchetta(B) { B.con('#c9ced2', 'alluminio').tubo([[0, 0, 0], [0.42, 0, 0]], 0.0075, 7); B.con('#d9541a', 'gomma').tubo([[0.3, 0, 0], [0.44, 0, 0]], 0.013, 7); B.con('#23262a', 'vernice').tornio([[0.024, -0.03], [0.024, 0.03]], 10) }
/** Fotocellule del cronometro: treppiedi col proiettore e il riflettore, uno per lato. */
export function fotocellula(B, x, z, verso) {
  const y = B.suolo(x, z), h = 0.98; B.con('#2a2d30', 'vernice', 0.3); for (let k = 0; k < 3; k++) { const a = k * 2.094 + 0.5; B.tubo([[x, y + 0.66, z], [x + Math.cos(a) * 0.27, B.suolo(x + Math.cos(a) * 0.27, z + Math.sin(a) * 0.27) - 0.05, z + Math.sin(a) * 0.27]], 0.011, 6) } B.con('#b4babf', 'alluminio').tubo([[x, y + 0.6, z], [x, y + h - 0.05, z]], 0.016, 8)
  B.con('#d9a21c', 'vernice', 0.7).scatola([0.2, 0.13, 0.12], [x, y + h, z], null, 0.022); B.con('#1c1f22', 'gomma').tornio([[0.03, 0], [0.045, 0.01], [0.045, 0.05], [0.036, 0.055], [0.034, 0.02]], 14, [x - verso * 0.1, y + h, z], [0, 0, verso * PI / 2]); B.con('#8a1410', 'vetro').disco(0.033, [x - verso * 0.128, y + h, z], [0, -verso * PI / 2, 0], null, 14); if (B.grado > 1) { B.con('#17191b', 'gomma').curvo([[x + verso * 0.1, y + h, z], [x + verso * 0.2, y + 0.5, z + 0.04], [x + verso * 0.3, y + 0.03, z + 0.1], [x + verso * 0.8, B.suolo(x + verso * 0.8, z) + 0.02, z]], 0.007, 5); B.cappello([0.19, 0.11], [x, y + h + 0.066, z], null, 0.03, 2) }
}
/** Il baracchino di partenza: assi di larice, tetto con la neve, panca, cronometro sul banco, orologio che batte. */
export function* capanno(B, x, z, giro, nome) {
  const y = Math.min(B.suolo(x - 0.9, z), B.suolo(x + 0.9, z)), LEGNO = '#806049', CH = '#9d7a59', W = 2.3, D = 1.7, H = 2.05
  yield* B.dentro([x, y, z], [0, giro, 0], function* () { // aperto davanti (−z)
    for (const a of [-1, 1]) for (const b of [-1, 1]) B.con(LEGNO, 'legno', 0.2).scatola([0.1, H + (b < 0 ? 0.32 : 0) + 0.4, 0.1], [a * W / 2, (H + (b < 0 ? 0.32 : 0) - 0.4) / 2, b * D / 2], null, 0.01)
    const tavole = B.grado > 1 ? 13 : B.grado ? 7 : 1; for (let k = 0; k < tavole; k++) { const h = (H - 0.08) / tavole, yy = 0.1 + (k + 0.5) * h, c = ['#806049', '#8a694f', '#745540', '#917055'][(caso(k, 3) * 4) | 0]; B.con(c, 'legno', 0.12).scatola([W, h - 0.012, 0.026], [0, yy, D / 2 + 0.045], null, 0.004); for (const l of [-1, 1]) if (yy < 1.0 || l > 0) B.scatola([D, h - 0.012, 0.026], [l * (W / 2 + 0.045), yy, 0], [0, PI / 2, 0], 0.004) } yield
    B.con(CH, 'legno', 0.1).scatola([W + 0.1, 0.06, D + 0.1], [0, 0.08, 0], null, 0.01).scatola([W - 0.1, 0.05, 0.42], [0, 0.95, -D / 2 + 0.16], null, 0.01)
    const incl = Math.atan2(0.32, D); B.qui([0, H + 0.24, 0], [-incl, 0, 0], () => { B.con('#5b3d25', 'legno', 0.4); const n = B.grado > 1 ? 9 : 1; for (let k = 0; k < n; k++) B.scatola([(W + 0.5) / n - 0.008, 0.035, D + 0.6], [(k + 0.5) / n * (W + 0.5) - (W + 0.5) / 2, 0, 0], null, 0.006); B.cappello([W + 0.5, D + 0.6], [0, 0.02, 0], null, 0.24, 6) }); yield
    // insegna sul bordo del tetto, cronometro, orologio
    const z0 = -D / 2 - 0.36; B.con('#ffffff', 'legno', 0.25, { segni: 8 }).scatola([1.9, 0.32, 0.035], [0, H + 0.46, z0], [0, PI, 0], 0.006, { davanti: T('cap', 512, 86, (c) => { c.fillStyle = '#bd9c70'; c.fillRect(0, 0, 512, 86); c.fillStyle = '#4b2c14'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = font(58, 800); c.fillText('PARTENZA · START', 256, 46, 480) }) }); if (B.grado > 1) for (const l of [-1, 1]) B.bullone(l * 0.88, H + 0.46, z0 - 0.018, 0.013, [0, PI, 0])
    B.con('#d9dad6', 'vernice', 0.1).scatola([0.44, 0.3, 0.3], [0.5, 1.13, -D / 2 + 0.2], [0.0, 0, 0], 0.02); B.con('#ffffff', 'liscio').scatola([0.38, 0.22, 0.004], [0.5, 1.14, -D / 2 + 0.048], [0, PI, 0], 0.001, { davanti: T('crono', 224, 128, (c) => { c.fillStyle = '#17191c'; c.fillRect(0, 0, 224, 128); c.fillStyle = '#e8541a'; c.font = font(58, 800); c.textAlign = 'center'; c.fillText('00.00', 112, 58); c.fillStyle = '#8d969c'; c.font = font(17, 600); c.fillText('CRONO · ZEITNAHME', 112, 80); for (let i = 0; i < 6; i++) { c.fillStyle = i ? '#c9cdd0' : '#2f9a55'; c.fillRect(18 + i * 33, 94, 24, 18) } }) })
    B.con('#17191b', 'gomma').curvo([[0.72, 1.1, -0.5], [0.95, 0.98, -0.45], [1.0, 0.5, -0.5], [0.9, 0.1, -0.9]], 0.009, 5); B.con('#c2551a', 'pvc').tornio([[0.1, 0.98], [0.11, 1.0], [0.09, 1.2], [0.06, 1.24], [0.02, 1.25]], 14, [-0.55, 0, -0.62]) // il thermos
    B.con('#1c4f9c', 'tessuto', 0.1).scatola([0.4, 0.3, 0.24], [-0.6, 0.27, 0.3], [0, 0.3, 0], 0.07)
  }); for (const [a, b] of [[-1.1, -0.8], [1.1, -0.8], [-1.1, 0.85], [1.1, 0.85]]) { const c = Math.cos(giro), s = Math.sin(giro); B.cumulo(x + a * c + b * s, z - a * s + b * c, 0.55, 0.14, 0) }
}

/** I blocchi di materasso che chiudono l'arrivo, uno accanto all'altro lungo i punti [x, z]. */
export function* materassi(B, punti, colori = ['#1c3f78', '#e9e7df'], guarda = 1) {
  const Q = lungo(punti, 1.95); let i = 0
  for (const { x, z, giro } of Q) { const y = B.suolo(x, z), k = i++; B.qui([x, y, z], [0.02 * Math.sin(k * 5), giro + 0.05 * Math.sin(k * 3), 0], () => {
    B.con(colori[k % colori.length], 'materasso', 0.45); const G = B.grado; if (!G) { B.scatola([1.92, 1.15, 0.36], [0, 0.55, 0], null, 0.05); return }
    // un cuscino vero: le facce si gonfiano fra una cucitura e l'altra
    for (const f of [-1, 1]) B.griglia(G > 1 ? 16 : 6, G > 1 ? 10 : 4, (u, v) => { const a = Math.min(u, 1 - u) * 1.92, b = Math.min(v, 1 - v) * 1.17, e = Math.min(1, a / 0.09) ** 0.5 * Math.min(1, b / 0.09) ** 0.5; return [(u - 0.5) * 1.93 * f, v * 1.17 - 0.03, f * (0.10 + 0.09 * e + 0.018 * Math.sin(v * PI) * Math.sin(u * PI))] }, { metri: [1.93, 1.17] })
    B.scatola([1.9, 1.13, 0.22], [0, 0.55, 0], null, 0.03); if (k % 2 === 0) B.con('#ffffff', 'pvc', 0.2).griglia(6, 3, (u, v) => [-guarda * (u - 0.5) * 1.35 * -1, 0.42 + v * 0.4, guarda * (0.211 + 0.012 * Math.sin(v * PI) * Math.sin(u * PI))], { zona: sponsor(k / 2 | 0), metri: [1.35, 0.4], rovescia: guarda < 0, stampa: (u, v) => [guarda < 0 ? 1 - u : u, v] })
    if (G > 1) { B.con('#1c1e21', 'tessuto'); for (const h of [0.25, 0.9]) B.scatola([0.14, 0.045, 0.012], [0.96, h, 0.19], null, 0.004); B.cappello([1.8, 0.34], [0, 1.13, 0], null, 0.075, k) } else B.cappello([1.8, 0.34], [0, 1.13, 0], null, 0.07, k)
  }); if (B.grado) B.cumulo(x, z, 0.95, 0.09, 0, k); if (k % 3 === 2) yield }
}
/** Punti equidistanti lungo una spezzata [x, z]. */
export function lungo(punti, passo) { const s = [0]; for (let i = 1; i < punti.length; i++) s.push(s[i - 1] + Math.hypot(punti[i][0] - punti[i - 1][0], punti[i][1] - punti[i - 1][1])); const L = s.at(-1), n = Math.max(1, Math.round(L / passo)), out = []; for (let k = 0; k < n; k++) { const q = (k + 0.5) / n * L; let i = 1; while (i < s.length - 1 && s[i] < q) i++; const t = (q - s[i - 1]) / (s[i] - s[i - 1]), a = punti[i - 1], b = punti[i]; out.push({ x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, giro: -Math.atan2(b[1] - a[1], b[0] - a[0]) }) } return out }
/** Le transenne del pubblico: tubo zincato, dodici aste, piedi piatti; una su tre porta un telo. */
export function* transenne(B, punti) {
  let i = 0; for (const { x, z, giro } of lungo(punti, 2.3)) { const y = B.suolo(x, z), k = i++, W = 2.18, G = B.grado, sx = (B.suolo(x + Math.cos(giro) * 1, z - Math.sin(giro) * 1) - B.suolo(x - Math.cos(giro) * 1, z + Math.sin(giro) * 1)) / 2; B.qui([x, y + 0.04, z], [0, giro + 0.03 * Math.sin(k * 4), Math.atan(sx)], () => {
    B.con('#b4babf', 'zinco', 0.35); B.curvo([[-W / 2, 0.16, 0], [-W / 2, 0.98, 0], [-W / 2 + 0.1, 1.08, 0], [W / 2 - 0.1, 1.08, 0], [W / 2, 0.98, 0], [W / 2, 0.16, 0]], 0.019, 8, 2); B.tubo([[-W / 2, 0.22, 0], [W / 2, 0.22, 0]], 0.016, 6)
    if (G) for (let a = 1; a < (G > 1 ? 14 : 8); a++) { const X = -W / 2 + a * W / (G > 1 ? 14 : 8); B.tubo([[X, 0.22, 0], [X, 1.075, 0]], 0.0075, G > 1 ? 6 : 3, { tappi: false }) }
    for (const l of [-1, 1]) { B.scatola([0.05, 0.012, 0.62], [l * W * 0.36, 0.0, 0], null, 0.004); B.tubo([[l * W * 0.36, 0.01, -0.02], [l * W * 0.36, 0.23, 0]], 0.014, 6) } if (G > 1) { B.anello(0.03, 0.006, [W / 2 + 0.03, 0.85, 0], [PI / 2, 0, 0], 12, 5); B.anello(0.03, 0.006, [W / 2 + 0.03, 0.35, 0], [PI / 2, 0, 0], 12, 5) }
    if (k % 3 === 1) { const zo = sponsor(k + 2); for (const f of [-1, 1]) B.con('#ffffff', 'pvc', 0.1, { vento: (X) => [0, 0, 0.012, X * 0.2] }).griglia(G > 1 ? 14 : 3, G > 1 ? 5 : 2, (u, v) => [f * (u - 0.5) * 2.0, 0.3 + v * 0.66, f * 0.024 + 0.01 * Math.sin(u * 19) * (2 * v - 1) ** 2], { zona: zo, metri: [2, 0.66] }) } else B.cappello([W * 0.8, 0.045], [0, 1.092, 0], null, 0.03, k)
  }); if (G) { const c = Math.cos(giro), s = Math.sin(giro); for (const l of [-1, 1]) B.cumulo(x + c * l * W * 0.36, z - s * l * W * 0.36, 0.34, 0.06, 0, k + l) } if (k % 3 === 2) yield }
}
/** Pannelli di sponsor su picchetti, come lungo le piste di gara. */
export function pannelloGara(B, x, z, giro, i) { const y = B.suolo(x, z); B.qui([x, y, z], [0.04, giro, 0.02 * Math.sin(i * 3)], () => { for (const l of [-1, 1]) B.con('#b4babf', 'zinco', 0.3).tubo([[l * 0.86, -0.3, 0], [l * 0.86, 0.98, 0]], 0.016, 8); B.con('#ffffff', 'pvc', 0.35).lastra(targa(1.9, 0.56, 0.03, 2), 0.014, { davanti: sponsor(i), dietro: sponsor(i + 1), orlo: ['#b4babf', 'alluminio'] }) }); return B }

/** Il podio di legno, con la moquette e i numeri, e dietro il fondale con gli sponsor. */
export function* podio(B, x, z, giro) {
  const y = B.suolo(x, z) - 0.04; yield* B.dentro([x, y, z], [0, giro, 0], function* () { // guarda −z
    for (const [n, a, h] of [['1', 0, 0.78], ['2', 0.92, 0.54], ['3', -0.92, 0.38]]) { B.con('#806049', 'legno', 0.1).scatola([0.9, h + 0.2, 0.8], [a, h / 2 - 0.1, 0], null, 0.012); B.con('#8e1f1b', 'tessuto', 0.35).scatola([0.92, 0.02, 0.82], [a, h + 0.008, 0], null, 0.008); const c = { 1: '#d9a21c', 2: '#aab1b6', 3: '#a8693a' }[n]; B.con('#ffffff', 'legno', 0.1).scatola([0.42, Math.min(0.42, h - 0.06), 0.02], [a, h / 2, -0.408], [0, PI, 0], 0.004, { davanti: T(`podio${n}`, 96, 96, (q) => { q.fillStyle = c; q.fillRect(0, 0, 96, 96); q.fillStyle = '#1c1e21'; q.font = font(92); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(n, 48, 53) }) }); if (B.grado > 1) for (const l of [-1, 1]) B.bullone(a + l * 0.38, h - 0.08, -0.401, 0.012, [0, PI, 0]).bullone(a + l * 0.38, 0.12, -0.401, 0.012, [0, PI, 0]) } yield
    // fondale
    B.con('#b4babf', 'alluminio', 0.3); for (const l of [-1, 0, 1]) { B.tubo([[l * 1.75, -0.3, 0.85], [l * 1.75, 2.5, 0.85]], 0.022, 8); B.tubo([[l * 1.75, 1.7, 0.86], [l * 1.75, 0, 1.75]], 0.018, 7) } B.tubo([[-1.78, 2.48, 0.85], [1.78, 2.48, 0.85]], 0.022, 8)
    const zo = T('fondale', 512, 320, (c) => { c.fillStyle = '#eceae3'; c.fillRect(0, 0, 512, 320); for (let j = 0; j < 6; j++) for (let i = 0; i < 4; i++) { const [n, a, b] = SPONSOR[(i + j * 2) % 6], X = i * 136 + (j % 2 ? -36 : 24), Y = 10 + j * 52; c.fillStyle = a === '#f0efe8' ? b : a; c.font = font(27, 800, i % 2); c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(n, X, Y + 18, 112) } })
    for (const f of [-1, 1]) B.con(f < 0 ? '#ffffff' : '#d5d3cb', 'pvc', 0.1, { vento: (X, Y) => [0, 0, 0.02 * Math.cos(X * 0.8), X * 0.1] }).griglia(B.grado > 1 ? 24 : 5, B.grado > 1 ? 14 : 3, (u, v) => { const X = (u - 0.5) * 3.44; return [f * X, 0.34 + v * 2.08, 0.845 + f * 0.004 + 0.02 * Math.sin(v * PI) * Math.sin(u * 13) * (0.3 + (2 * u - 1) ** 2)] }, { zona: f < 0 ? zo : null, metri: [3.44, 2.08] })
  }); const c = Math.cos(giro), s = Math.sin(giro); for (const [a, b] of [[-1.4, -0.3], [1.4, -0.3], [0, -0.5], [-1.75, 0.85], [1.75, 0.85]]) B.cumulo(x + a * c + b * s, z - a * s + b * c, 0.5, 0.1, 0)
}
/** La struttura del tabellone dei tempi: traliccio basso, cassa nera con le ventole, scritte. Le cifre stanno in Cifre. */
export function* tabellone(B, x, z, giro) {
  const y = B.suolo(x, z); yield* B.dentro([x, y, z], [0, giro, 0], function* () {
    for (const l of [-1, 1]) { B.con('#b4babf', 'alluminio', 0.3); for (const a of [-0.1, 0.1]) for (const b of [0.1, 0.3]) B.tubo([[l * 1.2 + a, -0.3, b], [l * 1.2 + a, 3.0, b]], 0.02, 7); if (B.grado) for (let k = 0; k < 8; k++) { const v = k % 2 ? 1 : -1; for (const b of [0.1, 0.3]) B.tubo([[l * 1.2 - 0.1 * v, k * 0.38, b], [l * 1.2 + 0.1 * v, (k + 1) * 0.38, b]], 0.008, 4, { tappi: false }) } B.con('#8f918c', 'vernice', 0.8).scatola([0.6, 0.3, 0.7], [l * 1.2, 0.1, 0.35], null, 0.03) } yield
    B.con('#1a1c1f', 'vernice', 0.4).scatola([3.1, 1.5, 0.24], [0, 2.3, -0.02], null, 0.03); B.con('#2a2d31', 'alluminio', 0.4).scatola([3.2, 0.05, 0.42], [0, 3.075, -0.08], null, 0.01); B.cappello([3.1, 0.38], [0, 3.1, -0.08], null, 0.12, 5); if (B.grado > 1) for (const l of [-1, 0, 1]) { B.con('#33373b', 'vernice').tornio([[0.16, 0], [0.17, 0.02], [0.13, 0.03]], 18, [l * 0.95, 2.3, 0.1], [PI / 2, 0, 0]); for (let k = 0; k < 4; k++) B.anello(0.04 + k * 0.035, 0.004, [l * 0.95, 2.3, 0.128], null, 16, 4) }
    B.con('#ffffff', 'liscio').scatola([2.96, 0.36, 0.006], [0, 2.81, -0.143], [0, PI, 0], 0.001, { davanti: T('tempi', 512, 62, (c) => { c.fillStyle = '#1c3f78'; c.fillRect(0, 0, 512, 62); c.fillStyle = '#f2f1ea'; c.font = font(38, 800); c.textBaseline = 'middle'; c.fillText('TEMPO · ZEIT', 16, 34, 230); c.textAlign = 'right'; c.font = font(25, 700, true); c.fillText('NEVALTA CRONO', 496, 34) }) })
    B.con('#0c0d0f', 'liscio').scatola([2.96, 0.98, 0.006], [0, 2.11, -0.143], null, 0.002); B.con('#17191b', 'gomma').curvo([[1.2, 1.6, 0.12], [1.35, 1.1, 0.2], [1.3, 0.2, 0.25], [1.9, 0.0, 0.8]], 0.016, 6)
  }); const c = Math.cos(giro), s = Math.sin(giro); for (const l of [-1, 1]) B.cumulo(x + l * 1.2 * c + 0.3 * s, z - l * 1.2 * s + 0.3 * c, 0.75, 0.16, 0)
}
/** Cifre a led che si cambiano spostando le coordinate, senza ridisegnare né caricare niente. */
export class Cifre {
  constructor(quante = 5, w = 2.8, h = 0.84) {
    const S = '0123456789,-+ ', t = document.createElement('canvas'), L = 48, A = 72; t.width = L * S.length; t.height = A; const c = t.getContext('2d'); c.fillStyle = '#08090b'; c.fillRect(0, 0, t.width, A); const P = 6
    for (const [k, s] of [...S].entries()) { const q = document.createElement('canvas'); q.width = L / P; q.height = A / P; const o = SEG[s] ?? []; for (let y = 0; y < A / P; y++) for (let x = 0; x < L / P; x++) { const on = o[y - 1]?.[x - 1] === '#'; c.fillStyle = on ? '#ffb52e' : '#1d1407'; c.beginPath(); c.arc(k * L + (x + 0.5) * P, (y + 0.5) * P, on ? 2.7 : 2, 0, 7); c.fill() } }
    const m = new THREE.CanvasTexture(t); m.colorSpace = THREE.SRGBColorSpace; m.anisotropy = 4; const g = mergeGeometries(Array.from({ length: quante }, (_, i) => new THREE.PlaneGeometry(w / quante, h).translate((i + 0.5) * w / quante - w / 2, 0, 0))); this.S = S; this.n = quante; this.uv = g.attributes.uv; this.o = new THREE.Mesh(g.rotateY(PI), new THREE.MeshBasicMaterial({ map: m, toneMapped: false })); this.scritto = ''; this.o.userData.senzaPiede = true
  }
  scrivi(testo) { if (testo === this.scritto) return; this.scritto = testo; const N = this.S.length; for (let i = 0; i < this.n; i++) { const p = i - (this.n - testo.length), k = p < 0 ? N - 1 : Math.max(0, this.S.indexOf(testo[p])); for (let j = 0; j < 4; j++) this.uv.setX(i * 4 + j, (k + (j % 2 ? 0.98 : 0.02)) / N) } this.uv.needsUpdate = true }
}
const SEG = { 0: ['.####.', '##..##', '##..##', '##..##', '##..##', '##..##', '##..##', '##..##', '##..##', '.####.'], 1: ['..##..', '.###..', '####..', '..##..', '..##..', '..##..', '..##..', '..##..', '..##..', '######'], 2: ['.####.', '##..##', '....##', '....##', '...##.', '..##..', '.##...', '##....', '##....', '######'], 3: ['.####.', '##..##', '....##', '....##', '..###.', '....##', '....##', '....##', '##..##', '.####.'], 4: ['...##.', '..###.', '.####.', '.#.##.', '##.##.', '##.##.', '######', '...##.', '...##.', '...##.'], 5: ['######', '##....', '##....', '##....', '#####.', '....##', '....##', '....##', '##..##', '.####.'], 6: ['..###.', '.##...', '##....', '##....', '#####.', '##..##', '##..##', '##..##', '##..##', '.####.'], 7: ['######', '....##', '....##', '...##.', '...##.', '..##..', '..##..', '.##...', '.##...', '.##...'], 8: ['.####.', '##..##', '##..##', '##..##', '.####.', '##..##', '##..##', '##..##', '##..##', '.####.'], 9: ['.####.', '##..##', '##..##', '##..##', '##..##', '.#####', '....##', '....##', '...##.', '.###..'], ',': ['', '', '', '', '', '', '', '..##..', '..##..', '.##...'], '-': ['', '', '', '', '######', '######'], '+': ['', '', '..##..', '..##..', '######', '######', '..##..', '..##..'] }

// ───────── Il colorante sulla neve: granuloso, coi bordi spruzzati, segue il terreno
let _tinta = null
export const tintaNeve = () => {
  if (_tinta) return _tinta
  _tinta = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 })
  _tinta.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 orlo; varying vec2 vOrlo, vSuo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOrlo=orlo; vSuo=(modelMatrix*vec4(position,1.)).xz;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vOrlo, vSuo;
      float hT(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); } float nT(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hT(i),hT(i+vec2(1,0)),f.x),mix(hT(i+vec2(0,1)),hT(i+vec2(1,1)),f.x),f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n{ float d=length(fwidth(vSuo)); float fine=mix(nT(vSuo*46.)*.55+nT(vSuo*17.)*.45,.5,smoothstep(.02,.09,d)), g=nT(vSuo*3.1)*.6+fine*.7; float b=min(1.-abs(vOrlo.x),1.); float a=smoothstep(0.,.42,b+(g-.62)*.55); diffuseColor.a=a*(.34+.62*g)*vOrlo.y*smoothstep(0.,.3,vOrlo.y-(1.-g)*.45); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.9),(1.-a)*.35); if(diffuseColor.a<.015) discard; }`)
  }
  _tinta.customProgramCacheKey = () => 'tintaNeve'; return _tinta
}
const col = new THREE.Color()
/** Una pennellata fra due file di punti [x, z]; forza 0–1. Restituisce una geometria da fondere. */
export function pennellata(suolo, sinistra, destra, colore, forza = 0.9, su = 0.05) {
  const p = [], o = [], c = [], n = [], I = [], K = 4; col.set(colore)
  { const infila = (L) => { const m = (a, b) => [a[0] + (b[0] - a[0]) * 0.3, a[1] + (b[1] - a[1]) * 0.3]; return [L[0], m(L[0], L[1]), ...L.slice(1, -1), m(L.at(-1), L.at(-2)), L.at(-1)] }; if (sinistra.length > 1) { sinistra = infila(sinistra); destra = infila(destra) } } // le due punte, dove lo spruzzo si perde
  sinistra.forEach((a, i) => { const b = destra[i]; for (let k = 0; k <= K; k++) { const t = k / K, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; p.push(x, suolo(x, z) + su, z); o.push(2 * t - 1, forza * (i && i < sinistra.length - 1 ? 1 : 0)); c.push(col.r, col.g, col.b); n.push(0, 1, 0); if (i && k) { const q = p.length / 3 - 1; I.push(q, q - 1, q - K - 2, q, q - K - 2, q - K - 1) } } })
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('orlo', new THREE.Float32BufferAttribute(o, 2)); g.setIndex(I); return g
}
/** Una riga larga `largo` lungo i punti [x, z], infittita ogni mezzo metro perché segua la neve. */
export function riga(suolo, punti, largo, colore, forza) {
  const S = [], D = []; for (let i = 0; i + 1 < punti.length; i++) { const [ax, az] = punti[i], [bx, bz] = punti[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / 0.5)), nx = -(bz - az) / L * largo / 2, nz = (bx - ax) / L * largo / 2; for (let k = i ? 1 : 0; k <= n; k++) { const t = k / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t; S.push([x - nx, z - nz]); D.push([x + nx, z + nz]) } } return pennellata(suolo, S, D, colore, forza)
}
export const dipinto = (pezzi) => { const m = new THREE.Mesh(mergeGeometries(pezzi), tintaNeve()); for (const g of pezzi) g.dispose(); m.renderOrder = 1; m.receiveShadow = true; m.userData.senzaPiede = true; return m }

// ───────── Le composizioni intere, pronte per la scorta (e per il banco di prova)
export function* partenzaIntera(B, { mezzo, nome, discesa }) {
  if (discesa) yield* traliccio(B, { mezzo, colore: '#8e1f1b', testo: `GARA · ${nome}`.toUpperCase(), sotto: 'PARTENZA · START' }); else yield* arcoGonfiabile(B, { mezzo, colore: '#a81f1a', testo: `GARA · ${nome}`.toUpperCase(), lato: 'START' }); yield
  const V = [stampaVela('PARTENZA', '#a81f1a', '#1c2b45'), stampaVela('NEVALTA', '#1c3f78', '#d9a21c')]
  for (const l of [-1, 1]) { bandiera(B, [l * (mezzo + 1.5), -1.4], { alto: 4.6, verso: l, zona: V[0] }); bandiera(B, [l * (mezzo + 1.0), -11], { alto: 3.5, largo: 0.8, verso: l, zona: V[1] }); yield }
  yield* cancelletto(B, 0.4); yield* capanno(B, mezzo + 3.6, 1.2, -0.32, nome)
  for (const l of [-1, 1]) { const px = l * (mezzo + 4.4), y = B.suolo(px, -6); B.con('#b4babf', 'zinco', 0.2).tubo([[px, y - 0.3, -6], [px, y + 2.2, -6]], 0.022, 8); B.cumulo(px, -6, 0.3, 0.07, 0.03); bandierine(B, [px, y + 2.15, -6], [l * (mezzo + 1), B.suolo(l * (mezzo + 1), -11) + 1.9, -11]); yield }
}
export function* arrivoIntero(B, { mezzo, discesa }) {
  if (discesa) yield* traliccio(B, { mezzo, colore: '#1c3f78', testo: 'ARRIVO', sotto: 'ZIEL · FINISH', scacchi: true }); else yield* arcoGonfiabile(B, { mezzo, colore: '#1c3f78', testo: 'ARRIVO · ZIEL', scacchi: true, lato: 'ARRIVO' }); yield
  const V = [stampaVela('ARRIVO', '#1c3f78', '#d9a21c'), stampaVela('NEVALTA', '#1c3f78', '#d9a21c')]
  for (const l of [-1, 1]) { bandiera(B, [l * (mezzo + 1.5), -1.4], { alto: 4.6, verso: l, zona: V[0] }); fotocellula(B, l * (mezzo - 0.75), 0.75, l); yield }
  yield* tabellone(B, -(mezzo + 3.6), 3.2, 0.38); yield* podio(B, mezzo + 4.4, 9.5, -1.15)
  const m = mezzo; yield* materassi(B, [[-m - 1.2, 4.6], [-m - 2.6, 9], [-m - 2.4, 16]], undefined, 1); yield* materassi(B, [[m + 1.6, 1.5], [m + 2.6, 4.2], [m + 2.5, 6.6]], undefined, -1)
  yield* transenne(B, [[-m - 2.2, 17.4], [-m + 0.2, 23], [-m + 4, 25.5]]); yield* transenne(B, [[m + 2.6, 13.5], [m + 1.4, 20], [m - 2, 25]])
}
/** Per il banco di prova: nome → composizione. */
export function* provaArco(B, quale = 0) { if (quale === 3) yield* traliccio(B, { mezzo: 5, scacchi: true }); else if (quale === 1) yield* arrivoIntero(B, { mezzo: 5 }); else if (quale === 2) yield* arrivoIntero(B, { mezzo: 5, discesa: true }); else yield* partenzaIntera(B, { mezzo: 5, nome: 'Enzian I' }) }
