// Le cose del lago gelato: lame, mazze, disco, porte, sponde, panche, birilli tirolesi, paletti con la corda. Legno, corda e ferro, fatti in paese: niente marchi.
// Le cose uguali stanno in un disegno solo (una InstancedMesh a tipo); tutto quello che è fermo è una maglia unica.
import * as THREE from 'three'
import { materia, tornio, filo, fondiMaterie, ricco, pezzo, poni, nuvole } from './scultura.js'
import { CAMPO, CORSIE, PICCOLI, corda } from './lago-ghiaccio.js'

const PI = Math.PI, NEVE = (x, y, z) => { const k = 0.86 + 0.1 * nuvole(x * 5, y * 5, z * 5, 3); return [k * 0.94, k * 0.965, k] }, LARICE = '#8a5a34', VECCHIO = '#6e5138', FERRO = { metallo: 1, ruvido: 0.32 }
const neve = (g) => materia(g, NEVE, { tipo: 'pasta', ruvido: 0.92 }), legno = (g, c = LARICE, lungo = 0, scala = 1) => materia(g, c, { tipo: 'legno', ruvido: 0.7, lungo, scala }), ferro = (g, c = '#aeb6bd') => materia(g, c, FERRO)
let SU = null; export const roba = () => (SU ??= ricco())

let lamaG = null
/** Una lama di pattino, dal filo (y = 0) alla suola (y = 5,6 cm); la punta è verso −z, come lo scarpone. */
export function formaLama() {
  if (lamaG) return lamaG; const s = new THREE.Shape(); s.moveTo(-0.142, 0.004); s.quadraticCurveTo(-0.1, 0, 0, 0); s.quadraticCurveTo(0.1, 0, 0.152, 0.009); s.quadraticCurveTo(0.176, 0.02, 0.17, 0.03); s.lineTo(0.12, 0.026); s.lineTo(-0.142, 0.026); s.closePath()
  const l = new THREE.ExtrudeGeometry(s, { depth: 0.0034, bevelEnabled: false, curveSegments: 8 }).translate(0, 0, -0.0017).rotateY(PI / 2), posto = [[0.088, 0.05], [-0.085, 0.045]].map(([z, w]) => ferro(poni(pezzo(0.02, 0.034, w, 0.005), [0, 0.041, -z]), '#7d868e'))
  return (lamaG = fondiMaterie([ferro(l, '#dfe6ea'), ...posto, ferro(poni(pezzo(0.062, 0.005, 0.1, 0.002), [0, 0.0555, -0.088]), '#6c747b'), ferro(poni(pezzo(0.052, 0.005, 0.08, 0.002), [0, 0.0555, 0.085]), '#6c747b')]))
}
export function lamaPattino() { const m = new THREE.Mesh(formaLama(), roba()); m.castShadow = true; m.userData.condivisa = true; return m }

