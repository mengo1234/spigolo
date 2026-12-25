// Attrezzi per costruire e, qui sotto, i primi quattro modelli (gli altri dieci stanno in rifugi-veri.js). Rifatti guardando le foto pubbliche di quelli di Racines: la Kalcheralm (frontone largo con le travi a vista,
// terrazza piena, la tenda conica bianca accanto, gli sci piantati nella neve) e il tipo Saxnerhütte (lungo e basso,
// ali di legno, veranda). Forme nostre: nessuna foto è copiata dentro l'app.
import * as THREE from 'three'
import { folla, genteViva } from './folla.js'
import { occludi } from './ombre.js'
import { VERI } from './rifugi-veri.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'

export const caso = (n) => { const x = Math.sin(n * 91.7 + 13.1) * 43758.5453; return x - Math.floor(x) }

/** Texture disegnata più la sua mappa di rilievo, ricavata dalle stesse altezze: il legno e la pietra non sono piatti. */
function materiale(disegna, { w = 256, h = 256, forza = 2.5, ruvido = 0.82, metri = 2 } = {}) {
  const c = document.createElement('canvas'), a = document.createElement('canvas'); c.width = a.width = w; c.height = a.height = h
  const x = c.getContext('2d'), y = a.getContext('2d'); disegna(x, y, w, h)
  const alte = y.getImageData(0, 0, w, h).data, n = new ImageData(w, h)
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const q = (u, v) => alte[(((v + h) % h) * w + ((u + w) % w)) * 4] / 255
    const nx = (q(i - 1, j) - q(i + 1, j)) * forza, ny = (q(i, j + 1) - q(i, j - 1)) * forza, l = Math.hypot(nx, ny, 1), k = (j * w + i) * 4
    n.data[k] = 127.5 + 127.5 * nx / l; n.data[k + 1] = 127.5 + 127.5 * ny / l; n.data[k + 2] = 127.5 + 127.5 / l; n.data[k + 3] = 255
  }
  const b = document.createElement('canvas'); b.width = w; b.height = h; b.getContext('2d').putImageData(n, 0, 0)
  const tex = (img, colore) => { const t = new THREE.CanvasTexture(img); if (colore) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t }
  const map = tex(c, true), m = new THREE.MeshStandardMaterial({ map, normalMap: tex(b), roughness: ruvido, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: 0.12 }); m.userData.metri = metri; return m
}
function legno(tono) {
  return materiale((x, y, w, h) => {
    const tavole = 9
    for (let i = 0; i < tavole; i++) {
      const y0 = i * h / tavole, a = h / tavole, l = 0.75 + 0.4 * caso(i + tono.length)
      const [r, g, b] = tono.map((v) => v * l); x.fillStyle = `rgb(${r},${g},${b})`; x.fillRect(0, y0, w, a); y.fillStyle = '#bbb'; y.fillRect(0, y0, w, a)
      for (let k = 0; k < 26; k++) { const yy = y0 + caso(i * 31 + k) * a; x.strokeStyle = `rgba(25,12,4,${0.12 + 0.3 * caso(k + i)})`; x.lineWidth = 0.6 + caso(k) * 1.4; x.beginPath(); x.moveTo(0, yy); for (let s = 0; s <= w; s += 32) x.lineTo(s, yy + Math.sin(s * 0.04 + k + i) * 1.6); x.stroke() }
      for (let k = 0; k < 2; k++) { const cx = caso(i * 7 + k) * w, cy = y0 + a * 0.5; x.fillStyle = 'rgba(30,14,4,.6)'; x.beginPath(); x.ellipse(cx, cy, 6, 3, 0, 0, 7); x.fill() }
      x.fillStyle = '#140a04'; x.fillRect(0, y0, w, 3); y.fillStyle = '#222'; y.fillRect(0, y0, w, 4)
      const g1 = caso(i * 3.7) * w; x.fillRect(g1, y0, 2, a); y.fillRect(g1, y0, 3, a); x.fillStyle = '#2a2a2a'; for (const d of [-8, 8]) for (const e of [0.25, 0.75]) x.fillRect(g1 + d, y0 + a * e, 2.5, 2.5)
    }
  }, { metri: 1.7 })
}
function pietra() {
  return materiale((x, y, w, h) => {
    x.fillStyle = '#b9b2a6'; x.fillRect(0, 0, w, h); y.fillStyle = '#333'; y.fillRect(0, 0, w, h)
    for (let r = 0, yy = 0; yy < h; r++) {
      const a = 34 + 14 * caso(r); let xx = -caso(r * 3) * 40
      for (let k = 0; xx < w; k++) {
        const l = 38 + 44 * caso(r * 17 + k), v = 80 + 75 * caso(r * 5 + k * 2)
        for (const [ctx, col] of [[x, `rgb(${v + 8},${v + 2},${v - 8})`], [y, '#ccc']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(xx + 3, yy + 3, l - 5, a - 5, 9); ctx.fill() }
        for (let p = 0; p < 30; p++) { x.fillStyle = `rgba(${caso(p) > 0.5 ? '255,255,255' : '0,0,0'},.14)`; x.fillRect(xx + 5 + caso(p + k) * (l - 10), yy + 5 + caso(p * 2 + r) * (a - 10), 3, 2) }
        xx += l
      }
      yy += a
    }
  }, { forza: 3.5, metri: 2.2 })
}

/** Raccoglie i pezzi per materiale; le texture si ripetono in metri, non per faccia. */
export function cantiere() {
  const R = new THREE.Group(), perMat = new Map()
  const metti = (g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    g = g.index ? g.toNonIndexed() : g
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)))
    if (!perMat.has(m)) perMat.set(m, []); perMat.get(m).push(g)
  }
  const scatola = (w, h, d, m, x, y, z, rx, ry, rz, r = 0.02) => metti(Math.min(w, h, d) < 0.2 ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 1, Math.min(r, w / 2.2, h / 2.2, d / 2.2)), m, x, y, z, rx, ry, rz)
  const trave = (a, b, lato, m) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), g = new THREE.BoxGeometry(lato, d.length(), lato); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); const c = A.add(B).multiplyScalar(0.5); metti(g, m, c.x, c.y, c.z) }
  const chiudi = () => {
    for (const [m, g] of perMat) {
      const q = mergeGeometries(g.map((o) => { for (const k of Object.keys(o.attributes)) if (k !== 'position' && k !== 'normal') o.deleteAttribute(k); return o }))
      const p = q.attributes.position, n = q.attributes.normal, uv = new Float32Array(p.count * 2), s = m.userData.metri ?? 1
      for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); uv[i * 2] = (ax > az && ax > ay ? p.getZ(i) : p.getX(i)) / s; uv[i * 2 + 1] = (ay > ax && ay > az ? p.getZ(i) : p.getY(i)) / s }
      if (m.userData.verticale) for (let i = 0; i < p.count; i++) [uv[i * 2], uv[i * 2 + 1]] = [uv[i * 2 + 1], uv[i * 2]]
      q.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
      const o = new THREE.Mesh(q, m); o.castShadow = o.receiveShadow = true; R.add(o)
    }
    occludi(R)
    if (gente.length) folla().then((F) => R.add(genteViva(F, gente))).catch((e) => console.warn('[folla]', e))
    return R
  }
  const gente = []
  return { metti, scatola, trave, chiudi, gente, manto: null }
}

