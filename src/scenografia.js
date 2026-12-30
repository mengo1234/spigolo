// Le cose delle missioni come si vedono: porte, torce e buio, la slitta, la festa sulla pista, il camoscio, la rastrelliera, il traguardo,
// la valanga, le palle di neve, e la colonna di luce sopra chi ha qualcosa da chiederti. Legge le liste che fa imprese.js e non decide niente.
import * as THREE from 'three'
import { arco, fondi, metti, scatola, stampa, tinto, tubo } from './oggetti.js'
import { cosa, MATCOSE } from './attori.js'
import { folla, materialeGente } from './folla.js'
import { platea } from './gente-impianti.js'
import { Nevischio } from './nevischio.js'
import { Slavina } from './slavina.js'
import { Notturna } from './notturna.js'
import { posto } from './comparse.js'
import { figuraScelta } from './figure.js'
import { disegnaSegno, segnoDi } from './segno-persona.js'
import { FAI, MUOVI, raffica, scotch } from './scenografia-storie.js'

const limita = (x, a, b) => Math.min(b, Math.max(a, x)), SU = new THREE.Vector3(0, 1, 0), N = new THREE.Vector3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), M4 = new THREE.Matrix4(), P3 = new THREE.Vector3(), S3 = new THREE.Vector3()
const alone = () => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c) }

