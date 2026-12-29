// Com'è fatta la vernice, uguale dappertutto: i colori, il lucido che se ne va col gelo, e le macchie sui corpi. Qui non c'è niente di pesante:
// lo usano anche i materiali che nascono presto (atleta.js). Il getto è in vernice.js, la gente in vernice-addosso.js.
import * as THREE from 'three'

/** Colori accesi, in luce lineare. Il rosso è un corallo da bomboletta: non deve mai sembrare sangue. */
export const TINTE = { corallo: [1, 0.33, 0.27], arancio: [1, 0.24, 0.01], giallo: [0.98, 0.62, 0.012], lime: [0.30, 0.80, 0.03], menta: [0.02, 0.62, 0.36], celeste: [0.012, 0.36, 0.92], viola: [0.24, 0.05, 0.80], fucsia: [0.92, 0.03, 0.42] }
export const NOMI = Object.keys(TINTE)
export const tinteVere = { value: NOMI.map((n) => new THREE.Vector3(...TINTE[n])) }, QUANTE = 6 // macchie per persona

/** Fresca è uno specchio di smalto; col gelo si opacizza e fa la pelle. `eta` in secondi. Uguale dappertutto: neve, muri, scia, giacche. */
export const PELLE_GLSL = /* glsl */`void vernLuce(inout ReflectedLight l,float k,float eta){ float f=k*(.35+.65*exp(-eta/60.)); l.indirectSpecular*=1.+1.6*f; l.directSpecular*=1.+.6*f; }
  float vernRuvida(float eta,float alta){ return mix(.11,.46,1.-exp(-eta/55.))+.10*(1.-smoothstep(0.,.35,alta)); }
  vec3 vernColore(vec3 c,float alta,float eta){ vec3 fina=mix(c,vec3(1.),.10), piena=c*mix(vec3(1.),c,.10); return mix(fina,piena,smoothstep(.05,.7,alta))*mix(1.,.90,1.-exp(-eta/90.)); }\n`

// Macchia per macchia, la più nuova sopra. Questo pezzo finisce nel programma dei vestiti, che su Windows ha già quasi tutti i posti per le immagini occupati (16) ed è lungo da preparare:
// niente immagini sue, niente rumore. VERN(k) legge i dati: dalla riga delle ossa per la gente, da una lista per la tuta di chi gioca.
// Ogni macchia è stesa sul verso della stoffa dove ha battuto (terzo posto: la normale) e misurata lungo la superficie: scavalca cuciture, tasche e cerniere.
export const ADDOSSO_GLSL = /* glsl */`uniform float vernOra; uniform vec3 vernTinte[${NOMI.length}];
${PELLE_GLSL}
vec2 vernPiega=vec2(0.); float vernAltezza; vec4 vernColora; float vernVecchia;
float vaH(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
// un corpo tondo e ammaccato; attorno, uno spicchio per volta, dita di lunghezza e verso a caso che finiscono in una goccia (certe si staccano); più lontano gocce rade
float vernForma(vec2 v,float g){ float l=length(v), a=atan(v.y,v.x+1e-5), N=9.+floor(mod(g,3.)), h=smoothstep(0.,.36,1.-l/(.60+.09*sin(2.*a+g*1.7)+.08*sin(3.*a+g)+.07*sin(7.*a-g*2.)+.05*sin(11.*a+g*3.)))*(.82+.12*sin(v.x*5.+g)*sin(v.y*6.-g));
  float t=(a/6.28318+.5)*N, id=floor(t), c1=vaH(vec2(id,g)), c2=vaH(vec2(id+31.,g)), c3=vaH(vec2(id+57.,g)), d=(fract(t)-.5-(c2-.5)*.5)*6.28318/N; vec2 p=l*vec2(cos(d),sin(d)); float L=.60+.62*c1*c1*c1, w=mix(.30,.055,sqrt(clamp(p.x/L,0.,1.))), r=.05+.05*c3;
  h=max(h,smoothstep(0.,.75,1.-length(vec2(max(0.,p.x-L),p.y))/w)*.85); h=max(h,smoothstep(0.,.8,1.-length(vec2(p.x-L-.20*step(.72,c3),p.y))/r)*.9);
  vec2 q=v*4.6+g, c=floor(q); float s=vaH(c+7.), k=.10+.28*vaH(c+19.)*vaH(c+23.); q=fract(q)-.5-(vec2(vaH(c+3.),vaH(c+11.))-.5)*.5; return max(h,(1.-smoothstep(k*.25,k,length(q)))*step(s,.42*(1.-l/2.3))*step(.7,l)); }
// sulla stoffa si asciuga: scurisce tutta, di più sull'orlo dove il colore si raccoglie; dove è sottile si vede il tessuto
vec3 vernPanno(vec3 c,float h,float eta){ float a=1.-exp(-eta/26.); vec3 s=c*mix(vec3(1.),c,.50)*.88+.012; return mix(c,s,a)*mix(1.,mix(.62,.88,smoothstep(.04,.45,h)),a)*mix(.86,1.,smoothstep(0.,.3,h)); }
void vernAddosso(vec3 P,int riga){ vernAltezza=0.; vernColora=vec4(0.); vernVecchia=0.;
  for(int i=0;i<${QUANTE};i++){ vec4 a=VERN(i*3), b=VERN(i*3+1), n=VERN(i*3+2); vec3 q=P-a.xyz; float R=max(a.w,.0001), d=length(q), eta=max(0.,vernOra-b.y), cola=b.z*(1.-exp(-max(0.,eta-.3)/7.));
    if(a.w>0.&&d<R*2.4+cola){ vec3 B=normalize(vec3(0.,-1.,0.)+n.xyz*n.y), T=cross(B,n.xyz); vec2 u=vec2(dot(q,T),dot(q,B)); u*=min(2.,d/max(length(u),.0005)); // la distanza è quella lungo la stoffa, non quella vista di fronte
      float g=b.w, h=vernForma(u/(R*(1.-exp(-eta/.05))+.0001),g);
      // fino a tre colature, lunghezze molto diverse: nascono dentro la macchia, serpeggiano, scansano pieghe e cerniere (vernPiega), si assottigliano e finiscono con una goccia
      float cade=0.; for(int j=0;j<3;j++){ float f=float(j), r=fract(sin(g*7.3+f*2.4)*43.7), r2=fract(r*91.7+f*.37), l=(min(R*.62,eta*.05)+cola*(f==floor(mod(g,3.))?.45+.55*r:.03+.6*r*r*r)), via=smoothstep(0.,.05,u.y), x=u.x-(f-1.+(r-.5)*.9)*R*.44-via*((sin(u.y*27.+g*3.+f*2.)+.5*sin(u.y*61.+g+f*5.))*.0042+(r2-.55)*.32*u.y-clamp(vernPiega.x,-.5,.5)*.016), t=u.y/max(l,.001), w=min(R*.13,.013)*(.65+.7*r2)*mix(1.,.5,clamp(t,0.,1.)); vec2 k=vec2(x,max(0.,u.y-l)); cade=max(cade,(1.-smoothstep(w*.35,w,length(k)))*step(0.,u.y)*(.55+.45*smoothstep(.75,1.,t))*step(.012,l)); vec2 p=vec2(x,u.y-l); cade=max(cade,1.-smoothstep(w*.4,w*1.35,length(p))); }
      h=max(h,cade*.8*smoothstep(.2,1.,eta)); float k=smoothstep(.13,.20,h); vernColora=vec4(mix(vernColora.rgb,vernTinte[int(b.x+.5)],k),max(vernColora.a,k)); vernAltezza=mix(vernAltezza,max(vernAltezza*.6,h),k); vernVecchia=mix(vernVecchia,eta,k); } } }
`

