// Gli impianti di risalita: piloni con rulliere, passerella e materassi, seggiole con cupola e passeggeri,
// cabine e stazioni. A Racines seguono il tracciato vero rispetto alla pista, anche dove la incrociano.
import * as THREE from 'three'
import { folla, gruppoDiGente, materialeGente } from './folla.js'
import { seggiola, cabina, targaCabina, genteSeduta, genteCabina, sciSeduti, materialiVeicoli, colorati, curvo, PERNO, ALZATA } from './veicoli.js'
import { tubi, materialeFune } from './funi.js'
import { rete, tornelli, portale, marchio } from './arredo.js'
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

/** Il pilone in due pezzi: il fusto, dritto, e la testa con rulliere e passerelle, che si inclina come la fune.
 *  La testa ha l'origine alla quota della fune, al centro. */
export function geometrie() {
  const PI = Math.PI, R = 0.175, yR = ALTO + 0.15 - 0.034 - R // le ruote stanno sotto la fune, che ci corre sopra
  const ZINCO = 0x9aa4ae, NERO = 0x171b20, GRIGLIA = 0x737b82, CALCE = 0x8f8f8a
  const fusto = [], testa = []
  // fusto rastremato con le flange imbullonate, plinto di cemento (che scende, per i pendii) e testa
  fusto.push([cil(0.25, 0.46, ALTO - 0.55, 20), ZINCO, 0, (ALTO - 0.55) / 2], [cil(0.62, 0.62, 0.22, 20), ZINCO, 0, 0.11], [cil(0.82, 0.9, 1.3, 14), CALCE, 0, -0.66], [cil(0.3, 0.3, 0.42, 16), ZINCO, 0, ALTO - 0.55])
  for (const y of [0.3, ALTO * 0.34, ALTO * 0.66]) { const r = 0.46 - (y / ALTO) * 0.21; fusto.push([cil(r + 0.07, r + 0.07, 0.09, 20), ZINCO, 0, y]); for (let k = 0; k < 8; k++) fusto.push([cil(0.024, 0.024, 0.17, 5), 0x5d646b, Math.cos(k * PI / 4) * (r + 0.045), y, Math.sin(k * PI / 4) * (r + 0.045)]) }
  // traversa a T, più sottile verso le punte
  const tr = new THREE.BoxGeometry(2 * DIST - 0.5, 0.44, 0.4, 8, 1, 1), p = tr.attributes.position
  for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) p.setY(i, p.getY(i) * (1 - 1.1 * Math.abs(p.getX(i)) / (2 * DIST - 0.5)))
  tr.computeVertexNormals(); fusto.push([tr, ZINCO, 0, ALTO - 0.55])
  // castelletto per sollevare la fune
  fusto.push([cil(0.07, 0.09, 1.95, 8), ZINCO, 0, ALTO + 0.62], [cil(0.055, 0.055, 2 * DIST + 0.2, 8), ZINCO, 0, ALTO + 1.56, 0, 0, 0, PI / 2], [cil(0.02, 0.02, 0.3, 5), ZINCO, 0, ALTO + 1.72])
  for (const s of [-1, 1]) {
    const x = s * DIST, dentro = x - s * 0.085
    fusto.push([cil(0.035, 0.035, 1.5, 6), ZINCO, s * 0.55, ALTO + 0.98, 0, 0, 0, s * 0.82], [new THREE.TorusGeometry(0.07, 0.016, 5, 10), ZINCO, x, ALTO + 1.46, 0])
    // otto ruote gommate a coppie, con i bilancieri a tre livelli
    for (let i = 0; i < 8; i++) {
      const z = -1.47 + i * 0.42
      testa.push([new THREE.TorusGeometry(R - 0.035, 0.035, 5, 12), NERO, x, yR, z, 0, PI / 2])
      testa.push([cil(R - 0.055, R - 0.055, 0.045, 12), 0xb9c0c6, x, yR, z, 0, 0, PI / 2], [cil(0.032, 0.032, 0.17, 6), ZINCO, x - s * 0.05, yR, z, 0, 0, PI / 2])
    }
    for (const z of [-1.26, -0.42, 0.42, 1.26]) testa.push([scatola(0.05, 0.085, 0.52), NERO, dentro, yR - 0.035, z], [cil(0.045, 0.045, 0.1, 8), 0xc9a21a, dentro, yR - 0.1, z, 0, 0, PI / 2])
    for (const z of [-0.84, 0.84]) testa.push([scatola(0.06, 0.1, 0.98), NERO, dentro - s * 0.05, yR - 0.16, z], [cil(0.055, 0.055, 0.12, 8), 0xc9a21a, dentro - s * 0.05, yR - 0.23, z, 0, 0, PI / 2])
    testa.push([scatola(0.09, 0.14, 1.95), NERO, dentro - s * 0.1, yR - 0.31, 0], [cil(0.09, 0.09, 0.18, 10), ZINCO, dentro - s * 0.1, yR - 0.33, 0, 0, 0, PI / 2])
    testa.push([scatola(0.55, 0.16, 0.22), ZINCO, dentro - s * 0.34, ALTO - 0.45, 0])
    for (const z of [-1.82, 1.82]) testa.push([cil(0.025, 0.025, 0.22, 5), NERO, x, yR + 0.06, z, 0, 0, PI / 2], [scatola(0.05, 0.25, 0.06), NERO, dentro, yR - 0.08, z * 0.96]) // salvafune
    // passerella grigliata esterna con parapetto
    for (let z = -1.85; z <= 1.86; z += 0.185) testa.push([scatola(0.62, 0.035, 0.11), GRIGLIA, x + s * 0.55, ALTO - 0.46, z])
    for (const dx of [0.25, 0.86]) testa.push([scatola(0.05, 0.08, 3.85), ZINCO, x + s * dx, ALTO - 0.49, 0])
    for (let i = 0; i < 5; i++) testa.push([cil(0.022, 0.022, 1.05, 5), ZINCO, x + s * 0.88, ALTO + 0.05, -1.86 + i * 0.93])
    for (const y of [0.12, 0.57]) testa.push([cil(0.022, 0.022, 3.76, 5), ZINCO, x + s * 0.88, ALTO + y, 0, PI / 2])
    for (const z of [-1.2, 1.2]) fusto.push([scatola(DIST + 0.4, 0.07, 0.09), ZINCO, x - s * (DIST - 0.45) / 2 + s * 0.4, ALTO - 0.55, z * 0.16])
  }
  for (let y = 2.4; y < ALTO - 0.6; y += 0.32) fusto.push([cil(0.018, 0.018, 0.42, 5), GRIGLIA, 0, y, -0.5 + (y / ALTO) * 0.2, 0, 0, PI / 2])
  for (const x of [-0.22, 0.22]) fusto.push([scatola(0.035, ALTO - 2.9, 0.035), GRIGLIA, x, (ALTO + 1.7) / 2, -0.4, 0.016])
  for (let y = 3.6; y < ALTO - 0.8; y += 0.9) fusto.push([new THREE.TorusGeometry(0.34, 0.012, 4, 10, PI), GRIGLIA, 0, y, -0.52 + (y / ALTO) * 0.2, -PI / 2]) // gabbia della scala, verso valle
  const materasso = [[cil(0.6, 0.68, 2.3, 20), 0, 1.35]]
  // da lontano bastano fusto, traversa, rulliere e passerelle come sagome
  const lontano = [[cil(0.25, 0.46, ALTO - 0.55, 8), 0, (ALTO - 0.55) / 2], [scatola(2 * DIST - 0.5, 0.3, 0.3), 0, ALTO - 0.55], [scatola(0.1, 1.95, 0.1), 0, ALTO + 0.62], [scatola(2 * DIST + 0.2, 0.09, 0.09), 0, ALTO + 1.56]]
  for (const l of [-1, 1]) lontano.push([scatola(0.14, 0.3, 3.5), l * DIST, ALTO - 0.15], [scatola(0.62, 0.05, 3.8), l * (DIST + 0.55), ALTO - 0.46], [scatola(0.04, 0.06, 3.8), l * (DIST + 0.88), ALTO + 0.55])
  return { lontano: unisci(lontano), fusto: colorati(fusto), testa: colorati(testa).translate(0, -(ALTO + 0.15), 0), materasso: unisci(materasso) }
}

