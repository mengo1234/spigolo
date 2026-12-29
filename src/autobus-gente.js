// Chi viaggia sull'autobus, da vicino: le persone vere del gioco (persone.js), sedute ai loro posti, e chi guida con le mani sul volante.
// Da lontano, e finché non sono pronte, restano le figure sedute di autobus.js.
//   const G = new GenteAutobus(scena)      G.passo(persone, matrice dell'autobus, dt, { quanti, dist, sterzo }) → vero se si vedono loro      G.togli()
import * as THREE from 'three'
import { AZIONI } from './movimenti.js'

/** Da quanti metri compaiono, e oltre quanti si congedano. Al massimo quanti passeggeri veri: ognuno occupa una riga fra le persone del mondo. */
export const VERI = { dentro: 75, fuori: 120, quanti: 12 }
const PIANO = 0.65, TIPI = ['sciatore', 'sciatrice', 'piumino', 'montanaro', 'sciatore', 'nonna', 'piumino', 'sciatrice', 'nonno', 'anni80', 'sciatrice', 'sciatore'], FA = ['guarda', 'parla', 'guarda', 'dorme', 'parla', 'guarda']
const VOLANTE = { x: 0.62, y: 1.32, z: 3.56, r: 0.225, pende: 0.62 }

export class GenteAutobus {
  constructor(scena) { this.scena = scena; this.g = null }
  nasce(persone, posti) {
    const palco = this.palco = new THREE.Group(); palco.name = 'gente-autobus'; palco.matrixAutoUpdate = false; this.scena.add(palco); this.persone = persone
    const siede = (i, [x, y, z], capo) => ({ tipo: capo ? 'montanaro' : TIPI[i % TIPI.length], x, z, y: PIANO, giro: 0, seme: 9100 + i * 37, energia: 0.4, recita: (p, dt) => this.recita(p, dt, i, capo, y, x, z) })
    this.g = persone.gruppo({ G: palco, nome: 'autobus', seme: 91, suolo: () => PIANO, gente: [siede(0, [0.62, 1.09, 3.02], true), ...posti.slice(0, VERI.quanti).map((p, i) => siede(i + 1, p, false))] })
  }
  recita(p, dt, i, capo, y, x, z) {
    const c = p.corpo, t = p.t, seme = p.seme, m = p.m; if (!p.fisso) { p.fisso = true; const era = c.quadro.bind(c); c.quadro = (h, r) => { c.x = x; c.z = z - 0.03; c.y = PIANO; c.giro = 0; c.vx = c.vz = 0; era(h, r) } }
    c.x = x; c.z = z - 0.03; c.y = PIANO; c.giro = 0; const sed = y - PIANO + 0.045, tav = sed + 0.115; Object.assign(m, { quota: sed, tavolo: tav, bicchiere: -1 }); m.ora = 'guarda'; AZIONI.siede(c, t, m); const k = c.k
    if (capo) { // le mani alle nove e un quarto, che seguono il volante
      const a = this.sterzo ?? 0; for (const j of [0, 1]) { const s = j ? -1 : 1, q = -a + s * 1.35, u = Math.sin(q) * VOLANTE.r, v = Math.cos(q) * VOLANTE.r, dx = VOLANTE.x + u - x, dy = VOLANTE.y + v * Math.cos(0.62) * 0.85 - PIANO, dz = VOLANTE.z + v * Math.sin(0.62) - z + 0.03; c.mano(j, dx / k, dy / k, dz / k, 1); c.palmo(j, -s * 0.85, -0.10, 0.45, s * 0.25, 0.75, 0.6); c.dita(j, 0.85, 0.6); c.gomito(j, s * 0.7, -0.8, -0.2) }
      c.guarda(x + 0.5 * Math.sin(t * 0.13), 1.55, z + 9, 0.6)
    } else { // le mani in grembo, lo sguardo fuori dal finestrino, sul vicino o davanti
      const fa = FA[seme % FA.length], unite = seme % 3 !== 0; for (const j of [0, 1]) { const s = j ? -1 : 1; c.mano(j, s * (unite ? 0.045 : 0.13) , tav + (unite ? 0.045 + j * 0.02 : 0.03), unite ? 0.24 : 0.33, 1); c.palmo(j, -s * 0.5, -0.1, 0.8, 0, -1, 0); c.dita(j, 0.35, 0.3); c.gomito(j, s * 0.6, -0.5, -0.5) }
      const g = Math.sin(t * 0.11 + seme) + 0.6 * Math.sin(t * 0.27 + seme * 2); if (fa !== 'dorme') c.guarda(x + (g > 0.4 ? Math.sign(x) * 4 : g < -0.8 ? -Math.sign(x) * 1.5 : 0.2), 1.35 + 0.1 * Math.sin(seme), z + (g > 0.4 ? 1.5 : 3), 0.7)
    }
  }
  passo(persone, matrice, posti, dt, { quanti = 0, dist = 1e9, sterzo = 0 } = {}) {
    if (this.g && (dist > VERI.fuori || persone !== this.persone)) this.togli(); if (!persone?.gruppo || !posti) return false; if (!this.g) { if (dist > VERI.dentro) return false; this.nasce(persone, posti) }
    this.sterzo = sterzo * 2.2; this.palco.matrix.copy(matrice); this.palco.updateMatrixWorld(true); const G = this.g; if (!G.pronto) return false
    G.gente.forEach((p, i) => { p.allarme = p.fuga = p.reaz = null; p.rientra = 0; p.rif.aBordo = true; const via = i > quanti; if (via !== (p.rif.stato === 'via') || !['via', 'festa'].includes(p.rif.stato)) { p.rif.stato = via ? 'via' : 'festa'; if (!via) p.corpo.nuovo = true } }); G.calma = 1e9
    return true
  }
  togli() { const g = this.g; if (!g) return; g.via = true; if (g.pronto) g.spegni(); const L = this.persone?.gruppi, i = L?.indexOf(g) ?? -1; if (i >= 0) L.splice(i, 1); this.palco.removeFromParent(); this.g = null }
}
