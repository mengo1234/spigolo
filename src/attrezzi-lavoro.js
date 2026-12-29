// Gli attrezzi di chi lavora in paese: pala da neve, scopa, cassa del pane, cavalletto con la lavagna, un guanto solo, il mucchio che cresce.
// Sono oggetti come quelli di persone-cose.js: stesse vasche, disegnati solo quando qualcuno li usa. Ognuno è una maglia sola con un materiale solo.
import * as THREE from 'three'
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { FORME } from './persone-cose.js'

const C = new THREE.Color(), PI = Math.PI
const roba = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, metalness: 0.02, side: THREE.DoubleSide }), neve = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.94 })
const caso = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s) }
/** Colora una forma e la riduce a posizione, normale e colore: così si cuciono tutte insieme. sfuma: di quanto cambia tinta da un punto all'altro. */
function tinta(g, hex, sfuma = 0) {
  g = g.index ? g.toNonIndexed() : g; for (const n of Object.keys(g.attributes)) if (n !== 'position' && n !== 'normal') g.deleteAttribute(n)
  C.set(hex); const n = g.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const k = 1 + sfuma * (caso(Math.floor(i / 3)) - 0.5); c[i * 3] = C.r * k; c[i * 3 + 1] = C.g * k; c[i * 3 + 2] = C.b * k }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g
}
const scatola = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z), tubo = (r0, r1, h, y, lati = 10) => new THREE.CylinderGeometry(r1, r0, h, lati).translate(0, y + h / 2, 0)
const insieme = (l, m) => [[mergeGeometries(l), m]]

/** Quanto sono lunghi i manici: dall'impugnatura alla punta. */
export const LUNGA = { pala: 1.36, scopa: 1.42 }

/** La lama della pala: larga, curva come un cucchiaio, col bordo consumato. L'incavo guarda +z. */
function lama() {
  const g = new THREE.PlaneGeometry(0.46, 0.40, 10, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / 0.23, y = p.getY(i) / 0.20; p.setZ(i, 0.055 * x * x + 0.05 * Math.max(0, y) ** 2); p.setX(i, p.getX(i) * (1 - 0.10 * Math.max(0, y))) }
  g.computeVertexNormals(); return g.translate(0, -LUNGA.pala + 0.20, 0)
}
/** Neve ammucchiata: una cupola bassa a grumi, larga un metro, col piede a terra. */
function mucchio(r, alto, seme) {
  let g = new THREE.IcosahedronGeometry(1, 4); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g, 1e-3); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.09 * Math.sin(x * 6.1 + seme) * Math.sin(z * 5.3 + seme * 2) + 0.05 * Math.sin(x * 13.7 + y * 9.1 + seme) * Math.sin(z * 12.1); p.setXYZ(i, x * r * k, y < 0 ? y * 0.06 : y * alto * k, z * r * 0.82 * k) }
  g.computeVertexNormals(); return g
}
const pagnotta = (x, y, z, g, s) => tinta(new THREE.SphereGeometry(0.082, 10, 7).scale(1.25, 0.68, 0.92).rotateY(g).translate(x, y, z), ['#b9742f', '#a9652a', '#c4853e'][s % 3], 0.16)
const cassa = () => { // origine al centro, fra le due maniglie
  const L = [], lato = '#c49a5e', scuro = '#a57d47'; for (const s of [-1, 1]) { for (const y of [-0.065, 0.025]) { L.push(tinta(scatola(0.50, 0.066, 0.012, 0, y, s * 0.17), lato, 0.06)); L.push(tinta(scatola(0.012, 0.066, 0.33, s * 0.25, y, 0), scuro, 0.06)) } for (const x of [-1, 1]) L.push(tinta(scatola(0.024, 0.17, 0.024, x * 0.235, -0.02, s * 0.152), scuro)) }
  L.push(tinta(scatola(0.49, 0.010, 0.33, 0, -0.10, 0), scuro)); return L
}
/** Una gamba-pannello del cavalletto, alta 0,86 dal piede: cornice di larice, ardesia, righe di gesso. */
function pannello(gesso) {
  const L = [tinta(scatola(0.50, 0.70, 0.010, 0, 0.47, 0), '#23292a')]; for (const s of [-1, 1]) L.push(tinta(scatola(0.040, 0.86, 0.024, s * 0.26, 0.43, 0), '#a8733c', 0.05)); for (const y of [0.13, 0.82]) L.push(tinta(scatola(0.50, 0.045, 0.024, 0, y, 0), '#a8733c', 0.05))
  if (gesso) { // scritto a mano: un titolo grosso, quattro righe con il prezzo in fondo, un boccale
    let x = -0.17; for (let i = 0; i < 6; i++) { const w = 0.030 + 0.016 * caso(i); L.push(tinta(scatola(0.008, 0.062, 0.003, x, 0.735, 0.0065), '#f3efe2')); if (i % 2) L.push(tinta(scatola(w * 0.8, 0.008, 0.003, x + w * 0.4, 0.735 + (i % 3 - 1) * 0.027, 0.0065), '#f3efe2')); x += w + 0.018 }
    for (let r = 0; r < 4; r++) { const y = 0.62 - r * 0.072; let u = -0.19; for (let i = 0; i < 3; i++) { const w = 0.035 + 0.045 * caso(r * 5 + i); if (u + w > 0.08) break; L.push(tinta(scatola(w, 0.014, 0.003, u + w / 2, y, 0.0065), '#dcd8ca')); u += w + 0.014 } L.push(tinta(scatola(0.045, 0.020, 0.003, 0.175, y, 0.0065), '#f0c95a')) }
    L.push(tinta(scatola(0.066, 0.082, 0.003, -0.03, 0.245, 0.0065), '#e8a92e'), tinta(scatola(0.076, 0.022, 0.003, -0.03, 0.296, 0.0066), '#f7f3e8'), tinta(new THREE.TorusGeometry(0.021, 0.005, 5, 10, PI).rotateZ(-PI / 2).translate(0.004, 0.247, 0.0065), '#f3efe2'))
  }
  return mergeGeometries(L)
}
const cavalletto = (apre) => () => insieme([1, -1].map((s) => pannello(true).rotateY(s > 0 ? 0 : PI).translate(0, -0.86, s * 0.014).rotateX(-s * apre).translate(0, 0.86 * Math.cos(apre), 0)), roba)

