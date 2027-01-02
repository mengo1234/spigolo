// I colpi a mani nude, visti da chi li tira. Partono dal piede dietro: prima il fianco, poi la spalla, la mano arriva per ultima e si ferma sulla pelle dell'altro.
// Il piede davanti fa un passo vero verso il bersaglio; quello dietro resta piantato e spinge, col tallone che si alza.
import { limita } from './corpo.js'
import { liscio, misto } from './posa-piedi.js'

/** u in secondi. mano: 0 sinistra, 1 destra, 2 tutte e due. gap: a che distanza dal punto colpito si arriva, col braccio quasi disteso (nel gancio ad angolo retto). tieni: quanto resta incollato. */
export const MOSSE = {
  jab: { arriva: 0.21, resta: 0.28, fine: 0.46, gap: 1.02, tieni: 0.05, dove: 'testa', forza: 1 },
  diretto: { arriva: 0.24, resta: 0.31, fine: 0.52, gap: 1.2, tieni: 0.075, dove: 'testa', forza: 1 },
  gancio: { arriva: 0.27, resta: 0.34, fine: 0.58, gap: 0.75, tieni: 0.09, dove: 'testa', forza: 1 },
  corpo: { arriva: 0.25, resta: 0.33, fine: 0.56, gap: 1.14, tieni: 0.085, dove: 'pancia', forza: 1 },
  spinta: { arriva: 0.22, resta: 0.34, fine: 0.6, gap: 1.0, tieni: 0.06, dove: 'petto', forza: 1 },
  calcio: { arriva: 0.25, resta: 0.31, fine: 0.62, gap: 0.62, tieni: 0.05, dove: 'pancia', forza: 1 },
}
const SERIE = [['jab', 'diretto', 'gancio'], ['jab', 'jab', 'diretto', 'spinta'], ['diretto', 'gancio', 'corpo'], ['jab', 'corpo', 'gancio', 'diretto'], ['corpo', 'gancio', 'diretto'], ['jab', 'diretto', 'corpo', 'gancio']]
const POLSO = 0.14, RAD = Math.PI / 180

/** Il calcio alla gamba di chi sta in piedi. */
export const BASSO = { ...MOSSE.calcio, gap: 0.84 }

/** Sceglie il prossimo colpo: una serie corta, mai la stessa due volte di fila. */
export class Serie {
  constructor() { this.s = -1; this.i = 9; this.mano = 0 }
  prossimo(t, { corsa = false, aggrappato = false, lontano = 0, terra = false, voglio = null } = {}) {
    if (terra) { const dove = Math.random() < 0.42 ? 'testa' : Math.random() < 0.7 ? 'pancia' : 'petto'; this.i = 9; return { che: 'calcio', mano: 1, dove, M: MOSSE.calcio, piccolo: 1, alto: 0 } } // chi è già giù si prende a calci
    let che, L = SERIE[this.s]; if (corsa || aggrappato) che = 'spinta'; else { if (!L || this.i >= L.length || t - (this.t ?? -9) > 1.25) { let s; do s = Math.random() * SERIE.length | 0; while (s === this.s); this.s = s; this.i = 0; L = SERIE[s] } che = L[this.i++]; if (lontano > 1.35 && (che === 'gancio' || che === 'corpo')) che = 'diretto' } this.t = t
    if (voglio && !corsa && !aggrappato) { // l'hai scelto tu, dove guardi e dove spingi
      const { quota, mano: lato } = voglio; if (quota === 'gamba') { const mano = lato ?? (this.mano === 1 ? 0 : 1); this.mano = mano; return { che: 'calcio', basso: true, mano, dove: 'pancia', M: BASSO, piccolo: 1, alto: 0 } }
      if (quota === 'corpo') che = lato != null || che === 'gancio' || che === 'spinta' ? 'corpo' : che; else if (lato != null || (quota && che === 'corpo')) che = 'gancio'; else if (quota && che === 'spinta') che = 'diretto'
      if (lato != null) { this.mano = lato; return { che, quota, mano: lato, dove: MOSSE[che].dove, M: MOSSE[che], piccolo: 0.97 + Math.random() * 0.06, alto: Math.random() * 0.06 - 0.03 } }
    }
    const mano = che === 'spinta' ? 2 : che === 'jab' ? 0 : che === 'diretto' ? 1 : this.mano === 2 ? Math.random() * 2 | 0 : 1 - this.mano; this.mano = mano; return { che, mano, quota: voglio?.quota, dove: voglio?.quota === 'corpo' ? 'pancia' : MOSSE[che].dove, M: MOSSE[che], piccolo: 0.97 + Math.random() * 0.06, alto: Math.random() * 0.06 - 0.03 }
  }
}

