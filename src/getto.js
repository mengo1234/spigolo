// Il getto del cannone sparaneve: un cono di neve finissima che esce compatto dalla bocca, si allarga, si sfilaccia col vento e ricade a velo.
// Un disegno solo: batuffoli e veli che scorrono lungo la strada vera del getto (la calcola cannone-guida.js), col sole che ci passa dentro.
import * as THREE from 'three'
import { GLSL_ARIA } from './luce.js'
import { perLivello } from './qualita.js'
import { SCURO } from './spruzzi.js'

export const PENNACCHIO = { fiocchi: 150, massimo: 300 }
perLivello(PENNACCHIO, { leggera: { fiocchi: 56 }, media: { fiocchi: 96 }, ultra: { fiocchi: 260 } })
const TAPPE = 12, caso = (k, s) => { const v = Math.sin(k * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v) }

/** Fumo di neve: quattro nuvolette diverse, morbide e bucate, con la densità nel canale R. */
export function trama(L = 128) {
  const r = (x, y, p) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), h = (m, n) => caso(((m % p) + p) % p, ((n % p) + p) % p + 3); return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b }
  const d = new Uint8Array(L * L * 4); for (let j = 0; j < L; j++) for (let i = 0; i < L; i++) { const x = i / L, y = j / L; let a = 0, b = 0, k = 0.5; for (const p of [4, 8, 16, 32, 64]) { a += k * r(x * p, y * p, p); b += k * Math.abs(2 * r(x * p + 7, y * p + 3, p) - 1); k *= 0.5 } const q = (j * L + i) * 4; d[q] = 255 * Math.min(1, a); d[q + 1] = 255 * Math.min(1, 1 - b); d[q + 2] = 255 * caso(i, j); d[q + 3] = 255 }
  const t = new THREE.DataTexture(d, L, L); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t
}

