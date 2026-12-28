// node prove/mondo-giocatore.mjs [--misura]
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { tu, posaIdeale } from './giocatore-nodo.mjs'

const mm = { presa: 0, sospeso: 0, basso: 0, passaggio: 0, nodo: 0, neve: 0 }
const distanza = (nome, a, b) => { mm[nome] = Math.max(mm[nome], 1000 * a.distanceTo(b)) }
for (const lato of [1, 0]) {
  for (let f = 0; f <= 120; f++) {
    const k = 1 - Math.abs(60 - f) / 60
    const appeso = [0, 0]
    appeso[lato] = k
    const dondolo = [0, 1].map(() => ({ x: -.22, z: .25 }))
    tu.applica({ ...posaIdeale(lato ? 0 : 42), appeso, tempo: (f + (1 - lato) * 121) / 60, ...(lato ? {} : { dondolo }) })
    for (const i of [0, 1]) {
      const b = tu.bastoni[i], g = tu.guanti[i], polso = tu.atleta.braccia[i].polso
      const punto = v => v.applyQuaternion(b.quaternion).add(b.position)
      if (appeso[i] <= .02) {
        assert(g.laccio.visible && !g.appeso.visible)
        distanza('presa', b.position, new Vector3().setFromMatrixPosition(tu.dita.dove(i, 'bastone')))
        continue
      }
      assert(!g.laccio.visible && g.appeso.visible)
      g.appeso.updateMatrix()
      // Centro dell'asola e attacco sul pomolo in mani-addosso.js.
      const centro = new Vector3(0, .165, .004).applyMatrix4(g.appeso.matrix)
      const nodo = new Vector3(0, .083, .006)
      distanza('nodo', nodo.clone().applyMatrix4(g.appeso.matrix), nodo)
      distanza(k === 1 ? 'sospeso' : 'passaggio', punto(centro), polso)
      mm.neve = Math.max(mm.neve, 1000 * (.03 - punto(new Vector3(0, -1.11, 0)).y))
    }
  }
}
// Presa ripristinata prima dello sgancio e polso basso a puntale appoggiato.
for (const i of [0, 1]) {
  const asola = tu.guanti[i].appeso
  assert(asola.position.length() === 0 && asola.quaternion.w === 1 && asola.scale.y === 1)
  const polso = new Vector3(i ? .45 : -.45, .68, -.3)
  tu.appendi(i, polso, {}, 1)
  const b = tu.bastoni[i]
  const punta = new Vector3(0, -1.11, 0).applyQuaternion(b.quaternion).add(b.position)
  assert(Math.abs(punta.y - .03) < 1e-6)
  asola.updateMatrix()
  const centro = new Vector3(0, .165, .004).applyMatrix4(asola.matrix)
  distanza('basso', centro.applyQuaternion(b.quaternion).add(b.position), polso)
}
console.table(mm)
if (!process.argv.includes('--misura')) {
  for (const [nome, limite] of Object.entries({ presa: .01, sospeso: 5, basso: 5, passaggio: 25, nodo: .01, neve: .1 })) {
    assert(mm[nome] <= limite, nome + ' oltre ' + limite + ' mm')
  }
}
