// L'après-ski: in qualche rifugio si fa festa. Gente che balla (anche sui tavoli), brinda, mangia alle panche, il DJ e la
// fisarmonica, bandiere, lucine e coriandoli; dietro, uno che ha esagerato. Giù alla stazione a valle la festa più scatenata.
// La gente è a istanze (otto maglie in tutto per festa), lontano non si muove e oltre i 380 m non si disegna.
import * as THREE from 'three'
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { folla, materialeGente, FESTA, FESTAIOLI, CAMMINATORI, PASSO } from './folla.js'
import { fumetto } from './gente-pista.js'
import { Schlager, incidi, battito } from './schlager.js'

/** Quali rifugi fanno festa. La prima è quella grande, accanto alla cabinovia di partenza. */
const FESTE = [
  // retro: dove sta chi non si sente bene, dietro il muro vero della casa (coordinate del rifugio: lo Stub'n va indietro fino a -15,3)
  { nome: "Ratschingser Stub'n", grande: true, w: 15.5, d: 12.5, retro: [[8.4, -17.4], [-7, -21.5], [-10.6, -12]] },
  { nome: 'Saxnerhütte', w: 10.5, d: 8.5 },
  { nome: 'Kalcheralm', w: 10.5, d: 8.5 },
]
const VISTA = 380, MOSSA = 170, VICINA = 28
const FRASI = { hey: ['HEY!'], prost: ['Prost!'], fame: ['Che buoni i canederli!', 'Noch a Runde!'], male1: ['Hick…'], male2: ['Bleah…'], male3: ['Tutto bene… ultimo giro!'] }
const liscio = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const caso = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }
const M4 = new THREE.Matrix4(), P3 = new THREE.Vector3(), Q = new THREE.Quaternion(), S3 = new THREE.Vector3(1, 1, 1), SU = new THREE.Vector3(0, 1, 0), C = new THREE.Color()
const CON_BIRRA = FESTAIOLI.map((q, i) => (q.birra ? i : -1)).filter((i) => i >= 0), SENZA = FESTAIOLI.map((q, i) => (q.birra ? -1 : i)).filter((i) => i >= 0)

// ───────── Dove
/** Uno spiazzo libero accanto al rifugio: fuori pista, fuori dalle case, quasi in piano, con il davanti come il rifugio. */
function cercaPosto(mondo, c, w, d) {
  const [mezza, da, a] = c.piazzale ?? [10.5, -5, 11], s = Math.sin(c.rot), k = Math.cos(c.rot)
  const casa = (lx, lz) => [c.p[0] + lx * k + lz * s, c.p[1] - lx * s + lz * k]
  const nelRifugio = (x, z) => { const dx = x - c.p[0], dz = z - c.p[1], lx = dx * k - dz * s, lz = dx * s + dz * k; return Math.abs(lx) < mezza + 1 && lz > da - 1 && lz < a + 1 }
  let meglio = null
  const prova = (lx, lz, fatica) => {
    const [x, z] = casa(lx, lz)
    const rot = c.rot, cr = Math.cos(rot), sr = Math.sin(rot)
    let basso = 1e9, alto = -1e9
    for (let i = 0; i <= 6; i++) for (let j = 0; j <= 5; j++) {
      const u = (i / 6 - 0.5) * (w + 1), v = (j / 5 - 0.5) * (d + 1), px = x + u * cr + v * sr, pz = z - u * sr + v * cr
      if (mondo.piste.vicina(px, pz).margine > -1.2 || nelRifugio(px, pz) || mondo.paese?.occupato(px, pz)) return
      if (mondo.impianti.some((n) => Math.hypot(n.valle[0] - px, n.valle[1] - pz) < 17 || Math.hypot(n.monte[0] - px, n.monte[1] - pz) < 17 || n.annessi.some((q) => Math.hypot(q.x - px, q.z - pz) < Math.max(q.D.w, q.D.d) / 2 + 1) || n.piloni.some((q) => Math.hypot(q.x - px, q.z - pz) < 3))) return
      const h = mondo.altezza(px, pz); basso = Math.min(basso, h); alto = Math.max(alto, h)
    }
    const voto = Math.hypot(lx, lz) * 0.35 + (alto - basso) * 5 + fatica
    if (alto - basso < 3.6 && (!meglio || voto < meglio.voto)) meglio = { voto, x, z, rot, basso, alto }
  }
  for (let giro = 0; giro <= 12; giro += 1.5) for (let l = -6; l <= 12; l += 2) for (const lato of [-1, 1]) prova(lato * (mezza + w / 2 + 0.5 + giro), l, 0)
  for (let giro = 0; giro <= 12; giro += 2) for (let l = -12; l <= 12; l += 3) prova(l, a + d / 2 + 0.5 + giro, 1.5)
  return meglio && { ...meglio, y: meglio.alto + 0.12 }
}
/** La neve che si vede: attorno alle case i piazzali battuti stanno più su del terreno vero, e chi ci sta sopra affonderebbe.
 *  Si guarda una volta, dall'alto, fra le maglie piccole lì attorno (il terreno grande lo dice già `altezza`). */
