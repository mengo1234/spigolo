// I gatti delle nevi, rifatti come quelli che si vedono in pista: cingoli larghi con le costole d'alluminio, cabina avanti con il parabrezza panoramico e
// l'interno vero (sedile, leve, schermo), lama a tre pezzi col coltello dentato, fresa con le bandelle che lasciano le righe. Tre modelli, marca inventata:
// 'pista', 'verricello' (torretta, tamburo e braccio col cavo) e 'navetta' (cabina passeggeri dietro). Il davanti guarda +z.
// `solo` dà un pezzo per volta a chi li muove (src/mezzi-visti.js): corpo, vetri, ruota, costola, lama, fresa. Senza, è tutto un pezzo solo, coi vetri scuri.
import { cingolo } from './cingoli.js'
import { tipografia } from './sostanze.js'
import { cabina } from './cabina-gatto.js'
import { pedana } from './pedana-gatto.js'

const PI = Math.PI, PI2 = PI * 2, font = (px, peso = 800, c = false) => `${c ? 'italic ' : ''}${peso} ${px}px "Barlow Condensed", "Arial Narrow", sans-serif`
const T = (chiave, w, h, f) => tipografia().zona(chiave, w, h, f), mix = (a, b, t) => a.map((q, i) => q + (b[i] - q) * t), liscio = (t) => t * t * (3 - 2 * t)
const NERO = '#17191c', GRAFITE = '#2b2f34', FERRO = '#8b9297', ACCIAIO = '#b3babf', GOMMA = '#141517', CHIARO = '#e6e8e6'
/** Le misure che servono anche alla fisica, alle impronte e a chi guida. */
export const CINGOLO = { x: 1.47, largo: 1.22, giro: [-1.95, 1.86, 0.02, 0.96, 0.186] }, RUOTE = { r: 0.345, y: 0.375, z: [-1.36, -0.5, 0.36, 1.22], dx: 0.24 }, LAMA = { z: 3.18, mezza: 2.42, perno: [0, 0.62, 1.95] }, SEDILE = [0, 1.62, 0.62]
export const TINTE = { pista: '#b01f1a', verricello: '#c8921a', navetta: '#1d5c86' }

/** Una lastra curva fra due bordi: a e b sono linee f(t) → punto; `gonfia` la spinge in fuori. */
const tela = (B, a, b, nu, nv, o = {}) => B.griglia(nu, nv, (u, v) => { const p = mix(a(u), b(u), v), g = o.gonfia ? o.gonfia(u, v) : null; return g ? [p[0] + g[0], p[1] + g[1], p[2] + g[2]] : p }, o)
const riga = (P) => (t) => { const k = Math.min(P.length - 1.0001, t * (P.length - 1)), i = Math.floor(k); return mix(P[i], P[i + 1], k - i) }
/** Un cilindro idraulico: canna nera, stelo cromato, occhielli e i due tubi. */
function pistone(B, a, b, r = 0.045, quanto = 0.58) {
  const m = mix(a, b, quanto); B.con(GRAFITE, 'vernice', 0.12).tubo([a, m], r, 14); if (!B.grado) return; B.con('#d3d8dc', 'alluminio').tubo([mix(a, b, quanto - 0.03), b], r * 0.5, 10)
  if (B.grado > 1) { B.con(ACCIAIO, 'zinco').tubo([mix(a, b, quanto - 0.035), mix(a, b, quanto + 0.012)], r * 1.18, 14); for (const p of [a, b]) B.tubo([[p[0] - r * 0.75, p[1], p[2]], [p[0] + r * 0.75, p[1], p[2]]], r * 0.85, 12)
    const s = mix(a, b, 0.12), e = mix(a, b, quanto - 0.08); B.con(GOMMA, 'gomma').curvo([[s[0], s[1] + r, s[2]], [s[0], s[1] + r * 2.1, s[2] + 0.02], [mix(a, b, 0.3)[0], mix(a, b, 0.3)[1] + r * 1.6, mix(a, b, 0.3)[2]], [e[0], e[1] + r * 1.9, e[2]], [e[0], e[1] + r, e[2]]], r * 0.24, 6) }
}
const strisce = () => T('gatto-strisce', 256, 32, (c) => { c.fillStyle = '#e6e3da'; c.fillRect(0, 0, 256, 32); c.fillStyle = '#b0211b'; for (let k = -1; k < 9; k++) { c.beginPath(); c.moveTo(k * 32, 32); c.lineTo(k * 32 + 16, 32); c.lineTo(k * 32 + 48, 0); c.lineTo(k * 32 + 32, 0); c.fill() } })
const NOMI = { pista: ['GATTONE', '600'], verricello: ['GATTONE', '600 W'], navetta: ['GATTONE', 'NAVETTA'] }
/** La fascia lungo il fianco: nome, numero di macchina, e il segno in graniglia. */
const fascia = (tipo, tinta, numero, l) => T(`gatto-fascia|${tipo}|${tinta}|${numero}|${l}`, 384, 55, (x) => { x.scale(0.6, 0.6)
  x.fillStyle = '#22262b'; x.fillRect(0, 0, 640, 92); x.fillStyle = tinta; x.beginPath(); const p = l > 0 ? [[0, 92], [0, 60], [250, 78], [640, 92]] : [[640, 92], [640, 60], [390, 78], [0, 92]]; p.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b)); x.fill()
  const [a, b] = NOMI[tipo]; x.textBaseline = 'middle'; x.fillStyle = '#f0f0ea'; x.font = font(62, 800, true); const w = x.measureText(a).width; const X = l > 0 ? 96 : 640 - 96 - w - 16 - 130; x.fillText(a, X, 42); x.fillStyle = tinta === '#c8921a' ? '#f0b93a' : '#ff6a5c'; if (tipo === 'navetta') x.fillStyle = '#7cc6ee'; x.font = font(b.length > 5 ? 34 : 50, 700, true); x.fillText(b, X + w + 14, 44)
  x.fillStyle = '#f0f0ea'; x.beginPath(); x.roundRect(l > 0 ? 14 : 640 - 78, 12, 64, 60, 8); x.fill(); x.fillStyle = '#22262b'; x.font = font(56); x.textAlign = 'center'; x.fillText(numero, l > 0 ? 46 : 640 - 46, 45)
})

