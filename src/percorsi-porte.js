// Le porte dei percorsi segreti: tronchi scortecciati, tettuccio di neve, insegna intagliata, medaglione e lanterne accese.
// All'uscita un arco più piccolo e il baule del premio, da cui le monete ti saltano addosso.
import * as THREE from 'three'
import { spruzza } from './bordi.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { doppio, festoni, fondi, grumo, metti, pannello, scatola, stampa, striscia, tinta, tinto, tubo, zona } from './oggetti.js'

const cerchio = (x, a, b, r) => { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill() }
const linea = (x, p) => { x.beginPath(); p.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b)); x.stroke() }
const pieno = (x, p) => { x.beginPath(); p.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b)); x.closePath(); x.fill() }
/** Le figure dei percorsi, bianche, in un quadrato di 128 (centro 64, raggio utile 40): per medaglioni, segnali e cartina. */
export const FIGURE = {
  slavina: (x) => { pieno(x, [[30, 88], [58, 34], [70, 56], [76, 48], [98, 88]]); x.save(); x.globalCompositeOperation = 'destination-out'; x.restore(); for (const [a, b, r] of [[42, 88, 10], [58, 92, 12], [76, 90, 11], [90, 88, 8]]) cerchio(x, a, b, r) },
  sassi: (x) => { pieno(x, [[28, 84], [34, 60], [50, 52], [62, 64], [64, 84]]); pieno(x, [[66, 84], [70, 46], [84, 36], [98, 52], [102, 84]]); x.lineWidth = 5; linea(x, [[30, 96], [100, 96]]) },
  grotta: (x) => { x.beginPath(); x.moveTo(28, 92); x.quadraticCurveTo(30, 34, 64, 32); x.quadraticCurveTo(98, 34, 100, 92); x.lineTo(86, 92); x.quadraticCurveTo(84, 48, 64, 47); x.quadraticCurveTo(44, 48, 42, 92); x.fill(); pieno(x, [[64, 56], [73, 70], [64, 94], [55, 70]]) },
  gnomi: (x) => { pieno(x, [[64, 24], [90, 70], [38, 70]]); cerchio(x, 64, 73, 10); pieno(x, [[44, 78], [84, 78], [64, 106]]) },
  capriolo: (x) => { x.lineWidth = 7; x.lineCap = 'round'; for (const l of [-1, 1]) { linea(x, [[64 + l * 8, 66], [64 + l * 20, 46], [64 + l * 18, 26]]); linea(x, [[64 + l * 19, 46], [64 + l * 34, 34]]) } pieno(x, [[48, 62], [80, 62], [72, 94], [64, 102], [56, 94]]) },
  serpentina: (x) => { x.lineWidth = 13; x.lineCap = 'round'; x.beginPath(); x.moveTo(88, 30); x.bezierCurveTo(20, 34, 40, 58, 64, 64); x.bezierCurveTo(96, 72, 96, 94, 38, 96); x.stroke() },
  lume: (x) => { x.beginPath(); x.moveTo(26, 62); x.quadraticCurveTo(30, 28, 64, 28); x.quadraticCurveTo(98, 28, 102, 62); x.closePath(); x.fill(); pieno(x, [[55, 62], [73, 62], [78, 100], [50, 100]]) },
  aurora: (x) => { x.lineCap = 'round'; for (const [a, h, w] of [[34, 34, 9], [50, 46, 11], [68, 56, 11], [86, 40, 9]]) { x.lineWidth = w; linea(x, [[a, 92 - h], [a + 4, 92]]) } },
  tunnel: (x) => { x.lineWidth = 10; for (const r of [36, 18]) { x.beginPath(); x.arc(64, 66, r, 0, 7); x.stroke() } },
  cascata: (x) => { x.lineWidth = 9; x.lineCap = 'round'; linea(x, [[30, 34], [98, 34]]); for (const [a, b] of [[38, 74], [52, 98], [66, 82], [80, 102], [92, 70]]) linea(x, [[a, 34], [a, b]]) },
  vecchia: (x) => { x.lineWidth = 7; x.lineCap = 'round'; linea(x, [[44, 28], [44, 102]]); pieno(x, [[44, 30], [92, 40], [76, 50], [90, 62], [44, 60]]); linea(x, [[34, 102], [56, 102]]) },
}
export function figura(x, id, colore = '#fff') { x.save(); x.fillStyle = x.strokeStyle = colore; FIGURE[id]?.(x); x.restore() }