// ───────── forme
const FORME = {
  /** Un palo snodato col telo: due fanno una porta. */
  palo: (c) => fondi([tubo([0, 0, 0], [0, 1.75, 0], 0.017, c), tinto(new THREE.CylinderGeometry(0.03, 0.03, 0.16, 8).translate(0, 0.07, 0), '#1a1f29')]),
  telo: (c) => { const g = new THREE.PlaneGeometry(0.72, 0.5, 6, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.05 * Math.sin((p.getX(i) + 0.36) * 4.3)); g.computeVertexNormals(); const a = g.clone(); a.index.array.reverse(); const n = a.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); return fondi([tinto(g.translate(0, 0, 0.004), c), tinto(a.translate(0, 0, -0.004), c)]) },
  /** I paletti del cavo: bassi, neri, con la fascia che si vede da lontano. Mai rossi e senza telo: questa non è una gara. */
  paletto: () => fondi([tubo([0, -0.1, 0], [0, 1.05, 0], 0.022, '#1f242c', 8), tinto(new THREE.CylinderGeometry(0.045, 0.045, 0.4, 10).translate(0, 0.82, 0), '#ff6a00'), tinto(new THREE.CylinderGeometry(0.048, 0.048, 0.1, 10).translate(0, 0.82, 0), '#14181f')]),
  /** Il palo che ascolta la neve, quello della Valquieta: tubo grigio, cassetta, pannellino e antenna. */
  sonda: () => fondi([tubo([0, -0.2, 0], [0, 2.3, 0], 0.045, '#8f9aa8', 12), scatola(0.34, 0.46, 0.2, '#3b2f45', [0, 1.38, 0.12]), scatola(0.26, 0.13, 0.02, '#cfd8e2', [0, 1.47, 0.225]), scatola(0.44, 0.03, 0.34, '#1b2a3f', [0, 2.2, 0.1], [0.6, 0, 0]), tubo([0, 2.3, 0], [0, 2.85, 0], 0.009, '#1f242c', 6), tinto(new THREE.CylinderGeometry(0.075, 0.075, 0.12, 12).translate(0, 0.12, 0), '#1f242c')]),
  torcia: () => fondi([tubo([0, -0.1, 0], [0, 1.25, 0], 0.024, '#6b4526', 8), tinto(new THREE.CylinderGeometry(0.052, 0.034, 0.2, 10).translate(0, 1.32, 0), '#3a2a1c')]),
  /** La barella a slitta del soccorso: guscio arancio, imbottitura, stanghe davanti. */
  slitta() {
    const s = new THREE.Shape(); s.moveTo(-0.34, 0.26); s.quadraticCurveTo(-0.36, 0.02, -0.2, 0); s.lineTo(0.2, 0); s.quadraticCurveTo(0.36, 0.02, 0.34, 0.26); s.lineTo(0.3, 0.26); s.quadraticCurveTo(0.31, 0.06, 0.18, 0.045); s.lineTo(-0.18, 0.045); s.quadraticCurveTo(-0.31, 0.06, -0.3, 0.26)
    const g = new THREE.ExtrudeGeometry(s, { depth: 2, bevelEnabled: false, curveSegments: 10, steps: 20 }), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), k = limita((z - 1.55) / 0.45, 0, 1); p.setY(i, p.getY(i) + 0.24 * k * k); p.setX(i, p.getX(i) * (1 - 0.32 * k * k)) } g.computeVertexNormals(); g.translate(0, 0.02, -1)
    const P = [tinto(g, '#e8641c'), scatola(0.5, 0.09, 1.55, '#2b3a55', [0, 0.1, -0.1]), scatola(0.46, 0.1, 0.34, '#d8dde5', [0, 0.17, -0.72])]
    for (const l of [-1, 1]) P.push(tubo([l * 0.27, 0.3, 0.86], [l * 0.24, 0.78, 2.75], 0.019, '#c9d1dc', 8), tubo([l * 0.3, 0.03, -0.9], [l * 0.3, 0.03, 0.8], 0.02, '#aeb8c6', 6), scatola(0.05, 0.025, 1.7, '#f2d21f', [l * 0.335, 0.275, -0.12]))
    P.push(tubo([-0.24, 0.78, 2.75], [0.24, 0.78, 2.75], 0.019, '#c9d1dc', 8)); return fondi(P)
  },
  rastrelliera() {
    const P = [tubo([-1.2, 0.75, 0], [1.2, 0.75, 0], 0.04, '#7a5230', 8), tubo([-1.2, 0.2, 0.25], [1.2, 0.2, 0.25], 0.035, '#7a5230', 8)]; for (const x of [-1.15, 1.15]) P.push(tubo([x, 0, -0.3], [x, 0.8, 0.02], 0.045, '#5d3d24', 8), tubo([x, 0, 0.4], [x, 0.8, -0.02], 0.045, '#5d3d24', 8))
    const sci = (x, c, d) => { for (const k of [-0.05, 0.05]) P.push(scatola(0.068, 1.72, 0.016, c, [x + k, 0.88, 0.1], [-0.13, 0, 0]), scatola(0.068, 0.3, 0.018, d, [x + k, 1.52, 0.017], [-0.13, 0, 0]), scatola(0.05, 0.2, 0.06, '#1a1f29', [x + k, 0.8, 0.13], [-0.13, 0, 0])) }
    sci(-0.8, '#2f6fae', '#f4f7fb'); sci(-0.35, '#23262c', '#e8641c'); sci(0.15, '#f4f1e8', '#d7a62e'); sci(0.75, '#8a2f6a', '#ffd21f'); return fondi(P)
  },
  cassa: () => fondi([scatola(0.62, 0.34, 0.4, '#1f242c', [0, 0.2, 0]), scatola(0.64, 0.05, 0.42, '#c9d1dc', [0, 0.27, 0]), scatola(0.2, 0.05, 0.06, '#d8dbe0', [0, 0.4, 0]), tinto(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 14).rotateX(Math.PI / 2).translate(0.18, 0.2, 0.205), '#22c1a3')]),
  /** Il baracchino di Greta: una slitta con una pentola, la tenda a righe e il camino. */
  baracchino() {
    const P = [scatola(2.3, 0.95, 1.15, '#8a5a33', [0, 0.85, 0]), scatola(2.5, 0.08, 1.4, '#c49a63', [0, 1.36, 0])]; for (let k = -5; k <= 5; k++) P.push(scatola(0.02, 0.92, 0.02, '#6b4526', [k * 0.21, 0.85, 0.585]))
    for (const l of [-1, 1]) { P.push(tubo([l * 0.95, 0.08, -0.75], [l * 0.95, 0.08, 0.95], 0.045, '#5d3d24', 8), tubo([l * 0.95, 0.08, 0.95], [l * 0.95, 0.5, 1.35], 0.045, '#5d3d24', 8)); for (const z of [-0.45, 0.45]) P.push(tubo([l * 0.95, 0.08, z], [l * 0.95, 0.42, z], 0.04, '#5d3d24', 6), tubo([l * 1.12, 1.36, z], [l * 1.12, 2.3, z], 0.03, '#5d3d24', 6)) }
    for (let k = 0; k < 9; k++) P.push(scatola(0.29, 0.03, 1.75, k % 2 ? '#f4efe2' : '#2f5d50', [-1.16 + k * 0.29, 2.42, 0], [0.13, 0, 0]), scatola(0.29, 0.2, 0.02, k % 2 ? '#f4efe2' : '#2f5d50', [-1.16 + k * 0.29, 2.2, 0.87]))
    P.push(tinto(new THREE.CylinderGeometry(0.27, 0.24, 0.34, 20).translate(-0.4, 1.56, -0.05), '#33383f'), tinto(new THREE.CylinderGeometry(0.255, 0.255, 0.02, 20).translate(-0.4, 1.725, -0.05), '#c9862e'), tubo([-0.32, 1.6, 0], [-0.1, 2.02, 0.1], 0.014, '#d8dbe0', 6)); for (let k = 0; k < 4; k++) P.push(tinto(new THREE.CylinderGeometry(0.075, 0.05, 0.075, 12).translate(0.25 + k * 0.2, 1.44, 0.3 - 0.1 * (k % 2)), ['#c0392b', '#f1ead8', '#2f5d50', '#d9b45a'][k]))
    return fondi(P)
  },
}
/** Il camoscio: corpo, zampe che camminano, collo che si alza quando ti sente. */
function camoscio() {
  const pelo = '#5b3d28', scuro = '#2c1e16', chiaro = '#d9c3a0', corpo = new THREE.Group(), uovo = (rx, ry, rz, c, dove, giro) => tinto(metti(new THREE.SphereGeometry(1, 22, 16).scale(rx, ry, rz), dove, giro), c)
  const tronco = fondi([uovo(0.17, 0.205, 0.4, pelo, [0, 0.82, 0]), uovo(0.165, 0.215, 0.22, pelo, [0, 0.8, 0.24]), uovo(0.175, 0.2, 0.22, pelo, [0, 0.84, -0.25]), uovo(0.12, 0.05, 0.34, chiaro, [0, 0.645, 0]), uovo(0.035, 0.03, 0.42, scuro, [0, 1.015, -0.02]), uovo(0.045, 0.07, 0.05, scuro, [0, 0.9, -0.45], [0.5, 0, 0]), uovo(0.1, 0.12, 0.05, chiaro, [0, 0.8, -0.425])])
  const collo = new THREE.Group(); collo.position.set(0, 0.9, 0.34)
  const P = [metti(new THREE.CylinderGeometry(0.075, 0.13, 0.42, 16), [0, 0.15, 0.1], [0.55, 0, 0]), ].map((g) => tinto(g, pelo)); P.push(uovo(0.075, 0.08, 0.1, pelo, [0, 0.36, 0.23]), uovo(0.052, 0.055, 0.13, chiaro, [0, 0.31, 0.33], [0.35, 0, 0]), uovo(0.03, 0.028, 0.03, scuro, [0, 0.285, 0.45]))
  for (const l of [-1, 1]) { P.push(uovo(0.02, 0.026, 0.11, scuro, [l * 0.056, 0.345, 0.3], [0.32, l * 0.12, 0]), uovo(0.012, 0.014, 0.012, '#0a0705', [l * 0.068, 0.375, 0.285]), uovo(0.022, 0.075, 0.03, pelo, [l * 0.1, 0.43, 0.17], [-0.3, 0, -l * 0.75]))
    const c = new THREE.CatmullRomCurve3([[0.03, 0.42, 0.22], [0.036, 0.53, 0.235], [0.042, 0.62, 0.215], [0.046, 0.655, 0.165], [0.048, 0.63, 0.13]].map(([x, y, z]) => new THREE.Vector3(l * x, y, z))), g = new THREE.TubeGeometry(c, 16, 0.0125, 8), p = g.attributes.position, w = new THREE.Vector3(); for (let i = 0; i <= 16; i++) { const o = c.getPointAt(i / 16), r = 1 - 0.75 * (i / 16) ** 2; for (let j = 0; j <= 8; j++) { const k = i * 9 + j; w.fromBufferAttribute(p, k).sub(o).multiplyScalar(r).add(o); p.setXYZ(k, w.x, w.y, w.z) } } g.computeVertexNormals(); P.push(tinto(g, '#17110d')) }
  collo.add(fondi(P)); const zampe = [[-0.09, 0.27], [0.09, 0.27], [-0.1, -0.29], [0.1, -0.29]].map(([x, z], i) => { const g = new THREE.Group(); g.position.set(x, 0.74, z); const d = i > 1 ? -0.06 : 0; g.add(fondi([tubo([0, 0.02, 0], [0, -0.36, d], i > 1 ? 0.05 : 0.038, pelo, 10), tubo([0, -0.34, d], [0, -0.7, 0], 0.021, scuro, 8), uovo(0.028, 0.03, 0.04, '#100b08', [0, -0.72, 0.012])])); return g })
  corpo.add(tronco, collo, ...zampe); corpo.userData = { collo, zampe, k: 0 }; return corpo
}

