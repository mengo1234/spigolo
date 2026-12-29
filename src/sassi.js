// I Giganti di Pietra: uno slalom vero fra massi alti come case, con le monete sulla linea buona e un arco di roccia alla fine.
import * as THREE from 'three'
import { arcoRoccia, caso, masso, materialePietra } from './pietra.js'
import { fondi, stampa, vela } from './oggetti.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { telaio } from './percorsi-porte.js'

export function creaSassi({ V, G, altezza, mondo }) {
  const lista = [], metti = (s, l, r, ostacolo = true) => { const p = V.posto(s, l), k = lista.length; lista.push({ x: p.x, z: p.z, r, giro: caso(k, 4) * 6.28, alto: 0.95 + 0.6 * caso(k, 9), f: k % 3 }); if (ostacolo) V.ostacoli.push([p.x, p.z, r * 0.98 + 0.25]) }
  // in mezzo, un po' da una parte e un po' dall'altra: dritto non si passa
  const giganti = []; for (let s = 62, k = 0; s < V.lunga - 74; s += 29 + 4 * caso(k, 2), k++) giganti.push([s, (k % 2 ? 1 : -1) * (1.5 + 0.8 * caso(k, 1)), 2.3 + 0.75 * caso(k, 3)])
  for (const [s, l, r] of giganti) { metti(s, l, r); metti(s + 1.5, l + Math.sign(l) * (r + 1.15), 1 + 0.4 * caso(s, 5)) }
  // la linea buona: dalla parte libera di ogni gigante, e dolce fra l'uno e l'altro
  const nodi = [[0, 0], ...giganti.map(([s, l, r]) => [s, l - Math.sign(l) * (r + 2.9)]), [V.lunga - 48, 0], [V.lunga, 0]]
  V.linea = (s) => { let i = 1; while (i < nodi.length - 1 && nodi[i][0] < s) i++; const [a, u] = nodi[i - 1], [b, v] = nodi[i], t = Math.min(1, Math.max(0, (s - a) / (b - a))); return u + (v - u) * t * t * (3 - 2 * t) }
  // le quinte ai lati, fuori dalla via
  for (let s = 30, k = 0; s < V.lunga - 40; s += 13, k++) for (const lato of [-1, 1]) if (caso(k, lato + 3) > 0.35) metti(s + 6 * caso(k, lato), lato * (V.P.mezza + 2.6 + 5 * caso(k, 7 + lato)), 1 + 2.1 * caso(k, 11 + lato) ** 2)
  // le monete girano attorno ai giganti
  giganti.forEach(([s, l], i) => { const m = -Math.sign(l) * 3.7; for (const d of [-3.5, 0, 3.5]) V.monete.push([s + d, m, 0.9]); const q = giganti[i + 1]; if (q) V.monete.push([(s + q[0]) / 2, 0, 0.9]) })

  mondo.contatti?.aggiungi(lista.map((q) => [q.x, q.z, q.r * 0.95]))
  // vicino pietre scolpite con la loro ombra, lontano le stesse a grana grossa
  const mat = materialePietra(mondo), matGiu = materialePietra(mondo, { piano: true }), o = new THREE.Object3D(), pose = lista.map((q) => { o.position.set(q.x, altezza(q.x, q.z) + q.r * q.alto * 0.16, q.z); o.rotation.set(0.12 * Math.sin(q.giro * 3), q.giro, 0.12 * Math.cos(q.giro * 2)); o.scale.set(q.r, q.r * q.alto, q.r); o.updateMatrix(); const e = q.r; q.suolo = [(altezza(q.x + e, q.z) - altezza(q.x - e, q.z)) / (2 * e), (altezza(q.x, q.z + e) - altezza(q.x, q.z - e)) / (2 * e), altezza(q.x, q.z)]; return o.matrix.clone() })
  const maglie = [7, 2].map((fine) => [1, 2, 3].map((k) => { const g = masso(k * 7, fine, 1.05), q = Math.ceil(lista.length / 3), I = new THREE.InstancedMesh(g, matGiu, q); g.setAttribute('suolo', new THREE.InstancedBufferAttribute(new Float32Array(q * 3), 3)); I.count = 0; I.receiveShadow = true; I.castShadow = fine > 5; I.frustumCulled = false; G.add(I); return I })); let giro = 0
  const anima = (t, dt, d) => {
    if (giro++ % 10) return
    const n = [[0, 0, 0], [0, 0, 0]]
    lista.forEach((q, i) => { const lod = Math.hypot(q.x - d.x, q.z - d.z) < 45 + q.r * 5 ? 0 : 1; const I = maglie[lod][q.f]; I.geometry.attributes.suolo.setXYZ(n[lod][q.f], ...q.suolo); I.setMatrixAt(n[lod][q.f]++, pose[i]) })
    maglie.forEach((m, l) => m.forEach((I, f) => { I.count = n[l][f]; I.visible = I.count > 0; I.instanceMatrix.needsUpdate = I.geometry.attributes.suolo.needsUpdate = true }))
  }
  // l'arco dei giganti
  { const T = telaio(V, V.lunga - 48, altezza), mz = V.P.mezza + 1.6, a = new THREE.Mesh(arcoRoccia({ mezzo: mz, alto: 9.5, spesso: 2.1, seme: 4, piede: [T.suolo(-mz, 0), T.suolo(mz, 0)] }), mat); a.castShadow = a.receiveShadow = true; T.o.add(a); G.add(T.o)
    for (const l of [-1, 1]) { const [x, z] = T.mondo(l * (mz + 0.4), 0); V.ostacoli.push([x, z, 3.6]) } }
  // una bandiera dalla parte buona di ogni gigante
  { const S = { solidi: [], teli: [] }
    for (const [s, l, r] of giganti) { const p = V.posto(s - 1, l - Math.sign(l) * (r + 0.7)), B = { solidi: [], teli: [] }, giro = Math.atan2(-p.tx, -p.tz); vela(B, [0, 0, 0], { alto: 2.7, largo: 0.6, verso: Math.sign(l), fondo: '#ff7a1a', sopra: '#ffffff' })
      for (const g of [...B.solidi, ...B.teli]) g.applyMatrix4(new THREE.Matrix4().makeRotationY(giro).setPosition(p.x, altezza(p.x, p.z), p.z)); S.solidi.push(...B.solidi); S.teli.push(...B.teli) }
    G.add(fondi(S.solidi), new THREE.Mesh(mergeGeometries(S.teli), stampa())) }
  return { anima }
}
