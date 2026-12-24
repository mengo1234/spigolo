// Gli impianti di risalita: piloni con rulliere, passerella e materassi, seggiole con cupola e passeggeri,
// cabine e stazioni. A Racines seguono il tracciato vero rispetto alla pista, anche dove la incrociano.
import * as THREE from 'three'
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

function geometrie() {
  const PI = Math.PI
  // Pilone: fusto, traversa, rulliere, passerella con parapetto, scala
  const acciaio = [[cil(0.24, 0.45, ALTO + 0.2, 16), 0, (ALTO + 0.2) / 2], [scatola(5.9, 0.34, 0.42), 0, ALTO + 0.55], [cil(0.6, 0.6, 0.25, 16), 0, 0.12]]
  const nero = [], passerella = []
  for (const s of [-1, 1]) {
    const x = s * DIST
    acciaio.push([scatola(0.16, 0.2, 3.5), x, ALTO + 0.28], [scatola(0.2, 0.6, 0.24), x, ALTO + 0.42])
    for (let i = 0; i < 8; i++) nero.push([cil(0.17, 0.17, 0.09, 14), x, ALTO + 0.16, -1.54 + i * 0.44, 0, 0, PI / 2])
    passerella.push([scatola(0.75, 0.05, 3.7), x + s * 0.52, ALTO + 0.12])
    for (let i = 0; i < 6; i++) passerella.push([cil(0.022, 0.022, 0.95, 6), x + s * 0.86, ALTO + 0.6, -1.75 + i * 0.7])
    passerella.push([scatola(0.035, 0.035, 3.6), x + s * 0.86, ALTO + 1.07])
  }
  for (let y = 2.4; y < ALTO; y += 0.34) passerella.push([scatola(0.4, 0.03, 0.03), 0, y, 0.45 - (y / ALTO) * 0.2])
  for (const x of [-0.2, 0.2]) passerella.push([scatola(0.035, ALTO - 2.2, 0.035), x, (ALTO + 2.2) / 2, 0.35, -0.016])
  const materasso = [[cil(0.62, 0.68, 2.3, 16), 0, 1.35]]
  return { acciaio: unisci(acciaio), nero: unisci(nero), passerella: unisci(passerella), materasso: unisci(materasso) }
}

