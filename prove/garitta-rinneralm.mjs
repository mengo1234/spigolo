// node prove/garitta-rinneralm.mjs
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { garittaRinneralm } from '../src/garitta-rinneralm.js'

for (const s of [0, -.46, .23]) {
  const parti = [], vetro = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })
  const pieno = new THREE.MeshBasicMaterial(), raggio = new THREE.Raycaster()
  let triangoli = 0, fini = 0
  function aggiungi(lista, m, minuto) {
    for (const [g, x, y, z, rx = 0, ry = 0, rz = 0] of lista) {
      const o = new THREE.Mesh(g, m ?? pieno)
      o.position.set(x, y, z)
      o.rotation.set(rx, ry, rz)
      o.updateMatrixWorld()
      for (const a of Object.values(g.attributes)) assert(a.array.every(Number.isFinite))
      const n = (g.index?.count ?? g.attributes.position.count) / 3
      if (minuto) fini += n
      else triangoli += n
      parti.push(o)
    }
  }
  const C = {
    limpido: vetro,
    add(lista, m) { aggiungi(lista, m, false) },
    minuto(lista, m) { aggiungi(lista, m, true) },
  }
  const colmo = garittaRinneralm(C, { x: 7.6, z: 3.4, w: 2.9, d: 3.2, h: 3, s })
  assert(Math.abs(colmo - 4.94) < .001)
  assert(triangoli < 1400 && fini < 1100, triangoli + " " + fini)
  function primo(x, y, z, dx, dy, dz) {
    raggio.set(new THREE.Vector3(x, y + s, z), new THREE.Vector3(dx, dy, dz))
    return raggio.intersectObjects(parti, false)[0]
  }
  // Primo impatto sul vetro, senza piastre davanti ai vani. La fascia bassa resta quella del casotto.
  for (const z of [2.4, 3.4, 4.4]) {
    const p = primo(5.35, 3.74, z, 1, 0, 0)
    assert.equal(p.object.material, vetro)
    assert(Math.abs(p.point.x - 6.196) < .001)
    assert((primo(5.35, 1.8, z, 1, 0, 0)?.point.x ?? 10) > 9)
  }
  for (const x of [6.8, 8.4]) {
    for (const l of [-1, 1]) assert.equal(primo(x, 3.76, 3.4 + l * 2, 0, 0, -l).object.material, vetro)
    const neve = primo(x, 6, 3.1, 0, -1, 0).point.y - s
    assert(Math.abs(neve - 5.3365) < .001)
  }
  for (const z of [2.7, 3.9]) for (const y of [.7, 1.45, 3.71, 4.71]) {
    assert(Math.abs(primo(9.58, y, z, -1, 0, 0).point.x - 9.093) < .001)
  }
  for (const z of [1.58, 2.1, 2.9, 3.6, 4.7, 5.2]) assert(!primo(5.35, .55, z, 0, 1, 0))
  console.log('Garitta Rinneralm a quota', s, 'm,', triangoli, 'triangoli e', fini, 'da vicino')
}
