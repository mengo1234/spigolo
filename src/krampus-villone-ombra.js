// L'ombra del villone, leggera. La casa a colori resta com'è: qui cambia solo quello che si disegna nella mappa delle ombre.
// Da vicino la fa una copia sola, tutta unita, che sbaglia al massimo di tre centimetri; oltre DA_LONTANO metri la fa una sagoma di duemila triangoli, e oltre FINE nessuno.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { VILLONE } from './krampus-posti.js'
const PI = Math.PI, { sin, cos } = Math
export const DA_LONTANO = 25, FINE = 150
/** Il villone si disegna? Oltre FINE metri niente di niente: colore, forma, ombra, fumi e lumi. `era`: se adesso è acceso (così sul confine non balla). */
export const siVede = (d, era) => d < FINE + (era ? 4 : 0)
const X = 5.2, Z = 3.7, H1 = 3.95, CIMA = 8.85, XC = -0.5, SL = 0.62, SR = 0.60, XP = 3.5, ZP = 6.1, AL = 0.205, PE = 0.31, GIU = -3.6, NG = VILLONE.scalini // le stesse misure di VILLA (krampus-villone.js), che vive nel lavoratore

/** La sagoma: muri, falde, balcone, colonne, scala, torretta, tettoia, camino, corna. Sta sempre un dito dentro le forme vere, così non le macchia. */
export function sagoma() {
  const L = [], scatola = (x0, x1, y0, y1, z0, z1) => L.push(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))
  const spranga = (a, b, r, lati = 5, r1 = r) => { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), l = d.length(); L.push(new THREE.CylinderGeometry(r1, r, l, lati, 1).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())).translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2)) }
  const prisma = (P, z0, z1) => { const s = new THREE.Shape(); P.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); L.push(new THREE.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false }).translate(0, 0, z0)) }
  scatola(-X + 0.05, X - 0.05, GIU, H1, -Z + 0.05, Z - 0.05); prisma([[-X, H1 - 0.1], [X, H1 - 0.1], [X, CIMA - (X - XC) * SR - 0.1], [XC, CIMA - 0.1], [-X, CIMA - (X + XC) * SL - 0.1]], -Z, Z)
  for (const [l, G, S] of [[-1, 5.65, SL], [1, 6.85, SR]]) { const P = (t, y, z) => [XC + l * G * t, CIMA + (z > 0 ? 0.08 : -0.26) - S * G * t + y, z] /* il colmo sale verso la facciata */; const g = new THREE.BufferGeometry(), p = []; for (const [y0, z] of [[-0.02, 0], [0.06, 0]]) for (const t of [0, 1]) for (const q of [-Z - 0.6, Z + 1.7]) p.push(...P(t, y0, q)); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); const I = [0, 1, 3, 0, 3, 2, 4, 7, 5, 4, 6, 7, 0, 4, 5, 0, 5, 1, 2, 3, 7, 2, 7, 6, 0, 2, 6, 0, 6, 4, 1, 5, 7, 1, 7, 3]; g.setIndex(I); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(16), 2)); L.push(g) }
  // portico, balcone, colonne e ringhiera
  scatola(-XP + 0.05, XP - 0.05, GIU, -0.08, Z, ZP - 0.03); scatola(-XP, XP, H1 - 0.03, H1 + 0.01, Z, 5.93); for (const x of [-XP + 0.42, XP - 0.42]) spranga([x, x > 0 ? 0.62 : 0, ZP - 0.42], [x, 3.6, ZP - 0.42], 0.17, 8); spranga([XP - 0.42, 0, ZP - 0.42], [XP - 0.42, 0.6, ZP - 0.42], 0.30, 8)
  for (const z of [ZP - 0.42]) spranga([-XP - 0.3, 3.72, z], [XP + 0.35, 3.72, z], 0.11); scatola(-XP + 0.02, -0.22, 4.84, 4.92, 5.80, 5.88); for (let k = 0; k < 14; k++) spranga([-XP + 0.06 + k * 0.245, H1, 5.85], [-XP + 0.06 + k * 0.245, 4.86, 5.85], k % 13 ? 0.04 : 0.09, 4); for (const y of [4.32, 4.90]) spranga([-0.12, y, 5.85], [XP, y, 5.85], 0.035, 4); for (let k = 0; k < 12; k++) spranga([0.10 + k * 0.298, 3.7, 5.95], [0.10 + k * 0.298, 5.15, 5.95], 0.04, 4); scatola(-2.50, -1.40, 3.35, 4.9, 6.03, 6.05); scatola(1.17, 1.73, H1, 5.35, 4.55, 4.65)
  // la scala, coi fianchi
  prisma([[-ZP, -0.15], [-ZP - NG * PE, -NG * AL - 0.15], [-ZP - NG * PE, GIU], [-ZP, GIU]], -1.8, 1.8); L.at(-1).rotateY(PI / 2); for (const [l, r] of [[-1, 0.05], [1, 0.03]]) { spranga([l * 1.88, 0.85, ZP + 0.1], [l * 1.88, 0.85 - NG * AL, ZP + NG * PE], r, 5); for (let k = 0; k < NG; k += l < 0 ? 1 : 3) spranga([l * 1.88, -k * AL - 0.2, ZP + k * PE], [l * 1.88, (l < 0 ? 0.85 : 1.25) - k * AL, ZP + k * PE], 0.04, 4) }
  // la torretta con la cabina e la cipolla, la tettoia, il camino, i tubi
  const T = VILLONE.torre, Q = VILLONE.tettoia; scatola(T.a - 0.85, T.a + 0.85, GIU, T.alta - 0.1, T.b - 0.85, T.b + 0.85); L.push(new THREE.BoxGeometry(2.10, 2.2, 1.84).translate(0, 1.1, 0).rotateY(T.storta).translate(T.a, T.alta, T.b))
  L.push(new THREE.LatheGeometry([[0, 0], [0.74, 0.05], [0.74, 0.4], [0.98, 0.90], [0.92, 1.20], [0.70, 1.46], [0.20, 1.90], [0.02, 2.55]].map((p) => new THREE.Vector2(...p)), 14).rotateZ(0.10).rotateX(0.05).rotateY(T.storta).translate(T.a + 0.03, T.alta + 2.35, T.b - 0.02))
  prisma([[X, 2.95], [Q.a + Q.w / 2 - 0.02, 2.1], [Q.a + Q.w / 2 - 0.02, GIU], [X, GIU]], Q.b - Q.d / 2 + 0.03, Q.b + Q.d / 2 - 0.03); scatola(2.6 - 0.44, 2.6 + 0.44, GIU, 9.3, -Z - 0.55 - 0.33, -Z - 0.55 + 0.33); spranga([-2.6, 7, -1.5], [-2.6, 9.4, -1.5], 0.12, 6); spranga([-3.1, 6.5, -1.0], [-3.1, 8.6, -1.0], 0.08, 6)
  for (const l of [-1, 1]) { const x = l * 2.45, z = ZP + NG * PE - 0.45, q = l < 0 ? -1.27 : -2.52; scatola(x - 0.28, x + 0.28, GIU, q + 0.62, z - 0.28, z + 0.28); spranga([x, q + 0.6, z], [x, q + 2.0, z], 0.19, 7, 0.09); spranga([x, q + 2.0, z], [x, q + 2.35, z], 0.10, 6) } // le statue
  // le corna e gli sci a corona
  const H = (l, s) => [XC + l * (0.55 + 2.95 * sin(s * 2.0) ** 0.9), CIMA - 0.25 + 2.52 * s ** 1.4 + 0.45 * sin(s * PI), Z + 1.40 - 0.9 * sin(s * 2.4)], R = (s) => 0.33 * (1 - s) ** 0.62 + 0.012; for (const [l, f] of [[-1, 1], [1, 0.92]]) for (let k = 0; k < 9; k++) spranga(H(l, k / 9 * f), H(l, (k + 1) / 9 * f), R(k / 9 * f), 6, R((k + 1) / 9 * f)); for (let k = 0; k < 7; k++) { const g = (k - 3) * 0.20, a = 2.0 - 0.55 * Math.abs(g), x = XC + sin(g) * 0.55, y = CIMA + 0.10 - 0.25 * Math.abs(g); spranga([x, y, Z + 1.43], [x + sin(g) * a, y + cos(g) * a, Z + 1.43], 0.06, 4) }
  for (const g of L) { for (const n of ['normal', 'uv']) g.deleteAttribute(n); if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]) } const g = mergeGeometries(L).translate(0, VILLONE.piano, 0); g.computeBoundingBox(); g.computeBoundingSphere(); return g
}

