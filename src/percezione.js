// Che cosa arriva a una persona di quello che le succede attorno: chi vede (davanti sì, alle spalle no, attraverso un muro no), che cosa sente,
// quanto le si va incontro e fra quanto. Solo conti, nessuna decisione: quelle stanno in prossimita.js. Nessuna memoria nuova a ogni fotogramma.
// Angoli in radianti, 0 = dove va il petto, + = alla sua sinistra. Metri e secondi.
export const gira = (a) => Math.atan2(Math.sin(a), Math.cos(a))
export const lim = (x, a, b) => Math.min(b, Math.max(a, x))
export const sale = (a, b, x) => { const t = lim((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
/** Quanto avvicinarsi a una meta in dt, uguale a 30 e a 120 fotogrammi. */
export const verso = (dt, ritmo) => 1 - Math.exp(-dt * ritmo)

export const VEDE = { pieno: 1.05, coda: 1.92, lontano: 26 } // fin dove si vede bene, fin dove si vede con la coda dell'occhio, a che distanza ci si fa ancora caso

/** La velocità di chi si muove, ricavata da dove sta. Un salto di luogo non è una corsa. */
export class Moto {
  constructor() { this.x = this.y = this.z = this.vx = this.vz = this.v = 0; this.nato = false }
  segui(x, y, z, dt) {
    if (!(dt > 0)) return this
    const vx = (x - this.x) / dt, vz = (z - this.z) / dt
    if (!this.nato || Math.hypot(vx, vz) > 45) { this.vx = this.vz = 0; this.nato = true } else { const k = verso(dt, 11); this.vx += (vx - this.vx) * k; this.vz += (vz - this.vz) * k }
    this.x = x; this.y = y; this.z = z; this.v = Math.hypot(this.vx, this.vz); return this
  }
}

/** Quanto rumore fa chi arriva, 0 … 1: gli scarponi sulla neve scricchiolano, gli sci lenti quasi non si sentono, fermi non si sente niente. */
export const rumoreDi = (v, piedi) => (v < 0.15 ? 0 : piedi ? lim(0.16 + 0.12 * v, 0, 0.75) : lim(0.06 + 0.06 * v, 0, 0.75))

export const percetto = () => ({ dist: 1e9, angolo: 0, parte: 'fronte', visto: 0, sentito: 0, stringe: 0, fra: 9, passa: 1e9, dx: 0, dz: 0 })
/**
 * io: { x, y, z, giro, testa (quanto la testa è già voltata), vx, vz, assorto 0..1 } · tu: { x, y, z, vx, vz, rumore } · libera: niente in mezzo.
 * o.stringe: metri al secondo a cui ci si avvicina · o.fra, o.passa: fra quanti secondi si è più vicini, e a che distanza.
 */
export function percepisci(o, io, tu, libera = true) {
  const dx = o.dx = tu.x - io.x, dz = o.dz = tu.z - io.z, d = o.dist = Math.hypot(dx, dz), a = o.angolo = d < 0.05 ? 0 : gira(Math.atan2(dx, dz) - io.giro), fuori = Math.abs(a)
  o.parte = fuori < 0.87 ? 'fronte' : fuori > 2.2 ? 'spalle' : 'fianco'
  const w = tu.vx - io.vx, u = tu.vz - io.vz, q = w * w + u * u; o.stringe = d > 0.05 ? -(dx * w + dz * u) / d : 0
  o.fra = q > 0.02 ? lim(-(dx * w + dz * u) / q, 0, 9) : 9; o.passa = q > 0.02 ? Math.hypot(dx + w * o.fra, dz + u * o.fra) : d
  if (Math.abs(tu.y - io.y) > 2.2) { o.visto = o.sentito = 0; return o } // sul ponte o in fondo alle scale: è un altro posto
  const occhi = Math.abs(gira(a - io.testa)), campo = occhi < VEDE.pieno ? 1 : 0.7 * (1 - sale(VEDE.pieno, VEDE.coda, occhi))
  o.visto = libera ? campo * (1 - sale(VEDE.lontano * 0.4, VEDE.lontano, d)) * (1 - 0.6 * io.assorto) : 0
  o.sentito = tu.rumore / (1 + (d / 2.6) ** 2) * (libera ? 1 : 0.35) * (1 - 0.35 * io.assorto)
  return o
}
/** Da a si vede b? chiuso(x, z): lì c'è qualcosa di alto. Chi sta appoggiato a un muro ha la cella piena sotto i piedi: quel pezzo, fino a 80 cm, non gli copre la vista. */
export function vistaLibera(ax, az, bx, bz, chiuso) {
  const l = Math.hypot(bx - ax, bz - az), n = Math.ceil(l / 0.3); if (n < 2) return true; const pieno = (i) => chiuso(ax + (bx - ax) * i / n, az + (bz - az) * i / n), quasi = Math.floor(0.8 * n / l); let i = 0, j = n
  while (i < quasi && pieno(i)) i++; while (n - j < quasi && j > i && pieno(j)) j--; for (; i <= j; i++) if (pieno(i)) return false; return true
}
