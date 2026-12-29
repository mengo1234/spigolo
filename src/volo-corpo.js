// Il corpo nei salti, dallo stacco all'atterraggio. I trick dicono dove si vuole arrivare; qui ogni parte ci arriva col suo peso:
// la testa prima di tutti, poi spalle e braccia, il bacino e gli attrezzi dopo. Ogni parte ha posto e velocità e non può saltare.
// Solo quello che si vede: punti, tasti e caduta non passano di qui.
import { limita } from './corpo.js'

export const dolce = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
/** Una botta che sale fino a `picco` secondi e poi si spegne: 0 → 1 → 0. */
export const botta = (t, picco) => (t <= 0 ? 0 : t / picco * Math.exp(1 - t / picco))
const unito = (v) => { const l = Math.hypot(...v) || 1; return v.map((q) => q / l) }

/** Una fila di numeri che insegue una mira con smorzamento giusto. w: prontezza (1/s). */
export class Molla {
  constructor(w) { this.w = w; this.x = null; this.v = null }
  metti(x) { this.x = [...x]; this.v = x.map(() => 0) }
  /** Fuori dal salto: sta sulla posa e ne ricorda la velocità, così lo stacco parte già in movimento. */
  segue(x, dt) { if (!this.x) return this.metti(x); for (let i = 0; i < x.length; i++) { const v = dt > 0 ? (x[i] - this.x[i]) / dt : 0; this.v[i] += (v - this.v[i]) * 0.5; this.x[i] = x[i] } }
  va(mira, dt, w = this.w) {
    if (!this.x) this.metti(mira); const e = Math.exp(-w * dt)
    for (let i = 0; i < mira.length; i++) { const d = this.x[i] - mira[i], q = (this.v[i] + w * d) * dt; this.x[i] = mira[i] + (d + q) * e; this.v[i] = (this.v[i] - w * q) * e }
    return this.x
  }
}

/** Il ritmo di un salto, uguale per sci e tavola: a che punto siamo, quanto si gira, com'è andata. */
export class Ritmo {
  constructor() { this.k = 0; this.dopo = 9; this.lento = 0; this.salti = 0; this.male = 0; this.forza = 0; this.era = false; this.stile = { ampio: 1, lato: 1, fase: 0 } }
  passo(d, T, p, dt) {
    const a = +d.aria || 0; this.t = (this.t ?? 0) + dt
    if (a && !this.era) { const n = ++this.salti, c = (q) => { const v = Math.sin((n + (d.guardia === 'goofy' ? 0.5 : 0)) * q) * 43758.5; return v - Math.floor(v) }; this.stile = { ampio: 0.9 + 0.2 * c(12.9), lato: c(78.2) > 0.5 ? 1 : -1, fase: 6.28 * c(39.3) }; this.male = 0; this.lungo = 0; this.errore = 0 }
    if (!a && this.era) { this.dopo = 0; this.forza = dolce(0.25, 0.9, this.lungo) * limita((d.tonfo?.vn ?? 3) / 6, 0.35, 1.1); const storto = Math.abs(T?.resto ?? 0); this.male = limita(Math.max(T?.sbanda ?? 0, storto * 1.1, d.sbando ?? 0, 0.6 * (this.errore ?? 0) /* chi ha sbagliato in aria arriva scomposto */), 0, 1); this.verso = Math.sign(T?.resto || T?.latoS || 1) }
    else if (!a) { this.dopo += dt; if (this.dopo < 0.12) this.male = Math.max(this.male, limita(T?.sbanda ?? 0, 0, 1), limita(Math.abs(T?.resto ?? 0) * 1.1, 0, 1)) }
    if (a) this.errore = Math.max(this.errore ?? 0, limita(T?.sbanda ?? 0, 0, 1)); this.era = !!a; if (a) this.lungo = Math.max(this.lungo ?? 0, a + (p.tocca ?? 0))
    this.fretta = limita(1.25 / Math.max(0.5, this.lungo ?? 1.25), 1, 1.5) // salto corto: alla presa si va più svelti
    this.aria = a; this.tocca = a ? p.tocca ?? 1 : 0; this.grande = a ? dolce(0.35, 0.75, this.lungo) : 0
    this.carica = a ? 0 : limita(d.carica ?? 0, 0, 1)
    this.pop = a ? this.grande * (1 - dolce(0.1, 0.32, a)) : 0; this.cerca = this.grande * (1 - dolce(0.12, 0.42, this.tocca)) * dolce(0.15, 0.3, a); this.pieno = this.grande * (1 - this.pop) * (1 - this.cerca)
    // il giro: le spalle vanno come il comando, bacino e attrezzi un attimo dopo; quando si frena passano avanti loro
    const w = a ? (d.attrezzo === 'tavola' ? d.gira ?? 0 : T?.w ?? 0) : 0; this.lento += (w - this.lento) * (1 - Math.exp(-dt * 6)); this.w = w; this.gira = limita(Math.abs(w) / 5, 0, 1)
    this.guida = limita((w - this.lento) / 3.2, -1, 1) + limita(w / 7, -1, 1) * 0.3
    const attivo = a || this.carica > 0 || T || this.dopo < 0.75; this.k = d.caduta ? Math.max(0, this.k - dt / 0.2) : attivo ? 1 : Math.max(0, this.k - dt / 0.45)
    this.barcolla = this.male * Math.exp(-this.dopo * 2.3) * (a ? 0 : 1)
    return this
  }
}

