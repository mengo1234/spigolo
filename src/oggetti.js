// La cassetta degli attrezzi per gli oggetti di gioco: pezzi colorati fusi in una sola maglia, scritte e stoffe
// su un'unica tela, bandiere che sventolano, vernice sulla neve. Ogni oggetto costa una o due chiamate di disegno.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { conScorza, scorzato } from './scorza.js'

export const VENTO = { value: 0 }
/** Quanto tira adesso: brezza, folata (0–1). Lo porta avanti avventura.js dal vento vero: le stoffe si muovono piano col sereno e sbattono in bufera. */
export const SOFFIO = { value: new THREE.Vector2(0.3, 0) }

let _solido = null, _vernice = null
/** Plastica, metallo e neve colorati vertice per vertice. */
export const solido = () => (_solido ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.05 }))
/** La tinta spruzzata sulla neve: segue il terreno e non sfarfalla. */
export const vernice = () => (_vernice ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, transparent: true, opacity: 0.86, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 }))

const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), UNO = new THREE.Vector3(1, 1, 1), V = new THREE.Vector3()
/** Sposta una geometria: posizione, giro (x, y, z) e scala. */
export function metti(g, [x = 0, y = 0, z = 0] = [], [a = 0, b = 0, c = 0] = [], s = null) {
  g.applyMatrix4(M4.compose(V.set(x, y, z), Q.setFromEuler(E.set(a, b, c)), s ? new THREE.Vector3(...s) : UNO))
  return g
}

/** Un pezzo di un solo colore, o di colore deciso vertice per vertice: colore(x, y, z, u, v). */
export function tinto(geo, colore) {
  const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, uv = g.attributes.uv, c = new THREE.Color(), out = new Float32Array(p.count * 3)
  for (let i = 0; i < p.count; i++) {
    c.set(typeof colore === 'function' ? colore(p.getX(i), p.getY(i), p.getZ(i), uv?.getX(i), uv?.getY(i)) : colore)
    out.set([c.r, c.g, c.b], i * 3)
  }
  g.setAttribute('color', new THREE.BufferAttribute(out, 3)); g.deleteAttribute('uv')
  return g
}

export function fondi(pezzi, materiale = solido(), ombra = true) {
  if (materiale === _solido && pezzi.some((g) => g.attributes.scorza)) { conScorza(pezzi); materiale = scorzato() } // c'è del legno o del sasso vero: scorza.js
  const m = new THREE.Mesh(mergeGeometries(pezzi), materiale)
  for (const g of pezzi) g.dispose()
  m.castShadow = ombra; m.receiveShadow = true
  return m
}

export const tubo = (a, b, r, colore, lati = 6) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(), g = new THREE.CylinderGeometry(r, r, L, lati, 1)
  g.applyMatrix4(M4.compose(V.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), Q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.divideScalar(L || 1)), UNO))
  return tinto(g, colore)
}
export const scatola = (w, h, d, colore, dove, giro) => tinto(metti(new THREE.BoxGeometry(w, h, d), dove, giro), colore)

/** Una palla irregolare, come la neve compattata a mano. */
export function grumo(r, ruvido = 0.06, seme = 0, lati = 24) {
  const g = new THREE.SphereGeometry(r, lati, Math.round(lati * 0.7)), p = g.attributes.position
  const n = (x, y, z) => { const v = Math.sin(x * 37.7 + y * 91.3 + z * 53.1 + seme) * 43758.5453; return v - Math.floor(v) }
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), X = Math.round(x * 100) / 100, Y = Math.round(y * 100) / 100, Z = Math.round(z * 100) / 100
    const k = 1 + ruvido * (n(X, Y, Z) - 0.5) + ruvido * 0.7 * Math.sin((X + Y * 1.7) * 9 / r * 0.5 + seme) * Math.sin((Z - Y) * 7 / r * 0.5)
    p.setXYZ(i, x * k, y * k, z * k)
  }
  g.computeVertexNormals()
  return g
}

