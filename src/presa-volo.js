// La presa sugli sci in volo: la mano destra sulla lamina esterna dello sci destro, appena davanti all'attacco. Il punto e le dita sono
// quelli della sezione vera dello sci (presa-tavola.js); se il braccio non ci arriva sono le gambe a portare lo sci alla mano.
import { Vector3 } from 'three'
import { presaLamina } from './presa-tavola.js'
import { dolce } from './volo-corpo.js'

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), DOVE = -0.27, polo = V()

/** out: la posa già pronta; C: il corpo in volo (volo-corpo.js); vuole 0..1. Aggiunge `tiene` e quanto serve per arrivarci. */
export function presaSci(out, C, vuole, dt) {
  delete out.presa; const su = vuole > 0.5 && !(C.R.aria && C.R.tocca < 0.37), w = C.presa.va([su ? 1 : 0], dt, su ? 21 * C.R.fretta : 12)[0], k = dolce(0.02, 0.97, C.mano.va([su ? w : 0], dt, su ? 24 * C.R.fretta : 20)[0]); if (w <= 0.002) return out
  // prima si china il corpo e il ginocchio destro porta su lo sci, poi arriva la mano
  out.alzaD = (out.alzaD ?? 0) + 0.215 * w; out.bustoAvanti += (82 - out.bustoAvanti) * w; if (k <= 0.002) return out
  const prima = out.tiene
  out.tiene = (tu, petto, assS, su, fronte) => {
    prima?.(tu, petto, assS, su, fronte); const P = tu.piedi[1], sci = P.userData.sci, q = P.quaternion.clone().multiply(sci.quaternion), c = sci.position.clone().applyQuaternion(P.quaternion).add(P.position)
    const t = presaLamina(tu.attrezzi.F, { w: k, presa: { p: [0.05, DOVE] } }, 1, 1, q, c, false)
    t.polo = polo.set(0.75, 0.1, 0.65).clone(); delete t.sci; return [{ k: 0 }, t] // il gomito resta fuori e indietro
  }
  return out
}
