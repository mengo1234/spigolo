// Il corpo di chi va a piedi con gli scarponi: dove poggiano i piedi (fermi sulla neve finché reggono il peso) e il resto del corpo sopra.
// Busto, testa e braccia vengono dai passi di persone vere (passi-veri.js); i piedi li mette questo file, perché devono seguire la neve e i comandi.
// Tutto finisce in un fotogramma di corpo intero, lo stesso formato di caduta.js: x a destra, y in su, −z avanti.
import { limita } from './corpo.js'
import { passo as passoVero } from './passi-veri.js'

const PI2 = Math.PI * 2, R = Math.PI / 180, SUOLA = 0.074
export const liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const tra = (a, b, k) => a + (b - a) * k, frac = (v) => v - Math.floor(v), quota = (a, b) => a > 0.999 ? 1 : limita((b - a) / (1 - a), 0, 1), giro = (a) => Math.atan2(Math.sin(a), Math.cos(a))
export const misto = (a, b, k) => { for (let i = 0; i < a.length; i++) a[i] += (b[i] - a[i]) * k; return a }
/** Secondi per due passi e parte del ciclo con il piede a terra. Gli scarponi rigidi accorciano il passo: si va di ritmo. */
export const cadenza = (v) => 1 / (0.72 + 0.23 * Math.min(v, 5))
export const aTerraPer = (v) => tra(0.6, 0.34, liscio(1.9, 3.1, v))

