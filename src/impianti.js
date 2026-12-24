// Gli impianti di risalita: piloni con rulliere, passerella e materassi, seggiole con cupola e passeggeri,
// cabine e stazioni. A Racines seguono il tracciato vero rispetto alla pista, anche dove la incrociano.
import * as THREE from 'three'
import { folla, gruppoDiGente, materialeGente } from './folla.js'
import { occludi, inverno } from './ombre.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, ...o })
function unisci(pezzi) {
  const g = mergeGeometries(pezzi.map(([geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0]) => {
    const q = geo.index ? geo.toNonIndexed() : geo.clone()
    q.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1))); return q
  })); return g
}
// gli spigoli tondi si vedono solo sui pezzi grossi: i sottili (pioli, tavole, montanti) restano scatole da 12 triangoli
const scatola = (w, h, d, r = 0.02) => (Math.min(w, h, d) < 0.25 ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.2, h / 2.2, d / 2.2)))
const cil = (r1, r2, h, k = 10) => new THREE.CylinderGeometry(r1, r2, h, k)

const ALTO = 12.6, PASSO = 62, DIST = 2.5, TRA = 19 // altezza della fune, campata, semi-interasse, distanza fra veicoli

export function geometrie() {
  const PI = Math.PI, R = 0.175, yR = ALTO + 0.15 - 0.034 - R // le ruote stanno sotto la fune, che ci corre sopra
  const acciaio = [], nero = [], passerella = [], ruote = []
  // fusto rastremato con le flange imbullonate, plinto e testa
  acciaio.push([cil(0.25, 0.46, ALTO - 0.55, 24), 0, (ALTO - 0.55) / 2], [cil(0.62, 0.62, 0.22, 24), 0, 0.11], [cil(0.3, 0.3, 0.42, 20), 0, ALTO - 0.55])
  for (const y of [0.3, ALTO * 0.34, ALTO * 0.66]) { const r = 0.46 - (y / ALTO) * 0.21; acciaio.push([cil(r + 0.07, r + 0.07, 0.09, 24), 0, y]); for (let k = 0; k < 12; k++) acciaio.push([cil(0.022, 0.022, 0.16, 6), Math.cos(k * PI / 6) * (r + 0.045), y, Math.sin(k * PI / 6) * (r + 0.045)]) }
  // traversa a T, più sottile verso le punte
  const tr = new THREE.BoxGeometry(2 * DIST - 0.5, 0.44, 0.4, 12, 1, 1), p = tr.attributes.position
  for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) p.setY(i, p.getY(i) * (1 - 1.1 * Math.abs(p.getX(i)) / (2 * DIST - 0.5)))
  tr.computeVertexNormals(); acciaio.push([tr, 0, ALTO - 0.55])
  // castelletto per sollevare la fune
  acciaio.push([cil(0.07, 0.09, 1.95, 10), 0, ALTO + 0.62], [cil(0.055, 0.055, 2 * DIST + 0.2, 10), 0, ALTO + 1.56, 0, 0, 0, PI / 2], [cil(0.02, 0.02, 0.3, 6), 0, ALTO + 1.72])
  for (const s of [-1, 1]) {
    const x = s * DIST, dentro = x - s * 0.085
    acciaio.push([cil(0.035, 0.035, 1.5, 8), s * 0.55, ALTO + 0.98, 0, 0, 0, s * 0.82], [new THREE.TorusGeometry(0.07, 0.016, 6, 14), x, ALTO + 1.46, 0])
    // otto ruote a coppie, con i bilancieri a tre livelli
    for (let i = 0; i < 8; i++) {
      const z = -1.47 + i * 0.42
      ruote.push([new THREE.TorusGeometry(R - 0.035, 0.035, 5, 14), x, yR, z, 0, PI / 2])
      acciaio.push([cil(R - 0.055, R - 0.055, 0.045, 18), x, yR, z, 0, 0, PI / 2], [cil(0.032, 0.032, 0.17, 8), x - s * 0.05, yR, z, 0, 0, PI / 2])
    }
    for (const z of [-1.26, -0.42, 0.42, 1.26]) nero.push([scatola(0.05, 0.085, 0.52), dentro, yR - 0.035, z], [cil(0.045, 0.045, 0.1, 10), dentro, yR - 0.1, z, 0, 0, PI / 2])
    for (const z of [-0.84, 0.84]) nero.push([scatola(0.06, 0.1, 0.98), dentro - s * 0.05, yR - 0.16, z], [cil(0.055, 0.055, 0.12, 10), dentro - s * 0.05, yR - 0.23, z, 0, 0, PI / 2])
    nero.push([scatola(0.09, 0.14, 1.95), dentro - s * 0.1, yR - 0.31, 0], [cil(0.09, 0.09, 0.18, 14), dentro - s * 0.1, yR - 0.33, 0, 0, 0, PI / 2])
    acciaio.push([scatola(0.55, 0.16, 0.22), dentro - s * 0.34, ALTO - 0.45, 0])
    for (const z of [-1.82, 1.82]) nero.push([cil(0.025, 0.025, 0.22, 6), x, yR + 0.06, z, 0, 0, PI / 2], [scatola(0.05, 0.25, 0.06), dentro, yR - 0.08, z * 0.96]) // salvafune
    // passerella grigliata esterna con parapetto
    for (let z = -1.85; z <= 1.86; z += 0.185) passerella.push([scatola(0.62, 0.035, 0.11), x + s * 0.55, ALTO - 0.46, z])
    for (const dx of [0.25, 0.86]) passerella.push([scatola(0.05, 0.08, 3.85), x + s * dx, ALTO - 0.49, 0])
    for (let i = 0; i < 5; i++) passerella.push([cil(0.022, 0.022, 1.05, 6), x + s * 0.88, ALTO + 0.05, -1.86 + i * 0.93])
    for (const y of [0.12, 0.57]) passerella.push([cil(0.022, 0.022, 3.76, 6), x + s * 0.88, ALTO + y, 0, PI / 2])
    for (const z of [-1.2, 1.2]) acciaio.push([scatola(DIST + 0.4, 0.07, 0.09), x - s * (DIST - 0.45) / 2 + s * 0.4, ALTO - 0.55, z * 0.16])
  }
  for (let y = 2.4; y < ALTO - 0.6; y += 0.32) passerella.push([cil(0.018, 0.018, 0.42, 6), 0, y, 0.5 - (y / ALTO) * 0.2, 0, 0, PI / 2])
  for (const x of [-0.22, 0.22]) passerella.push([scatola(0.035, ALTO - 2.9, 0.035), x, (ALTO + 1.7) / 2, 0.4, -0.016])
  for (let y = 3.6; y < ALTO - 0.8; y += 0.9) passerella.push([new THREE.TorusGeometry(0.34, 0.012, 5, 16, PI), 0, y, 0.52 - (y / ALTO) * 0.2, PI / 2]) // gabbia della scala
  const materasso = [[cil(0.6, 0.68, 2.3, 24), 0, 1.35]]
  // da lontano bastano fusto, traversa, rulliere e passerelle come sagome
  const lontano = [[cil(0.25, 0.46, ALTO - 0.55, 8), 0, (ALTO - 0.55) / 2], [scatola(2 * DIST - 0.5, 0.3, 0.3), 0, ALTO - 0.55], [scatola(0.1, 1.95, 0.1), 0, ALTO + 0.62], [scatola(2 * DIST + 0.2, 0.09, 0.09), 0, ALTO + 1.56]]
  for (const l of [-1, 1]) lontano.push([scatola(0.14, 0.3, 3.5), l * DIST, ALTO - 0.15], [scatola(0.62, 0.05, 3.8), l * (DIST + 0.55), ALTO - 0.46], [scatola(0.04, 0.06, 3.8), l * (DIST + 0.88), ALTO + 0.55])
  return { lontano: unisci(lontano), acciaio: unisci(acciaio), nero: unisci(nero), passerella: unisci(passerella), ruote: unisci(ruote), materasso: unisci(materasso) }
}

/** La fune d'acciaio a trefoli. */
export function trefoli() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d')
  x.fillStyle = '#8b949d'; x.fillRect(0, 0, 64, 64); x.strokeStyle = '#3d444c'; x.lineWidth = 5
  for (let i = -64; i < 128; i += 16) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 40, 64); x.stroke() }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t
}

