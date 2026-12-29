// Le porte dei percorsi segreti: tronchi scortecciati, tettuccio di neve, insegna intagliata, medaglione e lanterne accese.
// All'uscita un arco più piccolo e il baule del premio, da cui le monete ti saltano addosso.
import { accendi } from './lumi.js'
import * as THREE from 'three'
import { baule } from './baule.js'
export { Zampillo } from './baule.js'
import { spruzza } from './bordi.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { sasso, tavola, tronco } from './scorza.js'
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
  bivio: (x) => { x.lineWidth = 9; x.lineCap = 'round'; x.beginPath(); x.moveTo(64, 104); x.lineTo(64, 78); x.bezierCurveTo(64, 58, 38, 62, 36, 34); x.moveTo(64, 78); x.bezierCurveTo(64, 58, 90, 62, 92, 34); x.stroke(); pieno(x, [[26, 44], [36, 24], [46, 44]]); pieno(x, [[82, 44], [92, 24], [102, 44]]); cerchio(x, 64, 38, 6) },
}
export function figura(x, id, colore = '#fff') { x.save(); x.fillStyle = x.strokeStyle = colore; FIGURE[id]?.(x); x.restore() }

export { tronco }
/** Un cumulo di neve posato. */
export const cumulo = (r, dove, alto = 0.6, seme = 1) => tinto(metti(grumo(r, 0.05, seme, 22), dove, [0, 0, 0], [1, alto, 1]), (x, y) => (y < dove[1] ? '#d5e1f4' : '#f6f9fe'))

/** Il vetro acceso: chiaro attorno alla fiamma, bruno verso gli angoli, un filo di brina in basso. */
const vetro = (luce) => zona(`lume${luce}`, 64, 88, (x, w, h) => {
  x.fillStyle = luce; x.fillRect(0, 0, w, h); const g = x.createRadialGradient(w / 2, h * 0.56, 2, w / 2, h * 0.56, h * 0.62); g.addColorStop(0, 'rgba(255,255,240,1)'); g.addColorStop(0.18, 'rgba(255,240,196,.85)'); g.addColorStop(0.5, 'rgba(255,200,110,.15)'); g.addColorStop(1, 'rgba(70,34,8,.72)'); x.fillStyle = g; x.fillRect(0, 0, w, h)
  x.fillStyle = 'rgba(120,70,30,.55)'; x.fillRect(w / 2 - 6, h * 0.70, 12, h * 0.3); x.fillStyle = '#fffdf0'; x.beginPath(); x.ellipse(w / 2, h * 0.56, 4.5, 11, 0, 0, 7); x.fill(); const n = x.createLinearGradient(0, h * 0.82, 0, h); n.addColorStop(0, 'rgba(255,255,255,0)'); n.addColorStop(1, 'rgba(240,246,255,.75)'); x.fillStyle = n; x.fillRect(0, h * 0.82, w, h * 0.18)
})
/** Una lanterna di ferro con i vetri accesi. */
export function lanterna(T, [x, y, z], luce = '#ffd27a', k = 1) {
  const w = 0.13 * k, h = 0.34 * k; (T.lumi ??= []).push([x, y, z, 1.5 * k, luce, { forza: 1.3 }])
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) T.solidi.push(scatola(0.03 * k, h, 0.03 * k, '#1c1f26', [x + a * w, y, z + b * w]))
  const ferro = '#1c1f26', giro = (P, c) => tinto(new THREE.LatheGeometry(P.map(([a, b]) => new THREE.Vector2(a * k, b * k)), 4).rotateY(Math.PI / 4).translate(x, y, z).toNonIndexed(), c)
  // tettuccio a padiglione con la gronda, comignolo, anello, piastra sotto coi piedini, traversine sui vetri; dentro la candela
  T.solidi.push(giro([[0.255, 0.165], [0.262, 0.178], [0.17, 0.245], [0.075, 0.30], [0.07, 0.335], [0.09, 0.34], [0.06, 0.37], [0.001, 0.38]], ferro), giro([[0.225, 0.20], [0.2, 0.245], [0.13, 0.285], [0.08, 0.31]], '#f2f6fc'), giro([[0.001, -0.215], [0.17, -0.215], [0.215, -0.19], [0.215, -0.172], [0.19, -0.165]], ferro))
  T.solidi.push(tinto(metti(new THREE.TorusGeometry(0.045 * k, 0.009 * k, 8, 18), [x, y + 0.42 * k, z]), ferro)); for (let q = 0; q < 4; q++) { const g = q * Math.PI / 2, s = Math.sin(g), c = Math.cos(g); T.solidi.push(tinto(metti(new THREE.BoxGeometry(w * 1.9, 0.014 * k, 0.014 * k), [x + s * (w + 0.008 * k), y + 0.05 * k, z + c * (w + 0.008 * k)], [0, g, 0]), ferro)) }
  for (let q = 0; q < 4; q++) { const g = q * Math.PI / 2; T.teli.push(pannello(vetro(luce), w * 1.9, h * 0.94, [x + Math.sin(g) * w, y, z + Math.cos(g) * w], g)) }
}

