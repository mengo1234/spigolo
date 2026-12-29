// La notte presa in prestito: non riscrive il cielo, abbassa e tinge di blu quello che c'è già (sole, luce del cielo, riflessi e un velo che
// moltiplica tutto il quadro) e ci accende sopra le stelle. A zero ogni luce torna esattamente com'era.
import * as THREE from 'three'
import { Meteo } from './meteo.js'
import { SOLE as SOLE_CASCHI } from './caschi.js'
import { ORLA } from './controluce.js'
import { NATURA } from './natura.js'

const TAPPE = [[0, [1, 1, 1]], [0.28, [0.98, 0.76, 0.8]], [0.55, [0.74, 0.66, 0.82]], [1, [0.86, 0.9, 1]]] // giorno, tramonto, ora blu, notte
const LUNA = new THREE.Color(0.8, 0.88, 1)
const tinta = (k, v) => { let i = 0; while (i < TAPPE.length - 2 && k > TAPPE[i + 1][0]) i++; const [a, A] = TAPPE[i], [b, B] = TAPPE[i + 1], t = Math.min(1, Math.max(0, (k - a) / (b - a))); return v.set(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t) }

const V = new THREE.Vector3()

const TRAMONTO = 17.6, FONDA = 21.4 // le ore del cielo
export class Notte {
  constructor(mondo) {
    this.mondo = mondo; this.k = 0; this.prima = null; const S = mondo.scena
    this.velo = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { c: { value: new THREE.Vector3(1, 1, 1) }, k: { value: 0 } },
      vertexShader: 'varying vec2 v; void main(){ v=position.xy; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'varying vec2 v; uniform vec3 c; uniform float k; void main(){ float b=1.-k*.5*smoothstep(.35,1.45,length(v*vec2(.95,.85))); gl_FragColor=vec4(c*b,1.); }' }))
    this.velo.frustumCulled = false; this.velo.renderOrder = 1500
    // le stelle: accese solo dove non c'è montagna, con una striscia più fitta e la luna velata
    this.stelle = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending, fog: false, uniforms: { k: { value: 0 }, t: { value: 0 }, uLuna: { value: new THREE.Vector3(0.42, 0.52, -0.74).normalize() } },
      vertexShader: 'varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*viewMatrix*vec4(cameraPosition+position*100.,1.); gl_Position=vec4(p.xy,p.w*.999999,p.w); }',
      fragmentShader: /* glsl */`varying vec3 d; uniform float k,t; uniform vec3 uLuna;
      float h(vec3 p){ p=fract(p*.3183+vec3(.71,.113,.419)); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
      float strato(vec3 r,float n,float soglia){ vec3 q=r*n, i=floor(q), f=fract(q)-.5; float a=h(i); vec3 o=vec3(h(i+3.1),h(i+7.7),h(i+11.3))-.5; float l=length(f-o*.6); return step(soglia,a)*smoothstep(.16,.0,l)*(.35+.65*h(i+5.))*(.75+.25*sin(t*(2.+5.*a)+a*40.)); }
      void main(){ vec3 r=normalize(d); float alto=smoothstep(-.02,.22,r.y), via=exp(-pow(dot(r,normalize(vec3(.55,.42,-.72)))*3.2,2.));
        float s=strato(r,46.,.93)*1.5+strato(r,88.,.90-.07*via)*.8+strato(r,150.,.9-.12*via)*.4*(.4+via);
        float m=dot(r,uLuna), luna=smoothstep(.99982,.99988,m)*(.74+.26*smoothstep(.2,.8,h(floor(r*170.))*.35+.65*(.5+.5*sin(r.x*310.+2.*sin(r.y*270.))*sin(r.y*290.+r.z*130.)))), alone=pow(max(m,0.),1400.)*.30+pow(max(m,0.),90.)*.12+pow(max(m,0.),26.)*.06;
        vec3 c=s*vec3(.86,.92,1.)+via*.035*vec3(.6,.7,1.)+luna*vec3(1.,.97,.88)*.95+alone*vec3(.6,.75,1.);
        gl_FragColor=vec4(c*alto*k,1.); }` }))
    // il cielo di giorno è molto più chiaro della neve in ombra: una seconda cupola lo scurisce, solo dove si vede il cielo
    this.cupola = new THREE.Mesh(this.stelle.geometry, new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, transparent: true, fog: false, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { k: { value: 0 }, uLuna: this.stelle.material.uniforms.uLuna }, vertexShader: this.stelle.material.vertexShader,
      fragmentShader: 'varying vec3 d; uniform float k; uniform vec3 uLuna; void main(){ vec3 r=normalize(d); float h=clamp(r.y*1.6,0.,1.), era=smoothstep(.982,.9992,dot(r,uLuna)); gl_FragColor=vec4(mix(vec3(1.),mix(vec3(.42,.4,.5),vec3(.1,.13,.24),sqrt(h))*(1.-.94*era),k),1.); }' })); this.cupola.frustumCulled = false; this.cupola.renderOrder = 1550; this.cupola.visible = false; S.add(this.cupola)
    this.stelle.frustumCulled = false; this.stelle.renderOrder = 1600; this.velo.visible = this.stelle.visible = false; S.add(this.velo, this.stelle)
    this.cielo = null
  }
  luci() { return (this.cielo ??= this.mondo.scena.children.find((o) => o.isHemisphereLight)) }

  /** 0 = giorno, 1 = notte fonda. */
  imposta(k, dt = 0) {
    const M = this.mondo, S = M.scena, sole = M.sole, cielo = this.luci()
    if (k <= 0.001) { this.spegni(); return }
    const C = typeof M.cielo?.notteCon === 'function' ? M.cielo : null
    if (C) { // il cielo sa farla da sé: il sole cala in fretta, poi al primo stacco c'è la luna
      if (!this.prima) { this.prima = { C, ora: C.ora(), auto: C.auto }; C.auto = false; C.ora(TRAMONTO, 4) }
      this.k = k; NATURA.notte = k > 0.15; ORLA.uOrla.value = this.controluce ? k * 0.9 / Math.max(1, C.esposizione) : 0; return // il bordo di luna ha la stessa forza qualunque sia l'esposizione
    }
    this.prima ??= { sole: sole.intensity, colore: sole.color.clone(), cielo: cielo?.intensity, ambiente: S.environmentIntensity, nebbia: S.fog?.density, aria: S.fog?.color.clone() }
    const P = this.prima; this.k = k; NATURA.notte = k > 0.15; sole.intensity = P.sole * (this.controluce ? 0.74 : 1 - 0.66 * k); sole.color.copy(P.colore).lerp(LUNA, Math.min(1, k * 1.3)); if (cielo) cielo.intensity = P.cielo * (1 - 0.42 * k); S.environmentIntensity = P.ambiente * (1 - 0.4 * k); ORLA.uOrla.value = this.controluce ? k : 0
    this.velo.visible = this.stelle.visible = this.cupola.visible = true; tinta(k, this.velo.material.uniforms.c.value); this.velo.material.uniforms.k.value = k
    this.cupola.material.uniforms.k.value = k; const u = this.stelle.material.uniforms; u.k.value = Math.min(1, Math.max(0, (k - 0.45) / 0.45)); u.t.value += dt
  }
  /** La luna prende il posto del sole, nella direzione data (radianti in pianta, altezza): stessa luce, stesse ombre, nessuna lampada in più. Da fare su uno stacco. */
  luna(a, alta = 0.6) {
    const v = V.set(Math.sin(a) * Math.cos(alta), Math.sin(alta), Math.cos(a) * Math.cos(alta))
    if (!this.controluce) { const suo = this.mondo.volta?.material.uniforms?.uSole?.value, tutti = new Set([suo, SOLE_CASCHI]); this.mondo.scena.traverse((o) => { const u = o.material?.uniforms?.uSole?.value; if (u?.isVector3) tutti.add(u) }); tutti.delete(undefined); this.controluce = [...tutti].map((u) => [u, u.clone()]) }
    for (const [u] of this.controluce) u.copy(v); if (this.prima?.C) this.prima.C.notteCon(FONDA, v.clone()); this.stelle.material.uniforms.uLuna.value.copy(v)
  }
  spegni() {
    NATURA.notte = false
    if (this.controluce) { for (const [u, era] of this.controluce) u.copy(era); this.controluce = null }
    const P = this.prima; this.velo.visible = this.stelle.visible = this.cupola.visible = false; this.k = 0; if (!P) return
    if (P.C) { P.C.lunaFissa = null; P.C.ora(P.ora); P.C.auto = P.auto; ORLA.uOrla.value = 0; this.prima = null; return }
    const S = this.mondo.scena; this.mondo.sole.intensity = P.sole; this.mondo.sole.color.copy(P.colore); if (this.cielo) this.cielo.intensity = P.cielo; S.environmentIntensity = P.ambiente; ORLA.uOrla.value = 0; this.prima = null
  }
  /** La neve che scende fitta. */
  nevica(si, dt, camera, t) {
    if (si && !this.fiocchi) { this.fiocchi = new Meteo(this.mondo.scena, new THREE.Vector3(0.4, 0.5, -0.7), null, null, 1500); this.fiocchi.m.renderOrder = 1700 }
    if (!this.fiocchi) return; this.fiocchi.m.visible = !!si; if (si) this.fiocchi.aggiorna(dt, camera, t)
  }
  /** Gli shader si preparano prima, quando il fiato è corto: niente scatto quando cala il buio. */
  scalda(r, camera) { if (this.caldo) return; this.caldo = true; this.nevica(true, 0.016, camera, 0); this.velo.visible = this.stelle.visible = this.cupola.visible = true; r.compile(this.mondo.scena, camera); this.velo.visible = this.stelle.visible = this.cupola.visible = false; this.fiocchi.m.visible = false }
}