/** Muro a blocchi chiari squadrati, come quello della Saxnerhütte. */
function blocchi() {
  return materiale((x, y, w, h) => {
    x.fillStyle = '#8f8a80'; x.fillRect(0, 0, w, h); y.fillStyle = '#333'; y.fillRect(0, 0, w, h)
    const righe = 7, a = h / righe
    for (let r = 0; r < righe; r++) for (let k = -1; k < 4; k++) {
      const l = w / 3.5, xx = k * l + (r % 2) * l / 2 + 2, v = 186 + 30 * caso(r * 13 + ((k + 4) % 4))
      x.fillStyle = `rgb(${v},${v - 5},${v - 16})`; x.fillRect(xx, r * a + 2, l - 4, a - 4); y.fillStyle = '#ccc'; y.fillRect(xx, r * a + 2, l - 4, a - 4)
      for (let p = 0; p < 40; p++) { x.fillStyle = `rgba(${caso(p) > 0.5 ? '255,255,255' : '40,30,20'},.13)`; x.fillRect(xx + caso(p + k * 7 + r) * (l - 7), r * a + 2 + caso(p * 3 + r) * (a - 7), 3, 2) }
    }
  }, { metri: 2 })
}

/** Scandole di legno: file di tegoline sfalsate, ognuna con la sua tinta. */
function scandole(tono) {
  return materiale((x, y, w, h) => {
    const file = 10, a = h / file
    for (let r = 0; r < file; r++) for (let k = -1, xx = -caso(r * 7) * 20; xx < w; k++) {
      const l = 14 + 14 * caso(r * 31 + k), v = 0.72 + 0.5 * caso(r * 5 + k * 3 + tono[0])
      x.fillStyle = `rgb(${tono.map((c) => c * v)})`; x.fillRect(xx, r * a, l - 1.5, a)
      const g = y.createLinearGradient(0, r * a, 0, r * a + a); g.addColorStop(0, '#666'); g.addColorStop(1, '#ddd'); y.fillStyle = g; y.fillRect(xx, r * a, l - 1.5, a)
      x.fillStyle = 'rgba(20,10,4,.55)'; x.fillRect(xx, r * a + a - 2.5, l - 1.5, 2.5); x.fillRect(xx + l - 1.5, r * a, 1.5, a)
      xx += l
    }
  }, { metri: 1.8 })
}

function materiali() {
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.82, ...o })
  const assi = legno([162, 136, 106]); assi.userData.verticale = true
  const grigio = legno([138, 126, 110]); grigio.userData.verticale = true
  return {
    grigio, scandole: scandole([150, 98, 60]), scandoleGrigie: scandole([128, 116, 100]),
    crema: std(0xeadfc4, { roughness: 0.9, side: THREE.DoubleSide }), bianco: std(0xf4f2ec, { roughness: 0.7 }), buio: std(0x0b0806, { roughness: 1 }), lamiera: std(0x23282e, { metalness: 0.6, roughness: 0.45 }),
    vetrata: std(0x6f94b8, { metalness: 0.9, roughness: 0.05, emissive: 0x27435e, emissiveIntensity: 0.55 }), parapetto: std(0xbcd8ea, { roughness: 0.05, metalness: 0.4, transparent: true, opacity: 0.32 }),
    abete: std(0x1f4a30, { roughness: 0.9, flatShading: true }), vimini: std(0x4a3626, { roughness: 0.8 }), rosato: std(0xc58a72, { roughness: 0.85 }), ruggine: std(0x5d3826, { roughness: 0.75, metalness: 0.4, side: THREE.DoubleSide }),
    mattone: std(0x6e1c18, { roughness: 0.6, side: THREE.DoubleSide }), vermiglio: std(0xb0261f, { roughness: 0.45, metalness: 0.25 }),
    giallone: std(0xf2c21c, { roughness: 0.5 }), spicchio: std(0xf2c21c, { roughness: 0.7, side: THREE.DoubleSide }), arancio: std(0xe0611c, { roughness: 0.55 }), roccia: std(0x77716a, { roughness: 0.95 }),
    assi, blocco: blocchi(), coppo: std(0x6a3a2e, { roughness: 0.6 }), ardesia: std(0x585d63, { roughness: 0.6 }), giallo: std(0xe8a21c, { roughness: 0.45 }), ocra: std(0xc99324, { roughness: 0.65 }),
    legno: legno([205, 138, 80]), vecchio: legno([156, 108, 72]), scuro: legno([98, 66, 42]), pietra: pietra(),
    intonaco: std(0xf1ece0, { roughness: 0.9 }), chiaro: legno([214, 168, 112]),
    neve: std(0xf2f6fc, { roughness: 0.93 }), ghiaccio: std(0xd8ecff, { roughness: 0.08, transparent: true, opacity: 0.7 }),
    luce: std(0xf0b866, { roughness: 0.25, emissive: 0xffa43c, emissiveIntensity: 0.55 }),
    telaio: std(0xded8ca, { roughness: 0.6 }), vetro: std(0x22303f, { roughness: 0.05, metalness: 0.9, emissive: 0xffa552, emissiveIntensity: 0.07 }), tenda: std(0xc9bfa8, { roughness: 0.9, emissive: 0x6a4a20, emissiveIntensity: 0.25 }),
    ferro: std(0x2b3036, { metalness: 0.7, roughness: 0.4 }), rosso: std(0xa8201c, { roughness: 0.6 }), verde: std(0x2f6b45, { roughness: 0.6 }), azzurro: std(0x2a5585, { roughness: 0.6 }), tela: std(0xf0eee6, { roughness: 0.85, side: THREE.DoubleSide }),
    pelle: std(0xc8906a), pantaloni: std(0x1a1f29), casco: std(0xe9edf2, { roughness: 0.3 }), occhiali: std(0x0c1218, { roughness: 0.1, metalness: 0.8 }),
    giacche: [0x8c1f24, 0x1c3f6e, 0x1d5557, 0xa5511f, 0x20242c, 0x5b6068].map((c) => std(c, { roughness: 0.68 })),
    sci: [0xd9201c, 0x1657b8, 0xf2b705, 0x10161e, 0x17a3a8].map((c) => std(c, { roughness: 0.3, metalness: 0.3 })),
  }
}

