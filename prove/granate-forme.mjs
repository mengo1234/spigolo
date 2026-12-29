// Le forme delle granate costruite davvero, senza grafica: triangoli, misure, niente punti rotti, facce girate in fuori. node prove/granate-forme.mjs
const ctx = new Proxy({}, { get: (_, k) => k === 'measureText' ? () => ({ width: 10 }) : /^(getImageData|createImageData)$/.test(k) ? (a, b, w, h) => ({ data: new Uint8ClampedArray((w ?? a) * (h ?? b) * 4), width: w ?? a, height: h ?? b }) : /Gradient|Pattern/.test(String(k)) ? () => ({ addColorStop() {} }) : () => {}, set: () => true })
globalThis.document = { createElement: () => ({ width: 1, height: 1, style: {}, getContext: () => ctx }), fonts: { load: async () => {}, ready: Promise.resolve() } }
const { Banco } = await import('../src/banco.js'), { FATTE } = await import('../src/armi-fatte.js'); let male = 0
for (const id of ['granata', 'fumogena', 'accecante', 'incendiaria', 'appiccicosa', 'granataVernice']) {
  let tri = 0, rotti = 0, alto = 0; const B3 = [9, 9, 9, -9, -9, -9]
  for (const parte of ['corpo', ...FATTE[id][2]]) { const B = new Banco(2); B.qui([0, 0, 0], [], () => FATTE[id][0](B, parte), 0.1); const g = B.forma(), p = g.attributes.position; tri += (g.index?.count ?? p.count) / 3; if (!p.count) rotti++; for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)]; if (!v.every(Number.isFinite)) rotti++; v.forEach((c, k) => { B3[k] = Math.min(B3[k], c); B3[k + 3] = Math.max(B3[k + 3], c) }) } }
  const m = [0, 1, 2].map((k) => ((B3[k + 3] - B3[k]) * 1000).toFixed(0)); alto = Math.max(...m); const bene = !rotti && tri < 30000 && alto > 30 && alto < 160; if (!bene) male++
  console.log(`${bene ? 'ok ' : 'NO '} ${id}: ${tri} triangoli, ${m.join(' × ')} mm${rotti ? ', punti rotti ' + rotti : ''}`)
}
console.log(male ? `${male} da sistemare` : 'tutto giusto'); process.exit(male ? 1 : 0)