/** Una seggiola a N posti: morsetto, stanga, sedili singoli, barra con poggiapiedi. L'origine è sulla fune. */
export function seggiola(posti) {
  const L = posti * 0.56, ferro = [], sedili = [], PI = Math.PI
  ferro.push(...sospensione([[0, 0, 0], [0, -0.24, 0.2], [0, -0.8, 0.33], [0, -1.55, 0.31], [0, -2.08, 0.28]]), [cil(0.05, 0.05, L + 0.16, 12), 0, -2.08, 0.28, 0, 0, PI / 2])
  for (const x of [-L / 2 - 0.04, L / 2 + 0.04]) ferro.push([cil(0.04, 0.04, 0.95, 6), x, -2.52, 0.3], [cil(0.03, 0.03, 0.72, 6), x, -2.62, -0.02, PI / 2], [cil(0.028, 0.028, 0.55, 6), x, -2.83, -0.36])
  ferro.push([cil(0.028, 0.028, L, 6), 0, -2.62, -0.38, 0, 0, PI / 2], [cil(0.024, 0.024, L, 6), 0, -3.1, -0.36, 0, 0, PI / 2])
  for (let i = 0; i < posti; i++) {
    const x = -L / 2 + 0.28 + i * 0.56
    sedili.push([new RoundedBoxGeometry(0.49, 0.13, 0.46, 1, 0.06), x, -2.95, 0.04], [new RoundedBoxGeometry(0.48, 0.58, 0.13, 1, 0.064), x, -2.56, 0.29, -0.1], [scatola(0.3, 0.2, 0.12, 0.07), x, -2.2, 0.33, -0.1])
    ferro.push([scatola(0.3, 0.035, 0.09), x, -3.12, -0.37], [cil(0.018, 0.018, 0.5, 5), x, -2.86, -0.375])
  }
  return { ferro: unisci(ferro), sedili: unisci(sedili) }
}
export function cupola(posti) {
  const L = posti * 0.56 + 0.2
  const vetro = new THREE.CylinderGeometry(0.93, 0.93, L, 24, 1, true, 1.12, 2.3).rotateZ(Math.PI / 2).translate(0, -2.45, 0.14)
  const bordo = [[scatola(L + 0.04, 0.16, 0.06), 0, -2.9, -0.71], [scatola(L + 0.04, 0.34, 0.08), 0, -2.78, 0.38]]
  for (const x of [-L / 2, L / 2]) bordo.push([new THREE.TorusGeometry(0.93, 0.022, 6, 24, 2.3), x, -2.45, 0.14, 0, -Math.PI / 2, 1.12 - Math.PI / 2 + Math.PI / 2])
  return { vetro, bordo: unisci(bordo) }
}
/** Sciatori seduti: busto, braccia appoggiate alla barra, cosce, stinchi, scarponi, sci, viso, casco e mascherina. */
export const occupati = (posti) => Array.from({ length: posti }, (_, i) => i).filter((i) => posti <= 2 || (i * 5 + posti) % 3 !== 0)
export function genteSeduta(F, posti) {
  const L = posti * 0.56
  return gruppoDiGente(F, occupati(posti).map((i) => ({ posa: 'sospeso', giacca: i * 7 + posti, x: -L / 2 + 0.28 + i * 0.56, y: -3.38, z: 0.1, giro: Math.PI + (i % 3 - 1) * 0.08, scala: 0.97 })))
}
/** Quattro persone vere sedute in cabina, due per panca, faccia a faccia. */
export const genteCabina = (F) => gruppoDiGente(F, [[-0.44, -0.62, 0, 1], [0.44, -0.62, 0, 3], [-0.44, 0.62, Math.PI, 4], [0.44, 0.62, Math.PI, 6]].map(([x, z, giro, giacca]) => ({ posa: 'sospeso', giacca, x, y: -3.56, z, giro, scala: 0.93 })))
export function passeggeri(posti) {
  const L = posti * 0.56, giacche = [[], [], []], scuro = [], sci = [], casco = [], viso = [], PI = Math.PI
  const arto = (da, a, r) => { // una capsula da un punto all'altro
    const A = new THREE.Vector3(...da), B = new THREE.Vector3(...a), d = B.clone().sub(A), g = new THREE.CapsuleGeometry(r, d.length(), 3, 8)
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); const m = A.add(B).multiplyScalar(0.5); return [g, m.x, m.y, m.z]
  }
  for (let i = 0; i < posti; i += posti > 4 ? 2 : 1) {
    const x = -L / 2 + 0.28 + i * 0.56, g = giacche[(i * 7 + posti) % 3], inc = (i % 2) * 0.04
    const busto = new THREE.LatheGeometry([[0, -0.3], [0.135, -0.29], [0.15, -0.14], [0.175, 0.06], [0.185, 0.16], [0.13, 0.25], [0.06, 0.29], [0, 0.3]].map(([r, y]) => new THREE.Vector2(r, y)), 14).scale(1.08, 1, 0.72)
    g.push([busto, x, -2.56, 0.12 - inc, 0.1 + inc])
    for (const l of [-1, 1]) {
      const spalla = [x + l * 0.17, -2.4, 0.11], gomito = [x + l * 0.225, -2.62, 0.02], mano = [x + l * 0.13, -2.64, -0.24]
      g.push(arto(spalla, gomito, 0.052), arto(gomito, mano, 0.044)); scuro.push([new THREE.SphereGeometry(0.052, 8, 6), ...mano])
      const anca = [x + l * 0.09, -2.84, 0.1], ginocchio = [x + l * 0.11, -2.83, -0.3], piede = [x + l * 0.11, -3.18, -0.4]
      scuro.push(arto(anca, ginocchio, 0.078), arto(ginocchio, piede, 0.064), arto([x + l * 0.11, -3.17, -0.37], [x + l * 0.11, -3.2, -0.53], 0.062), arto([x + l * 0.11, -3.05, -0.38], [x + l * 0.11, -3.17, -0.4], 0.066))
      sci.push([scatola(0.085, 0.022, 1.45), x + l * 0.11, -3.27, -0.5, -0.05], [scatola(0.082, 0.02, 0.12), x + l * 0.11, -3.28, -1.27, 0.22], [scatola(0.076, 0.018, 0.11), x + l * 0.11, -3.249, -1.375, 0.55], [scatola(0.05, 0.05, 0.3), x + l * 0.11, -3.25, -0.45])
    }
    viso.push([new THREE.SphereGeometry(0.092, 12, 9), x, -2.14, 0.06 - inc])
    casco.push([new THREE.SphereGeometry(0.122, 14, 8, 0, PI * 2, 0, PI * 0.56), x, -2.11, 0.07 - inc, 0.15])
    scuro.push([new THREE.CylinderGeometry(0.119, 0.119, 0.052, 16, 1, true, PI * 0.62, PI * 0.76), x, -2.125, 0.065 - inc], [new THREE.TorusGeometry(0.119, 0.014, 6, 24), x, -2.13, 0.07 - inc, PI / 2])
  }
  return { giacche: giacche.map((g) => (g.length ? unisci(g) : new THREE.BufferGeometry())), scuro: unisci(scuro), sci: unisci(sci).translate(0, -0.1, 0), casco: unisci(casco), viso: unisci(viso) }
}
/** Morsetto sulla fune e braccio curvo fino al tetto (o alla traversa della seggiola). */
function sospensione(punti) {
  const PI = Math.PI, p = [[scatola(0.2, 0.15, 0.62, 0.05), 0, 0.02], [scatola(0.26, 0.09, 0.3, 0.04), 0, 0.13]]
  for (const z of [-0.37, 0.37]) p.push([cil(0.085, 0.085, 0.08, 16), 0, 0.09, z, 0, 0, PI / 2], [cil(0.03, 0.03, 0.2, 8), 0, 0.09, z, 0, 0, PI / 2])
  p.push([cil(0.05, 0.05, 0.34, 10), 0, 0.23, 0, PI / 2])
  p.push([new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punti.map((v) => new THREE.Vector3(...v))), 24, 0.062, 10)])
  return p
}

