// node prove/bastoni.mjs — 10 disegni da sci, cinque stampi, tre livelli, mani e aste vere.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Color, Ray, Vector3 } from 'three'
import { BASTONI, geometriaBastone } from '../src/attacchi.js'
import { SCI } from '../src/attrezzi-grafiche.js'
import { COSA } from '../src/attrezzi-forme.js'
import { portata } from '../src/attrezzi-gente.js'
import { PRESE, presa, specchia } from '../src/prese.js'
import { carica, Mano } from '../src/mani.js'

// Vicino, medio e lontano. Per gli ultimi due valgono i costi prima dell'intervento.
// Da vicino ci sono scritte, coste e profili tondi: e un paio solo, quello di chi gioca.
const budget = {
  gara: [6200,1252,598], pista: [6200,1768,796], carbonio: [6200,1768,796],
  fresca: [7000,2004,954], bimbo: [6200,1768,796]
}
const finestre = { gara: 0, pista: 4, carbonio: 3, fresca: 6, bimbo: 5 }
const v = new Vector3(), a = new Vector3(), b = new Vector3(), c = new Vector3()
function tastatore(g) {
  const { position: p, strato } = g.attributes, I = g.index.array
  return (da, lungo, max = Infinity) => {
    const r = new Ray(new Vector3(...da), new Vector3(...lungo))
    let primo = null
    for (let k = 0; k < I.length; k += 3) {
      a.fromBufferAttribute(p,I[k])
      b.fromBufferAttribute(p,I[k+1])
      c.fromBufferAttribute(p,I[k+2])
      if (r.intersectTriangle(a,b,c,false,v)) {
        const d = v.distanceTo(r.origin)
        if (d < max) {
          max = d
          primo = { p: v.clone(), strato: strato.getX(I[k]) }
        }
      }
    }
    return primo
  }
}

// Le stesse ossa e gli stessi guanti del gioco, caricati dai file locali.
const rete = globalThis.fetch
try {
  globalThis.fetch = async p => new Response(await readFile(new URL('../public' + p, import.meta.url)))
  await carica()
} finally { globalThis.fetch = rete }
const appoggi = []
for (const lato of [-1,1]) {
  const mano = new Mano(lato, 'guanto', null, 0), pr = presa('bastone', 'guanto')
  const nelPugno = (lato === 1 ? pr.posto.clone() : specchia(pr.posto)).invert()
  mano.metti(pr.P)
  mano.gruppo.updateMatrixWorld(true)
  mano.polso.updateMatrixWorld(true)
  mano.scheletro.update()
  let contatti = 0
  for (let i=0; i<mano.maglia.geometry.attributes.position.count; i++) {
    mano.maglia.getVertexPosition(i,v).applyMatrix4(nelPugno)
    if (Math.abs(v.y) > .052) continue
    const d = PRESE.bastone.forma(v.x,v.y,v.z)
    if (Math.abs(d) < .001) contatti++
  }
  assert(contatti > 0, 'guanto lontano dalla presa')
  appoggi.push(new Vector3(-.008*lato,.074,.006).applyMatrix4(nelPugno))
  console.log('Guanto', lato, contatti, 'vertici entro 1 mm dalla presa')
}
appoggi.push(new Vector3(0,.083,.006), new Vector3(.021,.075,0)) // appeso e in rastrelliera

const fatti = new Set()
for (const [id, D] of Object.entries(SCI)) {
  const tipo = D.bastone, B = BASTONI[tipo]
  for (const l of [0,1,2]) {
    const g = geometriaBastone(id,l)
    const { position: p, color, normal, strato } = g.attributes
    assert.deepEqual(Object.keys(g.attributes), ['position','normal','uv','color','strato'])
    for (const attr of Object.values(g.attributes)) assert(attr.array.every(Number.isFinite))
    assert(g.index.array.every(i => i < p.count))
    assert(g.index.count / 3 <= budget[tipo][l])
    const colori = new Set(), t = new Color()
    for (let i=0; i<p.count; i++) {
      assert(Math.abs(v.fromBufferAttribute(normal,i).length() - 1) < 1e-5)
      if (strato.getX(i) === COSA.vernice) colori.add(t.fromBufferAttribute(color,i).getHex())
    }
    for (const c of [D.asta,D.c1,D.c2]) assert(colori.has(c), 'livrea incompleta')
    g.computeBoundingBox()
    assert(Math.abs(g.boundingBox.min.y + 1.113) < 1e-6)
    assert(Math.hypot(g.boundingBox.max.x,g.boundingBox.max.z) < .081)
    assert(g.boundingBox.max.y < .095 && g.boundingBox.max.y > .094)
    if (fatti.has(tipo)) continue

    const misura = tastatore(g)
    // Il centro della presa e le gole delle dita sono le stesse alle tre risoluzioni.
    let scarto = 0
    for (const y of [-.058,-.042,-.027,-.011,.004,.021,.041]) for (let j=0; j<16; j++) {
      const t = j*Math.PI/8, dx = Math.sin(t), dz = Math.cos(t)
      const contatto = misura([dx*.05,y,dz*.05],[-dx,0,-dz])
      const {x,z} = contatto.p
      assert.equal(contatto.strato, COSA.gomma)
      scarto = Math.max(scarto,Math.abs(PRESE.bastone.forma(x,y,z)))
    }
    assert(scarto < [.0012,.0012,.0015][l], 'ingombro nel guanto')
    for (const p of appoggi) {
      const da = new Vector3(p.x,0,p.z).normalize()
      const contatto = misura([da.x*.05,p.y,da.z*.05], [-da.x,0,-da.z])
      assert(Math.hypot(p.x,p.z) <= Math.hypot(contatto.p.x,contatto.p.z), 'attacco del laccio nel vuoto')
    }
    // Un anello di raggi verticali conta gli spazi liberi fra le razze.
    const R = B.rotella * .64
    const giro = Array.from({length: 120}, (_,j) => {
      const t = j*Math.PI/60
      return !!misura([R*Math.sin(t),-.96,R*Math.cos(t)],[0,-1,0],.09)
    })
    const aperture = giro.filter((p,j) => !p && giro[(j+119)%120]).length
    assert(giro.some(Boolean))
    assert.equal(aperture, finestre[tipo], 'finestre ' + tipo + ' livello ' + l)
    if (B.telescopio && l < 2) {
      const perno = misura([.04,-.53,.017],[-1,0,0])
      assert.equal(perno.strato, COSA.metallo)
    }
    if (l > 0) {
      const livello = l === 1 ? 'vicino' : 'medio'
      const solo = portata(id,{livello}), coppia = portata(id,{livello,bastoni:true})
      assert.equal(coppia.index.count, solo.index.count + g.index.count * 2)
    }
    console.log(tipo,l,g.index.count/3,'triangoli, scarto nel pugno', (scarto*1000).toFixed(2), 'mm')
  }
  fatti.add(tipo)
}
assert.equal(fatti.size, Object.keys(BASTONI).length)