/** Dove deve arrivare il polso. T: il punto colpito nel sistema del corpo [x, y, z]; grosso: quanto è spesso lì. Torna [x, y, z] per la mano i. */
export function polso(C, T, grosso, i, o) {
  const s = i ? 1 : -1, l = Math.hypot(T[0], T[2]) || 1, fx = T[0] / l, fz = T[2] / l, gx = -fz, gz = fx // gx, gz: la destra di chi tira
  if (C.che === 'gancio') { const f = grosso + POLSO * 0.62; o[0] = T[0] + gx * s * f - fx * POLSO * 0.55; o[1] = T[1] - 0.015; o[2] = T[2] + gz * s * f - fz * POLSO * 0.55 } // arriva di fianco, il pugno guarda in dentro
  else { const d = l - grosso - (C.mano === 2 ? 0.075 : POLSO), h = C.mano === 2 ? s * 0.12 : 0; o[0] = fx * d + gx * h; o[1] = T[1] + (C.mano === 2 ? 0.02 : 0); o[2] = fz * d + gz * h } return o
}

const P = [0, 0, 0], G = [0, 0, 0]
/** Il corpo di chi tira. u: secondi del colpo; T: il bersaglio nel corpo (o null, a vuoto); segue: quanto accompagna dopo il contatto. */
export function tira(F, C, u, T, grosso) {
  if (C.che === 'calcio') return calcia(F, C, u, T, grosso)
  const { M } = C, due = C.mano === 2, s = due ? 0 : C.mano ? 1 : -1, forte = C.che === 'jab' ? 0.5 : 1
  // Il gomito si apre dopo la spalla. Anche nel jab ci sono quattro fotogrammi di estensione a 30 fps.
  const a = M.arriva * (due ? 0.42 : C.che === 'gancio' ? 0.36 : 0.3)
  const c = liscio(0, a, u) * (1 - liscio(a, M.arriva * 0.8, u))
  const anca = liscio(a * 0.75, M.arriva * 0.86, u), spalla = liscio(a, M.arriva, u)
  const torna = liscio(M.resta, M.fine, u), dopo = 1 - torna
  const stendi = liscio(a * 1.15, M.arriva, u) ** (due ? 1.7 : 1.12)
  const via = stendi * dopo, k = liscio(0, 0.05, u) * (1 - liscio(M.fine - 0.12, M.fine, u) * (due ? 0.6 : 1))
  // il peso: dal piede dietro a quello davanti
  F.a[2] += 0.055 * c * forte - 0.115 * anca * dopo * (forte + 0.2); F.a[1] -= 0.035 * c + (C.che === 'corpo' ? 0.13 : 0.04) * anca * dopo; F.a[0] -= s * 0.035 * anca * dopo * forte - s * 0.03 * c
  const gira = due ? 0 : -s * ((C.che === 'jab' ? 0.55 : C.che === 'gancio' ? 1.0 : 0.88) * spalla * dopo - (C.che === 'gancio' ? 0.6 : 0.34) * c), base = Math.atan2(F.fr[0], -F.fr[2]), g = base + (gira - base * 0.6) * k // la spalla che tira va avanti, l'altra torna; il busto resta dritto, è il braccio che si distende
  const avanti = (C.che === 'spinta' ? 0.28 : C.che === 'corpo' ? 0.24 : C.che === 'gancio' ? 0.06 : 0.15) * spalla * dopo * (0.6 + 0.4 * forte) - 0.09 * c, l = Math.hypot(F.su[1], F.su[2]) || 1, p = Math.atan2(-F.su[2], F.su[1]) * (1 - 0.45 * k) + avanti * k, lato = -s * (C.che === 'gancio' ? 0.1 : C.che === 'corpo' ? 0.2 : 0.05) * spalla * dopo + s * 0.08 * c
  F.su[0] += lato * k; F.su[1] = l * Math.cos(p); F.su[2] = -l * Math.sin(p); F.fr[0] = Math.sin(g); F.fr[1] = -Math.sin(p); F.fr[2] = -Math.cos(g)
  F.te[1] += (g / RAD) * -0.85 * k; F.te[0] += (p / RAD) * 0.75 * k - 5 * spalla * dopo // il mento resta giù, gli occhi sull'altro
  // il piede dietro spinge: tallone su, punta che gira
  const dietro = F.p[0][2] > F.p[1][2] ? 0 : 1, su = anca * dopo * (C.che === 'jab' ? 0.35 : 1); F.p[dietro][1] += 0.062 * su; F.p[dietro][2] -= 0.03 * su; misto(F.sc[dietro], [-0.18 * (dietro ? 1 : -1) * su, -0.55 * su, -1], 0.9 * su); F.gi[dietro][0] -= (dietro ? 1 : -1) * 0.25 * su
  // A vuoto il bersaglio virtuale comprende anche le nocche. Il limite
  // anatomico del gomito è calcolato sul braccio del personaggio.
  const disteso = !T && !grosso && (C.che === 'jab' || C.che === 'diretto')
  const y0 = F.a[1] + 0.44, bersaglio = T ?? [0, y0 + (M.dove === 'testa' ? 0.12 : M.dove === 'petto' ? -0.05 : -0.24), disteso ? -1.02 : -0.86]
  for (const i of due ? [0, 1] : [C.mano]) {
    const q = i ? 1 : -1; polso(C, bersaglio, grosso ?? 0.1, i, P); if (!T && C.che === 'gancio') P[0] -= q * 0.12; const sotto = C.che === 'corpo' ? -0.32 : C.che === 'gancio' ? -0.02 : -0.13
    // La mano parte dalla carica e rientra direttamente in guardia, senza rifare la carica all'indietro.
    if (due) misto(F.m[i], [q * 0.17, y0 - 0.08, -0.15], c * 0.9)
    else {
      const gancio = C.che === 'gancio'
      misto(F.m[i], [q * (gancio ? 0.42 : 0.26), y0 + sotto, gancio ? -0.02 : -0.07], liscio(0, a, u) * (1 - liscio(M.arriva, M.resta, u)) * 0.95)
      if (gancio) P[0] += q * Math.sin(Math.PI * stendi) * 0.14
    }
    misto(F.m[i], P, via)
    G[0] = q * (C.che === 'gancio' ? 1 : due ? 0.8 : 0.55); G[1] = C.che === 'gancio' ? 0.12 : -0.7; G[2] = C.che === 'gancio' ? 0.25 : 0.45; misto(F.g[i], G, Math.max(c, via) * 0.95)
  }
  if (!due) { const i = 1 - C.mano, q = i ? 1 : -1; misto(F.m[i], [q * 0.09, y0 + 0.03, F.a[2] - 0.36 - 0.16 * spalla * dopo], 0.85 * k); misto(F.g[i], [q * 0.45, -0.95, 0.1], 0.85 * k) } // l'altra resta a coprire il viso
  return via
}

