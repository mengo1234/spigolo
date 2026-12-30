// I visi di bambini e ragazzi. Che cosa può esportare: visi-di.js. Lo cura l'agente bambini.
// Un bambino non è un adulto rimpicciolito: l'età decide statura, testa rispetto al corpo e proporzioni del viso («piccolo» a cinque anni, «ragazzo» a dodici: strumenti/volti-nuovi/bambini.py), e sopra ognuno ha la sua faccia (b_…).
// La pelle è una foto sola per tutti (b001, dalla f001 senza trucco, ombre, pori e labbra rosse: strumenti/volti-nuovi/pelle_bimbi.py). Qui niente luce: la dà la scena.
export const pacchetto = 'bimbi', foto = [{ nome: 'b001', media: [.584, .293, .176] }]
const lim = (x, a, b) => Math.min(b, Math.max(a, x)), caso = (n, k) => { const x = Math.sin(n * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x) }
/** Una riga di numeri per età, e in mezzo si va diritti. */
const lungo = (T, a) => { let i = 0; while (i < T.length - 2 && a > T[i + 1][0]) i++; const [x, y] = T[i], [u, v] = T[i + 1]; return y + (v - y) * lim((a - x) / (u - x), 0, 1) }
/** Quanti anni ha: quattro gruppi, dai quattro ai quindici. da, a: chi scia in classe non ha quindici anni. */
export function anniDi(seme, tipo = 0, [da, a] = [4, 15.9]) { const x = caso(seme * 3 + tipo, 1), y = caso(seme * 3 + tipo, 2), [m, n] = x < .26 ? [4, 6.9] : x < .60 ? [7, 9.9] : x < .84 ? [10, 12.9] : [13, 15.9], t = m + (n - m) * y; return t < da || t > a ? da + (a - da) * caso(seme * 3 + tipo, 3) : t }
/** Chi scia in pista: sci e mosse sono fatti per quella statura. Vale per il corpo (corpi-pista.js) e per la sagoma lontana (misure-sagome.js). */
export const ANNI_PISTA = [5, 9.6]
/** Il corpo: statura, quanto è da bambino (testa grande, spalle strette: 1 fino agli otto anni) e di quanto cambia da uno all'altro. Mai forme da adulto. */
export const corpoDi = (anni, k = .5) => ({ scala: lungo([[4, .62], [5, .645], [6, .67], [8, .735], [10, .795], [12, .86], [14, .915], [16, .94]], anni) * (.975 + .05 * k), bambino: lungo([[8, 1], [10, .80], [12, .58], [14, .46], [16, .45]], anni) })

