// Le cose che i personaggi della storia tengono in mano, e come le tengono: il boccale di vetro per il manico (lo stesso dei clienti, calici-vicini.js),
// il thermos, la cartina di carta piegata a fisarmonica retta con due mani. Qui si decide dove vanno le mani; le ossa le muove corpo-attore.js.
// Spazio della persona: +x la sua sinistra, y su, +z avanti. Mano 1 = destra.
import * as THREE from 'three'
import { calicePerMano } from './persone-cose.js'
import { RACINES } from './racines.js'
import { caso, nuvole } from './scultura.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), liscio = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const PEZZI = new Map(), vento = { value: 0 }

// ───────── La carta
const W = 0.50, H = 0.335, ANTE = 6
/** Il foglio aperto: u, v 0–1 → metri. Le ante restano un poco a zigzag, la piega di mezzo tiene, il foglio si imbarca fra le mani e gli angoli alti ricadono. */
function foglio(u, v) {
  const a = u * ANTE, i = Math.floor(Math.min(a, ANTE - 1e-6)), f = a - i, zig = (i % 2 ? 1 - f : f) - 0.5, x = (u - 0.5) * 2, y = (v - 0.5) * 2, su = Math.max(0, y)
  let z = 0.0135 * Math.sign(zig) * Math.pow(Math.abs(zig) * 2, 0.86) * (0.75 + 0.35 * caso(i + 3)) // le ante
  z += 0.0065 * Math.pow(Math.max(0, 1 - Math.abs(y) * 2.2), 1.3) // la piega di traverso
  z -= 0.034 * (1 - x * x) * (0.55 + 0.45 * su) - 0.016 // imbarcato fra le due mani
  z -= 0.030 * su * su * Math.pow(Math.abs(x), 3) + 0.012 * su * su * su // in alto nessuno lo tiene
  z += 0.0011 * (nuvole(u * 9, v * 7, 3, 3) - 0.5) * 2
  return [x * W / 2 * 0.985, y * H / 2 - 0.006 * su * x * x, z]
}
function geoCarta() {
  const nu = ANTE * 10, nv = 30, pos = [], uv = [], idx = [], n = (nu + 1) * (nv + 1)
  for (const lato of [1, -1]) for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, p = foglio(u, v); pos.push(p[0], p[1], p[2] + lato * 0.00022); uv.push(lato > 0 ? u : 1 - u, v) }
  for (const q of [0, 1]) for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = q * n + j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; q ? idx.push(a, c, b, b, c, d) : idx.push(a, b, c, b, d, c) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g
}
const TINTE = { blu: '#1450b4', rossa: '#c4201a', nera: '#17191c' }
/** Il panorama dipinto, come sulle cartine vere: creste in ombra e in luce, boschi, piste coi numeri, impianti, paese in basso, legenda. */
function stampa() {
  const w = 1536, h = 1024, t = document.createElement('canvas'); t.width = w; t.height = h; const x = t.getContext('2d'), F = 'Arial, sans-serif'
  const cielo = x.createLinearGradient(0, 90, 0, 420); cielo.addColorStop(0, '#3f86c9'); cielo.addColorStop(1, '#d5e8f4'); x.fillStyle = cielo; x.fillRect(0, 0, w, h)
  const cima = (k, a) => 250 + k * 62 - (150 - k * 26) * Math.pow(nuvole(a * (3.1 + k) + k * 9.3, k * 4.7, 1, 5), 1.25) * 1.55 + k * 14
  for (let k = 0; k < 4; k++) for (let c = 0; c < w; c += 2) { // le creste, dalla più lontana: ogni colonna prende luce secondo la pendenza
    const a = c / w, y = cima(k, a), d = (cima(k, a + 0.004) - cima(k, a - 0.004)) / 8
    for (let r = y; r < (k === 3 ? h : y + 190); r += 5) { const q = nuvole(a * 26 + (r - y) * 0.006 * Math.sign(d + 0.01), r * 0.013 + k * 3, k, 4), luce = Math.max(0, Math.min(1, 0.60 - d * 0.42 + (q - 0.5) * 1.25)), lon = (3 - k) * 0.13, R = 146 + 106 * luce, G = 176 + 76 * luce, B = 214 + 40 * luce; x.fillStyle = `rgb(${R + (190 - R) * lon | 0},${G + (214 - G) * lon | 0},${B + (236 - B) * lon | 0})`; x.fillRect(c, r, 2.6, 5.6) } }
  const bosco = (px, py) => liscio(0.50, 0.60, nuvole(px * 0.0058 + 4, py * 0.0075, 7, 4)) * liscio(400, 560, py) // sotto il limite degli alberi
  // le piste: dal crinale al paese, con le curve larghe; i numeri e i colori sono quelli veri
  const piste = RACINES.map((p, i) => ({ n: (p.nome.match(/^\w+(?= ·)/) ?? [String(i * 3 + 2)])[0], c: p.colore })), extra = [{ n: '3', c: 'blu' }, { n: '5', c: 'blu' }, { n: '9', c: 'blu' }], linee = [...piste, ...extra].map((p, i, L) => { const x0 = 170 + (w - 330) * ((i * 0.618) % 1), x1 = 300 + (w - 620) * ((i * 0.618 * 1.7 + 0.2) % 1), y0 = 372 + 70 * caso(i + 2), y1 = 730 + 90 * caso(i + 8), P = []; for (let k = 0; k <= 40; k++) { const u = k / 40; P.push([x0 + (x1 - x0) * liscio(0, 1, u) + 34 * Math.sin(u * 9 + i * 2) * Math.sin(Math.PI * u) + 14 * Math.sin(u * 21 + i), y0 + (y1 - y0) * u]) } return { ...p, P } })
  const vicino = (px, py) => { let m = 1e9; for (const l of linee) for (let k = 0; k < l.P.length; k += 2) m = Math.min(m, Math.hypot(l.P[k][0] - px, l.P[k][1] - py)); return m }
  for (let i = 0; i < 5200; i++) { const py = 400 + 470 * Math.pow(i / 5200, 0.9), px = caso(i * 1.7) * w; if (bosco(px, py) < 0.3 + 0.6 * caso(i + 0.5) || vicino(px, py) < 17) continue; const s = 5 + (py - 380) * 0.017, v = caso(i * 3.1); for (const [q, tinta] of [[1, `rgb(${28 + 20 * v | 0},${66 + 26 * v | 0},${58 + 14 * v | 0})`], [-1, `rgb(${52 + 26 * v | 0},${98 + 30 * v | 0},${74 + 18 * v | 0})`]]) { x.fillStyle = tinta; x.beginPath(); x.moveTo(px, py - s * 2.1); x.lineTo(px + q * s * 0.62, py); x.lineTo(px, py); x.fill() } }
  x.lineCap = x.lineJoin = 'round'; const traccia = (P) => { x.beginPath(); P.forEach(([a, b], k) => x[k ? 'lineTo' : 'moveTo'](a, b)) }
  for (const [spesso, chiaro] of [[17, 1], [9, 0]]) for (const l of linee) { traccia(l.P); x.lineWidth = spesso; x.strokeStyle = chiaro ? 'rgba(255,255,255,.95)' : TINTE[l.c] ?? TINTE.rossa; x.stroke() }
  for (let i = 0; i < 6; i++) { const a = [330 + i * 170 + 40 * caso(i), 790 + 22 * caso(i + 4)], b = [230 + i * 215 + 50 * caso(i + 9), 385 + 60 * caso(i + 1)]; x.strokeStyle = '#14181d'; x.lineWidth = 3.4; traccia([a, b]); x.stroke(); x.fillStyle = '#14181d'; for (const q of [a, b]) x.fillRect(q[0] - 8, q[1] - 8, 16, 16); for (let k = 1; k < 9; k++) x.fillRect(a[0] + (b[0] - a[0]) * k / 9 - 2.5, a[1] + (b[1] - a[1]) * k / 9 + 1, 5, 8) }
  x.textAlign = 'center'; x.textBaseline = 'middle'; for (const l of linee) for (const k of [11, 28]) { const [a, b] = l.P[k]; x.fillStyle = '#fff'; x.beginPath(); x.arc(a, b, 17, 0, 7); x.fill(); x.fillStyle = TINTE[l.c] ?? TINTE.rossa; x.beginPath(); x.arc(a, b, 14, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = `700 ${l.n.length > 1 ? 15 : 19}px ${F}`; x.fillText(l.n, a, b + 1) }
  for (let i = 0; i < 46; i++) { const a = 560 + 420 * caso(i * 2.3), b = 850 + 55 * caso(i * 5.1), s = 9 + 6 * caso(i); x.fillStyle = ['#e9dcc2', '#f4efe2', '#d9c09a'][i % 3]; x.fillRect(a - s, b - s, 2 * s, 1.5 * s); x.fillStyle = i % 4 ? '#8c4a33' : '#f4f8fc'; x.beginPath(); x.moveTo(a - s * 1.25, b - s); x.lineTo(a, b - s * 1.9); x.lineTo(a + s * 1.25, b - s); x.fill() }
  x.fillStyle = '#0d2f66'; x.fillRect(0, 0, w, 92); x.fillStyle = '#e8b32a'; x.fillRect(0, 92, w, 7); x.textAlign = 'left'; x.fillStyle = '#fff'; x.font = `700 58px ${F}`; x.fillText('Racines · Giovo', 34, 49); x.textAlign = 'right'; x.font = `600 31px ${F}`; x.fillText('Cartina delle piste · Pistenplan', w - 34, 50)
  x.fillStyle = 'rgba(250,251,250,.94)'; x.fillRect(0, h - 96, w, 96); x.textAlign = 'left'; x.font = `600 23px ${F}`; [['blu', 'facile · leicht'], ['rossa', 'media · mittel'], ['nera', 'difficile · schwer']].forEach(([c, s], i) => { x.fillStyle = TINTE[c]; x.fillRect(36 + i * 270, h - 56, 46, 14); x.fillStyle = '#1c2228'; x.fillText(s, 94 + i * 270, h - 48) }); x.font = `400 14px ${F}`; for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) x.fillText(['Rifugio aperto fino alle 16.30', 'Orario impianti 8.30–16.15', 'Lawinenbulletin beachten', 'Soccorso piste 112'][(r + c) % 4], 880 + c * 218, h - 78 + r * 20)
  x.strokeStyle = '#f7f5ec'; x.lineWidth = 26; x.strokeRect(0, 0, w, h) // il margine bianco del foglio
  // le pieghe: un'ombra da una parte, un filo di luce dall'altra, e dove si incrociano la carta è consumata
  for (let i = 1; i < ANTE; i++) { const c = w * i / ANTE; x.fillStyle = 'rgba(20,28,40,.16)'; x.fillRect(c, 0, 4, h); x.fillStyle = 'rgba(255,255,255,.50)'; x.fillRect(c - 3, 0, 3, h); for (let k = 0; k < 60; k++) { x.fillStyle = `rgba(250,249,243,${0.35 + 0.5 * caso(k + i)})`; x.fillRect(c - 8 + 16 * caso(k * 3 + i), h / 2 - 12 + 24 * caso(k * 7 + i), 1 + 4 * caso(k), 1 + 3 * caso(k + 2)) } }
  x.fillStyle = 'rgba(20,28,40,.14)'; x.fillRect(0, h / 2, w, 4); x.fillStyle = 'rgba(255,255,255,.45)'; x.fillRect(0, h / 2 - 3, w, 3)
  const T = new THREE.CanvasTexture(t); T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = 8; return T
}
function carta() {
  const m = new THREE.MeshStandardMaterial({ map: stampa(), roughness: 0.62, metalness: 0, color: 0xe9e9e6 })
  m.onBeforeCompile = (s) => { s.uniforms.vento = vento; s.vertexShader = 'uniform float vento;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    { float su = smoothstep(-.02, .17, position.y), a = position.x * 13.; transformed.z += su * (.0042 * sin(vento * 5.1 + a) + .0022 * sin(vento * 11.7 - a * 1.7 + position.y * 20.)); }`) }
  m.customProgramCacheKey = () => 'carta-attori'; return [[geoCarta(), m]]
}

// ───────── Il thermos: acciaio verniciato, collo nudo, tazza avvitata, due fascette di gomma
function thermos() {
  const giro = (P) => new THREE.LatheGeometry(P.map(([r, y]) => new THREE.Vector2(r, y)), 48), mat = (color, roughness, metalness) => new THREE.MeshStandardMaterial({ color, roughness, metalness, side: THREE.DoubleSide })
  return [[giro([[0, -0.112], [0.034, -0.112], [0.0375, -0.108], [0.0378, -0.1], [0.0378, 0.062], [0.036, 0.074], [0.0315, 0.084]]), mat('#a5261f', 0.42, 0.25)],
    [giro([[0.0315, 0.083], [0.0305, 0.086], [0.0305, 0.094]]), mat('#c9ced3', 0.24, 0.95)], [giro([[0.0325, 0.092], [0.0335, 0.094], [0.0318, 0.138], [0.0296, 0.143], [0.026, 0.1435], [0, 0.1435]]), mat('#cfd4d9', 0.3, 0.9)],
    [giro([[0.0382, -0.104], [0.0392, -0.102], [0.0392, -0.088], [0.0382, -0.086]]), mat('#17191c', 0.85, 0)], [giro([[0.0382, 0.046], [0.0392, 0.048], [0.0392, 0.056], [0.0382, 0.058]]), mat('#17191c', 0.85, 0)]]
}

const FATTE = { boccale: () => calicePerMano('boccale'), thermos, cartina: carta }
export const tenuta = (nome) => nome in FATTE
/** La cosa, pronta da appendere: un gruppo nuovo, geometrie e materiali in comune. */
export function cosaVera(nome) {
  if (!PEZZI.has(nome)) PEZZI.set(nome, FATTE[nome]())
  const G = new THREE.Group(); G.name = 'in mano: ' + nome; for (const [g, m] of PEZZI.get(nome)) { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; G.add(o) } return G
}

// ───────── Come si tengono. `lungo`, `fuori`: dal polso alla presa, lungo le dita e in fuori dal palmo. x y z e `gira`: dal centro della presa al centro della cosa (come in gesto-sorso.js)
const BERE = {
  boccale: { bordo: 0.078, r: 0.041, dita: 0.27, pollice: 0.78, alza: 52, x: 0.009, y: 0.007, z: 0.049, lungo: 0.097, fuori: 0.101, gira: 3 * Math.PI / 7 },
  thermos: { bordo: 0.143, r: 0.030, dita: 0.40, pollice: 0.70, alza: 46, x: 0, y: 0, z: 0, lungo: 0.086, fuori: 0.052, gira: 0 },
}
const CX = V(), CY = V(), CZ = V(), C0 = V(), Q = new THREE.Matrix4(), X1 = V(), Y1 = V(), Z1 = V()

/** Mette le mani al loro posto e dice alle dita che cosa fare. P: la posa (persone-ossa.js) dopo avanti(); g: il gesto { nome, t, dura }; k: quanto è entrata la presa.
 *  Torna [sinistra, destra], ognuna { d, n, chiuse, pollice } o null se la mano è libera. */
export function impugna(P, I, nome, g, t, k) {
  const c = I.Neck * 3, B = P.P, colX = B[c], colY = B[c + 1], colZ = B[c + 2]; vento.value = t
  if (nome === 'cartina') {
    const lenta = Math.sin(t * 0.9), a = 0.92 + 0.05 * lenta; CZ.set(0, Math.sin(a) * 0.78, -Math.cos(a) * 1.05).normalize(); CX.set(-1, 0, 0.03 * Math.sin(t * 0.7)).normalize(); CY.crossVectors(CZ, CX).normalize(); CX.crossVectors(CY, CZ)
    C0.set(colX + 0.012 * Math.sin(t * 0.6), colY - 0.305 + 0.006 * lenta, colZ + 0.375)
    return [1, -1].map((s) => { const l = s > 0 ? 'L' : 'R', p = foglio(s > 0 ? 0.055 : 0.945, 0.36), d = V().addScaledVector(CX, s * 0.66).addScaledVector(CY, 0.70).addScaledVector(CZ, 0.10).normalize(), n = V().copy(CZ).addScaledVector(d, -CZ.dot(d)).normalize() // foglio: +x a destra di chi legge, cioè verso la mano destra
      X1.copy(C0).addScaledVector(CX, p[0]).addScaledVector(CY, p[1]).addScaledVector(CZ, p[2]).addScaledVector(d, -0.098).addScaledVector(n, -0.022); P.mano(l, X1.x, X1.y, X1.z, s * 0.62, -1, -0.35, k); return { d, n, chiuse: 0.16, pollice: 0.42 } })
  }
  const v = BERE[nome]; if (!v) return NIENTE
  const u = g?.nome === 'beve' ? g.t / g.dura : -1, su = liscio(0.06, 0.32, u) * (1 - liscio(0.78, 0.97, u)), inc = liscio(0.26, 0.44, u) * (1 - liscio(0.68, 0.80, u)), sorso = inc * Math.sin(t * 7) // porta, inclina, manda giù
  const L = I.Labbro * 3, a = (v.alza * inc + 1.2 * sorso) * Math.PI / 180, sn = Math.sin(a), cs = Math.cos(a), dx = 0.37 + 0.53 * su, dz = Math.sqrt(1 - dx * dx), arco = 4 * su * (1 - su), mix = (p, q) => p + (q - p) * su
  const x = mix(colX - 0.185, B[L]) - 0.03 * arco, y = mix(colY - 0.335 + 0.006 * Math.sin(t * 1.1), B[L + 1] - v.bordo * cs + v.r * sn) + 0.02 * arco, z = mix(colZ + 0.31 + 0.006 * Math.sin(t * 0.8), B[L + 2] + v.bordo * sn + v.r * cs + 0.004) + 0.04 * arco
  const d = V(dx, sn * dz, cs * dz), n = V(dz, -sn * dx, -cs * dx), avanti = v.lungo * dz - v.fuori * dx
  P.mano('R', x - (v.lungo * dx + v.fuori * dz), y - sn * avanti - cs * v.y, z - cs * avanti + sn * v.y, -(0.72 + 0.35 * su), -1, -0.36 + 0.19 * su, k)
  return [null, { d, n, chiuse: v.dita, pollice: v.pollice }]
}
const NIENTE = [null, null]
/** Appende la cosa alle mani, a pose finite. o: il gruppo; k: la scala della persona. */
export function appendi(P, I, nome, o) {
  if (nome === 'cartina') { // il foglio segue le mani: se il corpo si gira o respira, resta fra le dita
    o.matrix.makeBasis(CX, CY, CZ); o.quaternion.setFromRotationMatrix(o.matrix); const m = [0, 1].map((i) => { const h = (i ? I.R_Hand : I.L_Hand) * 3; return V(P.P[h], P.P[h + 1], P.P[h + 2]) }), atteso = [1, -1].map((s) => { const p = foglio(s > 0 ? 0.055 : 0.945, 0.36); return V().addScaledVector(CX, p[0] - s * 0.66 * 0.098 * 0.99).addScaledVector(CY, p[1] - 0.70 * 0.098).addScaledVector(CZ, p[2] - 0.032) })
    o.position.copy(m[0]).add(m[1]).sub(atteso[0]).sub(atteso[1]).multiplyScalar(0.5 * P.scala); o.scale.setScalar(P.scala); return
  }
  const v = BERE[nome], h = I.R_Hand, { d, n } = P.M.R, q = Qh.set(P.R[h * 4], P.R[h * 4 + 1], P.R[h * 4 + 2], P.R[h * 4 + 3]); X1.set(...d).applyQuaternion(q); Z1.set(...n).applyQuaternion(q); Z1.addScaledVector(X1, -Z1.dot(X1)).normalize(); Y1.crossVectors(X1, Z1)
  // la terna della mano: X lungo le dita, Y su, Z fuori dal palmo
  const lungo = v.lungo - v.x, fuori = v.fuori - v.z; o.position.set(P.P[h * 3], P.P[h * 3 + 1], P.P[h * 3 + 2]).addScaledVector(X1, lungo + v.x).addScaledVector(Y1, v.y).addScaledVector(Z1, fuori + v.z).multiplyScalar(P.scala)
  Q.makeBasis(X1, Y1, C0.crossVectors(X1, Y1)); o.quaternion.setFromRotationMatrix(Q); o.rotateY(-v.gira); o.scale.setScalar(P.scala)
}
const Qh = new THREE.Quaternion()
