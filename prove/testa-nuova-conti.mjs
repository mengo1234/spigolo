// Senza browser: le teste nuove si caricano, seguono le ossa, le labbra si chiudono, il cappello non buca. node prove/testa-nuova-conti.mjs [nomi]
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import assert from 'node:assert'
globalThis.fetch = async (f) => new Response(await readFile('public' + f)); THREE.TextureLoader.prototype.loadAsync = async () => new THREE.Texture()
const K = await import('../src/persone-corpo.js'), { Posa } = await import('../src/persone-ossa.js'), { TestaNuova } = await import('../src/testa-nuova.js'); await K.caricaCorpi()
for (const n of (process.argv[2] ?? 'ragazza,rudi,toni').split(',')) {
  const t0 = performance.now(), t = await TestaNuova.nasce(n), ms = performance.now() - t0, P = new Posa({}, 1); P.gira('Head', 0, 40, 0); P.avanti(); t.segui(P, K); t.gruppo.updateMatrixWorld(true)
  const v = new THREE.Vector3(), m = t.maglie[0], B = new THREE.Box3(), conta = [0, 1, 2].map((l) => { t.livello(l); return t.maglie.reduce((s, m) => s + (m.visible ? m.geometry.index.count / 3 : 0), 0) }); t.livello(0)
  for (const q of t.maglie) { const A = q.geometry.attributes, p = A.position.array, w = A.skinWeight; assert(p.every(Number.isFinite), q.name); for (let i = 0; i < A.position.count; i += 97) { const s = w.getX(i) + w.getY(i) + w.getZ(i) + w.getW(i); assert(Math.abs(s - 1) < .01, q.name + ' pesi ' + s) } }
  for (let i = 0; i < m.geometry.attributes.position.count; i += 5) B.expandByPoint(m.applyBoneTransform(i, v.fromBufferAttribute(m.geometry.attributes.position, i)))
  const occhio = t.maglie.filter((q) => q.name === 'occhio').map((q) => { const s = new THREE.Vector3(), A = q.geometry.attributes.position; for (let i = 0; i < A.count; i++) s.add(q.applyBoneTransform(i, v.fromBufferAttribute(A, i))); return s.divideScalar(A.count).toArray().map((x) => +x.toFixed(3)) })
  // un berretto finto: una calotta un centimetro sopra il capo
  const c = t.J.base, H = []; for (let i = 0; i < 4000; i++) { const a = i * 2.39996, y = i / 4000; H.push(c[0] + Math.sin(a) * .092 * Math.sqrt(1 - y * y), c[1] + .02 + y * .105, c[2] + Math.cos(a) * .112 * Math.sqrt(1 - y * y)) } const largo = t.calza(H); console.log("taglio mm", Math.round(t.taglio * 1000)); let fuori = 0, tot = 0
  for (const q of t.maglie) if (q.name === 'capelli') { const p = q.geometry.attributes.position.array; for (let i = 0; i < p.length; i += 3) if (p[i + 1] > c[1] + .035) { tot++; if (Math.hypot((p[i] - c[0]) / .092 / largo, (p[i + 1] - c[1] - .02) / .105 / largo, (p[i + 2] - c[2]) / .112 / largo) > 1.01) fuori++ } }
  // la giacca vera: i capelli lunghi le stanno sopra
  { const g = K.cuci([{ capi: [{ n: 'giacca', posto: K.POSTO.sopra, disegno: 0 }], forma: { donna: .9, petto: .4, robusto: 0, spalle: 0 }, riga: 0 }], 0).attributes, a = Array.from(g.position.array), b = [], S = []; for (let i = 0; i < g.normal.count; i++) b.push(g.normal.getX(i), g.normal.getY(i), g.normal.getZ(i))
    const dentro = () => { let k = 0, z = 0; for (const q of t.maglie) if (q.name === 'capelli') { const p = q.geometry.attributes.position.array; for (let i = 0; i < p.length; i += 3 * 31) if (p[i + 1] < c[1] - .16) { let m = 9, d = 0; for (let j = 0; j < a.length; j += 3) { const x = p[i] - a[j], y = p[i + 1] - a[j + 1], w = p[i + 2] - a[j + 2], e = x * x + y * y + w * w; if (e < m) { m = e; d = x * b[j] + y * b[j + 1] + w * b[j + 2] } } z++; if (d < -.004) k++ } } return k + '/' + z }
    const prima = dentro(), t1 = performance.now(), mossi = t.appoggia(a, b), t2 = performance.now() - t1; console.log(n, 'capelli dentro la giacca: prima', prima, 'dopo', dentro(), 'ciocche', mossi, 'ms', Math.round(t2)) }
  console.log(n, 'nata in ms', Math.round(ms), 'triangoli', conta.join('/'), 'testa girata', B.min.toArray().map((x) => +x.toFixed(2)), B.max.toArray().map((x) => +x.toFixed(2)), 'occhi', JSON.stringify(occhio), 'cappello x', largo.toFixed(3), 'capelli fuori', fuori, 'di', tot)
}
