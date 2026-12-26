// Il corpo di chi va a piedi con gli scarponi: dove poggiano i piedi (fermi sulla neve finché reggono il peso) e il resto del corpo sopra.
// Busto, testa e braccia vengono dai passi di persone vere (passi-veri.js); i piedi li mette questo file, perché devono seguire la neve e i comandi.
// Tutto finisce in un fotogramma di corpo intero, lo stesso formato di caduta.js: x a destra, y in su, −z avanti.
import { limita } from './corpo.js'
import { passo as passoVero } from './passi-veri.js'

const PI2 = Math.PI * 2, R = Math.PI / 180, SUOLA = 0.074
export const liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const tra = (a, b, k) => a + (b - a) * k, frac = (v) => v - Math.floor(v), giro = (a) => Math.atan2(Math.sin(a), Math.cos(a))
export const misto = (a, b, k) => { for (let i = 0; i < a.length; i++) a[i] += (b[i] - a[i]) * k; return a }
/** Secondi per due passi e parte del ciclo con il piede a terra. Gli scarponi rigidi accorciano il passo: si va di ritmo. */
export const cadenza = (v) => 1 / (0.72 + 0.23 * Math.min(v, 5))
export const aTerraPer = (v) => tra(0.6, 0.34, liscio(1.9, 3.1, v))