/** Il calcio a chi è a terra: il peso va tutto sull'altra gamba, il ginocchio parte per primo e il piede si ferma dove tocca. */
function calcia(F, C, u, T, grosso) {
  const { M } = C, a = M.arriva * 0.5, c = liscio(0, a, u) * (1 - liscio(a, M.arriva, u)), via = liscio(a * 0.9, M.arriva, u) ** 1.5 * (1 - liscio(M.resta, M.fine, u)), k = Math.max(c, via), i = C.mano, s = i ? 1 : -1, t = T ?? [0, 0.15, -0.7], l = Math.hypot(t[0], t[2]) || 1, d = Math.max(0.3, l - (grosso ?? 0.12) - 0.17)
  F.a[0] -= s * 0.075 * k; F.a[1] -= 0.045 * k; F.a[2] += 0.05 * c - 0.03 * via; const n = Math.hypot(F.su[1], F.su[2]) || 1, p = Math.atan2(-F.su[2], F.su[1]) + 0.14 * c - 0.16 * via; F.su[1] = n * Math.cos(p); F.su[2] = -n * Math.sin(p); F.su[0] -= s * 0.07 * k; F.te[0] -= 24 * k // gli occhi in basso
  misto(F.p[i], [s * 0.12, 0.34, 0.46], c); misto(F.p[i], [t[0] / l * d + s * 0.02, Math.max(0.13, Math.min(C.basso ? 0.56 : 0.42, t[1])), t[2] / l * d], via); misto(F.sc[i], [t[0] / l, -0.75 * c + 0.12 * via, t[2] / l], k); misto(F.gi[i], [s * 0.12, 0.1, -1], k)
  // Come in Sciatore.applica, anca a 9,5 cm dal centro e gamba di 44 + 43 cm.
  // Se l'altro si allontana, fermiamo la caviglia prima che trascini il bacino.
  const piede = F.p[i], ancaX = F.a[0] + s * .095
  const dx = piede[0] - ancaX, dy = piede[1] - F.a[1], dz = piede[2] - F.a[2]
  const lungo = Math.hypot(dx, dy, dz), limite = (.44 + .43) * .985
  if (via > 0 && lungo > limite) {
    const scala = limite / lungo
    piede[0] = ancaX + dx * scala
    piede[1] = F.a[1] + dy * scala
    piede[2] = F.a[2] + dz * scala
  }
  const y0 = F.a[1] + 0.44; misto(F.m[i], [s * 0.34, y0 - 0.28, 0.16 * via - 0.2 * c], 0.8 * k); misto(F.m[1 - i], [-s * 0.42, y0 - 0.2, -0.28 * via + 0.1 * c], 0.8 * k); return via
}

