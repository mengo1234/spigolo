// Una rete di contenimento (o la corda di fine pista) che cede davvero: dove la prendi si tende e ti segue, i pali si inclinano con lei e tornano;
// se arrivi forte i pali si sfilano dalla neve e quel tratto va giù; oltre, la maglia si strappa e resta lo squarcio. Lo guida src/barriere.js.
import * as THREE from 'three'

const V = new THREE.Vector3(), LONTANO = 4.6, liscia = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const sbalzo = (n) => { const v = Math.sin(n * 91.7 + 3.1) * 43758.5453; return v - Math.floor(v) }

export class ReteViva {
  constructor(o, maglia, alto, altezza) { Object.assign(this, { o, maglia, alto, altezza, colpi: [], parti: [], controlla: 0 }) }
  get ferma() { return this.colpi.every((c) => c.fermo) }

  /** Un colpo nuovo in (x, z), che spinge verso (nx, nz). */
  colpo(x, z, nx, nz) {
    const h = (a, b) => this.altezza(a, b), c = { x, z, nx, nz, a: 0, w: 0, giu: 0, squarcio: 0, tenuto: true, fermo: false, monte: (h(x + nx * 1.4, z + nz * 1.4) - h(x, z)) / 1.4, tolti: [] }
    this.colpi.push(c); if (this.colpi.length > 4) { const k = this.colpi.findIndex((q) => q.fermo && !q.giu && !q.squarcio); if (k >= 0) this.colpi.splice(k, 1) } this.raccogli(); return c
  }
  /** I punti vicini ai colpi, con la loro altezza sulla neve: si calcolano una volta sola. */
  raccogli() {
    const M = []; this.o.updateWorldMatrix(true, true); this.o.traverse((m) => { if (m.isMesh && !m.isInstancedMesh && m.geometry.attributes.position?.count < 400000) M.push(m) }); if (this.maglia && !M.includes(this.maglia)) { this.maglia.updateWorldMatrix(true, false); M.push(this.maglia) } this.quanti = M.length
    const prima = new Map(this.parti.map((p) => [p.P, p])); this.parti = M.map((m) => {
      const P = m.geometry.attributes.position, base = m.geometry.userData.tesa ??= P.array.slice(), i = [], q = [], W = m.matrixWorld, vecchia = prima.get(P)
      if (vecchia) for (const k of vecchia.i) P.setXYZ(k, base[k * 3], base[k * 3 + 1], base[k * 3 + 2])
      for (let k = 0; k < P.count; k++) { V.set(base[k * 3], base[k * 3 + 1], base[k * 3 + 2]).applyMatrix4(W); if (!this.colpi.some((c) => Math.abs(V.x - c.x) < LONTANO && Math.abs(V.z - c.z) < LONTANO)) continue; i.push(k); q.push(V.x, V.z, V.y - this.altezza(V.x, V.z)) }
      m.frustumCulled = false; return { m, P, base, i, q, tela: m === this.maglia, inv: new THREE.Matrix3().setFromMatrix4(W).invert(), da: i[0] ?? 0, a: i[i.length - 1] ?? 0 }
    })
    for (const c of this.colpi) if (c.squarcio) { this.ricuci(c); this.taglia(c) }
    this.disegna()
  }
  passo(dt) {
    if ((this.controlla += dt) > 0.6) { this.controlla = 0; let n = 0; this.o.traverse((m) => { if (m.isMesh && !m.isInstancedMesh) n++ }); if (n + (this.parti.some((p) => p.tela && p.m.parent && !this.dentro(p.m)) ? 1 : 0) !== this.quanti) this.raccogli() } // è nata la versione fine: va piegata anche lei
    let mosso = false
    for (const c of this.colpi) { if (c.fermo) continue; mosso = true; if (c.cala) { c.giu = Math.min(1, c.giu + dt * c.cala); if (c.giu === 1) c.cala = 0 } /* un mezzo la butta giù coi pali: src/urti-mezzi.js */ if (!c.tenuto) { const n = Math.ceil(dt / 0.01), h = dt / n, resta = c.squarcio ? 0.32 : c.giu > 0.5 ? 0.12 : 0; for (let i = 0; i < n; i++) { c.w += (-(c.a - resta) * 62 - c.w * 5.2) * h; c.a += c.w * h } if (!c.cala && Math.abs(c.a - resta) < 0.004 && Math.abs(c.w) < 0.04) { c.a = resta; c.fermo = true } } }
    if (mosso) this.disegna()
    this.colpi = this.colpi.filter((c) => !(c.fermo && !c.giu && !c.squarcio))
  }
  dentro(m) { for (let q = m; q; q = q.parent) if (q === this.o) return true; return false }
  disegna() {
    const H = this.alto; for (const { P, base, i, q, tela, inv, da, a } of this.parti) {
      if (!i.length) continue
      for (let k = 0; k < i.length; k++) {
        const x = q[k * 3], z = q[k * 3 + 1], h = q[k * 3 + 2]; let dx = 0, dy = 0, dz = 0
        if (h > 0.02) for (const c of this.colpi) {
          const s = -(x - c.x) * c.nz + (z - c.z) * c.nx, l = Math.min(1.15, h / H), largo = 1.25 + Math.abs(c.a) * 0.55, g = Math.exp(-(s * s) / (2 * largo * largo)) * (1 - liscia(3.2, 4.4, Math.abs(s)))
          const quota = tela ? liscia(0, 0.75, h) * (1 - 0.28 * liscia(0.9, H, h)) : 0.72 * Math.pow(l, 1.25), spinta = c.a * g * quota // la maglia fa la borsa attorno al corpo, i pali si inclinano dal piede
          let n = spinta, y = -Math.abs(spinta) * 0.3 * l; dx += c.nz * s * 0.09 * spinta; dz -= c.nx * s * 0.09 * spinta // e tira i pali di fianco verso di te
          if (c.giu) { const f = c.giu * 1.5 * (1 - liscia(1.7, 4.3, Math.abs(s))) * (tela ? 1 + 0.05 * (sbalzo(k) - 0.5) : 1), sn = Math.sin(f), cs = Math.cos(f); n = n * cs + h * sn; y = y * cs + h * (cs - 1) + c.monte * h * sn + 0.03 * sn }
          if (c.squarcio) { const f = Math.exp(-s * s * 1.1) * c.squarcio; y -= 0.5 * f * l * h; n += f * 0.22 * (sbalzo(Math.round(s * 7) + Math.round(h * 5) * 3) - 0.2) * l } // i lembi pendono
          dx += c.nx * n; dz += c.nz * n; dy += y
        }
        V.set(dx, dy, dz).applyMatrix3(inv); const j = i[k]; P.setXYZ(j, base[j * 3] + V.x, base[j * 3 + 1] + V.y, base[j * 3 + 2] + V.z)
      }
      P.clearUpdateRanges(); P.addUpdateRange(da * 3, (a - da + 1) * 3); P.needsUpdate = true
    }
  }
  /** Lo squarcio: si apre dove hai passato, frastagliato; con lui saltano le funi. La neve al piede resta. */
  taglia(c) {
    for (const p of this.parti) {
      const I = p.m.geometry.index; if (!I) continue; const dove = new Map(p.i.map((k, n) => [k, n])), via = []
      for (let t = 0; t + 2 < I.count; t += 3) { let s = 0, h = 0, n = 0; for (let k = 0; k < 3; k++) { const j = dove.get(I.getX(t + k)); if (j === undefined) break; const x = p.q[j * 3], z = p.q[j * 3 + 1]; if (Math.abs((x - c.x) * c.nx + (z - c.z) * c.nz) > 1) break; s += (-(x - c.x) * c.nz + (z - c.z) * c.nx) / 3; h += p.q[j * 3 + 2] / 3; n++ }
        if (n < 3 || h < 0.22) continue; const orlo = 0.42 + 0.34 * (sbalzo(Math.round(h * 3.1)) - 0.5) + 0.12 * h; if (Math.abs(s) < (p.tela ? orlo : 0.5)) via.push(t, I.getX(t), I.getX(t + 1), I.getX(t + 2)) }
      if (!via.length) continue; for (let k = 0; k < via.length; k += 4) for (let j = 0; j < 3; j++) I.setX(via[k] + j, 0); I.needsUpdate = true; c.tolti.push([I, via])
    }
  }
  ricuci(c) { for (const [I, a] of c.tolti) { for (let i = 0; i < a.length; i += 4) for (let j = 0; j < 3; j++) I.setX(a[i] + j, a[i + 1 + j]); I.needsUpdate = true } c.tolti = [] }
  /** Rimessa su dai pistaioli, quando nessuno guarda. */
  rialza(c) { this.ricuci(c); const k = this.colpi.indexOf(c); if (k >= 0) this.colpi.splice(k, 1); this.disegna() }
}