/** I due piedi sul mondo. */
export class Passi {
  constructor() { this.fase = 0; this.p = [0, 1].map(() => ({ x: 0, z: 0, r: 0, su: 0, becco: 0, giu: true, t: 1, da: [0, 0, 0] })) }
  /** Il posto di riposo del piede i. */
  casa(i, o, largo, avanti = 0) { const l = (i ? 1 : -1) * largo, c = Math.cos(o.rotta), s = Math.sin(o.rotta); return [o.x + c * l + s * avanti, o.z + s * l - c * avanti, o.rotta + (i ? 1 : -1) * 0.13] }
  metti(o) { this.fase = 0; for (const i of [0, 1]) { const f = this.p[i]; [f.x, f.z, f.r] = this.casa(i, o, 0.115); f.su = f.becco = 0; f.giu = true; f.t = 1 } }
  /** o: { x, z, rotta, vx, vz, v, alza (in più nella fresca), guardia (0..1 piedi da pugile) }. tocca(i, piede): un piede si è posato. */
  passo(dt, o, tocca) {
    const { v } = o, co = liscio(1.9, 3.1, v), T = cadenza(v), s = aTerraPer(v), A = v * T * s / 2, largo = tra(0.105, 0.075, co), fermo = v < 0.14
    if (Math.hypot(this.p[0].x - o.x, this.p[0].z - o.z) > 1.6 || Math.hypot(this.p[1].x - o.x, this.p[1].z - o.z) > 1.6) this.metti(o)
    if (fermo) { // da fermi i piedi restano dove sono; se il corpo si gira o si sposta, un passetto alla volta
      this.fase = 0.08; const q = o.guardia ?? 0
      for (const i of [0, 1]) {
        const f = this.p[i], [x, z, r] = this.casa(i, o, tra(0.115, 0.15, q), q * (i ? -0.17 : 0.2)), altro = this.p[1 - i]
        if (f.t >= 1) { if (!f.giu) { f.giu = true; tocca?.(i, f, v) } const lontano = Math.hypot(f.x - x, f.z - z) + 0.32 * Math.abs(giro(f.r - r)); if (lontano > 0.12 && altro.t >= 1) { f.t = 0; f.giu = false; f.da = [f.x, f.z, f.r] } else { f.su += -f.su * Math.min(1, dt * 14); f.becco += -f.becco * Math.min(1, dt * 12) } }
        if (f.t < 1) { f.t = Math.min(1, f.t + dt / 0.26); const k = liscio(0, 1, f.t); f.x = tra(f.da[0], x, k); f.z = tra(f.da[1], z, k); f.r = f.da[2] + giro(r - f.da[2]) * k; f.su = (0.055 + 0.7 * (o.alza ?? 0)) * Math.sin(Math.PI * f.t); f.becco = -0.16 * Math.sin(Math.PI * f.t) }
      }
      return
    }
    this.fase = frac(this.fase + dt / T); const ux = o.vx / v, uz = o.vz / v
    for (const i of [0, 1]) {
      const f = this.p[i], u = frac(this.fase + i * 0.5)
      if (u < s) { // regge il peso: fermo sulla neve. Il tallone si stacca alla fine
        if (!f.giu) { f.giu = true; f.t = 1; tocca?.(i, f, v) }
        f.su += -f.su * Math.min(1, dt * 40); const q = u / s, b = 0.2 * (1 - co) * (1 - liscio(0, 0.18, q)) - tra(0.3, 0.42, co) * liscio(0.66, 1, q); f.becco += (b - f.becco) * Math.min(1, dt * 30)
      } else {
        if (f.giu) { f.giu = false; f.da = [f.x, f.z, f.r] } f.t = 1
        const r = (u - s) / (1 - s), resta = (1 - r) * (1 - s) * T, [cx, cz, cr] = this.casa(i, o, largo), x = cx + o.vx * resta + ux * A, z = cz + o.vz * resta + uz * A, k = r * r * (3 - 2 * r) * 0.7 + 0.3 * r
        f.x = tra(f.da[0], x, k); f.z = tra(f.da[1], z, k); f.r = f.da[2] + giro(cr - f.da[2]) * k
        f.su = (tra(0.085, 0.24, co) + (o.alza ?? 0)) * Math.sin(Math.PI * r ** tra(0.9, 0.72, co)); f.becco = tra(-0.3 - 0.35 * co, 0.2 * (1 - co) + 0.05, liscio(0.1, 0.85, r))
      }
    }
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
  const pende = ((M[6] * tra(0.9, 0.62, co) + 3) * w + 3 * (1 - w) + 9 * g + (o.spinta ?? 0)) * R, lato = (-M[8] * 0.6 * w + 1.4 * dondola) * R + limita(o.gira ?? 0, -0.3, 0.3), torce = (M[7] * w) * R - 0.42 * g
  F.su = [Math.sin(lato), Math.cos(pende) * Math.cos(lato), -Math.sin(pende)]; F.fr = [-Math.sin(torce), -Math.sin(pende), -Math.cos(torce)]
  F.te = [pende / R * 0.8 - 1 + respira * 0.5 * (1 - w) + (o.testaS ?? 0), limita(torce / R + (o.testaG ?? 0), -70, 70)]
  const alto = F.a[1] - 0.955 // le mani dei passi veri sono misurate da terra, su un bacino a 95 cm
  for (const i of [0, 1]) {
    const l = i ? 1 : -1, q = 12 + i * 3, e = 18 + i * 3
    F.m[i] = [tra(l * 0.305, -M[q] - l * 0.02, w), tra(0.86, M[q + 1], w) + alto + 0.004 * respira, tra(-0.05, -M[q + 2], w)]
    F.g[i] = [tra(l * 0.55, -M[e], w), tra(-0.2, M[e + 1], w), tra(0.85, -M[e + 2], w)]
    if (g > 0) { misto(F.m[i], i ? [0.15, 1.36 + alto, -0.24] : [-0.13, 1.4 + alto, -0.36], g); misto(F.g[i], [l * 0.55, -0.85, -0.05], g) } // guardia: le mani davanti al mento
    F.gi[i] = [l * 0.1, 0.2, -1]
  }
  return F
}
export const fotogramma = () => ({ k: 1, a: [0, 1, 0], su: [0, 1, 0], fr: [0, 0, -1], m: [[-0.3, 0.86, 0], [0.3, 0.86, 0]], g: [[-0.5, -0.2, 0.8], [0.5, -0.2, 0.8]], p: [[-0.11, SUOLA, 0], [0.11, SUOLA, 0]], sc: [[0, 0, -1], [0, 0, -1]], gi: [[-0.1, 0.2, -1], [0.1, 0.2, -1]], as: [[-0.1, -1, 0.1], [0.1, -1, 0.1]], te: [0, 0], sganci: [1, 1], cadute: [0, 0], nascosta: true, s: 0, t: 9, lato: 1 })

// ───────── Le mosse sopra l'andatura
/** Il salto: t secondi in aria, vy la velocità in su. */
export function inAria(F, o) {
  const k = liscio(0, 0.12, o.volo), su = limita(o.vy / 3, -1, 1), a = F.a[1]
  F.p[0] = misto(F.p[0], [-0.13, SUOLA + 0.17 + 0.05 * su, -0.2], k); F.p[1] = misto(F.p[1], [0.13, SUOLA + 0.07 - 0.02 * su, 0.12 + 0.1 * Math.max(0, su)], k)
  F.sc[0] = misto(F.sc[0], [-0.1, 0.05, -1], k); F.sc[1] = misto(F.sc[1], [0.1, -0.35, -0.95], k); misto(F.m[0], [-0.42, a + 0.14 + 0.1 * su, -0.24], k); misto(F.m[1], [0.44, a + 0.1 + 0.1 * su, -0.12], k)
}
/** Il pugno. u: secondi dal comando; i: la mano (0 sinistra, 1 destra); mira: dove arriva, nel corpo ([x, y, z]). Carica un attimo, parte col fianco e torna. */
export const PUGNO = { parte: 0.07, arriva: 0.15, resta: 0.2, fine: 0.46 }
export function pugno(F, u, i, mira, forte = 1) {
  const l = i ? 1 : -1, carica = liscio(0, PUGNO.parte, u) * (1 - liscio(PUGNO.parte, PUGNO.arriva, u)), via = liscio(PUGNO.parte, PUGNO.arriva, u) ** 1.4 * (1 - liscio(PUGNO.resta, PUGNO.fine, u)), k = liscio(0, 0.05, u) * (1 - liscio(PUGNO.fine - 0.1, PUGNO.fine, u))
  const y = mira[1], gira = l * (0.4 * carica - 0.85 * via * forte), c = Math.cos(-gira), s = Math.sin(-gira) // la spalla che colpisce va avanti: il busto gira dall'altra parte
  F.fr = [F.fr[0] * (1 - k) + k * Math.sin(-l * -0.0 + gira * 1) * 1, F.fr[1], F.fr[2] * (1 - k) - k * Math.cos(gira)]
  F.su = misto(F.su, [-l * 0.1 * via, 1, -0.16 - 0.24 * via + 0.1 * carica], k); F.a[2] += (-0.17 * via + 0.05 * carica) * forte; F.a[1] -= 0.03 * carica + 0.045 * via; F.a[0] += -l * 0.02 * via
  misto(F.m[i], [l * 0.24, y - 0.12, 0.02], carica); misto(F.m[i], mira, via); misto(F.g[i], [l * 0.9, -0.35, 0.3], Math.max(carica, via)); F.te[1] += gira / R * -0.55 * k; return via
}
/** Chinarsi a raccogliere la neve e pigiarla. u: secondi; dura: quando la palla è pronta. */
export const RACCOGLI = 0.42
export function raccoglie(F, u, stretta) {
  const giu = liscio(0, 0.24, u) * (1 - liscio(RACCOGLI, RACCOGLI + 0.26, u)), pigia = liscio(RACCOGLI + 0.1, RACCOGLI + 0.32, u); F.a[1] -= 0.38 * giu; F.a[2] += 0.12 * giu; misto(F.su, [0.05, 0.62, -0.78], giu); misto(F.fr, [0, -0.78, -0.62], giu); F.te[0] += 26 * giu - 14 * pigia
  const o = 0.032 + 0.03 * (1 - stretta), y = F.a[1] + 0.3
  for (const i of [0, 1]) { const l = i ? 1 : -1; misto(F.m[i], [l * 0.12, 0.1, -0.46], giu); misto(F.m[i], [l * o, y + 0.02 * stretta, -0.34], pigia * (1 - giu)); misto(F.g[i], [l * 0.9, -0.4, 0.2], Math.max(giu, pigia)) }
  return { giu, pigia }
}
/** La palla in mano destra, pronta, e il lancio: braccio dietro la testa e frustata. u < 0: solo tenuta. */
export const LANCIO = { parte: 0.17, fine: 0.55 }
export function lancia(F, u, carica = 0) {
  const a = F.a[1], tiene = u < 0 ? 1 : 0; misto(F.m[1], [0.24, a + 0.16, -0.26], tiene * (1 - carica)); misto(F.g[1], [0.7, -0.6, 0.3], tiene)
  const dietro = Math.max(carica, u >= 0 ? 1 - liscio(0.09, LANCIO.parte, u) : 0), via = u >= 0 ? liscio(0.09, LANCIO.parte + 0.02, u) * (1 - liscio(0.3, LANCIO.fine, u)) : 0
  misto(F.m[1], [0.36, a + 0.72, 0.24], dietro); misto(F.m[0], [-0.2, a + 0.5, -0.44], dietro * 0.8); misto(F.g[1], [1, 0.1, 0.35], dietro); misto(F.fr, [0.75, 0, -0.7], dietro * 0.8); misto(F.su, [0.12, 1, 0.1], dietro * 0.8)
  misto(F.m[1], [-0.1, a + 0.3, -0.62], via); misto(F.fr, [-0.5, -0.2, -0.85], via); misto(F.su, [-0.05, 0.92, -0.4], via); F.a[2] -= 0.1 * via; return via
}