/** Una costola del cingolo, nell'origine con la punta verso +y: traversa d'alluminio, coltello, guide per le ruote, morsetti dei nastri. */
function costola(B, ricca = true) {
  B.con('#a7adb2', 'alluminio', 0.35); if (!B.grado) return void B.scatola([CINGOLO.largo, 0.08, 0.05], [0, 0.07, 0], null, 0.005)
  B.scatola([CINGOLO.largo, 0.022, 0.082], [0, 0.047, 0], null, 0.006); const h = CINGOLO.largo / 2 // il coltello più basso alle punte, piegato
  B.qui([0, 0.056, 0], null, () => B.lastra([[-h, 0], [h, 0], [h, 0.022], [h - 0.07, 0.066], [0.05, 0.078], [-0.05, 0.078], [-h + 0.07, 0.066], [-h, 0.022]], 0.013, { r: 0.002 }))
  if (B.grado > 1 && ricca) { B.con('#8c9398', 'zinco', 0.2); for (const x of [-0.5, -0.27, 0, 0.27, 0.5]) B.scatola([0.05, 0.012, 0.062], [x, 0.063, 0], null, 0.003); B.con('#5d6469', 'alluminio', 0.15); for (const x of [-0.115, 0.115]) B.scatola([0.02, 0.085, 0.05], [x, -0.012, 0], [0, 0, x > 0 ? -0.2 : 0.2], 0.005) }
}
/** Un cerchione forato: labbro, razze larghe con l'orlo rialzato e i vuoti veri in mezzo, mozzo coi dadi. Asse y, il bello verso +y; dentro il raggio r. */
function cerchione(B, r, y, colore, razze = 8) {
  B.con(colore, 'vernice', 0.16).tornio([[r, y + 0.012], [r * 0.985, y + 0.02], [r * 0.94, y + 0.006], [r * 0.9, y - 0.028], [r * 0.84, y - 0.034], [r * 0.835, y - 0.046]], 40)
  for (let k = 0; k < razze; k++) { const a = k / razze * PI2, w = PI / razze // ogni razza si allarga verso il labbro; i bordi piegati in giù fanno da costola
    B.griglia(6, 4, (u, v) => { const q = (u - 0.5) * 2, R = r * (0.40 + 0.45 * v), g = w * (0.40 + 0.34 * Math.abs(2 * v - 0.9) ** 1.7), b = Math.max(0, Math.abs(q) - 0.7) / 0.3; return [Math.cos(a + q * g) * R, y - 0.036 + 0.026 * (1 - v) ** 1.5 - 0.022 * b * b, Math.sin(a + q * g) * R] }, { rovescia: true, metri: [0.08, 0.12] }) }
  B.tornio([[r * 0.43, y - 0.03], [r * 0.42, y - 0.006], [r * 0.38, y], [r * 0.30, y], [r * 0.28, y + 0.012], [r * 0.27, y + 0.035], [r * 0.22, y + 0.044], [0, y + 0.046]], 30); B.con('#101214', 'gomma').tornio([[0, y - 0.085], [r * 0.9, y - 0.08]], 24)
  if (B.grado > 1) { for (let k = 0; k < razze; k++) { const a = (k + 0.5) / razze * PI2; B.bullone(Math.cos(a) * r * 0.345, y, Math.sin(a) * r * 0.345, 0.014, [-PI / 2, 0, 0]) } B.con(ACCIAIO, 'zinco').tornio([[r * 0.13, y + 0.045], [r * 0.125, y + 0.056], [0, y + 0.058]], 18) }
}
/** Una ruota gommata, con l'asse lungo x e il lato bello verso +x: spalla rotonda col cordolo, battistrada a tasselli, cerchione forato, neve rimasta nell'incavo. */
function ruota(B) {
  B.qui([0, 0, 0], [0, 0, -PI / 2], () => { const r = RUOTE.r, G2 = B.grado > 1
    B.con(GOMMA, 'gomma', 0.2).tornio([[r * 0.655, 0.07], [r * 0.665, 0.088], [r * 0.70, 0.097], [r * 0.735, 0.0985], [r * 0.745, 0.103], [r * 0.765, 0.103], [r * 0.775, 0.0985], [r * 0.85, 0.097], [r * 0.915, 0.088], [r * 0.955, 0.07], [r * 0.968, 0.045], [r * 0.972, 0], [r * 0.968, -0.045], [r * 0.955, -0.07], [r * 0.915, -0.088], [r * 0.8, -0.097], [r * 0.66, -0.085]].reverse(), G2 ? 44 : 30)
    const n = G2 ? 30 : 18; for (let k = 0; k < n; k++) for (const l of [-1, 1]) { const a = (k + (l > 0 ? 0.5 : 0)) / n * PI2; B.scatola([0.020, 0.074, PI2 * r / n * 0.60], [Math.cos(a) * r * 0.975, l * 0.041, Math.sin(a) * r * 0.975], [0, -a, 0], G2 ? 0.005 : 0) } // tasselli sfalsati, due file
    if (G2) for (let k = 0; k < 24; k++) { const a = k / 24 * PI2; B.scatola([0.034, 0.008, 0.012], [Math.cos(a) * r * 0.9, 0.093, Math.sin(a) * r * 0.9], [0, -a, -0.32], 0.002) }
    cerchione(B, r * 0.665, 0.072, '#d2d6d8', 8); B.con('#e9eef5', 'neve').tornio([[r * 0.60, 0.022], [r * 0.57, 0.040], [r * 0.52, 0.030], [r * 0.50, 0.006]], 26) })
}
/** La ruota motrice, dietro: due corone di plastica gialla coi denti che spingono le costole, sei razze aperte, e l'albero che le unisce. Asse x. */
function motrice(B, l = 1) {
  const r = 0.385, G2 = B.grado > 1, GIALLO = '#d08a17', N = 13; B.qui([0, 0, 0], [0, 0, -PI / 2], () => {
    for (const y of [-0.24, 0.24]) {
      B.con(GIALLO, 'pvc', 0.14).tornio([[r - 0.095, y - 0.03], [r - 0.085, y - 0.045], [r - 0.02, y - 0.05], [r - 0.006, y - 0.04], [r, y - 0.02], [r, y + 0.02], [r - 0.006, y + 0.04], [r - 0.02, y + 0.05], [r - 0.085, y + 0.045], [r - 0.095, y + 0.03], [r - 0.095, y - 0.03]], G2 ? 52 : 26)
      for (let k = 0; k < 6; k++) { const a = k / 6 * PI2; for (const f of [-1, 1]) B.griglia(4, 4, (u, v) => { const q = (u - 0.5) * 2, R = 0.10 + (r - 0.185) * v + 0.004, w = 0.062 - 0.022 * Math.sin(v * PI); return [Math.cos(a) * R - Math.sin(a) * q * w, y + f * (0.026 - 0.010 * q * q), Math.sin(a) * R + Math.cos(a) * q * w] }, { rovescia: f > 0, metri: [0.1, 0.2] }) ; for (const q of [-1, 1]) B.griglia(1, 4, (u, v) => { const R = 0.10 + (r - 0.185) * v + 0.004, w = 0.062 - 0.022 * Math.sin(v * PI); return [Math.cos(a) * R - Math.sin(a) * q * w, y + (u - 0.5) * 0.032, Math.sin(a) * R + Math.cos(a) * q * w] }, { rovescia: q < 0, metri: [0.03, 0.2] }) }
      B.tornio([[0.085, y - 0.045], [0.125, y - 0.04], [0.135, y - 0.02], [0.135, y + 0.02], [0.125, y + 0.04], [0.085, y + 0.045]], 28)
      for (let b = 0; b < N; b++) { const a = b / N * PI2; B.scatola([0.075, 0.088, 0.070], [Math.cos(a) * (r + 0.008), y, Math.sin(a) * (r + 0.008)], [0, -a, 0], G2 ? 0.022 : 0.008); if (G2) B.scatola([0.05, 0.07, 0.036], [Math.cos(a) * (r + 0.044), y, Math.sin(a) * (r + 0.044)], [0, -a, 0], 0.014) }
      if (G2) for (let b = 0; b < 8; b++) { const a = b / 8 * PI2; B.bullone(Math.cos(a) * 0.108, y + (y > 0 ? 0.043 : -0.043), Math.sin(a) * 0.108, 0.013, [y > 0 ? -PI / 2 : PI / 2, 0, 0]) }
    }
    B.con('#5a6167', 'vernice', 0.1).tornio([[0, 0.45], [0.05, 0.448], [0.078, 0.435], [0.085, 0.41], [0.085, -0.41], [0.078, -0.435], [0, -0.45]].reverse(), 26); B.con('#e9eef5', 'neve'); for (const y of [-0.24, 0.24]) for (const k of [0, 2, 3, 5]) { const a = (k + 0.5) / 6 * PI2, R = r - 0.105; B.scatola([0.035, 0.05, 0.13], [Math.cos(a) * R, y, Math.sin(a) * R], [0, -a, 0], 0.016) } }); void l
}
/** Il rullo di rinvio, davanti: gommato, cerchione grigio forato, e il perno del tendicingolo. Asse x. */
function rullo(B) {
  const r = 0.375; B.qui([0, 0, 0], [0, 0, -PI / 2], () => { for (const f of [-1, 1]) B.qui([0, f * 0.24, 0], f > 0 ? null : [PI, 0, 0], () => {
    B.con(GOMMA, 'gomma', 0.25).tornio([[r * 0.74, 0.05], [r * 0.76, 0.062], [r * 0.9, 0.064], [r * 0.965, 0.052], [r * 0.985, 0.03], [r * 0.985, -0.03], [r * 0.965, -0.052], [r * 0.9, -0.064], [r * 0.74, -0.05]].reverse(), B.grado > 1 ? 44 : 26)
    if (B.grado > 1) for (let k = 0; k < 26; k++) { const a = k / 26 * PI2; B.scatola([0.012, 0.085, 0.035], [Math.cos(a) * r * 0.988, 0, Math.sin(a) * r * 0.988], [0, -a, 0], 0.004) }
    cerchione(B, r * 0.745, 0.045, '#8d959b', 7) }); B.con('#5a6167', 'vernice', 0.1).tornio([[0, 0.45], [0.06, 0.445], [0.075, 0.42], [0.075, -0.42], [0.06, -0.445], [0, -0.45]].reverse(), 22) })
}
/** Le due ruote grandi alle punte del cingolo: dove stanno e quanto sono grandi. */
export const PUNTE = { y: 0.49, motrice: { z: -1.96, r: 0.42 }, rullo: { z: 1.87, r: 0.375 } }