Object.assign(FORME, {
  // manico lungo y: origine all'impugnatura, la punta in basso
  pala: () => insieme([tinta(tubo(0.0165, 0.0165, 1.06, -1.04), '#b98b52', 0.05), tinta(scatola(0.128, 0.026, 0.028, 0, 0.022, 0), '#22262b'), ...[-1, 1].map((s) => tinta(scatola(0.018, 0.062, 0.024, s * 0.052, -0.012, 0), '#22262b')), tinta(tubo(0.026, 0.022, 0.13, -1.08), '#3b4148'), tinta(lama(), '#c4372c', 0.04), tinta(scatola(0.45, 0.022, 0.010, 0, -LUNGA.pala + 0.012, 0.012), '#b9c0c6')], roba),
  scopa: () => insieme([tinta(tubo(0.013, 0.013, 1.24, -1.22), '#cfa869', 0.05), tinta(scatola(0.34, 0.052, 0.062, 0, -1.235, 0), '#7c4a26'), ...Array.from({ length: 26 }, (_, i) => tinta(scatola(0.011, 0.165, 0.052, 0, -0.082, 0).rotateZ((i - 12.5) * 0.017 + 0.05 * (caso(i) - 0.5)).translate((i - 12.5) * 0.0128, -1.255, 0), ['#c9a24a', '#b88f3a', '#d6b260'][i % 3]))], roba),
  nevepala: () => insieme([tinta(mucchio(0.20, 0.14, 3), '#f3f7fd', 0.05)], neve),
  mucchio: () => insieme([tinta(mucchio(0.72, 0.52, 1.3), '#eff4fb', 0.05), ...Array.from({ length: 16 }, (_, i) => { const a = i * 2.4, r = 0.55 + 0.42 * caso(i + 3); return tinta(new THREE.IcosahedronGeometry(0.035 + 0.055 * caso(i), 1).translate(Math.sin(a) * r, 0.03, Math.cos(a) * r * 0.85), '#f4f8fd') })], neve),
  nevefresca: () => { // la striscia ancora da pulire: lunga un metro verso +z, da scalare; il bordo è irregolare
    const g = new THREE.PlaneGeometry(1.5, 1, 14, 40).rotateX(-PI / 2).translate(0, 0, 0.5), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / 0.75, z = p.getZ(i), b = 1 - Math.max(0, Math.abs(x) - 0.55) / 0.45; p.setY(i, 0.085 * Math.max(0, b) ** 0.7 * (1 + 0.25 * Math.sin(x * 9 + z * 31) * Math.sin(z * 47)) - 0.012); p.setX(i, p.getX(i) + 0.05 * Math.sin(z * 37 + x * 2)) } g.computeVertexNormals(); return insieme([tinta(g, '#f1f6fc')], neve)
  },
  panepieno: () => insieme([...cassa(), ...Array.from({ length: 8 }, (_, i) => pagnotta(-0.165 + (i % 4) * 0.11, 0.045 + 0.012 * caso(i), (i < 4 ? -1 : 1) * 0.075, 0.5 + i * 1.9, i)), ...[0, 1].map((i) => pagnotta(-0.06 + i * 0.13, 0.115, 0.01 - 0.03 * i, i * 1.3, i + 1))], roba),
  panevuoto: () => insieme(cassa(), roba),
  lavagna: cavalletto(0.24), lavagnachiusa: cavalletto(0.012),
  guantosolo: () => insieme([tinta(new THREE.SphereGeometry(0.052, 12, 8).scale(0.92, 0.42, 1.12), '#c23a2e'), ...[-0.034, -0.011, 0.012, 0.034].map((x, i) => tinta(new THREE.CapsuleGeometry(0.0125, 0.045, 3, 8).rotateX(PI / 2).rotateY(x * 3).translate(x, 0, 0.078 + (i % 3) * 0.004), '#c23a2e')), tinta(new THREE.CapsuleGeometry(0.0135, 0.032, 3, 8).rotateX(PI / 2).rotateY(-0.9).translate(-0.062, 0, 0.026), '#a92f25'), tinta(new THREE.CylinderGeometry(0.040, 0.046, 0.055, 12).scale(1, 1, 0.5).rotateX(PI / 2).translate(0, 0, -0.068), '#23262c')], roba),
})
