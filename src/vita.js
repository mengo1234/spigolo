// Con le levette nessuno muove il corpo per te: qui il corpo si tiene in piedi da solo. Il busto è un pendolo rovesciato sopra gli sci
// (o la tavola): curve, frenate, gobbe e ghiaccio lo spingono, le braccia e le anche lo riportano in equilibrio.
// Si vede soltanto: la fisica e i comandi non aspettano niente. Col corpo davanti alla fotocamera non si usa: le braccia sono le tue.
import { corpoFrena } from './corpo-frena.js'
import { limita } from './corpo.js'
const liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }

export class Vita {
  constructor() { this.t = 0; this.azzera() }
  azzera() { this.x = this.vx = this.z = this.vz = this.g = this.vg = 0; this.lat = this.v = this.vy = undefined; this.anticipo = 0; this.passoGamba = 0; this.siede = this.vsiede = 0; this.giu = this.vgiu = this.terra = this.dosso = this.vdosso = 0 }

  /** Fa vivere il pendolo. voluto: lo spigolo che chiede la levetta, che lo sguardo e le spalle prendono per primi. */
  passo(d, voluto, dt) {
    if (!(dt > 0)) return this
    this.t += dt; const h = Math.min(dt, 0.04), t = this.t, lat = d.v * (d.giro ?? 0), vy = d.vy ?? 0
    const ax = d.aria ? 0 : limita((lat - (this.lat ?? lat)) / h, -60, 60), az = d.aria ? 0 : limita((d.v - (this.v ?? d.v)) / h, -12, 12), colpo = d.aria ? 0 : limita(vy - (this.vy ?? vy), -5, 5)
    // le gambe sono molle sotto un peso vero: il dosso che sale le schiaccia, nella conca si allungano, in curva il carico fa sedere e all'uscita ti rilancia
    this.terra = d.aria || d.trick ? 0 : Math.min(1, this.terra + h / 0.35); const salto = d.aria ? 0 : limita((vy - (this.vy ?? vy)) / h, -26, 26) * (1 - liscio(0, 0.05, Math.abs(d.onda?.h ?? 0))) * liscio(2, 6, d.v), carico = d.aria ? 0 : 9.81 * Math.min(0.9, Math.hypot(1, lat / 9.81) - 1)
    this.vgiu += (0.8 * carico * this.terra - this.giu * 70 - this.vgiu * 12.5) * h; this.giu = limita(this.giu + this.vgiu * h, -0.09, 0.17)
    this.vdosso += (salto * this.terra - this.dosso * 16 - this.vdosso * 6.5) * h; this.dosso += this.vdosso * h; if (this.dosso < -0.1 || this.dosso > 0.2) { this.dosso = limita(this.dosso, -0.1, 0.2); this.vdosso *= 0.5 } // più lenta del dosso: la testa resta quasi alla stessa altezza e le gambe seguono la neve
    this.lat = lat; this.v = d.v; this.vy = vy
    // il fondo irregolare: raschiando, sul ghiaccio e nella fresca gli scarponi tremano e il busto deve rispondere
    const ruvido = d.aria ? 0 : liscio(2, 12, d.v) * ((d.sbando ?? 0) * 0.9 + (d.gelo ?? 0) * 0.8 + (d.fresca ?? 0) * 0.35 + 1.5 * Math.min(1, d.perde ?? 0) + 0.12), n1 = Math.sin(t * 11.3) + Math.sin(t * 17.9 + 1.7) + Math.sin(t * 5.1 + 0.6), n2 = Math.sin(t * 9.1 + 2) + Math.sin(t * 14.7)
    this.vx += (-ax * 0.42 + n1 * ruvido * 11 + colpo * Math.sin(t * 7) * 1.4 - this.x * 74 - this.vx * 7.6) * h; this.x = limita(this.x + this.vx * h, -1, 1)
    this.vz += (-az * 2 + n2 * ruvido * 5 + colpo * 3.4 - this.z * 62 - this.vz * 7) * h; this.z = limita(this.z + this.vz * h, -1, 1)
    // anticipo: prima gli occhi e le spalle, poi gli sci
    const a = d.aria || d.trick ? 0 : limita(voluto - d.spigolo, -45, 45) / 45; this.anticipo += (a - this.anticipo) * (1 - Math.exp(-h * 22))
    this.vg += ((this.anticipo - this.g) * 150 - this.vg * 15) * h; this.g = limita(this.g + this.vg * h, -1.2, 1.2)
    this.quieto = d.aria ? 0 : 1 - liscio(0.4, 2.6, d.v); return this
  }
}

