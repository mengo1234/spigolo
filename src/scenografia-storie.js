// Le cose delle quattro storie come si vedono: insegne, il negozio di Volpe aperto o chiuso, i segnavia nella bufera, le buche e le bandierine davanti al gatto,
// la neve caduta, la corda, la sbarra. Qui solo forme: le decide imprese-storie.js, le tiene in vita scenografia.js.
import * as THREE from 'three'
import { LUCE } from './luce.js'
import { fondi, gatto, metti, scatola, tinto, tubo } from './oggetti.js'

const limita = (x, a, b) => Math.min(b, Math.max(a, x)), misto = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) } // sorte ferma: lo stesso cumulo, ogni volta
/** Un cartello scritto: tela dipinta, un materiale per scritta. */
const TELE = new Map()
function scritta(righe, fondo, colore, largo, alto) {
  const k = [righe, fondo, colore, largo, alto].join('|'); if (TELE.has(k)) return TELE.get(k)
  const c = document.createElement('canvas'), W = c.width = 1024, A = c.height = Math.round(1024 * alto / largo), x = c.getContext('2d'); x.fillStyle = fondo; x.fillRect(0, 0, W, A); x.strokeStyle = colore; x.lineWidth = 14; x.strokeRect(22, 22, W - 44, A - 44); x.fillStyle = colore; x.textAlign = 'center'; x.textBaseline = 'middle'
  const n = righe.length; righe.forEach((r, i) => { let h = A * (n > 1 ? (i ? 0.25 : 0.36) : 0.5); do { x.font = `700 ${h}px system-ui, sans-serif`; h *= 0.95 } while (x.measureText(r).width > W - 110 && h > 20); x.fillText(r, W / 2, n > 1 ? A * (i ? 0.72 : 0.35) : A / 2) })
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.75 }); TELE.set(k, m); return m
}
const faccia = (m, largo, alto, y, z, giro = 0) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(largo, alto), m); o.position.set(0, y, z); o.rotation.y = giro; o.receiveShadow = true; return o }
/** Una toppa stesa sulla neve, che segue le gobbe. colore(r): 0 al centro, 1 al bordo. */
function stesa(M, x, z, raggio, colore, su) {
  const n = 13, p = [], k = [], I = [], C = new THREE.Color(); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = (i / (n - 1) * 2 - 1), b = (j / (n - 1) * 2 - 1), m = Math.max(Math.abs(a), Math.abs(b)), r = Math.hypot(a, b) || 1, u = a / r * m * raggio, v = b / r * m * raggio; p.push(u, M.altezza(x + u, z + v) + su(m), v); C.set(colore(m)); k.push(C.r, C.g, C.b); if (i < n - 1 && j < n - 1) { const q = j * n + i; I.push(q, q + n, q + 1, q + 1, q + n, q + n + 1) } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(k, 3)); g.setIndex(I); g.computeVertexNormals(); const o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })); o.position.set(x, 0, z); o.receiveShadow = true; o.userData.suo = true; return o
}
/** Blocchi di neve caduta: una maglia sola. */
function blocchi(M, c) {
  const n = c.blocchi ?? 60, g = new THREE.IcosahedronGeometry(1, 4), p = g.attributes.position, V = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { V.fromBufferAttribute(p, i); const k = 0.9 + 0.16 * Math.sin(V.x * 3.1 + V.y * 1.7) * Math.cos(V.z * 2.6 - V.y) + 0.07 * Math.sin(V.x * 7.3 + V.z * 6.1) + 0.035 * Math.sin(V.y * 15 + V.x * 11) * Math.cos(V.z * 13); /* tonda ma ammaccata: a spigoli sembrava vetro */ p.setXYZ(i, V.x * k, V.y * k, V.z * k) } g.computeVertexNormals()
  const o = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: '#e9f0f8', roughness: 0.92 }), n), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(), W = new THREE.Matrix4(); let y = 0
  for (let i = 0; i < n; i++) { const a = (misto(i + (c.n ?? 0) * 91) - 0.5) * 2, b = (misto(i * 3 + 7) + misto(i * 5 + 2) - 1), s = a * c.lungo / 2, l = b * c.largo, x = c.x + c.tx * s - c.tz * l, z = c.z + c.tz * s + c.tx * l, r = 0.12 + 0.62 * misto(i * 7 + 1) ** 2.6; y = M.altezza(x, z); o.setMatrixAt(i, W.compose(V.set(x, y + r * 0.1, z), Q.setFromEuler(E.set(misto(i) * 6, misto(i + 50) * 6, misto(i + 90) * 6)), S.set(r * (0.8 + 0.6 * misto(i * 11)), r * 0.7, r))) }
  o.frustumCulled = false; o.castShadow = o.receiveShadow = true; o.userData.suo = true; return o
}
const FORME = {
  /** Il segnavia della bufera: asta alta arancione con le fasce, una punta che lampeggia non serve: si vede quando ci sei vicino. */
  segnavia: () => [tubo([0, -0.3, 0], [0, 2.7, 0], 0.045, '#ff5a00', 10), ...[0.9, 1.6, 2.3].map((y) => tinto(new THREE.CylinderGeometry(0.052, 0.052, 0.22, 10).translate(0, y, 0), '#14181f')), scatola(0.62, 0.34, 0.03, '#ff5a00', [0, 2.52, 0]), scatola(0.5, 0.08, 0.036, '#fff4c8', [0, 2.52, 0])],
  bandierina: () => [tubo([0, -0.1, 0], [0, 1.25, 0], 0.014, '#e8edf3', 6), tinto(metti(new THREE.CylinderGeometry(0.001, 0.19, 0.42, 3), [0.21, 1.06, 0], [0, 0, -Math.PI / 2]), '#ff5a00')],
  panca: () => [scatola(1.7, 0.07, 0.42, '#8a5a33', [0, 0.46, 0]), scatola(1.7, 0.3, 0.06, '#8a5a33', [0, 0.82, -0.22], [-0.16, 0, 0]), ...[-0.68, 0.68].flatMap((x) => [scatola(0.09, 0.6, 0.4, '#5d3d24', [x, 0.16, 0]), scatola(0.08, 0.56, 0.06, '#5d3d24', [x, 0.68, -0.21], [-0.16, 0, 0])])],
  stampelle: () => [-0.1, 0.12].flatMap((x, i) => { const a = 0.1 + i * 0.05; return [tinto(metti(new THREE.CylinderGeometry(0.013, 0.013, 1.12, 8), [x, 0.5, 0], [a, 0, 0]), '#c9d1dc'), tinto(metti(new THREE.CylinderGeometry(0.02, 0.02, 0.13, 8), [x, 0.78, 0.09], [Math.PI / 2, 0, 0]), '#1f242c'), tinto(metti(new THREE.TorusGeometry(0.052, 0.012, 6, 14, 4.4), [x, 1.05, 0.06], [Math.PI / 2, 0, 0]), '#2f6fae'), tinto(metti(new THREE.CylinderGeometry(0.022, 0.024, 0.06, 8), [x, -0.03, -0.055]), '#1f242c')] }),
  sbarra: () => [scatola(0.3, 1.3, 0.3, '#3a404b', [-3.1, 0.4, 0]), scatola(0.22, 1.2, 0.22, '#3a404b', [3.1, 0.35, 0]), scatola(0.5, 0.34, 0.26, '#1f242c', [-3.55, 1.05, 0]), ...Array.from({ length: 11 }, (_, i) => scatola(0.62, 0.12, 0.1, i % 2 ? '#f6f3ea' : '#c9201c', [-3.05 + i * 0.62, 1.05, 0])), tinto(new THREE.SphereGeometry(0.09, 12, 8).translate(-3.1, 1.16, 0), '#ff9a14')],
  scotch: () => [[-0.5, 0.05], [-0.32, -0.08], [0.45, 0.1], [0.62, -0.05]].map(([z, a]) => scatola(0.74, 0.02, 0.09, '#c4cad3', [0, 0.292, z], [0, a, 0])).concat(scatola(0.02, 0.24, 0.4, '#c4cad3', [-0.352, 0.16, -0.4]), scatola(0.1, 0.03, 0.5, '#6b4526', [-0.3, 0.31, 0.5], [0, 0.2, 0])),
}
/** Il negozio: una baita di legno con la vetrina. Aperto ha le luci e gli sci in mostra, chiuso ha la serranda giù. */
function bottega(c) {
  const g = new THREE.Group(), legno = c.chiusa ? '#6d5a49' : '#8a5a33', P = [scatola(4.6, 3.8, 3, legno, [0, 0.5, -1.2]), scatola(4.9, 0.5, 3.3, '#5b6470', [0, -0.6, -1.2])]
  for (let y = 0; y < 9; y++) P.push(scatola(4.62, 0.025, 3.02, '#4d3524', [0, -0.1 + y * 0.29, -1.2])); for (const l of [-1, 1]) P.push(scatola(5.3, 0.12, 2.2, '#3f3027', [0, 2.72, -1.2 + l * 0.92], [l * 0.42, 0, 0]), scatola(5.3, 0.2, 2.15, '#f3f7fb', [0, 2.87, -1.2 + l * 0.94], [l * 0.42, 0, 0]))
  if (c.chiusa) { P.push(scatola(2.3, 1.55, 0.06, '#8b939e', [-0.85, 0.95, 0.33]), scatola(0.95, 2, 0.06, '#8b939e', [1.35, 0.75, 0.33])); for (let i = 0; i < 12; i++) P.push(scatola(2.3, 0.02, 0.03, '#5d646e', [-0.85, 0.24 + i * 0.13, 0.37])); for (let i = 0; i < 15; i++) P.push(scatola(0.95, 0.02, 0.03, '#5d646e', [1.35, -0.2 + i * 0.13, 0.37])); P.push(scatola(0.1, 0.12, 0.08, '#d7a62e', [-0.85, 0.24, 0.4])) } else {
    P.push(scatola(2.3, 1.55, 0.04, '#2b1d12', [-0.85, 0.95, 0.32]), scatola(0.95, 2, 0.06, '#2f5d50', [1.35, 0.75, 0.33]), scatola(0.6, 0.8, 0.03, '#ffe2a6', [1.35, 1.15, 0.37])); [['#d3231f', -1.65], ['#2f6fae', -1.15], ['#ffd21f', -0.6], ['#23262c', -0.1]].forEach(([k, x]) => { for (const u of [-0.05, 0.05]) P.push(scatola(0.07, 1.3, 0.02, k, [x + u, 0.93, 0.36], [-0.04, 0, 0.03])) })
    const luce = new THREE.Mesh(new THREE.PlaneGeometry(2.24, 1.5), new THREE.MeshBasicMaterial({ color: '#ffcf87', transparent: true, opacity: 0.32, depthWrite: false })); luce.position.set(-0.85, 0.95, 0.4); luce.userData.suo = true; g.add(luce)
  }
  g.add(fondi(P), faccia(scritta(c.testo, c.chiusa ? '#4a4f57' : '#b3161d', '#f6f3ea', 3.6, 0.72), 3.6, 0.72, 2.12, 0.42)); return g
}
/** Il fascio dei fari sulla neve: un cono lungo quanto dice la regola del gioco (imprese-storie.js, inLuce), steso sulle gobbe. Chi ne esce, esce dalla luce che si vede. */
const LUNGO = 26, LARGO = 9
function fascio(S) {
  const p = [], k = [], I = []; for (let j = 0; j < LUNGO; j++) for (let i = 0; i < LARGO; i++) { const a = 3 + j / (LUNGO - 1) * 47, u = i / (LARGO - 1) * 2 - 1, v = (1 - u * u) ** 1.3 * limita((a - 3) / 5, 0, 1) * limita((50 - a) / 22, 0, 1) * (0.45 + 0.55 * Math.exp(-a / 22)); p.push(u * (5.5 + a * 0.3), 0, a); k.push(v, v, v); if (i < LARGO - 1 && j < LUNGO - 1) { const q = j * LARGO + i; I.push(q, q + LARGO, q + 1, q + 1, q + LARGO, q + LARGO + 1) } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(k, 3)); g.setIndex(I)
  const m = new THREE.Mesh(g, S.matFascio ??= S.notturna.tinta(new THREE.MeshBasicMaterial({ vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }), 1, 0.9, 0.68, 0.34)); m.frustumCulled = false; m.userData.base = Float32Array.from(p); return m
}
/** Chi costruisce che cosa. S è la scenografia, g il gruppo già nel mondo. */
export const FAI = {
  segnavia(c, S, g) { const m = (c.m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, transparent: true })), o = fondi(FORME.segnavia(), m); S.posa(o, c.x, c.z, c.rotta + Math.PI); g.add(o) },
  buca(c, S, g) { const M = S.mondo; g.add(stesa(M, c.x, c.z, 1.55, (r) => (r < 0.62 ? '#2c3a4e' : r < 0.8 ? '#7f93ab' : '#eef4fb'), (r) => (r > 0.7 && r < 0.95 ? 0.13 : 0.035))); c.asta = fondi(FORME.bandierina()); S.posa(c.asta, c.x, c.z, c.rotta + Math.PI); c.asta.visible = false; g.add(c.asta) },
  gatto(c, S, g) { // quello di Luis sta fermo; quello della ditta cammina, e fa luce davanti a sé
    const col = c.colore ?? '#e8761e', o = ((S.gatti ??= {})[col] ??= gatto(col)); c.o = o; S.posa(o, c.x, c.z, c.rotta, 1); g.add(o); if (!c.fari) return
    c.lumi = [-0.75, 0.75].map((x) => { const f = new THREE.Sprite(S.matFaro ??= S.notturna.tinta(new THREE.SpriteMaterial({ map: S.tex, blending: THREE.AdditiveBlending, depthWrite: false }), 1, 0.92, 0.72, 1.3)); f.scale.set(2, 2, 1); f.userData.x = x; g.add(f); return f }); c.fascio = [fascio(S)]; g.add(c.fascio[0])
  },
  insegna(c, S, g) { const k = c.grande ? 1.7 : 1, l = 2.3 * k, a = 0.92 * k, y = 1.75 + (k - 1) * 1.1, m = scritta(c.testo, c.fondo, c.colore, 2.3, 0.92), o = new THREE.Group(); o.add(fondi([-1, 1].map((s) => tubo([s * l * 0.42, -0.6, 0], [s * l * 0.42, y + a / 2 + 0.08, 0], 0.045 * k, '#5d3d24', 8)).concat(scatola(l + 0.08, a + 0.08, 0.05, '#3f3027', [0, y, 0]))), faccia(m, l, a, y, 0.05 * k + 0.012), faccia(m, l, a, y, -0.05 * k - 0.012, Math.PI)); S.posa(o, c.x, c.z, c.rotta + Math.PI + 0.3); g.add(o) },
  bottega(c, S, g) { const o = bottega(c); S.posa(o, c.x, c.z, c.rotta); g.add(o) },
  macerie(c, S, g) { g.add(blocchi(S.mondo, c)) },
  scavo(c, S, g) { g.add(stesa(S.mondo, c.x, c.z, 1.7, (r) => (r < 0.55 ? '#8ea3bb' : '#f2f7fc'), (r) => (r > 0.55 && r < 0.95 ? 0.34 : 0.04))); g.scale.y = 1 },
  corda(c, S, g) {
    const n = Math.max(2, Math.round((c.lungo ?? 20) / 5)), P = []; let prima = null; for (let i = 0; i <= n; i++) { const s = (i / n - 0.5) * (c.lungo ?? 20), x = c.x + c.tx * s, z = c.z + c.tz * s, y = S.mondo.altezza(x, z); P.push(tubo([x, y - 0.3, z], [x, y + 1.15, z], 0.03, '#ff5a00', 8)); if (prima) for (let k = 0; k < 8; k++) { const u = k / 8, v = (k + 1) / 8, p = (t) => [prima[0] + (x - prima[0]) * t, prima[1] + (y - prima[1]) * t + 1.02 - 0.5 * t * (1 - t), prima[2] + (z - prima[2]) * t]; P.push(tubo(p(u), p(v), 0.013, k % 2 ? '#ffd21f' : '#14181f', 5)); if (k % 3 === 1) { const q = p(u); P.push(scatola(0.03, 0.2, 0.16, '#ff5a00', [q[0], q[1] - 0.11, q[2]])) } } prima = [x, y, z] }
    // le coordinate del mondo sono grandi: si tiene l'origine qui, se no la scheda grafica trema
    const o = fondi(P); o.geometry.translate(-c.x, 0, -c.z); o.position.set(c.x, 0, c.z); g.add(o)
  },
}
for (const n of ['panca', 'stampelle', 'sbarra']) FAI[n] = (c, S, g) => { const o = fondi(FORME[n]()); S.posa(o, c.x, c.z, c.rotta); g.add(o) }
export const scotch = () => fondi(FORME.scotch())

