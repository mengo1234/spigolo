// node prove/cabina-giocatore.mjs
// Il convoglio vero con matrici in memoria, senza scena e senza browser.
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { Matrix4, Vector3 } from 'three'
const gancio = registerHooks({ load(url, contesto, poi) {
  const file = poi(url, contesto)
  if (url.endsWith('/impianti.js')) return { ...file, source: file.source.toString() + '\nexport { corsa }' }
  if (url.endsWith('/tavola-scena.js')) return { ...file, source: 'export const inTavolaAPiedi = null, siedi = null' }
  if (url.endsWith('/sciatore.js')) return { ...file, source: 'export const BRACCIA = null, posaIdeale = null' }
  return file
} })
const { Impianti, corsa } = await import('../src/impianti.js')
gancio.deregister()

function istanza() {
  const a = { setX() {} }
  return {
    matrici: [], userData: {}, instanceMatrix: { count: 24 },
    geometry: { attributes: { apre: a, cella: a, stato: a } },
    setMatrixAt(i, m) { (this.matrici[i] ??= new Matrix4()).copy(m) },
  }
}
function costruisci(L) {
  const imp = {
    L, nome: 'Racines-Giovo', posti: 8, tipo: 'cabinovia', piloni: [], stazioni: [],
    proietta: (x, z) => [z, x], giro: () => 0, punto: s => [0, s], quota: () => 3.85,
    piedi: istanza(), vicini: [], teste: [istanza(), istanza()], lontani: istanza(),
    ante: Array.from({ length: 4 }, istanza), numeri: istanza(), morse: istanza(),
    veicoli: [istanza(), istanza(), istanza()], cupole: [], gente: [istanza()],
    vetroMio: istanza(), leggeri: [istanza(), null],
  }
  imp.corsa = corsa(imp)
  return imp
}
const scena = Object.assign(Object.create(Impianti.prototype), { muoviFune() {}, davanti: () => true })
const dist = (a, b) => a.distanceTo(b)
const posizioni = imp => imp.veicoli[0].matrici.slice(0, imp.veicoli[0].count).map(m => new Vector3().setFromMatrixPosition(m))
const L = 150
let perse = 0
for (const s of [0, .4, 1, 2, 4, 7, 45, 80, 120, L - 4, L - 2, L - 1.2, L - .5, L]) {
  const imp = costruisci(L), K = imp.corsa
  const tempo = K.quando(s - K.da) - K.ogni
  scena.muoviLinea(imp, 2.5, 1.4, s, tempo)
  const tutte = posizioni(imp)
  imp.mia = { aggancia: true, s, su: 0, dondola: 0, rolla: 0 }
  scena.muoviLinea(imp, 2.5, 1.4, s, tempo)
  const seduto = posizioni(imp), mia = new Vector3(2.5, 3.85, s)
  const mancano = tutte.filter(p => !seduto.some(q => dist(p, q) < 1e-5))
  console.log('s', s, 'senza e con giocatore', tutte.length, seduto.length, 'assenti', mancano.map(p => p.toArray().map(x => +x.toFixed(2))))
  perse += mancano.length
  assert.equal(seduto.filter(q => dist(q, mia) < .1).length, 1, 'cabina del giocatore duplicata')
  assert.equal(imp.vetroMio.count, 1)
  assert.equal(imp.veicoli[2].count, seduto.length - 1)
}
assert.equal(perse, 0)

// In movimento la cabina del giocatore è aggiunta sempre per ultima.
// Confronta le altre istanze col convoglio alla stessa fase effettiva.
for (const fps of [20, 30, 60]) {
  const linea = costruisci(L), libera = costruisci(L), K = linea.corsa
  const t0 = K.quando(-K.da), t1 = K.quando(L - K.da)
  let minimo = Infinity
  for (let frame = 0; frame <= Math.ceil((t1 - t0) * fps); frame++) {
    const t = Math.min(t1, t0 + frame / fps), s = K.da + K.dove(t)[0]
    linea.mia = { aggancia: !frame, s, su: 0, dondola: 0, rolla: 0 }
    scena.muoviLinea(linea, 2.5, 1.4, s, t)
    scena.muoviLinea(libera, 2.5, 1.4, s, linea.tempo)
    const a = posizioni(linea), b = posizioni(libera)
    assert.equal(a.length, b.length, 'numero di cabine a ' + s)
    const persona = a.pop()
    assert.ok(Math.abs(persona.z - s) < 1e-5)
    for (const q of a) {
      minimo = Math.min(minimo, persona.distanceTo(q))
      assert.ok(b.some(p => dist(p, q) < 1e-4))
    }
    assert.equal(linea.vetroMio.count, 1)
  }
  assert.ok(minimo > 4)
  console.log('Salita fino al capolinea', fps, 'Hz, minima distanza dal giocatore', minimo)
}