// La cabina da otto: scocca bombata chiara, vetrata scura avvolgente, montanti, porte scorrevoli, gente seduta dentro.
// Ogni riga del profilo: [quota, mezza larghezza, mezza profondità, squadratura]
const PROFILO = [[-3.8, 0.72, 0.76, 4], [-3.7, 0.92, 0.98, 4], [-3.4, 1.03, 1.1, 4.5], [-3.0, 1.07, 1.15, 5], [-2.4, 1.09, 1.17, 5], [-1.92, 1.04, 1.12, 4.5], [-1.68, 0.95, 1.02, 4], [-1.53, 0.76, 0.82, 3.4], [-1.46, 0.3, 0.34, 2.4]]
function sezione(y, a, f = 1) {
  let i = 0; while (i < PROFILO.length - 2 && y > PROFILO[i + 1][0]) i++
  const A = PROFILO[i], B = PROFILO[i + 1], t = Math.min(1, Math.max(0, (y - A[0]) / (B[0] - A[0]))), [, w, d, n] = A.map((v, k) => v + (B[k] - v) * t)
  return [curvo(Math.cos(a), 2 / n) * w * f, y, curvo(Math.sin(a), 2 / n) * d * f]
}
/** Un lembo della scocca fra due quote e due angoli, con le coordinate per il disegno. */
function lembo(y0, y1, a0, a1, f = 1, ny = 8, na = 48) {
  const pos = [], uv = [], idx = []
  for (let i = 0; i <= ny; i++) for (let j = 0; j <= na; j++) { pos.push(...sezione(y0 + (y1 - y0) * i / ny, a0 + (a1 - a0) * j / na, f)); uv.push(j / na, i / ny) }
  for (let i = 0; i < ny; i++) for (let j = 0; j < na; j++) { const q = i * (na + 1) + j, w = q + na + 1; idx.push(q, w, q + 1, w, w + 1, q + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g
}
export function cabina() {
  const PI = Math.PI, G = 2 * PI
  const ferro = sospensione([[0, 0, 0], [0, -0.22, 0.2], [0, -0.7, 0.34], [0, -1.16, 0.26], [0, -1.38, 0.05], [0, -1.48, 0]])
  ferro.push([scatola(0.62, 0.09, 0.34, 0.04), 0, -1.46], [cil(0.03, 0.03, 1.1, 8), 0, -3.84, 0, 0, 0, PI / 2])
  const guscio = [[lembo(-3.8, -3.06, 0, G)], [lembo(-1.84, -1.46, 0, G)], [new THREE.CircleGeometry(0.34, 24), 0, -1.462, 0, -PI / 2], [new THREE.CircleGeometry(0.74, 32), 0, -3.8, 0, PI / 2]]
  for (const a of [PI / 4, 3 * PI / 4, 5 * PI / 4, 7 * PI / 4]) guscio.push([lembo(-3.08, -1.82, a - 0.055, a + 0.055, 1.012, 8, 3)]) // montanti
  const vetro = [[lembo(-3.06, -1.84, 0, G)]]
  const nero = [[lembo(-3.11, -3.04, 0, G, 1.02, 2)], [lembo(-1.87, -1.8, 0, G, 1.02, 2)], [lembo(-3.56, -3.5, 0, G, 1.012, 2)]]
  for (const a of [0, PI]) { // porte sui fianchi: battuta centrale, stipiti e maniglie
    nero.push([lembo(-3.66, -1.72, a - 0.008, a + 0.008, 1.022, 10, 2)])
    for (const d of [-0.52, 0.52]) nero.push([lembo(-3.66, -1.72, a + d - 0.008, a + d + 0.008, 1.02, 10, 2)])
    const x = Math.cos(a) * 1.11; nero.push([scatola(0.035, 0.34, 0.05), x, -2.62, -0.16], [scatola(0.035, 0.34, 0.05), x, -2.62, 0.16])
  }
  for (const a of [PI / 2, 3 * PI / 2]) nero.push([lembo(-3.04, -1.86, a - 0.006, a + 0.006, 1.015, 8, 2)])
  // dentro: due panche e quattro persone sedute, che si intravedono dai vetri
  for (const z of [-0.62, 0.62]) {
    nero.push([scatola(1.6, 0.12, 0.42, 0.05), 0, -3.12, z], [scatola(1.6, 0.46, 0.08, 0.03), 0, -2.86, z * 1.32])
  }
  return { ferro: unisci(ferro), guscio: unisci(guscio), vetro: unisci(vetro), nero: unisci(nero) }
}
export function targaCabina() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 200; const x = c.getContext('2d')
  x.fillStyle = '#10233f'; x.fillRect(0, 0, 512, 200); x.textBaseline = 'middle'; x.fillStyle = '#d3222a'; x.font = 'italic 800 150px "Barlow Condensed", sans-serif'; x.fillText('R', 30, 104)
  x.fillStyle = '#fff'; x.font = '700 62px "Barlow Condensed", sans-serif'; x.fillText('RATSCHINGS', 140, 70, 350); x.fillText('RACINES', 140, 138, 350)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4
  const PI = Math.PI // curve come la scocca, davanti e dietro
  const dritte = (g, verso) => { const p = g.attributes.position, uv = g.attributes.uv; let m = 0; for (let i = 0; i < p.count; i++) m = Math.max(m, Math.abs(p.getX(i))); for (let i = 0; i < p.count; i++) uv.setX(i, 0.5 + verso * p.getX(i) / (2 * m)); return g }
  return { g: unisci([[dritte(lembo(-3.46, -3.14, PI / 2 + 0.62, PI / 2 - 0.62, 1.008, 2, 24), 1)], [dritte(lembo(-3.46, -3.14, 3 * PI / 2 + 0.62, 3 * PI / 2 - 0.62, 1.008, 2, 24), -1)]]), m: new THREE.MeshStandardMaterial({ map: t, roughness: 0.4, side: THREE.DoubleSide }) }
}

function insegna(testo, sotto, chiara = false) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 200; const x = c.getContext('2d')
  if (!chiara) { x.fillStyle = '#0b2a52'; x.fillRect(0, 0, 1024, 200) } x.fillStyle = chiara ? '#14336b' : '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'
  x.font = 'italic 800 118px "Barlow Condensed", sans-serif'; x.fillText(testo.toUpperCase(), 512, 76, 980); x.font = '600 52px "Barlow Condensed", sans-serif'; x.fillStyle = chiara ? '#3a5f9e' : '#9fd8ff'; x.fillText(sotto, 512, 160, 980)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t
}

/** Pelle tesa fra sezioni lungo z. punto(sezione, u) con u in 0..1 attorno. */
function pelle(sezioni, n, punto) {
  const pos = [], idx = []
  for (const S of sezioni) for (let j = 0; j <= n; j++) pos.push(...punto(S, j / n))
  for (let i = 0; i < sezioni.length - 1; i++) for (let j = 0; j < n; j++) { const q = i * (n + 1) + j, w = q + n + 1; idx.push(q, w, q + 1, w, w + 1, q + 1) }
  for (const i of [0, sezioni.length - 1]) { // tappi
    const da = i * (n + 1), b = pos.length / 3; let x = 0, y = 0
    for (let j = 0; j <= n; j++) { const q = (da + j) * 3; pos.push(pos[q], pos[q + 1], pos[q + 2]); x += pos[q]; y += pos[q + 1] }
    const k = pos.length / 3; pos.push(x / (n + 1), y / (n + 1), sezioni[i][0])
    for (let j = 0; j < n; j++) i ? idx.push(k, b + j, b + j + 1) : idx.push(k, b + j + 1, b + j)
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals()
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); return g
}
const curvo = (v, e) => Math.sign(v) * Math.abs(v) ** e

/* Le stazioni: la meccanica è comune, l'involucro è quello di ciascun impianto, ripreso dalle foto di quello vero.
 * Le funi corrono lungo z, la puleggia sta a z = −3.4 e quota 3.72. */