/** I piedi del colpo: quello davanti va dove serve, quello dietro resta giù e poi lo raggiunge. Sta al posto di Passi.passo finché dura. */
export function piedi(P, A, dt, casa, tocca) {
  A.t += dt; const av = A.avanti, di = 1 - av, f = P.p[av], b = P.p[di], T = Math.max(0.09, A.T)
  if (!A.da) { A.da = [f.x, f.z, f.r]; A.db = [b.x, b.z, b.r]; f.giu = b.giu = true }
  const arrivo = A.posato ?? casa(av, A.fine) /* una volta a terra resta lì, anche se chi colpisci si sposta */, u = limita(A.t / T, 0, 1), k = u * u * (3 - 2 * u); if (A.lungo > 0.1) { f.x = A.da[0] + (arrivo[0] - A.da[0]) * k; f.z = A.da[1] + (arrivo[1] - A.da[1]) * k; f.r = A.da[2] + Math.atan2(Math.sin(arrivo[2] - A.da[2]), Math.cos(arrivo[2] - A.da[2])) * k; f.su = Math.min(0.07, 0.03 + 0.06 * A.lungo) * Math.sin(Math.PI * u); f.becco = 0.18 * Math.sin(Math.PI * u) * (1 - u) - 0.1 * Math.sin(Math.PI * u) * u; f.t = 1; const giu = u >= 1; if (giu && !f.giu) { A.posato = arrivo.slice?.() ?? arrivo; tocca?.(av, f, 1.2 + A.lungo) } f.giu = giu } else f.su *= 0.8
  const parte = T + 0.05 - Math.max(0, A.lungo - 0.25) * 0.75, w = limita((A.t - Math.max(T * 0.3, parte)) / 0.2, 0, 1), c = casa(di, A.fine), lontano = Math.hypot(c[0] - A.db[0], c[1] - A.db[1]); if (w > 0 && lontano > 0.1) { const e = w * w * (3 - 2 * w); b.x = A.db[0] + (c[0] - A.db[0]) * e; b.z = A.db[1] + (c[1] - A.db[1]) * e; b.r = A.db[2] + Math.atan2(Math.sin(c[2] - A.db[2]), Math.cos(c[2] - A.db[2])) * e; b.su = 0.045 * Math.sin(Math.PI * w); const giu = w >= 1; if (giu && !b.giu) tocca?.(di, b, 1); b.giu = giu; b.t = 1 } return w >= 1 || (A.t > T + 0.05 && lontano <= 0.1 && w >= 1)
}
