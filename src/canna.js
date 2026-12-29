// Le cose che passano di mano: la canna già pronta, l'accendino, la bustina, le monete, la scatoletta dove si spegne, i guanti tolti. Misure vere.
// La canna: origine dove si mette fra le labbra, +y verso la brace. consuma(c) la accorcia dalla brace, tira(k) accende la punta, cenere(m) la lascia crescere.
// Le prese delle dita si aggiungono qui a quelle di prese.js: nessun altro file da toccare.
import * as THREE from 'three'
import { PRESE, LIBERE } from './prese.js'
import { caso, nuvole, tornio, velo, pezzo, filo, materia, fondiMaterie, poni, ricco } from './scultura.js'

export const CANNA = { lunga: 0.088, filtro: 0.019, bocca: 0.0036, punta: 0.0063, dentro: 0.006, resto: 0.034 } // dentro: quanto sta fra le labbra · resto: il mozzicone
export const ACCENDINO = { alto: 0.071, fiamma: 0.079 } // dove nasce la fiamma, dal fondo

// ───────── le prese: dove sta ogni cosa nella mano destra
const asta = (a, b, r) => { const d = [0, 1, 2].map((i) => b[i] - a[i]), l = d[0] ** 2 + d[1] ** 2 + d[2] ** 2; return (x, y, z) => { const t = Math.min(1, Math.max(0, ((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / l)); return Math.hypot(x - a[0] - d[0] * t, y - a[1] - d[1] * t, z - a[2] - d[2] * t) - r } }
const cassa = (c, h, r = 0.002) => (x, y, z) => { const p = Math.abs(x - c[0]) - h[0] + r, q = Math.abs(y - c[1]) - h[1] + r, s = Math.abs(z - c[2]) - h[2] + r; return Math.hypot(Math.max(p, 0), Math.max(q, 0), Math.max(s, 0)) + Math.min(0, Math.max(p, q, s)) - r }
Object.assign(PRESE, {
  // fra i polpastrelli di pollice, indice e medio: la bocca esce dalla parte del pollice, la brace guarda via
  spinello: { forma: asta([0, 0.018, 0], [0, 0.05, 0], 0.0052), posto: [-0.033, 0.0537, -0.0178], assi: [[1, 0, 0], [0, -0.848, 0.5299], [0, -0.5299, -0.848]], dita: [1, 1, 0, 0], riposo: [46, 58, 30] },
  accendino: { forma: cassa([0, 0.029, 0], [0.0062, 0.029, 0.0125], 0.004), posto: [-0.02, -0.012, -0.03], dita: [1, 1, 1, 1], riposo: [60, 70, 40], pollice: [-0.018, 0.052, -0.03] },
  bustina: { forma: cassa([0, 0, 0], [0.0032, 0.045, 0.022], 0.002), posto: [-0.035, 0.012, -0.019], dita: [1, 1, 0, 0], riposo: [48, 62, 32] },
  monetine: { forma: cassa([0, 0, 0], [0.0045, 0.0128, 0.0128], 0.001), posto: [-0.027, 0.018, -0.019], giro: [0, 1.05, 0], dita: [1, 1, 0, 0], riposo: [54, 68, 36] },
  scatoletta: { forma: cassa([0, 0, 0], [0.0075, 0.026, 0.026], 0.003), posto: [-0.03, 0.012, -0.036], dita: [1, 1, 1, 0], riposo: [60, 70, 40] },
  paioGuanti: { forma: asta([0, -0.05, 0], [0, 0.05, 0], 0.024), posto: [-0.014, 0, -0.012] },
})
// a conca attorno alla fiamma · la palma aperta che riceve · la mano che entra in tasca
LIBERE.conca = [30, 34, 20, 32, 36, 22, 36, 40, 24, 42, 44, 26, -1, 0, 1, 3, 26, -6, 4, 12, 12]
LIBERE.riceve = [18, 22, 12, 16, 22, 12, 18, 24, 14, 24, 28, 16, 3, 0, -2, -5, 8, 10, 2, 8, 6]
LIBERE.intasca = [12, 18, 10, 12, 18, 10, 14, 20, 12, 18, 24, 14, 0, 0, 0, 0, 20, -4, 2, 10, 8]

const lin = (c) => { const q = new THREE.Color(c); return [q.r, q.g, q.b] }, mescola = (a, b, k) => a.map((v, i) => v + (b[i] - v) * Math.min(1, Math.max(0, k)))
let PIENO = null; const pieno = () => (PIENO ??= ricco())

/** La canna. Una maglia sola: la brace e la cenere sono nel materiale, così si accorcia davvero. */
export class Canna {
  constructor() {
    const G = (this.gruppo = new THREE.Group()); G.name = 'canna'; const { lunga: H, filtro: F, bocca: r0, punta: r1 } = CANNA
    this.u = { uBrace: { value: H }, uCenere: { value: 0 }, uFuoco: { value: 0 }, uAccesa: { value: 0 }, uOra: { value: 0 } }
    // la carta arrotolata: un cono appena storto, con la giunta che sale a spirale e le grinze fatte a mano
    const g = velo((u, v) => { const a = -u * Math.PI * 2, y = v * H, k = y / H, giunta = Math.exp(-(((((u - k * 0.35) % 1 + 1) % 1 - 0.5) / 0.035) ** 2)), R = (r0 + (r1 - r0) * k ** 0.8) * (1 + 0.05 * (nuvole(Math.cos(a) * 3 + 5, y * 240, Math.sin(a) * 3, 3) - 0.5) * (y > F ? 1.5 : 0.3)) + 0.00022 * giunta * (y > F ? 1 : 0), torto = 0.0011 * Math.sin(k * 5.2); return [Math.cos(a) * R + torto, y, Math.sin(a) * R + torto * 0.5] }, 40, 120)
    const m = (this.mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.86, side: THREE.DoubleSide })); m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, this.u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLoc;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLoc=position;')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vLoc; uniform float uBrace,uCenere,uFuoco,uAccesa,uOra;
float cs(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5);} float rm(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(cs(i),cs(i+vec3(1,0,0)),f.x),mix(cs(i+vec3(0,1,0)),cs(i+vec3(1,1,0)),f.x),f.y),mix(mix(cs(i+vec3(0,0,1)),cs(i+vec3(1,0,1)),f.x),mix(cs(i+vec3(0,1,1)),cs(i+vec3(1,1,1)),f.x),f.y),f.z);}
float lembo(){return uBrace+(rm(vLoc*620.)-.5)*.0022;}`)
        .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nfloat orlo=lembo(); if(vLoc.y>orlo+uCenere*(.75+.5*rm(vLoc*410.+9.))+.0006) discard;')
        .replace('#include <color_fragment>', `#include <color_fragment>
{ float y=vLoc.y; vec3 carta=vec3(.83,.80,.73)*(.93+.12*rm(vLoc*900.)); vec3 filtro=mix(vec3(.72,.55,.34),vec3(.80,.65,.44),rm(vLoc*vec3(700.,90.,700.))); vec3 c=mix(filtro,carta,smoothstep(${(F - 0.0005).toFixed(4)},${(F + 0.0004).toFixed(4)},y));
 float bruno=smoothstep(.0065,.0004,orlo-y)*uAccesa; c=mix(c,vec3(.10,.065,.04),bruno*.92); if(y>orlo) c=mix(vec3(.16),vec3(.52,.51,.50),rm(vLoc*1500.)); diffuseColor.rgb=c; }`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{ float y=vLoc.y, o=lembo(), v=rm(vLoc*760.+vec3(0.,uOra*1.7,0.)); float anello=smoothstep(.0034,.0,abs(y-o))*uAccesa, dentro=smoothstep(-.001,.004,y-o)*smoothstep(.9,.2,v)*uAccesa; totalEmissiveRadiance+=vec3(1.,.20,.028)*(anello*(.5+7.*uFuoco)*(.55+.9*v)+dentro*(.10+2.2*uFuoco)); }`)
    }
    m.customProgramCacheKey = () => 'canna'; this.maglia = new THREE.Mesh(g, m); this.maglia.castShadow = true
    // la punta attorcigliata, finché non si accende; e la faccia della brace, che chiude il tubo
    this.ricciolo = new THREE.Mesh(materia(velo((u, v) => { const a = -u * Math.PI * 2 + v * 5, R = r1 * (1 - v) ** 0.6 * (1 - 0.55 * v) * (1 + 0.16 * Math.cos(a * 4)) + 0.0002; return [Math.cos(a) * R, H - 0.0004 + v * 0.0095, Math.sin(a) * R] }, 28, 24), '#e2dccd', { ruvido: 0.9 }), pieno())
    this.faccia = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x2a2624, roughness: 1, emissive: 0xff3a08, emissiveIntensity: 0 })); G.add(this.maglia, this.ricciolo, this.faccia)
    // l'alone: piccolo, serve a vedere il tiro anche dalla camera di gioco
    this.alone = new THREE.Sprite(new THREE.SpriteMaterial({ map: alone(), color: 0xff6a22, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); this.alone.scale.setScalar(0.05); G.add(this.alone)
    this.nuova()
  }
  nuova() { this.c = 0; this.m = 0; this.f = 0; this.accesa = 0; this.scrivi() }
  /** Quanto ne resta, da 0 (intera) a 1 (mozzicone). */
  consuma(c) { this.c = Math.min(1, c); this.scrivi() }
  accendi() { this.accesa = 1; this.scrivi() }
  spegni() { this.accesa = 0; this.f = 0; this.m = 0; this.scrivi() }
  tira(k, dt = 0.016) { this.f += (k - this.f) * (1 - Math.exp(-dt * (k > this.f ? 7 : 3.2))); this.scrivi() }
  cenere(m) { this.m = m; this.scrivi() }
  get cima() { return CANNA.lunga - (CANNA.lunga - CANNA.resto) * this.c }
  scrivi() { const u = this.u, y = this.cima; u.uBrace.value = y; u.uCenere.value = this.accesa ? this.m * 0.007 : this.c ? 0.0006 : 0.01; u.uFuoco.value = this.f; u.uAccesa.value = this.accesa || this.c > 0 ? (this.accesa ? 1 : 0.001) : 0; this.ricciolo.visible = !this.accesa && !this.c; const r = (CANNA.bocca + (CANNA.punta - CANNA.bocca) * (y / CANNA.lunga) ** 0.8) * 0.94; this.faccia.visible = !this.ricciolo.visible; this.faccia.position.y = y - 0.0006; this.faccia.scale.set(r, r * 0.75, r); this.faccia.material.emissiveIntensity = this.accesa * (0.5 + 5 * this.f); this.alone.position.y = y; this.alone.material.opacity = this.accesa * (0.10 + 0.55 * this.f); this.alone.scale.setScalar(0.03 + 0.035 * this.f) }
  passo(t) { this.u.uOra.value = t }
  /** La punta accesa, nello spazio di chi porta il gruppo. */
  brace(v) { return v.set(0, this.cima, 0).applyQuaternion(this.gruppo.quaternion).add(this.gruppo.position) }
}
let ALONE = null
export function alone() { if (ALONE) return ALONE; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.42)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); ALONE = new THREE.CanvasTexture(c); return ALONE }

