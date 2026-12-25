// Quello che sta intorno agli impianti: reti, portali all'imbarco, tornelli, cartelli sui piloni, cannoni da neve.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { colorati } from './veicoli.js'

const PI = Math.PI
const cil = (r1, r2, h, k = 8) => new THREE.CylinderGeometry(r1, r2, h, k)
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d)
function tela(w, h, disegna) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; disegna(c.getContext('2d'))
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t
}

/** Il marchio a due cime di Ratschings-Jaufen, disegnato dentro un quadrato di lato `l`. */
export function marchio(x, px, py, l) {
  const forma = (colore, p) => { x.fillStyle = colore; x.beginPath(); p.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](px + a * l, py + b * l)); x.fill() }
  forma('#d3222a', [[0, 1], [0.3, 0.1], [0.52, 0.1], [0.56, 1], [0.38, 1], [0.39, 0.45], [0.2, 1]])
  forma('#2076c8', [[0.58, 1], [0.6, 0.38], [0.82, 0.05], [1.1, 1], [0.88, 1], [0.76, 0.6], [0.74, 1]])
}

// ───────── Reti di protezione: maglia trasparente sfumata (niente righine che sfarfallano) e paletti
const reti = new Map()
function materialeRete(colore) {
  let m = reti.get(colore); if (m) return m
  const t = tela(64, 64, (x) => { x.strokeStyle = colore; x.lineWidth = 4; for (let i = 0; i <= 64; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 64); x.moveTo(0, i); x.lineTo(64, i); x.stroke() } x.fillStyle = colore; x.fillRect(0, 0, 64, 6) })
  t.wrapS = THREE.RepeatWrapping
  reti.set(colore, (m = new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: 0.8, emissive: new THREE.Color(colore).multiplyScalar(0.06), opacity: 0.9 })))
  return m
}
/** Una rete lungo i punti [x, z]: restituisce la maglia e i paletti (un gruppo). */
export function rete(punti, colore = '#e8581c', alto = 1.3, quota = () => 0) {
  const pos = [], uv = [], idx = [], pali = []
  let lungo = 0
  for (let i = 0; i + 1 < punti.length; i++) {
    const [ax, az] = punti[i], [bx, bz] = punti[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / 2.4))
    for (let k = i ? 1 : 0; k <= n; k++) {
      const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n, y = quota(x, z), pancia = k % n ? 0.03 : 0
      const v = pos.length / 3
      pos.push(x, y + 0.2 - pancia, z, x, y + alto - pancia, z); uv.push((lungo + L * k / n) / 0.3, 0, (lungo + L * k / n) / 0.3, (alto - 0.2) / 0.3)
      if (v) idx.push(v - 2, v, v - 1, v - 1, v, v + 1)
      pali.push([cil(0.028, 0.034, alto + 0.2, 6), 0xd32a1e, x, y + (alto + 0.2) / 2, z], [cil(0.036, 0.036, 0.1, 6), 0xf2a316, x, y + alto + 0.12, z])
    }
    lungo += L
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals()
  const G = new THREE.Group(), maglia = new THREE.Mesh(g, materialeRete(colore)); maglia.renderOrder = 1
  G.add(maglia, new THREE.Mesh(colorati(pali), palo()))
  return G
}
let _palo = null
const palo = () => (_palo ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.25 }))

