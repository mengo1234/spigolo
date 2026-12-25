// Le funi. Quella portante-traente è un anello solo che gira davvero: i trefoli scorrono alla velocità della linea, la fune fa un angolo a ogni
// morsa (dritta fra un carico e l'altro, com'è una fune tesa) e vibra dopo che una morsa ha passato i rulli. Tutto in metri di fune, così ruote,
// pulegge, morse e veicoli vanno insieme (impianti.js dice a che punto è il giro). Una fune da 5 cm vista da lontano sarebbe più sottile di un
// punto e verrebbe tratteggiata: resta larga un punto e intanto si fa trasparente di quanto è più sottile davvero. Vicino all'occhio c'è un pezzo
// coi sei trefoli in rilievo («treccia»).
import * as THREE from 'three'
import { MISURE } from './misure.js'

export const RF = 0.027 // raggio della fune portante-traente (54 mm)
const LAY = 0.4, ZONA = 2.3 // passo dell'elica dei trefoli; mezza rulliera: lì la fune posa sulle ruote e non fa angoli
const vista = new THREE.Vector4(), alto = { value: 1600 }, via = { value: 1500 }

/** I trefoli e i fili disegnati sulla superficie: φ è il giro attorno alla fune, `metri` la posizione sulla fune (gira con lei). Svaniscono prima di diventare più fini di un punto. */
const TREFOLI = `
  float hF(float n){ return fract(sin(n*91.7+4.1)*43758.5453); }
  float nF(float x){ float i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(hF(i),hF(i+1.),f); }`
const FUNE_COLORE = `
  float giri=vArco/${LAY.toFixed(2)}, ph=6.*(vGiro+giri), lt=fwidth(ph), fT=1.-smoothstep(.25,.8,lt), tr=fract(ph+.5)-.5, conca=smoothstep(.22,.5,abs(tr));
  float fili=vGiro*30.-giri*11., lF=fwidth(fili), fF=1.-smoothstep(.2,.6,lF), fl=abs(fract(fili)-.5);
  float unto=smoothstep(.35,.75,nF(vArco*.37)), umido=nF(vArco*5.3);
  diffuseColor.rgb*=mix(vec3(1.),vec3(.5,.47,.42),unto*.55)*(.92+.16*umido);
  diffuseColor.rgb*=1.-(conca*.72)*fT-.28*(1.-fT); diffuseColor.rgb*=1.-.3*smoothstep(.25,.5,fl)*fF*fT;
  float brina=smoothstep(.62,.9,nF(floor(vArco/37.)*7.3)+uQuota)*smoothstep(.25,.7,nF(vArco*1.9)+.35)*smoothstep(-.25,.65,vSu+.35*(nF(vArco*23.+vGiro*9.)-.5)); brina*=1.-.45*conca*fT;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.9,.96),brina);`

