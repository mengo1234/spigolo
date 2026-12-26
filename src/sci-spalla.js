// Passaggio nel numero del salto dal tetto. Lo zero corrisponde alla spalla e l'uno
// all'appoggio. Al ritorno si ripercorrono le stesse pose nel verso opposto.
import { MathUtils as M } from 'three'

const fase = (u, a, b) => M.smootherstep(u,a,b)

export function mettiSci(c, i, presa, f, su, u, out) {
  const lato = i ? -1 : 1, s = Math.sin(c.giro), k = Math.cos(c.giro)
  const separa = fase(u, .08, .68), apri = fase(u, .12, .43)
  const terra = fase(u, .36, 1), giu = fase(u, .14, .96)
  const alza = fase(u, 0, .13) * (1 - fase(u, .13, .37))
  // La coppia esce di lato e si divide davanti al busto prima della discesa.
  const x = M.lerp((presa.x - c.x) * k - (presa.z - c.z) * s - lato * .012, lato * .24, separa)
  const z = M.lerp((presa.x - c.x) * s + (presa.z - c.z) * k + .20, .43, apri)
  out.x = M.lerp(c.x + x*k + z*s, f.x, terra)
  out.z = M.lerp(c.z + z*k - x*s, f.z, terra)
  out.y = M.lerp(presa.y + .085 + i * .03, f.y + .025, giu) + .065 * alza
  out.su = M.lerp(.30, su, fase(u,.12,.8))
  out.rollio = i ? Math.PI * (1 - fase(u,.32,.72)) : 0
  return out
}

const locale = { x: 0, y: 0, z: 0 }
// La destra regge la coppia, la sinistra prende lo sci esterno mentre si allargano.
// Le dita si aprono prima che la coda tocchi il suolo. Si lascia al corpo il rilascio.
export function afferraSci(c, i, q, u, B) {
  const presa = (i ? 1 : fase(u,.03,.35)) * (1-fase(u,.54,.79))
  if (!presa) return
  const p = c.locale(locale,q.x,q.y,q.z), lato = i ? -1 : 1
  const o = i ? B.R : B.L, t = c.T
  const s = Math.sin(q.su), k = Math.cos(q.su)
  const d = .19 * (1 - fase(u,.17,.46))
  const x = p.x + lato*.064
  const y = p.y - s*d + .072
  const z = p.z + k*d - .046
  c.mano(i,M.lerp(t[o],x,presa),M.lerp(t[o+1],y,presa),M.lerp(t[o+2],z,presa),presa)
  c.palmo(i,-lato*.6,-.68,.46,-lato*.74,.67,0)
  c.gomito(i,lato*.78,-1,-.28)
  c.dita(i,.16+.52*presa,.18+.34*presa)
}