// ── la cabina: i punti d'angolo di un fianco (x positiva), usati da montanti, vetri e porte
const C = { a0: [0.86, 1.56, 1.86], a1: [0.79, 2.63, 1.16], b0: [1.00, 1.52, 0.72], b1: [0.86, 2.72, 0.62], c0: [0.99, 1.52, -0.12], c1: [0.85, 2.71, -0.10], d0: [0.95, 1.60, -0.42], d1: [0.80, 2.66, -0.38] }
const su = (l, p) => [p[0] * l, p[1], p[2]]
/** I vetri: parabrezza panoramico, porte, vetro dietro. */
function vetri(B, scuro = false) {
  B.con(scuro ? '#1b2a36' : '#26343d', 'vetro', scuro ? 0.12 : 0); const N = B.grado > 1 ? 18 : 6, onda = (u) => 1 - (2 * u - 1) ** 2, dentro = (p, q, k) => mix(p, q, k)
  tela(B, (u) => mix(su(-1, C.a0), su(1, C.a0), u), (u) => mix(su(-1, C.a1), su(1, C.a1), u), N, 8, { gonfia: (u, v) => [0, 0, 0.27 * onda(u) ** 0.8 * (1 - 0.35 * v) + 0.05 * Math.sin(PI * v)], metri: [1.8, 1.3] })
  for (const l of [-1, 1]) for (const [p, q] of [['a', 'b'], ['b', 'c'], ['c', 'd']]) tela(B, (u) => mix(su(l, C[p + 0]), su(l, C[q + 0]), u), (u) => mix(su(l, C[p + 1]), su(l, C[q + 1]), u), 5, 5, { gonfia: (u, v) => [l * 0.03 * Math.sin(PI * v) * Math.sin(PI * u) + (p === 'a' ? l * 0.05 * onda(u) : 0), 0, 0], rovescia: l > 0 ? false : true, metri: [0.8, 1.1] })
  tela(B, (u) => mix(su(1, C.d0), su(-1, C.d0), u), (u) => mix(su(1, C.d1), su(-1, C.d1), u), 6, 4, { metri: [1.6, 1] })
}
/** Il gatto. tipo: pista, verricello, navetta. */
export function* gatto(B, tipo = 'pista', tinta = TINTE[tipo], numero = '4', solo = null) {
  const G = B.grado, G2 = G > 1, si = (p) => !solo || solo === p, nav = tipo === 'navetta'
  if (solo === 'costola') return void costola(B); if (solo === 'ruota') return void ruota(B); if (solo === 'motrice') return void motrice(B); if (solo === 'rullo') return void rullo(B); if (solo === 'vetri') return void vetri(B)
  if (si('corpo')) {
    // ── cingoli: cinque nastri di gomma, le costole, le ruote a coppie, rullo davanti e ruota motrice dietro
    const P = cingolo(...CINGOLO.giro), n = P.length
    for (const l of [-1, 1]) {
      B.con(GOMMA, 'gomma', 0.3); for (const dx of G2 ? [-0.5, -0.27, 0, 0.27, 0.5] : [-0.38, 0.0, 0.38]) B.griglia(4, G2 ? n : n >> 1, (u, v) => { const q = P[Math.round(v * n) % n], k = [[-0.082, 0], [-0.082, 0.02], [0.082, 0.02], [0.082, 0], [-0.082, 0]][Math.round(u * 4)]; return [l * CINGOLO.x + dx + k[0], q[0] + q[2] * (k[1] + 0.018), q[1] + q[3] * (k[1] + 0.018)] }, { metri: [0.5, 8] })
      if (!solo) { P.forEach(([y, z, ny, nz], i) => { if (G || i % 2) B.qui([l * CINGOLO.x, y, z], [Math.atan2(nz, ny), 0, 0], () => costola(B, Math.abs(ny) < 0.95)) }); yield; for (const z of RUOTE.z) for (const s of G ? [-1, 1] : [1]) B.qui([l * CINGOLO.x + s * RUOTE.dx, RUOTE.y, z], [0, s > 0 ? 0 : PI, 0], () => ruota(B)) } yield
      if (!solo) { B.qui([l * CINGOLO.x, PUNTE.y, PUNTE.motrice.z], null, () => motrice(B)); B.qui([l * CINGOLO.x, PUNTE.y, PUNTE.rullo.z], null, () => rullo(B)); yield }
      // i bracci delle ruote e la trave del carrello
      B.con(GRAFITE, 'vernice', 0.25).scatola([0.13, 0.2, 3.3], [l * CINGOLO.x, 0.6, -0.05], null, 0.02); if (G) for (const z of RUOTE.z) { B.con(GRAFITE, 'vernice', 0.2).carena([{ z: z - 0.33, y0: 0.53, y1: 0.67, w0: 0.15, w1: 0.15, r: 0.03 }, { z: z - 0.2, y0: 0.50, y1: 0.63, w0: 0.13, w1: 0.13, r: 0.03 }, { z: z + 0.07, y0: RUOTE.y - 0.055, y1: RUOTE.y + 0.055, w0: 0.11, w1: 0.11, r: 0.03 }]).tubo([[l * (CINGOLO.x - 0.2), RUOTE.y, z], [l * (CINGOLO.x + 0.2), RUOTE.y, z]], 0.036, 14); B.con(ACCIAIO, 'zinco', 0.1).tubo([[l * (CINGOLO.x - 0.1), 0.6, z - 0.26], [l * (CINGOLO.x + 0.1), 0.6, z - 0.26]], 0.042, 14); B.con(GOMMA, 'gomma', 0.1).tubo([[l * CINGOLO.x, 0.52, z - 0.03], [l * CINGOLO.x, 0.45, z - 0.01]], 0.036, 12) } yield
      yield* pedana(B, l, tinta, !nav)
    }
    // ── telaio
    B.con(NERO, 'vernice', 0.22).carena([{ z: -2.1, y0: 0.44, y1: 1.05, w0: 1.42, w1: 1.62, r: 0.06 }, { z: 1.9, y0: 0.44, y1: 1.05, w0: 1.42, w1: 1.62, r: 0.06 }]); if (G2) { B.con(ACCIAIO, 'zinco', 0.1).tubo([[0, 0.5, 2.0], [0, 0.5, 2.14]], 0.05, 12); B.con('#a3231c', 'vernice').tornio([[0.05, -0.02], [0.085, -0.018], [0.085, 0.018], [0.05, 0.02]], 18, [0, 0.5, 2.13], [PI / 2, 0, 0]) }
    // ── muso e fianchi: pelle continua, colorata sopra e grafite sotto, che scende davanti al parabrezza
    const F = [[2.24, 1.20, 0.74, 0.92], [2.14, 1.34, 0.84, 0.92], [1.9, 1.52, 0.93, 0.94], [1.4, 1.555, 1.0, 0.98], [0.7, 1.555, 1.03, 1.0], [-0.1, 1.56, 1.02, 1.0], [-0.44, 1.62, 1.0, 1.0]], S = (t) => { const k = Math.min(F.length - 1.001, t * (F.length - 1)), i = Math.floor(k), f = liscio(k - i) * 0.4 + (k - i) * 0.6; return mix(F[i], F[i + 1], f) }, nz = G2 ? 26 : 8
    for (const l of [-1, 1]) { B.con(tinta, 'vernice', 0.5); const fianco = (v, h) => { const [z, y1, x1] = S(v), y = y1 + (0.99 - y1) * h; return [l * (x1 + 0.045 * Math.sin(PI * Math.min(1, h * 1.15)) - 0.05 * h), y, z] }
      B.griglia(G2 ? 7 : 3, nz, (u, v) => { const [z, y1, x1] = S(v), a = u * PI / 2, r = 0.075, f = fianco(v, 0.12), k = u * u; return [l * (x1 - r + Math.sin(a) * r + (f[0] * l - x1) * k), y1 - r * 0.9 + Math.cos(a) * r * 0.9 + (f[1] - y1 + r * 0.9) * k, z] }, { rovescia: l < 0, metri: [0.12, 2.7] }); B.griglia(5, nz, (u, v) => fianco(v, 0.12 + u * 0.36), { rovescia: l < 0, metri: [0.25, 2.7] }); B.con('#22262b', 'vernice', 0.3).griglia(5, nz, (u, v) => fianco(v, 0.48 + u * 0.52), { rovescia: l < 0, metri: [0.3, 2.7] })
      B.con('#ffffff', 'vernice', 0.12).griglia(14, 3, (u, v) => { const t = l > 0 ? 0.985 - u * 0.62 : 0.365 + u * 0.62, p = fianco(t, 0.92 - v * 0.44); return [p[0] + l * 0.004, p[1], p[2]] }, { zona: fascia(tipo, tinta, numero, l), metri: [1.7, 0.25], stampa: (u, v) => [1 - u, v] }) }
    B.con(tinta, 'vernice', 0.62).griglia(8, nz, (u, v) => { const [z, y1, x1] = S(solo ? v * 0.4 : v), x = (u * 2 - 1) * (x1 - 0.07); return [x, y1 + 0.02 * (1 - (2 * u - 1) ** 2), z + 0.1 * (1 - v) * (1 - (2 * u - 1) ** 2)] }, { rovescia: true, metri: [1.8, 2.7] }); yield
    // la faccia: mascherina nera incassata, due fari a lama di led, la targhetta
    // il bordo è quello del cofano (bombato) e dei fianchi (gonfi): dritto lasciava una fessura sopra e uno strappo accanto ai fari
    const viso = (u, v) => { const [z, y1, x1] = F[0], q = u * 2 - 1, a = Math.abs(q) * x1, c = x1 - 0.07, k = Math.max(0, 1 - (a / c) ** 2), alto = a < c ? y1 + 0.02 * k : y1 - 0.0675 + 0.0675 * Math.sqrt(Math.max(0, 1 - ((a - c) / 0.07) ** 2)) + 0.0423 * (Math.asin(Math.min(1, (a - c) / 0.07)) * 2 / PI) ** 2, y = alto + (y1 - 0.26 - alto) * v, h = Math.min(1, Math.max(0, (y1 - y) / (y1 - 0.99))), lato = x1 + (0.045 * Math.sin(PI * Math.min(1, h * 1.15)) - 0.05 * h); return [q * lato, y, z + 0.1 * k + 0.03 * Math.sin(v * PI) * (1 - q ** 8)] }
    B.con(tinta, 'vernice', 0.35).griglia(G2 ? 32 : 10, G2 ? 10 : 5, viso, { rovescia: true, metri: [1.5, 0.26] }); if (G2) B.con(GOMMA, 'gomma', 0.15).tubo(Array.from({ length: 33 }, (_, i) => viso(i / 32, 0)), 0.007, 6)
    B.con(NERO, 'gomma', 0.2).griglia(10, 3, (u, v) => { const x = (u * 2 - 1) * 0.42; return [x, 1.155 - v * 0.17, 2.268 + 0.095 * (1 - (x / 0.74) ** 2) + 0.02 * Math.sin(v * PI)] }, { rovescia: true, metri: [0.8, 0.17] }); if (G2) { B.con('#454b51', 'vernice', 0.2); for (let k = 0; k < 5; k++) B.tubo(Array.from({ length: 9 }, (_, i) => { const x = (i / 8 * 2 - 1) * 0.4; return [x, 1.135 - k * 0.032, 2.285 + 0.095 * (1 - (x / 0.74) ** 2)] }), 0.006, 5) }
    for (const l of [-1, 1]) B.qui([l * 0.585, 1.09, 2.29], [-0.04, l * 0.34, l * 0.07], () => { B.con(NERO, 'gomma', 0.1).scatola([0.27, 0.15, 0.07], [0, 0, 0], null, 0.03); if (G) for (let k = 0; k < 3; k++) { B.con('#cdd4da', 'alluminio').scatola([0.068, 0.075, 0.012], [-0.08 + k * 0.08, 0.016, 0.034], null, 0.012); B.con('#f4f7f8', 'rifrangente').scatola([0.05, 0.057, 0.006], [-0.08 + k * 0.08, 0.016, 0.0405], null, 0.01) } B.con('#e08a1a', 'rifrangente').scatola([0.23, 0.02, 0.01], [0, -0.05, 0.034], null, 0.004) })
    B.cappello([1.35, 0.32], [0, 1.44, 2.05], [0.62, 0, 0], 0.045, 4); yield
    // ── cabina: montanti, guarnizioni, tetto con la visiera e i fari incassati
    if (solo) yield* cabina(B, C); else vetri(B, true); yield
    for (const l of [-1, 1]) {
      B.con(NERO, 'vernice', 0.25).curvo([su(l, C.a0), mix(su(l, C.a0), su(l, C.a1), 0.5).map((q, i) => q + [l * 0.012, 0, 0.03][i]), su(l, C.a1)], 0.036, 10); for (const [p, r] of [['b', 0.034], ['c', 0.042], ['d', 0.045]]) B.con(p === 'b' ? NERO : tinta, 'vernice', 0.25).tubo([su(l, C[p + 0]), su(l, C[p + 1])], r, 10)
      B.con(GOMMA, 'gomma', 0.15).tubo(['a0', 'b0', 'c0', 'd0'].map((k) => su(l, C[k])), 0.022, 7).tubo(['a1', 'b1', 'c1', 'd1'].map((k) => su(l, C[k])), 0.024, 7)
      if (G2) { B.tubo([[l * 1.022, 1.56, 0.66], [l * 1.018, 1.56, -0.06], [l * 0.875, 2.66, -0.05], [l * 0.885, 2.67, 0.57], [l * 1.022, 1.56, 0.66]], 0.011, 5); B.con(CHIARO, 'alluminio').scatola([0.03, 0.035, 0.15], [l * 1.035, 1.47, 0.02], null, 0.01); B.con(ACCIAIO, 'zinco', 0.2); for (const y of [1.18, 1.36]) B.scatola([0.07, 0.022, 0.34], [l * 1.07, y, 0.34], null, 0.006) }
      // specchi, corrimano della porta
      B.con(NERO, 'vernice', 0.35).curvo([[l * 0.82, 2.55, 1.12], [l * 1.05, 2.58, 1.32], [l * 1.17, 2.52, 1.35], [l * 1.17, 2.08, 1.35]], 0.014, 7); B.scatola([0.2, 0.36, 0.075], [l * 1.17, 2.26, 1.36], [0, l * 0.18, 0], 0.035); B.con('#cdd8e0', 'vetro').scatola([0.168, 0.315, 0.006], [l * 1.163, 2.26, 1.322], [0, l * 0.18, 0], 0.003); if (G) B.con(ACCIAIO, 'alluminio', 0.15).curvo([[l * 1.0, 1.62, 0.86], [l * 1.07, 1.66, 0.87], [l * 0.965, 2.42, 0.78], [l * 0.9, 2.44, 0.78]], 0.013, 8).curvo([[l * 0.975, 1.70, 0.01], [l * 1.034, 1.73, 0.01], [l * 0.996, 2.07, 0.01], [l * 0.945, 2.10, 0.01]], 0.012, 8).curvo([[l * 0.935, 1.945, 0.10], [l * 0.913, 1.93, 0.13], [l * 0.913, 1.93, 0.55], [l * 0.935, 1.945, 0.58]], 0.011, 8) // la maniglia della portiera e, dentro, la traversa per tirarla: salita-gatto.js
    }
    B.con(GOMMA, 'gomma', 0.12); for (const k of ['0', '1']) B.tubo(Array.from({ length: 13 }, (_, i) => { const u = i / 12, p = mix(su(-1, C['a' + k]), su(1, C['a' + k]), u); return [p[0], p[1], p[2] + 0.27 * (1 - (2 * u - 1) ** 2) ** 0.8 * (k === '1' ? 0.65 : 1)] }), 0.02, 7)
    if (G2 && !solo) for (const l of [-1, 1]) { B.tubo([[l * 0.34, 1.57, 2.1], [l * 0.30, 1.9, 1.95], [l * 0.05, 2.2, 1.76]], 0.009, 5); B.tubo([[l * 0.33, 1.72, 2.03], [l * 0.02, 2.36, 1.6]], 0.012, 4) } // tergicristalli: su quello che si guida sono veri e si muovono (vetro-vivo.js)
    yield
    B.con(CHIARO, 'vernice', 0.75).carena([{ z: -0.5, y0: 2.68, y1: 2.82, w0: 1.66, w1: 1.5, r: 0.06 }, { z: 0.3, y0: 2.72, y1: 2.9, w0: 1.8, w1: 1.6, r: 0.08 }, { z: 1.1, y0: 2.68, y1: 2.87, w0: 1.74, w1: 1.5, r: 0.08 }, { z: 1.5, y0: 2.66, y1: 2.78, w0: 1.5, w1: 1.36, r: 0.05 }], { testate: [0.03, 0.05], k: 5 })
    B.con(NERO, 'vernice', 0.2).carena([{ z: 1.22, y0: 2.6, y1: 2.76, w0: 1.66, w1: 1.6, r: 0.03 }, { z: 1.53, y0: 2.62, y1: 2.755, w0: 1.52, w1: 1.48, r: 0.03 }], { testate: [0, 0.02] }); for (let k = 0; k < 6; k++) { const x = (k - 2.5) * 0.235, z = 1.532 - 0.0; B.qui([x, 2.688, z], [0.16, 0, 0], () => { B.con('#c3cad0', 'alluminio').scatola([0.185, 0.092, 0.02], [0, 0, 0], null, 0.012); B.con('#f1f5f7', 'rifrangente').scatola([0.166, 0.074, 0.008], [0, 0, 0.011], null, 0.008); if (G2) { B.con('#6c747a', 'alluminio'); for (let q = -2; q <= 2; q++) B.scatola([0.004, 0.074, 0.004], [q * 0.031, 0, 0.0155], null, 0.001) } }) }
    B.con('#c4620c', 'vetro').tornio([[0.062, 0], [0.066, 0.02], [0.062, 0.11], [0.04, 0.135], [0, 0.14]], 18, [0.6, 2.89, -0.1]); B.con(NERO, 'gomma').tornio([[0.082, -0.03], [0.082, 0.004], [0.064, 0.012]], 18, [0.6, 2.89, -0.1]).tubo([[-0.62, 2.84, -0.2], [-0.62, 3.55, -0.34]], 0.006, 4); if (G) for (const z of [0.0, 0.62]) B.con(CHIARO, 'pvc', 0.4).tornio([[0.03, 2.86], [0.03, 2.93], [0.085, 2.935], [0.09, 2.95], [0.06, 2.985], [0, 2.995]], 18, [-0.4, 0, z]) // le due antenne che misurano la neve
    B.cappello([1.2, 1.05], [0.06, 2.885, 0.32], null, 0.055, 4); yield
    if (nav) yield* navetta(B, tinta); else yield* dietro(B, tinta, tipo)
  }
  if (si('lama')) yield* lama(B, tinta, tipo, solo)
  if (si('fresa') && !nav) yield* fresa(B, tinta)
}

