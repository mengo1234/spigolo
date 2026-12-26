// Lasciare lì gli sci (o la tavola) e andare a piedi, e rimetterli. Il movimento con gli sci sta in attacco.js. Sulla tavola ci si china, si sgancia dietro, poi davanti, e la si gira a pancia in giù perché non scappi.
// La tavola si rimette al contrario. La camera scende dietro i talloni, così si vede. Il tempo e la frenata sono quelli di stacco.js.
import * as THREE from 'three'
import { limita } from './corpo.js'
import { posaIdeale } from './sciatore.js'
import { Stacco } from './stacco.js'
import { CLIC, LARGO, MEZZO, vesti } from './attacco.js'
import { posaDi } from './tavola-scena.js'
import { fotogramma, liscio as sf } from './posa-piedi.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), SUOLA = 0.13, TALLONE = 0.055, S0 = V()
const tra = (a, b, k) => a + (b - a) * k, mix = (a, b, k) => a.map((v, i) => tra(v, b[i], k)), gobba = (a, b, c, d, u) => sf(a, b, u) * (1 - sf(c, d, u))
/** Una riga di chiavi [u, ...valori], morbida fra una e l'altra. */
const chiavi = (K, u) => { let i = 0; while (i < K.length - 2 && u > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], k = sf(a[0], b[0], u); return a.slice(1).map((v, j) => tra(v, b[j + 1], k)) }
/** Di quanto si finisce di fianco agli attrezzi, in metri. */
export const FIANCO = { tavola: 0.46 }
export const LASCIA = { sci: 2.9, tavola: 3.3 }, RIMETTI = { sci: 2.55, tavola: 2.7 }
const SCATTI = [[0.2, 1], [0.46, 1]] // tavola: dietro, davanti

export class Sgancio extends Stacco {
  constructor(verso, d, fine, { mezzo, aste } = {}) { super(verso, fine); this.tipo = d.attrezzo === 'tavola' ? 'tavola' : 'sci'; this.dura = (verso > 0 ? LASCIA : RIMETTI)[this.tipo]; this.mezzo = mezzo; this.aste = aste; this.passi = this.tipo === 'tavola' ? SCATTI : verso > 0 ? CLIC.lascia.map((s) => [s - 0.02, 1]) : CLIC.rimette.map((s) => [0.95 - s, 1]); this.F = fotogramma(); this.lato = d.guardia === 'goofy' ? -1 : 1; this.fakie = d.fakie; this.cam = 0 }
  /** Dove sta chi è sceso, rispetto agli attrezzi: { x, z, rotta }. */
  static accanto(q) { const l = q.tipo === 'tavola' ? FIANCO.tavola * (q.lato ?? 1) : (q.mezzo ?? MEZZO) + LARGO; return { x: q.x + Math.cos(q.rotta) * l, z: q.z + Math.sin(q.rotta) * l, rotta: q.tipo === 'tavola' ? q.rotta + (q.lato ?? 1) * Math.PI / 2 : q.rotta } }

  veste(scena, da, dt) {
    if (this.tipo !== 'tavola') { vesti(this, scena, da, dt); return }
    const d = scena.d, M = scena.ap, n = M.normale(d.x, d.z), g = scena.tu.gruppo, su = S0.copy(n) // la verticale vista dagli sci, che stanno sul pendio
    const f = V(Math.sin(d.rotta), 0, -Math.cos(d.rotta)); f.addScaledVector(su, -f.dot(su)).normalize(); const r = V().crossVectors(f, su); this.lx = limita(r.y / su.y, -0.7, 0.7); this.lz = limita(-f.y / su.y, -0.7, 0.7)
    this.tavola(scena, dt); g.updateMatrixWorld()
  }