/** La normale di una macchia, mai del tutto dritta in su o in giù: di lì si decide dove cola. */
export function lato(p, n) { let x = n?.x ?? p.x, y = n?.y ?? 0, z = n?.z ?? (p.z || 0.1); const h = Math.hypot(x, z); if (h < 1e-4) z = 1; y = Math.max(-1.4 * (h || 1), Math.min(1.4 * (h || 1), y)); const l = Math.hypot(x, y, z); return [x / l, y / l, z / l] }
/** Le macchie di una maglia sola (la tuta di chi gioca): una lista sua. */
export function nuovaVernice() {
  const P = Array.from({ length: QUANTE * 3 }, () => new THREE.Vector4(0, 0, 0, 0)), U = { vernP: { value: P }, vernOra: { value: 0 }, vernSu: { value: 0 }, vernTinte: tinteVere }; let k = 0
  return { U, metti(p, R, c, cola = 0.08, n = null) { P[k * 3].set(p.x, p.y, p.z, R); P[k * 3 + 1].set(c, U.vernOra.value, cola, Math.random() * 40); P[k * 3 + 2].set(...lato(p, n), 0); k = (k + 1) % QUANTE; U.vernSu.value = 1 }, lava() { for (const q of P) q.set(0, 0, 0, 0); U.vernSu.value = 0 } }
}
/** La tuta di atleta.js: da chiamare subito dopo insanguinabile. Pulita costa solo una domanda. */
export function verniciabile(s, F, posto) {
  Object.assign(s.uniforms, F.U); const cambia = (da, poi) => { if (!s.fragmentShader.includes(da)) throw Error('vernice: ferite.js è cambiato, manca «' + da + '»'); s.fragmentShader = s.fragmentShader.replace(da, poi) }
  cambia('#include <common>', `#include <common>\nuniform float vernSu; uniform vec4 vernP[${QUANTE * 3}];\n#define VERN(k) vernP[k]\n` + ADDOSSO_GLSL)
  cambia('diffuseColor.rgb=insanguina(diffuseColor.rgb,fer);', `vernColora=vec4(0.); if(vernSu>.5){ vernAddosso(${posto},0); diffuseColor.rgb=mix(diffuseColor.rgb,min(vec3(1.),vernPanno(vernColora.rgb,max(vernAltezza,.5),vernVecchia)*1.7+.05),vernColora.a); } diffuseColor.rgb=insanguina(diffuseColor.rgb,fer);`)
  cambia('roughnessFactor=mix(roughnessFactor,mix(.42,.17,fer.y),fer.x*.9);', 'roughnessFactor=mix(roughnessFactor,vernRuvida(vernVecchia,vernAltezza),vernColora.a); stoffa*=1.-vernColora.a; roughnessFactor=mix(roughnessFactor,mix(.42,.17,fer.y),fer.x*.9);') // qui la tuta ha già detto dov'è stoffa
}
