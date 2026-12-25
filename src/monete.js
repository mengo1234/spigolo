// Le monete di Racines: un anello d'oro zigrinato, dentro un vetro d'ambra un po' trasparente e una stella alpina in rilievo.
// Quando le prendi scoppiano in petali di colore che ti seguono, e suonano: ogni moneta della fila cambia colore e sale di una nota.
import * as THREE from 'three'
import { Banco } from './banco.js'
import { ARREDO } from './sostanze.js'

const PI2 = Math.PI * 2, QUANTI = 22, SCOPPI = 8, DURA = 0.95, caso = (a) => { const v = Math.sin(a * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v) }
/** I colori della fila, uno per moneta: si vedono bene anche sul bianco. */
export const FILA = ['#ff9a00', '#ff5a1f', '#f0286e', '#a03cf0', '#2a6cf5', '#00a8b8', '#12a85a']

function forma(grado) { // la trasparenza sta nel quarto numero del colore
  const B = new Banco(grado), G = grado > 1
  B.qui([0, 0, 0], [Math.PI / 2, 0, 0], () => {
    B.con('#ffbe34', 'liscio', 0.97)
    if (G) { B.tornio([[0.232, 0.012], [0.244, 0.031], [0.258, 0.0405], [0.278, 0.0425], [0.298, 0.038], [0.307, 0.029]], 44); B.tornio([[0.307, -0.029], [0.298, -0.038], [0.278, -0.0425], [0.258, -0.0405], [0.244, -0.031], [0.232, -0.012]], 44); B.con('#f29a10', 'liscio', 0.97).griglia(168, 1, (u, v) => { const a = u * PI2, r = 0.307 + 0.0035 * Math.cos(a * 56); return [Math.cos(a) * r, (v - 0.5) * 0.058, -Math.sin(a) * r] }, { giro: true }) }
    else B.tornio([[0.232, 0.012], [0.262, 0.042], [0.307, 0.030], [0.307, -0.030], [0.262, -0.042], [0.232, -0.012]], 44)
    for (const s of [1, -1]) B.con('#ff9410', 'liscio', 0.64).griglia(G ? 28 : 12, G ? 3 : 1, (u, v) => { const a = u * PI2, r = 0.246 * v; return [Math.cos(a) * r, s * (0.013 + 0.008 * (1 - v * v)), Math.sin(a) * r] }, { giro: true, rovescia: s < 0 ? false : true })
    if (G) for (const s of [1, -1]) B.con('#ffd25a', 'liscio', 0.97).tubo(Array.from({ length: 33 }, (_, i) => [Math.cos(i / 32 * PI2) * 0.213, s * 0.017, Math.sin(i / 32 * PI2) * 0.213]), 0.0042, 5, { tappi: false })
  })
  const petali = G ? 8 : 6
  for (let k = 0; k < petali; k++) B.qui([0, 0, 0], [0, 0, k / petali * PI2], () => { const L = k % 2 && G ? 0.155 : 0.192; B.con('#fff1cd', 'liscio', 1).griglia(G ? 10 : 4, G ? 7 : 2, (u, v) => { const a = u * PI2, q = Math.sin(Math.PI * Math.min(1, 0.06 + v * 0.94)) ** 0.75, z = Math.sin(a); return [Math.cos(a) * 0.036 * q, 0.02 + v * L, z * (0.027 + 0.007 * Math.sin(v * 3)) * q * (1 - (G ? 0.22 * Math.abs(Math.cos(a)) ** 8 : 0))] }, { giro: true, rovescia: true }) })
  for (const s of G ? [1, -1] : [1]) for (let k = 0; k < (G ? 7 : 1); k++) { const a = k / 6 * PI2, r = k === 6 ? 0 : 0.031; B.con('#ffae12', 'liscio', 1).griglia(G ? 7 : 6, G ? 4 : 2, (u, v) => { const b = v * Math.PI, c = u * PI2, R = G ? 0.0165 : 0.045; return [Math.cos(a) * r * (G ? 1 : 0) + Math.cos(c) * Math.sin(b) * R, Math.sin(a) * r * (G ? 1 : 0) + Math.sin(c) * Math.sin(b) * R, s * (G ? 0.031 : 0) + Math.cos(b) * (G ? R : 0.042)] }, { giro: true, rovescia: true }) }
  const g = B.forma(); g.deleteAttribute('grana'); g.deleteAttribute('vento'); g.deleteAttribute('uv'); return g
}

