// I disegni degli edifici, tutti nostri (nessuna immagine copiata): le trame dei muri vengono da strumenti/muri.py, qui si fanno le stanze
// dietro ai vetri, le tende, gli intagli dei balconi, i rami d'abete, le lavagne e le scritte. E i pochi materiali che li usano:
// uno solo ("muratura") per legni, pietre, tinte, metalli e neve, così un rifugio intero costa una manciata di disegni.
import { nomeRifugio } from './insegne.js'
import * as THREE from 'three'
import { aggancia } from './luce.js'

import { ADESSO, fissa } from './edifici-livelli.js'
import { caso, TAVOLE, STRATI, FOGLI, CASELLE, STAMPA, ritaglio } from './disegni-misure.js'
export { caso, TAVOLE, STRATI, CASELLE, ritaglio }
const PI = Math.PI, tela = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c }
/** Il tempo delle bandiere e del fumo: lo porta avanti chi si disegna. */
export const TEMPO = { value: 0 }

// ───────── Le trame dei muri: due pile di fogli (colore; rilievo con l'ombra delle fessure) che arrivano dal lavoratore, uno per volta
/** Il colore medio di ogni foglio, in luce lineare: si vede finché il foglio non è arrivato. */
const MEDIE = [[0.53, 0.39, 0.26], [0.443, 0.384, 0.311], [0.258, 0.229, 0.19], [0.83, 0.812, 0.768], [0.381, 0.352, 0.3], [0.54, 0.409, 0.279], [0.325, 0.209, 0.115], [0.349, 0.32, 0.273]]
let trame = null
const pila = (colore) => {
  const strati = [], LATO = fissa(), t = new THREE.DataArrayTexture({ BYTES_PER_ELEMENT: 1, subarray: (a) => strati[a / (LATO * LATO * 4)] }, LATO, LATO, FOGLI.length)
  t.format = THREE.RGBAFormat; if (colore) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = ADESSO.filtro; t.userData.strati = strati; return t
}
const leTrame = () => (trame ??= { colori: pila(true), rilievi: pila(false), pronti: { value: 0 } })
/** Un foglio appena arrivato: `k` nell'ordine di FOGLI. Sulla scheda grafica ne va uno per volta. */
export function foglioArrivato(k, colore, rilievo) {
  const T = leTrame(); for (const [t, d] of [[T.colori, colore], [T.rilievi, rilievo]]) { t.userData.strati[k] = d; t.addLayerUpdate(k); t.needsUpdate = true }
  T.pronti.value = k + 1
}

/** Rumore a celle che si richiude ai bordi. */
function rumore(seme) { const G = new Float32Array(4096); for (let i = 0; i < 4096; i++) G[i] = caso(i * 1.37 + seme); return (x, y, n) => { x *= n; y *= n; const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, A = a * a * (3 - 2 * a), B = b * b * (3 - 2 * b), g = (p, q) => G[((((p % n) + n) % n) * 57 + (((q % n) + n) % n) * 131) & 4095]; return (g(i, j) * (1 - A) + g(i + 1, j) * A) * (1 - B) + (g(i, j + 1) * (1 - A) + g(i + 1, j + 1) * A) * B } }

