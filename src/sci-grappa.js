// Lo sci dei bicchierini. Fra un giro e l'altro è dritto in piedi accanto al primo dei quattro, coi bicchierini vuoti fissati sopra, e loro chiacchierano in cerchio.
// Quando tocca a loro si mettono in riga, lo abbassano, si versa, si beve tutti insieme, si ride, e si torna in cerchio. Lo usano festa.js e lo studio: una regia sola.
import { Matrix4, Vector3, Quaternion, Euler } from 'three'
import { rito } from './intenzioni.js'
import { AZIONI, liscio } from './movimenti.js'

const M1 = new Matrix4(), M2 = new Matrix4(), M3 = new Matrix4(), P = new Vector3(), Q = new Quaternion(), E = new Euler(), S1 = new Vector3(1, 1, 1), H = {}
const DURA = 17, MEZZO = 1.285, lerp = (a, b, k) => a + (b - a) * k, onda = (a, b, c, d, f) => liscio(a, b, f) * (1 - liscio(c, d, f))
/** Il cerchio: dove sta ognuno rispetto al mezzo della riga. Distanze diverse, nessuno in fila. */
const CERCHIO = [[-.74, .14], [-.40, -.50], [.44, -.62], [.88, .06]]

export function sciGrappa(S, T, g, cose, t, casco, tavola) {
  const l = T.sci.gente, u = rito(S, 'sci', t, DURA, 25, 70), f = u < 1 ? u : 0, ins = onda(0, .10, .90, 1, f), h = onda(.09, .20, .82, .92, f), su = onda(.27, .38, .61, .73, f), be = onda(.38, .46, .55, .61, f)
  const cx = T.sci.x, zc = g.gente[l[0]].d.z, y = lerp(1.12, 1.50, su); let festa = true
  E.set(-.95 * be, 0, (1 - h) * Math.PI / 2); P.set(lerp(cx - lerp(.52, .72, ins), cx, h), lerp(MEZZO, y, h), zc + lerp(.48, .372 - .05 * su, h)); M1.compose(P, Q.setFromEuler(E), S1)
  l.forEach((i, k) => {
    const p = g.gente[i], m = p.m, [ox, oz] = CERCHIO[k], x = cx + ox, z = zc + oz; if (p.rif.stato !== 'festa') festa = false
    const q = m.meta ??= { x: 0, z: 0, giro: 0 }; q.x = lerp(x, p.d.x, ins); q.z = lerp(z, p.d.z, ins); q.giro = lerp(Math.atan2(cx - x, zc + .1 - z), p.d.giro ?? 0, ins)
    m.fase = f; m.primo = k === 0; m.h = h; m.bevi = be; m.su = su; m.asse = M1; m.u = p.d.x - cx
  })
  if (!tavola) return
  if (!festa || !casco) { cose.nascondi(tavola.h); for (const b of tavola.b) if (b) cose.nascondi(b); return }
  const w = g.G.matrixWorld, lontano = (b) => g.visto > casco * (b.banda ? 1 : 1.15), pieno = Math.max(.08, onda(.20, .26, .42, .56, f)); cose.metti(tavola.h, M2.multiplyMatrices(w, M1), 1, lontano(tavola.h))
  l.forEach((i, k) => { const b = tavola.b[k]; if (b) cose.metti(b, M2.multiplyMatrices(M3.multiplyMatrices(w, M1), M1B.makeTranslation(g.gente[i].d.x - cx, .040, 0)), pieno, lontano(b)) })
}
const M1B = new Matrix4()
/** Una mano sullo sci, nel punto u della sua lunghezza. */
function sullo(c, i, u, m) {
  P.set(u, 0, 0).applyMatrix4(m.asse); const p = c.locale(H, P.x, P.y, P.z), s = i ? -1 : 1, h = m.h
  c.mano(i, p.x, p.y - .045 * h, p.z - .087, 1); c.palmo(i, -s * lerp(.3, .1, h), .15 * h, .95, -s * (1 - h), h, -.1 * h); c.dita(i, .45, .3); c.gomito(i, s, -.8, -.1)
}
/** Che cosa fa adesso uno dei quattro: chiacchiera, o tiene lo sci. */
export function faSci(p) { const m = p.m, si = m.asse && m.h > .55; if (si !== m.tieneSci) { m.tieneSci = si; p.mente?.svolta(p.corpo, .8) } return si ? 'scigrappa' : m.primo ? 'reggeSci' : 'parla' }
const CHIACCHIERA = { bicchiere: -1, libere: true }
AZIONI.reggeSci = (c, t, m) => { AZIONI.parla(c, t, CHIACCHIERA); sullo(c, 1, lerp(-.12, m.u - .135, m.h), m) }
const insieme = AZIONI.scigrappa
AZIONI.scigrappa = (c, t, m) => { insieme(c, t, m); if (m.asse) for (const i of [0, 1]) sullo(c, i, m.u + (i ? -.135 : .135), m) }