/** Aggancia l'ombra leggera al villone `R` già montato: `M` è quello che torna `snellisci`. Se un botto apre un muro, l'ombra torna quella dei pezzi veri. */
export function ombraLieve(R, M) {
  const V = M.gruppi.find((q) => q.m.castShadow); if (!V || R.userData.ombraLieve) return; const materia = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), G0 = V.m.geometry, unita = new THREE.BufferGeometry(); for (const a in G0.attributes) unita.setAttribute(a, G0.attributes[a]); unita.setIndex(G0.index); unita.boundingBox = G0.boundingBox; unita.boundingSphere = G0.boundingSphere
  const fa = (g, da, quanti, nome) => { const o = new THREE.Mesh(g, materia); o.name = nome; o.castShadow = true; o.receiveShadow = false; o.raycast = () => {}; o.userData = { breccia: true, senzaUrto: true, fino: true, mio: true, ombra: true }; g.setDrawRange(0, 0); o.onBeforeShadow = () => g.setDrawRange(da, quanti); o.onAfterShadow = () => g.setDrawRange(0, 0); R.add(o); return o } // a colori non disegna niente: si vede solo la sua ombra
  const g = sagoma(), vicina = fa(unita, ...V.V[1], 'ombra-vicina'), lontana = fa(g, 0, g.index.count, 'ombra-lontana'), veri = [...V.L.map((s) => s.m), V.m], passo = M.passo.bind(M); lontana.visible = false; for (const m of veri) m.castShadow = false; let rotta = false
  M.passo = (a, b, chiuso) => { passo(a, b, chiuso); const r = V.L.some((s) => s.m.children.length); if (r !== rotta) { rotta = r; for (const m of veri) m.castShadow = r } let d = 900; for (const s of V.L) d = Math.min(d, s.d); lontana.visible = !r && d > DA_LONTANO - (lontana.visible ? 2 : 0); vicina.visible = !r && !lontana.visible; if (d > FINE) lontana.visible = false; if (d > 90) for (const s of M.pezzi) if (s.m.userData.tipo === 'pesta') s.m.visible = false } // la neve pestata da là non si distingue
  R.userData.ombraLieve = true
}
