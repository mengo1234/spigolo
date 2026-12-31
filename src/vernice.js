// La vernice del lanciavernice: densa, a palle legate da fili che si allungano e si spezzano. Il volo lo segue il processore (poche decine di pezzi, tutti
// in un disegno solo con un volume vero), poi ogni palla batte: sulla neve affonda e fa una crosta alta un dito, sui muri si schiaccia e cola
// (le facce e il ritaglio sono quelli di sangue-muri.js), sulle giacche ci pensa vernice-addosso.js, in discesa le palle fanno la scia (vernice-scia.js).
//   .spruzza(da, dt, forza, colore)   grilletto premuto · .palla(da, colore)   una sola · .scoppio(p, colore)   la granata · .passo(dt)
// Bambini, scuola sci e maestri: `protetti(x, z, r)` dà chi non si tocca. Il getto non parte verso di loro e quello che gli arriva vicino sparisce prima.
import * as THREE from 'three'
import { perLivello } from './qualita.js'
import { NOMI, PELLE_GLSL, TINTE } from './vernice-pelle.js'
import { SangueMuri, TESTA_F, TESTA_V } from './sangue-muri.js'
import { Fascia, FASCIA_GLSL } from './vernice-fascia.js'

/** volo: pezzi in aria; neve: macchie tenute sulla neve; gocce: quante ne schizzano da una palla che batte. */
export const MISURE = { volo: 200, neve: 120, gocce: 12 }
perLivello(MISURE, { leggera: { volo: 90, neve: 50, gocce: 5 }, media: { volo: 140, neve: 80, gocce: 8 }, ultra: { volo: 200, neve: 120, gocce: 12 } })
export const VIETATO = 1.15 // metri attorno a chi è protetto dove la vernice non esiste
const POSTI = 200, NEVE = 120, G = 9.81, fra = (a, b) => a + (b - a) * Math.random(), limita = (v, a, b) => Math.min(b, Math.max(a, v)), a = (l) => l[Math.random() * l.length | 0]
const PIENE = [0, 1, 2], TIRATE = [3, 4, 5], TONDE = [6, 7, 8], GOCCE = [9, 10], POLVERE = [12, 13], FILA = 15

/** Le forme: 16 macchie alte (non disegni piatti), in mezza precisione perché il lucido non faccia gradini. 0-2 con le dita, 3-5 tirate, 6-8 tonde, 9-11 gocce, 12-14 schizzi fini, 15 una fila. */
let foglio = null
export function forme() {
  if (foglio) return foglio
  const L = 128, T = L * 4, d = new Uint16Array(T * T), h = (n) => { const q = Math.sin(n * 127.1 + 7.7) * 43758.5453; return q - Math.floor(q) }
  for (let k = 0; k < 16; k++) {
    const F = new Float32Array(L * L); let n = k * 211 + 3; const c = () => h(n++), goccia = (x, y, r, alta = 1, x1 = x, y1 = y, r1 = r) => { // un segmento che si assottiglia, tondo in sezione
      const R = Math.max(r, r1) + 0.02, i0 = Math.max(0, Math.floor((Math.min(x, x1) - R + 1) * L / 2)), i1 = Math.min(L - 1, Math.ceil((Math.max(x, x1) + R + 1) * L / 2)), j0 = Math.max(0, Math.floor((Math.min(y, y1) - R + 1) * L / 2)), j1 = Math.min(L - 1, Math.ceil((Math.max(y, y1) + R + 1) * L / 2)), dx = x1 - x, dy = y1 - y, q = dx * dx + dy * dy || 1e-9
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const u = (i + 0.5) / L * 2 - 1, v = (j + 0.5) / L * 2 - 1, t = limita(((u - x) * dx + (v - y) * dy) / q, 0, 1), rr = r + (r1 - r) * t, l = ((u - x - dx * t) ** 2 + (v - y - dy * t) ** 2) / (rr * rr); if (l < 1) { const o = j * L + i, w = (1 - l) * (1 - l) * (1 + 0.6 * l) * alta; F[o] = 1 - (1 - F[o]) * (1 - w * 0.97) } }
    }
    const nube = (r, quante, dx = 0, dy = 0, largo = 1) => { for (let i = 0; i < quante; i++) { const a = c() * 6.283, l = r * Math.sqrt(c()); goccia(dx + Math.cos(a) * l, (dy + Math.sin(a) * l) * largo, r * (0.42 + 0.35 * c()), 0.75) } }
    if (k < 3) { goccia(0, 0, 0.44); nube(0.30, 9); for (let i = 0, m = 13 + k * 3, a0 = c() * 6; i < m; i++) { const a = a0 + (i + 0.6 * c()) / m * 6.283, l = 0.42 + 0.46 * c() ** 1.4, w = 0.035 + 0.05 * c(), x = Math.cos(a), y = Math.sin(a); goccia(x * 0.25, y * 0.25, w * 2.1, 0.8, x * l, y * l, w * 0.55); goccia(x * l, y * l, w * (0.9 + 0.7 * c()), 0.95); if (c() > 0.45) goccia(x * (l + 0.12 * c() + 0.05), y * (l + 0.05), 0.012 + 0.03 * c(), 0.9) } }
    else if (k < 6) { goccia(0, -0.42, 0.30); goccia(0, -0.42, 0.28, 0.9, 0.03 * (k - 4), 0.05, 0.15); for (let i = 0; i < 15; i++) { const a = (c() - 0.5) * 1.15, l = 0.5 + 0.85 * c() ** 1.2, w = 0.028 + 0.05 * c(), x = Math.sin(a), y = Math.cos(a); goccia(x * 0.16, -0.38 + y * 0.12, w * 2, 0.8, x * l, -0.42 + y * l, w * 0.5); goccia(x * l, -0.42 + y * l, w, 0.95, x * l * 1.05, -0.42 + y * l * 1.06, w * 0.7) } for (let i = 0; i < 9; i++) goccia((c() - 0.5) * 1.1, 0.2 + 0.68 * c(), 0.015 + 0.03 * c(), 0.9) }
    else if (k < 9) { goccia(0, 0, 0.60); nube(0.42, 14); for (let i = 0; i < 9; i++) { const a = c() * 6.283, l = 0.6 + 0.2 * c(); goccia(Math.cos(a) * l, Math.sin(a) * l, 0.05 + 0.10 * c(), 0.9) } }
    else if (k < 12) { goccia(0, 0, 0.62); goccia(0.12 * (c() - 0.5), 0.1, 0.5, 0.8); for (let i = 0; i < 4; i++) { const a = c() * 6.283; goccia(Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0.06 + 0.12 * c(), 0.9) } }
    else if (k < 15) for (let i = 0; i < 80; i++) { const a = c() * 6.283, l = 0.93 * c() ** 0.7; goccia(Math.cos(a) * l, Math.sin(a) * l, 0.012 + 0.045 * c() ** 2.5, 0.9) }
    else { let y = -0.86; while (y < 0.8) { const l = 0.05 + 0.28 * c() ** 2, w = 0.05 + 0.11 * c(); goccia((c() - 0.5) * 0.12, y, w, 0.95, (c() - 0.5) * 0.12, Math.min(0.86, y + l), w * 0.7); y += l + w * 1.5 + 0.03 } }
    const G = F.slice(), H = new Float32Array(L * L), raggio = k < 9 ? 11 : 6; for (let g = 0; g < 2; g++) for (const [A, B, a, b] of [[G, H, 1, L], [H, G, L, 1]]) for (let j = 0; j < L; j++) { let s = 0; const o = j * b; for (let i = -raggio; i < L; i++) { const p = i + raggio, m = i - raggio - 1; if (p < L) s += A[o + p * a]; if (m >= 0) s -= A[o + m * a]; if (i >= 0) B[o + i * a] = s / (2 * raggio + 1) } }
    for (let i = 0; i < L * L; i++) F[i] *= 0.52 + 0.48 * Math.min(1, G[i] * 1.06)
    const ox = (k % 4) * L, oy = (3 - Math.floor(k / 4)) * L; for (let j = 0; j < L; j++) for (let i = 0; i < L; i++) { const e = Math.min(i, j, L - 1 - i, L - 1 - j); d[(oy + L - 1 - j) * T + ox + i] = THREE.DataUtils.toHalfFloat(F[j * L + i] * Math.min(1, e / 3)) } // la v di ogni riquadro va in giù
  }
  const t = foglio = new THREE.DataTexture(d, T, T, THREE.RedFormat, THREE.HalfFloatType); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t
}