/** Dietro la cabina: vano motore basso con le feritoie, scarico, pianale con le sponde, barra dei fari; o il verricello. */
function* dietro(B, tinta, tipo) {
  const G = B.grado, G2 = G > 1; B.con(tinta, 'vernice', 0.55).carena([{ z: -1.28, y0: 1.02, y1: 1.62, w0: 1.94, w1: 1.86, r: 0.06 }, { z: -0.44, y0: 1.02, y1: 1.78, w0: 1.98, w1: 1.82, r: 0.08 }], { testate: [0.03, 0.01], k: 4 })
  for (const l of [-1, 1]) { B.con(NERO, 'gomma', 0.2).scatola([0.02, 0.36, 0.62], [l * 0.965, 1.36, -0.86], [0, 0, l * 0.05], 0.03); if (G) for (let k = 0; k < (G2 ? 9 : 4); k++) B.con('#3a4046', 'vernice', 0.15).scatola([0.024, 0.01, 0.56], [l * 0.974, 1.22 + k * (G2 ? 0.036 : 0.08), -0.86], [0, 0, l * 0.6], 0.002) } yield
  B.con('#8d9397', 'alluminio').curvo([[-0.72, 1.7, -0.62], [-0.72, 2.2, -0.62], [-0.72, 2.72, -0.64], [-0.72, 2.86, -0.74]], 0.05, 14); if (G) { B.con('#4c5257', 'vernice').tornio([[0.06, 1.8], [0.092, 1.83], [0.092, 2.42], [0.06, 2.45]], 18, [-0.72, 0, -0.62]); if (G2) for (let k = 0; k < 6; k++) B.con('#1a1c1f', 'gomma').scatola([0.03, 0.07, 0.006], [-0.72 + Math.sin(k * 0.5 - 1.2) * 0.092, 1.95 + (k % 2) * 0.2, -0.62 - Math.cos(k * 0.5 - 1.2) * 0.092], [0, 0, 0], 0.002) }
  // pianale d'alluminio con le sponde e gli anelli
  B.con('#9aa1a6', 'alluminio', 0.55).scatola([1.98, 0.05, 1.02], [0, 1.24, -1.79], null, 0.008); B.con(GRAFITE, 'vernice', 0.35); for (const l of [-1, 1]) B.scatola([0.035, 0.2, 1.02], [l * 0.99, 1.34, -1.79], null, 0.008); B.scatola([1.98, 0.2, 0.035], [0, 1.34, -2.3], null, 0.008); if (G2) { for (const l of [-1, 1]) for (const z of [-1.45, -2.1]) B.con(ACCIAIO, 'zinco').anello(0.03, 0.007, [l * 1.015, 1.36, z], [0, PI / 2, 0], 14, 6) }
  for (const l of [-1, 1]) { B.con(NERO, 'gomma').scatola([0.3, 0.1, 0.04], [l * 0.78, 1.12, -2.32], null, 0.015); B.con('#bf231b', 'rifrangente').scatola([0.13, 0.066, 0.012], [l * 0.85, 1.12, -2.343], null, 0.006); B.con('#e08a1a', 'rifrangente').scatola([0.1, 0.066, 0.012], [l * 0.71, 1.12, -2.343], null, 0.006) } B.con('#ffffff', 'rifrangente', 0.15).scatola([1.1, 0.085, 0.006], [0, 1.12, -2.322], [0, PI, 0], 0.002, { davanti: strisce() })
  // l'arco dei fari dietro la cabina
  B.con(NERO, 'vernice', 0.35).curvo([[-0.9, 1.7, -0.56], [-0.88, 2.5, -0.6], [-0.78, 2.72, -0.62], [0, 2.75, -0.63], [0.78, 2.72, -0.62], [0.88, 2.5, -0.6], [0.9, 1.7, -0.56]], 0.028, 10, 6); if (G) for (const x of [-0.45, 0.45]) B.qui([x, 2.63, -0.66], [0.3, PI, 0], () => { B.con(NERO, 'vernice', 0.3).scatola([0.24, 0.11, 0.06], [0, 0, 0], null, 0.016); B.con('#f1f5f7', 'rifrangente').scatola([0.21, 0.08, 0.006], [0, 0, 0.031], null, 0.004) })
  B.cappello([1.5, 0.62], [0, 1.68, -0.92], [-0.17, 0, 0], 0.09, 7); yield
  if (tipo === 'verricello') { // torretta girevole, tamburo col cavo, braccio a traliccio appoggiato in avanti sopra la cabina
    B.con('#5a6167', 'vernice', 0.2).tornio([[0.42, 1.26], [0.46, 1.28], [0.46, 1.36], [0.4, 1.38], [0.4, 1.4]], 30, [0, 0, -1.76]); if (G2) for (let k = 0; k < 14; k++) { const a = k / 14 * PI2; B.bullone(Math.cos(a) * 0.43, 1.37, -1.76 + Math.sin(a) * 0.43, 0.014, [-PI / 2, 0, 0]) }
// i due fianchi della torretta: piastra con la costa saldata tutt'attorno, tre fori d'alleggerimento, il mozzo della puleggia e la base imbullonata
    const TORRE = [[1.38, 1.39], [2.16, 1.39], [2.2, 1.5], [2.1, 2.05], [1.86, 2.95], [1.78, 3.06], [1.62, 3.06], [1.56, 2.95], [1.5, 2.1], [1.36, 1.55]], giroTorre = [...TORRE, TORRE[0]]
    for (const l of [-1, 1]) { B.con(tinta, 'vernice', 0.35).qui([l * 0.36, 0, 0], [0, PI / 2, 0], () => B.lastra(TORRE, 0.022)); const q = (z, y, f = 0) => [l * (0.36 + f), y, -z]; if (!G) continue
      B.con(tinta, 'vernice', 0.4); for (let i = 0; i < TORRE.length; i++) { const [z0, y0] = giroTorre[i], [z1, y1] = giroTorre[i + 1], L = Math.hypot(z1 - z0, y1 - y0); B.scatola([0.1, 0.016, L + 0.012], q((z0 + z1) / 2, (y0 + y1) / 2), [Math.atan2(y1 - y0, z1 - z0), 0, 0], 0.005) }
      for (const [z, y, r] of [[1.79, 2.45, 0.105], [1.75, 2.74, 0.075]]) { B.con('#101214', 'gomma', 0).tornio([[0, 0.0125], [r, 0.0125]], 22, q(z, y), [0, 0, -l * PI / 2]); B.con(tinta, 'vernice', 0.2).tornio([[r - 0.012, 0.011], [r - 0.01, 0.024], [r, 0.03], [r + 0.012, 0.024], [r + 0.016, 0.011]], 22, q(z, y), [0, 0, -l * PI / 2]) }
      B.con(GRAFITE, 'vernice', 0.2).tornio([[0.17, 0.011], [0.17, 0.03], [0.1, 0.045], [0.085, 0.09], [0.05, 0.1], [0, 0.1]], 26, q(1.79, 1.82), [0, 0, -l * PI / 2]).tornio([[0.1, 0.011], [0.1, 0.028], [0.05, 0.04], [0, 0.042]], 22, q(1.7, 2.98), [0, 0, -l * PI / 2]); if (G2) for (let k = 0; k < 8; k++) { const a = k / 8 * PI2; B.bullone(l * 0.392, 1.82 + Math.sin(a) * 0.14, -1.79 + Math.cos(a) * 0.14, 0.013, [0, l * PI / 2, 0]) }
      B.con(tinta, 'vernice', 0.3); for (const [z0, y0, z1, y1] of [[1.44, 1.5, 1.68, 1.68], [2.12, 1.5, 1.92, 1.68]]) B.tubo([q(z0, y0, 0.02), q(z1, y1, 0.02)], 0.016, 7); B.con(ACCIAIO, 'zinco', 0.15).scatola([0.2, 0.024, 0.86], q(1.77, 1.402), null, 0.006); if (G2) for (const z of [1.44, 1.66, 1.88, 2.1]) B.bullone(l * 0.435, 1.415, -z, 0.015, [-PI / 2, 0, 0])
      B.con('#ffffff', 'rifrangente', 0.15).qui(q(1.79, 2.18, 0.0125), [0, l * PI / 2, 0], () => B.scatola([0.34, 0.06, 0.003], [0, 0, 0], null, 0.001, { davanti: strisce() })) }
    if (G) { B.con(GRAFITE, 'vernice', 0.3); for (const [z, y] of [[2.08, 2.05], [1.58, 2.25], [1.86, 2.86]]) B.tubo([[-0.36, y, -z], [0.36, y, -z]], 0.028, 10) }
    B.con('#4a5055', 'vernice').tornio([[0, -0.33], [0.34, -0.32], [0.36, -0.29], [0.34, -0.27], [0.2, -0.26], [0.2, 0.26], [0.34, 0.27], [0.36, 0.29], [0.34, 0.32], [0, 0.33]], 30, [0, 1.82, -1.79], [0, 0, PI / 2]); B.con('#8f979c', 'corda', 0.1); const N = G2 ? 19 : 1; if (G2) for (let k = 0; k < N; k++) B.anello(0.285, 0.0135, [-0.245 + k * 0.027, 1.82, -1.79], [0, PI / 2, 0], 26, 5); else B.tornio([[0.29, -0.25], [0.29, 0.25]], 20, [0, 1.82, -1.79], [0, 0, PI / 2]); yield
    const a = [0, 2.98, -1.7], b = [0, 3.28, 1.7], V = (t, x, y) => { const p = mix(a, b, t); return [x * (1 - 0.55 * t), p[1] + y * (1 - 0.5 * t), p[2]] }; B.con(tinta, 'vernice', 0.5); for (const [x, y] of [[-0.26, -0.13], [0.26, -0.13], [0, 0.2]]) B.tubo([V(0, x, y), V(1, x, y)], 0.034, 8); if (G) for (let k = 0; k < 9; k++) { const t = k / 9, u = (k + 1) / 9, s = k % 2 ? 1 : -1; B.tubo([V(t, s * 0.26, -0.13), V(u, -s * 0.26, -0.13)], 0.016, 6); for (const l of [-1, 1]) B.tubo([V(t, l * 0.26, -0.13), V((t + u) / 2, 0, 0.2), V(u, l * 0.26, -0.13)], 0.015, 6) }
    B.con(GRAFITE, 'vernice', 0.2); for (const p of [[0, 3.28, 1.76], [0, 3.12, -1.74]]) B.tornio([[0.05, -0.05], [0.17, -0.045], [0.18, -0.035], [0.15, -0.012], [0.15, 0.012], [0.18, 0.035], [0.17, 0.045], [0.05, 0.05]], 24, p, [0, 0, PI / 2]); for (const l of [-1, 1]) B.qui([l * 0.075, 3.28, 1.74], [0, PI / 2, 0], () => B.lastra([[-0.2, -0.07], [0.22, -0.13], [0.24, 0.13], [-0.2, 0.1]].map(([x, y]) => [-x, y]).reverse(), 0.014))
    B.con('#8f979c', 'corda').tubo([[0, 2.1, -1.72], [0, 3.27, -1.8]], 0.011, 6).tubo([[0, 3.275, -1.72], [0, 3.435, 1.76]], 0.011, 6).curvo([[0, 3.28, 1.915], [0, 3.0, 1.93], [0.02, 2.78, 1.96]], 0.011, 6); B.con('#a3231c', 'vernice').tornio([[0, -0.1], [0.045, -0.09], [0.06, -0.03], [0.03, 0.06], [0.013, 0.08]], 14, [0.02, 2.7, 1.965]); B.con(ACCIAIO, 'zinco').tubo(Array.from({ length: 11 }, (_, i) => { const g = -0.6 + i / 10 * 4.6; return [0.02 + Math.sin(g) * 0.045, 2.55 - Math.cos(g) * 0.05, 1.965] }), 0.012, 7)
    pistone(B, [0, 1.9, -1.45], [0, 3.0, -0.75], 0.055, 0.55); yield
  } else if (G) { // sul pianale: paline in fascio, pala e cassetta
    for (let k = 0; k < 7; k++) B.con(k % 2 ? '#c2551a' : '#1c1e20', 'legno', 0.2).tubo([[-0.55 + (k % 4) * 0.05, 1.29 + (k >> 2) * 0.045, -1.36], [-0.56 + (k % 4) * 0.052, 1.29 + (k >> 2) * 0.045, -2.25]], 0.02, 7); B.con('#39556e', 'pvc', 0.5).scatola([0.62, 0.32, 0.42], [0.55, 1.43, -1.62], null, 0.04); B.con(NERO, 'pvc').scatola([0.635, 0.03, 0.435], [0.55, 1.53, -1.62], null, 0.01).scatola([0.09, 0.05, 0.02], [0.55, 1.5, -1.835], null, 0.006); B.cappello([0.56, 0.38], [0.55, 1.592, -1.62], null, 0.05, 3); B.cappello([0.9, 0.5], [-0.1, 1.265, -2.0], null, 0.06, 6)
  }
}
/** La cabina dei passeggeri: cassa lunga a finestrini, porta dietro con la scaletta, portasci sui fianchi. */
function* navetta(B, tinta) {
  const G = B.grado, G2 = G > 1, S = [{ z: -2.62, y0: 1.14, y1: 2.86, w0: 1.98, w1: 1.74, r: 0.12 }, { z: -0.52, y0: 1.14, y1: 2.9, w0: 2.02, w1: 1.78, r: 0.12 }]; B.con(tinta, 'vernice', 0.5).carena(S, { testate: [0.04, 0.03], k: 5 }); yield
  const x = (y) => 1.0 - (y - 1.26) * 0.069; for (const l of [-1, 1]) { B.con(CHIARO, 'vernice', 0.15).griglia(1, 1, (u, v) => { const y = 1.62 + v * 0.09, z = -0.6 - u * 1.96; return [l * (x(y) + 0.008), y, z] }, { rovescia: l < 0, metri: [2, 0.1] })
    for (let k = 0; k < 3; k++) { const z = -0.94 - k * 0.63, y = 2.2; B.qui([l * (x(y) + 0.006), y, z], [0, l * PI / 2, 0], () => B.qui([0, 0, 0], [-0.069, 0, 0], () => { B.con(GOMMA, 'gomma', 0.1).scatola([0.55, 0.62, 0.02], [0, 0, 0], null, 0.05); B.con('#20303b', 'vetro', 0.08).scatola([0.5, 0.57, 0.012], [0, 0, 0.007], null, 0.045) })) }
    if (G) { B.con(ACCIAIO, 'alluminio', 0.3); for (const y of [1.42, 1.86]) B.tubo([[l * (x(y) + 0.02), y, -0.75], [l * (x(y) + 0.12), y, -0.76], [l * (x(y) + 0.12), y, -2.4], [l * (x(y) + 0.02), y, -2.41]], 0.013, 7); if (G2) for (let k = 0; k < 6; k++) { const z = -0.95 - k * 0.26; B.con(['#c2551a', '#e6e8e6', '#1c1e20', '#2f86c9', '#b01f1a', '#d8c23a'][k], 'liscio', 0.12).qui([l * (1.13 + 0.012 * (k % 2)), 1.92, z], [0.025 * (k % 3 - 1), 0, l * 0.05], () => { B.scatola([0.012, 1.5, 0.082], [0, 0, 0], null, 0.004); for (const s of [1, -1]) B.griglia(1, 6, (u, v) => [l * (0.006 * s + 0.11 * v * v), 0.75 + v * 0.16, (u - 0.5) * 0.082 * (1 - 0.6 * v ** 3)], { rovescia: s * l > 0, metri: [0.08, 0.2] }); B.con(NERO, 'pvc'); for (const q of [0.07, -0.1]) B.scatola([0.05, 0.05, 0.055], [l * 0.03, -0.16, q], null, 0.012) }) } } } yield
  if (G) for (const l of [-1, 1]) { // la cassa è fatta di pannelli: nervature, giunti coi rivetti, gocciolatoio, luci d'ingombro, zoccolo di gomma
    const riga = (y, z0, z1, f = 0.004) => [[l * (x(y) + f), y, z0], [l * (x(y) + f), y, z1]]; B.con(tinta, 'vernice', 0.35); for (const y of [1.3, 1.36, 1.78]) B.tubo(riga(y, -0.68, -2.46, 0), 0.011, 6)
    B.con(GOMMA, 'gomma', 0.1); for (const z of [-0.625, -1.255, -1.885, -2.5]) B.tubo([1.24, 1.8, 2.3, 2.72].map((y) => [l * (x(y) + 0.001), y, z]), 0.005, 5)
    B.con('#3a4046', 'alluminio', 0.35).tubo(riga(2.62, -0.62, -2.52, 0.012), 0.012, 6); B.con(GOMMA, 'gomma', 0.3).scatola([0.05, 0.09, 1.92], [l * 1.0, 1.19, -1.57], null, 0.014)
    if (G2) { for (const z of [-0.655, -1.285, -1.915, -2.47]) for (let k = 0; k < 9; k++) { const y = 1.28 + k * 0.17; B.con(ACCIAIO, 'zinco', 0.1).tornio([[0.0085, 0], [0.007, 0.003], [0, 0.0045]], 7, [l * (x(y) + 0.001), y, z], [0, 0, -l * PI / 2]) }
      for (const z of [-0.78, -2.36]) B.con('#e08a1a', 'rifrangente', 0.05).scatola([0.018, 0.035, 0.09], [l * (x(2.68) + 0.008), 2.68, z], [0, 0, l * 0.07], 0.006) } }
  if (G2) { B.con(GRAFITE, 'vernice', 0.5).scatola([0.6, 0.07, 0.6], [0.35, 2.9, -0.98], null, 0.025); B.con(ACCIAIO, 'alluminio', 0.3); for (const l of [-1, 1]) B.curvo([[l * 0.72, 2.84, -0.85], [l * 0.74, 2.97, -0.9], [l * 0.74, 2.97, -2.3], [l * 0.72, 2.84, -2.36]], 0.015, 8) }
  B.qui([0, 0, -2.625], [0, PI, 0], () => { B.con(GOMMA, 'gomma', 0.1).scatola([0.78, 1.52, 0.02], [0, 1.96, 0], null, 0.03); B.con(tinta, 'vernice', 0.3).scatola([0.74, 1.48, 0.03], [0, 1.96, 0.004], null, 0.02); B.con('#20303b', 'vetro', 0.08).scatola([0.56, 0.62, 0.012], [0, 2.3, 0.016], null, 0.05); B.con(ACCIAIO, 'alluminio', 0.2).tubo([[0.3, 1.72, 0.02], [0.3, 1.72, 0.06], [0.3, 1.95, 0.06], [0.3, 1.95, 0.02]], 0.011, 7) })
  B.con(ACCIAIO, 'zinco', 0.5); for (const l of [-1, 1]) B.tubo([[l * 0.34, 1.2, -2.66], [l * 0.34, 1.12, -2.8], [l * 0.34, 0.36, -3.1]], 0.02, 8); for (let k = 0; k < 4; k++) B.scatola([0.68, 0.025, 0.14], [0, 1.06 - k * 0.22, -2.83 - k * 0.087], null, 0.005)
  for (const l of [-1, 1]) { B.con(NERO, 'gomma').scatola([0.13, 0.3, 0.03], [l * 0.78, 1.42, -2.63], null, 0.015); B.con('#bf231b', 'rifrangente').scatola([0.1, 0.12, 0.012], [l * 0.78, 1.5, -2.65], null, 0.006); B.con('#e08a1a', 'rifrangente').scatola([0.1, 0.1, 0.012], [l * 0.78, 1.365, -2.65], null, 0.006) }
  B.con('#8d9397', 'alluminio').curvo([[-0.92, 1.7, -0.47], [-0.93, 2.3, -0.47], [-0.93, 2.95, -0.47], [-0.95, 3.05, -0.55]], 0.04, 12); B.cappello([1.6, 1.95], [0, 2.89, -1.56], null, 0.11, 7); yield
}

