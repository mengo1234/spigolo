// L'autobus della valle: i pezzi li modella Blender (strumenti/autobus.py → public/auto/autobus.*), qui prendono colore, vetro, neve, luci e movimento.
//   const B = new AutobusVero(g, AUTOBUS)      B.pronto()   si può già disegnare?      B.muovi(c, dt, { k, sci })
// Finché il file non c'è (o nelle prove senza finestra) resta il modello semplice di mezzi-strada.js.
import * as THREE from 'three'
import { disegnabile } from './guardia.js'
import { LUCE } from './luce.js'
import { PORTE } from './autobus-misure.js'
import { rumore } from './vissuto.js'
import { cartelli, LUCE_DENTRO, RILIEVO, USURA } from './autobus-dentro.js'

const liscio = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

// colore, ruvido, metallo, che cos'è: 1 vernice, 2 gomma, 3 lamiera sporca, 4 stoffa, 5 pavimento, 6 accesa, 7 neve, 8 abiti, 9 pannelli, 10 plastica stampata, 11 smalto giallo, 0 il resto
const c3 = (h) => new THREE.Color(h).toArray(), S = {
  vernice: ['#ffffff', 0.30, 0, 1], rivesti: ['#a9aca8', 0.72, 0, 9], lucido: ['#050607', 0.10, 0, 0], gomma: ['#0d0e0f', 0.86, 0, 2], plastica: ['#17191b', 0.62, 0, 3], buio: ['#040506', 0.95, 0, 0], ferro: ['#2b2f33', 0.48, 0.55, 3], cromo: ['#c4c8cc', 0.14, 1, 0], nero: ['#0c0d0f', 0.42, 0, 0], chiara: ['#cfd1cd', 0.45, 0, 3], neve: ['#eef3fa', 0.92, 0, 7],
  faro: ['#fff4dc', 0.08, 0, 6.1], giorno: ['#ffffff', 0.3, 0, 6.2], freccia: ['#ff8a1c', 0.22, 0, 6.3], stop: ['#c4120c', 0.18, 0, 6.4], bianca: ['#eef0f0', 0.18, 0, 0], specchio: ['#b9c6d0', 0.03, 1, 0], striscia: ['#fff6e4', 0.4, 0, 6.5], schermo: ['#04070a', 0.12, 0, 6.6],
  piano: ['#43474a', 0.82, 0, 5], giallo: ['#e8a417', 0.36, 0, 11], scocca: ['#3a4247', 0.46, 0, 10], stoffa: ['#1b4a52', 0.96, 0, 4], rosso: ['#c22318', 0.38, 0, 0], morbida: ['#1a1c1e', 0.80, 0, 10], cerchio: ['#b9bcbd', 0.38, 0.75, 3], acciaio: ['#8b8f92', 0.34, 1, 0],
  giacca: ['#ffffff', 0.86, 0, 8], calzoni: ['#20252c', 0.90, 0, 8], scarpa: ['#17181a', 0.75, 0, 0], guanto: ['#1b1d20', 0.85, 0, 8], pelle: ['#d9a585', 0.55, 0, 0], occhio: ['#1b1310', 0.12, 0, 0], labbra: ['#a8604f', 0.5, 0, 0], cappello: ['#ffffff', 0.92, 0, 8], sciarpa: ['#b9b2a2', 0.95, 0, 8], capelli: ['#3a2618', 0.62, 0, 0], visiera: ['#2a3c52', 0.08, 0.6, 0],
}
const dove = () => (import.meta.env?.BASE_URL ?? '/') + 'auto/autobus.', VETRO = new Set(['vetro', 'lente'])
let file = null
export const caricaAutobus = () => (file ??= Promise.all([fetch(dove() + 'json').then((r) => { if (!r.ok) throw Error('autobus.json: ' + r.status); return r.json() }), fetch(dove() + 'bin').then((r) => r.arrayBuffer())]).then(([t, b]) => leggi(t, b)).catch((e) => { file = null; throw e }))
export function leggi(testa, b) {
  let o = 0; const E = { scala: testa.scala, pezzi: {} }
  for (const { nome, dove, parti } of testa.pezzi) E.pezzi[nome] = { dove, parti: parti.map(([m, v, i]) => { const q = { m, v, V: new Int16Array(b, o, v * 4), N: new Int8Array(b, o + v * 8, v * 4), I: new Uint16Array(b, o + v * 12, i) }; o += v * 12 + i * 2; o += (4 - o % 4) % 4; return q }) }
  return E
}
/** Le parti di un pezzo in una geometria: colore, cosa (ruvido, metallo, tipo, ombra). `tinte`: colori diversi per certe stoffe. */
export function forma(E, nome, vetri, tinte = {}) {
  const Q = E.pezzi[nome].parti.filter((q) => VETRO.has(q.m) === vetri); if (!Q.length) return null
  const v = Q.reduce((a, q) => a + q.v, 0), P = new Float32Array(v * 3), N = new Int8Array(v * 4), C = new Float32Array(v * 3), K = new Float32Array(v * 4), I = new Uint32Array(Q.reduce((a, q) => a + q.I.length, 0)); let a = 0, j = 0
  for (const q of Q) { const [h, r, me, che] = S[q.m] ?? ['#ffffff', q.m === 'lente' ? 0.02 : 0.04, 0, q.m === 'lente' ? 1 : 0], col = c3(tinte[q.m] ?? h); N.set(q.N, a * 4); for (let i = 0; i < q.v; i++) { const k = (a + i) * 3, h = (a + i) * 4, n = i * 4; P[k] = q.V[n] / E.scala; P[k + 1] = q.V[n + 1] / E.scala; P[k + 2] = q.V[n + 2] / E.scala; C[k] = col[0]; C[k + 1] = col[1]; C[k + 2] = col[2]; K[h] = r; K[h + 1] = me; K[h + 2] = che; K[h + 3] = q.V[n + 3] / 32767 } for (const i of q.I) I[j++] = a + i; a += q.v }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 4, true)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('cosa', new THREE.BufferAttribute(K, 4)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeBoundingSphere(); return g
}
const RUMORE = `
  uniform highp sampler3D tRumV; float hB(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
  float nB(vec3 p){ vec3 i=floor(p), f=fract(p); return textureLod(tRumV,(i+f*f*(3.-2.*f)+.5)*.015625,0.).r; } /* la tabella di vissuto.js */
  // tre grane storte una sull'altra: non si vede la griglia
  float sB(vec3 p){ const mat3 M=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6); vec3 q=M*p; float a=nB(q); q=M*q*2.03+7.; a=a*.52+nB(q)*.30; q=M*q*2.11+3.; return a+nB(q)*.18; }`