// ───────── Materiali che si portano dietro il loro pezzo di shader
/** ombre.js fa di ogni materiale una copia con la neve e l'ombra negli angoli: qui la copia tiene anche `opera`, che scrive dopo. */
function conOpera(m, nome, opera) {
  m.clone = () => {
    const c = THREE.MeshStandardMaterial.prototype.clone.call(m); let f = null, k = null
    Object.defineProperty(c, 'onBeforeCompile', { configurable: true, get: () => (s, r) => { f?.(s, r); opera(s); aggancia(c, s) }, set: (v) => { f = v } })
    Object.defineProperty(c, 'customProgramCacheKey', { configurable: true, get: () => () => (k?.() ?? '') + nome, set: (v) => { k = v } })
    return c
  }
  return m
}
const sost = (s, dove, che) => s.replace(dove, () => che)
export function muratura() {
  const sporco = `${ADESSO.sporco}.`, crosta = `${ADESSO.crosta}.`
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 })
  return conOpera(m, 'muratura', (s) => {
    const T = leTrame(); s.uniforms.tavole = { value: T.colori }; s.uniforms.rilievi = { value: T.rilievi }; s.uniforms.fogliPronti = T.pronti; s.uniforms.tempo = TEMPO
    s.vertexShader = sost(sost(sost(s.vertexShader, '#include <common>', '#include <common>\nattribute float strato; varying vec2 vUvM; varying float vStr; uniform float tempo;'),
      '#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        vUvM=uv; vStr=strato; float ondaM=0., vento=0.;
        if(strato>7.5&&strato<8.5){ float f=uv.x*3.1-tempo*5.2+uv.y; vento=min(1.,uv.x*1.3); ondaM=vento*(.13*sin(f)+.05*sin(f*2.3+1.7)); objectNormal=normalize(objectNormal+vec3(cos(f)*.42*vento,0.,0.)*sign(objectNormal.z+.001)); }`),
      '#include <begin_vertex>', '#include <begin_vertex>\nif(vento>0.){ transformed.z+=ondaM; transformed.y-=.05*vento*(1.+sin(tempo*2.1+uv.y)); }')
    let f = sost(s.fragmentShader, '#include <common>', `#include <common>
      #define DI_LEGNO (st==0||st==1||st==5||st==10||st==11||st==13)
      uniform sampler2DArray tavole, rilievi; varying vec2 vUvM; varying float vStr; uniform float tempo;
      uniform int fogliPronti; const vec3 MEDIE[8]=vec3[8](${MEDIE.map((m) => `vec3(${m.map((v) => v.toFixed(3))})`)});
      const int FO[16]=int[16](0,1,2,3,4,-1,-1,-1,-1,-1,5,6,7,-1,-1,-1); // quale foglio per ogni strato
      const float RUV[16]=float[16](.8,.86,.93,.93,.9,.78,.42,.93,.85,.5,.8,.84,.92,.9,.05,.8); const float MET[16]=float[16](0.,0.,0.,0.,0.,0.,.55,0.,0.,0.,0.,0.,0.,0.,0.,0.);
      vec3 fossetta(vec2 u){ vec2 g=vec2(u.x*8.,(u.y-.028)/.027); if(u.x>1.5||g.y<0.||g.y>3.) return vec3(0.); g.x+=.5*mod(floor(g.y),2.); vec2 c=fract(g)-.5; return vec3(c,1.-smoothstep(.26,.44,length(c))); } // i tondi pressati nel vetro del boccale`)
    f = sost(f, '#include <map_fragment>', `int st=int(vStr+.5), fo=FO[st]; float lungi=length(vViewPosition); bool legnoso=st==0||st==10; vec3 rnm=vec3(.5,.5,1.);
      { vec3 dis=texture(tavole,vec3(vUvM,float(max(fo,0)))).rgb, ril=texture(rilievi,vec3(vUvM,float(max(fo,0)))).rgb; if(fo>=fogliPronti) dis=MEDIE[max(fo,0)]; else if(fo>=0) rnm=ril; if(fo>=0){ if(legnoso){ float gl=dot(dis,vec3(.35,.5,.15)); dis=mix(vec3(gl)*vec3(1.1,1.,.86),dis,.5); } diffuseColor.rgb*=dis*mix(.42,1.,smoothstep(.1,.75,rnm.b)); } }`)
    f = sost(f, '#include <color_fragment>', `#include <color_fragment>
      if(lungi<6.&&fo>=0){ float qv=1.-smoothstep(1.,6.,lungi), gr=legnoso?in3(vec3(vUvM.x*24.,vUvM.y*430.,3.)):in3(vPm*85.); diffuseColor.rgb*=1.+qv*(gr-.5)*(legnoso?.2:st==3?.07:.14); } // da un metro si vede la fibra
      if(st==0){ // ogni fila ha il suo tono (quello di ogni asse lo dà pezzi.js, giunta per giunta), e il legno vecchio perde un po' di colore
        float asse=floor(vUvM.y*${TAVOLE}.), ta=fract(sin(asse*12.9898)*43758.5453); diffuseColor.rgb*=.74+.52*ta;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.3,.5,.2)))*vec3(1.05,1.,.93),.12+.5*ta*ta*ta); }
      if(st==13){ // la tela: fili di trama e ordito, cuciture lungo le stecche (x = quanto dista la cucitura) e orlo (y = quanto dista il fondo)
        vec2 fw=fwidth(vUvM)*430.; float fili=(in3(vec3(vUvM.x*20.,vUvM.y*430.,1.))-.5)*(1.-smoothstep(.3,.9,fw.y))+(in3(vec3(vUvM.x*430.,vUvM.y*20.,9.))-.5)*(1.-smoothstep(.3,.9,fw.x)), cuc=min(abs(vUvM.x),abs(vUvM.y));
        diffuseColor.rgb*=1.+.1*fili; diffuseColor.rgb*=.9+.1*smoothstep(.0,.05,cuc); diffuseColor.rgb*=.9+.16*in3(vPm*vec3(5.,1.3,5.)); // dove è doppia passa meno luce; aloni di pioggia
        float px=fwidth(cuc)+1e-5, filo=1.-smoothstep(.0009,.0009+px,abs(cuc-.017)), lungo=abs(vUvM.x)<abs(vUvM.y)?vUvM.y:vUvM.x; diffuseColor.rgb*=1.-.24*filo*smoothstep(.2,.4,abs(fract(lungo*190.)-.5)*2.)*(1.-smoothstep(.004,.012,fwidth(lungo)*3.)); }
      if(st==14){ // vetro pieno: al centro la birra è fonda, verso il bordo si schiarisce e il vetro fa il filo scuro
        float nv=clamp(dot(normalize(vNm),normalize(cameraPosition-vPm)),0.,1.), alto=vUvM.y; vec3 c=diffuseColor.rgb, fo3=fossetta(vUvM);
        c*=mix(vec3(1.7,1.6,1.5),vec3(1.02,.86,.62),smoothstep(.15,.95,nv)); c*=mix(.42,1.,smoothstep(.04,.34,nv)); c*=.82+.5*smoothstep(.0,.13,alto);
        c*=1.+fo3.z*(-1.3*fo3.y-.7*fo3.x); 
        if(lungi<4.){ float n=vUvM.x*26., col=floor(n), rr=ih(vec3(col,3.,7.)); vec2 b=vec2(fract(n)-.5,(alto*150.-tempo*(.5+rr))); float ce=floor(b.y), h2=ih(vec3(col,ce,1.)); float d=length(vec2(b.x*1.1+.5*(h2-.5),fract(b.y)-.5)); c+=(c*.9+vec3(.03,.025,.015))*step(.74,h2)*(1.-smoothstep(.06+.1*h2,.14+.12*h2,d))*(1.-smoothstep(2.,4.,lungi)); }
        diffuseColor.rgb=mix(vec3(.5,.58,.6)*(.35+.65*nv),c,smoothstep(.008,.013,alto)); }
      if(st==15&&lungi<5.){ vec2 us=vUvM; float bo=in3(vec3(us*520.,2.)), gr=in3(vec3(us*170.,5.)); diffuseColor.rgb*=.86+.16*bo+.1*gr-.22*smoothstep(.72,.95,gr*.6+bo*.4); }
      ${f.includes('vAO') ? `if(legnoso){ float esp=smoothstep(.4,1.,vAO)*smoothstep(.15,.85,in3(vPm*vec3(.8,1.7,.8))*.6+in3(vPm*vec3(3.,6.,3.))*.4); diffuseColor.rgb=mix(diffuseColor.rgb, (vec3(dot(diffuseColor.rgb,vec3(.34,.42,.24)))*1.12+.012)*vec3(1.03,1.,.95), .62*esp); }` : ''} // dove prende sole e pioggia il larice ingrigisce
      ${f.includes('vAO') ? `if(fo>=0&&lungi<${sporco}){ // le pareti si sporcano: colature sotto gronde e davanzali, schizzi e umido al piede del muro
        float par=(1.-smoothstep(.35,.7,abs(vNm.y)))*(1.-smoothstep(${sporco}*.5,${sporco},lungi)), corre=(vPm.x+vPm.z*.83)*(3.6+2.*in3(vec3(vPm.xz*.23,2.))), riga=in3(vec3(corre,vPm.y*.62,vPm.x-vPm.z))*.72+in3(vec3(corre*2.7,vPm.y*1.1,5.))*.28, cola=smoothstep(.58,.9,riga)*(.25+.75*in3(vPm*.9))*(.3+.7*(1.-smoothstep(.55,.95,vAO))); // più forti dove si è al riparo di una gronda o di un davanzale: di lì l'acqua cola
        float umido=(1.-smoothstep(.5,.95,vAO))*(.45+.55*in3(vPm*vec3(2.6,1.1,2.6)));
        diffuseColor.rgb*=mix(vec3(1.),st==3?vec3(.76,.735,.69):vec3(.66,.63,.6),par*cola)*(st==3?.84+.2*in3(vPm*.8)*in3(vPm*3.1+4.):1.); diffuseColor.rgb*=mix(vec3(1.),st==3?vec3(.74,.69,.6):vec3(.62,.57,.52),par*umido*.85); }` : ''}`)
    if (f.includes('vAO')) f = f.replace(/posata\*=vColor\.a;/, 'posata*=vColor.a*smoothstep(.5,.8,vAO);') // sotto le gronde la neve non arriva
    f = sost(f, '#include <roughnessmap_fragment>', 'float roughnessFactor=RUV[st];'); f = sost(f, '#include <metalnessmap_fragment>', 'float metalnessFactor=MET[st];')
    f = sost(f, '#include <emissivemap_fragment>', 'if(st==9) totalEmissiveRadiance+=vColor.rgb*1.15;')
    // la neve al sole rimanda la luce in su, sulle pareti in ombra: così la pietra e le assi si leggono anche dietro casa
    f = sost(f, '#include <aomap_fragment>', `{ vec3 nW=inverseTransformDirection(normal,viewMatrix); float su=.5-.5*nW.y; reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.95,.88)*(.05+.42*su*su)${f.includes('vAO') ? '*smoothstep(.2,1.,vAO)' : ''}; }
      if(st==14) reflectedLight.indirectDiffuse+=diffuseColor.rgb*.42;
      #if NUM_DIR_LIGHTS > 0
        if(st==13) reflectedLight.directDiffuse+=diffuseColor.rgb*directionalLights[0].color*max(0.,-dot(normal,directionalLights[0].direction))*.075${f.includes('vAO') ? '*vAO' : ''}; // contro sole la tela si accende
      #endif\n#include <aomap_fragment>`)
    f = sost(f, '#include <normal_fragment_maps>', `{ vec3 rn=vec3(rnm.xy*2.-1.,0.); rn.z=sqrt(max(.05,1.-dot(rn.xy,rn.xy))); vec3 q0=dFdx(-vViewPosition), q1=dFdy(-vViewPosition); vec2 s0=dFdx(vUvM), s1=dFdy(vUvM);
      if(fo>=0){ vec3 a=cross(q1,normal), b=cross(normal,q0), T=a*s0.x+b*s1.x, B=a*s0.y+b*s1.y; float dd=max(dot(T,T),dot(B,B)); if(dd>0.){ dd=inversesqrt(dd); normal=normalize(T*dd*rn.x+B*dd*rn.y+normal*rn.z); } }
      if(st==3&&lungi<11.){ // l'intonaco passato a mano: onde larghe della cazzuola e grana di sabbia
        float qi=1.-smoothstep(4.,11.,lungi), hi=.0075*in3(vPm*vec3(5.,8.,5.))+.0034*in3(vPm*21.)+(lungi<4.?.0011*in3(vPm*95.):0.); vec3 r3=cross(q1,normal), r4=cross(normal,q0); float di=dot(q0,r3);
        vec3 gi=sign(di)*(dFdx(hi)*r3+dFdy(hi)*r4); float li=abs(di)*.5, lh=length(gi); if(lh>li) gi*=li/lh; normal=normalize(abs(di)*normal-qi*gi); }
      if(st>=13&&lungi<14.){ float hh;
        if(st==13){ float cu=min(abs(vUvM.x),abs(vUvM.y)); hh=(1.-smoothstep(5.,14.,lungi))*(.012*in3(vPm*vec3(6.,2.,6.))+.0022*in3(vPm*vec3(17.,7.,17.)))+(1.-smoothstep(1.5,4.,lungi))*.0008*smoothstep(.028,.016,cu); } // grinze, ribattuta, trama
        else if(st==14) hh=-.0028*fossetta(vUvM).z; else hh=.0022*in3(vec3(vUvM*170.,5.))+.0007*in3(vec3(vUvM*520.,2.));
        vec3 r5=cross(q1,normal), r6=cross(normal,q0); float d5=dot(q0,r5); vec3 g5=sign(d5)*(dFdx(hh)*r5+dFdy(hh)*r6); float l5=abs(d5)*.7, m5=length(g5); if(m5>l5) g5*=l5/m5; normal=normalize(abs(d5)*normal-g5); }
      if(st==7&&lungi<${crosta}){ // la neve vera non è liscia: gobbe del vento, crosta, grani
        float qn=1.-smoothstep(${crosta}*.35,${crosta},lungi), hn=.05*in3(vPm*1.6)+.011*(1.-smoothstep(6.,15.,lungi))*in3(vPm*6.)+(lungi<8.?.003*in3(vPm*30.):0.); vec3 r1=cross(q1,normal), r2=cross(normal,q0); float de=dot(q0,r1);
        vec3 gr2=sign(de)*(dFdx(hn)*r1+dFdy(hn)*r2); float lim=abs(de)*.55, lg=length(gr2); if(lg>lim) gr2*=lim/lg; normal=normalize(abs(de)*normal-qn*gr2); } }`)
    s.fragmentShader = f
  })
}

// ───────── I vetri: dentro c'è una stanza che scorre quando ti sposti, davanti le tende, sopra il cielo riflesso
/** In fondo alle sale nuove: il bancone con le bottiglie, oppure il camino acceso e la cantinetta. */
function fondoSala(x, w, k, chiara, C) {
  const da = k ? w * 0.46 : 0, l = w * 0.5, R = (c, a, b, u, v) => { x.fillStyle = c; x.fillRect(da + a, b, u, v) }
  if (chiara) {
    R('#4b3a2b', 10, 56, l - 20, 76); for (let f = 0; f < 3; f++) { R('#c9a066', 14, 78 + f * 25, l - 28, 3); for (let q = 0, u = 20; u < l - 34; q++, u += 9 + 7 * C(q + f * 31)) { const h = 11 + 8 * C(q * 3 + f); R(['#5d7d4e', '#7a2f22', '#c99a3a', '#e9e2d0', '#33505e'][Math.floor(C(q * 7 + f * 3) * 5)], u, 78 + f * 25 - h, 5, h); R('rgba(255,255,255,.35)', u + 1, 78 + f * 25 - h, 1.2, h) } }
    R('#e8e1d4', 0, 146, l, 5); R('#6a7175', 4, 151, l - 8, 34); for (let u = 12; u < l - 10; u += 13) R('rgba(20,24,28,.35)', u, 153, 1.5, 32); R('#b9bdc0', l * 0.4, 124, 26, 22); R('#2b2e31', l * 0.4 + 4, 130, 18, 9)
  } else {
    R('#6f6a62', l * 0.12, 36, l * 0.34, 150); for (let q = 0; q < 40; q++) R(`rgba(${C(q) > 0.5 ? '235,228,214' : '30,26,22'},.16)`, l * 0.12 + C(q * 3) * l * 0.28, 38 + C(q * 5) * 140, 14 + 12 * C(q * 7), 8); R('#17110d', l * 0.16, 118, l * 0.26, 52)
    for (let q = 0; q < 9; q++) { const u = da + l * (0.19 + 0.022 * q), h = 18 + 20 * C(q * 9); x.fillStyle = q % 2 ? '#ffb347' : '#ff7a1c'; x.beginPath(); x.moveTo(u - 7, 168); x.quadraticCurveTo(u - 5, 168 - h * 0.6, u, 168 - h); x.quadraticCurveTo(u + 6, 168 - h * 0.5, u + 7, 168); x.fill() }
    R('#231a13', l * 0.56, 60, l * 0.4, 116); for (let a = 0; a < 7; a++) for (let b = 0; b < 6; b++) { x.fillStyle = C(a * 7 + b) > 0.25 ? '#5a2030' : '#c7a65a'; x.beginPath(); x.arc(da + l * 0.6 + a * l * 0.053, 74 + b * 18, 5, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.3)'; x.fillRect(da + l * 0.6 + a * l * 0.053 - 2, 71 + b * 18, 2, 2) }
  }
}
/** Otto file, a coppie buia e accesa: 0-1 quattro finestre; 2-3 due sale rustiche; 4-5 due sale chiare, col bancone e le lampade tonde; 6-7 due sale di larice scuro, col camino e la cantinetta. */
export const FILE_STANZE = 8
function stanze() {
  const c = tela(1024, 2048), x = c.getContext('2d'), S = 256
  for (let r = 0; r < 8; r++) for (let k = 0, n = r < 2 ? 4 : 2; k < n; k++) {
    const w = 1024 / n, X = k * w, Y = r * S, accesa = r % 2, grande = r > 1, chiara = r >> 1 === 2, scura = r >> 1 === 3, C = (q) => caso(q * 1.7 + k * 5.3 + (r >> 1) * 11.9)
    x.save(); x.beginPath(); x.rect(X, Y, w, S); x.clip(); x.translate(X, Y)
    x.fillStyle = chiara ? '#cfc3ae' : scura ? '#7d5a3c' : '#b98248'; x.fillRect(0, 0, w, S)
    for (let u = 0, q = 0; u < w; u += 15 + 9 * C(q), q++) { const l = (chiara ? 0.03 : 0.05) + (chiara ? 0.05 : 0.2) * C(q * 3); x.fillStyle = C(q) > 0.5 ? `rgba(60,30,10,${l})` : `rgba(255,214,150,${l})`; x.fillRect(u, 0, 14, S); x.fillStyle = chiara ? 'rgba(90,70,50,.12)' : 'rgba(40,20,8,.5)'; x.fillRect(u, 0, 1.4, S) } // la boiserie
    x.fillStyle = chiara ? '#d9d2c4' : '#6b4322'; x.fillRect(0, 0, w, 34); for (let u = C(1) * 30; u < w; u += 52) { x.fillStyle = chiara ? '#b89a72' : '#3d2512'; x.fillRect(u, 0, chiara ? 6 : 15, 36) } x.fillStyle = 'rgba(30,14,6,.55)'; x.fillRect(0, 34, w, 7) // soffitto e travi
    if (r > 3) fondoSala(x, w, k, chiara, C)
    // in fondo: una finestra dall'altra parte, quadretti, corna, la mensola coi piatti
    for (let q = 0, u = 18 + 30 * C(2) + (r > 3 ? w * (k ? 0 : 0.52) : 0); u < (r > 3 && k ? w * 0.42 : w - 60); q++, u += 74 + 50 * C(q + 4)) {
      const t = C(q * 7 + 3); if (t < 0.34) { x.fillStyle = '#5a371b'; x.fillRect(u - 5, 62, 58, 66); x.fillStyle = '#cfe2f4'; x.fillRect(u, 67, 48, 56); x.fillStyle = '#5a371b'; x.fillRect(u + 22, 67, 4, 56); x.fillRect(u, 92, 48, 4); x.fillStyle = 'rgba(250,246,236,.85)'; x.fillRect(u, 67, 9, 56); x.fillRect(u + 39, 67, 9, 56) }
      else if (t < 0.6) { x.fillStyle = '#3a2412'; x.fillRect(u, 66, 40, 34); x.fillStyle = ['#7fa08a', '#8fa7c0', '#c9b287'][Math.floor(C(q) * 3)]; x.fillRect(u + 5, 71, 30, 24); x.fillStyle = '#e8e4da'; x.beginPath(); x.moveTo(u + 5, 92); x.lineTo(u + 17, 76); x.lineTo(u + 35, 95); x.lineTo(u + 5, 95); x.fill() }
      else if (t < 0.82) { x.fillStyle = '#4a2c14'; x.fillRect(u, 96, 58, 5); for (let e = 0; e < 5; e++) { x.fillStyle = ['#e9e2d2', '#7a2b20', '#e9e2d2', '#2f5a48', '#caa25a'][e]; if (e % 2) x.fillRect(u + 4 + e * 11, 78, 7, 18); else { x.beginPath(); x.arc(u + 8 + e * 11, 87, 8, 0, 7); x.fill() } } }
      else { x.strokeStyle = '#e4d6b8'; x.lineWidth = 4; for (const l of [-1, 1]) { x.beginPath(); x.moveTo(u + 22, 98); x.quadraticCurveTo(u + 22 + l * 26, 92, u + 22 + l * 24, 66); x.moveTo(u + 22 + l * 17, 90); x.lineTo(u + 22 + l * 34, 80); x.stroke() } x.fillStyle = '#4a2c14'; x.beginPath(); x.ellipse(u + 22, 104, 9, 12, 0, 0, 7); x.fill() }
    }
    if (C(20) > 0.55 && r < 4) { const u = w * (0.1 + 0.6 * C(21)); x.fillStyle = '#4f7a63'; x.fillRect(u, 84, 74, 130); for (let a = 0; a < 4; a++) for (let b = 0; b < 7; b++) { x.fillStyle = `rgba(${210 + 30 * C(a + b * 4)},${226},${200},.24)`; x.beginPath(); x.arc(u + 11 + a * 17.5, 96 + b * 18, 6, 0, 7); x.fill() } x.fillStyle = '#3a5a49'; x.fillRect(u - 5, 78, 84, 8) } // la stufa di maiolica
    // i tavoli apparecchiati, le panche con lo schienale, le sedie col cuore
    x.fillStyle = 'rgba(48,26,12,.92)'; x.fillRect(0, 168, w, 9); for (let u = 6; u < w; u += 21) x.fillRect(u, 176, 9, 50)
    for (let q = 0, m = grande ? 3 : 1; q < m; q++) {
      const cx = w * ((q + 0.5) / m) + 16 * (C(q + 30) - 0.5), L = grande ? 66 : 82
      x.fillStyle = ['#b8322a', '#f0e6d2', '#3f6a55'][Math.floor(C(q + 31) * 3)]; x.fillRect(cx - L, 184, 2 * L, 26); x.fillStyle = 'rgba(255,250,238,.75)'; x.fillRect(cx - L * 0.45, 184, L * 0.9, 34); x.fillStyle = '#5b3417'; x.fillRect(cx - L - 4, 181, 2 * L + 8, 6)
      for (let e = 0; e < 5; e++) { const u = cx - L * 0.8 + e * L * 0.38; if (C(e + q * 9 + 40) > 0.55) { x.fillStyle = '#f6c55a'; x.fillRect(u, 164, 9, 17); x.fillStyle = '#fff'; x.fillRect(u, 160, 9, 5) } else if (C(e * 3 + q + 50) > 0.4) { x.fillStyle = '#f4efe4'; x.beginPath(); x.ellipse(u + 5, 180, 12, 3.4, 0, 0, 7); x.fill() } }
      x.fillStyle = '#fff2b8'; x.fillRect(cx - 2, 166, 4, 14); x.fillStyle = '#ffd36a'; x.beginPath(); x.ellipse(cx, 162, 3, 5, 0, 0, 7); x.fill()
      for (const l of [-1, 1]) { const u = cx + l * L * 0.62; x.fillStyle = chiara ? '#3b3f42' : scura ? '#6d4a2c' : '#4a2a12'; x.beginPath(); x.moveTo(u - 21, 256); x.lineTo(u - 17, 196); x.quadraticCurveTo(u, 184, u + 17, 196); x.lineTo(u + 21, 256); x.fill(); x.fillStyle = '#b98248'; x.beginPath(); x.moveTo(u, 219); x.bezierCurveTo(u - 13, 206, u - 5, 199, u, 207); x.bezierCurveTo(u + 5, 199, u + 13, 206, u, 219); x.fill() }
    }
    // di giorno le stanze spente restano in penombra; poi la lampada, che si accende sopra tutto
    x.fillStyle = accesa ? 'rgba(120,52,8,.2)' : 'rgba(20,20,26,.72)'; x.fillRect(0, 0, w, S)
    const b = x.createLinearGradient(0, 120, 0, S); b.addColorStop(0, 'rgba(16,8,4,0)'); b.addColorStop(1, `rgba(16,8,4,${accesa ? 0.5 : 0.62})`); x.fillStyle = b; x.fillRect(0, 0, w, S)
    for (let q = 0, m = grande ? 3 : 1; q < m; q++) {
      const cx = w * ((q + 0.5) / m) + 16 * (C(q + 30) - 0.5), cy = 84 + 14 * C(q + 60), R = accesa ? 150 : 74, g = x.createRadialGradient(cx, cy + 12, 0, cx, cy + 12, R)
      g.addColorStop(0, `rgba(255,224,150,${accesa ? 0.95 : 0.7})`); g.addColorStop(0.22, `rgba(255,190,96,${accesa ? 0.5 : 0.24})`); g.addColorStop(1, 'rgba(255,160,60,0)'); x.globalCompositeOperation = 'lighter'; x.fillStyle = g; x.fillRect(0, 0, w, S); x.globalCompositeOperation = 'source-over'
      x.fillStyle = '#23150a'; x.fillRect(cx - 1, 0, 2, cy - 16); x.fillStyle = accesa ? '#ffe9b4' : '#e9b765'; x.beginPath(); x.moveTo(cx - 7, cy - 16); x.lineTo(cx + 7, cy - 16); x.lineTo(cx + 25, cy + 8); x.lineTo(cx - 25, cy + 8); x.fill(); x.fillStyle = '#fffbe8'; x.beginPath(); x.ellipse(cx, cy + 9, 13, 4, 0, 0, 7); x.fill()
    }
    x.restore()
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t
}
function tende() {
  const c = tela(1024, 2048), x = c.getContext('2d'), S = 256
  const piega = (x0, x1, y0, y1, col, stringi = 0.6, quadri = false) => { // un telo che si raccoglie verso il basso, con le pieghe
    const W = x1 - x0, P = (t, v) => x0 + W * t * (1 - stringi * v * v), n = 9
    for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; x.fillStyle = col; x.beginPath(); x.moveTo(P(a, 0), y0); for (let v = 0; v <= 1.001; v += 0.125) x.lineTo(P(b, v) + Math.sign(W), y0 + (y1 - y0) * v); for (let v = 1; v >= -0.001; v -= 0.125) x.lineTo(P(a, v), y0 + (y1 - y0) * v); x.fill(); for (let e = 0; e < 5; e++) { const c = i / n + e / n / 5, d = c + 1 / n / 5; x.fillStyle = `rgba(74,66,62,${(0.46 * (0.5 - 0.5 * Math.cos(2 * PI * (e + 0.5) / 5 + 0.7 * caso(i)))).toFixed(3)})`; x.beginPath(); x.moveTo(P(c, 0), y0); for (let v = 0; v <= 1.001; v += 0.125) x.lineTo(P(d, v) + Math.sign(W) * 0.6, y0 + (y1 - y0) * v); for (let v = 1; v >= -0.001; v -= 0.125) x.lineTo(P(c, v), y0 + (y1 - y0) * v); x.fill() } }
    if (quadri) for (let v = 0.04; v < 1; v += 0.11) { x.fillStyle = 'rgba(176,34,30,.42)'; x.beginPath(); x.moveTo(P(0, v), y0 + (y1 - y0) * v); x.lineTo(P(1, v), y0 + (y1 - y0) * v); x.lineTo(P(1, v + 0.05), y0 + (y1 - y0) * (v + 0.05)); x.lineTo(P(0, v + 0.05), y0 + (y1 - y0) * (v + 0.05)); x.fill() }
  }
  const pizzo = (X, W, y0, h, col) => { x.fillStyle = col; x.beginPath(); x.moveTo(X, y0); x.lineTo(X + W, y0); x.lineTo(X + W, y0 + h); for (let u = W; u > 0; u -= 16) x.arc(X + u - 8, y0 + h, 8, 0, PI); x.lineTo(X, y0 + h); x.fill(); for (let u = 0; u < W; u += 16) { x.fillStyle = 'rgba(100,86,70,.2)'; x.fillRect(X + u, y0, 6, h) } for (let u = 8; u < W; u += 16) { x.clearRect(X + u - 1.5, y0 + h - 4, 4, 4) } }
  for (let r = 0; r < 8; r++) for (let k = 0, n = r < 2 ? 4 : 2; k < n; k++) {
    const w = 1024 / n, X = k * w, Y = r * S, p = 'rgba(247,243,234,.96)'; x.save(); x.beginPath(); x.rect(X, Y, w, S); x.clip()
    if (r > 1) { if (r < 4 ? k : r > 5 && !k) { piega(X, X + 74, Y, Y + S, p, 0.35); piega(X + w, X + w - 74, Y, Y + S, p, 0.35) } }
    else if (k === 0) { piega(X, X + 104, Y, Y + S, p); piega(X + w, X + w - 104, Y, Y + S, p) }
    else if (k === 1) { pizzo(X, w, Y, 44, p); pizzo(X, w, Y + 142, 100, 'rgba(247,243,234,.9)'); x.fillStyle = 'rgba(120,84,40,.95)'; x.fillRect(X, Y + 139, w, 4) }
    else if (k === 2) { piega(X, X + 92, Y, Y + S, p, 0.5, true); piega(X + w, X + w - 92, Y, Y + S, p, 0.5, true); pizzo(X, w, Y, 30, 'rgba(200,60,52,.95)') }
    else { pizzo(X, w, Y, 52, p); x.fillStyle = '#5b3417'; x.beginPath(); x.moveTo(X + 58, Y + 248); x.quadraticCurveTo(X + 128, Y + 150, X + 198, Y + 248); x.lineTo(X + 188, Y + 248); x.quadraticCurveTo(X + 128, Y + 166, X + 68, Y + 248); x.fill(); for (let q = 0; q < 7; q++) { const a = PI * (q + 0.7) / 7.4, u = X + 128 - Math.cos(a) * 66, v = Y + 246 - Math.sin(a) * 50; x.fillStyle = '#f7f0dc'; x.fillRect(u - 2, v - 16, 4, 16); x.fillStyle = '#ffe08a'; x.beginPath(); x.ellipse(u, v - 20, 3, 5, 0, 0, 7); x.fill() } } // l'arco con le candele
    x.restore()
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.premultiplyAlpha = true; t.anisotropy = 4; return t
}
let vetrina = null
function* faiVetri() { if (!vetrina) { const a = stanze(); yield; const b = tende(); yield; vetrina = { stanze: a, tende: b } } }
/** Quello che c'è davvero intorno, fotografato una faccia per volta quando si arriva (fabbrica.js): `quanto` 0 finché non è pronto. */
export const DINTORNI = { cubo: { value: null }, quanto: { value: 0 } }
export function vetri() {
  DINTORNI.cubo.value ??= new THREE.CubeTexture()
  const m = new THREE.MeshStandardMaterial({ roughness: 0.05, metalness: 0, emissive: 0xffffff, emissiveIntensity: 1, envMapIntensity: 1.7 })
  return conOpera(m, 'vetri', (s) => {
    s.uniforms.stanze = { value: vetrina.stanze }; s.uniforms.tende = { value: vetrina.tende }; s.uniforms.dintorni = DINTORNI.cubo; s.uniforms.quantoDintorni = DINTORNI.quanto
    s.vertexShader = sost(sost(s.vertexShader, '#include <common>', '#include <common>\nvarying vec2 vUvV;'), '#include <begin_vertex>', '#include <begin_vertex>\nvUvV=uv;')
    let f = sost(s.fragmentShader, '#include <common>', '#include <common>\nuniform sampler2D stanze, tende; uniform samplerCube dintorni; uniform float quantoDintorni; varying vec2 vUvV; vec3 dentro, telo; float copre, vivo, brina;')
    f = sost(f, '#include <map_fragment>', `{
      float riga=clamp(floor((1.-vUvV.y)*8.),0.,7.), n=riga<2.?4.:2.; vec2 passo=vec2(1./n,.125), cas=vec2(floor(vUvV.x*n),7.-riga), l=(vUvV-cas*passo)/passo;
      vec3 P=-vViewPosition, px=dFdx(P), py=dFdy(P), N=normalize(cross(px,py)), R=normalize(P); if(dot(N,R)>0.) N=-N;
      vec2 ux=dFdx(vUvV), uy=dFdy(vUvV); float giu=max(.12,-dot(R,N)), E=dot(px,px), F=dot(px,py), G=dot(py,py), D=max(E*G-F*F,1e-14);
      vec3 L=R/giu+N; float dx=dot(L,px), dy=dot(L,py); vec2 sposta=((G*dx-F*dy)/D*ux+(E*dy-F*dx)/D*uy)/passo; // un metro dentro, in quadri della finestra
      // la stanza è una scatola: si cerca dove lo sguardo tocca il fondo, un fianco, il soffitto o il pavimento
      float K=riga<2.?.6:.74, fondo=riga<2.?2.3:3.2; vec2 mezza=vec2(.5/K), q=l-.5, muro=(mezza-q*sign(sposta))/(abs(sposta)+1e-4); float tl=min(muro.x,muro.y), t=min(fondo,tl); vec2 h=(q+sposta*t)*K+.5; float scuro=1.;
      if(tl<fondo){ if(muro.x<muro.y){ h=vec2(.03+.3*t/fondo,clamp(h.y,.36,.98)); scuro=mix(.85,.5,t/fondo); } else if(sposta.y>0.){ h=vec2(h.x,.985-.09*fract(t*1.4)); scuro=.7; } else { h=vec2(h.x,.03+.05*t/fondo); scuro=.55; } }
      h=clamp(h,.006,.994); dentro=textureGrad(stanze,(cas+h)*passo,ux*K,uy*K).rgb*scuro; vec4 te=textureGrad(tende,(cas+clamp(l+sposta*.07,.004,.996))*passo,ux,uy);
      telo=te.rgb; copre=te.a; vivo=mod(riga,2.);
      // la brina cresce dagli angoli in basso, a felci
      vec2 b=vec2(min(l.x,1.-l.x),l.y); float fe=in3(vec3(vPm*7.))*.5+in3(vec3(vPm*23.))*.3+in3(vec3(vPm*61.))*.2; brina=smoothstep(.16,.02,length(b*vec2(1.,1.25))-.2*(fe-.5)-.03)*(.35+.65*smoothstep(.35,.65,fe));
      diffuseColor.rgb=mix(telo*.7+vec3(.012)*(1.-copre),vec3(.8,.86,.93),brina*.75); dentro*=1.-brina*.8; }`)
    f = sost(f, '#include <emissivemap_fragment>', 'totalEmissiveRadiance=dentro*(1.-copre*.95)*(vivo>.5?.62:.4)+telo*(vivo>.5?vec3(.17,.12,.065):vec3(.012));')
    f = sost(f, '#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor=vec3(.1); material.specularColorBlended=vec3(.1);')
    // sul vetro, davanti a tutto: neve, bosco e monti che ha di fronte
    f = sost(f, '#include <opaque_fragment>', `{ vec3 vv=normalize(vViewPosition); float ra=pow(1.-clamp(dot(normal,vv),0.,1.),5.), Fr=(.075+.9*ra)*quantoDintorni*(1.-.7*brina); vec3 rw=inverseTransformDirection(reflect(-vv,normalize(normal+.006*vec3(in3(vPm*2.)-.5,in3(vPm*2.+9.)-.5,0.))),viewMatrix); outgoingLight=mix(outgoingLight,textureCube(dintorni,vec3(-rw.x,rw.yz)).rgb,Fr); }\n#include <opaque_fragment>`)
    s.fragmentShader = f
  })
}

// ───────── Le stampe: tutto quello che ha un contorno ritagliato, in un foglio solo
function rametto(x, x0, y0, a, L, seme, livello = 0) {
  const n = Math.round(L / (livello ? 7 : 11)), P = (t) => [x0 + Math.cos(a + 0.25 * t) * L * t, y0 + Math.sin(a + 0.25 * t) * L * t + (livello ? 0 : 10 * t * t)]
  x.strokeStyle = '#4a3320'; x.lineWidth = livello ? 1.6 : 3.4; x.beginPath(); x.moveTo(x0, y0); for (let t = 0.2; t <= 1.01; t += 0.2) x.lineTo(...P(t)); x.stroke()
  if (!livello) for (let k = 1; k < n; k++) { const t = k / n; for (const l of [-1, 1]) if (caso(seme + k * 3 + l) > 0.12) rametto(x, ...P(t), a + l * (0.75 + 0.2 * caso(k + seme)), L * 0.42 * (1.15 - t), seme + k * 7 + l, 1) }
  for (let t = livello ? 0 : 0.35; t <= 1; t += (livello ? 2.1 : 2.6) / L) for (const l of [-1, 1]) { const [u, v] = P(t), q = caso(seme + t * 97 + l * 5), b = a + 0.25 * t + l * (0.62 + 0.4 * q), h = (livello ? 11 : 14) * (0.75 + 0.5 * q) * (1.1 - 0.35 * t), su = -Math.sin(b); x.strokeStyle = q > 0.86 ? '#7fa07c' : `rgb(${26 + 34 * q + 10 * su},${62 + 52 * q + 16 * su},${34 + 26 * q})`; x.lineWidth = 1.7; x.beginPath(); x.moveTo(u, v); x.lineTo(u + Math.cos(b) * h, v + Math.sin(b) * h); x.stroke() }
}
const bacche = (x, u, v, seme, n = 3) => { for (let k = 0; k < n; k++) { const a = u + 11 * (caso(seme + k) - 0.5) * 2, b = v + 8 * (caso(seme + k * 3) - 0.5) * 2; x.fillStyle = '#a3141a'; x.beginPath(); x.arc(a, b, 5, 0, 7); x.fill(); x.fillStyle = 'rgba(255,190,180,.75)'; x.beginPath(); x.arc(a - 1.5, b - 1.6, 1.4, 0, 7); x.fill() } }
let foglio = null
function* faiStampe() {
  if (foglio) return
  const c = tela(STAMPA), x = c.getContext('2d', { willReadFrequently: true }); x.lineCap = 'round'
  // gli assi intagliati dei balconi, in grigio caldo: il colore lo dà il legno del pezzo
  const asse = (X, w, seme, contorno) => {
    x.save(); x.beginPath(); contorno(X, w); x.clip(); const l = 206 + 38 * caso(seme); x.fillStyle = `rgb(${l + 5},${l - 1},${l - 9})`; x.fillRect(X - 4, 0, w + 8, 256)
    for (let k = 0; k < 9; k++) { x.strokeStyle = `rgba(64,40,22,${0.08 + 0.2 * caso(seme + k)})`; x.lineWidth = 0.7 + caso(k + seme); x.beginPath(); x.moveTo(X + (k + 0.5) / 9 * w, 0); x.bezierCurveTo(X + (k + 0.5 + caso(k)) / 9 * w, 90, X + (k + caso(k + 2)) / 9 * w, 170, X + (k + 0.5) / 9 * w, 256); x.stroke() }
    x.restore(); x.beginPath(); contorno(X, w); x.strokeStyle = 'rgba(38,22,12,.6)'; x.lineWidth = 3; x.stroke()
  }
  const taglia = (via) => { x.beginPath(); via(); x.strokeStyle = 'rgba(38,22,12,.8)'; x.lineWidth = 5; x.stroke(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); via(); x.fill(); x.globalCompositeOperation = 'source-over' }
  const dritto = (X, w) => x.rect(X + 1.5, -4, w - 3, 264), cuore = (u, v, s) => { x.moveTo(u, v + s); x.bezierCurveTo(u - 1.5 * s, v - 0.1 * s, u - 0.8 * s, v - 1.1 * s, u, v - 0.35 * s); x.bezierCurveTo(u + 0.8 * s, v - 1.1 * s, u + 1.5 * s, v - 0.1 * s, u, v + s) }
  x.save(); x.beginPath(); x.rect(0, 0, 256, 256); x.clip(); for (let k = 0; k < 5; k++) asse(k * 51.2, 51.2, k, dritto); for (let k = 0; k < 6; k++) { const u = k * 51.2; if (k % 2) taglia(() => cuore(u, 92, 12)); taglia(() => { x.ellipse(u, 176, 5, k % 2 ? 26 : 40, 0, 0, 7) }); if (!(k % 2)) taglia(() => x.arc(u, 112, 7, 0, 7)) } x.restore()
  x.save(); x.beginPath(); x.rect(256, 0, 256, 256); x.clip(); for (let k = 0; k < 5; k++) asse(256 + k * 51.2, 51.2, k + 9, (X, w) => { const m = X + w / 2, K = [[-4, 0.46], [20, 0.46], [34, 0.3], [52, 0.46], [78, 0.47], [104, 0.24], [128, 0.2], [150, 0.36], [176, 0.47], [206, 0.44], [222, 0.28], [236, 0.46], [262, 0.46]]; for (const l of [1, -1]) { const q = l > 0 ? K : [...K].reverse(); q.forEach(([v, h], i) => { if (!i && l > 0) x.moveTo(m + l * h * w, v); else { const [v0, h0] = q[i - 1] ?? q[i]; x.quadraticCurveTo(m + l * h0 * w, (v0 + v) / 2, m + l * h * w, v) } }) } x.closePath() }); x.restore()
  x.save(); x.beginPath(); x.rect(512, 0, 256, 256); x.clip(); for (let k = 0; k < 5; k++) asse(512 + k * 51.2, 51.2, k + 20, dritto); for (let k = 0; k < 6; k++) taglia(() => { const u = 512 + k * 51.2; x.moveTo(u - 3, 62); x.lineTo(u + 3, 62); x.lineTo(u + 5, 128); x.lineTo(u + 3, 196); x.lineTo(u - 3, 196); x.lineTo(u - 5, 128); x.closePath() }); x.restore()
  x.save(); x.beginPath(); x.rect(768, 0, 256, 256); x.clip(); for (let k = 0; k < 5; k++) asse(768 + k * 51.2, 51.2, k + 31, dritto); for (let k = 0; k < 6; k++) { const u = 768 + k * 51.2; taglia(() => { x.moveTo(u, 84); x.lineTo(u + 13, 108); x.lineTo(u, 132); x.lineTo(u - 13, 108); x.closePath() }); taglia(() => { x.rect(u - 2.6, 142, 5.2, 58) }); taglia(() => x.arc(u, 56, 6, 0, 7)) } x.restore(); yield
  // l'abete: due rami, la cassetta d'inverno, la corona, il festone, la ramaglia fitta e l'alberello
  const dentro = (n, fai) => { const [X, Y, w, h] = CASELLE[n]; x.save(); x.beginPath(); x.rect(X, Y, w, h); x.clip(); x.translate(X, Y); fai(w, h); x.restore() }
  dentro('ramo', () => rametto(x, 10, 120, 0.02, 232, 5)); dentro('ramo2', () => { rametto(x, 14, 150, -0.25, 214, 41); rametto(x, 14, 150, 0.2, 180, 77) })
  dentro('cassetta', (w, h) => { for (let k = 0; k < 26; k++) { const t = k / 25; rametto(x, 24 + t * (w - 48), h - 26 + 6 * caso(k), -PI / 2 + (t - 0.5) * 1.3 + 0.9 * (caso(k * 3) - 0.5), 96 + 96 * caso(k * 7), k * 13, k % 3 ? 1 : 0) } for (let k = 0; k < 16; k++) rametto(x, 20 + caso(k) * (w - 40), h - 44, PI / 2 + 1.1 * (caso(k + 5) - 0.5), 44 + 26 * caso(k * 2), k * 17, 1); for (let k = 0; k < 13; k++) bacche(x, 34 + caso(k * 5) * (w - 68), 96 + caso(k * 9) * 110, k * 3); for (const u of [120, 300, 420]) { x.fillStyle = '#7a4e28'; x.beginPath(); x.ellipse(u, 176, 11, 17, 0.4, 0, 7); x.fill(); x.strokeStyle = 'rgba(40,22,10,.7)'; x.lineWidth = 2; for (let q = -2; q < 3; q++) { x.beginPath(); x.arc(u, 170 + q * 7, 11, 0.3, 2.8); x.stroke() } } })
  yield
  dentro('corona', () => { for (let k = 0; k < 44; k++) { const a = k / 44 * 2 * PI, r = 78 + 14 * (caso(k) - 0.5); rametto(x, 128 + Math.cos(a) * r, 128 + Math.sin(a) * r, a + PI / 2 + 0.7 * (caso(k * 3) - 0.5), 42, k * 7, 1) } for (let k = 0; k < 9; k++) { const a = k * 0.7 + 0.2; bacche(x, 128 + Math.cos(a) * 80, 128 + Math.sin(a) * 80, k, 2) } x.fillStyle = '#b01c1c'; for (const l of [-1, 1]) { x.beginPath(); x.moveTo(128, 208); x.quadraticCurveTo(128 + l * 40, 182, 128 + l * 38, 212); x.quadraticCurveTo(128 + l * 30, 226, 128, 208); x.fill(); x.beginPath(); x.moveTo(128, 208); x.lineTo(128 + l * 22, 250); x.lineTo(128 + l * 8, 246); x.fill() } })
  dentro('festone', (w) => { for (let k = 0; k < 74; k++) { const t = k / 73, u = 6 + t * (w - 12), v = 26 + 58 * (1 - (2 * t - 1) ** 2); for (const l of [-1, 1]) rametto(x, u, v, l * (0.8 + 0.9 * caso(k * 3 + l)), 24 + 10 * caso(k), k * 5 + l, 1) } for (let k = 0; k < 14; k++) { const t = (k + 0.5) / 14; x.fillStyle = '#ffe7a0'; x.beginPath(); x.arc(6 + t * (w - 12), 30 + 58 * (1 - (2 * t - 1) ** 2) + 8 * (caso(k) - 0.5), 4, 0, 7); x.fill() } })
  dentro('ramaglia', (w, h) => { for (let k = 0; k < 64; k++) rametto(x, k / 63 * w, 26 + 70 * caso(k), PI / 2 + 2 * (caso(k * 3) - 0.5), 46, k * 11, 1); for (let k = 0; k < 8; k++) bacche(x, 30 + k * 62, 40 + 50 * caso(k * 5), k * 5, 2) })
  dentro('albero', (w, h) => { x.fillStyle = '#4a3320'; x.fillRect(w / 2 - 4, 30, 8, h - 34); rametto(x, w / 2, 40, -PI / 2, 34, 3, 1); for (let r = 0; r < 15; r++) { const v = 26 + r * 14.5, l = 1 + r * 6.1; for (const s of [-1, 1]) for (let q = 0; q < 2; q++) rametto(x, w / 2, v, PI / 2 - s * (1.12 - 0.1 * q) + 0.1 * caso(r + q), l * (1 - 0.3 * q) + 12, r * 13 + q * 5 + s, r > 5 ? 0 : 1) } for (let k = 0; k < 16; k++) { const v = 60 + 170 * caso(k * 3), l = (v - 20) * 0.32; x.fillStyle = ['#b3141c', '#d9a93a', '#e9e4d8'][k % 3]; x.beginPath(); x.arc(w / 2 + (caso(k * 7) * 2 - 1) * l, v, 6, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.arc(w / 2 + (caso(k * 7) * 2 - 1) * l - 2, v - 2, 1.8, 0, 7); x.fill() } })
  yield
  // la pelle di pecora, le lavagne, il menù di carta, lo zerbino, la tovaglia, l'erba secca, i ceppi
  dentro('pelle', () => { const R = (a) => 92 + 14 * Math.sin(a * 2 + 0.6) + 9 * Math.sin(a * 5) + 6 * Math.sin(a * 11); x.fillStyle = '#ddd2be'; x.beginPath(); for (let a = 0; a < 6.3; a += 0.1) x.lineTo(128 + Math.cos(a) * R(a) * 0.82, 128 + Math.sin(a) * R(a) * 1.15); x.fill(); for (let k = 0; k < 900; k++) { const a = caso(k) * 6.28, r = Math.sqrt(caso(k * 3)) * R(a), u = 128 + Math.cos(a) * r * 0.86, v = 128 + Math.sin(a) * r * 1.18, q = caso(k * 5); x.strokeStyle = `rgba(${196 + 58 * q},${184 + 60 * q},${160 + 72 * q},.8)`; x.lineWidth = 2.4; x.beginPath(); x.arc(u, v, 3 + 4 * q, q * 6, q * 6 + 2.6); x.stroke() } })
  const gesso = (n, titolo, righe) => dentro(n, (w, h) => { x.fillStyle = '#5d3b20'; x.fillRect(0, 0, w, h); x.fillStyle = '#232826'; x.fillRect(11, 11, w - 22, h - 22); for (let k = 0; k < 14; k++) { x.fillStyle = 'rgba(220,225,220,.045)'; x.beginPath(); x.ellipse(20 + caso(k) * (w - 40), 30 + caso(k * 3) * (h - 60), 34, 9, caso(k), 0, 7); x.fill() } x.textAlign = 'center'; x.fillStyle = '#f3e9c6'; x.font = 'italic 700 25px Georgia, serif'; x.fillText(titolo, w / 2, 42, w - 34); x.strokeStyle = '#d9b04a'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(36, 51); x.quadraticCurveTo(w / 2, 58, w - 36, 51); x.stroke(); x.font = 'italic 17px "Segoe Print", "Comic Sans MS", cursive'; righe.forEach(([t, p], i) => { x.fillStyle = i % 3 === 1 ? '#f0c9a8' : '#eef1ee'; x.textAlign = 'left'; x.fillText(t, 20, 78 + i * 25, w - 72); x.textAlign = 'right'; x.fillText(p, w - 20, 78 + i * 25) }) })
  gesso('menu', 'Heute · Oggi', [['Speckknödel', '9'], ['Gulasch', '14'], ['Kasnocken', '12'], ['Polenta', '11'], ['Strudel', '5'], ['Kaiserschmarrn', '10'], ['Glühwein', '4']]); gesso('menu2', 'Grüß Gott!', [['Bombardino', '5'], ['Vin brulé', '4'], ['Kakao', '4'], ['Hugo', '6'], ['Weißbier', '5'], ['Schüttelbrot', '3'], ['Marende', '15']])
  dentro('zerbino', (w, h) => { x.fillStyle = '#5a4630'; x.fillRect(0, 0, w, h); for (let k = 0; k < 900; k++) { x.fillStyle = caso(k) > 0.5 ? 'rgba(140,112,76,.5)' : 'rgba(30,20,12,.45)'; x.fillRect(caso(k * 3) * w, caso(k * 7) * h, 1.6, 3.4) } x.strokeStyle = '#2a1e12'; x.lineWidth = 5; x.strokeRect(5, 5, w - 10, h - 10); for (let k = 0; k < 22; k++) { x.fillStyle = 'rgba(232,240,250,.75)'; x.beginPath(); x.ellipse(caso(k) * w, caso(k * 5) * h, 3 + 5 * caso(k * 2), 2 + 2 * caso(k), 0, 0, 7); x.fill() } })
  dentro('carta', (w, h) => { x.fillStyle = '#5d3b20'; x.fillRect(0, 0, w, h); x.fillStyle = '#f3eddc'; x.fillRect(9, 9, w - 18, h - 18); x.fillStyle = '#7a1f1a'; x.font = '700 19px Georgia, serif'; x.textAlign = 'center'; x.fillText('Speisekarte', w / 2, 34, w - 26); for (let k = 0; k < 11; k++) { x.fillStyle = k % 4 ? 'rgba(60,50,40,.7)' : 'rgba(122,31,26,.8)'; x.fillRect(18, 48 + k * 10.6, 42 + 30 * caso(k), 2.6); x.fillRect(w - 28, 48 + k * 10.6, 10, 2.6) } })
  dentro('quadretti', (w, h) => { x.fillStyle = '#f5f0e6'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(176,30,28,.55)'; for (let k = 0; k < 8; k += 2) { x.fillRect(k * 16, 0, 16, h); x.fillRect(0, k * 16, w, 16) } })
  dentro('erba', (w, h) => { for (let k = 0; k < 70; k++) { const u = 14 + caso(k) * (w - 28), q = caso(k * 3), L = 50 + 66 * q; x.strokeStyle = `rgb(${170 + 50 * q},${142 + 40 * q},${88 + 30 * q})`; x.lineWidth = 1.7; x.beginPath(); x.moveTo(u, h); x.quadraticCurveTo(u + 6, h - L * 0.6, u + 26 * (q - 0.5) * 2, h - L); x.stroke() } })
  dentro('legnetti', (w, h) => { x.fillStyle = '#20140b'; x.fillRect(0, 0, w, h); for (let r = 0; r < 5; r++) for (let k = 0; k < 10; k++) { const q = caso(r * 13 + k), R = 12.6 + 3 * q, u = (k + (r % 2) * 0.5) * 26 + 3, v = r * 25.6 + 13; x.fillStyle = `rgb(${120 + 50 * q},${84 + 40 * q},${54 + 26 * q})`; x.beginPath(); x.ellipse(u, v, R + 1.6, R + 1, 0, 0, 7); x.fill(); x.fillStyle = `rgb(${206 + 34 * q},${166 + 30 * q},${112 + 26 * q})`; x.beginPath(); if (q > 0.6) x.ellipse(u, v, R - 1, R - 1.4, 0, 0, 7); else { x.moveTo(u, v); x.arc(u, v, R - 1, q * 9, q * 9 + 3.6) } x.fill(); x.strokeStyle = 'rgba(110,70,36,.5)'; x.lineWidth = 1; for (const e of [0.35, 0.65]) { x.beginPath(); x.arc(u, v, R * e, 0, 7); x.stroke() } } })
  yield
  // dove è vuoto il colore dei vicini resta sotto: da lontano i ritagli non prendono l'orlo nero
  const D = x.getImageData(0, 0, STAMPA, STAMPA).data
  for (const [X, Y, w, h] of Object.values(CASELLE)) { let r = 0, g = 0, b = 0, n = 0; for (let j = Y; j < Y + h; j += 3) for (let i = X; i < X + w; i += 3) { const z = (j * STAMPA + i) * 4; if (D[z + 3] > 200) { r += D[z]; g += D[z + 1]; b += D[z + 2]; n++ } } if (n) for (let j = Y; j < Y + h; j++) for (let i = X; i < X + w; i++) { const z = (j * STAMPA + i) * 4; if (D[z + 3] < 90) { D[z] = r / n; D[z + 1] = g / n; D[z + 2] = b / n } } }
  const t = new THREE.DataTexture(new Uint8Array(D.buffer), STAMPA, STAMPA); t.colorSpace = THREE.SRGBColorSpace; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; foglio = t
}
export const stampe = () => conOpera(new THREE.MeshStandardMaterial({ map: foglio, vertexColors: true, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.86 }), 'stampe', (s) => { s.fragmentShader = sost(s.fragmentShader, '#include <alphatest_fragment>', 'diffuseColor.a=sampledDiffuseColor.a;\n#include <alphatest_fragment>') }) // il quarto canale dei vertici è la neve, non il ritaglio

// ───────── La neve pestata sulle terrazze e i vialetti
/** Vialetto: impronte e strisce, più fitte in mezzo. */
export function orme() {
  const c = tela(256, 512), x = c.getContext('2d')
  const g = x.createLinearGradient(0, 0, 256, 0); g.addColorStop(0, 'rgba(150,160,178,0)'); g.addColorStop(0.25, 'rgba(150,160,178,.36)'); g.addColorStop(0.75, 'rgba(150,160,178,.36)'); g.addColorStop(1, 'rgba(150,160,178,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 512)
  for (let k = 0; k < 74; k++) impronta(x, 46 + 164 * caso(k * 3), caso(k * 7) * 512, (caso(k) - 0.5) * 0.7 + (k % 2 ? 0 : PI), k, 512, 0.75)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4
  return new THREE.MeshStandardMaterial({ map: t, vertexColors: true, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })
}
/** Il passo di uno scarpone: una conca morbida e l'orlo di neve spinta fuori. */
function impronta(x, X, Y, a, k, giro, forza = 1) {
  for (const dy of [-giro, 0, giro]) for (const dx of giro === 512 && x.canvas.width === 512 ? [-512, 0, 512] : [0]) {
    const conca = (u, v, w, l, c, f) => { x.save(); x.translate(u, v); x.scale(w, l); const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(${c},${f})`); g.addColorStop(0.55, `rgba(${c},${f * 0.7})`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore() }, c = `${118 + 26 * caso(k) | 0},${134 + 22 * caso(k) | 0},164`, f = (0.26 + 0.16 * caso(k * 9)) * forza // sfumata, senza il disegno della suola (chiesto dall'utente)
    x.save(); x.translate(X + dx, Y + dy); x.rotate(a); conca(1.8, 2, 14, 25, '255,255,255', 0.4); conca(0, 0, 10.5, 21, c, f); conca(0, caso(k * 4) > 0.5 ? -8 : 11, 7.5, 9, c, f * 0.6); x.restore()
  }
}
/** Neve calpestata: chiazze bucate dal passaggio, orme in ogni verso, righe di sci. Si ripete ogni 3 m. */
export function pesta() {
  const w = 512, c = tela(w), x = c.getContext('2d'), I = x.createImageData(w, w), r1 = rumore(31), r2 = rumore(47)
  for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) { const s = u / w, t = v / w, n = 0.55 * r1(s, t, 5) + 0.3 * r2(s, t, 13) + 0.15 * r1(s, t, 40), z = (v * w + u) * 4, l = 226 + 26 * (r2(s, t, 30) - 0.5) + 14 * (n - 0.5); I.data[z] = l; I.data[z + 1] = l + 5; I.data[z + 2] = l + 14; I.data[z + 3] = 255 * Math.min(1, Math.max(0, (n - 0.36) / 0.16)) }
  x.putImageData(I, 0, 0); x.globalCompositeOperation = 'source-atop'
  for (let k = 0; k < 24; k++) { const a = caso(k * 5) * 6.28, X = caso(k * 3) * w, Y = caso(k * 7) * w; for (const s of [-1, 1]) impronta(x, X + Math.cos(a) * 16 * s + Math.sin(a) * 26 * s, Y + Math.sin(a) * 16 * s - Math.cos(a) * 26 * s, a + 0.12 * s, k, 512, 0.62) }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4
  const m = new THREE.MeshStandardMaterial({ map: t, vertexColors: true, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -3 })
  // Dove una cosa tocca terra (Cantiere.tocca e attacchi in edile.js): x del disegno da 99 a 101 = sotto una gamba, oltre 200 = lungo un muro, coi metri in x e la distanza dal muro in y.
  m.customProgramCacheKey = () => 'pesta'; m.onBeforeCompile = (s) => { // trasparente: ombre.js non lo veste d'inverno, si compila così com'è
    s.vertexShader = sost(sost(s.vertexShader, '#include <common>', '#include <common>\nvarying vec2 vCo;'), '#include <uv_vertex>', '#include <uv_vertex>\nvCo=uv;')
    s.fragmentShader = sost(sost(s.fragmentShader, '#include <common>', '#include <common>\nvarying vec2 vCo; float ch(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); } float cn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(ch(i),ch(i+vec2(1,0)),f.x),mix(ch(i+vec2(0,1)),ch(i+vec2(1,1)),f.x),f.y); }'),
      '#include <normal_fragment_begin>', `#ifdef USE_COLOR_ALPHA
      if(vCo.x>50.){ float forza=vColor.a;
        if(vCo.x<150.){ vec2 q=abs(vCo-vec2(100.,0.)); q*=q*q; float l=pow(q.x+q.y,.3333), o=1.-smoothstep(.22,1.,l); diffuseColor=vec4(.018,.018,.024,pow(o,1.25)*forza); }
        else { float u=vCo.x-200., v=vCo.y, n=cn(vec2(u*1.7,v*2.))*.6+cn(vec2(u*7.,v*9.))*.4, o=1.-smoothstep(0.,.34+.2*n,v); // nell'angolo c'è sempre ombra, umido e sporco
          diffuseColor=vec4(mix(vec3(.045,.04,.035),vec3(.018,.018,.024),o),min(.94,pow(o,1.3)*.8+.36*(1.-smoothstep(.1,.6,v+.45*(n-.5))))*forza); } }
      #endif
      #include <normal_fragment_begin>`)
  }
  return m
}

// ───────── Il fumo dei camini: quadretti che salgono, si allargano e si sciolgono, sempre girati verso chi guarda
let matFumo = null
export function fumo(punti) {
  if (!matFumo) {
    // un pennacchio solo per camino: un nastro che si gira verso chi guarda e segue il vento, col fumo che gli scorre dentro a volute
    matFumo = new THREE.MeshLambertMaterial({ color: 0xe9edf3, emissive: 0x3a424d, transparent: true, depthWrite: false, side: THREE.DoubleSide })
    matFumo.onBeforeCompile = (s) => {
      s.uniforms.tempo = TEMPO
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
        attribute vec3 pennac; uniform float tempo; varying vec3 vFu;
        vec3 assePennac(float t){ float s=pennac.z*6.3; return vec3(4.6*pow(t,1.45),5.4*pow(t,.72),-3.4*pow(t,1.45))+t*vec3(.42*sin(t*7.-tempo*.55+s),.12*sin(t*9.-tempo*.8+s),.42*cos(t*6.-tempo*.47+s*1.7)); }`)
        .replace('#include <project_vertex>', `float tf=pennac.y; vec3 cen=(modelMatrix*vec4(position,1.)).xyz+assePennac(tf), tg=normalize(assePennac(tf+.03)-assePennac(max(0.,tf-.01)));
          vec3 lato=normalize(cross(tg,cen-cameraPosition)); cen+=lato*pennac.x*(.17+1.25*pow(tf,.85)); vFu=vec3(pennac.x,tf,pennac.z);
          vec4 mvPosition=viewMatrix*vec4(cen,1.); gl_Position=projectionMatrix*mvPosition;`)
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vFu; uniform float tempo; float fh(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
        float fn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(fh(i),fh(i+vec2(1,0)),f.x),mix(fh(i+vec2(0,1)),fh(i+vec2(1,1)),f.x),f.y); }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
        { float t=vFu.y, x=vFu.x, w=.25+1.25*t; vec2 q=vec2(x*w*2.3+vFu.z*31.,pow(t,.7)*9.-tempo*.62); q+=(vec2(fn(q*1.3+7.),fn(q*1.3+19.))-.5)*1.1;
          float n=fn(q)*.55+fn(q*2.3+vec2(0.,-tempo*.3))*.28+fn(q*5.1)*.17, corpo=1.-x*x; diffuseColor.rgb*=.86+.3*fn(q*1.7+vec2(.35,.5));
          diffuseColor.a=smoothstep(.12+.3*t,.75+.25*t,n*.8+corpo*.62-.32)*corpo*pow(1.-t,1.15)*smoothstep(0.,.03,t)*.95; }`)
    }
    matFumo.customProgramCacheKey = () => 'fumo2'
  }
  const p = [], f = [], n = [], I = [], S = 14
  punti.forEach(([x, y, z], c) => { const b = p.length / 3; for (let k = 0; k <= S; k++) for (const l of [-1, 1]) { p.push(x, y, z); n.push(0, 1, 0); f.push(l, (k / S) ** 1.3, caso(c * 7 + x)); if (k < S && l > 0) { const a = b + k * 2; I.push(a, a + 1, a + 3, a, a + 3, a + 2) } } })
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('pennac', new THREE.Float32BufferAttribute(f, 3)); g.setIndex(I); g.computeBoundingSphere(); g.boundingSphere.radius += 9
  const m = new THREE.Mesh(g, matFumo); m.renderOrder = 4; m.onBeforeRender = () => { TEMPO.value = (performance.now() / 1000) % 3600 }; return m
}

// ───────── Le scritte: tutte quelle di un edificio in un foglio solo
/** Le lettere gotiche delle insegne tirolesi: se il telefono non le ha, resta il carattere con le grazie. */
let gotiche = null
const gotico = (t) => {
  if (gotiche === null) { const x = tela(8).getContext('2d'); x.font = '700 60px Georgia, serif'; const l = (q) => x.measureText(q).width; gotiche = Math.abs(l('\u{1D56C}') - l('\u{1D588}')) > 1 && Math.abs(l('\u{1D56C}') - l('\u{10FFFE}')) > 0.5 }
  return gotiche ? [...t].map((c) => (c >= 'A' && c <= 'Z' ? String.fromCodePoint(0x1D56C + c.charCodeAt(0) - 65) : c >= 'a' && c <= 'z' ? String.fromCodePoint(0x1D586 + c.charCodeAt(0) - 97) : c)).join('') : t
}
/** Una scritta: `stile` = piena, incisa (scavata nel legno), rilievo (lettere riportate), gotica; `fondo` la tavola dietro. */
function dipingi(k, vero, W, H, { fondo = null, colore = '#4a2d18', tavola = false, serif = false, corsivo = false, stile = 'piena', abete = false, sotto = null }) {
  const nome = nomeRifugio(vero)
  const testo = nome === 'PANORAMA-HÜTTE' || nome === 'CHIOSCO-PANORAMA' ? nome.replace('-', ' - ') : nome
  const T = stile === 'gotica' ? gotico(testo) : testo
  const leggero = T !== testo || corsivo || (testo === 'Waldhütte' && !abete) || ['tenne', 'ZUM SEPP', 'bed & breakfast'].includes(testo)
  const tipo = (f) => `${corsivo ? 'italic ' : ''}${leggero ? 400 : 700} ${f}px ${serif || stile === 'gotica' ? 'Georgia, "Noto Serif", serif' : '"Barlow Condensed", sans-serif'}`
  if (fondo) {
    k.save(); k.beginPath()
    if (tavola) { const a = H * 0.05, r = H * 0.24, onda = (x0, x1, y, s) => k.bezierCurveTo(x0 + (x1 - x0) * 0.3, y + s * a, x0 + (x1 - x0) * 0.7, y - s * a * 0.7, x1, y); k.moveTo(r, a); onda(r, W - r, a, 0.8); for (const [x0, l] of [[W, 1], [0, -1]]) { if (l < 0) onda(W - r, r, H - a, -0.8); const b = x0 - l * r, c = x0 - l * r * 0.55; k.quadraticCurveTo(c, l > 0 ? a : H - a, c, l > 0 ? H * 0.24 : H * 0.76); k.quadraticCurveTo(x0, l > 0 ? H * 0.3 : H * 0.7, x0 - l * 2, H / 2); k.quadraticCurveTo(x0, l > 0 ? H * 0.7 : H * 0.3, c, l > 0 ? H * 0.76 : H * 0.24); k.quadraticCurveTo(c, l > 0 ? H - a : a, b, l > 0 ? H - a : a) } k.closePath() } else k.rect(0, 0, W, H) // la tavola ha le teste sagomate a punta
    k.clip(); k.fillStyle = fondo; k.fillRect(0, 0, W, H); for (let i = 0; i < 34; i++) { k.strokeStyle = `rgba(44,26,14,${0.06 + 0.18 * caso(i * 3)})`; k.lineWidth = 0.8 + 2 * caso(i); const y = H * (i + 0.5) / 34; k.beginPath(); k.moveTo(0, y); k.bezierCurveTo(W * 0.3, y + H * 0.05 * (caso(i) - 0.5), W * 0.62, y - H * 0.06 * (caso(i + 9) - 0.5), W, y + H * 0.03 * (caso(i + 4) - 0.5)); k.stroke() }
    k.restore()
  }
  // Sulle tavole più spaziate calcoliamo l'ingombro includendo l'intervallo
  // fra le lettere. La grandezza cambia anche fra il nome e la quota.
  const spaziatura = ({ 'ENZIANHÜTTE': .17, 'MOUNTAIN CLUB': .085, tenne: .20, 'LODGES & CHALETS': .15 })[testo] ?? 0
  const carattere = px => {
    k.font = tipo(px)
    if (spaziatura && 'letterSpacing' in k) k.letterSpacing = (spaziatura * px) + 'px'
  }
  const posto = testo === 'Kalcher-Alm' ? 0.69 : abete ? 0.76 : 0.93, alt = sotto ? 0.62 : 1; carattere(100); const f = Math.min(W * posto / (k.measureText(T).width / 100), H * alt * 0.86), X = abete ? W * 0.59 : W / 2, Y = H * (sotto ? 0.36 : 0.53)
  k.textAlign = 'center'; k.textBaseline = 'middle'; carattere(f)
  if (stile === 'incisa') { k.fillStyle = 'rgba(255,238,208,.55)'; k.fillText(T, X + f * 0.018, Y + f * 0.024, W * posto); k.fillStyle = 'rgba(16,8,4,.85)'; k.fillText(T, X - f * 0.01, Y - f * 0.014, W * posto) }
  if (stile === 'rilievo') for (let i = 5; i > 0; i--) { k.fillStyle = 'rgba(14,9,6,.55)'; k.fillText(T, X + f * 0.008 * i, Y + f * 0.011 * i, W * posto) }
  k.fillStyle = colore; k.fillText(T, X, Y, W * posto)
  if (sotto) { carattere(f * 0.46); k.fillText(stile === 'gotica' ? gotico(sotto) : sotto, X, H * 0.8, W * posto) }
  if (abete) { k.fillStyle = '#1f6b3a'; const a = W * 0.11; for (const [dy, l] of [[0, 0.22], [0.2, 0.32], [0.4, 0.42]]) { k.beginPath(); k.moveTo(a, H * (0.08 + dy)); k.lineTo(a + H * l, H * (0.44 + dy)); k.lineTo(a - H * l, H * (0.44 + dy)); k.fill() } k.fillStyle = '#5a3a20'; k.fillRect(a - H * 0.04, H * 0.84, H * 0.08, H * 0.13) }
}
/** Da [testo, larghezza, matrice, opzioni] a una maglia sola. */
export function* insegne(lista) {
  const W = 1024, righe = lista.map(([, , , o]) => Math.max(40, Math.round(W * (o.alto ?? 0.2)))), H = righe.reduce((a, b) => a + b + 4, 0), scala = H > 2048 ? 2048 / H : 1, c = tela(Math.round(W * scala), Math.round(H * scala)), k = c.getContext('2d'); k.scale(scala, scala)
  const p = [], n = [], u = [], I = [], v = new THREE.Vector3(); let y = 0
  for (const [i, [testo, w, m, o]] of lista.entries()) { yield // una scritta per volta: il primo uso di un carattere costa
    const h = righe[i]; k.save(); k.translate(0, y); dipingi(k, testo, W, h, o); k.restore()
    const b = p.length / 3, a = w * h / W; for (const [q, r] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { v.set(q * w / 2, r * a / 2, 0).applyMatrix4(m); p.push(v.x, v.y, v.z); v.set(0, 0, 1).transformDirection(m); n.push(v.x, v.y, v.z); u.push(q > 0 ? 1 : 0, 1 - (y + (r > 0 ? 0 : h)) / H) } I.push(b, b + 1, b + 2, b, b + 2, b + 3); y += h + 4
  }
  yield
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(I)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
  const s = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.04, depthWrite: false, roughness: 0.75, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 })); s.receiveShadow = true; s.renderOrder = 1; return s
}

/** Tutto il lavoro di pennello a passi brevi; chi arriva prima della fine lo completa in un colpo. */
let lavoro = null
export function* prepara() { yield* faiVetri(); yield* faiStampe(); yield* faiCaratteri() }
/** Il telefono cerca un carattere la prima volta che lo si usa, e ci mette anche dieci millesimi: meglio adesso che davanti al rifugio. */
function* faiCaratteri() { const k = tela(64, 32).getContext('2d'); for (const [o, passo] of [[{ stile: 'gotica' }, 4], [{ serif: true }, 60], [{ serif: true, corsivo: true }, 60], [{}, 60]]) for (let i = 0; i < 60; i += passo) { yield; dipingi(k, "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyzäöü-' 0".slice(i, i + passo), 64, 32, o) } }
export function pronti() { if (!(vetrina && foglio)) { lavoro ??= prepara(); for (const _ of lavoro) void _ } }
/** Quello che manca, un passo per volta. */
export function* disegniAPassi() { lavoro ??= prepara(); while (!lavoro.next().done) yield }
/** Un passo quando il telefono non ha altro da fare, a partire dalla schermata di casa. */
export function scalda() {
  lavoro ??= prepara(); const riposo = globalThis.requestIdleCallback ?? ((f) => setTimeout(f, 60))
  const passo = () => { if (!lavoro.next().done) riposo(passo, { timeout: 900 }) }; riposo(passo, { timeout: 1500 })
}
