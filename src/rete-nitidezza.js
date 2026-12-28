// La rete piccola dell'ingrandimento: due strati da 8 canali a bassa finezza, allenati solo sulle immagini di Spigolo (prove/ricostruzione-scuola.py).
// Non disegna niente da sola: per ogni punto guarda il fotogramma di adesso e il passato lì attorno e regola il ricostruttore di nitidezza.js. Quattro manopole:
// quanto stringere il passato ai colori vicini · quanto pesa il campione nuovo · quanti campioni ci vogliono per fidarsi · quanto incidere alla fine.
import { PESI } from './pesi-nitidezza.js'

const n = (x) => { const s = (+x).toPrecision(4); return /[.e]/.test(s) ? s : s + '.' }
/** Le uscite da i a i+3 di uno strato, dagli ingressi da j a j+3: una matrice, a colonne. */
const mat = (P, i, j, dove) => `mat4(${[0, 1, 2, 3].map((c) => [0, 1, 2, 3].map((r) => n(dove(P, i + r, j + c))).join(',')).join(',')})`
const quattro = (v, i) => `vec4(${[0, 1, 2, 3].map((r) => n(v[i + r])).join(',')})`
/** Una convoluzione 3×3 su 8 canali che stanno in due carte. */
const strato = ({ p, b }) => { let s = `vec4 A,B,r0=${quattro(b, 0)},r1=${quattro(b, 4)};\n`; for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) { const k = (P, o, i) => P[((o * 8 + i) * 3 + y) * 3 + x]; s += `A=G(tA,${x - 1},${y - 1}); B=G(tB,${x - 1},${y - 1}); r0+=${mat(p, 0, 0, k)}*A+${mat(p, 0, 4, k)}*B; r1+=${mat(p, 4, 0, k)}*A+${mat(p, 4, 4, k)}*B;\n` } return s + 'r0=clamp(r0,0.,4.); r1=clamp(r1,0.,4.);\n' }
const TESTA = 'uniform highp sampler2D tA,tB; uniform vec2 uIn;\n#define G(t,x,y) texelFetch(t,clamp(ivec2(gl_FragCoord.xy)+ivec2(x,y),ivec2(0),ivec2(uIn)-1),0)\n'

/** Che cosa guarda la rete: la luce di adesso e quella del passato, misurate sul chiaro e scuro che c'è lì attorno; quanto stonano i colori; quanti campioni ci sono già; che cosa è appena venuto fuori; che cosa si muove da solo. */
export const GUARDA = /* glsl */`layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
  uniform sampler2D tDa,tPrima; uniform highp sampler2D tPassi; uniform vec2 uIn,uSposta; uniform mat4 uPrimaDa; uniform vec4 uLente; uniform float uVale;
  vec3 y(vec3 c){ return vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0.,-.5)),dot(c,vec3(-.25,.5,-.25))); }
  void main(){ ivec2 p=ivec2(gl_FragCoord.xy), M=ivec2(uIn)-1; float m=0.,q=0.; vec3 c=vec3(0.);
    for(int i=0;i<9;i++){ vec3 t=y(texelFetch(tDa,clamp(p+ivec2(i%3-1,i/3-1),ivec2(0),M),0).rgb); m+=t.x; q+=t.x*t.x; if(i==4) c=t; }
    m/=9.; float s=sqrt(max(q/9.-m*m,0.))+.02; vec4 P=texelFetch(tPassi,p,0); vec2 u=(gl_FragCoord.xy-uSposta)/uIn, era=u+P.xy;
    if(P.a<1.){ float z=(uLente.y-uLente.x*uLente.y/P.z)/(uLente.y-uLente.x); vec4 e=uPrimaDa*vec4(u*2.-1.,z*2.-1.,1.); era=e.xy/e.w*.5+.5; }
    float d=uVale*step(0.,min(min(era.x,era.y),min(1.-era.x,1.-era.y))); vec4 h=textureLod(tPrima,era,0.); vec3 hh=y(h.rgb);
    o0=clamp(vec4((c.x-m)/s,(hh.x-m)/s*d,(hh.yz-c.yz)*10.*d),-4.,4.); o1=vec4(h.a/14.*d,fract(P.a)/.875,min(s*8.,1.),step(1.,P.a)); }`
export const PRIMO = `layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;\n${TESTA}void main(){ ${strato(PESI.a)} o0=r0; o1=r1; }`
export const SECONDO = `layout(location=0) out vec4 o0;\n${TESTA}void main(){ ${strato(PESI.b)} o0=tanh(${quattro(PESI.c.b, 0)}+${mat(PESI.c.p, 0, 0, (P, o, i) => P[o * 8 + i])}*r0+${mat(PESI.c.p, 0, 4, (P, o, i) => P[o * 8 + i])}*r1)*.5+.5; }`
/** Le manopole, nel programma: s stringe, a peso del nuovo, f fiducia, i incide. A mezza corsa sono quelle scelte a mano. */
export const MANOPOLE = 'vec4 manopole(sampler2D t,vec2 u){ vec4 k=textureLod(t,u,0.)*2.-1.; return vec4(1.1*exp(1.6*k.x),exp(1.6*k.y),1.8*exp(1.8*k.z),.5+.5*k.w); }\n'