/** `dentro`: di sera lo illuminano le strisce del soffitto. */
function materia(u, dentro = false) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1 }); m.name = 'autobus'
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u, { tRumV: { value: rumore() } })
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 cosa; varying vec4 vCosa; varying vec3 vB; varying vec3 vNB;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCosa=cosa; vB=position; vNB=normal;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec4 vCosa; varying vec3 vB; varying vec3 vNB; uniform vec4 uAcceso; uniform float uFrena; float velB=0.; ${RUMORE}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float cheB=floor(vCosa.z+.001), subB=vCosa.z-cheB, fuB=1.-smoothstep(1.5,7.,length(vViewPosition)), n1=sB(vB*2.3+3.), n2=sB(vB*9.), n3=mix(.5,nB(vB*vec3(70.,70.,70.)),fuB), ruvB=vCosa.x;
        if(cheB==1.){ // la livrea: bianco, onda petrolio che sale verso la coda, filetto sabbia, fascia alta
          float zz=vB.z+.35*abs(vB.x)*step(3.4,abs(vB.z)), onda=.80+.30*smoothstep(1.4,-3.9,zz)+.05*sin(zz*.9), w=max(fwidth(vB.y),.0012);
          float giu=1.-smoothstep(onda-w,onda+w,vB.y), fil=smoothstep(onda+.030-w,onda+.030+w,vB.y)*(1.-smoothstep(onda+.062-w,onda+.062+w,vB.y)), su=smoothstep(2.44-w,2.44+w,vB.y);
          vec3 petr=vec3(.012,.135,.165), cr=vec3(.80,.79,.745), sab=vec3(.72,.36,.045); diffuseColor.rgb=mix(cr,petr,max(giu,su*(1.-smoothstep(2.70,2.74,vB.y)))); diffuseColor.rgb=mix(diffuseColor.rgb,sab,fil);
          velB=(.62*smoothstep(1.15,.30,vB.y+.35*(n1-.5))+.10*smoothstep(.5,.8,n1))*(.78+.16*n2+.18*sB(vB*vec3(34.,9.,34.))); // sale e fango di strada, più in basso e dietro le ruote
          for(int i=0;i<2;i++){ float zr=i==0?2.2:-2.35, d=vB.z-zr; velB+=.30*smoothstep(-1.5,-.5,d)*(1.-smoothstep(-.5,-.2,d))*smoothstep(1.15,.45,vB.y)*n1; }
          velB+=vB.z<-4.?.34*smoothstep(2.3,.8,vB.y)*(.5+.6*n1):0.;
        } else if(cheB==2.){ velB=.20+.34*n2*vCosa.w; } else if(cheB==3.){ velB=(.18+.4*n1)*smoothstep(1.4,.3,vB.y); if(length(vB)<.62&&abs(vB.y)<.6) velB=.22+.30*n1; }
        else if(cheB==4.){ vec2 q=abs(vNB.y)>.6?vB.xz:vB.xy; vec2 t=q*vec2(26.,26.); float a=step(.86,fract(t.x+.5*floor(t.y)))*step(.55,fract(t.y))*step(abs(vNB.x),.6); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.31,.05),a*.75)*(.80+.35*n3); }
        else if(cheB==5.){ diffuseColor.rgb*=.75+.5*step(.72,n3)*fuB+.25*n1; velB=.35*smoothstep(.45,.8,n2)*smoothstep(1.2,.2,abs(vB.x+.35)); ruvB=mix(ruvB,.25,smoothstep(.62,.7,n1)*.8); }
        else if(cheB==7.){ diffuseColor.rgb*=.92+.1*n2; } else if(cheB==8.){ diffuseColor.rgb*=.80+.30*n1+.12*(n3-.5); }
        #ifdef DENTRO
        const float inB=1.;
        #else
        float inB=cheB==9.?1.:0.;
        #endif
        ${USURA}
        velB=clamp(velB,0.,.78); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.285,.262)*(.72+.5*n2),velB); if(cheB==2.) diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.76,.82),smoothstep(.62,.40,vCosa.w)*smoothstep(.45,.62,n2)*.8);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${RILIEVO}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(mix(ruvB+.06*(n2-.5),.9,velB),.03,1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vCosa.y*(1.-velB);')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        if(cheB==6.){ float on=subB<.15?uAcceso.x*3.2:subB<.25?.9+2.*uAcceso.x:subB<.35?uAcceso.w*2.4:subB<.45?uAcceso.y*.35+uFrena*2.6:subB<.55?uAcceso.z*1.15:0.; totalEmissiveRadiance+=diffuseColor.rgb*on; if(subB>.55){ vec2 q=vB.xy*vec2(60.,90.); totalEmissiveRadiance+=vec3(.10,.42,.55)*step(.55,hB(vec3(floor(q),1.)))*step(.3,fract(q.y))*.35; } }`)
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>\n${LUCE_DENTRO}\nfloat occB=vCosa.w; reflectedLight.indirectDiffuse*=occB; reflectedLight.indirectSpecular*=occB*occB; reflectedLight.directDiffuse*=mix(.55,1.,occB); reflectedLight.directSpecular*=mix(.3,1.,occB);`)
  }
  if (dentro) m.defines = { ...m.defines, DENTRO: '' }; m.customProgramCacheKey = () => 'autobus-5' + dentro; return m
}
/** I vetri: appena bruniti, più opachi di taglio, sporchi in basso; di sera si vede dentro. */
function cristallo() {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.05, metalness: 0, transparent: true, depthWrite: false }); m.name = 'autobus-vetro'
  m.onBeforeCompile = (s) => {
    s.uniforms.tRumV = { value: rumore() }
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 cosa; varying vec4 vCosa; varying vec3 vB;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCosa=cosa; vB=position;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vCosa; varying vec3 vB; ${RUMORE}`).replace('#include <color_fragment>', '#include <color_fragment>\nfloat spB=vCosa.z>.5?.04:.16*smoothstep(1.75,1.25,vB.y+.3*nB(vB*3.))+.05*nB(vB*6.); diffuseColor.rgb=mix(vec3(.010,.022,.022),vec3(.45,.44,.42),spB);')
      .replace('#include <opaque_fragment>', 'float taB=pow(1.-saturate(abs(dot(normalize(vViewPosition),normal))),4.); diffuseColor.a=clamp((vCosa.z>.5?.05:.30)+spB*.8+taB*.6+dot(outgoingLight,vec3(.33))*.55,0.,.96);\n#include <opaque_fragment>')
  }
  m.customProgramCacheKey = () => 'autobus-vetro-2'; return m
}
/** Un pannello scritto: tabellone a punti luminosi, o lettere adesive. */
function scritta(testo, w, h, { fondo = null, colore = '#ffb52e', punti = false, px = 1024, peso = 700, lato = 'center' } = {}) {
  const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w); const x = c.getContext('2d', { willReadFrequently: punti }) /* i punti si rileggono: su una tela della scheda si aspetterebbe tutta la sua coda */; if (fondo) { x.fillStyle = fondo; x.fillRect(0, 0, c.width, c.height) } x.fillStyle = colore; x.textAlign = lato; x.textBaseline = 'middle'; x.font = `${peso} ${Math.round(c.height * 0.70)}px "Arial Narrow", system-ui, sans-serif`; x.fillText(testo, lato === 'center' ? c.width / 2 : 8, c.height * 0.54, c.width * 0.95)
  if (punti) { const P = px / 128, d = x.getImageData(0, 0, c.width, c.height).data; x.fillStyle = fondo; x.fillRect(0, 0, c.width, c.height); for (let j = 0; j < c.height / P; j++) for (let i = 0; i < 128; i++) { const k = (Math.min(c.height - 1, Math.floor((j + 0.5) * P)) * c.width + Math.floor((i + 0.5) * P)) * 4; x.fillStyle = d[k] > 120 ? colore : '#15120c'; x.beginPath(); x.arc((i + 0.5) * P, (j + 0.5) * P, P * 0.40, 0, 7); x.fill() } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), punti ? new THREE.MeshBasicMaterial({ map: t }) : new THREE.MeshStandardMaterial({ map: t, transparent: !fondo, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -2 })); m.name = 'scritta'; m.castShadow = false; return m
}
const caso = (a, b = 0) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n) }, tra = (L, n) => L[Math.floor(n * L.length)]