/** Tetto a due falde col colmo lungo x (o z se `giro`), tavolato, travetti, neve spessa a gobbe e ghiaccioli. */
export function tetto(C, M, { lungo, mezzo, alzata, y, x = 0, z = 0, giro = 0, timpano = M.legno, seme = 0 }) {
  const a = Math.atan2(alzata, mezzo), falda = Math.hypot(alzata, mezzo) + 0.35
  const gira = (px, py, pz) => [x + px * Math.cos(giro) + pz * Math.sin(giro), py, z - px * Math.sin(giro) + pz * Math.cos(giro)]
  for (const l of [-1, 1]) {
    const cz = l * (mezzo + 0.25) / 2, cy = y + alzata / 2 - 0.05
    const t = new THREE.BoxGeometry(lungo, 0.16, falda); t.rotateX(l * a); t.translate(0, cy, cz); t.rotateY(giro); C.metti(t, M.scuro, x, 0, z)
    const c = new THREE.BoxGeometry(lungo + 0.12, 0.07, falda + 0.16); c.rotateX(l * a); c.translate(0, cy + 0.1, cz); c.rotateY(giro); C.metti(c, C.manto ?? M.coppo, x, 0, z) // il manto di copertura spunta dalla neve
    // neve: una coltre sottile e liscia, col bordo arrotondato
    const spessa = 0.3
    const fitto = Math.min(4, 40 / Math.max(lungo, falda)) // sui tetti grandi la neve ha le maglie più larghe: i triangoli restano quelli
    let n = new THREE.BoxGeometry(lungo - 0.06, spessa, falda - 0.06, Math.ceil(lungo * fitto), 4, Math.ceil(falda * fitto))
    n.deleteAttribute('uv'); n.deleteAttribute('normal'); n = mergeVertices(n) // spigoli uniti: la luce scorre senza gradini
    const p = n.attributes.position, mx = (lungo - 0.06) / 2, mz = (falda - 0.06) / 2, r = 0.22
    for (let i = 0; i < p.count; i++) {
      const px = p.getX(i), py = p.getY(i), pz = p.getZ(i)
      const k = (v, m) => { const t = Math.min(1, Math.max(0, (Math.abs(v) - (m - r)) / r)); return Math.sqrt(1 - t * t) }
      if (py > 0) p.setY(i, -spessa / 2 + (py + spessa / 2) * (0.25 + 0.75 * Math.min(k(px, mx), k(pz, mz))) + (py / spessa * 2) * (0.028 * Math.sin(px * 0.9 + seme) * Math.sin(pz * 1.3 + l) + 0.012 * Math.sin(px * 2.6 + pz * 1.9)))
    }
    n.computeVertexNormals(); n.rotateX(l * a); n.translate(0, cy + 0.23, cz); n.rotateY(giro); C.metti(n, M.neve, x, 0, z)
    for (let px = -lungo / 2 + 0.25; px < lungo / 2; px += 0.6) C.trave(gira(px, y - 0.02, l * (mezzo + 0.28)), gira(px, y + alzata - 0.12, l * 0.05), 0.12, M.scuro)
    for (let px = -lungo / 2 + 0.3; px < lungo / 2 - 0.3; px += 0.17) { const h = 0.1 + 0.34 * caso(px * 13 + l + seme) ** 2; const [gx, gy, gz] = gira(px, y - 0.08 - h / 2, l * (mezzo + 0.3)); C.metti(new THREE.ConeGeometry(0.028, h, 5), M.ghiaccio, gx, gy, gz, Math.PI) }
  }
  const s = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-mezzo + 0.55, 0), new THREE.Vector2(mezzo - 0.55, 0), new THREE.Vector2(0, alzata - 0.2)]), { depth: lungo - 1.4, bevelEnabled: false })
  s.translate(0, y, -(lungo - 1.4) / 2); s.rotateY(Math.PI / 2 + giro); C.metti(s, timpano, x, 0, z)
  C.trave(gira(-lungo / 2 + 0.05, y + alzata + 0.02, 0), gira(lungo / 2 - 0.05, y + alzata + 0.02, 0), 0.26, M.scuro)
}

/** Finestra con telaio, crociera, davanzale innevato e ante con il cuore. */
export function finestra(C, M, x, y, z, w = 1, h = 1, ante = true) {
  const accesa = Math.abs(Math.sin(x * 12.9 + y * 78.2 + z * 37.7) * 43758.5) % 1 > 0.62 // qualche stanza con la luce accesa
  C.scatola(w + 0.2, h + 0.2, 0.1, M.telaio, x, y, z); C.scatola(w, h, 0.1, accesa ? M.luce : M.vetro, x, y, z + 0.035)
  C.scatola(w, h * 0.13, 0.012, M.tenda, x, y + h * 0.43, z + 0.09); for (const l of [-1, 1]) C.scatola(w * 0.09, h * 0.8, 0.012, M.tenda, x + l * w * 0.45, y - h * 0.02, z + 0.09)
  C.scatola(0.055, h, 0.04, M.telaio, x, y, z + 0.1); C.scatola(w, 0.055, 0.04, M.telaio, x, y, z + 0.1)
  C.scatola(w + 0.34, 0.1, 0.24, M.scuro, x, y - h / 2 - 0.13, z + 0.08); C.scatola(w + 0.3, 0.09, 0.2, M.neve, x, y - h / 2 - 0.04, z + 0.09, 0, 0, 0, 0.04)
  if (ante) for (const l of [-1, 1]) { const ax = x + l * (w / 2 + 0.34); C.scatola(0.42, h + 0.12, 0.07, M.rosso, ax, y, z + 0.04); for (const d of [-0.28, 0.28]) C.scatola(0.44, 0.06, 0.03, M.scuro, ax, y + d * h, z + 0.09); C.metti(new THREE.CircleGeometry(0.06, 12), M.vetro, ax, y, z + 0.082) }
}
// Le persone si segnano qui e arrivano insieme, appena il modello vero è pronto.
export function persona(C, M, x, y, z, i, seduta, giro = 0) {
  const vario = caso(i * 2.7)
  C.gente.push({ x, y, z, giacca: i, giro: giro + (vario - 0.5) * 0.3, scala: 0.95 + 0.09 * caso(i * 4.1), posa: seduta ? (vario < 0.6 ? 'seduto' : 'curvo') : vario < 0.5 ? 'riposo' : 'parla' })
}
export function tavolo(C, M, x, y, z, i) {
  C.scatola(1.8, 0.07, 0.8, M.legno, x, y + 0.76, z)
  for (const d of [-0.66, 0.66]) { C.scatola(1.8, 0.06, 0.3, M.legno, x, y + 0.45, z + d); for (const l of [-0.7, 0.7]) C.trave([x + l, y, z + d], [x + l * 0.75, y + 0.73, z], 0.08, M.scuro) }
  for (let k = 0; k < 3; k++) { const px = x - 0.55 + k * 0.55; C.metti(new THREE.CylinderGeometry(0.055, 0.045, 0.14, 10), k % 2 ? M.telaio : M.rosso, px, y + 0.87, z + (k - 1) * 0.2) }
}
export function sciPiantati(C, M, x, y, z, quanti, passo, seme) {
  for (let i = 0; i < quanti; i++) {
    const px = x + i * passo + (caso(i + seme) - 0.5) * 0.12, h = 1.55 + 0.3 * caso(i * 3 + seme), inc = (caso(i * 7 + seme) - 0.5) * 0.14, m = M.sci[Math.floor(caso(i * 11 + seme) * 5)]
    for (const d of [-0.05, 0.05]) { C.scatola(0.075, h, 0.02, m, px + d, y + h / 2 - 0.12, z, 0, 0, inc); C.scatola(0.075, 0.16, 0.02, m, px + d - Math.sin(inc) * (h / 2 + 0.04), y + h - 0.07, z + 0.035, 0.45, 0, inc) }
    if (i % 3 === 1) for (const d of [-0.17, 0.17]) C.trave([px + d, y - 0.1, z + 0.05], [px + d * 0.8, y + 1.25, z + 0.05], 0.022, M.ferro)
  }
}