function neveVista(mondo, q) {
  const attorno = [], palla = new THREE.Sphere(), centro = new THREE.Vector3(q.x, q.y, q.z), raggio = new THREE.Raycaster(), giu = new THREE.Vector3(0, -1, 0), da = new THREE.Vector3()
  mondo.scena.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !o.geometry.attributes.position) return
    if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere()
    o.updateWorldMatrix(true, false); palla.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld)
    if (palla.radius < 120 && palla.center.distanceTo(centro) < palla.radius + 40) attorno.push(o)
  })
  return (x, z) => { const h = mondo.altezza(x, z); raggio.set(da.set(x, h + 2.2, z), giu); raggio.far = 2.2; const colpo = raggio.intersectObjects(attorno, false)[0]; return colpo ? Math.max(h, colpo.point.y) : h }
}
// ───────── Le cose ferme
function cantiere() {
  const pezzi = []
  const metti = (g, colore, x, y, z, ry = 0, rx = 0, rz = 0) => {
    const q = g.index ? g.toNonIndexed() : g; q.deleteAttribute('uv')
    q.applyMatrix4(M4.compose(P3.set(x, y, z), Q.setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), S3))
    const n = q.attributes.position.count, col = new Float32Array(n * 3); C.set(colore)
    for (let i = 0; i < n; i++) col.set([C.r, C.g, C.b], i * 3)
    q.setAttribute('color', new THREE.BufferAttribute(col, 3)); pezzi.push(q)
  }
  const scatola = (w, h, d, colore, x, y, z, ry = 0, rx = 0, rz = 0) => metti(new THREE.BoxGeometry(w, h, d), colore, x, y, z, ry, rx, rz)
  const cilindro = (r0, r1, h, colore, x, y, z, lati = 10, rx = 0, rz = 0) => metti(new THREE.CylinderGeometry(r0, r1, h, lati), colore, x, y, z, 0, rx, rz)
  const asta = (a, b, r, colore) => { const v = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)), m = new THREE.Vector3(...a).addScaledVector(v, 0.5); const e = new THREE.Euler().setFromQuaternion(Q.setFromUnitVectors(SU, v.clone().normalize()), 'YXZ'); metti(new THREE.CylinderGeometry(r, r, v.length(), 4, 1, true), colore, m.x, m.y, m.z, e.y, e.x, e.z) }
  return { metti, scatola, cilindro, asta, chiudi: () => { const g = mergeGeometries(pezzi); for (const p of pezzi) p.dispose(); return g } }
}
const LEGNI = ['#a87448', '#99683f', '#b58152', '#8f5f39'], SCI = ['#d8232a', '#1668d0', '#f2b01e', '#10a37f', '#7b2d8e', '#ff6a1a', '#23272e', '#eef1f4']
/** Panche e tavolo da birreria, lunghi lungo x (o z se `giro`). */
function tavolata(B, x, z, giro = 0, lungo = 2.1) {
  const s = Math.sin(giro), c = Math.cos(giro), m = (w, h, d, col, u, y, v) => B.scatola(w, h, d, col, x + u * c + v * s, y, z - u * s + v * c, giro)
  m(lungo, 0.07, 0.8, '#d79a4f', 0, 0.78, 0)
  for (const v of [-0.66, 0.66]) m(lungo, 0.06, 0.28, '#c78a44', 0, 0.47, v)
  for (const u of [-lungo / 2 + 0.22, lungo / 2 - 0.22]) { m(0.06, 0.76, 0.62, '#3d4248', u, 0.38, 0); for (const v of [-0.66, 0.66]) m(0.05, 0.45, 0.2, '#3d4248', u, 0.22, v) }
}
/** I boccali e i piatti lasciati sul tavolo. */
function sulTavolo(B, x, z, seme) {
  for (let i = 0; i < 4; i++) {
    const u = x - 0.75 + i * 0.5 + (caso(seme + i) - 0.5) * 0.15, v = z + (caso(seme + i * 3) - 0.5) * 0.4
    if (i % 2) { B.cilindro(0.052, 0.052, 0.14, '#d98a0b', u, 0.885, v, 8); B.cilindro(0.056, 0.056, 0.045, '#fff6e0', u, 0.975, v, 8) } else { B.cilindro(0.15, 0.13, 0.02, '#f2f0ea', u, 0.825, v, 10); B.cilindro(0.06, 0.07, 0.05, '#c9772b', u - 0.03, 0.855, v, 7); B.scatola(0.11, 0.035, 0.035, '#8e3b22', u + 0.04, 0.85, v + 0.03, caso(i + seme) * 3) }
  }
}
/** Un mucchio di neve tondo (vertici fusi: ombra morbida, non a facce). */
const mucchio = (r) => { const g = new THREE.IcosahedronGeometry(r, 2); g.deleteAttribute('uv'); g.deleteAttribute('normal'); const u = mergeVertices(g); u.computeVertexNormals(); g.dispose(); return u.scale(1.5, 0.45, 1) }
function cassa(B, x, y, z) { B.scatola(0.7, 1.05, 0.55, '#15171b', x, y + 0.52, z); for (const [dy, r] of [[0.74, 0.21], [0.3, 0.13]]) { B.cilindro(r, r, 0.03, '#3a3f47', x, y + dy, z + 0.285, 14, Math.PI / 2); B.cilindro(r * 0.4, r * 0.4, 0.05, '#aeb4bd', x, y + dy, z + 0.29, 10, Math.PI / 2) } }

function scrittaGrande(testo, sotto, largo) {
  const c = document.createElement('canvas'); c.width = 768; c.height = 192; const x = c.getContext('2d')
  x.fillStyle = '#b3161d'; x.fillRect(0, 0, 768, 192); x.strokeStyle = '#fff5df'; x.lineWidth = 8; x.strokeRect(10, 10, 748, 172)
  x.fillStyle = '#fff5df'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 104px "Barlow Condensed", sans-serif'; x.fillText(testo, 384, sotto ? 78 : 100, 700)
  if (sotto) { x.fillStyle = '#ffd76a'; x.font = '700 40px "Barlow Condensed", sans-serif'; x.fillText(sotto, 384, 152, 700) }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4
  const o = new THREE.Mesh(new THREE.PlaneGeometry(largo, largo / 4), new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.25 }))
  return o
}

const matCose = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72 })
const matLuce = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })
const COLORI_LUCE = ['#ff3b30', '#ffd21f', '#35e06a', '#2fa8ff', '#ff4fd0', '#ffffff'].map((c) => new THREE.Color(c).multiplyScalar(1.7))