// ── Le braccia di chi salta con gli sci: destra, sinistra è lo specchio. [x fuori, y su, z avanti]
const POSE = {
  carica: [[0.42, -0.74, -0.52], [0.16, -0.62, 0.62]], spinta: [[0.52, -0.3, 0.8], [0.2, 0.42, 0.88]], aria: [[0.8, -0.42, 0.3], [0.5, 0.05, 0.84]],
  cerca: [[0.66, -0.5, 0.56], [0.3, -0.04, 0.95]], chiuse: [[0.4, -0.8, 0.42], [-0.36, 0.06, 0.93]],
}
const mischia = (B, P, k) => { if (k <= 0) return; for (const [l, f] of [['S', -1], ['D', 1]]) for (const [n, j] of [['sopra', 0], ['sotto', 1]]) { const v = B[n + l], m = P[j]; v[0] += (f * m[0] - v[0]) * k; v[1] += (m[1] - v[1]) * k; v[2] += (m[2] - v[2]) * k } }

/** Quello che fa il corpo di per sé in un salto con gli sci, prima delle figure: carica, spinta, equilibrio, giro, ricerca della neve, assorbimento. */
export function gestoSci(p, R, T) {
  const o = { ...p, braccia: Object.fromEntries(Object.entries(p.braccia).map(([n, v]) => [n, [...v]])) }, B = o.braccia, { carica: c, pop, cerca, pieno, dopo, forza, stile, guida, w } = R, som = (n, v) => { o[n] = (o[n] ?? 0) + v }
  if (R.k <= 0) return o
  mischia(B, POSE.carica, c * 0.85); mischia(B, POSE.spinta, pop); mischia(B, POSE.aria, pieno); mischia(B, POSE.cerca, cerca)
  if (pieno > 0) for (const [l, f] of [['S', -1], ['D', 1]]) { const s = Math.sin(R.t * 3.1 + stile.fase + f * 0.9) * 0.13 * stile.ampio * pieno; B['sopra' + l][1] += s + 0.12 * f * stile.lato * pieno; B['sotto' + l][1] += s * 1.4; B['sopra' + l][2] -= 0.1 * f * stile.lato * pieno }
  som('piega', 8 * c - 16 * pop); som('bustoAvanti', 12 * c - 8 * pop); som('avanti', 4 * c + 3 * pop); som('testaS', 10 * c + 6 * pop - 9 * cerca)
  if (R.aria) { // avvitarsi: le braccia spazzano dalla parte del giro, si chiudono e poi si riaprono per fermarsi
    const g = R.gira, v = Math.sign(w) || 1, sp = limita(guida, -1, 1); if (g > 0.02) {
      const stretto = g * dolce(0.18, 0.42, R.aria) * (1 - cerca); mischia(B, POSE.chiuse, stretto * 0.85); som('raccolta', 0.35 * stretto); som('piega', 14 * stretto)
      for (const [l, f] of [['S', -1], ['D', 1]]) { const q = sp * f; B['sopra' + l][2] -= 0.6 * q; B['sotto' + l][2] -= 0.2 * q; B['sopra' + l][0] -= f * 0.35 * Math.max(0, -q); B['sotto' + l][0] -= f * 0.35 * Math.max(0, -q) }
    }
    som('giroSpalle', -36 * sp); const manca = T?.angolo ? Math.round(T.angolo / 6.2832) * 6.2832 - T.angolo : 0, vede = Math.abs(manca) < 1.9 && Math.abs(T?.angolo ?? 0) > 3.4 ? dolce(1.9, 1.1, Math.abs(manca)) : 0
    som('testaG', g * 46 * v * (1 - vede) + limita(manca * 57.3, -62, 62) * vede); som('rollio', 7 * sp + 4 * g * v) // guarda dentro il giro, poi trova l'atterraggio e non lo molla
  }
  if (dopo < 1.6) { // prima cedono le caviglie, poi le ginocchia, poi il busto; le braccia scendono per ultime e risalgono
    const f = forza, cav = botta(dopo, 0.06), gin = botta(dopo, 0.12), bus = botta(dopo, 0.2), torna = botta(dopo - 0.18, 0.24); som('avanti', 7 * f * cav - 4 * f * bus); som('piega', 30 * f * gin); som('bustoAvanti', 17 * f * bus); som('testaS', 12 * f * bus)
    for (const [l, s] of [['S', -1], ['D', 1]]) { B['sopra' + l][1] += f * (0.42 * torna - 0.3 * bus); B['sopra' + l][0] += s * 0.4 * f * torna; B['sotto' + l][1] += f * (0.35 * torna - 0.35 * bus) }
  }
  const b = R.barcolla; if (b > 0.03) { // quasi giù: un braccio cerca in alto, l'altro in basso, si danno il cambio finché ci si raddrizza
    const s = R.verso ?? 1, a = R.dopo * 8.5; som('rollio', s * 15 * b * Math.cos(a * 0.62)); som('bustoAvanti', 14 * b * Math.sin(a * 0.5)); som('angolazione', -s * 13 * b * Math.cos(a * 0.62)); som(s > 0 ? 'alzaS' : 'alzaD', 0.12 * b * Math.max(0, Math.cos(a * 0.62)))
    for (const [l, f] of [['S', -1], ['D', 1]]) { const q = a + (f > 0 ? 2.2 : 0), m = [[0.86, 0.5 * Math.sin(q), 0.42 * Math.cos(q)], [0.72, 0.25 + 0.5 * Math.sin(q - 0.7), 0.45 * Math.cos(q - 0.7)]]; for (const [n, j] of [['sopra', 0], ['sotto', 1]]) { const z = B[n + l]; z[0] += (f * m[j][0] - z[0]) * b; z[1] += (m[j][1] - z[1]) * b; z[2] += (m[j][2] - z[2]) * b } }
  }
  return o
}

