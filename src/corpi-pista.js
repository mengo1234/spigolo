// La gente in pista da vicino: il corpo con le ossa di persone-corpo.js (viso, dita, pieghe, orlo, colletto) al posto della figura leggera di folla.js.
// È la stessa persona: stessi colori, stesso casco o berretto, stesso zaino, stesse mosse. Di ogni mossa di folla.js si tengono i punti (bacino, mani,
// gomiti, ginocchia, piedi, sci, bastoni) e il corpo ci arriva con la cinematica inversa; fra una figura e l'altra si passa sciogliendo.
// Chi è spaventato o colpito (n.azione) lo veste corpo-vero.js: qui lo si lascia stare. Il metodo dei punti è quello di quel file.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import * as K from './persone-corpo.js'
import { Posa, spegni } from './persone-ossa.js'
import { tinteggia, vesti } from './persone-guardaroba.js'
import { misuraCapo, misuraSchiena, livelloDi } from './persone.js'
import { zainoGente } from './persone-cose.js'
import { qualita } from './qualita.js'
import { sarto as F } from './folla.js'
import { Banco, bastone, materiali, piede, attrezziPronti } from './attrezzi.js'
import { casco, occhiali } from './caschi.js'
import { cappello } from './berretti.js'
import { geometriaSci } from './sciatore.js'
import { Tavola, PASSO, SOPRA, ATTACCHI } from './tavola-3d.js'

/**
 * Quanti e fin dove, per livello di grafica:
 *   quanti    corpi veri insieme (0 = resta la figura leggera)      tieni    corpi tenuti pronti, anche se in quel momento lontani
 *   entra     a che distanza compare (m); sparisce 5 m più in là    fine     sotto questa distanza il corpo intero, sopra quello medio
 *   caschi    le due finezze di caschi.js, berretti.js e zaini.js   ms       millesimi per quadro per cucirli
 */
export const QUALITA_PISTA = {
  leggera: { quanti: 2, tieni: 3, entra: 9, fine: 0, caschi: [2, 2], ms: 1.5 },
  media: { quanti: 3, tieni: 4, entra: 14, fine: 3.5, caschi: [1, 2], ms: 2 },
  alta: { quanti: 4, tieni: 6, entra: 18, fine: 5, caschi: [1, 2], ms: 2 },
  ultra: { quanti: 9, tieni: 14, entra: 40, fine: 14, caschi: [0, 1], ms: 4 },
}
const N = 83, LIV = 215 * 4, TALLONE = 0.055, CARNAGIONE = [0xc9a08c, 0xc9a08c, 0xb98a72, 0xc7a797, 0xa9775a, 0x8a5d42, 0xbf9079, 0x6b4531]
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q_ = () => new THREE.Quaternion(), Y = V(0, 1, 0), MEZZO = Q_().setFromAxisAngle(Y, Math.PI), M4 = new THREE.Matrix4(), UNO = V(1, 1, 1), respiro = () => new Promise((r) => setTimeout(r, 0))

// ───────── Le mosse come numeri
const QUATERNI = [33, 37, 41, 51, 55, 79]
function punti(mossa, prima, k) {
  const J = F.giunti(mossa), o = new Float32Array(N), v = (i, q) => { o[i] = q.x * k; o[i + 1] = q.y * k; o[i + 2] = q.z * k }, d = (i, q) => { o[i] = q.x; o[i + 1] = q.y; o[i + 2] = q.z }, r = (i, q) => { o[i] = q.x; o[i + 1] = q.y; o[i + 2] = q.z; o[i + 3] = q.w }
  v(0, J.anca); d(3, J.su); d(6, J.fr); d(71, J.assB); r(41, J.qTesta)
  const S = J.sci ?? J.piedi.map((f) => ({ p: f.p.clone().add(V(0, -F.SUOLA, 0).applyQuaternion(f.q)), q: f.q })), B = J.bastoni ?? []
  for (let i = 0; i < 2; i++) {
    v(9 + i * 3, J.mani[i]); v(15 + i * 3, J.gomiti[i]); v(21 + i * 3, J.ginocchia[i]); v(27 + i * 3, J.piedi[i].p); r(33 + i * 4, J.piedi[i].q); v(45 + i * 3, S[i].p); r(51 + i * 4, S[i].q)
    const b = B[i]; v(59 + i * 3, b?.p ?? J.mani[i]); d(65 + i * 3, b ? b.d.clone().normalize() : V(0, -1, 0)); o[74 + i] = b && b.p.distanceTo(J.mani[i]) < 0.12 ? 1 : 0
  }
  if (J.tavola) { // le punte dei piedi stanno sempre dalla stessa parte, e ogni piede sta nel suo attacco (folla.js li mette accanto)
    const T = J.tavola.q.clone(), punte = V(0, 0, 1).applyQuaternion(J.piedi[0].q).add(V(0, 0, 1).applyQuaternion(J.piedi[1].q)); if (punte.dot(V(1, 0, 0).applyQuaternion(T)) < 0) T.multiply(MEZZO); v(76, J.tavola.p); r(79, T)
    const da = J.piedi[0].p.clone().sub(J.piedi[1].p).dot(V(0, 0, 1).applyQuaternion(T)) < 0 ? 0 : 1
    for (let i = 0; i < 2; i++) { const n = i ? 1 - da : da; v(27 + i * 3, V(-0.05, F.SUOLA + SOPRA - 0.022, n ? PASSO : -PASSO).applyQuaternion(T).add(J.tavola.p)); r(33 + i * 4, T.clone().multiply(Q_().setFromAxisAngle(Y, Math.PI / 2 + ATTACCHI[n] * Math.PI / 180))) }
  } else o[82] = 1
  if (prima) for (const i of QUATERNI) { let s = 0; for (let j = 0; j < 4; j++) s += o[i + j] * prima[i + j]; if (s < 0) for (let j = 0; j < 4; j++) o[i + j] *= -1 }
  return o
}
const MOSSE = new Map()
/** Le mosse di chi scia o di chi è fermo, con gli sci o la tavola; k rimpicciolisce i bambini, come fa folla.js. */
function mosse(tavola, ferma, k) { const c = `${+tavola}${+ferma}${k}`; let L = MOSSE.get(c); if (!L) { L = []; for (const m of F.mosse(tavola, ferma)) L.push(punti(m, L[0], k)); MOSSE.set(c, L) } return L }

