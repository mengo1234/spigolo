// Chi si rialza si appoggia davvero: prima smette di scivolare, poi mani e piedi restano dove premono e ci si gira a valle un passo per volta.
// Lavora sulle pose di caduta.js, nel riferimento dello sciatore (x a destra, y su, −z avanti). Prova: node prove/misura-cadute.mjs
import { finestra, passoCalza, posto, valle } from './calza-sci.js'
const limita = (x, a, b) => Math.min(b, Math.max(a, x)), morbido = (x) => { const t = limita(x, 0, 1); return t * t * (3 - 2 * t) }
const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], piu = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]
const vetto = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unita = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l) }

/** Da quando si è in piedi la posa normale torna (caduta.js, k): da lì gli sci scorrono di nuovo. */
export const IN_PIEDI_DA = 2.98
const FERMO = 0.35, ADAGIO = 2.5
/** Il momento della caduta oltre il quale non si va finché si scivola: steso finché si va forte, puntellato finché ci si muove. */
export function attesa(chiavi, fine, v) {
  if (v <= FERMO) return Infinity
  const ultimo = chiavi.at(-1).t, prima = chiavi.at(-2)?.t ?? ultimo
  return v > ADAGIO ? Math.max(prima, Math.min(fine ?? 0, ultimo)) : ultimo
}
/** La neve che ferma chi ha finito di rotolare: 0 mentre ruzzola, poi mani, anca e lamine mordono in mezzo secondo. `v` serve perché un corpo che striscia perde circa 6 m/s ogni secondo, forte o piano che vada. */
export function presaNeve(c, v, freno, dt) {
  c.morde = c.t >= (c.attesa ?? Infinity) - 1e-9 || c.assesta ? Math.min(6, (c.morde ?? 0) + dt) : c.morde ?? 0
  return freno + Math.max(0, 6.2 / (5 + v) - freno) * morbido(c.morde / 0.5) + 0.3 * Math.max(0, c.morde - 2)
}

/** Quanto si è già girato chi scivola: gli sci si mettono di traverso correndo sulla neve, non da fermi. */
export function siGira(c, v, da, tempo, dt) { if (c.t > da) c.girato = Math.min(1, (c.girato ?? 0) + dt / tempo * limita(v / 1.6, 0, 1)) }

