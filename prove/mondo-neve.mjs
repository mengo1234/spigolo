import assert from 'node:assert/strict'
import { Scene, Vector3 } from 'three'
import { Fiocchi } from '../src/nevicata.js'
import { LUCE } from '../src/luce.js'

const f = new Fiocchi(new Scene(), 24000), shader = f.m.material.vertexShader
LUCE.uSchermo.value.y = 1080
const passo = (t, vento = 0) => f.aggiorna(1/60, { fov: 62 }, t, 1, new Vector3(0,0,-18), vento)
passo(1000)
assert.equal(f.g.instanceCount, 24000)
assert.equal(f.g.index.count, 6)
assert.equal(f.u.uTempo.value, 0)
// Riproduzione numerica delle formule GLSL, controllando anche i coefficienti
// nel materiale effettivamente costruito. La base ha t in secondi, senza fase.
const periodo = shader.match(/float fase=t\*([.0-9]+);/)
const onde = periodo
  ? [...shader.matchAll(/(\d+)\.\*fase/g)].map(m => Number(m[1]) * Number(periodo[1]))
  : [...shader.matchAll(/(?:sin|cos)\(t\*([.0-9]+)/g)].map(m => Number(m[1]))
assert.equal(onde.length, 3)
const periodico = shader.includes('cade=floor(.5+cade*1000./L)*L*.001;')
const primaFine = 1000 - 1/60
passo(primaFine)
const tempoPrima = Math.fround(f.u.uTempo.value)
passo(1000)
const tempoDopo = f.u.uTempo.value
const scarto = (x, L) => x - Math.round(x / L) * L
let salti = 0, massimo = 0, errore = 0
for (const L of [8,20,52]) for (let i = 0; i < 128; i++) {
  const g = (i + .5) / 128, v = .75 + .75 * g, fase = i * .73
  const cade = periodico ? Math.round(v * 1000 / L) * L / 1000 : v
  errore = Math.max(errore, Math.abs(cade - v))
  const p = t => {
    const a = .16 * (1 + .8 * (1-g))
    return [a*Math.sin(onde[0]*t+fase), -cade*t+.25*a*Math.sin(onde[1]*t+3*fase), a*Math.cos(onde[2]*t+2*fase)]
  }
  const b = p(tempoDopo), distanza = Math.hypot(...p(tempoPrima).map((x,k) => scarto(x-b[k], L)))
  massimo = Math.max(massimo, distanza)
  if (distanza > .04) salti++
}
console.log({ campioni: 384, salti, massimo, errore })
assert.equal(salti, 0)
assert.ok(errore <= .02601)
assert.ok(periodico && periodo)
// Proiezione prospettica contro una differenza finita con camera in moto.
assert.ok(shader.includes('motoVista.xy+mv.xy*(motoVista.z/d)'))
for (const x of [-3,0,3]) for (const z of [-18,0,18]) {
  const d = 8, dt = 1e-6
  const s = x*z/d, numerica = (x/(d-z*dt)-x/d)*d/dt
  assert.ok(Math.abs(s-numerica) < .00002)
}
const via = f.u.uVia.value
via.set(259.999,0,-259.999)
const prima = via.clone()
passo(1000+1/60, 2)
for (const k of ['x','z']) {
  assert.ok(Math.abs(via[k]) <= 260)
  for (const L of [8,20,52]) assert.ok(Math.abs(scarto(via[k]-prima[k]-f.u.uAria.value[k]/60, L)) < 1e-8)
}
console.log('Scie prospettiche e vento continui nei tre volumi')