export class Getto {
  constructor(scena, sole) {
    const n = PENNACCHIO.massimo, g = new THREE.InstancedBufferGeometry(), s = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) s[i] = i % 4 === 1 ? (i >> 2) * 0.618034 % 1 : i % 4 === 0 ? (i >> 2) * 0.7548777 % 1 : caso(i, 5.3) // sparsi pari: niente vuoti lungo il getto
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('seme', new THREE.InstancedBufferAttribute(s, 4)); g.instanceCount = 0
    const u = this.u = { mappa: { value: trama() }, uSole: { value: sole }, uScuro: SCURO, uVia: { value: Array.from({ length: TAPPE + 1 }, () => new THREE.Vector3()) }, uT: { value: 0 }, uForza: { value: 0 }, uLunga: { value: 20 }, uDura: { value: 1.6 }, uPronto: { value: 0 } }
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u,
      vertexShader: /* glsl */`
      attribute vec4 seme; uniform vec3 uVia[${TAPPE + 1}], uSole; uniform float uT, uForza, uLunga, uDura, uPronto; varying vec2 vUv, vMuta; varying float vA, vVelo, vK, vContro; varying vec3 vL;
      vec3 via(float k){ float x=clamp(k,0.,.9999)*${TAPPE}.; int i=int(x); return mix(uVia[i],uVia[i+1],fract(x)); }
      void main(){
        float velo=step(.72,seme.x), nucleo=step(seme.x,.34), pezzo=mix(1.,.3,nucleo), k=fract(seme.y+uT/(uDura*pezzo*mix(1.,1.35,velo)))*pezzo; // un terzo tiene compatto il primo tratto; ogni batuffolo rifà la strada da capo
        vec3 c=via(k), avanti=normalize(via(min(k+.04,.999))-via(max(k-.04,0.))), lato=normalize(cross(avanti,vec3(0.,1.,0.))), su=cross(lato,avanti);
        float raggio=(.3+k*uLunga*.092), a=seme.w*6.283+k*2.3*(seme.z-.5), r=sqrt(fract(seme.z*7.3))*raggio*.75; c+=(lato*cos(a)+su*sin(a))*r;
        c.y-=velo*k*(.35+1.3*fract(seme.z*3.1))*raggio; // il velo ricade sotto al getto
        float lato2=raggio*mix(1.05,1.25,seme.z); vec4 mv=viewMatrix*vec4(c,1.); float d=max(.05,-mv.z); vec2 v2=(viewMatrix*vec4(avanti,0.)).xy; float corsa=length(v2); vec2 asse=corsa>.05?v2/corsa:vec2(1.,0.);
        if(velo>.5) asse=normalize(mix(asse,vec2(0.,-1.),.55+.3*k)); vec2 q=position.xy, sc=vec2(lato2*mix(1.+1.1*corsa,1.9,velo),lato2*mix(.8,.62,velo)); sc=min(sc,vec2(d*.34)); vec2 o=q*(sc+vec2(uLunga*.045*corsa*(1.-velo)*(1.-smoothstep(.1,.6,k)),0.)); o=vec2(asse.x*o.x-asse.y*o.y,asse.y*o.x+asse.x*o.y);
        vUv=q; vMuta=seme.xy*13.+vec2(-uT*mix(.35,.12,k),seme.z); vVelo=velo; vK=k; vL=normalize(mat3(viewMatrix)*uSole);
        float nasce=smoothstep(0.,.02,k), muore=(1.-smoothstep(mix(.72,.6,velo),1.,k))*mix(1.,1.-smoothstep(.16,.3,k),nucleo); vA=uForza*nasce*muore*mix(mix(.62,.2,smoothstep(0.,.8,k)),.17,velo)*step(k,uPronto)*smoothstep(.4,2.2,d);
        vContro=pow(max(0.,dot(normalize(c-cameraPosition),uSole)),4.); gl_Position=projectionMatrix*(mv+vec4(o*step(.01,vA),0.,0.));
      }`,
      fragmentShader: /* glsl */`
      ${GLSL_ARIA}
      uniform sampler2D mappa; uniform vec3 uScuro; varying vec2 vUv, vMuta; varying float vA, vVelo, vK, vContro; varying vec3 vL;
      void main(){
        float r=length(vUv); if(r>1.) discard; vec2 p=vUv*vec2(mix(.34,.16,vVelo),mix(.3,.62,vVelo))+vMuta; vec4 t=texture2D(mappa,p), t2=texture2D(mappa,p*2.3+.37);
        float orlo=1.-smoothstep(.1,1.,r), f=t.r*.68+t2.g*.42, dens=smoothstep(mix(.3,.42,vK),mix(.78,.92,vK),f*(.45+.85*orlo))*smoothstep(1.,.62,r);
        float grana=texture2D(mappa,p*9.).b; dens*=mix(1.,.55+.9*grana,.5); float a=dens*vA; if(a<.008) discard;
        vec2 g=vec2(texture2D(mappa,p+vec2(.03,0.)).r-t.r,texture2D(mappa,p+vec2(0.,.03)).r-t.r); vec3 n=normalize(vec3(vUv*.55-g*2.6,.75)); float luce=clamp(dot(n,vL)*.55+.55,0.,1.);
        vec3 c=mix(vec3(.74,.82,.95),vec3(1.,.99,.965),luce)+vec3(1.,.86,.62)*vContro*(1.-dens*.6)*.55; gl_FragColor=vec4(ariaNeve(c*uScuro),a);
      }` }))
    this.m.frustumCulled = false; this.m.renderOrder = 5; this.m.visible = false; this.m.userData.senzaPiede = true; scena.add(this.m); this.V = new THREE.Vector3()
  }
  /** via: la strada del getto, un punto [x, y, z] ogni `h` secondi (i primi `n` valgono). da: la bocca. forza 0..1. */
  segui(da, via, n, h, forza, dt) {
    const u = this.u, P = u.uVia.value, k = Math.min(1, dt * 7); let lunga = 0; for (let i = 0; i <= TAPPE; i++) { const x = i / TAPPE * (n - 1), a = Math.floor(x), w = via[a], q = via[Math.min(n - 1, a + 1)], f = x - a; if (i) this.V.set(w[0] + (q[0] - w[0]) * f, w[1] + (q[1] - w[1]) * f, w[2] + (q[2] - w[2]) * f); else this.V.copy(da); if (i && this.m.visible) P[i].lerp(this.V, 1 - (1 - k) ** (1.2 - i / TAPPE)); else P[i].copy(this.V); if (i) lunga += P[i].distanceTo(P[i - 1]) } // spostando la bocca la coda arriva dopo, come con una canna dell'acqua
    u.uT.value += dt; u.uForza.value = forza; u.uLunga.value = lunga; u.uDura.value += (Math.max(0.6, n * h) - u.uDura.value) * 0.02; u.uPronto.value = forza > 0.02 ? Math.min(1.01, u.uPronto.value + dt / u.uDura.value) : 0; this.m.geometry.instanceCount = Math.min(PENNACCHIO.massimo, PENNACCHIO.fiocchi); this.m.visible = forza > 0.02
  }
  spegni() { this.m.visible = false; this.u.uPronto.value = 0 }
}
