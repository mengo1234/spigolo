// node prove/guida-rifugi.mjs
// Due tratti registrati durante fiato strade. Usiamo la geometria di Racines,
// isolando le due piste e il verso di discesa per non avviare il motore 3D.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Rete, Guida } from '../src/guida.js'

const carta = JSON.parse(await readFile(new URL('../public/racines/mappa.json', import.meta.url), 'utf8'))
function tratto(nome, x, n) {
  const q = carta.piste.find(p => p.n === nome && p.p.some(a => a[0] === x))
  const i = q.p.findIndex(a => a[0] === x)
  return { p: q.p.slice(i, i + n), w: q.w, l: q.l?.slice(i, i + n) }
}

// Come in Vita.meta, la rete si calcola sul punto di accesso, poi il
// capolinea si sposta al banco. Il GPS deve ancora seguire quel raccordo.
const saxner = tratto('Saxner II', -1263.4, 9)
const rete = new Rete({ piste: [saxner], impianti: [], quota: (_, z) => z })
const G = new Guida({ rete, piste: [] })
const casa = { x: -1229.3, z: 639, nome: 'Saxnerhütte', figura: 'casa' }
const valle = { x: -1196.5, z: 602.6, nome: 'Midls Kostn', figura: 'casa' }
G.cerca('rifugio', [casa, valle])
Object.assign(casa, { x: -1156.52, z: 639.64 })
Object.assign(valle, { x: -174, z: -956.7 })
assert.equal(rete.strada(G.campo, -1210, 635).meta, valle, 'il nodo più vicino è già oltre il bivio')
let distanza = Infinity
for (let x = -1226; x <= -1161; x += 2) {
  const d = { x, z: 637, rotta: Math.PI / 2 }
  G.guarda(d)
  assert.equal(G.strada.meta, casa)
  assert.ok(G.strada.lunga < distanza)
  assert.ok(Math.abs(G.mira(x, d.z, d.rotta) - d.rotta) < .6)
  distanza = G.strada.lunga
}
G.guarda({ x: -1202, z: 613 })
assert.equal(G.strada.meta, valle, 'se si scende veramente a valle la guida si aggiorna')
G.guarda({ x: -1226, z: 637 })
G.cerca('altra meta', [valle])
assert.equal(G.strada, null, 'una nuova destinazione annulla il raccordo')

// Alla stazione di Wasserfalleralm si passava sui sostegni delle
// indicazioni. Le posizioni sono misurate con mondo.urto nella scena.
const stazione = carta.impianti.find(i => i.nome === 'Wasserfalleralm')
const pista = tratto('Waldabfahrt', -300.9, 6)
const varco = new Rete({ piste: [pista], impianti: [stazione], quota: () => 0, uscita: i => i.monte })
const banco = { x: -265.4, z: -949, figura: 'casa' }
const campo = varco.campo([banco])
Object.assign(banco, { x: -174, z: -956.7 })
const pali = [[-272.244, -958.025], [-270.699, -957.182], [-269.154, -956.339], [-253.003, -953.564]]
// Rotta e velocità al fotogramma precedente la curva. Applichiamo la
// sola correzione degli sci piatti di DiscesaLibera, a velocità costante.
function passaggio() {
  const guida = new Guida({ rete: varco, piste: [] })
  guida.campo = campo; guida.chiave = 'rifugio'
  const d = { x: -292, z: -955, rotta: 1.01 }
  let minimo = Infinity
  for (let k = 0; k < 60 * 5; k++) {
    if (k % 12 === 0) guida.guarda(d)
    assert.deepEqual(guida.strada.punti.at(-1), [banco.x, banco.z])
    const verso = guida.mira(d.x, d.z, d.rotta)
    if (verso != null) d.rotta += (verso - d.rotta) * 3 / 60
    d.x += 11 * Math.sin(d.rotta) / 60; d.z -= 11 * Math.cos(d.rotta) / 60
    for (const [u, v] of pali) minimo = Math.min(minimo, Math.hypot(d.x - u, d.z - v))
  }
  return minimo
}
const X = [...varco.X], Z = [...varco.Z]
const nuova = passaggio()
banco.figura = 'impianto'
const altra = passaggio()
assert.ok(nuova > 3 && altra < 1, 'il raccordo deve lasciare margine ai pali')
assert.deepEqual(varco.X, X)
assert.deepEqual(varco.Z, Z)
console.log('Saxnerhütte raggiungibile oltre il bivio. Davanti alla stazione distanza minima dai pali', nuova.toFixed(2), 'm, senza deviazione', altra.toFixed(2), 'm')