/** Quanto danno le plafoniere adesso: lo stesso numero per le pareti, i sedili e chi è a bordo. */
export const plafoniere = () => Math.max(0.35, LUCE.uGiorno?.value?.w ?? 0)
export class AutobusVero {
  constructor(g, modello) {
    this.g = g; this.modello = modello; this.radice = null; this.pronte = false
    if (typeof fetch === 'function' && typeof document !== 'undefined') caricaAutobus().then((E) => this.monta(E)).catch((e) => console.warn('[autobus]', e))
  }
  /** A fette: un pezzo e un respiro, così il gioco non si ferma mentre l'autobus si monta. */
  async monta(E) {
    const respiro = () => new Promise((r) => setTimeout(r, 12))
    const u = { uAcceso: { value: new THREE.Vector4(0, 0, 0, 0) }, uFrena: { value: 0 } }, R = new THREE.Group(), m = materia(u), v = cristallo(); R.name = 'autobus-vero'
    // da vicino il pezzo intero, da lontano quello con pochi triangoli: li cambia la distanza dalla camera
    const due = (nome, tinte, ombra, mat) => { const fai = (n) => { const o = new THREE.Mesh(forma(E, n, false, tinte), mat); o.name = n; o.castShadow = ombra; o.receiveShadow = true; return o }; if (!E.pezzi[nome + '_lontano']) return fai(nome); const L = new THREE.LOD(); L.name = nome; L.addLevel(fai(nome), 0); L.addLevel(fai(nome + '_lontano'), nome === 'corpo' ? 45 : 30, 0.06); return L }
    // prima la sola profondità di scocca e interni, un pelo più in là: ogni punto si colora una volta sola invece di quattro o cinque. L'immagine è la stessa, a bordo costa metà
    const cieco = new THREE.MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }); cieco.userData.insieme = [0, 0]
    const prima = (o) => { const vicino = o.isLOD ? o.levels[0].object : o, q = new THREE.Mesh(vicino.geometry, cieco); q.name = vicino.name + '-fondo'; q.renderOrder = -9; q.userData.senzaPiede = true; vicino.add(q); return o }
    const md = materia(u, true), pezzo = (nome, padre, tinte, ombra = true, mat = m) => { const o = due(nome, tinte, ombra, mat); padre.add(o); const gv = forma(E, nome, true); if (gv) { const w = new THREE.Mesh(gv, v); w.name = nome + '-vetro'; w.renderOrder = 2; w.receiveShadow = true; padre.add(w) } return o }
    prima(pezzo('corpo', R)); await respiro(); prima(pezzo('dentro', R, {}, false, md)); await respiro(); R.add(cartelli(u)); await respiro()
    this.ante = [0, 1, 2, 3].map((i) => { const p = new THREE.Group(), [x, y, z] = E.pezzi['anta' + i].dove; p.position.set(x, y, z); p.name = 'perno-anta' + i; R.add(p); prima(pezzo('anta' + i, p)); return { p, s: i % 2 ? -1 : 1, x, z, l: PORTE[i >> 1].l } })
    this.ruote = this.modello.assi.flatMap(([y, z], a) => [1, -1].map((s) => { const p = new THREE.Group(), q = new THREE.Group(); p.position.set(s * (a ? 1.055 : 1.035), y, z); p.userData.ruota = true; if (s < 0) q.rotation.y = Math.PI; const o = due(a ? 'ruota_dietro' : 'ruota_davanti', {}, true, m); q.add(o); p.add(q); R.add(p); return { p, o, s, davanti: !a } }))
    await respiro()
    // sci e bastoncini nella gerla
    this.sci = Array.from({ length: 9 }, (_, i) => { const G = new THREE.Group(), x = -0.84 + i * 0.21, col = tra(['#b2291f', '#1f5c9c', '#d9a62c', '#2f6b45', '#d9d7cf', '#59376b'], caso(i, 7)), l = 1.62 + 0.16 * caso(i, 9), sag = [], N = 22; for (let k = 0; k <= N; k++) { const t = k / N, w = 0.034 + 0.018 * (2 * t - 1) ** 2, chiude = Math.min(1, Math.sqrt(Math.max(0, (1 - t) * 9))); sag.push([w * chiude, t * l, 0.10 * Math.max(0, (t - 0.86) / 0.14) ** 2]) }
      for (const s of [1, -1]) { const g = new THREE.BoxGeometry(1, 1, 1, 2, N, 1), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const [w, y, z] = sag[Math.round((p.getY(k) + 0.5) * N)]; p.setXYZ(k, p.getX(k) * 2 * w, y, (p.getZ(k) + 0.5) * 0.012 + 0.004 + z) } g.computeVertexNormals(); const o = new THREE.Mesh(g, this.lamina(col)); o.scale.z = s; o.castShadow = true; G.add(o); const a = new THREE.Mesh(new THREE.BoxGeometry(0.066, 0.24, 0.05), this.lamina('#1b1d20')); a.position.set(0, l * 0.46, s * 0.040); G.add(a) }
      for (const s of [1, -1]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.0075, 0.0055, 1.18, 8), this.lamina('#2b2e33')); b.position.set(s * 0.055, 0.60, -0.085); b.rotation.z = s * 0.03; G.add(b); const h = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.09, 3, 8), this.lamina(col)); h.position.set(s * 0.072, 1.22, -0.085); G.add(h) }
      G.position.set(x, 0.525, -4.47); G.rotation.set(0.030 + 0.02 * caso(i, 8), 0.1 * (caso(i, 3) - 0.5), 0.05 * (caso(i, 8) - 0.5)); G.visible = false; R.add(G); return G })
    await respiro()
    const metti = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; R.add(o); return o }, LED = { fondo: '#050403', punti: true }
    metti(scritta('7  VALLE · FUNIVIA', 1.62, 0.21, LED), 0, 2.53, 3.762); metti(scritta('7', 0.24, 0.17, LED), -0.42, 2.09, -4.215, Math.PI); metti(scritta('7 FUNIVIA', 0.78, 0.15, LED), -1.128, 2.16, 1.54, -Math.PI / 2)
    this.avviso = metti(scritta('prossima: Funivia', 0.66, 0.12, LED), 0, 2.62, 2.63, Math.PI)
    for (const s of [1, -1]) { metti(scritta('AUTOLINEE DELLA VALLE', 1.9, 0.125, { colore: '#f3efe2', px: 1024 }), s * 1.1535, 2.56, s > 0 ? -1.2 : -2.0, s * Math.PI / 2).rotation.x = 0; metti(scritta('Valle', 0.66, 0.24, { colore: '#f3efe2', px: 512, peso: 'italic 800' }), s * 1.205, 0.78, s > 0 ? -3.42 : -3.42, s * Math.PI / 2) }
    metti(scritta('AP 407 VL', 0.52, 0.11, { fondo: '#e9ebea', colore: '#15171a', px: 512 }), 0, 0.465, -4.312, Math.PI); metti(scritta('AP 407 VL', 0.52, 0.11, { fondo: '#e9ebea', colore: '#15171a', px: 512 }), 0, 0.48, 4.312)
    this.u = u; this.radice = R; if (this.detto) { const t = this.detto; this.detto = undefined; this.scrive(t) }
    this.g.add(R); R.visible = false; R.traverse((o) => { if (o.isMesh) o.userData.condivisa = false })
  }
  lamina(c) { return ((this.lam ??= {})[c] ??= new THREE.MeshStandardMaterial({ color: c, roughness: 0.38 })) }
  /** Vero appena la scheda grafica ha tutto: solo allora il modello semplice si spegne. */
  pronto() { return (this.pronte ||= !!this.radice && disegnabile(this.radice)) }
  /** Il tabellone dentro: la prossima fermata, o quello che c'è da dire (null = di nuovo la fermata). */
  scrive(t) { const o = this.avviso; if (!o || this.detto === t) return; this.detto = t; const n = scritta(t ?? 'prossima: Funivia', 0.66, 0.12, { fondo: '#050403', punti: true, colore: t ? '#ff5a3c' : '#ffb52e' }); o.material.map.dispose(); o.material.map = n.material.map; n.geometry.dispose(); n.material.dispose() }
  muovi(c, dt, { k = 0, sci = 0 } = {}) {
    if (!this.radice) return; const buio = LUCE.uGiorno?.value?.w ?? 0, U = this.u; this.t = (this.t ?? 0) + dt
    // ogni anta gira verso dentro e intanto il perno scorre in fuori: il bordo libero si ferma sul ciglio del gradino e non taglia mai il pianale; e si stacca dallo stipite quanto il suo spessore
    for (const { p, s, x, z, l } of this.ante) { const a = 1.52 * k; p.rotation.y = -s * a; p.position.x = x - Math.max(0, l * Math.sin(a) + x + 0.95); p.position.z = z - s * 0.05 * liscio(0, 0.5, k) }
    for (const { p, o, s, davanti } of this.ruote) { o.rotation.x = c.giro * s; if (davanti) p.rotation.y = c.sterzo }
    this.sci.forEach((o, i) => (o.visible = i < sci))
    const lampo = k > 0 && (this.t * 1.5) % 1 < 0.5 ? 1 : 0; U.uAcceso.value.set(buio, Math.max(0.25, buio), plafoniere(), lampo); U.uFrena.value = c.frena ? 1 : 0
  }
}
