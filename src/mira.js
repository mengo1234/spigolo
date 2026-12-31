// La mira libera: il centro dello schermo è il punto dove va il colpo. Lo sguardo sta fermo nel mondo (né la curva degli sci né la gobba sotto i piedi lo
// spostano), si muove solo con mouse, levetta o dito, e la canna converge sul punto che sta sotto il mirino, qualunque sia la pendenza.
// I gesti del corpo davanti alla webcam continuano con la mira di prima (armi.js): non mandano di quanto si è mosso lo sguardo.
import { Vector3 } from 'three'
import { limita } from './corpo.js'

const giro = (a) => Math.atan2(Math.sin(a), Math.cos(a)), LATO = 0.98, GIU = -1.1, SU = 1.0
const liscio = (a, b, x) => { const t = limita((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
/** Un filo d'aria: non è terra, non è muro. */
const COSE = ['neve', 'albero', 'muro']

export class Punta {
  constructor() { this.libera = this.vietato = false; this.G = null; this.x = this.y = 0; this.verso = new Vector3(0, 0, -1); this.dove = new Vector3(); this.P = new Vector3(); this.da = new Vector3(); this.camera = { p: new Vector3(), t: -9 }; this.lungo = 0 }
  /** Un comando di mira: (gx, gy) radianti a destra e in su da quando ha parlato l'ultima volta. */
  comanda(gx, gy) { this.libera = gx !== undefined; if (this.libera) { this.x += gx; this.y += gy ?? 0 } else this.G = null }
  /** Da che parte guarda in orizzontale; torna falso se la mira è quella dei gesti. */
  gira(A, d, dt, mira) {
    if (!this.libera) return false
    const ped = A.M.pedone, P = this.piedi = d.piedi && Number.isFinite(ped?.yaw) ? ped : null
    if (mira && !this.G) { this.G = { yaw: P ? P.yaw : d.rotta + A.dx * LATO, su: null }; this.lungo = 0; this.dove.set(0, 0, 0); this.visto = null; this.x = this.y = 0 }
    const G = this.G; if (!G) { this.x = this.y = 0; A.sx += -A.sx * Math.min(1, dt * 11); return true }
    if (P) G.yaw = P.yaw; else if (mira) G.yaw = d.rotta + limita(giro(G.yaw + this.x - d.rotta), -LATO, LATO) // sugli sci il busto gira fin dove può
    this.x = 0; const vuole = mira ? giro(G.yaw - d.rotta) : 0; A.sx = mira && A.k > .8 ? vuole : A.sx + (vuole - A.sx) * (1 - Math.exp(-dt * (mira ? 30 : 9)))
    return true
  }
  /** In verticale: si parte dal pendio davanti, poi comanda solo lo sguardo. A.pend è il pendio di adesso. */
  alza(A, d, dt, mira) {
    const G = this.G; if (!G) { this.y = 0; A.sy += -A.sy * Math.min(1, dt * 11); return }
    if (G.su === null) { G.su = A.pend + A.dy * .44; G.base = A.pend; A.sy = 0 }
    // sciando la pista sotto cambia pendenza: la mira la segue con calma, solo sui cambi lunghi, e mai mentre sotto il mirino c'è qualcuno
    const era = G.base, chi = A.mirato?.tipo && !COSE.includes(A.mirato.tipo); G.base += (A.pend - G.base) * (1 - Math.exp(-dt * 1.4)); if (mira && !this.piedi && !chi) G.su += (G.base - era) * liscio(3, 8, Math.abs(d.v ?? 0))
    if (mira) G.su = limita(G.su + this.y, GIU, SU); this.y = 0; if (mira && A.basso?.steso > .5) G.su = Math.max(G.su, A.pend - .13) // da sdraiati la canna non scende nella neve
    if (!mira && this.mirava && this.piedi) this.piedi.alza = limita(G.su - A.pend, -.75, .6) // smettendo si continua a guardare lì
    this.mirava = mira; const vuole = mira ? G.su - A.pend : 0; A.sy = mira && A.k > .8 ? vuole : A.sy + (vuole - A.sy) * (1 - Math.exp(-dt * (mira ? 30 : 9)))
    if (!mira && !(A.k > 0)) this.G = null
  }
  /** La canna verso il punto che sta al centro dello schermo. v: entra lo sguardo, esce la direzione del colpo che parte da o. */
  converge(A, d, y0, o, v, lontano) {
    const s = this.verso.copy(v), C = this.camera, P = this.P, max = Math.max(150, lontano)
    if (A.t - C.t < .12) P.copy(C.p); else { A.spalla(d, s, y0, P); P.x -= d.x; P.y -= y0; P.z -= d.z }
    P.x += d.x; P.y += y0; P.z += d.z
    // si passa dalla spalla alle mire o all'ottica: l'occhio si sposta, il punto mirato no
    const vista = (A.ko > .5 ? 2 : 0) + (A.occ ?? 0); if (this.visto !== null && vista !== this.visto && this.lungo && this.G && A.k > .5) {
      s.copy(this.dove).sub(P).normalize(); const y = Math.atan2(s.x, -s.z), g = giro(y - this.G.yaw); this.G.yaw += g; if (this.piedi) this.piedi.yaw += g; this.G.su = Math.asin(limita(s.y, -1, 1)) } this.visto = vista
    const salta = Math.max(.3, (o.x - P.x) * s.x + (o.y - P.y) * s.y + (o.z - P.z) * s.z + .3), da = this.da.copy(P).addScaledVector(s, salta) // quello che sta fra la camera e te non conta
    if ((this.pari = !this.pari) || !this.lungo) this.lungo = Math.max(.5, A.raggio(da, s, max, false).t)
    this.dove.copy(da).addScaledVector(s, this.lungo); v.copy(this.dove).sub(o); const l = v.length(); if (l < 1.2 || v.normalize().dot(s) < .8) v.copy(s)
    if (this.pari) this.vietato = A.raggio(o, v, Math.max(1, l), false).fermo // un bambino fra la canna e il punto mirato: non si spara nemmeno se il mirino lo scavalca
  }
  /** Dove si è messa davvero la camera, per il prossimo passo. */
  vede(A, d, pos) { const y0 = d.y ?? A.M.altezza(d.x, d.z); this.camera.t = A.t; this.camera.p.set(pos.x - d.x, pos.y - y0, pos.z - d.z) }
}
