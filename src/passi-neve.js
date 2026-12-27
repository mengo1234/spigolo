// Le impronte degli scarponi sulla neve: la suola incisa (tacco, pianta, risalti) con la parete in ombra, quella al sole e l'orlo smosso.
// La griglia di impronta.js ha un punto ogni 28 mm: va bene per la conca nella neve fonda, ma in pista una suola larga dieci centimetri diventa una buchetta. Lì c'è questo, un
// solo oggetto per tutte le orme e nessun lavoro per fotogramma: per questo c'è a ogni livello di qualità, anche al più leggero.
// `arriva` serve alle scene che ti mettono già sul posto (il banco): non ci hai camminato, e la neve intorno resterebbe intatta.
import * as THREE from 'three'
import { perLivello } from './qualita.js'

const MIE = { quante: 3000 } // una partita intera: un'orma sono quattro punti, e oltre i 34 m non si disegna
perLivello(MIE, { leggera: { quante: 1500 }, media: { quante: 2200 }, ultra: { quante: 5000 } })
const TETTO = 5000, MEZZA = 0.158, COPRE = 0.35 // mezza suola, metri · quanta neve caduta (`scesa`) basta a ricoprire un'orma
const caso = (n) => { const v = Math.sin(n * 91.7 + 3.1) * 43758.5453; return v - Math.floor(v) - 0.5 }, P = new THREE.Vector3(), D = new THREE.Vector3()

export class OrmeScarponi {
  /** sole: verso del sole; quota(x, z): la neve com'è disegnata; scesa(): la neve caduta finora. */
  constructor(scena, sole, quota, scesa = () => 0) {
    this.quota = quota; this.scesa = scesa; this.i = 0
    const g = this.g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, -1, 1, 0, -1, -1, 0, 1, 1, 0, 1], 3)); g.setIndex([0, 2, 1, 1, 2, 3])
    const at = (nome, k) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(TETTO * k), k); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(nome, a); return a }
    this.A = at('dove', 4); this.B = at('cosa', 4); this.C = at('pende', 2); g.instanceCount = 0
    const u = { uSole: { value: sole }, uScesa: { value: 0 } }, m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -50, uniforms: u,
      blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.SrcColorFactor, // il doppio prodotto: scurisce e schiarisce la neve che c'è già, con la sua luce e la sua ombra
      vertexShader: /* glsl */`
        attribute vec4 dove, cosa; attribute vec2 pende; uniform float uScesa; varying vec2 vQ; varying vec4 vC; varying vec3 vN, vF, vLa; varying float vD, vK;
        void main(){ float s=dove.z, c=dove.w, R=${(MEZZA * 1.55).toFixed(4)}; vec2 q=position.xz; vQ=q*1.55; vC=cosa; vK=cosa.z*clamp(1.-(uScesa-cosa.w)/${COPRE},0.,1.);
          vec2 p=(vec2(s,c)*q.y+vec2(c,-s)*q.x)*R; vec3 w=vec3(dove.x+p.x,cosa.x+dot(pende,p)+.006,dove.y+p.y);
          vN=normalize(vec3(-pende.x,1.,-pende.y)); vF=normalize(vec3(s,dot(pende,vec2(s,c)),c)); vLa=normalize(vec3(c,dot(pende,vec2(c,-s)),-s));
          vec4 v=viewMatrix*vec4(w,1.); vD=-v.z; gl_Position=projectionMatrix*v; }`,
      fragmentShader: /* glsl */`
        uniform vec3 uSole; varying vec2 vQ; varying vec4 vC; varying vec3 vN, vF, vLa; varying float vD, vK;
        float hh(vec2 q){ q=fract(q*vec2(.1031,.1030)+.17); q+=dot(q,q.yx+33.33); return fract((q.x+q.y)*q.x); }
        float nn(vec2 q){ vec2 i=floor(q),f=fract(q); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y); }
        // quanto si è dentro la suola: + dentro, − fuori (in mezze suole). Punta tonda, vita stretta, tacco squadrato.
        float dentro(vec2 q){ float y=clamp(q.y,-.71,.64), r=mix(.29,.355,smoothstep(-.45,.35,y))-.07*exp(-(y+.20)*(y+.20)*11.); return r-length(vec2(q.x,q.y-y)); }
        float alta(vec2 q){ // altezza della neve: 0 intatta, −1 il fondo; sopra zero l'orlo spinto fuori
          vec2 n=vec2(nn(q*7.+vC.y*37.),nn(q*7.+11.+vC.y*53.))-.5, w=q+n*.045+(vec2(nn(q*23.+vC.y*71.),nn(q*23.+5.))-.5)*.022; float d=dentro(w), f=smoothstep(-.05,.06,d), h=-f;
          float tacco=smoothstep(-.30,-.36,w.y), pianta=smoothstep(-.16,-.08,w.y), arco=1.-max(tacco,pianta); h+=f*arco*.42; // sotto l'arco la suola tocca appena
          float righe=smoothstep(.15,.75,abs(fract(w.y*5.2+.35*abs(w.x))-.5)*2.), bordo=smoothstep(.06,.10,d); h+=f*bordo*righe*max(tacco,pianta)*.20*(.35+.9*nn(q*4.+vC.y*29.)); // i risalti lasciano le costole
          float o=(d+.15)/.11, b=nn(q*4.+vC.y*19.), g=nn(q*19.+vC.y*7.); return h+exp(-o*o)*(.05+.30*b*b+.055*g)*(1.-f); }
        void main(){
          float via=(1.-smoothstep(22.,34.,vD))*vK; if(via<.01) discard;
          float e=max(.022,fwidth(vQ.y)), h=alta(vQ), dx=(alta(vQ+vec2(e,0.))-h)/e, dz=(alta(vQ+vec2(0.,e))-h)/e; vec3 n=normalize(vN-(vLa*dx+vF*dz)*.17);
          float piano=max(dot(vN,uSole),.2), sole=clamp(dot(n,uSole)/piano,0.,1.5), cielo=1.-.52*clamp(-h,0.,1.);
          float k=mix(1.,.10+.90*(.48*cielo+.52*sole*mix(1.,.86,clamp(-h,0.,1.))),via*(1.-smoothstep(1.25,1.5,length(vQ*vec2(1.7,1.))))); k=clamp(k,.40,1.15);
          gl_FragColor=vec4(mix(vec3(k),vec3(k*.92,k*.965,k*1.05),smoothstep(1.,.55,k))*.5,1.);
        }`,
    })
    this.m = new THREE.Mesh(g, m); this.m.frustumCulled = false; this.m.visible = false; this.m.renderOrder = 2; this.m.userData.senzaPiede = true; this.m.name = 'orme-scarponi'
    this.m.onBeforeRender = () => { u.uScesa.value = this.scesa() }; scena.add(this.m)
  }
  /** Un'orma in (x, z), punta verso (sx, sz); forza 0..1: sulla neve dura resta appena un segno. */
  metti(x, z, sx, sz, forza = 1) {
    if (forza < 0.05) return
    const l = Math.hypot(sx, sz) || 1, S = this.quota, e = 0.14, i = this.i = this.i % MIE.quante; this.i++; this.n = Math.min(TETTO, Math.max(this.n ?? 0, i + 1))
    this.A.setXYZW(i, x, z, sx / l, sz / l); this.B.setXYZW(i, S(x, z), Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43.7585) % 1, forza, this.scesa()); this.C.setXY(i, (S(x + e, z) - S(x - e, z)) / (2 * e), (S(x, z + e) - S(x, z - e)) / (2 * e))
    for (const a of [this.A, this.B, this.C]) { a.addUpdateRange(i * a.itemSize, a.itemSize); a.needsUpdate = true } this.g.instanceCount = this.n; this.m.visible = true
  }
}

