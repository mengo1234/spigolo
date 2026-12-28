// node prove/mondo-lingua.mjs dalla radice. Controlli geometrici prima del rendering.
import assert from 'node:assert/strict'
import { Group, Ray, ShaderLib, Vector3 } from 'three'
import { modelli } from './volti-modello.mjs'
import { VisoMio } from '../src/viso-mio.js'
import { MOSSE } from '../src/volti.js'
import { arcate } from '../src/arcate.js'

const P = [], C = [], I = [], sotto = []
arcate(P, C, I, sotto, 1.6141)
const v = new Vector3(), a = new Vector3(), b = new Vector3()
const raggio = new Ray(new Vector3(), new Vector3(0,0,-1))

for (const tipo of ['tu','maestro']) {
  const gruppo = new Group()
  gruppo.add(modelli[tipo].clone())
  const viso = new VisoMio({ atleta: { tipo, gruppo, bocca:{}, sciarpaGiu:{}, gola:{value:0} } })
  viso.comincia()
  const [testa, bocca] = viso.teste, g = bocca.geometry, M = bocca.material
  const { position, color } = g.attributes, indici = g.index.array
  const punti = Array.from({length:position.count}, () => new Vector3())
  const mov = g.morphAttributes.position
  // La punta è l'ultimo polo. Risali alla componente chiusa a cui appartiene.
  const lingua = new Set([punti.length-1]), lati = new Map()
  for (let k = indici.length-3; k >= I.length; k -= 3) {
    const x = indici[k], y = indici[k+1], z = indici[k+2]
    if (lingua.has(x) || lingua.has(y) || lingua.has(z)) {
      lingua.add(x); lingua.add(y); lingua.add(z)
    }
  }
  for (let k = I.length; k < indici.length; k++) if (lingua.has(indici[k])) {
    const x = indici[k], y = indici[k%3 === 2 ? k-2 : k+1]
    assert(lingua.has(y))
    const id = Math.min(x,y)*punti.length + Math.max(x,y)
    lati.set(id,(lati.get(id) || 0)+1)
  }
  assert(lingua.size > 200 && [...lati.values()].every(n => n === 2))
  for (const i of lingua) assert(color.getX(i) > 2*color.getY(i) && color.getZ(i) > color.getY(i))
  const normali = g.morphAttributes.normal
  assert.equal(normali.length,mov.length)
  for (const k of [MOSSE.apri, MOSSE.stretta]) {
    assert(normali[k].array.every(Number.isFinite))
    assert([...lingua].some(i => a.fromBufferAttribute(normali[k],i).length() > .05))
  }
  assert.equal(bocca.skeleton.bones[g.attributes.skinIndex.getX(0)].name,'Head')
  const shader = { ...ShaderLib.standard }
  M.onBeforeCompile(shader)
  assert.equal(M.metalness, 0)
  assert(M.roughness >= .6 && M.color.getHex() === 0xffffff)
  assert(shader.vertexShader.includes('vIngresso=') && shader.fragmentShader.includes('roughnessFactor = mix'))
  assert(shader.fragmentShader.includes('totalSpecular /') && shader.fragmentShader.includes('outgoingLight = (diffusa + velo)'))
  // Le due mosse spostano i punti soltanto in y e z.
  const vicini = sotto.map((_,i) => [...lingua].filter(j => Math.abs(position.getX(i)-position.getX(j)) < .001))
  let minimo = Infinity, passi = 0, alzata = 0
  const vista = { denti:0, lingua:0, fondo:0, vuoti:0 }
  for (const gesto of [null,'apre','beve','mastica','sorride',null]) {
    viso.fai(gesto)
    for (let f = 1; f <= 60; f++) {
      viso.passo(1/60)
      assert.deepEqual(testa.morphTargetInfluences,bocca.morphTargetInfluences)
      if (f%6) continue
      passi++
      const w = bocca.morphTargetInfluences
      for (let i = 0; i < punti.length; i++) {
        punti[i].fromBufferAttribute(position,i)
          .addScaledVector(a.fromBufferAttribute(mov[MOSSE.apri],i),w[MOSSE.apri])
          .addScaledVector(b.fromBufferAttribute(mov[MOSSE.stretta],i),w[MOSSE.stretta])
        if (lingua.has(i)) alzata = Math.max(alzata,b.y*w[MOSSE.stretta])
      }
      // Distanza in pianta dal lato interno delle due arcate alla quota di ogni dente.
      for (let i = 0; i < sotto.length; i++) {
        const d = punti[i]
        if (Math.abs(d.x) > .017 || d.z < .095) continue
        for (const j of vicini[i]) {
          const p = punti[j]
          if (Math.abs(d.y-p.y)<.002) minimo = Math.min(minimo,d.z-p.z)
        }
      }
      if (gesto !== 'apre' || f !== 60) continue
      // Raggi frontali nella zona centrale fra le labbra, prima della pelle.
      for (let x = -12; x <= 12; x += 3) for (let y = -29; y <= 0; y++) {
        raggio.origin.set(x*.001,1.6141+y*.001,.15)
        let z = -Infinity, zona = 'vuoti'
        for (let k = 0; k < indici.length; k += 3) {
          const i = indici[k]
          if (raggio.intersectTriangle(punti[i],punti[indici[k+1]],punti[indici[k+2]],false,v) && v.z > z) {
            z = v.z
            zona = k < I.length ? 'denti' : lingua.has(i) ? 'lingua' : 'fondo'
          }
        }
        vista[zona]++
      }
    }
  }
  console.log({tipo,passi,vertici:lingua.size,mm:minimo*1000,alzata:alzata*1000,vista})
  assert(Number.isFinite(minimo) && minimo > .0005)
  assert(alzata > .0007 && vista.denti && vista.lingua && vista.fondo && !vista.vuoti)
}