const CORTECCIA = ['#4a2f1c', '#5c3b23', '#6b472b', '#3d2616']
/** Un tronco vero: corteccia a chiazze, un poco storto, le teste segate chiare. */
export function tronco(a, b, r, seme = 0, neve = false, lati = 10) {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(), g = new THREE.CylinderGeometry(r * 0.94, r, L, lati, 6), p = g.attributes.position
  const n = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7 + seme * 74.7) * 43758.5; return v - Math.floor(v) }
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), h = Math.round((y / L + 0.5) * 6), ang = Math.round(Math.atan2(p.getZ(i), p.getX(i)) * lati / 6.283), k = 1 + 0.16 * (n(h, (ang + lati) % lati) - 0.5); p.setXYZ(i, p.getX(i) * k + Math.sin(h * 1.7 + seme) * r * 0.1, y, p.getZ(i) * k + Math.cos(h * 1.3 + seme) * r * 0.1) }
  g.computeVertexNormals()
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.divideScalar(L || 1)), su = new THREE.Vector3()
  const out = tinto(g, (x, y, z) => { if (Math.abs(y) > L / 2 - 0.004 && Math.hypot(x, z) < r * 0.8) return '#c99a62'; if (neve && su.set(x, 0, z).applyQuaternion(q).y > r * 0.42) return '#f2f6fc'; return CORTECCIA[Math.floor(n(Math.round(y * 5), Math.round(Math.atan2(z, x) * 3)) * 4) % 4] })
  out.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), q, new THREE.Vector3(1, 1, 1)))
  return out
}
/** Un cumulo di neve posato. */
export const cumulo = (r, dove, alto = 0.6, seme = 1) => tinto(metti(grumo(r, 0.1, seme, 14), dove, [0, 0, 0], [1, alto, 1]), (x, y) => (y < dove[1] ? '#d5e1f4' : '#f6f9fe'))

/** Una lanterna di ferro con i vetri accesi. */
export function lanterna(T, [x, y, z], luce = '#ffd27a', k = 1) {
  const w = 0.13 * k, h = 0.34 * k, r = tinta(luce)
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) T.solidi.push(scatola(0.03 * k, h, 0.03 * k, '#1c1f26', [x + a * w, y, z + b * w]))
  T.solidi.push(tinto(metti(new THREE.ConeGeometry(0.24 * k, 0.17 * k, 4), [x, y + h / 2 + 0.07 * k, z], [0, Math.PI / 4, 0]), '#1c1f26'), tinto(metti(new THREE.ConeGeometry(0.22 * k, 0.08 * k, 4), [x, y + h / 2 + 0.15 * k, z], [0, Math.PI / 4, 0]), '#f2f6fc'), scatola(0.32 * k, 0.04 * k, 0.32 * k, '#1c1f26', [x, y - h / 2, z]))
  for (let q = 0; q < 4; q++) { const g = q * Math.PI / 2; T.teli.push(pannello(r, w * 1.9, h * 0.94, [x + Math.sin(g) * w, y, z + Math.cos(g) * w], g)) }
}

const insegna = (V) => zona(`via${V.id}`, 420, 96, (x, w, h) => {
  x.fillStyle = '#5a3a20'; x.fillRect(0, 0, w, h)
  for (let i = 0; i < 26; i++) { x.strokeStyle = i % 2 ? 'rgba(30,16,6,.35)' : 'rgba(190,140,90,.22)'; x.lineWidth = 1 + (i % 3); x.beginPath(); const y = (i * 37) % h; x.moveTo(0, y); x.bezierCurveTo(w * 0.3, y + 6 - (i % 5) * 3, w * 0.6, y - 6 + (i % 4) * 3, w, y); x.stroke() }
  x.strokeStyle = '#2e1b0c'; x.lineWidth = 7; x.strokeRect(3, 3, w - 6, h - 6)
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 58px "Barlow Condensed", sans-serif'
  x.fillStyle = '#2a1708'; x.fillText(V.nome, w / 2 + 2, h / 2 + 7, w - 36); x.fillStyle = '#fff3d6'; x.fillText(V.nome, w / 2, h / 2 + 4, w - 36)
})
/** Le frecce a terra sono colorante sulla neve, come le righe della pista: granulose, e la neve si vede sotto. */
let COLORANTE = null
const colorante = (m) => { if (!m.material.userData.neve) { m.material.userData.neve = true; spruzza(m.material, false) } m.renderOrder = 1; m.castShadow = m.receiveShadow = false; return m }
const medaglione = (V) => zona(`med${V.id}`, 128, 128, (x) => { x.fillStyle = '#2e1b0c'; cerchio(x, 64, 64, 63); x.fillStyle = '#e9c48c'; cerchio(x, 64, 64, 58); x.fillStyle = V.colore; cerchio(x, 64, 64, 50); figura(x, V.id) })

