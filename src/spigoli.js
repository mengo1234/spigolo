// Quanto dista ogni punto di una faccia dai suoi bordi vivi, in metri: quattro numeri per vertice (`bordo`), interpolati dalla scheda grafica.
// Con questi materia.js smussa gli spigoli nella luce e li consuma dove le mani, gli sci e il ghiaccio li toccano, senza un triangolo in più.
import * as THREE from 'three'

export const LONTANO = 64 // il bordo non c'è: è un raccordo dolce, un angolo rientrante o l'orlo di una lastra

/** g: pezzo già posato e senza indice; tipo: la forma da cui viene (le scatole hanno la strada corta). */
export function bordi(g, tipo = '') {
  const p = g.attributes.position.array, n = p.length / 3, B = new Float32Array(n * 4).fill(LONTANO)
  g.setAttribute('bordo', new THREE.BufferAttribute(B, 4))
  if (tipo === 'RoundedBoxGeometry' || tipo === 'PlaneGeometry' || tipo === 'CircleGeometry' || tipo === 'SphereGeometry' || tipo === 'TorusGeometry') return g
  if (tipo === 'BoxGeometry' && n === 36) {
    for (let f = 0; f < 36; f += 6) {
      const l = (a, b) => Math.hypot(p[a * 3] - p[b * 3], p[a * 3 + 1] - p[b * 3 + 1], p[a * 3 + 2] - p[b * 3 + 2]), H = l(f, f + 1), W = l(f, f + 2)
      const a = [0, H, W, 0], b = [0, 0, W, H], c = [W, 0, 0, H], d = [W, H, 0, 0]; [a, b, d, b, c, d].forEach((v, i) => B.set(v, (f + i) * 4))
    }
    return g
  }
  const N = g.attributes.normal.array, noti = new Map(), id = new Uint32Array(n), T = n / 3, F = new Float32Array(T * 3)
  for (let i = 0; i < n; i++) { const k = Math.round(p[i * 3] * 4000) + ',' + Math.round(p[i * 3 + 1] * 4000) + ',' + Math.round(p[i * 3 + 2] * 4000); let v = noti.get(k); if (v === undefined) noti.set(k, (v = noti.size)); id[i] = v }
  for (let t = 0; t < T; t++) {
    const o = t * 9, ax = p[o + 3] - p[o], ay = p[o + 4] - p[o + 1], az = p[o + 5] - p[o + 2], bx = p[o + 6] - p[o], by = p[o + 7] - p[o + 1], bz = p[o + 8] - p[o + 2], x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, l = Math.hypot(x, y, z) || 1
    F[t * 3] = x / l; F[t * 3 + 1] = y / l; F[t * 3 + 2] = z / l
  }
  const lati = new Map(), padre = Int32Array.from({ length: T }, (_, i) => i), capo = (t) => { while (padre[t] !== t) t = padre[t] = padre[padre[t]]; return t }, vivi = []
  const uguali = (i, j) => N[i * 3] * N[j * 3] + N[i * 3 + 1] * N[j * 3 + 1] + N[i * 3 + 2] * N[j * 3 + 2] > 0.86
  for (let t = 0; t < T; t++) for (let e = 0; e < 3; e++) {
    const i = t * 3 + e, j = t * 3 + (e + 1) % 3, a = id[i], b = id[j]; if (a === b) continue
    const k = a < b ? a * 1048576 + b : b * 1048576 + a, q = lati.get(k); if (q === undefined) { lati.set(k, i); continue }
    const s = Math.floor(q / 3), q2 = s * 3 + (q % 3 + 1) % 3, [u, v] = id[q] === a ? [q, q2] : [q2, q], piatto = F[t * 3] * F[s * 3] + F[t * 3 + 1] * F[s * 3 + 1] + F[t * 3 + 2] * F[s * 3 + 2]
    if (piatto > 0.999) { padre[capo(t)] = capo(s); continue }
    if (uguali(i, u) || uguali(j, v)) continue
    const c = s * 3 + (q % 3 + 2) % 3, sotto = F[t * 3] * (p[c * 3] - p[i * 3]) + F[t * 3 + 1] * (p[c * 3 + 1] - p[i * 3 + 1]) + F[t * 3 + 2] * (p[c * 3 + 2] - p[i * 3 + 2])
    if (sotto < 0) vivi.push([t, i, j], [s, q, q2]) // sporgente: si smussa
  }
  const gruppi = new Map(), soci = new Map()
  for (const l of vivi) { const c = capo(l[0]); gruppi.has(c) ? gruppi.get(c).push(l) : gruppi.set(c, [l]) }
  for (let t = 0; t < T; t++) { const c = capo(t); if (gruppi.has(c)) soci.has(c) ? soci.get(c).push(t) : soci.set(c, [t]) }
  const dista = (v, i, j) => { const ux = p[j * 3] - p[i * 3], uy = p[j * 3 + 1] - p[i * 3 + 1], uz = p[j * 3 + 2] - p[i * 3 + 2], x = p[v * 3] - p[i * 3], y = p[v * 3 + 1] - p[i * 3 + 1], z = p[v * 3 + 2] - p[i * 3 + 2]; return Math.hypot(uy * z - uz * y, uz * x - ux * z, ux * y - uy * x) / (Math.hypot(ux, uy, uz) || 1) }
  for (const [c, L] of gruppi) {
    if (L.length <= 4) { for (const t of soci.get(c)) for (let v = t * 3; v < t * 3 + 3; v++) L.forEach(([, i, j], k) => { B[v * 4 + k] = dista(v, i, j) }) } else { const quanti = new Map(); for (const [t, i, j] of L) { const k = quanti.get(t) ?? 0; quanti.set(t, k + 1); for (let v = t * 3; v < t * 3 + 3; v++) B[v * 4 + k] = dista(v, i, j) } }
  }
  return g
}
