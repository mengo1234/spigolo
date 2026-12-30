// Chi lavora sui mezzi: soccorritori sulle motoslitte rosse e gattisti in cabina. Se glielo porti via scendono, protestano, e lo dicono ai carabinieri.
// Lo stesso corpo della gente in pista (folla.js) con le mosse di servizio (figure-azione.js).
import * as THREE from 'three'
import { officina as O } from './folla.js'
import { P, SERVIZIO } from './figure-azione.js'
import { dice } from './gente-pista.js'
import { SEDILE } from './gatti.js'
import { vivo } from './vivo.js'
import { GuidaAuto } from './guida-auto.js'
import { affida, congeda } from './gente-affidata.js'

const uno = (l) => l[Math.random() * l.length | 0], CORPI = ['c0', 'c1', 'c2']
export const FRASI = {
  slitta: ['Ehi! Quella è del soccorso!', 'Fermo! Mi serve per i feriti!', 'Halt! Das ist mein Schlitten!', 'Riportala subito!'],
  gatto: ['Oh! Il mio gatto!', 'Ma sei matto? Pesa nove tonnellate!', 'He! Die Pistenraupe!', 'E adesso chi la batte la pista?'],
}
const POSTO = { slitta: [0, 0.0, 0], gatto: [0, SEDILE[1] - 0.80, SEDILE[2] - 0.05] }

export class Autisti {
  constructor(G) { this.G = G; this.lista = []; this.auto = new GuidaAuto(G) } // chi guida le auto, e chi gliele ruba
  get forze() { const C = this.G.S?.R?.extra?.azione?.carabinieri; return C }
  nuovo(q) {
    const C = this.forze; if (!C?.pronti || this.lista.length >= 4) return null; const i = this.lista.length, g = new THREE.Group(), lod = new THREE.LOD(), k = q.id % 3, mat = O.materialePersona({ ...O.vestito(q.id * 5 + (q.T.di === 'gatto' ? 2 : 11)), fantasia: 0 })
    const maglie = [0, 1, 2].map((n) => { const o = new THREE.Mesh(O.indicizza(C.forme.get(`${CORPI[k]}:${n}`)), mat); o.castShadow = o.receiveShadow = true; o.userData.condivisa = true; o.frustumCulled = false; lod.addLevel(o, [0, 14, 55][n]); return o }); g.add(lod); const n = { g, corpo: lod, maglie, i, w: new Float32Array(SERVIZIO), T: new Float32Array(SERVIZIO), q, fase: 'siede', t: 0, parla: 0, x: q.x, z: q.z }; n.w[q.T.di === 'gatto' ? P.passeggero : P.guida] = 1; this.lista.push(n); return n
  }
  passo(dt, S, A) {
    const d = S.d; this.G.S = S; this.auto.passo(dt, S, A); for (const q of this.G.lista) if (q.guidato && !q.chi && !q.preso && Math.hypot(d.x - q.x, d.z - q.z) < 110) { this.forze?.prepara?.(); const n = this.nuovo(q); if (n) { q.chi = n; this.G.sveglia(q) } }
    for (let i = this.lista.length - 1; i >= 0; i--) { const n = this.lista[i], l = Math.hypot(d.x - n.x, d.z - n.z); if (l > (n.fase === 'siede' ? 170 : 130)) { congeda(n); n.g.removeFromParent(); n.q.chi = n.q.chi === n ? null : n.q.chi; this.lista.splice(i, 1); continue } this.muovi(n, dt, d, l, S, A) }
  }
  muovi(n, dt, d, l, S, A) {
    const q = n.q, T = n.T, G = q.T.di === 'gatto', M = this.G.M; T.fill(0); n.t += dt; if (n.parla > 0 && (n.parla -= dt) <= 0 && n.fum) n.fum.visible = false
    if (n.fase === 'siede') {
      const casa = q.visto?.telaio; if (casa && n.g.parent !== casa) { casa.add(n.g); n.g.position.set(...POSTO[q.T.di]); n.g.quaternion.identity() } T[G ? P.passeggero : P.guida] = 1; n.x = q.f?.x ?? q.x; n.z = q.f?.z ?? q.z
      if (l < 7 && !n.saluto) { n.saluto = true; dice(n, G ? 'Attento alla lama!' : 'Tutto bene?', 2.2, G ? 1.9 : 2.1) }
    } else {
      const u = Math.min(1, n.t / 0.7), x = n.da[0] + (n.a[0] - n.da[0]) * u, z = n.da[1] + (n.a[1] - n.da[1]) * u, y1 = M.altezza(x, z); n.x = x; n.z = z; let k = 9
      if (n.t < 0.7) T[P.indietro] = 1; else if (n.t < 6) { const b = (n.t * 1.4) % 1; T[b < 0.5 ? P.urla : P.maniSu] = 1 } else if (n.t < 9) T[P.telA] = 1; else T[P.fermo] = 1
      if (n.t > 0.8 && !n.grida) { n.grida = true; dice(n, uno(FRASI[q.T.di]), 3.2, 2.35); A.suono?.botta?.() } if (n.t > 6 && !n.chiama) { n.chiama = true; dice(n, 'Pronto, carabinieri?', 2.6, 2.35); this.forze?.chiamata?.([this.G.q?.f.x ?? d.x, this.G.q?.f.z ?? d.z]) }
      n.g.position.set(x, n.da[2] + (y1 - n.da[2]) * u + 0.5 * Math.sin(Math.PI * u) * (u < 1 ? 1 : 0) + 0.03, z); const verso = Math.atan2(d.x - x, d.z - z), g = Math.atan2(Math.sin(verso - n.yaw), Math.cos(verso - n.yaw)); n.yaw += g * Math.min(1, dt * 4); n.g.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), n.yaw)
    }
    const f = Math.min(1, dt * 8), w = n.w; for (let i = 0; i < SERVIZIO; i++) w[i] += (T[i] - w[i]) * f; for (const o of n.maglie) { const m = o.morphTargetInfluences; for (let i = 1; i < SERVIZIO; i++) m[i - 1] = w[i] }
    affida(n, [0, 2, 1][q.id % 3], 'a', () => ({ ...O.vestito(q.id * 5 + (G ? 2 : 11)), fantasia: 0 })); let su = n.g; while (su.parent && su.visible) su = su.parent; n.vivo = !!su.isScene && su.visible; (n.dove ??= new THREE.Vector3()).setFromMatrixPosition(n.g.matrixWorld) // seduto sta dentro il mezzo: il posto nel mondo si legge da lì
  }
  /** Giù di lì: un salto di lato, dalla parte opposta a chi arriva. */
  scaccia(q, lato) {
    const n = q.chi, f = q.f; if (!n) return; const c = Math.cos(f.rotta), s = Math.sin(f.rotta), L = q.T.di === 'gatto' ? 3.6 : 1.9; n.fase = 'giu'; n.t = 0; n.da = [f.x, f.z, f.y + (q.T.di === 'gatto' ? 1.2 : 0.2)]; n.a = [f.x - c * lato * L, f.z - s * lato * L]; n.yaw = Math.PI - f.rotta; this.G.M.scena.add(n.g); q.chi = null; q.guidato = false; vivo.manda('sfrattato-mezzo', { x: f.x, z: f.z })
  }
}