/** Una seggiola a N posti: morsetto, stanga, sedili singoli, barra con poggiapiedi. L'origine è sulla fune. */
function seggiola(posti) {
  const L = posti * 0.56, ferro = [], sedili = [], PI = Math.PI
  ferro.push([scatola(0.22, 0.2, 0.55), 0, 0.02], [cil(0.055, 0.055, 1.0, 8), 0, -0.45, 0.14, -0.28], [cil(0.055, 0.055, 1.25, 8), 0, -1.45, 0.28], [scatola(L + 0.16, 0.09, 0.09), 0, -2.08, 0.28])
  for (const x of [-L / 2 - 0.04, L / 2 + 0.04]) ferro.push([cil(0.04, 0.04, 0.95, 6), x, -2.52, 0.3], [cil(0.03, 0.03, 0.72, 6), x, -2.62, -0.02, PI / 2], [cil(0.028, 0.028, 0.55, 6), x, -2.83, -0.36])
  ferro.push([cil(0.028, 0.028, L, 6), 0, -2.62, -0.38, 0, 0, PI / 2], [cil(0.024, 0.024, L, 6), 0, -3.1, -0.36, 0, 0, PI / 2])
  for (let i = 0; i < posti; i++) {
    const x = -L / 2 + 0.28 + i * 0.56
    sedili.push([scatola(0.49, 0.11, 0.46, 0.05), x, -2.95, 0.04], [scatola(0.47, 0.56, 0.1, 0.09), x, -2.56, 0.29, -0.1], [scatola(0.3, 0.2, 0.12, 0.07), x, -2.2, 0.33, -0.1])
    ferro.push([scatola(0.3, 0.035, 0.09), x, -3.12, -0.37], [cil(0.018, 0.018, 0.5, 5), x, -2.86, -0.375])
  }
  return { ferro: unisci(ferro), sedili: unisci(sedili) }
}
function cupola(posti) {
  const L = posti * 0.56 + 0.2
  const vetro = new THREE.CylinderGeometry(0.93, 0.93, L, 24, 1, true, 1.12, 2.3).rotateZ(Math.PI / 2).translate(0, -2.45, 0.14)
  const bordo = [[scatola(L + 0.04, 0.16, 0.06), 0, -2.9, -0.71], [scatola(L + 0.04, 0.34, 0.08), 0, -2.78, 0.38]]
  for (const x of [-L / 2, L / 2]) bordo.push([new THREE.TorusGeometry(0.93, 0.035, 6, 24, 2.3), x, -2.45, 0.14, 0, -Math.PI / 2, 1.12 - Math.PI / 2 + Math.PI / 2])
  return { vetro, bordo: unisci(bordo) }
}
/** Sciatori seduti: busto, braccia appoggiate alla barra, cosce, stinchi, scarponi, sci, viso, casco e mascherina. */
function passeggeri(posti) {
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
      scuro.push(arto(anca, ginocchio, 0.075), arto(ginocchio, piede, 0.06), [scatola(0.115, 0.13, 0.27, 0.045), x + l * 0.11, -3.19, -0.45])
      sci.push([scatola(0.08, 0.022, 1.45, 0.01), x + l * 0.11, -3.27, -0.5, -0.05], [scatola(0.08, 0.022, 0.2, 0.01), x + l * 0.11, -3.21, -1.3, 0.55])
    }
    viso.push([new THREE.SphereGeometry(0.092, 12, 9), x, -2.14, 0.06 - inc])
    casco.push([new THREE.SphereGeometry(0.122, 14, 8, 0, PI * 2, 0, PI * 0.56), x, -2.11, 0.07 - inc, 0.15])
    scuro.push([new THREE.CylinderGeometry(0.119, 0.119, 0.052, 16, 1, true, PI * 0.62, PI * 0.76), x, -2.125, 0.065 - inc], [new THREE.TorusGeometry(0.119, 0.014, 6, 24), x, -2.13, 0.07 - inc, PI / 2])
  }
  return { giacche: giacche.map((g) => (g.length ? unisci(g) : new THREE.BufferGeometry())), scuro: unisci(scuro), sci: unisci(sci), casco: unisci(casco), viso: unisci(viso) }
}
// La cabina da otto come quella vera di Racines: telaio chiaro, vetri scuri tutto attorno, fondo bianco, paracolpi neri.
function cabina() {
  const PI = Math.PI, ferro = [[scatola(0.24, 0.22, 0.62, 0.05), 0, 0.02], [cil(0.065, 0.065, 0.75, 10), 0, -0.34, 0.13, -0.33], [cil(0.07, 0.07, 0.85, 10), 0, -1.04, 0.25], [scatola(0.5, 0.12, 0.3, 0.04), 0, -1.46, 0.2]]
  const guscio = [[scatola(1.95, 0.2, 2.15, 0.09), 0, -1.58], [scatola(1.7, 0.1, 1.9, 0.05), 0, -1.45], [scatola(2.08, 0.55, 2.26, 0.22), 0, -3.4], [scatola(1.8, 0.14, 1.98, 0.07), 0, -3.72]]
  const vetro = [[scatola(1.99, 1.5, 2.17, 0.3), 0, -2.42]], nero = [[scatola(2.14, 0.09, 2.32, 0.045), 0, -3.13], [scatola(2.05, 0.07, 2.22, 0.035), 0, -1.69]]
  for (const x of [-1.0, 1.0]) { for (const z of [-0.86, 0.86]) guscio.push([scatola(0.1, 1.55, 0.14, 0.04), x * 0.97, -2.42, z]); nero.push([scatola(0.035, 1.45, 0.05), x * 1.005, -2.42, 0], [scatola(0.06, 0.18, 0.26, 0.03), x * 1.05, -2.66, -0.95], [scatola(0.06, 0.18, 0.26, 0.03), x * 1.05, -2.66, 0.95]) }
  ferro.push([cil(0.025, 0.025, 1.9, 8), -1.1, -2.45, 0.55, 0.45], [cil(0.03, 0.03, 1.15, 8), 0, -3.82, 0, 0, 0, PI / 2])
  return { ferro: unisci(ferro), guscio: unisci(guscio), vetro: unisci(vetro), nero: unisci(nero) }
}
function targaCabina() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 200; const x = c.getContext('2d')
  x.fillStyle = '#10233f'; x.fillRect(0, 0, 512, 200); x.textBaseline = 'middle'; x.fillStyle = '#d3222a'; x.font = 'italic 800 150px "Barlow Condensed", sans-serif'; x.fillText('R', 34, 104)
  x.fillStyle = '#fff'; x.font = '700 62px "Barlow Condensed", sans-serif'; x.fillText('RATSCHINGS', 140, 70, 350); x.fillText('RACINES', 140, 138, 350)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4
  return { g: unisci([[new THREE.PlaneGeometry(1.25, 0.48), 0, -3.4, -1.145, 0, Math.PI], [new THREE.PlaneGeometry(1.25, 0.48), 0, -3.4, 1.145]]), m: new THREE.MeshStandardMaterial({ map: t, roughness: 0.4, side: THREE.DoubleSide }) }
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
    const b = i * (n + 1), k = pos.length / 3; let x = 0, y = 0
    for (let j = 0; j <= n; j++) { x += pos[(b + j) * 3]; y += pos[(b + j) * 3 + 1] }
    pos.push(x / (n + 1), y / (n + 1), sezioni[i][0])
    for (let j = 0; j < n; j++) idx.push(k, b + j, b + j + 1)
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals()
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); return g
}
const curvo = (v, e) => Math.sign(v) * Math.abs(v) ** e