/** Il materiale delle funi di un impianto. `stato` = { corda, metri, passo, fase: [su, giù], quota, pezzo } lo aggiorna impianti.js a ogni passo. */
export function materialeFune(base, punti = 1.35) {
  const m = base.clone(); m.transparent = true; m.map = null
  const st = (m.userData.stato = { corda: { value: 0 }, arco: { value: 0 }, passo: { value: 1e6 }, fase: { value: new THREE.Vector2() }, quota: { value: 0 }, pezzo: { value: new THREE.Vector4(0, 0, 0, 0) } })
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uAlto: alto, uVia: via, uCorda: st.corda, uArco: st.arco, uPasso: st.passo, uFase: st.fase, uQuota: st.quota, uPezzo: st.pezzo })
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute float raggio; attribute vec3 tang; attribute vec4 filo; attribute vec2 giroF; uniform float uAlto,uVia,uCorda,uArco,uPasso; uniform vec2 uFase; varying float vPiena,vArco,vGiro,vSu,vS,vLato; varying vec3 vTan;`)
      .replace('#include <begin_vertex>', `vec3 transformed=position; float arco=giroF.x; vS=filo.x; vLato=filo.y;
        if(abs(filo.y)>.5){ // filo: metro della linea, verso, distanza dagli appoggi prima e dopo; tang.y porta la freccia in fondo
          float su=step(0.,filo.y), q=mod(filo.x-mix(uFase.y+(-uCorda),uFase.x+uCorda,su),uPasso), g=q<uPasso*.5?-q:uPasso-q, da=filo.z, dp=filo.w;
          if(abs(g)<1.55&&min(da+g,dp-g)>${ZONA.toFixed(1)}){ transformed+=tang*g*(su*2.-1.); da+=g; dp-=g; q=0.; arco+=g*(su*2.-1.); vS+=g; }
          float a=max(0.,min(q,da-${ZONA.toFixed(1)})), b=max(0.,min(uPasso-q,dp-${ZONA.toFixed(1)})), L=da+dp, arcoTeso=a*b/(.25*uPasso*uPasso);
          float dietro=su>.5?mod(uPasso-q+da,uPasso):mod(q+dp,uPasso); // quanto ha già fatto la morsa che ha appena passato il pilone
          transformed.y+=giroF.y*a*b+.014*arcoTeso*exp(-dietro*.16)*sin(dietro*3.1+filo.x*.35)*smoothstep(${ZONA.toFixed(1)},9.,min(da,dp));
        }
        { float lontano=-(modelViewMatrix*vec4(transformed,1.)).z, punto=2.*max(lontano,0.)/(projectionMatrix[1][1]*uAlto);
          vPiena=pow(clamp(raggio/max(punto*${(punti / 2).toFixed(3)},1e-5),0.,1.),.8)*(1.-smoothstep(uVia*.45,uVia,lontano));
          transformed+=normal*max(raggio,punto*${(punti / 2).toFixed(3)}); vArco=arco-uArco; vGiro=uv.y; vSu=normal.y; vTan=normalMatrix*tang; }`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vPiena,vArco,vGiro,vSu,vS,vLato; varying vec3 vTan; uniform float uQuota; uniform vec4 uPezzo; ${TREFOLI}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\nif(uPezzo.z>0.&&vLato*uPezzo.y>.1&&abs(vS-uPezzo.x)<uPezzo.z) discard;\n${FUNE_COLORE}\ndiffuseColor.a*=vPiena; if(diffuseColor.a<.015) discard;`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(roughnessFactor,.2,unto*.8),.9,brina);').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor*=1.-brina;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{ vec3 tt=normalize(vTan), gg=cross(normal,tt); normal=normalize(normal+fT*(gg*.94+tt*.34)*sign(tr)*smoothstep(.08,.5,abs(tr))*1.25*(1.-.6*brina)); }')
  }
  m.customProgramCacheKey = () => 'fune-viva' + punti
  return m
}