function cantiere() {
  const G = new THREE.Group(), PI = Math.PI
  const C = {
    G,
    add(pezzi, m, ombra = true) { if (!pezzi.length) return null; const o = new THREE.Mesh(unisci(pezzi), m); o.castShadow = ombra; o.receiveShadow = true; G.add(o); return o },
    bianco: new THREE.MeshPhysicalMaterial({ color: 0xe6eaef, metalness: 0.25, roughness: 0.3, clearcoat: 0.8, side: THREE.DoubleSide }),
    vetro: new THREE.MeshPhysicalMaterial({ color: 0x0a1119, metalness: 0.85, roughness: 0.07, clearcoat: 1, envMapIntensity: 1.8, side: THREE.DoubleSide }),
    blu: std(0x14448f, { roughness: 0.3, metalness: 0.4 }), turchese: std(0x1f9fb8, { roughness: 0.3, metalness: 0.35, side: THREE.DoubleSide }), scuro: std(0x1b2229, { metalness: 0.55, roughness: 0.45 }),
    grigio: std(0x9aa3ab, { metalness: 0.6, roughness: 0.45 }), fughe: std(0x6b747d, { roughness: 0.6 }), cemento: std(0x8f8f8a, { roughness: 0.95 }), neve: std(0xf4f7fb, { roughness: 0.92 }),
    legno: std(0x8a5f38, { roughness: 0.85 }), rosso: std(0xd9201c, { roughness: 0.45 }), giallo: std(0xe0b21c, { roughness: 0.4, metalness: 0.4 }),
    tubo(punti, r) { return [new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punti.map((p) => new THREE.Vector3(...p))), punti.length * 3, r, 8)] },
    colonna(z, alto = 4.2) { C.add([[cil(0.5, 0.62, alto, 24), 0, alto / 2, z], [cil(0.95, 0.95, 0.3, 24), 0, alto - 0.1, z]], C.grigio); C.add([[scatola(2.2, 0.8, 2.2, 0.12), 0, 0.15, z]], C.cemento) },
    scala(x, z, alto = 4.2) { const p = []; for (let y = 0.7; y < alto; y += 0.3) p.push([scatola(0.5, 0.035, 0.035), x, y, z]); for (const d of [-0.26, 0.26]) p.push([scatola(0.035, alto - 0.5, 0.035), x + d, alto / 2 + 0.25, z]); C.add(p, C.scuro, false) },
    meccanica(ruota = C.scuro) {
      const giro = [[new THREE.TorusGeometry(2.5, 0.17, 10, 56), 0, 3.72, -3.4, PI / 2], [cil(0.36, 0.36, 0.8, 16), 0, 3.85, -3.4]]
      for (let i = 0; i < 8; i++) giro.push([scatola(5, 0.08, 0.14), 0, 3.72, -3.4, 0, i * PI / 8])
      C.add(giro, ruota)
      const rulli = []; for (const x of [-DIST, DIST]) { rulli.push([scatola(0.14, 0.14, 13, 0.04), x + 0.28, 4.0, 0.8]); for (let z = -5.5; z < 7.2; z += 0.5) rulli.push([new THREE.TorusGeometry(0.135, 0.035, 5, 10), x, 3.84, z, 0, PI / 2]) }
      C.add(rulli, C.scuro)
      const telaio = [], rosso = [], gomma = []
      for (const x of [-DIST, DIST]) {
        for (const dx of [-0.3, 0.3]) telaio.push([scatola(0.09, 0.16, 7.4), x + dx, 4.42, -9, 0.02])
        for (let z = -5.6; z > -12.6; z -= 0.42) { gomma.push([new THREE.TorusGeometry(0.15, 0.04, 8, 16), x, 4.12 + (z + 5.5) * -0.012, z, 0, PI / 2]); telaio.push([cil(0.03, 0.03, 0.62, 8), x, 4.2 + (z + 5.5) * -0.012, z, 0, 0, PI / 2]) }
        for (let z = -5.8; z > -12.4; z -= 1.1) telaio.push([cil(0.028, 0.028, 0.95, 6), x + 0.34, 4.95, z]); telaio.push([cil(0.028, 0.028, 6.7, 6), x + 0.34, 5.42, -9.1, PI / 2])
        const xp = x < 0 ? -3.7 : 3.7
        telaio.push([cil(0.14, 0.19, 4.7, 20), xp, 2.35, -11]); rosso.push([cil(0.36, 0.4, 2, 24), xp, 1.15, -11])
      }
      telaio.push([scatola(7.8, 0.28, 0.3), 0, 4.75, -11])
      C.add(telaio, C.grigio); C.add(gomma, C.scuro, false); C.add(rosso, std(0xc9311f, { roughness: 0.85 }))
    },
    imbarco() { // cancelletti cromati, transenne, tappeto a righe, cartello di divieto
      const cromo = []; for (const x of [-3.1, -1.9, -0.6, 0.6, 1.9, 3.1]) cromo.push([cil(0.05, 0.05, 1.15, 10), x, 0.58, 7.6], [new THREE.TorusGeometry(0.2, 0.035, 8, 20, PI), x + 0.2, 1.12, 7.6])
      C.add(cromo, std(0xd7dde3, { metalness: 0.95, roughness: 0.18 }))
      const t = []; for (const x of [-3.7, -1.3, 1.3, 3.7]) { t.push([scatola(0.06, 0.06, 5.6, 0.02), x, 0.95, 10.6]); for (let z = 8; z < 13.5; z += 1.37) t.push([cil(0.03, 0.03, 1.02, 8), x, 0.5, z]) }
      C.add(t, C.rosso)
      C.add([[scatola(5.4, 0.07, 7, 0.02), 0, 0.07, 3.2]], std(0x2b3036, { roughness: 0.8 }))
      const righe = []; for (const x of [-2.1, -1.3, -0.5, 0.3, 1.1, 1.9]) for (let z = 0; z < 6.4; z += 0.42) righe.push([scatola(0.09, 0.015, 0.22, 0.005), x, 0.115, z])
      C.add(righe, std(0xc4262e, { roughness: 0.6 }), false)
      C.add([[cil(0.05, 0.05, 2.6, 8), -4.4, 1.3, 9.4]], C.scuro); C.add([[cil(0.42, 0.42, 0.06, 28), -4.4, 2.75, 9.4, PI / 2]], C.rosso); C.add([[cil(0.3, 0.3, 0.07, 28), -4.4, 2.75, 9.4, PI / 2]], std(0xffffff))
    },
    cabina(x, z, fascia = C.blu) { // quella del manovratore
      C.add([[scatola(2.3, 1.05, 3.4, 0.05), x, 0.52, z], [scatola(2.5, 0.16, 3.65, 0.06), x, 2.72, z]], C.bianco)
      C.add([[scatola(2.2, 1.55, 3.3, 0.03), x, 1.85, z]], C.vetro)
      const t = []; for (const dx of [-1.12, 1.12]) for (const dz of [-1.68, -0.55, 0.6, 1.68]) t.push([scatola(0.08, 1.6, 0.08), x + dx, 1.85, z + dz]); C.add(t, C.bianco, false)
      C.add([[scatola(2.52, 0.18, 3.67), x, 2.55, z]], fascia, false)
      C.add([[scatola(2.55, 0.2, 3.7, 0.1), x, 2.9, z]], C.neve)
    },
    steccato(x, z0 = -5, z1 = 8, alto = 2.1) {
      const p = []; for (let z = z0; z <= z1 + 0.01; z += 1.55) p.push([cil(0.085, 0.1, 1.3 + 0.05 * Math.sin(z * 7), 12), x, 0.63, z]); for (const y of [0.55, 1.05]) p.push([cil(0.055, 0.055, z1 - z0 + 0.4, 10), x + 0.09, y, (z0 + z1) / 2, Math.PI / 2 + 0.004 * Math.sin(y * 9)]); C.add(p, C.legno)
    },
    scritta(testo, sotto, w, x, y, z, ry, chiara = true) {
      const o = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 200 / 1024), new THREE.MeshStandardMaterial({ map: insegna(testo, sotto, chiara), roughness: 0.35, transparent: true }))
      o.position.set(x, y, z); o.rotation.y = ry; G.add(o)
    },
  }
  return C
}

/** Fra una sezione e l'altra se ne aggiungono di intermedie su una curva: la scocca non fa più gradini. */
function fitte(S, n = 7) {
  const r = []
  for (let i = 0; i + 1 < S.length; i++) for (let k = 0; k < n; k++) {
    const t = k / n, a = S[Math.max(0, i - 1)], b = S[i], c = S[i + 1], d = S[Math.min(S.length - 1, i + 2)]
    r.push(b.map((v, j) => 0.5 * (2 * v + (c[j] - a[j]) * t + (2 * a[j] - 5 * v + 4 * c[j] - d[j]) * t * t + (3 * v - a[j] - 3 * c[j] + d[j]) * t * t * t)))
  }
  r.push(S.at(-1)); return r
}

/** Involucro tirato su sezioni: [z, mezza larghezza, fondo, cintura, cima]. tondo = quanto è bombata la volta. */
function involucro(C, S, { fondo = C.bianco, cima = C.vetro, tondo = [0.6, 0.85], sotto = [0.45, 0.7], filo = C.blu, centine = true } = {}) {
  const PI = Math.PI
  const scafo = (s, u) => { const a = PI + u * PI; return [curvo(Math.cos(a), sotto[0]) * s[1], s[3] + curvo(Math.sin(a), sotto[1]) * (s[3] - s[2]), s[0]] }
  const volta = (s, u, f = 1) => { const a = u * PI; return [curvo(Math.cos(a), tondo[0]) * s[1] * 0.97 * f, s[3] + curvo(Math.sin(a), tondo[1]) * (s[4] - s[3]) * f, s[0]] }
  const F = fitte(S)
  C.add([[pelle(F, 64, scafo)]], fondo); C.add([[pelle(F, 64, (s, u) => volta(s, u))]], cima)
  if (filo) C.add([-1, 1].map((l) => C.tubo(F.map((s) => [l * s[1] * 1.005, s[3] + 0.02, s[0]]), 0.12)), filo)
  if (centine) C.add(S.slice(1, -1).map((s) => C.tubo(Array.from({ length: 33 }, (_, i) => volta(s, i / 32, 1.008)), 0.03)), C.grigio, false)
  C.add(S.slice(1, -1).map((s) => C.tubo(Array.from({ length: 33 }, (_, i) => { const p = scafo(s, i / 32); return [p[0] * 1.004, p[1], p[2]] }), 0.016)), C.fughe, false) // giunti dei pannelli
  const meta = S.slice(2, -2)
  if (meta.length > 1) {
    C.add([-1, 1].map((l) => C.tubo(meta.map((s) => { const p = scafo(s, l < 0 ? 0.13 : 0.87); return [p[0] * 1.02, p[1], p[2]] }), 0.035)), new THREE.MeshStandardMaterial({ color: 0xfff3d6, emissive: 0xffdf9e, emissiveIntensity: 1.6 }), false)
    const griglie = [], z = meta[0][0] * 0.55
    for (const l of [-1, 1]) for (let i = 0; i < 9; i++) { const p = scafo([z, meta[1][1], meta[1][2], meta[1][3]], l < 0 ? 0.06 : 0.94); griglie.push([new THREE.BoxGeometry(0.05, 0.42, 0.07), p[0] * 1.012, p[1], z + i * 0.17]) }
    C.add(griglie, C.scuro, false)
  }
  return { scafo, volta }
}