const CODA = 10 // in quanti pezzetti si piega il cavo fra la neve e il fianco
export class Scenografia {
  constructor(mondo) { this.mondo = mondo; this.G = new THREE.Group(); this.G.name = 'missioni'; mondo.scena.add(this.G); { const f = mondo.aggiorna.bind(mondo); mondo.aggiorna = (camera, dove, t) => { f(camera, dove, t); this.krampus?.fotogramma(camera, dove, t) } } this.notturna = new Notturna(mondo); this.fatte = new Map(); this.forme = {}; this.palle = []; this.fumo = new Nevischio(this.G, mondo, 160); this.t = 0; this.fari = []; this.notte = 0; this.tex = alone(); this.provini() }
  /** Cavo, lucina e segno nascono già con la montagna, nascosti: così la scheda grafica li prepara dietro il sipario. Fatti al momento, la guardia (src/guardia.js) li teneva invisibili per un bel pezzo. */
  provini() { this.matCavo = new THREE.MeshStandardMaterial({ color: '#ff5a00', roughness: 0.6 }); const g = new THREE.Group(), spia = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffb52e' })); g.visible = false; g.add(this.filo(2), spia); this.G.add(g); this.faiFreccia() }
  filo(max) { const o = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 6), this.matCavo, max); o.count = 0; o.frustumCulled = false; o.castShadow = true; return o }
  segno(k) { return ((this.segni ??= {})[k] ??= Object.assign(new THREE.CanvasTexture(disegnaSegno(k)), { colorSpace: THREE.SRGBColorSpace })) }
  faiFreccia() { this.freccia = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.segno('segui'), depthWrite: false, depthTest: false, fog: false })); this.freccia.renderOrder = 12; /* davanti a tutto: se freni, chi ti guarda sta proprio dietro di te, e un fumetto o le monete coprivano il segno */ this.freccia.visible = false; this.G.add(this.freccia) }
  forma(nome, c) { const k = nome + (c ?? ''); return (this.forme[k] ??= FORME[nome](c)) }
  /** Un oggetto appoggiato sulla neve, dritto o inclinato come il pendio. */
  posa(o, x, z, rotta, piega = 0) { const M = this.mondo; o.position.set(x, M.altezza(x, z), z); if (piega) { const e = 0.6; N.set(-(M.altezza(x + e, z) - M.altezza(x - e, z)) / (2 * e), 1, -(M.altezza(x, z + e) - M.altezza(x, z - e)) / (2 * e)).normalize(); Q.setFromUnitVectors(SU, N).multiply(Q2.setFromAxisAngle(SU, Math.PI - rotta)); o.quaternion.copy(Q) } else o.rotation.set(0, Math.PI - rotta, 0); return o }

  fai(c) {
    const g = new THREE.Group(), copia = (n, col) => { const o = this.forma(n, col).clone(); g.add(o); return o }
    if (c.tipo === 'porta' || c.tipo === 'arrivo') {
      const col = c.tipo === 'arrivo' ? '#1f9d55' : c.n % 2 ? '#2f6fd0' : '#d3231f', m = (c.tipo === 'arrivo' ? 11 : c.largo) / 2; for (const l of [-1, 1]) { const x = c.x - c.tz * l * m, z = c.z + c.tx * l * m; for (const u of [0, 0.72]) { const p = copia('palo', col); this.posa(p, x - c.tz * l * u, z + c.tx * l * u, c.rotta) } const t = copia('telo', col); this.posa(t, x - c.tz * l * 0.36, z + c.tx * l * 0.36, c.rotta); t.position.y += 1.38 }
    } else if (c.tipo === 'paletto') { c.aste = [-1, 1].map((l) => this.posa(copia('paletto'), c.x - c.tz * l * c.largo / 2, c.z + c.tx * l * c.largo / 2, c.rotta))
    } else if (c.tipo === 'sonda') { // la lucina dice com'è andata: ambra da leggere, verde timbrato, rosso saltato
      const o = this.posa(copia('sonda'), c.x, c.z, c.rotta + Math.PI); c.spia = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffb52e' })); c.spia.position.set(0, 1.68, 0.14); o.add(c.spia)
    } else if (c.tipo === 'cavo') { // il cavo che ti tiri dietro: una maglia sola, un pezzetto per ogni metro e mezzo
      c.filo = this.filo(c.max); c.pezzi = []; c.messi = 0; g.add(c.filo)
    } else if (c.tipo === 'torcia') {
      c.fuochi = []; const m = c.largo / 2; for (const l of [-1, 1]) { const x = c.x - c.tz * l * m, z = c.z + c.tx * l * m, p = copia('torcia'); this.posa(p, x, z, c.rotta); const f = new THREE.Sprite(this.matFuoco ??= this.notturna.tinta(new THREE.SpriteMaterial({ map: this.tex, blending: THREE.AdditiveBlending, depthWrite: false }), 1, 0.42, 0.08, 1.1)); f.position.set(x, p.position.y + 1.52, z); f.scale.set(0.42, 0.62, 1); const h = new THREE.Sprite(this.matAlone ??= this.notturna.tinta(new THREE.SpriteMaterial({ map: this.tex, blending: THREE.AdditiveBlending, depthWrite: false }), 1, 0.36, 0.07, 0.11)); h.position.copy(f.position); h.scale.set(4.6, 4.6, 1)
        const s = this.notturna.pozza(x, z); g.add(f, h, s); c.fuochi.push(f, h, s) }
    } else if (c.tipo === 'traguardo') { const solidi = [], teli = [], m = limita(c.largo / 2, 5, 9), q = [-1, 1].map((l) => this.mondo.altezza(c.x - c.tz * l * m, c.z + c.tx * l * m) - this.mondo.altezza(c.x, c.z)); arco({ solidi, teli }, { mezzo: m, alto: 5.8, piede: [q[1], q[0]], colore: '#b3161d', testo: 'RACINES', fondo: '#14181f' }); const o = new THREE.Group(); o.add(fondi(solidi)); if (teli.length) o.add(fondi(teli, stampa(), false)); this.posa(o, c.x, c.z, c.rotta); g.add(o) }
    else if (c.tipo === 'slitta') { c.piega = 1; copia('slitta'); if (c.vecchia) g.add(scotch()) } else if (c.tipo === 'rastrelliera') this.posa(copia('rastrelliera'), c.x, c.z, c.rotta, 1); else if (c.tipo === 'cassa') { this.posa(copia('cassa'), c.x, c.z, c.rotta + c.s, 1) }
    else if (c.tipo === 'camoscio') g.add(c.o = camoscio()); else if (c.tipo === 'baracchino') { this.posa(copia('baracchino'), c.x, c.z, c.rotta) }
    else if (c.tipo === 'pubblico') c.gente = this.pubblico(c); else if (FAI[c.tipo]) FAI[c.tipo](c, this, g)
    else return null
    this.G.add(g); return g
  }
  /** La gente della festa: tre facce, molte persone, una maglia sola per faccia. */
  balla(lista, G, muovi = true) {
    if (!this.F) { this.attesa ??= folla().then((F) => { this.F = F }); return null }
    const B = [0, 1, 3, 5].map((v, k, a) => { const chi = lista.filter((_, i) => i % a.length === k); if (!chi.length) return null; const o = new THREE.InstancedMesh(this.F.festaiolo(v, 1), materialeGente, chi.length); o.frustumCulled = false; o.castShadow = true; o.receiveShadow = true; G.add(o); return { o, chi } }).filter(Boolean), falso = new THREE.Mesh(); falso.geometry = B[0].o.geometry; falso.updateMorphTargets(); return { B, falso, muovi, segue: platea(G, lista) }
  }
  pubblico(c) { const L = []; for (let i = 0; i < 26; i++) { const l = (i % 2 ? 1 : -1) * (c.largo + 1.2 + (i % 5) * 0.75), s = -((i * 0.83) % 14), x = c.x - c.tz * l + c.tx * s, z = c.z + c.tx * l + c.tz * s; L.push({ x, z, rotta: Math.atan2(c.tz * Math.sign(l), c.tx * Math.sign(l)), n: i, fila: 1 }) } return L }
  anima(D, dt) {
    const b = this.t * 2.2, w = D.falso.morphTargetInfluences
    for (const { o, chi } of D.B) { chi.forEach((p, i) => { w.fill(0); const f = b + p.n * 0.37, a = 0.5 - 0.5 * Math.cos(f * Math.PI), hey = p.fila ? 0.5 + 0.5 * Math.sin(this.t * 3 + p.n) : Math.max(0, Math.sin(f * 0.5 - 1)) ** 3; w[0] = (1 - a) * (1 - hey); w[1] = hey; if (p.colpito) { p.colpito = Math.min(p.colpito + dt * 0.7, 3); const k = Math.min(1, (p.colpito - 1) * 4) * limita((3 - p.colpito) * 1.4, 0, 1); w[0] *= 1 - k; w[1] *= 1 - k; w[9] = k }
      p.h ??= this.mondo.altezza(p.x, p.z); p.alto = p.h + 0.05 * Math.abs(Math.sin(f * Math.PI)); p.giro = Math.PI - p.rotta + 0.4 * Math.sin(f); p.grande = 0.96 + 0.09 * ((p.n * 0.618) % 1); (p.w ??= new Float32Array(w.length)).set(w)
      o.setMorphAt(i, D.falso); o.setMatrixAt(i, M4.compose(P3.set(p.x, p.alto, p.z), Q.setFromAxisAngle(SU, p.giro), S3.setScalar(p.nuovo ? 1e-6 : p.grande))) }); o.instanceMatrix.needsUpdate = true; o.morphTexture.needsUpdate = true }
  }

  async oggetto(nome) { const o = new THREE.Mesh(cosa(nome), MATCOSE); o.castShadow = true; return o }

  // ───────── ogni fotogramma
  passo(dt, H, camera, d) {
    this.t += dt; const vive = new Set(), ballerini = []
    for (const c of H.cose) {
      if (c.tipo === 'ballerino') { ballerini.push(c); continue }
      const g0 = this.fatte.get(c), r = c.x === undefined ? 0 : Math.hypot(c.x - d.x, c.z - d.z); if (r > 260) { if (g0) g0.visible = false; continue }
      const g = g0 ?? this.fai(c); if (!g) continue; this.fatte.set(c, g); g.visible = true; vive.add(c)
      if (c.tipo === 'slitta') { this.posa(g, c.x, c.z, c.rotta, 1) }
      else if (MUOVI[c.tipo]) MUOVI[c.tipo](c, this, g, r)
      else if (c.tipo === 'cassa' && c.colpita) { g.position.y += dt * 3 * Math.max(0, 1 - c.colpita); g.rotation.y += dt * 3; c.colpita += dt; if (c.colpita > 1.8) g.visible = false }
      else if (c.tipo === 'camoscio') this.muovi(c, dt)
      else if (c.filo) this.stendi(c, d, camera)
      else if (c.aste) { for (let k = 0; k < 2; k++) { const u = c.giu?.[k]; if (u && u.k < 1) { u.k = Math.min(1, u.k + dt * 5); c.aste[k].quaternion.setFromAxisAngle(N.set(u.z, 0, -u.x), 1.42 * u.k * (2 - u.k)) } } } // chi lo prende lo corica, e lì resta
      else if (c.spia) c.spia.material.color.set(c.stato > 0 ? '#35d583' : c.stato < 0 ? '#ff3b30' : '#ffb52e')
      else if (c.fuochi) { const k = 0.85 + 0.15 * Math.sin(this.t * 23 + c.n) + 0.12 * Math.sin(this.t * 11.3 + c.n * 2), vista = c.stato ? 0.35 : 1; for (let i = 0; i < c.fuochi.length; i += 3) { c.fuochi[i].scale.set(0.42 * k * (0.5 + 0.5 * vista), 0.62 * (2 - k) * (0.5 + 0.5 * vista), 1); c.fuochi[i + 1].scale.setScalar(4.6 * k * vista); c.fuochi[i + 2].visible = !c.stato } }
      else if (c.tipo === 'porta' && c.stato && !c.segnata) { c.segnata = true; if (c.stato < 0) g.traverse((o) => { if (o.isMesh) o.material = this.spento ??= new THREE.MeshStandardMaterial({ color: 0x8a94a3, roughness: 0.9 }) }) }
      else if (c.gente) { if (!c.D) c.D = this.balla(c.gente, g); else if (r < 120) this.anima(c.D, dt) }
    }
    if (ballerini.length) { if (this.festaDi !== ballerini[0]) { this.pulisciFesta(); this.festaDi = ballerini[0]; this.gFesta = new THREE.Group(); this.G.add(this.gFesta) } if (!this.D) this.D = this.balla(ballerini, this.gFesta); else this.anima(this.D, dt) } else if (this.festaDi) this.pulisciFesta()
    for (const [c, g] of this.fatte) if (!vive.has(c) && !H.cose.includes(c)) { this.G.remove(g); if (c.D) { c.D.segue.togli(); for (const { o } of c.D.B) o.dispose() } if (c.fuochi) for (const f of c.fuochi) f.isMesh && f.geometry.dispose(); if (c.filo) { c.filo.geometry.dispose(); c.filo.dispose() } if (c.spia) { c.spia.geometry.dispose(); c.spia.material.dispose() } g.traverse((o) => { if (o.userData.suo) { o.geometry.dispose(); o.material.dispose(); o.dispose?.() } }); for (const m of c.fascio ?? []) m.geometry.dispose(); this.fatte.delete(c) }
    this.neve(dt, d); raffica(this, H.aria.bufera, dt, d); this.valanga(H.aria.valanga, dt, d); this.colonne(H, camera, d); this.fumo.passo(dt, d)
  }
  /** Il cavo: quello già posato resta sulla neve, l'ultimo pezzo sale fino alla vita di chi lo tira. Tutto arancio: a strisce era uguale ai paletti e sembrava un'asta. Da lontano si ingrossa quanto basta per non sparire. */
  stendi(c, d, camera) {
    const P = c.punti, M = this.mondo, Z = c.pezzi, a = this.capoA ??= new THREE.Vector3(), b = this.capoB ??= new THREE.Vector3(), e = camera.position
    const pezzo = (i, x0, y0, z0, x1, y1, z1) => { a.set(x0, y0, z0); b.set(x1, y1, z1); const l = a.distanceTo(b) || 0.001, q = Z[i] ??= { m: new THREE.Vector3(), g: new THREE.Quaternion(), l: 0 }; q.m.addVectors(a, b).multiplyScalar(0.5); q.g.setFromUnitVectors(SU, b.sub(a).divideScalar(l)); q.l = l + 0.02 }
    const F = this.capoF ??= new THREE.Vector3(), cx = Math.cos(d.rotta ?? 0), cz = Math.sin(d.rotta ?? 0) // esce dal fianco destro e resta di lato: in mezzo alle gambe sembrava un palo
    for (const p of P.slice(c.messi)) if (p.y === undefined) { const l = 0.42 + 0.13 * (1 - limita(c.tensione * 2, 0, 1)) * Math.sin((c.onda = (c.onda ?? 0) + 1.35)); p.fx = p.x + cx * l; p.fz = p.z + cz * l; /* lento si posa a onde, teso va dritto */ p.y = M.altezza(p.fx, p.fz) + 0.03 }
    for (; c.messi < P.length - 2 && c.messi < c.max - CODA - 1; c.messi++) { const p = P[c.messi], q = P[c.messi + 1]; pezzo(c.messi, p.fx, p.y, p.fz, q.fx, q.y, q.fz) }
    if (P.length) { // la coda: dalla neve al fianco, morbida, e più è tesa più è dritta
      const p = P[c.messi], tira = 1 + 2.4 * (1 - limita(c.tensione, 0, 1)), fi = (d.spigolo ?? 0) * 0.74 * Math.PI / 180, h = 0.86 - 0.35 * limita(((d.pieg ?? 45) - 45) / 60, 0, 1), l = Math.sin(fi) * h + 0.11 // il bacino si sposta con la piega, come in sciatore.js: la punta entra nella giacca, se no finiva a mezz'aria
      F.set(d.x + cx * l, (d.aria ? Math.max(d.y ?? 0, M.altezza(d.x, d.z)) : M.altezza(d.x, d.z)) + Math.cos(fi) * h + 0.08, d.z + cz * l) // d.y è la quota vera, non l'altezza dalla neve
      let x0 = p.fx, y0 = p.y, z0 = p.fz; for (let k = 1; k <= CODA; k++) { const u = k / CODA, x = p.fx + (F.x - p.fx) * u, z = p.fz + (F.z - p.fz) * u, y = Math.max(p.y + (F.y - p.y) * u ** tira, k < CODA ? M.altezza(x, z) + 0.03 : -1e9); pezzo(c.messi + k - 1, x0, y0, z0, x, y, z); x0 = x; y0 = y; z0 = z }
    }
    const n = c.filo.count = P.length ? c.messi + CODA : 0; for (let i = 0; i < n; i++) { const q = Z[i], k = limita(q.m.distanceTo(e) / 12, 1, 7); c.filo.setMatrixAt(i, M4.compose(q.m, q.g, S3.set(k, q.l, k))) }
    c.filo.instanceMatrix.needsUpdate = true; c.filo.material.emissive.setRGB(0.95 * limita(c.tensione * 1.3, 0, 1) * (0.6 + 0.4 * Math.sin(this.t * 12)), 0, 0) // teso: si accende di rosso e pulsa
  }
  pulisciFesta() { if (this.D) { this.D.segue.togli(); for (const { o } of this.D.B) o.dispose() } this.D = null; this.festaDi = null; if (this.gFesta) this.G.remove(this.gFesta); this.gFesta = null }
  muovi(c, dt) { const o = c.o, u = o.userData, fugge = c.fa === 'fugge', su = c.fa === 'bruca' ? 1 : 0; this.posa(o, c.x, c.z, c.rotta, 1); if (fugge) { o.rotation.y = Math.PI - Math.atan2(c.tx, -c.tz); o.position.y += 0.42 * Math.abs(Math.sin(this.t * 7.5)) } u.k += (su - u.k) * Math.min(1, dt * 4); u.collo.rotation.x = 1.5 * u.k + (fugge ? 0.25 : 0) + 0.05 * Math.sin(this.t * (su ? 6 : 1.3)); u.collo.rotation.y = c.fa === 'guarda' ? 0.5 * Math.sin(this.t * 0.7) : 0.1 * Math.sin(this.t * 0.4); u.zampe.forEach((z, i) => { z.rotation.x = fugge ? (i > 1 ? 1 : -1) * 0.8 * Math.sin(this.t * 15) : 0.06 * Math.sin(this.t * 0.8 + i * 2) }) }

  /** Una palla di neve da un punto a un altro. */
  tira(a, b, dopo = 0) { const m = new THREE.Mesh(cosa('palla'), MATCOSE); m.visible = false; this.G.add(m); this.palle.push({ m, a: a.clone(), b, t: -dopo, dura: 0.45 }) }
  neve(dt, d) { for (const q of this.palle) { q.t += dt; const u = q.t / q.dura; if (u < 0) continue; if (u >= 1) { this.G.remove(q.m); q.via = true; this.sbuffo(q.b) ; continue } q.m.visible = true; q.m.position.lerpVectors(q.a, q.b, u); q.m.position.y += 0.5 * Math.sin(Math.PI * u); q.m.rotation.x += dt * 14 } if (this.palle.some((q) => q.via)) this.palle = this.palle.filter((q) => !q.via) }
  sbuffo(p, n = 16) { for (let i = 0; i < n; i++) this.fumo.lancia(p.x, p.y, p.z, (Math.random() - 0.5) * 3, Math.random() * 2.4, (Math.random() - 0.5) * 3, i % 3 ? 0.16 : 0.4) }

  valanga(V, dt, d) {
    if (V && this.vDi !== V) { this.vDi = V; const via = V.via; const strada = { lunga: via.lunga, posto: (s, l) => posto(via, limita(s, 0, via.lunga), l) }; if (this.sl) this.sl.V = strada; else this.sl = new Slavina({ V: strada, G: this.G, altezza: (x, z) => this.mondo.altezza(x, z), mondo: this.mondo }); this.sl.quieta = 0; this.sl.o.visible = true }
    const S = this.sl; if (!S) return; if (V) { S.f = V.f; S.v = V.v; this.vS = { s: V.s, l: V.l, forza: V.forza ?? 0.3, sguardo: V.sguardo ?? 0 } } else if (this.vDi) { this.vDi = null; if (S.f !== null) S.quieta = 0.001 } if (S.f !== null) S.anima(this.t, dt, d, V ? this.vS : null)
  }

  /** Chi ha una storia da raccontarti si vede da lontano: una colonna di luce, e la figura sopra la testa. */
  colonne(H, camera, d) {
    let n = 0; const mostra = !H.storia.ora && !H.dialogo && H.attivo !== false && !d.fermo
    if (mostra) for (const g of H.storia.datori) {
      const r = Math.hypot(g.x - d.x, g.z - d.z); if (r > 1400 || n >= 6) continue; const f = (this.fari[n] ??= this.faro()); n++; const y = this.mondo.altezza(g.x, g.z), oro = g.storia, k = limita((r - 14) / 26, 0, 1); f.g.visible = true; f.g.position.set(g.x, y, g.z)
      f.raggio.material.color.set(oro ? '#ffb52e' : '#5fc8ff').multiplyScalar(2.2); f.raggio.material.opacity = 0.42 * k * limita(1.3 - r / 1400, 0.3, 1); f.raggio.rotation.y = Math.atan2(camera.position.x - g.x, camera.position.z - g.z); f.raggio.scale.set(1 + r / 240, 1 + r / 900, 1)
      if (f.di !== g.M.figura + oro) { f.di = g.M.figura + oro; this.disegna(f.segno.material, g.M.figura, oro) } const l = 0.62 + r * 0.02; f.segno.scale.set(l, l, 1); f.segno.position.y = (g.C.fa === 'seduto' ? 1.5 : 2.32) + l * 0.55 + 0.07 * Math.sin(this.t * 2.6)
    }
    for (let i = n; i < this.fari.length; i++) this.fari[i].g.visible = false
    this.punta(H, d)
  }
  /** Chi devi seguire, accompagnare o prendere ha una punta sopra la testa: rossa se ti sta guardando. */
  punta(H, d) {
    const t = H.storia.ora?.t, C = t && ['scorta', 'pedina', 'caccia', 'gara', 'fianco', 'raggiungi', 'passaggio', 'perdi', 'bufera', 'riprendi'].includes(t.q.tipo) ? t.C : null, r = C ? Math.hypot(C.x - d.x, C.z - d.z) : 0; if (!C || r > 400 || H.dialogo) { this.freccia.visible = false; return }
    const f = this.freccia, l = 0.55 + r * 0.028; f.visible = true; f.material.map = this.segno(segnoDi(t.q.tipo, C.scruta)); f.scale.set(l * 0.8, l, 1); f.position.set(C.x, (C.y ?? this.mondo.altezza(C.x, C.z)) + 2.1 + l * 0.5 + 0.06 * Math.sin(this.t * 5), C.z)
  }
  faro() {
    if (!this.texRaggio) { const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d'), a = x.createLinearGradient(0, 0, 64, 0); a.addColorStop(0, 'rgba(255,255,255,0)'); a.addColorStop(0.5, '#fff'); a.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = a; x.fillRect(0, 0, 64, 256); const b = x.createLinearGradient(0, 0, 0, 256); b.addColorStop(0, 'rgba(0,0,0,1)'); b.addColorStop(0.75, 'rgba(0,0,0,.1)'); b.addColorStop(1, 'rgba(0,0,0,.5)'); x.globalCompositeOperation = 'destination-out'; x.fillStyle = b; x.fillRect(0, 0, 64, 256); this.texRaggio = new THREE.CanvasTexture(c) }
    const g = new THREE.Group(), raggio = new THREE.Mesh(this.geoRaggio ??= new THREE.PlaneGeometry(1.5, 60).translate(0, 30, 0), new THREE.MeshBasicMaterial({ map: this.texRaggio, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })), c = document.createElement('canvas'); c.width = c.height = 128; const segno = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthWrite: false, fog: false })); segno.material.map.colorSpace = THREE.SRGBColorSpace
    g.add(raggio, segno); this.G.add(g); return { g, raggio, segno }
  }
  disegna(m, figura, oro) {
    const c = m.map.image, x = c.getContext('2d'); x.clearRect(0, 0, 128, 128); x.fillStyle = oro ? '#f0a21a' : '#2f86c9'; x.strokeStyle = '#fff'; x.lineWidth = 8; x.beginPath(); x.arc(64, 64, 57, 0, 7); x.fill(); x.stroke(); m.map.needsUpdate = true
    this.figura(figura).then((i) => { x.drawImage(i, 26, 26, 76, 76); m.map.needsUpdate = true })
  }
  async figura(n) { const i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent(figuraScelta(n).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" color="#fff" ')); await i.decode(); return i }

  /** Il buio delle missioni di notte (src/notturna.js). k: 0 giorno, 1 notte. */
  buio(k, r, camera, d, occhi) { this.notturna.accendi(k, r, camera, d, occhi, this.t) }
}
