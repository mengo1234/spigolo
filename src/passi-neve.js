// Le impronte degli scarponi sulla neve: la suola incisa (tacco, pianta, risalti) con la parete in ombra, quella al sole e l'orlo smosso.
// La griglia di impronta.js ha un punto ogni 28 mm: va bene per la conca nella neve fonda, ma in pista una suola larga dieci centimetri diventa una buchetta. Lì c'è questo, un
// solo oggetto per tutte le orme e nessun lavoro per fotogramma: per questo c'è a ogni livello di qualità, anche al più leggero.
// `arriva` serve alle scene che ti mettono già sul posto (il banco): non ci hai camminato, e la neve intorno resterebbe intatta.
import * as THREE from 'three'
import { perLivello } from './qualita.js'

const MIE = { quante: 3000 } // una partita intera: un'orma sono quattro punti, e lontano non si disegna
perLivello(MIE, { leggera: { quante: 1500 }, media: { quante: 2200 }, ultra: { quante: 5000 } })
const MEZZA = 0.158, COPRE = 0.35, PESTA = 0.2 // mezza suola, metri · quanta neve caduta (`scesa`) basta a ricoprire un'orma · due orme più vicine di così sono la stessa
const caso = (n) => { const v = Math.sin(n * 91.7 + 3.1) * 43758.5453; return v - Math.floor(v) - 0.5 }, P = new THREE.Vector3(), D = new THREE.Vector3()

