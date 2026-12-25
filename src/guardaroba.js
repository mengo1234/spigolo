// L'armadio addosso allo sciatore: colori della tuta, disegno degli sci e quello che si infila sopra il casco.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const V = (x, y, z) => new THREE.Vector3(x, y, z)
const dipinta = (g, colore) => { g = g.index ? g.toNonIndexed() : g; const c = new THREE.Color(colore), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g }
const palla = (r, x, y, z, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 20, 14).scale(sx, sy, sz).translate(x, y, z)
/** Una fascia che segue il casco (mezzi assi 0.116, 0.124, 0.139), fra due altezze. */
const fascia = (y0, y1, f) => { const p = []; for (let i = 0; i <= 6; i++) { const y = y0 + (y1 - y0) * i / 6; p.push(new THREE.Vector2(Math.sqrt(Math.max(0, 1 - (y / 0.126) ** 2)) * f + 0.012 * Math.sin(Math.PI * i / 6), y)) } return new THREE.LatheGeometry(p, 40).scale(0.116, 1, 0.139) }

const CAPPELLI = {
  // berretto a coste tirato sopra il casco, col pompon
  pompon() {
    const p = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI / 2 * 0.97; p.push(new THREE.Vector2(Math.max(0.0005, Math.cos(a)), Math.sin(a))) }
    const b = new THREE.LatheGeometry(p, 64), q = b.attributes.position; for (let i = 0; i < q.count; i++) { const a = Math.atan2(q.getZ(i), q.getX(i)), c = 1 + 0.018 * Math.sign(Math.sin(a * 24)); q.setX(i, q.getX(i) * c); q.setZ(i, q.getZ(i) * c) }
    b.scale(0.123, 0.128, 0.147).translate(0, 0.022, 0.004); b.computeVertexNormals()
    const ciuffi = []; for (let i = 0; i < 46; i++) { const y = 1 - 2 * (i + 0.5) / 46, r = Math.sqrt(1 - y * y), a = i * 2.39996; ciuffi.push(palla(0.013, 0.031 * r * Math.cos(a), 0.171 + 0.031 * y, 0.004 + 0.031 * r * Math.sin(a))) }
    return [dipinta(b, 0xd3231f), dipinta(fascia(0.004, 0.052, 1.09), 0xf4f6f8), ...ciuffi.map((g) => dipinta(g, 0xf4f6f8))]
  },
  // una fila di punte morbide, dalla fronte alla nuca
  punte() { return [-62, -38, -14, 10, 34, 58, 82].map((g, i) => { const a = g * Math.PI / 180, alta = 0.052 + 0.022 * Math.cos((i - 2.4) * 0.6), c = new THREE.ConeGeometry(0.021, alta, 14).scale(0.62, 1, 1); c.translate(0, alta / 2 - 0.006, 0).rotateX(a); return dipinta(c.translate(0, 0.122 * Math.cos(a), 0.137 * Math.sin(a)), i % 2 ? 0xff9a1f : 0x17a352) }) },
  // corna ricurve con gli anelli, e le orecchie
  stambecco() {
    const out = []
    for (const s of [-1, 1]) {
      const c = new THREE.CatmullRomCurve3([V(s * 0.045, 0.108, -0.02), V(s * 0.062, 0.185, -0.012), V(s * 0.082, 0.245, 0.045), V(s * 0.1, 0.25, 0.115), V(s * 0.108, 0.212, 0.165)]), n = 34, g = new THREE.TubeGeometry(c, n, 1, 10), p = g.attributes.position, w = V()
      for (let i = 0; i <= n; i++) { const o = c.getPointAt(i / n), r = 0.0215 * (1 - 0.82 * i / n) * (1 + 0.16 * (i % 4 === 1)); for (let j = 0; j <= 10; j++) { const k = i * 11 + j; w.fromBufferAttribute(p, k).sub(o).multiplyScalar(r).add(o); p.setXYZ(k, w.x, w.y, w.z) } }
      g.computeVertexNormals(); out.push(dipinta(g, 0x6b4a2f), dipinta(new THREE.ConeGeometry(0.02, 0.07, 12).scale(1, 1, 0.45).rotateZ(-s * 1.35).translate(s * 0.135, 0.045, 0.02), 0xa07850))
    }
    return out
  },
  corona() { const out = [dipinta(fascia(0.052, 0.082, 1.1), 0xffc62b)]; for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, x = Math.sin(a), z = -Math.cos(a), r = 0.93; out.push(dipinta(new THREE.ConeGeometry(0.02, 0.058, 4).scale(1, 1, 0.4).rotateY(-a).translate(x * 0.116 * r, 0.108, z * 0.139 * r), 0xffc62b), dipinta(palla(0.0085, x * 0.116 * r, 0.14, z * 0.139 * r), i % 3 ? 0xffe9a0 : 0xe02a22)) } return out },
}
const fatti = {}

/** Veste lo sciatore: { tuta: { c }, sci: { id, c, fianco }, testa: { id } }. Si può chiamare quante volte si vuole. */
export function vesti(tu, capi) {
  tu.capoSci = capi.sci // la tavola prende gli stessi colori (tavola-scena.js)
  tu.pronto?.then(() => tu.atleta?.colora?.(capi.tuta.c))
  if (tu.sciAddosso !== capi.sci.id) {
    const primo = tu.sciAddosso === undefined && capi.sci.id === 'cresta'; tu.sciAddosso = capi.sci.id
    if (!primo) { const vecchia = tu.piedi[0].userData.lama.material[0].map, nuova = tu.graficaSci(capi.sci.c); for (const p of tu.piedi) { const m = p.userData.lama.material; m[0].map = nuova; m[1].color.set(capi.sci.fianco) } vecchia?.dispose() }
  }
  if (tu.cappello?.userData.id !== capi.testa.id) {
    if (tu.cappello) { tu.testa.remove(tu.cappello); tu.cappello = null }
    const f = CAPPELLI[capi.testa.id]
    if (f) { const m = tu.cappello = new THREE.Mesh(fatti[capi.testa.id] ??= mergeGeometries(f()), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: capi.testa.id === 'corona' ? 0.28 : 0.75, metalness: capi.testa.id === 'corona' ? 0.7 : 0 })); m.castShadow = true; m.userData.id = capi.testa.id; tu.testa.add(m) }
  }
}
