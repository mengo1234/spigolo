// Le ruote delle auto viste da vicino: gomma invernale coi tasselli veri, quattro disegni di cerchio, disco e pinza. Le modella Blender (strumenti/ruote.py → public/auto/ruote.*).
// Le hanno l'auto che si guida e le poche più vicine: su quelle il guscio nasconde le ruote dipinte (auto.js, freno + 2) e queste si mettono al loro posto.
//   const R = new RuoteVere(gruppo); R.passo([{ m: Matrix4 dell'auto, modello, moto: [giro, sterzo, …], s }])      R.pronte: si possono già disegnare?      R.togli()
import * as THREE from 'three'
import { disegnabile } from './guardia.js'
import { serieNelCampo } from './fuori-dal-campo.js'

/** Che cerchio porta ogni modello: 0 cinque razze doppie, 1 dieci sottili, 2 ferro col copriruota, 3 sei larghe. */
const CERCHI = { compatta: 2, 'due-volumi': 0, berlina: 1, familiare: 1, suv: 0, furgoncino: 2, pickup: 3, fuoristrada: 3 }
/** Quante auto al massimo. */
export const AUTO = 10
const N = AUTO * 4
// colore, ruvido, metallo, e che cos'è: 1 gomma, 2 cerchio, 3 freno, 0 il resto
const STOFFE = { gomma: [[0.013, 0.013, 0.014], 0.82, 0, 1], scritta: [[0.040, 0.040, 0.042], 0.62, 0, 1], cerchio: [[0.50, 0.51, 0.53], 0.27, 1, 2], scuro: [[0.018, 0.018, 0.02], 0.32, 0, 2], ombra: [[0.004, 0.004, 0.004], 0.9, 0, 0], acciaio: [[0.34, 0.34, 0.35], 0.36, 1, 2], coppa: [[0.33, 0.335, 0.345], 0.36, 0.55, 2], ferro: [[0.012, 0.012, 0.013], 0.5, 0, 2], disco: [[0.34, 0.33, 0.32], 0.33, 1, 3], pinza: [[0.10, 0.10, 0.105], 0.5, 0.6, 3] }
const dove = () => (import.meta.env?.BASE_URL ?? '/') + 'auto/ruote.'

/** I pezzi dal binario: { nome: [{ m, v, V, N, I }] }. */
export function leggiRuote(testa, b) {
  let o = 0; const E = {}
  for (const { nome, parti } of testa.pezzi) E[nome] = parti.map(([m, v, i]) => { const q = { m, v, V: new Int16Array(b, o, v * 4), N: new Int8Array(b, o + v * 8, v * 4), I: new Uint16Array(b, o + v * 12, i) }; o += v * 12 + i * 2; o += (4 - o % 4) % 4; return q })
  return E
}
/** Più pezzi in una geometria sola. Raggio 1, asse x, la faccia guarda +x. */
export function unisci(E, nomi) {
  const Q = nomi.flatMap((n) => E[n]), v = Q.reduce((a, q) => a + q.v, 0), P = new Float32Array(v * 3), M = new Float32Array(v * 3), C = new Float32Array(v * 3), K = new Float32Array(v * 4), I = new Uint32Array(Q.reduce((a, q) => a + q.I.length, 0)); let a = 0, j = 0
  for (const q of Q) { const [col, r, me, che] = STOFFE[q.m]; for (let i = 0; i < q.v; i++) { const k = (a + i) * 3; for (let c = 0; c < 3; c++) { P[k + c] = q.V[i * 4 + c] / 3e4; M[k + c] = q.N[i * 4 + c] / 127; C[k + c] = col[c] } K.set([r, me, che, q.V[i * 4 + 3] / 32767], (a + i) * 4) } for (const i of q.I) I[j++] = a + i; a += q.v }
  const g = new THREE.BufferGeometry(); for (const [n, A, k] of [['position', P, 3], ['normal', M, 3], ['color', C, 3], ['cosa', K, 4]]) g.setAttribute(n, new THREE.BufferAttribute(A, k)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1.1); return g
}
let file = null
const carica = () => (file ??= Promise.all([fetch(dove() + 'json').then((r) => r.json()), fetch(dove() + 'bin').then((r) => r.arrayBuffer())]).then(([t, b]) => { const E = leggiRuote(t, b); return { ruote: [0, 1, 2, 3].map((k) => unisci(E, ['gomma', 'cerchio' + k, 'freno'])), pinza: unisci(E, ['pinza']) } }).catch((e) => { file = null; throw e }))