/** La mazza: l'origine è dove la mano alta impugna, l'asta scende lungo −y per `ASTA` metri, la paletta va verso −z. */
export const ASTA = 1.36
export function formaMazza() {
  const p = new THREE.Shape(); p.moveTo(0.012, 0.036); p.quadraticCurveTo(-0.14, 0.03, -0.27, 0.052); p.quadraticCurveTo(-0.315, 0.044, -0.312, 0.004); p.quadraticCurveTo(-0.29, -0.034, -0.24, -0.034); p.lineTo(-0.02, -0.034); p.quadraticCurveTo(0.018, -0.02, 0.012, 0.036)
  const pal = new THREE.ExtrudeGeometry(p, { depth: 0.009, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 1, curveSegments: 6, steps: 1 }).translate(0, 0, -0.0045); { const q = pal.attributes.position; for (let i = 0; i < q.count; i++) { const u = Math.max(0, -q.getX(i) / 0.31); q.setZ(i, q.getZ(i) + 0.022 * u * u) } } pal.rotateY(-PI / 2).translate(0, -ASTA + 0.02, 0)
  const nastro = (y, h, c) => materia(poni(pezzo(0.026, h, 0.034, 0.005), [0, y, 0]), c, { ruvido: 0.9 })
  return fondiMaterie([legno(poni(pezzo(0.021, ASTA + 0.13, 0.029, 0.006), [0, 0.065 - ASTA / 2, 0]), '#b98a54', 1), materia(pal, (x, y, z) => (z < -0.13 ? [0.05, 0.05, 0.055] : [0.6, 0.42, 0.24]), { ruvido: 0.82 }), nastro(0.03, 0.16, '#e9e4d8'), nastro(0.125, 0.018, '#e9e4d8')])
}
/** Il disco: gomma nera, 7,6 cm. */
export const DISCO = { r: 0.038, h: 0.0254 }
export function formaDisco() { return materia(tornio([[0.0005, 0], [0.036, 0], [0.038, 0.002], [0.0372, 0.0055], [0.038, 0.0075], [0.0372, 0.0125], [0.038, 0.018], [0.0372, 0.0205], [0.038, 0.0234], [0.036, 0.0254], [0.0005, 0.0254]], { lati: 36, duro: true }), '#0b0b0d', { ruvido: 0.68 }) }
/** Il birillo tirolese: piastra di ferro e gomma, corpo di legno a campana cerchiato, manico storto. Origine sul ghiaccio. */
export const STOCK = { r: 0.135, massa: 4.6, manico: 0.36 }
export function formaStock(colore) {
  return fondiMaterie([
    materia(tornio([[0.0005, 0], [0.126, 0], [0.135, 0.006], [0.135, 0.021], [0.128, 0.026], [0.0005, 0.026]], { lati: 40, duro: true }), '#26282b', { ruvido: 0.75 }), ferro(tornio([[0.13, 0.024], [0.137, 0.027], [0.137, 0.046], [0.13, 0.05]], { lati: 40, duro: true }), '#8f979d'),
    legno(tornio([[0.129, 0.026], [0.13, 0.05], [0.116, 0.074], [0.086, 0.1], [0.05, 0.122], [0.034, 0.142], [0.024, 0.15], [0.0005, 0.15]], { lati: 40 }), '#7a4a26'), materia(tornio([[0.0885, 0.0985], [0.0905, 0.101], [0.088, 0.104], [0.072, 0.1145], [0.069, 0.114]], { lati: 40 }), colore, { ruvido: 0.5 }),
    legno(filo([[0, 0.14, 0], [0.002, 0.2, 0.002], [0.012, 0.26, 0.012], [0.03, 0.31, 0.03], [0.052, STOCK.manico, 0.052]], 0.0165, 14, 26), '#c08a4e'), materia(filo([[0.022, 0.288, 0.022], [0.03, 0.31, 0.03], [0.05, 0.356, 0.05]], 0.0182, 14, 12), colore, { ruvido: 0.86 })])
}
/** La Daube: il dado di legno a cui si mira. */
export const DAUBE = { r: 0.06, h: 0.055 }
export const formaDaube = () => legno(tornio([[0.0005, 0], [0.055, 0], [0.06, 0.005], [0.06, 0.05], [0.055, 0.055], [0.0005, 0.055]], { lati: 32, duro: true }), '#d8b27a')

