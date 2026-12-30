// Cappuccio aperto e abbassato sulle spalle. La forma non è disegnata: è un cappuccio tagliato e cucito al colletto, lasciato cadere in Blender contro
// i corpi del gioco (strumenti/gente/cappuccio/cade.py) e ripulito da strumenti/gente/cappuccio/forma.mjs (cappuccio-forma.js). Qui prende spessore, fodera, orlo col
// cordino e, nel piumino, i canali. È un guscio chiuso: la tela di fuori, il giro dell'orlo, la fodera, e i tre lati cuciti che si richiudono dentro il colletto.
// Le cuciture le disegna cappuccio-stoffa.js dalle misure messe in U. Coordinate di riposo della gente, +z verso il petto.
import { Nastri, SCALA } from './capelli.js'
import { M, N, GIU } from './cappuccio-forma.js'
import { U0, V0, LARGO, FONDO } from './cappuccio-stoffa.js'
import { righeAlzate, scriviAlzate } from './cappuccio-su.js'
import { comune, datiTinte } from './persone-corpo.js'

const S = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const uni = (v) => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l] }, cro = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
/** Metà spessore, raggio dell'orlo, quanto si gonfiano i canali (metri). */
export const STOFFE = { guscio: [.0019, .0036, 0], piumino: [.0024, .0048, .0054], felpa: [.0026, .0044, 0], giaccone: [.0028, .0050, 0] }
export const PASSI = [1, 4, 4, 8]

function leggi(testo) { const b = Uint8Array.from(atob(testo), (c) => c.charCodeAt(0)), o = new Int16Array(b.buffer), P = [], F = []; for (let k = 0; k < o.length; k += 4) { P.push([o[k] * 1e-5, 1.42 + o[k + 1] * 1e-5, -.10 + o[k + 2] * 1e-5]); F.push(o[k + 3] / 255) } return [P, F] }
/** Il guscio attorno alla griglia P (m × n maglie): punti, triangoli e, per ogni punto, [i, j, lato] sulla griglia intera. Lo usa anche la pulitura, che così misura proprio quello che si vede. */
export function guscio(P, passo, stoffa, F = null) {
  const m = M / passo, n = N / passo, W = m + 1, [mezzo, orlo, gonfia] = STOFFE[stoffa], V = [], Q = [], I = [], KK = [], K = (i, j) => P[j * W + i]
  const NN = P.map(() => [0, 0, 0]); for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const a = j * W + i, b = a + 1, c = a + W, d = c + 1; for (const [x, y, z] of [[a, c, b], [b, c, d]]) { const A = P[x], B = P[y], C = P[z], q = cro([C[0] - A[0], C[1] - A[1], C[2] - A[2]], [B[0] - A[0], B[1] - A[1], B[2] - A[2]]) /* guarda fuori: il diritto del cappuccio sta di qua */; for (const h of [x, y, z]) for (let e = 0; e < 3; e++) NN[h][e] += q[e] } } const norma = (i, j) => uni(NN[j * W + i])
  const cucito = (i, j) => S(0, 3, Math.min(i, m - i, n - j) * passo), sott = (i, j) => F ? F[j * W + i] : 1, metti = (p, i, j, lato) => { const q = S(2.5, 0, Math.min(i, m - i, n - j) * passo) * (.12 + .88 * S(1, 9, Math.hypot(Math.min(i, m - i), n - j) * passo)) /* nell'angolo le maglie sono strette: spinte, si accavallerebbero */, l = Math.hypot(p[0], p[2] + .012) || 1; V.push([p[0] - p[0] / l * .015 * q, p[1] - .006 * q, p[2] - (p[2] + .012) / l * .015 * q].map((x) => Math.round(x / SCALA) * SCALA)); /* le estremità entrano nella cucitura del colletto */ Q.push([i * passo, j * passo, lato]); KK.push(j * W + i); return V.length - 1 }
  const strato = (j, lato) => Array.from({ length: W }, (_, i) => { const p = K(i, j), q = norma(i, j), c = cucito(i, j), jj = j * passo, canale = lato > 0 && gonfia ? gonfia * Math.pow(Math.abs(Math.sin(Math.PI * (jj - 3) / 5.8)), .6) * S(2, 4, jj) * c : 0, k = sott(i, j) * (lato * (mezzo * (.35 + .65 * c) + S(3, 0, jj) * (orlo - mezzo) * .5 * c) + canale); return metti([p[0] + q[0] * k, p[1] + q[1] * k, p[2] + q[2] * k], i, j, lato) })
  const fuori = [], dentro = [], giro = []; for (let j = n; j >= 0; j--) fuori[j] = strato(j, 1)
  for (const a of passo === 1 ? [48, 90, 132] : []) giro.push(Array.from({ length: W }, (_, i) => { const p = K(i, 0), q = K(i, 1), e = norma(i, 0), v = uni([p[0] - q[0], p[1] - q[1], p[2] - q[2]]), r = sott(i, 0) * orlo * (.3 + .7 * S(0, 4, Math.min(i, m - i) * passo)), c = Math.cos(a * Math.PI / 180) * r, s = Math.sin(a * Math.PI / 180) * r; return metti([p[0] + e[0] * c + v[0] * s, p[1] + e[1] * c + v[1] * s, p[2] + e[2] * c + v[2] * s], i, 0, a > 100 ? -1 : 1) }))
  for (let j = 0; j <= n; j++) dentro[j] = strato(j, -1)
  const tela = (A, B, gira) => { for (let i = 0; i < m; i++) gira ? I.push(A[i], B[i], B[i + 1], A[i], B[i + 1], A[i + 1]) : I.push(A[i], B[i], A[i + 1], A[i + 1], B[i], B[i + 1]) } // fuori e fodera piegano sulla stessa diagonale, se no sulle grinze si attraversano
  const anelli = [...fuori].reverse().concat(giro, dentro); for (let r = 0; r < anelli.length - 1; r++) tela(anelli[r], anelli[r + 1], r < n)
  tela(anelli.at(-1), anelli[0]) // la nuca
  for (const i of [0, m]) { // i due capi davanti: la striscia fra fuori e dentro, e il tondo dell'orlo
    const f = (a, b, c) => i ? I.push(a, c, b) : I.push(a, b, c); for (let j = 0; j < n; j++) { f(fuori[j][i], fuori[j + 1][i], dentro[j][i]); f(dentro[j][i], fuori[j + 1][i], dentro[j + 1][i]) }
    const T = [fuori[0][i], dentro[0][i], ...giro.map((g) => g[i]).reverse()]; for (let k = 1; k < T.length - 1; k++) f(T[0], T[k], T[k + 1])
  }
  return { V, Q, I, K: KK }
}

