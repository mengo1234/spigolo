// Pattinare: solo conti. La lama scorre quasi senza attrito nel suo verso e non scivola di lato; si va avanti spingendo di fianco, un piede per volta.
// Si curva perché ci si inclina, e più si va forte più la curva è larga. Si frena mettendo le lame di traverso: grattano, e buttano neve.
// Vale per chi gioca (pattini.js) e per la gente (lago-gente.js). Rotta 0 = −z, x = destra: come per chi scia.
import { limita } from './corpo.js'

export const LAMA = { attrito: 0.055, aria: 0.0042, tiene: 6.4, gratta: 5.6, spinge: 3.3, piano: 5.2, forte: 8.6, gira: 3.4, alta: 0.056 }
const G = 9.81, liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }, giro = (a) => Math.atan2(Math.sin(a), Math.cos(a)), frac = (v) => v - Math.floor(v), tra = (a, b, k) => a + (b - a) * k

export class Pattinata {
  constructor(x = 0, z = 0, rotta = 0) { Object.assign(this, { x, z, rotta, vx: 0, vz: 0, w: 0, fase: 0, forza: 0, lena: 0, curva: 0, piega: 0, traverso: 0, lato: 1, dietro: 0, gratta: 0, spinto: 0, t: Math.random() * 40, muro: 0, mx: 0, mz: 0, torce: 0, sforzo: 0 }) }
  get v() { return Math.hypot(this.vx, this.vz) }
  /** verso: dove si vuole andare (angolo nel mondo, null = si lascia correre). quanto 0..1, corri, frena, tetto: la velocità massima di chi è meno bravo. guarda: dove tenere il corpo quando si è quasi fermi. */
  passo(dt, { verso = null, quanto = 0, corri = false, frena = false, tetto = 99, guarda = null, calma = 0.42 } = {}) {
    if (this.muro > 0) { this.muro -= dt; if (verso !== null) { const s = Math.sin(verso), c = -Math.cos(verso), q = s * this.mx + c * this.mz; if (q < 0) { const x = s - q * this.mx, z = c - q * this.mz, l = Math.hypot(x, z); if (l > 0.12) { verso = Math.atan2(x, -z); quanto *= 0.4 + 0.6 * l } else quanto *= 0.15 } } } // contro una sponda si scorre lungo il fianco
    for (let n = Math.max(1, Math.ceil(dt / 0.0085)), h = dt / n; n > 0; n--) this.poco(h, verso, quanto, corri, frena, tetto, guarda, calma)
  }
  poco(h, verso, quanto, corri, frena, tetto, guarda, calma) {
    this.t += h; let v = this.v; const vuole = verso !== null && quanto > 0.05, corsa = v > 0.05 ? Math.atan2(this.vx, -this.vz) : this.rotta, contro = vuole ? Math.abs(giro(verso - corsa)) : 0
    // frenata: chi tira indietro, o preme il freno, mette le lame di traverso; ci si resta finché quasi fermi
    const stop = v > 0.7 && (frena || (vuole && contro > (this.traverso > 0.3 ? 1.5 : 2.25))); if (stop && this.traverso < 0.05) this.lato = giro((vuole ? verso : corsa + 1) - corsa) >= 0 ? 1 : -1
    this.traverso += ((stop ? 1 : 0) - this.traverso) * (1 - Math.exp(-h * (stop ? 11 : 7))); if (this.traverso < 0.002) this.traverso = 0
    // il corpo: segue il comando, quanto concede la presa delle lame
    const T = this.traverso, mira = stop ? corsa + this.lato * 1.38 : vuole ? verso : v > 0.4 ? corsa : guarda ?? this.rotta, e = giro(mira - this.rotta), cima = stop || T > 0.4 ? 8 : Math.min(LAMA.gira, LAMA.tiene / Math.max(1.2, v)) * (vuole ? 0.45 + 0.55 * quanto : 1), wV = limita(e * (stop ? 13 : 6), -cima, cima)
    this.w += (wV - this.w) * (1 - Math.exp(-h * (stop ? 20 : 9))); this.rotta = giro(this.rotta + this.w * h); this.curva += (this.w * (1 - this.traverso) - this.curva) * (1 - Math.exp(-h * 7))
    const s = Math.sin(this.rotta), c = Math.cos(this.rotta); let av = this.vx * s - this.vz * c, la = this.vx * c + this.vz * s; const v0 = Math.hypot(av, la)
    // di lato la lama morde: la velocità gira nel verso dei piedi e quasi non si perde; di traverso invece gratta
    if (T < 0.55 && v0 > 0.02) { const a = Math.atan2(la, av), g = Math.min(Math.abs(a), LAMA.tiene * 1.35 / Math.max(0.6, v0) * h) * Math.sign(a) * (1 - T), a1 = a - g, k = v0 * (1 - 0.05 * Math.abs(g)); av = k * Math.cos(a1); la = k * Math.sin(a1) }
    const taglio = v0 > 0.02 ? Math.abs(la) / v0 : 0, gr = LAMA.gratta * liscio(0.25, 0.85, taglio); this.gratta = gr * Math.min(1, v0 / 1.5)
    // la spinta: due mezzi passi per ciclo, ognuno con il suo colpo; a tutta velocità la gamba non riesce più a dare
    const top = Math.min(tetto, corri ? LAMA.forte : LAMA.piano * (0.35 + 0.65 * quanto)), manca = limita((top - av) / 1.6, 0, 1), mi = vuole && !stop ? quanto * manca * liscio(1.75, 0.7, Math.abs(giro(verso - this.rotta))) : 0
    // lena: quanto spinge davvero · forza: quanto si vede. A velocità presa si continua a passare il peso da un piede all'altro, con poca spinta: chi vuole andare non sta mai a gambe ferme
    this.lena += (mi - this.lena) * (1 - Math.exp(-h * (mi > this.lena ? 7 : 3.2))); const mostra = vuole && !stop ? Math.max(mi, calma * quanto * liscio(0.3, 1.2, v)) : 0; this.forza += (mostra - this.forza) * (1 - Math.exp(-h * (mostra > this.forza ? 5 : 2.6))); const battito = this.forza > 0.03 ? 0.62 + 0.62 * this.forza + (corri ? 0.34 : 0) : 0, era = this.fase; this.fase = frac(this.fase + battito * h)
    if (!battito && this.forza < 0.03) { const casa = Math.round(this.fase * 2) / 2; this.fase += (casa - this.fase) * Math.min(1, h * 4); if (this.fase >= 1) this.fase -= 1 }
    if (battito && Math.floor(era * 2) !== Math.floor(this.fase * 2)) this.spinto++
    const u = frac(this.fase * 2), colpo = 0.3 + 1.4 * Math.sin(Math.PI * liscio(0.12, 0.95, u)); av += LAMA.spinge * (corri ? 1.45 : 1) * this.lena * colpo * h
    v = Math.hypot(av, la); if (v > 0) { const giu = (LAMA.attrito + LAMA.aria * v * v + gr + (v < 0.25 && !vuole ? 0.5 : 0)) * h, k = Math.max(0, v - giu) / v; av *= k; la *= k }
    this.vx = av * s + la * c; this.vz = -av * c + la * s; this.x += this.vx * h; this.z += this.vz * h
    const lean = limita(Math.atan(Math.hypot(this.vx, this.vz) * this.w * (1 - T) / G), -0.62, 0.62); this.piega += (lean - this.piega) * (1 - Math.exp(-h * 9))
  }
  /** Tocca qualcosa di fermo: n = verso che allontana. Per un attimo si spinge lungo il fianco e non contro. */
  tocca(nx, nz) { this.muro = 0.18; this.mx = nx; this.mz = nz }
  /** Un urto contro una sponda o un'altra persona: n = verso che allontana, lungo 1. Torna quanto forte (m/s). */
  rimbalza(nx, nz, resta = 0.25) { const q = this.vx * nx + this.vz * nz; if (q >= 0) return 0; this.vx -= nx * q * (1 + resta); this.vz -= nz * q * (1 + resta); return -q }
}