// ───────── La tela di tutte le scritte e le stoffe
const LARGA = 2048, ALTA = 2048
let tela = null, mappa = null, scaffali = []
const zone = new Map()
export function zona(chiave, w, h, disegna) {
  const gia = zone.get(chiave); if (gia) return gia
  if (!tela) { tela = document.createElement('canvas'); tela.width = LARGA; tela.height = ALTA; mappa = new THREE.CanvasTexture(tela); mappa.colorSpace = THREE.SRGBColorSpace; mappa.anisotropy = 8 }
  let s = scaffali.find((s) => s.h >= h && s.h <= h * 1.35 && s.x + w + 4 <= LARGA)
  if (!s) { const y = scaffali.reduce((m, q) => Math.max(m, q.y + q.h + 4), 0); scaffali.push((s = { x: 0, y, h })) }
  if (s.y + h > ALTA) console.warn('[oggetti] tela delle scritte piena', chiave)
  const x = tela.getContext('2d'); x.save(); x.translate(s.x, s.y); x.beginPath(); x.rect(0, 0, w, h); x.clip(); disegna(x, w, h); x.restore()
  const r = { u0: (s.x + 1) / LARGA, u1: (s.x + w - 1) / LARGA, v0: 1 - (s.y + h - 1) / ALTA, v1: 1 - (s.y + 1) / ALTA }
  s.x += w + 4; zone.set(chiave, r); mappa.needsUpdate = true
  return r
}
export const tinta = (colore) => zona(`c${colore}`, 12, 12, (x) => { x.fillStyle = colore; x.fillRect(0, 0, 12, 12) })

const font = (px, peso = 800) => `${peso} ${px}px "Barlow Condensed", "Arial Narrow", sans-serif`
/** Uno striscione: fondo, filetti bianchi e la scritta grande. */
export const striscione = (testo, fondo, scacchi = false) => zona(`s${testo}|${fondo}|${scacchi}`, 640, 128, (x) => {
  const g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, fondo); g.addColorStop(1, '#' + new THREE.Color(fondo).multiplyScalar(0.7).getHexString())
  x.fillStyle = g; x.fillRect(0, 0, 640, 128); x.fillStyle = '#fff'; x.fillRect(0, 0, 640, 8); x.fillRect(0, 120, 640, 8)
  const lati = scacchi ? 96 : 0
  if (scacchi) for (const da of [0, 640 - lati]) for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#fff' : '#111418'; x.fillRect(da + i * 24, 16 + j * 24, 24, 24) }
  x.fillStyle = '#fff'; x.font = font(88); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(testo, 320, 68, 600 - lati * 2)
})
export const scacchiera = (colonne = 24) => zona(`q${colonne}`, colonne * 16, 32, (x) => { for (let i = 0; i < colonne; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? '#fff' : '#111418'; x.fillRect(i * 16, j * 16, 16, 16) } })
/** La scritta in verticale delle bandiere a vela. */
const telaVela = (testo, fondo, sopra) => zona(`v${testo}|${fondo}|${sopra}`, 128, 512, (x) => {
  x.fillStyle = fondo; x.fillRect(0, 0, 128, 512); x.fillStyle = sopra; x.fillRect(0, 0, 128, 84); x.fillStyle = '#fff'; x.fillRect(0, 84, 128, 10)
  x.save(); x.translate(62, 300); x.rotate(-Math.PI / 2); x.fillStyle = '#fff'; x.font = font(92); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(testo, 0, 4, 380); x.restore()
})

let _stampa = null
export function stampa() {
  if (_stampa) return _stampa
  zona('avvio', 4, 4, () => {})
  _stampa = new THREE.MeshBasicMaterial({ map: mappa, color: 0xe4e4e4, alphaTest: 0.4 })
  _stampa.onBeforeCompile = (s) => {
    s.uniforms.uT = VENTO; s.uniforms.uSoffio = SOFFIO
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 vento; uniform float uT; uniform vec2 uSoffio;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat fase=uT*5.2+position.y*2.4+position.x*.9+position.z*.7; transformed+=vento*((.45+.9*uSoffio.x+.9*uSoffio.y)*(sin(fase)+.4*sin(fase*2.1+1.3))+uSoffio.y*(.5+.45*sin(fase*4.3+.7)));')
  }
  return _stampa
}

/** Un'altra tela, per chi ha tante scritte sue: { zona(chiave, w, h, disegna), stampa } dello stesso stampo di quella in comune. */
export function foglio(L, A) {
  const tela = document.createElement('canvas'), righe = [], zone = new Map(); tela.width = L; tela.height = A
  const mappa = new THREE.CanvasTexture(tela); mappa.colorSpace = THREE.SRGBColorSpace; mappa.anisotropy = 8
  return { mappa, stampa: new THREE.MeshBasicMaterial({ map: mappa, color: 0xe4e4e4, alphaTest: 0.4 }), zona(chiave, w, h, disegna) {
    const gia = zone.get(chiave); if (gia) return gia
    let s = righe.find((s) => s.h >= h && s.h <= h * 1.5 && s.x + w + 4 <= L); if (!s) { const y = righe.reduce((m, q) => Math.max(m, q.y + q.h + 4), 0); righe.push((s = { x: 0, y, h })) }
    if (s.y + h > A) console.warn('[oggetti] foglio delle scritte pieno', chiave)
    const x = tela.getContext('2d'); x.save(); x.translate(s.x, s.y); x.beginPath(); x.rect(0, 0, w, h); x.clip(); disegna(x, w, h); x.restore()
    const r = { u0: (s.x + 1) / L, u1: (s.x + w - 1) / L, v0: 1 - (s.y + h - 1) / A, v1: 1 - (s.y + 1) / A }; s.x += w + 4; zone.set(chiave, r); mappa.needsUpdate = true; return r
  } }
}

