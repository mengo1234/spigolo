// node prove/festa-passi.mjs   La festa montata a passi mentre si gioca è la stessa di quella montata in un colpo, e nessun passo è lungo. Node, senza disegno.
// PRIMA=1: confronta anche con src/__terrazza-prima.js e src/__festa-prima.js (i file di un altro commit, messi lì a mano e poi tolti).
import { createHash } from 'node:crypto'
import { THREE } from './giornata-banco.mjs'
import { mondoVero } from './mondo-vero.mjs'
const { terrazza, terrazzaAPassi } = await import('../src/terrazza.js'), { neveVista, neveVistaAPassi } = await import('../src/festa.js'), P = process.env.PRIMA; let ko = 0
const di = (si, t) => { console.log(si ? 'ok' : 'NO', t); if (!si) ko++ }
// i dati di tutte le tele, nell'ordine in cui si dipingono
const crea = document.createElement; let tele = []; document.createElement = (t) => { const c = crea(t), g = c.getContext.bind(c); c.getContext = (...a) => { const x = g(...a); return new Proxy(x, { get: (o, k) => (k === 'putImageData' ? (I) => tele.push(createHash('sha1').update(new Uint8Array(I.data.buffer ?? I.data)).digest('hex')) : o[k]), set: (o, k, v) => { o[k] = v; return true } }) }; return c }
const impronta = ({ G, S }) => { const L = []; G.updateMatrixWorld(true); G.traverse((o) => { const g = o.geometry, h = createHash('sha1'); if (g) { for (const k of Object.keys(g.attributes).sort()) { const a = g.attributes[k]; h.update(k); h.update(new Uint8Array((a.data?.array ?? a.array).buffer)) } if (g.index) h.update(new Uint8Array(g.index.array.buffer)) } L.push([o.type, o.name, o.material?.name, o.matrixWorld.elements.map((v) => +v.toFixed(6)), g ? h.digest('hex') : '']) })
  const visti = new WeakSet(), testo = JSON.stringify({ gente: S.gente, ostacoli: S.ostacoli, piani: S.piani, fermi: S.fermi, fuori: S.fuori, cosa: S.cosa, sci: S.sci, fuoco: S.fuoco, vapore: S.vapore, angelo: S.angelo, pupazzo: S.pupazzo, lanterne: S.lanterne }, (k, v) => (typeof v === 'function' ? String(v) : v && typeof v === 'object' ? (visti.has(v) ? 'già' : (visti.add(v), v)) : v)); return { L, testo, mobili: S.mobili.length, nasce: S.quandoNasce.length } }
const confronta = (a, b, t) => { const A = impronta(a), B = impronta(b); di(A.L.length === B.L.length && A.L.length > 1, `${t}: ${A.L.length} pezzi`); const d = A.L.findIndex((q, i) => JSON.stringify(q) !== JSON.stringify(B.L[i])); di(d < 0, `${t}: stesse forme${d < 0 ? '' : ' — ' + JSON.stringify([A.L[d], B.L[d]]).slice(0, 300)}`); di(A.testo === B.testo && A.mobili === B.mobili && A.nasce === B.nasce, `${t}: stessa gente e stesse cose`) }
const LUOGHI = [["Ratschingser Stub'n", 15.5, 12.5], ['Saxnerhütte', 11, 8], ['Kalcheralm', 11, 8]], suolo = (x, z) => -.18 + .01 * x - .02 * z
const vecchia = P && (await import('../src/__terrazza-prima.js')).terrazza
for (const [n, W, D] of LUOGHI) {
  tele = []; const passi = []; let t; const g = terrazzaAPassi(n, W, D, suolo); let q; do { t = performance.now(); q = g.next(true); passi.push(performance.now() - t) } while (!q.done); const mie = tele; tele = []
  if (vecchia) { const v = vecchia(n, W, D, suolo); confronta(v, q.value, n + ' contro prima'); di(tele.every((q) => mie.includes(q)), `${n}: stesse tele (${tele.length}; le altre si dipingono una volta sola)`) }
  confronta(terrazza(n, W, D, suolo), q.value, n); passi.sort((a, b) => b - a); console.log(`   ${n}: ${passi.length} passi, in tutto ${passi.reduce((a, b) => a + b).toFixed(0)} ms, i più lunghi ${passi.slice(0, 6).map((v) => v.toFixed(0)).join(' ')}`)
}
// la neve attorno, col terreno vero e una casa vera
const M = await mondoVero(), sc = new THREE.Scene(), neve0 = P && (await import('../src/__festa-prima.js')).neveVista; M.scena = sc
for (const n of ['Saxnerhütte', 'Kalcheralm']) { const c = M.case.find((q) => q.n === n); if (!c) { di(false, 'manca ' + n); continue }
  const y = M.altezza(c.p[0], c.p[1]), { costruisci } = await import('../src/officina-case.js'), d = costruisci({ tipo: 'rifugio', nome: c.n }), R = new THREE.Group(); R.position.set(c.p[0], y, c.p[1]); R.rotation.y = c.rot; for (const m of d.maglie) { const g = new THREE.BufferGeometry(), b = new THREE.InterleavedBuffer(m.v, 13); g.setAttribute('position', new THREE.InterleavedBufferAttribute(b, 3, 0)); R.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial())) } sc.add(R)
  const q = { x: c.p[0] + 9, y, z: c.p[1] + 6, rot: c.rot, w: 11, d: 8 }, conta = (f) => { const L = []; for (let i = 0; i < 40; i++) for (let j = 0; j < 40; j++) { const u = -18 + i * .92, v = -16 + j * .83; L.push(f(u, v), f.cima(u, v)) } return JSON.stringify(L) }
  const passi = [], g = neveVistaAPassi(M, q); let k, t; do { t = performance.now(); k = g.next(); passi.push(performance.now() - t) } while (!k.done); const s = conta(k.value); di(s === conta(neveVista(M, q)), `neve a ${n}: uguale in un colpo`); if (neve0) di(s === conta(neve0(M, q)), `neve a ${n}: uguale a prima`)
  passi.sort((a, b) => b - a); console.log(`   neve a ${n}: ${passi.length} passi, in tutto ${passi.reduce((a, b) => a + b).toFixed(0)} ms, i più lunghi ${passi.slice(0, 5).map((v) => v.toFixed(0)).join(' ')}`) }
console.log(ko ? 'MALE' : 'TUTTO BENE'); process.exit(ko ? 1 : 0)