// ───────── I passi: [da, a] nel tempo della caduta. Mentre un piede va, l'altro regge
// DRITTO: i piedi di chi è in piedi (IN_PIEDI in caduta.js): lì arriva l'ultimo passo di ognuno
const PASSI = [[1.98, 2.22, 0], [2.22, 2.46, 1], [2.46, 2.70, 0], [2.70, 2.94, 1]]
/** Lo sci passa da un verso all'altro girando sulla neve, per la via già presa: in linea retta due versi opposti si annullano e la punta scatta. */
function svolta(S, i, da, a, u) {
  const q = Math.atan2(da[0], da[2]), G = S.gira ??= [0, 0], d = Math.atan2(a[0], a[2]) - q
  G[i] = d + 2 * Math.PI * Math.round((G[i] - d) / (2 * Math.PI))
  if (Math.abs(G[i]) > 4.2) G[i] -= 2 * Math.PI * Math.sign(G[i]) // oltre i 240 gradi conviene l'altra via
  const l = Math.hypot(da[0], da[2]) * (1 - u) + Math.hypot(a[0], a[2]) * u, v = q + G[i] * u
  return [Math.sin(v) * l, da[1] + (a[1] - da[1]) * u, Math.cos(v) * l]
}
/** Tiene piedi, sci e mani dove poggiano. `C` è la posa finale di questo istante, `dt` il tempo vero passato. */
export function piantaAppoggi(c, C, dt, persi = [false, false], ang = 0) {
  const t = c.t, S = c.appoggi ??= { p: [null, null], sc: [null, null], m: [[0, 0], [0, 0]], q: [null, null] }
  const primo = persi[0] || persi[1] ? valle(c) : c.lato > 0 ? 1 : 0 // con gli sci ai piedi parte quello a monte, per calzarli quello a valle
  if (t < PASSI[0][0]) { S.p = [null, null]; S.sc = [null, null] } else if (t < IN_PIEDI_DA + 0.3) for (const i of [0, 1]) {
    let va = C.p[i], sc = C.sc[i]; S.p[i] ??= [va[0], va[2]]; S.sc[i] ??= [...sc]
    const N = PASSI.filter((q) => (q[2] ^ primo) === i), P = N.find((q) => t >= q[0] && t < q[1]), fatti = N.filter((q) => t >= q[1]).length
    if (fatti !== (S['n' + i] ?? 0)) { S['n' + i] = fatti; S.p[i] = S.arriva?.[i] ?? S.p[i]; S.sc[i] = S.punta?.[i] ?? S.sc[i] }
    const ultimo = t >= N[1][0] ? morbido((t - N[1][0]) / (N[1][1] - N[1][0])) : 0
    if (ultimo) { const w = 1 - morbido((t - IN_PIEDI_DA) / 0.3); const D = posto(i, ang), V = [-Math.sin(ang), 0, -Math.cos(ang)]; va = va.map((q, j) => q + (D[j] - q) * w * (j === 1 ? ultimo : 1)); sc = sc.map((q, j) => q + (V[j] - q) * w) }
    const libero = morbido((t - IN_PIEDI_DA) / 0.3), u = Math.max(P ? morbido((t - P[0]) / (P[1] - P[0])) : 0, libero)
    const x = S.p[i][0] + (va[0] - S.p[i][0]) * u, z = S.p[i][1] + (va[2] - S.p[i][1]) * u, dir = svolta(S, i, S.sc[i], sc, u)
    if (P) { (S.arriva ??= [])[i] = [x, z]; (S.punta ??= [])[i] = dir }
    const alza = P ? Math.min(0.07, 0.25 * Math.hypot(va[0] - S.p[i][0], va[2] - S.p[i][1])) * Math.sin(Math.PI * (t - P[0]) / (P[1] - P[0])) : 0
    C.p[i] = [x, va[1] + alza, z]; C.sc[i] = dir
    const f = finestra(c, i, persi); if (f && t >= f[0] && t < f[1]) { const q = passoCalza(S.p[i], i, ang, (t - f[0]) / (f[1] - f[0])); C.p[i] = q.p; C.sc[i] = q.sc.map((v, j) => dir[j] + (v - dir[j]) * morbido((t - f[0]) / 0.1)); C.a[1] -= 0.035 * q.pesta }
  }
  // la mano che spinge sulla neve resta lì; quando si stacca raggiunge con calma il suo posto
  for (const i of [0, 1]) {
    const m = C.m[i], o = S.m[i], giu = t > 1.9 && t < IN_PIEDI_DA && m[1] < 0.105
    if (giu) { S.q[i] ??= [m[0] + o[0], m[2] + o[1]]; o[0] = S.q[i][0] - m[0]; o[1] = S.q[i][1] - m[2]; const l = Math.hypot(...o); if (l > 0.3) { o[0] *= 0.3 / l; o[1] *= 0.3 / l; S.q[i] = [m[0] + o[0], m[2] + o[1]] } }
    else { S.q[i] = null; const k = Math.exp(-9 * dt); o[0] *= k; o[1] *= k }
    if (o[0] || o[1]) C.m[i] = [m[0] + o[0], m[1], m[2] + o[1]]
  }
}