/** Triangoli dati a mano: posizioni, coordinate nella zona (0..1) e quanto sventola ogni vertice. */
export function stoffa(punti, uvs, onde, r) {
  const n = punti.length, g = new THREE.BufferGeometry(), uv = new Float32Array(n * 2)
  uvs.forEach(([u, v], i) => uv.set([r.u0 + (r.u1 - r.u0) * u, r.v0 + (r.v1 - r.v0) * v], i * 2))
  g.setAttribute('position', new THREE.Float32BufferAttribute(punti.flat(), 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  g.setAttribute('vento', new THREE.Float32BufferAttribute(onde ? onde.flat() : new Float32Array(n * 3), 3))
  return g
}
/** Un rettangolo stampato, rivolto verso +z (girato di giro intorno a y). */
export function pannello(r, w, h, [x, y, z], giro = 0) {
  const c = Math.cos(giro), s = Math.sin(giro), P = (u, v) => [x + (u - 0.5) * w * c, y + (v - 0.5) * h, z - (u - 0.5) * w * s]
  const q = [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]
  return stoffa(q.map(([u, v]) => P(u, v)), q, null, r)
}
/** Leggibile da tutte e due le parti. */
export const doppio = (r, w, h, [x, y, z], spesso = 0.02) => [pannello(r, w, h, [x, y, z + spesso]), pannello(r, w, h, [x, y, z - spesso], Math.PI)]

/** Una bandiera a vela alta `alto`, piantata in (x, y, z), che si apre verso x*verso: asta nei solidi, telo nelle stoffe. */
export function vela({ solidi, teli }, [x, y, z], { alto = 5, largo = 1.15, verso = 1, testo = '', fondo = '#d3231f', sopra = '#10233c' }) {
  const NV = 12, NU = 3, r = telaVela(testo, fondo, sopra)
  const curva = (v) => (v > 0.72 ? ((v - 0.72) / 0.28) ** 2 : 0)
  const asta = (v) => curva(v) * largo * 0.72, fuori = (v) => Math.max(asta(v) + 0.04, largo * (0.72 + 0.34 * Math.sin(v * 2.2)) - curva(v) * largo * 0.12)
  const quota = (v) => 0.2 + 0.8 * v - 0.075 * curva(v)
  const P = (u, v) => [x + verso * (asta(v) + (fuori(v) - asta(v)) * u), y + quota(v) * alto, z]
  for (const faccia of [1, -1]) {
    const punti = [], uv = [], onde = []
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) {
      const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i, j + 1]]
      for (const k of faccia * verso > 0 ? q : [q[0], q[2], q[1], q[3], q[5], q[4]]) {
        const u = k[0] / NU, v = k[1] / NV, p = P(u, v); p[2] += faccia * 0.012
        punti.push(p); uv.push([faccia * verso > 0 ? u : 1 - u, v]); onde.push([0, 0, 0.11 * u * (0.4 + 0.6 * Math.sin(v * 3))])
      }
    }
    teli.push(stoffa(punti, uv, onde, r))
  }
  let prima = [x, y - 0.1, z]
  for (let j = 0; j <= 8; j++) { const v = j / 8, p = [x + verso * asta(v), y + quota(v) * alto, z]; solidi.push(tubo(prima, p, 0.032, '#c9d1dc', 5)); prima = p }
  solidi.push(tinto(metti(new THREE.CylinderGeometry(0.2, 0.28, 0.14, 8), [x, y + 0.05, z]), '#1a1f29'))
}

/** Porta al suo posto quello che è stato costruito attorno all'origine: girato di giro intorno a y e spostato. */
export function gira({ solidi, teli }, dove, giro) {
  const c = Math.cos(giro), s = Math.sin(giro)
  for (const g of teli) { const v = g.attributes.vento; for (let i = 0; i < v.count; i++) v.setXYZ(i, v.getX(i) * c + v.getZ(i) * s, v.getY(i), v.getZ(i) * c - v.getX(i) * s) }
  for (const g of [...solidi, ...teli]) metti(g, dove, [0, giro, 0])
  return { solidi, teli }
}

