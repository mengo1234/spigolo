// Quello che ha in mano chi si è fermato in pista: il telefono, la cartina delle piste, la borraccia, il panino. Finte non se ne vedono: se beve, beve da qualcosa.
// Un oggetto solo per persona, vicino alla mano vera di corpi-pista.js; compare e sparisce col gesto (stile-pista.js), come tirato fuori dalla tasca.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
const C = new THREE.Color(), caso = (n) => { const x = Math.sin(n * 91.7 + 47.3) * 43758.5453; return x - Math.floor(x) }
function tinta(G, f) { const g = G.index ? G.toNonIndexed() : G, P = g.attributes.position, c = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { C.set(typeof f === 'function' ? f(P.getX(i), P.getY(i), P.getZ(i)) : f); c.set([C.r, C.g, C.b], i * 3) } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.deleteAttribute('uv'); return g }

/** Tutte con z verso chi le guarda, y in alto, il centro dove le stringe la mano. */
const FARE = {
  telefono(i) { // custodia, vetro acceso, le lenti dietro
    const d = ['#2b3a4f', '#7a2f35', '#23262a', '#3f6b5c', '#c9c2b4', '#b9793a'][i % 6], L = [tinta(new RoundedBoxGeometry(0.077, 0.158, 0.0105, 2, 0.005), d), tinta(new THREE.PlaneGeometry(0.069, 0.149, 6, 14).translate(0, 0, 0.0056), (x, y) => (y > 0.066 ? '#dfe8ee' : y < -0.05 ? '#e9ecee' : y > 0.02 - 0.25 * Math.abs(x + 0.012) ? '#9fc3dc' : '#f3f6f8')), tinta(new RoundedBoxGeometry(0.028, 0.03, 0.003, 1, 0.0014).translate(0.018, 0.056, -0.0062), '#17191c')]
    for (const [x, y] of [[0.011, 0.062], [0.024, 0.05]]) L.push(tinta(new THREE.CylinderGeometry(0.0055, 0.0055, 0.003, 12).rotateX(Math.PI / 2).translate(x, y, -0.0085), '#3b4350')); return L
  },
  cartina(i) { // un foglio aperto a sei ante: la montagna dipinta, le piste, la legenda; le pieghe si vedono
    const W = 0.44, H = 0.3, G = new THREE.PlaneGeometry(W, H, 72, 48), P = G.attributes.position; for (let k = 0; k < P.count; k++) { const u = (P.getX(k) / W + 0.5) * 6, f = Math.abs((u % 2) - 1); P.setZ(k, 0.017 * f + 0.02 * (P.getX(k) / W * 2) ** 2 + 0.006 * Math.sin(P.getY(k) * 21 + i)) } G.computeVertexNormals()
    const piste = [...Array(7)].map((_, k) => ({ x: -0.17 + 0.055 * k + 0.02 * caso(i + k), a: 0.012 + 0.014 * caso(k * 3 + i), f: 30 + 26 * caso(k * 5), h: 0.02 + 0.06 * caso(k * 7 + i), c: ['#1f62b8', '#c8262e', '#1f62b8', '#c8262e', '#22262b'][k % 5] }))
    const f = (x, y, dietro) => { if (Math.abs(x) > W / 2 - 0.007 || Math.abs(y) > H / 2 - 0.007) return '#f4f2ea'; if (dietro) return y > 0.05 ? '#c8262e' : (Math.floor(y * 90) & 1) && Math.abs(x) < 0.18 ? '#c9ccd0' : '#f4f2ea'; if (y < -H / 2 + 0.045) return Math.floor(x * 60) % 3 ? '#efece2' : ['#1f62b8', '#c8262e', '#22262b', '#e3a21a'][Math.floor(x * 20 + 9) & 3]; const cima = 0.085 + 0.03 * Math.sin(x * 23 + i) + 0.014 * Math.sin(x * 61); if (y > cima) return y > cima + 0.03 ? '#7db4dd' : '#b7d6ea'; for (const p of piste) if (y < cima - p.h * 0.5 && Math.abs(x - p.x - p.a * Math.sin(y * p.f)) < 0.0042) return p.c; return Math.sin(x * 90 + 3 * Math.sin(y * 70)) * Math.cos(y * 85) > 0.35 && y < 0.035 ? '#5d8a63' : y < -0.05 ? '#d8e5d6' : '#eef4f8' }
    const A = tinta(G.clone(), (x, y) => f(x, y)), B = G.clone(), X = B.index.array; for (let k = 0; k < X.length; k += 3) { const t = X[k]; X[k] = X[k + 1]; X[k + 1] = t } B.computeVertexNormals(); return [A, tinta(B, (x, y) => f(x, y, true))]
  },
  borraccia(i) { // acciaio verniciato, il collo nudo, il tappo che è anche tazza; in mano sta a metà
    const v = ['#2f6d8c', '#b5432f', '#d8d3c4', '#3c5a45', '#d59a2b'][i % 5], p = (L) => L.map(([x, y]) => new THREE.Vector2(x, y))
    return [tinta(new THREE.LatheGeometry(p([[0, -0.105], [0.031, -0.105], [0.0345, -0.1], [0.0345, 0.045], [0.031, 0.064], [0.0225, 0.078]]), 22), (x, y) => (y < -0.094 ? '#aab0b4' : v)), tinta(new THREE.LatheGeometry(p([[0.0225, 0.078], [0.0205, 0.082], [0.0205, 0.1], [0.018, 0.102], [0.0165, 0.1], [0.0165, 0.085], [0, 0.084]]), 20), '#c3c8cb'), tinta(new THREE.TorusGeometry(0.0349, 0.0012, 5, 24).rotateX(Math.PI / 2).translate(0, 0.036, 0), '#e6e8e8')]
  },
  panino(i) { // la pagnotta di segale tagliata, lo speck che esce, la carta attorno alla metà che si tiene
    const g = (x, y, z) => 1 + 0.03 * Math.sin(x * 160 + i) * Math.sin(z * 140) , pane = (su) => { const G = new THREE.SphereGeometry(0.048, 26, 14, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.86, su > 0 ? 0.66 : 0.45, 1.25), P = G.attributes.position; for (let k = 0; k < P.count; k++) { const q = g(P.getX(k), 0, P.getZ(k)); P.setXYZ(k, P.getX(k) * q, P.getY(k) * q * su + su * 0.006, P.getZ(k) * q) } if (su < 0) { const X = G.index.array; for (let k = 0; k < X.length; k += 3) { const t = X[k]; X[k] = X[k + 1]; X[k + 1] = t } } G.computeVertexNormals(); return tinta(G, (x, y, z) => (Math.abs(y) < 0.009 ? '#e2c391' : Math.sin(x * 210 + z * 90) > 0.72 ? '#e9dcc2' : su > 0 ? '#8a5a30' : '#9c6b3b')) }
    const carta = new THREE.CylinderGeometry(0.049, 0.036, 0.062, 26, 3, true).rotateX(-Math.PI / 2).scale(0.96, 0.78, 1).translate(0, 0, -0.034), P = carta.attributes.position; for (let k = 0; k < P.count; k++) { const a = Math.atan2(P.getY(k), P.getX(k)); P.setZ(k, P.getZ(k) + 0.005 * Math.sin(a * 7)); P.setX(k, P.getX(k) * (1 + 0.03 * Math.sin(a * 11))) } carta.computeVertexNormals()
    return [pane(1), pane(-1), tinta(new THREE.CylinderGeometry(0.046, 0.047, 0.005, 26).scale(0.9, 1, 1.27).translate(0, 0.003, 0), (x, y, z) => (Math.sin(Math.atan2(z, x) * 9) > -0.2 ? '#a83a38' : '#e8b6a4')), tinta(new THREE.CylinderGeometry(0.047, 0.046, 0.004, 26).scale(0.92, 1, 1.28).translate(0, -0.003, 0), '#e9cf7a'), tinta(carta, '#ece9e1')].map((q) => q.rotateX(0))
  },
}
const DI = { filma: 'telefono', selfie: 'telefono', digita: 'telefono', telefona: 'telefono', legge: 'cartina', beve: 'borraccia', morde: 'panino' }, FORME = new Map(); let mat = null
const forma = (che, i) => { const k = che + (i % 6), G = FORME.get(k); if (G) return G; const g = mergeGeometries(FARE[che](i).map((q) => { for (const a of Object.keys(q.attributes)) if (!['position', 'normal', 'color'].includes(a)) q.deleteAttribute(a); return q })); FORME.set(k, g); return g }
/** La mano è chiusa attorno a qualcosa? (per le dita) */
export const stringe = (nome, lato) => (nome in DI && (lato === 'R' || nome === 'legge' || nome === 'filma') ? (nome === 'legge' ? [0.62, 0.5] : [0.5, 0.42]) : null)

