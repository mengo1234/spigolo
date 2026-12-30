// node prove/chiome63.mjs · il vero smistamento del bosco senza foto o rete.
import assert from 'node:assert/strict'
import * as T from 'three'
import { Bosco } from '../src/alberi.js'
import { LIVELLI } from '../src/qualita.js'
import { regolaNatura } from '../src/natura.js'
import { festaNelCampo, nelLivello } from '../src/campo-bosco.js'
import { primaBosco63 } from './bosco63.js'

class Studio extends Bosco {
  fotografa() { this.matLontano = { userData: { u: {uEntra: {value:new T.Vector2()}, uEsce: {value:new T.Vector2()} } } } }
}
const ap = {
  scena: new T.Scene(), min: [-160,-160], max: [160,160], nx: 2, nz: 2, M: {h0:1940, rifugi:[]},
  piste: { vicina(x,z,p) { p.margine = -12 } }, impianti: [], coperto: () => .6,
  alberiRilevati: (x,z,w) => Array.from({length: 800}, (_,i) =>
    [x + w * (i * .618034 % 1), z + w * (i + .5)/800, 6 + i * .7549 % 1 * 15, [0,0,1,0,2][i%5]]),
  paesaggio: { centro:[1e5,1e5], riva: () => 99, U:{uRumore:{value:{image:{data:null}}}} },
  bosco: () => .77, cunette: () => 0, grezza: x => .2*x, quotaNeve: x => .2*x + .25
}
const load = T.TextureLoader.prototype.load
try {
  T.TextureLoader.prototype.load = () => new T.Texture()
  ap.boschi = new Studio(ap)
} finally { T.TextureLoader.prototype.load = load }
const B = ap.boschi, c = B.occhio = new T.PerspectiveCamera(), foto = new T.PerspectiveCamera()
// Le sei fotografie dei vetri in fabbrica.js, foto ortografica e luce.
const t = new T.WebGLCubeRenderTarget(1), vetri = new T.CubeCamera(.6,4000,t)
for (const faccia of vetri.children) faccia.userData.occhio = true
const orto = new T.OrthographicCamera(-40,40,40,-40,.1,500)
const luce = new T.DirectionalLight().shadow.camera
const f = Math.fround
const unMateriale = (o) => [o.material].flat().at(-1) // gli alberi divisi per specie ne hanno tre: three.js ne passa uno alla volta
function controlla(o, i) {
  const u = unMateriale(o).userData.u, I = o.instanceMatrix.array
  const x = I[16*i+12], z = I[16*i+14], dx = f(x-f(c.matrixWorld.elements[12])), dz = f(z-f(c.matrixWorld.elements[14]))
  const d = f(Math.sqrt(f(f(dx*dx)+f(dz*dz))))
  const a = x * f(.37), b = z * f(.73)
  for (const q of [f(f(a)+f(b)),f(a+f(b)),f(f(a)+b),f(a+b)]) {
    const s = f(d * f(f(.9)+f(f(.2)*f(q-Math.floor(q)))))
    assert.ok(s <= f(u.uEntra.value.x) || s >= f(u.uEsce.value.y), 'fascia visibile esclusa')
  }
}
function disegna(o, occhio, materiale = unMateriale(o)) {
  const n = o.count, v = o.instanceMatrix.version
  o.onBeforeRender(null,ap.scena,occhio,o.geometry,materiale)
  const messi = o.count
  o.onAfterRender()
  assert.equal(o.count,n)
  assert.equal(o.instanceMatrix.version,v)
  return messi
}
for (const [livello, param] of Object.entries(LIVELLI)) {
  regolaNatura(ap,param.natura)
  let era = 0, ora = 0, tolti = 0
  for (let k=0;k<36;k++) {
    const x = Math.cos(k*.6)*18, z = Math.sin(k*.7)*18, a = k*.45
    B.raccogli(x,z)
    B.smista(x,z,Math.sin(a),Math.cos(a),1.3)
    for (const ds of [0,1.5,2.999]) {
      c.position.set(x+Math.sin(a)*ds,2,z+Math.cos(a)*ds)
      c.updateMatrixWorld()
      primaBosco63(B,true)
      const prima = B.carico.stampi.map(o => disegna(o,c))
      primaBosco63(B,false)
      for (const [j,o] of B.carico.stampi.entries()) {
        const n = disegna(o,c)
        assert.ok(n <= prima[j])
        for (let i=n;i<prima[j];i++) { controlla(o,i); tolti++ }
        const t = o.geometry.index.count/3
        era += t*prima[j]; ora += t*n
        assert.equal(disegna(o,foto),o.count)
        if (!ds) {
          for (const occhio of [orto, luce, ...vetri.children]) assert.equal(disegna(o,occhio),o.count)
          // La camera del gioco cambia, il riferimento viene riletto ogni volta.
          foto.matrixWorld.copy(c.matrixWorld)
          B.occhio = foto
          assert.equal(disegna(o,c),o.count)
          assert.equal(disegna(o,foto),n)
          B.occhio = c
          assert.equal(disegna(o,c),n)
        }
        assert.equal(disegna(o,c,{}),prima[j])
        if (o.castShadow) {
          const tutti = o.count
          o.onBeforeShadow()
          assert.equal(o.count,tutti)
          o.onAfterShadow()
          assert.equal(o.geometry.drawRange.start,0)
        }
      }
      B.festaVicina = festaNelCampo({ musica:true, visto:10 })
      assert.deepEqual(B.carico.stampi.map(o => disegna(o,c)),prima)
      B.festaVicina = festaNelCampo({ musica:true, visto:100 })
      primaBosco63(B,true)
      assert.deepEqual(B.carico.stampi.map(o => disegna(o,c)),prima)
    }
  }
  console.log(livello, tolti, 'istanze omesse in 108 viste, triangoli medi alberi', Math.round(era/108), '→',Math.round(ora/108), ((ora/era-1)*100).toFixed(2)+'%')
  assert.ok(ora < era)
}
t.dispose()

// Piedi sui limiti delle fasce e discontinuità di fract a coordinate grandi.
primaBosco63(B,false)
const o = B.modelli[0], I = o.instanceMatrix.array, u = unMateriale(o).userData.u
for (let i=0;i<20000;i++) {
  I[12] = (i%2 ? i%137-68 : Math.cos(i*13.53)*60)*100
  I[14] = (i%2 ? i%29-14 : Math.sin(i*17.27)*60)*100
  const q = I[12]*.37 + I[14]*.73
  const d = (i%3 ? u.uEsce.value.y : u.uEntra.value.x)/(.9+.2*(q-Math.floor(q))) + (i%91-45)*.002
  c.position.set(I[12]+d,0,I[14]); c.updateMatrixWorld()
  if (!nelLivello(o,c,unMateriale(o),1)) controlla(o,0)
}
o.matrixWorld.makeTranslation(8,0,0)
assert.equal(nelLivello(o,c,unMateriale(o),1),1)