// ───────── Il portale d'imbarco: il nome dell'impianto e i cartelli blu con i pittogrammi
function pittogramma(x, cx, cy, r, tipo) {
  x.fillStyle = tipo === 3 ? '#fff' : '#1456b8'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill()
  if (tipo === 3) { x.strokeStyle = '#d3222a'; x.lineWidth = r * 0.22; x.beginPath(); x.arc(cx, cy, r * 0.88, 0, 7); x.stroke() }
  x.strokeStyle = x.fillStyle = tipo === 3 ? '#14171c' : '#fff'; x.lineWidth = r * 0.14; x.lineCap = 'round'
  const riga = (...p) => { x.beginPath(); x.moveTo(cx + p[0] * r, cy + p[1] * r); for (let i = 2; i < p.length; i += 2) x.lineTo(cx + p[i] * r, cy + p[i + 1] * r); x.stroke() }
  const testa = (a, b) => { x.beginPath(); x.arc(cx + a * r, cy + b * r, r * 0.13, 0, 7); x.fill() }
  if (tipo === 0) { testa(-0.05, -0.5); riga(-0.05, -0.3, -0.15, 0.1, 0.25, 0.1, 0.3, 0.45); riga(-0.6, 0.62, 0.6, 0.5) } // seduti, sci in su
  else if (tipo === 1) { riga(-0.5, -0.3, 0.5, -0.3); riga(-0.3, -0.3, -0.3, 0.35); riga(0.3, -0.3, 0.3, 0.35); riga(-0.5, 0.45, 0.5, 0.45) } // chiudere la barra
  else if (tipo === 2) { testa(-0.25, -0.45); testa(0.28, -0.3); riga(-0.25, -0.25, -0.25, 0.5); riga(0.28, -0.1, 0.28, 0.5); riga(-0.25, 0, 0.28, 0.1) } // bambini accompagnati
  else if (tipo === 4) { riga(-0.5, 0.45, 0.5, 0.45); riga(0, 0.2, 0, -0.5); riga(-0.25, -0.25, 0, -0.52, 0.25, -0.25) } // alzare la barra e uscire
  else { testa(0, -0.45); riga(0, -0.25, 0, 0.15, -0.3, 0.5); riga(0, 0.15, 0.3, 0.5); riga(-0.55, 0.55, 0.55, -0.55) }
}
export function portale(nome, sotto) {
  const G = new THREE.Group()
  const insegna = tela(1024, 192, (x) => {
    x.fillStyle = '#f4f6f9'; x.fillRect(0, 0, 1024, 192); x.fillStyle = '#0d3f86'; x.fillRect(0, 176, 1024, 16); marchio(x, 34, 34, 112)
    x.fillStyle = '#0d2f66'; x.textBaseline = 'middle'; x.textAlign = 'left'; x.font = 'italic 800 112px "Barlow Condensed", sans-serif'; x.fillText(nome, 188, 80, 800); x.font = '600 40px "Barlow Condensed", sans-serif'; x.fillText(sotto, 190, 146, 800)
  })
  const fila = tela(128, 512, (x) => { x.fillStyle = '#0d3f86'; x.fillRect(0, 0, 128, 512); for (let i = 0; i < 4; i++) pittogramma(x, 64, 66 + i * 126, 50, [3, 0, 1, 2][i]) })
  const m = (map) => new THREE.MeshStandardMaterial({ map, roughness: 0.45 })
  const su = new THREE.Mesh(box(8.2, 0.95, 0.09), [null, null, null, null, m(insegna), m(insegna)].map((q) => q ?? new THREE.MeshStandardMaterial({ color: 0x8d959d, metalness: 0.6, roughness: 0.4 })))
  su.position.y = 3.35; G.add(su)
  const lati = []
  for (const s of [-1, 1]) { const q = box(0.46, 1.84, 0.07); q.translate(s * 3.86, 1.9, 0.02); lati.push(q) }
  const facce = mergeGeometries(lati)
  G.add(new THREE.Mesh(facce, m(fila)))
  const ferro = []
  for (const s of [-1, 1]) ferro.push([cil(0.07, 0.07, 3.85, 10), 0x9aa4ae, s * 4.16, 1.92, 0])
  ferro.push([cil(0.04, 0.04, 8.3, 8), 0x9aa4ae, 0, 3.86, 0, 0, 0, PI / 2])
  const o = new THREE.Mesh(colorati(ferro), palo()); o.castShadow = true; G.add(o); su.castShadow = true
  return G
}

/** I tornelli davanti all'imbarco: colonnine con il lettore, la spia e il braccio che si apre. */
export function tornelli(z = 7.6) {
  const p = []
  for (const x of [-3.1, -1.9, -0.6, 0.6, 1.9, 3.1]) {
    p.push([box(0.2, 1.02, 0.36), 0x8b949c, x, 0.51, z], [box(0.22, 0.2, 0.4), 0x1a2029, x, 1.1, z], [box(0.08, 0.05, 0.02), 0x35e06a, x, 1.12, z + 0.21], [box(0.14, 0.09, 0.02), 0x2f7fd6, x, 0.86, z + 0.19])
    if (x < 3) for (const y of [0.55, 0.85]) p.push([cil(0.022, 0.022, 0.8, 6), 0xd7dde3, x + 0.5, y, z - 0.1, 0, 0.25, PI / 2])
  }
  const o = new THREE.Mesh(colorati(p), palo()); o.castShadow = o.receiveShadow = true; return o
}