/** La lama: pannello in mezzo e due ali incernierate, coltello a denti, griglia in cima per vedere la neve, coste e pistoni dietro. */
function* lama(B, tinta, tipo, solo) {
  const G = B.grado, G2 = G > 1, Z = LAMA.z, M = 1.5, ala = 0.42, profilo = (v) => { const a = (v - 0.36) * 1.5; return [Math.sin(a) * 0.78 + 0.42, -Math.cos(a) * 0.44 + 0.34] } // v da 0 (coltello) a 1
  const p = (x, v) => { const [y, z] = profilo(v), k = Math.max(0, Math.abs(x) - M), c = Math.cos(ala), s = Math.sin(ala); return [Math.sign(x) * (Math.min(Math.abs(x), M) + k * c), y, Z + z + k * s] }, W = M + (LAMA.mezza - M) / Math.cos(ala)
  const lastra = (a, b, v0, v1, col, dz = 0) => { const n = G2 ? 8 : 4; B.con(col, 'vernice', 0.42).griglia(4, n, (u, v) => { const q = p(a + (b - a) * u, v0 + (v1 - v0) * v); return [q[0], q[1], q[2] + dz] }, { metri: [Math.abs(b - a), 0.9] }); B.griglia(4, n, (u, v) => { const q = p(a + (b - a) * u, v0 + (v1 - v0) * v); return [q[0], q[1], q[2] - 0.03 + dz] }, { rovescia: true, metri: [Math.abs(b - a), 0.9] }) }
  for (const [a, b] of [[-W, -M - 0.02], [-M + 0.02, M - 0.02], [M + 0.02, W]]) { lastra(a, b, 0.06, 0.8, tinta); B.con(GRAFITE, 'vernice', 0.35); for (const v of [0.8, 1]) B.tubo([0, 0.5, 1].map((t) => { const q = p(a + (b - a) * t, v); return [q[0], q[1], q[2] - 0.015] }), 0.024, 8)
    if (G) { const n = Math.round((b - a) / (G2 ? 0.1 : 0.2)); for (let k = 0; k <= n; k++) { const x = a + (b - a) * k / n; B.tubo([p(x, 0.8), p(x, 0.9), p(x, 1)].map((q) => [q[0], q[1], q[2] - 0.015]), 0.0075, 5) } }
    if (G) for (const x of [a, b]) B.con(GRAFITE, 'vernice', 0.3).tubo([0.04, 0.2, 0.4, 0.6, 0.8, 1].map((v) => { const q = p(x, v); return [q[0], q[1], q[2] - 0.015] }), 0.02, 7) } yield
  if (G) for (const [a, b] of [[-W, -M - 0.03], [-M + 0.03, M - 0.03], [M + 0.03, W]]) B.con('#8d959a', 'zinco', 0.2).griglia(6, 3, (u, v) => { const x = a + (b - a) * u, q = p(x, 0.1 + v * (0.1 + 0.012 * Math.sin(x * 9) + 0.008 * Math.sin(x * 23))); return [q[0], q[1], q[2] + 0.005] }, { metri: [Math.abs(b - a), 0.12] })
  // il coltello dentato, imbullonato
  B.con('#a4abb0', 'zinco', 0.25); const passo = 0.13, n = Math.round(2 * W / passo); for (let k = 0; k < (G ? n : 0); k++) { const x = -W + (k + 0.5) * passo, a = p(x - passo / 2, 0.1), b = p(x + passo / 2, 0.1), c = p(x, -0.07), d = p(x - passo / 2, 0.0), e = p(x + passo / 2, 0.0); B.griglia(2, 2, (u, v) => { const q = mix(a, b, u), w = mix(u < 0.5 ? mix(d, c, u * 2) : mix(c, e, u * 2 - 1), q, v); return [w[0], w[1], w[2] + 0.012] }, { metri: [passo, 0.15] }).griglia(2, 2, (u, v) => { const q = mix(a, b, u), w = mix(u < 0.5 ? mix(d, c, u * 2) : mix(c, e, u * 2 - 1), q, v); return [w[0], w[1], w[2] - 0.036] }, { rovescia: true, metri: [passo, 0.15] }); if (G2 && k % 2) { const q = p(x, 0.08); B.bullone(q[0], q[1], q[2] + 0.014, 0.014, [-0.5, 0, 0]) } }
  if (!G) B.tubo([p(-W, 0), p(-M, 0), p(M, 0), p(W, 0)], 0.04, 5)
  B.con('#ffffff', 'vernice', 0.2).griglia(8, 2, (u, v) => { const q = p((u - 0.5) * 1.75, 0.46 + v * 0.27); return [q[0], q[1], q[2] + 0.004] }, { zona: T(`lama|${tinta}`, 440, 72, (x) => { x.fillStyle = '#22262b'; x.fillRect(0, 0, 440, 72); x.fillStyle = '#f0f0ea'; x.font = font(56, 800, true); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('RACINES', 220, 40) }) }); yield
  // dietro: coste, cerniere delle ali coi loro pistoni, il telaio a C
  if (G) for (const x of [-1.15, -0.45, 0.45, 1.15]) B.con(tinta, 'vernice', 0.3).tubo([0.08, 0.25, 0.42, 0.6, 0.78].map((v) => { const q = p(x, v); return [q[0], q[1], q[2] - 0.065] }), 0.042, 7)
  B.con(tinta, 'vernice', 0.35).scatola([2.6, 0.13, 0.11], [0, 0.62, Z - 0.16], null, 0.02); for (const l of [-1, 1]) { if (G2) for (const v of [0.18, 0.45, 0.72]) { const q = p(l * M, v); B.con(ACCIAIO, 'zinco', 0.1).palo(q[0], q[2] - 0.05, q[1] - 0.055, q[1] + 0.055, 0.032, 12) } const e = p(l * (M + 0.36), 0.42); pistone(B, [l * 0.75, 0.62, Z - 0.33], [e[0], e[1], e[2] - 0.15], 0.034, 0.6); B.con(GRAFITE, 'vernice').scatola([0.06, 0.09, 0.12], [e[0], e[1], e[2] - 0.09], [0, -l * 0.42, 0], 0.01) }
  B.con(GRAFITE, 'vernice', 0.2); for (const l of [-1, 1]) B.curvo([[l * 0.62, 0.62, 1.95], [l * 0.7, 0.55, 2.35], [l * 0.55, 0.56, 2.72], [l * 0.18, 0.6, 2.86]], 0.065, 12); B.scatola([0.4, 0.34, 0.16], [0, 0.62, 2.88], null, 0.03); for (const l of [-1, 1]) { pistone(B, [l * 0.3, 0.99, 1.94], [l * 0.3, 0.72, 2.72], 0.045, 0.6); pistone(B, [l * 0.5, 0.6, 2.55], [l * 0.82, 0.62, Z - 0.22], 0.036, 0.55) } yield
  // la neve che spinge: un cordolo che rotola, basso alle punte
  if (!solo && G) B.con('#e4eaf4', 'neve').griglia(G2 ? 96 : 34, G2 ? 14 : 8, (u, v) => { const x = (u - 0.5) * 4.7, a = Math.abs(x) / 2.35, q = p(x, 0.0), e = Math.sqrt(Math.max(0, 1 - a ** 3)), h = 0.29 + 0.06 * Math.sin(x * 2.3 + 1) + 0.035 * Math.sin(x * 5.9), t = v * PI * 0.5; return [q[0], -0.1 + e * h * (Math.cos(t) ** 0.8 + 0.1) + e * 0.02 * Math.sin(x * 11 + v * 7) * Math.sin(v * 9 + x * 3), q[2] - 0.02 + Math.sin(t) * (0.26 + 0.42 * e + 0.05 * Math.sin(x * 4.1))] }, { metri: [4.5, 0.8], rovescia: true })
}