/** La Kalcheralm: frontone largo verso la terrazza, capriata a vista, il corpo lungo dietro con l'ala di fianco, la terrazza grande e la tenda conica.
 *  La stalla col tetto bruno-rosso, staccata, la fa il paese alle sue coordinate. */
function kalcher(M0) {
  const C = cantiere(), M = { ...M0, rosso: M0.ocra } // imposte giallo ocra, come nelle foto
  C.scatola(12, 4, 15.6, M.pietra, 0, -1.3, -4.8); C.scatola(11.8, 2.9, 15.4, M.vecchio, 0, 2.15, -4.8)
  tetto(C, M, { lungo: 17.6, mezzo: 6.7, alzata: 2.85, y: 3.55, z: -3.8, giro: Math.PI / 2, timpano: M.legno, seme: 3 })
  // l'ala di fianco, più bassa, col suo colmo
  C.scatola(4.6, 4, 10.6, M.pietra, -8, -1.3, -5.5); C.scatola(4.4, 2.3, 10.4, M.vecchio, -8, 1.85, -5.5)
  tetto(C, M, { lungo: 11.4, mezzo: 3.0, alzata: 1.3, y: 3.0, x: -8.1, z: -5.5, giro: Math.PI / 2, timpano: M.vecchio, seme: 9 })
  finestra(C, M, -8, 1.75, -0.25, 0.8, 0.75, false)
  // capriata sporgente sulla terrazza
  const zf = 4.75
  C.trave([-6.2, 3.7, zf], [6.2, 3.7, zf], 0.28, M.scuro); C.trave([-6.2, 3.65, zf], [0, 6.32, zf], 0.26, M.scuro); C.trave([6.2, 3.65, zf], [0, 6.32, zf], 0.26, M.scuro)
  C.trave([0, 3.7, zf], [0, 6.24, zf], 0.24, M.scuro)
  for (const l of [-1, 1]) { C.trave([l * 2.9, 3.7, zf], [l * 2.9, 5.03, zf], 0.2, M.scuro); C.trave([0, 3.8, zf], [l * 2.9, 4.98, zf], 0.17, M.scuro); C.trave([l * 5.3, 0.6, zf - 0.1], [l * 5.3, 3.7, zf - 0.1], 0.3, M.scuro); C.trave([l * 5.3, 2.7, zf - 0.1], [l * 4.3, 3.65, zf - 0.1], 0.18, M.scuro); C.trave([l * 1.7, 0.6, zf - 0.1], [l * 1.7, 3.7, zf - 0.1], 0.26, M.scuro) }
  for (const x of [-4.4, -2.5, 2.5, 4.4]) finestra(C, M, x, 2.2, 2.93, 0.85, 1.0, Math.abs(x) > 3)
  C.scatola(1.5, 2.4, 0.1, M.telaio, 0, 1.75, 2.91); C.scatola(1.3, 2.28, 0.14, M.vecchio, 0, 1.72, 2.94); finestra(C, M, 0, 2.25, 2.97, 0.7, 0.75, false); for (const y of [0.95, 1.45]) C.scatola(1.1, 0.09, 0.04, M.scuro, 0, y, 3.02); C.scatola(0.07, 0.22, 0.09, M.ferro, 0.48, 1.65, 3.04)
  for (const x of [-1.6, 0, 1.6]) finestra(C, M, x, 4.45, 2.6, 0.75, 0.6, false)
  C.scatola(3.2, 0.62, 0.1, M.scuro, 0, 3.32, 4.9)
  // lanterne
  for (const x of [-3.3, 3.3]) { C.scatola(0.2, 0.3, 0.2, M.vetro, x, 2.9, 4.6); C.scatola(0.28, 0.06, 0.28, M.ferro, x, 3.08, 4.6) }
  // camini con la neve
  for (const [x, z] of [[3.3, -2.5], [2.6, -8.6]]) { C.scatola(0.9, 2.2, 0.9, M.pietra, x, 5.7, z); C.scatola(1.15, 0.2, 1.15, M.ferro, x, 6.9, z); C.scatola(1.1, 0.2, 1.1, M.neve, x, 7.1, z, 0, 0, 0, 0.09) }
  // terrazza piena di gente
  C.scatola(17.6, 0.3, 8.6, M.vecchio, -0.6, 0.42, 7.2); C.scatola(17.6, 2.4, 0.4, M.pietra, -0.6, -0.9, 11.3)
  for (let x = -9.2; x <= 8; x += 0.24) C.scatola(0.1, 0.8, 0.05, M.legno, x, 0.98, 11.48)
  C.scatola(17.6, 0.12, 0.16, M.scuro, -0.6, 1.43, 11.48)
  let k = 0
  for (const z of [4.4, 6.9, 9.5]) for (const x of [-7, -3.6, -0.6, 2.4, 5.6]) { if ((z < 5 && x > 4) || (z > 9 && x > 0 && x < 3)) continue; tavolo(C, M, x, 0.57, z, k); for (const [dx, d] of [[-0.5, -0.66], [0.35, -0.66], [-0.1, 0.66], [0.6, 0.66]]) if (caso(k++ * 3.1) > 0.45) persona(C, M, x + dx, 0.55, z + d, k, true, d < 0 ? 0 : Math.PI) }
  for (const [x, z, g] of [[-10, 11.6, 0.6], [8.9, 8.4, -1.2], [1.2, 12.6, 2.9], [2, 12.5, -2.6], [-4.5, 13, 3.1]]) persona(C, M, x, -0.1, z, k++, false, g)
  // l'ombrellone bianco quadrato
  C.metti(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 8), M.telaio, 7, 1.85, 9.6); C.metti(new THREE.ConeGeometry(2.1, 0.6, 4, 1, true), M.tela, 7, 3.35, 9.6, 0, Math.PI / 4)
  // la tenda conica bianca con i pali che escono in cima
  const tx = 11, tz = 2.6
  C.metti(new THREE.ConeGeometry(2.5, 4.6, 14, 1, true), M.tela, tx, 2.25, tz)
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; C.trave([tx + Math.cos(a) * 2.45, 0, tz + Math.sin(a) * 2.45], [tx - Math.cos(a) * 0.62, 5.6 + 0.3 * caso(i), tz - Math.sin(a) * 0.62], 0.11, M.vecchio) }
  C.metti(new THREE.CircleGeometry(0.85, 3), M.scuro, tx, 0.75, tz + 2.02, -0.49)
  sciPiantati(C, M, -8.8, -0.05, 13.2, 14, 0.34, 1); sciPiantati(C, M, 2.6, -0.05, 13.4, 13, 0.36, 40)
  // l'asta con la bandiera
  C.metti(new THREE.CylinderGeometry(0.05, 0.07, 7, 12), M.telaio, -10.4, 3.4, 10.8); C.scatola(0.95, 1.5, 0.025, M0.rosso, -9.88, 6.1, 10.8)
  const R = C.chiudi(); scritta(R, 'Kalcher Alm · 1850 m', 3.1, 0, 3.32, 4.96, { colore: '#a8201c' })
  return R
}

