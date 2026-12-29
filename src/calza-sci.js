// Rimettersi gli sci dopo una caduta, in forma breve: gli sci sbandano fin lì e si fermano accanto, una mano li raddrizza, la punta entra nell'attacco e il tallone pesta.
// Lo sci sta fermo sulla neve ed è il piede che ci va sopra: scatta solo quando scarpone e attacco combaciano. Riferimento dello sciatore (x a destra, y su, −z avanti).
const limita = (x, a, b) => Math.min(b, Math.max(a, x)), morbido = (x) => { const t = limita(x, 0, 1); return t * t * (3 - 2 * t) }
const attorno = (v, a) => { const c = Math.cos(a), s = Math.sin(a); return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c] }

const SUOLA = 0.056 // lo scarpone senza sci sta più basso di quanto è alto l'attacco
/** Quando ogni piede va nel suo attacco (tempo della caduta): prima quello a valle, che è il più comodo. */
export const CALZA = [[2.46, 2.7], [2.7, 2.94]], SCATTO = 0.9
/** I due posti dei piedi di chi è in piedi. */
export const DRITTO = [[-0.18, 0.13, 0], [0.18, 0.13, -0.02]]
/** Chi rimette gli sci li ha di traverso al pendio, se no scappano: restano così finché non ha finito. */
export const angoloFermo = (c, fermo) => (c.sci?.length ? 0.42 * fermo : 0)
export const posto = (i, ang) => attorno(DRITTO[i], ang)
/** Il lato a valle quando si è fermi: 0 sinistra, 1 destra. */
export const valle = (c) => (c.lato < 0 ? 1 : 0)
/** La finestra di questo piede, se il suo sci si è staccato. */
export const finestra = (c, i, persi) => !persi[i] ? null : CALZA[persi[0] && persi[1] ? (i === valle(c) ? 0 : 1) : 0]

/** Il tempo si allarga mentre si calzano gli sci: punta, appoggio e tallone si devono poter guardare. */
export const lentoCalza = (c) => { if (c.tavola) return 1; const n = c.sci?.length ?? 0, t = c.t; return n && t >= CALZA[0][0] && t < CALZA[n - 1][1] ? (n > 1 ? 0.4 : 0.55) : t >= 2.8 && t < 2.98 ? 0.62 : 1 }

/** Ci si alza a monte degli sci, non sopra: di quanto, verso monte. */
export function aMonte(c) { const n = c.sci?.length ?? 0; return n ? (n > 1 ? 0.56 : 0.2) * morbido((c.t - 0.7) / 1) * (1 - morbido((c.t - 2.5) / 0.36)) : 0 }

/** Dove stanno gli sci persi. `dietro`: quanti metri sono ancora a monte. Alla fine sono esattamente sotto i posti dei piedi. */
export function sciFermo(c, i, ang, dado) {
  const l = i ? 1 : -1, v = 1 - morbido((c.t - 0.3) / 1.2), dietro = (c.resta ?? 0) * (0.75 + 0.5 * dado(80 + i)), corre = Math.min(1, dietro / 0.8)
  const storto = (1 - morbido((c.t - 2.06 - (i === valle(c) ? 0.16 : 0)) / 0.22)) * (0.3 + 0.35 * dado(82 + i)) * (dado(84 + i) < 0.5 ? -1 : 1), q = posto(i, ang)
  return { libero: true, p: [q[0] + l * (0.95 * v + 0.12 * Math.abs(storto)), 0.012, q[2] - 0.18 * Math.abs(storto) + (c.prono ? 0.9 : -0.3) * v + dietro], giro: ang * (1 - 0.6 * corre) + storto + (i ? 1.9 : -2.4) * v }
}

/** Il piede verso l'attacco: `u` 0..1. Dà dove sta la caviglia e quanto la punta è in giù. */
export function passoCalza(da, i, ang, u) {
  const a = posto(i, ang), va = morbido((u - 0.1) / 0.44), giu = morbido((u - 0.48) / 0.2), pesta = morbido((u - 0.74) / 0.14), lungo = Math.hypot(a[0] - da[0], a[2] - da[1])
  const alto = (0.09 + 0.22 * Math.min(0.5, lungo)) * Math.sin(Math.PI * Math.min(1, u / 0.62)) ** 0.55, punta = 0.5 * morbido(u / 0.4) * (1 - pesta), indietro = attorno([0, 0, 0.05 * (1 - giu)], ang)
  return { p: [da[0] + (a[0] - da[0]) * va + indietro[0] * va, 0.13 - SUOLA * (1 - morbido(u / 0.3)) + alto * (1 - giu) + 0.07 * giu * (1 - pesta), da[1] + (a[2] - da[1]) * va + indietro[2] * va], sc: (() => { const d = attorno([0, -punta, -1], ang), n = Math.hypot(...d); return d.map((x) => x / n) })(), pesta: Math.sin(Math.PI * limita((u - 0.7) / 0.3, 0, 1)) }
}

/** Senza sci la suola tocca la neve, non resta all'altezza dell'attacco. */
export function suoleGiu(C, persi, t) { for (const i of [0, 1]) if (persi[i] && t < 2.46) C.p[i][1] = Math.max(Math.min(C.p[i][1], 0.074), C.p[i][1] - SUOLA * C.sganci[i] * (1 - morbido((C.p[i][1] - 0.2) / 0.15)) * (1 - morbido((-C.sc[i][1] - 0.04) / 0.2))) } // con la punta piantata no

/** Una mano raddrizza lo sci a monte, il corpo si china a guardare l'attacco, il peso va sul tallone che pesta. */
export function raccoglie(c, C, persi, ang) {
  const n = +persi[0] + +persi[1]; if (!n || c.t < 1.9 || c.t > 2.98) return
  const v = valle(c), i = n > 1 ? 1 - v : v, S = C.sciVia[i], w = morbido((c.t - 1.9) / 0.24) * (1 - morbido((c.t - 2.28) / 0.2)), L = c.lato < 0 ? -1 : 1
  if (w > 0) { // la mano a valle va sulla spatola dell'attacco e lo gira
    const q = attorno([0, 0, -0.2], S.giro), m = [S.p[0] + q[0], 0.14, S.p[2] + q[2]], sp = [C.a[0] + C.su[0] * 0.46 - L * 0.17, C.a[1] + C.su[1] * 0.46, C.a[2] + C.su[2] * 0.46], d = [m[0] - sp[0], m[1] - sp[1], m[2] - sp[2]], l = Math.hypot(...d), manca = Math.max(0, l - 0.5) / Math.max(l, 1e-3)
    for (let j = 0; j < 3; j++) C.su[j] += d[j] * manca * 1.5 * w // il busto si allunga quanto manca al braccio
    C.su = C.su.map((x) => x / Math.hypot(...C.su)); for (let j = 0; j < 3; j++) C.m[v][j] += (m[j] - C.m[v][j]) * w
  }
  const guarda = morbido((c.t - 2.44) / 0.1) * (1 - morbido((c.t - 2.9) / 0.08)); C.te[0] += 16 * guarda
}