/** Le facce, e da dove viene chi le porta: pelle, capelli e occhi vanno d'accordo coi lineamenti. */
const FACCE = { b_tondo: 'bionda', b_lungo: 'castana', b_furbo: 'rossa', b_asia: 'asia', b_asia2: 'asia', b_africa: 'africa', b_africa2: 'africa', b_latino: 'latina', b_minuta: 'bionda', b_quadro: 'castana', b_medit: 'mora', b_lentiggini: 'rossa', b_sveglia: 'mora', b_sereno: 'castana' }
const PESO = { asia: .75, africa: .75, latina: 1.1, bionda: 1, castana: 1.15, rossa: .42, mora: 1.1 }, NOMI = Object.keys(FACCE), SOMMA = NOMI.reduce((s, n) => s + PESO[FACCE[n]], 0)
const pesca = (x, no) => { x *= SOMMA; for (const n of NOMI) if ((x -= PESO[FACCE[n]]) < 0) return n === no ? NOMI[(NOMI.indexOf(n) + 5) % NOMI.length] : n; return NOMI[0] }
export const tinte = {
  bionda: { pelle: [0xcfa189, 0xd2a890, 0xc79a80], capelli: [0xa67c48, 0xb8935a, 0x8a6538, 0xc2a26c], iride: [0x5a7f9a, 0x6f8c8e, 0x4b6b52, 0x5a7f9a, 0x7a5a34] },
  castana: { pelle: [0xc99b81, 0xc0906f, 0xcfa38a], capelli: [0x573820, 0x6a4527, 0x3d2616, 0x7a5430], iride: [0x5b3d22, 0x4b6b52, 0x7a5a34, 0x5a7f9a, 0x5b3d22] },
  rossa: { pelle: [0xd4a992, 0xd0a28a], capelli: [0x8a4218, 0x9a5526, 0x7a3a1a], iride: [0x4b6b52, 0x5a7f9a, 0x7a5a34, 0x6f8c8e] },
  mora: { pelle: [0xb98a6c, 0xc29576, 0xab7a5c], capelli: [0x2a1a10, 0x1c120c, 0x3d2616], iride: [0x3a2616, 0x5b3d22, 0x7a5a34, 0x3a2616] },
}
/** Come si sente, da fermo: angoli della bocca, labbra (meno: chiuse), palpebre, stupore. */
const UMORI = {
  contento: { sorriso: .44, stretta: -.10, chiudi: .01, stupore: .04 },
  curioso: { sorriso: .24, stretta: -.04, chiudi: -.05, stupore: .24 },
  infreddolito: { sorriso: .20, stretta: .30, chiudi: .09, stupore: 0 },
  concentrato: { sorriso: .16, stretta: -.26, chiudi: .04, stupore: 0 },
}, MOSSI = Object.keys(UMORI)
export function ricetta(r, chi, R) {
  const anni = chi.anni ?? 8, g = () => (r() + r() + r() - 1.5) * 1.1, f = R.f = {}, s = R.s = {}, prima = pesca(r()), seconda = pesca(r(), prima), k = r.fra(.05, .38), P = lungo([[4, 1.12], [5, 1], [8, .62], [10, .28], [12, 0]], anni), Q = lungo([[5, 0], [8, .45], [10, .78], [12, 1], [14, .72], [16, .5]], anni)
  f.piccolo = P * r.fra(.93, 1.07); f.ragazzo = Q; f[prima] = r.fra(1.12, 1.42) - k * .5; f[seconda] = (f[seconda] ?? 0) + k
  for (const [n, q] of [['naso_largo', .30], ['naso_su', .35], ['naso_fuori', .22], ['zigomi', .3], ['mandibola', .3], ['occhi_larghi', .2], ['occhi_alti', .22], ['mandorla', .25], ['labbra', .25], ['bocca', .3], ['mento_giu', .35], ['orecchie', .55]]) f[n] = g() * q * 1.7
  f.orecchie = lim(f.orecchie, -.7, .7) + .15; f.peso = lim(r.fra(-.25, .45) + .12 * P, -.3, .6); for (const n of ['zigomi', 'occhi_alti', 'bocca', 'orecchie']) s[n] = g() * .16
  R.origine = FACCE[prima]; R.ciglia = .55; R.anni = anni; R.umore = MOSSI[r() * MOSSI.length | 0]; const si = r(), quante = r(); R.lentiggini = R.origine === 'rossa' ? .65 + .35 * quante : R.origine === 'bionda' && si < .4 || R.origine === 'castana' && si < .25 ? .35 + .4 * quante : 0
}
const G = (x, a, l) => Math.exp(-((x - a) ** 2) / (l * l))
/** Quanto è piccolo: 1 fino a sei anni, 0 da dieci in su. */
export const piccino = (anni = 8) => lungo([[4, 1], [6, 1], [8, .5], [10, 0]], anni)
/** Un bimbo di sei anni non ha il viso di uno di quattordici in piccolo: occhi più grandi, guance piene e basse, naso corto, mento piccolo e tondo. */
export function ritocca(p, R) {
  const k = piccino(R.anni); if (!k || p[1] < 1.53 || p[2] < 0) return; const [x, y, z] = p, av = lim((z - .035) / .035, 0, 1)
  const occhio = k * .15 * av * Math.exp(-1 * (((x - .0335) / .021) ** 2 + ((y - 1.686) / .017) ** 2) ** 2)
  const guancia = k * G(x, .041, .020) * G(y, 1.632, .021) * lim(z / .05, 0, 1), naso = k * av * G(x, 0, .015) * G(y, 1.652, .014), mento = k * lim((1.606 - y) / .030, 0, 1) * lim((y - 1.53) / .03, 0, 1) * av
  p[0] = Math.max(0, x + (x - .0335) * occhio + .0046 * guancia - x * .12 * mento); p[1] = y + (y - 1.686) * occhio * 1.1 + .0060 * mento - .0008 * guancia; p[2] = z + .0030 * guancia - .0048 * naso - .0030 * mento
}
/** Da vicino: la foto da bambino, freddo su guance e naso, labbra del colore loro, niente trucco. */
export function pelle(spec, a, seme) {
  const R = spec.forma.tratti.ricetta, scura = a.pelle[1] < .17; a.foto = ['b001', 'b001']; a.eta = a.trucco = a.rossetto = a.barba = a.baffi = a.sole = a.uomo = 0
  a.freddo = scura ? .15 : .26 + .34 * caso(seme, 1); a.lucido = .22 + .25 * caso(seme, 2); a.labbra = 1; a.lentiggini = scura ? 0 : R.lentiggini ?? 0; a.sopracciglia = .16; a.riposo = { ...UMORI[R.umore ?? 'curioso'] }
}