// ───────── Una festa
function monta(mondo, F, q) {
  const G = new THREE.Group(); G.position.set(q.x, q.y, q.z); G.rotation.y = q.rot
  const B = cantiere(), gente = [], lampadine = [], cr = Math.cos(q.rot), sr = Math.sin(q.rot)
  const visto = neveVista(mondo, q) // prima di aggiungere la festa alla scena
  const W = q.w, D = q.d, suolo = (u, v) => mondo.altezza(q.x + u * cr + v * sr, q.z - u * sr + v * cr) - q.y
  // la pedana di assi, con il bordo che scende fino alla neve
  const assi = Math.round(W / 0.42)
  for (let i = 0; i < assi; i++) B.scatola(W / assi - 0.015, 0.08, D, LEGNI[(i * 7) % 4], -W / 2 + (i + 0.5) * W / assi, -0.04, 0)
  for (const [n, lungo, punto, giro] of [[Math.round(W / 1.2), W, (t) => [t, D / 2], 0], [Math.round(W / 1.2), W, (t) => [t, -D / 2], 0], [Math.round(D / 1.2), D, (t) => [W / 2, t], Math.PI / 2], [Math.round(D / 1.2), D, (t) => [-W / 2, t], Math.PI / 2]])
    for (let i = 0; i < n; i++) { const t = -lungo / 2 + (i + 0.5) * lungo / n, [u, v] = punto(t), giu = Math.min(-0.3, suolo(u, v) - 0.25); B.scatola(lungo / n + 0.01, -giu, 0.1, i % 2 ? '#6d4729' : '#77502f', u, giu / 2 - 0.02, v, giro) }
  // mucchi di neve spalata agli angoli
  for (let i = 0; i < 9; i++) { const u = (caso(i * 3.1) - 0.5) * (W + 1), v = (i % 2 ? 1 : -1) * (D / 2 + 0.5); B.metti(mucchio(0.5 + caso(i) * 0.4), '#eef4fb', u, suolo(u, v) + 0.05, v, caso(i * 7) * 6) }
  // sci piantati davanti
  for (let i = 0; i < (q.grande ? 22 : 12); i++) { const u = -W / 2 + 0.6 + i * 0.34 + (i % 2) * 0.05 + (i >= 11 ? W - 8.8 : 0), v = D / 2 + 0.75, h = suolo(u, v); B.scatola(0.09, 1.65, 0.025, SCI[(i >> 1) % 8], u, h + 0.7, v, 0, -0.1); B.scatola(0.085, 0.1, 0.09, '#1a1d22', u, h + 0.85, v - 0.04) }

  const persona = (azione, x, z, yaw, extra = {}) => {
    const n = gente.length, lista = azione === 'male' || azione === 'dj' || azione === 'fisa' ? SENZA : azione === 'balla' || azione === 'sopra' || azione === 'mangia' || azione === 'siede' ? null : CON_BIRRA
    const v = extra.v ?? (lista ? lista[(n * 3 + 1) % lista.length] : (n * 5 + 2) % FESTAIOLI.length)
    gente.push({ azione, v, x, y: 0, z, yaw, f: caso(n * 9.7 + W), g: 0, ...extra })
  }
  const tavoloConGente = (x, z, seme, mangiano = 4) => {
    tavolata(B, x, z); sulTavolo(B, x, z, seme)
    ;[[-0.5, -0.66], [0.4, -0.66], [-0.3, 0.66], [0.55, 0.66]].slice(0, mangiano).forEach(([dx, dz], i) => persona(i % 3 === 0 ? 'mangia' : i % 3 === 1 ? 'siede' : 'mangia', x + dx, z + dz, dz < 0 ? 0 : Math.PI, { y: -0.01 }))
  }
  const brindisi = (x, z, quanti, gruppo, raggio = 0.62) => { for (let i = 0; i < quanti; i++) { const a = i / quanti * Math.PI * 2 + 0.4, u = x + Math.sin(a) * raggio, v = z + Math.cos(a) * raggio; persona('brinda', u, v, a + Math.PI, { g: gruppo }) } }
  const asta = (x, z, h) => B.cilindro(0.045, 0.06, h, '#d9dde2', x, h / 2, z, 8)
  const bandiere = []
  const bandiera = (x, z, h = 5.2) => { asta(x, z, h); B.metti(new THREE.SphereGeometry(0.08, 8, 6), '#e2b53c', x, h + 0.05, z); bandiere.push([x, h - 0.12, z]) }
  /** Un filo di lampadine fra due punti, che fa la pancia; sotto, le bandierine. */
  const filo = (a, b, pancia = 0.45, festoni = false) => {
    const L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(3, Math.round(L / 0.6)), p = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - pancia * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]
    for (let i = 0; i < n; i++) {
      B.asta(p(i / n), p((i + 1) / n), 0.008, '#22262c')
      const m = p((i + 0.5) / n)
      if (festoni) B.metti(new THREE.ConeGeometry(0.12, 0.3, 3).scale(1, 1, 0.12), SCI[(i * 3) % 8], m[0], m[1] - 0.17, m[2], Math.atan2(-(b[2] - a[2]), b[0] - a[0]), Math.PI)
      else lampadine.push([m[0], m[1] - 0.075, m[2]])
    }
  }

  if (q.grande) {
    const fondo = -D / 2, palco = 0.55
    // palco con la console del DJ, le casse, il fisarmonicista e l'insegna
    B.scatola(7.2, palco, 2.6, '#3b2a1e', 0, palco / 2, fondo + 1.4); B.scatola(7.3, 0.06, 2.7, '#b3161d', 0, palco, fondo + 1.4)
    B.scatola(1.9, 0.95, 0.6, '#1c1f25', -1.3, palco + 0.48, fondo + 1.95); B.scatola(1.94, 0.08, 0.64, '#b9bec6', -1.3, palco + 0.99, fondo + 1.95)
    for (const dx of [-0.5, 0.5]) { B.cilindro(0.27, 0.27, 0.04, '#111316', -1.3 + dx, palco + 1.05, fondo + 1.93, 18); B.cilindro(0.09, 0.09, 0.05, dx < 0 ? '#ffd21f' : '#2fa8ff', -1.3 + dx, palco + 1.06, fondo + 1.93, 12) }
    for (const x of [-3.15, 3.15]) { cassa(B, x, palco, fondo + 1.5); cassa(B, x, palco + 1.05, fondo + 1.5) }
    persona('dj', -1.3, fondo + 1.3, 0, { y: palco, v: 2 }); persona('fisa', 1.35, fondo + 1.75, -0.15, { y: palco, v: 7 })
    for (const x of [-3.7, 3.7]) asta(x, fondo + 0.25, 5.7)
    const insegna = scrittaGrande('APRÈS-SKI', 'Heute Party · Stimmung bis Liftschluss', 7); insegna.position.set(0, 5.05, fondo + 0.25); G.add(insegna)
    // chi balla sui tavoli
    for (const [x, segno] of [[-5.4, 1], [5.4, -1]]) {
      tavolata(B, x, -0.9, Math.PI / 2, 2.6);
      persona('sopra', x, -1.6, segno * 1.1, { y: 0.815, v: segno > 0 ? 0 : 3 }); persona('sopra', x, -0.2, segno * 1.45, { y: 0.815, v: segno > 0 ? 5 : 1 })
      persona('brinda', x + segno * 1.15, -0.5, -segno * 1.57, { g: 3 + segno })
    }
    // la pista da ballo
    for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) { const n = j * 5 + i; if (n === 7 || n === 16) continue; persona('balla', -2.9 + i * 1.45 + (j % 2) * 0.55 - 0.25 + (caso(n) - 0.5) * 0.4, -2.9 + j * 1.25 + (caso(n + 40) - 0.5) * 0.45, (caso(n + 80) - 0.5) * 2.4 + (n % 3 === 0 ? Math.PI : 0)) }
    // le panche dove si mangia, i brindisi e il bar con l'ombrellone
    tavoloConGente(-5.3, 3.9, 11); tavoloConGente(5.3, 3.9, 23); tavoloConGente(1.9, 4.9, 37, 3)
    brindisi(-1.6, 4.2, 4, 1); brindisi(6.6, 1.5, 3, 2)
    const bx = -7, bz = -4.2
    B.scatola(2.2, 1.05, 0.7, '#7a4a28', bx, 0.52, bz); B.scatola(2.4, 0.08, 0.9, '#d9b98a', bx, 1.09, bz)
    for (let i = 0; i < 4; i++) { B.cilindro(0.052, 0.052, 0.14, '#d98a0b', bx - 0.8 + i * 0.5, 1.2, bz + 0.2, 8); B.cilindro(0.056, 0.056, 0.045, '#fff6e0', bx - 0.8 + i * 0.5, 1.29, bz + 0.2, 8) }
    for (const [dx, dy] of [[0, 0.36], [0.72, 0.36], [0.36, 0.98]]) { B.cilindro(0.34, 0.34, 0.7, '#8a5a30', bx - 0.4 + dx, dy, bz - 1.25, 12, Math.PI / 2); for (const d of [-0.22, 0.22]) B.cilindro(0.355, 0.355, 0.05, '#3d4248', bx - 0.4 + dx, dy, bz - 1.25 + d, 12, Math.PI / 2) }
    asta(bx, bz - 0.45, 2.9); B.metti(new THREE.ConeGeometry(1.75, 0.6, 8, 1, false), '#b3161d', bx, 3.1, bz - 0.2)
    persona('calmo', bx, bz - 0.7, 0, { v: 4 }); persona('beve', bx - 0.55, bz + 0.85, Math.PI - 0.3); persona('brinda', bx + 0.75, bz + 0.85, Math.PI + 0.4, { g: 4 }); persona('beve', bx + 1.6, bz + 0.3, -1.9)
    // bandiere e lucine
    const X = W / 2 - 0.25, Z = D / 2 - 0.25
    for (const [x, z] of [[-X, -Z], [X, -Z], [-X, Z], [X, Z]]) bandiera(x, z)
    filo([-X, 4.4, Z], [X, 4.4, Z], 0.7); filo([-X, 4.4, -Z], [-X, 4.4, Z]); filo([X, 4.4, -Z], [X, 4.4, Z]); filo([-X, 4.5, -Z], [X, 4.5, Z], 0.85); filo([X, 4.5, -Z], [-X, 4.5, Z], 0.85)
    filo([-X, 3.6, Z], [X, 3.6, Z], 0.35, true)
  } else {
    const fondo = -D / 2
    for (const x of [-1.9, 1.9]) cassa(B, x, 0, fondo + 0.6)
    B.scatola(1.1, 0.6, 0.5, '#1c1f25', 0, 0.9, fondo + 0.6); B.scatola(1.0, 0.6, 0.55, '#7a4a28', 0, 0.3, fondo + 0.6)
    for (const x of [-2.3, 2.3]) asta(x, fondo + 0.2, 4)
    const insegna = scrittaGrande('APRÈS-SKI', '', 4.4); insegna.position.set(0, 3.55, fondo + 0.2); G.add(insegna)
    tavolata(B, -3.4, -0.8, Math.PI / 2, 1.9); persona('sopra', -3.4, -0.9, 1.2, { y: 0.815, v: 3 })
    for (const [x, z, a] of [[-1.3, -1.7, 0.3], [0.2, -0.9, -0.4], [1.5, -2, -1], [-0.8, 0.4, 2.6], [1.1, 0.6, -2.4]]) persona('balla', x, z, a)
    tavoloConGente(3.1, 1.7, 51); brindisi(-2.2, 2.4, 3, 1); persona('beve', 3.9, -1.6, -1.1)
    const X = W / 2 - 0.2, Z = D / 2 - 0.2
    bandiera(-X, Z, 4.4); for (const [x, z] of [[X, Z], [X, -Z], [-X, -Z]]) asta(x, z, 3.4)
    filo([-X, 3.35, Z], [X, 3.35, Z]); filo([-X, 3.35, -Z], [-X, 3.35, Z]); filo([X, 3.35, -Z], [X, 3.35, Z]); filo([-X, 3.2, -Z], [X, 3.3, Z], 0.55, true); filo([X, 3.2, -Z], [-X, 3.3, Z], 0.55, true)
  }
  // dietro il rifugio, uno che ha alzato troppo il gomito (si fa vedere solo alla festa grande)
  let male = null
  if (q.grande && q.dietro) {
    const [x, z] = q.dietro, dx = x - q.x, dz = z - q.z, u = dx * cr - dz * sr, v = dx * sr + dz * cr
    persona('male', u, v, q.dietroYaw - q.rot, { y: visto(x, z) - q.y, v: 7 }); male = gente[gente.length - 1]
  }

  const cose = new THREE.Mesh(B.chiudi(), matCose); cose.castShadow = cose.receiveShadow = true; G.add(cose)

  // le bandiere del Tirolo (bianco sopra, rosso sotto), che sventolano: una maglia sola
  const NB = 7, pos = new Float32Array(bandiere.length * (NB + 1) * 3 * 3), col = new Float32Array(pos.length), idx = []
  bandiere.forEach((_, b) => {
    for (let r = 0; r < 3; r++) for (let i = 0; i <= NB; i++) { const k = (b * 3 + r) * (NB + 1) + i; C.set(r === 0 ? '#ffffff' : r === 1 ? '#f4f4f4' : '#d3151f'); if (r === 1) C.set('#d3151f'); col.set([C.r, C.g, C.b], k * 3) }
    for (let r = 0; r < 2; r++) for (let i = 0; i < NB; i++) { const a = (b * 3 + r) * (NB + 1) + i, c = a + NB + 1; idx.push(a, c, a + 1, a + 1, c, c + 1) }
  })
  const gb = new THREE.BufferGeometry(); gb.setAttribute('position', new THREE.BufferAttribute(pos, 3)); gb.setAttribute('color', new THREE.BufferAttribute(col, 3)); gb.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(pos.length).map((_, i) => (i % 3 === 2 ? 1 : 0)), 3)); gb.setIndex(idx)
  const tele = new THREE.Mesh(gb, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide, emissive: 0x111111 })); tele.frustumCulled = false; G.add(tele)
  const sventola = (t) => {
    bandiere.forEach(([x, y, z], b) => {
      for (let r = 0; r < 3; r++) for (let i = 0; i <= NB; i++) { const k = ((b * 3 + r) * (NB + 1) + i) * 3, u = i / NB; pos[k] = x + u * 1.5; pos[k + 1] = y - r * 0.45 - u * u * 0.22 + 0.06 * u * Math.sin(u * 7 - t * 6 + b); pos[k + 2] = z + 0.26 * u * Math.sin(u * 6 - t * 7 + b * 2) }
    })
    gb.attributes.position.needsUpdate = true
  }
  sventola(0)

  const luci = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.075, 1), matLuce, lampadine.length)
  lampadine.forEach((p, i) => { luci.setMatrixAt(i, M4.makeTranslation(...p)); luci.setColorAt(i, COLORI_LUCE[i % 6]) })
  luci.frustumCulled = false; G.add(luci)

  // coriandoli sparati a ogni «hey!» (solo alla festa grande)
  let coriandoli = null
  if (q.grande) {
    const N = 160, p = new Float32Array(N * 3).fill(-50), c = new Float32Array(N * 3), v = new Float32Array(N * 3), g = new THREE.BufferGeometry()
    for (let i = 0; i < N; i++) { C.set(SCI[i % 8]); c.set([C.r, C.g, C.b], i * 3) }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3))
    const o = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.11, vertexColors: true })); o.frustumCulled = false; o.visible = false; G.add(o)
    coriandoli = { o, p, v, N, vivi: 0 }
  }
  // l'uomo di dietro: le gocce, quando sta male
  let gocce = null
  if (male) {
    gocce = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.035, 0), new THREE.MeshStandardMaterial({ color: 0xb9d36a, roughness: 0.5 }), 9); gocce.frustumCulled = false; gocce.visible = false; G.add(gocce)
  }

  // la fisarmonica fra le mani del suonatore: il mantice si apre e si chiude
  let fisa = null
  const suonatore = gente.find((p) => p.azione === 'fisa')
  if (suonatore) {
    const f = new THREE.Group(), mantice = new THREE.Group(), estremi = []
    const pz = (g, col, x, m) => { const o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: col, roughness: 0.45 })); o.position.x = x; m.add(o); return o }
    for (let i = 0; i < 7; i++) pz(new THREE.BoxGeometry(0.035, i % 2 ? 0.27 : 0.33, i % 2 ? 0.14 : 0.18), i % 2 ? 0x22242a : 0x8c1016, (i - 3) * 0.037, mantice)
    for (const l of [-1, 1]) { const e = new THREE.Group(); pz(new THREE.BoxGeometry(0.09, 0.38, 0.2), 0xc4161c, 0, e); pz(new THREE.BoxGeometry(0.03, 0.3, 0.05), 0xf4f1ea, 0, e).position.set(0, 0, 0.12); f.add(e); estremi.push(e) }
    f.add(mantice); f.position.set(suonatore.x + Math.sin(suonatore.yaw) * 0.29, suonatore.y + 1.13, suonatore.z + Math.cos(suonatore.yaw) * 0.29); f.rotation.y = suonatore.yaw; G.add(f)
    fisa = (k) => { mantice.scale.x = k; estremi.forEach((e, i) => (e.position.x = (i ? 1 : -1) * (0.145 * k + 0.035))) }
  }

  // la gente: una maglia a istanze per ogni faccia
  const falso = new THREE.Mesh(), bande = []
  for (let v = 0; v < FESTAIOLI.length; v++) {
    const chi = gente.filter((p) => p.v === v); if (!chi.length) continue
    const geo = F.festaiolo(v, 1), o = new THREE.InstancedMesh(geo, materialeGente, chi.length)
    o.frustumCulled = false; o.castShadow = o.receiveShadow = true
    bande.push({ o, v, chi, lod: 1 }); G.add(o)
  }
  falso.geometry = bande[0].o.geometry; falso.updateMorphTargets()
  const aPiedi = camminatori(mondo, F, q, G, visto)
  const fumetti = new Map(Object.entries(FRASI).filter(([k]) => male || !k.startsWith('male')).map(([k, testi]) => [k, testi.map((t) => { const f = fumetto(t); f.visible = false; G.add(f); return f })]))
  return { G, gente, aPiedi, bande, falso, sventola, luci, lampadine, coriandoli, gocce, male, fisa, fumetti, battuta: -1 }
}

