// Le forme di sci e tavole: misure vere per ogni tipo (in metri), contorno, ponte, spatole, spessori, lamine, fianchi e soletta.
// Una maglia sola per attrezzo: di che cosa è fatto ogni pezzo lo dice l'attributo `strato` (attrezzi-materia.js).
// Origine sotto il centro dello scarpone (o al centro fra i due attacchi), soletta a quota zero, la punta guarda −z.
import * as THREE from 'three'

/** Che cos'è ogni pezzo. */
export const COSA = { grafica: 0, fianco: 1, acciaio: 2, soletta: 3, plastica: 4, vernice: 5, gomma: 6, metallo: 7, stoffa: 8, cuoio: 9, guscio: 10, vetrino: 11, stampa: 12, laccio: 13 }

/** Gli sci. avanti/dietro: dal centro dello scarpone a punta e coda. larghi: punta, centro, coda. tocca: dove la soletta si stacca dalla neve, davanti e dietro.
 *  alza: quanto salgono punta e coda. ponte: quanto si incurva da scarico. piena: quanto è squadrata la forma di punta e coda. rigido: 0..1, quanto resiste a piegarsi (carattere.js). */
export const FORME_SCI = {
  gigante: { rigido: 0.95, avanti: 1.0, dietro: 0.8, larghi: [0.108, 0.068, 0.09], tocca: [0.86, 0.785], alza: [0.074, 0.008], ponte: 0.007, alto: 0.0178, piena: [2.3, 12], attacco: 'gara' },
  slalom: { rigido: 0.92, avanti: 0.905, dietro: 0.745, larghi: [0.119, 0.067, 0.103], tocca: [0.76, 0.725], alza: [0.082, 0.01], ponte: 0.006, alto: 0.0182, piena: [2.5, 11], attacco: 'gara' },
  pista: { rigido: 0.8, avanti: 0.925, dietro: 0.755, larghi: [0.124, 0.074, 0.107], tocca: [0.75, 0.72], alza: [0.078, 0.014], ponte: 0.005, alto: 0.0165, piena: [2.6, 8], attacco: 'pista' },
  tuttofare: { rigido: 0.65, avanti: 0.95, dietro: 0.77, larghi: [0.128, 0.084, 0.112], tocca: [0.7, 0.71], alza: [0.08, 0.02], ponte: 0.004, alto: 0.016, piena: [2.6, 6], attacco: 'pista' },
  libero: { rigido: 0.68, avanti: 1.01, dietro: 0.81, larghi: [0.137, 0.104, 0.126], tocca: [0.62, 0.66], alza: [0.088, 0.032], ponte: 0.003, alto: 0.0158, piena: [2.8, 4.4], attacco: 'libero' },
  fresca: { rigido: 0.5, avanti: 1.03, dietro: 0.83, larghi: [0.143, 0.117, 0.131], tocca: [0.48, 0.46], alza: [0.105, 0.05], ponte: 0.001, alto: 0.0155, piena: [3, 5], rondine: [0.036, 0.075], attacco: 'libero' },
  doppia: { rigido: 0.45, avanti: 0.9, dietro: 0.84, larghi: [0.122, 0.09, 0.118], tocca: [0.66, 0.62], alza: [0.082, 0.07], ponte: 0.002, alto: 0.0158, piena: [2.5, 2.5], attacco: 'libero' },
  salita: { rigido: 0.55, avanti: 0.93, dietro: 0.76, larghi: [0.12, 0.087, 0.107], tocca: [0.7, 0.71], alza: [0.074, 0.014], ponte: 0.004, alto: 0.0125, piena: [2.4, 7], intaglio: true, attacco: 'alpinismo' },
  bimbo: { rigido: 0.3, avanti: 0.68, dietro: 0.54, larghi: [0.106, 0.069, 0.09], tocca: [0.54, 0.5], alza: [0.07, 0.014], ponte: 0.002, alto: 0.0135, piena: [2.3, 5], attacco: 'bimbo' },
}
// Folletto da 122 cm è il pezzo esposto a misura reale. Per corpi che
// scalano insieme agli sci serve invece il cartamodello a statura unitaria.
// 155 cm sulla figura adulta, 99–121 cm in scuola. Restano invariati
// lunghezza delle spatole rialzate, centro dello scarpone e ferramenta.
export const JUNIOR_IN_SCALA = {
  ...FORME_SCI.bimbo, avanti: .86, dietro: .69, tocca: [.72, .65],
}
export const formaInScala = forma => forma === FORME_SCI.bimbo ? JUNIOR_IN_SCALA : forma

