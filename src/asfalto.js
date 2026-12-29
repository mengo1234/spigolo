// L'asfalto d'inverno da vicino, per le strade (strade.js) e i piazzali: pietrisco vero, scie umide delle gomme, sale, rattoppi, crepe tappate col catrame,
// neve rimasta fra le ruote. Una regola sola: ogni passaggio entra fra le pietre (`confine_`), così fra asciutto, bagnato e neve non c'è mai una sfumatura.
import * as THREE from 'three'

const N = 512
/** Due trame che si ripetono, fatte una volta. `grana`: altezza del pietrisco, tono di ogni pietra, pendenza x e z. `macchie`: quattro rumori lenti, uno per canale. */
export function trame() {
  const G = Float32Array.from({ length: 4096 }, (_, i) => { const n = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return n - Math.floor(n) }), c = (i, j, k, s) => G[((i % k + k) % k * 131 + (j % k + k) % k * 57 + s * 977) & 4095], lis = (t) => t * t * (3 - 2 * t)
  const rum = (x, y, k, s) => { const X = x * k, Y = y * k, i = Math.floor(X), j = Math.floor(Y), u = lis(X - i), v = lis(Y - j); return (c(i, j, k, s) * (1 - u) + c(i + 1, j, k, s) * u) * (1 - v) + (c(i, j + 1, k, s) * (1 - u) + c(i + 1, j + 1, k, s) * u) * v }
  const onde = (x, y, k, s) => rum(x, y, k, s) * 0.5 + rum(x, y, k * 2, s + 1) * 0.27 + rum(x, y, k * 4, s + 2) * 0.15 + rum(x, y, k * 8, s + 3) * 0.08
  const alto = new Float32Array(N * N), tono = new Float32Array(N * N), K = 88 // pietre per lato: su mezzo metro fa un pietrisco da sei millimetri
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = i / N, y = j / N, X = x * K, Y = y * K, a = Math.floor(X), b = Math.floor(Y); let d1 = 9, d2 = 9, chi = 0
    for (let p = -1; p < 2; p++) for (let q = -1; q < 2; q++) { const u = a + p + 0.15 + 0.7 * c(a + p, b + q, K, 1) - X, v = b + q + 0.15 + 0.7 * c(a + p, b + q, K, 2) - Y, g = c(a + p, b + q, K, 5) * 3.14, e = 0.75 + 0.5 * c(a + p, b + q, K, 6), U = (u * Math.cos(g) + v * Math.sin(g)) * e, W = (v * Math.cos(g) - u * Math.sin(g)) / e, d = (Math.abs(U) + Math.abs(W)) * 0.32 + Math.sqrt(U * U + W * W) * 0.62 - 0.42 * c(a + p, b + q, K, 3) ** 2; if (d < d1) { d2 = d1; d1 = d; chi = c(a + p, b + q, K, 4) } else if (d < d2) d2 = d }
    const fuga = Math.min(1, Math.max(0, (d2 - d1) * 2.4)), pietra = lis(fuga) * (0.22 + 0.78 * chi * chi) + 0.16 * (1 - fuga), fine = rum(x, y, 256, 9); alto[j * N + i] = pietra * 0.74 + 0.26 * fine; tono[j * N + i] = 0.44 + (chi ** 3 - 0.2) * 0.62 * fuga + (fine - 0.5) * 0.4
  }
  const A = new Uint8Array(N * N * 4), B = new Uint8Array(N * N * 4), byte = (v) => Math.max(0, Math.min(255, Math.round(v * 255)))
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const o = j * N + i, q = o * 4, x = i / N, y = j / N, h = (p, r) => alto[((r + N) % N) * N + (p + N) % N]
    A[q] = byte(alto[o]); A[q + 1] = byte(tono[o]); A[q + 2] = byte(0.5 + (h(i + 1, j) - h(i - 1, j)) * 0.5); A[q + 3] = byte(0.5 + (h(i, j + 1) - h(i, j - 1)) * 0.5)
    for (let k = 0; k < 4; k++) B[q + k] = byte((onde(x, y, [4, 5, 6, 9][k], 20 + k * 7) - 0.5) * 1.55 + 0.5) }
  return [A, B].map((D) => { const t = new THREE.DataTexture(D, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t })
}
let fatte = null
/** Gli uniform da dare al materiale: gli stessi per tutti. */
export const uniAsfalto = () => { const [g, m] = (fatte ??= trame()); return { uGrana: { value: g }, uMacchie: { value: m } } }