// ───────── Chi va e viene a piedi con gli scarponi, sulla neve attorno alla pedana
/** I tratti liberi (fuori pista, fuori dalle case) lungo i tre lati della pedana. */
function sentieri(mondo, q) {
  const c = Math.cos(q.rot), s = Math.sin(q.rot), P = (u, v) => [q.x + u * c + v * s, q.z - u * s + v * c]
  const W = q.w / 2, D = q.d / 2, out = []
  for (const [a, b] of [[[-W - 1, D + 1.9], [W + 1, D + 1.9]], [[W + 1.8, D + 1], [W + 1.8, -D]], [[-W - 1.8, -D], [-W - 1.8, D + 1]], [[-W, D + 3.1], [W, D + 3.1]]]) {
    let ok = true
    for (let i = 0; i <= 10 && ok; i++) { const [x, z] = P(a[0] + (b[0] - a[0]) * i / 10, a[1] + (b[1] - a[1]) * i / 10); ok = mondo.piste.vicina(x, z).margine < -0.8 && !mondo.paese?.occupato(x, z) && Math.abs(mondo.altezza(x, z) - q.y) < 4.5 }
    if (ok) out.push([a, b])
  }
  return out
}
function camminatori(mondo, F, q, G, visto) {
  const c = Math.cos(q.rot), s = Math.sin(q.rot)
  // le quote lungo ogni strada si prendono una volta sola
  const quote = ([a, b]) => Array.from({ length: 13 }, (_, i) => { const u = a[0] + (b[0] - a[0]) * i / 12, v = a[1] + (b[1] - a[1]) * i / 12; return visto(q.x + u * c + v * s, q.z - u * s + v * c) - q.y })
  const vie = sentieri(mondo, q); if (!vie.length) return []
  return Array.from({ length: q.grande ? 4 : 2 }, (_, i) => {
    const v = (i + (q.grande ? 0 : 1)) % CAMMINATORI.length, o = new THREE.Mesh(F.camminatore(v, 1), materialeGente)
    o.castShadow = true; o.userData.condivisa = true; G.add(o)
    return { o, v, lod: 1, via: vie[i % vie.length], quote: quote(vie[i % vie.length]), t: caso(i * 5.7 + q.w), verso: i % 2 ? 1 : -1, passo: caso(i), andatura: 0.95 + caso(i * 3) * 0.35, sosta: 0, fermo: 0, yaw: null }
  })
}