// ───────── L'attrezzatura: uno sci e un bastone (due copie per persona, una chiamata), o la tavola; i colori stanno sui vertici, la tinta sulla copia
const smalto = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, side: THREE.DoubleSide, envMapIntensity: 1.2 })
smalto.onBeforeCompile = (s) => {
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 ruvo; varying vec2 vRuvo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRuvo = ruvo;')
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vRuvo;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vRuvo.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vRuvo.y;')
}
smalto.customProgramCacheKey = () => 'smalto-pista'
/** Tutte le maglie di un oggetto in una sola, col colore dei loro materiali sui vertici. */
function fondi(o) {
  const fatte = []; o.updateMatrixWorld(true); o.traverse((m) => {
    if (!m.isMesh) return; const g0 = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry, L = Array.isArray(m.material) ? m.material : [m.material], n = g0.attributes.position.count, c = new Float32Array(n * 3), l = new Float32Array(n * 2), W = L[0].vertexColors && g0.attributes.color
    for (const q of L.length > 1 ? g0.groups : [{ start: 0, count: n, materialIndex: 0 }]) { const t = L[q.materialIndex]; for (let i = q.start; i < Math.min(n, q.start + q.count); i++) { c[i * 3] = t.color.r * (W ? W.getX(i) : 1); c[i * 3 + 1] = t.color.g * (W ? W.getY(i) : 1); c[i * 3 + 2] = t.color.b * (W ? W.getZ(i) : 1); l[i * 2] = t.clearcoat ? Math.min(t.roughness, 0.24) : t.roughness; l[i * 2 + 1] = t.metalness ?? 0 } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', g0.attributes.position.clone()); g.setAttribute('normal', g0.attributes.normal.clone()); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('ruvo', new THREE.BufferAttribute(l, 2)); fatte.push(g.applyMatrix4(m.matrixWorld))
  }); return mergeGeometries(fatte)
}
let ferri = null
/** Le versioni leggere, per chi è oltre la distanza del corpo intero: stesse misure e stessi colori, un decimo dei triangoli. */
function leggeri() {
  const M = (c, r = 0.35, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m }), nero = M(0x14181f, 0.6), metti = (G, g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); G.add(o); return o }
  const lama = (lungo, dietro, largo, sale) => { const g = new THREE.BoxGeometry(1, 0.018, 1, 1, 1, 18), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getZ(i) + 0.5, z = -lungo + t * (lungo + dietro), [w, y] = largo(t, sale); p.setXYZ(i, p.getX(i) * 2 * w * (p.getY(i) > 0 ? 0.9 : 1), p.getY(i) + y + 0.012, z) } g.computeVertexNormals(); return g }
  const sci = new THREE.Group(), a = new THREE.Group(), t = new THREE.Group(), L8 = (q, n = 7) => new THREE.LatheGeometry(q.map(([r, y]) => new THREE.Vector2(r, y)), n)
  metti(sci, lama(0.95, 0.77, (u) => [(u < 0.55 ? 0.034 + 0.025 * ((0.55 - u) / 0.47) ** 2 : 0.034 + 0.016 * ((u - 0.55) / 0.45) ** 2) * (u < 0.06 ? Math.sqrt(u / 0.06 + 0.02) : 1), 0.092 * Math.max(0, 1 - u / 0.15) ** 2.2]), M(0xffffff, 0.24))
  for (const [w, h, l, y, z] of [[0.05, 0.03, 0.09, 0.045, -0.2], [0.058, 0.02, 0.5, 0.03, 0.02], [0.05, 0.06, 0.1, 0.06, 0.2]]) metti(sci, new THREE.BoxGeometry(w, h, l), nero, 0, y, z)
  metti(a, L8([[0.0048, -1.055], [0.0062, -0.86], [0.0098, -0.26], [0.0102, 0]], 6), M(0xffffff, 0.3, 0.3)); metti(a, L8([[0.0105, -0.084], [0.017, -0.06], [0.016, 0.03], [0.022, 0.076], [0, 0.092]]), nero); metti(a, new THREE.TorusGeometry(0.043, 0.006, 4, 12), nero, 0, -1.0).rotation.x = Math.PI / 2
  metti(t, lama(0.785, 0.785, (u) => { const z = Math.abs(u * 2 - 1); return [(0.128 + 0.024 * z * z) * Math.sqrt(Math.max(0.01, 1 - Math.max(0, (z - 0.76) / 0.24) ** 2.5)), 0.072 * Math.max(0, (z - 0.69) / 0.31) ** 1.9] }), M(0xffffff, 0.24))
  for (const z of [-PASSO, PASSO]) { metti(t, new THREE.BoxGeometry(0.24, 0.03, 0.11), nero, 0, 0.035, z); metti(t, new THREE.BoxGeometry(0.02, 0.2, 0.12), nero, -0.12, 0.14, z) }
  return { sci: fondi(sci), asta: fondi(a), tavola: fondi(t) }
}
const attrezzatura = () => (ferri ??= (async () => {
  const M = materiali('tu'), pieno = (c, r = 0.3) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, clearcoat: 0.8 }); M.acceso.color.set(0xf4f6f8); M.attacco.color.set(0x1c222a)
  const s = new THREE.Group(), g = geometriaSci(); g.morphAttributes = {}; const lama = new THREE.Mesh(g, [pieno(0xffffff, 0.22), pieno(0x30343a), M.metallo, M.nero]); lama.position.y = 0.01; s.add(lama)
  const f = new Banco(); for (const [z, l, c] of [[-0.62, 0.1, 0x14181f], [-0.5, 0.03, 0xf4f6f8], [-0.44, 0.015, 0xf4f6f8], [0.34, 0.06, 0x14181f], [0.42, 0.02, 0xf4f6f8]]) f.metti(new THREE.BoxGeometry(0.062, 0.002, l), pieno(c), 0, 0.0325 + (z < -0.55 ? -0.006 : 0), z); f.monta(s); const ferma = piede(M, 1).userData.attacco; ferma.scale.z = 0.9; s.add(ferma); await attrezziPronti; await respiro() // l'attacco arriva col modello degli scarponi
  const E = { sci: fondi(s), asta: fondi(bastone(M, pieno(0xffffff, 0.3))), tavola: () => (E.asse ??= (() => {
    const T = new Tavola(null), G = T.gruppo; T.lama.geometry.morphAttributes = {}; T.mat[0].map = null; T.mat[0].color.set(0xffffff); T.mat[1].color.set(0x22262d)
    for (const i of [0, 1]) { T.attacchi[i].position.set(0, 0.0125, i ? PASSO : -PASSO); T.attacchi[i].rotation.y = -Math.PI / 2 + ATTACCHI[i] * Math.PI / 180 } return fondi(G)
  })()), lievi: leggeri() }; return E
})())

