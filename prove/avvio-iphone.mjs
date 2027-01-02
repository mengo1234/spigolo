// node prove/avvio-iphone.mjs
import assert from 'node:assert/strict'
import { Guardia } from '../src/guardia.js'
import { AvvioIphone } from '../src/avvio-iphone.js'
import { Camera, Mesh, Texture, MeshBasicMaterial } from 'three'

const attesa = () => new Promise(si => setTimeout(si, 4))
const tela = new EventTarget()
let persa = false, inCorso = 0, massimo = 0, partite = 0, caricate = 0, disegni = 0
const gl = { isContextLost: () => persa, fenceSync: () => null }
const r = {
  domElement: tela, getContext: () => gl, properties: new Map(),
  renderBufferDirect() { disegni++ },
  getRenderTarget: () => null, setRenderTarget() {}, compile() {},
  initTexture(t) { r.properties.get(t).__webglTexture = {}; caricate++ },
  async compileAsync(s) {
    let n = 0; s.traverse(() => n++)
    assert(n > 0 && n <= 5)
    massimo = Math.max(massimo, inCorso += n)
    await attesa()
    inCorso -= n
    if (persa) throw Error('scheda persa')
    partite += n
  }
}
const G = new Guardia(r), A = new AvvioIphone(r, G)
const prova = n => A.prepara(Array(n).fill(1), {}, {})
await Promise.all([prova(8), prova(7), prova(5)])
assert.equal(massimo, 5)
assert.equal(partite, 20)

{ // mentre si carica la montagna chi la aspetta passa davanti alla gente, che riparte subito dopo
  const ordine = [], era = r.compileAsync; let insieme = 0
  r.compileAsync = async (q) => { assert.equal(insieme++, 0); q.traverse(f => ordine.push(f)); await attesa(); insieme-- }
  const monte = A.subito(async () => { await A.prepara(Array(7).fill('monte'), {}, {}, true); await attesa(); await A.prepara(['monte'], {}, {}, true) })
  const gente = A.prepara(Array(6).fill('gente'), {}, {})
  await monte; assert(!ordine.includes('gente')); await gente
  assert.equal(ordine.join(), [...Array(8).fill('monte'), ...Array(6).fill('gente')].join())
  await A.subito(async () => { throw Error('rotto') }).catch(() => {}); await A.prepara(['gente'], {}, {}); assert.equal(ordine.length, 15) // se il caricamento sbaglia la gente non resta ferma
  r.compileAsync = era
}

const figura = () => {
  const t = new Texture({ complete: true }), m = new MeshBasicMaterial({ map: t })
  r.properties.set(m, {}); r.properties.set(t, {})
  return new Mesh(undefined, m)
}
const inVista = Array.from({length: 17}, figura), lontane = Array.from({length: 56}, figura)
G.pronti([...inVista, ...lontane])
const camera = new Camera() // vera: la guardia ne guarda gli strati, come nel gioco
const scena = { guardia: G, modo: 'casa', passo() { this.disegna() }, disegna() {
  G.viva = G.piano = true; G.ora = scena; G.finisci(4)
  const prima = disegni
  for (const o of inVista) r.renderBufferDirect(camera, scena, o.geometry, o.material, o)
  assert(disegni - prima <= 5)
  G.viva = false; G.passo(4)
}}
await A.copertina(scena)
assert.equal(G.anteprima, false)
assert(G.libera)
assert.equal(disegni, 17)
assert.equal(caricate, 17)
assert(lontane.every(o => !r.properties.get(o.material.map).__webglTexture))
assert(inVista.every(o => G.solito(o, o.material, null)))

const durante = prova(3)
await new Promise(si => setTimeout(si, 1))
persa = true; tela.dispatchEvent(new Event('webglcontextlost'))
assert(!G.libera)
await attesa()
assert.equal(partite, 20)
persa = false; tela.dispatchEvent(new Event('webglcontextrestored'))
assert(!G.solito(inVista[0], inVista[0].material, null))
assert(!G.provate.has(inVista[0].material.map))
await durante
assert.equal(partite, 23)
console.log('Copertina pronta, 17 immagini in vista su 73, al massimo 5 programmi simultanei e ripartenza dopo la perdita')

// Il pulsante della Scuola e il guardaroba rispondono anche durante l’avvio.
for (const modo of ['sci', 'confronto', 'libero']) {
  await A.copertina({guardia: G, modo, passo() { assert.fail('posta una posa fittizia in ' + modo) }})
  assert.equal(G.anteprima, false)
}
await A.copertina({guardia: G, modo:'casa', passo() { G.mancano = 1; this.modo = 'sci' },
  disegna() { assert.fail('ripetuta la copertina dopo il passaggio alla Scuola') }})
assert.equal(G.anteprima, false)
console.log('Passaggi immediati a Scuola, guardaroba e montagna intatti')