/** La fresa: due carter snodati in mezzo, l'albero coi denti sotto, le bandelle di gomma a coste che lasciano le righe, le ali laterali. */
function* fresa(B, tinta) {
  const G = B.grado, G2 = G > 1, Z = -2.98, MEZZA = 2.3; B.con(GRAFITE, 'vernice', 0.25); for (const l of [-1, 1]) B.tubo([[l * 0.42, 0.7, -2.1], [l * 0.5, 0.66, Z + 0.36]], 0.06, 10); pistone(B, [0, 1.02, -2.14], [0, 0.72, Z + 0.1], 0.05, 0.55); B.con(GRAFITE, 'vernice', 0.3).scatola([1.25, 0.14, 0.14], [0, 0.66, Z + 0.32], null, 0.02)
  for (const l of [-1, 1]) { const x0 = l * 0.05, x1 = l * MEZZA
    B.con(tinta, 'vernice', 0.6).griglia(6, G2 ? 14 : 6, (u, v) => { const a = -0.15 + v * 2.55; return [x0 + (x1 - x0) * u, 0.36 + Math.sin(a) * 0.36, Z + Math.cos(a) * 0.36] }, { metri: [2.2, 1], rovescia: l < 0 }); B.con(NERO, 'gomma').griglia(4, 6, (u, v) => { const a = -0.1 + v * 2.45; return [x0 + (x1 - x0) * u, 0.355 + Math.sin(a) * 0.335, Z + Math.cos(a) * 0.335] }, { metri: [2.2, 1], rovescia: l > 0 })
    if (G) for (const f of [0.02, 0.35, 0.68, 0.985]) B.con(GRAFITE, 'vernice', 0.35).tubo(Array.from({ length: 9 }, (_, i) => { const a = -0.1 + i / 8 * 2.45; return [x0 + (x1 - x0) * f, 0.36 + Math.sin(a) * 0.372, Z + Math.cos(a) * 0.372] }), 0.018, 6)
    B.qui([x1, 0, 0], [0, PI / 2, 0], () => { B.con(GRAFITE, 'vernice', 0.4).lastra([...Array.from({ length: 11 }, (_, i) => { const a = -0.2 + i * 0.27; return [-Z - Math.cos(a) * 0.38, 0.36 + Math.sin(a) * 0.38] })].reverse().concat([]), 0.03); }); B.con(ACCIAIO, 'zinco', 0.2).tornio([[0.1, 0], [0.1, 0.05], [0.05, 0.07], [0, 0.07]], 18, [x1 + l * 0.015, 0.3, Z], [0, 0, -l * PI / 2])
    // ali laterali: spianano il gradino
    B.con(tinta, 'vernice', 0.4).griglia(4, 5, (u, v) => [x1 + l * (0.005 + u * 0.36), 0.05 + v * v * 0.24 + u * 0.03, Z + 0.2 - (1 - v) * 0.68 + v * 0.1], { rovescia: l > 0, metri: [0.35, 0.8] })
    B.con(GRAFITE, 'vernice', 0.35).tubo([[x1 - l * 0.02, 0.46, Z + 0.05], [x1 + l * 0.12, 0.42, Z - 0.02], [x1 + l * 0.2, 0.2, Z + 0.06]], 0.03, 8).tubo([[x1 - l * 0.02, 0.5, Z - 0.16], [x1 + l * 0.14, 0.36, Z - 0.2], [x1 + l * 0.2, 0.11, Z - 0.22]], 0.026, 8); if (G) B.con(ACCIAIO, 'zinco', 0.2).tubo([[x1 + l * 0.365, 0.082, Z - 0.48], [x1 + l * 0.365, 0.13, Z - 0.14], [x1 + l * 0.365, 0.32, Z + 0.3]], 0.014, 6) /* due bracci la reggono, un tondino ne rinforza il bordo */; yield }
  if (G) for (const l of [-1, 1]) { // i motori che girano l'albero, coi loro tubi, e il bordo tondo della cuffia
    B.con(GRAFITE, 'vernice', 0.2).tornio([[0.13, 0], [0.13, 0.03], [0.095, 0.04], [0.095, 0.17], [0.08, 0.185], [0.045, 0.19], [0, 0.19]], 22, [l * (MEZZA + 0.02), 0.3, Z], [0, 0, -l * PI / 2]); if (G2) { B.con(ACCIAIO, 'zinco', 0.1); for (let k = 0; k < 6; k++) { const a = k * PI / 3; B.bullone(l * (MEZZA + 0.05), 0.3 + Math.sin(a) * 0.112, Z + Math.cos(a) * 0.112, 0.011, [0, 0, -l * PI / 2]) } }
    B.con(GOMMA, 'gomma', 0.15); for (const d of [0, 0.05]) B.curvo([[l * (MEZZA + 0.13), 0.39, Z + 0.03 + d], [l * (MEZZA + 0.1), 0.62, Z + 0.1 + d], [l * (MEZZA - 0.35), 0.79, Z + 0.12 + d], [l * 1.2, 0.77, Z + 0.17 + d], [l * 0.62, 0.8, Z + 0.4 + d], [l * 0.5, 0.86, -2.12]], 0.018, 8)
    B.con(tinta, 'vernice', 0.3); for (const a of [-0.15, 2.4]) B.tubo([[l * 0.05, 0.36 + Math.sin(a) * 0.36, Z + Math.cos(a) * 0.36], [l * MEZZA, 0.36 + Math.sin(a) * 0.36, Z + Math.cos(a) * 0.36]], 0.017, 7) }
  B.con('#5b6064', 'alluminio').tubo([[-MEZZA + 0.05, 0.27, Z], [MEZZA - 0.05, 0.27, Z]], 0.12, 14); if (G2) for (let k = 0; k < 66; k++) { const a = k * 2.4, x = -2.2 + k * 0.0677; B.con('#9aa1a6', 'zinco', 0.1).scatola([0.028, 0.1, 0.05], [x, 0.27 + Math.sin(a) * 0.155, Z + Math.cos(a) * 0.155], [PI / 2 - a, 0, 0], 0.005) } yield
  // le bandelle: undici lembi con le coste, appena staccati l'uno dall'altro
  const N = G ? 11 : 1, w = (MEZZA * 2 - 0.04) / N; for (let k = 0; k < N; k++) { const x0 = -MEZZA + 0.02 + k * w, nu = G2 ? 34 : 4, c = (u) => (G2 ? 0.011 * Math.max(-0.3, Math.sin(u * nu / 4 * PI2)) : 0); B.con('#1b1d20', 'gomma', 0.3).griglia(nu, 5, (u, v) => { const x = x0 + 0.008 + u * (w - 0.016), t = v; return [x, 0.44 - 0.40 * Math.sin(Math.min(1, t * 1.1) * PI / 2) + 0.012 * Math.sin(k * 2.3 + t * 2), Z - 0.34 - t * 0.5 - c(u) * Math.min(1, v * 2.4)] }, { metri: [w, 0.65] }) }
  B.con(ACCIAIO, 'zinco', 0.25).scatola([MEZZA * 2, 0.05, 0.02], [0, 0.42, Z - 0.355], [0.35, 0, 0], 0.004); B.cappello([4.1, 0.34], [0, 0.71, Z - 0.02], null, 0.06, 9)
}