/** Dopo Anima: aggiunge l'equilibrio alla posa `p` che si sta per disegnare (oggetto nuovo a ogni fotogramma: si può cambiare). */
/** Di traverso al pendio si sta dritti, non perpendicolari alla neve: quanti gradi di spigolo servono, + verso destra. */
export function traverso(scena, d) {
  const M = scena.ap ?? scena.mondo; if (!M?.altezza || d.aria) return 0; const c = Math.cos(d.rotta) * 0.5, s = Math.sin(d.rotta) * 0.5
  return Math.max(-32, Math.min(32, Math.atan(M.altezza(d.x + c, d.z + s) - M.altezza(d.x - c, d.z - s)) * 57.3 / 0.74))
}
export function equilibra(scena, d, p, posa, dt) {
  if (d.attrezzo !== 'tavola' && !d.caduta) { const v = d.v ?? 0, k = 1 - 0.55 * Math.min(1, Math.max(0, (v - 3) / 8)); scena.dritto = (scena.dritto ?? 0) + (traverso(scena, d) * k - (scena.dritto ?? 0)) * (1 - Math.exp(-dt * 7)); p.spigolo = Math.max(-62, Math.min(62, (p.spigolo ?? 0) + scena.dritto)) }
  corpoFrena(scena, d, p, dt)
  const V = (scena.vita ??= new Vita()); if (!posa.leva || d.caduta) { V.azzera(); return }
  V.passo(d, posa.spigolo ?? 0, dt); p.vita = V
  const w = (1 - (p.uovo ?? 0)) * (d.trick?.fatto ? 0.2 : 1), q = V.quieto, t = V.t
  p.testaG = (p.testaG ?? 0) + 26 * V.anticipo; p.giroSpalle = (p.giroSpalle ?? 0) + 15 * V.g * w
  p.angolazione = (p.angolazione ?? 0) - 9 * V.x * w; p.bustoAvanti += 11 * V.z; p.avanti = (p.avanti ?? 0) - 7 * V.z
  { const u = limita(V.giu + V.dosso, -0.11, 0.21) * (1 - 0.6 * (p.uovo ?? 0)) * (1 - (p.raccolta ?? 0)); p.piega = Math.max(8, Math.min(104, p.piega + 210 * u)); p.bustoAvanti += 55 * u; p.testaS = (p.testaS ?? 0) + 20 * u } // si piega la gamba, la schiena un poco, gli occhi restano sulla pista
  // da fermi: il peso passa da un piede all'altro, le ginocchia molleggiano, ogni tanto si guarda la valle
  if (q > 0) { p.angolazione += 3.4 * q * Math.sin(t * 0.8); p.piega += q * (2.4 * Math.sin(t * 0.8) ** 2 - 8); p.bustoAvanti -= 6 * q; p.testaG += q * 24 * Math.sin(t * 0.29) ** 3 }
  if (d.attrezzo === 'tavola') { // di traverso la lamina raschia: ci si siede con una molla, le ginocchia tremano finché si scivola, fermi ci si rialza (con gli sci: corpo-frena.js)
    const h = Math.min(dt, 0.04), v = d.v ?? 0, m = d.aria || d.trick ? 0 : Math.min(1, Math.abs(d.derapata ?? 0)) * liscio(0.5, 6, v); V.vsiede += ((m - V.siede) * 80 - V.vsiede * 10) * h; V.siede += V.vsiede * h
    const g = V.siede * w, tr = (Math.sin(t * 37) + Math.sin(t * 26 + 1)) * 0.5 * Math.max(0, g) * liscio(1, 9, v); p.piega = Math.max(8, Math.min(104, p.piega + 17 * g + 1.7 * tr)); p.bustoAvanti += 5 * g + 0.7 * tr
  }
  if (d.attrezzo === 'tavola') return // le sue braccia le mette tavola-posa.js
  for (const [l, f] of [['S', -1], ['D', 1]]) { // la mano dalla parte in cui cadi scende e spinge, l'altra si alza e si allarga
    const a = p.braccia['sopra' + l], s = p.braccia['sotto' + l], su = -V.x * f * w; a[1] += 0.42 * Math.max(0, su) - 0.12 * Math.max(0, -su); a[0] += f * 0.34 * Math.abs(V.x) * w; s[1] += 0.3 * su; a[2] += (0.3 * V.z - 0.22 * f * V.g) * w; a[1] += limita((V.vgiu + V.vdosso * 0.6) * 0.22, -0.14, 0.2) * w; s[1] += limita((V.vgiu + V.vdosso * 0.6) * 0.16, -0.12, 0.16) * w; /* le mani hanno il loro peso: scendono e salgono dopo il corpo */ s[2] -= 0.12 * f * V.g * w
    if (q > 0) { a[1] -= 0.14 * q; s[1] -= 0.25 * q; s[2] -= 0.16 * q; a[0] += 0.03 * q * Math.sin(t * 1.7) * f }
  }
}
