// Quello che si vede nel Bivio della Ghiandaia. Le regole e la forma della neve stanno in src/bivio-bosco.js.
//   al naso del bosco un palo con due frecce intagliate; ogni linea ha il suo segno: blu le gobbe, arancio il salto, penne azzurre la nascosta
//   il salto ha labbro e bordi tinti e frasche piantate, il passaggio basso ha le frecce blu a terra
//   in fondo alla radura il larice della ghiandaia, con le radici, i lumi, un cerchio di pietre e la ghiandaia vera, che vola via quando arrivi
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { doppio, fondi, grumo, metti, pannello, solido, stampa, striscia, tinto, zona } from './oggetti.js'
import { cumulo, lanterna, tronco, vernicia } from './percorsi-porte.js'
import { sasso } from './scorza.js'
import { duefacce, F, filo, fondiForme, fondiMaterie, materia, pezzo, poni, ricco, scolpisci, tornio, velo } from './scultura.js'
import { accendi } from './lumi.js'
import { TESORI } from './progressi.js'
import { medagliePremio } from './monete.js'
import { BIVIO, cervello, intralci, largoPalo, monete, pali } from './bivio-bosco.js'

const PI = Math.PI, caso = (n) => { const v = Math.sin(n * 91.7 + 13.1) * 43758.5453; return v - Math.floor(v) }, limita = (v, a, b) => Math.min(b, Math.max(a, v)), liscio = (a, b, x) => { const t = limita((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const v3 = (a) => new THREE.Vector3(...a), sciolta = (g) => (g.index ? g.toNonIndexed() : g)
export const TINTE = { morbida: '#2f6fd0', tecnica: '#e2701c', nascosta: '#4aa8ea' }

// ───────── Legno vivo, corde, penne
/** Un fusto che segue una curva e cambia grossezza come vuoi: radici, rami, bastoni. r(v, angolo) in metri. */
function vivo(punti, r, seme = 1, lati = 10, giri = 12, { colore = '#6d5546', neve = true } = {}) {
  const c = new THREE.CatmullRomCurve3(punti.map(v3), false, 'centripetal'), L = c.getLength(), f = c.computeFrenetFrames(giri, false), p = new THREE.Vector3(), z = caso(seme) * 9, scuro = new THREE.Color(colore), k0 = 0.88 + 0.24 * caso(seme + 5)
  const g = velo((u, v) => { const i = Math.round(v * giri), a = u * PI * 2, R = r(v, a) * (1 + 0.05 * Math.sin(a * 2 + seme) + 0.035 * Math.sin(a * 3 + v * 9 + seme)); c.getPoint(v, p); return [0, 1, 2].map((q) => p.getComponent(q) + (f.normals[i].getComponent(q) * Math.cos(a) + f.binormals[i].getComponent(q) * Math.sin(a)) * R) }, lati, giri)
  const uv = g.attributes.uv, n = uv.count, S = new Float32Array(n * 4), C = new Float32Array(n * 3), t = new THREE.Color()
  for (let i = 0; i < n; i++) { const u = uv.getX(i), v = uv.getY(i); S.set([v * L, Math.abs((2 * u) % 2 - 1) * PI * r(v, u * PI * 2), z, neve ? 1.5 : 1], i * 4); t.copy(scuro).multiplyScalar(k0 * (0.86 + 0.22 * v)).toArray(C, i * 3) }
  g.setAttribute('scorza', new THREE.BufferAttribute(S, 4)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.deleteAttribute('uv'); return sciolta(g)
}
/** Una legatura di corda attorno a c: giri stretti e un capo che pende. asse = dove corre il palo legato, r = due raggi se sotto ci sono due legni affiancati. */
function legatura(c, asse, [ra, rb], giri = 5, corda = 0.014, seme = 1) {
  const t = v3(asse).normalize(), a = new THREE.Vector3().crossVectors(t, Math.abs(t.y) > 0.8 ? v3([0, 0, 1]) : v3([0, 1, 0])).normalize(), b = new THREE.Vector3().crossVectors(t, a), P = [], n = giri * 12
  for (let i = 0; i <= n; i++) { const w = i / 12 * 2 * PI, s = (i / n - 0.5) * giri * corda * 2.1 + 0.004 * Math.sin(i * 2.3 + seme); P.push(v3(c).addScaledVector(a, Math.cos(w) * ra).addScaledVector(b, Math.sin(w) * rb).addScaledVector(t, s)) }
  const giro = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), n, corda, 4), e = P[n], capo = filo([[e.x, e.y, e.z], [e.x + 0.02, e.y - 0.07, e.z + 0.015], [e.x + 0.005, e.y - 0.2 - 0.08 * caso(seme), e.z + 0.03]], corda * 0.8, 5, 6)
  return [giro, capo].map((g) => tinto(g, (x, y, z) => (Math.sin((x + y * 1.3 + z) * 210) > 0.2 ? '#b89c68' : '#8d7447')))
}
/** La remigante della ghiandaia: rachide, due vessilli di larghezza diversa, barre azzurre e nere, qualche barba spezzata. Lunga k metri, punta in su. */
function penna(k, seme = 1) {
  const curva = (v) => 0.10 * v * v, L = (v) => (0.16 + 0.84 * liscio(0.1, 0.34, v)) * Math.sqrt(Math.max(0, 1 - liscio(0.72, 1, v) ** 2 * 0.98)), strappo = [0.38 + 0.2 * caso(seme), 0.62 + 0.2 * caso(seme + 2)]
  const lama = velo((u, v) => { const lato = u < 0.42 ? -1 : 1, q = u < 0.42 ? 1 - u / 0.42 : (u - 0.42) / 0.58, w = (lato < 0 ? 0.062 : 0.105) * L(v) * q, rotta = q > 0.5 ? strappo.reduce((m, s) => m - 0.5 * Math.exp(-(((v - s) * 60) ** 2)) * (caso(seme + s * 9) > 0.5 ? 1 : 0.4), 1) : 1; const y = 0.16 + 0.84 * v + 0.05 * q * (1 - v * 0.6); return [(lato * w * rotta + curva(v)) * k, y * k, (-0.03 * q * q + 0.012 * Math.sin(v * 40) * q * q * 0.4) * k] }, 8, 34, false)
  const barre = (x, y) => { const v = (y / k - 0.16) / 0.84; if (v < 0.13) return '#c9ccd2'; if (v > 0.93) return '#12192b'; const b = (v * 15 + 0.6 * Math.abs(x / k - curva(v)) * 9) % 1; return b < 0.36 ? '#141d33' : b < 0.5 ? '#2f74c4' : b < 0.8 ? '#4fb2f0' : '#cfeaf9' }
  lama.deleteAttribute('uv'); const rachide = velo((u, v) => { const a = u * PI * 2, r = 0.0105 * (1 - 0.82 * v) * k; return [curva(Math.max(0, (v - 0.14) / 0.86)) * k + Math.cos(a) * r, v * 0.98 * k, Math.sin(a) * r + 0.002 * k] }, 6, 14)
  return [tinto(duefacce(lama), barre), tinto(rachide, (x, y) => (y < 0.2 * k ? '#efe8da' : '#8d8276'))]
}
/** Una frasca d'abete piantata nella neve: rametti piatti, aghi veri uno per uno, neve rimasta sopra. */
function frasca(alto, seme) {
  const P = [], N = [], C = [], c = new THREE.Color(), verdi = ['#1c4529', '#28593a', '#3d7a4a', '#5a9560'], asse = (v) => [0.10 * v * v * alto, v * alto, 0], tri = (a, b, d, col) => { for (const g of [[a, b, d], [a, d, b]]) for (const q of g) { P.push(...q); N.push(0.25, 0.9, 0.2); c.set(col).toArray(C, C.length) } }
  const ramo = (o, dir, L, k) => { const n = Math.round(L / 0.03); for (let i = 1; i <= n; i++) { const t = i / n, p = [o[0] + dir[0] * L * t, o[1] + dir[1] * L * t - 0.12 * L * t * t, o[2] + dir[2] * L * t], a = 0.095 * (1 - 0.5 * t) * (0.8 + 0.4 * caso(i + k)), bianco = caso(i * 3 + k) > 0.8; for (const l of [-1, 1]) for (const su of [0.25, 0.75]) tri([p[0] - dir[0] * 0.006, p[1] - 0.011, p[2]], [p[0] + dir[0] * 0.012, p[1] + 0.011, p[2]], [p[0] + dir[0] * a * 0.7 - l * dir[2] * a, p[1] + dir[1] * a * 0.6 + su * a * 0.6, p[2] + dir[2] * a * 0.7 + l * dir[0] * a + (dir[2] ? 0 : l * a * 0.2)], bianco && su > 0.5 ? '#eef4fc' : verdi[(i + k) % 4]) } }
  for (let j = 0; j < 15; j++) { const v = 0.14 + j * 0.053, L = alto * 0.6 * (1 - v * 0.74), g = j * 2.4 + seme; ramo(asse(v), [Math.cos(g) * 0.82, 0.55, Math.sin(g) * 0.82], L, j * 7 + seme) } ramo(asse(0.72), [0.2, 0.97, 0.1], alto * 0.34, 90 + seme)
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3))
  return [g, vivo([[-0.01, -0.3, 0], asse(0.4), asse(0.9)], (v) => 0.014 * (1.2 - v), seme, 6, 5, { neve: false })]
}
/** Una borchia di ferro battuto. */
const borchia = ([x, y, z], avanti = -1, r = 0.024) => tinto(metti(tornio([[r, 0], [r * 0.96, r * 0.3], [r * 0.6, r * 0.62], [0.0005, r * 0.72]], { lati: 9, giri: 5 }), [x, y, z], [avanti * PI / 2, 0, 0]), '#2c2f35')

