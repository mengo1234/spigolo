// Accesso della cabinovia. I panorami 31 e 33 del giro ufficiale collegano le casse al
// ponte. Coordinate della stazione, +z verso la strada. Rilievi e limiti in diario/codex-valle.md.
import * as THREE from 'three'
import { gomiti } from './veicoli.js'
import { SALA } from './biglietteria.js'

const box = (w, h, d) => new THREE.BoxGeometry(w, h, d)
const piano = (w, d) => new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2)
const limita = t => Math.max(0, Math.min(1, t))
const tinta = (k, c) => ({ k, c })
const hPiazza = z => 0.235 + 0.165 * limita((z - 9.3) / 3)
const hPonte = z => z < -3.2 ? 0.4 + 0.16 * limita((z + 5.2) / 2)
  : z <= 3.2 ? 0.67 + 0.11 * z / 3.2 : 0.78 + 0.04 * (z - 3.2)
// Inclina anche i lati del getto senza aprire fessure fra corpi contigui.
function inclina(g, pendenza) {
  return g.applyMatrix4(new THREE.Matrix4().makeShear(0, 0, 0, 0, 0, pendenza))
}

// Si attiva a fine costruzione, così la neve e le strade restano sotto il piano di calpestio.
// Le coordinate della stazione sono definitive solo quando Aperto l'ha posata nel mondo.
function appoggio(G, ax, z0, bx, zf) {
  const c = Math.cos(G.rotation.y), s = Math.sin(G.rotation.y)
  const X = G.position.x + bx * c + zf * s, Z = G.position.z - bx * s + zf * c, Y = G.position.y
  return (x, z, quota) => {
    const dx = x - X
    if (dx < -23 || dx > 23) return quota
    const dz = z - Z
    if (dz < -23 || dz > 23) return quota
    const u = dx * c - dz * s, v = dx * s + dz * c, a = u + bx - ax, b = v + zf - z0
    // Accesso alle casse, quindi la rampa sul ponte. Si sfuma solo fuori dai parapetti.
    const margine = Math.min(a - SALA.x0, SALA.x1 - a, b - SALA.muro, 16.3 - b)
    const bordo = Math.min(2.3 - Math.abs(u), v + 5.2, 5.1 - v)
    const sdraio = Math.min(a - SALA.x1, SALA.x1 + 4.25 - a, b - 9.3, 16.3 - b)
    if (margine < -0.75 && bordo < -0.6 && sdraio < -0.45) return quota
    const piazza = (Y + hPiazza(b) - quota) * limita(1 + margine / 0.75)
    const ponte = (Y + hPonte(v) - quota) * limita(1 + bordo / 0.6)
    return quota + Math.max(0, piazza, ponte, (Y + 0.4 - quota) * limita(1 + sdraio / 0.45))
  }
}