// ───────── Come si veste
const hex = (P, parte, k = 0) => F.tinta(P, F.PARTE[parte] * 64 + k).getHex(), css = (n) => `#${n.toString(16).padStart(6, '0')}`
function abito(n, P, C) {
  const s = vesti(C.bimbo ? (n.i % 2 ? 'bambina' : 'bambino') : C.donna ? 'sciatrice' : 'sciatore', n.i * 7 + 3, { cappello: true, casco: true }), S = K.POSTO, D = K.DISEGNO, chioma = C.capelli ?? (C.berretto && !C.donna ? 'corti' : null), piuma = C.piuma
  s.capi = [...s.capi.filter((c) => c.n.startsWith('testa') || c.n === 'barbone'), { n: piuma ? 'piumino' : 'giacca', posto: S.sopra, disegno: piuma ? D.trapunta : D.liscio }, { n: 'calzoni', posto: S.gambe, disegno: D.liscio, stringi: [0.82, 0.87, -0.026], cima: 0.95 }, { n: 'guanti', posto: S.guanti, disegno: D.liscio }, { n: 'scarponi', posto: S.scarponi, disegno: D.scarpone }]
  if (chioma) s.capi.push({ n: chioma, posto: S.capelli, disegno: D.capelli, lana: 'berretto', ...(chioma === 'coda' && { cala: 1 }) })
  if (!C.zaino && !C.capelli && n.i % 3 !== 1) s.capi.push({ n: 'cappuccio', posto: S.cappuccio, disegno: piuma ? D.trapunta : D.liscio })
  const t = (p, l, r) => l.forEach((h, k) => s.tinte.push([p + k, h, r])), A = hex(P, 'busto', 4), B = hex(P, 'busto', 10), c = hex(P, 'busto', 8), g = hex(P, 'gamba', 4), q = hex(P, 'guanto'), z = hex(P, 'scarpa'), pelo = hex(P, 'capelli')
  t(S.sopra, [A, B, c, c], 0.62); t(S.cappuccio, [A, B, B], 0.66); t(S.gambe, [g, g, hex(P, 'gamba', 3), g], 0.7); t(S.guanti, [q, hex(P, 'guanto', 1), q], 0.7); t(S.scarponi, [z, 0x17191d, hex(P, 'busto', 4), 0x121315], C.tavola ? 0.72 : 0.38); t(S.capelli, [pelo, pelo, pelo, pelo, pelo], 0.5); t(S.barba, [pelo, pelo, pelo, pelo, pelo], 0.7)
  s.scala *= C.bimbo ? 1 : 0.96; s.tinte.push([S.pelle, CARNAGIONE[Math.max(0, F.PELLI.indexOf(P.pelle))], 0.7]); return s
}
/** Casco (o berretto) e occhiali, girati come vuole l'osso della testa. */
function testa(P, C, fine) {
  const G = new THREE.Group(), base = css(hex(P, 'casco')), riga = css(hex(P, 'casco', 1)), l = new THREE.Color(P.lente), lente = { colori: [P.lente, css(l.clone().lerp(new THREE.Color('#ffd98a'), 0.4).getHex()), css(l.clone().lerp(new THREE.Color('#9fe0ff'), 0.5).getHex())] }, col = { fascia: css(hex(P, 'maschera', 3)), scritta: '#f4f6f8', filo: riga, lente }
  if (C.berretto) { G.add(cappello(C.berretto === 'pompon' ? (P.posa % 2 ? 'trecce' : 'pompon') : P.posa % 2 ? 'morbido' : 'marinaio', { base: css(hex(P, 'berretto')), secondo: css(hex(P, 'berretto', 1)), terzo: css(hex(P, 'berretto', 2)), seme: P.posa + 1 }, fine)); G.add(C.maschera === 'su' ? occhiali(C.occhiali, col, fine, { casco: 'monte', dove: 'casco' }) : occhiali('sportivi', { telaio: '#15171a' }, fine, { casco: null })) } else {
    G.add(casco(C.casco, { base, riga, terzo: css(hex(P, 'casco', 3)), mento: [0, -0.148, -0.058], seme: P.corpo * 7 + P.posa }, fine)); if (C.casco !== 'visiera') G.add(occhiali(C.occhiali, col, fine, { casco: C.casco, dove: C.maschera === 'su' ? 'casco' : 'occhi' }))
  }
  G.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.userData.condivisa = true } }); return G
}
/** I calzoni delle feste hanno il cavallo a mezza coscia: per sciare sale di una spanna, e le gambe si vedono. */
function cavallo(g) {
  const p = g.attributes.position, chi = g.attributes.chi, S = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u) }
  for (let i = 0; i < p.count; i++) { const z = chi.getX(i); if (z < K.POSTO.gambe || z >= K.POSTO.scarponi) continue; const x = p.getX(i), y = p.getY(i), h = K.RIPOSO[K.INDICE.L_Thigh][1] / 0.93; if (y > 0.44 * h && y < 0.82 * h) p.setY(i, y + 0.19 * h * Math.exp(-((x / 0.062) ** 2)) * S(0.44, 0.56, y / h) * (1 - S(0.62, 0.82, y / h))) }
}
/** Il colletto chiuso fin sotto il mento: nasce dallo scollo della giacca (stessa stoffa e stesso colore) e segue schiena, collo e testa. */
const ORLO = [[0, -0.003], [0.3, 0.004], [0.75, 0.005], [0.97, 0.002], [1, -0.003], [0.9, -0.007], [0.45, -0.009]]
function colletto(g, forma, L) {
  const A = g.attributes, P = A.position, chi = A.chi, nu = L ? 16 : 32, nr = ORLO.length, I = K.INDICE, da = P.count, su_ = (v) => { K.deforma(v, forma); return v }, rim = [], S = K.POSTO
  for (let j = 0; j < nu; j++) { // lo scollo, spicchio per spicchio: il punto più alto della giacca da quella parte
    const a0 = j / nu * 2 * Math.PI; let m = -1, alto = -1; for (let i = 0; i < da; i++) { const c = chi.getX(i); if (c < S.sopra || c >= S.sotto) continue; const x = P.getX(i), z = P.getZ(i) - 0.012, y = P.getY(i); if (Math.abs(x) > 0.13 || y < 1.3) continue; const d = Math.abs(Math.atan2(Math.sin(Math.atan2(x, z) - a0), Math.cos(Math.atan2(x, z) - a0))); if (d < 0.32 && y - d * 0.03 > alto) { alto = y - d * 0.03; m = i } } rim.push(m)
  }
  if (rim.includes(-1)) return g; const nv = nu * nr, G = new THREE.BufferGeometry(), D = {}
  for (const [n, a] of Object.entries(A)) { const v = new a.array.constructor((da + nv) * a.itemSize); v.set(a.array); D[n] = v; G.setAttribute(n, new THREE.BufferAttribute(v, a.itemSize, a.normalized)) }
  const f = D.position, base = new Float32Array(nu * 3), cima = []; for (let j = 0; j < nu; j++) for (const n of [-1, 0, 1]) for (let c = 0; c < 3; c++) base[j * 3 + c] += P.getComponent(rim[(j + n + nu) % nu], c) / 3 // un filo più dolce dei vertici
  for (let j = 0; j < nu; j++) { const a = j / nu * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), d = (1 + c) / 2; cima.push(su_([s * 0.082, 1.612 - 0.03 * d ** 1.5, 0.016 + c * (c > 0 ? 0.128 : 0.097)])) }
  for (let r = 0; r < nr; r++) for (let j = 0; j < nu; j++) {
    const o = da + r * nu + j, [t, e] = ORLO[r], a = j / nu * 2 * Math.PI, q = cima[j], i = rim[j], piega = L ? 0 : 0.0012 * Math.sin(a * 9 + t * 5) * Math.sin(t * Math.PI)
    f[o * 3] = base[j * 3] + (q[0] - base[j * 3]) * t + Math.sin(a) * (e + piega); f[o * 3 + 1] = base[j * 3 + 1] - 0.008 + (q[1] - base[j * 3 + 1] + 0.008) * t; f[o * 3 + 2] = base[j * 3 + 2] + (q[2] - base[j * 3 + 2]) * t + Math.cos(a) * (e + piega)
    for (const n of ['chi', 'uvp']) { const k = A[n].itemSize; for (let c = 0; c < k; c++) D[n][o * k + c] = A[n].array[i * k + c] } D.ossa4.set([I.Spine2, I.Neck, I.Head, 0], o * 4); D.pesi4.set(t < 0.2 ? [235, 20, 0, 0] : [255 - Math.round(125 * t) - Math.round(35 * t), Math.round(125 * t), Math.round(35 * t), 0], o * 4)
  }
  const idx = new (da + nv > 65535 ? Uint32Array : Uint16Array)(g.index.count + (nr - 1) * nu * 6); idx.set(g.index.array); let k = g.index.count; const N = new Float32Array(nv * 3), v = (o) => a.set(f[o * 3], f[o * 3 + 1], f[o * 3 + 2])
  for (let r = 0; r + 1 < nr; r++) for (let j = 0; j < nu; j++) {
    const p = da + r * nu + j, q = da + r * nu + (j + 1) % nu, p1 = p + nu, q1 = q + nu; idx.set([p, q, p1, q, q1, p1], k); k += 6; t.copy(v(p)); b.copy(v(q)).sub(t); c.copy(v(p1)).sub(t); b.cross(c); for (const o of [p, q, p1, q1]) { N[(o - da) * 3] += b.x; N[(o - da) * 3 + 1] += b.y; N[(o - da) * 3 + 2] += b.z }
  }
  for (let i = 0; i < nv; i++) { const l = Math.hypot(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]) || 1; for (let c = 0; c < 3; c++) D.normal[(da + i) * 4 + c] = Math.round(N[i * 3 + c] / l * 127) }
  G.setIndex(new THREE.BufferAttribute(idx, 1)); g.dispose(); return G
}
const ZAINI = new Map()
/** Lo zaino di folla.js con le forme vere di zaini.js: stessi colori, cucito una volta per persona. */
function zaino(P, C, fine) { const z = F.ZAINI[(P.posa * 5 + P.corpo * 3 + P.fantasia) % F.ZAINI.length], k = `${C.zaino}${z}${fine}`; let q = ZAINI.get(k); if (!q) ZAINI.set(k, (q = zainoGente(C.zaino, { base: z[0], secondo: z[1], nastri: '#14181d', vivo: z[2], scritta: '#f4f6f8' }, fine))); return q }