/** Le tavole. centro degli attacchi in z = 0; quelle direzionali hanno più tavola davanti che dietro. */
export const FORME_TAVOLA = {
  ognidove: { rigido: 0.6, avanti: 0.795, dietro: 0.765, larghi: [0.299, 0.254, 0.297], tocca: [0.58, 0.565], alza: [0.07, 0.062], ponte: 0.006, alto: 0.0118, piena: [2.5, 2.7] },
  direzionale: { rigido: 0.75, avanti: 0.86, dietro: 0.75, larghi: [0.306, 0.257, 0.288], tocca: [0.56, 0.6], alza: [0.082, 0.03], ponte: 0.004, alto: 0.012, piena: [2.4, 5], rondine: [0.075, 0.12] },
  lamina: { rigido: 0.92, avanti: 0.87, dietro: 0.76, larghi: [0.284, 0.222, 0.272], tocca: [0.7, 0.71], alza: [0.062, 0.012], ponte: 0.008, alto: 0.0128, piena: [3, 14] },
  parco: { rigido: 0.35, avanti: 0.76, dietro: 0.76, larghi: [0.294, 0.252, 0.294], tocca: [0.42, 0.42], alza: [0.074, 0.074], ponte: 0, alto: 0.0112, piena: [2.9, 2.9] },
  pesce: { rigido: 0.55, avanti: 0.8, dietro: 0.66, larghi: [0.33, 0.264, 0.286], tocca: [0.4, 0.5], alza: [0.1, 0.026], ponte: 0.002, alto: 0.0118, piena: [2.1, 4], rondine: [0.09, 0.19] },
  bimba: { rigido: 0.25, avanti: 0.66, dietro: 0.64, larghi: [0.268, 0.236, 0.266], tocca: [0.42, 0.42], alza: [0.062, 0.058], ponte: 0, alto: 0.0095, piena: [2.3, 2.3] },
  mista: { rigido: 0.7, avanti: 0.8, dietro: 0.77, larghi: [0.302, 0.256, 0.299], tocca: [0.5, 0.52], alza: [0.078, 0.066], ponte: 0.003, alto: 0.0116, piena: [2.6, 3.4] },
}
export const FLETTE = 0.025, RIGIDO = 0.2 // la forma «piegata» vale 25 mm dove la soletta si stacca; sotto lo scarpone non si piega

const limita = (v, a, b) => Math.min(b, Math.max(a, v)), tra = (a, b, k) => a + (b - a) * k
/** Contorno e profilo a una certa z: mezza larghezza, mezza fessura della coda a rondine, quota della soletta, spessore. */
export function taglio(F, z) {
  const d = z > 0 ? 1 : 0, a = Math.abs(z), L = d ? F.dietro : F.avanti, C = F.tocca[d], wc = F.larghi[1] / 2, W = F.larghi[d * 2] / 2, W0 = Math.min(C, L * 0.82) // dove la forma è più larga
  let w = wc + (W - wc) * (a / W0) ** 2, h = 0; const s = W0 * 0.93, q = limita((a - s) / (L - s), 0, 1), n = F.piena[d], chiude = Math.max(0, 1 - q ** n) ** (1 / Math.min(2.4, Math.max(1.8, n * 0.7)))
  w = Math.min(w, W + (w - W) * 0.25)
  if (d && F.rondine) { const [lc, fondo] = F.rondine, t = limita((a - L + fondo) / fondo, 0, 1); w = lc + (w - lc) * chiude; h = t > 0 ? lc * (1 - Math.sqrt(1 - t * t)) : 0 } else w *= chiude
  const p = limita((a - C) / (L - C), 0, 1), y = F.alza[d] * p ** (F.ponte > 0.004 ? 1.9 : 1.65), sp = tra(F.alto * 0.36, F.alto, Math.exp(-((Math.max(0, a - 0.3) / (L * 0.33)) ** 2))) // piena sotto lo scarpone e gli attacchi, poi si assottiglia
  return { w: Math.max(0.0025, w), h, y, sp }
}
/** Di quanto si piega la forma (0..1 e oltre) alla quota z, dalla parte della punta o della coda. */
export const flette = (F, z) => { const u = (Math.abs(z) - RIGIDO) / (F.tocca[z > 0 ? 1 : 0] - RIGIDO), x = u - 1; return u <= 0 ? 0 : u <= 1 ? u * u : 1 + 2 * x / (1 + 0.9 * x) } // oltre il contatto si raddrizza: la spatola è rigida

