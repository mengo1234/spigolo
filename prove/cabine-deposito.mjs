// node prove/cabine-deposito.mjs — primo fotogramma, passaggi e ordine
// delle lastre nel salone. Le coordinate dei binari sono verificate anche
// in salone-monte.mjs sull'annesso costruito sulla mappa.
import { RETRO_LONTANO, SCRITTA_LONTANA, VETRO_LONTANO } from '../src/guscio-sedili.js'
import assert from 'node:assert/strict'
import * as T from 'three'
import { cabina, morsa, sgrossata, materialiVeicoli, vetroCabina } from '../src/veicoli.js'
import { parcheggio } from '../src/finiture.js'

// L'unica tela che richiede materialiVeicoli è quella delle targhe.
const ctx = { save(){}, fillText(){}, restore(){}, translate(){}, scale(){}, fillRect(){} }
globalThis.document = { createElement: () => ({ getContext: () => ctx }) }
const F = { ...sgrossata(cabina), morsa:sgrossata(morsa) }
const m = { ...materialiVeicoli(), vetro:vetroCabina() }
delete globalThis.document
const pianta = { x:0, z:0, w:16, d:19 }
const posti = []
for (let k=0; k<4; k++) for (let j=0; j<5; j++) if ((3*k+5*j)%7)
  posti.push([-4.58+k*3,4.1,(j-2)*2.65])
assert.equal(posti.length,17)

const camera = new T.PerspectiveCamera(), p = new T.Vector3(), a = new T.Vector3(), M = new T.Matrix4()
const triangoli = g => (g.index?.count ?? g.attributes.position.count)/3
const identici = (a,b) => assert(Math.abs(a-b) < 1e-5, a+' diverso da '+b)

function salone(posti, gira = false) {
  const G = new T.Group()
  if (gira) { G.rotation.y = 1.28; G.position.set(145,26.8,-130) }
  const L = parcheggio(G, posti, F, m, 8, 4, pianta)
  G.updateMatrixWorld(true)
  assert(L.isLOD && L.autoUpdate)
  const maglie = L.children[0].children
  const vicino = maglie.filter(o => o.name === 'Cabina completa')
  const medio = L.getObjectByName('Cabina con panche')
  const oltre = L.getObjectByName('Cabina lontana')
  const vetri = L.getObjectByName('Vetri delle cabine')
  assert.equal(oltre.count,posti.length)
  assert.equal(vicino.length,6)
  assert(maglie.every(o => o.isInstancedMesh))
  assert.equal(maglie.length,9)
  assert.equal(vetri.material.side,T.FrontSide)
  assert(vetri.material.transparent && !vetri.material.depthWrite)
  const shader = { ...T.ShaderLib.standard, uniforms:{} }
  vetri.material.onBeforeCompile(shader)
  assert(shader.vertexShader.includes('vDeposito = smoothstep'))
  assert(shader.fragmentShader.includes('mix(mix(uFondo,uScritta,basso),uFascia,panca)'))
  assert(shader.fragmentShader.includes('float sporco'))
  assert.equal(shader.uniforms.uFondo.value.getHex(),VETRO_LONTANO)
  assert.equal(shader.uniforms.uScritta.value.getHex(),SCRITTA_LONTANA)
  assert.equal(m.vetro.side,T.DoubleSide)

  function inquadra(x,z,dx=0,dz=-1) {
    camera.position.copy(G.localToWorld(p.set(x,1.5,z)))
    camera.lookAt(G.localToWorld(a.set(x+dx,1.5,z+dz)))
    camera.updateMatrixWorld(true)
    // Come WebGLRenderer.projectObject, prima di visitare i figli. Nessun
    // richiamo manuale di onBeforeRender né secondo fotogramma di assestamento.
    L.update(camera)
    const occupate = new Set(), chiare = new Set()
    for (const o of maglie) {
      assert.equal(o.visible, o.count > 0)
      for (let i=0; i<o.count; i++) {
        const k = o.userData.posti[i]
        o.getMatrixAt(i,M)
        p.setFromMatrixPosition(M)
        posti[k].forEach((v,j) => identici(v,p.getComponent(j)))
        if (o===vetri) {
          assert(chiare.delete(k))
          if (i) {
            const b=posti[o.userData.posti[i-1]]
            assert((b[0]-p.x)*dx + (b[2]-p.z)*dz >= -1e-5)
          }
        } else if (o===vicino[0] || o===medio || o===oltre) {
          assert(!occupate.has(k))
          occupate.add(k)
          if (o!==oltre) chiare.add(k)
          const d = Math.hypot(p.x-x,p.z-z)
          if (o===oltre) assert(d>=24-1e-5)
          if (o===medio) assert(d<24+1e-5)
          if (o===vicino[0]) assert(d<8+1e-5)
        } else assert.equal(k,vicino[0].userData.posti[i])
      }
    }
    assert.equal(occupate.size,posti.length)
    assert.equal(chiare.size,0)
    assert(vicino.every(o => o.count === vicino[0].count && o.count <= 4))
    return [vicino[0].count, medio.count, oltre.count, vetri.count]
  }
  return { inquadra, vetri, medio, maglie }
}