// ───────── I corpi
const su = V(), fr = V(), sx = V(), ab = V(), a = V(), b = V(), c = V(), t = V(), qT = Q_(), qB = Q_(), qP = Q_(), q = Q_(), q2 = Q_(), base = (o, x, y, z) => o.setFromRotationMatrix(M4.makeBasis(x, y, z))
const SPL = Q_().setFromAxisAngle(Y, -0.28), SPR = Q_().setFromAxisAngle(Y, 0.28)
/** Fissa come sta un osso nel mondo della persona; i figli si rifanno con avanti(). */
const fissa = (P, i, w) => { const p = K.PADRE[i], R = P.R; if (p >= 0) q2.set(-R[p * 4], -R[p * 4 + 1], -R[p * 4 + 2], R[p * 4 + 3]).multiply(w); else q2.copy(w); q2.toArray(P.q, i * 4); w.toArray(R, i * 4) }

export class CorpiPista {
  /** persone: () => la folla delle feste (src/persone.js), per dividere con lei le righe delle ossa e i materiali; senza, se li fa da solo. */
  constructor({ persone = () => null, livello = livelloDi() } = {}) { this.persone = persone; this.Q = {}; this.qualita(livello); qualita.suCambio(() => this.qualita(livelloDi())); this.pronti = new Map(); this.usati = 0; this.lavoro = null; this.attesa = null; this.vicino = 1e9; this.guasti = 0 }
  qualita(l) { Object.assign(this.Q, typeof l === 'object' ? l : QUALITA_PISTA[l] ?? QUALITA_PISTA.alta) }
  get fonte() { return this.persone() ?? (this.mia ??= { righe: [...Array(K.PESO.posti).keys()].reverse(), mat: K.materiale(), gruppi: [] }) }