const STAZIONI = {
  // Enzian: scafo lungo, filo blu, grande volta vetrata con le centine
  Enzian(C) {
    const S = [[-9.6, 1.5, 4.85, 5.55, 5.95], [-9.1, 2.6, 4.45, 5.65, 6.75], [-7.6, 3.55, 4.15, 5.75, 7.6], [-4.5, 4.05, 4.05, 5.8, 8.25], [0, 4.15, 4.05, 5.8, 8.45], [4.5, 4.0, 4.05, 5.78, 8.2], [7.3, 3.5, 4.2, 5.72, 7.45], [8.7, 2.7, 4.5, 5.64, 6.6], [9.2, 1.7, 4.9, 5.55, 5.9]]
    const { volta } = involucro(C, S)
    C.add(fitte(S).filter((s) => Math.abs(s[0]) < 8.8).filter((_, i) => i % 2 === 0).map((s) => C.tubo(Array.from({ length: 33 }, (_, i) => volta(s, i / 32, 1.012)), 0.035)), C.grigio, false)
    C.meccanica(); C.imbarco(); C.cabina(6.2, -3); C.steccato(-5.4)
    C.add([[scatola(1.5, 4.2, 2.3, 0.55), 0, 2.2, 3.4], [scatola(3.4, 0.45, 1.6, 0.15), 0, 3.95, 3.4], [scatola(1.1, 4.0, 1.0, 0.35), 0, 2.1, -6.4]], C.grigio)
    C.add([[scatola(2.6, 0.8, 3.4, 0.12), 0, 0.15, 3.4], [scatola(2, 0.8, 2, 0.12), 0, 0.15, -6.4]], C.cemento); C.scala(0.86, 4.3)
    for (const [x, ry] of [[4.2, Math.PI / 2], [-4.2, -Math.PI / 2]]) C.scritta('Enzian', 'Seggiovia 8 posti', 5.2, x, 5.05, 0, ry)
  },
  // Saxner: corta e alta, scafo bianco a barca, volta nera tonda con due strisce bianche, finestre turchesi
  Saxner(C) {
    const S = [[-7.4, 0.5, 5.15, 5.6, 5.9], [-6.6, 2.2, 4.6, 5.7, 7.2], [-4.8, 3.5, 4.15, 5.85, 8.5], [-2, 3.95, 3.95, 5.9, 9.0], [1.5, 3.95, 3.95, 5.9, 9.0], [4.2, 3.5, 4.15, 5.85, 8.4], [5.9, 2.4, 4.5, 5.75, 7.2], [6.5, 0.9, 5.0, 5.65, 6.1]]
    const { volta } = involucro(C, S, { tondo: [0.75, 0.78], sotto: [0.5, 0.85], filo: C.turchese, centine: false })
    for (const u of [0.39, 0.61]) C.add([[pelle(S.slice(1, -1), 5, (s, v) => volta(s, u + (v - 0.5) * 0.055, 1.012))]], C.bianco, false)
    C.meccanica(); C.imbarco(); C.cabina(6.0, -2); C.steccato(-5.4, -7, 7)
    C.colonna(1.6); C.scala(0, 2.35)
    for (const [x, ry] of [[3.96, Math.PI / 2], [-3.96, -Math.PI / 2]]) C.scritta('Saxner', 'Seggiovia 6 posti', 4.6, x, 5.0, -0.2, ry)
  },
  // Wasserfalleralm: tetto lungo e piatto con la fascia turchese e le testate oblique
  Wasserfalleralm(C) {
    const S = [[-10.2, 2.0, 4.9, 5.3, 5.5], [-8.8, 3.6, 4.35, 5.55, 6.25], [-6, 3.9, 4.3, 5.6, 6.45], [0, 3.9, 4.3, 5.6, 6.45], [6, 3.9, 4.3, 5.6, 6.45], [8.6, 3.6, 4.35, 5.55, 6.25], [10, 2.0, 4.9, 5.3, 5.5]]
    const { volta } = involucro(C, S, { cima: C.bianco, tondo: [0.22, 0.35], sotto: [0.25, 0.4], filo: null, centine: false })
    for (const l of [-1, 1]) C.add([[pelle(S, 4, (s, v) => [l * s[1] * 1.012, s[2] + (s[3] - s[2]) * (0.55 + v * 0.55), s[0]])]], C.turchese)
    C.add([[pelle(S.slice(1, -1), 8, (s, v) => volta(s, 0.3 + v * 0.4, 1.02))]], C.vetro, false) // lucernario
    C.meccanica(C.giallo); C.imbarco(); C.cabina(6.0, -3, C.turchese)
    C.colonna(3.2, 4.4); C.colonna(-6.6, 4.4); C.scala(0, 3.95, 4.4)
    const grate = []; for (let z = -9; z <= 8; z += 0.32) grate.push([scatola(0.04, 1.5, 0.04), -5.4, 0.75, z]); for (const y of [0.2, 1.5]) grate.push([scatola(0.06, 0.06, 17.2), -5.4, y, -0.5]); C.add(grate, C.grigio, false)
    C.add([[scatola(0.1, 1.5, 4.6), -5.5, 1.05, 4]], C.blu); C.scritta('Wasserfalleralm', 'Mountain hut', 4.3, -5.57, 1.05, 4, -Math.PI / 2, false)
    for (const [x, ry] of [[3.97, Math.PI / 2], [-3.97, -Math.PI / 2]]) C.scritta('Wasserfalleralm', 'Seggiovia 4 posti', 4.2, x, 4.82, 0, ry)
  },
  // Malga Calice a valle (Jaufen Lift): casa rivestita in larice, tetto piano, ruota gialla a vista nel vano
  'Malga Calice'(C) {
    const larice = [0x8a5a32, 0x7a4c2a, 0x9a6a3e].map((c) => std(c, { roughness: 0.82 })), doghe = [[], [], []]
    let k = 0
    const parete = (x0, z0, x1, z1, y0, y1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 0.2), ang = Math.atan2(x1 - x0, z1 - z0); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; doghe[(k++ * 7) % 3].push([scatola(0.11, y1 - y0, L / n - 0.02), x0 + (x1 - x0) * t, (y0 + y1) / 2, z0 + (z1 - z0) * t, 0, ang]) } }
    for (const x of [-5.6, 5.6]) parete(x, -9.5, x, 2.5, 0, 6.2)
    parete(-5.6, -9.5, 5.6, -9.5, 0, 6.2); parete(-5.6, 2.5, 5.6, 2.5, 4.6, 6.2); parete(-5.6, 2.5, -4.2, 2.5, 0, 4.6); parete(4.2, 2.5, 5.6, 2.5, 0, 4.6)
    doghe.forEach((d, i) => C.add(d, larice[i]))
    C.add([[scatola(12.0, 0.45, 12.8, 0.1), 0, 6.42, -3.5]], C.scuro); C.add([[scatola(11.7, 0.3, 12.5, 0.14), 0, 6.78, -3.5]], C.neve)
    C.add([[scatola(0.35, 4.6, 0.35), -4.2, 2.3, 2.5], [scatola(0.35, 4.6, 0.35), 4.2, 2.3, 2.5], [scatola(8.8, 0.35, 0.4), 0, 4.55, 2.5]], C.cemento)
    C.meccanica(C.giallo); C.imbarco(); C.cabina(7.4, 4.5)
    C.scritta('Jaufen Lift', '1830 m', 7, 0, 5.4, 2.62, 0, false)
  },
  // Cabinovia Racines-Giovo a valle: scafo lunghissimo, volta scura, filo blu, reti rosse e staccionata di legno
  'Racines-Giovo'(C) {
    const S = [[-14, 1.6, 5.0, 5.6, 6.0], [-13, 3.4, 4.4, 5.75, 7.2], [-10, 4.3, 4.1, 5.9, 8.2], [-4, 4.6, 4.0, 5.95, 8.7], [4, 4.6, 4.0, 5.95, 8.7], [10, 4.3, 4.1, 5.9, 8.2], [12.6, 3.4, 4.4, 5.75, 7.2], [13.4, 1.6, 5.0, 5.6, 6.0]]
    involucro(C, S, { tondo: [0.55, 0.8] })
    C.meccanica(); C.cabina(6.6, -4)
    C.colonna(5); C.colonna(-9); C.scala(0, 5.75)
    const pali = [], reti = []
    for (const x of [-5.6, 5.2]) for (let z = -9; z <= 16; z += 2.1) { pali.push([cil(0.045, 0.045, 2.3, 8), x, 1.15, z]); if (z < 15) for (const y of [0.5, 0.9, 1.3, 1.7]) reti.push([scatola(0.02, 0.02, 2.1), x, y, z + 1.05]) }
    C.add(pali, C.rosso); C.add(reti, C.rosso, false)
    const stacc = []; for (const x of [-6.3, 5.9]) { for (let z = -9; z <= 16; z += 2.5) stacc.push([cil(0.085, 0.1, 1.2, 12), x, 0.55, z]); for (const y of [0.55, 0.95]) stacc.push([cil(0.055, 0.055, 25.2, 10), x, y, 3.5, Math.PI / 2]) }
    C.add(stacc, C.legno)
    for (const [x, ry] of [[4.66, Math.PI / 2], [-4.66, -Math.PI / 2]]) C.scritta('Ratschings-Jaufen', 'Cabinovia 8 posti', 6, x, 5.0, 0, ry)
  },
  // Blosegg: vecchia biposto. Non ne ho foto: puleggia a vista su un portale d'acciaio, contrappeso e casotto di legno
  Blosegg(C) {
    C.meccanica(C.giallo)
    const t = []; for (const x of [-3.3, 3.3]) for (const z of [-5.6, -1.2]) t.push([scatola(0.3, 4.6, 0.3), x, 2.3, z])
    for (const z of [-5.6, -1.2]) t.push([scatola(6.9, 0.36, 0.3), 0, 4.5, z]); for (const x of [-3.3, 3.3]) t.push([scatola(0.3, 0.36, 4.7), x, 4.5, -3.4])
    t.push([scatola(0.35, 0.4, 4.7), 0, 4.42, -3.4])
    C.add(t, C.grigio); C.add([[scatola(2.2, 1.8, 1.6, 0.1), 0, 1.2, -7.2], [scatola(7.6, 0.4, 5.4, 0.1), 0, 0, -3.4]], C.cemento)
    C.add([[cil(0.04, 0.04, 2.6, 6), 0, 3, -6.6, 0.45]], C.scuro, false)
    const doghe = []; for (let x = -1.4; x <= 1.4; x += 0.2) doghe.push([scatola(0.18, 2.4, 0.08), 5.8 + x, 1.2, -2.3], [scatola(0.18, 2.4, 0.08), 5.8 + x, 1.2, -4.7]); for (let z = -4.6; z <= -2.3; z += 0.2) doghe.push([scatola(0.08, 2.4, 0.18), 4.35, 1.2, z], [scatola(0.08, 2.4, 0.18), 7.25, 1.2, z])
    C.add(doghe, C.legno); C.add([[scatola(3.6, 0.14, 3.2), 5.8, 2.62, -3.5, 0, 0, 0.14]], C.scuro); C.add([[scatola(3.4, 0.22, 3.0, 0.1), 5.8, 2.82, -3.5, 0, 0, 0.14]], C.neve)
    C.add([[scatola(0.8, 0.8, 0.06), 5.8, 1.55, -2.24]], C.vetro, false)
    C.scritta('Blosegg', 'Seggiovia biposto', 4.4, 0, 5.0, -0.95, 0)
    const tr = []; for (const x of [-3.7, 3.7]) { tr.push([scatola(0.06, 0.06, 5.6), x, 0.95, 5]); for (let z = 2.4; z < 8; z += 1.37) tr.push([cil(0.03, 0.03, 1.02, 8), x, 0.5, z]) } C.add(tr, C.rosso)
  },
}