/**
 * Gli ultimi passi fino a dove si sta in piedi. fx: Effetti; piedi: i due gruppi degli scarponi (sciatore.js, punta verso −z); (vx, vz): il verso in cui si è arrivati;
 * quanti: passi; buono(x, z): se lì si può essere passati.
 */
export function arriva(fx, piedi, vx, vz, { quanti = 9, passo = 0.56, curva = -0.06, buono = () => true } = {}) {
  const O = fx?.scarponi; if (!O) return; const orma = (x, z, sx, sz) => O.metti(x, z, sx, sz)
  let cx = 0, cz = 0; for (const p of piedi) { p.updateWorldMatrix(true, false); P.setFromMatrixPosition(p.matrixWorld); D.set(0, 0, -1).transformDirection(p.matrixWorld); cx += P.x / 2; cz += P.z / 2; orma(P.x, P.z, D.x, D.z) }
  const l = Math.hypot(vx, vz) || 1; vx /= l; vz /= l
  for (const [a, b, g] of [[-0.30, -0.34, 0.3], [-0.42, 0.30, -0.25]]) orma(cx + vx * a - vz * b, cz + vz * a + vx * b, vx - vz * g, vz + vx * g) // chi aspetta sposta il peso
  let x = cx - vx * 0.8, z = cz - vz * 0.8, a = Math.atan2(vz, vx)
  for (let n = 0; n < quanti; n++) {
    const sx = Math.cos(a), sz = Math.sin(a), s = n % 2 ? 1 : -1, w = s * (0.11 + 0.03 * caso(n)), t = s * 0.14 + 0.12 * caso(n + 20) // punte appena in fuori
    if (buono(x, z)) orma(x - sz * w, z + sx * w, sx - sz * t, sz + sx * t)
    a += curva; x -= Math.cos(a) * passo * (1 + 0.16 * caso(n + 60)); z -= Math.sin(a) * passo * (1 + 0.16 * caso(n + 60))
  }
}