// ───────── Cosa fa ciascuno, a tempo di musica
const PASSI = [['balloA', 'balloB', 'balloA', 'balloB', 'mani', 'mani', 'hey', 'balloB'], ['balloB', 'hey', 'balloA', 'hey', 'balloB', 'balloA', 'mani', 'balloA'], ['mani', 'balloA', 'mani', 'balloB', 'balloA', 'balloB', 'balloA', 'hey']]
/** Il coro fa «hey!»: nelle battute pari del ritornello, sull'ultimo colpo (vedi schlager.js). */
const eHey = (B) => { const battuta = Math.floor(B / 4) % 16; return battuta >= 8 && battuta % 2 === 1 && ((B % 4) + 4) % 4 === 3 }

/** Riempie i pesi delle mosse di `p` al battito b; restituisce [salto, giro in più]. */
function mossa(p, b, w) {
  w.fill(0)
  const metti = (nome, k) => { const i = FESTA[nome]; if (i) w[i - 1] += k } // la prima mossa è la maglia stessa
  const B = Math.floor(b), t = b - B, k = liscio(0, 0.42, t)
  const fra = (a, c, x) => { metti(a, 1 - x); metti(c, x) }
  switch (p.azione) {
    case 'balla': case 'sopra': {
      const seq = PASSI[(p.f * 3) | 0], o = (p.f * 8) | 0, di = (n) => (eHey(n) ? 'hey' : seq[(n + o) % seq.length])
      fra(di(B - 1), di(B), k)
      const salto = Math.abs(Math.sin(Math.PI * b)) * (eHey(B) ? 0.22 : p.azione === 'sopra' ? 0.11 : 0.07)
      return [salto, Math.sin(b * Math.PI / 2 + p.f * 6) * (p.azione === 'sopra' ? 0.6 : 0.35)]
    }
    case 'brinda': { // il gruppo alza i boccali insieme, poi beve
      const fase = (b + p.g * 5) % 12
      if (fase < 3) fra('calmo', 'brindisi', liscio(0, 0.7, fase))
      else if (fase < 4) fra('brindisi', 'sorso', liscio(3, 3.8, fase))
      else if (fase < 6) fra('sorso', 'calmo', liscio(5, 6, fase))
      else if (eHey(B)) fra('calmo', 'brindisi', k); else fra('calmo', 'balloA', 0.12 + 0.12 * Math.sin(b * Math.PI))
      return [Math.abs(Math.sin(Math.PI * b)) * 0.02, 0]
    }
    case 'beve': { const fase = (b + p.f * 23) % 14; fra('calmo', 'sorso', liscio(0, 0.8, fase) * (1 - liscio(2.6, 3.6, fase))); return [Math.abs(Math.sin(Math.PI * b)) * 0.015, Math.sin(b * 0.35 + p.f * 6) * 0.2] }
    case 'calmo': fra('calmo', 'balloA', 0.1 + 0.1 * Math.sin(b * Math.PI)); return [0, Math.sin(b * 0.3) * 0.3]
    case 'mangia': case 'siede': {
      const fase = (b + p.f * 29) % 9
      if (eHey(B) || eHey(B - 1)) fra('seduto', 'alza', eHey(B) ? k : 1 - k)
      else fra('seduto', p.azione === 'mangia' ? 'mangia' : 'alza', liscio(0, 1, fase) * (1 - liscio(p.azione === 'mangia' ? 3 : 1.6, p.azione === 'mangia' ? 4 : 2.4, fase)))
      return [0, 0]
    }
    case 'dj': { if (eHey(B) || eHey(B - 1)) fra('dj', 'hey', eHey(B) ? k : 1 - k); else fra('dj', 'calmo', 0.1 + 0.15 * Math.abs(Math.sin(Math.PI * b))); return [Math.abs(Math.sin(Math.PI * b)) * 0.04, Math.sin(b * Math.PI / 4) * 0.25] }
    case 'fisa': { const x = 0.5 + 0.5 * Math.cos(Math.PI * b); fra('fisaA', 'fisaB', x); return [Math.abs(Math.sin(Math.PI * b)) * 0.05, Math.sin(b * Math.PI / 4) * 0.3] }
    case 'male': { // barcolla, si piega, si rialza: un giro ogni ventiquattro secondi
      const s = (b * 60 / 132) % 24, giu = liscio(6, 7, s) * (1 - liscio(10.6, 11.8, s))
      fra('calmo', 'piegato', giu); metti('balloA', (1 - giu) * 0.18 * (0.5 + 0.5 * Math.sin(s * 2.1)))
      return [0, Math.sin(s * 1.3) * 0.22 * (1 - giu)]
    }
  }
  return [0, 0]
}

