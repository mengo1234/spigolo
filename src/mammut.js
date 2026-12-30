// I mammut: un corpo solo, scolpito fondendo forme (mammut-forma.js), piegato da ossa vere e coperto di pelo a strati e di ciocche lunghe. Stessa mano per il cucciolo e per l'adulto.
// `await forme(eta)` (0 cucciolo, 1 adulto), poi new Mammut(forme, { alto, quota }).
import * as THREE from 'three'
import { caso } from './scultura.js'
import { tramaPelo } from './animali-disegno.js'
import { LUCE } from './luce.js'
import { CODA, misure, N, ORECCHIE, PIEDI, scolpisciMammut, TROMBA, ZAMPE } from './mammut-forma.js'

const { sin, cos, abs, max, min, hypot, PI, exp, sqrt, atan2, acos } = Math, V = (...a) => new THREE.Vector3(...a)
const liscio = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }, lim = (x, a, b) => min(b, max(a, x)), giro = (a) => atan2(sin(a), cos(a))

const chieste = new Map()
/** Il modello di un'età: lo scolpisce un lavoratore a parte, il gioco non si ferma. Senza lavoratori (Node) lo fa qui. */
export function forme(e) {
  if (!chieste.has(e)) chieste.set(e, new Promise((si) => {
    const qui = () => { const G = scolpisciMammut(e); let r; do r = G.next(); while (!r.done); si(r.value) }; if (typeof Worker === 'undefined') return qui()
    const w = new Worker(new URL('./mammut.worker.js', import.meta.url), { type: 'module' }); w.onerror = () => { w.terminate(); qui() }
    w.onmessage = ({ data }) => { w.terminate(); const fuori = { e, K: misure(e) }; for (const [nome, d] of Object.entries(data)) { const g = new THREE.BufferGeometry(); for (const [k, [a, n]] of Object.entries(d.attributi)) g.setAttribute(k, new THREE.BufferAttribute(a, n)); g.setIndex(new THREE.BufferAttribute(d.indice, 1)); fuori[nome] = g } si(fuori) }; w.postMessage(e)
  })); return chieste.get(e)
}
let _nastri = null
/** Quattro ciocche viste di piatto: R chiaro o scuro, A dove c'è pelo. */
function nastri() {
  if (_nastri) return _nastri; const L = 128, W = L * 4, d = new Uint8Array(W * L * 4); for (let v = 0; v < 4; v++) for (let k = 0; k < 30; k++) { const s = v * 31 + k, x0 = 0.5 + (caso(s) - 0.5) * 0.74, lungo = 0.5 + 0.5 * caso(s + 0.2), via = (caso(s + 0.4) - 0.5) * 0.34, w = 0.014 + 0.016 * caso(s + 0.6), c = 90 + 165 * caso(s + 0.8); for (let j = 0; j < L; j++) { const t = (j + 0.5) / L / lungo; if (t > 1) break; const x = (x0 + via * t * t - (x0 - 0.5) * 0.6 * t * t) * L, r = w * L * (1 - 0.8 * t * t); for (let i = max(0, Math.floor(x - r - 1)); i <= min(L - 1, Math.ceil(x + r + 1)); i++) { const e = lim(1.4 * (1 - abs(i + 0.5 - x) / (r + 0.4)), 0, 1) * 255, q = (j * W + v * L + i) * 4; if (e > d[q + 3]) { d[q] = d[q + 1] = d[q + 2] = c; d[q + 3] = e } } } }
  const t = new THREE.DataTexture(d, W, L); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return (_nastri = t)
}
/** Pelle (0), gusci di pelo (1), ciocche (2), parti dure (3). U: { uPelo, uDentro, uVento } di quel mammut. */
export function materiale(tipo, U, solo = false) { // solo: niente colore, segna la profondità con gli stessi buchi del pelo
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, metalness: 0, side: tipo === 2 ? THREE.DoubleSide : THREE.FrontSide }); if (tipo === 2) { m.map = nastri(); m.alphaTest = 0.34 } if (solo) { m.colorWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = 0.5; m.polygonOffsetUnits = 2 }
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uOcchi: { value: 0 }, uScala: { value: 1 }, uNudo: { value: 0 } }, U, { uCio: { value: tramaPelo() }, uGiornoP: LUCE.uGiorno, uSoleV: LUCE.uSoleV })
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${tipo < 2 ? 'attribute vec4 pelo; attribute vec3 verso; varying vec4 vPelo; varying vec3 vVerso;' : ''} ${tipo === 1 ? 'attribute float guscio;' : ''} ${tipo === 3 ? 'attribute float ruvido; varying float vRuvido;' : ''} varying vec3 vQui, vNq; varying float vSu; uniform float uPelo, uLargo, uNudo; uniform vec4 uVento; uniform vec3 uSoleV;`)
      .replace('#include <shadowmap_vertex>', '#ifdef USE_SHADOWMAP\n worldPosition.xyz+=normalize(uSoleV+vec3(0.,1e-4,0.))*uLargo;\n#endif\n#include <shadowmap_vertex>') // il pelo è folto: l'ombra che il corpo fa su di sé non ha un taglio netto, la dà già la luce di sbieco
      .replace('#include <begin_vertex>', `vec3 transformed=position; vQui=position; vNq=normal; vSu=0.; ${tipo === 3 ? 'vRuvido=ruvido;' : ''} ${tipo === 0 ? 'transformed+=(normal*.16+verso*.16)*pelo.x*uPelo*uNudo;' : ''} ${tipo < 2 ? 'vPelo=pelo; vVerso=normalMatrix*verso;' : ''}
        ${tipo === 1 ? 'vSu=guscio; { float l=pelo.x*uPelo; transformed+=normal*l*guscio*(1.-.42*guscio)*.75+verso*l*guscio*(.25+.95*guscio)-vec3(0.,.22,0.)*l*guscio*guscio+uVento.xyz*l*guscio*guscio*(.5+.5*sin(uVento.w+dot(position,vec3(13.,7.,9.)))); }' : ''}
        ${tipo === 2 ? 'vSu=uv.y; transformed+=uVento.xyz*.05*uv.y*uv.y*(.4+.6*sin(uVento.w*1.3+dot(position,vec3(11.,5.,17.))));' : ''}`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${tipo < 2 ? 'varying vec4 vPelo; varying vec3 vVerso;' : ''} ${tipo === 3 ? 'varying float vRuvido;' : ''} varying vec3 vQui, vNq; varying float vSu; uniform sampler2D uCio; uniform vec3 uDentro; uniform float uBrina, uChiusi, uOcchi, uScala, uNudo; uniform vec4 uGiornoP;
      vec4 cio3(float s){ s*=uScala; vec3 w=abs(vNq), gx=dFdx(vQui)*s, gy=dFdy(vQui)*s, q=vQui*s; w*=w; w*=w; w/=w.x+w.y+w.z+1e-5; w=max(w-.12,0.); w/=w.x+w.y+w.z; vec4 c=vec4(0.); vec2 a=vec2(1.,.42), b=vec2(1.,.6); // si legge solo il lato che si vede
        if(w.x>0.) c+=w.x*textureGrad(uCio,q.zy*a,gx.zy*a,gy.zy*a); if(w.y>0.) c+=w.y*textureGrad(uCio,q.xz*b,gx.xz*b,gy.xz*b); if(w.z>0.) c+=w.z*textureGrad(uCio,q.xy*a,gx.xy*a,gy.xy*a); return c; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>\nvec4 cio=cio3(${tipo === 1 ? '3.6' : '4.6'}); float largo=cio3(.55).a;
        ${tipo === 0 ? 'float eP=smoothstep(.03,.14,vPelo.x); diffuseColor.rgb*=mix(.78+.5*cio.b,mix(.34+.22*cio.g,.44+.52*cio.g,uNudo),eP); diffuseColor.rgb*=1.-.20*vPelo.y*(1.-eP)*smoothstep(.1,-.8,sin(vQui.y*170.+9.*abs(vQui.x)+7.*cio.b));' : ''}
        ${tipo === 1 ? 'if(vPelo.x<.035) discard; float lun=cio.r*(.62+.55*largo); if(lun<vSu-.04) discard; diffuseColor.rgb*=(.38+1.02*smoothstep(0.,.9,vSu))*(.50+.98*cio.g)*(.76+.48*largo);' : ''}
        ${tipo === 2 ? 'diffuseColor.rgb*=(.45+.85*smoothstep(0.,.8,vSu));' : ''}
        ${tipo === 1 || tipo === 2 ? '{ float neve=uBrina*smoothstep(.45,.95,vNq.y)*smoothstep(.35,.95,vSu)*smoothstep(.42,.62,largo); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.84,.89,.95),neve*' + (tipo === 2 ? '.30' : '.85') + '); }' : ''}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${tipo === 3 ? 'roughnessFactor=vRuvido;' : tipo === 0 ? 'roughnessFactor=mix(mix(.80,.34,vPelo.w),.95,smoothstep(.03,.14,vPelo.x));' : ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${tipo === 1 ? '{ vec3 T=normalize(vVerso-normal*dot(vVerso,normal)+1e-5), B=cross(normal,T); normal=normalize(normal+B*((cio.g-.5)*.95+(largo-.5)*.9)+T*(cio.b-.5)*.35); }' : tipo === 0 ? '{ float lP=length(vViewPosition), hP=(cio3(1.7).b*1.4+.10*sin(vQui.y*120.+16.*cio3(.9).b+14.*abs(vQui.x)))*(1.-eP)*.0022*(1.+.8*vPelo.y)*(1.-smoothstep(2.5,7.,lP)); vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition), r1=cross(sy,normal), r2=cross(normal,sx); float det=dot(sx,r1); normal=normalize(abs(det)*normal-sign(det)*(dFdx(hP)*r1+dFdy(hP)*r2)); }' : ''}`)
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>\n${tipo < 3 ? `material.specularColor*=${tipo === 2 ? '.25' : '.35'}; material.specularF90=${tipo === 2 ? '.12' : '.25'};` : tipo === 3 ? 'if(vRuvido>.45){ material.specularColor*=.35; material.specularF90=.25; }' : ''}`) // pelle asciutta: di striscio non diventa uno specchio
      .replace('#include <opaque_fragment>', `{ float vv=clamp(dot(normal,normalize(vViewPosition)),0.,1.); vec3 w=(vec4(normal,0.)*viewMatrix).xyz; outgoingLight+=diffuseColor.rgb*uDentro*(.45+.55*w.y)*(.75+.5*(1.-vv)); ${tipo === 3 ? 'float palpebra=vRuvido<.1&&uChiusi>.01?smoothstep(-.03,.03,vNq.y-(1.04-2.1*uChiusi)):0.; if(palpebra>.5) outgoingLight=outgoingLight*.2+vec3(.150,.082,.046)*(.7+.3*w.y)*(reflectedLight.indirectDiffuse+reflectedLight.directDiffuse*.3+uDentro)*1.2; else if(vRuvido<.1){ vec3 R=(vec4(reflect(-normalize(vViewPosition),normal),0.)*viewMatrix).xyz; outgoingLight+=(vec3(.55,.70,.85)*smoothstep(-.1,.8,R.y)*(.012+.26*pow(1.-vv,3.))+vec3(1.)*smoothstep(.978,.990,dot(R,normalize(vec3(.3,.85,.4)))))*(.25+.75*uGiornoP.x)+diffuseColor.rgb*uOcchi; }' : 'outgoingLight+=diffuseColor.rgb*pow(1.-vv,4.)*(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse+uDentro*.4)*.4*(.3+1.4*cio.g);'} }\n#include <opaque_fragment>`)
    if (solo) { const T = s.fragmentShader, cio = T.slice(T.indexOf('vec4 cio3('), T.indexOf('return c; }') + 11); s.fragmentShader = `#include <common>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n${tipo < 2 ? 'varying vec4 vPelo;' : ''} varying vec3 vQui, vNq; varying float vSu; uniform sampler2D uCio; uniform float uScala; ${cio}
      void main(){ ${tipo === 1 ? 'if(vPelo.x<.035) discard; float r=cio3(3.6).r; if(r*1.17<vSu-.04) discard; if(r*(.62+.55*cio3(.55).a)<vSu-.04) discard;' : tipo === 2 ? 'if(texture2D(map,vMapUv).a<.34) discard;' : ''}\n#include <logdepthbuf_fragment>\ngl_FragColor=vec4(0.); }` }
  }
  m.customProgramCacheKey = () => 'mammut' + tipo + (solo ? 'p' : ''); return m
}