export const RUMORE = /* glsl */`float vh(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
  float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(vh(i),vh(i+vec2(1,0)),f.x),mix(vh(i+vec2(0,1)),vh(i+vec2(1,1)),f.x),f.y); }\n`
// ───────── In volo: un cordone curvo e pieno. Ogni pezzo va da una palla alla seguente con una curva morbida, più sottile in mezzo quanto più è tirato
function materiaVolo() {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.10, metalness: 0, transparent: true })
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 iA,iB,iU,iV,iC; varying vec3 vTinta; varying float vRag; // iA, iB: capi e raggi · iU, iV: le due tangenti, w: quanto è sottile in mezzo, seme · iC: colore, tempo
      vec3 asse(float t){ float u=t*t,v=u*t; return (2.*v-3.*u+1.)*iA.xyz+(v-2.*u+t)*iU.xyz+(3.*u-2.*v)*iB.xyz+(v-u)*iV.xyz; }
      vec3 verso(float t){ float u=t*t; vec3 d=(6.*u-6.*t)*iA.xyz+(3.*u-4.*t+1.)*iU.xyz+(6.*t-6.*u)*iB.xyz+(3.*u-2.*t)*iV.xyz; float l=length(d); return l>1e-5?d/l:vec3(0.,1.,0.); }
      float raggio(float t){ float k=sin(t*3.14159); return mix(iA.w,iB.w,smoothstep(0.,1.,t))*mix(1.,iU.w,k*k)*(1.+(.20*sin(t*7.+iV.w*50.)+.09*sin(t*15.+iV.w*91.))*k*smoothstep(3.,9.,distance(iA.xyz,iB.xyz)/max(iA.w,.0005))); } // mai liscio: nodi e strozzature
      // z del vertice: sotto 0 la calotta di partenza, da 0 a 1 il cordone, oltre 1 la calotta d'arrivo
      vec3 punto(float z,vec2 g,vec3 giu,out vec3 T,out vec3 G){ float t=clamp(z,0.,1.), f=z<0.?-z:z>1.?z-1.:0.; T=verso(t); vec3 x=normalize(giu-T*dot(giu,T)), y=cross(T,x); G=x*g.x+y*g.y; float r=raggio(t), a=f*1.5708;
        r*=1.+(sin(dot(G,vec3(5.1,3.7,4.3))+iV.w*40.+iC.w*19.)*.08+sin(dot(G,vec3(-4.,7.,2.))+iV.w*17.-iC.w*13.)*.06)*(distance(iA.xyz,iB.xyz)<iA.w*2.?1.:smoothstep(0.,.3,t)*smoothstep(1.,.7,t)); /* dove due tratti si toccano sono uguali */ return asse(t)+T*(z<0.?-1.:1.)*sin(a)*r+G*cos(a)*r; }`)
      .replace('#include <beginnormal_vertex>', `vec3 T_,G_,H_,I_; vec3 d_=iB.xyz-iA.xyz; vec3 giu_=abs(d_.y)>.93*length(d_)?vec3(1.,0.,0.):vec3(0.,1.,0.); vec3 p_=punto(position.z,position.xy,giu_,T_,G_);
        vec3 lungo_=punto(min(position.z+.02,2.),position.xy,giu_,H_,I_)-punto(max(position.z-.02,-1.),position.xy,giu_,H_,I_); vec3 giro_=cross(T_,G_); vec3 objectNormal=cross(giro_,lungo_); float nl_=length(objectNormal); objectNormal=position.z<-.97?-T_:position.z>1.97?T_:nl_>1e-7?objectNormal/nl_:G_; if(dot(objectNormal,p_-asse(clamp(position.z,0.,1.)))<0.) objectNormal=-objectNormal;`)
      .replace('#include <begin_vertex>', 'vec3 transformed=p_; vTinta=iC.rgb; vRag=raggio(clamp(position.z,0.,1.));')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTinta; varying float vRag;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb=vTinta;')
      // dove è sottile la luce ci passa: i fili di più, le palle solo sull'orlo
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vTinta*.05; { float o_=abs(dot(normalize(normal),normalize(vViewPosition))), g_=smoothstep(.002,.013,vRag); diffuseColor.a=mix(mix(.35,.90,g_),mix(.74,1.,g_),smoothstep(.02,.40,o_)); }') // densa ma non opaca: la luce ci entra un poco
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectSpecular*=2.4; reflectedLight.directSpecular*=1.5;')
  }
  m.customProgramCacheKey = () => 'vernice-volo'; return m
}
function geometriaVolo() {
  const P = [], I = [], A = 12, U = [-1, -0.8, -0.58, -0.36, -0.16, 0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.16, 1.36, 1.58, 1.8, 2]
  U.forEach((u, j) => { for (let i = 0; i < A; i++) { const a = i / A * 6.28318; P.push(Math.cos(a), Math.sin(a), u); if (j) { const q = (j - 1) * A, k = (i + 1) % A; I.push(q + i, q + k, q + A + i, q + A + i, q + k, q + A + k) } } })
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', g.attributes.position) /* le vere le fa il programma, ma senza questa three disegna a sfaccettature */; g.setIndex(I); return g
}

// ───────── Sulla neve: una toppa di maglia che si alza dove c'è vernice, col bordo mangiato dai grani
function materiaNeve(U) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.2, metalness: 0, transparent: true, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -8 })
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U)
    const campo = 'uniform sampler2D uF; uniform float uT; varying vec2 vQ; varying vec4 vCome; varying vec3 vTinta, vW; flat varying vec4 vLati; float riquadro(vec2 q,float k){ float y=floor(k*.25+.01); vec2 o=vec2(k-4.*y,3.-y); return textureLod(uF,(clamp(vec2(q.x,-q.y)*.5+.5,.008,.992)+o)*.25,0.).r; }\n'
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 dove,piano,come,tinta;\n' + campo)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=normalize(vec3(-piano.x,1.,-piano.y));')
      .replace('#include <begin_vertex>', `float c_=cos(dove.w), s_=sin(dove.w); vec2 q_=position.xz*2., w_=vec2(q_.x*piano.z,q_.y*piano.w); w_=vec2(w_.x*c_-w_.y*s_,w_.x*s_+w_.y*c_); vQ=q_; vCome=come; vTinta=tinta.rgb; vLati=vec4(c_,s_,piano.zw);
        float nasce=1.-exp(-max(0.,uT-come.y)/.06), alta_=smoothstep(.10,.75,riquadro(q_,come.x))*come.z*nasce; vec3 transformed=vec3(dove.x+w_.x,dove.y+w_.x*piano.x+w_.y*piano.y+alta_-.003,dove.z+w_.y); vW=transformed;`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + campo + RUMORE + PELLE_GLSL + 'float vAlta, vEta;')
      .replace('#include <map_fragment>', `vEta=max(0.,uT-vCome.y); float nasce=1.-exp(-vEta/.06), lon=length(vViewPosition), vic=1.-smoothstep(5.,18.,lon), f_=riquadro(vQ,vCome.x), grani=(vn(vW.xz*95.)-.5)*.6+(vn(vW.xz*230.+9.)-.5)*.4;
        float so=mix(.9,.20,nasce)+grani*.15*vic, pix=max(.02,fwidth(f_)*.8), corpo=smoothstep(so-pix,so+pix,f_); vAlta=smoothstep(so,so+.6,f_);
        float buca=(1.-corpo)*smoothstep(so-.17,so-.02,f_)*nasce, beve=(1.-corpo)*smoothstep(so-.19,so,f_+grani*.12)*(1.-exp(-vEta/9.)); // la neve attorno: scavata, e tinta di quello che beve
        diffuseColor.rgb=mix(mix(vec3(.30,.40,.58),mix(vec3(.8),vTinta,.55),beve),vernColore(vTinta,vAlta,vEta),corpo); diffuseColor.a=max(corpo,max(buca*.42,beve*.55))*(1.-smoothstep(110.,190.,lon))*vCome.w; if(diffuseColor.a<.01) discard;
        // granelli di neve rimasti presi nella crosta, più fitti sull'orlo e quando gela
        float preso=smoothstep(.70,.80,vn(vW.xz*150.+3.))*corpo*vic*(1.-smoothstep(.1,.55,vAlta))*(.35+.65*(1.-exp(-vEta/40.))); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.89,.94),preso*.85);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.95,vernRuvida(vEta,vAlta),corpo*(1.-preso));')
      .replace('#include <normal_fragment_maps>', `{ vec2 e=vec2(.016,0.); float k=vCome.x; vec2 g=vec2(riquadro(vQ+e.xy,k)-riquadro(vQ-e.xy,k),riquadro(vQ+e.yx,k)-riquadro(vQ-e.yx,k))/(2.*e.x)*vCome.z*1.9/vLati.zw; g*=corpo; g=vec2(g.x*vLati.x-g.y*vLati.y,g.x*vLati.y+g.y*vLati.x);
        vec2 p=vW.xz*17.; g+=vec2(vn(p+vec2(.2,0.))-vn(p-vec2(.2,0.)),vn(p+vec2(0.,.2))-vn(p-vec2(0.,.2)))*.16*vic*corpo; // la pelle non è mai uno specchio piatto
        normal=normalize(normal-mat3(viewMatrix)*vec3(g.x,0.,g.y)); }`).replace('#include <aomap_fragment>', '#include <aomap_fragment>\nvernLuce(reflectedLight,corpo*(1.-preso),vEta);')
  }
  m.customProgramCacheKey = () => 'vernice-neve'; return m
}