/** La stazione, ripresa da quella vera dell'Enzian: scafo bianco a pannelli, filo blu, grande volta vetrata scura
 *  con le centine, pilone centrale, cabina del manovratore, steccato frangivento, tappeto e cancelletti.
 *  Le funi corrono lungo z; la puleggia è sotto lo scafo. */
function stazione(imp) {
  const G = new THREE.Group(), PI = Math.PI
  const aggiungi = (pezzi, m, ombra = true) => { const o = new THREE.Mesh(unisci(pezzi), m); o.castShadow = ombra; o.receiveShadow = true; G.add(o) }
  const bianco = new THREE.MeshPhysicalMaterial({ color: 0xe6eaef, metalness: 0.25, roughness: 0.32, clearcoat: 0.8, side: THREE.DoubleSide })
  const vetro = new THREE.MeshPhysicalMaterial({ color: 0x0a1119, metalness: 0.85, roughness: 0.07, clearcoat: 1, envMapIntensity: 1.8, side: THREE.DoubleSide })
  const blu = std(0x14448f, { roughness: 0.3, metalness: 0.4 }), scuro = std(0x1b2229, { metalness: 0.55, roughness: 0.45 }), grigio = std(0x9aa3ab, { metalness: 0.6, roughness: 0.45 }), fughe = std(0x6b747d, { roughness: 0.6 })
  // [z, mezza larghezza, fondo, linea di cintura, cima della volta]
  const S = [[-9.6, 1.5, 4.85, 5.55, 5.95], [-9.1, 2.6, 4.45, 5.65, 6.75], [-7.6, 3.55, 4.15, 5.75, 7.6], [-4.5, 4.05, 4.05, 5.8, 8.25], [0, 4.15, 4.05, 5.8, 8.45], [4.5, 4.0, 4.05, 5.78, 8.2], [7.3, 3.5, 4.2, 5.72, 7.45], [8.7, 2.7, 4.5, 5.64, 6.6], [9.2, 1.7, 4.9, 5.55, 5.9]]
  const scafo = (s, u) => { const a = PI + u * PI, c = curvo(Math.cos(a), 0.45), q = curvo(Math.sin(a), 0.7); return [c * s[1], s[3] + q * (s[3] - s[2]), s[0]] }
  const volta = (s, u, f = 1) => { const a = u * PI, c = curvo(Math.cos(a), 0.6), q = curvo(Math.sin(a), 0.85); return [c * s[1] * 0.97 * f, s[3] + q * (s[4] - s[3]) * f, s[0]] }
  aggiungi([[pelle(S, 36, scafo)]], bianco)
  aggiungi([[pelle(S, 36, (s, u) => volta(s, u))]], vetro)
  const linea = (punti, r) => [new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punti.map((p) => new THREE.Vector3(...p))), punti.length * 3, r, 6)]
  aggiungi([-1, 1].map((l) => linea(S.map((s) => [l * s[1] * 1.005, s[3] + 0.02, s[0]]), 0.13)), blu)
  aggiungi(S.slice(1, -1).map((s) => linea(Array.from({ length: 17 }, (_, i) => volta(s, i / 16, 1.008)), 0.035)), grigio, false) // centine
  aggiungi([linea(S.map((s) => [0, s[4] + 0.02, s[0]]), 0.07)], grigio, false)
  aggiungi(S.slice(1, -1).map((s) => linea(Array.from({ length: 17 }, (_, i) => { const p = scafo(s, i / 16); return [p[0] * 1.004, p[1], p[2]] }), 0.018)), fughe, false) // giunti dei pannelli
  // pilone centrale su plinto di cemento, con la scala
  aggiungi([[scatola(1.5, 4.2, 2.3, 0.55), 0, 2.2, 3.4], [scatola(3.4, 0.45, 1.6, 0.15), 0, 3.95, 3.4], [scatola(1.1, 4.0, 1.0, 0.35), 0, 2.1, -6.4]], grigio)
  aggiungi([[scatola(2.6, 0.8, 3.4, 0.12), 0, 0.15, 3.4], [scatola(2, 0.8, 2, 0.12), 0, 0.15, -6.4]], std(0x8f8f8a, { roughness: 0.95 }))
  const scala = []; for (let y = 0.7; y < 4.2; y += 0.3) scala.push([scatola(0.5, 0.035, 0.035), 0.86, y, 4.3]); for (const z of [4.05, 4.55]) scala.push([scatola(0.035, 3.6, 0.035), 0.86, 2.4, z])
  aggiungi(scala, scuro, false)
  // puleggia, rulliere e carrello di accelerazione
  const giro = [[new THREE.TorusGeometry(2.5, 0.17, 10, 56), 0, 3.72, -3.4, PI / 2], [cil(0.36, 0.36, 0.8, 16), 0, 3.85, -3.4]]
  for (let i = 0; i < 8; i++) giro.push([scatola(5, 0.08, 0.1), 0, 3.72, -3.4, 0, i * PI / 8])
  for (const x of [-DIST, DIST]) { giro.push([scatola(0.14, 0.14, 13, 0.04), x + 0.28, 4.0, 0.8]); for (let z = -5.5; z < 7.2; z += 0.5) giro.push([cil(0.17, 0.17, 0.15, 14), x, 3.84, z, 0, 0, PI / 2]) }
  aggiungi(giro, scuro)
  // cabina del manovratore, con vetrate e neve sul tetto
  aggiungi([[scatola(2.3, 1.05, 3.4, 0.05), 6.2, 0.52, -3], [scatola(2.5, 0.16, 3.65, 0.06), 6.2, 2.72, -3]], grigio)
  aggiungi([[scatola(2.2, 1.55, 3.3, 0.03), 6.2, 1.85, -3]], vetro)
  const telaio = []; for (const x of [5.08, 7.32]) for (const z of [-4.68, -3.55, -2.4, -1.32]) telaio.push([scatola(0.08, 1.6, 0.08), x, 1.85, z])
  aggiungi(telaio, grigio, false)
  aggiungi([[scatola(2.55, 0.2, 3.7, 0.1), 6.2, 2.9, -3]], std(0xf4f7fb, { roughness: 0.92 }))
  // steccato frangivento in legno
  const legno = []; for (let z = -5; z <= 8; z += 0.27) legno.push([scatola(0.09, 2.1 + 0.06 * Math.sin(z * 7), 0.19, 0.02), -5.4, 1.05, z]); for (const y of [0.45, 1.65]) legno.push([scatola(0.1, 0.12, 13.2), -5.33, y, 1.5])
  aggiungi(legno, std(0x8a5f38, { roughness: 0.85 }))
  // antenna, cancelletti cromati, transenne, tappeto d'imbarco a righe
  aggiungi([[cil(0.05, 0.08, 6.5, 8), 6.9, 6, -4.4], [scatola(0.7, 0.05, 0.05), 6.9, 8.6, -4.4], [scatola(0.5, 0.05, 0.05), 6.9, 8.2, -4.4]], scuro, false)
  const cromo = []; for (const x of [-3.1, -1.9, -0.6, 0.6, 1.9, 3.1]) cromo.push([cil(0.05, 0.05, 1.15, 10), x, 0.58, 7.6], [new THREE.TorusGeometry(0.2, 0.035, 8, 20, PI), x + 0.2, 1.12, 7.6])
  aggiungi(cromo, std(0xd7dde3, { metalness: 0.95, roughness: 0.18 }))
  const transenne = []; for (const x of [-3.7, -1.3, 1.3, 3.7]) { transenne.push([scatola(0.06, 0.06, 5.6, 0.02), x, 0.95, 10.6]); for (let z = 8; z < 13.5; z += 1.37) transenne.push([cil(0.03, 0.03, 1.02, 8), x, 0.5, z]) }
  aggiungi(transenne, std(0xd9201c, { roughness: 0.45 }))
  aggiungi([[scatola(5.4, 0.07, 7, 0.02), 0, 0.07, 3.2]], std(0xdfe3e6, { roughness: 0.7 }))
  const righe = []; for (const x of [-2.1, -1.3, -0.5, 0.3, 1.1, 1.9]) for (let z = 0; z < 6.4; z += 0.42) righe.push([scatola(0.09, 0.015, 0.22, 0.005), x, 0.115, z])
  aggiungi(righe, std(0xc4262e, { roughness: 0.6 }), false)
  // cartello di divieto e nome dell'impianto
  aggiungi([[cil(0.05, 0.05, 2.6, 8), -4.4, 1.3, 9.4]], scuro); aggiungi([[cil(0.42, 0.42, 0.06, 28), -4.4, 2.75, 9.4, PI / 2]], std(0xd9201c)); aggiungi([[cil(0.3, 0.3, 0.07, 28), -4.4, 2.75, 9.4, PI / 2]], std(0xffffff))
  const t = insegna(imp.nome ?? 'Seggiovia', imp.tipo === 'cabinovia' ? 'Cabinovia 8 posti' : `Seggiovia ${imp.posti} posti`, true)
  for (const [x, ry] of [[4.2, PI / 2], [-4.2, -PI / 2]]) { const o = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.02), new THREE.MeshStandardMaterial({ map: t, roughness: 0.35, transparent: true })); o.position.set(x, 5.05, 0); o.rotation.y = ry; G.add(o) }
  return G
}