export const ASFALTO_GLSL = /* glsl */`uniform sampler2D uGrana, uMacchie;
  vec3 asPiega=vec3(0.); float asLucido=0., asNeve=0., asAlto=0., asRuota=0.;
  // dove finisce una cosa e ne comincia un'altra: da vicino riempie i vuoti fra le pietre, da lontano resta largo quanto un punto
  float confine_(float quanto,float pietra,float largo){ return smoothstep(-largo,largo,quanto-(pietra-.45)*.34); }
  /** q metri nel mondo; s metri dal bordo sinistro, w larghezza, l metri lungo la strada. Senza corsie (piazzali): w = 0. */
  vec3 asfalto_(vec2 q,float s,float w,float l,float dc){
    float presso=1.-smoothstep(7.,22.,dc), largo=.10+.0045*dc;
    vec4 a=texture2D(uGrana,q/.5), m1=texture2D(uMacchie,q/19.), m2=texture2D(uMacchie,q.yx/6.1+.37), m3=texture2D(uMacchie,vec2(q.x*.8-q.y*.6,q.x*.6+q.y*.8)/1.7);
    float H=mix(.45,a.r,presso); asAlto=H; asPiega=vec3(a.b-.5,0.,a.a-.5)*presso;
    float b=w>0.?min(s,w-s):9., ruota=0., filo=(m1.g-.5)*.34+(m2.r-.5)*.14; // le gomme non passano tutte nello stesso punto
    if(w>5.){ vec4 k=abs(vec4(1.42,2.78,4.22,5.58)-s-filo); ruota=1.-smoothstep(.16,.44,min(min(k.x,k.y),min(k.z,k.w))+(m3.r-.5)*.16); }
    else if(w>0.){ vec2 k=abs(vec2(1.42,3.08)-s-filo); ruota=1.-smoothstep(.2,.52,min(k.x,k.y)+(m3.r-.5)*.2); }
    asRuota=ruota;
    // il fondo: bitume consumato e pietra grigia, un po' caldo; ogni tratto ha la sua età
    float eta=m1.r*.6+m2.g*.4; vec3 c=mix(vec3(.105,.107,.112),vec3(.205,.203,.198),smoothstep(.2,.8,eta)*.75+.12); c*=1.+(mix(.5,a.g,presso)-.5)*1.05; c*=mix(1.,.74+.44*H,presso);
    // rattoppi: rettangoli tagliati con la sega, bitume nuovo e più fine, orlo sigillato
    float toppa=0., sigillo=0.; { vec2 r=w>0.?vec2(s,l):vec2(q.x*.86+q.y*.5,q.y*.86-q.x*.5), z=vec2(w>5.?3.5:w>0.?2.25:4.3,9.), i=floor(r/z); float h0=hg(i+3.7), h1=hg(i+9.1), h2=hg(i+17.3); if(h0>.62){ vec2 meta=vec2(z.x*(.2+.26*h1),z.y*(.09+.3*h2)), centro=z*vec2(.5+(h2-.5)*(.92-2.*meta.x/z.x),.5), d=abs(r-(i)*z-centro)-meta; float e=max(d.x,d.y)+(m3.g-.5)*.05; float l2=.008+.0012*dc; toppa=1.-smoothstep(-l2,l2,e); sigillo=(1.-smoothstep(.018,.03+l2,abs(e)))*(1.-smoothstep(18.,40.,dc)); vec3 nuovo=h1>.5?vec3(.072,.074,.08):vec3(.15,.146,.14); c=mix(c,nuovo*(1.+(mix(.5,a.g,presso)-.5)*.6)*(.86+.28*m2.b),toppa*.86); } }
    // crepe lunghe, tappate col catrame
    float cre=0.; { vec2 z=w>0.?vec2(s,l):vec2(q.x*.86+q.y*.5,q.y*.86-q.x*.5); /* una rampa più un tremolio: la riga va da un lato all'altro e non si chiude mai ad anello */ float d1=abs(fract(z.y/8.3+z.x*.035+(m1.b-.5)*.42+(m3.b-.5)*.030)-.5)*8.3, d2=abs(fract(z.x/3.1+.37+(m1.r-.5)*.40+(m2.a-.5)*.10+(m3.a-.5)*.035)-.5)*3.1, g=.0065+.0011*dc; cre=max((1.-smoothstep(g,g*2.2,d1))*smoothstep(.46,.52,m1.a+(m3.g-.5)*.12),(1.-smoothstep(g*.6,g*1.5,d2))*smoothstep(.52,.58,m2.b+(m1.g-.5)*.5)*.85)*(1.-toppa)*(1.-smoothstep(25.,60.,dc)); }
    float cat=max(sigillo,cre); c=mix(c,vec3(.034,.035,.038),cat*.9); asPiega*=1.-.8*cat;
    // il sale: un velo chiaro fuori dalle scie, a strisciate; si ferma sulle pietre alte
    float strie=w>0.?texture2D(uMacchie,vec2(s/1.3,l/31.)).g*.6+texture2D(uMacchie,vec2(s/.42,l/17.)).b*.4:m2.r;
    float sale=clamp(.18+(m1.a-.5)*1.1+(strie-.5)*1.5-.5*ruota,0.,1.)*(1.-.55*toppa); c=mix(c,vec3(.40,.405,.41),sale*(.30+.42*mix(.5,H,presso)));
    // il bagnato: dove la neve cola dal bordo e nelle conche; nelle scie resta solo l'umido
    float acqua=(m1.b-.56)*2.2+(m2.b-.5)*.9+(m3.g-.5)*.35-.10+.95*(1.-smoothstep(.15,1.15,b+(m2.a-.5)*.9))+.16*ruota, umido=confine_(acqua,H,largo+.10), velo=confine_(acqua-.55,H*1.6-.3,largo);
    c*=mix(1.,.56,umido); c=mix(c,vec3(.040,.044,.050),velo*.75); asLucido=max(umido*.62,velo); asPiega*=1.-.9*velo; asLucido=max(asLucido,cat*.35);
    return c; }
  /** La neve rimasta sull'asfalto: \`quanta\` da 0 a 1. Prima riempie i vuoti, poi fa crosta; sporca e calpestata dalle gomme. */
  vec3 avanzo_(vec3 c,vec2 q,float quanta,float sporco,float dc){
    vec4 m2=texture2D(uMacchie,q/2.3+.11), m3=texture2D(uMacchie,q.yx/.71); float presso=1.-smoothstep(7.,22.,dc), o=quanta*1.5-.62+(m2.r-.5)*.95+(m3.g-.5)*.42*(1.-smoothstep(12.,40.,dc));
    float n=confine_(o,asAlto,.14+.005*dc), spessa=smoothstep(.05,.4,o), g=mix(.5,texture2D(uGrana,q/.37).r,presso);
    vec3 neve=mix(vec3(.43,.42,.41),vec3(.74,.765,.80),clamp(spessa*1.1-sporco*(.35+.6*m3.b),0.,1.))*(.86+.22*g+(m3.r-.5)*.16);
    asNeve=max(asNeve,n*spessa); asLucido*=1.-n; asPiega=mix(asPiega,vec3(texture2D(uGrana,q/.37).ba-.5,0.).xzy*.6*presso,n); asAlto=mix(asAlto,.6+.4*g,n); return mix(c,neve,n*(.72+.28*spessa)); }
  // la neve rotta dalla lama: briciole di tre misure, prese dalla grana del pietrisco; x altezza, y grana fine
  vec2 briciole_(vec3 p){ vec2 q=vec2(p.x*.83+p.z*.56+p.y*.21,p.y*.94+(p.z*.83-p.x*.56)*.34); float a=texture2D(uGrana,q/4.3).r, b=texture2D(uGrana,q.yx/1.55+.3).r, c=texture2D(uGrana,q/.62+.7).r; return vec2(a*.52+b*.31+c*.17,b*.4+ c*.6); }
  // la pendenza delle stesse briciole, letta dalla trama: con le derivate dello schermo verrebbe a blocchetti
  vec3 pendio_(vec3 p,float fino){ vec3 ex=vec3(.83,.21,.56), ey=vec3(-.19,.94,.282); vec2 q=vec2(dot(p,ex),dot(p,ey)); vec2 a=texture2D(uGrana,q/4.3).ba-.5, b=texture2D(uGrana,q.yx/1.55+.3).ab-.5, c=texture2D(uGrana,q/.62+.7).ba-.5; vec2 g=a*3.0+b*3.4+c*2.8*fino; return ex*g.x+ey*g.y; }`