  /** All'arrivo nel mondo, mentre si carica: attrezzi, tavola e zaini si cuciono qui, così dopo non c'è nessuno scatto. gente: [[numero, corporatura]]. */
  async scalda(gente) {
    if (!this.Q.quanti) return; await K.carica(); await K.caricaTrame(); const A = await attrezzatura(); await respiro()
    for (const [i, C] of gente) { if (this.chiuso) return; if (C.tavola) A.tavola(); if (C.zaino) for (const f of this.Q.caschi) { zaino(F.vestito(i * 5 + 2), C, f); await respiro() } }
  }

  /** A ogni quadro, per ogni sciatore vivo, dopo che si è mosso. C: la sua corporatura in folla.js. */
  veste(n, C, dist, dt) { n.stoffa = C;
    const o = n.corpoVero, Q = this.Q
    if (n.azione || n.ossuto) { if (o) this.svesti(n); return }
    if (!o) {
      if (dist > Q.entra || this.usati >= Q.quanti) return; const p = this.pronti.get(n)
      if (!p) { if (dist < this.vicino) { this.vicino = dist; this.attesa = n } return }
      n.corpoVero = p; p.mix = 0; p.esce = false; this.usati++; n.corpo.add(p.g); return this.anima(n, p, dist, 0)
    }
    o.esce = dist > Q.entra + 5; this.anima(n, o, dist, dt)
  }
  anima(n, o, dist, dt) {
    o.mix = Math.min(1, Math.max(0, o.mix + (o.esce ? -dt : dt) * 5)); if (o.esce && !o.mix) return this.svesti(n)
    const Q = this.Q, L = o.maglie[0] && dist < Q.fine * (o.L ? 0.9 : 1.1) ? 0 : 1, D = K.datiOssa, k = o.riga * K.RIGA + LIV, cose = o.mix > 0.5
    o.L = L; o.visto = this.giro; o.g.visible = true; D[k] = L; D[k + 1] = -5; D[k + 2] = o.mix; D[k + 3] = 1; if (o.maglie[0]) o.maglie[0].visible = !L; o.maglie[1].visible = !!L; n.maglie[0].parent.visible = o.mix < 1
    for (const m of o.ferri) { m.visible = cose; m.geometry = m.userData.forme[dist < Q.fine * 1.2 ? 0 : 1] } o.teste[0].visible = cose && dist < Q.fine * 1.2; o.teste[1].visible = cose && !o.teste[0].visible; if (o.zaini) { o.zaini[0].visible = cose && dist < Q.fine * 1.2; o.zaini[1].visible = cose && !o.zaini[0].visible }
    const ombra = n.ombra !== false; if (o.ombra !== ombra) { o.ombra = ombra; for (const m of o.maglie) if (m) m.castShadow = ombra }
    this.posa(o, n.maglie[0].morphTargetInfluences, mosse(n.tavola, n.forma === 'ferma', o.k), n)
  }
  svesti(n) { const o = n.corpoVero; if (!o) return; o.g.visible = false; o.g.removeFromParent(); n.corpoVero = null; this.usati--; n.maglie[0].parent.visible = true }