/** Il piazzale di neve battuta sotto una costruzione: piano dentro l'impronta, poi scende a raccordarsi col pendio,
 *  così niente resta sospeso. `quota` è il terreno vero, `oggetto` la costruzione già posata. */
export function scarpata(quota, oggetto, w, z0, z1, neve) {
  const m = 10, g = new THREE.PlaneGeometry(2 * (w + m), z1 - z0 + 2 * m, 36, 48).rotateX(-Math.PI / 2).translate(0, 0, (z0 + z1) / 2), p = g.attributes.position
  const c = Math.cos(oggetto.rotation.y), s = Math.sin(oggetto.rotation.y), o = oggetto.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), h = quota(o.x + x * c + z * s, o.z - x * s + z * c) - o.y
    const d = Math.hypot(Math.max(0, Math.abs(x) - w), Math.max(0, z0 - z, z - z1)), t = Math.min(1, d / m), k = t * t * (3 - 2 * t)
    const mosso = 0.14 * Math.sin(x * 0.9 + z * 0.4) * Math.sin(z * 0.7 - x * 0.3) * Math.min(1, d / 2)
    p.setY(i, h < 0 ? -0.05 * (1 - k) + (h - 0.5) * k + mosso : -0.05 - 0.6 * k)
  }
  g.computeVertexNormals(); const q = new THREE.Mesh(g, neve); q.receiveShadow = true; return q
}
const PIAZZALI = { 'Racines-Giovo': [7, -13, 17], Wasserfalleralm: [6.6, -11, 14] }
const NEVE = std(0xeef3fa, { roughness: 0.93 })

export function stazione(imp) {
  const C = cantiere(); (STAZIONI[imp.nome] ?? STAZIONI.Enzian)(C)
  occludi(C.G)
  vita(C.G, imp)
  return C.G
}

/* Gli edifici accanto alle stazioni, con lato e misure presi dalle foto dal satellite e da Street View.
 * Le coordinate sono quelle della stazione: z negativa verso la linea. */
