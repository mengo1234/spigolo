// La valanga: si stacca alle tue spalle appena sei sul pendio e ti insegue. Le ali del fronte corrono più avanti del centro,
// così la vedi arrivare ai due lati anche guardando a valle. In posizione la tieni lontana; se freni o cadi ti prende.
import * as THREE from 'three'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { aspro, caso } from './pietra.js'
import { Nevischio } from './nevischio.js'
import { cadi } from './caduta.js'

const PARTE = 62, DIETRO = 29, N = 72
const limita = (v, a, b) => Math.min(b, Math.max(a, v))
/** Di quanto le ali precedono il centro del fronte, a l metri di lato. */
const ala = (l) => { const a = Math.max(0, Math.abs(l) - 8); return Math.min(38, a * a * 0.16) }

function nuvola(seme) {
  const base = new THREE.IcosahedronGeometry(1, 5); base.deleteAttribute('uv'); base.deleteAttribute('normal')
  const g = mergeVertices(base, 1e-4), p = g.attributes.position
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.72 + 0.5 * (1 - aspro(x * 1.25 + seme * 7, y * 1.25, z * 1.25)) + 0.2 * (1 - aspro(x * 3.1 + seme, y * 3.1, z * 3.1)); p.setXYZ(i, x * k, y * k, z * k) }
  g.computeVertexNormals(); return g
}

export class Slavina {
  constructor({ V, G, altezza, mondo }) {
    Object.assign(this, { V, altezza, mondo }); this.f = null; this.quieta = 0
    const m = new THREE.MeshStandardMaterial({ color: 0xf4f8ff, roughness: 1, emissive: 0x7f9cc9, emissiveIntensity: 0.95 })
    // il bordo delle nuvole si sfrangia, se no sembrano sassi bianchi
    m.onBeforeCompile = (s) => {
      s.uniforms.uRumore = mondo.paesaggio.U.uRumore
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uRumore; varying vec3 vO;')
        .replace('#include <emissivemap_fragment>', 'float cima=dot(normalize(vNormal),(viewMatrix*vec4(0.,1.,0.,0.)).xyz); totalEmissiveRadiance*=mix(.04,1.25,smoothstep(-.45,.75,cima)); // sotto blu, sopra chiara: si legge contro il cielo')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{ float bordo=abs(dot(normalize(vNormal),normalize(vViewPosition))); float g=texture2D(uRumore,vO.xy*.55+vO.z*.3).r*.6+texture2D(uRumore,vO.yz*1.7).g*.4; if(bordo<.12+.42*g*g) discard; }')
    }
    this.o = new THREE.InstancedMesh(nuvola(3), m, N); this.o.frustumCulled = false; this.o.visible = false; this.o.castShadow = false; G.add(this.o)
    this.b = Array.from({ length: N }, (_, i) => i < 14
      ? { l: (i % 2 ? 1 : -1) * (2.7 + 5.5 * caso(i, 1)), r: 0.32 + 0.6 * caso(i, 3), salta: 1.3, giro: 8, fase: caso(i, 4), passo: 0.2 + 0.12 * caso(i, 2) } // i blocchi che rotolano e ti sorpassano
      : { l: (caso(i, 1) - 0.5) * 54, dietro: 16 * caso(i, 2) ** 1.4, r: 2 + 3.8 * caso(i, 3), salta: 0.6, giro: 1.5, fase: caso(i, 4) * 6 })
    this.fumo = new Nevischio(G, mondo, 420); this.p = new THREE.Object3D()
  }
  inizio() { this.f = null; this.quieta = 0 }
  fine() { if (this.f !== null && !this.quieta) this.quieta = 0.001 }

