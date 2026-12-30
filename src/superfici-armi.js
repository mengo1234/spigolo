// Le superfici delle armi: niente è di un colore solo. Una trama unica (graffi, ditate, grana, macchie) letta nello spazio del pezzo, così non si stira sulle curve.
// Metallo: segni di lavorazione, spigoli lucidati, unto, sporco negli incavi. Vernice: schegge col fondo e la lamiera sotto. Legno: anelli veri tagliati dalla forma del calcio.
import * as THREE from 'three'

const caso = (n) => { const x = Math.sin(n * 91.7 + 13.1) * 43758.5453; return x - Math.floor(x) }
/** I quattro strati, ripetibili ai bordi: r graffi, g unto, b grana con le ditate (lette solo da vicino, alla misura di un dito), a macchie. */
export function usura(L = 512) {
  const D = new Uint8Array(L * L * 4), T = new Uint32Array(1), s = (n) => caso(n * 1.37 + 5)
  const rumore = (celle, ottave, seme) => { // rumore a valori che si richiude su sé stesso
    const F = new Float32Array(L * L); let a = 0.5, c = celle, tot = 0
    for (let o = 0; o < ottave; o++, a *= 0.55, c *= 2) { tot += a; const G = Float32Array.from({ length: c * c }, (_, i) => { T[0] = Math.imul(i + 1 + seme * 7919 + o * 104729, 2654435761); T[0] = Math.imul(T[0] ^ (T[0] >>> 15), 2246822519); return ((T[0] ^ (T[0] >>> 13)) >>> 0) / 4294967296 })
      for (let y = 0; y < L; y++) { const v = y / L * c, j = v | 0, q = v - j, w = q * q * (3 - 2 * q), J = j * c, K = ((j + 1) % c) * c; for (let x = 0; x < L; x++) { const u = x / L * c, i = u | 0, p = u - i, e = p * p * (3 - 2 * p), n = (i + 1) % c; F[y * L + x] += a * ((G[J + i] * (1 - e) + G[J + n] * e) * (1 - w) + (G[K + i] * (1 - e) + G[K + n] * e) * w) } } }
    let m = 0, v = 0; for (const f of F) m += f; m /= F.length; for (const f of F) v += (f - m) ** 2; const k = 0.19 / Math.sqrt(v / F.length); for (let i = 0; i < F.length; i++) F[i] = Math.min(1, Math.max(0, 0.5 + (F[i] - m) * k)); return F
  }
  const G = rumore(5, 5, 1), B = rumore(64, 3, 2), A = rumore(9, 6, 3), R = new Float32Array(L * L)
  const punto = (x, y, f) => { const i = Math.floor(x), j = Math.floor(y), p = x - i, q = y - j; for (const [a, b, w] of [[0, 0, (1 - p) * (1 - q)], [1, 0, p * (1 - q)], [0, 1, (1 - p) * q], [1, 1, p * q]]) { const k = (((j + b) % L + L) % L) * L + ((i + a) % L + L) % L; R[k] = Math.max(R[k], f * w) } }
  for (let i = 0; i < 420; i++) { let x = s(i) * L, y = s(i + 500) * L, d = i % 3 ? (s(i + 1000) - 0.5) * 0.7 : s(i + 1000) * 6.28; const n = 10 + 150 * s(i + 1500) ** 3, f = 0.25 + 0.75 * s(i + 2000) ** 2, c = (s(i + 2500) - 0.5) * 0.012; for (let k = 0; k < n; k += 0.5) { punto(x, y, f * Math.min(1, (n - k) / n * 2.2)); x += Math.cos(d) / 2; y += Math.sin(d) / 2; d += c / 2 } } // quasi tutti lungo l'arma, come nascono estraendola
  for (let i = 0; i < 9; i++) { // le ditate: creste attorno a un centro, consumate a chiazze
    const cx = s(i + 3000) * L, cy = s(i + 2100) * L, g = s(i + 2200) * 3.14, a = 34, b = 25; for (let v = -a; v <= a; v++) for (let u = -a; u <= a; u++) { const p = u * Math.cos(g) + v * Math.sin(g), q = -u * Math.sin(g) + v * Math.cos(g), r = Math.hypot(p / a, q / b); if (r > 1) continue; const k = (((Math.round(cy + v)) % L + L) % L) * L + ((Math.round(cx + u)) % L + L) % L, o = 0.5 + 0.5 * Math.sin((q + 0.018 * p * p + 5 * Math.sin(p * 0.07 + i)) * 2.1); B[k] = Math.min(1, B[k] + (0.10 + 0.24 * o) * (1 - r * r) * Math.max(0, A[k] * 2.2 - 0.7)) } }
  for (let i = 0; i < L * L; i++) { D[i * 4] = R[i] * 255; D[i * 4 + 1] = Math.min(1, G[i]) * 255; D[i * 4 + 2] = B[i] * 255; D[i * 4 + 3] = A[i] * 255 }
  return D
}
let U = null
const trama = () => { if (U) return U; const t = new THREE.DataTexture(usura(), 512, 512, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 2; t.needsUpdate = true; return (U = { value: t }) }

/** Le gocce di neve sciolta, 0–1: la stessa manopola per tutte le armi (la muove gela, src/armi-modelli.js). */
export const GOCCE = { value: 0 }
const TESTA = /* glsl */`varying vec3 vPu,vNu; uniform sampler2D uUsa; uniform vec3 uNudo,uFondo; uniform vec4 uUso,uMani[4]; uniform float uGocce; float metS,ruS,altoS,vicS;
  vec4 tU(vec3 p, vec3 w){ return texture2D(uUsa,p.zy)*w.x+texture2D(uUsa,p.zx)*w.y+texture2D(uUsa,p.xy)*w.z; }`
const PRIMA = /* glsl */`
  vec3 nU=normalize(vNu), wU=pow(abs(nU),vec3(6.)); wU/=wU.x+wU.y+wU.z; vec4 aU=tU(vPu*9.,wU), bU=texture2D(uUsa,vec2(vPu.z,vPu.y+vPu.x*.7)*2.3+.37);
  vec3 dN1=dFdx(vNormal), dN2=dFdy(vNormal), dP1=dFdx(vPu), dP2=dFdy(vPu); float pxU=sqrt(max(dot(dP1,dP1),dot(dP2,dP2))), cuU=sqrt((dot(dN1,dN1)+dot(dN2,dN2))/max(1e-12,dot(dP1,dP1)+dot(dP2,dP2)));
  vicS=smoothstep(.0011,.00025,pxU); float spU=smoothstep(60.,360.,cuU)*smoothstep(.0030,.0007,pxU), omU=1.;
  #if defined(USE_COLOR_ALPHA)||defined(USE_COLOR)
  omU=vColor.r; diffuseColor.rgb*=mix(1.,pow(omU,1.3),.55);
  #endif
  float maU=0.; for(int i=0;i<4;i++) maU=max(maU,uMani[i].w>0.?smoothstep(1.,.25,length(vPu-uMani[i].xyz)/uMani[i].w):0.);
  float grU=smoothstep(.12,.8,aU.r)*uUso.x*vicS*(.7+.6*maU), spoU=clamp((1.-omU)*1.25+(bU.g-.62)*.5,0.,1.)*smoothstep(.25,.7,aU.a*.6+bU.a*.4)*uUso.y; metS=0.;`
const DOPO = /* glsl */` if(uGocce>.01&&vicS>.02){ vec2 gq=(wU.x>wU.y&&wU.x>wU.z?vPu.zy:wU.y>wU.z?vPu.zx:vPu.xy)*230., gi=floor(gq); vec3 gh=fract(sin(vec3(dot(gi,vec2(127.1,311.7)),dot(gi,vec2(269.5,183.3)),dot(gi,vec2(419.2,371.9))))*43758.5453);
    float gr=.10+.32*gh.z*gh.z, gd=length((gq-gi-.5-(gh.xy-.5)*(.9-2.*gr))*vec2(1.,.86))/gr, go=step(1.-uGocce*.55,fract(gh.x*7.3+gh.y*3.1))*step(gd,1.); // ogni goccia: una lente bassa, lucida, più scura al bordo
    diffuseColor.rgb*=1.-go*(.10+.30*gd*gd); ruS=mix(ruS,-1.,go); spoU*=1.-go*.7; altoS+=go*(1.-gd*gd)*gr*.0011; }
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.050,.039,.030),spoU*.72); ruS+=(aU.g-.5)*.14+max(0.,aU.b-.62)*.45+spoU*.34; metS-=spoU*.8;`
const CORPO = {
  // segni di lavorazione lungo il pezzo, spigoli nudi, chiazze dove si sfrega
  metallo: /* glsl */`{ /* uFondo.r: quanto è brunito, 0–1 */ vec4 lu=texture2D(uUsa,vec2(vPu.z*1.1+.2,(vPu.y+vPu.x)*1.6)); float ri=texture2D(uUsa,vec2(vPu.z*2.2,(vPu.x+vPu.y*1.31)*26.)).b-.5, liso=maU*smoothstep(.34,.66,bU.a*.35+aU.a*.35+(ri+.5)*.30), spM=smoothstep(95.,215.,cuU)*smoothstep(.0030,.0007,pxU);
    float nudo=clamp(spM*smoothstep(.26,.58,aU.a*.6+bU.a*.4+maU*.30+ri*.25)*uUso.z*1.25+smoothstep(.70,.92,lu.g*.6+aU.a*.4)*uUso.z*.22+liso*uUso.z*.26+grU*.55,0.,1.);
    diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.90,.95,1.04),vec3(1.08,.99,.91),smoothstep(.1,.9,lu.g)),uFondo.r)*(.91+.18*lu.a)+ri*.13*uUso.w*vicS; diffuseColor.rgb=mix(diffuseColor.rgb,uNudo,nudo*.86);
    ruS=(lu.a-.5)*(.10+.12*uFondo.r)+ri*.20*uUso.w*vicS-nudo*.10-liso*.08+grU*.10; metS=nudo*.3; altoS=ri*.000012*uUso.w-aU.r*.00005*uUso.x+(lu.g-.5)*.0007*uFondo.r; }`, // l'ultima parte: la faccia limata a mano non è mai un piano perfetto, e il riflesso cammina
  // la vernice salta a scaglie: prima il fondo, poi la lamiera; fra le schegge sbiadisce e si riga
  vernice: /* glsl */`{ float q=spU*.44*uUso.z+aU.a*.60+bU.a*.17+(1.-omU)*.03, fo=smoothstep(.660,.672,q)*uUso.z, la=smoothstep(.705,.720,q)*uUso.z;
    diffuseColor.rgb*=.84+.30*bU.g; diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.55+vec3(.30,.29,.27),grU*.55); diffuseColor.rgb=mix(diffuseColor.rgb,uFondo,fo); diffuseColor.rgb=mix(diffuseColor.rgb,mix(uNudo,vec3(.17,.075,.035),smoothstep(.45,.75,aU.g)*.8),la);
    ruS=fo*.25+grU*.2+(aU.b-.5)*.10*vicS; metS=la*.8; altoS=-fo*.00006-la*.00006-aU.r*.00004*uUso.x+(bU.b-.5)*.00003; }`,
  // gomma, polimero, cuoio: grana di stampo, strisciate chiare, spigoli lisi
  stampo: /* glsl */`{ float li=clamp(maU*smoothstep(.35,.75,bU.a)*uUso.z*.35+spU*smoothstep(.3,.6,aU.a)*uUso.z+smoothstep(.62,.85,bU.a)*uUso.z*.25+grU*.5,0.,1.); diffuseColor.rgb*=.80+.40*bU.g; diffuseColor.rgb=mix(diffuseColor.rgb,uNudo,li*.7); ruS=(aU.b-.5)*.22*vicS-li*.12; altoS=(aU.b*.6+bU.b*.4)*.00006*uUso.w-aU.r*.00004*uUso.x; }`,
  // il blocco di legno: anelli attorno a un cuore fuori dal calcio, pori allungati lungo la vena
  legno: /* glsl */`{ vec4 lu=texture2D(uUsa,vec2(vPu.z*.42+.1,(vPu.y+vPu.x*.6)*1.7)); float rg=length(vec2(vPu.x*.85+.014+(lu.g-.5)*.030,vPu.y+.062+vPu.z*.10+(lu.a-.5)*.034)), an=rg*190.+(lu.a-.5)*3.4+(bU.g-.5)*.5, fr=fract(an), ta=smoothstep(.0,.85,fr)*(1.-smoothstep(.86,1.,fr)), fo_=.25+.75*caldoU(floor(an));
    vec4 fi=texture2D(uUsa,vec2(vPu.z*2.6,vPu.y*31.))*wU.x+texture2D(uUsa,vec2(vPu.z*2.6,vPu.x*31.))*(wU.y+wU.z); float po=smoothstep(.62,.82,fi.a)*(.45+.55*ta)*vicS, olio=maU*(.55+.45*bU.g), tono=(.80+.40*lu.g+.10*(bU.a-.5))*(1.-.42*olio*uUso.y);
    vec3 le=mix(diffuseColor.rgb,uFondo,clamp(ta*.42*fo_+(fi.b-.5)*.30,0.,.8))*tono; le*=1.-.42*po; float bo=smoothstep(.80,.88,aU.a*.85+bU.a*.15)*uUso.z; le=mix(le,uNudo,clamp(spU*smoothstep(.35,.6,aU.a)*uUso.z*.6+grU*.30,0.,1.)); le*=1.-bo*.16; diffuseColor.rgb=le;
    ruS=po*.25+(fi.b-.5)*.16*vicS+bo*.1-olio*.16; altoS=-po*.00003-bo*.00012-aU.r*.00005*uUso.x; }`,
}
/**
 * Dà a un materiale la sua superficie. tipo: metallo, vernice, stampo, legno. nudo: che cosa c'è sotto quando si consuma; fondo: l'antiruggine, o la vena scura del legno.
 * mani: fino a quattro zone [x, y, z, raggio] dove passano mani, cinghia o otturatore, nello spazio del pezzo: lì il metallo si schiara, il legno si scurisce d'olio.
 * uso: [graffi, sporco, consumo, lavorazione], 0–1. Tutto si spegne da sé quando i dettagli sono più piccoli di un punto dello schermo.
 */
export function superficie(m, tipo, { nudo = 0xb9b6b0, fondo = 0x6d6a64, uso = [0.6, 0.6, 0.6, 0.6], mani = [] } = {}) {
  m.userData.superficie = [tipo, { nudo, fondo, uso }]; m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uUsa: trama(), uNudo: { value: new THREE.Color(nudo) }, uFondo: { value: new THREE.Color(fondo) }, uUso: { value: new THREE.Vector4(...uso) }, uMani: { value: Array.from({ length: 4 }, (_, i) => new THREE.Vector4(...(mani[i] ?? [0, 0, 0, 0]))) }, uGocce: GOCCE })
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPu,vNu;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPu=position; vNu=normal;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${TESTA}\nfloat caldoU(float n){ return fract(sin(n*12.9898)*43758.5453); }`)
      .replace('#include <color_fragment>', PRIMA + CORPO[tipo] + DOPO)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor=clamp(roughnessFactor+ruS,.10,1.);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n metalnessFactor=clamp(metalnessFactor+metS,0.,1.);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition), r1=cross(sy,normal), r2=cross(normal,sx); float de=dot(sx,r1)*faceDirection; vec2 dh=vec2(dFdx(altoS),dFdy(altoS))*vicS; normal=normalize(abs(de)*normal-sign(de)*(dh.x*r1+dh.y*r2)); }`)
  }
  m.customProgramCacheKey = () => 'superficie' + tipo; return m
}
/** La stessa usura sopra una sostanza di pista (src/sostanze.js), per quello che si tiene in mano: granate e fiasche. Vernice che salta, ghisa lucidata, unto e sporco. liquido: il vetro è una fiasca piena a metà. Il materiale di partenza non si tocca. */
export function rovinata(base, liquido = false) {
  const m = base.clone(); m.defines = { ...base.defines, ...(liquido ? { LIQUIDO: 1 } : {}) }
  m.onBeforeCompile = (s, r) => {
    base.onBeforeCompile.call(m, s, r); s.uniforms.uUsa = trama()
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPu,vNu; varying float vSu;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPu=position; vNu=normal; vSu=(mat3(modelMatrix)*position).y;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPu,vNu; varying float vSu; uniform sampler2D uUsa; float altoS=0.,ruS=0.,meS=0.,vicS=0.; vec4 tU(vec3 p, vec3 w){ return texture2D(uUsa,p.zy)*w.x+texture2D(uUsa,p.zx)*w.y+texture2D(uUsa,p.xy)*w.z; }')
      .replace('float roughnessFactor=mix(gr.a,.82,nevosa);', `if(so!=6&&so!=13){ vec3 wU=pow(abs(normalize(vNu)),vec3(6.)); wU/=wU.x+wU.y+wU.z; vec4 a_=tU(vPu*13.,wU), b_=tU(vPu*5.+.37,wU); vec3 n1=dFdx(vNormal), n2=dFdy(vNormal), p1=dFdx(vPu), p2=dFdy(vPu); float px=sqrt(max(dot(p1,p1),dot(p2,p2))), cu=sqrt((dot(n1,n1)+dot(n2,n2))/max(1e-12,dot(p1,p1)+dot(p2,p2))); vicS=smoothstep(.0011,.00025,px);
          float sp=smoothstep(110.,480.,cu)*smoothstep(.003,.0007,px), gr_=smoothstep(.12,.8,a_.r)*vicS, me=METALLO[so], di=1.-nevosa, spo=smoothstep(.56,.80,b_.a*.6+a_.a*.4)*.5; bool dura=so==12||so==3||so==4||so==14; diffuseColor.rgb*=.80+.40*b_.g;
          if(so==12){ float q=sp*.34+a_.a*.52+b_.a*.30, fo=smoothstep(.655,.668,q)*di, la=smoothstep(.70,.716,q)*di; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.115,.105,.095),fo); diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.46,.45,.43),vec3(.17,.075,.035),smoothstep(.45,.75,a_.g)*.8),la); ruS=fo*.2; meS=la*.8; altoS=-(fo+la)*.00005; }
          else if(dura){ float nu=clamp(sp*smoothstep(.28,.56,a_.a)*.8+gr_*.5,0.,1.)*di; diffuseColor.rgb=mix(diffuseColor.rgb*.82,vec3(.70,.69,.66),nu*.7); ruS=-nu*.08; }
          else diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.6+.16,gr_*.6*di);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.050,.039,.030),spo*.6*di); ruS+=(a_.g-.5)*.30+spo*.25; meS-=spo*.6*me; altoS-=a_.r*.00004; }
        #ifdef LIQUIDO
        if(so==13){ // vetro ambrato col liquido dentro: il pelo resta orizzontale comunque la giri, sotto è denso, sopra ci passa la luce
          float fr=1.-abs(dot(normalize(vNormal),normalize(vViewPosition))), li=.006-vSu, w=max(fwidth(vSu),.00012), sotto=smoothstep(-w,w,li), orlo=smoothstep(.0011+w,.0002,abs(li)); vec3 ch=diffuseColor.rgb;
          vec3 aria=mix(vec3(.50,.35,.17),ch*.55,smoothstep(.35,1.,fr)), liq=mix(ch*vec3(1.05,.62,.34),ch*vec3(.26,.11,.05),smoothstep(.10,.92,fr))*(.78+.5*smoothstep(.034,.0,li));
          diffuseColor.rgb=mix(mix(aria,liq,sotto),vec3(.93,.72,.40),orlo*.75); ruS=-gr.a+.07+.25*smoothstep(.12,.8,tU(vPu*13.,vec3(.5,0.,.5)).r); meS=-METALLO[so]; }
        #endif
        float roughnessFactor=clamp(mix(gr.a+ruS,.82,nevosa),.05,1.);`)
      .replace('float metalnessFactor=METALLO[so]*(1.-nevosa);', 'float metalnessFactor=clamp(METALLO[so]+meS,0.,1.)*(1.-nevosa);')
      .replace('#include <clearcoat_normal_fragment_begin>', `{ vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition), r1=cross(sy,normal), r2=cross(normal,sx); float de=dot(sx,r1)*faceDirection; vec2 dh=vec2(dFdx(altoS),dFdy(altoS))*vicS; normal=normalize(abs(de)*normal-sign(de)*(dh.x*r1+dh.y*r2)); }
        #include <clearcoat_normal_fragment_begin>`)
  }
  const chiave = base.customProgramCacheKey(); m.customProgramCacheKey = () => chiave + 'rovinata' + liquido; return m
}
/**
 * La lente di un'ottica: vetro trattato che riflette cielo e neve, e dietro il tubo nero con la luce in fondo, che scorre quando ci si sposta. Non è una finestra vera: dentro è calcolato.
 * g: la geometria della lente (serve il suo centro e il raggio); fondo: quanto è lungo il tubo, in raggi; tinta: il colore del trattamento.
 */