export const ANNESSI = {
  Enzian: { valle: { tipo: 'deposito', x: 17, z: 0, w: 20, d: 30, h: 5.2 } },
  'Racines-Giovo': { monte: { tipo: 'deposito', x: -18, z: 0, w: 22, d: 28, h: 5.6 }, valle: { tipo: 'partenza', x: 0, z: 26, w: 46, d: 14, h: 9 } },
  Saxner: { valle: { tipo: 'deposito', x: -12.5, z: 2, w: 9, d: 38, h: 3.6 } },
}
export function annesso(D) {
  const C = cantiere(), { w, d, h, x, z } = D, pannelli = [[], []], scuri = [], telai = [], vetri = []
  const lati = [[-w / 2, -d / 2, w / 2, -d / 2], [w / 2, -d / 2, w / 2, d / 2], [w / 2, d / 2, -w / 2, d / 2], [-w / 2, d / 2, -w / 2, -d / 2]]
  const parete = (x0, z0, x1, z1, y0, y1, passo, dove, spesso = 0.16) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / passo)), ang = Math.atan2(x1 - x0, z1 - z0); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; dove(i).push([scatola(spesso, y1 - y0, L / n - 0.025), x + x0 + (x1 - x0) * t, (y0 + y1) / 2, z + z0 + (z1 - z0) * t, 0, ang]) } }
  if (D.tipo === 'deposito') { // capannone a pannelli, tetto piano con il bordo, portoni e finestre a nastro
    for (const [x0, z0, x1, z1] of lati) { parete(x0, z0, x1, z1, 0.5, h, 1.25, (i) => pannelli[(i * 3) % 5 < 2 ? 0 : 1]); parete(x0, z0, x1, z1, h * 0.66, h * 0.82, 1.6, () => vetri, 0.3) } // le finestre sporgono: niente sfarfallio
    for (let k = -1; k <= 1; k++) scuri.push([scatola(0.22, 3.2, 3.4), x - Math.sign(x) * (w / 2 + 0.02), 1.6, z + k * d / 4])
    C.add(pannelli[0], std(0x7d8286, { roughness: 0.7, metalness: 0.35 })); C.add(pannelli[1], std(0x8b9094, { roughness: 0.7, metalness: 0.35 }))
    const sfiati = [], lucernari = [], n = Math.max(2, Math.round(d / 9)) // sul tetto: lucernari e torrini d'aerazione
    for (let i = 0; i < n; i++) { const zz = z - d / 2 + (i + 0.5) * d / n; lucernari.push([scatola(w * 0.55, 0.3, 1.1, 0.12), x, h + 0.66, zz]); sfiati.push([cil(0.28, 0.28, 0.75, 16), x + w * 0.36 * (i % 2 ? 1 : -1), h + 0.95, zz + 1.6], [cil(0.42, 0.42, 0.1, 16), x + w * 0.36 * (i % 2 ? 1 : -1), h + 1.36, zz + 1.6]) }
    C.add(lucernari, C.vetro, false); C.add(sfiati, C.grigio)
  } else { // l'edificio di partenza: larice a listelli, grande vetrata, scalinata e la scritta della scuola sci
    const larice = [[], [], []]
    for (const [x0, z0, x1, z1] of lati) parete(x0, z0, x1, z1, 0.3, h, 0.24, (i) => larice[(i * 7) % 3])
    ;[0xa9713f, 0x8f5f35, 0xba8550].forEach((c, i) => C.add(larice[i], std(c, { roughness: 0.82 })))
    const cielo = std(0x7fa3c4, { metalness: 0.75, roughness: 0.08, emissive: 0x2a4866, emissiveIntensity: 0.5 }), fascia = [], vetrata = []
    for (const l of [-1, 1]) {
      const zf = z + l * (d / 2 + 0.14), xa = x - w * 0.42, lu = w * 0.56
      vetrata.push([scatola(lu, h - 2.4, 0.12), xa + lu / 2, (h - 2.4) / 2 + 0.7, zf]); fascia.push([scatola(lu + 0.2, 1.5, 0.3), xa + lu / 2, 4.3, zf])
      for (let k = 0; k <= lu / 1.5; k++) telai.push([scatola(0.09, h - 2.2, 0.18), xa + k * 1.5, (h - 2.4) / 2 + 0.7, zf]); for (const y of [0.7, 3.5, h - 1.7]) telai.push([scatola(lu + 0.1, 0.12, 0.2), xa + lu / 2, y, zf])
      C.scritta('Ski School · Ratschings Racines', l > 0 ? 'Cabinovia Racines-Giovo' : 'Scuola sci e snowboard', 7.4, xa + lu / 2, 4.3, zf + l * 0.17, l > 0 ? 0 : Math.PI)
    }
    C.add(vetrata, cielo, false); C.add(fascia, C.bianco, false)
    const gradini = []; for (let k = 0; k < 20; k++) gradini.push([scatola(8, 0.22, 0.36), x + w * 0.3, 0.11 + k * 0.22, z + d / 2 + 7.2 - k * 0.36])
    C.add(gradini, C.cemento); C.add([[cil(0.04, 0.04, 8.4, 8), x + w * 0.3 - 4, 3.2, z + d / 2 + 3.8, 2.02], [cil(0.04, 0.04, 8.4, 8), x + w * 0.3 + 4, 3.2, z + d / 2 + 3.8, 2.02]], C.grigio)
  }
  C.add([[scatola(w + 0.1, 0.6, d + 0.1), x, 0.2, z]], C.cemento)
  C.add(vetri, C.vetro, false); C.add(scuri, C.scuro); C.add(telai, C.grigio, false)
  C.add([[scatola(w + 0.7, 0.4, d + 0.7, 0.1), x, h + 0.2, z]], C.scuro); C.add([[scatola(w + 0.2, 0.26, d + 0.2, 0.12), x, h + 0.5, z]], C.neve)
  occludi(C.G)
  return C.G
}

/** La coda ai cancelletti, con gli sci ai piedi, e l'addetto accanto alla sua cabina. */
function vita(G, imp) {
  const n = imp.nome.length, posti = [[-2.5, 8.5], [-2.45, 10.2], [0.05, 8.7], [2.55, 8.4], [2.5, 10.4], [0.0, 11.3]].filter((_, i) => (i + n) % 5 !== 0)
  const sci = []
  for (const [x, z] of posti) for (const d of [-0.11, 0.11]) sci.push([new THREE.BoxGeometry(0.085, 0.022, 1.6), x + d, 0.16, z - 0.1], [new THREE.BoxGeometry(0.08, 0.02, 0.14), x + d, 0.185, z - 0.95, 0.35])
  const o = new THREE.Mesh(unisci(sci), std([0xd9201c, 0x1657b8, 0x10161e][n % 3], { roughness: 0.3, metalness: 0.3 })); o.castShadow = true; G.add(o)
  folla().then((F) => {
    const gente = posti.map(([x, z], i) => ({ posa: 'riposo', giacca: i * 3 + n, x, y: 0.17, z, giro: Math.PI + ((i * 7 + n) % 5 - 2) * 0.07, scala: 0.96 + ((i + n) % 3) * 0.03 }))
    gente.push({ posa: 'parla', giacca: 5, x: 4.4, y: 0.12, z: -0.4, giro: -1.2 })
    const q = new THREE.Mesh(gruppoDiGente(F, gente), materialeGente); q.castShadow = q.receiveShadow = true; G.add(q)
  }).catch((e) => console.warn('[folla]', e))
}

export class Impianti {
  constructor(scena, centro) {
    this.centro = centro; this.gruppo = new THREE.Group(); scena.add(this.gruppo); this.lista = []; this.G = geometrie()
    this.m = {
      acciaio: std(0x9aa4ae, { metalness: 0.65, roughness: 0.42 }), nero: std(0x171b20), passerella: std(0x70797f, { metalness: 0.6 }),
      materasso: std(0xc9311f, { roughness: 0.85 }), arancio: std(0xe8641a, { roughness: 0.8 }),
      vetroBlu: std(0x1d55c8, { roughness: 0.06, metalness: 0.5, transparent: true, opacity: 0.68, side: THREE.DoubleSide }), fune: std(0xffffff, { map: trefoli(), metalness: 0.6, roughness: 0.38 }), sedile: std(0x14181d, { roughness: 0.6 }),
      vetro: std(0x25343f, { roughness: 0.06, metalness: 0.7, transparent: true, opacity: 0.5, side: THREE.DoubleSide }),
      cabina: std(0x16262f, { roughness: 0.05, metalness: 0.75, transparent: true, opacity: 0.72, side: THREE.DoubleSide }), cassa: std(0xdde2e8, { roughness: 0.24, metalness: 0.4, side: THREE.DoubleSide }), azzurro: std(0x2f6cae, { roughness: 0.55 }), sci: std(0x1b56a8, { metalness: 0.35, roughness: 0.25 }), casco: std(0xeef1f4, { roughness: 0.3 }),
      giacche: [std(0x8e1b22, { roughness: 0.75 }), std(0x1d3a5f, { roughness: 0.75 }), std(0xb4761a, { roughness: 0.75 })], viso: std(0xc48d6e, { roughness: 0.8 }),
    }
    this.cache = new Map()
  }

  forme(chiave, fa) { if (!this.cache.has(chiave)) this.cache.set(chiave, fa()); return this.cache.get(chiave) }

  l(imp, s) { // distanza laterale dall'asse pista al metro s
    const p = imp.p; let i = 0; while (i < p.length - 2 && s > p[i + 1][0]) i++
    const a = p[i], b = p[i + 1]; return a[1] + (b[1] - a[1]) * Math.min(1, Math.max(0, (s - a[0]) / (b[0] - a[0] || 1)))
  }
  x(imp, s) { return this.centro(s) + this.l(imp, s) }
  y(imp, s) { // quota della fune: lineare fra i piloni, con un po' di pancia
    const P = imp.piloni; let i = 0; while (i < P.length - 2 && s > P[i + 1][0]) i++
    const a = P[i], b = P[i + 1], t = Math.min(1, Math.max(0, (s - a[0]) / (b[0] - a[0])))
    return a[1] + (b[1] - a[1]) * t - Math.min(2.6, (b[0] - a[0]) * 0.022) * 4 * t * (1 - t)
  }

  /** C'è un impianto a meno di `raggio` metri da (l, s)? Serve a lasciare il corridoio nel bosco. */
  occupato(l, s, raggio = 7) { return this.lista.some((i) => s > i.da - 12 && s < i.a + 12 && Math.abs(this.l(i, s) - l) < raggio) }