export class Festa {
  constructor(mondo) {
    this.mondo = mondo; this.audio = null; this.voce = null; this.musica = new Schlager(); this.F = null; this.prima = 0
    this.posti = FESTE.flatMap((f) => {
      const c = mondo.case.find((c) => c.n === f.nome); if (!c) return []
      const q = cercaPosto(mondo, c, f.w, f.d); if (!q) return []
      // il retro del rifugio, per chi non si sente bene
      let dietro = null
      if (f.grande) {
        const [mezza, da] = c.piazzale ?? [10.5, -5, 11], s = Math.sin(c.rot), k = Math.cos(c.rot)
        for (const [lx, lz] of f.retro ?? [[-mezza * 0.55, da - 0.6], [-mezza * 0.55, da - 2.5], [mezza * 0.5, da - 1], [-mezza - 1.5, da]]) {
          const x = c.p[0] + lx * k + lz * s, z = c.p[1] - lx * s + lz * k
          if (mondo.piste.vicina(x, z).margine < -2 && !mondo.paese?.occupato(x, z)) { dietro = [x, z]; break }
        }
      }
      return [{ ...f, ...q, dietro, dietroYaw: c.rot + Math.PI + 0.7, scena: null }]
    })
    // le maglie della gente si preparano con calma, una per volta, prima che servano
    folla().then(async (F) => {
      const respiro = () => new Promise((r) => setTimeout(r, 30))
      for (let v = 0; v < FESTAIOLI.length; v++) for (const lod of [1, 2]) { await F.anticipa('festa', v, lod); await respiro(); F.festaiolo(v, lod) }
      for (let v = 0; v < CAMMINATORI.length; v++) for (const lod of [1, 2]) { await F.anticipa('passo', v, lod); await respiro(); F.camminatore(v, lod) }
      incidi().catch((e) => console.warn('[musica]', e)) // il disco si incide con calma, prima di servire
      this.F = F
    }).catch((e) => console.warn('[festa]', e))
    // non si scia in mezzo alla festa
    const urto = mondo.urto.bind(mondo)
    mondo.urto = (x, z) => {
      for (const q of this.posti) {
        const dx = x - q.x, dz = z - q.z, c = Math.cos(q.rot), s = Math.sin(q.rot), u = dx * c - dz * s, v = dx * s + dz * c
        const fu = q.w / 2 + 0.5 - Math.abs(u), fv = q.d / 2 + 1.1 - Math.abs(v)
        if (fu <= 0 || fv <= 0) continue
        const nu = fu < fv ? Math.sign(u) || 1 : 0, nv = fu < fv ? 0 : Math.sign(v) || 1
        return [x - (nu * c + nv * s) * 0.9, z - (-nu * s + nv * c) * 0.9]
      }
      return urto(x, z)
    }
  }