let tinta = null
export class OrmeScarponi {
  /** sole: verso del sole; quota(x, z): la neve com'è disegnata; scesa(): la neve caduta finora; quante: le più vecchie lasciano il posto. */
  constructor(scena, sole, quota, scesa = () => 0, quante = MIE.quante) {
    this.quota = quota; this.scesa = scesa; this.quante = this.tetto = quante; this.i = 0; this.dove = new Map(); this.chi = []; const TETTO = quante
    const g = this.g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, -1, 1, 0, -1, -1, 0, 1, 1, 0, 1], 3)); g.setIndex([0, 2, 1, 1, 2, 3])
    const at = (nome, k) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(TETTO * k), k); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(nome, a); return a }
    this.A = at('dove', 4); this.B = at('cosa', 4); this.C = at('pende', 3); g.instanceCount = 0
    if (tinta && tinta.uniforms.uSole.value !== sole) tinta.uniforms.uSole.value = sole // una sola per chi gioca e per gli altri: è già pronta quando arriva la gente (guardia.js)
    const m = (tinta ??= new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -50, uniforms: { uSole: { value: sole }, uScesa: { value: 0 } },
      blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.SrcColorFactor, // il doppio prodotto: scurisce e schiarisce la neve che c'è già, con la sua luce e la sua ombra
      vertexShader: /* glsl */`
        attribute vec4 dove, cosa; attribute vec3 pende; uniform float uScesa; varying vec2 vQ; varying vec4 vC; varying vec3 vN, vF, vLa; varying float vD, vK, vU;
        void main(){ vU=floor((cosa.w+.5)*.5); float s=sin(dove.w), c=cos(dove.w), R=${(MEZZA * 1.55).toFixed(4)}*pende.z; vec2 q=position.xz; vQ=q*1.55; vC=vec4(cosa.xyz,cosa.w-2.*vU); vU*=.125; vK=cosa.y*clamp(1.-(uScesa-cosa.z)/${COPRE},0.,1.);
          vec2 p=(vec2(s,c)*q.y+vec2(c,-s)*q.x)*R; vec3 w=vec3(dove.x+p.x,dove.y+dot(pende.xy,p)+.006,dove.z+p.y);
          vN=normalize(vec3(-pende.x,1.,-pende.y)); vF=normalize(vec3(s,dot(pende.xy,vec2(s,c)),c)); vLa=normalize(vec3(c,dot(pende.xy,vec2(c,-s)),-s));
          vec4 v=viewMatrix*vec4(w,1.); vD=-v.z; gl_Position=projectionMatrix*v; }`,
      fragmentShader: /* glsl */`
        uniform vec3 uSole; varying vec2 vQ; varying vec4 vC; varying vec3 vN, vF, vLa; varying float vD, vK, vU;
        float hh(vec2 q){ q=fract(q*vec2(.1031,.1030)+.17); q+=dot(q,q.yx+33.33); return fract((q.x+q.y)*q.x); }
        float nn(vec2 q){ vec2 i=floor(q),f=fract(q); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y); }
        // i buchini delle gocce: uno ogni tanto, più fitti vicino al piede; 0..1
        float buchi(vec2 q){ if(vU<.03) return 0.; vec2 p=q*6.5+vC.x*17., i=floor(p), f=fract(p)-.5; float a=hh(i+3.), l=length(f-(vec2(hh(i+9.),hh(i+27.))-.5)*.55), r=.10+.17*hh(i+41.); return step(a,.55*vU*(1.-smoothstep(.55,1.2,length(q*vec2(1.5,1.)))))*smoothstep(r,r*.45,l); }
        // quanto si è dentro la suola: + dentro, − fuori (in mezze suole). Punta tonda, vita stretta, tacco squadrato.
        float dentro(vec2 q){ float y=clamp(q.y,-.71,.64), r=mix(.29,.355,smoothstep(-.45,.35,y))-.07*exp(-(y+.20)*(y+.20)*11.); return r-length(vec2(q.x,q.y-y)); }
        float alta(vec2 q){ // altezza della neve: 0 intatta, −1 il fondo; sopra zero l'orlo spinto fuori
          vec2 n=vec2(nn(q*7.+vC.x*37.),nn(q*7.+11.+vC.x*53.))-.5, w=q+n*.045+(vec2(nn(q*23.+vC.x*71.),nn(q*23.+5.))-.5)*.022; float d=dentro(w), f=smoothstep(-.05,.06,d), h=-f;
          float tacco=smoothstep(-.30,-.36,w.y), pianta=smoothstep(-.16,-.08,w.y), arco=1.-max(tacco,pianta); h+=f*arco*.42*vC.w; // sotto l'arco la suola tocca appena
          float righe=smoothstep(.15,.75,abs(fract(w.y*5.2+.35*abs(w.x))-.5)*2.), bordo=smoothstep(.06,.10,d); h+=f*bordo*righe*max(tacco,pianta)*.20*vC.w*(.35+.9*nn(q*4.+vC.x*29.)); // i risalti lasciano le costole
          float o=(d+.15)/.11, b=nn(q*4.+vC.x*19.), g=nn(q*19.+vC.x*7.); return h+exp(-o*o)*(.05+.30*b*b+.055*g)*(1.-f)-buchi(q)*.7*(1.-f); }
        void main(){
          float via=(1.-smoothstep(22.,34.,vD))*vK; if(via<.01) discard;
          float e=max(.022,fwidth(vQ.y)), h=alta(vQ), dx=(alta(vQ+vec2(e,0.))-h)/e, dz=(alta(vQ+vec2(0.,e))-h)/e; vec3 n=normalize(vN-(vLa*dx+vF*dz)*.17);
          float piano=max(dot(vN,uSole),.2), sole=clamp(dot(n,uSole)/piano,0.,1.5), cielo=1.-.52*clamp(-h,0.,1.);
          float k=mix(1.,.18+.82*(.48*cielo+.52*sole*mix(1.,.86,clamp(-h,0.,1.))),via*(1.-smoothstep(1.25,1.5,length(vQ*vec2(1.7,1.))))); float bagn=0.; if(vU>.03){ bagn=vU*max(smoothstep(-.10,.05,dentro(vQ)+(nn(vQ*9.+vC.x*13.)-.5)*.12),.8*buchi(vQ))*via; k*=1.-.26*bagn; } k=clamp(k,.34,1.15); // neve inzuppata: più scura e più azzurra
          gl_FragColor=vec4(mix(vec3(k),vec3(k*.92,k*.965,k*1.05),max(smoothstep(1.,.55,k),bagn))*.5,1.);
        }`,
    })), u = m.uniforms
    this.m = new THREE.Mesh(g, m); this.m.frustumCulled = false; this.m.visible = false; this.m.renderOrder = 2; this.m.userData.senzaPiede = true; this.m.name = 'orme-scarponi'
    this.m.onBeforeRender = () => { u.uScesa.value = this.scesa() }; scena.add(this.m)
  }
  /**
   * Un'orma in (x, z), punta verso (sx, sz). forza 0..1: sulla neve dura resta appena un segno; y: la quota del piede, dove la neve è più alta del pendio;
   * k: quanto è grande chi cammina; segno 0..1: quanto si legge la suola. Chi pesta dove c'è già un'orma la rifà: chi balla sul posto non scava un buco nero.
   */
  metti(x, z, sx, sz, forza = 1, { y = null, k = 1, segno = 0.6, umida = 0 } = {}) { // umida 0..1: chi è zuppo lascia l'orma scura e i buchini delle gocce attorno
    if (forza < 0.05) return
    const S = this.quota, e = 0.14, q = this.sopra(x, z), i = q ?? (this.i = this.i % this.quante, this.i++); if (q === null) this.n = Math.min(this.tetto, Math.max(this.n ?? 0, i + 1))
    if (this.chi[i] !== undefined && this.dove.get(this.chi[i]) === i) this.dove.delete(this.chi[i]); this.dove.set(this.chi[i] = Math.floor(x / PESTA) * 65536 + Math.floor(z / PESTA), i)
    const h = S(x, z), m = Math.max(0.12, MEZZA * k); this.A.setXYZW(i, x, y !== null && y > h && y < h + 1.5 ? y : h, z, Math.atan2(sx, sz)); this.B.setXYZW(i, Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43.7585) % 1, forza / (1 + 0.6 * Math.max(0, this.fitte - (q === null ? 0 : 1))), this.scesa(), segno + 2 * Math.round(8 * Math.min(1, umida))); this.C.setXYZ(i, (S(x + m, z) - S(x - m, z)) / (2 * m), (S(x, z + m) - S(x, z - m)) / (2 * m), k)
    for (const a of [this.A, this.B, this.C]) { a.addUpdateRange(i * a.itemSize, a.itemSize); a.needsUpdate = true } this.g.instanceCount = this.n; this.m.visible = true; return true
  }
  /** L'orma che c'è già qui si bagna di più: chi gocciola da fermo. */
  bagna(x, z, k) { const i = this.sopra(x, z); if (i === null) return false; const w = this.B.getW(i), n = Math.floor((w + 0.5) / 2), m = Math.min(8, Math.max(n, Math.round(8 * k))); if (m === n) return false; this.B.setW(i, w - 2 * n + 2 * m); this.B.addUpdateRange(i * 4, 4); this.B.needsUpdate = true; return true }
  /** Il posto dell'orma che c'è già qui sotto, o null; in `fitte` quante ce ne sono attorno: dove si accavallano ognuna pesa meno, è neve pestata. */
  sopra(x, z) {
    const a = Math.floor(x / PESTA), b = Math.floor(z / PESTA); let meglio = null, l = PESTA * PESTA; this.fitte = 0
    for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) { const i = this.dove.get((a + u) * 65536 + b + v); if (i === undefined) continue; this.fitte++; const q = ((this.A.getX(i) - x) ** 2 + (this.A.getZ(i) - z) ** 2) * (u || v ? 1 : 0); if (q < l) { l = q; meglio = i } }
    return meglio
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