/** La fune d'acciaio a trefoli. */
export function trefoli() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d')
  x.fillStyle = '#8b949d'; x.fillRect(0, 0, 64, 64); x.strokeStyle = '#3d444c'; x.lineWidth = 5
  for (let i = -64; i < 128; i += 16) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 40, 64); x.stroke() }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t
}

function insegna(testo, sotto, chiara = false) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 200; const x = c.getContext('2d')
  if (!chiara) { x.fillStyle = '#0b2a52'; x.fillRect(0, 0, 1024, 200) } x.fillStyle = chiara ? '#14336b' : '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'
  x.font = 'italic 800 118px "Barlow Condensed", sans-serif'; const largo = Math.min(820, x.measureText(testo.toUpperCase()).width); x.fillText(testo.toUpperCase(), 580, 76, 820); marchio(x, 580 - largo / 2 - 134, 26, 96); x.font = '600 52px "Barlow Condensed", sans-serif'; x.fillStyle = chiara ? '#3a5f9e' : '#9fd8ff'; x.fillText(sotto, 512, 160, 980)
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
    imbarco() { // tornelli, transenne, tappeto a righe, cartello di divieto
      G.add(tornelli())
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
  Enzian(C, nome = 'Enzian', posti = 8) {
    const S = [[-9.6, 1.5, 4.85, 5.55, 5.95], [-9.1, 2.6, 4.45, 5.65, 6.75], [-7.6, 3.55, 4.15, 5.75, 7.6], [-4.5, 4.05, 4.05, 5.8, 8.25], [0, 4.15, 4.05, 5.8, 8.45], [4.5, 4.0, 4.05, 5.78, 8.2], [7.3, 3.5, 4.2, 5.72, 7.45], [8.7, 2.7, 4.5, 5.64, 6.6], [9.2, 1.7, 4.9, 5.55, 5.9]]
    const { volta } = involucro(C, S)
    C.add(fitte(S).filter((s) => Math.abs(s[0]) < 8.8).filter((_, i) => i % 2 === 0).map((s) => C.tubo(Array.from({ length: 33 }, (_, i) => volta(s, i / 32, 1.012)), 0.035)), C.grigio, false)
    C.meccanica(); C.imbarco(); C.cabina(6.2, -3); C.steccato(-5.4)
    C.add([[scatola(1.5, 4.2, 2.3, 0.55), 0, 2.2, 3.4], [scatola(3.4, 0.45, 1.6, 0.15), 0, 3.95, 3.4], [scatola(1.1, 4.0, 1.0, 0.35), 0, 2.1, -6.4]], C.grigio)
    C.add([[scatola(2.6, 0.8, 3.4, 0.12), 0, 0.15, 3.4], [scatola(2, 0.8, 2, 0.12), 0, 0.15, -6.4]], C.cemento); C.scala(0.86, 4.3)
    for (const [x, ry] of [[4.2, Math.PI / 2], [-4.2, -Math.PI / 2]]) C.scritta(nome, `Seggiovia ${posti} posti${C.quote}`, 5.2, x, 5.05, 0, ry)
  },
  // Rinneralm: la stessa famiglia di Enzian, con il suo nome
  Rinneralm(C) { STAZIONI.Enzian(C, 'Rinneralm', 6) },
  // Saxner: corta e alta, scafo bianco a barca, volta nera tonda con due strisce bianche, finestre turchesi
  Saxner(C) {
    const S = [[-7.4, 0.5, 5.15, 5.6, 5.9], [-6.6, 2.2, 4.6, 5.7, 7.2], [-4.8, 3.5, 4.15, 5.85, 8.5], [-2, 3.95, 3.95, 5.9, 9.0], [1.5, 3.95, 3.95, 5.9, 9.0], [4.2, 3.5, 4.15, 5.85, 8.4], [5.9, 2.4, 4.5, 5.75, 7.2], [6.5, 0.9, 5.0, 5.65, 6.1]]
    const { volta } = involucro(C, S, { tondo: [0.75, 0.78], sotto: [0.5, 0.85], filo: C.turchese, centine: false })
    for (const u of [0.39, 0.61]) C.add([[pelle(S.slice(1, -1), 5, (s, v) => volta(s, u + (v - 0.5) * 0.055, 1.012))]], C.bianco, false)
    C.meccanica(); C.imbarco(); C.cabina(6.0, -2); C.steccato(-5.4, -7, 7)
    C.colonna(1.6); C.scala(0, 2.35)
    for (const [x, ry] of [[3.96, Math.PI / 2], [-3.96, -Math.PI / 2]]) C.scritta('Saxner', `Seggiovia 6 posti${C.quote}`, 4.6, x, 5.0, -0.2, ry)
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
    for (const [x, ry] of [[3.97, Math.PI / 2], [-3.97, -Math.PI / 2]]) C.scritta('Wasserfalleralm', `Seggiovia 4 posti${C.quote}`, 4.2, x, 4.82, 0, ry)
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
    for (const x of [-5.6, 5.2]) C.G.add(rete([[x, -9], [x, 16]], '#d8261c', 2.1))
    const stacc = []; for (const x of [-6.3, 5.9]) { for (let z = -9; z <= 16; z += 2.5) stacc.push([cil(0.085, 0.1, 1.2, 12), x, 0.55, z]); for (const y of [0.55, 0.95]) stacc.push([cil(0.055, 0.055, 25.2, 10), x, y, 3.5, Math.PI / 2]) }
    C.add(stacc, C.legno)
    for (const [x, ry] of [[4.66, Math.PI / 2], [-4.66, -Math.PI / 2]]) C.scritta('Ratschings-Jaufen', `Cabinovia 8 posti${C.quote}`, 6, x, 5.0, 0, ry)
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
let viaDi = null
/** Il paese dice dove passano le strade: lì il piazzale resta sotto, non copre l'asfalto. */
export const segnaStrade = (f) => { viaDi = f }
export function scarpata(quota, oggetto, w, z0, z1, neve) {
  const m = 10, g = new THREE.PlaneGeometry(2 * (w + m), z1 - z0 + 2 * m, 36, 48).rotateX(-Math.PI / 2).translate(0, 0, (z0 + z1) / 2), p = g.attributes.position
  const c = Math.cos(oggetto.rotation.y), s = Math.sin(oggetto.rotation.y), o = oggetto.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), X = o.x + x * c + z * s, Z = o.z - x * s + z * c, h = quota(X, Z) - o.y
    if (viaDi?.(X, Z)) { p.setY(i, h - 0.8); continue }
    const d = Math.hypot(Math.max(0, Math.abs(x) - w), Math.max(0, z0 - z, z - z1)), t = Math.min(1, d / m), k = t * t * (3 - 2 * t)
    const mosso = 0.14 * Math.sin(x * 0.9 + z * 0.4) * Math.sin(z * 0.7 - x * 0.3) * Math.min(1, d / 2)
    p.setY(i, h < 0 ? -0.05 * (1 - k) + (h - 0.5) * k + mosso : -0.05 - 0.6 * k)
  }
  g.computeVertexNormals(); const q = new THREE.Mesh(g, neve); q.receiveShadow = true; return q
}
const PIAZZALI = { 'Racines-Giovo': [7, -13, 17], Wasserfalleralm: [6.6, -11, 14] }
const NEVE = std(0xeef3fa, { roughness: 0.93 })

