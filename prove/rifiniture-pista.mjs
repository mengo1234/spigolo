// node prove/rifiniture-pista.mjs — le rifiniture cucite degli sciatori di pista e lo ski-stopper dello sci perso.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { GRUPPI, CORSIA, scegliRifiniture } from '../src/rifiniture-pista.js'
import { caricaRifiniture } from '../src/tute-dettagli.js'

globalThis.fetch = async (u) => { const b = await readFile(u); return { ok: true, arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) } }
const capi = await caricaRifiniture(fileURLToPath(new URL('../public/gente/', import.meta.url)))
assert.deepEqual(Object.keys(capi).sort(), [...GRUPPI].sort(), 'il file e il catalogo hanno gli stessi gruppi')
for (const [n, c] of Object.entries(capi)) {
  assert.equal(c.i.length, c.m, n); for (const j of c.i) assert(j < c.n, `${n}: indice fuori`)
}
// una persona non porta mai più di quello che pagano i livelli da vicino
const firme = new Set(); let massimo = 0
for (let i = 0; i < 400; i++) for (const piuma of [false, true]) for (const zaino of [false, true]) for (const tavola of [false, true]) for (const bimbo of [false, true]) {
  const come = { piuma, zaino, bimbo, tavola }, r = scegliRifiniture(i, come), tutti = [...r.busto, ...r.gambe]
  assert(tutti.every((g) => capi[g]), tutti.join()); assert.equal(new Set(tutti).size, tutti.length); assert.deepEqual(r, scegliRifiniture(i, come), 'sempre le stesse')
  if (zaino) assert(!r.busto.some((g) => /petto|tasconi|cordini|tessera|filetto/.test(g)), 'sotto gli spallacci niente')
  if (bimbo) assert(!r.gambe.includes('calzoni-tagliata'))
  massimo = Math.max(massimo, tutti.reduce((s, g) => s + capi[g].m / 3, 0)); firme.add(tutti.join())
}
assert(massimo <= 10500, `${massimo} triangoli addosso a una persona`); assert(firme.size > 80, 'le persone sono diverse')
assert.equal(new Set(Object.values(CORSIA)).size, Object.keys(CORSIA).length)

// lo sci perso: stessi pezzi e stesso indice, bracci sotto la soletta, talloniera più alta
const ctx = new Proxy({}, { get: (o, k) => o[k] ?? (() => {}) })
globalThis.document = { createElement: () => ({ getContext: () => ctx }), fonts: { load: () => new Promise(() => {}) } }
const { DISEGNI, geometriaPersa, geometriaPista } = await import('../src/attrezzi-gente.js')
for (const id of DISEGNI.sci) {
  const a = geometriaPista(id, 'calzato'), b = geometriaPersa(id, 'calzato'), giu = (g) => { let y = 1; const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (Math.abs(p.getZ(i)) < .35) y = Math.min(y, p.getY(i)); return y }
  assert.equal(b.index, a.index, id); assert.equal(b.attributes.uv, a.attributes.uv); assert.equal(b.attributes.position.count, a.attributes.position.count)
  assert(b.attributes.position.array.every(Number.isFinite) && b.attributes.normal.array.every(Number.isFinite))
  console.log(id, 'punto più basso, calzato e perso (mm)', (giu(a) * 1000).toFixed(1), (giu(b) * 1000).toFixed(1))
  assert(giu(a) > -.002, `${id}: calzato non tocca sotto la soletta`); assert(giu(b) < -.03, `${id}: lo ski-stopper scende nella neve`)
}
console.log('gruppi', GRUPPI.length, 'combinazioni', firme.size, 'al massimo', massimo, 'triangoli')