const posto = () => ({ x: 0, y: 0, z: 0, r: 0, rolla: 0, punta: 0 })
export const figura = () => ({ a: [0, 0, 0], busto: 0, rolla: 0, gira: 0, p: [posto(), posto()], m: [[0, 0, 0], [0, 0, 0]], peso: 0 })
/** Dove stanno i piedi e il corpo, nel sistema di chi pattina: x destra, y in su, z = avanti (positivo). Le quote dei piedi sono quelle della lama. alto: statura su 1,75. */
export function posaPattini(S, O, alto = 1) {
  const f = S.forza, T = S.traverso, pi = S.piega, v = S.v, corre = liscio(4.5, 8, v), fermo = 1 - liscio(0.15, 0.9, v), molla = tra(0.085, 0.195, Math.max(corre, f * 0.75)) * (1 - 0.8 * fermo) + 0.09 * T + 0.05 * S.sforzo, passo = Math.cos((S.fase + 0.5) * 2 * Math.PI) /* +1 il peso è tutto sul destro, −1 sul sinistro */, vivo = Math.sin(S.t * 0.83) * 0.6 + Math.sin(S.t * 0.47 + 1.3) * 0.4, fiato = Math.sin(S.t * 1.75), quieto = Math.max(fermo, 0.75 * (1 - liscio(0, 0.35, f)) * (1 - T)) /* chi si lascia scivolare cerca l'equilibrio, non è una statua */, sx = 0.088 * f * passo * (1 - T) + (0.022 * quieto + 0.022 * fermo + 0.028 * Math.max(0, quieto - fermo)) * vivo
  for (const i of [0, 1]) {
    const l = i ? 1 : -1, u = frac(S.fase + (i ? 0.5 : 0)), P = O.p[i]
    // u: 0 il piede si posa sotto il corpo · 0,2–0,55 spinge di fianco e indietro · 0,58–1 torna raccolto, radente
    const via = liscio(0.16, 0.52, u) * (1 - liscio(0.6, 0.93, u)), torna = liscio(0.57, 0.7, u) * (1 - liscio(0.86, 1, u)), incrocia = limita(-l * Math.sign(S.curva), 0, 1) * liscio(0.6, 1.6, Math.abs(S.curva)) * liscio(2.2, 4, v) // in curva il piede di fuori passa davanti all'altro
    const largo = 0.098 + 0.43 * f * via * (1 - 0.4 * incrocia) - 0.2 * f * incrocia * torna, dietro = 0.27 * f * via - 0.13 * f * (liscio(0.78, 1, u) + 1 - liscio(0, 0.34, u)) * (1 - via) /* si posa avanti e scorre sotto il corpo */ + (1 - f) * l * 0.045 * (1 - fermo)
    P.x = l * largo; P.z = -dietro; P.y = f * torna * (0.085 + 0.05 * corre + 0.04 * incrocia); P.r = l * (0.10 + f * 0.42 * via) * (1 - 0.7 * corre * (1 - via)); P.rolla = pi - l * 0.2 * f * via; P.punta = f * (0.34 * torna - 0.1 * (liscio(0.86, 1, u) + 1 - liscio(0, 0.14, u)))
    if (T > 0) { P.x = tra(P.x, l * 0.17, T); P.z = tra(P.z, l * S.lato * 0.13, T); P.y *= 1 - T; P.r = tra(P.r, 0, T); P.rolla = tra(P.rolla, -S.lato * 0.36, T); P.punta *= 1 - T }
  }
  // il bacino: sopra il piede che porta, giù sulle ginocchia, e spostato quanto serve all'inclinazione
  const h = 0.93 - molla; { const q = fermo * Math.sin(S.t * 0.41) * 0.035; O.p[0].z += q; O.p[1].z -= q } /* da fermi le lame scorrono un poco: nessuno sta inchiodato sul ghiaccio */ O.peso = sx; O.a[0] = sx + Math.sin(pi) * h * 0.86 - T * S.lato * 0.3 * liscio(0.6, 4, v); O.a[1] = h * tra(1, Math.cos(pi), 0.9) - 0.03 * T + 0.022 * f * Math.cos(S.fase * 4 * Math.PI + 2.4) + 0.003 * fiato * quieto; O.a[2] = -0.05 - 0.10 * Math.max(corre, 0.5 * f) - 0.02 * T
  O.busto = tra(0.09, 0.24, liscio(0.3, 3, v)) + 0.42 * corre * (0.4 + 0.6 * f) + 0.22 * f + 0.16 * S.sforzo + 0.012 * fiato * quieto + 0.03 * vivo * (quieto - fermo); O.rolla = pi * 0.8 - T * S.lato * 0.12 + 0.075 * f * passo * (1 - T) + (0.02 * quieto + 0.032 * Math.max(0, quieto - fermo)) * vivo; O.gira = -0.24 * f * Math.cos(S.fase * 2 * Math.PI) - T * S.lato * 0.55 + S.torce + (0.05 * quieto + 0.06 * fermo) * vivo + 0.07 * Math.sin(S.t * 0.61) * (quieto - fermo)
  // le braccia: larghe per l'equilibrio, opposte alle gambe quando si spinge
  const b = Math.cos(S.fase * 2 * Math.PI)
  for (const i of [0, 1]) { const l = i ? 1 : -1, o = i ? 1 : -1, d = f * b * o; O.m[i][0] = O.a[0] + l * (0.29 + 0.05 * (1 - fermo) + 0.07 * T - 0.10 * Math.max(0, d)); O.m[i][1] = O.a[1] + 0.05 + 0.07 * (1 - fermo) + 0.1 * Math.max(0, d) + 0.1 * T + l * pi * 0.25 + 0.06 * (quieto - fermo) * Math.sin(S.t * 1.13 + i * 2.1); O.m[i][2] = O.a[2] + 0.18 + 0.36 * d + 0.18 * O.busto + 0.1 * T + (0.008 * fiato + 0.035 * Math.sin(S.t * 0.7 + i * 1.9)) * fermo + 0.04 * (quieto - fermo) * Math.sin(S.t * 0.9 + i * 1.7) }
  if (alto !== 1) { for (const q of [O.a, O.m[0], O.m[1]]) for (let j = 0; j < 3; j++) q[j] *= alto; for (const q of O.p) { q.x *= alto; q.z *= alto } }
  return O
}
