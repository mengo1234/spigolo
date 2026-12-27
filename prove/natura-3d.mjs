// node prove/natura-3d.mjs
// Stessa semina, distribuzione delle istanze e risposta ai colpi del gioco.
// Nessuna finestra o rete. Si saltano solo la lettura delle immagini e il
// passaggio che renderizza i cartelli lontani.
import * as THREE from 'three'
import { strict as assert } from 'node:assert'
import { Bosco } from '../src/alberi.js'
import { LIVELLI } from '../src/qualita.js'
import { regolaNatura } from '../src/natura.js'

class Studio extends Bosco {
  fotografa() {
    this.matLontano = new THREE.MeshLambertMaterial(); this.matLontano.userData.u = { uEntra: { value: new THREE.Vector2() }, uEsce: { value: new THREE.Vector2() } }
  }
}
const mondo = {
  scena: new THREE.Scene(), min: [-80, -80], max: [80, 80], nx: 1, nz: 1,
  piste: { vicina(x, z, p) { p.margine = -12 } },
  // il rilievo laser finto: un albero ogni quattro metri circa, alto da 9 a 24 metri
  * alberiRilevati(x0, z0, lato) { const c = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v) }; for (let i = 0; i < lato / 4; i++) for (let j = 0; j < lato / 4; j++) { const k = i * 311 + j * 17 + x0 * 3 + z0; if (c(k) < .77) yield [x0 + (i + c(k + 1)) * 4, z0 + (j + c(k + 2)) * 4, 9 + 15 * c(k + 3)] } },
  impianti: [], M: { h0: 1940, rifugi: [] }, coperto: () => .77, paesaggio: { centro: [9999, 9999], riva: () => 99 },
  bosco: () => .77, grezza: x => .2 * x, quotaNeve: x => .2 * x + .25,
}
const carica = THREE.TextureLoader.prototype.load
try {
  THREE.TextureLoader.prototype.load = () => new THREE.Texture()
  mondo.boschi = new Studio(mondo)
} finally { THREE.TextureLoader.prototype.load = carica }
const bosco = mondo.boschi
const campioni = [...bosco.ricchi, ...bosco.modelli, bosco.sotto[0]]
const prima = [45786, 39436, 36278, 5194, 4286, 4372, 740, 2788, 1394]
const nomi = ['alto+', 'stretto+', 'largo+', 'alto', 'stretto', 'largo', 'larice', 'cirmolo', 'piccolo']
const somma = a => a.reduce((x, y) => x + y, 0)
const dopo = []
const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3()
for (const [k, mesh] of campioni.entries()) {
  const geo = mesh.geometry, I = geo.index.array
  const { position: p, fronda: f, normal, uv } = geo.attributes
  assert(I instanceof Uint16Array && p.count < 65535)
  assert.equal(new Set(I).size, p.count, 'Resta una fila di vertici scollegati')
  for (const a of Object.values(geo.attributes)) assert(a.array.every(Number.isFinite))
  const lati = new Map()
  let altezza = 0, mobili = 0, volume = 0, neve = 0
  for (let i = 0; i < p.count; i++) {
    assert(Math.abs(A.fromBufferAttribute(normal, i).length() - 1) < .001)
    if (f.getX(i) === 0 && uv.getY(i) <= .334) altezza = Math.max(altezza, p.getY(i))
    if (f.getX(i) === .5) mobili++
    if (f.getX(i) >= 4) {
      assert(uv.getY(i) > .25 && uv.getY(i) < .334 && uv.getX(i) > .7512 && uv.getX(i) < .8112)
    }
  }
  assert(altezza > .85)
  if (k < 3 || k >= 6) assert(mobili > 0)
  for (let i = 0; i < I.length; i += 3) {
    if (f.getX(I[i]) < 4) continue
    neve++
    A.fromBufferAttribute(p, I[i])
    B.fromBufferAttribute(p, I[i + 1])
    C.fromBufferAttribute(p, I[i + 2])
    volume += A.dot(B.cross(C)) / 6
    for (let j = 0; j < 3; j++) {
      const a = I[i + j], b = I[i + (j + 1) % 3]
      assert(a !== b && f.getX(a) >= 4 && f.getX(b) >= 4)
      const lato = a * 65536 + b
      assert(!lati.has(lato))
      lati.set(lato, b * 65536 + a)
    }
  }
  for (const altro of lati.values()) assert(lati.has(altro), 'Neve aperta da sotto')
  assert(volume > 0 && neve > 0)
  dopo.push(I.length / 3)
  console.log(nomi[k], prima[k], '→', dopo[k], 'triangoli,', p.count, 'vertici, tronco', altezza.toFixed(2))
}
for (const [k, o] of bosco.leggeri.entries()) { const n = o.geometry.index.count / 3, tetto = [1800, 1600, 1600, 1700, 2250][k]; console.log(nomi[k + 3], 'da media distanza', n); assert(n > 400 && n <= tetto) } // lo stesso albero con meno facce: src/alberi.js, FormaMezza
assert(somma(dopo) <= somma(prima), 'Controllare il peso complessivo')
console.log('Un esemplare per stampo vicino', somma(prima), '→', somma(dopo))

// Verifica il bosco piantato davvero, anche passando da una fascia di dettaglio
// all'altra. La neve scaricata su un settore deve restare tale dovunque.
for (const [nome, livello] of Object.entries(LIVELLI)) {
  regolaNatura(mondo, livello.natura)
  bosco.raccogli(0, 0)
  const [buf, n] = bosco.vicini, tipi = new Set()
  for (let i = 0; i < n; i++) {
    const o = 24 * i, tipo = buf[o + 16]
    if (tipo > 5 || tipi.has(tipo)) continue
    tipi.add(tipo)
    const x = buf[o + 17], z = buf[o + 18], s = bosco.carico.scheda(o)
    const carico = s.q[0]
    bosco.carico.scarica(s, 0, 0, .5)
    assert.equal(s.q[0], carico * .5)
    const sett = Math.round((1 - s.q[0]) * 7)
    for (const d of [1, 13, livello.natura.alberiVicini + 2]) {
      bosco.smista(x, z + d, 0, -1, 3.2)
      const stampi = s.posti.map(([j, k]) => {
        const o = bosco.carico.stampi[j]
        assert(o.visible && o.count > k)
        assert.equal(o.geometry.attributes.spoglio.getX(k), sett)
        return o
      })
      if (d === 1) assert(stampi.includes(tipo < 3 ? bosco.ricchi[tipo] : tipo === 5 ? bosco.sotto[0] : bosco.modelli[tipo]))
      if (d > livello.natura.alberiVicini && tipo < 5) assert(stampi.includes(bosco.leggeri[tipo]))
    }
  }
  assert.equal(tipi.size, 6)
  bosco.smista(0, 0, 0, -1, Math.PI / 3)
  const peso = list => somma(campioni.map((o, i) => o.count * list[i]))
  console.log(nome, n, 'istanze raccolte, sei tipi verificati. Triangoli vicini', peso(prima), '→', peso(dopo))
}
const shader = { ...THREE.ShaderLib.lambert, uniforms: {} }
bosco.materiali.quasi.onBeforeCompile(shader)
assert(shader.vertexShader.includes('fronda>=.5') && shader.fragmentShader.includes('vMapUv.x<.313'))