export class Impianti {
  constructor(scena, centro) {
    this.centro = centro; this.gruppo = new THREE.Group(); scena.add(this.gruppo); this.lista = []; this.G = geometrie()
    this.m = {
      acciaio: std(0x9aa4ae, { metalness: 0.65, roughness: 0.42 }), nero: std(0x171b20), passerella: std(0x70797f, { metalness: 0.6 }),
      materasso: std(0xc9311f, { roughness: 0.85 }), fune: std(0x2a3037, { metalness: 0.7, roughness: 0.35 }), sedile: std(0x14181d, { roughness: 0.6 }),
      vetro: std(0x25343f, { roughness: 0.06, metalness: 0.7, transparent: true, opacity: 0.5, side: THREE.DoubleSide }),
      cabina: std(0x101820, { roughness: 0.06, metalness: 0.85 }), cassa: std(0xd5dbe2, { roughness: 0.3, metalness: 0.45 }), azzurro: std(0x2f6cae, { roughness: 0.55 }), sci: std(0xd8dde3, { metalness: 0.4 }), casco: std(0xeef1f4, { roughness: 0.3 }),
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
      const imp = { ...def, p, da: p[0][0], a: p.at(-1)[0] }
      // piloni ogni PASSO metri, ma mai in mezzo alla pista
      const posti = [imp.da]
      for (let s = imp.da + PASSO; s < imp.a - PASSO * 0.4; s += PASSO) {
        let q = s; if (Math.abs(this.l(imp, q)) < 20) { q = [s - 14, s + 14, s - 26, s + 26].find((v) => Math.abs(this.l(imp, v)) >= 20); if (q === undefined) continue }
        if (q - posti.at(-1) > 22) posti.push(q)
      }
      posti.push(imp.a)
      // le stazioni stanno solo dove l'impianto comincia o finisce davvero: lì la fune scende alla puleggia
      const capi = [[imp.da, def.monte, 1], [imp.a, def.valle, -1]].filter(([s, vero]) => vero && Math.abs(this.l(imp, s)) > 17)
      for (const [c, , verso] of capi) { // un pilone a 24 m dalla stazione, da cui la fune cala
        for (let i = posti.length - 1; i >= 0; i--) if (posti[i] !== imp.da && posti[i] !== imp.a && Math.abs(posti[i] - c) < 40) posti.splice(i, 1)
        if (imp.a - imp.da > 60) posti.push(c + verso * 24)
      }
      posti.sort((a, b) => a - b)
      const inStazione = (s) => capi.some(([c]) => c === s)
      imp.piloni = posti.map((s) => [s, altezza(this.x(imp, s), -s) + (inStazione(s) ? 3.55 : ALTO)])
      const interni = imp.piloni.filter(([s]) => !inStazione(s))
      const matrici = new THREE.Matrix4()
      for (const [geo, mat, ombra] of [[G.acciaio, M.acciaio, true], [G.nero, M.nero, false], [G.passerella, M.passerella, false], [G.materasso, M.materasso, true]]) {
        const o = new THREE.InstancedMesh(geo, mat, Math.max(1, interni.length)); o.count = interni.length; o.castShadow = ombra; o.frustumCulled = false
        interni.forEach(([s, y], i) => { matrici.makeTranslation(this.x(imp, s), y - ALTO - 0.15, -s); o.setMatrixAt(i, matrici) })
        this.gruppo.add(o)
      }
      for (const lato of [-1, 1]) {
        const punti = []; for (let s = imp.da; s <= imp.a; s += 6) punti.push(new THREE.Vector3(this.x(imp, s) + lato * DIST, this.y(imp, s), -s))
        punti.push(new THREE.Vector3(this.x(imp, imp.a) + lato * DIST, this.y(imp, imp.a), -imp.a))
        const f = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punti), punti.length * 2, 0.045, 5), M.fune); f.userData.mio = true; f.frustumCulled = false; this.gruppo.add(f)
      }
      for (const [s, , verso] of capi) { const S = stazione(imp), x = this.x(imp, s); S.position.set(x, altezza(x, -s) - 0.2, -s); S.rotation.y = verso > 0 ? 0 : PI; S.traverse((q) => { q.userData.mio = true }); this.gruppo.add(S) }
      // veicoli
      const n = 30, ist = (geo, mat, ombra = false) => { const o = new THREE.InstancedMesh(geo, mat, n); o.frustumCulled = false; o.castShadow = ombra; o.count = 0; this.gruppo.add(o); return o }
      const colore = std(imp.colore ?? 0x1aa6b4, { roughness: 0.3, metalness: 0.2 })
      if (imp.tipo === 'cabinovia') {
        const F = this.forme('cabina', cabina)
        const T = this.forme('targa', targaCabina)
        imp.veicoli = [ist(F.ferro, M.acciaio), ist(F.guscio, M.cassa, true), ist(F.vetro, M.cabina, true), ist(F.nero, M.nero), ist(T.g, T.m)]; imp.gente = []
      } else {
        const F = this.forme('s' + imp.posti, () => seggiola(imp.posti))
        imp.veicoli = [ist(F.ferro, M.acciaio), ist(F.sedili, imp.nome === 'Enzian' ? M.azzurro : M.sedile, true)]
        if (imp.cupola) { const C = this.forme('c' + imp.posti, () => cupola(imp.posti)); imp.veicoli.push(ist(C.vetro, M.vetro), ist(C.bordo, colore)) }
        const P = this.forme('p' + imp.posti, () => passeggeri(imp.posti))
        imp.gente = [...P.giacche.map((g, i) => ist(g, M.giacche[i])), ist(P.scuro, M.nero), ist(P.sci, M.sci), ist(P.casco, M.casco), ist(P.viso, M.viso)]
      }
      this.lista.push(imp)
    }
  }

  /** Fa girare le funi: a destra si sale, a sinistra si scende. Solo i veicoli vicini. */
  muovi(s0, t) {
    const M = new THREE.Matrix4()
    for (const imp of this.lista) {
      let n = 0, g = 0
      for (const lato of [1, -1]) {
        const fase = ((t * 2.3 * -lato) % TRA + TRA) % TRA
        for (let s = Math.floor((s0 - 40) / TRA) * TRA + fase; s < s0 + 240 && n < 30; s += TRA) {
          if (s < imp.da + 3 || s > imp.a - 3) continue
          M.makeRotationY(lato > 0 ? 0 : Math.PI); M.setPosition(this.x(imp, s) + lato * DIST, this.y(imp, s), -s)
          for (const o of imp.veicoli) o.setMatrixAt(n, M)
          n++
          // chi sale è seduto in seggiola; chi scende è quasi sempre vuoto
          if (lato > 0 && Math.abs(Math.floor((s - fase) / TRA)) % 3 !== 0) { for (const o of imp.gente) o.setMatrixAt(g, M); g++ }
        }
      }
      for (const o of imp.veicoli) { o.count = n; o.instanceMatrix.needsUpdate = true }
      for (const o of imp.gente) { o.count = g; o.instanceMatrix.needsUpdate = true }
    }
  }
}
