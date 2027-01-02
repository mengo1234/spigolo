// Punti di scambio fra la maglia in movimento sulla banchina e quella sul veicolo.
// Usiamo la geometria vera, senza caricare l'atlante di immagini o l'avatar del giocatore.
import assert from 'node:assert/strict'
import { OBB } from 'three/addons/math/OBB.js'
import { registerHooks } from 'node:module'
import { Group, Matrix4, Quaternion, Euler, ShaderLib, Triangle, Vector3 } from 'three'

const gancio = registerHooks({ load(url, contesto, poi) {
  const file = poi(url, contesto)
  if (url.endsWith('/folla.js')) return { ...file, source: file.source.toString().replace('banca ??= atlante().then', 'banca ??= Promise.resolve().then') }
  if (url.endsWith('/tavola-scena.js')) return { ...file, source: 'export const inTavolaAPiedi = null, siedi = null' }
  if (url.endsWith('/sciatore.js')) return { ...file, source: 'export const BRACCIA = null, posaIdeale = null' }
  return file
} })
const { Figuranti } = await import('../src/figuranti.js')
const { folla } = await import('../src/folla.js')
const { genteSeduta, genteCabina, POSTI_CABINA } = await import('../src/veicoli.js')
const { allaPorta, caricoSedile, Pendola } = await import('../src/imbarco-npc.js')
gancio.deregister()
const F = await folla()
const L = 150, fune = 3.62, quotaCabina = 3.85
function linea(nome, posti, da, a, cabina = false) {
  const passo = cabina ? .9 : posti === 2 ? 2.3 : 1.2
  return {
    sempre: true, // qui si misura la maglia: tutti i posti pieni (chi sale davvero lo decide chi-sale.js)
    nome, posti, tipo: cabina ? 'cabinovia' : 'seggiovia', L,
    punto: s => [0, s], giro: () => 0, suolo: () => 0, quota: () => cabina ? quotaCabina : fune,
    valle0: [0, 0], monte0: [0, L], nastro: { y: 0, zN: 7.4 },
    corsa: { T: 360, n: 40, ogni: 9, da, a, quando: d => d / passo, passo: () => passo },
  }
}
const vicino = (x, y, tolleranza = .00002) => assert.ok(Math.abs(x - y) < tolleranza, x + ' ≠ ' + y)
const righe = new Matrix4()
for (const [nome, n, da, a] of [['Blosegg', 2, 3.4, L - 3.4], ['Malga Calice', 4, .6, L + 2.6], ['Saxner', 6, -2.2, L + 2.2], ['Enzian', 8, -2.6, L + 2.6]]) {
  const imp = linea(nome, n, da, a), K = imp.corsa
  const fig = new Figuranti(imp, new Group(), F)
  const [fila] = fig.gente, { seduta, chi } = fila.geometry.attributes
  const arrivo = genteSeduta(F, n).attributes.position
  const vertice = (p, j) => [p.getX(j), p.getY(j), p.getZ(j)].join()
  const tutti = new Set(Array.from({ length: seduta.count }, (_, j) => vertice(seduta, j)))
  for (let j = 0; j < arrivo.count; j++) assert.ok(tutti.has(vertice(arrivo, j)), nome + ' vertice ' + j)
  assert.equal(chi.count, seduta.count)
  assert.ok(chi.array.every(Number.isFinite))
  assert.equal(chi.getW(0), Math.fround(imp.nastro.zN))
  for (const [m, base] of [[fila.material, ShaderLib.standard], [fila.customDepthMaterial, ShaderLib.depth]]) {
    const shader = { ...base }
    m.onBeforeCompile(shader)
    assert.match(shader.vertexShader, /transformed=mix\(transformed,seduta/)
    if (base === ShaderLib.standard) assert.match(shader.vertexShader, /objectNormal=mix\(objectNormal,ns/)
  }
  for (const valle of [true, false]) {
    const s = valle ? Math.max(da, .5) : Math.min(a, L - .5)
    const tempo = K.quando(s - da) - K.ogni
    fig.muovi(0, valle ? 0 : L, tempo + (valle ? -1e-6 : 1e-6), 0)
    assert.ok(fila.count > 0)
    const indice = Array.from({ length: fila.count }, (_, k) => k).find(k => valle ? fig.mosse.getX(k) > .9999 : fig.mosse.getZ(k) % 64 < 1e-4) // sopra i 64 c’è il numero della squadra
    assert.notEqual(indice, undefined)
    fila.getMatrixAt(indice, righe)
    vicino(righe.elements[12], 2.5)
    vicino(righe.elements[13] + fig.mosse.getW(indice), fune)
    vicino(righe.elements[14], s)
    vicino(righe.elements[10], 1)
    const t = tempo + (valle ? -1e-6 : 1e-6)
    const m = new Matrix4().makeRotationX(-.028).setPosition(2.5, fune, s)
    fig.oscillazione(1, m, 0, t)
    fig.muovi(0, valle ? 0 : L, t, 0)
    fila.getMatrixAt(indice, righe)
    const punto = new Vector3(0, -3.38, -.08)
    const inFila = punto.clone().add(new Vector3(0, fig.mosse.getW(indice), 0)).applyMatrix4(righe)
    vicino(inFila.distanceTo(punto.applyMatrix4(m)), 0)
  }
  fig.muovi(1e4, 0, 0, 0)
  assert.equal(fila.visible, false)
  console.log(nome, arrivo.count, 'vertici sul sedile, entrambe le stazioni verificate')
}
const imp = linea('Racines-Giovo', 8, -6.4, L + 6.4, true), K = imp.corsa
const fig = new Figuranti(imp, new Group(), F)
await fig.pronti
assert.equal(fig.piedi.length, 8)
const cabina = genteCabina(F).attributes.position, v = new Vector3(), q = new Vector3()
for (const valle of [true, false]) {
  const s = valle ? -.2 : L - 1.2, tempo = K.quando(s - K.da)
  const t = tempo + (valle ? -1e-6 : 1e-6)
  const matrice = new Matrix4().makeRotationX(valle ? 0 : -.08556).setPosition(2.5, quotaCabina, s)
  fig.oscillazione(0, matrice, 0, t)
  fig.muovi(0, valle ? 0 : L, t, 0)
  let a = 0
  for (let k = 0; k < 4; k++) {
    const o = fig.piedi[k], posto = POSTI_CABINA[k], vero = F.persona('cabina', posto.giacca, 1)
    assert.ok(o.visible)
    assert.equal(o.geometry, o.userData.senza)
    assert.equal(o.geometry.index.count, vero.index.count)
    vicino(o.morphTargetInfluences[6], 1)
    o.updateMatrixWorld()
    for (let j = 0; j < vero.attributes.position.count; j++) {
      o.getVertexPosition(j, v).applyMatrix4(o.matrixWorld)
      q.fromBufferAttribute(cabina, a++).applyMatrix4(matrice)
      vicino(q.distanceTo(v), 0)
      for (let c = 0; c < 3; c++) vicino(o.geometry.attributes.color.array[j * 3 + c], vero.attributes.color.array[j * 3 + c])
    }
  }
  assert.equal(a, cabina.count)
  let persone = Infinity, colonne = Infinity
  for (let f = 0; f < (valle ? 18 : 13) * 60; f++) {
    const tempo = f / 60
    const fila = [3, 1, 2, 0].map((k, j) => allaPorta(POSTI_CABINA[k], j, valle, tempo, .9))
    for (const [j, p] of fila.entries()) {
      for (let k = 0; k < j; k++) persone = Math.min(persone, Math.hypot(p.x - fila[k].x, p.z - fila[k].z))
      for (const z of [3, 10.4]) colonne = Math.min(colonne, Math.hypot(Math.abs(p.x) - 4.55, p.z - z))
    }
  }
  assert.ok(persone > .68 && colonne > .62)
  console.log('Cabina a', valle ? 'valle' : 'monte', a, 'vertici sulle panche, distanze minime in m', { persone, colonne })
}

// La decelerazione dell'ovovia dà ancora 4,9 gradi di beccheggio all'arrivo.
// Il movimento del figurante deve coincidere con il punto sul veicolo, anche
// se la linea è obliqua rispetto agli assi del mondo.
const y = new Vector3(0, 1, 0), pendola = new Pendola()
for (const yaw of [0, -.77, 2.3]) {
  const giro = new Quaternion().setFromAxisAngle(y, yaw)
  const vero = new Quaternion().setFromEuler(new Euler(-.08556, yaw, .012, 'YXZ'))
  const perno = new Vector3(8, 3.85, 23), scala = new Vector3(1, 1, 1)
  const ruota = new Matrix4().compose(perno, vero, scala)
  pendola.leggi(ruota, yaw, 22)
  const locale = new Vector3(.42, -3.54, -.6)
  const pos = locale.clone().applyQuaternion(giro).add(perno), iniziale = pos.clone()
  pendola.applica(23, pos, giro, 1)
  vicino(pos.distanceTo(iniziale), 0)
  pendola.applica(22, pos, giro, 1)
  vicino(pos.distanceTo(locale.applyMatrix4(ruota)), 0)
  vicino(giro.angleTo(vero), 0)
}
for (const [q, da, a] of [[imp, -.2, L - 1.2], [linea('Blosegg', 2, 3.4, L - 3.4), 3.4, L - 3.4], [linea('Enzian', 8, -2.6, L + 2.6), .5, L - .5]]) {
  vicino(caricoSedile(q, da), 0)
  vicino(caricoSedile(q, a), 0)
  vicino(caricoSedile(q, da + .54), 1)
  vicino(caricoSedile(q, a - .54), 1)
}
console.log('Pendolo, carico e orientamento delle sedute verificati')

// Sulle due ante e durante il passaggio sulla spalla ci deve essere esattamente
// un paio per ciascuna delle quattro persone, incluse le transizioni fra maglie.
const rack = fig.portasci, prova = new Matrix4(), identita = new Matrix4(), prima = []
const mondo = new Vector3(), spalla = new Vector3()
for (const valle of [true, false]) {
  const s = valle ? -.2 : L - 1.2, tempo = K.quando(s - K.da)
  let salto = 0
  for (let frame = 0; frame <= 360; frame++) {
    const u = frame / 60 + 1e-6, t = tempo + (valle ? -u : u)
    const m = new Matrix4().makeRotationX(valle ? 0 : -.08556 * Math.exp(-.42 * u) * Math.cos(1.9 * u)).setPosition(2.5, quotaCabina, s + (valle ? -u : u) * .9)
    rack.inizia()
    fig.oscillazione(0, m, 0, t)
    fig.muovi(0, valle ? 0 : L, t, 0)
    rack.fine()
    for (const [k, coppia] of rack.coppie.entries()) {
      const o = fig.piedi[k], sulCorpo = o.geometry === o.userData.con
      assert.equal(coppia.o.count + Number(sulCorpo), 1)
      if (!frame) {
        coppia.o.getMatrixAt(0, prima[k] = new Matrix4())
        assert.equal(coppia.o.geometry.index.count + o.geometry.index.count, o.userData.con.index.count)
      }
      o.updateMatrixWorld()
      if (sulCorpo) o.getVertexPosition(coppia.da, mondo).applyMatrix4(o.matrixWorld)
      else {
        coppia.o.getMatrixAt(0, prova)
        mondo.fromBufferAttribute(coppia.o.geometry.attributes.position, 0).applyMatrix4(prova)
      }
      if (frame) salto = Math.max(salto, coppia.precedente.distanceTo(mondo))
      coppia.precedente = mondo.clone()
      if (frame === 360) {
        rack.scambio(k, o, m, 1)
        coppia.o.getMatrixAt(0, prova)
        for (let j = 0; j < coppia.o.geometry.attributes.position.count; j++) {
          spalla.fromBufferAttribute(coppia.o.geometry.attributes.position, j).applyMatrix4(prova)
          o.getVertexPosition(coppia.da + j, mondo).applyMatrix4(o.matrixWorld)
          vicino(spalla.distanceTo(mondo), 0)
        }
      }
    }
    if (!frame) {
      rack.inizia()
      rack.pieni(m, 1)
      for (const [k, { o }] of rack.coppie.entries()) {
        o.getMatrixAt(0, prova)
        assert.ok(prova.equals(prima[k]))
      }
    }
  }
  assert.ok(salto < .16, 'Spostamento brusco di uno sci ' + salto)
  console.log('Quattro paia a', valle ? 'valle' : 'monte', 'massimo spostamento della coda a 60 Hz in metri', salto)
}
rack.inizia()
rack.pieni(identita, 1)
rack.pieni(identita, 0)
for (const { o, anta } of rack.coppie) {
  o.getMatrixAt(0, prova)
  o.getMatrixAt(1, righe)
  vicino(prova.elements[12] - righe.elements[12], .075)
  vicino(prova.elements[14] - righe.elements[14], anta ? .66 : -.66)
}

// Il centro del guanto si ricava dai poli della mano chiusa. Misuriamo
// la distanza dai triangoli degli sci e degli attacchi, non dal loro asse.
const triangolo = new Triangle(), vicinoAlPalmo = new Vector3(), polo = new Vector3()
const palmo = new Vector3(), spallaDestra = new Vector3(), nelPaio = new Matrix4()
function contatto(o, c, matrice) {
  const { inizio, fine } = c.presa
  assert.ok(c.presa.attiva, 'Correzione assente durante la presa')
  assert.notEqual(o.geometry.attributes.position, o.userData.con.attributes.position)
  o.getVertexPosition(fine - 27, palmo)
  o.getVertexPosition(fine, polo)
  vicino(palmo.distanceTo(polo), .124, .006)
  palmo.lerp(polo, .5)
  // il primo anello della manica sta nascosto nel busto: la spalla è il secondo
  o.getVertexPosition(inizio + 1, spallaDestra).lerp(o.getVertexPosition(inizio + 7, polo), .5)
  assert.ok(spallaDestra.distanceTo(palmo) < .63, 'Braccio troppo lungo')
  palmo.applyMatrix4(o.matrix).applyMatrix4(nelPaio.copy(matrice).invert())
  const { index, attributes } = c.o.geometry
  let d = Infinity
  for (let j = 0; j < index.count; j += 3) {
    triangolo.setFromAttributeAndIndices(attributes.position, index.getX(j), index.getX(j + 1), index.getX(j + 2))
    triangolo.closestPointToPoint(palmo, vicinoAlPalmo)
    d = Math.min(d, palmo.distanceTo(vicinoAlPalmo))
  }
  return d
}

// Tutti i vertici del paio, anche dopo lo scambio. Nella verifica precedente
// una coda continua poteva comunque nascondere una punta dentro la colonna.
for (const valle of [true, false]) {
  const lato = valle ? -1 : 1, s = valle ? -.2 : L - 1.2, tempo = K.quando(s - K.da)
  let guanto = 0, prese = 0
  let colonna = Infinity, suolo = Infinity, vicinoPassante = Infinity, pettine = 0, vetro = Infinity
  const inv = new Matrix4(), locale = new Vector3(), base = new Vector3()
  // I due vani che si liberano assieme sono molto vicini. Controlliamo gli
  // ingombri a 180 Hz, inclusi gli attacchi, e tutti i singoli vertici a 30 Hz.
  const paia = rack.coppie.map(() => new OBB())
  for (let frame = 0; frame < (valle ? 18 : 13) * 180; frame++) {
    const u = frame / 180 + .000001, t = tempo + lato * u
    const beccheggio = valle ? 0 : -.08556 * Math.exp(-.42 * u) * Math.cos(1.9 * u)
    const m = new Matrix4().makeRotationX(beccheggio).setPosition(2.5, quotaCabina, s + lato * .9 * u)
    inv.copy(m).invert()
    rack.inizia()
    fig.oscillazione(0, m, 0, t)
    fig.muovi(0, valle ? 0 : L, t, 0)
    rack.fine()
    for (const [k, c] of rack.coppie.entries()) {
      // Dopo il passaggio della cabina successiva il medesimo gruppo
      // viene rappresentato dalle quattro persone più lontane.
      const o = fig.piedi[k + (u >= K.ogni ? 4 : 0)], sullaSpalla = o.geometry === o.userData.con
      assert.ok(o.visible)
      if (sullaSpalla) rack.scambio(k, o, m, 1)
      c.o.getMatrixAt(c.o.count - 1, prova)
      if (frame % 2 === 0 && !sullaSpalla) {
        const { presa, trasporto } = allaPorta(POSTI_CABINA[k], [3, 1, 2, 0][k], valle, u, .9)
        if (presa === 1 && trasporto > 0) {
          guanto = Math.max(guanto, contatto(o, c, prova))
          prese++
        }
      }
      paia[k].fromBox3(c.o.geometry.boundingBox).applyMatrix4(prova)
      for (let j = 0; j < k; j++) assert.ok(!paia[k].intersectsOBB(paia[j]), 'Paia ' + j + ' e ' + k + ' a ' + u + ' s')
      if (frame % 6) continue
      const p = c.o.geometry.attributes.position
      for (let j = 0; j < p.count; j++) {
        mondo.fromBufferAttribute(p, j).applyMatrix4(prova)
        suolo = Math.min(suolo, mondo.y)
        const z = valle ? -mondo.z : mondo.z - L
        for (const palo of [-5.5, 3, 10.4]) {
          const d = (mondo.x - 4.55) ** 2 + (z - palo) ** 2
          colonna = Math.min(colonna, d)
        }
        for (const altro of fig.piedi) if (altro.visible && altro !== o) {
          const a = altro.position
          if (mondo.y < a.y + .28 || mondo.y > a.y + 1.79) continue
          const d = (a.x - mondo.x) ** 2 + (a.z - mondo.z) ** 2
          vicinoPassante = Math.min(vicinoPassante, d)
        }
        if (!sullaSpalla) {
          locale.copy(mondo).applyMatrix4(inv)
          vetro = Math.min(vetro, locale.x)
          if (locale.y < -3.055) {
            base.fromBufferAttribute(p, j).applyMatrix4(c.su)
            pettine = Math.max(pettine, Math.abs(locale.z - base.z - (c.anta ? .66 : -.66)))
          }
        }
      }
    }
  }
  assert.ok(guanto < .030 && prese > 300, 'Il palmo perde il paio')
  for (const o of fig.piedi.slice(0, 4)) {
    const { con, senza } = o.userData
    for (const nome of ['position', 'normal']) assert.deepEqual(senza.attributes[nome].array, con.attributes[nome].array)
  }
  colonna = Math.sqrt(colonna)
  vicinoPassante = Math.sqrt(vicinoPassante)
  console.log('Traiettoria a', valle ? 'valle' : 'monte', { colonna, vicinoPassante, pettine, suolo, vetro, guanto, prese })
  assert.ok(colonna > .27, 'sci sulla colonna')
  assert.ok(vicinoPassante > .155, 'sci sul passante')
  assert.ok(pettine < .001, 'la coda attraversa i denti del portasci')
  assert.ok(suolo > .2 && vetro > .90, 'sci nel pavimento o nella cabina')
}