/** Vernice e gomma di giorno freddo: velo di sale sul cerchio, neve pestata nei solchi, polvere di freno attorno al mozzo. */
function materia() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1 }); m.name = 'ruote-vere'
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 cosa; attribute float seme; varying vec4 vCosa; varying vec3 vRu; varying float vSeme, vGiu;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCosa=cosa; vRu=position; vSeme=seme; vGiu=-(instanceMatrix*vec4(position,0.)).y/length(instanceMatrix[1].xyz);')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec4 vCosa; varying vec3 vRu; varying float vSeme, vGiu; float velR=0.;
      float hR(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
      float nR(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(hR(i),hR(i+vec3(1,0,0)),f.x),mix(hR(i+vec3(0,1,0)),hR(i+vec3(1,1,0)),f.x),f.y),mix(mix(hR(i+vec3(0,0,1)),hR(i+vec3(1,0,1)),f.x),mix(hR(i+vec3(0,1,1)),hR(i+vec3(1,1,1)),f.x),f.y),f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float cheR=floor(vCosa.z+.5), rR=length(vRu.yz); vec3 qR=vRu+vSeme*37.; float a1=nR(qR*4.), a2=nR(qR*17.), fuoco=1.-smoothstep(2.,9.,length(vViewPosition)), a3=mix(.5,nR(qR*90.),fuoco), sporcoR=.35+.65*fract(vSeme*7.31);
        velR=(cheR==1.? smoothstep(.72,.90,rR+.06*(a1-.5))*(1.-smoothstep(.955,.985,rR))*.42+.10*a2 : cheR==2.? .10+.34*smoothstep(.38,.72,a1*.6+a2*.4)+.22*smoothstep(.50,.66,rR) : .25+.3*a1)*sporcoR*(.75+.5*a3); velR+=cheR==2.?(1.-vCosa.w)*.35*sporcoR:0.; velR=clamp(velR,0.,.8);
        vec3 fangoR=mix(vec3(.30,.288,.268),vec3(.060,.050,.042),cheR==1.?0.:smoothstep(.55,.15,rR)*.55)*(.75+.5*a2); diffuseColor.rgb=mix(diffuseColor.rgb*(cheR==1.?.85+.3*a3:1.),fangoR,velR);
        float neveR=cheR==1.?smoothstep(.985,.968,rR)*smoothstep(.93,.95,rR)*smoothstep(.42,.60,a1*.55+a2*.45+.10*sporcoR)*.92:0.; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.74,.77,.82)*(.8+.25*a3),neveR); velR=max(velR,neveR);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(mix(vCosa.x+(cheR==2.?.05*(a2-.5):0.),.93,velR),.05,1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vCosa.y*(1.-velR);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        if(cheR==3.&&fuoco>0.){ float gi=sin(rR*900.)*.05*fuoco; normal=normalize(normal+gi*normalize(vec3(vRu.y,vRu.z,0.)+1e-4)); } /* i giri del tornio sul disco */`)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nfloat terraR=smoothstep(.45,1.,vGiu), occR=vCosa.w*mix(1.,.16,terraR); /* verso terra la strada le toglie il cielo */ reflectedLight.indirectDiffuse*=occR; reflectedLight.indirectSpecular*=occR*occR; reflectedLight.directDiffuse*=mix(.45,1.,occR); reflectedLight.directSpecular*=mix(.25,1.,occR);')
  }
  m.customProgramCacheKey = () => 'ruote-vere-2'; return m
}

const A = new THREE.Matrix4(), B = new THREE.Matrix4(), T = new THREE.Matrix4(), GRANDE = new THREE.Sphere(new THREE.Vector3(), 1e6)
/** La matrice della ruota i (l'ordine è quello di macchine.json: davanti −x, davanti +x, dietro −x, dietro +x) dentro l'auto. Lo sterzo è lo stesso di auto.js, con i due angoli di Ackermann. */
export function posaRuota(m, i, giro, sterzo, q = new THREE.Matrix4(), gira = true) {
  const [x, y, z, R] = m.ruote[i], l = x < 0 ? -1 : 1; let a = 0; if (i < 2 && sterzo) { const s = Math.sin(sterzo); a = Math.atan2(s, Math.cos(sterzo) - x / (m.assi[0][1] - m.assi[1][1]) * s) }
  q.makeTranslation(x, y - 0.01, z) /* la gomma si schiaccia di un centimetro: appoggia su un palmo, non su un filo */; if (a) q.multiply(B.makeRotationY(a)); if (gira) q.multiply(B.makeRotationX(giro)); if (l < 0) q.multiply(B.makeRotationY(Math.PI))
  if (!gira) q.multiply(B.makeRotationX((i < 2 ? -1 : 1) * l * 1.25)) // la pinza davanti sta dietro il mozzo, quella di dietro davanti
  return q.multiply(B.makeScale(R * 1.06, R, R))
}
export class RuoteVere {
  constructor(gruppo) {
    this.gruppo = gruppo; this.maglie = null; this.pronte = false; if (typeof fetch === 'function') carica().then((F) => { if (!this.via) this.monta(F) }).catch((e) => console.warn('[ruote]', e))
  }
  monta(F) {
    const m = (this.m = materia()); this.maglie = [...F.ruote, F.pinza].map((g0, k) => { const g = new THREE.BufferGeometry(); for (const n in g0.attributes) g.setAttribute(n, g0.attributes[n]); g.setIndex(g0.index); g.boundingSphere = g0.boundingSphere; const o = new THREE.InstancedMesh(g, m, N); o.seme = new THREE.InstancedBufferAttribute(new Float32Array(N), 1); g.setAttribute('seme', o.seme); o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.name = k < 4 ? 'ruota-vera' : 'pinza-vera'; o.count = 0; o.receiveShadow = true; o.castShadow = false; o.boundingSphere = GRANDE; o.userData.condivisa = false; this.gruppo.add(serieNelCampo([o], { largo: 1.1, piu: 0.1, ordina: true, poche: 2, care: true })[0]); return o }) // ogni ruota ha 37.000 triangoli: quelle fuori dall'inquadratura non si disegnano
  }
  /** Si può già disegnare? Finché no restano le ruote dipinte. */
  prepara() { return (this.pronte ||= !!this.maglie && this.maglie.every((o) => disegnabile(o))) }
  passo(lista) {
    if (!this.maglie) return; const n = this.maglie.map(() => 0)
    for (const { m, modello, moto, s = 0 } of lista.slice(0, AUTO)) { const k = CERCHI[modello.nome] ?? 0; for (let i = 0; i < 4; i++) for (const [j, gira] of [[k, true], [4, false]]) { const o = this.maglie[j], q = n[j]++; o.setMatrixAt(q, T.multiplyMatrices(m, posaRuota(modello, i, moto[0], moto[1], A, gira))); o.seme.setX(q, (s * 5.17 + i * 0.137) % 1) } }
    this.maglie.forEach((o, j) => { o.visible = n[j] > 0; o.count = n[j]; if (n[j]) o.instanceMatrix.needsUpdate = o.seme.needsUpdate = true })
  }
  togli() { this.via = true; for (const o of this.maglie ?? []) { o.removeFromParent(); o.geometry.dispose(); o.dispose() } this.m?.dispose(); this.maglie = null }
}
