// Quanto è spesso il ghiaccio del lago, punto per punto. La stessa formula sta qui e nel disegno (GLSL_GHIACCIO): quello che si vede è quello che regge.
// Lungo le sponde è una fascia che si assottiglia in 11 metri. Nella baia a ovest, all'ombra della cresta, il lago è gelato per davvero: 30 cm, poi una fascia
// che cala fino all'acqua aperta. Regge 3,5 kg per centimetro al quadrato, la regola di chi ci cammina sopra.
import { limita } from './corpo.js'

export const GHIACCIO = { sponda: 0.32, fino: 11, regge: 3.5 }
export const spessore = (dentro) => GHIACCIO.sponda * limita(1 - dentro / GHIACCIO.fino, 0, 1)
export const regge = (metri) => GHIACCIO.regge * (metri * 100) ** 2
export const reggeGhiaccio = (dentro, massa) => regge(spessore(dentro)) >= massa

/** La baia gelata: spessa `pieno` fino a `cala` metri dall'orlo; l'orlo non è una riga, ondeggia. */
export const BAIA = { pieno: 0.3, cala: 16, x: 436 }
export const orlo = (z) => BAIA.x + 4 * Math.sin(z * 0.11) + 2.4 * Math.sin(z * 0.29 + 1)
export const baia = (x, z) => BAIA.pieno * limita((orlo(z) - x) / BAIA.cala, 0, 1)
/** Metri di ghiaccio in (x, z), che sta `dentro` metri oltre la riva. */
export const spessoreLago = (x, z, dentro) => (dentro > 0 ? Math.max(spessore(dentro), baia(x, z)) : 0)
/** Dove passa la corda dei paletti: di qua si sta tranquilli (17 cm), di là il ghiaccio si legge scuro. */
export const SICURO = 0.17
export const corda = (z) => orlo(z) - BAIA.cala * SICURO / BAIA.pieno

/** I posti spalati. Tutto è allineato agli assi: il campo e le corsie corrono lungo z. */
export const CAMPO = { x: 395, z: 455, a: 9, b: 18, angolo: 3.2, porta: 14.6 }
export const CORSIE = { x: [409.5, 413.6], z: 451.5, a: 1.55, b: 15, casa: 11 }
export const ANELLO = { x: 404, z: 486, a: 18, b: 9.5 }
export const PICCOLI = { x: 383.5, z: 482, r: 5.5 }
/** Dove si pattina e si gioca, con la riva attorno: è paese, non fuori pista. */
export const inPiazza = (x, z) => Math.hypot(x - 405, z - 465) < 60

const f = (v) => v.toFixed(3)
export const GLSL_GHIACCIO = /* glsl */`
float spessoreGhiaccio(vec2 p,float dentro){ // metri: src/lago-ghiaccio.js
  float o=${f(BAIA.x)}+4.*sin(p.y*.11)+2.4*sin(p.y*.29+1.);
  return max(${f(GHIACCIO.sponda)}*clamp(1.-dentro/${f(GHIACCIO.fino)},0.,1.),${f(BAIA.pieno)}*clamp((o-p.x)/${f(BAIA.cala)},0.,1.));
}
float scatola(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
/** Quanto è spalato: 1 sul campo, sulle corsie e sull'anello. */
float spalato(vec2 p){
  float d=scatola(p-vec2(${f(CAMPO.x)},${f(CAMPO.z)}),vec2(${f(CAMPO.a + .1)},${f(CAMPO.b + .1)}),${f(CAMPO.angolo)});
  for(int i=0;i<2;i++) d=min(d,scatola(p-vec2(i==0?${f(CORSIE.x[0])}:${f(CORSIE.x[1])},${f(CORSIE.z)}),vec2(${f(CORSIE.a)},${f(CORSIE.b)}),.3));
  vec2 e=(p-vec2(${f(ANELLO.x)},${f(ANELLO.z)}))/vec2(${f(ANELLO.a)},${f(ANELLO.b)}); d=min(d,(length(e)-1.)*${f(ANELLO.b)});
  return 1.-smoothstep(-.15,.55,d);
}
/** Le righe tinte sotto il ghiaccio: x rosso, y blu. */
vec2 righeGhiaccio(vec2 p,float w){
  vec2 q=p-vec2(${f(CAMPO.x)},${f(CAMPO.z)}), a=abs(q); vec2 c=vec2(0.);
  #define RIGA(d,l) (1.-smoothstep((l)-w,(l)+w,abs(d)))
  if(a.x<${f(CAMPO.a)}&&a.y<${f(CAMPO.b)}){
    c.x=max(max(RIGA(q.y,.09),RIGA(a.y-${f(CAMPO.porta)},.03)),RIGA(length(q)-2.4,.03)); c.x=max(c.x,1.-smoothstep(.12-w,.12+w,length(q)));
    c.y=RIGA(a.y-5.2,.09); vec2 g=vec2(a.x,a.y-${f(CAMPO.porta)}); if(g.y<0.) c.x=max(c.x,RIGA(length(g)-1.5,.03));
  }
  for(int i=0;i<2;i++){ vec2 r=p-vec2(i==0?${f(CORSIE.x[0])}:${f(CORSIE.x[1])},${f(CORSIE.z)}); if(abs(r.x)<${f(CORSIE.a)}&&abs(r.y)<${f(CORSIE.b)}){
    vec2 h=vec2(r.x,abs(r.y)-${f(CORSIE.casa)}); c.x=max(c.x,max(RIGA(abs(h.y)-3.,.025)*step(abs(h.x),1.5),RIGA(abs(r.x)-1.5,.02))); c.y=max(c.y,max(RIGA(h.x,.012),RIGA(h.y,.012))*step(length(h),.35)); } }
  return c;
}`