// ───────── Le frecce intagliate
const FIGURE = {
  gobbe: (x) => { x.lineWidth = 9; x.beginPath(); for (let i = 0; i <= 60; i++) x[i ? 'lineTo' : 'moveTo'](8 + i * 1.33, 46 - 13 * Math.sin(i / 60 * PI * 5 - 0.6)); x.stroke() },
  salto: (x) => { x.beginPath(); x.moveTo(6, 68); x.quadraticCurveTo(38, 66, 50, 36); x.lineTo(50, 68); x.closePath(); x.fill(); x.lineWidth = 7; x.setLineDash([9, 8]); x.beginPath(); x.moveTo(52, 26); x.quadraticCurveTo(72, 8, 88, 50); x.stroke(); x.setLineDash([]) },
  basso: (x) => { x.lineWidth = 9; x.beginPath(); x.moveTo(8, 46); x.lineTo(72, 46); x.stroke(); x.beginPath(); x.moveTo(62, 26); x.lineTo(88, 46); x.lineTo(62, 66); x.closePath(); x.fill() },
}
const dipinto = (figura, testo, tinta) => zona(`bivio-${figura}`, 330, 92, (x, w, h) => { // vernice a mano: fondo colorato consumato ai bordi, lettere chiare, scrostature
  x.fillStyle = tinta; x.beginPath(); x.roundRect?.(3, 5, w - 6, h - 10, 10); x.fill(); x.fillStyle = x.strokeStyle = '#f6efdc'; x.lineCap = x.lineJoin = 'round'; x.save(); x.translate(14, 3); FIGURE[figura](x); x.restore()
  x.font = '800 60px "Barlow Condensed", sans-serif'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(testo, 122, h / 2 + 3, w - 142)
  x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 190; i++) { const a = caso(i), b = caso(i + 300), bordo = Math.min(a, 1 - a, b, 1 - b) < 0.09 ? 2.2 : 1; x.fillStyle = `rgba(0,0,0,${0.35 + 0.6 * caso(i + 9)})`; x.beginPath(); x.ellipse(a * w, b * h, (1 + 4 * caso(i + 70)) * bordo, 0.6 + 0.9 * caso(i + 5), 0, 0, 7); x.fill() } x.globalCompositeOperation = 'source-over' })
/** Un'asse a punta di freccia, verso +1 = a sinistra di chi arriva: spessore, spigoli smussati, vena, neve sul filo di sopra. Il davanti guarda chi arriva (z negativo). */
function freccia(S, T, [x, y, z], verso, figura, testo, tinta, seme) {
  const w = 1.5, h = 0.42, d = 0.055, f = new THREE.Shape(); [[-0.06, -h / 2], [w - 0.24, -h / 2 + 0.008], [w, 0.01], [w - 0.25, h / 2], [-0.05, h / 2 - 0.012], [-0.085, 0.05], [-0.04, -0.03]].forEach(([a, b], i) => f[i ? 'lineTo' : 'moveTo'](a * verso, b)); f.closePath()
  const g = sciolta(new THREE.ExtrudeGeometry(f, { depth: d - 0.02, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.01, bevelSegments: 2, steps: 1 }).translate(-0.32 * verso, 0, -d / 2 + 0.01)), p = g.attributes.position, Q = new Float32Array(p.count * 4); for (let i = 0; i < p.count; i++) Q.set([p.getX(i), p.getY(i) + p.getZ(i), seme * 1.7, 4.5], i * 4)
  g.setAttribute('scorza', new THREE.BufferAttribute(Q, 4)); const asse = tinto(g, '#7a5433'), gira = -0.13 * verso, L = [asse]
  for (let k = 0; k < 4; k++) L.push(tinto(metti(grumo(0.07, 0.12, seme + k, 12), [(-0.2 + k * 0.32) * verso, h / 2 + 0.01, 0], [0, 0, 0], [2.9, 0.42 + 0.2 * caso(seme + k), 0.72]), '#f4f8fe')) // la neve posata sul filo
  for (const q of [-1, 1]) L.push(borchia([0, q * 0.1, -d / 2 - 0.002]))
  for (const o of L) S.push(metti(o, [x, y, z], [0, gira, 0])); T.push(metti(pannello(dipinto(figura, testo, tinta), 1.1, 0.31, [(w / 2 - 0.44) * verso, 0, -d / 2 - 0.006], PI), [x, y, z], [0, gira, 0]))
}

