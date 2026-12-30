// Le forme dei visi della gente comune: ogni persona è una mescolanza continua di teste vere (strumenti/volti-nuovi/forme.py) più i suoi tratti: naso, mandibola, zigomi, occhi, labbra, orecchie, peso, età, e un filo di asimmetria.
// Qui ci sono la ricetta (che cosa mescola ciascuno, sempre la stessa per la stessa persona) e il campo: lo spostamento della pelle per angolo e altezza, che piega le teste di media distanza con capelli, barbe e cappelli.
// La testa da vicino (visi-vicini.js) somma le stesse forme punto per punto, quindi avvicinandosi la faccia non cambia. Niente three.js: lo usa anche l'operaio che cuce.
import { DI, gruppoDi, PACCHETTI } from './visi-di.js'
let C = null, promessa = null
/** cartella: public/gente/ . Senza questi file i visi restano quelli di visi.js. */
export function caricaCampo(cartella) {
  return promessa ??= Promise.all([fetch(cartella + 'teste/campo.json').then((r) => { if (!r.ok) throw new Error('campo: ' + r.status); return r.json() }), fetch(cartella + 'teste/campo.bin').then((r) => r.arrayBuffer())]).then(async ([J, b]) => {
    const leggi = (L, b) => L.map((q) => ({ a: new Int8Array(b, q.o, q.n), k: q.s / 127 })), N = { ...J.campo, nomi: [...J.nomi], forme: J.forme, teste: Object.fromEntries(Object.entries(J.campo.teste).map(([t, L]) => [t, leggi(L, b)])) }
    for (const n of N.forme) vere.add(n)
    for (const n of PACCHETTI) { const [P, q] = await Promise.all([fetch(cartella + `teste/campo-${n}.json`).then((r) => r.json()), fetch(cartella + `teste/campo-${n}.bin`).then((r) => r.arrayBuffer())]); N.nomi.push(...P.nomi); for (const q of testeDi(P)) vere.add(q); for (const t in N.teste) N.teste[t].push(...leggi(P.campo.teste[t], q)) } // le forme in più dei gruppi: visi-di.js
    PARI = await caricaPari(cartella); C = N; return C
  }).catch((e) => { console.warn('[visi]', e); promessa = null; return null })
}
export const campoPronto = () => !!C

