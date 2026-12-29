// node prove/rotti.mjs — telefoni, maschere, occhiali e caschi che cadono forte: si guastano, restano interi per il resto, e i pezzi non si entrano dentro.
import assert from 'node:assert/strict'
import { Euler, Matrix4, Scene } from 'three'
const tela = new Proxy({ measureText: () => ({ width: 100 }), createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }), getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) }, { get: (o, k) => o[k] ?? (() => {}) })
globalThis.document = { createElement: () => ({ getContext: () => tela, width: 1, height: 1 }) }
const { Cose } = await import('../src/persone-cose.js'), { Sfuse, MISURE } = await import('../src/sfuse.js'), { dentro, scatolaDi } = await import('./dentro.js')
Object.assign(MISURE, { svegli: 64, tutti: 170 }); let seme = 1; Math.random = () => (seme = (seme * 48271) % 2147483647) / 2147483647
const scena = new Scene(), G = new Scene(), M = { scena, altezza: () => -1, urti: { neve: () => 1, giu: new Set(), suona() {} } }, gruppo = { G, inv: new Matrix4(), pronto: true, posate: [], piani: [], pedana: { w: 12, d: 12 } }, cose = new Cose(scena, 96), F = new Sfuse({ mondo: M, cose, schizzi: { butta() {} }, gruppi: () => [gruppo] })
const maglia = (q) => { const m = new Matrix4(), { o } = q.h.v.maglie[0], T = []; for (const { o, banda } of q.h.v.maglie) { if (banda !== undefined && banda !== q.h.banda) continue; o.getMatrixAt(q.h.i, m); const P = o.geometry.attributes.position, I = o.geometry.index, e = m.elements; for (let i = 0, n = I ? I.count : P.count; i < n; i++) { const j = I ? I.getX(i) : i, x = P.getX(j), y = P.getY(j), z = P.getZ(j); T.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]) } } const W = Float64Array.from(T); return { W, b: scatolaDi(W) } }
for (const [tipo, attesi] of [['telefono', 0], ['mascherina', 1], ['sole0', 1], ['sole2', 2], ['casco0', 1], ['casco4', 1], ['casco7', 1]]) {
  let rotti = 0, peggio = 0, sotto = 0; const uscite = new Set()
  for (const alto of [0.3, 3, 3, 3, 3, 3]) {
    F.azzera(); F.lancia(tipo, new Matrix4().makeRotationFromEuler(new Euler(Math.random() - 0.5, Math.random() * 6, 0)).setPosition(0, alto, 0), [0.3, 0, 0]); for (let k = 0; k < 700 && (k < 30 || F.svegli.size); k++) F.passo(1 / 60, null)
    const L = F.tutte, primo = L.find((q) => q.tipo.endsWith(tipo) && !q.tipo.startsWith('lente')); assert(primo, tipo + ' non deve sparire'); if (alto < 1) { assert.equal(primo.tipo, tipo, tipo + ' da 30 cm resta intero'); continue }
    assert.equal(primo.tipo, 'rotto/' + tipo); rotti++; const lenti = L.filter((q) => q.tipo.startsWith('lente/')); uscite.add(lenti.length); assert(lenti.length >= attesi && lenti.length <= (attesi ? 2 : 0), `${tipo}: ${lenti.length} lenti`)
    const W = L.map(maglia); for (let i = 0; i < W.length; i++) { sotto = Math.min(sotto, W[i].b[1]); for (let j = i + 1; j < W.length; j++) peggio = Math.max(peggio, dentro(W[i].W, W[j].W, W[i].b, W[j].b)) }
  }
  console.log(tipo.padEnd(11), 'rotti', rotti + '/5', 'lenti', [...uscite].join(' o '), 'uno nell\'altro', (peggio * 1000).toFixed(0) + ' mm', 'sotto le assi', (-sotto * 1000).toFixed(1) + ' mm'); assert(peggio <= 0.004 && sotto > -0.004)
}
const intere = ['casco0', 'sole2'].map((t) => cose.vasca(t).maglie.length); assert(intere.every((n) => n > 1)); assert.equal(F.conti.rotte, 35)
console.log('OK · si rompono dove devono, e niente sparisce'); process.exit(0)