/** `capo` è 'valle' o 'monte' nel mondo aperto, che conosce anche le quote vere dei due capi. */
export function stazione(imp, capo) {
  const C = cantiere(); C.quote = imp.quote && capo ? ` · ${imp.quote[0]} – ${imp.quote[1]} m` : ''
  ;(STAZIONI[imp.nome] ?? STAZIONI.Enzian)(C)
  if (capo === 'valle' && imp.tipo !== 'cabinovia' && imp.posti > 3 && imp.nome !== 'Malga Calice') { const P = portale(imp.nome, `Seggiovia ${imp.posti} posti${imp.quote ? ` · ${imp.quote[0]} – ${imp.quote[1]} m` : ''}`); P.position.z = 13.6; C.G.add(P) }
  // la rete arancione che ripara le spalle della stazione
  if (imp.nome !== 'Racines-Giovo') for (const x of [-7.4, 9]) C.G.add(rete([[x, -13], [x, -4], [x, 5]], '#e8581c', 1.15))
  occludi(C.G)
  vita(C.G, imp)
  return C.G
}

/* Gli edifici accanto alle stazioni, con lato e misure presi dalle foto dal satellite e da Street View.
 * Le coordinate sono quelle della stazione: z negativa verso la linea. */
export const ANNESSI = {
  Enzian: { valle: { tipo: 'deposito', x: 17, z: 0, w: 20, d: 30, h: 5.2 } },
  'Racines-Giovo': { monte: { tipo: 'deposito', x: -18, z: 0, w: 22, d: 28, h: 5.6 }, valle: { tipo: 'partenza', x: 0, z: 27, w: 84, d: 18, h: 9 } },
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
  } else return partenza(C, D)
  C.add([[scatola(w + 0.1, 0.6, d + 0.1), x, 0.2, z]], C.cemento)
  C.add(vetri, C.vetro, false); C.add(scuri, C.scuro); C.add(telai, C.grigio, false)
  C.add([[scatola(w + 0.7, 0.4, d + 0.7, 0.1), x, h + 0.2, z]], C.scuro); C.add([[scatola(w + 0.2, 0.26, d + 0.2, 0.12), x, h + 0.5, z]], C.neve)
  occludi(C.G)
  return C.G
}

