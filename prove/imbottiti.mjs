// node prove/imbottiti.mjs — geometria, proiezione sulla panca e carico selettivo.
import { metti } from '../src/qualita.js'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { Group, Matrix4, Triangle, Vector3 } from 'three'

const gancio = registerHooks({ load(url, contesto, poi) {
  const file = poi(url, contesto)
  if (url.endsWith('/folla.js')) return { ...file, source: file.source.toString().replace('banca ??= atlante().then', 'banca ??= Promise.resolve().then') }
  if (url.endsWith('/tavola-scena.js')) return { ...file, source: 'export const inTavolaAPiedi = null, siedi = null' }
  if (url.endsWith('/sciatore.js')) return { ...file, source: 'export const BRACCIA = null, posaIdeale = null' }
  return file
} })
const { Figuranti } = await import('../src/figuranti.js')
const { folla, officina, modellaSupplemento } = await import('../src/folla.js')
const { POSTI_CABINA } = await import('../src/veicoli.js')
const { passeggero, passeggeroVicino } = await import('../src/imbarco-npc.js')
gancio.deregister()
const F = await folla()
const L = 150, fune = 3.62, quotaCabina = 3.85
function linea(nome, posti, da, a, cabina = false) {
  const passo = cabina ? .9 : posti === 2 ? 2.3 : 1.2
  return {
    // Il veicolo -1 è riservato al giocatore in chi-sale.js. Qui occorre una fila piena.
    sempre: true, nome, posti, tipo: cabina ? 'cabinovia' : 'seggiovia', L,
    punto: s => [0, s], giro: () => 0, suolo: () => 0, quota: () => cabina ? quotaCabina : fune,
    valle0: [0, 0], monte0: [0, L], nastro: { y: 0, zN: 7.4 },
    corsa: { T: 360, n: 40, ogni: 9, da, a, quando: d => d / passo, passo: () => passo },
  }
}
const { PARTE } = officina
const vestiti = [PARTE.busto, PARTE.collo, PARTE.braccio, PARTE.guanto]
const P = new Vector3(), U = new Vector3(), V = new Vector3()
const verticePanca = (v, g, i) => v.fromBufferAttribute(g.attributes.position, i).add(U.fromBufferAttribute(g.morphAttributes.position[6], i))

function valida(g) {
  const pos = g.attributes.position
  for (const a of Object.values(g.attributes)) assert(a.array.every(Number.isFinite))
  assert(g.index.array.every(i => i < pos.count))
  assert.equal(g.index.count % 3, 0)
}
// Il cambio di colore duplica i vertici fra coscia e ginocchio.
// Verifichiamo le due copie che i triangoli usano davvero. Se coincidono
// posizione e tutti i delta, la cucitura regge anche fra due pose.
function verificaGinocchia(base, fine) {
  const gambe = g => g.index.array.filter(i => g.userData.zone[i] >> 6 === PARTE.gamba)
  const da = gambe(base), a = gambe(fine), zone = base.userData.zone
  assert.equal(da.length, a.length)
  const bordo = new Map(), cuciti = new Set()
  const pose = [fine.attributes.position, ...fine.morphAttributes.position]
  for (let k = 0; k < da.length; k++) {
    const i = da[k], banda = (zone[i] & 63) >> 1
    if (banda > 1) continue
    const chiave = P.fromBufferAttribute(base.attributes.position, i).toArray().join(',')
    const altro = bordo.get(chiave)
    if (!altro) bordo.set(chiave, { banda, j: a[k] })
    else if (altro.banda !== banda) {
      cuciti.add(chiave)
      for (const [t, pos] of pose.entries()) {
        const d = P.fromBufferAttribute(pos, altro.j).distanceTo(U.fromBufferAttribute(pos, a[k]))
        assert(d < 1e-6, 'ginocchio aperto di ' + d * 1000 + ' mm nella posa ' + t)
      }
    }
  }
  assert(cuciti.size >= 12, 'occorrono entrambi gli anelli del ginocchio')
}

let memoria = 0
for (const posto of POSTI_CABINA) {
  const [base, fine] = await Promise.all([passeggero(posto), passeggeroVicino(posto.giacca)])
  assert.equal(await passeggeroVicino(posto.giacca), fine)
  valida(base)
  valida(fine)
  verificaGinocchia(base, fine)
  const prima = base.userData.zone.length, z = fine.userData.zone
  assert.deepEqual(z.slice(0, prima), base.userData.zone)
  const superfici = []
  for (let k = 0; k < base.index.count; k += 3) {
    const i = base.index.getX(k)
    if (!vestiti.includes(z[i] >> 6)) continue
    const t = new Triangle()
    verticePanca(t.a, base, i)
    verticePanca(t.b, base, base.index.getX(k + 1))
    verticePanca(t.c, base, base.index.getX(k + 2))
    if (t.getArea() > 1e-10) superfici.push(t)
  }
  assert(fine.index.array.every(i => i >= prima || !vestiti.includes(z[i] >> 6)), 'abito doppio')
  for (const k of ['position', 'normal']) {
    assert.equal(fine.morphAttributes[k].length, 7)
    const tutti = g => [g.attributes[k], ...g.morphAttributes[k]]
    const B = tutti(base)
    tutti(fine).forEach((a, i) => {
      assert(a.array.every(Number.isFinite))
      assert.deepEqual(a.array.subarray(0, prima * 3), B[i].array, k + ' di riferimento')
    })
  }
  let scarto = 0
  for (let i = prima; i < z.length; i++) {
    if (!vestiti.includes(z[i] >> 6) && z[i] >> 6 !== PARTE.imbottito) continue
    verticePanca(P, fine, i)
    let d = Infinity
    for (const t of superfici) {
      d = Math.min(d, P.distanceToSquared(t.closestPointToPoint(P, V)))
      if (d < 1e-15) break
    }
    scarto = Math.max(scarto, Math.sqrt(d))
    assert(Math.abs(V.fromBufferAttribute(fine.attributes.normal, i).length() - 1) < .001)
  }
  assert(scarto < .000001)
  const costo = fine.index.array.filter(i => vestiti.includes(z[i] >> 6) || z[i] >> 6 === PARTE.imbottito).length / 3
  assert(costo < 6500)
  assert(fine.index.count / 3 < 13500)
  const dati = [...Object.values(fine.attributes), fine.index, ...Object.values(fine.morphAttributes).flat()]
  memoria += dati.reduce((s, v) => s + v.array.byteLength, 0)
  console.log(posto.giacca, 'triangoli', base.index.count / 3, '→', fine.index.count / 3, 'di cui abito', costo, 'scarto panca µm', (scarto * 1e6).toFixed(3))
}
console.log('Quattro modelli con le pose', Math.round(memoria / 1024), 'KiB')