// ───────── Sui muri: le facce di sangue-muri.js, più densa, con colature grosse e lente
const cambia = (s, da, poi) => { if (!s.includes(da)) throw Error('vernice: sangue-muri.js è cambiato, manca «' + da + '»'); return s.replace(da, poi) }
const TESTA_MURI = [['float passo=.026', 'float passo=.052'], ['w=mix(.0056,.0030', 'w=mix(.0165,.0095'], ['*41.+n*9.', '*19.+n*9.'], ['(1.2+5.*h1(n+.17))', '(3.5+9.*h1(n+.17))'], ['h1(n+.77)>.86', 'h1(n+.77)>.72']].reduce((s, [p, q]) => cambia(s, p, q), TESTA_F)
export function materiaMuri(U) {
  const m = new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: 0.2, metalness: 0, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -4 })
  m.onBeforeCompile = (s) => {
    s.uniforms.uF = U.uF; s.uniforms.uT = U.uT; s.uniforms.uV = U.uV ??= { value: null }; s.uniforms.uTinte = { value: NOMI.map((n) => new THREE.Vector3(...TINTE[n])) }
    s.vertexShader = TESTA_V + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vPiano=piano; vCome=come; { vec4 o_=mvPosition; o_.xyz*=1.-min(.2,.012/length(o_.xyz)); gl_Position=projectionMatrix*o_; }')
    s.fragmentShader = `uniform vec3 uTinte[${NOMI.length}];\n` + TESTA_MURI + FASCIA_GLSL + s.fragmentShader.replace('#include <common>', '#include <common>\n' + PELLE_GLSL)
      .replace('#include <map_fragment>', `float eta_=max(0.,uT-vCome.z), c_=vCome.x>511.?fascia(vPiano.xy,eta_):bagnato(vPiano.xy,eta_); if(c_<(vCome.x>511.?-.5:.01)) discard; diffuseColor=vec4(vernColore(uTinte[int(mod(vCome.x,512.)/32.+.001)],spesso,eta_),smoothstep(.05,.7,c_)*.985); if(mod(vCome.x,32.)>15.5) diffuseColor.a*=smoothstep(1.8,2.6,length(vViewPosition));`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vernRuvida(eta_,spesso);')
      .replace('#include <normal_fragment_maps>', `{ vec3 a_=dFdx(-vViewPosition), b_=dFdy(-vViewPosition), r1_=cross(b_,normal), r2_=cross(normal,a_); float D_=dot(a_,r1_); vec3 g_=sign(D_)*(dFdx(rilievo)*r1_+dFdy(rilievo)*r2_)*.013*smoothstep(.0085,.0012,fwidth(vPiano.x)+fwidth(vPiano.y)); normal=normalize(abs(D_)*normal-clamp(g_,-1.6*abs(D_),1.6*abs(D_))); if(c_<.01) discard; }`).replace('#include <aomap_fragment>', '#include <aomap_fragment>\nvernLuce(reflectedLight,1.,eta_);')
  }
  m.customProgramCacheKey = () => 'vernice-muri'; return m
}