// ───────── Gomiti e ginocchia: quando il braccio è quasi allineato al suo polo, o la neve lo spinge dall'altra parte, il piano dell'arto può ribaltarsi in
// un fotogramma. Qui gira con la velocità di un'articolazione, e se sotto c'è la neve passa da sopra
const SVELTO = 16 // radianti al secondo: un ruzzolone ne fa nove
const ARTI = [['g', 'm', 0.285, 0.25, 0.08], ['gi', 'p', 0.43, 0.43, 0.09]] // polo, estremo, le due ossa, quanto sta alto lo snodo (le misure di sciatore.js)
const scala = (a, k) => [a[0] * k, a[1] * k, a[2] * k], fuori = (a, d) => piu(a, d, -punto(a, d)), fra = (a, b, d) => Math.atan2(punto(vetto(a, b), d), punto(a, b)), ruota = (n, d, w) => piu(scala(n, Math.cos(w)), vetto(d, n), Math.sin(w))
/** La mano che passa davanti alla spalla le gira attorno, non la attraversa. */
function attornoSpalla(M, k, sp, m, dt) {
  const v = piu(m, sp, -1), l = Math.hypot(...v), era = M[k]; let d = l > 0.02 ? scala(v, 1 / l) : era ?? [0, -1, 0]
  if (era && dt < 0.2) { const w = Math.acos(limita(punto(era, d), -1, 1)), max = (14 + 50 * Math.max(0, l - 0.3)) * dt; if (w > max) { let asse = vetto(era, d); if (Math.hypot(...asse) < 1e-3) asse = vetto(era, [0, 1, 0.01]); d = ruota(era, unita(asse), max) } }
  M[k] = d; const q = piu(sp, d, Math.max(l, 0.27)); return [q[0], Math.max(q[1], 0.07), q[2]]
}
/** Corregge i poli di `C` (g gomiti, gi ginocchia); i piedi non si spostano. */
export function pieghe(c, C, dt) {
  const su = unita(C.su), xc = unita(vetto(C.fr, su)), M = c.pieghe ??= {}
  for (const [nome, capo, l1, l2, alto] of ARTI) for (const i of [0, 1]) {
    const l = i ? 1 : -1, braccio = nome === 'g', da = braccio ? piu(piu(C.a, su, 0.458), xc, 0.172 * l) : piu(piu(C.a, xc, 0.095 * l), [0, -0.02, 0])
    if (braccio) { // stesi, la mano non sta sotto la spalla: il gomito non avrebbe dove piegarsi
      const m = C.m[i], basso = morbido((0.5 - da[1]) / 0.14) * morbido((0.24 - m[1]) / 0.12), x = m[0] - da[0] + su[0] * 0.12 * basso, z = m[2] - da[2] + su[2] * 0.12 * basso, l = Math.hypot(x, z), q = Math.max(0, 0.36 - l) * basso / Math.max(l, 0.02)
      if (basso > 0) C.m[i] = [da[0] + x * (1 + q), m[1], da[2] + z * (1 + q)]
      C.m[i] = attornoSpalla(M, 'm' + i, da, C.m[i], dt)
    }
    const v = piu(C[capo][i], da, -1), d = unita(v), polo = C[nome][i], k = nome + i, pn = fuori(polo, d), forte = Math.hypot(...pn) / (Math.hypot(...polo) || 1), era = M[k]
    // l'arco permesso: quanto lo snodo può scendere di lato prima di toccare la neve
    const D = limita(Math.hypot(...v), 0.05, (l1 + l2) * 0.9995), x = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(1e-6, l1 * l1 - x * x)), cima = fuori([0, 1, 0], d), ripido = Math.hypot(...cima)
    const largo = ripido < 0.05 ? Math.PI : Math.PI + (Math.acos(limita((alto - (da[1] + d[1] * x)) / (h * ripido), -1, 1)) - Math.PI) * morbido((ripido - 0.05) / 0.35), stretto = largo < Math.PI - 1e-3
    let n = forte > 1e-3 ? unita(pn) : era ?? unita(fuori([0.1, 0.9, 0.3], d))
    const prima = era && dt < 0.2 && Math.hypot(...fuori(era, d)) > 0.2 ? unita(fuori(era, d)) : null, passo = SVELTO * dt * limita(forte * 3, 0.15, 1)
    if (stretto) { const e = unita(cima), mira = limita(fra(e, n, d), -largo, largo), parte = M['s' + k], r = prima ? fra(e, prima, d) : mira, qui = limita(parte && Math.abs(r) > 1.5 && Math.sign(r) !== parte ? parte * largo : r, -largo, largo), ora = qui + limita(mira - qui, -passo, passo); M['s' + k] = Math.sign(ora); n = ruota(e, d, ora); if (prima) { const w = fra(prima, n, d), max = 2.2 * SVELTO * dt; if (Math.abs(w) > max) n = ruota(prima, d, max * Math.sign(w)) } } // vicino alla neve lo snodo resta dalla sua parte: per cambiarla passa da sopra
    else { M['s' + k] = 0; if (prima) n = ruota(prima, d, limita(fra(prima, n, d), -passo, passo)) }
    M[k] = C[nome][i] = n
  }
}