/** I due piedi sul mondo. */
export class Passi {
  constructor() { this.fase = 0; this.p = [0, 1].map(() => ({ x: 0, z: 0, r: 0, su: 0, becco: 0, giu: true, t: 1, striscia: 0 })) }
  /** Il posto di riposo del piede i. */
  casa(i, o, largo, avanti = 0) { const l = (i ? 1 : -1) * (largo + (o.rigido ? 0.028 : 0)), c = Math.cos(o.rotta), s = Math.sin(o.rotta); return [o.x + c * l + s * avanti, o.z + s * l - c * avanti, o.rotta + (i ? 1 : -1) * (o.rigido ? 0.16 : 0.13)] }
  metti(o) { this.fase = 0; for (const i of [0, 1]) { const f = this.p[i]; [f.x, f.z, f.r] = this.casa(i, o, 0.115); f.su = f.becco = 0; f.giu = true; f.t = 1 } }
  /** o: { x, z, rotta, vx, vz, v, alza (in più nella fresca), guardia (0..1 piedi da pugile), w (quanto gira il corpo, rad/s), manca (quanto gli manca da girare) }. tocca(i, piede): un piede si è posato. */
  passo(dt, o, tocca) {
    const { v } = o, w = o.w ?? 0, co = liscio(1.9, 3.1, v), T = cadenza(v), s = aTerraPer(v), A = v * T * s / 2, largo = o.rigido ? tra(0.142, 0.118, co) : tra(0.105, 0.075, co) /* con gli scarponi da sci si cammina a gambe larghe: in fila si toccherebbero */, fermo = v < 0.14
    if (Math.hypot(this.p[0].x - o.x, this.p[0].z - o.z) > 1.6 || Math.hypot(this.p[1].x - o.x, this.p[1].z - o.z) > 1.6) this.metti(o)
    // di quanto avrà girato il corpo fra t secondi, senza passare la direzione che cerca
    this.acc = (this.acc ?? 0) + (limita((v - (this.v ?? v)) / Math.max(dt, 1e-4), -11, 8) - (this.acc ?? 0)) * Math.min(1, dt * 20); this.v = v // chi frena posa il piede più vicino, chi parte più avanti
    const manca = o.manca ?? w * 9, girera = (t) => { const g = w * t; return Math.abs(g) < Math.abs(manca) || g * manca < 0 ? g : manca }
    if (fermo) { // da fermi i piedi restano dove sono; se il corpo si gira o si sposta, un passetto alla volta: apre il piede dalla parte in cui si gira, l'altro lo raggiunge
      const q = o.guardia ?? 0, svelto = 0.28 - 0.095 * Math.min(1, Math.abs(w) / 3), L = [0, 0]; this.fermo = true
      for (const i of [0, 1]) {
        const f = this.p[i], [x, z, r] = this.casa(i, o, tra(0.115, 0.15, q), q * (i ? -0.17 : 0.2)); if (f.t >= 1) { if (!f.giu) { f.giu = true; tocca?.(i, f, v) } L[i] = Math.hypot(f.x - x, f.z - z) + 0.32 * Math.abs(giro(f.r - r)) + (w * (i ? 1 : -1) > 0.4 ? 0.05 : 0) }
      }
      const chi = L[1] > L[0] ? 1 : 0
      for (const i of [0, 1]) {
        const f = this.p[i], altro = this.p[1 - i]
        if (f.t >= 1) { if (i === chi && L[i] > 0.12 && altro.t >= 1) { f.t = 0; f.giu = false } else { this.perno(f, o); f.su = Math.max(0, f.su - dt * (f.su * 16 + 0.02)); f.becco -= Math.sign(f.becco) * Math.min(Math.abs(f.becco), dt * (Math.abs(f.becco) * 13 + 0.05)) } }
        if (f.t < 1) {
          const t0 = f.t, resta = (1 - t0) * svelto, avanza = girera(resta + svelto * 0.55), [x, z, r] = this.casa(i, { x: o.x, z: o.z, rigido: o.rigido, rotta: o.rotta + limita(avanza, -0.95, 0.95) }, tra(0.115, 0.15, q), q * (i ? -0.17 : 0.2))
          f.t = Math.min(1, t0 + dt / svelto); const k = quota(liscio(0, 1, t0), liscio(0, 1, f.t)); f.x += (x - f.x) * k; f.z += (z - f.z) * k; f.r += giro(r - f.r) * k; const e = Math.min(1, dt * 16); f.su += ((0.055 + 0.7 * (o.alza ?? 0)) * Math.sin(Math.PI * f.t) - f.su) * e; f.becco += (-0.16 * Math.sin(Math.PI * f.t) - f.becco) * e
        }
      }
      return
    }
    if (this.fermo) { // si riparte: prosegue il piede che era già in aria; se no quello rimasto dietro, o quello dalla parte in cui si gira
      this.fermo = false; const su = this.p.findIndex((f) => f.t < 1), dietro = (f) => (f.x - o.x) * o.vx + (f.z - o.z) * o.vz, d = dietro(this.p[0]) - dietro(this.p[1])
      this.fase = su >= 0 ? frac(s + (1 - s) * this.p[su].t - su * 0.5) : frac(s * 0.42 + 0.5 - (Math.abs(d) > 0.05 * v ? (d > 0 ? 1 : 0) : manca < 0 ? 0 : 1) * 0.5)
    }
    const ux = o.vx / v, uz = o.vz / v; let ritmo = 1 + 0.32 * Math.min(5, Math.abs(w)) * (1 - liscio(0.5, 1.8, v)) // chi gira quasi sul posto fa passi fitti
    for (const i of [0, 1]) { const f = this.p[i], u = frac(this.fase + i * 0.5); if (f.giu && u < s && u > s * 0.4) { const x = o.x - f.x, z = o.z - f.z; if (x * ux + z * uz > 0) ritmo = Math.max(ritmo, 1 + limita((Math.hypot(x, z) - A * Math.hypot(ux, uz) * 1.12 - 0.17) * 9, 0, 1.6)) } } // la gamba rimasta indietro non si allunga: si fa prima il passo
    const f0 = this.fase, df = dt / T * ritmo; this.fase = frac(f0 + df)
    for (const i of [0, 1]) {
      const f = this.p[i], u = frac(this.fase + i * 0.5)
      if (u < s) { // regge il peso: fermo sulla neve. Il tallone si stacca alla fine
        if (!f.giu) { f.giu = true; f.t = 1; tocca?.(i, f, v) } this.perno(f, o)
        f.su += -f.su * Math.min(1, dt * 40); const q = u / s, b = 0.2 * (1 - co) * (1 - liscio(0, 0.18, q)) - tra(0.3, 0.42, co) * liscio(0.66, 1, q); f.becco += (b - f.becco) * Math.min(1, dt * 30)
      } else {
        // il piede va dove il corpo sarà quando si posa: la strada curva col corpo, e la punta guarda già un po' dentro la curva
        const r = (u - s) / (1 - s), r0 = f.giu ? 0 : Math.max(0, r - df / (1 - s)), resta = (1 - r) * (1 - s) * T / ritmo, g = girera(resta), c = Math.cos(g / 2), n = Math.sin(g / 2), C = Math.cos(g), N = Math.sin(g), oltre = limita(girera(resta + s * T / ritmo * 0.45), -0.95, 0.95)
        f.giu = false; f.t = r; const m = limita(1 + this.acc * resta / (2 * v), 0.35, 1.5) * resta, B = A * limita(1 + this.acc * resta / v, 0.3, 1.2), X = o.x + (o.vx * c - o.vz * n) * m, Z = o.z + (o.vz * c + o.vx * n) * m, a = o.rotta + g, ca = Math.cos(a), sa = Math.sin(a), l = i ? 1 : -1, altro = this.p[1 - i]
        let lato = l * largo; if (altro.giu) { const suo = (altro.x - X) * ca + (altro.z - Z) * sa; lato += l * limita(tra(0.11, 0.07, co) - l * (lato - suo), 0, 0.09) } // non si pesta l'altro piede
        let x = X + ca * lato + (ux * C - uz * N) * B, z = Z + sa * lato + (uz * C + ux * N) * B
        if (altro.giu) { const co_ = Math.cos(o.rotta), si = Math.sin(o.rotta), m = limita(0.05 - l * ((x - altro.x) * co_ + (z - altro.z) * si), 0, 0.3) * l; x += co_ * m; z += si * m } // né si incrociano le gambe adesso, se la curva è cambiata a metà passo
        const onda = (r) => r * r * (3 - 2 * r) * 0.7 + 0.3 * r, k = quota(onda(r0), onda(r))
        f.x += (x - f.x) * k; f.z += (z - f.z) * k; f.r += giro(o.rotta + oltre + l * (o.rigido ? 0.16 : 0.13) - f.r) * k
        const su = (tra(0.085, 0.24, co) + (o.alza ?? 0)) * Math.sin(Math.PI * r ** tra(0.9, 0.72, co)); f.su += (su - f.su) * Math.min(1, dt * 60 * (0.4 + r)); f.becco = tra(-0.3 - 0.35 * co, 0.2 * (1 - co) + 0.05, liscio(0.1, 0.85, r))
      }
    }
  }
  /** Il piede a terra non si torce oltre quello che un'anca concede: quando il corpo gira di più, lo scarpone gira anche lui sulla punta. */
  perno(f, o) {
    const e = giro(f.r - o.rotta), l = f === this.p[1] ? 1 : -1, m = limita(e * l, -0.55, 0.85) * l; f.striscia = 0; if (Math.abs(giro(m - e)) < 1e-6) return
    const r = o.rotta + m, x = f.x + (Math.sin(f.r) - Math.sin(r)) * 0.1, z = f.z - (Math.cos(f.r) - Math.cos(r)) * 0.1; f.striscia = Math.hypot(x - f.x, z - f.z); f.x = x; f.z = z; f.r = r
  }
}