  tavola(scena, dt) {
    const u = this.u, P = posaDi(scena), l = this.lato, dietro = sf(0.24, 0.4, u), davanti = sf(0.5, 0.68, u), sD = Math.sin(Math.PI * limita((u - 0.24) / 0.16, 0, 1)), sA = Math.sin(Math.PI * limita((u - 0.5) / 0.18, 0, 1)), gira = sf(0.78, 0.92, u), prende = gobba(0.72, 0.79, 0.91, 0.96, u), X = 0.46
    const [ax, ay, az, bx, by] = chiavi([[0, -0.03, 0.86, 0, 0.08, 1], [0.1, -0.16, 0.56, 0.08, 0.62, 0.8], [0.21, -0.16, 0.55, 0.08, 0.64, 0.78], [0.3, -0.06, 0.72, -0.06, 0.4, 0.9], [0.4, 0.05, 0.62, -0.05, 0.6, 0.8], [0.47, 0.03, 0.58, -0.08, 0.66, 0.76], [0.56, 0.28, 0.8, 0, 0.3, 0.95], [0.68, X, 0.92, 0, 0.06, 1], [0.79, X + 0.02, 0.62, 0, -0.72, 0.75], [0.91, X + 0.03, 0.66, 0, -0.62, 0.8], [1, X, 0.935, 0.0, 0.05, 1]], u), e = this.lx * l
    const mD = [0.06, 0.2, 0.24], mA = [0.06, 0.2, -0.24], lungo = [ax + 0.12, ay + 0.02, 0.32], lungoA = [ax + 0.12, ay + 0.02, -0.32], kD = gobba(0.05, 0.12, 0.22, 0.27, u), kA = gobba(0.36, 0.42, 0.48, 0.53, u), bordo = [0.14 * Math.cos(Math.PI * gira) + (1 - gira) * 0, 0.05 + 0.3 * Math.sin(Math.PI * gira), 0]
    const guarda = sf(0.6, 0.74, u) // sceso, ci si volta verso la tavola per girarla, poi si torna a guardare fuori
    const f = { a: [ax + e * ay, ay, az + this.lz * ay], su: [bx + e, by, this.lz], fr: [1 - 2 * prende, -0.35, 0], m: [mix(mix([ax + 0.3, ay + 0.1, -0.35], lungoA, sf(0.5, 0.7, u)), mix(mA, [bordo[0], bordo[1], -0.24], sf(0.6, 0.7, u)), Math.max(kA, prende)), mix(mix([ax + 0.28, ay + 0.06, 0.3], lungo, sf(0.5, 0.7, u)), mix(mD, [bordo[0], bordo[1], 0.24], sf(0.6, 0.7, u)), Math.max(kD, prende))],
      g: [[0.2, -0.3, -0.9], [0.2, -0.3, 0.9]], c: [0, tra(0, 0.12, gira) + 0.3 * Math.sin(Math.PI * gira), 0], t: [0, 0, 180 * gira], te: [-24 * Math.max(kD, kA, prende), 0], gi: [[1, 0.2, -0.2], [1, 0.2, 0.2]], diritto: true, curva: 0, galla: 0, carica: 0, w: 0 }
    if (prende > 0.02) f.gi = [[1 - 2 * 0, 0.2, -0.2], [1, 0.2, 0.2]]
    if (u > this.passi[0][0]) f.libero = { w: 1, p: [tra(-0.0, X, dietro), 0.13 * sD + (1 - dietro) * 0.05, tra(0.275, 0.12, dietro)], giro: -82, alza: -0.35 * sD }; if (u > this.passi[1][0]) f.avanti = { w: 1, p: [tra(0, X, davanti), 0.15 * sA + (1 - davanti) * 0.05, tra(-0.275, -0.12, davanti)], giro: -98, alza: -0.35 * sA }
    P.metti({ ...posaIdeale(0), rotta: 0, tempo: scena.t, vento: 0, mani: ['sciolta', 'sciolta'] }, f, l, { attrezzo: 'tavola', fakie: this.fakie, v: 0, spigolo: 0 })
  }

  /** Bassa, dietro e di fianco: si vedono i talloni. Alla fine raggiunge la camera di chi cammina. */
  inquadra(scena, pos, mira) {
    const d = scena.d, M = scena.ap, T = this.tipo === 'tavola', l = T ? this.lato : 1, v = scena.verticale ? 1.3 : 1, r = d.rotta, q = (dx, dy, dz) => { const x = d.x + Math.cos(r) * dx - Math.sin(r) * dz, z = d.z + Math.sin(r) * dx + Math.cos(r) * dz; return V(x, Math.max((d.y ?? M.altezza(d.x, d.z)) + dy, M.altezza(x, z) + 0.3), z) }
    const u = this.verso > 0 ? this.u : 1 - this.u, k = sf(0, 0.6, this.t) * (1 - sf(0.86, 1, u)), gira = 0.12 * this.t
    pos.lerp(T ? q(l * (2.5 * v - gira), 0.95, 1.6 * v) : q(1.45 * v + gira * 0.6, 0.86, 2.7 * v - gira), k); mira.lerp(T ? q(l * 0.1, 0.5, 0) : q(0.16, 0.72, -0.1), k)
  }
  /** Gli attrezzi come sono adesso, da lasciare nel mondo: gli stessi pezzi, con le stesse geometrie. */
  copia(scena) {
    const tu = scena.tu, g = new THREE.Group(), prendi = (o) => { o.updateWorldMatrix(true, true); const c = o.clone(true); c.traverse((m) => { m.visible = true; m.userData = { ...m.userData, condivisa: true } }); o.matrixWorld.decompose(c.position, c.quaternion, c.scale); g.add(c); return c }
    if (this.tipo === 'tavola') prendi(scena.posaT.T.gruppo); else { for (const P of tu.piedi) prendi(P.userData.sci); for (const b of tu.bastoni) { const c = prendi(b), l = c.children.find((m) => m.geometry === tu.dita?.pezzi?.[tu.bastoni.indexOf(b)]?.appeso?.geometry); if (l) { l.geometry.computeBoundingBox(); l.rotation.x = 2.95; l.position.y = 0.168 } } } // il laccio, con nessuno che lo tiene, ricade lungo il manico
    return g
  }
}
