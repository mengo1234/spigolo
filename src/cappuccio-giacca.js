// Cappuccio aperto e abbassato sulle spalle. La forma non è disegnata: è un cappuccio tagliato, cucito al colletto e lasciato
// cadere da strumenti/gente/cappuccio.mjs (cappuccio-forma.js). Qui prende spessore, fodera e orlo col cordino, inclusi il vento e la molla
// della cella 217. Le cuciture le disegna cappuccio-stoffa.js dalle misure messe in U. Coordinate di riposo della gente, +z verso il petto.
import { Nastri } from './capelli.js'
import { M, N, GIACCA, PIUMINO } from './cappuccio-forma.js'
import { U0, V0, LARGO, FONDO } from './cappuccio-stoffa.js'

const S = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const uni = (v) => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l] }, cro = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]

function leggi(testo) {
  const [forma, luce] = testo.split(' ').map((t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0))), b = forma, o = new Int16Array(b.buffer), P = []
  for (let j = 0; j <= N; j++) { P.push([]); for (let i = 0; i <= M; i++) { const k = (j * (M + 1) + i) * 3; P[j].push([o[k] * 1e-5, 1.42 + o[k + 1] * 1e-5, -.10 + o[k + 2] * 1e-5]) } }
  P.luce = luce; return P
}
const verso = (P, i, j, q = 1) => { const a = P[j][Math.max(0, i - q)], b = P[j][Math.min(M, i + q)], c = P[Math.max(0, j - q)][i], d = P[Math.min(N, j + q)][i]; return uni(cro([d[0] - c[0], d[1] - c[1], d[2] - c[2]], [b[0] - a[0], b[1] - a[1], b[2] - a[2]])) }

function taglia(I, livello, piuma) {
  const P = leggi(piuma ? PIUMINO : GIACCA), g = new Nastri(), passo = [1, 4, 4, 8][livello], I_ = [], J_ = [], buio = []; for (let i = 0; i <= M; i += passo) I_.push(i); for (let j = 0; j <= N; j += passo) J_.push(j)
  const punto = (p, i, j, tinta) => {
    buio.push(7 + 16 * (1 + Math.round(13 * P.luce[(j * (M + 1) + i) * 2 + tinta] / 255))) // nei bit alti dello strato: quanto è chiaro quel punto
    g.P.push(p[0], p[1], p[2]); g.N.push(0, 0, 0); g.T.push(tinta); g.U.push(U0 + LARGO * i / M, V0 + FONDO * j / N)
    // La base resta alla schiena. La scollatura accompagna il collo,
    // ma alzare una spalla deve muovere solo la tela cucita su quel lato.
    const [x, y, z] = p, lato = S(.058, .162, Math.abs(x)) * S(1.40, 1.505, y) * (1 - S(.078, .178, -z)), spalla = Math.round(255 * .43 * lato), collo = Math.round(255 * .30 * S(1.426, 1.546, y) * (1 - .68 * lato))
    g.O.push(I.Spine2, I.Neck, x > 0 ? I.L_Clavicle : I.R_Clavicle, 0); g.W.push(255 - collo - spalla, collo, spalla, 0); return g.P.length / 3 - 1
  }
  // il profilo di ogni colonna: fuori dalla nuca all'apertura, giro dell'orlo col cordino, dentro fino alla nuca
  const mezzo = piuma ? .0045 : .0019, orlo = piuma ? .0062 : .0040, anelli = [], fila = (f) => anelli.push(I_.map(f))
  const scosta = (j) => livello ? 0 : .010 * S(N - 20, N - 6, j)
  const bordo = (i) => S(0, 5, i) * S(M, M - 5, i), infila = (p, i, j) => { const q = S(2.5, 0, Math.min(i, M - i, N - j)), l = Math.hypot(p[0], p[2] + .012) || 1; return [p[0] - p[0] / l * .015 * q, p[1] - .006 * q, p[2] - (p[2] + .012) / l * .015 * q] } /* le estremità entrano nella cucitura del colletto */, strato = (j, lato) => fila((i) => { const n = verso(P, i, j), p = P[j][i], cucito = S(N, N - 3, j) * bordo(i), gonfio = piuma && lato > 0 ? .0095 * Math.pow(Math.abs(Math.sin(Math.PI * (j - 3) / 7.25)), .55) * S(2, 4, j) * cucito : 0, k = lato * (mezzo + (j < 3 ? .5 * (orlo - mezzo) * S(3, 0, j) : 0)) * (.15 + .85 * cucito) + gonfio + scosta(j) * bordo(i); return punto(infila([0, 1, 2].map((a) => p[a] + n[a] * k), i, j), i, j, lato > 0 ? 0 : 1) })
  // Da vicino la giacca ha lo spessore della sartoria e bucava la fodera sotto il colletto: lì il cappuccio sta un dito più in fuori.
  for (const j of [...J_].reverse()) strato(j, 1)
  for (const a of livello ? [90] : [55, 90, 125]) fila((i) => { const n = verso(P, i, 0), p = P[0][i], q = P[1][i], v = uni([p[0] - q[0], p[1] - q[1], p[2] - q[2]]), r = orlo * (.2 + .8 * bordo(i)), c = Math.cos(a * Math.PI / 180) * r, s = Math.sin(a * Math.PI / 180) * r; return punto(infila([0, 1, 2].map((e) => p[e] + n[e] * c + v[e] * s), i, 0), i, 0, a > 100 ? 1 : 0) })
  for (const j of J_) strato(j, -1)
  for (let r = 0; r < anelli.length - 1; r++) for (let i = 0; i < I_.length - 1; i++) { const a = anelli[r][i], b = anelli[r][i + 1], c = anelli[r + 1][i], d = anelli[r + 1][i + 1]; g.I.push(a, c, b, b, c, d) }
  for (let i = 0; i < g.I.length; i += 3) { const [a, b, c] = [0, 1, 2].map((e) => g.P.slice(g.I[i + e] * 3, g.I[i + e] * 3 + 3)), n = cro([0, 1, 2].map((e) => b[e] - a[e]), [0, 1, 2].map((e) => c[e] - a[e])); for (let e = 0; e < 3; e++) for (let k = 0; k < 3; k++) g.N[g.I[i + e] * 3 + k] += n[k] }
  for (let k = 0; k < g.N.length; k += 3) { const n = uni([g.N[k], g.N[k + 1], g.N[k + 2]]); g.N[k] = n[0]; g.N[k + 1] = n[1]; g.N[k + 2] = n[2] }
  const z = g.pezzo(7); z.str = buio; return z
}

export function cappucciGiacca(indice) {
  return [0, 1, 2, 3].map((l) => { const guscio = taglia(indice, l, false); guscio.trapunta = taglia(indice, l, true); return guscio })
}