/** Il tipo Saxnerhütte: lungo e basso, ala col frontone, veranda a vetri, casetta e rastrelliera. */
function saxner(M, proprio = false) {
  const C = cantiere(), muroAla = proprio ? M.intonaco : M.vecchio
  C.manto = M.ardesia
  const E = proprio ? 3 : 0, zc = proprio ? -2.5 : -0.3, fondo = proprio ? 11.6 : 7.2 // E: quanto si allarga per parte
  C.scatola(13 + 2 * E, 4, fondo + 0.2, M.pietra, 0, -1.4, zc); C.scatola(12.8 + 2 * E, 3, fondo, M.legno, 0, 2.1, zc)
  tetto(C, M, { lungo: 14.4 + 2 * E, mezzo: proprio ? 6.8 : 4.7, alzata: proprio ? 2.3 : 1.8, y: 3.6, z: zc })
  if (proprio) { // il corpo dietro, col tetto più scuro, e le finestre sul lato del bosco e del piazzale
    C.scatola(14, 3.6, 3.4, M.vecchio, -0.5, 1.9, -9.8); C.scatola(14.6, 0.14, 4.2, M.lamiera, -0.5, 3.9, -10, -0.2); C.scatola(14.4, 0.2, 4, M.neve, -0.5, 4.06, -10, -0.2, 0, 0, 0.09)
    for (const x of [7.4, 8.7]) finestra(C, M, x, 2.2, 3.34, 0.8, 1.0, false)
  }
  C.scatola(4.6, 3.6, 3, muroAla, -5.2 - E, 2.4, 3.4); C.scatola(4.7, 4, 3.1, M.pietra, -5.2 - E, -1.4, 3.4)
  tetto(C, M, { lungo: 4.6, mezzo: 2.8, alzata: 1.5, y: 4.15, x: -5.2 - E, z: 3, giro: Math.PI / 2, timpano: proprio ? M.intonaco : M.legno, seme: 5 })
  for (const x of [-6.2, -4.2]) finestra(C, M, x - E, 2.2, 4.93, 0.75, 1.0, !proprio)
  finestra(C, M, -5.2 - E, 3.75, 4.93, 0.8, 0.5, false)
  for (let i = 0; i < 3; i++) finestra(C, M, -0.6 + i * 2.2, 2.2, 3.34, 1.0, 1.1, !proprio)
  C.scatola(1.15, 2.2, 0.14, M.scuro, -2.3, 1.55, 3.34)
  if (proprio) { // tavole grigie verticali attorno alla porta, poi il muro a blocchi
    for (let x = -2.82; x < 2.7; x += 0.235) if (Math.abs(x + 2.3) > 0.62) C.scatola(0.22, 2.98, 0.05, M.assi, x, 2.1, 3.32)
    for (const x of [-2.55, -2.05]) C.scatola(0.46, 2.1, 0.04, M.assi, x, 1.55, 3.43); C.scatola(0.4, 0.45, 0.02, M.vetro, -2.3, 2.1, 3.47); C.scatola(0.04, 0.45, 0.03, M.telaio, -2.3, 2.1, 3.49)
    C.scatola(3.7, 3, 0.05, M.blocco, 4.55, 2.1, 3.32)
  }
  const tettoia = proprio ? 0.14 : 0; C.scatola(8.6, 0.14, 1.5, M.scuro, 1.6, 3.3 + tettoia, 3.95, 0.22); C.scatola(8.5, 0.2, 1.4, M.neve, 1.6, 3.48 + tettoia, 3.9, 0.22, 0, 0, 0.09)
  for (const x of [-2, 2, 5.6]) C.trave([x, 2.5, 3.35], [x, 3.15, 4.5], 0.12, M.scuro)
  C.scatola(3.8, 0.8, 5.6, M.legno, 8.3 + E, 0.9, 0.6); C.scatola(3.9, 4, 5.7, M.pietra, 8.3 + E, -1.6, 0.6)
  C.scatola(3.6, 1.7, 5.4, M.vetro, 8.3 + E, 2.1, 0.6); for (let i = 0; i <= 4; i++) C.scatola(3.72, 1.75, 0.1, M.telaio, 8.3 + E, 2.1, -2.1 + i * 1.35)
  C.scatola(4.2, 0.12, 6, M.ferro, 8.4 + E, 3.2, 0.6, 0, 0, -0.16); C.scatola(4, 0.24, 5.8, M.neve, 8.4 + E, 3.4, 0.6, 0, 0, -0.16, 0.11)
  if (proprio) for (let z = -6.6; z < -2.4; z += 0.55) { C.scatola(4, 0.1, 0.16, M.bianco, 11.4, 3.05, z); if (z > -6.5 && z < -2.9) continue; C.scatola(0.14, 2.5, 0.14, M.bianco, 13.3, 1.8, z) } // il pergolato bianco sul lato est
  C.scatola(0.8, 1.6, 0.8, M.pietra, 3.2, 5.4, -1.2); C.scatola(1.05, 0.26, 1.05, M.neve, 3.2, 6.3, -1.2, 0, 0, 0, 0.11)
  const tw = proprio ? 21 : 13, tz = proprio ? 13.6 : 7.8, giu = tz - 7.8 // la terrazza della Saxner arriva molto più avanti
  C.scatola(tw, 0.3, tz - 3.4, M.vecchio, 0.5, 0.45, (tz + 3.4) / 2); C.scatola(tw, 2.2, 0.4, M.pietra, 0.5, -0.6, tz - 0.1)
  for (let x = 0.5 - tw / 2 + 0.1; x <= 0.5 + tw / 2 - 0.1; x += 0.24) C.scatola(0.1, 0.8, 0.05, M.legno, x, 1.0, tz)
  C.scatola(tw, 0.12, 0.16, M.scuro, 0.5, 1.45, tz)
  let k = 2
  const panche = proprio ? { ...M, legno: M.giallo, scuro: M.verde } : M
  const posti = [[-1, 5.6], [2.4, 5.6], [5.4, 5.6], ...(proprio ? [[-7.5, 7.6], [-3.6, 8.8], [0.6, 8.6], [4.8, 9], [8.6, 7.4], [-6, 11.2], [-1.4, 11.6], [3, 11.4], [8, 11]] : [])]
  for (const [x, z] of posti) { tavolo(C, panche, x, 0.6, z, k); for (const [dx, d] of [[-0.5, -0.66], [0.4, -0.66], [-0.2, 0.66], [0.55, 0.66]]) if (caso(k++ * 5.3) > (proprio ? 0.76 : 0.3)) persona(C, M, x + dx, 0.58, z + d, k, true, d < 0 ? 0 : Math.PI) }
  for (const [x, z, g] of [[-3.6, 6.4, 1], [-3, 6.9, -2], [-5.2, 9.7 + giu, 3], [0.6, 8.9 + giu, 2.7]]) persona(C, M, x, z > tz ? -0.1 : 0.6, z, k++, false, g)
  const xc = proprio ? -13 : 3.6, zk = proprio ? 6 : 10.6, muroC = proprio ? M.chiaro : M.scuro // alla Saxnerhütte il casotto chiaro sta di lato
  C.scatola(2.6, 2.1, 2.2, muroC, xc, 0.7, zk); C.scatola(2.6, 2.2, 2.2, M.pietra, xc, -1.45, zk)
  tetto(C, M, { lungo: 3.2, mezzo: 1.5, alzata: 0.7, y: 1.75, x: xc, z: zk, timpano: muroC, seme: 2 })
  finestra(C, M, xc, 0.95, zk + 1.12, 0.6, 0.5, false)
  C.scatola(3.8, 0.1, 0.1, M.scuro, -4.6, 1.0, 8.9 + giu); for (const x of [-6.4, -2.8]) C.scatola(0.12, 1.1, 0.12, M.scuro, x, 0.5, 8.9 + giu)
  sciPiantati(C, M, -6.2, -0.05, 9.0 + giu, 10, 0.36, 7)
  if (!proprio) return C.chiudi()
  // davanti è pieno di sci piantati nella neve
  sciPiantati(C, M, -1.2, -0.05, 11.3 + giu, 9, 0.42, 91); sciPiantati(C, M, -7.4, -0.1, 12.3 + giu, 12, 0.38, 133); sciPiantati(C, M, 5.4, -0.08, 10.2 + giu, 8, 0.4, 57)
  const R = C.chiudi(); scritta(R, 'SAXNERHÜTTE', 2.9, -1.5, 2.98, 3.5, { fondo: '#b07a42', colore: '#2a1608', tavola: true }); scritta(R, 'Saxner Hütte', 2.7, -5.2 - E, 4.52, 4.66)
  return R
}