const a = new THREE.Vector3(), b = new THREE.Vector3(), x = new THREE.Vector3(), y = new THREE.Vector3(), z = new THREE.Vector3(), t = new THREE.Vector3(), M = new THREE.Matrix4()
/** Dopo che il corpo è in posa. P: la posa (P.punto), I: gli indici delle ossa, su/fr/sx: i tre versi del busto. */
export function cosaInMano(o, n, P, I, su, fr, sx) {
  const S = o.stile, nome = S?.ultimo?.nome, w = S?.w ?? 0, che = !n.giu && !n.azione && n.stato !== 'scia' ? DI[nome] : null, m = o.inMano
  if (!che || w < 0.25 || o.mix < 0.5) { if (m) m.visible = false; return }
  const g = forma(che, n.i); let q = m; if (!q) { mat ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.05 }); q = o.inMano = new THREE.Mesh(g, mat); q.castShadow = true; q.matrixAutoUpdate = true; o.g.add(q) } if (q.geometry !== g) q.geometry = g; q.visible = true
  const palmo = (i, v) => { P.punto(v, i ? I.R_Hand : I.L_Hand, 0, 0, 0); P.punto(t, i ? I.R_Finger2 : I.L_Finger2, 0, 0, 0); return v.lerp(t, 0.95) }
  P.punto(z, I.Head, 0, 0.06, 0.05); palmo(1, a); if (nome === 'legge' || nome === 'filma') { palmo(0, b); x.subVectors(b, a); a.lerp(b, 0.5) } else x.copy(sx)
  t.copy(z); z.sub(a).normalize() // z: verso gli occhi
  if (nome === 'telefona') { a.addScaledVector(z, 0.02); y.copy(su).addScaledVector(fr, -0.45) } else if (nome === 'beve') { y.copy(t).addScaledVector(fr, 0.1 * o.k).sub(a).normalize(); z.copy(fr) } else y.copy(su)
  if (nome === 'legge') { a.addScaledVector(su, 0.05 * o.k); y.addScaledVector(fr, 0.25) }
  if (nome === 'beve') { x.crossVectors(y, z).normalize(); z.crossVectors(x, y) } else { x.crossVectors(y, z).normalize(); y.crossVectors(z, x) }
  if (nome === 'filma') { t.copy(x); x.copy(y); y.copy(t).negate() } // di traverso, come si filma
  if (nome === 'digita' || nome === 'selfie') a.addScaledVector(y, 0.045 * o.k)
  q.quaternion.setFromRotationMatrix(M.makeBasis(x, y, z)); q.position.copy(a); q.scale.setScalar((0.9 + 0.1 * o.k) * Math.min(1, Math.max(0.01, (w - 0.25) / 0.35)))
}