export function lente(m, g, { fondo = 4.5, tinta = 0x6fd0a4 } = {}) {
  g.computeBoundingBox(); const b = g.boundingBox, c = b.getCenter(new THREE.Vector3()), R = (b.max.y - b.min.y) / 2
  m.color.set(0xffffff); m.emissive.set(0); m.metalness = 0; m.roughness = 0.04; m.specularColor.set(tinta); m.ior = 1.9; m.clearcoat = 0.35; m.clearcoatRoughness = 0.02; m.iridescence = 0.5
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uUsa: trama(), uLente: { value: new THREE.Vector4(c.x, c.y, R, fondo) } })
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPu,vOc;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPu=position; vOc=position-(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPu,vOc; uniform sampler2D uUsa; uniform vec4 uLente; float poS;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        { vec2 q=(vPu.xy-uLente.xy)/uLente.z; vec3 d=normalize(vOc); vec2 v=d.xy/max(.08,abs(d.z)); float a=length(q+v*.7), b=length(q+v*uLente.w*.5), f=length(q+v*uLente.w); // tre diaframmi, uno dietro l'altro
          float anello=smoothstep(1.02,.94,a)*(1.-smoothstep(.90,.97,b)*.6), gole=.5+.5*sin(b*46.), pupilla=smoothstep(.44,.30,f)*smoothstep(1.,.9,b)*smoothstep(1.,.92,a);
          diffuseColor.rgb=vec3(.006,.007,.009)+vec3(.030,.033,.040)*gole*smoothstep(.55,1.,b)*anello+vec3(.16,.24,.30)*pupilla; vec4 po=texture2D(uUsa,vPu.xy*14.); poS=smoothstep(.62,.9,po.a)*.5+smoothstep(.1,.7,po.r)*.4; diffuseColor.rgb+=poS*.035; }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor+=poS*.18;')
  }
  m.customProgramCacheKey = () => 'lente'; return m
}