/** Una scritta dipinta su una tavola, con o senza l'abete accanto. */
export function scritta(R, testo, w, x, y, z, { fondo = '#f1ece0', colore = '#4a2d18', abete = false, tavola = false, serif = false, trasparente = false } = {}) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 220; const k = c.getContext('2d')
  k.fillStyle = fondo
  if (tavola) { k.beginPath(); for (let i = 0; i <= 24; i++) k.lineTo(8 + i * 42, 12 + 26 * caso(i)); for (let i = 24; i >= 0; i--) k.lineTo(8 + i * 42, 208 - 26 * caso(i + 50)); k.fill() } else k.fillRect(0, 0, 1024, 220)
  k.fillStyle = colore; k.textAlign = 'center'; k.textBaseline = 'middle'; k.font = serif ? 'italic 700 124px Georgia, serif' : 'italic 800 140px "Barlow Condensed", sans-serif'
  k.fillText(testo, abete ? 580 : 512, 116, abete ? 800 : 960)
  if (abete) { k.fillStyle = '#1f5b3a'; for (const [dy, l] of [[0, 46], [42, 64], [86, 82]]) { k.beginPath(); k.moveTo(110, 22 + dy); k.lineTo(110 + l, 100 + dy); k.lineTo(110 - l, 100 + dy); k.fill() } k.fillStyle = '#4a2d18'; k.fillRect(100, 186, 20, 24) }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 220 / 1024), new THREE.MeshStandardMaterial({ map: t, alphaTest: tavola || trasparente ? 0.4 : 0, roughness: 0.75, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.1 })); o.position.set(x, y, z); R.add(o)
}
/** Pareti di tronchi tondi con gli incastri che sporgono agli angoli. */
export function tronchi(C, m, w, d, y0, y1, cx = 0, cz = 0) {
  for (let y = y0 + 0.15, i = 0; y < y1; y += 0.29, i++) {
    for (const l of [-1, 1]) {
      C.metti(new THREE.CylinderGeometry(0.155, 0.155, w + 0.55, 10), m, cx, y, cz + l * d / 2, 0, 0, Math.PI / 2)
      C.metti(new THREE.CylinderGeometry(0.155, 0.155, d + 0.55, 10), m, cx + l * w / 2, y + 0.14, cz, Math.PI / 2)
    }
  }
  C.scatola(w - 0.1, y1 - y0, d - 0.1, m, cx, (y0 + y1) / 2, cz)
}
export function terrazza(C, M, x0, x1, z0, z1, asse) {
  const w = x1 - x0, cx = (x0 + x1) / 2
  C.scatola(w, 0.3, z1 - z0, M.vecchio, cx, 0.42, (z0 + z1) / 2); C.scatola(w, 2.4, 0.4, M.pietra, cx, -0.9, z1 - 0.2)
  for (let x = x0 + 0.1; x <= x1 - 0.1; x += 0.2) C.scatola(0.15, 0.82, 0.045, asse, x, 0.98, z1 - 0.02)
  C.scatola(w, 0.1, 0.14, asse, cx, 1.44, z1 - 0.02)
}

