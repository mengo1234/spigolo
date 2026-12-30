// Gli elenchi corti di edifici e stazioni: errore vero misurato, scelta sulla grandezza a schermo, breccia che riporta l'intero.   node prove/magri.mjs [rifugio,rifugio…]
import * as THREE from 'three'
import { magrezza, pronta } from '../src/magrezza.js'
import { conMagri, disegnaMagri, largoPunto, MAGRI, quale } from '../src/magri.js'
import { costruisci, rifinisci } from '../src/officina-case.js'
await pronta; let male = 0, n = 0; const dice = (v, che) => { n++; if (!v) male++; console.log(v ? 'ok  ' : 'NO  ', che) }
for (const nome of (process.argv[2] ?? 'Rinneralm,Flecknerhütte').split(',')) {
  const { maglie: grezze, voxel, suolo } = costruisci({ tipo: 'rifugio', nome }), m = rifinisci({ maglie: grezze, voxel, suolo }).maglie.filter((q) => q.tipo === 'muratura' && !q.g).sort((a, b) => b.i.length - a.i.length)[0], L = magrezza(m.p, [[m.n, 4, 3, 127, 0.2], [m.c, 4, 4, 255, 0.3]], m.i)
  console.log(nome, m.i.length / 3, '→', L.map(([e, i]) => `${e} m ${i.length / 3}`).join(' · ')); dice(L.length >= 1 && L[0][1].length < m.i.length * 0.5, `${nome}: almeno la metà in meno già col primo elenco`)
  const box = (I) => { const b = new THREE.Box3(), v = new THREE.Vector3(); for (const k of I) b.expandByPoint(v.fromArray(m.p, k * 3)); return b }, B = box(m.i), area = (I) => { let s = 0; for (let k = 0; k < I.length; k += 3) { const q = [0, 1, 2].map((j) => new THREE.Vector3().fromArray(m.p, I[k + j] * 3)); s += q[1].sub(q[0]).cross(q[2].sub(q[0])).length() / 2 } return s }
  for (const [e, I] of L) { const b = box(I), d = Math.max(...b.min.sub(B.min).toArray().map(Math.abs), ...b.max.sub(B.max).toArray().map(Math.abs)); dice(d <= e + 1e-3, `${nome} a ${e} m: ingombro uguale entro l'errore (${d.toFixed(3)})`); dice([...I].every((k) => k < m.p.length / 3), `${nome} a ${e} m: solo vertici che ci sono`) ; console.log('     superficie', (area(I) / area(m.i)).toFixed(3)) }
}
// la scelta e lo scambio, con un disegnatore finto
const visti = [], gl = { getParameter: () => null, createBuffer: () => ({}), bindVertexArray() {}, bindBuffer() {}, bufferData() {}, deleteBuffer() {} }, r = { getContext: () => gl, domElement: { height: 1080 }, getRenderTarget: () => null, renderBufferDirect: (c, s, g) => visti.push(g.index.count) }; disegnaMagri(r)
const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-5, 0, 0, 5, 0, 0, 0, 5, 0, 0, 0, 5], 3)); g.setIndex([0, 1, 2, 0, 2, 3, 0, 1, 3]); const I = g.index; conMagri(g, [[0.08, new Uint16Array(6)], [0.5, new Uint16Array(3)]])
const o = new THREE.Mesh(g), cam = new THREE.PerspectiveCamera(60, 16 / 9, 0.1, 9000), scena = {}, da = (d, fov = 60, s = scena) => { cam.position.set(0, 0, d); cam.fov = fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); visti.length = 0; r.renderBufferDirect(cam, s, g, o.material, o, null); return visti[0] }
dice(da(20) === 9, 'da vicino intero'); dice(da(400) === 6, 'a 400 m il primo elenco'); dice(da(1200) === 3, 'a 1200 m il più corto'); dice(da(1200, 12) === 6 && da(1200, 3) === 9, 'col mirino tornano quelli precisi, poi l’intero'); dice(da(1200, 60, null) === 9, 'nelle ombre intero'); dice(g.index === I, 'dopo il disegno la maglia è quella vera')
MAGRI.accesi = false; dice(da(1200) === 9, 'spento, intero'); MAGRI.accesi = true; I.needsUpdate = true; dice(da(1200) === 9, 'breccia nel muro: da lì in poi si disegna intero')
console.log(male ? `${male} su ${n} NON passano` : `tutte e ${n} passano`); process.exit(male ? 1 : 0)
