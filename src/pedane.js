// Le Folate: pedane di vento caldo posate sulla pista. Ci passi sopra e il föhn ti spinge per un paio di secondi.
// Da lontano le segnano due maniche a vento; sulla neve scorrono le onde d'aria verso valle.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { VENTO, grumo, metti, scatola, tinto, tubo } from './oggetti.js'
import { frenando } from './frenata.js'

export const LARGA = 3.6, LUNGA = 5.6
const caso = (a) => { const v = Math.sin(a * 91.7) * 43758.5; return v - Math.floor(v) }

/** Sceglie i posti: tratti larghi, in discesa ma non ripidi, lontani da partenze, trampolini e porte segrete. */
export function posti({ percorsi, pendenza, buono, quanti, ogni, primo, scarto = 0.3, lontane = 0, seme = 1, pendii = [0.07, 0.3] }) {
  const out = []
  percorsi.forEach((P, k) => {
    for (let s = primo + 60 * caso(k + seme), n = 0; s < P.lunga - 60 && out.length < quanti; s += ogni * (0.8 + 0.5 * caso(k * 7 + n + seme)), n++) for (const d of [0, 14, -14, 28, -28, 42]) {
      const [ax, az] = P.p(s + d - 2), [bx, bz] = P.p(s + d + 2), L = Math.hypot(bx - ax, bz - az) || 1, tx = (bx - ax) / L, tz = (bz - az) / L, l = (caso(k * 3 + n * 5 + seme) - 0.5) * 2 * scarto * P.w * 0.5
      const x = (ax + bx) / 2 + tz * l, z = (az + bz) / 2 - tx * l, g = pendenza(x, z, tx, tz)
      if (g < pendii[0] || g > pendii[1] || !buono(x, z, tx, tz) || out.some((o) => Math.hypot(o.x - x, o.z - z) < lontane)) continue
      out.push({ x, z, tx, tz, w: P.w }); break
    }
  })
  return out
}
/** L'assetto di una cosa posata sulla neve, rivolta verso (tx, tz). */
export function posata(o, altezza, su = 0) {
  const e = 1.8, { x, z, tx, tz } = o, avanti = new THREE.Vector3(tx, (altezza(x + tx * e, z + tz * e) - altezza(x - tx * e, z - tz * e)) / (2 * e), tz).normalize()
  const lato = new THREE.Vector3(tz, (altezza(x + tz * e, z - tx * e) - altezza(x - tz * e, z + tx * e)) / (2 * e), -tx).normalize(), alto = new THREE.Vector3().crossVectors(avanti, lato).normalize(); lato.crossVectors(alto, avanti)
  return new THREE.Matrix4().makeBasis(lato, alto, avanti).setPosition(x, altezza(x, z) + su, z)
}