export class Vernice {
  /** quota(x, z): la neve com'è disegnata · mondo.brecce: i muri (breccia.js) · protetti(x, z, r): [{ x, y, z }] chi non si sporca mai · addosso(da, a, q): se il tratto batte su una persona la sporca e torna vero · vento(): [x, z] m/s. */
  constructor(scena, { quota, mondo = null, tronco = null, protetti = () => [], addosso = null, vento = () => [0, 0], scia = null }) {
    Object.assign(this, { scena, quota, protetti, addosso, vento, scia, t: 0, volo: [], k: 0, zone: [], getto: 0, ultima: null, resto: 0 }); this.U = { uF: { value: null }, uT: { value: 0 } }
    const g = this.g = geometriaVolo(), attr = (geo, nome, n, l) => { const q = new THREE.InstancedBufferAttribute(new Float32Array(n * l), l); q.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(nome, q); return q }
    this.A = attr(g, 'iA', POSTI, 4); this.B = attr(g, 'iB', POSTI, 4); this.C = attr(g, 'iC', POSTI, 4); this.D = attr(g, 'iU', POSTI, 4); this.E = attr(g, 'iV', POSTI, 4); g.instanceCount = 0
    this.m = new THREE.Mesh(g, materiaVolo()); this.m.frustumCulled = false; this.m.visible = false; scena.add(this.m)
    const n = 22, P = [], I = [], z = this.z = new THREE.InstancedBufferGeometry(); for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) P.push(i / n - 0.5, 0, j / n - 0.5); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const q = j * (n + 1) + i; I.push(q, q + n + 1, q + 1, q + 1, q + n + 1, q + n + 2) }
    z.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); z.setAttribute('normal', z.attributes.position); z.setIndex(I); this.N = ['dove', 'piano', 'come', 'tinta'].map((q) => attr(z, q, NEVE, 4)); z.instanceCount = 0; this.kg = this.km = 0; this.grosse = []
    this.s = new THREE.Mesh(z, materiaNeve(this.U)); this.s.frustumCulled = false; this.s.receiveShadow = true; this.s.renderOrder = 3.4; this.s.visible = false; scena.add(this.s)
    this.muri = new SangueMuri(scena, this.U.uF, materiaMuri); this.muri.m.renderOrder = 5.1; this.muri.mondo = mondo; this.muri.tronco = tronco; this.fascia = new Fascia(this.muri, this.muri.U)
  }
  scalda() { this.U.uF.value ??= forme(); this.muri.scalda(); this.scia?.scalda?.(); this.mezzi?.scalda(); this.prova = 8; this.m.visible = this.s.visible = true }
  /** Un nome, un posto in NOMI, o un colore esadecimale (0xff3322): allora la tinta che gli somiglia di più. */
  colore(c) {
    if (typeof c !== 'number') return Math.max(0, NOMI.indexOf(c)); if (c < NOMI.length) return c; const q = new THREE.Color(c), m = Math.max(q.r, q.g, q.b, 1e-4); let k = 0, meno = 9
    NOMI.forEach((n, i) => { const t = TINTE[n], M = Math.max(...t), d = Math.hypot(t[0] / M - q.r / m, t[1] / M - q.g / m, t[2] / M - q.b / m); if (d < meno) { meno = d; k = i } }); return k
  }

  // ───────── Chi non si tocca
  vietato(x, y, z, r = VIETATO) { for (const p of this.protetti(x, z, r + 0.5)) if (Math.hypot(p.x - x, p.z - z) < r && y > p.y - 0.6 && y < p.y + 2.4) return true; return false }
  /** Il getto non parte se nel suo cono, fino a dove arriva, c'è qualcuno di protetto. */
  puo(q) { const l = Math.hypot(q.dx, q.dz) || 1e-6; for (const p of this.protetti(q.x, q.z, 22)) { const x = p.x - q.x, z = p.z - q.z, d = Math.hypot(x, z); if (d < 1.6 || (x * q.dx + z * q.dz) / (d * l) > 0.90 && d < 20) return false } return true }

  // ───────── Come esce
  nasce(x, y, z, vx, vy, vz, r, c, o) { const posti = Math.min(POSTI, MISURE.volo); if (this.volo.length >= (o?.figlia ? posti * 0.62 : posti)) return null; /* gli schizzi non tolgono il posto al getto */ const q = { x, y, z, vx, vy, vz, r, c, t: 0, seme: Math.random(), dopo: null, coda: 0, getto: 0, ...o }; this.volo.push(q); return q }
  /** Grilletto premuto: `da` è la bocca { x, y, z, dx, dy, dz (verso), vx, vy, vz (chi spara) }. Un filo solo che pulsa, non palline in fila. */
  spruzza(da, dt, forza = 1, colore = 0) {
    this.U.uF.value ??= forme(); if (!this.puo(da)) { this.lascia(); return false } if (!this.ultima) { this.getto++; this.resto = 1 } const c = this.colore(colore), piena = forza > 0.6, ogni = 1 / (piena ? 92 : 66); this.resto += dt / ogni; const P = this.foce, F = P && dt > 0 && Math.hypot(da.x - P.x, da.y - P.y, da.z - P.z) < 4 ? P : null // dov'era la bocca il quadro prima: fra un quadro e l'altro le palle nascono lungo la strada che ha fatto
    while (this.resto >= 1) { this.resto--; const eta = this.resto * ogni, T = this.t - eta, puls = 0.5 + 0.5 * Math.sin(T * 23) * Math.sin(T * 9.1 + 1), v = (piena ? 17.5 * forza : 13 * forza) * (1 + 0.06 * Math.sin(T * 17)), l = piena ? 0.014 : 0.003, onda = (a, b, c) => 0.013 * Math.sin(T * a + c) + 0.008 * Math.sin(T * b + c * 2.3) + fra(-l, l), h = F ? Math.min(1, eta / dt) : 0, tra = (k) => da[k] + ((F?.[k] ?? 0) - da[k]) * h, bx = F ? tra('x') : da.x - (da.vx ?? 0) * eta, by = F ? tra('y') : da.y - (da.vy ?? 0) * eta, bz = F ? tra('z') : da.z - (da.vz ?? 0) * eta, vx = ((F ? tra('dx') : da.dx) + onda(13, 31, 0)) * v + (da.vx ?? 0), vy = ((F ? tra('dy') : da.dy) + onda(11, 27, 2)) * v + (da.vy ?? 0), vz = ((F ? tra('dz') : da.dz) + onda(15, 35, 4)) * v + (da.vz ?? 0) // ondeggia tutto insieme, non palla per palla
      const q = this.nasce(bx + vx * eta, by + vy * eta, bz + vz * eta, vx, vy, vz, (0.015 + 0.017 * puls) * fra(0.72, 1.28), c, { getto: this.getto, s: piena ? 0.30 + 0.42 * Math.random() ** 1.8 : 0.7, vita: piena ? 0.12 + 0.55 * Math.random() ** 1.3 : 9 }); if (!q) break; if (this.ultima && !this.ultima.via) { this.ultima.dopo = q; q.prima = this.ultima } this.ultima = q }
    this.foce = { x: da.x, y: da.y, z: da.z, dx: da.dx, dy: da.dy, dz: da.dz, r: 0.016, s: 0.8, t: 1, via: false }; return true // il filo resta attaccato alla bocca finché si preme
  }
  /** Dito via dal grilletto: l'ultimo filo si ritira. */
  lascia() { this.ultima = this.foce = null; this.resto = 0 }
  /** Una palla sola, grossa, con la coda di quello che le resta attaccato. */
  palla(da, colore = 0, forza = 1) {
    this.U.uF.value ??= forme(); if (!this.puo(da)) return false; const c = this.colore(colore), v = 16 * forza; let era = null; this.getto++
    for (const [i, r] of [0.052, 0.024, 0.017, 0.011].entries()) { const k = v * (1 - i * 0.045), q = this.nasce(da.x - da.dx * i * 0.06, da.y - da.dy * i * 0.06, da.z - da.dz * i * 0.06, da.dx * k + (da.vx ?? 0) + fra(-0.12, 0.12) * i, da.dy * k + (da.vy ?? 0), da.dz * k + (da.vz ?? 0) + fra(-0.12, 0.12) * i, r, c, { sola: !i }); if (era && q) { era.dopo = q; q.prima = era } era = q } return true
  }
  /** Una granata che si apre: palle e fili in tutte le direzioni, fino a p.raggio metri; p.vx e p.vz: come arrivava. */
  scoppio(p, colore = 0, n = 46) { this.U.uF.value ??= forme(); const c = this.colore(colore), k = p.raggio ? Math.sqrt(p.raggio / 14) : 1, ax = limita(p.vx ?? 0, -6, 6) * 0.3, az = limita(p.vz ?? 0, -6, 6) * 0.3; for (let i = 0; i < n; i++) { const a = i * 2.39996, s = fra(-0.1, 0.95), l = Math.sqrt(1 - s * s), v = fra(3, 9.5) * k, q = this.nasce(p.x, p.y + 0.1, p.z, Math.cos(a) * l * v + ax, s * v + 1.2 * k, Math.sin(a) * l * v + az, fra(0.016, 0.05), c); if (q && i % 3 === 0) { const w = this.nasce(p.x, p.y + 0.1, p.z, q.vx * 0.8, q.vy * 0.8, q.vz * 0.8, q.r * 0.6, c); if (w) { q.dopo = w; w.prima = q } } } }

  // ───────── Dove batte
  /** Le facce del muro davanti a una palla. Se ne tengono sei gruppi insieme: più colpi in posti diversi non se li rubano. Uno nuovo per quadro al massimo. */
  zona(q) {
    const M = this.muri, B = M.brecce; if (!B) return false; const v = Math.hypot(q.vx, q.vy, q.vz) || 1, Z = this.zone.find((z) => this.t - z.t < 25 && Math.hypot(q.x - z.x, q.y - z.y, q.z - z.z) < z.r - 0.55)
    if (Z) { if (this.t - (Z.visto ?? -1) > 0.4) { Z.visto = this.t; if (!Z.E.every(([E, f]) => !E.buttato && B.firma(E) === f)) { this.zone.splice(this.zone.indexOf(Z), 1); return this.zona(q) } } M.zona = Z; return Z.F.length > 0 }
    if (this.quadro === this.t || q.figlia && q.r < 0.008) return false; const k = Math.min(1.1, v * 0.1) / v, x = q.x + q.vx * k, y = q.y + q.vy * k, z = q.z + q.vz * k; if (B.vicini(x, z, 2.4).next().done) return false
    this.quadro = this.t; const N = M.raccogli(x, y, z, 2.4, null); N.visto = this.t; this.zone.push(N); if (this.zone.length > 6) this.zone.shift(); return N.F.length > 0
  }
  muro(q, C) {
    this.batte?.('legno', q); const v = Math.hypot(q.vx, q.vy, q.vz), u = { x: q.vx / v, y: q.vy / v, z: q.vz / v }, n = C.F.n, piatto = 1 + n[0] * u.x + n[1] * u.y + n[2] * u.z, R = q.r * 3.1 * (0.8 + v * 0.028), c = q.c * 32; if (this.vietato(...C.p)) return
    if (q.getto && !q.figlia && q.r > 0.009) this.fascia.batte(C, u, q.c, limita(R * 0.52, 0.022, 0.06))
    else if (q.r > 0.013) { this.muri.metti(C, u, (piatto > 0.4 ? a(TIRATE) : a(q.sola ? PIENE : [...PIENE, ...TONDE])) + c, R * (q.sola ? 1.5 : 1.15), 1); if (q.sola) this.muri.metti(C, u, a(POLVERE) + c, R * 2.6, 1) } else this.muri.metti(C, u, a(GOCCE) + c, R * 0.8, 1)
    this.schizza(q, C.p[0] + n[0] * 0.02, C.p[1] + n[1] * 0.02, C.p[2] + n[2] * 0.02, n, v)
  }
  /** Quello che rimbalza via da una palla che si schiaccia: gocce lungo la superficie, che ricadono e macchiano a loro volta. */
  schizza(q, x, y, z, n, v) {
    if (q.figlia || q.r < 0.014) return; const m = Math.round(MISURE.gocce * limita(v / 12, 0.2, 1) * (q.sola ? 1.6 : 0.34)), vn = q.vx * n[0] + q.vy * n[1] + q.vz * n[2], tx = q.vx - vn * n[0], ty = q.vy - vn * n[1], tz = q.vz - vn * n[2]
    for (let i = 0; i < m; i++) { let a = fra(-1, 1), b = fra(-1, 1), c = fra(-1, 1); const k = a * n[0] + b * n[1] + c * n[2], w = fra(0.10, 0.34) * v, su = fra(0.05, 0.30) * Math.abs(vn); a -= k * n[0]; b -= k * n[1]; c -= k * n[2]; const l = Math.hypot(a, b, c) || 1; this.nasce(x, y, z, a / l * w + n[0] * su + tx * 0.3, b / l * w + n[1] * su + ty * 0.3, c / l * w + n[2] * su + tz * 0.3, q.r * fra(0.10, 0.30), q.c, { figlia: true }) }
  }
  terra(q, y) {
    if (this.vietato(q.x, y, q.z)) return; this.batte?.('neve', q); const v = Math.hypot(q.vx, q.vy, q.vz), e = 0.15, nx = (this.quota(q.x - e, q.z) - this.quota(q.x + e, q.z)) / (2 * e), nz = (this.quota(q.x, q.z - e) - this.quota(q.x, q.z + e)) / (2 * e), vn = Math.abs(q.vx * nx + q.vy + q.vz * nz) / Math.hypot(nx, 1, nz), raso = Math.sqrt(Math.max(0, v * v - vn * vn)) / (vn + 0.5) /* radente rispetto al pendio, non al piano */
    const grossa = q.r > 0.013 && !q.figlia; if (grossa && q.getto && this.scia?.cade(q, y, this.t)) { if (Math.random() < 0.3) this.schizza(q, q.x, y + 0.02, q.z, [0, 1, 0], v * 0.7); return } // tante palle in fila sono una striscia, non tante macchie
    const R = q.r * (grossa ? 3.6 : 3.2) * (0.8 + v * 0.025); if (R < 0.012) return; const tira = limita(1 + raso * 0.28, 1, 2.1)
    if (grossa && q.getto) { // il getto tenuto fermo: chi cade su una macchia fresca la allarga, se no ne comincia un'altra
      let v0 = null, d0 = 9; for (const o of this.grosse) { const d = Math.hypot(o.x - q.x, o.z - q.z); if (o.c === q.c && this.t - o.t < 4 && d < o.R * 0.55 && d < d0) { v0 = o; d0 = d } }
      if (v0) { this.cresce(v0, R); if (Math.random() < 0.3) this.schizza(q, q.x, y + 0.02, q.z, [0, 1, 0], v * 0.7); return }
    }
    this.macchia(q.x, q.z, grossa ? (raso > (q.getto ? 2.2 : 1.1) ? a(TIRATE) : q.sola ? a(PIENE) : a([...PIENE, ...TONDE])) : raso > 1.4 ? FILA : a(GOCCE), R * (grossa ? 1.35 : 1), q.getto && raso <= 2.2 ? Math.random() * 6.28 : Math.atan2(-q.vx, q.vz), q.getto && raso <= 2.2 ? fra(1, 1.3) : tira, q.r * (grossa ? 0.42 : 0.6), q.c, !grossa); this.schizza(q, q.x, y + 0.02, q.z, [0, 1, 0], v)
  }
  /** Una macchia sulla neve: riquadro, mezza misura, verso, quanto è tirata, quanto è alta (metri), colore. */
  macchia(x, z, quale, R, giro = Math.random() * 6.28, tira = 1, alta = 0.012, c = 0, piccola = false) {
    const tante = Math.min(NEVE, MISURE.neve), gocce = tante >> 2, i = piccola ? this.kg++ % gocce : gocce + this.km++ % (tante - gocce) /* le gocce hanno i loro posti: sono tante, e cancellerebbero le macchie */, e = Math.max(0.12, R * 0.6), y = this.quota(x, z), [A, H, D, T] = this.N, t = TINTE[NOMI[c]]; A.setXYZW(i, x, y, z, giro); H.setXYZW(i, (this.quota(x + e, z) - this.quota(x - e, z)) / (2 * e), (this.quota(x, z + e) - this.quota(x, z - e)) / (2 * e), R / Math.sqrt(tira), R * Math.sqrt(tira)); D.setXYZW(i, quale, this.t, alta, 1); T.setXYZW(i, t[0], t[1], t[2], 0)
    for (const q of this.N) { q.addUpdateRange(i * 4, 4); q.needsUpdate = true } this.k++; this.z.instanceCount = this.km ? Math.min(tante, gocce + this.km) : Math.min(gocce, this.kg)
    if (!piccola) { this.grosse = this.grosse.filter((o) => o.i !== i && this.t - o.t < 4); this.grosse.push({ i, x, z, R, c, t: this.t, largo: R * 1.9 }) }
  }
  /** Altra vernice sulla stessa macchia: più larga e più alta, fino a un certo punto. */
  cresce(o, R) { const [, H, D] = this.N, R1 = Math.min(o.largo, Math.sqrt(o.R * o.R + 0.30 * R * R)), k = R1 / o.R; o.R = R1; H.setZ(o.i, H.getZ(o.i) * k); H.setW(o.i, H.getW(o.i) * k); D.setZ(o.i, Math.min(0.026, D.getZ(o.i) * 1.06)); for (const q of [H, D]) { q.addUpdateRange(o.i * 4, 4); q.needsUpdate = true } }
  /** Il gatto è passato, o ha nevicato: via le macchie attorno, o tutte più coperte. */
  copri(x, z, r, resta = 0) { const [A, , D] = this.N; for (let i = 0; i < this.z.instanceCount; i++) if (Math.hypot(A.getX(i) - x, A.getZ(i) - z) < r) { D.setW(i, D.getW(i) * resta); D.needsUpdate = true } }

  // ───────── Il volo
  passo(dt) {
    this.t += dt; this.U.uT.value = this.t; if (this.prova > 0) this.prova -= dt; const V = this.volo, [wx, wz] = V.length ? this.vento() : [0, 0]
    if (this.ultima?.via) this.ultima = this.foce = null
    for (let i = 0; i < V.length; i++) { const q = V[i], k = Math.min(0.9, (0.0042 / q.r) * dt * (1 + 0.05 * Math.hypot(q.vx, q.vz)) * (q.getto && (q.dopo || q.prima || q === this.ultima) ? 0.3 : 1)); /* in fila una palla ripara l'altra dall'aria */ q.t += dt; q.vy -= G * dt; q.vx += (wx - q.vx) * k; q.vy -= q.vy * k * 0.5; q.vz += (wz - q.vz) * k; q.px = q.x; q.py = q.y; q.pz = q.z; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt }
    for (let i = 0; i < V.length; i++) { const q = V[i], d = q.dopo; // solo adesso che si sono mosse tutte: se no il filo si misura con una palla già avanti e l'altra ancora ferma, e si spezza subito
      if (!d) continue; const x = d.x - q.x, y = d.y - q.y, z = d.z - q.z, l = Math.hypot(x, y, z), rompe = 0.21 + 5 * Math.min(q.r, d.r) * (0.4 + 1.1 * q.seme) // il filo tira le due palle una verso l'altra, finché regge
      if (l > rompe || d.via || q.t > (q.vita ?? 9)) { q.lenta = fra(2.5, 11); q.storta = fra(-0.5, 0.5); q.dopo = null; if (d.prima === q) d.prima = null; q.coda = Math.min(l, 0.4) * 0.55; q.cx = x / (l || 1); q.cy = y / (l || 1); q.cz = z / (l || 1); if (!d.via && l < 1.2) for (let s = 0, m = 1 + Math.random() * 3 | 0; s < m; s++) { const u = fra(0.25, 0.9); this.nasce(q.x + x * u, q.y + y * u, q.z + z * u, q.vx + (d.vx - q.vx) * u, q.vy + (d.vy - q.vy) * u, q.vz + (d.vz - q.vz) * u, Math.min(q.r, d.r) * fra(0.10, 0.36), q.c, { figlia: true }) } continue }
      if (l > 0.06) { const va = ((d.vx - q.vx) * x + (d.vy - q.vy) * y + (d.vz - q.vz) * z) / l, f = Math.max(0, 5 * va + 2.5 * (l - 0.06)) * dt, m = q.r ** 3 / (q.r ** 3 + d.r ** 3), a = f * (1 - m) / l, b = f * m / l; // densa, non elastica: frena chi si allontana, quasi non richiama
        q.vx += x * a; q.vy += y * a; q.vz += z * a; d.vx -= x * b; d.vy -= y * b; d.vz -= z * b } }
    for (let i = V.length - 1; i >= 0; i--) { const q = V[i]; if (q.px === undefined) continue; let via = q.t > 6; const y = this.quota(q.x, q.z)
      if (!via && this.vietato(q.x, q.y, q.z)) via = true // sparisce in aria, prima di arrivare
      if (!via && this.addosso?.(q, this)) { const v = Math.hypot(q.vx, q.vy, q.vz) || 1; this.schizza(q, q.px, q.py, q.pz, [-q.vx / v, -q.vy / v, -q.vz / v], v * 0.8); via = true }
      if (!via && this.mezzi?.prova(q)) via = true // auto, vetri e reti: vernice-mezzi.js
      if (!via && this.zona(q)) { const C = this.muri.tocca(q.px, q.py, q.pz, q.x - q.px, q.y - q.py, q.z - q.pz); if (C) { const h = this.quota(C.p[0], C.p[2]); if (h > C.p[1] + 0.02) { q.x = C.p[0]; q.y = h; q.z = C.p[2]; this.terra(q, h) } /* la parete lì è sepolta: la vernice resta sulla neve che la copre */ else this.muro(q, C); via = true } }
      if (!via && q.y < y + q.r * 0.3) { this.terra(q, y); via = true }
      if (via) { q.via = true; V.splice(i, 1) } }
    this.scrivi(dt); this.muri.passo(dt, this.t); this.mezzi?.passo(dt); this.s.visible = this.k > 0 || this.prova > 0; this.scia?.passo?.(dt, this.t)
  }
  scrivi(dt) {
    const { A, B, C, D, E } = this, n = this.volo.length; this.m.visible = n > 0 || this.prova > 0; this.g.instanceCount = n; if (!n) return
    this.volo.forEach((q, i) => { const d = q.dopo && !q.dopo.via ? q.dopo : q === this.ultima ? this.foce : null, p = q.prima && !q.prima.via ? q.prima : null, t = TINTE[NOMI[q.c]], sq = q.s ?? 1, r = q.r * sq * Math.min(1, 0.45 + q.t * 11), punta = d && !p && q.t > 0.03 ? 0.18 : 1 // un capo libero finisce a punta, non tondo
      if (d) { const f = d.dopo && !d.dopo.via ? d.dopo : null, x = d.x - q.x, y = d.y - q.y, z = d.z - q.z, l = Math.hypot(x, y, z); // le tangenti sono le stesse di chi viene prima e dopo: nessuno spigolo
        p ? D.setXYZW(i, (d.x - p.x) / 2, (d.y - p.y) / 2, (d.z - p.z) / 2, 0) : D.setXYZW(i, x, y, z, 0); f ? E.setXYZW(i, (f.x - q.x) / 2, (f.y - q.y) / 2, (f.z - q.z) / 2, q.seme) : E.setXYZW(i, x, y, z, q.seme)
        const sd = d.s ?? 1, m = Math.min(q.r * sq, d.r * sd), w = 1 / (1 + (l / (10 * m)) ** 1.6); D.setW(i, Math.min(1, 1.12 * w * (0.8 + 0.4 * q.seme))); B.setXYZW(i, d.x, d.y, d.z, d.r * sd * Math.min(1, 0.45 + d.t * 11)); q.coda = 0
      } else { // da sola: una goccia che trema; appena staccata ha la coda, che le rientra dentro
        let x, y, z, k; q.coda *= Math.exp(-dt * (q.lenta ?? 11)); if (q.coda > r * 0.5) { x = q.cx * q.coda; y = q.cy * q.coda; z = q.cz * q.coda; k = Math.max(0.07, 1 - q.coda / (r * 5)) } else { const v = Math.hypot(q.vx, q.vy, q.vz) || 1, l = -q.r * (0.35 + 0.3 * Math.sin(q.t * 29 + q.seme * 9) * Math.exp(-q.t * 1.6)) / v; x = q.vx * l; y = q.vy * l; z = q.vz * l; k = 0.92 }
        if (p) { const h = 0.4; D.setXYZW(i, (q.x - p.x) * h, (q.y - p.y) * h, (q.z - p.z) * h, 1) } else { const o = q.coda > r * 0.5 ? (q.storta ?? 0) : 0; D.setXYZW(i, x + z * o, y + Math.abs(x + z) * o * 0.5, z - x * o, 1) } E.setXYZW(i, x, y, z, q.seme); B.setXYZW(i, q.x + x, q.y + y, q.z + z, r * k) }
      A.setXYZW(i, q.x, q.y, q.z, r * punta); C.setXYZW(i, t[0], t[1], t[2], q.t) })
    for (const q of [A, B, C, D, E]) { q.clearUpdateRanges(); q.addUpdateRange(0, n * 4); q.needsUpdate = true }
  }
  via() { this.mezzi?.via(); this.volo.length = 0; this.ultima = this.foce = null; this.k = this.kg = this.km = 0; this.grosse = []; this.N[2].array.fill(0); this.N[2].clearUpdateRanges(); this.N[2].needsUpdate = true; this.z.instanceCount = this.g.instanceCount = 0; this.m.visible = this.s.visible = false; this.muri.via(); this.fascia.via(); this.zone.length = 0; this.scia?.via?.() }
}