/** Il fotogramma del corpo. h(x, z): la neve; o come sopra più { y (la neve sotto il corpo), quota (dove sta l'origine), t, china, gira, spinta }. */
export function andatura(F, P, o, h) {
  const { v, rotta } = o, w = liscio(0.05, 0.7, v), co = liscio(1.9, 3.1, v), M = passoVero(0.2, Math.max(0.7, v), P.fase), c = Math.cos(rotta), s = Math.sin(rotta), base = o.y - o.quota
  // i piedi, dal mondo al corpo
  for (const i of [0, 1]) {
    const f = P.p[i], dx = f.x - o.x, dz = f.z - o.z, q = h(f.x, f.z) - o.quota, a = f.r - rotta, sx = Math.sin(f.r), sz = -Math.cos(f.r), pende = f.giu ? limita((h(f.x + sx * 0.14, f.z + sz * 0.14) - h(f.x - sx * 0.14, f.z - sz * 0.14)) / 0.28, -0.6, 0.6) : 0
    F.p[i] = [dx * c + dz * s - Math.sin(a) * 0.055, (o.suola ?? SUOLA) + Math.max(0, q) + f.su, -(dx * s - dz * c) + Math.cos(a) * 0.055]; const b = f.becco + pende, k = Math.cos(b); F.sc[i] = [Math.sin(a) * k, Math.sin(b), -Math.cos(a) * k]
  }
  const mx = (F.p[0][0] + F.p[1][0]) / 2, mz = (F.p[0][2] + F.p[1][2]) / 2, respira = Math.sin(o.t * 1.9), dondola = Math.sin(o.t * 0.63) * (1 - w), g = o.guardia ?? 0
  const y = base + (o.suola ?? SUOLA) + 0.862 - 0.045 * co - 0.02 * w + M[1] * 0.8 * w - 0.1 * g * (1 - w) + 0.003 * respira - 0.35 * (o.china ?? 0)
  F.a = [-M[0] * 1.4 * w + mx * (1 - w) + 0.022 * dondola, y, mz * (1 - w) * 0.8 + 0.02]
  const pende = ((M[6] * tra(0.9, 0.62, co) + 3) * w + 3 * (1 - w) + 9 * g + (o.spinta ?? 0)) * R, lato = (-M[8] * 0.6 * w + 1.4 * dondola) * R + limita(o.gira ?? 0, -0.3, 0.3), prima = o.prima ?? 0 /* le spalle entrano nella curva prima del bacino */, torce = (M[7] * w) * R - 0.42 * g - prima
  F.su = [Math.sin(lato), Math.cos(pende) * Math.cos(lato), -Math.sin(pende)]; F.fr = [-Math.sin(torce), -Math.sin(pende), -Math.cos(torce)]
  F.te = [pende / R * 0.8 - 1 + respira * 0.5 * (1 - w) + (o.testaS ?? 0), limita(torce / R + (o.testaG ?? 0), -70, 70)]; const cl = Math.cos(prima), sl = Math.sin(prima)
  const alto = F.a[1] - 0.955 // le mani dei passi veri sono misurate da terra, su un bacino a 95 cm
  for (const i of [0, 1]) {
    const l = i ? 1 : -1, q = 12 + i * 3, e = 18 + i * 3
    F.m[i] = [tra(l * 0.305, -M[q] - l * 0.02, w), tra(0.885, M[q + 1], w) + alto + 0.004 * respira, tra(-0.1, -M[q + 2], w)]
    F.g[i] = [tra(l * 0.55, -M[e], w), tra(-0.2, M[e + 1], w), tra(0.85, -M[e + 2], w)]
    if (prima) for (const m of [F.m[i], F.g[i]]) { const x = m[0]; m[0] = x * cl - m[2] * sl; m[2] = m[2] * cl + x * sl }
    if (g > 0) { misto(F.m[i], i ? [0.15, 1.36 + alto, -0.24] : [-0.13, 1.4 + alto, -0.36], g); misto(F.g[i], [l * 0.55, -0.85, -0.05], g) } // guardia: le mani davanti al mento
    F.gi[i] = [l * 0.1, 0.2, -1]
  }
  return F
}
export const fotogramma = () => ({ k: 1, a: [0, 1, 0], su: [0, 1, 0], fr: [0, 0, -1], m: [[-0.3, 0.86, 0], [0.3, 0.86, 0]], g: [[-0.5, -0.2, 0.8], [0.5, -0.2, 0.8]], p: [[-0.11, SUOLA, 0], [0.11, SUOLA, 0]], sc: [[0, 0, -1], [0, 0, -1]], gi: [[-0.1, 0.2, -1], [0.1, 0.2, -1]], as: [[-0.1, -1, 0.1], [0.1, -1, 0.1]], te: [0, 0], sganci: [1, 1], cadute: [0, 0], nascosta: true, s: 0, t: 9, lato: 1 })

// ───────── Le mosse sopra l'andatura
/** Il salto: t secondi in aria, vy la velocità in su. */
export function inAria(F, o) {
  const k = liscio(0, 0.12, o.volo), su = limita(o.vy / 3, -1, 1), a = F.a[1], r = o.slancio ?? 0, giu = liscio(0, -1, su)
  F.p[0] = misto(F.p[0], [-0.13, SUOLA + 0.17 + 0.05 * su + 0.12 * r * (1 - giu), -0.2 - 0.2 * r], k); F.p[1] = misto(F.p[1], [0.13, SUOLA + 0.07 - 0.02 * su + 0.13 * r * (1 - giu), 0.12 + 0.1 * Math.max(0, su) + 0.24 * r * (1 - giu)], k) /* con la rincorsa si apre la falcata, poi si cercano i piedi */
  F.sc[0] = misto(F.sc[0], [-0.1, 0.05, -1], k); F.sc[1] = misto(F.sc[1], [0.1, -0.35, -0.95], k); misto(F.m[0], [-0.42, a + 0.14 + 0.1 * su, -0.24], k); misto(F.m[1], [0.44, a + 0.1 + 0.1 * su, -0.12], k)
}
