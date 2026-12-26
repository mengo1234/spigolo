// Le persone sulla lama del gatto: prese da davanti finiscono dentro la lama, si agitano, salgono con lei e scivolano giù quando la si inclina.
// Bambini, allievi e maestri mai: urti-mezzi.js ferma il mezzo prima, e qui si ricontrolla. Nessuno si fa male: sono cadute da neve.
import * as THREE from 'three'
import { limita } from './corpo.js'
import { protetto } from './armi.js'
import { dice } from './gente-pista.js'
import { LAMA } from './gatti.js'
import { vivo } from './vivo.js'

export const PORTATI = { quanti: 3, peso: 78, resta: 11 }
const FRASI = ['Mettimi giù!', 'Ehi! Ma sei matto?', 'Aiuto, fermati!', 'Lass mich runter!', 'Fammi scendere subito!'], V = new THREE.Vector3(), caso = (a, b) => a + Math.random() * (b - a)

export class GenteLama {
  constructor(G) { this.G = G; this.lista = [] }
  get massa() { return this.lista.length * PORTATI.peso }
  /** Uno davanti al coltello: vero se la lama se lo prende. la: di fianco, + a destra. */
  prendi(n, la, ux, uz, v, S) {
    if (protetto(n) || !n.g || this.lista.length >= PORTATI.quanti || this.lista.some((q) => q.n === n || Math.abs(q.la - la) < 0.55)) return false
    this.G.M.urti.travolge(n, ux * v, uz * v, 1.2, S); const a = n.azione; if (a?.fa !== 'cade' || a.x === undefined) return false
    a.male = 0; a.rotoli = 0; a.sangue = false; this.lista.push({ n, a, la: limita(la, -LAMA.mezza + 1, LAMA.mezza - 1), t: 0, parla: caso(0.8, 2), verso: Math.random() < 0.5 ? 1 : -1, su: 0 }); return true
  }
  /** Dopo che la gente ha fatto il suo passo. lama: gatto.js. */
  passo(dt, S, lama) {
    const q = lama.di; for (let i = this.lista.length - 1; i >= 0; i--) {
      const p = this.lista[i], { n, a } = p, f = q?.f; p.t += dt; const lascia = !f || q.perso || lama.apre > 0.35 || p.t > PORTATI.resta || (lama.b < 0.2 && Math.abs(f.v) < 0.4 && p.t > 2.5)
      if (!n.vivo || n.azione !== a || a.fa !== 'cade') { this.lista.splice(i, 1); continue }
      if (lascia) { const s = Math.sin(f?.rotta ?? 0), k = Math.cos(f?.rotta ?? 0), via = p.t > PORTATI.resta ? 0.4 : 1.3; a.vx = (f?.vx ?? 0) + s * via; a.vz = (f?.vz ?? 0) - k * via; a.vy = 0; a.giro = caso(-2, 2); if (a.fase2 !== undefined) a.resta = a.t - a.fase2 + caso(0.8, 1.6); this.lista.splice(i, 1); vivo.manda('rovesciato', { n, x: a.x, z: a.z }); continue }
      p.su += ((lama.b > 0.3 ? 1 : 0) - p.su) * Math.min(1, dt * 5); const pala = q.visto.pala, fondo = lama.inPala > 0.4 ? 0.98 : 0.2 // sulla neve, se ce n'è, se no in fondo alla lama
      V.set(p.la - LAMA.perno[0], fondo * p.su + 0.02 - LAMA.perno[1], LAMA.z + 0.42 + 0.5 * (1 - p.su) - LAMA.perno[2]).applyMatrix4(pala.matrixWorld); const h = this.G.M.altezza(V.x, V.z), k = Math.min(1, p.t * 6)
      const ox = a.x, oz = a.z; a.x += (V.x - a.x) * k; a.z += (V.z - a.z) * k; a.h = Math.max(0, (V.y - h) * p.su); a.vx = f.vx; a.vz = f.vz; a.vy = 0; void ox; void oz
      const lungo = Math.PI - f.rotta + p.verso * Math.PI / 2, d = Math.atan2(Math.sin(lungo - a.yaw), Math.cos(lungo - a.yaw)); a.yaw += d * Math.min(1, dt * 5); a.giro = 0; if (a.fase2 !== undefined) a.resta = a.t - a.fase2 + 1 // finché è lassù non si rialza
      n.x = a.x; n.z = a.z; S.gente.posa(n, a.x, a.z, a.yaw + Math.sin(p.t * 7 + n.i) * 0.07, 0.03 + a.h); if ((p.parla -= dt) < 0) { p.parla = caso(3, 5); dice(n, FRASI[Math.random() * FRASI.length | 0], 2.2, 1.2) }
    }
  }
}