/** L'accendino: corpo di plastica colorata, testa di lamiera, rotella, e la fiamma che si piega col vento. */
export class Accendino {
  constructor(tinta = '#1f8f7a') {
    const G = (this.gruppo = new THREE.Group()); G.name = 'accendino'
    const corpo = materia(poni(pezzo(0.0124, 0.056, 0.0248, 0.0046), [0, 0.028, 0]), tinta, { ruvido: 0.22 }), testa = materia(poni(pezzo(0.0112, 0.0125, 0.0165, 0.0018), [0, 0.062, 0.0035]), '#c9ced4', { ruvido: 0.24, metallo: 1 }), leva = materia(poni(pezzo(0.0085, 0.003, 0.009, 0.0013), [0, 0.0605, -0.0088], [0.28, 0, 0]), '#1c1e22', { ruvido: 0.5 })
    this.ruota = new THREE.Mesh(materia(new THREE.CylinderGeometry(0.0041, 0.0041, 0.0062, 26).rotateZ(Math.PI / 2), '#8d949c', { ruvido: 0.42, metallo: 1 }), pieno()); this.ruota.position.set(0, 0.0668, -0.0052)
    const m = new THREE.Mesh(fondiMaterie([corpo, testa, leva]), pieno()); m.castShadow = this.ruota.castShadow = true; G.add(m, this.ruota)
    this.u = { k: { value: 0 }, t: { value: 0 }, piega: { value: new THREE.Vector2() } }
    this.fuoco = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 1, 14).translate(0, 0.5, 0), new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false,
      vertexShader: 'varying vec2 v; uniform float k,t; uniform vec2 piega; void main(){ v=uv; float h=uv.y; vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.); vec3 su=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz); vec3 lato=normalize(cross(su,normalize(-c.xyz))); vec2 o=piega*h*h+vec2(sin(t*23.+h*6.),cos(t*19.+h*5.))*.0011*h; c.xyz+=su*h*.026*k*(1.+.10*sin(t*31.))+lato*((uv.x-.5)*.0125)+(viewMatrix*vec4(o.x,0.,o.y,0.)).xyz; gl_Position=projectionMatrix*c; }',
      fragmentShader: 'varying vec2 v; uniform float k; void main(){ float h=v.y, x=(v.x-.5)*2., w=.80*pow(max(0.,sin(3.1416*pow(h,.62))),.72); float f=smoothstep(w,w*.35,abs(x))*step(.001,w); vec3 c=mix(vec3(.10,.22,1.),vec3(1.,.62,.16),smoothstep(.06,.30,h)); c=mix(c,vec3(1.,.90,.62),smoothstep(.55,.0,abs(x)/max(w,.01))*smoothstep(.2,.42,h)*smoothstep(1.,.62,h)); gl_FragColor=vec4(c*f*k*(.35+1.35*smoothstep(.02,.3,h)),1.); }' })); this.fuoco.position.set(0, 0.0675, 0.0045); this.fuoco.frustumCulled = false; this.fuoco.visible = false
    this.alone = new THREE.Sprite(new THREE.SpriteMaterial({ map: alone(), color: 0xffa040, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); this.alone.position.set(0, 0.081, 0.0045); this.alone.scale.setScalar(0.16); G.add(this.fuoco, this.alone)
  }
  /** k: 0 spento, 1 fiamma piena. piega: quanto il vento la sposta, in metri alla punta. */
  fiamma(k, t, px = 0, pz = 0) { this.u.k.value = k; this.u.t.value = t; this.u.piega.value.set(px, pz); this.fuoco.visible = this.alone.visible = k > 0.01; this.alone.material.opacity = 0.42 * k * (0.93 + 0.07 * Math.sin(t * 27)) }
  gira(a) { this.ruota.rotation.x = a }
}

