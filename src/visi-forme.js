// Le forme dei visi della gente comune: ogni persona è una mescolanza continua di teste vere (strumenti/volti-nuovi/forme.py) più i suoi tratti: naso, mandibola, zigomi, occhi, labbra, orecchie, peso, età, e un filo di asimmetria.
// Qui ci sono la ricetta (che cosa mescola ciascuno, sempre la stessa per la stessa persona) e il campo: lo spostamento della pelle per angolo e altezza, che piega le teste di media distanza con capelli, barbe e cappelli.
// La testa da vicino (visi-vicini.js) somma le stesse forme punto per punto, quindi avvicinandosi la faccia non cambia. Niente three.js: lo usa anche l'operaio che cuce.
import { DI, gruppoDi, PACCHETTI } from './visi-di.js'
let C = null, promessa = null
/** cartella: public/gente/ . Senza questi file i visi restano quelli di visi.js. */
export function caricaCampo(cartella) {
  return promessa ??= Promise.all([fetch(cartella + 'teste/campo.json').then((r) => { if (!r.ok) throw new Error('campo: ' + r.status); return r.json() }), fetch(cartella + 'teste/campo.bin').then((r) => r.arrayBuffer())]).then(async ([J, b]) => {
    const leggi = (L, b) => L.map((q) => ({ a: new Int8Array(b, q.o, q.n), k: q.s / 127 })), N = { ...J.campo, nomi: [...J.nomi], forme: J.forme, teste: Object.fromEntries(Object.entries(J.campo.teste).map(([t, L]) => [t, leggi(L, b)])) }
    for (const n of PACCHETTI) { const [P, q] = await Promise.all([fetch(cartella + `teste/campo-${n}.json`).then((r) => r.json()), fetch(cartella + `teste/campo-${n}.bin`).then((r) => r.arrayBuffer())]); N.nomi.push(...P.nomi); for (const t in N.teste) N.teste[t].push(...leggi(P.campo.teste[t], q)) } // le forme in più dei gruppi: visi-di.js
    C = N; return C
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
const pesi = (o, nomi) => nomi.map((n) => o[n] ?? 0)
/** I pesi nell'ordine del file: [uguali dai due lati, differenza fra i lati]. */
export const pesiDi = (R, nomi = C?.nomi) => [pesi(R.f, nomi), pesi(R.s, nomi)]

const pronti = new WeakMap()
/** Le due griglie di una persona (base più forme, e la differenza fra i lati): si sommano una volta sola, poi ogni punto è una lettura. */
function griglie(R, testa) {
  const gia = pronti.get(R); if (gia?.testa === testa) return gia; const L = C.teste[testa], n = L[0].a.length, [w, z] = pesiDi(R), A = new Float32Array(n), S = new Float32Array(n); { const { a, k } = L[0]; for (let i = 0; i < n; i++) A[i] = a[i] * k }
  w.forEach((x, j) => { if (!x) return; const { a, k } = L[j + 1], q = x * k; for (let i = 0; i < n; i++) A[i] += a[i] * q }); z.forEach((x, j) => { if (!x) return; const { a, k } = L[j + 1], q = x * k; for (let i = 0; i < n; i++) S[i] += a[i] * q })
  const o = { testa, A, S }; pronti.set(R, o); return o
}
/** Sposta p (metri, a riposo, x già positiva). lato: 1 sinistra, -1 destra. Torna falso se il campo non c'è. */
export function sposta(p, R, testa, lato = 1) {
  if (!C) return false; const { NA, NY, y0, y1, zc, esp } = C, v = (p[1] - y0) / (y1 - y0) * (NY - 1); if (v <= 0 || v >= NY - 1) return true
  const { A, S } = griglie(R, testa), x = p[0], z = p[2], u = Math.pow(Math.atan2(x, z - zc) / Math.PI, esp) * (NA - 1), i = Math.min(NA - 2, u | 0), j = v | 0, a = u - i, b = v - j, o = (j * NA + i) * 3, q = o + NA * 3, k00 = (1 - a) * (1 - b), k10 = a * (1 - b), k01 = (1 - a) * b, k11 = a * b, d = lato * Math.min(1, x / .012)
  // lontano dalla pelle (cappelli larghi, capelli lunghi, busto) lo spostamento si spegne
  const l = Math.hypot(x, z - zc), t = Math.min(1, Math.max(0, (.17 - l) / .05)) * Math.min(1, v / 4)
  if (t <= 0) return true
  for (let e = 0; e < 3; e++) p[e] += t * (k00 * (A[o + e] + d * S[o + e]) + k10 * (A[o + 3 + e] + d * S[o + 3 + e]) + k01 * (A[q + e] + d * S[q + e]) + k11 * (A[q + 3 + e] + d * S[q + 3 + e]))
  if (p[0] < 0) p[0] = 0; return true
}