// solo le lettere, dipinte a pennello sulle tavole e scrostate dal gelo: il resto della tela è trasparente
const insegna = (V) => zona(`via${V.id}`, 420, 96, (x, w, h) => {
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 60px "Barlow Condensed", sans-serif'
  x.fillStyle = '#2a1708'; x.fillText(V.nome, w / 2 + 2.5, h / 2 + 7, w - 74); x.fillStyle = '#f1e6cc'; x.fillText(V.nome, w / 2, h / 2 + 4, w - 74)
  x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 150; i++) { const a = Math.abs(Math.sin(i * 12.9898) * 43758.5) % 1, b = Math.abs(Math.sin(i * 78.233) * 12543.7) % 1; x.fillStyle = `rgba(0,0,0,${0.5 + a / 2})`; x.beginPath(); x.ellipse(a * w, b * h, 1.5 + 5 * b * a, 0.7 + a, 0, 0, 7); x.fill() }
  x.globalCompositeOperation = 'source-over'
})
/** Le frecce a terra sono colorante sulla neve, come le righe della pista: granulose, e la neve si vede sotto. */
let COLORANTE = null
const colorante = (m) => { if (!m.material.userData.neve) { m.material.userData.neve = true; spruzza(m.material, false) } m.renderOrder = 1; m.castShadow = m.receiveShadow = false; return m }
/** Righe e frecce di colorante posate sulla neve, tutte con lo stesso materiale. */
export const vernicia = (pezzi) => colorante(fondi(pezzi, COLORANTE ??= new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.62, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), false))
const medaglione = (V) => zona(`med${V.id}`, 128, 128, (x) => { x.fillStyle = '#4a2f1a'; cerchio(x, 64, 64, 55); x.fillStyle = V.colore; cerchio(x, 64, 64, 52); figura(x, V.id, '#f4efe2') })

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
    for (let k = 0; k < 4; k++) T.solidi.push(sasso(0.2 + 0.07 * (k % 3), [l * m + Math.cos(k * 1.7) * 0.6, b + 0.05, Math.sin(k * 1.7) * 0.6], k + 3 + l, k % 2 ? '#6d7078' : '#83868f'))
    // la corda, la lanterna e il nastro del colore del percorso
    T.solidi.push(tubo([l * (m - 0.75), cima - 0.2, 0], [l * (m - 0.75), cima - 0.85, 0], 0.014, '#2a2f3a', 8)); lanterna(T, [l * (m - 0.75), cima - 1.1, 0], '#ffd27a', 1.35)
    for (let k = 0; k < 3; k++) T.solidi.push(tinto(metti(new THREE.TorusGeometry(0.283, 0.026, 10, 28), [l * (m - 0.03), b + 1.15 + k * 0.13, 0], [Math.PI / 2, 0, 0]), k === 1 ? '#ffffff' : V.colore))
    const px = l * (m + 5), py = suolo(px, -5)
    T.solidi.push(tronco([px, py - 0.3, -5], [px, py + 1.9, -5], 0.1, l + 9, false, 7)); festoni(T, [l * (m + 0.2), cima - 0.4, -0.15], [px, py + 1.85, -5], [V.colore, '#ffffff', '#ffb52e'])
  }
  T.solidi.push(tronco([-m - 0.8, cima, 0], [m + 0.8, cima + 0.06, 0], 0.24, 11, true, 12), tronco([-m + 0.1, cima - 0.62, 0], [m - 0.1, cima - 0.58, 0], 0.12, 12, true, 8))
  T.teli.push(...doppio(insegna(V), 4.6, 1.05, [0, cima - 1.28, 0], 0.07)); for (const [k, y] of [0.36, 0, -0.36].entries()) T.solidi.push(tavola(5.16, 0.352, 0.11, '#6a4627', [0.03 * (k - 1), cima - 1.28 + y, 0], k + 2)); for (const l of [-1, 1]) for (const q of [-1, 1]) T.solidi.push(tavola(0.12, 1.12, 0.05, '#2b2e33', [l * 2.24, cima - 1.28, q * 0.085], l + 5, false))
  for (const l of [-1, 1]) T.solidi.push(tubo([l * 2.24, cima - 0.55, 0], [l * 2.24, cima - 0.75, 0], 0.02, '#2a2f3a', 8))
  { // una fetta di tronco grosso coi suoi anelli, la figura dipinta sopra, la neve posata sull'orlo
    const c = cima + 0.98; T.solidi.push(tronco([0, c, -0.09], [0, c, 0.09], 0.9, 6, true, 40, 0), tinto(new THREE.TorusGeometry(0.885, 0.085, 10, 26, 1.7).rotateZ(Math.PI / 2 - 0.85).scale(1, 1, 1.15).translate(0, c + 0.035, 0), '#f3f7fd'))
    for (const l of [-1, 1]) T.solidi.push(tronco([l * 0.75, cima + 0.1, 0.02], [l * 0.5, c - 0.55, 0.02], 0.05, l + 31)); T.teli.push(...doppio(medaglione(V), 1.62, 1.62, [0, c, 0], 0.1)) }
  for (const l of [-1, 1]) for (const q of [-1, 1]) for (const y of [-0.36, 0, 0.36]) T.solidi.push(tinto(metti(new THREE.LatheGeometry([[0.03, 0], [0.028, 0.01], [0.016, 0.02], [0.0005, 0.023]].map(([a, b]) => new THREE.Vector2(a, b)), 9), [l * 2.24, cima - 1.28 + y, q * 0.11], [q * Math.PI / 2, 0, 0]), '#4a4e55')) // i bulloni delle fasce
  // le orme di vernice che ci portano, dalla pista alla porta
  for (let z = -20; z < -1.5; z += 3.2) { const k = 1.05; for (const l of [-1, 1]) dipinti.push(striscia(suolo, [[0, z + 1.3], [l * k, z]], [[0, z + 0.65], [l * k, z - 0.65]], V.colore, 0.13)) }
  accendi(o, T.lumi); o.add(fondi(T.solidi), new THREE.Mesh(mergeGeometries(T.teli), stampa()), vernicia(dipinti)); o.updateMatrixWorld(true); G.add(o)
}