/** Oro e vetro d'ambra: un lampo passa sulle monete, il bordo si accende in controluce. */
function oro(uT) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.2, metalness: 0.88, transparent: true, side: THREE.DoubleSide, envMapIntensity: 3.4 })
  m.onBeforeCompile = (s) => {
    s.uniforms.uT = uT
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSuo; varying float vFase;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSuo=position; vFase=instanceMatrix[3].x*.13+instanceMatrix[3].z*.09;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vSuo; varying float vFase; uniform float uT;')
      .replace('#include <metalnessmap_fragment>', 'float vetro=step(vColor.a,.9); float metalnessFactor=mix(metalness,.0,vetro);')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,.08,step(vColor.a,.9));')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { float f=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.), l=fract((vSuo.x+vSuo.y)*.8+uT*.55+vFase); l=smoothstep(.0,.05,l)*smoothstep(.13,.06,l);
        totalEmissiveRadiance+=diffuseColor.rgb*mix(.13,.6,vetro)+vec3(1.,.82,.42)*(f*mix(.35,.8,vetro)+l*.75); diffuseColor.a=min(1.,diffuseColor.a+vetro*(f*.4+l*.3)); }`)
  }
  return m
}

/** Tutte le monete: due livelli di dettaglio, e gli scoppi di quando le prendi. */
export class Monete {
  constructor(scena, quante) {
    this.uT = { value: 0 }; this.m = [forma(2), forma(0)].map((g, i) => { const o = new THREE.InstancedMesh(g, null, i ? quante : Math.min(quante, 40)); o.userData.inAria = true; o.material = this.oro ??= oro(this.uT); o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.frustumCulled = false; o.castShadow = !i; o.count = 0; o.renderOrder = 3 - i; scena.add(o); return o })
    // gli scoppi: petali e cristalli mossi tutti dalla scheda grafica; qui si scrive solo dove e quando
    const q = new THREE.InstancedBufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); q.setIndex([0, 1, 2, 0, 2, 3]); const N = QUANTI * SCOPPI, A = (n, k, d = true) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(N * k), k); if (d) a.setUsage(THREE.DynamicDrawUsage); q.setAttribute(n, a); return a }
    this.da = A('da', 4); this.tinta = A('tinta', 3); const seme = A('seme', 4, false); for (let i = 0; i < N; i++) seme.setXYZW(i, i % QUANTI, caso(i), caso(i + 500), caso(i + 900)); for (let i = 0; i < N; i++) this.da.setW(i, -99); q.instanceCount = N
    this.uTu = { value: new THREE.Vector3() }; this.scoppi = new THREE.Mesh(q, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { uT: this.uT, uTu: this.uTu },
      vertexShader: /* glsl */`attribute vec4 da, seme; attribute vec3 tinta; uniform float uT; uniform vec3 uTu; varying vec2 vU; varying vec4 vC; varying float vTipo;
        void main(){ float t=(uT-da.w)/${DURA}; vU=position.xy; if(t<0.||t>1.){ gl_Position=vec4(2.,2.,2.,1.); return; }
          vec3 c=uTu+da.xyz; float e=1.-pow(1.-t,3.); vec4 q; float lato;
          if(seme.x<.5){ vTipo=0.; lato=.25+1.25*e; vC=vec4(tinta,(1.-t)*(1.-t)*.95); q=viewMatrix*vec4(c,1.); q.xy+=position.xy*lato; }         // l'anello che si apre
          else if(seme.x<1.5){ vTipo=1.; float k=smoothstep(0.,.12,t); lato=(.55+.35*k)*(1.-smoothstep(.12,.42,t)); vC=vec4(mix(vec3(1.),tinta,.25),1.); q=viewMatrix*vec4(c,1.); q.xy+=position.xy*lato; }      // il lampo a stella
          else { vTipo=2.+step(.6,seme.w); float a=seme.x*2.399+seme.y, g=mix(-.35,1.,seme.z); vec3 v=vec3(cos(a)*sqrt(1.-g*g*.6),g,sin(a)*sqrt(1.-g*g*.6)); vec3 p=c+v*(.35+1.55*seme.y+.2)*e+vec3(0.,-1.1*t*t,0.);
            lato=mix(.075,.16,seme.w)*(1.-t*t)*1.25; float r=a+uT*(6.+9.*seme.y), co=cos(r), si=sin(r); vec2 s=vec2(position.x*.55*abs(cos(uT*9.+a)*.7+.5),position.y); q=viewMatrix*vec4(p,1.); q.xy+=mat2(co,si,-si,co)*s*lato; vC=vec4(seme.z>.72?vec3(1.,.75,.12):mix(tinta,vec3(1.),seme.z*.25),min(1.,(1.-t)*2.4)); }
          gl_Position=projectionMatrix*q; }`,
      fragmentShader: /* glsl */`varying vec2 vU; varying vec4 vC; varying float vTipo;
        void main(){ float r=length(vU), a; vec3 c=vC.rgb;
          if(vTipo<.5){ a=smoothstep(.16,.0,abs(r-.82)); }
          else if(vTipo<1.5){ float s=max(0.,1.-abs(vU.x)*9.*(.25+abs(vU.y)))*(1.-abs(vU.y)), z=max(0.,1.-abs(vU.y)*9.*(.25+abs(vU.x)))*(1.-abs(vU.x)); a=clamp(s+z+smoothstep(.42,.0,r)*.8,0.,1.); }
          else { float p=vTipo<2.5?abs(vU.x)/max(.05,sqrt(max(0.,1.-vU.y*vU.y))):abs(vU.x)+abs(vU.y); a=smoothstep(1.,.8,p); c*=.8+.4*smoothstep(-.4,.5,vU.x); }
          a*=vC.a; if(a<.01) discard; gl_FragColor=vec4(c,a);
          #include <colorspace_fragment>
        }` })); this.scoppi.frustumCulled = false; this.scoppi.renderOrder = 6; this.scoppi.visible = false; scena.add(this.scoppi); this.prossimo = 0; this.fine = -1; this.base = FILA.map((c) => new THREE.Color(c)); this.n = [0, 0]; this.ordine = []
  }
  inizia(t) { this.uT.value = t; this.n[0] = this.n[1] = 0 }
  /** Una moneta da disegnare: vicina pezzo per pezzo, lontana in forma semplice. */
  metti(matrice, lontana) { let k = lontana < Math.min(30, ARREDO.pezziVicini * 1.1) && this.n[0] < this.m[0].instanceMatrix.count ? 0 : 1; this.m[k].setMatrixAt(this.n[k]++, matrice) }
  finisci() { for (let k = 0; k < 2; k++) { this.m[k].count = this.n[k]; this.m[k].visible = this.n[k] > 0; this.m[k].instanceMatrix.needsUpdate = true } this.scoppi.visible = this.uT.value < this.fine }
  /** Lo scoppio resta con chi scia: (dx, dy, dz) è la moneta vista da lui, fila è la quante-esima di seguito. */
  scoppia(dx, dy, dz, fila) {
    const c = this.base[fila % FILA.length], i0 = this.prossimo * QUANTI; this.prossimo = (this.prossimo + 1) % SCOPPI; for (let i = i0; i < i0 + QUANTI; i++) { this.da.setXYZW(i, dx, dy, dz, this.uT.value); this.tinta.setXYZ(i, c.r, c.g, c.b) }
    this.da.needsUpdate = this.tinta.needsUpdate = true; this.fine = this.uT.value + DURA
  }
}

const SCALA = [0, 2, 4, 7, 9, 12, 14, 16] // pentatonica: qualunque fila suona bene
/** Il tintinnio: due colpi di campanella con gli armonici storti del metallo, un soffio di vetro e, alla sesta di fila, un accordo. */
export function suonaMoneta(suono, fila = 0) {
  const c = suono?.c; if (!c) return; const t = c.currentTime, f = 1174.7 * 2 ** (SCALA[Math.min(fila, SCALA.length - 1)] / 12)
  const colpo = (freq, vol, dur, dopo) => { for (const [k, v, d] of [[1, 1, 1], [2.756, 0.34, 0.5], [5.404, 0.13, 0.22]]) { if (freq * k > 15000) continue; const o = c.createOscillator(), g = c.createGain(); o.frequency.value = freq * k; g.gain.setValueAtTime(0.0001, t + dopo); g.gain.exponentialRampToValueAtTime(vol * v, t + dopo + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dopo + dur * d); o.connect(g).connect(suono.g); o.start(t + dopo); o.stop(t + dopo + dur * d + 0.02) } }
  colpo(f, 0.085, 0.22, 0); colpo(f * 1.4983, 0.095, 0.5, 0.062); suono.soffio(suono.buf, 'highpass', 7200, 0.05, 0.12)
  if (fila % 6 === 5) [1, 1.26, 1.4983, 2].forEach((k, i) => colpo(f * k * 0.5, 0.05, 0.75, 0.13 + i * 0.055))
}