for (const [nome, n, da, a] of [['Blosegg', 2, 3.4, L - 3.4], ['Malga Calice', 4, .6, L + 2.6], ['Saxner', 6, -2.2, L + 2.2], ['Enzian', 8, -2.6, L + 2.6]]) {
  const imp = linea(nome, n, da, a), K = imp.corsa
  const fig = new Figuranti(imp, new Group(), F)
  const [fila] = fig.gente
  const tempo = K.quando(Math.max(.5, da) - da) - K.ogni - .8
  const t = new Matrix4()
  metti('leggera')
  fig.muovi(2.5, 0, tempo, 0)
  assert(!fig.filaVicina.pronta)
  metti('ultra')
  fig.muovi(-45, 0, tempo, 0)
  assert(!fig.filaVicina.pronta)
  fig.muovi(2.5, 0, tempo, 0)
  const quanti = fila.count
  const tutte = Array.from({ length: quanti }, (_, k) => {
    fila.getMatrixAt(k, t)
    return t.toArray()
  })
  await fig.filaVicina.pronta
  fig.muovi(2.5, 0, tempo, 0)
  const q = fig.filaVicina.o
  assert(q.visible && q.count === 1 && fila.count + q.count === quanti)
  const viste = []
  for (const o of [q, fila]) for (let i = 0; i < o.count; i++) {
    o.getMatrixAt(i, t)
    viste.push(t.toArray())
  }
  assert.deepEqual(viste.sort(), tutte.sort())
  assert.equal(q.material, fila.material)
  assert.equal(q.customDepthMaterial, fila.customDepthMaterial)
  assert.deepEqual(Object.keys(q.geometry.attributes).sort(), Object.keys(fila.geometry.attributes).sort())
  valida(q.geometry)
  const { chi, seduta, position } = q.geometry.attributes
  assert.equal(chi.count, position.count)
  assert.equal(seduta.count, position.count)
  assert.equal(chi.getW(0), Math.fround(imp.nastro.zN))
  const max = fig.posti.length * 8000
  assert(q.geometry.index.count / 3 < max)
  const bytes = [...Object.values(q.geometry.attributes), q.geometry.index].reduce((s, a) => s + a.array.byteLength, 0)
  console.log(nome, fig.posti.length, 'persone, fila vicina', q.geometry.index.count / 3, 'triangoli, totale', quanti, 'file,', Math.round(bytes / 1024), 'KiB')
  fig.muovi(-45, 0, tempo, 0)
  assert(!q.visible && fila.count === quanti)
  metti('media')
  fig.muovi(2.5, 0, tempo, 0)
  assert(!q.visible && fila.count === quanti)
  metti('alta')
  fig.muovi(2.5, Math.max(.5, da) - .8, tempo, 0)
  assert(q.visible && fila.count === quanti - 1)
  const uscita = Math.min(a, L - .5), scende = K.quando(uscita - da) - K.ogni
  fig.muovi(2.5, uscita + .75, scende + .5, 0)
  assert(q.visible && q.geometry.attributes.mossa.getY(0) === -99)
  fig.muovi(2.5, uscita, scende + 1e-6, 0)
  assert(!q.visible, 'Nessun cambio di sagoma al trasferimento')
  fig.nascondi()
  assert(!q.visible && !fila.visible)
}

// Nel browser, quando manca il worker, niente ricostruzione sincrona
// dell'abito opzionale. La fila base è già completa e resta visibile.
globalThis.window = {}
try {
  assert.equal(await modellaSupplemento('imbarco', 1, 'vicino'), null)
  const imp = linea('Blosegg', 2, 3.4, L - 3.4)
  imp.nastro.zN += .6
  const fig = new Figuranti(imp, new Group(), F)
  metti('ultra')
  fig.muovi(2.5, 0, -imp.corsa.ogni - .8, 0)
  assert(fig.filaVicina.pronta)
  await fig.filaVicina.pronta
  fig.muovi(2.5, 0, -imp.corsa.ogni - .8, 0)
  assert(!fig.filaVicina.o && fig.gente[0].visible && fig.gente[0].count > 0)
} finally {
  delete globalThis.window
}