const oro = '#ffc21a'
export function uscita({ V, G, altezza }) {
  const { o, suolo, mondo } = telaio(V, V.lunga - 9, altezza), T = { solidi: [], teli: [] }, m = V.P.mezza > 6 ? 5.5 : V.P.mezza + 1
  for (const l of V.nascosta ? [] : [-1, 1]) { // le vie nascoste hanno solo il baule, con una lanterna accanto
    const b = suolo(l * m, 0), cima = b + 3.3
    T.solidi.push(tronco([l * m, b - 0.4, 0], [l * m, cima, 0], 0.17, l + 20), cumulo(0.24, [l * m, cima, 0], 0.55, l), cumulo(0.5, [l * m, b, 0], 0.5, l + 2)); lanterna(T, [l * (m - 0.42), cima - 0.75, 0], '#9dffb0', 1.1)
    T.solidi.push(tubo([l * m, cima - 0.4, 0], [l * (m - 0.42), cima - 0.4, 0], 0.03, '#1c1f26', 10), tubo([l * (m - 0.42), cima - 0.4, 0], [l * (m - 0.42), cima - 0.5, 0], 0.012, '#1c1f26', 4))
  }
  if (V.nascosta) lanterna(T, [m - 0.1, suolo(m - 0.1, 1.3) + 0.24, 1.3], '#ffd27a', 1.2); else festoni(T, [-m, suolo(-m, 0) + 3.2, 0], [m, suolo(m, 0) + 3.2, 0], ['#16a352', '#ffffff', '#ffb52e', V.colore])
  // il baule, aperto e pieno
  const bx = m - 1.1, by = suolo(bx, 1.6), B = []
  B.push(scatola(1.2, 0.55, 0.78, '#6b3d1c', [0, 0.32, 0]), tinto(metti(new THREE.CylinderGeometry(0.39, 0.39, 1.2, 14, 1, false, 0, Math.PI), [0, 0.86, 0.36], [0, 0, Math.PI / 2]).rotateX(0), '#7d4a24'))
  for (const x of [-0.45, 0.45]) B.push(scatola(0.1, 0.6, 0.82, oro, [x, 0.32, 0])); B.push(scatola(1.24, 0.08, 0.82, oro, [0, 0.58, 0]), scatola(0.22, 0.22, 0.05, '#ffe08a', [0, 0.42, -0.42]))
  for (let k = 0; k < 14; k++) B.push(tinto(metti(new THREE.CylinderGeometry(0.13, 0.13, 0.035, 12), [-0.42 + (k % 5) * 0.21, 0.64 + (k % 3) * 0.05, -0.2 + (k % 4) * 0.13], [0.5 * Math.sin(k * 2.1), 0, 0.5 * Math.cos(k * 1.3)]), k % 3 ? oro : '#ffe08a'))
  o.add(baule(fondi(B), bx, by))
  T.solidi.push(cumulo(0.9, [bx, by - 0.1, 1.7], 0.3, 4))
  V.baule = [...mondo(bx, 1.6), by + altezza(...mondo(0, 0)) + 0.7]
  o.add(fondi(T.solidi), new THREE.Mesh(mergeGeometries(T.teli), stampa())); accendi(o, T.lumi); o.updateMatrixWorld(true); G.add(o)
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
    S.push(tubo([p.x, y - 0.3, p.z], [p.x, y + 1.75, p.z], 0.028, '#d8b878', 12), tubo([p.x, y + 1.42, p.z], [p.x, y + 1.8, p.z], 0.05, V.colore, 14), cumulo(0.16, [p.x, y, p.z], 0.5, k), tinto(metti(new THREE.BoxGeometry(0.42, 0.26, 0.015), [p.x - p.tz * l * 0.24, y + 1.28, p.z + p.tx * l * 0.24], [0, Math.atan2(p.tx, p.tz), 0]), V.colore))
  }
  G.add(fondi(S))
}