/** La lamina intera. livello 0 (computer e telefoni forti), 1, 2 (telefoni deboli). fianco: colore. tavola: sezione da tavola, più piatta. */
export function lamina(F, { livello = 0, fianco = 0xffffff, tavola = false, ombre = [] } = {}) {
  const n = [92, 56, 30][livello], col = new THREE.Color(fianco), Wm = Math.max(...F.larghi) / 2 / 0.965, LL = F.avanti + F.dietro
  const S = [], P = [], N = [], U = [], C = [], T = [], I = []
  for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, k = Math.sign(u) * (1 - (1 - Math.abs(u)) ** 1.7), z = k < 0 ? k * F.avanti : k * F.dietro; S.push({ z, ...taglio(F, z) }) }
  const ombra = (x, z) => { let o = 1; for (const [a, b, w] of ombre) o = Math.min(o, 1 - 0.55 * limita(1 - Math.max(a - z, z - b, Math.abs(x) - w) / 0.02, 0, 1)); return o }
  /** Una striscia lunga quanto la lamina: `punti(s)` dà i punti della sezione [x, y, q], già nell'ordine che guarda in fuori. */
  const striscia = (cosa, punti, verso, solo = null, piatta = null) => {
    const da = P.length / 3, R = S.map(punti), k = R[0].length, idx = [], M = P.length
    for (let i = 0; i <= n; i++) for (const [x, y, q] of R[i]) {
      const X = verso * x, z = S[i].z, o = cosa === COSA.grafica ? ombra(X, z) : 1; P.push(X, y + S[i].y, z); N.push(0, 0, 0); T.push(cosa, q ?? 0)
      U.push(cosa === COSA.soletta ? 0.75 - X / Wm * 0.25 : 0.25 + X / Wm * 0.25, (F.dietro - z) / LL); if (cosa === COSA.fianco) C.push(col.r, col.g, col.b); else C.push(o, o, o)
    }
    for (let i = 0; i < n; i++) { if (solo && !solo(S[i], S[i + 1])) continue; for (let j = 0; j < k - 1; j++) { const a = da + i * k + j, b = a + 1, c = a + k, d = c + 1; idx.push(...(verso > 0 ? [a, c, b, b, c, d] : [a, b, c, b, d, c])) } }
    normali(P, N, idx, M); I.push(...idx)
    if (piatta !== null) for (let i = 0; i <= n; i++) if (!S[i].h) { const v = (da + i * k + piatta) * 3; N[v] = 0; const l = Math.hypot(N[v + 1], N[v + 2]) || 1; N[v + 1] /= l; N[v + 2] /= l } // al centro le due metà si uniscono senza piega
  }
  const px = [[0, 0.3, 0.56, 0.8, 1], [0, 0.45, 0.8, 1], [0, 0.6, 1]][livello], LAM = 0.0021, bordo = tavola ? 0.0022 : 0.0052
  // misure della sezione: quanto rientrano fianco e bisello (vicino alla punta, dove la lama è stretta, si restringono con lei)
  const m = (s) => { const k = Math.min(1, (s.w - s.h) / (tavola ? 0.012 : 0.018)); return { xs: s.w - 0.0007 * k, xt: s.w - bordo * k, xc: s.w - (bordo + (tavola ? 0.0012 : 0.0034)) * k, xl: s.w - 0.0022 * k, ya: Math.min(LAM, s.sp * 0.4) } }
  const cima = (s, x, xc) => { // lo ski ha un dorso scolpito: una costa al centro e due gole; la tavola è quasi piatta
    const u = xc > 0 ? x / xc : 0, forte = limita((s.sp - F.alto * 0.45) / (F.alto * 0.55), 0, 1); return s.sp * (1 + (tavola ? 0.03 : 0.07) * (1 - u * u)) + (tavola ? 0 : 0.0011 * forte * (Math.exp(-(((u - 0.0) / 0.3) ** 2)) - 0.8 * Math.exp(-(((u - 0.62) / 0.16) ** 2))))
  }
  for (const v of [1, -1]) {
    striscia(COSA.grafica, (s) => { const q = m(s); return px.map((u) => { const x = tra(s.h, q.xc, u); return [x, cima(s, x, q.xc), Math.abs(x) / s.w] }) }, v, null, 0)
    striscia(COSA.grafica, (s) => { const q = m(s), y = cima(s, q.xc, q.xc); return [[q.xc, y, 0.97], [q.xt, y - Math.min(0.0017, s.sp * 0.22), 1]] }, v) // il bisello lungo il bordo: è lui che prende la luce
    striscia(COSA.fianco, (s) => { const q = m(s), y = cima(s, q.xc, q.xc) - Math.min(0.0017, s.sp * 0.22); return livello < 2 ? [[q.xt, y, 1], [tra(q.xt, q.xs, 0.5), tra(y, q.ya, 0.5), 0.5], [q.xs, q.ya, 0]] : [[q.xt, y, 1], [q.xs, q.ya, 0]] }, v)
    if (livello < 2) striscia(COSA.acciaio, (s) => { const q = m(s); return [[q.xs, q.ya, 1], [s.w, q.ya * 0.88, 0.9]] }, v)
    striscia(COSA.acciaio, (s) => { const q = m(s); return [[livello < 2 ? s.w : q.xs, q.ya * (livello < 2 ? 0.88 : 1), 0.9], [s.w, 0, 0]] }, v)
    striscia(COSA.acciaio, (s) => [[s.w, 0, 0], [m(s).xl, 0, 0.4]], v)
    striscia(COSA.soletta, (s) => [[m(s).xl, 0, 1], [tra(m(s).xl, s.h, 0.5), 0, 0.5], [s.h, 0, 0]], v)
    if (F.rondine) striscia(COSA.fianco, (s) => [[s.h, 0, 0], [s.h, cima(s, s.h, m(s).xc), 1]], v, (a, b) => b.h > 0)
    // i due tappi, in punta e in coda
    for (const [i, giro] of [[0, 1], [n, -1]]) {
      const s = S[i], q = m(s), y1 = cima(s, q.xc, q.xc), giri = [[s.h, 0], [s.w, 0], [q.xs, q.ya], [q.xt, y1 - 0.0004], [q.xc, y1], [s.h, cima(s, s.h, q.xc)]], da = P.length / 3
      for (const [x, y] of giri) { P.push(v * x, y + s.y, s.z); N.push(0, 0, -giro); T.push(COSA.fianco, y / s.sp); U.push(0.25, i ? 0 : 1); C.push(col.r, col.g, col.b) }
      for (let j = 1; j < giri.length - 1; j++) I.push(...(v * giro > 0 ? [da, da + j + 1, da + j] : [da, da + j, da + j + 1]))
    }
  }
  const g = new THREE.BufferGeometry(), pos = new Float32Array(P)
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('strato', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I)
  const punta = new Float32Array(pos.length), coda = new Float32Array(pos.length)
  for (let i = 0; i < pos.length; i += 3) (pos[i + 2] < 0 ? punta : coda)[i + 1] = FLETTE * flette(F, pos[i + 2])
  g.morphTargetsRelative = true; g.morphAttributes.position = [punta, coda].map((f) => new THREE.BufferAttribute(f, 3)); return g
}
/** Normali morbide per i triangoli dati, sui vertici dal numero `da` in poi. */
export function normali(P, N, I, da = 0) {
  for (let k = 0; k < I.length; k += 3) {
    const [a, b, c] = [I[k] * 3, I[k + 1] * 3, I[k + 2] * 3], ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx
    for (const q of [a, b, c]) { N[q] += x; N[q + 1] += y; N[q + 2] += z }
  }
  for (let i = da; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l }
}