/** Dal sistema della via (di lato, su, avanti) a quello del mondo. */
export function telaio(V, s, altezza) {
  const P = V.posto(s), o = new THREE.Group(), y = altezza(P.x, P.z)
  o.position.set(P.x, y, P.z); o.rotation.y = Math.atan2(P.tx, P.tz)
  const mondo = (lx, lz) => [P.x + P.tz * lx + P.tx * lz, P.z - P.tx * lx + P.tz * lz]
  return { P, o, y, mondo, suolo: (lx, lz) => altezza(...mondo(lx, lz)) - y }
}

export function portale({ V, G, altezza }) {
  const { o, suolo } = telaio(V, 0, altezza), T = { solidi: [], teli: [] }, dipinti = [], m = 4, alto = 4.7
  const cima = Math.max(suolo(-m, 0), suolo(m, 0)) + alto
  for (const l of [-1, 1]) {
    const b = suolo(l * m, 0)
    T.solidi.push(tronco([l * m, b - 0.5, 0], [l * (m - 0.12), cima + 0.35, 0], 0.27, l + 2), tronco([l * (m + 0.9), suolo(l * (m + 0.9), 0.5) - 0.4, 0.5], [l * (m - 0.05), cima - 1.5, 0.05], 0.15, l + 5))
    T.solidi.push(cumulo(0.75, [l * (m + 0.1), b + 0.05, 0.1], 0.55, l + 3), cumulo(0.36, [l * (m - 0.12), cima + 0.38, 0], 0.5, l + 7))
    for (let k = 0; k < 4; k++) T.solidi.push(tinto(metti(new THREE.DodecahedronGeometry(0.2 + 0.07 * (k % 3)), [l * m + Math.cos(k * 1.7) * 0.6, b + 0.05, Math.sin(k * 1.7) * 0.6]), k % 2 ? '#6d7078' : '#83868f'))
    // la corda, la lanterna e il nastro del colore del percorso
    T.solidi.push(tubo([l * (m - 0.75), cima - 0.2, 0], [l * (m - 0.75), cima - 0.85, 0], 0.014, '#2a2f3a', 4)); lanterna(T, [l * (m - 0.75), cima - 1.1, 0], '#ffd27a', 1.35)
    for (let k = 0; k < 3; k++) T.solidi.push(tinto(metti(new THREE.TorusGeometry(0.285, 0.035, 5, 14), [l * (m - 0.03), b + 1.15 + k * 0.13, 0], [Math.PI / 2, 0, 0]), k === 1 ? '#ffffff' : V.colore))
    const px = l * (m + 5), py = suolo(px, -5)
    T.solidi.push(tronco([px, py - 0.3, -5], [px, py + 1.9, -5], 0.1, l + 9, false, 7)); festoni(T, [l * (m + 0.2), cima - 0.4, -0.15], [px, py + 1.85, -5], [V.colore, '#ffffff', '#ffb52e'])
  }
  T.solidi.push(tronco([-m - 0.8, cima, 0], [m + 0.8, cima + 0.06, 0], 0.24, 11, true, 12), tronco([-m + 0.1, cima - 0.62, 0], [m - 0.1, cima - 0.58, 0], 0.12, 12, true, 8))
  T.teli.push(...doppio(insegna(V), 4.6, 1.05, [0, cima - 1.28, 0], 0.07)); T.solidi.push(scatola(4.72, 1.15, 0.12, '#3a2412', [0, cima - 1.28, 0]))
  for (const l of [-1, 1]) T.solidi.push(tubo([l * 1.9, cima - 0.55, 0], [l * 1.9, cima - 0.75, 0], 0.02, '#2a2f3a', 4))
  T.solidi.push(tinto(metti(new THREE.CylinderGeometry(0.86, 0.86, 0.16, 24), [0, cima + 0.95, 0], [Math.PI / 2, 0, 0]), '#3a2412'), cumulo(0.5, [0, cima + 1.78, 0], 0.34, 5)); T.teli.push(...doppio(medaglione(V), 1.62, 1.62, [0, cima + 0.95, 0], 0.09))
  // le orme di vernice che ci portano, dalla pista alla porta
  for (let z = -20; z < -1.5; z += 3.2) { const k = 1.05; for (const l of [-1, 1]) dipinti.push(striscia(suolo, [[0, z + 1.3], [l * k, z]], [[0, z + 0.65], [l * k, z - 0.65]], V.colore, 0.13)) }
  o.add(fondi(T.solidi), new THREE.Mesh(mergeGeometries(T.teli), stampa()), colorante(fondi(dipinti, COLORANTE ??= new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.62, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), false))); o.updateMatrixWorld(true); G.add(o)
}

