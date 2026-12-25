// I comandi fatti col corpo che servono a rifugio e zaino: «sì» e «no» piegandosi a destra o a sinistra e tenendo, «zaino» con una
// mano alla schiena. Qui si leggono e si mandano sul filo comune: chi li usa ascolta solo `vivo.su('comando')`, come per il joystick.
import { Gesti } from './gesti.js'
import { vivo } from './vivo.js'

const SOGLIA = 9.5, MOLLA = 5, TIENI = 0.62, RIPETI = 1.05

export class Scelta {
  constructor() { this.gesti = new Gesti(); this.azzera() }
  azzera() { if (this.giu) vivo.manda('comando', { che: this.giu, giu: false, dx: 0, dy: 0, da: 'corpo' }); this.giu = null; this.verso = 0; this.t = 0; this.libero = false; this.ultimo = null }

  /** Di quanto sei piegato di lato, gradi: tutto il corpo, + = a destra. */
  static lato(m) { return m ? (m.busto ?? 0) * 0.55 + (m.gambe ?? 0) * 0.45 : 0 }

  /** Mentre c'è da scegliere. Torna { verso, k }: da che parte sei e quanto manca (0..1), per l'anello attorno alla scelta. */
  passo(m, dt) {
    const l = Scelta.lato(m), a = Math.abs(l)
    if (!this.libero) { if (a < MOLLA + 1) this.libero = true; else return { verso: 0, k: 0 } } // si entra spesso curvando: prima si torna dritti
    if (this.giu) {
      if (a < MOLLA || Math.sign(l) !== this.verso) { vivo.manda('comando', { che: this.giu, giu: false, dx: 0, dy: 0, da: 'corpo' }); this.giu = null; this.t = 0; this.verso = 0; return { verso: 0, k: 0 } }
      if (this.giu === 'no' && (this.t += dt) > RIPETI) { this.t = 0; vivo.manda('comando', { che: 'no', giu: true, dx: 0, dy: 0, da: 'corpo' }) } // tenendo il no si scorre
      return { verso: this.verso, k: 1 }
    }
    if (a < SOGLIA) { this.t = Math.max(0, this.t - dt * 2.5); if (!this.t) this.verso = 0; return { verso: this.verso, k: this.t / TIENI } }
    if (Math.sign(l) !== this.verso) { this.verso = Math.sign(l); this.t = 0 }
    if ((this.t += dt) >= TIENI) { this.giu = this.verso > 0 ? 'si' : 'no'; this.t = 0; vivo.manda('comando', { che: this.giu, giu: true, dx: 0, dy: 0, da: 'corpo' }); return { verso: this.verso, k: 1 } }
    return { verso: this.verso, k: this.t / TIENI }
  }

  /** Mentre si scia: la mano va allo zaino? */
  schiena(m) { if (this.gesti.leggi(m, 'schiena')) { vivo.manda('comando', { che: 'zaino', giu: true, dx: 0, dy: 0, da: 'corpo' }); vivo.manda('comando', { che: 'zaino', giu: false, dx: 0, dy: 0, da: 'corpo' }) } }
}

/** Dentro una scena i bollini della mappa non c'entrano: via tutti, e dopo ognuno torna com'era. */
export function togliBollini(scena) { const via = []; scena.traverse((o) => { if (o.isSprite && o.layers.isEnabled(0)) { o.layers.disable(0); via.push(o) } }); return via }
export function rimettiBollini(via) { for (const o of via ?? []) o.layers.enable(0); return [] }