/** Le basi, nell'ordine del file. Se il file ne ha altre in più, chi non le nomina non le usa. */
export const DONNE = ['chiara', 'nora', 'marta', 'amina', 'giulia', 'irene', 'elena', 'sari'], UOMINI = ['piero', 'luca', 'omar', 'hannes', 'marco', 'kenji', 'toni', 'rafael']
/** Da dove viene: la pelle, i capelli e gli occhi vanno d'accordo coi lineamenti. */
const ORIGINE = { marta: 'asia', amina: 'africa', omar: 'africa', sari: 'latina', kenji: 'asia', rafael: 'latina' }
export const TINTE = {
  ...Object.assign({}, ...Object.values(DI).map((m) => m.tinte)), // quelle dei gruppi: visi-di.js
  asia: { pelle: [0xcc9d80, 0xc29274, 0xb58468], capelli: [0x15100c, 0x1c1410, 0x2a1a10], iride: [0x3a2616, 0x2c1c12] },
  latina: { pelle: [0xc29077, 0xb0806a, 0x9c6e54], capelli: [0x15100c, 0x2a1a10, 0x3d2616], iride: [0x3a2616, 0x5b3d22] },
  africa: { pelle: [0x8e6450, 0x74503d, 0x63402e, 0x523425], capelli: [0x15100c, 0x1a120d], iride: [0x3a2616, 0x2a1a10] },
}
const TRATTI = { naso_largo: .8, naso_fuori: .9, naso_su: .8, mandibola: .7, zigomi: .8, mento_giu: .8, mento_fuori: .7, occhi_larghi: .55, occhi_alti: .6, mandorla: .5, labbra: .8, bocca: .7, fronte: .5, gobba: .8, orecchie: .7 }
const STORTI = { naso_fuori: 0, mandibola: .30, zigomi: .35, occhi_alti: .40, mandorla: .30, bocca: .30, orecchie: .5, mento_giu: 0 }
/** La ricetta di una persona: { f: { nome: quanto }, s: { nome: quanto di più a sinistra e di meno a destra }, origine }. r: un dado suo. */
export function ricetta(r, chi) { const R = { ...comune(r, chi), di: gruppoDi(chi) }; DI[R.di].ricetta?.(r, chi, R); return R }
function comune(r, { donna, vecchio, robusto = 0, bambino = false }) {
  const L = donna ? DONNE : UOMINI, g = () => (r() + r() + r() - 1.5) * 1.35, dado = r(), f = {}, s = {} // g: a campana, quasi sempre fra -1.5 e 1.5
  const nostre = L.filter((n) => !ORIGINE[n]), altre = L.filter((n) => ORIGINE[n]), prima = dado < .84 || !altre.length ? nostre[r() * nostre.length | 0] : altre[r() * altre.length | 0], resto = (ORIGINE[prima] ? altre.concat(nostre) : nostre).filter((n) => n !== prima), seconda = resto[r() * resto.length | 0], k = seconda && ORIGINE[seconda] === ORIGINE[prima] ? r.fra(-.25, .5) : r.fra(-.1, .2)
  f[prima] = 1 - k; if (seconda) f[seconda] = k; const terza = L[r() * L.length | 0]; f[terza] = (f[terza] ?? 0) + r.fra(-.12, .12)
  if (bambino) { // i lineamenti dei grandi a metà, e sopra le proporzioni da bambino
    for (const n in f) f[n] *= .45; f.bambino = r.fra(1.3, 1.55); for (const n of ['naso_largo', 'naso_su', 'zigomi', 'occhi_larghi', 'mandorla', 'labbra', 'bocca', 'orecchie']) f[n] = g() * .5 * TRATTI[n]; f.peso = r.fra(-.1, .4); for (const n of ['zigomi', 'occhi_alti', 'bocca']) s[n] = g() * .15
    return { f, s, origine: ORIGINE[prima] ?? null } }
  for (const n in TRATTI) f[n] = g() * TRATTI[n]
  if (donna) { f.mandibola -= .35; f.naso_fuori -= .2; f.gobba = Math.min(f.gobba, .5); f.occhi_alti += .25; f.orecchie = Math.min(f.orecchie, .4) }
  f.peso = Math.max(-.7, Math.min(1.25, robusto * 1.1 + g() * .3)); f.eta = vecchio ? r.fra(.75, 1.15) : Math.max(0, g() * .12)
  if (vecchio) { f.labbra -= .7; f.orecchie += .5; f.naso_su += .5; f.occhi_alti -= .5 }
  for (const n in STORTI) if (STORTI[n]) s[n] = g() * STORTI[n]
  return { f, s, origine: ORIGINE[prima] ?? null }
}
// ───────── Mischiare teste vere: ogni zona del viso viene da una testa sola, coi bordi fusi. Così i lineamenti restano veri: sommare tante teste dà un viso medio, di cera.
export const ZONE = ['occhi', 'naso', 'bocca', 'orecchie', 'mento', 'resto']
const S = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
/** Quanto un punto a riposo appartiene a ogni zona (somma 1). ang: giro dal davanti in radianti (0 il naso, π la nuca); y in metri. Le palpebre stanno tutte dentro «occhi», le labbra tutte dentro «bocca». */
export function zona(ang, y, o = new Float32Array(6)) {
  let resta = 1; const metti = (i, k) => { o[i] = k * resta; resta -= o[i] }
  metti(0, S(1.660, 1.669, y) * S(1.712, 1.697, y) * S(.045, .140, ang) * S(.90, .64, ang))
  metti(1, S(1.623, 1.639, y) * S(1.708, 1.690, y) * S(.36, .22, ang)); metti(2, S(1.590, 1.601, y) * S(1.645, 1.630, y) * S(.66, .38, ang))
  metti(3, S(1.02, 1.42, ang) * S(2.5, 2.2, ang) * S(1.608, 1.626, y) * S(1.722, 1.704, y)); metti(4, S(1.520, 1.555, y) * S(1.640, 1.606, y) * S(1.95, 1.55, ang)); o[5] = resta; return o
}
/** Le teste vere della biblioteca: solo queste si scambiano a zone; tratti ed età valgono su tutto il viso. */
export const vere = new Set(), NON_TESTE = new Set(['palpebre', 'borse', 'solchi', 'guance_giu', 'scavato', 'collo_eta', 'bocca_eta', 'allegro', 'chiusa', 'piccolo', 'ragazzo'])
/** Le teste di un pacchetto: la voce «forme» del file, o tutto quello che non è un segno dell'età. */
export const testeDi = (J) => J.forme ?? J.nomi.filter((n) => !NON_TESTE.has(n))
/** Mischia: una zona sì e una no arriva da un'altra testa della lista (stessa origine, età vicine: le sceglie chi chiama). quanto: con che probabilità una zona cambia testa. */
export function mischia(r, prima, altre, quanto = .72) { const z = {}; if (altre.length) for (const n of ZONE) if (n !== 'resto' && r() < quanto) z[n] = altre[r() * altre.length | 0]; return z }
/** Per ogni forma: null se vale uguale dappertutto, altrimenti i sei pesi di zona. */
export function pesiZone(R, nomi = C?.nomi) {
  const z = R.zone ?? {}, H = nomi.map((n) => vere.has(n) && (R.f[n] || Object.values(z).includes(n))); if (!Object.keys(z).length) return null
  return nomi.map((n, j) => H[j] ? ZONE.map((q) => z[q] ? (z[q] === n ? 1 : 0) : R.f[n] ?? 0) : null)
}
const TIENE = [.8, .9, .9, 1, .85, 0]
/** Dove una zona tocca le altre, di quanto si sposta in media con ogni forma: medie[j][zona * 3 + asse]. n punti; leggi(i, o) scrive i sei pesi del punto; L: gli spostamenti { a, k }; segno(i): 1 a sinistra, -1 a destra. */
export function medieBordo(L, n, leggi, segno = () => 1) {
  const o = new Float32Array(6), M = L.map(() => new Float32Array(18)), T = new Float32Array(6)
  for (let i = 0; i < n; i++) { leggi(i, o); for (let e = 0; e < 5; e++) { const q = o[e] * (1 - o[e]); if (q < .02) continue; T[e] += q; const g = segno(i) * (e === 0 || e === 3 ? 1 : 0); L.forEach(({ a, k }, j) => { M[j][e * 3] += a[i * 3] * k * q * g; M[j][e * 3 + 1] += a[i * 3 + 1] * k * q; M[j][e * 3 + 2] += a[i * 3 + 2] * k * q }) } }
  for (const m of M) for (let e = 0; e < 18; e++) m[e] /= T[e / 3 | 0] || 1; return M
}
/** Lo spostamento intero di ogni zona che la fa combaciare con la testa sotto: senza, fra una zona e l'altra resta un gradino. */
export function combacia(pz, medie) { const T = new Float32Array(18); pz.forEach((q, j) => { if (q) for (let e = 0; e < 5; e++) { const d = (q[5] - q[e]) * TIENE[e]; if (d) for (let x = 0; x < 3; x++) T[e * 3 + x] += d * medie[j][e * 3 + x] } }); return T }
const pesi = (o, nomi) => nomi.map((n) => o[n] ?? 0)
/** I pesi nell'ordine del file: [uguali dai due lati, differenza fra i lati]. */
export const pesiDi = (R, nomi = C?.nomi) => [pesi(R.f, nomi), pesi(R.s, nomi)]

