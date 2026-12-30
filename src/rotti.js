// Quello che cadendo forte si guasta ma resta un oggetto: il telefono con lo schermo in frantumi, la maschera, gli occhiali e il casco senza la lente, e la lente che
// salta via per conto suo. Le maglie sono quelle dell'oggetto intero (persone-cose.js): qui si toglie, si taglia o si crepa, niente si ricostruisce.
// La stessa lente, addosso a qualcuno, prima si crepa e poi salta: vedi `lentiDi` e `crepata`, che usa sfuse.js.
// Nomi: 'crepa/casco3' è il casco con la lente crepata, 'rotto/casco3' è il casco senza lente, 'lente/casco3' la sua lente, 'lente/casco3/a' e '/b' le due metà, 'lente/sole1/s' e '/d' quelle di un paio di occhiali.
import * as THREE from 'three'

const diLente = (m) => !!m.customProgramCacheKey?.().startsWith('lente'), PI = Math.PI
/** Numeri a caso sempre uguali: le crepe si disegnano una volta e valgono per tutti. */
const dado = (s) => () => (s = (s * 48271) % 2147483647) / 2147483647

// ───────── Le lenti
/** Due vetri nella stessa maglia (gli occhiali tondi): in mezzo, sopra il naso, non c'è niente. */
function doppia(g) { const P = g.attributes.position; for (let i = 0; i < P.count; i++) if (Math.abs(P.getX(i)) < 0.004) return false; return true }
/** La parte dove lato(x, y, z) > 0: i triangoli a cavallo si tagliano, così il bordo segue la spaccatura e non la maglia. */
function taglia(g, lato) {
  const nomi = Object.keys(g.attributes), I = g.index, fuori = Object.fromEntries(nomi.map((n) => [n, []])), P = g.attributes.position, d = (i) => lato(P.getX(i), P.getY(i), P.getZ(i)), idx = [], nota = new Map(); let n = 0
  const punto = (a, b, t) => { const k = t === 0 ? a + '' : a < b ? a + '_' + b : b + '_' + a; let i = nota.get(k); if (i !== undefined) return i; for (const m of nomi) { const A = g.attributes[m], s = A.itemSize; for (let j = 0; j < s; j++) { const u = A.array[a * s + j]; fuori[m].push(u + (A.array[b * s + j] - u) * t) } } nota.set(k, (i = n++)); return i }
  for (let q = 0; q < I.count; q += 3) { const v = [I.getX(q), I.getX(q + 1), I.getX(q + 2)], D = v.map(d), L = []; for (let j = 0; j < 3; j++) { const k = (j + 1) % 3; if (D[j] > 0) L.push(punto(v[j], v[j], 0)); if (D[j] > 0 !== D[k] > 0) L.push(punto(v[j], v[k], D[j] / (D[j] - D[k]))) } for (let j = 2; j < L.length; j++) idx.push(L[0], L[j - 1], L[j]) }
  const o = new THREE.BufferGeometry(); for (const m of nomi) o.setAttribute(m, new THREE.Float32BufferAttribute(fuori[m], g.attributes[m].itemSize)); o.setIndex(idx); return o
}
/** Staccata si vede anche di taglio: due millimetri di spessore lungo tutto il bordo, spaccatura compresa. */
function orlata(g, spesso) {
  const P = g.attributes.position, N = g.attributes.normal, O = g.attributes.orlo, I = g.index, lati = new Map(); for (let i = 0; i < I.count; i += 3) for (let j = 0; j < 3; j++) { const a = I.getX(i + j), b = I.getX(i + (j + 1) % 3), k = Math.min(a, b) + '_' + Math.max(a, b); lati.has(k) ? lati.set(k, null) : lati.set(k, [a, b]) }
  const p = [...P.array], n = [...N.array], o = [...O.array], idx = [...I.array], A = new THREE.Vector3(), B = new THREE.Vector3(), M = new THREE.Vector3(), F = new THREE.Vector3(); let k = P.count
  for (const l of lati.values()) { if (!l) continue; const [a, b] = l; A.fromBufferAttribute(P, a); B.fromBufferAttribute(P, b); M.fromBufferAttribute(N, a); F.copy(B).sub(A).cross(M).normalize(); for (const [q, s] of [[a, 0], [b, 0], [b, 1], [a, 1]]) { for (let j = 0; j < 3; j++) { p.push(P.array[q * 3 + j] - N.array[q * 3 + j] * spesso * s); n.push(F.getComponent(j)) } o.push(O.array[q * 3], O.array[q * 3 + 1], 0) } idx.push(k, k + 2, k + 1, k, k + 3, k + 2); k += 4 }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); G.setAttribute('orlo', new THREE.Float32BufferAttribute(o, 3)); G.setIndex(idx); return G
}
/** Dove si spacca una maschera: una riga storta dal bordo di sopra al naso. */
const spacco = (x, y) => x - 0.014 - 0.16 * (y + 0.028) - 0.0045 * Math.asin(Math.sin(y * 260)) - 0.002 * Math.sin(y * 610)
const PARTI = { s: (x) => -x, d: (x) => x, a: spacco, b: (x, y) => -spacco(x, y) }