// ───────── Il campanaccio
let METALLO = null
const metallo = () => (METALLO ??= ricco({ side: THREE.DoubleSide }))
/** Di lamiera ripiegata, bruno nei solchi e lucido dove batte, col collare di cuoio e la fibbia. L'origine è il centro della stanga a cui è appeso. */
function campanaccio(R) {
  const bronzo = (x, y, z) => { const v = (y + 1.12) / 0.56, orlo = liscio(0.1, 0, v), n = Math.sin(x * 31 + y * 17) * Math.sin(z * 27 - y * 23), verde = limita((Math.sin(x * 13 + z * 19) * 0.5 + n * 0.5 - 0.25) * 1.2, 0, 0.55) * liscio(0.35, 0.95, v); return new THREE.Color('#a5732a').lerp(new THREE.Color('#e3b75a'), orlo).lerp(new THREE.Color('#5e7d62'), verde).multiplyScalar(0.86 + 0.14 * n).toArray() }
  const lamiera = (y) => { const P = [[-1.12, 0.29], [-1.03, 0.262], [-0.9, 0.236], [-0.74, 0.205], [-0.61, 0.165]], i = Math.max(0, Math.min(3, P.findIndex((p, k) => k < 4 && y <= P[k + 1][0]))), [a, r] = P[i], [b, q] = P[i + 1]; return (r + (q - r) * (y - a) / (b - a)) * 1.1 }
  const corpo = tornio([[0.275, -1.12], [0.292, -1.105], [0.262, -1.03], [0.236, -0.9], [0.246, -0.885], [0.232, -0.865], [0.205, -0.74], [0.214, -0.725], [0.198, -0.705], [0.165, -0.61], [0.10, -0.565], [0.004, -0.555]], { lati: 30, giri: 40, storto: (a, v, r) => r * (1 + 0.1 * Math.cos(2 * a) + 0.008 * Math.sin(a * 9 + v * 20)) }), dentro = tornio([[0.27, -1.115], [0.225, -0.95], [0.18, -0.7], [0.004, -0.585]], { lati: 20, giri: 8, storto: (a, v, r) => r * (1 + 0.1 * Math.cos(2 * a)) })
  const ferro = { metallo: 0.7, ruvido: 0.5 }, cuoio = { ruvido: 0.72 }, scuro = '#4a2b17', L = [materia(corpo, bronzo, { metallo: 0.85, ruvido: 0.36 }), materia(dentro, '#4d3a1c', { metallo: 0.6, ruvido: 0.7 })]
  L.push(materia(filo([[-0.075, -0.575, 0], [-0.07, -0.5, 0], [0, -0.465, 0], [0.07, -0.5, 0], [0.075, -0.575, 0]], 0.014, 8, 18), '#4b4d52', ferro)) // il ponticello
  for (const l of [-1, 1]) for (let k = 0; k < 4; k++) L.push(poni(materia(tornio([[0.013, 0], [0.011, 0.006], [0.0004, 0.009]], { lati: 8, giri: 4 }), '#d9b467', { metallo: 0.85, ruvido: 0.4 }), [l * (lamiera(-0.66 - k * 0.1) - 0.002), -0.66 - k * 0.1, 0], [0, 0, -l * PI / 2])) // i ribattini della piega
  const anello = tornio([[R, -0.05], [R + 0.016, -0.046], [R + 0.016, 0.046], [R, 0.05], [R - 0.003, 0], [R, -0.05]], { lati: 28, duro: true }).rotateZ(PI / 2); L.push(materia(anello, scuro, cuoio))
  L.push(poni(materia(pezzo(0.085, 0.36, 0.016, 0.005), scuro, cuoio), [0, -R - 0.17, 0.012]), poni(materia(pezzo(0.075, 0.3, 0.014, 0.005), '#5e381f', cuoio), [0.004, -R - 0.15, -0.01], [0.05, 0, 0.03]))
  const y = -R - 0.13; L.push(materia(filo([[-0.056, y - 0.04, -0.024], [-0.056, y + 0.04, -0.024], [0.056, y + 0.04, -0.024], [0.056, y - 0.04, -0.024], [-0.056, y - 0.04, -0.024]], 0.0075, 6, 28), '#c79c48', { metallo: 0.85, ruvido: 0.35 }), materia(filo([[0, y - 0.036, -0.026], [0.002, y + 0.04, -0.034]], 0.006, 6, 4), '#c79c48', ferro))
  for (let k = 0; k < 7; k++) for (const l of [-1, 1]) L.push(poni(materia(pezzo(0.003, 0.018, 0.003, 0.001), '#d6bd8c', cuoio), [l * 0.034, -R - 0.03 - k * 0.045, -0.018])) // la cucitura
  L.push(materia(filo([[0, -0.6, 0], [0.006, -0.85, 0], [0, -1.07, 0]], 0.012, 7, 8), '#3a3d43', ferro), poni(materia(tornio([[0.0005, -0.075], [0.04, -0.062], [0.05, -0.03], [0.032, 0.015], [0.012, 0.045]], { lati: 14 }), '#3a3d43', ferro), [0, -1.12, 0])) // il battacchio
  const m = new THREE.Mesh(fondiMaterie(L), metallo()); m.castShadow = m.receiveShadow = true; return m
}

// ───────── La ghiandaia
function ghiandaia() {
  const G = new THREE.Group(), corpo = scolpisci(fondiForme([F.uovo([0, 0, 0], [0.062, 0.062, 0.105]), F.uovo([0, 0.062, 0.095], [0.045, 0.043, 0.05]), F.osso([0, 0.02, 0.03], [0, 0.055, 0.08], 0.05, 0.042), F.osso([0, -0.005, -0.08], [0, 0.0, -0.15], 0.038, 0.018)], 0.03), [-0.09, -0.09, -0.19], [0.09, 0.13, 0.17], 0.0125)
  const manto = (x, y, z) => { if (z > 0.1 && z < 0.135 && y < 0.052 && Math.abs(x) > 0.017) return '#14141a'; if (z > 0.1 && y < 0.04 && Math.abs(x) <= 0.02) return '#efe9e2'; if (y > 0.088 && z > 0.07) return Math.sin(z * 520) * Math.sin(x * 420) > 0.1 ? '#2a2426' : '#d9cfc8'; if (z < -0.1) return '#f4f2ee'; return y < -0.03 ? '#cfa794' : '#b17f69' }
  const L = [materia(corpo, manto, { tipo: 'pasta', ruvido: 0.86 })], becco = '#26262b'
  L.push(poni(materia(tornio([[0.014, 0], [0.0115, 0.018], [0.006, 0.034], [0.0004, 0.042]], { lati: 10 }), becco, { ruvido: 0.4 }), [0, 0.056, 0.138], [PI / 2 + 0.12, 0, 0]))
  for (const l of [-1, 1]) L.push(poni(materia(tornio([[0.0004, -0.008], [0.0075, 0], [0.0004, 0.008]], { lati: 10 }), '#bfe0ee', { ruvido: 0.15 }), [l * 0.037, 0.072, 0.118]), poni(materia(tornio([[0.0004, -0.005], [0.0045, 0], [0.0004, 0.005]], { lati: 8 }), '#08080a', { ruvido: 0.1 }), [l * 0.0425, 0.0725, 0.1205]))
  const penne = (lungo, largo, n, tinta, apri) => velo((u, v) => { const a = (u - 0.5) * apri, orlo = 1 - 0.09 * Math.abs(Math.sin(u * PI * n)) * v; return [Math.sin(a) * lungo * v * orlo + (u - 0.5) * largo * (1 - v), 0.004 * Math.cos(u * PI * n * 2) * v, -Math.cos(a) * lungo * v * orlo] }, n * 4, 6, false)
  L.push(poni(materia(penne(0.16, 0.03, 6, 0, 0.55), (x, y, z) => (z > -0.02 ? '#f4f2ee' : '#17171c'), { ruvido: 0.7, doppio: true }), [0, 0.006, -0.13]))
  const zampe = []; for (const l of [-1, 1]) { zampe.push(materia(filo([[l * 0.024, -0.05, 0.005], [l * 0.026, -0.085, 0.0], [l * 0.026, -0.115, 0.012]], 0.0045, 6, 6), '#a07a62', { ruvido: 0.6 })); for (const q of [-0.4, 0, 0.4, PI]) zampe.push(materia(filo([[l * 0.026, -0.115, 0.012], [l * 0.026 + Math.sin(q) * 0.02, -0.112, 0.012 + Math.cos(q) * 0.02], [l * 0.026 + Math.sin(q) * 0.03, -0.124, 0.012 + Math.cos(q) * 0.028]], 0.0035, 5, 4), '#a07a62', { ruvido: 0.6 })) }
  const tinta = (u, v) => (v < 0.24 ? '#a97a66' : v < 0.46 && u < 0.4 ? (Math.floor(v * 60) % 3 === 0 ? '#10182c' : Math.floor(v * 60) % 3 === 1 ? '#3f9fe8' : '#bfe4f8') : v < 0.62 && u > 0.35 ? '#f2f0ec' : '#1a1a20')
  /** L'ala aperta: dalla spalla verso +x, il davanti è z+. */
  const ala = (l) => { const g = velo((u, v) => { const corda = 0.125 * (1 - 0.28 * v) * (1 - 0.75 * liscio(0.82, 1, v)), dita = v > 0.55 ? 0.02 * Math.abs(Math.sin(v * 40)) * u : 0.006 * Math.abs(Math.sin(v * 50)) * u; return [l * v * 0.3, 0.03 * Math.sin(v * PI * 0.8) - 0.018 * u * u, 0.045 - 0.03 * v * v - u * (corda - dita)] }, 12, 30, false), U = g.attributes.uv.array.slice(), n = U.length / 2; let i = 0; const m = materia(g, () => { const q = (i++ % n) * 2; return tinta(U[q], U[q + 1]) }, { ruvido: 0.75, doppio: false }); return m }
  const chiusa = (l) => { const g = velo((u, v) => { const a = -0.7 + u * 1.7, r = 0.079 - 0.03 * v * v; return [l * Math.cos(a) * r * (1 - 0.35 * v), Math.sin(a) * r * (1 - 0.3 * v) + 0.012, 0.075 - v * 0.215] }, 10, 24, false), U = g.attributes.uv.array.slice(), n = U.length / 2; let i = 0; return materia(g, () => { const q = (i++ % n) * 2, u = U[q], v = U[q + 1]; return v < 0.3 ? '#a97a66' : u < 0.45 && v < 0.62 ? (Math.floor(v * 50) % 3 === 0 ? '#10182c' : Math.floor(v * 50) % 3 === 1 ? '#3f9fe8' : '#bfe4f8') : u > 0.5 && v < 0.66 ? '#f2f0ec' : '#1a1a20' }, { ruvido: 0.75 }) }
  const maglia = (g) => { const m = new THREE.Mesh(g, metallo()); m.castShadow = true; return m }, posata = maglia(fondiMaterie([chiusa(-1), chiusa(1), ...zampe])), ali = [-1, 1].map((l) => { const o = new THREE.Group(); o.position.set(l * 0.04, 0.035, 0); o.add(maglia(ala(l))); return o })
  G.add(maglia(fondiMaterie(L)), posata, ...ali); for (const a of ali) a.visible = false; G.scale.setScalar(1.7); return Object.assign(G, { posata, ali })
}

