// Chi gioca, in Node, con una granata in mano: a piedi passa dal vero Pedone, con sci e tavola dalla posa vera. Serve a prove/lancio-vivo.mjs.
import { tu } from './giocatore-nodo.mjs'
import * as THREE from 'three'
import { mondo } from './a-terra-nodo.mjs'
const no = () => {}, muto = new Proxy({}, { get: () => no })
const { Granate } = await import('../src/granate.js'), { posaIdeale } = await import('../src/sciatore.js')
export { tu, THREE }
/** muri: [[x, z, r]] cerchi che fermano. */
export async function campo(id, modo = 'piedi', { muri = [], pend = 0, v = 0 } = {}) {
  await tu.pronto; const w = mondo(null, pend), { d, S, ped, suolo, scena } = w, dt = 1 / 60; suolo.urto = (x, z) => { for (const [a, b, r] of muri) if (Math.hypot(x - a, z - b) < r) return [a, b]; return null }; ped.M.urto = suolo.urto
  const G = new Granate({ mondo: suolo, suoni: muto }), giu = []; G.crea(new THREE.Group()); G.scoppia = no; G.accendi = no; G.lampeggia = no; scena.scenaAp = null; G.trova(id)
  const az = { mano: (i) => tu.gruppo.localToWorld(tu.punti.manine[i].clone()), armi: { bersagli: () => [] }, carabinieri: { lista: [] }, panico: {} }
  if (modo === 'piedi') d.vesti = (p) => G.vesti(p); else { d.attrezzo = modo; d.piedi = null; d.v = v || 8 }
  const passo = () => {
    scena.t += dt; G.passo(S, dt, scena, az, true)
    if (modo === 'piedi') { ped.passo({ passo: { x: 0, y: v ? 1 : 0 } }, dt); ped.disegna(scena, dt) } else { const p = { ...posaIdeale(0), rotta: 0 }; G.vesti(p); tu.applica(p); tu.gruppo.updateMatrixWorld(true) }
  }
  const mano = (i = 1) => tu.gruppo.worldToLocal(az.mano(i)).clone()
  return { G, S, d, passo, mano, ped, scena, az, via: () => { G.via(); G.volo.forEach((q) => q.g.removeFromParent()); d.vesti = null; d.caduta = null } }
}
