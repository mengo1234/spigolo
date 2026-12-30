// I capelli cuciti nel corpo delle donne grandi a testa scoperta, visti fra i cinque e i quindici metri: le stesse ciocche della chioma da vicino (chioma-donna.js), un terzo, posate sulla testa e sul vestito di una donna qualunque.
// La corporatura di ognuna la aggiunge sullaDonna(). Stesso taglio e stesso seme: quando la chioma da vicino entra o esce, sagoma, onde e ciuffi sono già al loro posto.
import { cresce, leggero, taglioDonna } from './chioma-donna.js'
import { attaccatura, CRANI, COLLOTESTA, MAGLIE, Nastri, raggio, TESTA } from './capelli.js'
import { teloCorto } from './telo-capelli.js'
import { deforma } from './persone-corpo.js'
const FATTE = new Map(), TENUTE = 24, lim = (x) => Math.min(1, Math.max(0, x)), C1 = [0, 1.703, .012], mis2 = (a, b, t) => a + (b - a) * t /* verso la riga salgono tutte */, SOLO_TESTA = [[TESTA, 0, 0, 0], [255, 0, 0, 0]]
/** Le ciocche nascono già sul corpo di una donna qualunque (F); a chi le porta si aggiunge solo la differenza fra lei e F. Si legge vicino al collo: più in fuori deforma() le prendeva per un braccio e le trecce facevano un gomito. */
const A = [0, 0, 0], B = [0, 0, 0]
export function sullaDonna(p, F, sua) { const x = Math.max(-.085, Math.min(.085, p[0])); A[0] = B[0] = x; A[1] = B[1] = p[1]; A[2] = B[2] = p[2]; deforma(A, F); deforma(B, sua); for (let j = 0; j < 3; j++) p[j] += B[j] - A[j] }
const avanti = (P, F) => { const t = [0, 0, 0]; for (let i = 0; i < P.length; i += 3) { t[0] = P[i]; t[1] = P[i + 1]; t[2] = P[i + 2]; deforma(t, F); P[i] = t[0]; P[i + 1] = t[1]; P[i + 2] = t[2] } return P }
/** Un pezzo come quelli di persone.bin. abito: nome del vestito che ha sotto, per non rifarla; vestito(): i suoi punti, forma di base. A passi. */
export function* cucitaPiano(n, testa, seme, abito, vestito, cade = 0) {
  const v = seme % 6, k = `${n}|${testa}|${v}|${abito}|${cade}`; let z = FATTE.get(k); if (z) { FATTE.delete(k); FATTE.set(k, z); return z }
  const N = new Nastri(), V = MAGLIE[testa].V, P = new Float32Array(V.length * 3), stem = .02 + .05 * ((v * 7 % 10) / 10) /* la stessa attaccatura di chioma-donna.js */; V.forEach((q, i) => P.set(q.p, i * 3))
  for (const w of [0, 1, 2]) teloCorto(N, 1, CRANI[testa], v + w * 11, stem, { alto: (u) => .0013 + .0002 * w + .0050 * Math.min(1, Math.max(0, (u[1] - .25) / .2)) /* in cima la cute dei visi nuovi è quattro millimetri più alta del cranio di base (cute-coperta.mjs) */, orlo: (g) => attaccatura(Math.abs(g), stem) + .003 }, { raggio, attaccatura }, 2, .3) // il fondo scuro, tre teli con le fibre sfalsate: in uno solo, fra un capello disegnato e l'altro, sulla fronte la pelle faceva i denti. Fra le ciocche non si vede mai la pelle
  const F = { donna: 1, ...(cade && { cade }) }; avanti(N.P, F); yield; let conta = 0
  yield* cresce({ testa: avanti(P, F), vestito: avanti(vestito(), F), forma: F, seme: v, taglio: { ...leggero(taglioDonna(n)), fili: (f) => {
    const { pt, no, largo, tinta, prof, peluria, legata, lungo } = f; conta++; for (const [i, p] of pt.entries()) { const a = p[0] - C1[0], b = p[1] - C1[1], c = p[2] - C1[2], l = Math.hypot(a, b, c), s = l < .16 ? mis2(.0056 * (1 - .7 * lim(prof)), .0064, lim((.036 - Math.abs(a)) / .02)) * lim((b / l - .25) / .2) * lim((.16 - l) / .03) : 0; if (s) { const m = no[i]; p[0] += m[0] * s; p[1] += m[1] * s; p[2] += m[2] * s } } // in cima salgono con la cute dei visi nuovi, come il fondo: più basse, il fondo copriva la riga
    N.ciocca(pt, no, largo, { tinta: peluria || largo(.35) < .0065 ? (tinta > .72 ? 3 : tinta > .5 ? 2 : 0) : 0 /* i capelli grigi stanno nelle ciocche sottili: in quelle larghe facevano le chiazze */, seme: conta * 5 % 8, molle: peluria || legata ? 1 : Math.round(3 + 8 * lim(lungo / .4)), storta: 0, ossa: legata ? () => SOLO_TESTA : COLLOTESTA, tonda: .5, da: peluria ? .3 : .12 + .25 * lim(prof) }) } } })
  z = N.pezzo(); z.F = F; FATTE.set(k, z); if (FATTE.size > TENUTE) FATTE.delete(FATTE.keys().next().value); return z
}
