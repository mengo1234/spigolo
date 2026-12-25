// I massi vicini a chi scia: dove il rilievo vero è roccia, e sparsi subito sotto. Sono metodi di Paesaggio (src/paesaggio.js).
import * as THREE from 'three'
import { GLSL_ROCCIA } from './paesaggio.js'

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const caso = (x, z) => { const n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return n - Math.floor(n) }
function rumore(x, z) { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (caso(i, j) * (1 - a) + caso(i + 1, j) * a) * (1 - b) + (caso(i, j + 1) * (1 - a) + caso(i + 1, j + 1) * a) * b }

export const MASSI = {
  // ───────── Massi e spuntoni: dove il rilievo vero è roccia, e sparsi subito sotto
  massi() {
    const forme = [1, 2, 3].map((seme) => {
      const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position, v = new THREE.Vector3()
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 0.62 + 0.75 * caso(Math.round(v.x * 40) + seme * 17 + Math.round(v.y * 40) * 3.1, Math.round(v.z * 40) - seme); p.setXYZ(i, v.x * k * 1.15, v.y * k * (seme === 3 ? 1.05 : 0.72), v.z * k) }
      g.deleteAttribute('uv'); g.computeVertexNormals(); return g
    })
    const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, metalness: 0, envMapIntensity: 0.5 })
    m.onBeforeCompile = (s) => {
      s.uniforms.uRoccia = this.U.uRoccia; s.uniforms.uRumore = this.U.uRumore
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vM, vW, vT;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvM=(instanceMatrix*vec4(position,1.)).xyz; vW=normalize(mat3(instanceMatrix)*normal); vT=normalize(mat3(instanceMatrix)*position);')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vM, vW, vT;\n${GLSL_ROCCIA}`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          vec3 dn; vec3 nw=normalize(vW); vec2 s=sasso(vM,nw,1./5.5,dn);
          vec4 rr=texture2D(uRumore,vM.xz/7.);
          float nv=smoothstep(.5,.78,nw.y*.55+vT.y*.45+(s.y-.5)*.9+(rr.g-.5)*.7);
          diffuseColor.rgb=mix(pietra(s.x,marmo(vM.xz),rr.b),vec3(.82,.87,.95)*(.94+.1*rr.r),nv);`)
        .replace('#include <normal_fragment_maps>', 'normal=normalize(mix(normal+(viewMatrix*vec4(dn,0.)).xyz*1.1, (viewMatrix*vec4(normalize(vec3(vT.x*.6,1.,vT.z*.6)),0.)).xyz, nv*.75));')
    }
    // per ogni forma un gruppo vicino, che fa ombra, e uno lontano che non la fa
    this.gruppi = [...forme, ...forme].map((g, k) => { const o = new THREE.InstancedMesh(g, m, k < 3 ? 90 : 380); o.count = 0; o.castShadow = k < 3; o.receiveShadow = true; o.frustumCulled = false; this.ap.scena.add(o); return o })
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
    f = new Float32Array(out); this.massiPer.set(chiave, f); return f
  },
  /** Rimette i massi attorno a (x, z). Se non è «tutto», prepara al più un riquadro nuovo per volta. */
  aggiornaMassi(x, z, tutto) {
    const T = 80, R = 330, o = new THREE.Object3D(), n = [0, 0, 0, 0, 0, 0], lista = []
    for (let j = Math.floor((z - R) / T); j <= Math.floor((z + R) / T); j++) for (let i = Math.floor((x - R) / T); i <= Math.floor((x + R) / T); i++) { const d = Math.hypot((i + 0.5) * T - x, (j + 0.5) * T - z); if (d < R + 57) lista.push([d, i, j]) }
    lista.sort((a, b) => a[0] - b[0])
    let nuovi = 0; this.daFare = false
    for (const [, i, j] of lista) {
      if (!tutto && !this.massiPer.has(j * 4096 + i)) { if (nuovi++) { this.daFare = true; continue } }
      const f = this.semina(i, j)
      for (let k = 0; k < f.length; k += 7) {
        const d = Math.hypot(f[k] - x, f[k + 2] - z); if (d > R || (f[k + 3] < 0.9 && d > 150)) continue
        const t = f[k + 6] + (d < 70 && n[f[k + 6]] < 90 ? 0 : 3), g = this.gruppi[t]; if (n[t] >= g.instanceMatrix.count) continue
        o.position.set(f[k], f[k + 1], f[k + 2]); o.rotation.set(f[k + 5], f[k + 4], f[k + 5] * 0.6); o.scale.setScalar(f[k + 3]); o.updateMatrix(); g.setMatrixAt(n[t]++, o.matrix)
      }
    }
    this.gruppi.forEach((g, t) => { g.count = n[t]; g.instanceMatrix.needsUpdate = true })
  },

  /** Il lago o un masso grosso in mezzo alla strada: il punto da cui allontanarsi. */
  urto(x, z) {
    if (Math.abs(x - this.centro[0]) < 110 && Math.abs(z - this.centro[1]) < 90 && this.riva(x, z) < 1) return this.centro
    const f = this.massiPer.get(Math.floor(z / 80) * 4096 + Math.floor(x / 80)); if (!f) return null
    for (let k = 0; k < f.length; k += 7) if (f[k + 3] > 1.5 && Math.abs(f[k] - x) < f[k + 3] * 0.6 && Math.abs(f[k + 2] - z) < f[k + 3] * 0.6) return [f[k], f[k + 2]]
    return null
  }
}
