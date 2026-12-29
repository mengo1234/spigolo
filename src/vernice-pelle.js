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

export const ADDOSSO_GLSL = /* glsl */`uniform sampler2D vernT; uniform float vernOra; uniform vec3 vernTinte[${NOMI.length}];
float vaH(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float vaN(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(vaH(i),vaH(i+vec3(1,0,0)),f.x),mix(vaH(i+vec3(0,1,0)),vaH(i+vec3(1,1,0)),f.x),f.y),mix(mix(vaH(i+vec3(0,0,1)),vaH(i+vec3(1,0,1)),f.x),mix(vaH(i+vec3(0,1,1)),vaH(i+vec3(1,1,1)),f.x),f.y),f.z); }
${PELLE_GLSL}
float vernAltezza; vec4 vernColora; float vernVecchia;
// macchia per macchia, la più nuova sopra: dita attorno al colpo, gocce staccate, colature grosse
void vernAddosso(vec3 P,int riga){ vernAltezza=0.; vernColora=vec4(0.); vernVecchia=0.;
  for(int i=0;i<${QUANTE};i++){ vec4 a=texelFetch(vernT,ivec2(i*2,riga),0); if(a.w<=0.) continue; vec4 b=texelFetch(vernT,ivec2(i*2+1,riga),0); float R=a.w, eta=max(0.,vernOra-b.y), cola=b.z*(1.-exp(-max(0.,eta-.3)/7.)), s=b.w; vec3 q=P-a.xyz; float d=length(q); if(d>R*2.5+cola) continue;
    float cresce=1.-exp(-eta/.05); vec3 v=q/max(d,.0004); float dita=vaN(v*3.1+s), fine=vaN(v*5.2+s*2.), l=R*(.60+.34*(dita-.5)+1.25*pow(fine,3.2))*cresce; float f=1.-d/max(.001,l), k=smoothstep(-.02,.05,f+(vaN(P*160.)-.5)*.06), h=smoothstep(0.,.55,f)*(.8+.4*vaN(P*70.+s));
    vec3 u=P*48.+s, c=floor(u); float g=vaH(c+3.7), rg=.14+.34*vaH(c+9.1), sp=step(g,.42*(1.-d/(R*2.4)))*(1.-length(fract(u)-.5-.3*(vec3(vaH(c+1.),vaH(c+2.),vaH(c+5.))-.5))/rg); k=max(k,smoothstep(0.,.14,sp)*cresce); h=max(h,sp*.6);
    float giu=-q.y, lato=length(q.xz); if(cola>.004&&giu>0.&&lato<R*.85){ float o=(vaN(vec3(P.y*13.,s,1.))-.5)*.010, r=vaN(vec3((q.x+o)*38.,(q.z+o)*38.,s)), lungo=cola*smoothstep(.45,.9,r)+R*.45, t=giu/lungo, rivo=(r-.52-.05*t)*7.*(1.-smoothstep(R*.6,R*.85,lato)); rivo=max(rivo*step(t,1.),0.); k=max(k,smoothstep(0.,.35,rivo)); h=max(h,min(1.,rivo)*(.55+.4*smoothstep(.6,1.,t))); }
    if(k>.01){ vernColora=vec4(mix(vernColora.rgb,vernTinte[int(b.x+.5)],k),max(vernColora.a,k)); vernAltezza=mix(vernAltezza,max(vernAltezza*.6,h),k); vernVecchia=mix(vernVecchia,eta,k); } } }
`

/** Le macchie di una maglia sola (la tuta di chi gioca): una trama sua, un solo posto. */
export function nuovaVernice() {
  const dati = new Float32Array(QUANTE * 8), U = { vernT: { value: Object.assign(new THREE.DataTexture(dati, QUANTE * 2, 1, THREE.RGBAFormat, THREE.FloatType), { needsUpdate: true }) }, vernOra: { value: 0 }, vernSu: { value: 0 }, vernTinte: tinteVere }; let k = 0
  return { U, metti(p, R, c, cola = 0.08) { dati.set([p.x, p.y, p.z, R, c, U.vernOra.value, cola, Math.random() * 40], k * 8); k = (k + 1) % QUANTE; U.vernT.value.needsUpdate = true; U.vernSu.value = 1 }, lava() { dati.fill(0); U.vernSu.value = 0; U.vernT.value.needsUpdate = true } }
}
/** La tuta di atleta.js: da chiamare subito dopo insanguinabile. Pulita costa solo una domanda. */
export function verniciabile(s, F, posto) {
  Object.assign(s.uniforms, F.U); const cambia = (da, poi) => { if (!s.fragmentShader.includes(da)) throw Error('vernice: ferite.js è cambiato, manca «' + da + '»'); s.fragmentShader = s.fragmentShader.replace(da, poi) }
  cambia('#include <common>', '#include <common>\nuniform float vernSu;\n' + ADDOSSO_GLSL)
  cambia('diffuseColor.rgb=insanguina(diffuseColor.rgb,fer);', `vernColora=vec4(0.); if(vernSu>.5){ vernAddosso(${posto},0); diffuseColor.rgb=mix(diffuseColor.rgb,vernColore(vernColora.rgb,vernAltezza,vernVecchia),vernColora.a); } diffuseColor.rgb=insanguina(diffuseColor.rgb,fer);`)
  cambia('stoffa *= (1. - neve) * (1. - fer.x);', 'stoffa *= (1. - neve) * (1. - fer.x) * (1. - vernColora.a);')
  cambia('#include <metalnessmap_fragment>', 'roughnessFactor=mix(roughnessFactor,vernRuvida(vernVecchia,vernAltezza),vernColora.a);\n#include <metalnessmap_fragment>') // dopo la ruvidità della tuta, che la riscrive
}