// ───────── Il viso cucito uguale alla testa vera: ogni suo punto è legato a un punto della testa da vicino (strumenti/volti-nuovi/pari.mjs) e ne somma le stesse forme. Il campo qui sotto, più grosso, resta per capelli, barbe, cappelli e per chi si vede da lontano.
let PARI = null; const fatti = new WeakMap()
async function caricaPari(cartella) {
  const D = cartella + 'teste/pari', [J, b] = await Promise.all([fetch(D + '.json').then((r) => r.ok ? r.json() : null), fetch(D + '.bin').then((r) => r.ok ? r.arrayBuffer() : null)]).catch(() => [null, null]); if (!J || !b) return null
  const T = {}; for (const [n, q] of Object.entries(J.teste)) { const chi = new Int16Array(b, q.chi.o, q.chi.n), dove = new Map(); for (let i = 0; i < q.n; i++) dove.set(chiPunto(chi[i * 3], chi[i * 3 + 1], chi[i * 3 + 2]), i); T[n] = { n: q.n, dove, w: new Uint8Array(b, q.w.o, q.n), Z: new Uint8Array(b, q.Z.o, q.n * 6), base: new Int16Array(b, q.base.o, q.n * 3), forme: q.forme.map((f) => ({ a: new Int8Array(b, f.o, f.n), k: f.s / 127 })) } }
  return { nomi: J.nomi, medie: J.medie, T }
}
const chiPunto = (x, y, z) => ((x + 32768) * 65536 + y + 32768) * 65536 + z + 32768
/** I punti del viso di una persona: { punto(x, y, z) → indice o undefined, P: posizioni a riposo (y da 0), w: quanto valgono, 0..255 }. x, y, z: gli interi di persone.bin. */
export function visoPari(R, testa) {
  const Q = PARI?.T[testa]; if (!Q || !R || !C) return null; const gia = fatti.get(R); if (gia?.testa === testa) return gia
  const { n, Z, base, forme, dove } = Q, [w, z] = pesiDi(R, PARI.nomi), pz = pesiZone(R, PARI.nomi), P = new Float32Array(n * 3), L = new Float32Array(n), k0 = .35 / 32767; for (let i = 0; i < n * 3; i++) P[i] = base[i] * k0; for (let i = 0; i < n; i++) L[i] = Math.max(-1, Math.min(1, P[i * 3] / .012))
  if (pz) { const T = combacia(pz, PARI.medie); for (let i = 0; i < n; i++) for (let e = 0; e < 5; e++) { const o = Z[i * 6 + e] / 255; if (o) { P[i * 3] += o * T[e * 3] * L[i]; P[i * 3 + 1] += o * T[e * 3 + 1]; P[i * 3 + 2] += o * T[e * 3 + 2] } } }
  for (let j = 0; j < w.length; j++) { const { a, k } = forme[j], q = pz?.[j], d = z[j] * k; if (!q && !w[j] && !d) continue
    for (let i = 0; i < n; i++) { let m = d * L[i]; if (q) { const e = i * 6; m += (Z[e] * q[0] + Z[e + 1] * q[1] + Z[e + 2] * q[2] + Z[e + 3] * q[3] + Z[e + 4] * q[4] + Z[e + 5] * q[5]) / 255 * k } else m += w[j] * k; if (m) { P[i * 3] += a[i * 3] * m; P[i * 3 + 1] += a[i * 3 + 1] * m; P[i * 3 + 2] += a[i * 3 + 2] * m } } }
  for (let i = 0; i < n; i++) P[i * 3 + 1] += 1.6
  const o = { testa, P, w: Q.w, punto: (x, y, z) => dove.get(chiPunto(x, y, z)) }; fatti.set(R, o); return o
}

