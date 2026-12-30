// Chi scia e non serve più lascia libera tutta la sua roba: node prove/corpi-buttati.mjs   (corpi veri di src/corpi-pista.js, senza schermo)
// Si cuciono e si buttano due giri delle stesse persone: le riserve condivise (attrezzi, zaini) nascono al primo, al secondo non deve restare niente di nuovo.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { registerHooks } from 'node:module'
import * as THREE from 'three'
registerHooks({ load(url, c, poi) { const m = poi(url, c); if (url.endsWith('/src/folla.js')) m.source = String(m.source) + '\nexport { CORPI, CORPO_PISTA }'; if (url.endsWith('/src/persone-corpo.js')) m.source = String(m.source).replace(/export (const|async function|function) caricaTrame/, 'export const caricaTrame = async () => {}; $1 trameVere'); return m } }) // niente disegni delle stoffe: servono solo le forme; le corporature sono interne a folla.js: si leggono solo qui
const finto = new Proxy({ measureText: () => ({ width: 64 }), createRadialGradient: () => finto, createLinearGradient: () => finto, getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) }, { get: (o, k) => o[k] ?? (() => {}), set: () => true })
globalThis.document ??= { fonts: { load: async () => [] }, createElement: () => ({ getContext: () => finto, width: 1, height: 1 }) }
process.on('uncaughtException', (e) => { if (/disegni\.js/.test(e.stack)) return; console.error(e); process.exit(1) }) // i disegni di muri e vetri partono da soli e vogliono una tela vera: qui non servono
const rete = globalThis.fetch; globalThis.fetch = async (f) => (/^https?:/.test(f) ? rete(f) : new Response(await readFile('public' + String(f).split('?')[0])))
const { CorpiPista, QUALITA_PISTA } = await import('../src/corpi-pista.js'), { CORPI, CORPO_PISTA } = await import('../src/folla.js')
const C = new CorpiPista({ livello: { ...QUALITA_PISTA.alta, fine: 0 } }), vive = new Set(), butta = THREE.BufferGeometry.prototype.dispose
THREE.BufferGeometry.prototype.dispose = function () { vive.delete(this); return butta.call(this) }
const giro = async () => {
  const viste = new Set(); let caschi = 0, berretti = 0, visiere = 0
  for (let i = 0; i < 24; i++) {
    const n = { i, liv: 1, tipo: 'tranquillo', stoffa: { ...CORPI[CORPO_PISTA[i % CORPO_PISTA.length]], ...(i > 21 && { berretto: 'pompon', casco: null }) }, g: new THREE.Group() }; await C.cuci(n); const o = C.pronti.get(n); assert(o, `la persona ${i} non si è cucita`)
    if (n.stoffa.berretto) berretti++; else caschi++; if (n.stoffa.casco === 'visiera') visiere++
    o.g.traverse((m) => { if (m.geometry) { viste.add(m.geometry); vive.add(m.geometry) } }); C.butta(o)
  }
  return { nate: viste.size, restano: [...vive].filter((g) => viste.has(g)).length, caschi, berretti, visiere }
}
const a = await giro(), b = await giro(); console.log('primo giro', JSON.stringify(a), '· secondo', JSON.stringify(b), '· in tutto', vive.size)
assert(b.caschi && b.berretti, 'servono sia caschi sia berretti'); assert.equal(b.restano, a.restano, 'le riserve condivise non crescono'); assert.equal(vive.size, a.restano, `dopo due giri restano ${vive.size} forme invece di ${a.restano}`); assert.equal(C.pronti.size, 0)
console.log('OK. Chi si butta non lascia forme: restano solo le riserve condivise.'); process.exit(0)