// ───────── Il peso: chi è a terra tocca terra. Le quote vengono dalle maglie vere (prove/contatto-cadute.mjs)
/** Quanto l'anca sta sopra la neve: coricati spessa 18 cm, seduti 6 perché C.a è già quasi in fondo al bacino. */
const spessore = (su) => 0.18 - 0.12 * morbido((su[1] - 0.45) / 0.5)
/** Di schiena sotto il petto c'è lo zaino. */
export const sottoSchiena = (petto, fr) => petto[1] - 0.13 - 0.26 * Math.max(0, fr[1])
/** Fa scendere chi resterebbe sospeso. `giro` dice se sta facendo una capriola: allora scende tutto il corpo finché tocca, e il volo resta solo a `c.h`. */
export function posaPeso(c, C, giro) {
  const t = c.vero ?? c.t, S = c.peso ??= { giu: 0, anca: 0, t }, dt = limita(t - S.t, 0, 0.1); S.t = t
  const su = unita(C.su), fr = unita(C.fr), petto = piu(C.a, su, 0.47), testa = piu(piu(C.a, su, 0.8), fr, 0.05), r = spessore(su), batte = c.batte ?? 0.45
  const basso = Math.min(C.a[1] - r, sottoSchiena(petto, fr), testa[1] - 0.13 - 0.09 * Math.max(0, -su[1]), ...(c.rotoli > 0 || c.modo === 'spalla' ? [] : [C.m[0][1] - 0.07, C.m[1][1] - 0.07, C.p[0][1] - 0.13, C.p[1][1] - 0.13])) // chi rotola di fianco poggia col busto: braccia e gambe cedono, non lo sollevano
  const giu = giro ? Math.max(0, basso) * morbido((c.t - batte + 0.05) / 0.2) : 0
  S.giu += limita(giu - S.giu, -5 * dt, 7 * dt); if (S.giu > 1e-4) { const k = Math.min(S.giu, Math.max(0, basso)); C.a[1] -= k; for (const n of ['m', 'p']) for (const q of C[n]) q[1] = Math.max(Math.min(q[1], n === 'm' ? 0.07 : 0.13), q[1] - k) }
  // seduti o coricati il bacino poggia davvero; quando ci si tira su lascia la neve insieme ai piedi
  const vuoto = Math.min(C.a[1] - r, sottoSchiena(piu(C.a, su, 0.47), fr)), anca = C.a[1] < 0.36 && !giro ? Math.max(0, vuoto) * morbido((c.t - batte - 0.1) / 0.25) * (1 - morbido((c.t - 1.92) / 0.25)) : 0
  S.anca += limita(anca - S.anca, -1.6 * dt, 1.6 * dt); if (S.anca > 1e-4) { const k = Math.min(S.anca, Math.max(0, vuoto)); C.a[1] -= k; for (const q of C.m) q[1] = Math.max(0.07, q[1] - k * 0.7) }
}
/** Chi finisce lungo sulla neve apre la mano: il bastone resta al lacciolo, coricato accanto al polso, e lo si riprende tirandosi su. Impugnato, a terra bucherebbe la neve: il polso non può coricarlo. */
export const LACCIOLI = new Set(['tronco', 'fianco', 'faccia', 'spalla', 'scivola', 'stella', 'rotola', 'trottola', 'volo', 'schiaffo', 'botta', 'rimbalzo', 'schienata', 'scorpione', 'seduta', 'capriola', 'anca', 'tuffo'])
/** Dove sta il manico al lacciolo: segue il polso con un po' di ritardo, sempre sulla neve; il puntale strascica dietro. */
export function alLacciolo(c, C, i, dt) {
  const S = c.lacci ??= [null, null], l = i ? 1 : -1, m = C.m[i], q = S[i] ??= [m[0], m[2], l * 0.45, 0.9], k = dt > 0 && dt < 0.2 ? 1 - Math.exp(-8 * dt) : 0
  const tx = m[0] - q[0], tz = m[2] - q[1]; q[0] += tx * k; q[1] += tz * k
  q[2] -= tx * k * 0.9; q[3] -= tz * k * 0.9; const n = Math.hypot(q[2], q[3]) || 1; q[2] /= n; q[3] /= n // la punta segue il manico, come una cosa trascinata
  // quando ci si tira su il manico torna nella mano e il puntale striscia sulla neve fino a lì, dalla parte dove poi si impugna
  const su = morbido((c.t - 2.34) / 0.28), a = C.as[i], h = 0.045 + (m[1] - 0.045) * su; if (su <= 0) return { p: [q[0], 0.045, q[1]], d: [q[2], 0, q[3]] }
  const g = Math.atan2(q[2], q[3]), giro = Math.atan2(a[0], a[2]) - g, G = q[4] = giro + 2 * Math.PI * Math.round(((q[4] ?? Math.atan2(Math.sin(giro), Math.cos(giro))) - giro) / (2 * Math.PI)), v = g + G * su, via = C.cadute[i], salta = via > 0.01 ? 0.35 * Math.sin(Math.PI * via) / via : 0, // gira per la via già presa; `salta` toglie il saltello con cui sciatore.js accompagna il bastone che cade
    y = -Math.min(0.95, Math.max(0, h - 0.04) / 1.11), o = Math.sqrt(1 - y * y)
  return { p: [q[0] + (m[0] - q[0]) * su, h - salta, q[1] + (m[2] - q[1]) * su], d: [Math.sin(v) * o, y, Math.cos(v) * o] }
}
/** Col bastone in mano il puntale arriva alla neve, non oltre. */
export function puntaliFuori(C) {
  for (const i of [0, 1]) { const a = unita(C.as[i]), y = -Math.max(0, C.m[i][1] - 0.06) / 1.11; if (a[1] < y) { const h = Math.hypot(a[0], a[2]), f = Math.sqrt(1 - y * y) / Math.max(h, 1e-3); C.as[i] = h < 1e-3 ? [0, y, Math.sqrt(1 - y * y)] : [a[0] * f, y, a[2] * f] } }
}
/** La mano aperta è più lunga del pugno: sta più su, o le dita finiscono nella neve. */
export function maniSopra(C) { for (const i of [0, 1]) C.m[i][1] = Math.max(C.m[i][1], 0.07 + 0.055 * limita(C.cadute[i] * 1.5, 0, 1)) }