export class Pedane {
  constructor({ scena, altezza, posti: P }) {
    this.lista = P.map((p) => ({ ...p, calda: 0 })); this.t = 0; this.tempo = 0; this.meta = 0
    const w = LARGA / 2, l = LUNGA / 2, S = []
    // il telaio: bordo di gomma scura con la testa arrotondata, quattro picchetti e neve accumulata agli angoli
    for (const q of [-1, 1]) { S.push(tubo([q * w, 0.07, -l], [q * w, 0.07, l], 0.085, '#0d2440', 8), tubo([-w, 0.07, q * l], [w, 0.07, q * l], 0.085, '#0d2440', 8)); for (const r of [-1, 1]) S.push(tinto(metti(new THREE.SphereGeometry(0.12, 10, 7), [q * w, 0.08, r * l]), '#0d2440'), tinto(metti(grumo(0.34, 0.08, q + r * 2, 10), [q * (w + 0.12), -0.04, r * (l + 0.1)], [0, 0, 0], [1.2, 0.5, 1.2]), '#eef4fc')) }
    // le maniche a vento
    for (const q of [-1, 1]) {
      const x = q * (w + 1.35), z = l - 0.4; S.push(tubo([x, -0.4, z], [x, 2.9, z], 0.026, '#e8eef6', 7), tinto(metti(new THREE.TorusGeometry(0.21, 0.025, 6, 14), [x, 2.75, z + 0.06]), '#0d2440'), tinto(metti(grumo(0.24, 0.08, q, 10), [x, 0, z], [0, 0, 0], [1, 0.5, 1]), '#eef4fc'))
      for (let k = 0; k < 5; k++) { const a = 0.205 - k * 0.022, b = a - 0.022; S.push(tinto(new THREE.CylinderGeometry(b, a, 0.3, 12, 1, true).rotateX(Math.PI / 2).translate(x, 2.75 - k * k * 0.018, z + 0.22 + k * 0.29), k % 2 ? '#ffffff' : '#7a3cff')) }
    }
    const telaio = mergeGeometries(S); for (const g of S) g.dispose()
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, side: THREE.DoubleSide })
    this.telai = new THREE.InstancedMesh(telaio, mat, P.length); this.telai.castShadow = true; this.telai.frustumCulled = false
    const piano = new THREE.PlaneGeometry(LARGA, LUNGA, 6, 10).rotateX(-Math.PI / 2).translate(0, 0.075, 0); piano.setAttribute('calda', this.calde = new THREE.InstancedBufferAttribute(new Float32Array(P.length), 1))
    this.onde = new THREE.InstancedMesh(piano, new THREE.ShaderMaterial({
      uniforms: { uT: VENTO }, side: THREE.DoubleSide,
      vertexShader: 'attribute float calda; varying vec2 vP; varying float vC,vD; void main(){ vP=position.xz; vC=calda; vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.); vD=-p.z; gl_Position=projectionMatrix*p; }',
      fragmentShader: /* glsl */`
        varying vec2 vP; varying float vC,vD; uniform float uT;
        void main(){
          vec2 p=vP; float bordo=smoothstep(0.,.35,1.8-abs(p.x))*smoothstep(0.,.35,2.8-abs(p.y));
          // tre riccioli d'aria che corrono a valle e si aprono
          float onda=0.;
          for(int i=0;i<3;i++){ float f=float(i), y=p.y-.55*abs(p.x)*(1.+.25*sin(uT*2.+f)); float k=fract((y+2.8)/2.6-uT*1.25+f*.333); float amp=smoothstep(0.,.25,k)*smoothstep(.62,.25,k)*1.; amp*=step(k,.62); onda=max(onda,amp*(1.-.42*abs(p.x)/1.8)); }
          float filo=smoothstep(.06,.0,abs(fract((p.x+.35*sin(p.y*1.7-uT*6.))*1.15)-.5)*.5)*.55;
          vec3 base=mix(vec3(.015,.045,.12),vec3(.03,.10,.26),.5+.5*p.y/2.8);
          vec3 acceso=mix(vec3(.0,.95,.80),vec3(.55,.18,1.),clamp(.5+p.y/5.6+.2*sin(uT*3.+p.x),0.,1.));
          vec3 c=base+acceso*(onda*1.7+filo*.6)*bordo+acceso*(1.-bordo)*.9+vC*vC*vec3(.35,.7,.8);
          gl_FragColor=vec4(c,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` }), P.length); this.onde.frustumCulled = false
    this.M = this.lista.map((o) => posata(o, altezza))
    scena.add(this.telai, this.onde); this.vedi({ x: 1e9, z: 0 })
    this.scie(scena)
  }
  vedi(d) { let k = 0; this.lista.forEach((o, i) => { o.k = -1; if (Math.hypot(d.x - o.x, d.z - o.z) > 260) return; this.telai.setMatrixAt(k, this.M[i]); this.onde.setMatrixAt(k, this.M[i]); this.calde.setX(k, Math.min(1, o.calda)); o.k = k++ }); this.telai.count = this.onde.count = k; this.calde.needsUpdate = this.telai.instanceMatrix.needsUpdate = this.onde.instanceMatrix.needsUpdate = true }

  /** Le linee di vento attorno a te mentre la spinta dura. */
  scie(scena) {
    const n = this.n = 46, g = new THREE.PlaneGeometry(0.05, 1, 1, 1).rotateX(-Math.PI / 2)
    this.linee = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 } },
      vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }',
      fragmentShader: 'varying vec2 vU; uniform float k; void main(){ float a=(1.-abs(vU.x*2.-1.))*sin(vU.y*3.1416); gl_FragColor=vec4(mix(vec3(.55,1.,.95),vec3(1.),vU.y)*a*k*.75,1.); }' }), n)
    this.linee.frustumCulled = false; this.linee.visible = false; this.linee.renderOrder = 5; scena.add(this.linee)
    this.L = Array.from({ length: n }, (_, i) => ({ a: caso(i) * 6.28, r: 1.9 + 3.2 * caso(i + 50), u: caso(i + 99), lungo: 1.6 + 2.6 * caso(i + 7) })); this.p = new THREE.Object3D()
  }

  /** Dà la spinta: dal cioccolato caldo come dalle pedane. */
  spingi(d, secondi = 2.2, metri = 7) { this.tempo = secondi; this.meta = Math.min(27, Math.max(d.v + metri, 16)) }

  /** Restituisce la pedana appena toccata, se c'è. */
  passo(dt, d) {
    this.t += dt; let presa = null
    if ((this.t * 3 | 0) !== this.giro) { this.giro = this.t * 3 | 0; this.vedi(d) }
    this.lista.forEach((o) => {
      if (o.calda > 0) { o.calda = Math.max(0, o.calda - dt); if (o.k >= 0) this.calde.setX(o.k, Math.min(1, o.calda)); this.calde.needsUpdate = true }
      const dx = d.x - o.x, dz = d.z - o.z; if (Math.abs(dx) > 4 || Math.abs(dz) > 4 || o.calda > 0.4 || d.aria || d.caduta) return
      const u = dx * o.tx + dz * o.tz, l = dx * o.tz - dz * o.tx
      if (Math.abs(u) < LUNGA / 2 + 0.3 && Math.abs(l) < LARGA / 2 + 0.25 && Math.sin(d.rotta) * o.tx - Math.cos(d.rotta) * o.tz > 0.2) { o.calda = 1.2; this.spingi(d); presa = o }
    })
    // la spinta: accelera fino alla sua velocità, mai oltre il massimo degli sci; se freni o cadi finisce subito
    if (d.caduta || frenando(d)) this.tempo = 0
    if (this.tempo > 0) { this.tempo -= dt; if (!d.aria && d.v < this.meta) d.v = Math.min(this.meta, d.v + 13 * dt) }
    const k = this.tempo > 0 ? 1 : 0; d.turbo = (d.turbo ?? 0) + (k - (d.turbo ?? 0)) * (1 - Math.exp(-dt * (k ? 9 : 2.6))); if (d.turbo < 0.01) d.turbo = 0
    this.linee.visible = d.turbo > 0.04
    if (this.linee.visible) {
      this.linee.material.uniforms.k.value = d.turbo; const s = Math.sin(d.rotta), c = -Math.cos(d.rotta), P = this.p, y = (d.y ?? 0) + 1.3, giu = this.pend = (this.pend ?? 0) + ((d.gradi ?? 10) * -0.0174 - (this.pend ?? 0)) * Math.min(1, dt * 4)
      this.L.forEach((q, i) => { q.u += dt * (1.5 + d.v / 16); if (q.u > 1) { q.u -= 1; q.a = Math.random() * 6.28 } const f = 16 - 20 * q.u, lx = Math.cos(q.a) * q.r, ly = Math.max(-0.9, Math.sin(q.a) * q.r * 0.75)
        P.position.set(d.x + s * f - c * lx, y + ly + Math.tan(giu) * f, d.z + c * f + s * lx); P.rotation.set(-giu, Math.atan2(s, c), 0, 'YXZ'); P.scale.set(1, 1, q.lungo * (0.6 + d.turbo)); P.updateMatrix(); this.linee.setMatrixAt(i, P.matrix) })
      this.linee.instanceMatrix.needsUpdate = true
    }
    return presa
  }
}