const oro = '#ffc21a'
export function uscita({ V, G, altezza }) {
  const { o, suolo, mondo } = telaio(V, V.lunga - 9, altezza), T = { solidi: [], teli: [] }, m = V.P.mezza > 6 ? 5.5 : V.P.mezza + 1
  for (const l of V.nascosta ? [] : [-1, 1]) { // le vie nascoste hanno solo il baule, con una lanterna accanto
    const b = suolo(l * m, 0), cima = b + 3.3
    T.solidi.push(tronco([l * m, b - 0.4, 0], [l * m, cima, 0], 0.17, l + 20), cumulo(0.24, [l * m, cima, 0], 0.55, l), cumulo(0.5, [l * m, b, 0], 0.5, l + 2)); lanterna(T, [l * (m - 0.42), cima - 0.75, 0], '#9dffb0', 1.1)
    T.solidi.push(tubo([l * m, cima - 0.4, 0], [l * (m - 0.42), cima - 0.4, 0], 0.03, '#1c1f26', 5), tubo([l * (m - 0.42), cima - 0.4, 0], [l * (m - 0.42), cima - 0.5, 0], 0.012, '#1c1f26', 4))
  }
  if (V.nascosta) lanterna(T, [m - 0.1, suolo(m - 0.1, 1.3) + 0.24, 1.3], '#ffd27a', 1.2); else festoni(T, [-m, suolo(-m, 0) + 3.2, 0], [m, suolo(m, 0) + 3.2, 0], ['#16a352', '#ffffff', '#ffb52e', V.colore])
  // il baule, aperto e pieno
  const bx = m - 1.1, by = suolo(bx, 1.6), B = []
  B.push(scatola(1.2, 0.55, 0.78, '#6b3d1c', [0, 0.32, 0]), tinto(metti(new THREE.CylinderGeometry(0.39, 0.39, 1.2, 14, 1, false, 0, Math.PI), [0, 0.86, 0.36], [0, 0, Math.PI / 2]).rotateX(0), '#7d4a24'))
  for (const x of [-0.45, 0.45]) B.push(scatola(0.1, 0.6, 0.82, oro, [x, 0.32, 0])); B.push(scatola(1.24, 0.08, 0.82, oro, [0, 0.58, 0]), scatola(0.22, 0.22, 0.05, '#ffe08a', [0, 0.42, -0.42]))
  for (let k = 0; k < 14; k++) B.push(tinto(metti(new THREE.CylinderGeometry(0.13, 0.13, 0.035, 12), [-0.42 + (k % 5) * 0.21, 0.64 + (k % 3) * 0.05, -0.2 + (k % 4) * 0.13], [0.5 * Math.sin(k * 2.1), 0, 0.5 * Math.cos(k * 1.3)]), k % 3 ? oro : '#ffe08a'))
  for (const g of B) metti(g, [bx, by, 1.6], [0, 0.5, 0]); T.solidi.push(...B, cumulo(0.9, [bx, by - 0.1, 1.7], 0.3, 4))
  V.baule = [...mondo(bx, 1.6), by + altezza(...mondo(0, 0)) + 0.7]
  o.add(fondi(T.solidi), new THREE.Mesh(mergeGeometries(T.teli), stampa())); o.updateMatrixWorld(true); G.add(o)
}

/** Le monete che saltano fuori dal baule e ti raggiungono. */
export class Zampillo {
  constructor(scena, n = 22) {
    const g = mergeGeometries([tinto(new THREE.CylinderGeometry(0.2, 0.2, 0.045, 16).rotateX(Math.PI / 2), oro), tinto(new THREE.TorusGeometry(0.2, 0.035, 6, 18), '#f08a00')])
    this.o = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, emissive: 0x6e3c00, roughness: 0.3, metalness: 0.45 }), n)
    this.o.frustumCulled = false; this.o.visible = false; scena.add(this.o); this.n = n; this.t = 9; this.p = new THREE.Object3D()
  }
  parti([x, z, y]) { this.da = [x, y, z]; this.t = 0; this.o.visible = true; this.c = Array.from({ length: this.n }, () => [(Math.random() - 0.5) * 5, 4 + Math.random() * 4, (Math.random() - 0.5) * 5, Math.random() * 0.35]) }
  passo(dt, d) {
    if (this.t > 2.4) { this.o.visible = false; return } this.t += dt
    this.c.forEach(([vx, vy, vz, r], i) => {
      const t = Math.max(0, this.t - r), k = Math.min(1, Math.max(0, (t - 0.55) / 0.8)) ** 2, X = this.da[0] + vx * t, Y = this.da[1] + vy * t - 4.9 * t * t, Z = this.da[2] + vz * t
      this.p.position.set(X + (d.x - X) * k, Math.max(Y, this.da[1] - 0.6) * (1 - k) + ((d.y ?? 0) + 1) * k, Z + (d.z - Z) * k); this.p.rotation.set(t * 5 + i, t * 7, 0); this.p.scale.setScalar(k >= 1 ? 0 : 1 - 0.5 * k); this.p.updateMatrix(); this.o.setMatrixAt(i, this.p.matrix)
    }); this.o.instanceMatrix.needsUpdate = true
  }
}