/** Quello che cambia mentre guardi. */
export const MUOVI = {
  segnavia(c, S, g, r) { c.m.opacity = limita(((c.vista ?? 60) - r) / 16, 0, 1); g.visible = c.m.opacity > 0.01; if (c.stato && !c.segnata) { c.segnata = true; c.m.color.set(c.stato > 0 ? '#7dffb0' : '#8a94a3') } },
  buca(c) { if (c.stato > 0 && c.asta && !c.asta.visible) { c.asta.visible = true; c.su = 0 } if (c.su !== undefined && c.su < 1) { c.su = Math.min(1, c.su + 0.06); c.asta.scale.y = 0.2 + 0.8 * c.su } },
  scavo(c, S, g) { const k = 0.35 + 0.65 * c.k; g.children[0].scale.set(k, 1, k) },
  gatto(c, S) {
    if (!c.mobile) return; const M = S.mondo, si = Math.sin(c.rotta), co = -Math.cos(c.rotta); S.posa(c.o, c.x, c.z, c.rotta, 1); c.o.position.y += 0.015 * Math.sin(S.t * 31)
    for (const f of c.lumi ?? []) { f.position.set(-f.userData.x, 2.62, 0.8).applyQuaternion(c.o.quaternion).add(c.o.position) }
    for (const m of c.fascio ?? []) { const b = m.userData.base, p = m.geometry.attributes.position; m.position.set(c.x, 0, c.z); for (let i = 0; i < p.count; i++) { const l = b[i * 3], a = b[i * 3 + 2], x = si * a - co * l, z = co * a + si * l; p.setXYZ(i, x, M.altezza(c.x + x, c.z + z) + 0.06, z) } p.needsUpdate = true }
  },
}
/** La neve che corre di traverso nella raffica: passa davanti agli occhi, nel verso del vento. */
export function raffica(S, B, dt, d) {
  if (!B) return; LUCE.uAria.value.x = Math.max(LUCE.uAria.value.x, 1 / (105 - 50 * B.forza)) // qui dentro si vede da un segnavia all'altro e poco più; il cielo riscrive il suo appena la raffica smette di chiederlo
  S.portata = (S.portata ?? 0) + dt * (18 + 90 * B.forza ** 2); const v = 7 + 13 * B.forza
  for (; S.portata > 1; S.portata--) { const a = (Math.random() - 0.35) * 16, l = 5 + Math.random() * 5, x = d.x - B.x * l + Math.sin(d.rotta) * a, z = d.z - B.z * l - Math.cos(d.rotta) * a; S.fumo.lancia(x, S.mondo.altezza(x, z) + 0.15 + Math.random() ** 1.6 * 2.6, z, B.x * v, 0.4 * (Math.random() - 0.3), B.z * v, Math.random() < 0.3 * B.forza ? 0.42 : 0.12) }
}