/** Maglie di fune da una o più spezzate. Ogni punto: { p, s, lato (+1 sale, −1 scende, più piccolo in stazione, 0 sulla puleggia), da, dp (metri dall'appoggio prima e dopo), k (freccia) }. */
export function fune(punti, materiale, raggio = RF, ogni = 160, lati = 6) {
  const t = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), su = new THREE.Vector3(0, 1, 0), N = punti.length, lungo = [0], fuori = []
  for (let i = 1; i < N; i++) { const A = punti[i - 1], B = punti[i]; lungo.push(lungo[i - 1] + (A.lato && A.lato * B.lato > 0 ? Math.abs(B.s - A.s) : B.p.distanceTo(A.p))) } // in metri di linea, come i veicoli: così i trefoli non scivolano sotto le morse
  for (let da = 0; da < N - 1; da += ogni) {
    const fine = Math.min(N - 1, da + ogni), n = (fine - da + 1) * (lati + 1), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), tan = new Float32Array(n * 3), filo = new Float32Array(n * 4), giro = new Float32Array(n * 2), idx = []
    for (let i = da, v = 0; i <= fine; i++) {
      const q = punti[i], ch = q.chiudi; t.subVectors(ch?.[1] ?? punti[Math.min(N - 1, i + 1)].p, ch?.[0] ?? punti[Math.max(0, i - 1)].p).normalize(); a.crossVectors(t, su).normalize(); b.crossVectors(a, t)
      for (let k = 0; k <= lati; k++, v++) {
        const g = k / lati * Math.PI * 2, c = Math.cos(g), s = Math.sin(g)
        pos.set([q.p.x, q.p.y, q.p.z], v * 3); nor.set([a.x * c + b.x * s, a.y * c + b.y * s, a.z * c + b.z * s], v * 3); uv.set([lungo[i], k / lati], v * 2); tan.set([t.x, t.y, t.z], v * 3)
        filo.set([q.s ?? 0, q.lato ?? 0, q.da ?? 0, q.dp ?? 0], v * 4); giro.set([lungo[i], q.k ?? 0], v * 2)
      }
    }
    for (let i = 0; i < fine - da; i++) for (let k = 0; k < lati; k++) { const q = i * (lati + 1) + k, w = q + lati + 1; idx.push(q, w, q + 1, w, w + 1, q + 1) }
    const g = new THREE.BufferGeometry()
    for (const [nome, v, k] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['tang', tan, 3], ['filo', filo, 4], ['giroF', giro, 2], ['raggio', new Float32Array(n).fill(raggio), 1]]) g.setAttribute(nome, new THREE.BufferAttribute(v, k))
    g.setIndex(idx); g.computeBoundingSphere(); g.boundingSphere.radius += 1.5
    const o = new THREE.Mesh(g, materiale); o.matrixAutoUpdate = false; o.onBeforeRender = (r) => { r.getCurrentViewport(vista); alto.value = vista.w; via.value = MISURE.funeVia }; fuori.push(o)
  }
  return fuori
}

/** Tutte le funi di un impianto. `imp`: L, punto, quota, giro, sostegni [[s, quota]…], freccia(l), cala(s) (quanto la fune scende sotto le morse aperte in stazione); capi: dove c'è la puleggia. */
export function corde(imp, materiale, DIST, { valle = true, monte = true } = {}) {
  const da = valle ? 3.4 : 0, a = monte ? imp.L - 3.4 : imp.L, S = imp.sostegni, passi = [da, a]
  for (let s = da + 3; s < a - 1; s += 3) passi.push(s)
  for (const c of imp.curve) if (c) for (let k = -3; k <= 3; k++) { const s = c.s + c.w * k / 3; if (s > da && s < a) passi.push(s) }
  const fitti = passi.sort((p, q) => p - q).filter((s, i, t) => !i || s - t[i - 1] > 0.3), y = (s) => imp.quota(s) - imp.cala(s)
  const punto = (s, lato, q = s) => { const [x, z] = imp.punto(s), g = imp.giro(Math.min(imp.L, Math.max(0, s))); return new THREE.Vector3(x + Math.cos(g) * lato, y(q), z - Math.sin(g) * lato) }
  const nodo = (s, lato) => { let i = 0; while (i < S.length - 2 && s > S[i + 1][0]) i++; const p = S[i][0], q = S[i + 1][0], viva = s > 13 && s < imp.L - 13, l = q - p; return { p: punto(s, lato * DIST), s, lato: viva ? lato : lato * 0.4, da: s - p, dp: q - s, k: viva ? 4 * imp.freccia(l) / (l * l) : 0 } }
  const sali = fitti.map((s) => nodo(s, 1)), scendi = [...fitti].reverse().map((s) => nodo(s, -1)), arco = (c, v) => { const q = []; for (let k = 1; k < 14; k++) { const g = Math.PI * k / 14; q.push({ p: punto(c + v * DIST * Math.sin(g), v * DIST * Math.cos(g), c) }) } return q }
  const semi = Math.PI * DIST; imp.arcoDi = (s, lato) => (monte ? (lato > 0 ? s - da : a - da + semi + a - s) : lato < 0 ? a - s : valle ? a - da + semi + s - da : s - da)
  if (!valle || !monte) return [...fune(monte ? [...sali, ...arco(a, 1), ...scendi] : valle ? [...scendi, ...arco(da, -1), ...sali] : sali, materiale), ...(valle || monte ? [] : fune(scendi, materiale))]
  const giro = [...sali, ...arco(a, 1), ...scendi, ...arco(da, -1)], capo = { ...giro[0], chiudi: [giro.at(-1).p, giro[1].p] }; giro[0] = capo; giro.push(capo) // chiusa: i due capi hanno la stessa direzione
  return fune(giro, materiale)
}