/** La bustina trasparente con la canna dentro. */
export function bustina() {
  const G = new THREE.Group(), g = velo((u, v) => { const a = -u * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), alto = 0.09, y = (v - 0.5) * alto, gonfia = 0.0046 * Math.sin(Math.PI * Math.min(1, v * 1.12)) ** 0.7, r = 0.0011 * Math.sin(u * 40 + v * 23) * Math.sin(v * 31); return [Math.sign(s) * Math.abs(s) ** 0.8 * (gonfia + 0.0004) + r * 0.6, y, c * 0.0215 * (1 - 0.03 * Math.sin(v * 9))] }, 60, 40)
  const m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: 0xe9f1f4, roughness: 0.16, transparent: true, opacity: 0.34, side: THREE.DoubleSide, clearcoat: 1, clearcoatRoughness: 0.1, depthWrite: false })); m.renderOrder = 3
  const orlo = new THREE.Mesh(materia(poni(pezzo(0.0022, 0.0032, 0.042, 0.0008), [0, 0.039, 0]), '#2f7fc4', { ruvido: 0.35 }), pieno()), c = new Canna(); c.gruppo.position.set(0.0004, -0.043, 0); c.gruppo.scale.set(0.72, 0.9, 0.72); c.gruppo.rotation.x = 0.12; G.add(c.gruppo, m, orlo); orlo.castShadow = true; return G
}
/** Tre monete del gioco, impilate un po' storte. */
export function monetine() {
  const una = () => tornio([[0.0004, 0], [0.0122, 0], [0.0131, 0.0005], [0.0131, 0.0021], [0.0122, 0.0026], [0.0102, 0.0018], [0.0058, 0.0018], [0.005, 0.0023], [0.0004, 0.0023]], { lati: 40, giri: 22 })
  const m = new THREE.Mesh(fondiMaterie([0, 1, 2].map((i) => materia(poni(una(), [(i - 1.4) * 0.0028, 0.0014 * (caso(i) - 0.5), 0.0016 * (caso(i + 4) - 0.5)], [0, 0, -Math.PI / 2]), '#e2a93a', { ruvido: 0.28, metallo: 1 }))), pieno()); m.castShadow = true; return m
}
/** La scatoletta di latta dove si spegne: niente per terra. */
export function scatoletta() {
  const G = new THREE.Group(), tonda = (y0, y1, c) => materia(poni(tornio([[0.0004, y0], [0.0245, y0], [0.026, y0 + 0.0012], [0.026, y1 - 0.0012], [0.0245, y1], [0.0004, y1]], { lati: 48 }), [0, 0, 0], [0, 0, Math.PI / 2]), c, { ruvido: 0.32, metallo: 0.8 })
  const fondo = new THREE.Mesh(tonda(0.0008, 0.0075, '#b9bfc6'), pieno()), nero = new THREE.Mesh(new THREE.CircleGeometry(0.0225, 32).rotateY(-Math.PI / 2).translate(-0.0078, 0, 0), new THREE.MeshStandardMaterial({ color: 0x1a1817, roughness: 1 }))
  const perno = new THREE.Group(); perno.position.set(-0.0078, 0.026, 0); const co = new THREE.Mesh(tonda(0, 0.004, '#a33a2a').translate(0, -0.026, 0), pieno()); perno.add(co); G.add(fondo, nero, perno); for (const m of [fondo, co]) m.castShadow = true; G.userData.apri = (k) => { perno.rotation.z = -1.9 * k }; return G
}
/** I guanti tolti, uno nell'altro, stretti in mano finché non vanno in tasca. fai: chi sa costruire una mano (Mano di mani.js). */
export function paioGuanti(Mano, mat) {
  const G = new THREE.Group(), P = Float32Array.from([14, 20, 12, 18, 24, 14, 22, 26, 15, 20, 24, 14, 3, 0, -1, -4, 10, 4, 4, 10, 8])
  for (const [i, lato] of [-1, 1].entries()) { const m = new Mano(lato, 'guanto', mat, 1), o = new THREE.Group(); m.metti(P); m.polso.position.set(0.026 * lato, 0, 0.095); for (const q of [m.maglia, m.manica]) if (q) q.userData.fatto = true; o.add(m.gruppo, m.polso); o.rotation.set(Math.PI / 2, 0, i ? 0.16 : -0.1); o.position.set(i ? 0.012 : -0.012, 0.06, i ? 0.014 : -0.012); o.scale.set(0.62, 1, 1); G.add(o) } return G
}
/** Il telefono di chi aspetta: schermo acceso, nessun marchio. */
export function telefono() {
  const G = new THREE.Group(), c = new THREE.Mesh(materia(pezzo(0.0086, 0.148, 0.071, 0.0042), '#17191d', { ruvido: 0.3 }), pieno()); const t = document.createElement('canvas'); t.width = 128; t.height = 256; const x = t.getContext('2d'); x.fillStyle = '#0f1a2a'; x.fillRect(0, 0, 128, 256); for (let i = 0; i < 9; i++) { x.fillStyle = i % 3 ? '#dfe8f2' : '#6fc3a4'; const w = 40 + 60 * caso(i); x.fillRect(i % 2 ? 118 - w : 10, 24 + i * 25, w, 16) }
  const s = new THREE.Mesh(new THREE.PlaneGeometry(0.064, 0.138).rotateY(-Math.PI / 2).translate(-0.0045, 0, 0), new THREE.MeshStandardMaterial({ color: 0x0a0c10, roughness: 0.12, emissive: 0xffffff, emissiveMap: new THREE.CanvasTexture(t), emissiveIntensity: 0.75 })); G.add(c, s); c.castShadow = true; return G
}
export { filo }
