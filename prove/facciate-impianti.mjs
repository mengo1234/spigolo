// node prove/facciate-impianti.mjs — geometria reale delle tre facciate, prima dell'occlusione.
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { stazione, annesso, ANNESSI } from '../src/stazioni.js'

// Le insegne richiedono un canvas, le ombre un worker. Qui interessano maglie e raggi.
globalThis.Worker = class { postMessage() {} }
const ctx = new Proxy({ measureText: () => ({ width: 200 }), createLinearGradient: () => ({ addColorStop() {} }) },
  { get: (o, k) => o[k] ?? (() => {}) })
globalThis.document = { fonts: { load: () => new Promise(() => {}) }, createElement: () => ({ getContext: () => ctx }) }

const origine = new THREE.Vector3(), direzione = new THREE.Vector3(), r = new THREE.Raycaster()
// Nella maglia dei giranti i due intervalli dell'indice sono alternativi.
// La passata più pesante deve rientrare nel budget. Entrambi gli intervalli
// devono restare integri, disgiunti e puntare a vertici esistenti.
function massimoIndici(g, nome) {
  const totale = g.index?.count ?? g.attributes.position.count
  if (!g.userData.magri) return totale
  const [inizio, riserva] = g.userData.magri
  const fine = (lista) => {
    let misura = Infinity, fine = 0
    for (const [m, n] of lista) {
      assert.ok(m >= 0 && m <= misura && n > fine && n % 3 === 0, nome + ' soglia di dettaglio')
      misura = m; fine = n
    }
    assert.ok(fine > 0)
    return fine
  }
  const vicini = fine(g.userData.gradini), lontani = fine(riserva)
  assert.equal(vicini, inizio, nome + ' intervalli adiacenti')
  assert.equal(inizio + lontani, totale, nome + ' capienza totale della maglia')
  assert.ok(g.index.array.every(i => i < g.attributes.position.count), nome + ' indici validi')
  return Math.max(vicini, lontani)
}
function misura(G, nome, limite) {
  G.updateMatrixWorld()
  let triangoli = 0
  G.traverse(m => {
    if (!m.isMesh || !m.material.colorWrite) return
    const g = m.geometry
    for (const a of Object.values(g.attributes)) assert.ok(a.array.every(Number.isFinite), nome + ' attributi finiti')
    triangoli += massimoIndici(g, nome) / 3
  })
  assert.ok(triangoli > 0 && triangoli <= limite, nome + ' triangoli ' + triangoli)
  console.log(nome, triangoli, 'triangoli incluse le minuterie')
  return (x, y, z, dx, dz = 0) => {
    r.set(origine.set(x, y, z), direzione.set(dx, 0, dz))
    return r.intersectObject(G, true).filter(i => i.object.material.colorWrite)
  }
}
function vetro(colpi, distanza) {
  assert.ok(colpi[0]?.object.material.transparent, 'prima superficie trasparente')
  assert.ok(Math.abs(colpi[0].distance - distanza) < 0.001, 'arretramento della lastra')
  assert.ok(!colpi.some(q => q.distance < distanza + 0.1 && !q.object.material.transparent), 'nessuna parete dietro il vetro')
}
const calice = stazione({ nome: 'Malga Calice', posti: 4 }, 'valle')
const colpisci = misura(calice, 'Malga Calice', 114000) // +9% del 26 dicembre: funivieri al banco, porte a telaio, ruote a venti lati
for (const s of [-1, 1]) {
  const tiro = (z, y) => colpisci(s * 8, y, z, -s)
  for (const z of [-6, -4.6, -3.2]) for (const y of [1.92, 2.6]) vetro(tiro(z, y), 2.524)
  for (const z of [-6.7, -5.3, -3.9, -2.5]) assert.ok(!tiro(z, 2.25)[0].object.material.transparent, 'montante')
  for (const y of [1.37, 3.42]) assert.ok(!tiro(-4.6, y)[0].object.material.transparent, 'tavolato sopra e sotto')
  const attraversamento = tiro(-4.6, 2.1)
  assert.ok(attraversamento.some(i => i.object.material.transparent && i.distance > 13), 'luce fino al vetro opposto')
}
for (const nome of ['Enzian', 'Rinneralm']) {
  const D = { ...ANNESSI[nome].valle, x: 0, z: 0, lato: 1 }, X = D.w / 2, Z = D.d / 2
  const mira = misura(annesso(D), nome, nome === 'Enzian' ? 23000 : 22500) // la rimessa Rinneralm è lunga 39,6 m come dal vero, non più 28
  for (const s of [-1, 1]) {
    const colpi = mira(s * (X + 3), 3.24, 2.7, -s)
    vetro(colpi, 3.055)
    assert.ok(colpi.some(i => i.object.material.transparent && i.distance > D.w + 2.9))
    const y = nome === 'Enzian' ? [2.67, 3.61, 4.46] : [3.58]
    for (const h of y) vetro(mira(0.42, h, s * (Z + 3), 0, -s), 3.055)
    assert.ok(!mira(0.42, 1.09, s * (Z + 3), 0, -s)[0].object.material.transparent)
  }
  const y = D.h * (D.vetrataAlta ? .47 : .6) + .27
  const x = D.w * (D.vetrataAlta ? -.115 : .245)
  const carrello = mira(x, y-.236, Z+3, 0,-1)
  assert.ok(carrello.some(i => !i.object.material.transparent && Math.abs(i.distance-4.81) < .002), 'argano in appoggio alla seconda via')
  const alto = mira(X + 3, 3.65, D.d / 3.4, -1)[0]
  assert.equal(alto.object.material.transparent, nome !== 'Enzian', 'serranda alta soltanto a Enzian')
}

// Sbarco a monte della cabinovia. I passeggeri attraversano la corsia
// laterale con gli sci in spalla. Nessun montante deve tagliare il percorso.
const arrivo = stazione({nome:'Racines-Giovo',tipo:'cabinovia',posti:8,quote:[1300,1840]},'monte')
misura(arrivo,'Racines-Giovo',188500) // il guscio è un poco più largo, come dal satellite
const fissi = []
arrivo.traverse(m => {
  if (m.isMesh && m.material.colorWrite && !m.isInstancedMesh) fissi.push(m)
})
function soffitto(x,z) {
  r.set(origine.set(x,.23,z),direzione.set(0,1,0))
  return r.intersectObjects(fissi,false)[0]?.point.y ?? Infinity
}
const passi = [[3.3,-.5],[4.6,.9],[6.6,2.6],[7.9,5.5],[8.2,10],[8.6,16],[8.4,20],[5,25.6],[-1,28.2],[-9,28.3]]
const percorso = new THREE.CatmullRomCurve3(passi.map(([x,z]) => new THREE.Vector3(x,1,z)))
for (const {x,z} of percorso.getPoints(240)) if(z > 4 && z < 20) {
  for (const lato of [-.47,0,.47]) {
    const h = soffitto(x+lato,z)
    assert.ok(h > 2.65 && (z > 18.3 || h < 4.2), 'passaggio coperto a '+x+', '+z)
  }
}
for (const varco of [-1,0,1]) for (const lato of [-1,0,1]) {
  const h = soffitto(1.2+varco*3.5+lato*1.12,17.92)
  assert.ok(h > 2.62 && h < 2.8, 'serranda sopra il passaggio '+varco)
}