function passerella(C, bx, zf, scatola) {
  const p = 0.11 / 3.2, acciaio = [], montanti = [], bulloni = [], fili = []
  // Soletta di 4,6 × 6,4 m. La tavola è larga 15,2 cm con due biselli e uno scuretto da 8 mm.
  C.add([[inclina(scatola(4.6, 0.3, 6.4, 0.05), p), bx, 0.67 - 0.215, zf]], C.cemento)
  const profilo = new THREE.Shape([[-0.076, -0.065], [0.076, -0.065], [0.076, -0.006], [0.07, 0], [-0.07, 0], [-0.076, -0.006]].map(([x, y]) => new THREE.Vector2(x, y)))
  const asse = inclina(new THREE.ExtrudeGeometry(profilo, { depth: 4.24, bevelEnabled: false }).translate(0, 0, -2.12).rotateY(Math.PI / 2), p)
  const larice = [0x9d8064, 0xb39271, 0xa28467, 0xaa9073].map(c => tinta('asse', c))
  for (let k = 0; k < 40; k++) {
    const v = (k - 19.5) * 0.16
    C.add([[asse, bx, hPonte(v), zf + v]], larice[(k * 7 + (k >> 2) + (k >> 3)) % 4], false)
  }
  for (const l of [-1, 1]) {
    const x = bx + l * 2.2
    // Spalle e soglie, con la piastra di giunto a proteggere il legno di testa.
    const a = l < 0 ? -5.2 : 3.2, b = l < 0 ? -3.2 : 5.1, pv = (hPonte(b) - hPonte(a)) / (b - a)
    const y = (hPonte(a) + hPonte(b)) / 2, z = zf + (a + b) / 2
    C.add([[inclina(box(4.2, 0.65, b - a), pv), bx, y - 0.325, z]], C.dentro(C.asfalto), false)
    C.add([[scatola(5.5, 1.15, 0.55), bx, hPonte(l * 3.2) - 0.73, zf + l * 3.16],
      ...[-1, 1].map(m => [inclina(box(0.28, 0.52, b - a), pv), bx + m * 2.24, y - 0.248, z])], C.cemento)
    acciaio.push([inclina(box(4.2, 0.024, 0.076), pv), bx, hPonte(l * 3.24) - 0.006, zf + l * 3.24])
    C.add([[inclina(box(0.26, 0.19, 6.4), p), x + l * 0.05, 0.59, zf]], C.cemento2)
    acciaio.push([inclina(box(0.05, 0.07, 6.4), p), x - l * 0.09, 0.68, zf])
    for (let j = -4; j <= 4; j++) {
      const v = j * 1.1, h = hPonte(v), z = zf + v, pendenza = j === -4 ? 0.08 : j === 4 ? 0.04 : p
      montanti.push([box(0.093, 1.063, 0.055), x, h + 0.565, z],
        [inclina(box(0.175, 0.026, 0.18), pendenza), x, h + 0.023, z])
      for (const u of [-0.063, 0.063]) for (const w of [-0.061, 0.061]) {
        bulloni.push([new THREE.CylinderGeometry(0.012, 0.014, 0.014, 6), x + u, h + 0.043 + w * pendenza, z + w])
      }
    }
    const punto = (v, h) => [x, hPonte(v) + h, zf + v]
    const filo = h => [-4.4, -3.2, 3.2, 4.4].map(v => punto(v, h))
    acciaio.push([gomiti([punto(-4.54, 0.9), punto(-4.63, 0.97), punto(-4.63, 1.11),
      ...filo(1.11), punto(4.63, 1.11), punto(4.63, 0.97), punto(4.54, 0.9)], 0.031, 0.104, 10)],
    [gomiti(filo(0.61), 0.023, 0.06, 8)])
    // Quattro tondini sopra al traverso e cinque sotto. Capicorda sulle testate.
    for (let k = 1; k <= 10; k++) {
      if (k === 6) continue
      const h = 0.01 + k * 0.1
      fili.push([gomiti(filo(h), 0.006, 0.03, 4)])
      for (const v of [-4.4, 4.4]) bulloni.push([new THREE.CylinderGeometry(0.011, 0.011, 0.08, 6), ...punto(v, h), Math.PI / 2])
    }
    C.G.userData.muri.push({ p: [[x, zf - 4.58], [x, zf + 4.58]], tipo: 'ferro', alto: 1.14 })
  }
  C.add(montanti, C.grigio); C.add(acciaio, C.dentro(C.chiaro))
  C.minuto(fili, C.dentro(C.chiaro)); C.minuto(bulloni, C.pannello2)
}

