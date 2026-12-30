// Quello che alleggerisce il telefono, senza browser: conti del vento, ombre delle case, domande alla scheda, numeri per l'operaio di chi scia.   node prove/telefono-leggero.mjs
import * as THREE from 'three'
import { Tracce } from '../src/tracce.js'
import { senzaDomande } from '../src/senza-domande.js'
import { perOmbra, pronta, OMBRA } from '../src/magrezza.js'
import { conOmbra } from '../src/magri.js'
import { OmbreMagre } from '../src/ombre-magre.js'
import { dati, rivesti, spoglia } from '../src/tu-elenchi-dati.js'
import { costruisci, rifinisci } from '../src/officina-case.js'
let male = 0; const ok = (si, che, d = '') => { if (!si) male++; console.log(`${si ? 'ok ' : 'NO '} ${che}${d ? ' · ' + d : ''}`) }
{ // il vento chiede 41×41 punti ogni volta che ci si sposta di tre maglie
  let n = 0; const mondo = { min: [-700.3, 212.9], piste: { vicina: () => ({ margine: 3 }) }, grezza: (x, z) => { n++; return 40 * Math.sin(x / 31) + 25 * Math.cos(z / 23) + Math.sin(x / 2.1) }, cunette: (x, z) => .2 * Math.sin(x + z), gobbe: { alza: (x, z) => .3 * Math.sin(x / 3) }, mossa: { quanto: (x) => (x > -600 ? .05 : 0) } }
  const T = new Tracce(new THREE.Scene(), mondo, new THREE.Vector3(-.56, .47, .68).normalize(), 20), h = 20; let ci = 80, cj = 60, scarto = 0
  const giro = (f) => { for (let j = -h; j <= h; j++) for (let i = -h; i <= h; i++) f(mondo.min[0] + (ci + i) * 2.5, mondo.min[1] + (cj + j) * 2.5) }
  giro((x, z) => { scarto = Math.max(scarto, Math.abs(T.quotaNodo(x, z) - T.quota(x + 1e-3, z + 1e-3))) }); ok(scarto < .004, 'un nodo solo dà la stessa neve dei quattro', `${(scarto * 1000).toFixed(2)} mm al massimo`)
  T.svuota(); n = 0; giro((x, z) => T.quotaNodo(x, z)); const primo = n; ok(primo === 1681, 'la prima volta un conto per punto', String(primo)); let peggio = 0; for (let k = 0; k < 60; k++) { ci += 3; if (k & 1) cj += 3; n = 0; giro((x, z) => T.quotaNodo(x, z)); for (let q = 0; q < 300; q++) T.quota(mondo.min[0] + ci * 2.5 + q * .09, mondo.min[1] + cj * 2.5 + q * .05); peggio = Math.max(peggio, n) }
  ok(peggio < 500, 'scendendo si contano solo i punti nuovi', `al peggio ${peggio} (prima fino a 6.700)`); ok(T.quote.size + (T.vecchie?.size ?? 0) <= 8004, 'la memoria resta piccola', String(T.quote.size + (T.vecchie?.size ?? 0)))
}
{ // le ombre delle case
  await pronta; const gl = { getParameter: () => null, createBuffer: () => ({}), bindVertexArray() {}, bindBuffer() {}, bufferData() {}, deleteBuffer() {} }
  for (const nome of ['Rinneralm', 'Flecknerhütte']) {
    const { maglie: grezze, voxel, suolo } = costruisci({ tipo: 'rifugio', nome }), m = rifinisci({ maglie: grezze, voxel, suolo }).maglie.filter((q) => q.tipo === 'muratura' && !q.g).sort((a, b) => b.i.length - a.i.length)[0], t = performance.now(), I = perOmbra(m.p, m.i), ms = performance.now() - t
    ok(I?.length < m.i.length * .6, `${nome}: nell'ombra molti meno triangoli`, `${m.i.length / 3} → ${(I?.length ?? 0) / 3}, ${ms.toFixed(0)} ms nell'operaio`); if (!I) continue
    const visti = [], r = { getContext: () => gl, renderBufferDirect: (c, s, g) => visti.push(g.index.count) }, M = new OmbreMagre(r); M.punto = .041
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(m.p, 3)); g.setIndex(new THREE.BufferAttribute(m.i, 1)); conOmbra(g, I); const o = new THREE.Mesh(g), D = new THREE.MeshDepthMaterial(), vero = g.index
    r.renderBufferDirect(null, null, g, D, o, null); r.renderBufferDirect(null, {}, g, o.material, o, null); ok(visti[0] === I.length && visti[1] === m.i.length && g.index === vero, `${nome}: corta solo nell'ombra, subito`)
    g.index.needsUpdate = true; r.renderBufferDirect(null, null, g, D, o, null); ok(visti[2] === m.i.length, `${nome}: con un buco nel muro l'ombra torna quella vera`)
    // la sagoma vista dal sole, su una griglia di 4 cm: quanto cambia
    const passo = .041, sole = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(.6, .7, 0)), P = new Float32Array(m.p.length), v = new THREE.Vector3(); for (let k = 0; k < m.p.length; k += 3) v.fromArray(m.p, k).applyMatrix4(sole).toArray(P, k)
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let k = 0; k < P.length; k += 3) { x0 = Math.min(x0, P[k]); x1 = Math.max(x1, P[k]); y0 = Math.min(y0, P[k + 1]); y1 = Math.max(y1, P[k + 1]) } const W = Math.ceil((x1 - x0) / passo) + 1, H = Math.ceil((y1 - y0) / passo) + 1
    const stampa = (L) => { const Q = new Uint8Array(W * H); for (let k = 0; k < L.length; k += 3) { const [a, b, c] = [L[k] * 3, L[k + 1] * 3, L[k + 2] * 3], ax = (P[a] - x0) / passo, ay = (P[a + 1] - y0) / passo, bx = (P[b] - x0) / passo, by = (P[b + 1] - y0) / passo, cx = (P[c] - x0) / passo, cy = (P[c + 1] - y0) / passo, s = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay); if (Math.abs(s) < 1e-9) continue
      for (let y = Math.max(0, Math.ceil(Math.min(ay, by, cy) - .5)); y + .5 <= Math.max(ay, by, cy); y++) for (let x = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - .5)); x + .5 <= Math.max(ax, bx, cx); x++) { const X = x + .5, Y = y + .5, u = ((bx - X) * (cy - Y) - (cx - X) * (by - Y)) / s, w = ((cx - X) * (ay - Y) - (ax - X) * (cy - Y)) / s; if (u >= 0 && w >= 0 && u + w <= 1) Q[y * W + x] = 1 } } return Q }
    const A = stampa(m.i), B = stampa(I); let pieni = 0, diversi = 0; for (let k = 0; k < A.length; k++) { pieni += A[k]; diversi += A[k] !== B[k] } ok(diversi / pieni < .02, `${nome}: la sagoma dal sole è la stessa`, `${(diversi / pieni * 100).toFixed(2)}% di caselle da 4 cm diverse, errore dichiarato ${OMBRA * 100} cm`)
  }
}
{ // dopo un azzeramento three.js non deve domandare niente
  const noti = new Map(), gl = { UNPACK_ROW_LENGTH: 1, UNPACK_IMAGE_HEIGHT: 2, UNPACK_SKIP_PIXELS: 3, UNPACK_SKIP_ROWS: 4, UNPACK_SKIP_IMAGES: 5 }, r = { getContext: () => gl, state: { pixelStorei: (k, v) => noti.set(k, v) }, resetState() { noti.clear() } }; senzaDomande(r); r.resetState(); ok(noti.size === 5 && [...noti.values()].every((v) => v === 0), 'i cinque valori restano noti dopo l’azzeramento') }
{ // l'operaio di chi scia riceve gli stessi numeri di prima
  const g = new THREE.TorusKnotGeometry(.3, .07, 80, 12), n = g.attributes.position.count; g.setAttribute('uv', new THREE.BufferAttribute(Uint16Array.from({ length: n * 2 }, (_, i) => i * 37 % 65535), 2, true)); g.setAttribute('normal', new THREE.BufferAttribute(Int8Array.from({ length: n * 3 }, (_, i) => i * 31 % 255 - 127), 3, true)); g.setAttribute('skinIndex', new THREE.BufferAttribute(Uint8Array.from({ length: n * 4 }, (_, i) => i % 20), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Float32Array(n * 4).fill(.25), 4)); g.morphAttributes.position = [g.attributes.position.clone()]
  const a = dati(g, 1.3), b = dati(rivesti(structuredClone(spoglia(g))), 1.3), uguali = (x, y) => x.length === y.length && x.every((v, i) => Math.abs(v - y[i]) < 1e-6); ok(a.n === b.n && ['I', 'P', 'Q', 'U'].every((k) => uguali(a[k], b[k])) && a.M.length === 3 && a.M.every((m, i) => uguali(m, b.M[i])), 'chi scia: i conti nell’operaio partono dagli stessi numeri') }
console.log(male ? `${male} difetti` : 'tutto ok'); process.exit(male ? 1 : 0)
