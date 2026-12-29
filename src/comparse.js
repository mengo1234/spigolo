// Le persone della storia e degli incontri, senza grafica: dove sono, cosa fanno, a chi guardano, cosa dicono.
// Chi le disegna è attori.js. Le prove le muovono da sole, senza schermo.
const limita = (x, a, b) => Math.min(b, Math.max(a, x))
export const verso = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a))
/** Un punto della via con la sua direzione: { x, z, tx, tz }. `l` = metri a sinistra (−) o a destra (+) del centro. */
export function posto(via, s, l = 0) {
  const [x, z] = via.p(s), [a, b] = via.p(s + 3), [c, e] = via.p(s - 3), L = Math.hypot(a - c, b - e) || 1, tx = (a - c) / L, tz = (b - e) / L
  return { x: x - tz * l, z: z + tx * l, tx, tz }
}
/** Dove sei lungo la via: { s, l } (l + a destra). `da` è l'ultima posizione nota: si cerca lì attorno, così gli incroci non confondono. */
export function lungo(via, x, z, da = null, avanti = 60, dietro = 40) {
  let s0 = 0, meglio = 1e9
  const cerca = (a, b, passo) => { for (let s = Math.max(0, a); s <= Math.min(via.lunga, b); s += passo) { const [px, pz] = via.p(s), d = (px - x) ** 2 + (pz - z) ** 2; if (d < meglio) { meglio = d; s0 = s } } }
  if (da === null) cerca(0, via.lunga, 12); else cerca(da - dietro, da + avanti, 6)
  const c = s0; cerca(c - 8, c + 8, 1)
  const P = posto(via, s0); return { s: limita(s0 + (x - P.x) * P.tx + (z - P.z) * P.tz, 0, via.lunga), l: (x - P.x) * -P.tz + (z - P.z) * P.tx, tx: P.tx, tz: P.tz }
}

/** Quanto dura una frase detta con quel ritmo. */
export const durata = (testo, ritmo = 1) => limita(0.7 + testo.length / (15.5 * ritmo), 1.3, 20)

let conta = 0
export class Comparsa {
  /** chi: una scheda di personaggi.js. fa: 'fermo' | 'scia' | 'caduto' | 'seduto' | 'frena' */
  constructor(chi, { x = 0, z = 0, rotta = 0, fa = 'fermo', ...resto } = {}) {
    Object.assign(this, { n: ++conta, chi, x, z, rotta, fa, v: 0, spigolo: 0, y: null, t: 0, gesto: null, detto: null, guarda: null, gira: null, umore: { sorriso: 0, rabbia: 0, triste: 0, stupore: 0 }, bastoni: 'neve', cosa: null, visibile: true, giu: 0, lato: 1, via: null, s: 0, curva: 0 }, resto)
  }
  dice(testo, dura = durata(testo, this.chi.voce?.ritmo), lingua) { this.detto = { testo, t: 0, dura, lingua }; return dura }
  /** Un gesto con un nome (vedi GESTI in attori.js). `v`: di quanto è girata la cosa indicata, in radianti a destra. */
  fai(nome, dura = 1.6, v = 0) { this.gesto = { nome, t: 0, dura, v } }
  senti(u = {}) { this.umore = { sorriso: 0, rabbia: 0, triste: 0, stupore: 0, ...u } }
  siGira(x, z) { this.gira = Math.atan2(x - this.x, -(z - this.z)) }
  /** Scende lungo una via. v può essere un numero o una funzione della distanza percorsa. */
  segui(via, { s = 0, v = 8, amp = 3, onda = 34, scarto = 0, fase = 0 } = {}) { Object.assign(this, { fa: 'scia', via, s, vuole: v, amp, onda, scarto, fase, bastoni: 'mano', scatto: undefined, volta: 0, attende: false }); this.v = Math.max(this.v, typeof v === 'number' ? v * 0.6 : 3); this.mettiti() }
  cade(causa = 'busto', lato = 1) { this.fa = 'caduto'; this.giu = 0; this.causa = causa; this.lato = lato; this.v0 = this.v }
  laterale(s) { return this.scarto + this.amp * Math.sin(s * 6.283 / this.onda + this.fase) }
  mettiti() {
    const l = this.laterale(this.s), P = posto(this.via, this.s, l), k = 6.283 / this.onda, a = this.s * k + this.fase, dl = this.amp * k * Math.cos(a), c = -this.amp * k * k * Math.sin(a)
    this.x = P.x; this.z = P.z; this.l = l; this.rotta = Math.atan2(P.tx, -P.tz) + Math.atan(dl) + (this.volta ?? 0); this.meta = limita(Math.atan(this.v * this.v * c / 9.81) * 74, -52, 52)
  }
  passo(dt) {
    this.t += dt
    if (this.gesto && (this.gesto.t += dt) > this.gesto.dura) this.gesto = null
    if (this.detto && (this.detto.t += dt) > this.detto.dura) this.detto = null
    if (this.fa === 'scia' && this.via) {
      const vuole = typeof this.vuole === 'function' ? this.vuole(this) : this.vuole
      this.v += limita(vuole - this.v, -5.5 * dt, (this.scatto ?? 2.6) * dt); this.s = Math.min(this.via.lunga, this.s + this.v * dt); this.mettiti(); this.spigolo += (this.meta - this.spigolo) * Math.min(1, dt * 9)
      this.frena = vuole < this.v - 0.4 || this.v < 1.2 ? 1 : 0
    } else if (this.fa === 'caduto') { // scivola ancora un po', poi si rialza
      this.giu += dt; this.v = Math.max(0, (this.v0 ?? 0) * (1 - this.giu / 1.1)); this.x += Math.sin(this.rotta) * this.v * dt; this.z -= Math.cos(this.rotta) * this.v * dt
      if (this.giu > 3.4) { this.fa = 'fermo'; this.spigolo = 0; this.v = 0; this.giu = 0 }
    } else if (this.fa !== 'scia') {
      this.v = 0; this.spigolo += -this.spigolo * Math.min(1, dt * 6)
      if (this.gira !== null) { const q = verso(this.rotta, this.gira); this.rotta += limita(q, -2.6 * dt, 2.6 * dt); this.passetti = Math.abs(q) > 0.05 ? 1 : 0; if (!this.passetti) this.gira = null } else this.passetti = 0
    }
  }
}
