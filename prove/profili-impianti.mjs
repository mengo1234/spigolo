// node prove/profili-impianti.mjs — controllo geometrico in metri, senza browser.
import assert from 'node:assert/strict'
import * as T from 'three'
import { profiloCarena } from '../src/stazioni.js'
import { gomiti } from '../src/veicoli.js'
import { rotaia, rulli } from '../src/meccanica.js'
import { officina, liscio } from '../src/finiture.js'

const A = new T.Vector3(), B = new T.Vector3(), P = new T.Vector3(), H = new T.Vector3()
let massimo = 0, prima = 0, dopo = 0
function confronta(punti, r, raggio, lati) {
  const origine = gomiti(punti, r, raggio, lati)
  const g = profiloCarena(punti, r, raggio, lati), p = g.attributes.position
  assert.deepEqual(p.array, origine.attributes.position.array)
  assert.deepEqual(g.attributes.normal.array, origine.attributes.normal.array)
  prima += origine.index.count / 3
  dopo += g.index.count / 3
  const passo = lati + 1
  const anelli = [...new Set(g.index.array)].map(i => Math.floor(i / passo))
  const usati = [...new Set(anelli)].sort((a,b) => a-b)
  assert.equal(usati[0], 0)
  assert.equal(usati.at(-1), p.count / passo - 1)
  assert.equal(g.index.count, (usati.length - 1) * lati * 6)
  // Misura sulle generatrici reali, compreso il lato interno della curva.
  const segmento = new T.Line3(A,B)
  for (let j = 1; j < usati.length; j++) for (let k = 0; k < passo; k++) {
    const a = usati[j-1] * passo + k, b = usati[j] * passo + k
    A.fromBufferAttribute(p,a); B.fromBufferAttribute(p,b)
    for (let i = a + passo; i < b; i += passo) {
      P.fromBufferAttribute(p,i)
      segmento.closestPointToPoint(P,true,H)
      massimo = Math.max(massimo, H.distanceTo(P))
    }
  }
}
const labbro = [[.5,3.25],[.2,3.32],[.05,3.6],[0,4.05],[.03,4.5],[.14,4.92],[.26,5.1]]
confronta(liscio(labbro, 2).map(([x,y]) => [x,y,1]), .018, .02, 4)
confronta([[.36,5.3,1],[.5,6.2,1],[.8,6.62,1],[1.2,7.08,1]], .032, .02, 4)
const giro = Array.from({length: 81}, (_,i) => [4.6*Math.cos(i*Math.PI/40), 5.3+.35*Math.sin(i*Math.PI/10), 12*Math.sin(i*Math.PI/40)])
confronta(giro, .02, .01, 5)
assert.ok(massimo <= .001 && prima > dopo, 'scarto entro un millimetro e meno triangoli')

// Intercetta i pezzi prima della fusione per esaminare le due distanze.
const ruote = new Set(), fusti = []
const C = {
  vFune: 4.6, rampa: 8.4, corda: () => 3.62, fune: () => 3.51, passo: () => 1.2, suolo: () => 0,
  gira(pezzi) {
    for (const [g] of pezzi) if (g.parameters?.segments === 30 && g.userData.lontano) ruote.add(g)
  },
  minuto(pezzi) { for (const [g] of pezzi) if (g.type === 'LatheGeometry') fusti.push(g) },
  cinghia() {}, add() {}, dentro: m => m,
}
rotaia(C,-.6)
rulli(C,-8.2,10)
assert.equal(ruote.size,6)
for (const g of ruote) {
  const p = g.attributes.position, n = g.attributes.normal, profilo = g.parameters.points
  const r = Math.max(...profilo.map(q => q.x)), passo = profilo.length
  for (const ind of [g.index.array,g.userData.lontano]) {
    const lati = Array.from({length: passo}, () => new Set())
    for (const id of ind) lati[id % passo].add(Math.floor(id / passo) % 30)
    for (let k = 0; k < passo; k++) {
      if (ind === g.userData.lontano) assert.equal(lati[k].size,10)
      else if (passo > 2 && r - profilo[k].x < .02) assert.equal(lati[k].size,30,'sagoma completa')
    }
    for (let i = 0; i < ind.length; i += 3) {
      A.fromBufferAttribute(p,ind[i]); B.fromBufferAttribute(p,ind[i+1]); P.fromBufferAttribute(p,ind[i+2])
      H.fromBufferAttribute(n,ind[i]).add(new T.Vector3().fromBufferAttribute(n,ind[i+1])).add(new T.Vector3().fromBufferAttribute(n,ind[i+2]))
      assert.ok(B.sub(A).cross(P.sub(A)).dot(H) > 0, 'raccordo senza facce invertite o degeneri')
    }
  }
}
officina(C,{x:0,z:0,w:13.6,d:39.6},2.76)
assert.equal(fusti.length,9)
for (const g of fusti) {
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const r = Math.hypot(p.getX(i),p.getZ(i))
    assert.ok(Math.abs(r - (i%3 === 1 ? .301 : .29)) < 1e-6,'bordo della nervatura aderente al fusto')
  }
}
console.log({prima,dopo,scartoMassimoMm: massimo * 1000,profili: ruote.size,nervature: fusti.length})