/** La Waldhütte: tronchi tondi, frontone centrale bianco con il nome e l'abete, oblò, tre finestre con le ante. */
function waldhuette(M) {
  const C = cantiere()
  C.scatola(10.6, 3.4, 7.6, M.pietra, 0, -1.1, 0)
  tronchi(C, M.legno, 9.8, 6.8, 0.6, 3.5)
  C.scatola(5.4, 2.95, 0.16, M.intonaco, 0, 2.06, 3.52)
  tetto(C, M, { lungo: 8.6, mezzo: 5.5, alzata: 2.5, y: 3.6, giro: Math.PI / 2, timpano: M.intonaco, seme: 4 })
  // l'ala di traverso, dietro
  C.scatola(8.4, 3.4, 5.6, M.pietra, -5.6, -1.1, -5.2); tronchi(C, M.legno, 7.8, 5, 0.6, 3.2, -5.6, -5.2)
  tetto(C, M, { lungo: 9.2, mezzo: 3.4, alzata: 1.8, y: 3.3, x: -5.6, z: -5.2, timpano: M.legno, seme: 7 })
  for (const x of [-8, -6, -4]) finestra(C, M, x, 2.0, -2.55, 0.65, 0.8, false)
  C.metti(new THREE.TorusGeometry(0.42, 0.07, 8, 28), M.scuro, 0, 5.05, 3.72); C.metti(new THREE.CircleGeometry(0.4, 28), M.vetro, 0, 5.05, 3.71)
  C.scatola(0.05, 0.8, 0.03, M.telaio, 0, 5.05, 3.74); C.scatola(0.8, 0.05, 0.03, M.telaio, 0, 5.05, 3.74)
  for (const x of [-1.75, 0, 1.75]) finestra(C, M, x, 2.05, 3.62, 0.68, 0.95)
  for (const x of [3.85]) finestra(C, M, x, 2.2, 3.6, 0.9, 1.0)
  C.scatola(1.25, 2.3, 0.12, M.scuro, -3.8, 1.72, 3.6); finestra(C, M, -3.8, 2.3, 3.62, 0.6, 0.6, false)
  C.trave([-2.78, 0.6, 3.62], [-2.78, 3.5, 3.62], 0.2, M.scuro); C.trave([2.78, 0.6, 3.62], [2.78, 3.5, 3.62], 0.2, M.scuro)
  C.scatola(0.85, 2, 0.85, M.pietra, 2.6, 5.6, -1.6); C.scatola(1.1, 0.24, 1.1, M.neve, 2.6, 6.75, -1.6, 0, 0, 0, 0.1)
  terrazza(C, M, -6, 6, 3.6, 8.4, M.chiaro)
  let k = 3
  for (const [x, z] of [[-3, 5], [0.2, 6.6], [3.4, 5]]) { tavolo(C, M, x, 0.57, z, k); for (const [dx, d] of [[-0.5, -0.66], [0.4, -0.66], [-0.2, 0.66], [0.55, 0.66]]) if (caso(k++ * 4.7) > 0.3) persona(C, M, x + dx, 0.55, z + d, k, true, d < 0 ? 0 : Math.PI) }
  for (const [x, z, g] of [[-5.2, 9.6, 2.8], [1.4, 9.4, -2.7], [5.4, 7.2, -1.1]]) persona(C, M, x, z > 8.4 ? -0.1 : 0.55, z, k++, false, g)
  // il cartellone a sinistra
  for (const x of [-9.3, -6.9]) C.scatola(0.12, 1.9, 0.12, M.scuro, x, 0.85, 7.6); C.scatola(2.7, 1.25, 0.08, M.scuro, -8.1, 1.45, 7.6); C.scatola(2.5, 0.16, 0.2, M.neve, -8.1, 2.15, 7.6)
  sciPiantati(C, M, -5.6, -0.05, 9.3, 7, 0.36, 11); sciPiantati(C, M, 2.8, -0.05, 9.4, 6, 0.38, 57)
  // il bar rotondo a spicchi gialli e bianchi, chiuso dai vetri
  const gx = 14.5, gz = 4.6, G = 1.45 // il bar è largo una decina di metri
  C.scatola(8, 0.2, 4.6, M.vecchio, 8, 0.44, 5.6)
  C.metti(new THREE.CylinderGeometry(3.1 * G, 3.2 * G, 2.6, 16), M.pietra, gx, -0.75, gz)
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * 6.2832, b = (i + 0.5) / 16 * 6.2832
    C.metti(new THREE.ConeGeometry(3.35 * G, 1.9, 2, 1, true, a, Math.PI / 8), i % 2 ? M.tela : M.spicchio, gx, 3.92, gz)
    C.scatola(0.09, 2.45, 0.09, M.telaio, gx + Math.sin(a) * 2.95 * G, 1.75, gz + Math.cos(a) * 2.95 * G)
    C.scatola(1.14 * G, 1.15, 0.03, M.parapetto, gx + Math.sin(b) * 2.92 * G, 1.15, gz + Math.cos(b) * 2.92 * G, 0, b)
  }
  C.metti(new THREE.SphereGeometry(0.18, 10, 8), M.giallone, gx, 4.95, gz); C.metti(new THREE.CylinderGeometry(1.5, 1.5, 1.05, 16), M.vecchio, gx, 1.05, gz)
  // la torre gialla a forma di bottiglia
  C.metti(new THREE.CylinderGeometry(0.62, 0.62, 3.6, 16), M.giallone, -11, 1.7, 4); C.metti(new THREE.CylinderGeometry(0.22, 0.62, 1.3, 16), M.giallone, -11, 4.15, 4); C.metti(new THREE.CylinderGeometry(0.22, 0.22, 1.1, 16), M.giallone, -11, 5.35, 4); C.metti(new THREE.CylinderGeometry(0.27, 0.27, 0.3, 16), M.bianco, -11, 6.05, 4)
  const R = C.chiudi(); scritta(R, 'Waldhütte', 3.7, 0, 3.35, 3.66, { abete: true }); scritta(R, 'Speck · Knödel · Apfelstrudel', 2.4, -8.1, 1.45, 7.65, { fondo: '#14365e', colore: '#ffffff' })
  return R
}

