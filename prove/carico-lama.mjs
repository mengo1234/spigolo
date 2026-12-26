// La lama del gatto e quello che ci finisce sopra, senza disegno: si spinge, si alza, si porta in giro, si rovescia. node prove/carico-lama.mjs
globalThis.document ??= { createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => ({}) }) }) }
const THREE = await import('three'), { CaricoLama, dallaLama } = await import('../src/carico-lama.js'), { Corpo } = await import('../src/urti-conti.js'), { LAMA } = await import('../src/gatti.js')
let male = 0; const va = (ok, che, ...n) => { if (!ok) male++; console.log(ok ? '  ok   ' : '  MALE ', che, ...n) }, giusta = Math.asin
va(dallaLama(0, 0.42, LAMA.z + 0.4, 0.1) > 0.4 && dallaLama(4, 0.4, LAMA.z, 0.1) === Infinity, 'distanza dalla lama, e fuori dai lati niente')

function scena(pezzi, pende = 0) {
  const h = (x, z) => pende * z, g = new THREE.Group(), pala = new THREE.Group(); g.add(pala); pala.position.set(...LAMA.perno)
  const giu = new Set(pezzi.map((c) => ({ c }))), M = { altezza: h, urti: { giu, corpi: new Set(giu), posa() {}, suona() {}, t: 0 } }, f = { x: 0, y: 0, z: 0, rotta: 0, vx: 0, vz: 0, om: 0 }, q = { f, visto: { pala } }, lama = { b: -0.1, apre: 0 }, C = new CaricoLama({ M })
  const t = { C, f, lama, giu, vai(sec, { v = 0, alza = 0, apre = 0, gira = 0 } = {}) { let peggio = 0, tempo = 0; const vv = v; const dt = 1 / 60; for (let i = 0; i < sec * 60; i++) { v = (t.v ??= 0) + Math.max(-4 / 60, Math.min(2.5 / 60, vv - t.v)); t.v = v; f.rotta += gira * dt; f.vx = Math.sin(f.rotta) * v; f.vz = -Math.cos(f.rotta) * v; f.x += f.vx * dt; f.z += f.vz * dt; f.y = h(f.x, f.z); lama.b = Math.max(-0.18, Math.min(1.6, lama.b + alza * 1.15 * dt)); lama.apre = Math.max(0, Math.min(1, lama.apre + (apre ? dt / 0.7 : -dt * 3.5)))
    g.position.set(f.x, f.y, f.z); g.rotation.set(Math.atan(pende), Math.PI - f.rotta, 0, 'YXZ'); pala.position.y = LAMA.perno[1] + 0.3 * lama.b; pala.rotation.x = -giusta(Math.max(-0.4, Math.min(0.86, 0.86 * lama.b / 1.6))) + lama.apre * 1.35 * 0.85; g.updateMatrixWorld(true)
    for (const o of M.urti.corpi) o.c.passo(dt, h, () => 0.3); const a = performance.now(); C.passo(q, dt, lama); tempo = Math.max(tempo, performance.now() - a); for (const o of giu) { peggio = Math.max(peggio, Math.hypot(...o.c.v)); if (!o.c.p.every(Number.isFinite)) throw new Error('numeri rotti') } } return { peggio, tempo } } }
  t.dove = () => [...giu].map(({ c }) => { const s = Math.sin(f.rotta), k = Math.cos(f.rotta), x = c.p[0] - f.x, z = c.p[2] - f.z; return { av: x * s - z * k, lato: x * k + z * s, su: c.p[1] - h(c.p[0], c.p[2]) } }); return t
}
const giro = Math.SQRT1_2, tronco = (z, l = 2.2, m = 180) => new Corpo({ p: [0, 0.3, z], q: [0, 0, giro, giro], mezzi: [0.16, l, 0.16], massa: m, materia: 'legno' }), asse = (x, z) => new Corpo({ p: [x, 0.1, z], mezzi: [0.6, 0.03, 0.2], massa: 9, materia: 'legno' })
for (const [nome, pezzi] of [['un tronco di traverso', [tronco(-5)]], ['un tronco e quattro assi', [tronco(-5), asse(-1, -4.6), asse(0.4, -4.5), asse(1.2, -6), asse(-0.3, -6.4)]], ['un cartello', [new Corpo({ p: [0.3, 0.2, -5], mezzi: [0.8, 0.9, 0.04], q: [giro, 0, 0, giro], massa: 42, materia: 'metallo' })]]]) {
  const T = scena(pezzi); let r = T.vai(3, { v: 3 }); const spinti = T.dove(); va(spinti.every((d) => d.av > 2.6), `${nome}: spinto davanti, non attraversato`, spinti.map((d) => d.av.toFixed(2)).join(' ')); va(r.peggio < 9, '  senza schizzare via', r.peggio.toFixed(1), 'm/s')
  T.vai(1.7, { alza: 1 }); T.vai(1); const su = T.C.pezzi; va(su >= Math.ceil(pezzi.length * 0.6), '  alzato', `${su}/${pezzi.length}`, `${T.C.massa.toFixed(0)} kg`, T.dove().map((d) => `${d.av.toFixed(1)}/${d.su.toFixed(2)}`).join(' '))
  r = T.vai(5, { v: 3.5, gira: 0.15 }); va(T.C.pezzi >= su - 1, '  portato in giro per 17 m', T.C.pezzi, T.dove().map((d) => `${d.av.toFixed(1)}/${d.su.toFixed(2)}`).join(' '))
  T.vai(2, { apre: 1 }); T.vai(1); va(T.C.pezzi === 0 && T.dove().every((d) => d.su < 0.9), '  rovesciato a terra', T.dove().map((d) => `${d.av.toFixed(1)}/${d.su.toFixed(2)}`).join(' '))
}
{ const T = scena([new Corpo({ p: [2.6, 0.3, -5], q: [0, 0, giro, giro], mezzi: [0.16, 3, 0.16], massa: 260, materia: 'legno' })]); T.vai(1, { v: 2.4 }); T.vai(1.7, { alza: 1 }); T.vai(3); const d = T.dove()[0]; va(T.C.pezzi === 0 || d.su < 1.2, 'preso storto, si sbilancia e cade', `lato ${d.lato.toFixed(1)} su ${d.su.toFixed(2)}`) }
{ const L = Array.from({ length: 22 }, (_, i) => asse((i % 5 - 2) * 0.8, -4.5 - (i / 5 | 0) * 0.5)), T = scena(L), r = T.vai(4, { v: 3 }); va(r.tempo < 12, 'ventidue pezzi insieme, il passo più lungo in ms', r.tempo.toFixed(1)) }
console.log(male ? `\n${male} cose non vanno.` : '\nIl carico sulla lama va.'); process.exit(male ? 1 : 0)
