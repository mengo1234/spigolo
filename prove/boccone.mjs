// node prove/boccone.mjs — mani e labbra del corpo reale, vasche a istanze
// e matrici lette dopo la correzione della presa. Non richiede una GPU.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Matrix4, Scene, Vector3 } from 'three'
import { caricaCorpi } from '../src/persone-corpo.js'
import { vesti } from '../src/persone-guardaroba.js'
import { Posa } from '../src/persone-ossa.js'
import { Corpo } from '../src/movimenti.js'
import { Persone } from '../src/persone.js'
import { Cose } from '../src/persone-cose.js'
import { gestoTavola } from '../src/gesto-tavola.js'
import { impasto } from '../src/boccone-tavola.js'

const rete = globalThis.fetch
try {
  globalThis.fetch = async f => new Response(await readFile('public' + f))
  await caricaCorpi()
} finally { globalThis.fetch = rete }
for (const pezzo of ['boccone', 'tagliato', 'intero']) {
  const g = impasto(pezzo)
  for (const nome of ['position','normal','color']) assert(g.attributes[nome].array.every(Number.isFinite))
  const { position: vertici } = g.attributes
  const a = new Vector3(), b = new Vector3(), c = new Vector3()
  for (let i = 0; i < vertici.count; i += 3) {
    a.fromBufferAttribute(vertici, i)
    b.fromBufferAttribute(vertici, i + 1)
    c.fromBufferAttribute(vertici, i + 2)
    assert(b.sub(a).cross(c.sub(a)).lengthSq() > 1e-14)
  }
  g.computeBoundingBox()
  if (pezzo === 'boccone') assert(g.boundingBox.getSize(new Vector3()).length() < .056)
  g.dispose()
}
const F = new Matrix4(), A = new Matrix4()
const atteso = new Vector3(), ora = new Vector3(), ieri = new Vector3(), labbro = new Vector3()
const s = new Scene(), cose = new Cose(s, 2)
const gruppo = { G: { matrixWorld: new Matrix4().makeRotationY(.86).setPosition(134.7, 2012.7, -119.6) } }
const piatto = cose.prendi('piatto')
const persone = Object.assign(Object.create(Persone.prototype), { Q: { cose: 18, casco: 4 }, cose })
const tipi = ['sciatore','piumino','montanaro','nonno','nonna','bambina','sciatrice','maestro']

for (const fps of [12, 20, 60]) {
  let stacco = 0, bocca = 0, distacco = 0, corsa = 0, campioni = 0
  for (const [j, tipo] of tipi.entries()) for (const d of [.53, .76]) {
    const seme = 3+j*13, spec = vesti(tipo, seme)
    const c = new Corpo(new Posa(spec.forma, tipo === 'bambina' ? 1 : spec.scala), seme)
    Object.assign(c, { x: 4.12, z: -6.5, giro: j * .91 })
    c.pianta()
    const posto = (x, y, z) => new Vector3(x,y,z).applyAxisAngle(new Vector3(0,1,0),c.giro).add(new Vector3(c.x,0,c.z))
    const m = { fa: 'mangia', tavolo: .783, quota: .472, centro: posto(.5,1.25,d) }
    const manico = cose.prendi('forchetta')
    const p = {
      corpo: c, dist: 1, m, gruppo, rif: { stato: 'festa' }, d:{ fa:'siede', fa2:'mangia' },
      cose: [{ lato: 'R', tipo: 'forchetta', h: manico }, { lato: 'L', tipo: 'coltello', h: cose.prendi('coltello') }]
    }
    const M = new Matrix4().makeRotationY(c.giro).setPosition(posto(0,m.tavolo,d-.21)).premultiply(gruppo.G.matrixWorld)
    cose.metti(piatto, M)
    const pane = posto(-.038,m.tavolo+.03,d-.21+.012).applyMatrix4(gruppo.G.matrixWorld)
    let presa = Infinity, contatto = Infinity, visibile = false, morso = false
    for (let i = -fps; i < fps*10; i++) {
      const dt = 1/fps
      p.dist = i % fps < fps/2 ? 1 : 6
      gestoTavola(c, 20+i*dt, m)
      c.quadro(dt, -1)
      persone.posaCose(p, dt)
      const u = m.fasePasto, h = p.boccone
      if (i < 0) continue
      assert.equal(!!h?.visto, u > .14 && u < .535)
      if (!h?.visto) {
        visibile = false
        if (u > .55 && u < .67) morso = true
        continue
      }
      h.v.maglie[0].o.getMatrixAt(h.i, A)
      assert(A.determinant() > 0 && A.elements.every(Number.isFinite))
      ora.setFromMatrixPosition(A)
      if (visibile) corsa = Math.max(corsa, ora.distanceTo(ieri)*fps)
      ieri.copy(ora)
      visibile = true
      if (u > .26 && u < .294) presa = Math.min(presa,pane.distanceTo(ora))
      if (u > .256 && u < .455) {
        const q = manico.v.maglie.find(el => el.banda === manico.banda)
        q.o.getMatrixAt(manico.i,F)
        atteso.set(.092,0,-.006).applyMatrix4(F)
        distacco = Math.max(distacco,ora.distanceTo(atteso))
      }
      if (u > .462 && u < .502) {
        c.posa.punto(labbro,'Labbro')
        labbro.applyMatrix4(gruppo.G.matrixWorld)
        contatto = Math.min(contatto, ora.distanceTo(labbro))
      }
      campioni++
    }
    assert(morso && p.cose.length === 3 && p.boccone)
    stacco = Math.max(stacco, presa)
    bocca = Math.max(bocca, contatto)
    m.fasePasto = .37
    p.dist = 1
    persone.posaCose(p, .02)
    assert(p.boccone.visto)
    p.rif.stato = 'fugge'
    persone.posaCose(p, .02)
    assert(!p.boccone.visto)
    p.rif.stato = 'festa'
    persone.posaCose(p, .02)
    assert(p.boccone.visto)
    p.dist = 99
    persone.posaCose(p, .02)
    assert(!p.boccone.visto)
    for (const q of p.cose) cose.lascia(q.h)
    assert.equal(p.boccone.v.n, 1)
    assert.equal(p.boccone.v.accesi, 0)
  }
  console.log(fps, 'Hz', { campioni, stacco, bocca, distacco, corsa })
  assert(stacco < .028 && bocca < .014 && distacco < .00025 && corsa < 1.15)
}
cose.lascia(piatto)
cose.togli()
assert.equal(s.children.length,0)