  /** A fine giro: si cuce un pezzetto del corpo che serve di più, e si buttano quelli che non servono da un po'. */
  fine() {
    this.giro = (this.giro ?? 0) + 1; const Q = this.Q
    if (!this.lavoro && this.attesa && this.guasti < 3) {
      if (this.pronti.size >= Q.tieni) { let v = null; for (const o of this.pronti.values()) if (!o.n.corpoVero && (!v || o.visto < v.visto)) v = o; if (v) this.butta(v) }
      if (this.pronti.size < Q.tieni) { const n = this.attesa; this.lavoro = this.cuci(n).catch((e) => { this.guasti++; console.warn('[corpi in pista]', e) }).finally(() => { this.lavoro = null }) }
    }
    this.attesa = null; this.vicino = 1e9
  }
  async cuci(n) {
    await K.carica(); await K.caricaTrame(); await attrezziPronti; const S = this.fonte, C = n.stoffa, Q = this.Q; if (this.chiuso || !S.righe.length) return
    const A = await attrezzatura(), P = F.vestito(n.i * 5 + 2), spec = abito(n, P, C), riga = S.righe.pop(), k = C.bimbo ? 0.73 : 1; tinteggia(spec, riga); spegni(riga); await respiro()
    const o = { n, C, riga, spec, k, P: new Posa(spec.forma, spec.scala), X: new Float32Array(N), g: new THREE.Group(), maglie: [null, null], ferri: [], teste: [], mix: 0, L: 1, visto: this.giro, capo: misuraCapo(spec.forma), cav: [V(), V()], qp: [Q_(), Q_()] }, mia = (m) => { m.frustumCulled = false; m.userData.condivisa = true; o.g.add(m); return m }
    for (const l of Q.fine ? [1, 0] : [1]) { const f = K.cuciPiano([{ ...spec, riga }], l); let r, t0 = performance.now(); while (!(r = f.next()).done) if (performance.now() - t0 > Q.ms) { await respiro(); t0 = performance.now() } cavallo(r.value); const m = o.maglie[l] = mia(new THREE.Mesh(colletto(r.value, spec.forma, l), S.mat.m)); m.customDepthMaterial = S.mat.d; m.castShadow = m.receiveShadow = true; await respiro() }
    const copie = (g, lieve, quante, tinta) => { const m = mia(new THREE.InstancedMesh(g, smalto, quante)); m.castShadow = m.receiveShadow = true; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); for (let i = 0; i < quante; i++) m.setColorAt(i, tinta); m.userData.forme = [g, lieve]; o.ferri.push(m); return m }, tinta = new THREE.Color(F.tinta(P, F.PARTE[C.tavola ? 'tavola' : 'sci'] * 64))
    if (C.tavola) o.tavola = copie(A.tavola(), A.lievi.tavola, 1, tinta); else { o.sci = copie(A.sci, A.lievi.sci, 2, tinta); o.aste = copie(A.asta, A.lievi.asta, 2, new THREE.Color(0xc9ced5)) } await respiro()
    for (const f of Q.caschi) { const T = testa(P, C, f); T.scale.setScalar(o.capo[1] * spec.scala); T.visible = false; o.g.add(T); o.teste.push(T); await respiro() }
    if (C.zaino) { o.schiena = misuraSchiena(spec.forma); o.zaini = []; for (const f of Q.caschi) { const [g, m] = zaino(P, C, f); const M = mia(new THREE.Mesh(g, m)); M.castShadow = M.receiveShadow = true; o.zaini.push(M); await respiro() } }
    o.g.visible = false; if (this.chiuso) return this.libera(o); this.pronti.set(n, o)
  }
  butta(o) { this.pronti.delete(o.n); this.libera(o) }
  libera(o) { for (const m of o.maglie) m?.geometry.dispose(); for (const m of o.ferri) m.dispose(); for (const T of o.teste) for (const G of T.children) G.userData.libera?.(); spegni(o.riga); this.fonte.righe.push(o.riga) }
  togli() { this.chiuso = true; for (const o of [...this.pronti.values()]) { this.svesti(o.n); this.butta(o) } this.mia?.mat.m.dispose(); this.mia?.mat.d.dispose() }

  /** Il corpo nella mossa: w sono i pesi delle mosse di folla.js (la prima è la base). */
  posa(o, w, FF, n) {
    const X = o.X, P = o.P, k = P.scala, I = K.INDICE, sopra = P.P, f0 = FF[0]; X.set(f0); for (let i = 0; i < w.length; i++) { const u = w[i], f = FF[i + 1]; if (f && (u > 0.003 || u < -0.003)) for (let j = 0; j < N; j++) X[j] += (f[j] - f0[j]) * u }
    P.azzera(); su.fromArray(X, 3).normalize(); fr.fromArray(X, 6); fr.addScaledVector(su, -fr.dot(su)).normalize(); sx.crossVectors(su, fr); base(qT, sx, su, fr); ab.fromArray(X, 71); ab.addScaledVector(su, -ab.dot(su)).normalize(); base(qB, ab, su, a.crossVectors(ab, su)); qP.copy(qB).slerp(qT, 0.3)
    P.avanti(); fissa(P, I.Pelvis, qP); fissa(P, I.Spine, q.copy(qP).slerp(qT, 0.25)); fissa(P, I.Spine1, q.copy(qP).slerp(qT, 0.65)); fissa(P, I.Spine2, qT); q.fromArray(X, 41).normalize(); fissa(P, I.Neck, qB.copy(qT).slerp(q, 0.5)); fissa(P, I.Head, q); P.avanti()
    // il bacino va dove dice la mossa, ma scende se le gambe non arrivano ai piedi
    const h = P.L.caviglia + (o.C.tavola ? 0.022 : 0.006) / k, aS = I.L_Thigh * 3, aD = I.R_Thigh * 3, lg = (P.L.coscia + P.L.stinco) * 0.995, { cav, qp } = o, terra = (X[28] + X[31]) / 2, corte = Math.min(1, lg * k / (0.866 * o.k)); a.set(X[0] / k - (sopra[aS] + sopra[aD]) / 2, (terra + (X[1] - terra) * corte) / k - (sopra[aS + 1] + sopra[aD + 1]) / 2, X[2] / k - (sopra[aS + 2] + sopra[aD + 2]) / 2)
    for (let i = 0; i < 2; i++) { qp[i].fromArray(X, 33 + i * 4).normalize(); cav[i].set(0, -F.SUOLA * o.k, 0).applyQuaternion(qp[i]); cav[i].x += X[27 + i * 3]; cav[i].y += X[28 + i * 3]; cav[i].z += X[29 + i * 3]; cav[i].divideScalar(k).add(b.set(0, h, 0).applyQuaternion(qp[i])) }
    for (let g = 0; g < 4; g++) for (let i = 0; i < 2; i++) { b.fromArray(sopra, i ? aD : aS).add(a); const d = b.distanceTo(cav[i]) - lg; if (d > 0) a.addScaledVector(c.copy(cav[i]).sub(b).normalize(), d) }
    P.bx = a.x; P.by = a.y; P.bz = a.z; P.avanti()
    for (let i = 0; i < 2; i++) { const F_ = i ? I.R_Foot : I.L_Foot; if (o.tavola) b.set(0, 0.2, 1).applyQuaternion(qp[i]); else b.set(X[21 + i * 3] - X[0], X[22 + i * 3] - X[1] + 0.05, X[23 + i * 3] - X[2] + 0.02); // sulla tavola il ginocchio guarda dove guarda la punta
      P.due(i ? I.R_Thigh : I.L_Thigh, i ? I.R_Calf : I.L_Calf, F_, cav[i].x, cav[i].y, cav[i].z, b.x, b.y, b.z); fissa(P, F_, q.copy(qp[i]).multiply(i ? SPR : SPL)) }
    for (let i = 0; i < 2; i++) {
      const l = i ? 'R' : 'L', S = i ? -1 : 1, u = (i ? I.R_UpperArm : I.L_UpperArm) * 3; a.set(X[9 + i * 3], X[10 + i * 3], X[11 + i * 3]).divideScalar(k); b.set(X[15 + i * 3], X[16 + i * 3], X[17 + i * 3]).divideScalar(k); P.mano(l, a.x, a.y, a.z, b.x - (sopra[u] + a.x) / 2, b.y - (sopra[u + 1] + a.y) / 2, b.z - (sopra[u + 2] + a.z) / 2)
      const f = c.copy(a).sub(b).normalize(), tiene = X[74 + i], v = f.dot(su), z = Math.abs(v); t.copy(su).multiplyScalar(1 - z).addScaledVector(v > 0 ? sx : fr, z * (v > 0 ? -S : 1)); if (tiene > 0.02) t.lerp(b.set(-X[65 + i * 3], -X[66 + i * 3], -X[67 + i * 3]), tiene)
      t.addScaledVector(f, -t.dot(f)).normalize(); b.crossVectors(f, t).multiplyScalar(S); P.palmo(l, f.x, f.y, f.z, b.x, b.y, b.z); P.dita(l, 0.22 + 0.66 * tiene, 0.2 + 0.4 * tiene)
    }
    const T = P.R, VISO_ = VISO; VISO_.occhi = Math.sin(this.giro * 0.05 + n.i * 9) > 0.995 ? 1 : 0; VISO_.sorriso = n.fai === 'chiacchiera' ? 0.55 : n.giu ? 0 : 0.18; VISO_.bocca = n.parla > 0 ? 0.35 + 0.35 * Math.sin(this.giro * 0.4) : n.giu && n.giu < 2 ? 0.7 : 0; VISO_.stupore = n.giu && n.giu < 2 ? 1 : 0; VISO_.broncio = n.giu >= 2 ? 1 : 0; P.viso(VISO_); P.avanti(); this.segna(o.riga); P.scrivi(o.riga)
    // gli attrezzi, il casco e lo zaino seguono le ossa
    if (o.sci) {
      for (let i = 0; i < 2; i++) { q.fromArray(X, 51 + i * 4).normalize().multiply(MEZZO); a.set(0, 0, -TALLONE).applyQuaternion(q); a.x += X[45 + i * 3]; a.y += X[46 + i * 3]; a.z += X[47 + i * 3]; o.sci.setMatrixAt(i, M4.compose(a, q, c.set(o.k, o.k, o.k)))
        P.punto(a, i ? I.R_Hand : I.L_Hand, 0, 0, 0); P.punto(t, i ? I.R_Finger2 : I.L_Finger2, 0, 0, 0); a.lerp(t, 0.9); a.lerp(c.fromArray(X, 59 + i * 3), 1 - X[74 + i]); b.fromArray(X, 65 + i * 3).normalize(); q.setFromUnitVectors(c.set(0, -1, 0), b); o.aste.setMatrixAt(i, M4.compose(a, q, c.set(o.k, o.k, o.k))) }
      o.sci.instanceMatrix.needsUpdate = o.aste.instanceMatrix.needsUpdate = true
    } else { q.fromArray(X, 79).normalize(); a.fromArray(X, 76); o.tavola.setMatrixAt(0, M4.compose(a, q, UNO)); o.tavola.instanceMatrix.needsUpdate = true }
    P.punto(a, I.Head, 0, o.capo[0] + 0.004, 0.01 * o.capo[1] - 0.004); q.fromArray(T, I.Head * 4).multiply(MEZZO); for (const G of o.teste) { G.position.copy(a); G.quaternion.copy(q) }
    if (o.zaini) { P.punto(a, I.Spine2, 0, 0, 0); q.fromArray(T, I.Spine2 * 4); for (const G of o.zaini) { G.position.copy(a); G.quaternion.copy(q); G.scale.set(o.schiena[0] * k, o.schiena[0] * k, o.schiena[1] * k) } }
  }
  /** Alla scheda va solo la riga cambiata, se non c'è una festa accesa che le cambia tutte. */
  segna(riga) { const T = K.comune.ossaT.value, festa = this.fonte.gruppi.some((g) => g.pronto || g.monta); if (festa) T.clearUpdateRanges(); else T.addUpdateRange(riga * K.RIGA, K.RIGA) }
}
const VISO = { bocca: 0, sorriso: 0, occhi: 0, stupore: 0, broncio: 0, sx: 0, sy: 0 }