/** Midls Kostn: chalet di legno scuro col frontone sul davanti, il portichetto a capanna e il casotto accanto. */
function midls(M) {
  const C = cantiere(), panche = { ...M, scuro: M.verde }
  C.scatola(8.8, 3.6, 7.2, M.pietra, 0, -1.2, -0.3); C.scatola(8.4, 2.9, 6.8, M.scuro, 0, 2.05, -0.3)
  for (let y = 0.9; y < 3.4; y += 0.42) for (const l of [-1, 1]) C.scatola(0.3, 0.2, 0.3, M.vecchio, l * 4.2, y, 3.1)
  tetto(C, M, { lungo: 8.8, mezzo: 5.0, alzata: 2.4, y: 3.5, z: -0.2, giro: Math.PI / 2, timpano: M.vecchio, seme: 8 })
  tetto(C, M, { lungo: 2.4, mezzo: 1.55, alzata: 0.85, y: 2.75, x: -1.2, z: 4.0, giro: Math.PI / 2, timpano: M.vecchio, seme: 6 })
  for (const x of [-2.4, 0]) C.trave([x, 0.5, 4.95], [x, 2.75, 4.95], 0.18, M.vecchio)
  C.scatola(1.15, 2.15, 0.12, M.vecchio, -1.2, 1.65, 3.13)
  for (const x of [1.4, 3.1]) finestra(C, M, x, 2.05, 3.14, 0.7, 0.85)
  finestra(C, M, -3.3, 2.05, 3.14, 0.65, 0.8)
  finestra(C, M, 2.5, 3.95, 3.58, 0.55, 0.55, false)
  C.scatola(0.8, 2.2, 0.8, M.pietra, 2.2, 5.5, -1.8); C.scatola(1.0, 0.16, 1.0, M.ferro, 2.2, 6.7, -1.8); C.scatola(0.95, 0.22, 0.95, M.neve, 2.2, 6.88, -1.8, 0, 0, 0, 0.1)
  C.scatola(3.8, 3, 3.6, M.pietra, -8.4, -0.9, 0); C.scatola(3.6, 2, 3.4, M.scuro, -8.4, 1.55, 0)
  tetto(C, M, { lungo: 4, mezzo: 2.3, alzata: 1.1, y: 2.55, x: -8.4, giro: Math.PI / 2, timpano: M.scuro, seme: 1 })
  finestra(C, M, -8.4, 1.6, 1.74, 0.7, 0.6, false)
  terrazza(C, M, -5.2, 5.8, 3.2, 8.2, M.vecchio)
  let k = 5
  for (const [x, z] of [[-3.4, 6.6], [-0.6, 5.2], [1.4, 6.8], [3.8, 5.0]]) { tavolo(C, panche, x, 0.57, z, k); for (const [dx, d] of [[-0.55, -0.66], [0.1, -0.66], [0.6, -0.66], [-0.3, 0.66], [0.45, 0.66]]) if (caso(k++ * 2.9) > 0.22) persona(C, M, x + dx, 0.55, z + d, k, true, d < 0 ? 0 : Math.PI) }
  for (const [x, z, g] of [[-6, 6.5, 1.2], [4.8, 9.2, -2.9], [-1.2, 9.4, 3]]) persona(C, M, x, -0.1, z, k++, false, g)
  sciPiantati(C, M, -5.4, -0.05, 9.1, 7, 0.36, 23); sciPiantati(C, M, 2.2, -0.05, 9.3, 6, 0.38, 71)
  C.metti(new THREE.CylinderGeometry(0.5, 0.5, 1.55, 20), M.arancio, -3.4, 0.72, 10.4); for (const y of [0.35, 1.1]) C.metti(new THREE.CylinderGeometry(0.515, 0.515, 0.07, 20), M.ferro, -3.4, y, 10.4)
  let masso = new THREE.IcosahedronGeometry(1.5, 14); masso.deleteAttribute('uv'); masso.deleteAttribute('normal'); masso = mergeVertices(masso)
  { const p = masso.attributes.position; for (let i = 0; i < p.count; i++) { const [a, b, c] = [p.getX(i), p.getY(i), p.getZ(i)], k = 0.92 + 0.14 * Math.sin(a * 3.1 + c) * Math.sin(b * 2.7 - a) + 0.07 * Math.sin(a * 7.3 + b * 5.1) * Math.sin(c * 6.7) + 0.025 * Math.sin(a * 17 + c * 13 + b * 11); p.setXYZ(i, p.getX(i) * k * 1.25, p.getY(i) * k, p.getZ(i) * k * 0.85) } masso.computeVertexNormals() }
  C.metti(masso, M.roccia, 1.2, 0.55, 10.6); C.metti(new THREE.SphereGeometry(1, 24, 12, 0, 6.2832, 0, Math.PI / 2).scale(1.15, 0.34, 0.8), M.neve, 1.15, 1.78, 10.55, 0, 0.4)
  const R = C.chiudi(); scritta(R, 'MIDLS KOSTN', 3.0, 0.3, 4.6, 3.66, { fondo: 'rgba(0,0,0,0)', colore: '#f4f1ea', trasparente: true })
  return R
}

const MODELLI = { ...VERI, Kalcheralm: kalcher, Saxnerhütte: (M) => saxner(M, true), Waldhütte: waldhuette, 'Midls Kostn': midls }

/** Ogni rifugio il suo modello; un nome sconosciuto usa il tipo Saxnerhütte. */
let comuni = null // i materiali (e le loro texture) si fanno una volta sola
export function creaRifugio(nome = null) {
  const R = new THREE.Group(), M = comuni ??= materiali(), modelli = {}
  R.userData.scegli = (nome) => {
    const k = MODELLI[nome] ? nome : 'saxner'
    if (!modelli[k]) R.add((modelli[k] = (MODELLI[k] ?? saxner)(M)))
    for (const [n, m] of Object.entries(modelli)) m.visible = n === k
  }
  R.userData.scegli(nome)
  return R
}
