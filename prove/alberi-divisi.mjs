// Gli alberi divisi per specie: nessun triangolo perso o girato, ombra intera in coda, e mai un confronto deciso quando è incerto. node prove/alberi-divisi.mjs
import assert from 'node:assert'
import fs from 'node:fs'
const muto = () => new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === 'data' ? new Uint8ClampedArray(4 * 512 * 512) : k === 'then' ? undefined : muto(), set: () => true, apply: () => muto() }) // una tela che non disegna: qui servono solo le forme
globalThis.document ??= { createElementNS: muto(), createElement: muto() }
const { decidi: d, raccogli } = await import('../src/alberi-divisi.js')
assert.equal(d('vFronda>.5 && vFronda<1.', { vFronda: [2.9, 3.3] }), 'true && vFronda<1.') // «1.» non lo riconosce: resta com'è
assert.equal(d('abs(vFronda)<1.', { vFronda: [0, .5] }), 'abs(vFronda)<1.')
assert.equal(d('abs(vFronda)<.05 ? a : b', { vFronda: [-.0101, .0001] }), 'true ? a : b')
assert.equal(d('abs(vFronda)<.05', { vFronda: [-1, 1] }), 'abs(vFronda)<.05')
assert.equal(d('vMapUv.x>1.9', { vFronda: [0, 1] }), 'vMapUv.x>1.9')
const src = fs.readFileSync(new URL('../src/alberi.js', import.meta.url), 'utf8'), casi = [...new Set(src.match(/(?:abs\(vFronda\)|vFronda|vMapUv\.[xy])[<>]-?\d*\.?\d+(?![\w.])/g))]; assert(casi.length > 30)
const { FORME_BOSCO: F } = await import('../src/alberi.js'), forme = { abete: F.abete(0, false), stretto: F.abete(1, false), larice: F.larice(false), cembro: F.cembro(false), basso: F.abete(2, false, false, true), alberello: F.alberello(), ricco: F.ricco(0, F.abete(0, false)) }
const giro = (a, i) => { const t = [a[i], a[i + 1], a[i + 2]]; return t.join() }
for (const [k, g] of Object.entries(forme)) {
  const prima = g.index.array.slice(), da = g.userData.ombra || prima.length, L = raccogli(g), dopo = g.index.array, tri = (a, x = 0, y = a.length) => { const o = []; for (let i = x; i < y; i += 3) o.push(giro(a, i)); return o }
  assert.deepEqual(tri(dopo).sort(), tri(prima).sort(), k + ': gli stessi triangoli, nello stesso verso'); assert.deepEqual(tri(dopo, da), tri(prima, da), k + ': la parte che fa ombra è rimasta al suo posto')
  assert.equal(g.groups.reduce((a, q) => a + q.count, 0), prima.length); assert(g.groups.length <= 3); assert(g.groups.filter((q) => q.start + q.count > da).length <= 1, k + ': l\'ombra si disegna in una volta sola')
  let decisi = 0; for (const q of g.groups) { if (q.materialIndex > 1) continue; const lim = L[q.materialIndex]
    for (const c of casi) { const r = d(c, lim); if (r !== 'true' && r !== 'false') continue; decisi++; const n = c.match(/vFronda|vMapUv\.[xy]/)[0], vale = new Function('v', 'abs', 'return ' + c.replace(n, 'v')), A = n === 'vFronda' ? g.attributes.fronda : g.attributes.uv, j = n === 'vMapUv.y' ? 1 : 0
      for (let i = q.start; i < q.start + q.count; i++) assert.equal(vale(A.array[dopo[i] * A.itemSize + j], Math.abs), r === 'true', `${k}: ${c}`) } }
  console.log(k.padEnd(10), 'triangoli lame/cuscini/resto', g.groups.map((q) => q.count / 3).join(' '), '· confronti decisi', decisi)
}
{ // gli alberi divisi si fermano all'ultimo ancora utile, come quelli con un materiale solo (campo-bosco.js); con un materiale estraneo decide il programma
  const T = await import('three'), { dividi } = await import('../src/alberi-divisi.js'), { nelLivello } = await import('../src/campo-bosco.js'), u = { uEntra: { value: new T.Vector2(10, 14) }, uEsce: { value: new T.Vector2(40, 50) } }
  const m = new T.MeshLambertMaterial(); m.userData.u = u; const fai = () => { const o = new T.InstancedMesh(F.alberello(), m, 30); for (let i = 0; i < 30; i++) o.setMatrixAt(i, new T.Matrix4().makeTranslation(3 * i, 0, 1)); return o }, solo = fai(), diviso = fai(); dividi([diviso]); const c = new T.PerspectiveCamera(); c.updateMatrixWorld()
  const quanti = nelLivello(solo, c, m, 30); assert(quanti > 5 && quanti < 30); assert(Array.isArray(diviso.material)); for (const q of diviso.material) assert.equal(nelLivello(diviso, c, q, 30), quanti); assert.equal(nelLivello(diviso, c, new T.MeshBasicMaterial(), 30), 30)
}
console.log('ok'); process.exit(0)