/** Le tracce di chi ci è già passato, e i paletti del colore del percorso dove non ci sono gli alberi a fare da corridoio. */
let _solchi = null
function solchi() {
  if (_solchi) return _solchi
  const t = document.createElement('canvas'); t.width = 256; t.height = 1024; const x = t.getContext('2d'); x.lineCap = 'round'
  for (const [c, a, f, forza] of [[70, 34, 0, 0.5], [128, 46, 2.1, 0.62], [176, 30, 4, 0.5], [110, 58, 5.2, 0.34]]) for (const d of [-4.5, 4.5]) for (const [col, w, dx] of [[`rgba(255,255,255,${forza * 0.6})`, 2, -2.5], [`rgba(52,96,176,${forza * 0.72})`, 3, 0]]) {
    x.strokeStyle = col; x.lineWidth = w; x.beginPath(); for (let y = -20; y <= 1044; y += 12) { const u = y / 1024 * 6.2832; x[y === -20 ? 'moveTo' : 'lineTo'](c + d + dx + a * Math.sin(u * 2 + f) * 0.6 + a * 0.4 * Math.sin(u + f * 2), y) } x.stroke()
  }
  const T = new THREE.CanvasTexture(t); T.colorSpace = THREE.SRGBColorSpace; T.wrapT = THREE.RepeatWrapping; T.anisotropy = 8
  return (_solchi = new THREE.MeshBasicMaterial({ map: T, transparent: true, depthWrite: false, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 }))
}
export function traccia({ V, G, altezza }, salta = () => false) {
  const L = Math.min(V.P.mezza - 0.6, 5), NL = 6, pos = [], uv = [], col = [], idx = [], da = V.nascosta ? -20 : -4, n = Math.floor((V.lunga - da - 4) / 1.6)
  for (let i = 0; i <= n; i++) for (let j = 0; j <= NL; j++) { const s = i * 1.6 + da, l = (j / NL * 2 - 1) * L, p = V.posto(s, l); pos.push(p.x, altezza(p.x, p.z) + 0.05, p.z); uv.push(0.5 - l / 9, s / 26); col.push(1, 1, 1, Math.min(1, i / 8, (n - i) / 8) * (salta(s) ? 0 : 1)) }
  for (let i = 0; i < n; i++) for (let j = 0; j < NL; j++) { const a = i * (NL + 1) + j, b = a + NL + 1; idx.push(a, a + 1, b, a + 1, b + 1, b) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setIndex(idx)
  const m = new THREE.Mesh(g, solchi()); m.renderOrder = 1; m.material.side = THREE.DoubleSide; G.add(m)
  if (V.nascosta || V.tipo === 'bosco' || V.tipo === 'serpentina') return
  const S = [] // paletti di bambù con la testa colorata e una pezza
  for (let s = 16, k = 0; s < V.lunga - 16; s += 24, k++) for (const l of [-1, 1]) {
    if (salta(s)) continue
    const p = V.posto(s, l * (V.P.mezza - 0.3)), y = altezza(p.x, p.z); if (V.ostacoli.some((o) => Math.hypot(o[0] - p.x, o[1] - p.z) < o[2] + 0.6)) continue
    S.push(tubo([p.x, y - 0.3, p.z], [p.x, y + 1.75, p.z], 0.028, '#d8b878', 6), tubo([p.x, y + 1.42, p.z], [p.x, y + 1.8, p.z], 0.05, V.colore, 7), cumulo(0.16, [p.x, y, p.z], 0.5, k), tinto(metti(new THREE.BoxGeometry(0.42, 0.26, 0.015), [p.x - p.tz * l * 0.24, y + 1.28, p.z + p.tx * l * 0.24], [0, Math.atan2(p.tx, p.tz), 0]), V.colore))
  }
  G.add(fondi(S))
}