const pronti = new WeakMap()
/** Le due griglie di una persona (base più forme, e la differenza fra i lati): si sommano una volta sola, poi ogni punto è una lettura. */
function griglie(R, testa) { const gia = pronti.get(R); if (gia?.testa === testa) return gia; const n = C.teste[testa][0].a.length, o = somma(R, testa, null, new Float32Array(n), new Float32Array(n)); pronti.set(R, o); return o }
/** Le somme, su tutta la griglia o solo nelle caselle dette (a tre a tre): il conto di ogni casella è lo stesso. */
function somma(R, testa, solo, A, S) {
  const L = C.teste[testa], m0 = L[0].a.length / 3, n = solo ? solo.length : m0, [w, z] = pesiDi(R), pz = pesiZone(R), quale = (i) => solo ? solo[i] : i
  { const { a, k } = L[0]; for (let i = 0; i < n; i++) { const c = quale(i) * 3; for (let x = 0; x < 3; x++) { A[c + x] = a[c + x] * k; S[c + x] = 0 } } }
  if (pz) { const o = new Float32Array(6), qui = (c, o) => zona(Math.pow(c % C.NA / (C.NA - 1), 1 / C.esp) * Math.PI, C.y0 + (C.y1 - C.y0) * (c / C.NA | 0) / (C.NY - 1), o), T = combacia(pz, (C.medie ??= {})[testa] ??= medieBordo(L.slice(1), m0, qui))
    for (let j = 0; j < n; j++) { const c = quale(j); qui(c, o); for (let e = 0; e < 5; e++) if (o[e]) for (let x = 0; x < 3; x++) A[c * 3 + x] += o[e] * T[e * 3 + x] }
    pz.forEach((q, j) => { if (!q) return; w[j] = 0; const { a, k } = L[j + 1]; for (let h = 0; h < n; h++) { const c = quale(h), i = c * 3; qui(c, o); let m = 0; for (let e = 0; e < 6; e++) m += o[e] * q[e]; m *= k; A[i] += a[i] * m; A[i + 1] += a[i + 1] * m; A[i + 2] += a[i + 2] * m } }) }
  const piu = (F) => (x, j) => { if (!x) return; const { a, k } = L[j + 1], q = x * k; for (let h = 0; h < n; h++) { const i = quale(h) * 3; F[i] += a[i] * q; F[i + 1] += a[i + 1] * q; F[i + 2] += a[i + 2] * q } }
  w.forEach(piu(A)); z.forEach(piu(S)); return { testa, A, S }
}
/** Sposta p (metri, a riposo, x già positiva). lato: 1 sinistra, -1 destra. Torna falso se il campo non c'è. */
export function sposta(p, R, testa, lato = 1, G = null) {
  if (!C) return false; const { NA, NY, y0, y1, zc, esp } = C, v = (p[1] - y0) / (y1 - y0) * (NY - 1); if (v <= 0 || v >= NY - 1) return true
  const { A, S } = G ?? griglie(R, testa), x = p[0], z = p[2], u = Math.pow(Math.atan2(x, z - zc) / Math.PI, esp) * (NA - 1), i = Math.min(NA - 2, u | 0), j = v | 0, a = u - i, b = v - j, o = (j * NA + i) * 3, q = o + NA * 3, k00 = (1 - a) * (1 - b), k10 = a * (1 - b), k01 = (1 - a) * b, k11 = a * b, d = lato * Math.min(1, x / .012)
  // lontano dalla pelle (cappelli larghi, capelli lunghi, busto) lo spostamento si spegne
  const l = Math.hypot(x, z - zc), t = Math.min(1, Math.max(0, (.17 - l) / .05)) * Math.min(1, v / 4)
  if (t <= 0) return true
  for (let e = 0; e < 3; e++) p[e] += t * (k00 * (A[o + e] + d * S[o + e]) + k10 * (A[o + 3 + e] + d * S[o + 3 + e]) + k01 * (A[q + e] + d * S[q + e]) + k11 * (A[q + 3 + e] + d * S[q + 3 + e]))
  if (p[0] < 0) p[0] = 0; return true
}