/** Un filo di bandierine colorate fra due punti, un po' cadente. */
export function festoni({ solidi, teli }, a, b, colori = ['#d3231f', '#ffd21f', '#1466d2', '#ffffff', '#14a05a'], passo = 0.46) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(2, Math.floor(L / passo))
  const su = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 0.35 * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]
  let prima = a
  for (let i = 1; i <= 6; i++) { const p = su(i / 6); solidi.push(tubo(prima, p, 0.012, '#2a2f3a', 3)); prima = p }
  const dx = (b[0] - a[0]) / L, dz = (b[2] - a[2]) / L
  for (let i = 0; i < n; i++) {
    const p = su((i + 0.12) / n), q = su((i + 0.88) / n), m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 0.46, (p[2] + q[2]) / 2], r = tinta(colori[i % colori.length]), onda = [-dz * 0.09, 0, dx * 0.09]
    for (const f of [[p, q, m], [p, m, q]]) teli.push(stoffa(f, [[0, 0], [1, 0], [0.5, 1]], f.map((v) => (v === m ? onda : [0, 0, 0])), r))
  }
}

/** Una striscia di vernice sul terreno fra le file di punti [x, z] di sinistra e destra. */
export function striscia(altezza, sinistra, destra, colore, su = 0.07, base = 0) {
  const pos = [], nor = []
  const P = ([x, z]) => [x, altezza(x, z) + su - base, z]
  for (let i = 0; i + 1 < sinistra.length; i++) for (const q of [sinistra[i], destra[i], sinistra[i + 1], destra[i], destra[i + 1], sinistra[i + 1]]) { pos.push(...P(q)); nor.push(0, 1, 0) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  return tinto(g, colore)
}

/** L'arco gonfiabile: gambe e traversa in un tubo solo, striscione sui due lati, pesi a terra.
 *  Coordinate dell'arco: x di traverso, y in su, z verso valle. */
export function arco({ solidi, teli }, { mezzo, alto = 5.6, piede = [0, 0], colore, testo, scacchi = false, fondo = colore }) {
  const P = (x, y) => new THREE.Vector3(x, y, 0), C = 1.15, tratti = new THREE.CurvePath()
  tratti.add(new THREE.LineCurve3(P(-mezzo, piede[0] - 0.2), P(-mezzo, alto - C)))
  tratti.add(new THREE.QuadraticBezierCurve3(P(-mezzo, alto - C), P(-mezzo, alto), P(-mezzo + C, alto)))
  tratti.add(new THREE.LineCurve3(P(-mezzo + C, alto), P(mezzo - C, alto)))
  tratti.add(new THREE.QuadraticBezierCurve3(P(mezzo - C, alto), P(mezzo, alto), P(mezzo, alto - C)))
  tratti.add(new THREE.LineCurve3(P(mezzo, alto - C), P(mezzo, piede[1] - 0.2)))
  const g = new THREE.TubeGeometry(tratti, 72, 0.36, 12), tot = tratti.getLength()
  // le cuciture del gonfiabile: un filo appena strozzato ogni metro
  const p = g.attributes.position, uv = g.attributes.uv
  for (let i = 0; i < p.count; i++) { const s = uv.getX(i) * tot, c = tratti.getPointAt(uv.getX(i)), k = 1 - 0.09 * Math.max(0, Math.cos(s * 6.283 / 1.15)) ** 12; p.setXYZ(i, c.x + (p.getX(i) - c.x) * k, c.y + (p.getY(i) - c.y) * k, c.z + (p.getZ(i) - c.z) * k) }
  g.computeVertexNormals()
  solidi.push(tinto(g, (x, y) => (y < 0.42 + piede[x < 0 ? 0 : 1] ? '#1a1f29' : colore)))
  const r = striscione(testo, fondo, scacchi), w = mezzo * 2 - 0.66, h = Math.min(1.5, w / 5 * 1.1)
  teli.push(...doppio(r, w, h, [0, alto - 0.34 - h / 2, 0], 0.05))
  for (const [i, l] of [-1, 1].entries()) {
    solidi.push(scatola(0.95, 0.3, 0.95, '#1a1f29', [l * mezzo, piede[i] + 0.1, 0]))
    solidi.push(tubo([l * mezzo, piede[i] + 2.6, 0], [l * (mezzo + 1.7), piede[i], -1.6], 0.014, '#2a2f3a', 3))
  }
  return { sotto: alto - 0.34 - h }
}

/** L'altra faccia di un foglio sottile (su geometrie già senza indici). */
function rovescia(g) {
  for (const a of Object.values(g.attributes)) for (let i = 0; i < a.count; i += 3) for (let k = 0; k < a.itemSize; k++) { const t = a.array[(i + 1) * a.itemSize + k]; a.array[(i + 1) * a.itemSize + k] = a.array[(i + 2) * a.itemSize + k]; a.array[(i + 2) * a.itemSize + k] = t }
  const n = g.attributes.normal; for (let i = 0; i < n.array.length; i++) n.array[i] *= -1
  return g
}

/** Il gatto delle nevi parcheggiato: cingoli, lama, fresa, cabina a vetri e lampeggiante. */
export function gatto(rosso = '#c81e1e') {
  const P = [], nero = '#14171d', ferro = '#aeb8c6', vetro = '#1d3552'
  const profilo = new THREE.Shape()
  profilo.moveTo(-1.9, 0); profilo.lineTo(1.7, 0); profilo.quadraticCurveTo(2.35, 0.05, 2.3, 0.55); profilo.quadraticCurveTo(2.2, 0.95, 1.6, 0.92); profilo.lineTo(-1.8, 0.92); profilo.quadraticCurveTo(-2.45, 0.8, -2.35, 0.35); profilo.quadraticCurveTo(-2.25, 0, -1.9, 0)
  for (const l of [-1, 1]) {
    P.push(tinto(metti(new THREE.ExtrudeGeometry(profilo, { depth: 0.85, bevelEnabled: false, curveSegments: 5 }), [l * 1.45 - 0.425, 0, 0], [0, -Math.PI / 2, 0]).translate(0.85, 0, 0), nero))
    for (let k = -8; k <= 8; k++) P.push(scatola(0.93, 0.07, 0.1, '#3a404b', [l * 1.45, 0.95, k * 0.21]))
    for (let k = -2; k <= 2; k++) P.push(tinto(metti(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 10), [l * 1.9, 0.42, k * 0.82], [0, 0, Math.PI / 2]), ferro))
  }
  P.push(scatola(2.2, 0.6, 3.4, rosso, [0, 1.08, -0.1]))
  P.push(scatola(1.9, 0.5, 1.15, rosso, [0, 1.5, 1.15], [0.12, 0, 0]), scatola(1.5, 0.32, 0.05, nero, [0, 1.45, 1.76], [0.12, 0, 0]))
  P.push(scatola(2.14, 1.05, 1.6, vetro, [0, 2.0, -0.2]), scatola(2.24, 0.14, 1.72, '#eef1f6', [0, 2.6, -0.22]), scatola(2.2, 0.1, 1.66, rosso, [0, 1.5, -0.2]))
  for (const x of [-1.07, 0, 1.07]) for (const z of [-1, 0.6]) if (x || z < 0) P.push(scatola(0.08, 1.08, 0.08, rosso, [x, 2.03, z]))
  P.push(tinto(metti(new THREE.SphereGeometry(0.14, 10, 8), [0.7, 2.78, -0.2]), '#ff9a14'))
  for (const x of [-0.75, 0.75]) P.push(scatola(0.28, 0.16, 0.1, '#fff4c8', [x, 2.62, 0.66]))
  // la lama davanti, ricurva, con i bracci
  const lama = () => tinto(metti(new THREE.CylinderGeometry(0.7, 0.7, 4.3, 12, 1, true, Math.PI - 0.85, 1.7), [0, 0.64, 3.9], [0, 0, Math.PI / 2]), rosso)
  P.push(lama(), rovescia(lama()))
  P.push(scatola(4.3, 0.1, 0.14, ferro, [0, 0.1, 3.2]))
  for (const l of [-1, 1]) P.push(tubo([l * 0.7, 0.9, 1.7], [l * 1.2, 0.55, 2.75], 0.09, nero), tubo([l * 2.15, 0.1, 3.2], [l * 2.15, 1.15, 3.15], 0.05, ferro))
  // la fresa dietro, con le bandelle che lasciano il velluto
  P.push(tinto(metti(new THREE.CylinderGeometry(0.34, 0.34, 4.0, 12), [0, 0.55, -2.95], [0, 0, Math.PI / 2]), '#4a515e'), scatola(4.1, 0.16, 0.8, rosso, [0, 0.95, -3.0]))
  for (let k = -9; k <= 9; k++) P.push(scatola(0.18, 0.4, 0.04, nero, [k * 0.215, 0.24, -3.45], [0.45, 0, 0]))
  for (const l of [-1, 1]) P.push(tubo([l * 0.6, 1.0, -1.8], [l * 0.6, 0.85, -2.9], 0.08, nero))
  return fondi(P)
}
