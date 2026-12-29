// Lungo la strada del passo: a monte i pali di ferro arrugginito con le reti e i cavi che fermano i sassi (a valle ci sono già i parapetti di pietra).
// Si mettono da soli dove la scarpata lo chiede, a tratti di una cinquantina di metri accesi con la distanza. Più il guardrail del passo.
import * as THREE from 'three'
import { colorati, asta } from './veicoli.js'
import { materialeRete, palo } from './arredo.js'
import { rivestiGuardrail } from './lama-stradale.js'

const caso = (n) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v) }
const RUGGINE = [0x6e3f28, 0x7d4a2e, 0x5c3524], ZINCO = 0xa9b0b4, CAVO = 0x4b4a48
const LAMA = [[0, 0.36], [0.05, 0.42], [0.05, 0.5], [0, 0.56], [0.05, 0.62], [0.05, 0.7], [0, 0.76]] // il profilo a doppia onda: [verso la strada, quota]

/** p: punti [x, z] della linea; dentro: +1 se la strada sta a sinistra di chi va da un punto al prossimo, −1 se a destra. */
/** Il guardrail a tramontana del piazzale del passo, dietro la Panorama-Hütte: ricalcato dall'alto, dal rifugio fin dove tocca la statale. */
export const CIGLIO_GIOVO = [[1317.6, 1346.2], [1321.2, 1346.8], [1324.8, 1347.4], [1328.3, 1348.1], [1331.9, 1348.9], [1335.4, 1349.6], [1338.9, 1350.5], [1342.5, 1351.4], [1346.0, 1352.3], [1349.5, 1353.2]]
export function guardrail(p, dentro, altezza, scena) {
  const pali = p.map(([x, z], i) => {
    const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    const nx = (b[1] - a[1]) / m * dentro, nz = -(b[0] - a[0]) / m * dentro, y = altezza(x, z)
    const scende = i === 0 || i === p.length - 1 ? .3 : 0, giro = Math.atan2(nx, nz)
    const lente = i % 3 === 1 ? (i % 2 ? 0xd8261c : 0xf3f3ee) : 0
    return { x, y, z, nx, nz, giro, scende, lente }
  })
  const o = rivestiGuardrail(pali, dentro, altezza, LAMA, scena)
  o.userData.muri = [{ p, tipo: 'ferro', alto: .8 }]
  return o
}

/** Una fila di pali con la rete tesa: `su` è il verso della scarpata per ogni punto. */
function barriera(p, su, altezza, seme) {
  const ferri = [], pos = [], uv = [], idx = [], H = 3.1, cima = p.map(([x, z], i) => { const y = altezza(x, z), [a, b] = su[i], k = 0.5 + 0.2 * (caso(seme + i) - 0.5); return { giu: [x, y - 0.5, z], base: [x, y + 0.1, z], su: [x - a * k, y + H, z - b * k], monte: [x + a * 5.5, altezza(x + a * 5.5, z + b * 5.5), z + b * 5.5] } })
  const fra = (a, b, t, pancia) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - pancia * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]
  cima.forEach((c, i) => {
    ferri.push([asta(c.giu, c.su, 0.075, 5), RUGGINE[i % 3]], [new THREE.BoxGeometry(0.4, 0.08, 0.4), RUGGINE[(i + 1) % 3], c.base[0], c.base[1] - 0.02, c.base[2]])
    // il tirante a monte: zincato, col suo picchetto; dove il dosso lo toccherebbe non c'è, o pare una riga tirata sulla neve
    const q = (t) => c.su.map((v, k) => v + (c.monte[k] - v) * t), libero = [0.6, 0.75, 0.88].every((t) => { const [x, y, z] = q(t); return y - altezza(x, z) > (1 - t) * 1.5 })
    if (libero) { const [mx, my, mz] = c.monte; ferri.push([asta(c.su, [mx, my + 0.12, mz], 0.011, 3), ZINCO], [asta([mx, my - 0.3, mz], [mx + (mx - c.su[0]) * 0.04, my + 0.38, mz + (mz - c.su[2]) * 0.04], 0.035, 5), RUGGINE[i % 3]]) }
    if (!i) return
    const d = cima[i - 1], L = Math.hypot(c.base[0] - d.base[0], c.base[2] - d.base[2]), v = pos.length / 3, gonfia = 0.1 + 0.35 * caso(seme + i * 3)
    for (let k = 0; k <= 4; k++) { const t = k / 4, a = fra(d.su, c.su, t, 0.22), b = fra(d.base, c.base, t, 0), m = fra(a, b, 0.62, 0), q = gonfia * 4 * t * (1 - t), [sx, sz] = su[i]; b[1] = altezza(b[0], b[2]) + 0.08; pos.push(...a, m[0] - sx * q, m[1], m[2] - sz * q, ...b); for (const h of [0, 0.62, 1]) uv.push(t * L / 0.62, h * H / 0.62) }
    for (let k = 0; k < 4; k++) for (let h = 0; h < 2; h++) { const q = v + k * 3 + h; idx.push(q, q + 3, q + 1, q + 3, q + 4, q + 1) }
    for (const [h, r] of [[0, 0.016], [0.45, 0.01], [1, 0.014]]) for (let k = 0; k < 2; k++) { const P = (t) => fra(fra(d.su, c.su, t, 0.22), fra(d.base, c.base, t, 0), h, 0); ferri.push([asta(P(k / 2), P((k + 1) / 2), r, 3), CAVO]) }
  })
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals()
  const G = new THREE.Group(), m = new THREE.Mesh(g, materialeRete('#6d6a66')), f = new THREE.Mesh(colorati(ferri), palo()); m.renderOrder = 1; f.castShadow = true; G.add(f, m); G.userData.muri = [{ p, tipo: 'ferro', alto: H }]; return G
}

/** Tutta la strada: restituisce i pezzi da accendere con la distanza, { o, x, z, r, d }. */
export function lungoLaStrada({ strade, altezza, vicina, occupato = () => false }) {
  const fuori = [], chiudi = (o, p, d) => { const m = p[p.length >> 1]; o.matrixAutoUpdate = false; fuori.push({ o, x: m[0], z: m[1], r: 30, d }) }
  const lontanoDaTutte = (x, z, io, m) => strade.every((s) => s === io || s.p.every(([a, b]) => Math.abs(a - x) > m || Math.abs(b - z) > m))
  for (const s of strade) for (const l of [-1, 1]) {
    let rete = [], su = [], riposo = 0
    const finita = () => { if (rete.length > 3) chiudi(barriera(rete, su, altezza, rete[0][0]), rete, 'paramassi'); rete = []; su = [] }
    s.p.forEach(([x, z], i) => {
      const a = s.p[Math.max(0, i - 1)], b = s.p[Math.min(s.p.length - 1, i + 1)], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / m * l, nz = (b[0] - a[0]) / m * l, h = (d) => altezza(x + nx * d, z + nz * d), y = h(0)
      // le reti, un palo ogni otto metri, solo dove la scarpata sopra è alta davvero e non dappertutto
      if (i % 2) return
      if (riposo > 0) { riposo--; return finita() }
      const rx = x + nx * 11.5, rz = z + nz * 11.5
      if (h(16) - y > 5.5 && h(11.5) - y > 0.8 && h(11.5) - y < 8 && vicina(rx, rz).margine < -12 && !occupato(rx, rz) && lontanoDaTutte(rx, rz, s, 9)) { rete.push([rx, rz]); su.push([nx, nz]); if (rete.length >= 7) { finita(); riposo = 2 + Math.floor(caso(i) * 5) } } else finita()
    })
    finita()
  }
  return fuori
}