// Lo stesso vetro, senza un fotogramma di scarto, anche se non rimane
// neanche un'istanza del gruppo prima responsabile dell'aggiornamento.
const uno = salone([[0,4.1,0]])
for (const d of [2,7.99,8,8.01,23.99,24,24.01,42,19,7,3]) {
  const atteso = d<8 ? [1,0,0,1] : d<24 ? [0,1,0,1] : [0,0,1,0]
  assert.deepEqual(uno.inquadra(0,d),atteso)
}
const S = salone(posti,true)
assert.equal(S.vetri.geometry,uno.vetri.geometry)
assert.equal(S.medio.geometry,uno.medio.geometry)
const primo = S.inquadra(0,8)
assert.deepEqual(primo,[4,13,0,17])
assert.equal(S.vetri.renderOrder,1)
const versioni = S.maglie.map(o=>o.instanceMatrix.version)
assert.deepEqual(S.inquadra(0,8),primo)
assert.deepEqual(S.maglie.map(o=>o.instanceMatrix.version),versioni)
assert.deepEqual(S.inquadra(0,14),[0,17,0,17])
assert.equal(S.vetri.renderOrder,-1)
for (let j=0; j<360; j++) {
  const t = j*Math.PI/180, r = 17 + 16*Math.sin(5*t)
  S.inquadra(r*Math.sin(t),r*Math.cos(t),-Math.sin(t),-Math.cos(t))
}

// Nessun pannello opaco al posto dei vetri. Otto schienali, due
// panche. Le due superfici vetrate hanno la stessa sagoma.
const g = S.medio.geometry, h = S.vetri.geometry
assert(triangoli(g)<1700 && triangoli(h)<=840)
const tinta = new T.Color(), sedili = new Set()
for (let j=0; j<g.attributes.position.count; j++) {
  const c = tinta.fromBufferAttribute(g.attributes.color,j).getHex()
  assert(![VETRO_LONTANO,SCRITTA_LONTANA,RETRO_LONTANO].includes(c))
  p.fromBufferAttribute(g.attributes.position,j)
  if (c===0x2b5290 && p.y > -2.62) sedili.add(Math.sign(p.z)+':'+Math.round((p.x+.6)/.4))
}
assert.equal(sedili.size,8)
// Dalle ante si vede il vetro ai due lati della guarnizione, anche
// nei punti dove il modello distante ha due montanti bianchi. La gomma
// precede il cristallo lungo il raggio. Non è un segno disegnato sopra.
const raggi = new T.Raycaster(), scocca = new T.Mesh(g,S.medio.material), vetro = new T.Mesh(h,S.vetri.material)
function raggio(x,z,y,t) {
  raggi.set(p.set(x*3+z*t,y,z*3+x*t), a.set(-x,0,-z))
  const colpo = raggi.intersectObject(scocca)[0]
  const lastra = raggi.intersectObject(vetro)[0]
  assert(lastra)
  return [colpo && tinta.fromBufferAttribute(g.attributes.color,colpo.face.a).getHex(),
    lastra.distance - (colpo?.distance ?? Infinity)]
}
for (const [x,z] of [[1,0],[-1,0],[0,1],[0,-1]]) {
  for (const y of [-3.05,-1.815]) {
    const [c,d] = raggio(x,z,y,.21)
    assert.equal(c,0x12151a)
    assert(d > .002 && d < .04)
  }
}
for (const y of [-2.94,-2.62,-2.34,-2.07,-1.9]) {
  const [c,d] = raggio(1,0,y,.024)
  assert.equal(c,0x12151a)
  assert(d > .01 && d < .03)
  for (const z of [-.39,.39]) assert(raggio(1,0,y,z)[1] < 0)
}
const n = h.attributes.position.count/2, q = h.index.count/2
assert.equal(triangoli(h), 2*(triangoli(F.vetro)+F.vetriAnte.reduce((s,v)=>s+triangoli(v),0)))
for (let i=0; i<n; i++) {
  p.fromBufferAttribute(h.attributes.position,i)
  a.fromBufferAttribute(h.attributes.position,i+n)
  identici(p.distanceTo(a),0)
  p.fromBufferAttribute(h.attributes.normal,i)
  a.fromBufferAttribute(h.attributes.normal,i+n)
  identici(p.add(a).length(),0)
}
for (let j=0; j<q; j+=3) {
  assert.equal(h.index.getX(j)+n,h.index.getX(j+1+q))
  assert.equal(h.index.getX(j+1)+n,h.index.getX(j+q))
  assert.equal(h.index.getX(j+2)+n,h.index.getX(j+2+q))
}
console.log({ lontana:triangoli(F.lontano), media:triangoli(g), lastre:triangoli(h), posti:sedili.size, primo, giri:360 })