// ───────── Numeri e divieti sui piloni: tutti quelli di un impianto in una maglia sola
let _atlante = null
const atlante = () => (_atlante ??= new THREE.MeshStandardMaterial({ roughness: 0.5, alphaTest: 0.5, map: tela(1024, 1024, (x) => {
  for (let k = 0; k < 59; k++) { const u = (k % 8) * 128, v = Math.floor(k / 8) * 128
    x.fillStyle = '#f4f5f2'; x.fillRect(u + 6, v + 18, 116, 92); x.fillStyle = '#14171c'; x.fillRect(u + 12, v + 24, 104, 80); x.fillStyle = '#fff'; x.font = '800 74px "Barlow Condensed", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(k + 1), u + 64, v + 68) }
  for (const [k, tipo] of [[59, 1], [60, 0], [61, 4], [62, 2], [63, 3]]) pittogramma(x, (k % 8) * 128 + 64, Math.floor(k / 8) * 128 + 64, 58, tipo)
}) }))
const riquadro = (g, cella) => { const uv = g.attributes.uv, u = cella % 8, v = Math.floor(cella / 8); for (let i = 0; i < uv.count; i++) uv.setXY(i, (u + uv.getX(i)) / 8, 1 - (v + 1 - uv.getY(i)) / 8); return g }
/** Cartelli singoli attorno alle stazioni: [{ tipo (cella dell'atlante), x, y, z, ry, lato }], una maglia sola. */
export const quadretti = (lista) => new THREE.Mesh(mergeGeometries(lista.map((q) => riquadro(new THREE.PlaneGeometry(q.lato, q.lato), q.tipo).rotateY(q.ry).translate(q.x, q.y, q.z))), atlante())
/** piloni: [{ m: Matrix4 alla base, n: numero }]. Il cartello sta sul lato da cui si sale (−z). */
export function cartelliPiloni(piloni) {
  const quadro = (cella, lato, y) => {
    const g = new THREE.PlaneGeometry(lato, lato).rotateY(PI).translate(0, y, -0.66), uv = g.attributes.uv, u = cella % 8, v = Math.floor(cella / 8)
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (u + uv.getX(i)) / 8, 1 - (v + 1 - uv.getY(i)) / 8)
    return g
  }
  const pezzi = []
  for (const { m, n } of piloni) for (const q of [quadro((n - 1) % 59, 0.62, 2.95), quadro(63, 0.46, 3.55)]) pezzi.push(q.applyMatrix4(m))
  if (!pezzi.length) return null
  const g = mergeGeometries(pezzi); g.computeBoundingSphere()
  return new THREE.Mesh(g, atlante())
}

// ───────── Innevamento: lance alte e cannoni a ventola, con i materassi attorno al piede
export function cannoni() {
  const ALU = 0xb8c0c8, BLU = 0x1657b8, GIALLO = 0xe8b216, NERO = 0x14171b, CALCE = 0x8f8f8a
  const lancia = colorati([[cil(0.45, 0.55, 0.5, 10), CALCE, 0, 0, 0], [cil(0.11, 0.13, 1.7, 8), ALU, 0, 1.05, 0], [cil(0.34, 0.36, 1.35, 12), BLU, 0, 0.95, 0],
    [cil(0.045, 0.085, 8.2, 8), ALU, 0, 5.55, 1.25, 0.31], [cil(0.02, 0.02, 4.4, 5), ALU, 0, 3.45, 0.2, 0.19], [cil(0.1, 0.07, 0.34, 8), NERO, 0, 9.45, 2.52, 0.31],
    [box(0.34, 0.5, 0.26), GIALLO, 0.34, 0.6, -0.14], [cil(0.02, 0.02, 1.1, 5), NERO, 0.3, 0.3, -0.1, 0, 0, 1.1]])
  const ventola = colorati([[cil(0.5, 0.6, 0.5, 10), CALCE, 0, 0, 0], [cil(0.14, 0.18, 2.7, 10), ALU, 0, 1.5, 0], [cil(0.42, 0.45, 1.7, 12), BLU, 0, 1.05, 0],
    [box(0.16, 0.5, 0.16), NERO, -0.6, 3.0, 0], [box(0.16, 0.5, 0.16), NERO, 0.6, 3.0, 0], [box(1.36, 0.14, 0.2), NERO, 0, 2.78, 0],
    [new THREE.CylinderGeometry(0.56, 0.6, 1.15, 16, 1, true), GIALLO, 0, 3.22, 0.05, 1.38], [new THREE.TorusGeometry(0.57, 0.05, 6, 18), NERO, 0, 3.33, 0.62, -0.19], [new THREE.TorusGeometry(0.6, 0.045, 6, 18), GIALLO, 0, 3.11, -0.52, -0.19],
    [new THREE.CircleGeometry(0.55, 16), 0x2a3038, 0, 3.27, 0.3, -0.19], [new THREE.CircleGeometry(0.55, 16), 0x14171b, 0, 3.13, -0.42, -0.19 + PI], [cil(0.14, 0.14, 0.3, 8), GIALLO, 0, 3.29, 0.4, 1.38],
    [box(0.5, 0.62, 0.34), GIALLO, 0.5, 1.25, -0.2], [box(0.1, 0.1, 0.02), 0x35e06a, 0.5, 1.4, -0.38]])
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.4, side: THREE.DoubleSide })
  return { lancia, ventola, m }
}