// ───────── Le tracce: due solchi sottili per chi è passato, solo lungo le linee
function solchi(T, altezza, V, id, da, a, scarti, tinta = [0.16, 0.24, 0.40], forza = 0.34) {
  const passo = 1.1, n = Math.floor((a - da) / passo)
  for (const [k, sc] of scarti.entries()) for (const sci of [-0.13, 0.13]) { const base = T.pos.length / 3
    for (let i = 0; i <= n; i++) { const s = da + i * passo, d = sc + 0.5 * Math.sin(s / 11 + k * 2.1) + 0.22 * Math.sin(s / 4.7 + k) + sci, f = forza * liscio(0, 8, s - da) * liscio(0, 8, a - s) * (0.75 + 0.25 * Math.sin(s * 0.7 + k * 3)); for (const [w, o] of [[-0.075, 0], [-0.02, 1], [0.03, 0.8], [0.075, 0]]) { const p = V.su(id, s, d + w); T.pos.push(p.x, altezza(p.x, p.z) + 0.035, p.z); T.col.push(...tinta, f * o) } }
    for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const p = base + i * 4 + j; T.idx.push(p, p + 1, p + 4, p + 1, p + 5, p + 4) } }
}

export function creaBivio(K) {
  const { V, G, altezza } = K, zone = {}, zona3 = (n) => (zone[n] ??= { grossi: [], fini: [] }), tele = [], dipinti = [], T = { pos: [], col: [], idx: [] }; V.monete.push(...monete(V)); V.ostacoli.push(...intralci(V))
  /** Mette dei pezzi fatti nel sistema di chi arriva (x a sinistra, y su, z avanti) nel punto p della neve. */
  const posa = (L, p, dove, su = 0) => { const y = altezza(p.x, p.z) + su, g = Math.atan2(p.tx, p.tz); for (const o of L) dove.push(metti(sciolta(o), [p.x, y, p.z], [0, g, 0])) }, piede = (r, seme) => [cumulo(r, [0, 0.02, 0], 0.42, seme)]
  const suolo = (p) => (x, z) => altezza(p.x + p.tz * x + p.tx * z, p.z - p.tx * x + p.tz * z) - altezza(p.x, p.z)

  solchi(T, altezza, V, 'morbida', 4, V.lunga - 8, [0.9, -1.1]); solchi(T, altezza, V, 'tecnica', 30, V.lunga - 20, [0.6, -1.4]); solchi(T, altezza, V, 'nascosta', BIVIO.penne[0], 156, [0.1])
  { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(T.pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(T.col, 4)); g.setIndex(T.idx); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 })); m.renderOrder = 1; G.add(m) }

  /** Una lanterna appesa nel punto (x, su, z) di chi arriva: di giorno è solo ferro e vetro, di notte schiarisce la neve attorno. */
  const appendi = (p, [x, y, z], dove, k = 1.1, raggio = 7, forza = 1.5) => { const q = { solidi: [], teli: [] }; lanterna(q, [x, y, z], '#ffd27a', k); posa(q.solidi, p, dove); const g = new THREE.Group(); g.position.set(p.x, altezza(p.x, p.z), p.z); g.rotation.y = Math.atan2(p.tx, p.tz); g.add(new THREE.Mesh(mergeGeometries(q.teli), stampa())); accendi(g, [[x, y - 0.2, z, raggio, '#ffc46a', { forza }]]); G.add(g) }

  // il naso del bosco: il palo delle due frecce, coi sassi al piede
  { const p = V.posto(...BIVIO.cartello), L = [tronco([0, -0.6, 0], [0.06, 5.0, 0], 0.16, 4, false, 14), cumulo(0.24, [0.06, 5.01, 0], 0.62, 3), ...piede(0.62, 8)], t = []
    for (let k = 0; k < 5; k++) L.push(sasso(0.15 + 0.06 * caso(k), [Math.cos(k * 1.3) * 0.36, 0.05, Math.sin(k * 1.3) * 0.36], k + 5))
    const K = 1.7, G1 = [], T1 = []; freccia(G1, T1, [0, 0, 0], 1, 'salto', 'SALTO', TINTE.tecnica, 3); freccia(G1, T1, [0, -0.52, 0], -1, 'gobbe', 'GOBBE', TINTE.morbida, 6); for (const [da, a] of [[G1, L], [T1, t]]) for (const g of da) a.push(metti(g, [0.03, 3.62, -0.2], [0, 0, 0], [K, K, K])) // grandi e sopra la testa di chi scia: si leggono da 30 m, anche con lo sciatore davanti
    L.push(...legatura([0.04, 3.18, 0], [0, 1, 0], [0.17, 0.17], 5, 0.015, 2), tronco([0, 4.72, 0], [0.12, 4.84, -0.95], 0.05, 9, false, 8)); posa(L, p, zona3('naso').grossi); appendi(p, [0.12, 4.36, -0.84], zona3('naso').grossi, 1.05, 9); posa(t, p, tele) }
  // il segno di ogni linea: paletti scortecciati con la testa del suo colore, sui due lati dell'imbocco e poi radi
  const paletto = (id, s, l, k) => { const p = V.su(id, s, l), L = [vivo([[0, -0.35, 0], [0.012, 0.6, 0.01], [0, 1.45, 0]], (v) => 0.042 - 0.008 * v, k, 9, 6, { colore: '#b98f5f', neve: false }), tinto(tornio([[0.0365, 1.13], [0.0385, 1.135], [0.0375, 1.43], [0.031, 1.462], [0.0005, 1.468]], { lati: 12, giri: 12, storto: (a, v, r) => r * (1 + 0.03 * Math.sin(a * 3 + k)) }), (x, y) => (y > 1.2 && y < 1.26 ? '#f4efe2' : TINTE[id])), tinto(metti(grumo(0.05, 0.1, k, 12), [0, 1.475, 0], [0, 0, 0], [1, 0.6, 1]), '#f5f8fe'), cumulo(0.17, [0, 0, 0], 0.45, k)]; if (V.ostacoli.every(([x, z, r]) => Math.hypot(x - p.x, z - p.z) > r + 0.5)) posa(L, p, zona3(s < 100 ? 'naso' : s < 260 ? 'salto' : 'dopo').fini) }
  for (const [id, P] of [['morbida', [58, 68, 170, 188, 352, 362]], ['tecnica', [58, 68, 168, 352, 362]]]) for (const [i, s] of P.entries()) for (const l of [-1, 1]) { const p = V.ramo[id].f(s) + l * 4.4; if (V.attivi(s).every((R) => R.id === id || Math.abs(p - R.f(s)) > 4)) paletto(id, s, l * 4.4, i * 2 + l + 5) }
  // la nascosta non ha paletti: bastoni di nocciolo con legata una penna azzurra, sul lato di fuori finché le due linee sono vicine
  { const [a, b] = BIVIO.penne; for (let s = a, i = 0; s <= b; s += 6, i++) { const altra = V.ramo.nascosta.f(s) + 2.75 - V.ramo.morbida.f(s), l = i % 2 && Math.abs(altra) > 3.4 ? 3 : -3, k = i * 3 + 2, L = [vivo([[0, -0.3, 0], [0.02, 0.4, 0.015], [-0.01, 0.86, 0]], (v) => 0.019 - 0.005 * v, k, 7, 6, { colore: '#8a6a4b', neve: false }), ...legatura([0, 0.74, 0], [0, 1, 0], [0.025, 0.025], 5, 0.006, k), cumulo(0.13, [0, 0, 0], 0.5, k)]
      L.push(...penna(0.85, k).map((g) => metti(g, [0.022, 0.62, -0.012], [-0.12, 0.35 * Math.sin(k), l > 0 ? -0.4 : 0.4]))); posa(L, V.su('nascosta', s, l), zona3('penne').fini) } }

  // il salto: il labbro e i due bordi tinti d'arancio, frasche d'abete fra la rampa e il passaggio basso, frecce blu in basso, un cartello per parte
  { const J = BIVIO.salto, riga = (da, a, d0, d1, w, colore) => { const A = [], B = [], n = Math.max(1, Math.ceil(Math.hypot(a - da, d1 - d0) / 0.45)), lungo = a - da > Math.abs(d1 - d0); for (let i = 0; i <= n; i++) { const s = da + (a - da) * i / n, d = d0 + (d1 - d0) * i / n, p = V.su('tecnica', s - (lungo ? 0 : w), d - (lungo ? w : 0)), q = V.su('tecnica', s + (lungo ? 0 : w), d + (lungo ? w : 0)); A.push([p.x, p.z]); B.push([q.x, q.z]) } dipinti.push(striscia(altezza, A, B, colore, 0.05)) }
    riga(J.labbro - 0.62, J.labbro - 0.62, 0.7, 5, 0.3, TINTE.tecnica); // il labbro sta spesso all'ombra del bosco: si legge dalla tinta piena, dalle punte che ci corrono incontro e dalla banderuola, non dalla luce
    for (const s of [J.labbro - 7.5, J.labbro - 5, J.labbro - 2.7]) for (const l of [-1, 1]) riga(s, s + 0.8, J.lato + 0.25 + l * 1.05, J.lato + 0.25 + l * 0.04, 0.2, TINTE.tecnica)
    for (const [d, q] of [[5.45, 1]]) { const p = V.su('tecnica', J.labbro - 0.5, d), alta = 2.15, kt = 1, L = [vivo([[0, -0.5, 0], [0.02 * q, 1.1, 0.01], [0, alta, 0]], (v) => 0.036 - 0.012 * v, 31 + q, 9, 8, { colore: '#c49a68', neve: false }), cumulo(0.24, [0, 0.01, 0], 0.5, 13 + q)]
      const telo = velo((u, v) => [0.02 + u * 0.78 * kt, alta - 0.04 - (v * 0.44 * (1 - 0.55 * u) + 0.10 * u * u) * kt, 0.07 * Math.sin(u * 5.2 + v) * u * kt], 12, 5, false); telo.deleteAttribute('uv'); L.push(tinto(duefacce(telo), (x) => (Math.abs(x) > 0.3 * kt && Math.abs(x) < 0.44 * kt ? '#f6efdc' : TINTE.tecnica))); posa(L, p, zona3('salto').grossi) } for (const d of [0.7, 5]) riga(J.labbro - J.rincorsa + 1, J.labbro - 0.6, d, d, 0.08, TINTE.tecnica)
    for (const s of [178, 184, 190, 196]) for (const l of [-1, 1]) riga(s, s + 0.9, BIVIO.basso + l * 0.95, BIVIO.basso + l * 0.02, 0.26, TINTE.morbida)
    for (let k = 0; k < 9; k++) posa(frasca(0.62 + 0.14 * caso(k), k), V.su('tecnica', J.labbro - 10.5 + k * 1.28, 0.15 + 0.12 * Math.sin(k * 2)), zona3('salto').fini); for (let k = 0; k < 5; k++) posa(frasca(0.7, k + 20), V.su('tecnica', J.labbro - 5 + k * 1.2, 5.35), zona3('salto').fini)
    for (const [q, f, t, c] of [[1, 'salto', 'SALTO', TINTE.tecnica], [-1, 'basso', 'PASSA', TINTE.morbida]]) { const p = V.su('tecnica', J.labbro - 13, q * 7.4), L = [tronco([0, -0.5, 0], [0, 1.95, 0], 0.095, q + 12, false, 12), cumulo(0.15, [0, 1.95, 0], 0.6, 5), ...piede(0.42, q + 4), ...legatura([0, 1.3, 0], [0, 1, 0], [0.104, 0.104], 4, 0.012, q)], z = []; freccia(L, z, [0, 1.62, -0.12], -q, f, t, c, q + 9); L.push(tronco([0, 1.93, 0], [-q * 0.02, 2.02, -0.62], 0.035, q + 20, false, 8)); posa(L, p, zona3('salto').grossi); posa(z, p, tele); appendi(p, [-q * 0.02, 1.62, -0.56], zona3('salto').grossi, 0.85, 7.5) }
    for (const [s, h] of BIVIO.dossi) riga(s - 0.5, s - 0.5, -1, 3, 0.09, TINTE.tecnica) }

  // i campanacci: due pali con la stanga affiancata e legata in croce, i saettoni, la neve sopra. Nella radura una forca sola, dalla parte del bosco
  const campane = BIVIO.campane.map((c, i) => {
    const l = (c.ramo ? V.ramo[c.ramo].f(c.s) : 0) + c.l, p = c.ramo ? V.su(c.ramo, c.s, c.l) : V.posto(c.s, l), w = largoPalo(c), h = suolo(p), lati = pali(c), alto = Math.max(3.75, ...lati.map((q) => h(w * q, 0) + 3.3)), L = [], solo = lati.length < 2, R = solo ? 0.12 : 0.15, a = solo ? -0.75 : -w - 0.55
    for (const q of lati) { const b = h(w * q, 0); L.push(tronco([w * q, b - 0.6, 0], [w * q * 0.985, alto + 0.42, 0], 0.18, i * 3 + q + 2, false, 14), cumulo(0.22, [w * q * 0.985, alto + 0.44, 0], 0.62, i + q), cumulo(0.62, [w * q, b + 0.03, 0], 0.42, i + q + 3)); for (let k = 0; k < 4; k++) L.push(sasso(0.13 + 0.07 * caso(k + i), [w * q + Math.cos(k * 1.7 + i) * 0.42, b + 0.05, Math.sin(k * 1.7 + i) * 0.42], k + i * 4 + 2))
      L.push(...[-1, 1].flatMap((v) => legatura([w * q * 0.985, alto, -0.15], [v * 0.7, 1, 0], [0.27, 0.36], 3, 0.016, i + v + 4))); L.push(tronco([w * q, alto - 1.15, -0.05], [w * q - q * 1.15, alto - 0.05, -0.27], 0.075, i + q + 30, true, 10), ...legatura([w * q, alto - 1.1, -0.03], [0, 1, 0], [0.19, 0.2], 4, 0.013, i + q)) }
    L.push(tronco([a, alto, -0.31], [w + 0.55, alto + (solo ? -0.06 : 0.03), -0.31], R, i + 40, true, 12)); for (let k = 0; k < 6; k++) L.push(tinto(metti(grumo(0.1, 0.1, k + i, 14), [a + (w + 0.55 - a) * (0.08 + 0.165 * k + 0.05 * caso(k)), alto + R * 0.86, -0.31], [0, 0, 0], [3.2 + 2 * caso(k + i), 0.5, 1.05]), '#f3f7fe'))
    posa(L, p, zona3('campana' + i).grossi); const o = new THREE.Group(), g = Math.atan2(p.tx, p.tz); o.position.set(p.x - Math.sin(g) * 0.31, altezza(p.x, p.z) + alto + (solo ? -0.01 : 0.01), p.z - Math.cos(g) * 0.31); o.rotation.y = g; const m = campanaccio(R * 1.05); o.add(m); G.add(o); return { ...c, l, m, colpo: -9, presa: false }
  })

  // il larice della ghiandaia, da solo in fondo alla radura: vecchio di secoli, le radici fuori dalla neve, la cima schiantata, rami bassi e lunghi
  const lumi = [], Lp = V.posto(BIVIO.larice, 0), Ly = altezza(Lp.x, Lp.z), Lg = Math.atan2(Lp.tx, Lp.tz); let nido
  { const L = [], legno = { colore: '#7b5a47' }, tele2 = [], S2 = [], curva = [[0, -0.7, 0], [0.05, 1.2, 0], [0.32, 4.2, 0.1], [0.05, 7.4, 0.2], [-0.35, 10.2, 0.05], [-0.15, 12.6, 0]], fusto = new THREE.CatmullRomCurve3(curva.map(v3), false, 'centripetal'), asse = (y) => { let v = 0; for (let k = 0; k <= 60; k++) if (fusto.getPoint(k / 60).y <= y) v = k / 60; const q = fusto.getPoint(v); return [q.x, y, q.z, v] }
    const grosso = (v) => 0.78 * (1 - 0.74 * v) + 0.62 * Math.exp(-v * 17), rg = (v, a) => grosso(v) * (1 + (0.22 * Math.exp(-v * 9) + 0.035) * Math.sin(a * 5 + 0.8 + v * 2)) * (v > 0.97 ? 0.45 + 0.4 * Math.abs(Math.sin(a * 2.5)) : 1); L.push(vivo(curva, rg, 3, 30, 44, legno))
    for (let k = 0; k < 6; k++) { const a = k * 1.05 + 0.3, r = 2 + 0.7 * caso(k), x = Math.cos(a), z = Math.sin(a), y = (q) => suolo(Lp)(x * q, z * q); L.push(vivo([[x * 0.45, 0.75, z * 0.45], [x * 0.95, y(0.95) + 0.3, z * 0.95], [x * r * 0.75, y(r * 0.75) + 0.1, z * r * 0.75], [x * r + 0.2, y(r) - 0.2, z * r]], (v) => 0.25 * (1 - 0.72 * v), k + 11, 10, 10, legno)) } // le radici
    const ramo = (a, y, r, su, g, k) => { const [ox, , oz, v] = asse(y), x = Math.cos(a), z = Math.sin(a), pt = [[ox, y, oz], [ox + x * r * 0.35, y + su * 0.7, oz + z * r * 0.35], [ox + x * r * 0.72, y + su, oz + z * r * 0.72 + 0.12], [ox + x * r, y + su * 0.82, oz + z * r]]; L.push(vivo(pt, (q) => Math.min(g, grosso(v) * 0.6) * (1 - 0.8 * q) + 0.012, k, 9, 14, legno)); const c = new THREE.CatmullRomCurve3(pt.map(v3))
      for (let j = 0; j < 6; j++) { const q = c.getPoint(0.4 + j * 0.11), s = (j % 2 ? 1 : -1), e = r * 0.2 * (1.1 - j * 0.1); L.push(vivo([[q.x, q.y, q.z], [q.x - z * s * e * 0.6 + x * e * 0.4, q.y - 0.04, q.z + x * s * e * 0.6 + z * e * 0.4], [q.x - z * s * e + x * e * 0.7, q.y - 0.32 - 0.2 * caso(j + k), q.z + x * s * e + z * e * 0.7]], (t) => 0.022 * (1 - 0.8 * t) + 0.003, j + k * 7, 5, 5, legno)) } return pt[3] } // rametti che pendono
    // tre rami bassi, larghi, coi lumi: uno per campanaccio. Pendono ai lati di chi arriva, più in alto della testa
    for (const [i, [a, y, r]] of [[0.12, 4.1, 3.5], [PI - 0.15, 4.7, 3.7], [-PI / 2 + 0.25, 5.7, 2.6]].entries()) { const e = ramo(a, y, r, 0.75, 0.2, i + 60), k = 1.75, cy = e[1] - 1.02; L.push(tinto(filo([[e[0] + 0.03, e[1] - 0.02, e[2] + 0.035], [e[0], e[1] + 0.05, e[2]], [e[0] - 0.035, e[1] - 0.02, e[2] - 0.03], [e[0], e[1] - 0.14, e[2]], [e[0] + 0.035, cy + 0.42 * k + 0.09, e[2]], [e[0], cy + 0.42 * k + 0.035, e[2]], [e[0] - 0.03, cy + 0.42 * k + 0.1, e[2]]], 0.011, 7, 40), '#24262b'))
      const q = { solidi: [], teli: [] }; lanterna(q, [e[0], cy, e[2]], '#ffd27a', k); S2.push(...q.solidi); const g = new THREE.Group(); g.visible = false; g.position.set(Lp.x, Ly, Lp.z); g.rotation.y = Lg; g.add(new THREE.Mesh(mergeGeometries(q.teli), stampa())); accendi(g, [[e[0], cy - 0.3, e[2], 8, '#ffc46a', { forza: 1.5 }]]); G.add(g); lumi.push(g); g.userData.vetri = q.teli }
    const cima = [[0.9, 6.6, 3.1], [2.5, 7.2, 3], [4.0, 7.9, 2.7], [5.3, 8.5, 2.3], [1.6, 9.2, 2], [3.3, 9.9, 1.7], [4.9, 10.5, 1.3], [0.3, 11.1, 1.1]].map(([a, y, r], i) => ramo(a, y, r, 0.45, 0.13, i + 80)); nido = ramo(-PI / 2 - 0.55, 3.45, 2.1, 0.3, 0.14, 99); void cima
    { const [ox, , oz] = asse(2.05), z = oz - 0.7, bocca = tornio([[0.0005, 0], [0.13, 0.002], [0.2, 0.03], [0.235, 0.07], [0.27, 0.05], [0.29, -0.02]], { lati: 24, giri: 18, storto: (a, v, r) => r * (1 + 0.1 * Math.sin(a * 3) + 0.05 * Math.sin(a * 7)) }); L.push(tinto(metti(bocca, [ox, 2.05, z - 0.02], [-PI / 2, 0, 0], [0.85, 1, 1.25]), (x, y) => (Math.hypot((x - ox) / 0.85, (y - 2.05) / 1.25) < 0.17 ? '#140c07' : '#8f6a4e'))) // la cavità dove tiene le ghiande
      for (let k = 0; k < 5; k++) { const c = [ox - 0.09 + k * 0.045, 1.83 + 0.02 * (k % 2), z - 0.05]; L.push(tinto(metti(tornio([[0.0004, 0], [0.018, 0.012], [0.022, 0.03], [0.015, 0.055], [0.0004, 0.064]], { lati: 9 }), c, [0.5, 0, k - 2]), (x, y) => '#a8742f'), tinto(metti(tornio([[0.0004, -0.012], [0.02, -0.006], [0.0245, 0.01], [0.021, 0.018]], { lati: 9 }), c, [0.5, 0, k - 2]), '#5f4426')) }
      for (const [k, q] of [-0.35, 0.05, 0.42].entries()) L.push(...penna(0.5, k + 40).map((g) => metti(g, [ox + q, 2.62 + 0.05 * k, z - 0.06], [0.06, 0, -q * 1.3 + PI]))) ; L.push(...legatura([ox, 2.62, oz], [0, 1, 0], [0.735, 0.735], 3, 0.017, 7)) } // tre penne legate al fusto
    L.push(cumulo(1.9, [0, -0.05, 0.1], 0.24, 5)); for (let k = 0; k < 11; k++) { const a = k * 0.5712, r = 3.1 + 0.25 * caso(k), x = Math.cos(a) * r, z = Math.sin(a) * r, m = 0.24 + 0.14 * caso(k + 3); L.push(sasso(m, [x, suolo(Lp)(x, z) + m * 0.25, z], k + 21)) } // il cerchio di pietre
    posa([...L, ...S2], Lp, zona3('larice').grossi) }
  V.larice = { x: Lp.x, y: Ly, z: Lp.z }

  // la mangiatoia dei caprioli: quattro pali, tettuccio di scandole con la neve, rastrelliera a V col fieno che trabocca
  { const p = V.posto(...BIVIO.mangiatoia), h = suolo(p), L = [], z0 = 0.55, x0 = 0.95, alt = 0.12 + Math.max(...[-1, 1].flatMap((a) => [-1, 1].map((b) => h(a * x0, b * z0)))), D = zona3('radura').grossi
    for (const a of [-1, 1]) for (const b of [-1, 1]) L.push(tronco([a * x0, h(a * x0, b * z0) - 0.5, b * z0], [a * x0, alt + 1.62, b * z0], 0.062, a * 3 + b + 50, false, 9), cumulo(0.2, [a * x0, h(a * x0, b * z0) + 0.01, b * z0], 0.45, a + b * 3 + 9))
    for (const a of [-1, 1]) L.push(tronco([a * x0, alt + 1.6, -0.72], [a * x0, alt + 1.6, 0.72], 0.05, a + 60, false, 8), tronco([a * x0, alt + 1.6, 0], [a * x0, alt + 2.06, 0], 0.05, a + 62, false, 8)); L.push(tronco([-1.3, alt + 2.08, 0], [1.3, alt + 2.08, 0], 0.055, 64, true, 9))
    for (const b of [-1, 1]) for (let r = 0; r < 4; r++) for (let k = 0; k < 10; k++) { const t = (r + 0.5) / 4, x = -1.2 + k * 0.262 + 0.05 * (r % 2), w = 0.24 + 0.03 * caso(k * 7 + r), o = tinto(new THREE.BoxGeometry(w, 0.022, 0.31), ['#6b4a30', '#7a5638', '#5c4029', '#85623f'][Math.floor(caso(k + r * 13 + b) * 4)]); L.push(metti(o, [x, alt + 2.11 - t * 0.55 + 0.012 * caso(k + r * 3), b * t * 0.96], [b * 0.52 + 0.03 * (caso(k * 3 + r) - 0.5), 0, 0])) }
    for (const b of [-1, 1]) for (let k = 0; k < 5; k++) L.push(tinto(metti(grumo(0.3, 0.09, k + b + 70, 16), [-1.02 + k * 0.51, alt + 1.95, b * 0.40], [b * 0.52, 0, 0], [1.05, 0.2 + 0.05 * caso(k), 1.3]), '#f3f7fe'))
    for (const b of [-1, 1]) for (let k = 0; k < 11; k++) L.push(tinto(metti(new THREE.CylinderGeometry(0.015, 0.018, 0.79, 6, 1, true), [-0.85 + k * 0.17, alt + 0.77, b * 0.24], [b * 0.475, 0, 0]), k % 3 ? '#7d5c40' : '#6a4d36')); for (const b of [-1, 1]) L.push(tronco([-0.95, alt + 1.12, b * 0.43], [0.95, alt + 1.12, b * 0.43], 0.032, 95 + b, true, 7)); L.push(tronco([-0.95, alt + 0.42, 0], [0.95, alt + 0.42, 0], 0.045, 97, true, 7))
    const fili = [], steli = (n, cx, cy, cz, lx, ly, lz, s0) => { for (let k = 0; k < n; k++) { const a = caso(k + s0) * PI * 2, x = cx + (caso(k * 3 + s0) - 0.5) * lx, y = cy + (caso(k * 5 + s0) - 0.5) * ly, z = cz + (caso(k * 7 + s0) - 0.5) * lz, l = 0.14 + 0.16 * caso(k + s0 * 2), g = new THREE.CylinderGeometry(0.0026, 0.0034, l, 3, 1, true).rotateX(PI / 2); fili.push(tinto(metti(g, [x, y, z], [0.9 * (caso(k * 11 + s0) - 0.5), a, 0]), ['#c9a955', '#b08f41', '#d9c07a', '#9a8a48'][k % 4])) } }
    for (let k = 0; k < 6; k++) L.push(tinto(metti(grumo(0.2, 0.1, k + 80, 14), [-0.72 + k * 0.29, alt + 0.86 + 0.05 * caso(k), 0], [0, 0, 0], [1.05, 1.1, 0.9]), '#7d6430'))
    // il fieno è fatto di steli: coricati a matasse sul mucchio, più radi e penzolanti ai bordi
    for (let k = 0; k < 900; k++) { const q = caso(k + 11), a = caso(k * 3 + 5) * PI * 2, x = -0.92 + 1.84 * q, su = Math.sin(a), R = 0.8 + 0.3 * caso(k * 7), y = alt + 0.90 + su * 0.25 * R + 0.04 * Math.sin(x * 9), z = Math.cos(a) * (0.15 + 0.09 * Math.max(0, su + 0.4)) * R, l = 0.16 + 0.2 * caso(k * 5 + 1), ciuffo = Math.sin(x * 14 + su * 3); fili.push(tinto(metti(new THREE.CylinderGeometry(0.0026, 0.0036, l, 3, 1, true), [x, y, z], [0.5 * Math.cos(a) * su + 0.3 * (caso(k * 11) - 0.5), a, PI / 2 + 0.55 * ciuffo + 0.9 * (caso(k * 13) - 0.5)]), ['#cfae5c', '#b3913f', '#dcc27c', '#a08a44', '#8f7a3a'][k % 5])) }
    steli(110, 0, h(0, -0.9) + 0.035, -0.85, 2.1, 0.04, 0.8, 700); posa(L, p, D); posa(fili, p, zona3('radura').fini) }
  // la catasta del boscaiolo: tondi tagliati e impilati fra due pali, la neve sopra, il ceppo con l'accetta, una panca da un tronco spaccato e la lanterna
  { const p = V.posto(...BIVIO.catasta), h = suolo(p), L = [], D = zona3('radura').grossi, b0 = Math.min(h(-1.1, 0), h(1.1, 0), h(0, 0.4), h(0, -0.4)) - 0.05
    const tondo = (x, y, z, r, k, lungo = 0.92, giro = 0) => { L.push(tinto(metti(new THREE.CylinderGeometry(r, r * 0.97, lungo, 12, 1, true).rotateX(PI / 2), [x, y, z], [0, giro, 0]), (a, b, c) => (Math.sin(c * 31 + k * 5) * Math.sin(a * 47 + b * 39 + k) > 0.25 ? '#6d5140' : '#4f3a2d'))); for (const q of [-1, 1]) L.push(metti(tinto(new THREE.CircleGeometry(r * 0.985, 14).rotateY(q < 0 ? PI : 0), (a, b) => (Math.sin(Math.hypot(a - 0.2 * r, b) * 260 + k) > 0.35 ? '#c79a62' : '#e0b981')), [x + Math.sin(giro) * q * (lungo / 2 + 0.004), y, z + Math.cos(giro) * q * (lungo / 2 + 0.004)], [0, giro, 0])) }
    let n = 0; for (let r = 0; r < 6; r++) for (let k = 0; k < 11 - (r % 2); k++) { const R = 0.092 + 0.018 * caso(n * 3); tondo(-1.02 + k * 0.204 + (r % 2) * 0.1, b0 + 0.12 + r * 0.178, 0.05 * (caso(n) - 0.5), R, n++) }
    for (const q of [-1, 1]) L.push(tronco([q * 1.2, h(q * 1.2, 0) - 0.5, 0], [q * 1.24, b0 + 1.4, 0], 0.055, q + 120, false, 9)); for (let k = 0; k < 5; k++) L.push(tinto(metti(grumo(0.27, 0.09, k + 130, 16), [-0.84 + k * 0.42, b0 + 1.17 + 0.03 * caso(k), 0], [0, k, 0], [1.1, 0.4, 1.7]), '#f3f7fe'))
    { const x = -2.05, z = -0.8, y = h(x, z), t = tronco([x, y - 0.2, z], [x, y + 0.44, z], 0.23, 140, false, 16); L.push(t, metti(tinto(new THREE.CircleGeometry(0.215, 20).rotateX(-PI / 2), (a, b, c) => (Math.sin(Math.hypot(a, c) * 190) > 0.3 ? '#c79a62' : '#dfb77e')), [x, y + 0.445, z])) // il ceppo
      L.push(tinto(metti(new THREE.BoxGeometry(0.024, 0.15, 0.1), [x + 0.02, y + 0.5, z], [0, 0, 0.18]), '#8d949c'), metti(tinto(new THREE.CylinderGeometry(0.014, 0.017, 0.58, 8), '#b98a52'), [x + 0.005, y + 0.6, z + 0.26], [PI / 2 - 0.32, 0, 0])) }
    { const x = 0.2, z = -1.35, y = Math.max(h(x - 0.7, z), h(x + 0.7, z)); for (const q of [-1, 1]) L.push(tronco([x + q * 0.55, y - 0.25, z - 0.2], [x + q * 0.55, y + 0.27, z - 0.02], 0.055, q + 150, false, 8), tronco([x + q * 0.55, y - 0.25, z + 0.2], [x + q * 0.55, y + 0.27, z + 0.02], 0.055, q + 152, false, 8)); L.push(tronco([x - 0.9, y + 0.33, z], [x + 0.9, y + 0.33, z], 0.13, 155, true, 12), tinto(metti(new THREE.BoxGeometry(1.74, 0.02, 0.27), [x, y + 0.455, z]), (a, b, c) => (Math.sin(c * 150 + Math.sin(a * 5)) > 0.2 ? '#c99f68' : '#b98d57'))) }
    L.push(tronco([1.24, b0 + 1.38, 0], [1.2, b0 + 1.62, -0.75], 0.035, 160, false, 8)); posa(L, p, D); appendi(p, [1.2, b0 + 1.22, -0.68], D, 0.95, 9, 1.6) }
  // chi è passato: capriolo dal bosco alla mangiatoia e lepre attorno al larice, orme piccole e distinte
  { const O = { pos: [], col: [], idx: [] }, orma = (s, l, r, a, scuro = 0.4) => { const p = V.posto(s, l), b = O.pos.length / 3; O.pos.push(p.x, altezza(p.x, p.z) + 0.03, p.z); O.col.push(0.2, 0.3, 0.48, scuro); for (let k = 0; k < 8; k++) { const t = k / 8 * PI * 2, x = Math.cos(t) * r * 0.62, z = Math.sin(t) * r, X = p.x + x * Math.cos(a) + z * Math.sin(a), Z = p.z - x * Math.sin(a) + z * Math.cos(a); O.pos.push(X, altezza(X, Z) + 0.03, Z); O.col.push(0.2, 0.3, 0.48, k % 2 ? 0.05 : 0.12); O.idx.push(b, b + 1 + (k + 1) % 8, b + 1 + k) } }
    for (let k = 0; k < 44; k++) { const t = k / 43, s = 268 + 25 * t, l = -21 + 6.4 * t + 1.2 * Math.sin(t * 7); orma(s, l + (k % 2 ? 0.11 : -0.11), 0.06, 0.4) } for (let k = 0; k < 40; k++) { const a = k / 40 * PI * 1.5 + 0.6, r = 5.2 + 0.9 * Math.sin(a * 3), s = BIVIO.larice + Math.sin(a) * r, l = Math.cos(a) * r; for (const [ds, dl, q] of [[0, -0.09, 0.075], [0, 0.09, 0.075], [-0.32, 0, 0.045], [-0.5, 0.03, 0.045]]) orma(s + ds, l + dl, q, a, 0.34) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(O.pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(O.col, 4)); g.setIndex(O.idx); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 })); m.renderOrder = 1; G.add(m) }

  // la moneta rara: una sola volta nella vita del salvataggio
  const R = BIVIO.rara, pr = V.su(R.ramo, R.s, -1.2), rara = medagliePremio(1, 1); rara.frustumCulled = false; { const o = new THREE.Object3D(); rara.userData.gira = (t) => { o.position.set(pr.x, altezza(pr.x, pr.z) + 1.05 + 0.08 * Math.sin(t * 2), pr.z); o.rotation.y = t * 1.6; o.scale.setScalar(1.7); o.updateMatrix(); rara.setMatrixAt(0, o.matrix); rara.instanceMatrix.needsUpdate = true }; rara.userData.gira(0); G.add(rara) }
  const minuzie = []; for (const [n, z] of Object.entries(zone)) for (const [k, L] of Object.entries(z)) { if (!L.length) continue; const m = fondi(L, solido()); m.name = `bivio ${n} ${k}`; m.geometry.computeBoundingSphere(); G.add(m); if (k === 'fini') minuzie.push([m, m.geometry.boundingSphere]) }
  G.add(new THREE.Mesh(mergeGeometries(tele), stampa()), vernicia(dipinti))

  // la ghiandaia: sta sul suo ramo e ti guarda; quando arrivi si alza e gira attorno al larice; se hai suonato tutti i campanacci ti accompagna fino al secondo incrocio
  const uccello = ghiandaia(), casa = new THREE.Vector3(nido[0], nido[1] + 0.235, nido[2]).applyAxisAngle(new THREE.Vector3(0, 1, 0), Lg).add(new THREE.Vector3(Lp.x, Ly, Lp.z)), vuole = new THREE.Vector3(), era = casa.clone(), W = { stato: 'posata', t: 0, giro: 0 }; uccello.position.copy(casa); G.add(uccello)
  const vola = (t, dt, d, tutti) => {
    const lontano = Math.hypot(d.x - Lp.x, d.z - Lp.z); W.t += dt
    if (W.stato === 'posata') { if (lontano < 34 && d.v > 2 && W.t > 6) { W.stato = 'vola'; W.t = 0; W.giro = Math.atan2(casa.z - Lp.z, casa.x - Lp.x) } }
    else if (W.stato === 'vola' && W.t > 5 && (tutti ? lontano > 95 || W.t > 22 : W.t > 11)) { W.stato = 'torna'; W.t = 0 }
    const giu = W.stato === 'posata', su = liscio(0, 1.6, W.t); uccello.posata.visible = giu; for (const a of uccello.ali) a.visible = !giu
    if (giu) { const a = Math.atan2(d.x - casa.x, d.z - casa.z), g = Math.atan2(Math.sin(a - uccello.rotation.y), Math.cos(a - uccello.rotation.y)); uccello.position.copy(casa); if (lontano < 70 && Math.sin(t * 0.9) > 0) uccello.rotation.y += g * Math.min(1, dt * 5); uccello.rotation.x = 0.04 * Math.sin(t * 2.1) - 0.1; uccello.rotation.z = 0.12 * Math.sin(t * 0.7) ** 3; era.copy(casa); return }
    if (W.stato === 'torna') { vuole.copy(casa); if (uccello.position.distanceTo(casa) < 0.35 || W.t > 14) { W.stato = 'posata'; W.t = 0; uccello.position.copy(casa); uccello.rotation.set(0, uccello.rotation.y, 0); return } }
    else if (tutti && W.t > 2.5) { const f = d.rotta ?? 0, a = 8 + 1.5 * Math.sin(t * 0.8), l = 2.4 * Math.sin(t * 0.55); vuole.set(d.x + Math.sin(f) * a + Math.cos(f) * l, 0, d.z - Math.cos(f) * a + Math.sin(f) * l); vuole.y = altezza(vuole.x, vuole.z) + 3.1 + 0.5 * Math.sin(t * 1.3) }
    else { W.giro += dt * 1.25; const r = 3 + 2.6 * su; vuole.set(Lp.x + Math.cos(W.giro) * r, Ly + 4.2 + 1.5 * su + 0.7 * Math.sin(W.giro * 2), Lp.z + Math.sin(W.giro) * r) }
    era.copy(uccello.position); uccello.position.lerp(vuole, 1 - Math.exp(-dt * (W.stato === 'torna' ? 1.7 : 3.4))); const x = uccello.position.x - era.x, y = uccello.position.y - era.y, z = uccello.position.z - era.z, m = Math.hypot(x, z)
    if (m > 1e-4) { const a = Math.atan2(x, z), g = Math.atan2(Math.sin(a - uccello.rotation.y), Math.cos(a - uccello.rotation.y)); uccello.rotation.y += g * Math.min(1, dt * 7); uccello.rotation.z += (limita(-g * 1.4, -0.7, 0.7) - uccello.rotation.z) * Math.min(1, dt * 5); uccello.rotation.x += (limita(-Math.atan2(y, m), -0.7, 0.7) - uccello.rotation.x) * Math.min(1, dt * 5) }
    const colpi = t * 2 * PI * 5.2, plana = liscio(0.25, 0.75, Math.sin(t * 1.15)), b = (0.12 + 0.8 * (Math.sin(colpi) + 0.25 * Math.sin(colpi * 2))) * (1 - plana) + 0.2 * plana; uccello.ali[0].rotation.z = -b; uccello.ali[1].rotation.z = b // batte e plana, come vola una ghiandaia
  }

  const suonate = () => campane.filter((c) => c.presa).length
  return Object.assign(cervello(V, campane, { x: pr.x, z: pr.z, id: R.id }), {
    uccello, stato: () => W.stato,
    anima(t, dt = 0.016, d = { x: 1e6, z: 0, v: 0 }) {
      rara.visible = !TESORI.preso(R.id); if (rara.visible) rara.userData.gira(t)
      for (const c of campane) { if (c.nuova) { c.nuova = false; c.colpo = t } const q = t - c.colpo; c.m.rotation.x = q < 6 ? 0.55 * Math.sin(q * 7) * Math.exp(-q * 0.8) : 0.03 * Math.sin(t * 1.1 + c.f) }
      for (const [m, b] of minuzie) m.visible = Math.hypot(d.x - b.center.x, d.z - b.center.z) < b.radius + 90
      const n = suonate(); lumi.forEach((g, i) => { g.visible = i < n }); if (d) vola(t, Math.min(dt, 0.05), d, n === campane.length)
    },
  })
}
