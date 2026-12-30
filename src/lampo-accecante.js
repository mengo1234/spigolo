// Il lampo dell'accecante: un cuore bianco con l'alone e la neve attorno che si accende. Uno solo, che cala e basta: mai uno sfarfallio.
import * as THREE from 'three'
import { GLSL_ARIA } from './luce.js'
export const LAMPO = { pieno: 0.07, cala: 9, dura: 0.6, alone: 3.4, neve: 10 } // secondi al massimo · quanto in fretta cala · quando è spento · raggio dell'alone · raggio della neve accesa
/** Quanta luce fa dopo t secondi: piena, poi solo giù. */
export const quantaLuce = (t) => (t < 0 || t >= LAMPO.dura ? 0 : t < LAMPO.pieno ? 1 : Math.exp(-(t - LAMPO.pieno) * LAMPO.cala) * (1 - t / LAMPO.dura))
export class LampoAccecante {
  constructor(scena) {
    const g = new THREE.BufferGeometry(), Q = [-1, -1, 1, -1, 1, 1, -1, 1]; g.setAttribute('position', new THREE.Float32BufferAttribute([0, 1].flatMap((t) => [0, 1, 2, 3].flatMap((i) => [Q[i * 2], Q[i * 2 + 1], t])), 3)); g.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7])
    this.t = 9; this.u = { uDove: { value: new THREE.Vector3() }, uPende: { value: new THREE.Vector2() }, uLuce: { value: 0 } }
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.u, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
      vertexShader: /* glsl */`
        uniform vec3 uDove; uniform vec2 uPende; varying vec3 vP;
        void main(){ vP=position; vec3 c=uDove, p; vec3 a=cameraPosition-c;
          if(position.z<.5){ vec3 d=normalize(vec3(-a.z,0.,a.x)), s=normalize(cross(normalize(a),d)); p=c+(d*position.x+s*position.y)*${LAMPO.alone.toFixed(1)}; }
          else { p=c+vec3(position.x,0.,position.y)*${LAMPO.neve.toFixed(1)}; p.y+=uPende.x*(p.x-c.x)+uPende.y*(p.z-c.z)-.2; }
          vec3 o=cameraPosition-p; p+=o*min(.45,1.6/max(length(o),.1)); /* verso gli occhi lungo lo stesso raggio: sullo schermo non si sposta, ma la neve non lo taglia */
          gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
      fragmentShader: /* glsl */`
        ${GLSL_ARIA}
        uniform float uLuce; varying vec3 vP;
        void main(){ float r=length(vP.xy), orlo=1.-smoothstep(.55,1.,r), k; if(r>1.) discard;
          if(vP.z<.5){ float a=atan(vP.y,vP.x), raggi=pow(abs(cos(a*2.5+.4)),18.)*.5+pow(abs(cos(a*3.5+1.3)),26.)*.35; k=(exp(-r*r*46.)*2.6+exp(-r*4.6)*.75+raggi*exp(-r*5.5)*.7)*orlo; }
          else k=exp(-r*r*5.)*.62*orlo;
          k*=uLuce; if(k<.004) discard; vec3 c=mix(vec3(1.,.86,.66),vec3(1.),clamp(k*1.3,0.,1.))*k;
          gl_FragColor=vec4(uLineare>.5 ? c*2.4/max(.05,uEspo) : min(c,vec3(1.)),0.); }` }))
    this.m.renderOrder = 8; this.m.frustumCulled = false; this.m.visible = false; this.m.userData.senzaPiede = true; scena.add(this.m)
  }
  /** Prepara il disegno appena la granata è in mano: senza, il primo lampo non si vedeva. */
  scalda(G, scena) { if (this.caldo || !G?.camera) return; this.caldo = true; G.prepara([this.m], scena, G.camera) }
  /** Un altro lampo mentre il primo cala non riaccende niente. */
  parte(x, y, z, gx, gz) { if (this.t < LAMPO.dura) return false; this.t = 0; this.u.uDove.value.set(x, y, z); this.u.uPende.value.set(gx, gz); this.u.uLuce.value = 1; return this.m.visible = true }
  passo(dt) { if (!this.m.visible) return; this.t += dt; const k = this.u.uLuce.value = quantaLuce(this.t); if (k <= 0) this.m.visible = false }
}