/** Come si chiamano le lenti che escono da un oggetto: una, le due metà se la botta è forte, o le due degli occhiali tondi. */
export function lenti(cose, tipo, forte = false) { const q = cose.vasca(tipo).maglie.find(({ o }) => diLente(o.material)); if (!q) return []; return partiDi(q.o.geometry, forte).map((k) => 'lente/' + tipo.replace(/^crepa\//, '') + (k && '/' + k)) } // di un casco già crepato si stacca la lente del casco: «lente/crepa/casco3» cercava un oggetto di nome «crepa» e fermava il quadro

/** I nomi delle parti in cui esce una lente. */
export const partiDi = (g, forte) => doppia(g) ? ['s', 'd'] : forte ? ['a', 'b'] : ['']
const pronte = new Map()
/** Una lente sciolta, intera o una sua parte, col suo spessore. Si prepara una volta per ogni forma. */
export function sciolta(g, parte = '') { const k = g.uuid + parte; let q = pronte.get(k); if (!q) { q = orlata(parte ? taglia(g, PARTI[parte]) : g, 0.0018); pronte.set(k, q); g.addEventListener('dispose', () => pronte.delete(k)) } return q }
/** Le maglie di lente dentro un casco o una maschera che qualcuno ha in testa. */
export function lentiDi(G) { const L = []; G.traverse((o) => { if (o.isMesh && diLente(o.material)) L.push(o) }); return L }

const crepate = new WeakMap(); let ragnatela
/** Rosso: la crepa; verde e blu: di quanto è storta la scheggia. Lo stesso disegno dello schermo, sul punto dove è arrivata la botta. */
function crepe() {
  if (ragnatela !== undefined) return ragnatela; if (typeof document === 'undefined') return (ragnatela = null)
  const { pezzi, crepe } = schegge(), W = 512, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), P = ([a, b]) => [(a / LX + 0.5) * W, (0.5 - b / LY) * H], [cx, cy] = P(COLPO), byte = (v) => Math.round(Math.max(0, Math.min(1, 0.5 + v * 2.6)) * 255)
  x.fillStyle = 'rgb(0,128,128)'; x.fillRect(0, 0, W, H); for (const { L, p } of pezzi) { x.fillStyle = x.strokeStyle = `rgb(0,${byte(p[0])},${byte(p[1])})`; x.lineWidth = 1; x.beginPath(); for (const q of L) x.lineTo(...P(q)); x.closePath(); x.fill(); x.stroke() }
  x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; for (const [k, v] of [[2.4, 90], [1.1, 165]]) for (const [a, b, s] of crepe) { x.strokeStyle = `rgb(${v},0,0)`; x.lineWidth = k * s; x.beginPath(); x.moveTo(...P(a)); x.lineTo(...P(b)); x.stroke() }
  const g = x.createRadialGradient(cx, cy, 0, cx, cy, 13); g?.addColorStop(0, 'rgb(210,0,0)'); g?.addColorStop(1, 'rgb(0,0,0)'); x.fillStyle = g; x.fillRect(cx - 14, cy - 14, 28, 28)
  ragnatela = new THREE.CanvasTexture(c); ragnatela.anisotropy = 4; return ragnatela
}
/** La stessa lente con le crepe: ogni scheggia riflette un po' per conto suo, i tagli sono bianchi. */
export function crepata(m, g) {
  let q = crepate.get(m); if (q) return q; const t = crepe(); if (!t) return m; let largo = 0; for (const O = g.attributes.orlo, i = { k: 0 }; i.k < O.count; i.k++) largo = Math.max(largo, Math.abs(O.getX(i.k))) // le lenti tonde sono strette: il disegno ci sta tutto lo stesso
  q = m.clone(); q.onBeforeCompile = (s, r) => {
    m.onBeforeCompile(s, r); s.uniforms.uCrepe = { value: t }; s.uniforms.uLargo = { value: 0.5 / (largo || 1) }; const era = s.fragmentShader
    s.fragmentShader = era.replace('varying vec3 vO,', 'uniform sampler2D uCrepe; uniform float uLargo; varying vec3 vO,').replace('float cos_=', 'vec3 cr=texture2D(uCrepe,vec2(vO.x*uLargo+.5,vO.y)).rgb; { vec3 tx=normalize(cross(N,vec3(.02,1.,.03))), ty=cross(tx,N); N=normalize(N+(tx*(cr.g-.5)+ty*(cr.b-.5))*.34); } float cos_=').replace('outgoingLight=col;', 'col=mix(col,vec3(.80,.86,.92)*(.55+.45*r),smoothstep(.12,.75,cr.r)*.9); a=max(a,cr.r*.95); outgoingLight=col;')
  }; q.customProgramCacheKey = () => 'lente-crepa'; crepate.set(m, q); return q
}

// ───────── Lo schermo
const LX = 144, LY = 67, COLPO = [47, -19] // millimetri, come telefono-vicino.js
let schermo
/** Le schegge: raggi storti dal punto del colpo e anelli spezzati. Torna i pezzi (poligoni con la loro pendenza) e le crepe (segmenti con lo spessore). */
function schegge() {
  const r = dado(4177), raggi = 15, R = [0, 3.2, 8, 15, 25, 39, 58, 84, 130], verso = Array.from({ length: raggi }, (_, i) => (i + 0.75 * (r() - 0.5)) / raggi * 2 * PI)
  const nodo = R.map((q, j) => verso.map((a) => { const b = a + (r() - 0.5) * 0.30 * Math.min(1, j / 3), l = q * (1 + (r() - 0.5) * 0.34); return j ? [COLPO[0] + Math.cos(b) * l, COLPO[1] + Math.sin(b) * l] : COLPO }))
  const bordo = []; for (const [cx, cy, a] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i <= 5; i++) { const g = (a + i / 5) * PI / 2; bordo.push([cx * (LX / 2 - 8.5) + 8.5 * Math.cos(g), cy * (LY / 2 - 8.5) + 8.5 * Math.sin(g)]) }
  const dentro = (L) => { for (let i = 0; i < bordo.length && L.length; i++) { const [ax, ay] = bordo[i], [bx, by] = bordo[(i + 1) % bordo.length], d = (p) => (bx - ax) * (p[1] - ay) - (by - ay) * (p[0] - ax), N = []; L.forEach((p, j) => { const q = L[(j + 1) % L.length], u = d(p), v = d(q); if (u >= 0) N.push(p); if (u >= 0 !== v >= 0) { const t = u / (u - v); N.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]) } }); L = N } return L }
  const pezzi = [], crepe = [], piega = []
  for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < raggi; i++) {
    const k = (i + 1) % raggi, L = j ? [nodo[j][i], nodo[j + 1][i], nodo[j + 1][k], nodo[j][k]] : [nodo[0][i], nodo[1][i], nodo[1][k]], intero = j > 1 && r() < 0.42 // l'anello qui non si è spezzato: la scheggia continua
    const p = intero ? piega[(j - 1) * raggi + i] : [(r() - 0.5) * 0.17, (r() - 0.5) * 0.17]; piega.push(p); const Q = dentro(L); if (Q.length > 2) pezzi.push({ L: Q, p })
    crepe.push([nodo[j][i], nodo[j + 1][i], 1.25 - 0.09 * j]); if (j && !intero) crepe.push([nodo[j][i], nodo[j][k], 0.95 - 0.07 * j]); if (j > 2 && r() < 0.22) { const a = nodo[j][i], b = nodo[j + 1][k], t = 0.35 + 0.4 * r(); crepe.push([a, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], 0.4]) }
  }
  return { pezzi, crepe, r }
}
function crepato(acceso) {
  if (schermo) return schermo; const { pezzi, crepe, r } = schegge(), p = [], n = [], uv = [], idx = [], V = new THREE.Vector3()
  for (const { L, p: [a, b] } of pezzi) { const k = p.length / 3, cx = L.reduce((s, q) => s + q[0], 0) / L.length, cy = L.reduce((s, q) => s + q[1], 0) / L.length; V.set(-a, -b, 1).normalize(); for (const [x, y] of L) { p.push(x * 0.001, y * 0.001, (5.03 + Math.max(-0.12, Math.min(0.16, a * (x - cx) * 0.12 + b * (y - cy) * 0.12))) * 0.001); n.push(V.x, V.y, V.z); uv.push(x / LX + 0.5, y / LY + 0.5) } for (let i = 2; i < L.length; i++) idx.push(k, k + i - 1, k + i) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx)
  let map = null; if (acceso.map?.image) {
    const W = 1024, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), P = ([a, b]) => [(a / LX + 0.5) * W, (0.5 - b / LY) * H], [cx, cy] = P(COLPO); x.drawImage(acceso.map.image, 0, 0, W, H)
    // il liquido che scappa: una macchia nera dal colpo, e qualche riga di colore morta
    for (const [y, l, col] of [[0.31, 2, '#e24bd0'], [0.325, 1, '#5cf0b4'], [0.74, 1.5, '#f4f7ff']]) { x.fillStyle = col; x.globalAlpha = 0.75; x.fillRect(0, y * H, W, l) } x.globalAlpha = 1
    x.fillStyle = '#04060a'; x.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * 2 * PI, l = 92 + 34 * Math.sin(a * 2 + 1) + 22 * Math.sin(a * 5 + 2) + 10 * Math.sin(a * 11); x.lineTo(cx + Math.cos(a) * l * 1.25, cy + Math.sin(a) * l) } x.shadowColor = '#04060a'; x.shadowBlur = 22; x.fill(); x.shadowBlur = 0
    x.lineCap = 'round'; for (const [dx, dy, k, col, al] of [[1.6, 1.8, 2.6, '#020306', 0.55], [0, 0, 1.7, '#cfdde8', 0.85], [-0.5, -0.6, 0.7, '#ffffff', 0.95]]) for (const [a, b, s] of crepe) { const [ax, ay] = P(a), [bx, by] = P(b); x.strokeStyle = col; x.globalAlpha = al * Math.min(1, 0.45 + s * 0.5); x.lineWidth = k * s; x.beginPath(); x.moveTo(ax + dx, ay + dy); x.lineTo(bx + dx, by + dy); x.stroke() }
    for (let i = 0; i < 170; i++) { const a = r() * 2 * PI, l = 44 * r() ** 1.7, q = 1 + 4 * r() * (1 - l / 60); x.globalAlpha = 0.35 + 0.5 * r(); x.fillStyle = r() < 0.75 ? '#e9f1f7' : '#5d6b78'; x.beginPath(); x.moveTo(cx + Math.cos(a) * l + q, cy + Math.sin(a) * l); x.lineTo(cx + Math.cos(a) * l - q * r(), cy + Math.sin(a) * l + q * r()); x.lineTo(cx + Math.cos(a) * l - q * 0.4, cy + Math.sin(a) * l - q); x.fill() } // vetro in polvere dove ha battuto
    x.globalAlpha = 1; map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4
  }
  return (schermo = { g, m: new THREE.MeshStandardMaterial({ ...(map && { map, emissiveMap: map }), emissive: 0xffffff, emissiveIntensity: 0.34, roughness: 0.1, metalness: 0.16 }) })
}

// ───────── Per persone-cose.js: di che maglie è fatto un pezzo rotto
/** [{ g, m, banda, ombra, ordine }]. `cose` serve per trovare l'oggetto intero, da cui viene tutto. */
export function rotti(cose, tipo) {
  const [che, di, parte] = tipo.split('/'), L = cose.vasca(di).maglie, come = ({ o, banda }, g = o.geometry, m = o.material) => ({ g, m, banda, ombra: o.castShadow, ordine: o.renderOrder })
  if (che === 'crepa') return L.map((q) => diLente(q.o.material) ? come(q, q.o.geometry, crepata(q.o.material, q.o.geometry)) : come(q))
  if (che === 'rotto') return L.filter(({ o }) => !diLente(o.material)).map((q) => { if (q.banda === 0 && q.o.material.emissiveIntensity < 1 && q.o.material.emissive?.r === 1) { const { g, m } = crepato(q.o.material); return come(q, g, m) } return come(q) })
  return L.filter(({ o }) => diLente(o.material)).map((q) => ({ ...come(q, sciolta(q.o.geometry, parte)), ombra: true }))
}