// Cubetti di porfido e grigliato in asse con le due scale mobili di SALA. Un'unica geometria per tutti i cubetti.
function piazzale(C, ax, z0) {
  const x0 = ax + SALA.x0, x1 = ax + SALA.x1
  const p = 0.165 / 3, centro = (x0 + x1) / 2, largo = x1 - x0
  C.add([[box(largo, 0.4, 3.1), centro, 0.026, z0 + 7.75],
    [inclina(box(largo, 0.4, 3), p), centro, 0.1085, z0 + 10.8]], C.dentro(C.asfalto), false)
  // Cubetti di porfido da dieci centimetri posati ad archi, come nel piazzale vero: ogni fascia larga un metro e venti è un arco, e gli archi si toccano sulle cuspidi.
  const pos = [], nor = [], col = [], ind = [], pietre = [0x8f8583, 0x9c908a, 0x827c7e, 0xa5978e, 0x8a8280, 0x776f71, 0xb0a39a].map(c => new THREE.Color(c))
  const da = x0 + 4.3, a = ax + SALA.xs - 0.4, caso = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v) }
  const fasce = Math.round(largo / 1.2), F = largo / fasce, N = 12, q = F / N, freccia = 0.24, zFine = 12.3
  for (let b = 0; b < fasce; b++) for (let i = 0; i < N; i++) for (let j = -3; j < (zFine - SALA.muro) / q; j++) {
    const t = (i + 0.5) / N * 2 - 1, x = x0 + b * F + (i + 0.5) * q, z = SALA.muro + (j + 0.5) * q + freccia * (1 - t * t), s = i + b * N
    if (z < SALA.muro + 0.05 || z > zFine - 0.05 || (x + 0.05 > da && x - 0.05 < a && z + 0.05 > 8.06 && z - 0.05 < 11.7)) continue
    const giro = Math.atan(2 * t * freccia * 2 / F) + (caso(s, j) - 0.5) * 0.1, m = 0.0455 + 0.003 * caso(j, s), c = Math.cos(giro), e = Math.sin(giro), y = hPiazza(z) + 0.004 * caso(s + 3, j), k = pos.length / 3, C0 = pietre[Math.floor(caso(s * 1.7, j * 2.3) * pietre.length)], l = 0.86 + 0.28 * caso(j + 5, s), px = (caso(s, j + 9) - 0.5) * 0.09, pz = (caso(s + 9, j) - 0.5) * 0.09
    // la faccia appena bombata, coi bordi consumati che scendono nel giunto
    for (const [r, h, n] of [[0.8, 0, 0], [1, -0.011, 0.75]]) for (const [u, v] of [[-1, -1], [-1, 1], [1, 1], [1, -1]]) { const X = (u * c + v * e) * m * r, Z = (-u * e + v * c) * m * r; pos.push(x + X, y + h, z0 + z + Z); const N1 = [px + (u * c + v * e) * n, 1, pz + (-u * e + v * c) * n], w = Math.hypot(...N1); nor.push(N1[0] / w, N1[1] / w, N1[2] / w); const o = n ? l * 0.72 : l; col.push(C0.r * o, C0.g * o, C0.b * o) }
    ind.push(k, k + 1, k + 2, k, k + 2, k + 3); for (let v = 0; v < 4; v++) { const o = (v + 1) % 4; ind.push(k + v, k + 4 + v, k + 4 + o, k + v, k + 4 + o, k + o) }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(ind); C.minuto([[g]], C.dentro(C.asfalto))
  const listelli = [], bordo = [], xc = (da + a) / 2
  for (const [inizio, fine, inclinazione] of [[8.06, 9.3, 0], [9.3, 11.7, p]]) {
    const z = (inizio + fine) / 2, h = hPiazza(z), d = fine - inizio
    C.add([[inclina(box(a - da, 0.05, d), inclinazione), xc, h - 0.02, z0 + z]], C.dentro(C.scuro), false)
    for (const x of [da, a]) bordo.push([inclina(box(0.038, 0.045, d), inclinazione), x, h - 0.005, z0 + z])
    for (let x = da + 0.06; x < a - 0.03; x += 0.056) listelli.push([inclina(piano(0.014, d), inclinazione), x, h + 0.012, z0 + z])
    for (let v = inizio; v < fine - 0.01; v += 0.1) listelli.push([piano(a - da, 0.014), xc, hPiazza(v) + 0.016, z0 + v])
  }
  C.minuto(listelli, C.dentro(C.pannello2)); C.add(bordo, C.grigio, false)
}

export function ponteValle(C, D, ax, zf, scatola) {
  // Centro delle sei casse in biglietteria.js, 70 cm a sinistra del centro della nicchia.
  const bx = ax + (SALA.xs + SALA.x1) / 2 - 0.7
  passerella(C, bx, zf, scatola)
  // Il piazzale di 98 × 7 e lo zoccolo esistenti si abbassano solo davanti alle casse,
  // dove il getto arrivava a coprire il pianerottolo e il primo gradino.
  const x0 = ax + SALA.x0, x1 = ax + SALA.x1, a = D.x - D.w / 2, b = D.x + D.w / 2
  for (const [l, r] of [[a - 7, x0], [x1, b + 7], [x0, x1]]) {
    const inSala = l === x0, x = (l + r) / 2, w = r - l
    const inizio = inSala ? 12.3 : 8.9 // fin sotto le vetrate: più in là spuntava una lingua di neve
    C.add([[box(w, 0.6, 16.3 - inizio), x, 0.1, D.z + (16.3 + inizio) / 2]], C.dentro(C.asfalto), false)
    const da = Math.max(l, a - 0.05), fino = Math.min(r, b + 0.05)
    C.add([[scatola(fino - da, 0.6, D.d + 0.1), (da + fino) / 2, inSala ? -0.13 : 0.2, D.z]], C.cemento)
  }
  piazzale(C, ax, D.z)
  C.G.userData.pianoValle = () => appoggio(C.G, ax, D.z, bx, zf)
  return bx
}