/** Il cavo dei comandi e della terra, teso sopra le teste dei piloni: sta fermo e non porta niente. */
export function cavoAlto(imp, materiale, su = 1.77) {
  const a = imp.pali[0]?.[0], b = imp.pali.at(-1)?.[0]; if (!(b - a > 5)) return []
  const q = [], teste = imp.pali.map(([s]) => s); for (let i = 0; i + 1 < teste.length; i++) { const l = teste[i + 1] - teste[i], n = Math.max(3, Math.ceil(l / 9)), y0 = imp.quota(teste[i]), y1 = imp.quota(teste[i + 1]); for (let k = i ? 1 : 0; k <= n; k++) { const t = k / n, [x, z] = imp.punto(teste[i] + l * t); q.push({ p: new THREE.Vector3(x, y0 + (y1 - y0) * t + su - Math.min(4, l * 0.02) * 4 * t * (1 - t), z) }) } }
  return fune(q, materiale, 0.012, 160, 4)
}

// ───────── La treccia: dieci metri di fune coi trefoli in rilievo, attorno al punto più vicino all'occhio
const ANELLI = 288, MEZZA = 5, PUNTI = 33, SPICCHI = [-30, -13, 13]
export class Treccia {
  constructor(base) {
    const n = SPICCHI.length * 6, pos = new Float32Array((ANELLI + 1) * (n + 1) * 3), idx = []
    for (let i = 0, v = 0; i <= ANELLI; i++) for (let k = 0; k <= n; k++, v++) { const j = k % n, st = Math.floor(j / 3), psi = SPICCHI[j % 3]; pos.set([i / ANELLI, (st * 60 + psi + (k === n ? 360 : 0)) / 360, psi / 30], v * 3) }
    for (let i = 0; i < ANELLI; i++) for (let k = 0; k < n; k++) { const q = i * (n + 1) + k, w = q + n + 1; idx.push(q, w, q + 1, w, w + 1, q + 1) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(pos.length), 3)); g.setIndex(idx)
    const m = base.clone(); m.map = null; this.u = { uY: { value: new Float32Array(PUNTI) }, uD: { value: new THREE.Vector3() }, uArco: { value: 0 }, uVero: { value: 0 }, uRilievo: { value: 1 }, uQuota: { value: 0 } }
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, this.u)
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
        uniform float uY[${PUNTI}],uArco,uVero,uRilievo; uniform vec3 uD; varying float vArco,vGiro,vSu; varying vec3 vTan;
        float quotaT(float t){ float q=clamp(t,0.,.9999)*${(PUNTI - 1).toFixed(1)}; int i=int(q); return mix(uY[i],uY[i+1],q-float(i)); }`)
        .replace('#include <beginnormal_vertex>', `float tT=position.x, mT=(tT*2.-1.)*${MEZZA.toFixed(1)}; vArco=uVero+mT-uArco;
          vec3 aT=normalize(vec3(uD.x,(quotaT(min(1.,tT+.016))-quotaT(max(0.,tT-.016)))/(${(2 * MEZZA).toFixed(1)}*(min(1.,tT+.016)-max(0.,tT-.016))),uD.z)), lT=normalize(cross(aT,vec3(0.,1.,0.))), sT=cross(lT,aT);
          float gT=(position.y-vArco/${LAY.toFixed(2)})*6.2831853, bordo=uRilievo*smoothstep(0.,.1,min(tT,1.-tT)), psi=position.z*.5235988, rT=${RF}*mix(1.,.667*cos(psi)+sqrt(max(0.,.1111-.4444*sin(psi)*sin(psi))),bordo);
          vec3 nT=lT*cos(gT)+sT*sin(gT); vGiro=position.y-vArco/${LAY.toFixed(2)}; vSu=nT.y; vTan=normalMatrix*aT; vec3 objectNormal=normalize(nT);`)
        .replace('#include <begin_vertex>', 'vec3 transformed=vec3(uD.x*mT,quotaT(tT),uD.z*mT)+nT*rT;')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vArco,vGiro,vSu; varying vec3 vTan; uniform float uQuota; ${TREFOLI}`).replace('#include <color_fragment>', `#include <color_fragment>\n${FUNE_COLORE}`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(roughnessFactor,.2,unto*.8),.9,brina);').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor*=1.-brina;')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{ vec3 tt=normalize(vTan), gg=cross(normal,tt); normal=normalize(normal+(gg*.94+tt*.34)*sign(tr)*smoothstep(.08,.5,abs(tr))*1.25*(1.-.6*brina)); }')
    }
    m.customProgramCacheKey = () => 'treccia'
    this.o = new THREE.Mesh(g, m); this.o.frustumCulled = false; this.o.visible = false
  }
  /** Posa la treccia sulla fune `lato` di `imp` attorno al metro s; `quota(s)` è la quota viva, `arco` i metri di fune passati. */
  posa(imp, s, lato, DIST, quota, dist) {
    const g = imp.giro(s), [x, z] = imp.punto(s), y0 = quota(s), u = this.u; this.o.visible = true; this.o.position.set(x + Math.cos(g) * DIST * lato, y0, z - Math.sin(g) * DIST * lato)
    for (let i = 0; i < PUNTI; i++) u.uY.value[i] = quota(s + lato * (i / (PUNTI - 1) * 2 - 1) * MEZZA) - y0
    u.uD.value.set(Math.sin(g) * lato, 0, Math.cos(g) * lato); u.uRilievo.value = 1 - THREE.MathUtils.smoothstep(dist, MISURE.treccia * 0.55, MISURE.treccia); return MEZZA - 0.03
  }
}
export const MEZZA_TRECCIA = MEZZA

/** Di quanto la fune è più su della curva media nel punto s: dritta fra una morsa e l'altra, e trema dietro a quella che ha appena passato il pilone (gli stessi conti dello shader). */
export function teso(imp, s, lato) {
  const S = imp.sostegni, h = imp.passoMorse; if (s < 13 || s > imp.L - 13 || !h) return 0
  let i = 0; while (i < S.length - 2 && s > S[i + 1][0]) i++
  const l = S[i + 1][0] - S[i][0], da = s - S[i][0], dp = S[i + 1][0] - s, q = (((lato > 0 ? s - imp.fasi[0] - imp.corda : s - imp.fasi[1] + imp.corda) % h) + h) % h
  const a = Math.max(0, Math.min(q, da - ZONA)), b = Math.max(0, Math.min(h - q, dp - ZONA)), dietro = lato > 0 ? (h - q + da) % h : (q + dp) % h, m = Math.min(da, dp)
  return 4 * imp.freccia(l) / (l * l) * a * b + 0.014 * a * b / (0.25 * h * h) * Math.exp(-dietro * 0.16) * Math.sin(dietro * 3.1 + s * 0.35) * THREE.MathUtils.smoothstep(m, ZONA, 9)
}
