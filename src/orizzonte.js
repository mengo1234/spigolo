// Le montagne oltre i 12,8 km, fino a 60: Stubai, Zillertal, Ötztal, Sarentine, Dolomiti. Quote vere di Copernicus (strumenti/orizzonte.py).
// Una rete a raggi, solo dove si vede da qualche punto del comprensorio, e una carta con pendenze e creste a 0,09° per punto.
import * as THREE from 'three'

export async function scaricaOrizzonte(base) {
  const g = await fetch(base + 'orizzonte.dat').then((r) => r.arrayBuffer()), p = new Uint8Array(g, 0, 2)
  const b = p[0] === 0x1f && p[1] === 0x8b ? await new Response(new Blob([g]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : g
  const [giro, passi, lato, fuori] = new Float32Array(b, 0, 4), d = new DataView(b, 16, giro * passi * 2), q = new Uint16Array(giro * passi)
  for (let j = 0; j < passi; j++) { let s = 0; for (let i = 0; i < giro; i++) { const k = j * giro + i; s = (s + d.getUint16(k * 2, true)) & 0xffff; q[k] = (s + (j ? q[k - giro] : 0)) & 0xffff } }
  return { giro, passi, lato, fuori, q, vede: new Uint8Array(b, 16 + giro * passi * 2), carta: base + 'orizzonte.webp' }
}
export function cartaOrizzonte(url) {
  const t = new THREE.TextureLoader().load(url); t.flipY = false; t.wrapS = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8
  return t
}
/** La quota in un punto qualsiasi fra 12,8 e 60 km (serve alle ombre che le catene si fanno fra loro). */
export function quotaOrizzonte(O, h0) {
  const { giro, passi, lato, fuori, q } = O
  return (x, z) => {
    const r = Math.max(1, Math.hypot(x, z)), d = lato * r / Math.max(Math.abs(x), Math.abs(z), 1e-6), v = Math.min(passi - 1.001, Math.max(0, Math.log(r / d) / Math.log(fuori / d) * (passi - 1))), u = (Math.atan2(z, x) / (2 * Math.PI) + 1) % 1 * giro
    const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, Q = (n, m) => q[(j + m) * giro + (i + n) % giro]
    return (Q(0, 0) * (1 - a) + Q(1, 0) * a) * (1 - b) + (Q(0, 1) * (1 - a) + Q(1, 1) * a) * b - 200 - h0
  }
}
/** Le maglie, a spicchi per non disegnare quelli alle spalle. quotaBordo: la quota del quadrato vero, a cui ci si attacca. */
export function* maglieOrizzonte(O, h0, quotaBordo, materiale, SPICCHI = 16) {
  const { giro, passi, lato, fuori, q, vede } = O, si = (k) => vede[k >> 3] >> (7 - (k & 7)) & 1, CUCE = 7
  const largo = giro / SPICCHI
  for (let s = 0; s < SPICCHI; s++) {
    const pos = [], uv = [], idx = [], nodo = new Map()
    const v = (i, j) => { // j = -1: un lembo che scende sotto il bordo del quadrato, contro le fessure
      const chiave = (j + 1) * (giro + 1) + i; let k = nodo.get(chiave); if (k !== undefined) return k
      const an = i / giro * 2 * Math.PI, c = Math.cos(an), z = Math.sin(an), d = lato / Math.max(Math.abs(c), Math.abs(z)), t = Math.max(0, j) / (passi - 1), r = j < 0 ? d - 90 : d * (fuori / d) ** t, n = i % giro
      let y = q[Math.max(0, j) * giro + n] - 200 - h0
      if (j < CUCE) y += (quotaBordo(d * c, d * z) - (q[n] - 200 - h0)) * (1 - Math.max(0, j) / CUCE); if (j < 0) y -= 70
      k = pos.length / 3; nodo.set(chiave, k); pos.push(r * c, y, r * z); uv.push(i / giro, t); return k
    }
    for (let j = -1; j < passi - 1; j++) for (let i = s * largo; i < (s + 1) * largo; i++) {
      const a = Math.max(0, j) * giro, b = (i + 1) % giro
      if (!(si(a + i) || si(a + b) || si((j + 1) * giro + i) || si((j + 1) * giro + b))) continue
      const A = v(i, j), B = v(i + 1, j), C = v(i, j + 1), D = v(i + 1, j + 1); idx.push(A, B, C, B, D, C)
    }
    if (!idx.length) continue
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aCarta', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere()
    const o = new THREE.Mesh(g, materiale); o.matrixAutoUpdate = false; yield o // uno spicchio per volta: chi costruisce può fermarsi in mezzo
  }
}