function taglia(I, livello, nome) {
  const passo = PASSI[livello], D = GIU[nome], [P, F] = leggi(D[passo === 1 ? 0 : passo === 4 ? 1 : 2]), luce = Uint8Array.from(atob(D[3]), (c) => c.charCodeAt(0)), s = guscio(P, passo, nome, F), g = new Nastri(), buio = []
  s.V.forEach((p, k) => {
    const [i, j, lato] = s.Q[k], tinta = lato > 0 ? 0 : 1; buio.push(7 + 16 * (1 + Math.round(13 * luce[(j * (M + 1) + i) * 2 + tinta] / 255))) // nei bit alti dello strato: quanto è chiaro quel punto
    g.P.push(...p); g.N.push(0, 0, 0); g.T.push(tinta); g.U.push(U0 + LARGO * i / M, V0 + FONDO * j / N)
    // La base resta alla schiena. La scollatura accompagna il collo, ma alzare una spalla deve muovere solo la tela cucita su quel lato.
    const [x, y, z] = p, di = S(.058, .162, Math.abs(x)) * S(1.40, 1.505, y) * (1 - S(.078, .178, -z)), spalla = Math.round(255 * .43 * di), collo = Math.round(255 * .30 * S(1.426, 1.546, y) * (1 - .68 * di))
    g.O.push(I.Spine2, I.Neck, x > 0 ? I.L_Clavicle : I.R_Clavicle, 0); g.W.push(255 - collo - spalla, collo, spalla, 0)
  })
  g.I = s.I; const at = (k) => g.P.slice(k * 3, k * 3 + 3)
  for (let i = 0; i < g.I.length; i += 3) { const [a, b, c] = [0, 1, 2].map((e) => at(g.I[i + e])), n = cro([0, 1, 2].map((e) => b[e] - a[e]), [0, 1, 2].map((e) => c[e] - a[e])); for (let e = 0; e < 3; e++) for (let k = 0; k < 3; k++) g.N[g.I[i + e] * 3 + k] += n[k] }
  for (let k = 0; k < g.N.length; k += 3) { const n = uni([g.N[k], g.N[k + 1], g.N[k + 2]]); g.N[k] = n[0]; g.N[k + 1] = n[1]; g.N[k + 2] = n[2] }
  const z = g.pezzo(7); z.str = buio; z.dove = s.Q /* [i, j, lato] di ogni punto, per le prove */; return z
}

let scritte = false
/** I quattro dettagli del guscio da sci; .trapunta il piumino, .felpa e .giaccone le altre due forme. */
export function cappucciGiacca(indice) {
  if (!scritte) { scritte = true; const T = comune.tinteT.value, L = T.image.width; scriviAlzate(datiTinte, (T.image.height - righeAlzate(L)) * L * 4); T.needsUpdate = true } // le forme alzate, in fondo alle tinte
  return [0, 1, 2, 3].map((l) => { const g = taglia(indice, l, 'guscio'); g.trapunta = taglia(indice, l, 'piumino'); for (const f of ['felpa', 'giaccone']) if (GIU[f]) g[f] = taglia(indice, l, f); return g })
}
