// La pista che si rovina durante il giorno. Di mattina è liscia, appena battuta; col passare delle ore la gente porta via la neve dove gira
// e la ammucchia: prima mucchietti, poi gobbe vere, più alte sul ripido e ai lati. La sera passa il gatto e si ricomincia.
// La forma è una sola e non cambia: cresce. Sta su una griglia di 1,25 m, la stessa dei tasselli vicini, così gli sci toccano la neve che si vede.
import { limita } from './corpo.js'

export const PASSO = 1.25
const LATO = 16, W = LATO + 1 // nodi per lato di un quadretto della griglia
export const GOBBE = { uGobbe: { value: 0 } }
const liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const caso = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n) }
const rumore = (x, z) => { const i = Math.floor(x), j = Math.floor(z), a = liscio(0, 1, x - i), b = liscio(0, 1, z - j); return (caso(i, j) * (1 - a) + caso(i + 1, j) * a) * (1 - b) + (caso(i, j + 1) * (1 - a) + caso(i + 1, j + 1) * a) * b }

/** Quanto è rovinata la pista a un'ora del giorno, 0 … 1. */
const ORE = [[8.6, 0], [10, 0.12], [12, 0.42], [14, 0.74], [16, 1], [17.6, 1], [19.5, 0]]
export function rovina(h) {
  if (h <= ORE[0][0]) return 0
  for (let i = 1; i < ORE.length; i++) if (h < ORE[i][0]) { const [a, u] = ORE[i - 1], [b, v] = ORE[i]; return u + (v - u) * (h - a) / (b - a) }
  return 0
}

export class Gobbe {
  /** ap: chi sa quota (grezza), piste e spiazzi. */
  constructor(ap) { this.ap = ap; this.k = null; this.carte = new Map(); this.piane = []; this.p = {}; this.U = GOBBE }

  /** Quanto è alta qui la neve smossa a fine giornata, in metri (può essere sotto zero: la conca fra due gobbe). */
  forma(x, z) {
    const M = this.ap, m = M.piste.vicina(x, z, this.p).margine; if (m <= 0.4) return 0
    let quanto = liscio(0.4, 3.2, m) * M.lontanoDaStazioni(x, z); for (const [px, pz, r] of this.piane) { const d = Math.hypot(x - px, z - pz); if (d < r * 1.6) quanto *= liscio(r, r * 1.6, d) }
    if (quanto <= 0.001) return 0
    const e = 6, ripido = liscio(0.07, 0.27, Math.hypot(M.grezza(x + e, z) - M.grezza(x - e, z), M.grezza(x, z + e) - M.grezza(x, z - e)) / (2 * e))
    const a = x + 5.2 * (rumore(x / 12, z / 12) - 0.5) + 1.9 * (rumore(x / 4.7 + 9, z / 4.7) - 0.5), b = z + 5.2 * (rumore(x / 12 + 40, z / 12) - 0.5) + 1.9 * (rumore(x / 4.7, z / 4.7 + 21) - 0.5)
    const tondo = Math.pow(0.5 + 0.5 * Math.cos(a * Math.PI / 3.1) * Math.cos(b * Math.PI / 3.1), 0.9) // cime sfalsate, a quattro metri e mezzo una dall'altra
    const zona = 0.6 + 0.6 * liscio(0.25, 0.75, rumore(x / 41 + 5, z / 41)), lato = 1 + 0.25 * (1 - liscio(2, 8, m)) // qui è passata più gente, là meno; ai bordi la neve si accumula
    const h = quanto * ((0.34 + 0.76 * ripido) * zona * lato * (tondo - 0.5) + (0.16 + 0.1 * ripido) * zona * (rumore(x / 2.6, z / 2.6) - 0.5))
    return 0.55 * Math.tanh(h / 0.55) // mai oltre mezzo metro sopra o sotto
  }
  nodo(i, j) {
    const I = Math.floor(i / LATO), J = Math.floor(j / LATO), k = I * 8192 + J; let c = this.carte.get(k)
    if (!c) { if (this.carte.size > 6000) this.carte.clear(); c = new Float32Array(W * W).fill(NaN); this.carte.set(k, c) }
    const n = (j - J * LATO) * W + i - I * LATO; let h = c[n]; if (h !== h) h = c[n] = this.forma(this.ap.min[0] + i * PASSO, this.ap.min[1] + j * PASSO); return h
  }
  /** La forma piena, con le stesse facce dei tasselli disegnati. */
  piena(x, z) {
    const u = (x - this.ap.min[0]) / PASSO, v = (z - this.ap.min[1]) / PASSO, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j
    return a + b < 1 ? this.nodo(i, j) * (1 - a - b) + this.nodo(i + 1, j) * a + this.nodo(i, j + 1) * b : this.nodo(i + 1, j + 1) * (a + b - 1) + this.nodo(i, j + 1) * (1 - a) + this.nodo(i + 1, j) * (1 - b)
  }
  /** Quanto alzano la neve adesso. */
  alza(x, z) { return this.k > 0.002 ? this.piena(x, z) * this.k : 0 }
  /** Quello che sentono le gambe di chi scia: su che gobba è (metri sopra o sotto il piano della pista) e quanto sale davanti (gradi), con un attimo di morbidezza. */
  sotto(d, dt) {
    const s = Math.sin(d.rotta), c = -Math.cos(d.rotta), o = d.onda ??= { h: 0, su: 0 }, k = 1 - Math.exp(-dt * 22), via = d.aria || d.caduta ? 0 : 1
    o.h += (via * this.alza(d.x + s * 0.25, d.z + c * 0.25) - o.h) * (via ? k : k * 0.4); o.su += (via * Math.atan((this.alza(d.x + s * 0.7, d.z + c * 0.7) - this.alza(d.x - s * 0.7, d.z - c * 0.7)) / 1.4) * 57.3 - o.su) * (via ? k : k * 0.4); return o
  }
  /** Per i vertici di un tassello: altezza e pendenza nel nodo più vicino. */
  dati(x, z, v, n) { const i = Math.round((x - this.ap.min[0]) / PASSO), j = Math.round((z - this.ap.min[1]) / PASSO); v[n] = this.nodo(i, j); v[n + 1] = (this.nodo(i + 1, j) - this.nodo(i - 1, j)) / (2 * PASSO); v[n + 2] = (this.nodo(i, j + 1) - this.nodo(i, j - 1)) / (2 * PASSO) }
  /** Qui resta piano (una pedana, una partenza). */
  spiana(x, z, r) { this.piane.push([x, z, r]); this.carte.clear() }
  /** L'ora va avanti: la neve sale piano, anche quando il tempo salta. */
  aggiorna(ora, dt) { const q = rovina(ora); this.k = this.k === null ? q : this.k + limita(q - this.k, -dt * 0.2, dt * 0.2); GOBBE.uGobbe.value = this.k; const m = this.ap.mossa; if (m) { if (Math.abs(this.k - (this.kVisto ??= this.k)) > 0.03) { this.kVisto = this.k; m.rimisura() } m.rimisuraUno() } }
}