  prepara(definizioni, altezza) {
    for (const o of [...this.gruppo.children]) { this.gruppo.remove(o); o.traverse((q) => { if (q.userData.mio && q.geometry) q.geometry.dispose() }) }
    this.lista = []
    const PI = Math.PI, G = this.G, M = this.m
    for (const def of definizioni) {
      const p = [...def.p].sort((a, b) => a[0] - b[0]).filter((q, i, t) => !i || q[0] - t[i - 1][0] > 2)
      if (p.length < 2) continue
      for (const [i, vero] of [[0, def.monte], [p.length - 1, def.valle]]) if (vero && Math.abs(p[i][1]) <= 17) p[i] = [p[i][0], (p[i][1] < 0 ? -1 : 1) * 24]
      const imp = { ...def, p, da: p[0][0], a: p.at(-1)[0] }
      // piloni ogni PASSO metri, ma mai in mezzo alla pista
      const posti = [imp.da]
      for (let s = imp.da + PASSO; s < imp.a - PASSO * 0.4; s += PASSO) {
        let q = s; if (Math.abs(this.l(imp, q)) < 20) { q = [s - 14, s + 14, s - 26, s + 26].find((v) => Math.abs(this.l(imp, v)) >= 20); if (q === undefined) continue }
        if (q - posti.at(-1) > 22) posti.push(q)
      }
      posti.push(imp.a)
      // le stazioni stanno solo dove l'impianto comincia o finisce davvero: lì la fune scende alla puleggia
      const capi = [[imp.da, def.monte, 1], [imp.a, def.valle, -1]].filter(([, vero]) => vero)
      for (const [c, , verso] of capi) { // un pilone a 24 m dalla stazione, da cui la fune cala
        for (let i = posti.length - 1; i >= 0; i--) if (posti[i] !== imp.da && posti[i] !== imp.a && Math.abs(posti[i] - c) < 40) posti.splice(i, 1)
        if (imp.a - imp.da > 60) posti.push(c + verso * 24)
      }
      posti.sort((a, b) => a - b)
      const inStazione = (s) => capi.some(([c]) => c === s)
      imp.piloni = posti.map((s) => [s, altezza(this.x(imp, s), -s) + (inStazione(s) ? 3.55 : ALTO)])
      const interni = imp.piloni.filter(([s]) => !inStazione(s))
      const ist0 = (geo, mat, ombra) => { const o = new THREE.InstancedMesh(geo, mat, Math.max(1, interni.length)); o.count = 0; o.castShadow = ombra; o.frustumCulled = false; this.gruppo.add(o); return o }
      imp.vicini = [[G.acciaio, M.acciaio, true], [G.nero, M.nero, false], [G.passerella, M.passerella, false], [G.ruote, M.nero, false], [G.materasso, /Saxner|Rinneralm/.test(imp.nome) ? M.arancio : M.materasso, true]].map((q) => ist0(...q))
      imp.lontani = ist0(G.lontano, M.acciaio, false)
      imp.basi = interni.map(([s, y]) => [s, new THREE.Matrix4().makeTranslation(this.x(imp, s), y - ALTO - 0.15, -s)])
      // le funi, una campata alla volta: così passano esattamente sopra ogni rulliera, senza gomiti
      const campate = []
      for (const [dx, dy, r] of [[-DIST, 0, 0.034], [DIST, 0, 0.034], [0, 1.72, 0.012]]) {
        for (let i = 0; i < imp.piloni.length - 1; i++) {
          const [a0, ya] = imp.piloni[i], [a1, yb] = imp.piloni[i + 1], n = Math.max(2, Math.ceil((a1 - a0) / 4)), punti = []
          if (dy && (inStazione(a0) || inStazione(a1))) continue
          for (let k = 0; k <= n; k++) { const s = a0 + (a1 - a0) * k / n; punti.push(new THREE.Vector3(this.x(imp, s) + dx, (dy ? ya + (yb - ya) * k / n - 0.01 * (a1 - a0) * 4 * (k / n) * (1 - k / n) : this.y(imp, s)) + dy, -s)) }
          const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punti), n * 2, r, 7), uv = g.attributes.uv
          for (let q = 0; q < uv.count; q++) uv.setX(q, uv.getX(q) * (a1 - a0) / 0.22)
          campate.push(g)
        }
      }
      if (campate.length) { const f = new THREE.Mesh(mergeGeometries(campate), M.fune); f.userData.mio = true; f.frustumCulled = false; this.gruppo.add(f); for (const g of campate) g.dispose() }
      for (const [s, , verso] of capi) { const S = stazione(imp), x = this.x(imp, s); S.position.set(x, altezza(x, -s) - 0.2, -s); S.rotation.y = verso > 0 ? 0 : PI; S.traverse((q) => { q.userData.mio = true }); this.gruppo.add(S)
        const piazzale = scarpata(altezza, S, ...(PIAZZALI[imp.nome] ?? [6.6, -10.5, 14]), NEVE); piazzale.position.copy(S.position); piazzale.rotation.y = S.rotation.y; piazzale.userData.mio = true; this.gruppo.add(piazzale) }
      // veicoli
      const n = 30, ist = (geo, mat, ombra = false) => { const o = new THREE.InstancedMesh(geo, mat, n); o.frustumCulled = false; o.castShadow = ombra; o.count = 0; this.gruppo.add(o); return o }
      const colore = std(imp.colore ?? 0x1aa6b4, { roughness: 0.3, metalness: 0.2 })
      if (imp.tipo === 'cabinovia') {
        const F = this.forme('cabina', cabina)
        const T = this.forme('targa', targaCabina)
        imp.veicoli = [ist(F.ferro, M.acciaio), ist(F.guscio, M.cassa, true), ist(F.vetro, M.cabina, true), ist(F.nero, M.nero), ist(T.g, T.m)]; imp.gente = []
        folla().then((F) => imp.gente.push(ist(this.forme('gc', () => ({ g: genteCabina(F) })).g, materialeGente))).catch((e) => console.warn('[folla]', e))
      } else {
        const F = this.forme('s' + imp.posti, () => seggiola(imp.posti))
        imp.veicoli = [ist(F.ferro, M.acciaio), ist(F.sedili, imp.nome === 'Enzian' ? M.azzurro : M.sedile, true)]
        if (imp.cupola) { const C = this.forme('c' + imp.posti, () => cupola(imp.posti)); imp.veicoli.push(ist(C.vetro, imp.nome === 'Malga Calice' ? M.vetroBlu : M.vetro), ist(C.bordo, colore)) }
        const P = this.forme('p' + imp.posti, () => passeggeri(imp.posti))
        imp.gente = [ist(P.sci, M.sci)]
        folla().then((F) => imp.gente.push(ist(this.forme('g' + imp.posti, () => ({ g: genteSeduta(F, imp.posti) })).g, materialeGente))).catch((e) => console.warn('[folla]', e))
      }
      this.lista.push(imp)
    }
  }

  /** Fa girare le funi: a destra si sale, a sinistra si scende. Solo i veicoli vicini. */
  muovi(s0, t) {
    const M = new THREE.Matrix4()
    for (const imp of this.lista) {
      // piloni interi solo vicino allo sciatore, sagome più in là
      let v = 0, f = 0
      for (const [s, m] of imp.basi) {
        if (s > s0 - 50 && s < s0 + 130) { for (const o of imp.vicini) o.setMatrixAt(v, m); v++ } else if (s > s0 - 250 && s < s0 + 600) imp.lontani.setMatrixAt(f++, m)
      }
      for (const o of imp.vicini) { o.count = v; o.instanceMatrix.needsUpdate = true }
      imp.lontani.count = f; imp.lontani.instanceMatrix.needsUpdate = true
      let n = 0, g = 0
      for (const lato of [1, -1]) {
        const fase = ((t * 2.3 * -lato) % TRA + TRA) % TRA
        for (let s = Math.floor((s0 - 40) / TRA) * TRA + fase; s < s0 + 240 && n < 30; s += TRA) {
          if (s < imp.da + 3 || s > imp.a - 3) continue
          M.makeRotationY(lato > 0 ? 0 : Math.PI); M.setPosition(this.x(imp, s) + lato * DIST, this.y(imp, s), -s)
          for (const o of imp.veicoli) o.setMatrixAt(n, M)
          n++
          // chi sale è seduto in seggiola; chi scende è quasi sempre vuoto
          if (lato > 0 && s < s0 + 100 && Math.abs(Math.floor((s - fase) / TRA)) % 3 !== 0) { for (const o of imp.gente) o.setMatrixAt(g, M); g++ }
        }
      }
      for (const o of imp.veicoli) { o.count = n; o.instanceMatrix.needsUpdate = true }
      for (const o of imp.gente) { o.count = g; o.instanceMatrix.needsUpdate = true }
    }
  }
}
