// node prove/ghiaccio-misure.mjs
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { formaGhiaccio, formaScheggia } from '../src/ghiaccio.js'

// Ricongiunge le cuciture e le faccette con normali distinte, poi trova le
// parti connesse della geometria senza dipendere dai nomi o dai semi usati.
function separa(g) {
  const { position: P, normal: N, pezzo: K } = g.attributes
  assert.equal(P.count, N.count)
  assert.equal(P.count, K.count)
  const nodi = new Map(), pos = [], radice = [], indice = []
  const capo = i => {
    while (i !== radice[i]) i = radice[i]
    return i
  }
  for (let i = 0; i < P.count; i++) {
    const p = new THREE.Vector3().fromBufferAttribute(P, i)
    assert.ok(p.toArray().every(Number.isFinite))
    assert.ok(Math.abs(new THREE.Vector3().fromBufferAttribute(N, i).length() - 1) < 1e-5)
    const chiave = p.toArray().map(x => Math.round(x * 1e6)).join(',')
    if (!nodi.has(chiave)) {
      nodi.set(chiave, pos.length)
      radice.push(pos.length)
      pos.push(p)
    }
    indice.push(nodi.get(chiave))
  }
  const blocco = [], ghiaccio = []
  for (let j = 0; j < g.index.count; j += 3) {
    const t = [0, 1, 2].map(k => g.index.getX(j + k))
    assert.ok(t.every(i => i < P.count && K.getX(i) === K.getX(t[0])))
    const f = t.map(i => indice[i])
    if (K.getX(t[0]) === 0) blocco.push(f)
    else {
      assert.equal(new Set(f).size, 3)
      radice[capo(f[1])] = capo(f[0])
      radice[capo(f[2])] = capo(f[0])
      ghiaccio.push(f)
    }
  }
  const gruppi = new Map()
  for (const f of ghiaccio) {
    const id = capo(f[0])
    if (!gruppi.has(id)) gruppi.set(id, [])
    gruppi.get(id).push(f)
  }
  function parte(facce) {
    const esterni = new Set(), triangoli = []
    for (const f of facce) {
      for (let i = 0; i < 3; i++) {
        const a = f[i], b = f[(i + 1) % 3]
        if (!esterni.delete(b + ',' + a)) esterni.add(a + ',' + b)
      }
      const t = f.map(i => pos[i])
      triangoli.push({ t, limiti: new THREE.Box3().setFromPoints(t) })
    }
    const punti = Array.from(new Set(facce.flat()), i => pos[i])
    const limiti = new THREE.Box3().setFromPoints(punti)
    return { triangoli, punti, limiti, chiusa: !esterni.size }
  }
  return { blocco: parte(blocco), pezzi: [...gruppi.values()].map(parte) }
}

// Un'intersezione fra triangoli conferma la presa anche se il profilo cambia.
function toccano(a, b) {
  const vicini = b.triangoli.filter(f => f.limiti.intersectsBox(a.limiti))
  const r = new THREE.Ray(), hit = new THREE.Vector3()
  function attraversa(t, u) {
    for (let i = 0; i < 3; i++) {
      r.origin.copy(t[i])
      r.direction.subVectors(t[(i + 1) % 3], t[i])
      const l = r.direction.length()
      r.direction.normalize()
      if (r.intersectTriangle(...u, false, hit) && hit.distanceTo(r.origin) <= l) return true
    }
    return false
  }
  for (const f of a.triangoli) for (const q of vicini) {
    if (!q.limiti.intersectsBox(f.limiti)) continue
    if (attraversa(f.t, q.t) || attraversa(q.t, f.t)) return true
  }
  return false
}

let vicine
for (const d of [0, 1]) {
  const g = formaGhiaccio(d), { blocco, pezzi } = separa(g)
  const tri = g.index.count / 3
  assert.equal(blocco.triangoli.length, d ? 588 : 6912)
  assert.ok(tri <= (d ? 2044 : 20392))
  const punte = pezzi.filter(p => p.chiusa)
  const [mensola, ...rivoli] = pezzi.filter(p => !p.chiusa).sort((a, b) => b.punti.length - a.punti.length)
  assert.equal(punte.length, d ? 30 : 34)
  assert.equal(rivoli.length, d ? 0 : 4)
  assert.ok(toccano(mensola, blocco))
  for (const rivolo of rivoli) assert.ok(toccano(rivolo, blocco))
  const cime = []
  for (const p of punte) {
    const cima = p.punti.reduce((a, b) => a.y > b.y ? a : b)
    const punta = p.punti.reduce((a, b) => a.y < b.y ? a : b)
    cime.push(cima)
    assert.ok(toccano(p, mensola), 'Radice staccata a ' + cima.toArray().join(','))
    const spostamento = Math.hypot(punta.x - cima.x, punta.z - cima.z)
    assert.ok(spostamento > 0.008 && spostamento < 0.09)
    if (d) assert.ok(vicine.some(q => q.distanceTo(cima) < 1e-5))
  }
  // Nei primi 12 cm le spalle sono fuse. Più in basso non devono
  // ricongiungersi le estremità di due ghiaccioli vicini.
  const estremi = punte.map(p => ({ limiti: p.limiti, triangoli: p.triangoli.filter(q => q.limiti.max.y < 0.455) }))
  for (const [i, a] of estremi.entries()) for (const b of estremi.slice(i + 1)) {
    if (a.limiti.intersectsBox(b.limiti)) assert.ok(!toccano(a, b), 'Punte sovrapposte')
  }
  if (!d) vicine = cime
  console.log(d ? 'Lontano' : 'Vicino', tri, 'triangoli,', g.attributes.position.count, 'vertici,',
    punte.length, 'ghiaccioli chiusi e ancorati,', rivoli.length, 'rivoli aderenti')
  g.dispose()
}
const coccio = formaScheggia()
assert.equal(coccio.index.count / 3, 432)
coccio.dispose()