// ───────── Quello che sta fermo
/** Il contorno del campo, un punto ogni ~1,1 m, col verso che guarda dentro. */
export function contornoCampo(passo = 1.1) {
  const { a, b, angolo: r } = CAMPO, P = [], A = a - r, B = b - r, metti = (x, z, nx, nz, l) => P.push({ x: x + CAMPO.x, z: z + CAMPO.z, nx, nz, g: Math.atan2(nz, -nx), l })
  for (const [k, cx, cz, lungo] of [[0, A, B, 2 * B], [1, -A, B, 2 * A], [2, -A, -B, 2 * B], [3, A, -B, 2 * A]]) {
    const u = k * PI / 2, c = Math.cos(u), q = Math.sin(u), n = Math.round(lungo / passo), m = Math.round(PI * r / 2 / passo) // il lato dritto che finisce nell'angolo k, poi l'angolo
    for (let i = 0; i < n; i++) { const s = (i + 0.5) / n * lungo - lungo; metti(cx + c * r - q * s, cz + q * r + c * s, -c, -q, lungo / n) }
    for (let i = 0; i < m; i++) { const t = u + (i + 0.5) / m * PI / 2, e = Math.cos(t), w = Math.sin(t); metti(cx + e * r, cz + w * r, -e, -w, PI * r / 2 / m) }
  }
  return P
}
/** Il varco da cui si entra in campo, sul lato della riva. */
export const VARCO = { x: CAMPO.x - CAMPO.a, z: CAMPO.z + 2, largo: 1.5 }
const colpo = (i, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5; return v - Math.floor(v) }
/** Un argine di neve spalata lungo dei punti { x, z, nx, nz } (n = verso l'esterno): una cosa sola, irregolare, che finisce a zero sul ghiaccio. */
export function argine(P, { largo = 0.9, alto = 0.34, chiuso = false, seme = 1, muro = false } = {}) {
  const K = 9, N = P.length, pos = [], uv = [], idx = [], rum = (u, s) => { const i = Math.floor(u), t = u - i, k = t * t * (3 - 2 * t); return colpo(i, s) * (1 - k) + colpo(i + 1, s) * k }
  let L = 0; for (let i = 0; i < N; i++) { const p = P[i], e = P[Math.max(0, i - 1)]; if (i) L += Math.hypot(p.x - e.x, p.z - e.z); const capo = chiuso ? 1 : Math.min(1, Math.min(i, N - 1 - i) / 3), giro = chiuso ? Math.min(1, (N - 1 - i) / 4) : 1, r = (f, s) => rum(L * f, seme + s) * giro + 0.5 * (1 - giro), h = alto * (0.62 + 0.5 * r(0.55, 0) + 0.22 * r(2.1, 1)) * Math.sqrt(capo), w = largo * (0.8 + 0.4 * r(0.8, 2)) * (0.4 + 0.6 * capo)
    for (let k = 0; k <= K; k++) { const u = k / K, prof = muro ? Math.min(1, (1 - u) * 1.5) ** 1.5 * (0.9 + 0.1 * Math.cos(u * 3)) : Math.sin(PI * u) ** 1.25, q = u * w + (muro ? 0 : 0.05 * (rum(L * 1.3, seme + 9) - 0.5)); pos.push(p.x + p.nx * q, prof * h * (1 + 0.16 * (rum(L * 3.1 + k * 1.7, seme + 5) - 0.5) * (k && k < K ? 1 : 0)) - (k === K || (!muro && !k) ? 0.02 : 0), p.z + p.nz * q); uv.push(L, u * w) } }
  for (let i = 0; i < (chiuso ? N : N - 1); i++) for (let k = 0; k < K; k++) { const a = i * (K + 1) + k, b = ((i + 1) % N) * (K + 1) + k; idx.push(a, a + 1, b, b, a + 1, b + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const n = g.attributes.normal; let su = 0; for (let i = 0; i < n.count; i++) su += n.getY(i); if (su < 0) { for (let i = 0; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]]; g.setIndex(idx); g.computeVertexNormals() } return g
}
/** Sponde, porte, panche, paletti e corda. Origine nel mondo, y = 0 sul ghiaccio. */
export function* arredo() {
  const L = [], P = contornoCampo(1.15)
  for (const [i, p] of P.entries()) {
    if (Math.abs(p.x - VARCO.x) < 0.5 && Math.abs(p.z - VARCO.z) < VARCO.largo / 2) continue; const q = (g, y, fuori = 0, t = 0) => poni(g, [p.x - p.nx * fuori, y, p.z - p.nz * fuori], [0, p.g, t])
    L.push(legno(q(pezzo(0.032, 0.155, p.l * 1.02, 0.006), 0.095, 0.016, 0.02 * (colpo(i) - 0.5)), [LARICE, VECCHIO, '#95683f'][i % 3], 3), legno(q(pezzo(0.032, 0.15, p.l * 1.02, 0.006), 0.262, 0.016), [VECCHIO, '#95683f', LARICE][i % 3], 3), legno(q(pezzo(0.032, 0.13, p.l * 1.02, 0.006), 0.412, 0.016), ['#95683f', LARICE, VECCHIO][i % 3], 3), legno(q(pezzo(0.07, 0.024, p.l * 1.01, 0.007), 0.49, 0.024), '#a87a4b', 3), legno(q(pezzo(0.06, 0.5, 0.06, 0.008), 0.245, 0.062), VECCHIO, 2))
    if (i % 12 === 0) yield
  }
  { // fuori la neve spalata fa da spalla, tutta di un pezzo e aperta al varco
    const F = contornoCampo(0.3), nel = (p) => Math.abs(p.x - VARCO.x) < 0.5 && Math.abs(p.z - VARCO.z) < VARCO.largo / 2 + 0.1, i0 = F.findIndex((p, i) => nel(p) && !nel(F[(i + 1) % F.length])), G = [...F.slice(i0 + 1), ...F.slice(0, i0 + 1)].filter((p) => !nel(p)).map((p) => ({ x: p.x - p.nx * 0.09, z: p.z - p.nz * 0.09, nx: -p.nx, nz: -p.nz })); L.push(neve(argine(G, { largo: 0.95, alto: 0.33, muro: true, seme: 3 }))) } yield
  for (const s of [-1, 1]) { const z = CAMPO.z + s * CAMPO.porta, x = CAMPO.x, w = PORTA.largo / 2, h = PORTA.alta, f = PORTA.fonda; L.push(...[-w, w].map((a) => materia(filo([[x + a, 0, z], [x + a, h, z]], 0.028, 14, 6), '#b3202a', { ruvido: 0.42 })), materia(filo([[x - w, h, z], [x + w, h, z]], 0.028, 14, 8), '#b3202a', { ruvido: 0.42 }), ...[-w, w].map((a) => materia(filo([[x + a, h, z], [x + a * 0.96, h * 0.92, z + s * f * 0.45], [x + a * 0.92, 0.03, z + s * f]], 0.014, 8, 14), '#d9dde0', { ruvido: 0.5 })), materia(filo([[x - w * 0.92, 0.03, z + s * f], [x + w * 0.92, 0.03, z + s * f]], 0.014, 8, 6), '#d9dde0', { ruvido: 0.5 }))
    for (let i = 0; i <= 14; i++) { const a = -w + 2 * w * i / 14; L.push(materia(filo([[x + a, h - 0.02, z], [x + a * 0.96, h * 0.6, z + s * f * 0.62], [x + a * 0.92, 0.02, z + s * f]], 0.0028, 4, 8), '#eceae2', { ruvido: 0.9 })) } for (let j = 1; j < 8; j++) { const u = j / 8, y = h * (1 - u), k = f * Math.min(1, u * 1.15); L.push(materia(filo([[x - w * (1 - 0.08 * u), y, z], [x - w * (1 - 0.08 * u), y, z + s * k], [x - w * (1 - 0.08 * u) + 0.05, y, z + s * k], [x + w * (1 - 0.08 * u) - 0.05, y, z + s * k], [x + w * (1 - 0.08 * u), y, z + s * k], [x + w * (1 - 0.08 * u), y, z]], 0.0028, 4, 34), '#eceae2', { ruvido: 0.9 })) } yield }
  const panca = (x, z, g, l = 2.2) => { const q = (geo, a, y, b) => poni(geo, [x + Math.cos(g) * a + Math.sin(g) * b, y, z - Math.sin(g) * a + Math.cos(g) * b], [0, g, 0]); L.push(legno(q(pezzo(l, 0.055, 0.3, 0.012), 0, 0.43, 0), '#9a6b3f', 1), ...[-0.8, 0.8].map((a) => legno(q(new THREE.CylinderGeometry(0.13, 0.145, 0.41, 18), a * l / 2.2, 0.2, 0), VECCHIO, 2)), neve(q(pezzo(l * 0.4, 0.035, 0.2, 0.016), l * 0.27, 0.472, -0.03))) }
  for (const q of PANCHE) panca(q.x, q.z, q.g); yield
  // la cassa dei pattini accanto alla panca, coi pattini appesi per i lacci
  for (const [x, z] of [[NOLEGGIO.x - 0.9, NOLEGGIO.z + 1.7]]) { L.push(...[0.12, 0.36, 0.6].flatMap((y) => [legno(poni(pezzo(0.9, 0.2, 0.024, 0.005), [x, y, z - 0.25]), LARICE, 1), legno(poni(pezzo(0.9, 0.2, 0.024, 0.005), [x, y, z + 0.25]), VECCHIO, 1), legno(poni(pezzo(0.024, 0.2, 0.5, 0.005), [x - 0.44, y, z]), LARICE, 3), legno(poni(pezzo(0.024, 0.2, 0.5, 0.005), [x + 0.44, y, z]), LARICE, 3)])); for (const [i, a] of [-0.3, -0.1, 0.12, 0.3].entries()) { const g = formaLama().clone(); L.push(poni(g, [x + a, 0.55 + 0.02 * i, z + 0.276], [PI / 2 + 0.2 * (colpo(i) - 0.5), 0, PI / 2 * 0 + 0.3 * (colpo(i, 5) - 0.5)])) } }
  // l'angolo dei piccoli: un muretto di neve tutto attorno, lontano dal disco e dai birilli
  { const G = []; for (let i = 0; i <= 90; i++) { const a = PI + 0.32 + i / 90 * (2 * PI - 0.64), c = Math.sin(a), q = Math.cos(a); G.push({ x: PICCOLI.x + c * (PICCOLI.r - 0.45), z: PICCOLI.z + q * (PICCOLI.r - 0.45), nx: c, nz: q }) } L.push(neve(argine(G, { largo: 0.95, alto: 0.5, seme: 21 }))) } yield
  // la corda dei paletti: di là il ghiaccio non è più da pattinare
  let prima = null; for (let z = 432; z <= 499; z += 4.2) { const x = corda(z), h = 0.92 + 0.06 * colpo(z), t = 0.06 * (colpo(z, 2) - 0.5); L.push(legno(poni(new THREE.CylinderGeometry(0.026, 0.032, h, 12), [x, h / 2, z], [t, 0, t]), '#7b5a38', 2), materia(poni(new THREE.CylinderGeometry(0.033, 0.0345, 0.16, 14), [x + t * -0.7, h * 0.86, z + t * 0.7], [t, 0, t]), '#c22a22', { ruvido: 0.7 }), neve(poni(new THREE.SphereGeometry(1, 12, 6, 0, 2 * PI, 0, PI / 2), [x, -0.01, z], [0, 0, 0], [0.17, 0.09, 0.17]))); const su = [x, h * 0.78, z]; if (prima) { const m = [(prima[0] + su[0]) / 2, (prima[1] + su[1]) / 2 - 0.16, (prima[2] + su[2]) / 2]; L.push(materia(filo([prima, m, su], 0.0075, 7, 18), '#c9a26a', { ruvido: 0.95 })); for (const k of [0.3, 0.68]) { const y = m[1] + 0.03; L.push(materia(poni(pezzo(0.004, 0.2, 0.09, 0.001), [prima[0] + (su[0] - prima[0]) * k, y - 0.09, prima[2] + (su[2] - prima[2]) * k], [0.1, 0.3 * (colpo(z, k) - 0.5), 0]), '#d3352b', { ruvido: 0.85 })) } } prima = su } yield
  // le corsie: un cordolo di neve per parte e l'appoggio per il piede
  for (const x of CORSIE.x) { for (const s of [-1, 1]) { const G = []; for (let i = 0; i <= 100; i++) G.push({ x: x + s * (CORSIE.a + 0.05), z: CORSIE.z - CORSIE.b + i * 0.3, nx: s, nz: 0 }); L.push(neve(argine(G, { largo: 0.42, alto: 0.15, seme: x + s }))) } L.push(legno(poni(pezzo(0.5, 0.05, 0.1, 0.012), [x, 0.02, CORSIE.z - 12.55]), VECCHIO, 1), legno(poni(pezzo(0.5, 0.05, 0.1, 0.012), [x, 0.02, CORSIE.z + 12.55]), VECCHIO, 1)) }
  const g = fondiMaterie(L); g.computeBoundingSphere(); const o = new THREE.Mesh(g, roba()); o.castShadow = o.receiveShadow = true; o.name = 'arredo del lago'; return o
}
export const PORTA = { largo: 1.5, alta: 0.92, fonda: 0.62 }
export const NOLEGGIO = { x: 381.6, z: 459.5 }
export const PANCHE = [{ x: 381, z: 459.5, g: PI / 2 }, { x: 383.6, z: 452, g: PI / 2 }, { x: 383.6, z: 448.6, g: PI / 2 }, { x: 406.7, z: 437.6, g: 0 }, { x: 392, z: 476.2, g: PI }]
/** Una vasca di cose uguali. */
export function vasca(scena, g, n, m = roba(), ombra = true) { const o = new THREE.InstancedMesh(g, m, n); o.count = 0; o.frustumCulled = false; o.castShadow = ombra; o.receiveShadow = true; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scena.add(o); return o }
