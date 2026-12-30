// node prove/occhiali-misure.mjs      Quanto è grande ogni occhiale del negozio e dov'è il vuoto dentro la fascia: su queste misure strumenti/negozio.py fa i sostegni.
import { writeFileSync } from 'node:fs'
import { createServer } from 'vite'
globalThis.document ??= { createElement: () => ({ getContext: () => new Proxy({}, { get: (_, k) => k === 'measureText' ? () => ({ width: 10 }) : k === 'getImageData' || k === 'createImageData' ? (a, b, w = a, h = b) => ({ data: new Uint8ClampedArray(w * h * 4) }) : () => ({ addColorStop() {} }), set: () => true }), style: {} }), createElementNS: () => ({ style: {} }), fonts: { load: async () => [], add() {} }, addEventListener() {} }
const v = await createServer({ server: { middlewareMode: true, watch: null, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] }, appType: 'custom', logLevel: 'error' })
try {
  const THREE = await v.ssrLoadModule('three'), { occhiali } = await v.ssrLoadModule('/src/caschi.js'), { ARMADIO } = await v.ssrLoadModule('/src/progressi.js'), { REPARTI } = await v.ssrLoadModule('/src/negozio-reparti.js'), fuori = {}
  for (const c of REPARTI.find((r) => r.fila === 'occhiali').capi) {
    const q = ARMADIO.occhiali.find((k) => k.id === c.id), g = occhiali(q.occhiali.tipo, q.occhiali.colori, 1); g.rotation.y = Math.PI; g.updateMatrixWorld(true)
    const b = new THREE.Box3().setFromObject(g), m = b.getCenter(new THREE.Vector3()), P = [], w = new THREE.Vector3(); g.traverse((o) => { const a = o.geometry?.attributes.position; if (a) for (let i = 0; i < a.count; i++) { w.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld); P.push([w.x - m.x, w.y - b.min.y, w.z - m.z]) } })
    // il contorno interno, visto dall'alto: per 24 direzioni il punto più vicino al centro
    const r = Array.from({ length: 24 }, () => 9), alto = Array.from({ length: 24 }, () => [9, -9]); for (const [x, y, z] of P) { const i = Math.round((Math.atan2(z, x) / Math.PI + 1) * 12) % 24, d = Math.hypot(x, z); r[i] = Math.min(r[i], d); alto[i][0] = Math.min(alto[i][0], y); alto[i][1] = Math.max(alto[i][1], y) }
    const naso = P.filter((p) => Math.abs(p[0]) < 0.006 && p[2] > 0), f = (n) => +n.toFixed(4)
    fuori[c.id] = { tipo: q.occhiali.tipo, p: c.p, dim: b.getSize(new THREE.Vector3()).toArray().map(f), dentro: r.map(f), alto: alto.map((a) => a.map(f)), naso: naso.length ? [Math.min(...naso.map((p) => p[1])), Math.max(...naso.map((p) => p[1])), Math.min(...naso.map((p) => p[2])), Math.max(...naso.map((p) => p[2]))].map(f) : null }
  }
  writeFileSync('strumenti/negozio-occhiali.json', JSON.stringify(fuori)); for (const [k, q] of Object.entries(fuori)) console.log(k, q.tipo, 'grande', q.dim.join(' '), 'naso', q.naso?.join(' '), 'dentro', q.dentro.join(' '), 'dietro', q.alto[6].join(' '))
} catch (e) { console.error(e); process.exit(1) }
process.exit(0) // chiudere Vite con calma costa più della misura
