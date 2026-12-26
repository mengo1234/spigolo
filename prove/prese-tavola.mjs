// node prove/prese-tavola.mjs. Distanza pugno-lamina dopo il calcolo del
// braccio, contro la superficie effettivamente piegata di tutte le tavole.
import assert from 'node:assert/strict'
import { Triangle, Vector3 } from 'three'
import { tu, posaIdeale } from './giocatore-nodo.mjs'
const { Posa, PRESE } = await import('../src/tavola-posa.js')
const { TAVOLE } = await import('../src/attrezzi-grafiche.js')
const { POLSO } = await import('../src/mani-addosso.js')
const { misura, punte } = await import('../src/mani.js')
const { faccia } = await import('../src/tavola.js')
const { caratteri } = await import('../src/attrezzatura.js')

const V = (...x) => new Vector3(...x), rad = 180 / Math.PI
const posa = new Posa(tu), T = posa.T
await caratteri
const triangolo = new Triangle(), vicino = V()
function distanza(mesh, p) {
  const idx = mesh.geometry.index
  let d = Infinity
  for (let i=0; i<idx.count; i+=3) {
    mesh.getVertexPosition(idx.getX(i), triangolo.a)
    mesh.getVertexPosition(idx.getX(i+1), triangolo.b)
    mesh.getVertexPosition(idx.getX(i+2), triangolo.c)
    triangolo.closestPointToPoint(p, vicino)
    d = Math.min(d, vicino.distanceToSquared(p))
  }
  return Math.sqrt(d)
}
let n = 0, tempo = 0
const max = {}
for (const tavola of Object.keys(TAVOLE)) {
  T.veste({ tavola })
  for (const guardia of ['regular','goofy']) for (const fakie of [false,true]) {
    for (const [nome,presa] of Object.entries(PRESE)) {
      const t = .38, d = { guardia, fakie, v:11, aria:t, piega:0, spigolo:0, trick:{t:{presa:nome}, aria:t, fatto:true} }
      const F = faccia(d), j = F>0 ? presa.mano : 1 - presa.mano
      const a = { ...posaIdeale(0), tempo:tempo+=.1, tocca:.49, raccolta:1 }
      posa.applica(a,d,0)
      const g = tu.guanti[j], { polso, gomito } = tu.atleta.braccia[j]
      // Sezione nominale spessa 10 mm. Verifica la chiusura finale delle
      // singole falangi usando i raggi delle dita del modello di produzione.
      const angolo = nome === 'method' ? .28 : nome === 'indy' ? 0 : -.35
      const c = Math.cos(angolo), s = Math.sin(angolo)
      const campo = (x,y,z) => {
        const a = x*c + z*s, b = Math.abs(z*c - x*s) - .005
        return Math.hypot(Math.max(0,a),Math.max(0,b)) + Math.min(0,Math.max(a,b))
      }
      const dita = g.vuole
      assert.equal(dita.length,21)
      for (const dito of misura(dita,campo,'guanto')) {
        const contatto = Math.min(...dito)
        assert(contatto >= -.5 && contatto < .6)
      }
      for (const [k,[x,,z]] of punte(dita).entries()) assert((z*c-x*s) * (k ? -1 : 1) > .01)
      const presaVera = g.mano.position
      const sulPolso = V(POLSO.x * (j ? 1 : -1), POLSO.y, POLSO.z).applyQuaternion(g.mano.quaternion).add(presaVera)
      assert(sulPolso.distanceTo(polso)<1e-6)
      const punto = presaVera.clone().sub(T.gruppo.position).applyQuaternion(T.gruppo.quaternion.clone().invert()).applyQuaternion(T.lama.quaternion.clone().invert())
      const scarto = 1000*distanza(T.lama,punto)
      const piega = polso.clone().sub(gomito).angleTo(V(0,0,-1).applyQuaternion(g.mano.quaternion))*rad
      const m = max[nome] ??= { scarto:0, piega:0 }
      if (scarto > m.scarto) { m.su = tavola; m.scarto = scarto }
      if (piega > m.piega) { m.dove = tavola; m.piega = piega }
      n++
    }
  }
}
for (const [nome,m] of Object.entries(max)) {
  assert(m.scarto < 2, nome+' troppo lontano dalla lamina')
  assert(m.piega < 35, nome+' polso troppo piegato')
}
console.table(max)
console.log(n, 'prese')
