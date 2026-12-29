// Verifica i due gomiti nello stesso riferimento anatomico.
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { Vector3 } from 'three'
import { manicaSagoma } from '../src/maniche-sagome.js'

registerHooks({ load(url, ctx, next) {
  const r = next(url, ctx)
  if (url.endsWith('/src/folla.js')) r.source = r.source.toString() + '\nexport {tab}'
  return r
} })
const { tab } = await import('../src/folla.js')
const sx = new Vector3(1,0,0), su = new Vector3(0,1,0), fr = new Vector3(0,0,1)
const vicino = (x,y) => assert(Math.abs(x-y)<1e-8, x+' diverso da '+y)
for (const piuma of [false,true]) for (const gradi of [0,15,45,65,80]) {
  const a = gradi*Math.PI/180
  const gomiti = [sx.clone().multiplyScalar(.30),sx.clone().multiplyScalar(-.30)]
  const mani = gomiti.map(g => g.clone().add(new Vector3(Math.sign(g.x)*.27*Math.cos(a),.27*Math.sin(a),0)))
  const J = { sx,su,fr,spalle:[new Vector3(),new Vector3()],gomiti,mani }
  const mm = (piuma ? 3 : 5)*.72*(1-Math.cos(a))
  for (const i of [0,1]) {
    const m = manicaSagoma(J,{largo:1,piuma},i,0,tab)
    const r = (t,b) => m.raggi(t,i ? Math.PI-b : b)[0]*1000
    const differenza = t => r(t,Math.PI/4)-r(t,-Math.PI/4)
    vicino(differenza(.47),mm)
    vicino(differenza(.58),-mm)
    vicino(differenza(.66),.35*mm)
    vicino(r(1,0),35)
    for (const t of m.tagli) {
      vicino(r(t,Math.PI),r(t,-Math.PI))
      vicino(r(t,.75*Math.PI),r(t,-.75*Math.PI))
      assert(r(t,0)>0)
    }
  }
}
console.log('Piega speculare, dorso e polsino verificati in 20 configurazioni')