/** Nei vertici della neve: la gobba sale, e la sua pendenza piega la luce. Da lontano resta solo la luce. */
export const GLSL_GOBBE = /* glsl */`
  attribute vec3 gobba; uniform float uGobbe;
  float gobbaSu_(vec3 p){ return uGobbe*(1.-smoothstep(105.,150.,distance(p,cameraPosition))); }`

/** Da lontano i vertici sono radi: le gobbe si calcolano nel pixel, sparse e una diversa dall'altra (una scacchiera regolare di sbieco diventa a righe).
 *  Dove un pixel copre già mezza gobba non si disegnano più una per una: restano ondulazioni larghe e irregolari. Torna altezza e pendenza (come `gobba`). */
export const GLSL_GOBBE_LONTANE = /* glsl */`
  float gobbaForma_(vec2 p, float fitto){
    vec4 w=texture2D(uRumore,p/83.), u=texture2D(uRumore,p.yx/51.+.37); vec2 q=p+15.*(w.rg-.5)+7.*(u.ba-.5); vec2 c=cos(q*1.01342);
    float sola=(pow(max(0.,.5+.5*c.x*c.y),.9)-.5)*clamp(1.+3.4*(texture2D(uRumore,p/29.+.61).r-.5),.15,1.9);          // ognuna alta a modo suo
    float onda=1.5*(texture2D(uRumore,p/67.+.13).g-.5)+.9*(u.r-.5);
    return mix(onda,sola,fitto); }
  vec3 gobbeLontane_(vec2 p, float ripido, float quanto){
    float passo=max(length(dFdx(p)),length(dFdy(p))); if(quanto<.004) return vec3(0.);
    float fitto=1.-smoothstep(.3,1.15,passo), A=(.34+.76*smoothstep(.07,.27,ripido))*smoothstep(.36,.60,texture2D(uRumore,p/210.).b+.08)*quanto*mix(.55,1.,fitto), e=max(.6,passo*.6);
    float h=gobbaForma_(p,fitto); return A*vec3(h,(gobbaForma_(p+vec2(e,0.),fitto)-h)/e,(gobbaForma_(p+vec2(0.,e),fitto)-h)/e); }`