/** Per chi si guarda da un palmo: le sezioni di un corpo passano una nell'altra con una curva che non supera mai le misure date (così gli
 *  incastri restano quelli), i tratti dritti non si toccano, e i due capi hanno il bordo tondo invece dello spigolo vivo. */
export function raccorda(sez, tappi = true) {
  const n = sez.length, S = sez.map((s) => [s[0], s[1], s[2], s[3], s[4] ?? 0]); if (n < 2) return S
  const verso = Math.sign(S[n - 1][0] - S[0][0]) || 1, X = S.map((s) => s[0] * verso), M = S.map(() => [0, 0, 0, 0, 0])
  for (let k = 1; k < 5; k++) for (let i = 1; i < n - 1; i++) { const h0 = X[i] - X[i - 1], h1 = X[i + 1] - X[i], a = (S[i][k] - S[i - 1][k]) / h0, b = (S[i + 1][k] - S[i][k]) / h1; if (h0 > 1e-6 && h1 > 1e-6 && a * b > 0) M[i][k] = 3 * (h0 + h1) / ((2 * h1 + h0) / a + (h1 + 2 * h0) / b) }
  for (let k = 1; k < 5; k++) if (n > 2) for (const [e, i] of [[0, 1], [n - 1, n - 2]]) { const h = Math.abs(X[i] - X[e]), d = (S[i][k] - S[e][k]) / (X[i] - X[e] || 1e-9), m = 1.5 * d - 0.5 * M[i][k]; M[e][k] = h < 1e-6 || m * d <= 0 ? 0 : Math.abs(m) > 3 * Math.abs(d) ? 3 * d : m } else M[0][k] = M[1][k] = (S[1][k] - S[0][k]) / (X[1] - X[0] || 1e-9)
  const fra = (i, t) => { const h = X[i + 1] - X[i], t2 = t * t, t3 = t2 * t; return [verso * (X[i] + h * t), ...[1, 2, 3, 4].map((k) => S[i][k] * (2 * t3 - 3 * t2 + 1) + M[i][k] * h * (t3 - 2 * t2 + t) + S[i + 1][k] * (3 * t2 - 2 * t3) + M[i + 1][k] * h * (t3 - t2))] }
  const R = []
  for (let i = 0; i < n - 1; i++) {
    R.push(S[i]); let storto = 0; for (const t of [0.25, 0.5, 0.75]) { const q = fra(i, t); for (let k = 1; k < 5; k++) storto = Math.max(storto, Math.abs(q[k] - (S[i][k] + (S[i + 1][k] - S[i][k]) * t))) }
    const passi = storto > 0.0022 ? 4 : storto > 0.001 ? 3 : storto > 0.0003 ? 2 : 1; for (let j = 1; j < passi; j++) R.push(fra(i, j / passi))
  }
  R.push(S[n - 1]); if (!tappi) return R
  for (const capo of [0, 1]) { // il bordo tondo dei capi
    const L = capo ? R.reverse() : R, [z, w, b, a, x] = L[0], lungo = Math.abs(L[1][0] - z), d = Math.sign(L[1][0] - z), r = Math.min(0.0016, w * 0.3, (a - b) * 0.24, lungo * 0.6); if (r < 0.0003) { if (capo) R.reverse(); continue }
    const t = r / lungo, q = L[1].map((v, k) => L[0][k] + (v - L[0][k]) * t), dentro = (p, k, zz) => [zz, p[1] - k, p[2] + k, p[3] - k, p[4]]
    L.splice(0, 1, dentro([z, w, b, a, x], r, z), dentro([z, w, b, a, x], r * 0.3, z + d * r * 0.3), q); if (capo) R.reverse()
  }
  return R
}
/** Un cilindro con lo smusso sui due bordi, come esce dal tornio; asse y, centrato. */
function tornito(r0, r1, h, n, posato = false) { // posato: sotto non si vede, e non si fa
  const c = Math.min(0.0009, Math.min(r0, r1) * 0.24, h * 0.3), P = [], N = [], U = [], I = [], pend = (r0 - r1) / h, q = Math.SQRT1_2
  // raggio, quota, normale: ogni riga ha la sua luce, così lo smusso si legge e il fianco resta dritto
  const giri = [[0, -h / 2, 0, -1], [r0 - c, -h / 2, 0, -1], [r0 - c * 0.3, -h / 2 + c * 0.3, q, -q], [r0, -h / 2 + c, 1, pend], [r1, h / 2 - c, 1, pend], [r1 - c * 0.3, h / 2 - c * 0.3, q, q], [r1 - c, h / 2, 0, 1], [0, h / 2, 0, 1]].slice(posato ? 3 : 0)
  const inizio = []
  for (const [r, y, nr, ny] of giri) { inizio.push(P.length / 3); for (let j = 0; j < (r ? n + 1 : n); j++) { const a = j / n * Math.PI * 2, l = Math.hypot(nr, ny); P.push(r * Math.sin(a), y, r * Math.cos(a)); N.push(nr * Math.sin(a) / l, ny / l, nr * Math.cos(a) / l); U.push(j / n, y / h + 0.5) } }
  for (let i = 0; i < giri.length - 1; i++) for (let j = 0; j < n; j++) { const a = inizio[i] + j, b = a + 1, d = inizio[i + 1] + j, e = d + 1; if (giri[i][0] > 0) I.push(a, b, giri[i + 1][0] ? e : d); if (giri[i + 1][0] > 0) I.push(a, e, d) }
  const g = new THREE.BufferGeometry(); for (const [k, a, m] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, m)); g.setIndex(I); return g
}
/** Il banco dei pezzi piccoli: ognuno col suo materiale (COSA) e il suo colore, e alla fine una maglia sola. `freno`: pezzi che si aprono quando lo scarpone esce (terza forma). */
export class Officina {
  constructor(livello = 0, fino = false) { this.livello = livello; this.fino = fino && !livello; this.P = []; this.N = []; this.U = []; this.C = []; this.T = []; this.I = []; this.F = []; this.W = []; this.muovi = null; this.pesa = 0; this.M = new THREE.Matrix4(); this.pila = [] }
  /** Quello che si monta dentro `fai` nasce in un punto di una superficie: x lungo a, y in fuori (la normale), z lungo b. */
  sopra({ p, n, a }, fai) { const z = new THREE.Vector3().crossVectors(a, n).normalize(), x = new THREE.Vector3().crossVectors(n, z); this.pila.push(this.M.clone()); this.M.multiply(new THREE.Matrix4().makeBasis(x, n, z).setPosition(p)); fai(); this.M = this.pila.pop() }
  /** Quello che si monta dentro `fai` sta in un sistema spostato e girato. */
  entro(x, y, z, rx, ry, rz, fai, sx = 1) { this.pila.push(this.M.clone()); this.M.multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, 1, 1))); fai(); this.M = this.pila.pop() }
  aggiungi(P, N, I, cosa, colore, U = null, q = null) {
    const da = this.P.length / 3, v = new THREE.Vector3(), v0 = new THREE.Vector3(), c = new THREE.Color(colore), nm = new THREE.Matrix3().getNormalMatrix(this.M), gira = this.M.determinant() < 0
    for (let i = 0; i < P.length; i += 3) {
      v.set(P[i], P[i + 1], P[i + 2]).applyMatrix4(this.M); this.P.push(v.x, v.y, v.z); if (this.muovi) { const a = v.clone(); this.muovi(v); this.F.push(v.x - a.x, v.y - a.y, v.z - a.z) } else this.F.push(0, 0, 0)
      this.W.push(typeof this.pesa === 'function' ? this.pesa(v0.set(this.P.at(-3), this.P.at(-2), this.P.at(-1))) : this.pesa)
      v.set(N[i], N[i + 1], N[i + 2]).applyMatrix3(nm).normalize(); this.N.push(v.x, v.y, v.z); const j = i / 3; this.U.push(U ? U[j * 2] : 0, U ? U[j * 2 + 1] : 0); this.C.push(c.r, c.g, c.b); this.T.push(cosa, q ? q[j] : 0)
    }
    for (let i = 0; i < I.length; i += 3) this.I.push(da + I[i], da + I[i + (gira ? 2 : 1)], da + I[i + (gira ? 1 : 2)])
    return this
  }
  /** Una geometria di three qualunque. */
  metti(g, cosa, colore, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { const n = g.attributes.position.count, I = g.index ? [...g.index.array] : Array.from({ length: n }, (_, i) => i); this.entro(x, y, z, rx, ry, rz, () => this.aggiungi(g.attributes.position.array, g.attributes.normal.array, I, cosa, colore)); return this }
  /** Scatola coi bordi smussati: 24 vertici, e la luce gira sullo smusso come su un raccordo vero. */
  scatola(w, h, d, cosa, colore, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, r = 0.003) {
    r = Math.min(r, w * 0.4, h * 0.4, d * 0.4); const P = [], N = [], I = [], D = [w / 2, h / 2, d / 2], v = (s, asse) => { const p = [0, 1, 2].map((k) => s[k] * (k === asse ? D[k] : D[k] - r)), n = [0, 0, 0]; n[asse] = s[asse]; P.push(...p); N.push(...n) }
    const K = []; for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) { K.push([a, b, c]); for (let k = 0; k < 3; k++) v([a, b, c], k) }
    const id = (a, b, c, k) => ((a > 0 ? 4 : 0) + (b > 0 ? 2 : 0) + (c > 0 ? 1 : 0)) * 3 + k, faccia = (q) => { const [A, B, C] = q, u = [0, 1, 2].map((k) => P[B * 3 + k] - P[A * 3 + k]), t = [0, 1, 2].map((k) => P[C * 3 + k] - P[A * 3 + k]), n = [u[1] * t[2] - u[2] * t[1], u[2] * t[0] - u[0] * t[2], u[0] * t[1] - u[1] * t[0]], m = q.reduce((s, i) => [0, 1, 2].map((k) => s[k] + N[i * 3 + k]), [0, 0, 0]), giusto = n[0] * m[0] + n[1] * m[1] + n[2] * m[2] > 0; for (let j = 1; j < q.length - 1; j++) I.push(q[0], ...(giusto ? [q[j], q[j + 1]] : [q[j + 1], q[j]])) }
    for (const s of [-1, 1]) { faccia([id(s, -1, -1, 0), id(s, 1, -1, 0), id(s, 1, 1, 0), id(s, -1, 1, 0)]); faccia([id(-1, s, -1, 1), id(1, s, -1, 1), id(1, s, 1, 1), id(-1, s, 1, 1)]); faccia([id(-1, -1, s, 2), id(1, -1, s, 2), id(1, 1, s, 2), id(-1, 1, s, 2)]) }
    for (const a of [-1, 1]) for (const b of [-1, 1]) { faccia([id(a, b, -1, 0), id(a, b, 1, 0), id(a, b, 1, 1), id(a, b, -1, 1)]); faccia([id(a, -1, b, 0), id(a, 1, b, 0), id(a, 1, b, 2), id(a, -1, b, 2)]); faccia([id(-1, a, b, 1), id(1, a, b, 1), id(1, a, b, 2), id(-1, a, b, 2)]) }
    for (const [a, b, c] of K) faccia([id(a, b, c, 0), id(a, b, c, 1), id(a, b, c, 2)])
    this.entro(x, y, z, rx, ry, rz, () => this.aggiungi(P, N, I, cosa, colore, null, P.filter((_, i) => i % 3 === 0).map((a) => a * 2 / w))); return this
  }
  /** Corpo sagomato lungo z: sezioni [z, mezza larghezza, basso, alto, spostato di lato], con gli angoli tondi quanto dice `e` (1 ellisse, 0,3 quasi quadrato). */
  corpo(sez, cosa, colore, { e = 0.45, lati = 16, tappi = true } = {}) {
    if (this.fino) { const grosso = Math.max(...sez.map((s) => Math.min(s[1], (s[3] - s[2]) / 2))); sez = raccorda(sez, tappi); lati = Math.min(24, Math.ceil(lati * (e < 0.3 || grosso < 0.008 ? 1 : 1.3) / 4) * 4) } // lastre e nervature sottili non hanno bisogno di altre facce
    lati = this.livello === 2 ? Math.max(6, lati >> 1) : lati; const P = [], N = [], I = [], k = lati + 1, pot = (v) => Math.sign(v) * Math.abs(v) ** e
    for (const [z, w, y0, y1, x = 0] of sez) for (let j = 0; j <= lati; j++) { const a = j / lati * Math.PI * 2; P.push(x + pot(Math.cos(a)) * w, (y0 + y1) / 2 + pot(Math.sin(a)) * (y1 - y0) / 2, z); N.push(0, 0, 0) }
    const avanza = sez.at(-1)[0] > sez[0][0]
    for (let i = 0; i < sez.length - 1; i++) for (let j = 0; j < lati; j++) { const a = i * k + j, b = a + 1, c = a + k, d = c + 1; I.push(...(avanza ? [a, b, c, b, d, c] : [a, c, b, b, c, d])) }
    normali(P, N, I); for (let i = 0; i < sez.length; i++) for (let q = 0; q < 3; q++) { const a = i * k * 3 + q, b = a + lati * 3, s = N[a] + N[b]; N[a] = N[b] = s }
    if (tappi) for (const [i, v] of [[0, avanza ? -1 : 1], [sez.length - 1, avanza ? 1 : -1]]) { const da = P.length / 3, [z, , y0, y1, x = 0] = sez[i]; for (let j = 0; j < lati; j++) { const q = (i * k + j) * 3; P.push(P[q], P[q + 1], P[q + 2]); N.push(0, 0, v) } P.push(x, (y0 + y1) / 2, z); N.push(0, 0, v); for (let j = 0; j < lati; j++) { const a = da + j, b = da + (j + 1) % lati; I.push(...(v > 0 ? [da + lati, a, b] : [da + lati, b, a])) } }
    return this.aggiungi(P, N, I, cosa, colore)
  }
  /** Una riga sulla pelle di un `corpo` (la giunta fra due mezzi gusci, un filetto): stesse sezioni, stesso `e`, all'angolo `a`, fra due quote. */
  riga(sez, e, a, z0, z1, r, cosa, colore) {
    if (!this.fino) return this
    const pot = (v) => Math.sign(v) * Math.abs(v) ** e, punti = raccorda(sez, false).filter(([z]) => z >= Math.min(z0, z1) && z <= Math.max(z0, z1)).map(([z, w, b, t, x]) => [x + pot(Math.cos(a)) * w, (b + t) / 2 + pot(Math.sin(a)) * (t - b) / 2, z])
    return punti.length < 2 ? this : this.filo(punti, r, cosa, colore, { lati: 4, passi: Math.max(5, Math.round(punti.length * 1.1)) })
  }
  /** Il marchio inventato delle nostre montagne: due cime, stampate piane. In un piano x–z, la cima verso −z; `s`: mezza larghezza. */
  cime(s, cosa, colore) {
    if (!this.fino) return this
    const T = [[-1, 0.5, -0.28, -0.62, 0.02, -0.02, -0.3, 0.5], [0, 0.5, 0.42, -0.28, 1, 0.5, 1, 0.5]], P = [], N = [], I = []
    for (const t of T) { const k = P.length / 3; for (let i = 0; i < 8; i += 2) { P.push(t[i] * s, 0, t[i + 1] * s); N.push(0, 1, 0) } I.push(k, k + 2, k + 1, k, k + 3, k + 2) }
    return this.aggiungi(P, N, I, cosa, colore)
  }
  /** Cilindro fra due punti, coi tappi. */
  tondo(A, B, r, cosa, colore, lati = 10, r2 = r) {
    const a = new THREE.Vector3(...A), b = new THREE.Vector3(...B), d = b.clone().sub(a), g = this.fino && lati > 6 && Math.min(r, r2) > 0.0022 ? tornito(r, r2, d.length(), Math.min(24, Math.round(lati * (r > 0.006 ? 0.375 : 0.29)) * 4)) : new THREE.CylinderGeometry(r2, r, d.length(), this.livello === 2 ? Math.max(5, lati >> 1) : lati), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), e = new THREE.Euler().setFromQuaternion(q), m = a.add(b).multiplyScalar(0.5)
    return this.metti(g, cosa, colore, m.x, m.y, m.z, e.x, e.y, e.z)
  }
  /** Tondino piegato lungo i punti. */
  filo(punti, r, cosa, colore, { lati = 6, passi = 18, chiuso = false, teso = 0.5 } = {}) { const k = [1, 0.7, 0.45][this.livello]; return this.metti(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punti.map((p) => new THREE.Vector3(...p)), chiuso, 'catmullrom', teso), Math.max(4, Math.round(passi * k * (this.fino ? 1.3 : 1))), r, this.livello === 2 ? 4 : this.fino && r > 0.001 ? lati + 3 : lati, chiuso), cosa, colore) }
  /** Vite a testa svasata con l'impronta. */
  vite(x, y, z, r = 0.0042, colore = 0xb9bfc6) { if (this.livello === 2) return this; this.metti(this.fino ? tornito(r, r * 0.9, 0.0016, 14, true) : new THREE.CylinderGeometry(r * 0.86, r, 0.0016, 10), COSA.metallo, colore, x, y + 0.0008, z); this.metti(new THREE.CylinderGeometry(r * 0.44, r * 0.44, 0.0003, 6), COSA.gomma, 0x0b0c0e, x, y + 0.00175, z); return this }
  /** Fascia che passa per i punti: larga (lungo z, o come dice t) e spessa; `cuciture`: il bordo ha il filo a vista. */
  fascia(punti, larga, spessa, cosa, colore, passi = 26) {
    passi = Math.round(passi * [1, 0.7, 0.45][this.livello]); const c = new THREE.CatmullRomCurve3(punti.map((p) => new THREE.Vector3(...p))), L = c.getLength(), P = [], N = [], U = [], Q = [], I = [], prof = [[-1, -0.55], [-0.94, 0.6], [-0.6, 1], [0, 1.12], [0.6, 1], [0.94, 0.6], [1, -0.55], [0.7, -1], [-0.7, -1]], k = prof.length + 1
    for (let i = 0; i <= passi; i++) {
      const t = i / passi, p = c.getPointAt(t), tg = c.getTangentAt(t), l = new THREE.Vector3(0, 0, 1).addScaledVector(tg, -tg.z).normalize(), f = new THREE.Vector3().crossVectors(l, tg).normalize(), w = (typeof larga === 'function' ? larga(t) : larga) / 2, s = (typeof spessa === 'function' ? spessa(t) : spessa) / 2
      for (let j = 0; j < k; j++) { const [a, b] = prof[j % prof.length]; P.push(p.x + l.x * a * w + f.x * b * s, p.y + l.y * a * w + f.y * b * s, p.z + l.z * a * w + f.z * b * s); N.push(0, 0, 0); U.push(t * L, a * w); Q.push(b > 0 ? a : 0) }
    }
    for (let i = 0; i < passi; i++) for (let j = 0; j < k - 1; j++) { const a = i * k + j, b = a + 1, d = a + k, e = d + 1; I.push(a, b, d, b, e, d) }
    normali(P, N, I); for (let i = 0; i <= passi; i++) for (let q = 0; q < 3; q++) { const a = i * k * 3 + q, b = a + (k - 1) * 3, v = N[a] + N[b]; N[a] = N[b] = v }
    for (const [i, v] of [[0, 1], [passi, -1]]) { const da = P.length / 3; for (let j = 0; j < k - 1; j++) { const a = (i * k + j) * 3; P.push(P[a], P[a + 1], P[a + 2]); N.push(N[a], N[a + 1], N[a + 2]); U.push(0, 0); Q.push(0) } for (let j = 1; j < k - 2; j++) I.push(...(v < 0 ? [da, da + j, da + j + 1] : [da, da + j + 1, da + j])) }
    return this.aggiungi(P, N, I, cosa, colore, U, Q)
  }
  /** La maglia finita; `forme`: quante forme deve avere (per unirla a una lamina); `mossa`: quale è quella dei pezzi che si muovono. */
  geometria(forme = 0, mossa = 2) {
    const g = new THREE.BufferGeometry(); for (const [n, a, k] of [['position', this.P, 3], ['normal', this.N, 3], ['uv', this.U, 2], ['color', this.C, 3], ['strato', this.T, 2]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, k))
    if (this.ossa) { const n = this.W.length, J = new Uint16Array(n * 4), w = new Float32Array(n * 4); for (let i = 0; i < n; i++) { J[i * 4 + 1] = 1; w[i * 4] = 1 - this.W[i]; w[i * 4 + 1] = this.W[i] } g.setAttribute('skinIndex', new THREE.BufferAttribute(J, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4)) } // due ossa: piede e gamba
    g.setIndex(this.I); if (forme) { g.morphTargetsRelative = true; g.morphAttributes.position = Array.from({ length: forme }, (_, i) => new THREE.Float32BufferAttribute(i === mossa ? this.F : new Float32Array(this.P.length), 3)) }
    return g
  }
}
/** I pezzi montati fuori dagli attacchi si piegano con la lamina: le stesse due forme, punta e coda. */
export function piegaCon(g, F) { const P = g.attributes.position, M = g.morphAttributes.position; for (let i = 0; i < P.count; i++) { const z = P.getZ(i); if (Math.abs(z) > RIGIDO) M[z < 0 ? 0 : 1].setY(i, FLETTE * flette(F, z)) } return g }
/** Unisce lamina e pezzi in una maglia sola, con le stesse forme. */
export function unite(pezzi) {
  const g = new THREE.BufferGeometry(), nomi = Object.keys(pezzi[0].attributes), somma = pezzi.reduce((s, p) => s + p.attributes.position.count, 0), forme = Math.max(...pezzi.map((p) => p.morphAttributes.position?.length ?? 0)), I = []
  for (const n of nomi) { const k = pezzi[0].attributes[n].itemSize, a = new Float32Array(somma * k); let o = 0; for (const p of pezzi) { a.set(p.attributes[n].array, o); o += p.attributes[n].array.length } g.setAttribute(n, new THREE.BufferAttribute(a, k)) }
  let da = 0; for (const p of pezzi) { for (const i of p.index.array) I.push(i + da); da += p.attributes.position.count }
  g.setIndex(I)
  if (forme) { g.morphTargetsRelative = true; g.morphAttributes.position = Array.from({ length: forme }, (_, f) => { const a = new Float32Array(somma * 3); let o = 0; for (const p of pezzi) { const q = p.morphAttributes.position?.[f]; if (q) a.set(q.array, o); o += p.attributes.position.count * 3 } return new THREE.BufferAttribute(a, 3) }) }
  g.computeBoundingSphere(); return g
}