/** Prima di una maglia di pelo, la sua sola profondità: il colore, che costa molto di più, si calcola una volta per punto e non per ogni strato. */
export function primaIlFondo(m, tipo, U, sk, lega) { const p = new THREE.SkinnedMesh(m.geometry, materiale(tipo, U, true)); p.frustumCulled = p.castShadow = p.receiveShadow = false; p.renderOrder = -3; p.userData.senzaPiede = p.userData.fondo = true; m.add(p); p.updateMatrixWorld(true); p.bind(sk, lega ?? p.matrixWorld); return p }

const A = V()
/** Un mammut vivo. alto: metri alla spalla. Chi lo comanda scrive x, z, rotta (0 = −z, come chi scia), v; il resto lo fa passo(). */
export class Mammut {
  constructor(forme, { alto = 1, gusci = 13, quota, seme = 0 } = {}) {
    Object.assign(this, { forme, alto, quota, seme, x: 0, z: 0, rotta: 0, v: 0, t: seme * 7.3, fase: seme * 0.37, guarda: null, alza: 0, alzaV: 0, gioia: 0, spavento: 0, siede: 0, siedeV: 0, dist: 0 })
    const U = this.U = { uPelo: { value: forme.e ? 0.150 : 0.120 }, uDentro: { value: V() }, uVento: { value: new THREE.Vector4() }, uBrina: { value: forme.e ? 0.7 : 0.45 }, uLargo: { value: 0.42 * alto }, uChiusi: { value: 0 }, uNudo: { value: 0 } }, o = this.o = new THREE.Group(), K = forme.K; o.scale.setScalar(alto); o.userData.senzaPiede = true
    const b = this.ossa = Array.from({ length: N }, () => new THREE.Bone()), dove = [], sta = (i, p, padre) => { dove[i] = p; const q = padre === undefined ? [0, 0, 0] : dove[padre]; b[i].position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]); (padre === undefined ? o : b[padre]).add(b[i]) }
    sta(0, [0, 0.62, 0]); sta(1, K.testa, 0); for (let i = 0; i < 7; i++) sta(TROMBA + i, K.tromba[i], i ? TROMBA + i - 1 : 1); sta(ORECCHIE, K.orecchio(1), 1); sta(ORECCHIE + 1, K.orecchio(-1), 1); K.zampe.forEach((z, i) => { sta(ZAMPE + i * 2, z.anca, 0); sta(ZAMPE + i * 2 + 1, z.ginocchio, ZAMPE + i * 2); sta(PIEDI + i, z.piede, ZAMPE + i * 2 + 1) }); sta(CODA, K.coda[0], 0); sta(CODA + 1, K.coda[1], CODA)
    o.updateMatrixWorld(true); const sk = this.sk = new THREE.Skeleton(b), gu = this.gu = new THREE.InstancedBufferGeometry(); for (const [n, a] of Object.entries(forme.rada.attributes)) gu.setAttribute(n, a); gu.setIndex(forme.rada.index); this.gusci = gusci; gu.setAttribute('guscio', new THREE.InstancedBufferAttribute(Float32Array.from({ length: gusci }, (_, i) => (gusci - i) / gusci), 1)); gu.instanceCount = gusci
    const ci = this.ci = new THREE.BufferGeometry(); for (const [n, a] of Object.entries(forme.ciocche.attributes)) ci.setAttribute(n, a); ci.setIndex(forme.ciocche.index)
    this.maglie = [forme.pelle, gu, ci, forme.duro].map((g, i) => { const m = new THREE.SkinnedMesh(g, materiale(i, U)); m.frustumCulled = false; m.castShadow = i !== 1; m.receiveShadow = true; o.add(m); m.updateMatrixWorld(true); m.bind(sk, m.matrixWorld); return m }); this.maglie[1].renderOrder = -1; this.fondi = [1, 2].map((i) => primaIlFondo(this.maglie[i], i, U, sk)); this.quanti = gusci // il pelo per primo e da fuori in dentro: quello coperto non si calcola
    this.piedi = K.zampe.map(() => ({ y: 0 }))
  }
  /** Quanto si vede: da vicino tutti gli strati, poi tanti quanti se ne distinguono sullo schermo; oltre i 22 metri nessuno, e la pelle si gonfia e prende il colore del pelo. */
  lontano(d) { this.dist = d; const n = d > 22 ? 0 : Math.max(3, Math.round(this.gusci * min(1, 0.12 + 3.3 * this.alto / d))); this.U.uNudo.value = liscio(16, 22, d); { const q = this.ci.index.count / 18; this.ci.setDrawRange(0, 18 * Math.round(q * (1 - 0.7 * liscio(20, 34, d)))) } if (n && n !== this.quanti) { this.quanti = n; const h = this.gu.attributes.guscio; for (let i = 0; i < n; i++) h.setX(i, (n - i) / n); h.needsUpdate = true } this.gu.instanceCount = n; this.maglie[1].visible = n > 0; this.o.visible = d < 260 }
  passo(dt) {
    const { ossa: b, forme: { K }, alto } = this; this.t += dt; const t = this.t, v = this.v / alto, passoLungo = 0.46 + 0.11 * v, corre = liscio(1.6, 4, v); this.fase += dt * v / passoLungo; const f = this.fase, q = (y, k) => y + (k - y) * (1 - exp(-dt * 5)), an = lim(v * 1.4, 0, 1)
    this.alzaV = q(this.alzaV, this.alza); this.siedeV = q(this.siedeV, this.siede); const S = this.siedeV
    // il terreno sotto i quattro piedi: il corpo si inclina, le zampe arrivano dove devono
    const fx = sin(this.rotta), fz = -cos(this.rotta), quota = this.quota, y0 = quota(this.x, this.z), P = this.piedi, base = K.zampe.map((z) => { const a = z.piede[0], c = z.piede[2]; return (quota(this.x + (fx * c - fz * a) * alto, this.z + (fz * c + fx * a) * alto) - y0) / alto }), pende = lim((base[0] + base[1] - base[2] - base[3]) / 2 / 0.54, -0.6, 0.6), lato = lim((base[0] + base[2] - base[1] - base[3]) / 2 / 0.3, -0.4, 0.4), medio = (base[0] + base[1] + base[2] + base[3]) / 4
    this.o.position.set(this.x, y0 + medio * alto, this.z); this.o.rotation.set(0, PI - this.rotta, 0)
    { const s = this.peso = (this.peso ?? 0) + (an * 0.034 * sin(f * 2 * PI) - (this.peso ?? 0)) * min(1, dt * 12); b[0].position.x = s } // il peso passa sul lato che appoggia
    const su = 0.012 * an * sin(f * 4 * PI) + 0.045 * corre * abs(sin(f * 2 * PI)), respira = 0.004 * sin(t * 1.5), C = b[0]; C.position.y = 0.62 + su + respira - 0.006 * an - 0.30 * abs(pende) - 0.05 * abs(lato) - 0.30 * S; C.rotation.set(-atan2(pende, 1) * 0.75 - 0.42 * S + 0.03 * an * sin(f * 4 * PI + 1), 0.05 * an * sin(f * 2 * PI), lato * 0.5 + 0.05 * an * sin(f * 2 * PI + 0.6))
    // la testa guarda chi le interessa, e dondola col passo
    let gy = 0.10 * sin(t * 0.5 + this.seme), gp = 0; if (this.guarda) { const dx = this.guarda.x - this.x, dz = this.guarda.z - this.z; gy = lim(-giro(atan2(dx, -dz) - this.rotta), -0.85, 0.85); const l = hypot(dx, dz); gp = lim(-((this.guarda.y ?? y0) + 1.1 - y0 - alto) / max(l, 1), -0.35, 0.3) } this.gy = q(this.gy ?? 0, gy); this.gp = q(this.gp ?? 0, gp)
    const H = b[1]; H.rotation.set(this.gp + 0.05 * an * sin(f * 4 * PI + 2.2) + 0.03 * sin(t * 0.9) - 0.20 * this.alzaV + 0.50 * S + atan2(pende, 1) * 0.4, this.gy, 0.05 * sin(t * 0.7 + this.seme) + 0.16 * this.gioia * sin(t * 6))
    // la proboscide: pende e ondeggia in ritardo sul corpo; alzata fa la esse e soffia
    const sv = this.sv = (this.sv ?? 0) + ((this.gyP ?? 0) - this.gy) * 2.2 - (this.sv ?? 0) * min(1, dt * 3); this.gyP = this.gy; const U = this.alzaV
    for (let i = 0; i < 7; i++) { const o = b[TROMBA + i], u = i / 6, ond = 0.06 + 0.10 * an + 0.12 * this.gioia; o.rotation.set((0.04 + 0.05 * u) * sin(t * 1.1 - i * 0.55 + this.seme) + 0.05 * an * sin(f * 4 * PI - i * 0.6) + U * -(i < 3 ? 0.62 : i < 5 ? 0.30 : -0.28) + (1 - U) * 0.10 * S, 0, ond * sin(t * (1.3 + 1.6 * this.gioia) - i * 0.5) * (0.4 + u) + lim(sv, -0.6, 0.6) * 0.16 * (0.3 + u)) }
    const sbatte = 0.10 + 0.22 * max(0, sin(t * 1.7 + this.seme * 2)) ** 6 + 0.5 * this.spavento + 0.25 * this.gioia * (0.5 + 0.5 * sin(t * 9)); b[ORECCHIE].rotation.set(0, sbatte, 0.25 * sbatte); b[ORECCHIE + 1].rotation.set(0, -sbatte, -0.25 * sbatte)
    b[CODA].rotation.set(-0.5 * this.spavento - 0.1 * an, 0, (0.18 + 0.3 * this.gioia) * sin(t * (2.1 + 4 * this.gioia))); b[CODA + 1].rotation.set(0, 0, 0.3 * sin(t * (2.1 + 4 * this.gioia) - 0.8))
    // le zampe: passo laterale da elefante (dietro, poi davanti dallo stesso lato); il piede resta fermo a terra finché tocca
    C.updateMatrix(); const inv = this.inv ??= new THREE.Matrix4(); inv.copy(C.matrix).invert(); const SF = [0.25, 0.75, 0, 0.5], tocca = 0.74 - 0.18 * corre
    for (let i = 0; i < 4; i++) { const z = K.zampe[i], p = ((f + SF[i]) % 1 + 1) % 1, av = passoLungo * tocca, terra = p < tocca; let dz, alza = 0; if (terra) dz = av * (0.5 - p / tocca); else { const u = (p - tocca) / (1 - tocca); dz = av * (-0.5 + u * u * (3 - 2 * u)); alza = (0.075 + 0.05 * corre) * sin(PI * u) } dz *= an; alza *= an; if (i > 1) dz += 0.20 * S
      const era = P[i].terra; P[i].terra = terra; if (terra && !era && an > 0.3) this.tocca?.(this.x + (fx * (z.piede[2] + dz) - fz * z.piede[0]) * alto, this.z + (fz * (z.piede[2] + dz) + fx * z.piede[0]) * alto, i)
      A.set(z.piede[0], z.piede[1] + base[i] - medio + alza, z.piede[2] + dz).applyMatrix4(inv); const an0 = b[ZAMPE + i * 2].position, dy = A.y - an0.y, dZ = A.z - an0.z, l1 = hypot(z.ginocchio[1] - z.anca[1], z.ginocchio[2] - z.anca[2]), l2 = hypot(z.piede[1] - z.ginocchio[1], z.piede[2] - z.ginocchio[2]), l = lim(hypot(dy, dZ), abs(l1 - l2) + 0.02, (l1 + l2) * 0.9995), dir = atan2(dZ, -dy), s = 1, a1 = acos(lim((l1 * l1 + l * l - l2 * l2) / (2 * l1 * l), -1, 1)), a2 = acos(lim((l1 * l1 + l2 * l2 - l * l) / (2 * l1 * l2), -1, 1)), r1 = atan2(z.ginocchio[2] - z.anca[2], z.anca[1] - z.ginocchio[1]), r2 = atan2(z.piede[2] - z.ginocchio[2], z.ginocchio[1] - z.piede[1]), t1 = dir + s * a1, t2 = t1 - s * (PI - a2)
      b[ZAMPE + i * 2].rotation.set(-(t1 - r1), 0, atan2(A.x - an0.x - (z.piede[0] - z.anca[0]), -dy) ); b[ZAMPE + i * 2 + 1].rotation.set(-((t2 - t1) - (r2 - r1)), 0, 0); b[PIEDI + i].rotation.set(-atan2(pende, 1) + (terra || !an ? 0 : 0.5 * an * sin(PI * (p - tocca) / (1 - tocca))) - C.rotation.x + (t1 - r1) + ((t2 - t1) - (r2 - r1)), 0, 0); { const F = b[PIEDI + i], carico = terra ? 0.35 + 0.65 * an * sin(PI * lim(p / tocca, 0, 1)) : 0, k = this.carichi ??= [0, 0, 0, 0]; k[i] += (carico - k[i]) * min(1, dt * 14); F.scale.set(1 + 0.085 * k[i], 1 - 0.13 * k[i], 1 + 0.075 * k[i]) } } // la pianta resta piatta sulla neve, e quando si alza pende un poco
    { const s = (t * 0.27 + this.seme * 0.37) % 1, batte = s < 0.045 ? sin(PI * s / 0.045) : 0, U = this.U.uChiusi; U.value = max(batte, U.value + ((this.dorme ? 1 : 0) - U.value) * min(1, dt * 4)) }
    this.U.uVento.value.w = t * 3
  }
  /** Dov'è la punta della proboscide, nel mondo. */
  punta(v = V()) { this.o.updateMatrixWorld(); return v.set(0, -0.05, 0.05).applyMatrix4(this.ossa[TROMBA + 6].matrixWorld) }
  butta() { this.o.removeFromParent(); for (const m of [...this.maglie, ...this.fondi]) m.material.dispose(); this.gu.dispose(); this.ci.dispose(); this.sk.dispose() }
}
/** Il verso dei cuccioli: due note di trombetta e un soffio. */
export function voceCucciolo(R, forte = 1, f = 520) { const s = R.A?.suono; s?.nota?.(f, 0.16, 0.10 * forte); s?.nota?.(f * 1.5, 0.34, 0.12 * forte, 0.10); s?.nota?.(f * 1.36, 0.22, 0.07 * forte, 0.36); if (s?.buf) s.soffio(s.buf, 'bandpass', 1200, 0.06 * forte, 0.4) }