// ───────── Il controllo delle proporzioni: una testa mischiata deve restare dentro le misure delle teste vere del suo gruppo, con un margine; se esce, i tratti si calmano, e se non basta la zona torna quella della testa sotto.
const PUNTI = { punta: [0, 1.6513, .1497], radice: [0, 1.6864, .1254], mento: [0, 1.5758, .1323], bocca: [0, 1.6156, .1323], ala: [.0165, 1.6527, .1268], mascella: [.0516, 1.6021, .0955], zigomo: [.0608, 1.6575, .0995], occhio: [.0302, 1.6930, .1160] }
const MISURE = { fuori: [(q) => q.punta[2] - q.radice[2], ['occhi', 'naso'], ['naso_fuori', 'gobba']], lungo: [(q) => q.radice[1] - q.punta[1], ['naso', 'occhi'], ['naso_su', 'naso_fuori']], largo: [(q) => q.ala[0], ['naso'], ['naso_largo']], sotto: [(q) => q.punta[1] - q.bocca[1], ['bocca', 'naso'], ['naso_su', 'labbra']], mento: [(q) => q.bocca[1] - q.mento[1], ['mento', 'bocca'], ['mento_giu', 'labbra']], avanti: [(q) => q.mento[2] - q.radice[2], ['mento'], ['mento_fuori']], mascella: [(q) => q.mascella[0], ['mento'], ['mandibola', 'peso']], zigomo: [(q) => q.zigomo[0], ['resto'], ['zigomi', 'peso']], occhio: [(q) => q.occhio[0], ['occhi'], ['occhi_larghi']] }
/** Le caselle attorno agli otto punti: a misura() bastano quelle, e una persona nuova la chiama una ventina di volte. Con la griglia intera erano due decimi di secondo. */
let banco = null
const caselle = () => { if (banco?.C === C) return banco; const { NA, NY, y0, y1, zc, esp } = C, S = new Set(); for (const n in PUNTI) { const [x, y, z] = PUNTI[n], j = (y - y0) / (y1 - y0) * (NY - 1) | 0, i = Math.min(NA - 2, Math.pow(Math.atan2(x, z - zc) / Math.PI, esp) * (NA - 1) | 0), c = j * NA + i; for (const k of [c, c + 1, c + NA, c + NA + 1]) S.add(k) } const n = C.teste.tu[0].a.length; return (banco = { C, solo: [...S], A: new Float32Array(n), S: new Float32Array(n) }) }
const misura = (R) => { const B = caselle(), G = somma(R, 'tu', B.solo, B.A, B.S), q = {}; for (const n in PUNTI) { const p = q[n] = [...PUNTI[n]]; sposta(p, R, 'tu', 1, G) } pronti.delete(R); return Object.values(MISURE).map(([f]) => f(q)) }, limiti = new Map()
const traLimiti = (lista, largo) => { const k = lista.join() + largo; if (!limiti.has(k)) { const X = lista.map((n) => misura({ f: { [n]: 1 }, s: {} })); limiti.set(k, X[0].map((_, i) => { const a = X.map((q) => q[i]), m = Math.min(...a), x = Math.max(...a); return [m - (x - m) * largo, x + (x - m) * largo] })) } return limiti.get(k) }
/** Porta certe misure dove si vuole fra la più piccola (0) e la più grande (1) delle teste vere: { largo: .2, lungo: .9 }. Per ognuna muove il suo primo tratto. Senza, i nasi si somigliano: la somma di più teste torna sempre verso il mezzo. */
export function mira(R, lista, dove, tetto = 2.4) {
  if (!C) return; const G = traLimiti(lista, 0), nomi = Object.keys(MISURE)
  for (let giro = 0; giro < 3; giro++) for (const n in dove) { const i = nomi.indexOf(n), t = MISURE[n][2][0], a = R.f[t] ?? 0, m = misura(R)[i]; R.f[t] = a + .5; const passo = (misura(R)[i] - m) * 2; R.f[t] = Math.abs(passo) < 1e-5 ? a : Math.max(-tetto, Math.min(tetto, a + (G[i][0] + (G[i][1] - G[i][0]) * dove[n] - m) / passo)) }
}
/** Per le prove: le misure di una ricetta, in millimetri. */
export const misureDi = (R) => Object.fromEntries(Object.keys(MISURE).map((n, i) => [n, misura(R)[i] * 1000]))
/** R: la ricetta già scritta; lista: tutte le teste vere del gruppo (servono a sapere fin dove arriva la gente vera). Torna quante volte ha dovuto ritoccare. */
export function aggiusta(R, lista, largo = .15) {
  if (!C) return 0; const G = traLimiti(lista, largo)
  for (let giro = 0; giro < 8; giro++) { const m = misura(R); let bene = true; Object.values(MISURE).forEach(([, zone, tratti], i) => { if (m[i] >= G[i][0] && m[i] <= G[i][1]) return; bene = false; for (const t of tratti) if (R.f[t]) R.f[t] *= .55; if (giro > 1 && R.zone) for (const z of zone) delete R.zone[z] }); if (bene) return giro }
  return 8
}