  /** Zitta con l'interruttore della voce. */
  get muta() { return !!this.voce && !this.voce.accesa }

  /** A ogni quadro del mondo aperto: la gente vicina si muove, la musica si sente secondo la distanza. */
  passo(camera, sciatore) {
    const ora = performance.now(), dt = Math.min(0.1, (ora - this.prima) / 1000); this.prima = ora
    const b = battito()
    this.occhio = camera.position
    let forza = 0, taglio = 600, lato = 0
    for (const q of this.posti) {
      const d = Math.hypot(q.x - sciatore.x, q.z - sciatore.z), dc = Math.hypot(q.x - camera.position.x, q.z - camera.position.z), vista = Math.min(d, dc)
      // la musica: piena sul posto, poi sempre più lontana e ovattata
      const pieno = q.grande ? 18 : 11, zero = q.grande ? 140 : 80, f = (1 - liscio(pieno, zero, d)) ** 1.5 * (q.grande ? 1 : 0.7)
      if (f > forza) {
        forza = f; taglio = 450 + 9000 * (1 - liscio(pieno * 0.6, zero * 0.7, d)) ** 2
        const e = camera.matrixWorld.elements, rx = e[0], rz = e[2], l = Math.hypot(q.x - camera.position.x, q.z - camera.position.z) || 1
        lato = Math.max(-1, Math.min(1, ((q.x - camera.position.x) * rx + (q.z - camera.position.z) * rz) / l)) * 0.85 * liscio(3, 14, d)
      }
      if (!q.scena) { if (vista < VISTA && this.F) { q.scena = monta(this.mondo, this.F, q); this.mondo.scena.add(q.scena.G) } else continue }
      q.scena.G.visible = vista < VISTA
      const S = q.scena
      S.resto = (S.resto ?? 0) + dt
      if (!S.mosso || (vista < MOSSA && S.resto >= (vista < VICINA ? 0.015 : 0.031))) { this.anima(q, b, Math.min(0.1, S.resto), vista); S.resto = 0; S.mosso = true }
    }
    if (this.audio?.c) { this.musica.collega(this.audio.c, this.audio.g); this.musica.suona(this.muta ? 0 : forza, taglio, lato) }
    this.forza = forza
  }

  anima(q, b, dt, dist) {
    const S = q.scena, w = S.falso.morphTargetInfluences, lod = dist < VICINA ? 1 : 2
    for (const banda of S.bande) {
      const o = banda.o
      if (banda.lod !== lod) { banda.lod = lod; o.geometry = this.F.festaiolo(banda.v, lod); o.castShadow = lod === 1 }
      banda.chi.forEach((p, i) => {
        const [salto, giro] = mossa(p, b, w)
        o.setMorphAt(i, S.falso)
        o.setMatrixAt(i, M4.compose(P3.set(p.x, p.y + salto, p.z), Q.setFromAxisAngle(SU, p.yaw + giro), S3.set(1, 1, 1)))
      })
      o.instanceMatrix.needsUpdate = true; o.morphTexture.needsUpdate = true
    }
    const t = b * 60 / 132, B = Math.floor(b)
    S.sventola(t); S.fisa?.(0.75 + 0.55 * (0.5 - 0.5 * Math.cos(Math.PI * b)))
    if (B !== S.battuta) { // a ogni colpo di cassa le lucine cambiano colore
      S.battuta = B
      S.lampadine.forEach((_, i) => S.luci.setColorAt(i, COLORI_LUCE[(i + B) % 6])); S.luci.instanceColor.needsUpdate = true
      if (eHey(B)) this.spara(S)
      if (dist < 45) this.parole(q, B)
    }
    if (S.coriandoli?.vivi > 0) this.cadono(S.coriandoli, dt)
    if (S.male) this.maluccio(q, t, dist)
    for (const due of S.fumetti.values()) for (const f of due) if (f.visible && (f.userData.fino -= dt) <= 0) f.visible = false
    this.cammina(q, dt, lod)
  }

