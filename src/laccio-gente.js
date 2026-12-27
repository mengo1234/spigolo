// Il laccio del bastoncino al polso della gente in pista. Nel pugno di presa-pista.js il guanto sta sempre nello stesso posto rispetto al manico:
// qui il nastro è disegnato una volta, nel sistema del bastone, e segue l'asta senza conti. La mano destra è la sinistra allo specchio.
import { CatmullRomCurve3, Matrix4, Quaternion, Vector3 } from 'three'
import { COSA, Officina } from './attrezzi-forme.js'

/** Il piano del nastro: dalla bocca del fermo (cima) a sotto il polso (fondo), in metri: y lungo il manico, z verso il polso. */
export const PIANO = { cima: [0.066, 0.02], fondo: [-0.062, 0.094] }
/** Il giro nel piano, in millimetri: x (- dorso, + palmo) e t dalla cima verso il fondo. Sta un paio di millimetri fuori dal guanto misurato da prove/laccio-gente.mjs. */
export const GIRO = [[-2, -3], [-15, 13], [-33, 29], [-47, 44], [-56, 60], [-61, 78], [-66, 98], [-66, 118], [-63, 137], [-47, 149], [-28, 148], [-15, 134], [-10, 112], [-4, 90], [2, 74], [8, 58], [11, 42], [9, 24], [4, 8]]
const fatti = new Map()

/** livello 0 da vicino, 1 a media distanza. Colore del filetto: quello del bastone. */
export function laccioGente(livello, colore) {
  const chiave = livello + ':' + colore; if (fatti.has(chiave)) return fatti.get(chiave)
  const { cima, fondo } = PIANO, L = Math.hypot(fondo[0] - cima[0], fondo[1] - cima[1]), dy = (fondo[0] - cima[0]) / L, dz = (fondo[1] - cima[1]) / L
  const largo = new Vector3(0, -dz, dy), curva = new CatmullRomCurve3(GIRO.map(([x, t]) => new Vector3(x / 1000, cima[0] + dy * t / 1000, cima[1] + dz * t / 1000)), true, 'centripetal')
  const o = new Officina(livello), giri = [44, 18][livello], t = new Vector3(), n = new Vector3(), p = new Vector3(), v = new Vector3()
  // Quattro facce col proprio verso. Ogni triangolo c'è due volte, coi due sensi di giro: allo specchio (mano destra) si vede l'altra copia.
  const fascia = (l, basso, alto, cosa, tinta, da = 0, a = 1, passi = giri) => {
    const angoli = [[-l, basso], [-l, alto], [l, alto], [l, basso]]
    for (let f = 0; f < 4; f++) {
      const P = [], N = [], I = [], [A, B] = [angoli[f], angoli[(f + 1) % 4]]
      for (let i = 0; i <= passi; i++) {
        const u = da + (a - da) * i / passi; curva.getPointAt(u % 1, p); curva.getTangentAt(u % 1, t); n.crossVectors(largo, t).normalize()
        for (const [x, y] of [A, B]) P.push(p.x + largo.x * x + n.x * y, p.y + largo.y * x + n.y * y, p.z + largo.z * x + n.z * y)
        v.copy(f % 2 ? n : largo).multiplyScalar(f === 0 || f === 3 ? -1 : 1); N.push(v.x, v.y, v.z, v.x, v.y, v.z)
        if (i < passi) { const k = 2 * i; I.push(k, k + 2, k + 1, k + 1, k + 2, k + 3, k, k + 1, k + 2, k + 1, k + 3, k + 2) }
      }
      o.aggiungi(P, N, I, cosa, tinta)
    }
  }
  fascia(0.0062, -0.0002, 0.0014, COSA.stoffa, 0x1d2026)
  if (!livello) { fascia(0.0011, 0.0013, 0.00165, COSA.stoffa, colore); fascia(0.0076, -0.0006, 0.0032, COSA.gomma, 0x15171b, 0.055, 0.1, 6); fascia(0.0022, 0.0031, 0.0036, COSA.vernice, colore, 0.062, 0.093, 4) }
  const g = o.geometria(); fatti.set(chiave, g); return g
}

const dal = new Vector3(), giu = new Vector3(), fuori = new Vector3(), perno = new Vector3(), qa = new Quaternion(), qb = new Quaternion(), qo = new Quaternion(), sc = new Vector3(), T = new Matrix4()
const LUNGO = Math.hypot(PIANO.fondo[0] - PIANO.cima[0], PIANO.fondo[1] - PIANO.cima[1])
const VERSO = new Vector3(0, (PIANO.fondo[0] - PIANO.cima[0]) / LUNGO, (PIANO.fondo[1] - PIANO.cima[1]) / LUNGO), CIMA = new Vector3(0, ...PIANO.cima), PESO = .15

/** Mano aperta: il nastro resta appeso al fermo e pende. Scrive in M la sua matrice.
 *  asta e q: posto e verso del bastone; lato 1 per la destra (allo specchio); suolo: quota della neve, dove si appoggia;
 *  s: memoria della mano (l'ultimo verso q e quanto è molle, 0 finché la mano è dentro), così scende piano dalla presa e ritarda quando il bastone si muove; onda: ondeggia, in radianti. */
export function laccioAppeso(M, asta, q, k, lato, suolo, s, dt, onda = 0) {
  qa.copy(q)
  dal.copy(VERSO).applyQuaternion(qa); perno.copy(CIMA).multiplyScalar(k).applyQuaternion(qa).add(asta)
  // Giù, un poco scostato dalla parte del fermo per non entrare nel manico; vicino alla neve si corica di lato.
  fuori.set(0, 0, 1).applyQuaternion(qa); fuori.y = 0
  if (fuori.lengthSq() < 1e-4) fuori.set(1, 0, 0); else fuori.normalize()
  const cade = Math.min(1, Math.max(-.2, (perno.y - suolo - .012) / (PESO * k))), a = Math.min(Math.acos(cade), Math.PI / 2 + .2), inclina = Math.max(a, .3 + onda)
  giu.copy(fuori).multiplyScalar(Math.sin(inclina)); giu.y = -Math.cos(inclina)
  qo.setFromUnitVectors(dal, giu).multiply(qa)
  const f = 1 - Math.exp(-9 * Math.min(.1, Math.max(0, dt)))
  if (!s.q) { s.q = new Quaternion().copy(qo); s.molle = 1 }
  s.q.slerp(qo, f); s.molle += (1 - s.molle) * f; qb.copy(s.q)
  // Senza la mano dentro le due metà si avvicinano: l'anello si chiude a metà.
  const x = k * (1 - .55 * s.molle)
  M.compose(perno, qb, sc.set(lato ? -x : x, k, k)); T.makeTranslation(-CIMA.x, -CIMA.y, -CIMA.z); return M.multiply(T)
}

/** Lo stesso nastro già steso lungo il manico, per i bastoncini persi nella neve. */
export function laccioSteso(colore) {
  const g = laccioGente(0, colore).clone(), M = new Matrix4()
  qo.setFromUnitVectors(VERSO, dal.set(0, -.985, .17).normalize())
  M.makeTranslation(CIMA.x, CIMA.y, CIMA.z).multiply(T.makeRotationFromQuaternion(qo)).multiply(T.makeScale(.4, 1, 1)).multiply(T.makeTranslation(-CIMA.x, -CIMA.y, -CIMA.z))
  return g.applyMatrix4(M)
}