/** Lo scarpone lascia piegare la tibia di 19 gradi e basta: chi sta basso manda il bacino indietro e il busto avanti, se no il tallone esce dall'attacco. */
export function talloniGiu(c, C) {
  const w = c.modo === 'inciampo' ? morbido((c.t - 0.3) / 0.22) : morbido((c.t - 2.24) / 0.3); if (w <= 0) return // chi inciampa resta sempre sui piedi
  let serve = 0, dir = [0, 0]
  for (const i of [0, 1]) {
    const p = C.p[i], n = Math.hypot(C.sc[i][0], C.sc[i][2]) || 1, f = [C.sc[i][0] / n, C.sc[i][2] / n], piatto = (1 - morbido((Math.abs(C.sc[i][1]) - 0.1) / 0.25)) * (1 - morbido((p[1] - 0.17) / 0.1)), su = C.a[1] - 0.02 - (p[1] + 0.407)
    const dietro = (C.a[0] - p[0]) * -f[0] + (C.a[2] - p[2]) * -f[1], vuole = Math.sqrt(Math.max(0.01, 0.44 ** 2 - su * su)) - 0.14, q = Math.max(0, vuole - dietro) * piatto
    if (q > serve) { serve = q; dir = f }
  }
  const q = Math.min(0.34, serve) * w, S = c.siede ??= [0, 0], dt = limita((c.vero ?? c.t) - (c.sedeA ?? 0), 0, 0.1), k = 1 - Math.exp(-14 * dt); c.sedeA = c.vero ?? c.t
  S[0] += (-dir[0] * q - S[0]) * k; S[1] += (-dir[1] * q - S[1]) * k
  C.a[0] += S[0]; C.a[2] += S[1]; C.su = unita([C.su[0] - S[0] * 1.1, C.su[1], C.su[2] - S[1] * 1.1]); for (const m of C.m) { m[0] += S[0] * 0.2; m[2] += S[1] * 0.2 }
}
/** Una volta su, ognuno fa la sua: si spazzola la gamba, si sistema il casco, si scrolla tutto, o pesa sui bastoni e riprende fiato. `dado(n)` è quello della caduta. */
export function ripresa(c, C, dado) {
  const w = morbido((c.t - 2.68) / 0.16) * (1 - morbido((c.t - 3.02) / 0.16)), q = Math.floor(dado(60) * 4), i = c.lato < 0 ? 0 : 1, l = i ? 1 : -1, T = c.vero ?? c.t; if (w <= 0) return // la mano a monte
  const su = unita(C.su), fr = unita(C.fr), x = vetto(fr, su), P = (a, b, d) => piu(piu(piu(C.a, x, a), su, b), fr, d), va = (m, k = w) => { C.m[i] = C.m[i].map((v, j) => v + (m[j] - v) * k) }
  if (q === 0) { va(piu(P(0.2 * l, -0.06, 0.12), [0, 1, 0], -0.13 * Math.abs(Math.sin(T * 7)))); C.te[0] += 14 * w; C.te[1] += 10 * l * w; C.as[i] = [0.5 * l, -0.15, 0.85] }
  else if (q === 1) { va(P(0.13 * l, 0.74, 0.2 + 0.015 * Math.sin(T * 11))); C.te[0] += 8 * w; C.g[i] = piu(C.g[i], x, 0.9 * l * w); C.as[i] = [0.75 * l, 0.1, 0.65] }
  else if (q === 2) { const s = Math.sin(T * 19) * w; C.te[1] += 15 * s; C.su = unita(piu(su, x, 0.07 * s)); C.fr = piu(fr, x, -0.16 * Math.sin(T * 19 - 0.7) * w) }
  else { C.a[1] -= 0.05 * w; C.su = unita(piu(su, fr, 0.3 * w)); for (const j of [0, 1]) C.m[j][1] -= 0.1 * w; C.te[0] += (18 + 5 * Math.sin(T * 5)) * w }
}
