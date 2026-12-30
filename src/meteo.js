// L'aria attorno: cristalli che cadono radi e luccicano (li muove la scheda grafica, e quando vai forte si
// stirano in scie), folate che portano via la neve dalle creste, e i bordi dello schermo che si chiudono in velocità.
import * as THREE from 'three'
import { VELO } from './spruzzi.js'
import { GLSL_ARIA } from './luce.js'
import { Vento, VENTO } from './vento.js'
import { Fiocchi } from './nevicata.js'

const NEVE_CHE_CADE = 24000 // al livello più alto
const L = 22 // il cubo di fiocchi che ti segue, metri di lato

export class Meteo {
  constructor(scena, sole, spruzzi, mondo, n = 420, quota = null, nodo = quota) { // quota: la montagna aperta ha il vento vero, src/vento.js
    this.vento = quota && new Vento(scena, sole, spruzzi, mondo, quota, nodo)
    this.fiocchi = quota && new Fiocchi(scena, NEVE_CHE_CADE) // quando nevica davvero: src/nevicata.js
    this.sp = spruzzi; this.mondo = mondo; this.prima = null; this.vel = new THREE.Vector3(); this.folata = 2; this.durata = 0
    const g = new THREE.InstancedBufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3])
    const semi = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) semi[i] = Math.random()
    g.setAttribute('seme', new THREE.InstancedBufferAttribute(semi, 4)); g.instanceCount = n; this.g = g; this.n = n
    this.u = { uTempo: { value: 0 }, uCorsa: { value: this.vel }, uSole: { value: sole }, uSpinta: { value: new THREE.Vector3() }, uAria: { value: new THREE.Vector3() } }
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: this.u,
      vertexShader: /* glsl */`
      attribute vec4 seme; uniform float uTempo; uniform vec3 uCorsa, uSole, uSpinta, uAria; varying vec2 v; varying float a;
      void main(){
        float t=uTempo, f=seme.w*6.283;
        vec3 moto=vec3(.8+.5*sin(f), -.75-.6*seme.w, .35*cos(f*3.));
        vec3 p=seme.xyz*${L}.+moto*t+uSpinta+vec3(sin(t*1.3+f*5.), 0., cos(t*1.1+f*7.))*.25;
        p=mod(p-cameraPosition+${L / 2}., ${L}.)-${L / 2}.+cameraPosition;
        vec4 mv=viewMatrix*vec4(p,1.); float d=-mv.z, raggio=.006+.009*fract(seme.w*13.);
        vec2 s=(mat3(viewMatrix)*(moto+uAria-uCorsa)).xy; float l=length(s); vec2 asse=l>.01?s/l:vec2(0.,1.);
        float lungo=raggio+min(.5,max(0.,l-2.)*.012);
        vec2 o=asse*position.x*lungo+vec2(-asse.y,asse.x)*position.y*raggio;
        vec3 verso=normalize(p-cameraPosition);
        float brillio=pow(.5+.5*sin(t*3.+f*11.),8.)*.6+pow(max(dot(verso,uSole),0.),6.);
        a=smoothstep(.8,3.,d)*(1.-smoothstep(${L / 2 - 4}.,${L / 2}.,d))*(.34+.5*brillio)*(raggio/lungo*.6+.4);
        v=position.xy;
        gl_Position=projectionMatrix*(mv+vec4(o,0.,0.));
      }`,
      fragmentShader: GLSL_ARIA + 'varying vec2 v; varying float a; void main(){ float k=(1.-dot(v,v))*a; if(k<.02) discard; gl_FragColor=vec4(ariaNeve(vec3(.96,.97,1.)),k); }',
    })
    this.m = new THREE.Mesh(g, m); this.m.frustumCulled = false; this.m.renderOrder = 5; scena.add(this.m)
  }

  /** Quanti fiocchi, secondo il livello di qualità. */
  quanti(n, nevicata = n * 9) { this.g.instanceCount = Math.min(this.n, n); this.fiocchi?.quanti(nevicata) }

  aggiorna(dt, camera, t) {
    this.u.uTempo.value = t % 1000
    const p = camera.position
    if (this.prima && dt > 0.001) { const v = this.vel; const k = 1 - Math.exp(-dt * 8); const dx = (p.x - this.prima.x) / dt, dy = (p.y - this.prima.y) / dt, dz = (p.z - this.prima.z) / dt
      if (Math.hypot(dx, dy, dz) > 60) v.set(0, 0, 0); else { v.x += (dx - v.x) * k; v.y += (dy - v.y) * k; v.z += (dz - v.z) * k } } // oltre i 60 m/s è un teletrasporto
    ;(this.prima ??= new THREE.Vector3()).copy(p)
    this.fiocchi?.aggiorna(dt, camera, t, this.mondo.nevicata?.cade ?? 0, this.vel, this.mondo.cielo?.T.vento ?? 1)
    if (this.vento) { const q = 9 * VENTO.qui, a = this.u.uAria.value.set(VENTO.x * q, 0.12 * q, VENTO.z * q); this.u.uSpinta.value.addScaledVector(a, dt); return this.vento.aggiorna(dt, camera, t) } // i fiocchi scappano con la folata
    // ───── le folate: un lembo di neve che corre sul terreno davanti a te
    if (!this.mondo) return
    if ((this.folata -= dt) < 0) { this.folata = 3.5 + 6 * Math.random(); this.durata = 0.9 + 1.2 * Math.random()
      const av = camera.getWorldDirection(this.av ??= new THREE.Vector3()), d = 9 + 22 * Math.random(), l = (Math.random() - 0.5) * 22
      this.dove = [p.x + av.x * d - av.z * l, p.z + av.z * d + av.x * l] }
    if (this.durata > 0) {
      this.durata -= dt
      for (let i = Math.floor(30 * dt + Math.random()); i > 0; i--) {
        const x = this.dove[0] + (Math.random() - 0.5) * 7, z = this.dove[1] + (Math.random() - 0.5) * 7, vx = 3.2 + 2.4 * Math.random(), vz = 1.2 + 1.5 * Math.random()
        const y = this.mondo.altezza(x, z), y2 = this.mondo.altezza(x + vx, z + vz)
        this.sp.lancia(x, y + 0.12 + Math.random() * 0.25, z, vx, y2 - y + 0.08, vz, 0.45 + 0.45 * Math.random(), VELO, Math.min(y, y2) - 0.3)
      }
    }
  }
}

/** I bordi dello schermo un poco più scuri, di più quando vai forte: un velo del browser, alla scheda grafica non costa. */
export function velo() {
  const d = document.createElement('div')
  d.style.cssText = 'position:fixed;inset:0;pointer-events:none;opacity:0;will-change:opacity;background:radial-gradient(125% 92% at 50% 46%,rgba(8,26,58,0) 56%,rgba(8,26,58,.20) 80%,rgba(6,20,48,.52) 100%)'
  document.getElementById('pista')?.after(d)
  let ora = -1
  return (quanto) => { const q = Math.round(quanto * 25) / 25; if (q !== ora) { ora = q; d.style.opacity = q } }
}
