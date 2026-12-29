// node prove/gnomi.mjs — geometria, posizione locale e distanze senza WebGL.
import assert from 'node:assert/strict'
import { Mesh, PerspectiveCamera, Raycaster, Triangle, Vector3 } from 'three'
import { casaGnomo, formaCeppo } from '../src/casette-gnomi.js'
import { metti, qualita } from '../src/qualita.js'

const c = new PerspectiveCamera(), r = new Raycaster(), triangolo = new Triangle(), asse = new Vector3(0, 1, 0)
const da = new Vector3(), verso = new Vector3()
const q = qualita.nome
const misure = []
for (const [i, k] of [1, 1.15, .95].entries()) {
  const triangoli = []
  for (let l = 0; l < 3; l++) {
    const g = formaCeppo(i, l), o = new Mesh(g)
    const { position, normal, color } = g.attributes
    for (const a of [position, normal, color]) {
      assert.equal(a.count, position.count)
      assert(a.array.every(Number.isFinite))
    }
    const idx = g.index.array
    for (let j = 0; j < idx.length; j += 3) {
      triangolo.setFromAttributeAndIndices(position, idx[j], idx[j + 1], idx[j + 2])
      assert(triangolo.getArea() > 1e-10, 'triangolo degenere ' + [i, l, j])
    }
    for (let j = 0; j < position.count; j++) {
      assert(Math.abs(da.fromBufferAttribute(normal, j).length() - 1) < .001)
      assert(Math.hypot(position.getX(j), position.getZ(j)) < 1.9, 'oltre il raggio di collisione')
    }
    g.computeBoundingBox()
    assert(g.boundingBox.min.y < -.57 && g.boundingBox.max.y > 3.35 && g.boundingBox.max.y < 3.43)
    triangoli.push(g.index.count / 3)
    const z = (x, y, a = 0) => {
      da.set(x, y, 2).applyAxisAngle(asse, a)
      verso.set(0, 0, -1).applyAxisAngle(asse, a)
      r.set(da, verso)
      return 2 - (r.intersectObject(o, false)[0]?.distance ?? 4)
    }
    assert(Math.abs(z(-.131, .441) - .88) < .004, 'battente')
    assert(z(.224, .492) > .973, 'pomolo')
    assert(z(.36, .44) > 1, 'stipite')
    assert(z(.14, .805) < 1, 'oblò')
    assert(z(0, 1.145) > .985, 'arco')
    assert(z(0, .057) > 1.2, 'soglia')
    for (const a of [-.91, .91, 2.6]) {
      // Si deve poter vedere il vetro (sta nella casa stessa, a quota .827: davanti niente).
      assert(z(.084, 1.157, a) < .8275, 'vano ostruito')
      assert(z(0, 1.075, a) > .85 && z(0, 1.075, a) < .89, 'traversa')
      assert(z(-.204, 1.075, a) > .98, 'cornice')
      assert(z(.06, .82, a) > 1.08, 'davanzale')
    }
    r.set(da.set(0, 5, 0), verso.set(0, -1, 0))
    assert(r.intersectObject(o, false)[0].point.y > 2.95, 'neve sul fungo')
    g.dispose(); o.material.dispose()
  }
  assert(triangoli[0] < 3000 && triangoli[1] < 9000 && triangoli[2] < 16000)
  misure.push(triangoli)
  for (const nome of ['leggera', 'media', 'alta', 'ultra']) {
    metti(nome)
    const g = casaGnomo(i, 22, 3, -102, .83, k)
    g.updateMatrixWorld(true)
    assert.equal(g.children.length, 2)
    assert.equal(g.scale.x, k)
    assert.equal(g.rotation.y, .83)
    assert.deepEqual(g.position.toArray(), [22, 3, -102])
    for (const d of [2, 8, 40, 2]) {
      c.position.copy(g.position); c.position.z += d; c.updateMatrixWorld()
      g.update(c)
      const visibili = g.children.filter(o => o.visible)
      assert.equal(visibili.length, 1)
      const l = d === 40 || (d === 8 && nome === 'leggera') ? 0 : ['alta', 'ultra'].includes(nome) ? 2 : 1
      assert.equal(visibili[0].geometry.index.count / 3, triangoli[l])
      assert(visibili[0].castShadow && visibili[0].receiveShadow)
    }
    g.children.forEach(o => o.geometry.dispose())
  }
}
metti(q)
console.log('Triangoli per i tre ceppi, lontano e due gradi vicini', misure)