const PRONTE = { piega: 24, bustoAvanti: 16, base: 15, apre: 14, raccolta: 13, rollio: 11, beccheggio: 11, giroSpalle: 17, testaS: 20, testaG: 20, testaL: 18, angolazione: 13, avanti: 18, alzaS: 17, alzaD: 17, passoS: 14, passoD: 14 }, ARTI = { sopra: 17, sotto: 15 }
/** Dalla mira al corpo: ogni numero della posa passa dalla sua molla. Fuori dal salto la posa resta com'è. */
export class CorpoSci {
  constructor() { this.R = new Ritmo(); this.M = {}; this.presa = new Molla(17); this.presa.metti([0]); this.mano = new Molla(22); this.mano.metti([0]) }
  passo(p, mira, dt) {
    const k = this.R.k, out = { ...mira, braccia: {} }, uno = (n, v, w) => { const m = (this.M[n] ??= new Molla(w)); if (k <= 0) { m.segue(v, dt); return v } const x = m.va(v, dt); return v.map((q, i) => q + (x[i] - q) * dolce(0, 1, k)) }
    const base = (n) => (n === 'base' ? 1 : 0), q = { ...mira, passoS: mira.passi?.[0], passoD: mira.passi?.[1] }
    for (const n in PRONTE) { const v = uno(n, [q[n] ?? base(n)], PRONTE[n])[0]; if (q[n] !== undefined || Math.abs(v - base(n)) > 1e-5) q[n] = out[n] = v }
    if (q.passoS !== undefined || q.passoD !== undefined) out.passi = [q.passoS ?? 0, q.passoD ?? 0]; delete out.passoS; delete out.passoD
    for (const n in mira.braccia) out.braccia[n] = k > 0 ? unito(uno(n, unito(mira.braccia[n]), ARTI[n.slice(0, -1)])) : (uno(n, unito(mira.braccia[n]), ARTI[n.slice(0, -1)]), mira.braccia[n])
    return out
  }
}
/** Il corpo sulla tavola: le stesse molle sui pezzi di tavola-posa.js (bacino, busto, mani, gomiti, assetto della tavola, testa). */
export class CorpoTavola {
  constructor() { this.R = new Ritmo(); this.M = {}; this.presa = new Molla(17); this.presa.metti([0]); this.mano = new Molla(24); this.mano.metti([0]); this.quale = null }
  /** Il peso della presa, 0..1, e di quale: per cambiare presa la mano prima lascia, poi va sull'altra. */
  afferra(nome, vuole, dt) {
    const cambia = this.quale && nome && nome !== this.quale; if (!this.quale || (cambia && this.presa.x[0] < 0.12 && this.mano.x[0] < 0.07)) this.quale = nome ?? this.quale
    const m = nome && nome === this.quale ? vuole : 0, x = this.presa.va([m], dt, m > 0.5 ? 25 * this.R.fretta : cambia ? 40 : 14)[0]; this.arriva = dolce(0.02, 0.97, this.mano.va([m > 0.5 ? x : Math.min(x, this.mano.x[0])], dt, m > 0.5 ? 20 * this.R.fretta : cambia ? 36 : 26)[0]); return dolce(0.03, 0.95, x) // prima si china il corpo, poi arriva la mano
  }
  uno(n, v, w, dt) { const k = dolce(0, 1, this.R.k), m = (this.M[n] ??= new Molla(w)); if (k <= 0) { m.segue(v, dt); return v } const x = m.va(v, dt); return v.map((q, i) => q + (x[i] - q) * k) }
  /** La tavola e lo sguardo. */
  attrezzo(f, dt) { const uno = (n, v, w) => this.uno(n, v, w, dt); f.c = uno('c', f.c, 19); f.t = uno('t', f.t, 19); f.te = uno('te', f.te, 20); f.carica = uno('carica', [f.carica ?? 0], 30)[0]; f.punta = uno('punta', [f.punta ?? 0], 30)[0] }
  /** Il corpo, a presa già decisa: o ha i Vector3 di bacino (a), busto (su), petto (fr), mani, gomiti e ginocchia. */
  corpo(o, dt, mie) {
    const A = (v) => [v.x, v.y, v.z], B = (v, a) => v.set(a[0], a[1], a[2]), uno = (n, v, w) => this.uno(n, v, w, dt)
    const P = A(o.a).map((v, i) => v + A(o.su)[i] * 0.47), svelto = (6 + 30 * (this.R.fretta - 1)) * this.presa.x[0], a = uno('a', A(o.a), 18 + svelto), su = unito(uno('su', A(o.su), 15 + svelto)), dove = a.map((v, i) => v + su[i] * 0.47)
    // le mani stanno appese alle spalle: si inseguono rispetto al petto, non nello spazio
    for (const i of [0, 1]) { const m = uno('m' + i, A(o.m[i]).map((v, j) => v - P[j]), 14); if (!mie) B(o.m[i], m.map((v, j) => v + dove[j])); else B(o.m[i], A(o.m[i]).map((v, j) => v - P[j] + dove[j])); const g = uno('g' + i, A(o.g[i]), 14); if (!mie) B(o.g[i], g); B(o.gi[i], uno('gi' + i, A(o.gi[i]), 15)) }
    B(o.a, a); B(o.su, su); B(o.fr, uno('fr', A(o.fr), 15 + svelto)); o.fr.addScaledVector(o.su, -o.fr.dot(o.su)).normalize()
  }
}
/** Il gomito gira attorno alla linea spalla-mano, mai di colpo. g: dove dovrebbe puntare (cambiato sul posto); prima: dove stava, dalla spalla; asse: da spalla a mano. Tutti Vector3. */
export function gomitoPiano(g, prima, asse, dt, svelto = 8) {
  const d = asse.clone().normalize(), a = prima.clone().addScaledVector(d, -prima.dot(d)), b = g.clone().addScaledVector(d, -g.dot(d)), la = a.length(), lb = b.length(); if (la < 0.02) return
  if (lb < 0.12) { g.copy(a.divideScalar(la)); return } // fra due versi opposti non sa dove andare: resta dove sta
  a.divideScalar(la); b.divideScalar(lb); const v = Math.acos(limita(a.dot(b), -1, 1)), m = svelto * dt; if (v <= m) return
  const n = a.clone().cross(b); if (n.lengthSq() < 1e-6) n.copy(d); g.copy(a.applyAxisAngle(n.normalize(), m))
}
const CORPI = new WeakMap()
export const corpoDi = (d) => { let c = CORPI.get(d); if (!c) CORPI.set(d, c = new CorpoSci()); return c }