  /** Il passo segue la strada fatta (il piede a terra non scivola); in fondo al tratto ci si ferma, ci si gira e si torna. */
  cammina(q, dt, lod) {
    for (const p of q.scena.aPiedi) {
      if (p.lod !== lod) { p.lod = lod; p.o.geometry = this.F.camminatore(p.v, lod); p.o.castShadow = lod === 1; p.o.updateMorphTargets() }
      const [a, b] = p.via, L = Math.hypot(b[0] - a[0], b[1] - a[1])
      const meta = p.sosta > 0 ? 1 : 0
      p.fermo += Math.max(-dt * 4, Math.min(dt * 4, meta - p.fermo))
      if (p.sosta > 0) p.sosta -= dt
      else {
        const avanti = p.andatura * dt * (1 - p.fermo)
        p.t += p.verso * avanti / L; p.passo = (p.passo + avanti / PASSO) % 1
        if (p.t > 1 || p.t < 0) { p.t = Math.max(0, Math.min(1, p.t)); p.verso = -p.verso; p.sosta = 1.5 + Math.random() * 4 }
      }
      const u = a[0] + (b[0] - a[0]) * p.t, v = a[1] + (b[1] - a[1]) * p.t, j = Math.min(11, p.t * 12 | 0), fr = p.t * 12 - j
      // verso dove si va (o si andrà dopo la sosta): ci si gira piano
      const yaw = Math.atan2((b[0] - a[0]) * p.verso, (b[1] - a[1]) * p.verso)
      p.yaw = p.yaw === null ? yaw : p.yaw + Math.atan2(Math.sin(yaw - p.yaw), Math.cos(yaw - p.yaw)) * Math.min(1, dt * 3)
      p.o.position.set(u, p.quote[j] + (p.quote[j + 1] - p.quote[j]) * fr + 0.02, v); p.o.rotation.y = p.yaw
      // i pesi: fra i due fotogrammi del ciclo vicini, e verso la posa da fermo
      const w = p.o.morphTargetInfluences, f = p.passo * 6, i = f | 0, k = f - i, va = 1 - p.fermo
      w.fill(0); for (const [n, x_] of [[i % 6, (1 - k) * va], [(i + 1) % 6, k * va], [6, p.fermo]]) if (n) w[n - 1] += x_
    }
  }

  /** Un fumetto in un punto della festa (già disegnato, si accende e si sposta). */
  grida(S, chiave, x, y, z, secondi, quale = 0) {
    const f = S.fumetti.get(chiave)?.[quale]; if (!f) return
    f.position.set(x, y, z); f.visible = true; f.userData.fino = secondi
  }

  parole(q, B) {
    const S = q.scena
    if (eHey(B)) { const p = S.gente.find((o) => o.azione === 'sopra'); if (p) this.grida(S, 'hey', p.x, p.y + 2.3, p.z, 0.45) }
    else if (B % 24 === 0) { const chi = S.gente.filter((o) => o.azione === 'brinda'); const p = chi[(B / 24) % chi.length | 0]; if (p) this.grida(S, 'prost', p.x, 2.25, p.z, 1.4) }
    else if (B % 24 === 12) { const chi = S.gente.filter((o) => o.azione === 'mangia'); const p = chi[((B / 24) | 0) % chi.length]; if (p) this.grida(S, 'fame', p.x, 2.0, p.z, 2, B % 48 === 12 ? 0 : 1) }
  }

  spara(S) {
    const c = S.coriandoli; if (!c) return
    for (let i = 0; i < c.N; i++) {
      const lato = i % 2 ? 1 : -1
      c.p.set([lato * 3.4, 2.7, -4.6], i * 3); c.v.set([-lato * (0.6 + Math.random() * 3), 1.5 + Math.random() * 3.5, Math.random() * 4], i * 3)
    }
    c.vivi = 3.2; c.o.visible = true
  }
  cadono(c, dt) {
    c.vivi -= dt
    for (let i = 0; i < c.N * 3; i += 3) {
      c.v[i] *= 1 - dt * 1.4; c.v[i + 2] *= 1 - dt * 1.4; c.v[i + 1] = Math.max(-1.1, c.v[i + 1] - 6 * dt)
      c.p[i] += (c.v[i] + 0.3 * Math.sin(i + c.vivi * 9)) * dt; c.p[i + 2] += c.v[i + 2] * dt; c.p[i + 1] = Math.max(0.02, c.p[i + 1] + c.v[i + 1] * dt)
    }
    c.o.geometry.attributes.position.needsUpdate = true; if (c.vivi <= 0) c.o.visible = false
  }

  maluccio(q, t, dist) {
    const S = q.scena, p = S.male, s = t % 24, yaw = p.yaw, g = S.gocce
    const fx = Math.sin(yaw), fz = Math.cos(yaw)
    g.visible = (s > 7.4 && s < 8.6) || (s > 9.2 && s < 10.2)
    if (g.visible) {
      for (let i = 0; i < 9; i++) { const u = ((s * 1.9 + i / 9) % 1), av = 0.56 + u * 0.3; g.setMatrixAt(i, M4.makeTranslation(p.x + fx * av + (caso(i) - 0.5) * 0.09, p.y + 1.05 * (1 - u * u) + 0.02, p.z + fz * av + (caso(i + 3) - 0.5) * 0.09)) }
      g.instanceMatrix.needsUpdate = true
    }
    if (dist > 60) return
    // i fumetti si vedono attraverso i muri: i suoi solo a chi gli sta vicino
    const c = Math.cos(q.rot), r = Math.sin(q.rot)
    if (!this.occhio || Math.hypot(this.occhio.x - q.x - p.x * c - p.z * r, this.occhio.z - q.z + p.x * r - p.z * c) > 14) return
    if (s > 5.2 && s < 5.3) this.grida(S, 'male1', p.x, p.y + 2.2, p.z, 1.4)
    else if (s > 7.4 && s < 7.5) this.grida(S, 'male2', p.x + fx * 0.5, p.y + 1.7, p.z + fz * 0.5, 2.2)
    else if (s > 12.4 && s < 12.5) this.grida(S, 'male3', p.x, p.y + 2.2, p.z, 3)
  }

  togli() { for (const q of this.posti) if (q.scena) this.mondo.scena.remove(q.scena.G); this.musica.chiudi() }
}