/** La partenza della cabinovia come nelle foto: zoccolo bianco, terrazza col parapetto di vetro, piano tutto vetrato,
 *  grande tetto piatto foderato di legno, bandiere e il chiosco a otto lati. Il davanti (+z) guarda la strada. */
function partenza(C, D) {
  // misure dal satellite: circa 85 m di fronte in tutto; a ovest (+x) l'ala col tetto a falde, il corpo vetrato a est
  const { d, z } = D, ala = 22, w = D.w - ala, x = D.x - ala / 2, davanti = z + d / 2
  const intonaco = std(0xe9e7e2, { roughness: 0.85 }), antracite = std(0x2a2e33, { roughness: 0.5, metalness: 0.5 })
  const cielo = std(0x6f93b3, { metalness: 0.8, roughness: 0.08, emissive: 0x243f5c, emissiveIntensity: 0.45 })
  const cristallo = new THREE.MeshStandardMaterial({ color: 0xbfd8e8, metalness: 0.4, roughness: 0.05, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false })
  const larice = [0xa9713f, 0x8f5f35, 0xba8550].map((c) => std(c, { roughness: 0.82 }))
  // zoccolo: intonaco, portoni scuri, finestre a nastro e le bacheche delle piste
  C.add([[scatola(w, 3.6, d, 0.05), x, 1.8, z], [scatola(w + 1.2, 0.45, d + 3.4, 0.08), x, 3.82, z + 1.6]], intonaco)
  const buio = [], luci = [], manifesti = [[], [], []]
  for (const [u, lu] of [[-26, 4.6], [-18.5, 4.2], [-12.8, 3.4], [15.5, 5.2], [23, 4.4]]) buio.push([scatola(lu, 2.7, 0.14), x + u, 1.35, davanti + 0.03])
  for (let u = -7.4; u <= 8; u += 1.55) luci.push([scatola(1.42, 2.3, 0.1), x + u, 1.45, davanti + 0.04])
  for (let k = 0; k < 3; k++) manifesti[k].push([scatola(2.5, 1.35, 0.06), x - 5 + k * 4.6, 2.75, davanti + 0.14])
  C.add(buio, antracite); C.add(luci, cielo, false)
  ;[0x2a7bc4, 0x3f8f5a, 0xd9e2ea].forEach((c, k) => C.add(manifesti[k], std(c, { roughness: 0.6 }), false))
  // piano alto, arretrato: tutto vetro con i montanti scuri; a un capo il rivestimento di larice
  const zc = z - 1.1, pd = d - 2.2, pw = w * 0.82, px = x - w * 0.09
  C.add([[scatola(pw, 3.3, pd, 0.03), px, 5.7, zc]], cielo)
  const montanti = []
  for (let u = -pw / 2; u <= pw / 2 + 0.01; u += pw / 24) for (const l of [-1, 1]) montanti.push([scatola(0.11, 3.3, 0.14), px + u, 5.7, zc + l * pd / 2])
  for (const y of [4.1, 6.5, 7.35]) for (const l of [-1, 1]) montanti.push([scatola(pw + 0.15, 0.12, 0.16), px, y, zc + l * pd / 2])
  C.add(montanti, antracite, false)
  const doghe = [[], [], []]
  for (let k = 0, u = x + w * 0.32; u < x + w / 2; u += 0.26, k++) doghe[(k * 7) % 3].push([scatola(0.22, 3.3, pd + 0.1), u + 0.12, 5.7, zc])
  doghe.forEach((q, i) => C.add(q, larice[i]))
  // parapetto della terrazza: lastre di vetro e corrimano d'acciaio
  const zp = davanti + 3.0, lastre = [], ferri = []
  for (let u = -w / 2 - 0.3; u < w / 2 + 0.2; u += 2.3) { lastre.push([new THREE.BoxGeometry(2.2, 0.95, 0.04), x + u + 1.1, 4.6, zp]); ferri.push([scatola(0.06, 1.1, 0.08), x + u, 4.6, zp]) }
  ferri.push([scatola(w + 1.2, 0.09, 0.12), x, 5.14, zp])
  C.add(ferri, C.grigio, false); C.add(lastre, cristallo, false)
  // il tetto: lastra che sporge, bordo scuro, sotto le doghe di legno, sopra poca neve; davanti le colonne sottili
  const tw = w * 0.9, tx = x - w * 0.06, zt = z + 0.7
  C.add([[scatola(tw, 0.5, d + 3.6, 0.08), tx, 7.95, zt]], antracite)
  const sotto = [[], [], []]
  for (let k = 0, u = -tw / 2 + 0.2; u < tw / 2 - 0.2; u += 0.42, k++) sotto[(k * 5) % 3].push([scatola(0.36, 0.08, d + 3.3), tx + u, 7.66, zt])
  sotto.forEach((q, i) => C.add(q, larice[i], false))
  C.add([[scatola(tw - 1.4, 0.2, d + 2.2, 0.09), tx, 8.3, zt]], C.neve)
  const colonne = []; for (let u = -tw / 2 + 1; u <= tw / 2 - 1; u += (tw - 2) / 5) colonne.push([cil(0.11, 0.11, 3.7, 12), tx + u, 5.85, zt + (d + 3.6) / 2 - 0.5])
  C.add(colonne, C.grigio)
  // il lucernario tondo sul tetto
  const cupola = new THREE.SphereGeometry(2.3, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.55, 1)
  C.add([[cupola, x + w * 0.16, 8.35, z - 0.5]], C.vetro, false); C.add([[cil(2.42, 2.55, 0.35, 24), x + w * 0.16, 8.45, z - 0.5]], C.grigio)
  // le bandiere in fila sul bordo del tetto
  const aste = [], teli = []
  for (let k = 0; k < 8; k++) { const u = x - w * 0.42 + k * 2.1; aste.push([cil(0.045, 0.055, 3.4, 8), u, 9.9, davanti + 1.4]); teli.push([new THREE.BoxGeometry(0.72, 2.1, 0.03), u + 0.4, 10.4, davanti + 1.4]) }
  C.add(aste, C.grigio)
  ;[0xc9262e, 0x1f62b0, 0xf2f2ee, 0x2e8b4f, 0xf0b21c, 0xc9262e, 0x2a9fc4, 0xf2f2ee].forEach((c, k) => C.add([teli[k]], std(c, { roughness: 0.75, side: THREE.DoubleSide })))
  // il chiosco a otto lati sulla terrazza, con la guglia
  const kx = x - w * 0.38, kz = davanti + 0.6, pali = []
  for (let k = 0; k < 8; k++) { const a = (k + 0.5) * Math.PI / 4; pali.push([cil(0.09, 0.09, 2.7, 8), kx + Math.sin(a) * 2.5, 5.4, kz + Math.cos(a) * 2.5]) }
  C.add(pali, larice[1]); C.add([[cil(2.55, 2.55, 1.05, 8), kx, 4.55, kz]], larice[0]); C.add([[cil(2.3, 2.3, 1.5, 8), kx, 5.8, kz]], C.vetro, false)
  C.add([[cil(0.55, 3.25, 1.7, 8), kx, 7.55, kz]], std(0x6b3b28, { roughness: 0.8 })); C.add([[cil(0.5, 0.62, 0.9, 8), kx, 8.8, kz]], intonaco)
  C.add([[cil(0.02, 0.66, 2.2, 8), kx, 10.35, kz]], std(0x6b3b28, { roughness: 0.8 })); C.add([[cil(0.035, 0.035, 0.9, 6), kx, 11.8, kz]], C.grigio)
  // la scala per la terrazza, a est
  const gradini = []; for (let k = 0; k < 17; k++) gradini.push([scatola(3.4, 0.24, 0.4), x - w / 2 - 2.4, 0.12 + k * 0.235, davanti + 8.4 - k * 0.4])
  C.add(gradini, C.cemento); C.add([[scatola(3.6, 0.3, 3.4, 0.05), x - w / 2 - 2.3, 3.9, davanti + 0.5]], intonaco)
  // l'ala a ovest: la casa col tetto a falde, piano terra chiaro e sopra legno con le finestre
  const ax = x + w / 2 + ala / 2, ad = d + 2
  C.add([[scatola(ala, 3.4, ad, 0.05), ax, 1.7, z]], intonaco); C.add([[scatola(ala - 0.3, 3.6, ad - 0.3, 0.05), ax, 5.2, z]], larice[1])
  const finestre = [], cornici = []
  for (const l of [-1, 1]) for (const y of [1.8, 5.3]) for (let u = -ala / 2 + 2; u <= ala / 2 - 2; u += 3) { finestre.push([scatola(1.3, 1.5, 0.1), ax + u, y, z + l * (ad / 2 + 0.02)]); cornici.push([scatola(1.55, 1.75, 0.07), ax + u, y, z + l * ad / 2]) }
  C.add(cornici, intonaco, false); C.add(finestre, C.vetro, false)
  const pend = 0.36, mezza = ad / 2 + 1.1, falda = mezza / Math.cos(pend), alto = 7.0 + Math.tan(pend) * mezza
  const tetto = std(0x6a4a38, { roughness: 0.8 })
  for (const l of [-1, 1]) C.add([[new THREE.BoxGeometry(ala + 1.6, 0.28, falda), ax, (7.0 + alto) / 2, z + l * mezza / 2, l * pend, 0, 0]], tetto)
  for (const l of [-1, 1]) C.add([[new THREE.BoxGeometry(ala + 1.2, 0.14, falda * 0.62), ax, (7.0 + alto) / 2 + Math.tan(pend) * mezza * 0.19 + 0.22, z + l * mezza * 0.31, l * pend, 0, 0]], C.neve)
  const timpano = new THREE.Shape([new THREE.Vector2(-ad / 2, 0), new THREE.Vector2(ad / 2, 0), new THREE.Vector2(0, Math.tan(pend) * ad / 2)])
  for (const l of [-1, 1]) C.add([[new THREE.ExtrudeGeometry(timpano, { depth: 0.2, bevelEnabled: false }).translate(0, 0, -0.1), ax + l * (ala / 2 - 0.2), 7.0, z, 0, Math.PI / 2, 0]], larice[0])
  // davanti: il piazzale pulito, il torrente fra i sassi e il ponte con la ringhiera
  const zf = davanti + 11, lungo = D.w + 30, sassi = [[], []]
  C.add([[new THREE.BoxGeometry(D.w + 14, 0.6, 7), D.x, 0.1, davanti + 3.8]], std(0x6b6f76, { roughness: 0.95, transparent: true, opacity: 0.97 }), false)
  C.add([[new THREE.BoxGeometry(lungo, 0.6, 4.2), D.x, 0.19, zf]], std(0x2f6f8c, { roughness: 0.15, metalness: 0.3, transparent: true, opacity: 0.95 }), false)
  for (let u = -lungo / 2, k = 0; u < lungo / 2; u += 0.85, k++) for (const l of [-1, 1]) {
    const r = 0.3 + 0.35 * Math.abs(Math.sin(k * 7.3 + l)), g = new THREE.IcosahedronGeometry(r, 0).scale(1.2, 0.7, 1)
    sassi[(k + (l > 0 ? 0 : 1)) % 3 ? 0 : 1].push([g, D.x + u, 0.4 + r * 0.3, zf + l * (2.3 + 0.3 * Math.sin(k * 3.1)), 0, k, 0])
  }
  C.add(sassi[0], std(0x79766e, { roughness: 1, flatShading: true })); C.add(sassi[1], C.neve)
  const bx = x - w * 0.3, ringhiera = []
  C.add([[scatola(4.6, 0.3, 6.4, 0.05), bx, 0.5, zf]], C.cemento)
  for (const l of [-1, 1]) { for (let v = -3; v <= 3; v += 1) ringhiera.push([scatola(0.07, 1.05, 0.07), bx + l * 2.2, 1.15, zf + v]); ringhiera.push([scatola(0.1, 0.09, 6.4), bx + l * 2.2, 1.7, zf]) }
  C.add(ringhiera, C.grigio)
  C.scritta('Ratschings-Jaufen', 'Cabinovia · Scuola sci · Biglietti', 10.5, x + w * 0.22, 3.86, davanti + 3.34, 0)
  C.scritta('Ski School · Ratschings Racines', 'Scuola sci e snowboard', 8, px, 5.6, zc - pd / 2 - 0.12, Math.PI)
  // il totem col nome all'ingresso del piazzale
  const tx0 = bx + 6
  C.add([[scatola(0.5, 6.2, 0.5, 0.05), tx0, 3.1, davanti + 7]], C.grigio); C.add([[scatola(3.6, 2.1, 0.3, 0.12), tx0, 6.4, davanti + 7]], intonaco)
  for (const l of [-1, 1]) C.scritta('Racines-Giovo', 'Ratschings · 1.300 – 2.150 m', 3.4, tx0, 6.4, davanti + 7 + l * 0.17, l > 0 ? 0 : Math.PI)
  C.add([[scatola(D.w + 0.1, 0.6, d + 0.1), D.x, 0.2, z]], C.cemento)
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
      acciaio: std(0x9aa4ae, { metalness: 0.65, roughness: 0.42 }), nero: std(0x171b20),
      pilone: std(0xffffff, { vertexColors: true, metalness: 0.6, roughness: 0.42 }), veicoli: materialiVeicoli(),
      materasso: std(0xc9311f, { roughness: 0.85 }), arancio: std(0xe8641a, { roughness: 0.8 }),
      fune: std(0xffffff, { map: trefoli(), metalness: 0.6, roughness: 0.38 }),
      cabina: std(0x16262f, { roughness: 0.05, metalness: 0.75, transparent: true, opacity: 0.62, side: THREE.DoubleSide, depthWrite: false }),
    }
    this.m.funeSottile = materialeFune(this.m.fune)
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
      imp.vicini = [ist0(G.fusto, M.pilone, true), ist0(G.materasso, /Saxner|Rinneralm/.test(imp.nome) ? M.arancio : M.materasso, true)]
      imp.teste = ist0(G.testa, M.pilone, false)
      imp.lontani = ist0(G.lontano, M.acciaio, false)
      imp.basi = interni.map(([s, y]) => [s, new THREE.Matrix4().makeTranslation(this.x(imp, s), y - ALTO - 0.15, -s), new THREE.Matrix4().makeTranslation(this.x(imp, s), y, -s)])
      // le funi, continue da un capo all'altro
      for (const [dx, dy, r] of [[-DIST, 0, 0.034], [DIST, 0, 0.034], [0, 1.72, 0.012]]) {
        let linea = []
        const chiudi = () => { if (linea.length > 1) for (const g of tubi(linea, r, 1e9)) { const f = new THREE.Mesh(g, M.funeSottile); f.userData.mio = true; f.frustumCulled = false; this.gruppo.add(f) } linea = [] }
        for (let i = 0; i < imp.piloni.length - 1; i++) {
          const [a0, ya] = imp.piloni[i], [a1, yb] = imp.piloni[i + 1], n = Math.max(2, Math.ceil((a1 - a0) / 5))
          if (dy && (inStazione(a0) || inStazione(a1))) { chiudi(); continue }
          for (let k = linea.length ? 1 : 0; k <= n; k++) { const s = a0 + (a1 - a0) * k / n; linea.push(new THREE.Vector3(this.x(imp, s) + dx, (dy ? ya + (yb - ya) * k / n - 0.01 * (a1 - a0) * 4 * (k / n) * (1 - k / n) : this.y(imp, s)) + dy, -s)) }
        }
        chiudi()
      }
      for (const [s, , verso] of capi) { const S = stazione(imp), x = this.x(imp, s); S.position.set(x, altezza(x, -s) - 0.2, -s); S.rotation.y = verso > 0 ? 0 : PI; S.traverse((q) => { q.userData.mio = true }); this.gruppo.add(S)
        const piazzale = scarpata(altezza, S, ...(PIAZZALI[imp.nome] ?? [6.6, -10.5, 14]), NEVE); piazzale.position.copy(S.position); piazzale.rotation.y = S.rotation.y; piazzale.userData.mio = true; this.gruppo.add(piazzale) }
      // veicoli
      const n = 30, ist = (geo, mat, ombra = false) => { const o = new THREE.InstancedMesh(geo, mat, n); o.frustumCulled = false; o.castShadow = ombra; o.count = 0; this.gruppo.add(o); return o }
      const V = M.veicoli
      imp.gente = []; imp.cupole = []
      if (imp.tipo === 'cabinovia') {
        const F = this.forme('cabina', cabina), T = this.forme('targa', targaCabina)
        imp.veicoli = [ist(F.ferro, V.ferro), ist(F.guscio, V.scocca, true), ist(F.vetro, M.cabina), ist(F.nero, V.sedile), ist(T.g, T.m)]
        folla().then((F) => imp.gente.push(ist(this.forme('gc', () => ({ g: genteCabina(F) })).g, materialeGente))).catch((e) => console.warn('[folla]', e))
      } else {
        const F = this.forme('s' + imp.posti + imp.nome, () => seggiola(imp.posti, imp.nome))
        imp.veicoli = [ist(F.telaio, V.ferro, true), ist(F.sedili, V.sedile)]
        if (F.vetro) imp.cupole = [ist(F.vetro, V.cupola(F.stile)), ist(F.bordo, V.ferro)]
        imp.gente.push(ist(this.forme('sci' + imp.posti, () => ({ g: sciSeduti(imp.posti) })).g, V.ferro))
        folla().then((F) => imp.gente.push(ist(this.forme('g' + imp.posti, () => ({ g: genteSeduta(F, imp.posti) })).g, materialeGente))).catch((e) => console.warn('[folla]', e))
      }
      this.lista.push(imp)
    }
  }

  /** Fa girare le funi: a destra si sale, a sinistra si scende. Solo i veicoli vicini. */
  muovi(s0, t) {
    const M = new THREE.Matrix4(), A = new THREE.Matrix4(), C = new THREE.Matrix4()
    for (const imp of this.lista) {
      // piloni interi solo vicino allo sciatore, sagome più in là
      let v = 0, f = 0
      for (const [s, m, testa] of imp.basi) {
        if (s > s0 - 50 && s < s0 + 130) { for (const o of imp.vicini) o.setMatrixAt(v, m); imp.teste.setMatrixAt(v, testa); v++ } else if (s > s0 - 250 && s < s0 + 600) imp.lontani.setMatrixAt(f++, m)
      }
      for (const o of [...imp.vicini, imp.teste]) { o.count = v; o.instanceMatrix.needsUpdate = true }
      imp.lontani.count = f; imp.lontani.instanceMatrix.needsUpdate = true
      let n = 0, g = 0
      for (const lato of [1, -1]) {
        const fase = ((t * 2.3 * -lato) % TRA + TRA) % TRA
        for (let s = Math.floor((s0 - 40) / TRA) * TRA + fase; s < s0 + 240 && n < 30; s += TRA) {
          if (s < imp.da + 3 || s > imp.a - 3) continue
          M.makeRotationY(lato > 0 ? 0 : Math.PI); M.setPosition(this.x(imp, s) + lato * DIST, this.y(imp, s), -s)
          for (const o of imp.veicoli) o.setMatrixAt(n, M)
          // chi sale è seduto in seggiola; chi scende è quasi sempre vuoto
          const pieno = lato > 0 && s < s0 + 100 && Math.abs(Math.floor((s - fase) / TRA)) % 3 !== 0
          if (imp.cupole.length) { cupolaMondo(C, M, A, pieno); for (const o of imp.cupole) o.setMatrixAt(n, C) }
          n++
          if (pieno) { for (const o of imp.gente) o.setMatrixAt(g, M); g++ }
        }
      }
      for (const o of [...imp.veicoli, ...imp.cupole]) { o.count = n; o.instanceMatrix.needsUpdate = true }
      for (const o of imp.gente) { o.count = g; o.instanceMatrix.needsUpdate = true }
    }
  }
}

/** La cupola gira attorno al suo perno: alzata sopra chi è seduto, abbassata sulle seggiole vuote. */
export function cupolaMondo(out, veicolo, appoggio, alzata) {
  if (!alzata) return out.copy(veicolo)
  appoggio.makeRotationX(ALZATA)
  const p = PERNO.clone().applyMatrix4(appoggio); appoggio.setPosition(PERNO.x - p.x, PERNO.y - p.y, PERNO.z - p.z)
  return out.multiplyMatrices(veicolo, appoggio)
}
