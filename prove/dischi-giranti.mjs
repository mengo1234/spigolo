// Le due facce del disco devono guardare verso l'esterno anche oltre 7 m.
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { disco } from '../src/cerchi-stazione.js'
for (const n of [4, 5]) {
  const g = n === 4 ? disco(.132, .044, .042, n, 20) : disco(.122, .032, .034, n, 20)
  const p = g.attributes.position
  for (const ind of [g.index.array, g.userData.lontano]) {
    const facce = [0, 0]
    const v = i => new THREE.Vector3().fromBufferAttribute(p, ind[i])
    for (let i = 0; i < ind.length; i += 3) {
      const a = v(i), b = v(i+1), c = v(i+2)
      if (a.y !== b.y || b.y !== c.y) continue
      assert.ok(b.sub(a).cross(c.sub(a)).y * a.y > 0, 'faccia invertita o degenere')
      facce[Number(a.y > 0)]++
    }
    assert.ok(facce[0] > 0 && facce[0] === facce[1])
  }
}