  passo(dt, d, S) {
    const out = []
    if (this.f === null) {
      if (S.s < PARTE || S.preso !== undefined) return out
      this.f = S.s - DIETRO; this.v = 7; S.preso = false; this.o.visible = true; S.sguardo = 0.001; out.push({ tipo: 'stacco' }); return out
    }
    if (this.quieta) return out
    const gap = S.gap = S.s - this.f, L = this.V.lunga
    if (S.preso) { this.v += (13 - this.v) * dt; if (this.f > S.s + 34) this.fine() } else {
      const vicina = 24 - 13 * limita((S.s - PARTE) / (L - PARTE - 40), 0, 1), uovo = (d.raccolto ?? 0) > 0.3 ? 2.2 : 0 // si avvicina sempre di più; a uovo guadagni metri
      const v = limita(d.v + (gap - vicina) * 0.32 - uovo, 8.5, 25); this.v += (v - this.v) * Math.min(1, dt * 2.5)
      if (gap < 3.2) { S.preso = true; d.immune = 0; cadi(d, 'valanga'); out.push({ tipo: 'preso' }) }
      else if (this.f > L - 46) this.fine()
    }
    this.f += this.v * dt
    const forza = S.preso ? 0.5 : limita(1.15 - gap / 34, 0.12, 1); S.forza = forza
    if (!d.aria) d.scossa = Math.max(d.scossa ?? 0, forza * 0.85)
    return out
  }
  scritta(S) { return this.f === null || S.preso ? null : `valanga a ${Math.max(1, Math.round(S.gap ?? DIETRO))} m` }

  /** Ogni fotogramma: le nuvole rotolano dov'è il fronte, poi si posano e spariscono. */
  anima(t, dt, d, S) {
    if (this.f === null) return
    const V = this.V, P = this.p; let k = 1
    if (this.quieta) { this.quieta += dt; k = Math.max(0, 1 - this.quieta / 3.2); if (k <= 0) { this.f = null; this.o.visible = this.fumo.m.visible = false; this.quieta = 0; return } this.v *= Math.exp(-dt * 1.6); this.f += this.v * dt }

    const q0 = S?.sguardo ?? 0, sbalzo = q0 ? 11 * Math.min(1, q0 / 0.35) * limita((1.95 - q0) / 0.5, 0, 1) : 0 // mentre la guardi ti piomba quasi addosso
    for (let i = 0; i < N; i++) {
      const b = this.b[i], u = i < 14 ? (t * b.passo + b.fase) % 1 : 0, base = S ? S.s : this.f + 12
      const s = i < 14 ? base - 9 + 48 * u : this.f + sbalzo + ala(b.l) * Math.min(1, this.v / 12) - b.dietro + 1.2 * Math.sin(t * 2.1 + b.fase), q = V.posto(s, b.l)
      const r = b.r * k * (i < 14 ? Math.min(1, u * 6, (1 - u) * 3) * (0.35 + 0.65 * Math.min(1, (S?.forza ?? 0.5) * 1.6)) : 0.78 + 0.32 * Math.sin(t * 2.7 + b.fase * 3))
      if (s < 3) P.scale.setScalar(0); else P.scale.set(r, r * (0.6 + 0.4 * k), r)
      const salto = Math.abs(Math.sin(t * (i < 14 ? 5 : 2.3) + b.fase)) * b.salta * k
      P.position.set(q.x, this.altezza(q.x, q.z) + r * 0.5 + salto - (1 - k) * 1.2, q.z); P.rotation.set(0, Math.atan2(q.tx, q.tz), 0); P.rotateX(t * b.giro * (this.v / 12) + b.fase); P.updateMatrix(); this.o.setMatrixAt(i, P.matrix)
      // la polvere nasce davanti al fronte, bassa e larga, e si gonfia: è lei che si vede arrivare
      if (Math.random() < dt * (i < 14 ? 4 : 11) * k && s > 3) { const g = i < 14 ? 0 : r * (0.75 + 0.5 * Math.random()), w = this.v * (i < 14 ? 1.1 : 2.1); this.fumo.lancia(q.x + q.tx * g + (Math.random() - 0.5) * 4, P.position.y + r * (Math.random() * 1.3 - 0.35), q.z + q.tz * g + (Math.random() - 0.5) * 4, q.tx * w, 1 + Math.random() * 3.6, q.tz * w, i < 14 ? 0.6 : 2.2 + 1.6 * Math.random()) }
    }
    this.o.instanceMatrix.needsUpdate = true
    // quando ti è addosso la polvere ti sorpassa
    if (S?.forza > 0.5 && !d.caduta) for (let n = 0; n < 40 * dt * S.forza + Math.random() - 0.5; n++) { const q = V.posto(S.s - 5 + 4 * Math.random(), (S.l ?? 0) + (Math.random() < 0.5 ? -1 : 1) * (2.4 + 4 * Math.random())); this.fumo.lancia(q.x, this.altezza(q.x, q.z) + 0.4 + Math.random() * 2, q.z, q.tx * (d.v + 6), 0.8, q.tz * (d.v + 6), 0.9) }
    this.fumo.passo(dt, d)
  }
}
