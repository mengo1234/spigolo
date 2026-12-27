// I massi vicini a chi scia: dove il rilievo vero è roccia, e sparsi subito sotto. Sono metodi di Paesaggio (src/paesaggio.js).
import * as THREE from 'three'
import { materialePietra, roccione } from './pietra.js'
import { cumuli } from './appoggio.js'
import { NATURA } from './natura.js'
import { stampi } from './rocce.js'

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const caso = (x, z) => { const n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return n - Math.floor(n) }
function rumore(x, z) { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (caso(i, j) * (1 - a) + caso(i + 1, j) * a) * (1 - b) + (caso(i, j + 1) * (1 - a) + caso(i + 1, j + 1) * a) * b }

export const MASSI = {
  // ───────── Massi e spuntoni: dove il rilievo vero è roccia, e sparsi subito sotto
  massi() {
    // tre forme; di ognuna un gruppo vicino, scolpito e con l'ombra, uno a media distanza a grana grossa e uno lontano di poche facce
    const m = materialePietra(this.ap, { piano: true })
    m.userData.insieme = [0, 0] // la neve al piede la mette già questo materiale, con la pendenza sotto
    if (this.D?.rocce) { this.gruppi = stampi(this.ap, this.D.rocce, [0, 1, 2], [40, 200, 380]); this.scogli = stampi(this.ap, this.D.rocce, [3, 4, 5], [36, 170, 420]); return } // scolpiti (src/rocce.js)
    this.gruppi = [NATURA.massiFacce, 3, 1].flatMap((fine) => [[11, 0.78], [23, 0.92], [37, 1.12]].map(([seme, alto]) => {
      const g = roccione(seme, fine, alto), n = fine > 3 ? 40 : fine > 1 ? 200 : 380, o = new THREE.InstancedMesh(g, m, n); g.setAttribute('suolo', new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage)); o.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
      o.count = 0; o.castShadow = fine > 1; o.receiveShadow = true; o.frustumCulled = false; this.ap.scena.add(o); return o
    }))
  },
  semina(i, j) {
    const chiave = j * 4096 + i; let f = this.massiPer.get(chiave); if (f) return f
    const ap = this.ap, out = [], P = 4.6, T = 80, x0 = i * T, z0 = j * T, p = {}
    for (let cz = Math.floor(z0 / P); cz * P < z0 + T; cz++) for (let cx = Math.floor(x0 / P); cx * P < x0 + T; cx++) {
      const x = (cx + caso(cx + 3, cz)) * P, z = (cz + caso(cz + 29, cx)) * P
      if (x < x0 || z < z0 || x >= x0 + T || z >= z0 + T) continue
      const u = Math.round((x - this.x0) / this.p), v = Math.round((z - this.z0) / this.p); if (u < 1 || v < 1 || u >= this.w - 1 || v >= this.h - 1) continue
      const roc = this.roc[v * this.w + u] / 255, sotto = this.pietrisco[v * this.w + u] / 255, caccia = caso(cx + 71, cz + 13)
      // a grappoli: un masso non sta mai da solo in mezzo al pendio
      const grappolo = smooth(0.42, 0.68, rumore(x / 31 + 11, z / 31))
      if (caccia >= roc * (0.12 + 0.4 * grappolo) + sotto * 0.55 * grappolo + 0.0016 * grappolo) continue
      ap.piste.vicina(x, z, p); if (p.margine > -6 || ap.paese?.occupato(x, z) || ap.celleStrada?.has(Math.floor(x / 4) * 8192 + Math.floor(z / 4)) || this.riva(x, z) < 9) continue
      if (ap.M.rifugi.some((r) => Math.hypot(r.p[0] - x, r.p[1] - z) < 26)) continue
      if (ap.impianti.some((q) => { const dx = x - q.valle[0], dz = z - q.valle[1], t = dx * q.ux + dz * q.uz; return t > -34 && t < q.L + 34 && Math.abs(dx * q.uz - dz * q.ux) < 8 })) continue
      const s = 0.45 + caso(cx, cz + 57) ** 3 * (1.1 + roc * 2.3)
      out.push(x, ap.altezza(x, z) - s * 0.3, z, s, caso(cx + 8, cz) * 6.283, (caso(cx, cz + 8) - 0.5) * 0.5, Math.floor(caso(cx + 5, cz + 23) * 3))
    }
    // i sassi del torrente, piccoli e tondi, col loro cappuccio
    for (const [x, z, w, nx, nz] of this.greti().get(chiave) ?? []) {
      const q = caso(x, z), l = (caso(z, x) - 0.5) * 1.5 * w, px = x + nx * l, pz = z + nz * l; if (q > 0.6 || px < x0 || pz < z0 || px >= x0 + T || pz >= z0 + T) continue
      ap.piste.vicina(px, pz, p); if (p.margine > -3 || ap.paese?.occupato(px, pz) || this.riva(px, pz) < 9) continue
      const s = 0.22 + 0.5 * q * q * 2.4; out.push(px, ap.altezza(px, pz) - s * 0.2, pz, s, q * 37, 0.2 * (q - 0.3), Math.floor(q * 97) % 3)
    }
    f = new Float32Array(out); this.massiPer.set(chiave, f); return f
  },
  /** I punti lungo i torrenti, ogni 1,3 m, divisi nei riquadri di «semina»: [x, z, largo, traverso x, traverso z]. */
  greti() {
    if (this.grete) return this.grete; const G = (this.grete = new Map())
    for (const r of this.D.J.torrenti) for (let i = 0; i + 1 < r.length; i++) {
      const [ax, az, aw] = r[i], [bx, bz, bw] = r[i + 1], L = Math.hypot(bx - ax, bz - az) || 1, n = Math.ceil(L / 1.3)
      for (let k = 0; k < n; k++) { const t = k / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t, c = Math.floor(z / 80) * 4096 + Math.floor(x / 80); if (this.inStazione?.(x, z)) continue; let g = G.get(c); if (!g) G.set(c, (g = [])); g.push([x, z, aw + (bw - aw) * t, -(bz - az) / L, (bx - ax) / L]) }
    }
    return G
  },
  /** Pendenza e quota della neve sotto un masso, misurate una volta. */
  sotto(f, k) {
    const chiave = Math.round(f[k] * 10) * 1048576 + Math.round(f[k + 2] * 10), note = (this.piani ??= new Map()); let p = note.get(chiave)
    if (!p) { const x = f[k], z = f[k + 2], e = Math.max(0.7, f[k + 3]), A = this.ap; if (note.size > 6000) note.clear(); note.set(chiave, (p = [(A.altezza(x + e, z) - A.altezza(x - e, z)) / (2 * e), (A.altezza(x, z + e) - A.altezza(x, z - e)) / (2 * e), A.altezza(x, z)])) }
    return p
  },
  /** Distanze nuove (src/natura.js): si rifà tutto al prossimo passo. */
  regolaMassi() { this.daFare = true; if (this.giroPietre) this.giroPietre.x = 1e9 },
  /** Rimette i massi attorno a (x, z). Se non è «tutto», prepara al più un riquadro nuovo per volta. */
  aggiornaMassi(x, z, tutto) {
    const T = 80, R = NATURA.massi, V = NATURA.massiVicini, su = new THREE.Vector3(0, 1, 0), nn = new THREE.Vector3(), Q = new THREE.Quaternion(), o = new THREE.Object3D(), n = [0, 0, 0, 0, 0, 0, 0, 0, 0], lista = []
    for (let j = Math.floor((z - R) / T); j <= Math.floor((z + R) / T); j++) for (let i = Math.floor((x - R) / T); i <= Math.floor((x + R) / T); i++) { const d = Math.hypot((i + 0.5) * T - x, (j + 0.5) * T - z); if (d < R + 57) lista.push([d, i, j]) }
    lista.sort((a, b) => a[0] - b[0])
    let nuovi = 0; this.daFare = false
    for (const [, i, j] of lista) {
      if (!tutto && !this.massiPer.has(j * 4096 + i)) { if (nuovi++) { this.daFare = true; continue } }
      const f = this.semina(i, j)
      for (let k = 0; k < f.length; k += 7) {
        const d = Math.hypot(f[k] - x, f[k + 2] - z); if (d > R || (f[k + 3] < 0.9 && d > 150)) continue
        const t = f[k + 6] + (d < V * Math.min(0.6, 0.14 + f[k + 3] * 0.32) && n[f[k + 6]] < 40 ? 0 : d < V * (0.6 + f[k + 3] * 0.6) && n[f[k + 6] + 3] < 200 ? 3 : 6), g = this.gruppi[t]; if (n[t] >= g.instanceMatrix.count) continue
        // coricato un poco col pendio, mezzo sepolto; «suolo» dice alla neve fin dove risalire
        const s = f[k + 3], [gx, gz, y] = this.sotto(f, k); o.position.set(f[k], f[k + 1], f[k + 2]); o.rotation.set(f[k + 5], f[k + 4], f[k + 5] * 0.6); o.quaternion.premultiply(Q.setFromUnitVectors(su, nn.set(-gx * 0.55, 1, -gz * 0.55).normalize())); o.scale.setScalar(s); o.updateMatrix()
        g.geometry.attributes.suolo.setXYZ(n[t], gx, gz, y); g.setMatrixAt(n[t]++, o.matrix)
      }
    }
    this.gruppi.forEach((g, t) => { g.count = n[t]; g.visible = n[t] > 0; g.instanceMatrix.needsUpdate = g.geometry.attributes.suolo.needsUpdate = true })
  },

  /** La neve ammucchiata attorno ai massi vicini: è lo stesso manto del terreno, rialzato. Un riquadro per volta. */
  aggiornaPiedi(x, z) {
    const T = 80, C = (this.piedi ??= new Map()); let fatto = false
    for (let j = Math.floor(z / T) - 1; j <= Math.floor(z / T) + 1; j++) for (let i = Math.floor(x / T) - 1; i <= Math.floor(x / T) + 1; i++) {
      const k = j * 4096 + i, f = this.massiPer.get(k); if (!f || C.has(k) || fatto) continue
      const l = []
      for (let n = 0; n < f.length; n += 7) {
        const s = f[n + 3]
        // L'accumulo entra sotto la pietra anche nei punti più stretti.
        // Il bordo esterno conserva il vento e la portata del vecchio cumulo.
        if (s > 0.55) l.push({ x: f[n], z: f[n + 2], r: 0.25 * s, alto: Math.min(0.55, 0.20 * s), largo: 0.68 + 1.42 * s, chiuso: true })
      }
      l.sort((a, b) => b.r - a.r); l.length = Math.min(l.length, 26); const M = l.length ? cumuli(this.ap, l) : []; C.set(k, M); for (const o of M) this.ap.scena.add(o); fatto = l.length > 0
    }
    for (const [k, M] of C) { const i = ((k % 4096) + 6144) % 4096 - 2048, j = Math.round((k - i) / 4096); if (Math.hypot((i + 0.5) * T - x, (j + 0.5) * T - z) > 260) { for (const o of M) { o.removeFromParent(); o.geometry.dispose() } C.delete(k) } }
    return fatto
  },

  /** Il lago o un masso grosso in mezzo alla strada: il punto da cui allontanarsi. */
  urto(x, z) {
    if (Math.abs(x - this.centro[0]) < 110 && Math.abs(z - this.centro[1]) < 90 && this.riva(x, z) < 1) return this.centro
    const s = this.urtoPietra?.(x, z); if (s) return s
    const f = this.massiPer.get(Math.floor(z / 80) * 4096 + Math.floor(x / 80)); if (!f) return null
    for (let k = 0; k < f.length; k += 7) if (f[k + 3] > 1.5 && Math.abs(f[k] - x) < f[k + 3] * 0.6 && Math.abs(f[k + 2] - z) < f[k + 3] * 0.6) return [f[k], f[k + 2]]
    return null
  }
}
