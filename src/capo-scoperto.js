// Chi perde il casco (una botta, un furto) sotto ha i suoi capelli: una maglia di soli capelli, cucita la prima volta che serve e tenuta per la prossima.
import * as THREE from 'three'
import { cuciFuori } from './sarto-fuori.js'
import { ombraCorta } from './ordine-triangoli.js'
import { CHIOME } from './capelli.js'
import * as K from './persone-corpo.js'

/** Il capo di chi scia a testa nuda: il taglio della persona, un po' schiacciato dal casco. */
export const capoSotto = (spec) => {
  const portati = spec.capi.find((c) => CHIOME.includes(c.n)) // chi li ha lunghi fuori dal casco tiene il suo taglio
  if (portati) return { ...portati, lana: undefined, cala: undefined, vol: (portati.vol ?? 1) * .6 }
  return { posto: K.POSTO.capelli, disegno: K.DISEGNO.ciocche, testa: spec.capi.some((c) => c.n === 'testa_maestro') ? 'maestro' : 'tu', seme: 1, ...spec.pettine, n: spec.chioma ?? 'corti', vol: (spec.pettine?.vol ?? 1) * .6 }
}
async function cuci(o) {
  const S = o.sciolti
  for (const l of [1, 0]) {
    const f = cuciFuori([{ ...o.spec, capi: [capoSotto(o.spec), ...(o.spec.sottoMaschera ?? [])], riga: o.riga }], l); let r, t = performance.now()
    while (!(r = f.next()).done) if (r.value?.then) { await r.value; t = performance.now() } else if (performance.now() - t > 3) { await new Promise((q) => setTimeout(q, 0)); t = performance.now() }
    if (S.buttati) return r.value.dispose()
    const da = o.maglie[1], m = S.maglie[l] = ombraCorta(new THREE.Mesh(r.value, da.material)); m.customDepthMaterial = da.customDepthMaterial; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.visible = false; m.userData.condivisa = true; o.g.add(m)
  }
}
/** A ogni quadro. via: il casco non c'è. L: il livello che si vede (0 vicino, 1 medio). */
export function capoScoperto(o, via, L) {
  if (!o.sciolti) { if (!via) return; o.sciolti = { maglie: [null, null] }; cuci(o).catch((e) => console.warn('[capo scoperto]', e)) }
  const [a, b] = o.sciolti.maglie, q = !via ? null : L ? b : a ?? b; for (const m of [a, b]) if (m) m.visible = m === q
}
export function buttaScoperto(o) { if (!o.sciolti) return; o.sciolti.buttati = true; for (const m of o.sciolti.maglie) m?.geometry.dispose() }
