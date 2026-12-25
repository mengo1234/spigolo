// La pista si deve capire da lontano: i due bordi segnati del suo colore, le paline, e le frecce che indicano la discesa.
import * as THREE from 'three'
import { TINTA } from './aperto.js'

export function segnaPiste({ scena, altezza, piste, vicina }) {
  const nastro = new Map(), frecce = new Map(), pali = []
  const nel = (m, c) => m.get(c) ?? m.set(c, []).get(c)
  const punto = (v, x, z, su) => v.push(x, altezza(x, z) + su, z)
  // dentro un'altra pista (agli incroci) il bordo non si disegna, se no sembra un muro in mezzo
  const libero = (x, z) => vicina(x, z).margine < 1.6
  for (const p of piste) {
    const P = []
    for (let i = 0, t = 0; i + 1 < p.p.length; i++) { const [ax, az] = p.p[i], [bx, bz] = p.p[i + 1], L = Math.hypot(bx - ax, bz - az); for (; t < L; t += 5) P.push([ax + (bx - ax) * t / L, az + (bz - az) * t / L]); t -= L }
    if (P.length < 4) continue
    if (altezza(...P.at(-1)) > altezza(...P[0])) P.reverse()
    const dir = P.map((_, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / m, (b[1] - a[1]) / m] })
    const mezza = p.w / 2
    for (const l of [-1, 1]) {
      const lato = (i, d) => [P[i][0] - dir[i][1] * l * d, P[i][1] + dir[i][0] * l * d]
      for (let i = 0; i + 1 < P.length; i++) {
        const a = lato(i, mezza), b = lato(i + 1, mezza), c = lato(i, mezza - 0.7), e = lato(i + 1, mezza - 0.7)
        if (!libero(...a) || !libero(...b)) continue
        const v = nel(nastro, p.c)
        for (const q of [a, b, c, b, e, c]) punto(v, q[0], q[1], 0.14)
        if (i % 5 === 0) pali.push({ x: a[0], z: a[1], c: p.c })
      }
    }
    for (let i = 8; i + 2 < P.length; i += 12) { // una freccia ogni 60 metri, a terra, con la punta a valle
      const [tx, tz] = dir[i], v = nel(frecce, p.c), q = (a, l) => [P[i][0] + tx * a - tz * l, P[i][1] + tz * a + tx * l]
      for (const t of [[q(1.5, 0), q(-0.4, -1.3), q(0.35, 0)], [q(1.5, 0), q(0.35, 0), q(-0.4, 1.3)]]) for (const s of t) punto(v, s[0], s[1], 0.13)
    }
  }
  const stendi = (mappa, opacita) => {
    for (const [c, v] of mappa) {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3))
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: TINTA[c] ?? 0xd3231f, transparent: true, opacity: opacita, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }))
      m.renderOrder = 1; scena.add(m)
    }
  }
  stendi(nastro, 0.55); stendi(frecce, 0.38)
  const asta = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.06, 0.06, 1.7, 5).translate(0, 0.85, 0), new THREE.MeshBasicMaterial(), pali.length)
  const cima = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.11, 0.11, 0.35, 6).translate(0, 1.82, 0), new THREE.MeshBasicMaterial({ color: 0xff7a1a }), pali.length)
  const o = new THREE.Object3D(), colore = new THREE.Color()
  pali.forEach((q, i) => { o.position.set(q.x, altezza(q.x, q.z), q.z); o.updateMatrix(); asta.setMatrixAt(i, o.matrix); cima.setMatrixAt(i, o.matrix); asta.setColorAt(i, colore.setHex(TINTA[q.c] ?? 0xd3231f)) })
  asta.frustumCulled = cima.frustumCulled = false; scena.add(asta, cima)
  return pali.length
}
