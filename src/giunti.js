// Gomiti e ginocchia veri. Mediando due ossa la stoffa dentro la piega si schiaccia (a 130° resta metà del braccio) e la torsione
// strozza la manica. Qui i vertici attorno all'articolazione le girano intorno tenendo la loro distanza, il gomito e la rotula sporgono
// quando pieghi, e il braccio si torce poco alla volta dalla spalla al gomito. Vale per la tuta (atleta.js) e per la sua ombra.
import * as THREE from 'three'
import { ORLO_GAMBALE } from './orlo-gambale.js'

/** Ordine delle ossa in tuta.json: braccio 6-7 e 11-10+1, gamba 13-14 e 15-16. */
const COPPIE = [['L_UpperArm', 'L_Forearm', 'L_Hand'], ['R_UpperArm', 'R_Forearm', 'R_Hand'], ['L_Thigh', 'L_Calf', 'L_Foot'], ['R_Thigh', 'R_Calf', 'R_Foot']]

/** Da chiamare con lo scheletro a riposo, nel momento in cui la maglia viene cucita. */
export function giunti(B, ossa) {
  const p = [], quali = []
  for (const [a, b, c] of COPPIE) { for (const n of [a, b, c]) p.push(B[n].getWorldPosition(new THREE.Vector3())); quali.push(new THREE.Vector2(ossa.indexOf(a), ossa.indexOf(b))) }
  return { uOrlo: { value: Array.from({ length: 6 }, () => new THREE.Vector3()) }, uSnodi: { value: p }, uQuali: { value: quali }, uTorci: { value: new THREE.Vector2() }, uClav: { value: new THREE.Vector2(ossa.indexOf('L_Clavicle'), ossa.indexOf('R_Clavicle')) } }
}

const TESTA = `
uniform vec3 uOrlo[6]; uniform vec3 uSnodi[12]; uniform vec2 uQuali[4]; uniform vec2 uTorci,uClav;
vec4 qDa(mat3 m){ float t=m[0][0]+m[1][1]+m[2][2]; vec4 q;
  if(t>0.){ float s=sqrt(t+1.)*2.; q=vec4((m[1][2]-m[2][1])/s,(m[2][0]-m[0][2])/s,(m[0][1]-m[1][0])/s,.25*s); }
  else if(m[0][0]>m[1][1]&&m[0][0]>m[2][2]){ float s=sqrt(1.+m[0][0]-m[1][1]-m[2][2])*2.; q=vec4(.25*s,(m[1][0]+m[0][1])/s,(m[2][0]+m[0][2])/s,(m[1][2]-m[2][1])/s); }
  else if(m[1][1]>m[2][2]){ float s=sqrt(1.+m[1][1]-m[0][0]-m[2][2])*2.; q=vec4((m[1][0]+m[0][1])/s,.25*s,(m[2][1]+m[1][2])/s,(m[2][0]-m[0][2])/s); }
  else { float s=sqrt(1.+m[2][2]-m[0][0]-m[1][1])*2.; q=vec4((m[2][0]+m[0][2])/s,(m[2][1]+m[1][2])/s,.25*s,(m[0][1]-m[1][0])/s); } return normalize(q); }
vec3 qGira(vec4 q,vec3 v){ return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); }
float pesoDi(float i){ vec4 u=step(abs(skinIndex-i),vec4(.5)); return dot(u,skinWeight); }
vec4 qPer(vec4 a,vec4 b){ return vec4(a.w*b.xyz+b.w*a.xyz+cross(a.xyz,b.xyz),a.w*b.w-dot(a.xyz,b.xyz)); }
vec3 attorno(vec3 v,vec3 k,float a){ float c=cos(a); return v*c+cross(k,v)*sin(a)+k*dot(k,v)*(1.-c); }
// quanto gira su se stesso il braccio qui: tutto alla spalla, niente al gomito (l'osso è già girato come vuole il gomito)
float torce(vec3 p,int i,out vec3 k){ vec3 a=uSnodi[i*3],b=uSnodi[i*3+1]; k=b-a; float l=length(k); k/=l; return (1.-smoothstep(-.02,.96,dot(p-a,k)/l))*(i==0?uTorci.x:uTorci.y); }
void torciNormale(vec3 p,inout vec3 n){ for(int i=0;i<2;i++){ float w=pesoDi(uQuali[i].x); if(w<.002) continue; vec3 k; float a=torce(p,i,k); n=normalize(mix(n,attorno(n,k,a),w)); } }
`
const CORPO = `
for(int i=0;i<4;i++){
  float wa=pesoDi(uQuali[i].x), wb=pesoDi(uQuali[i].y), k=smoothstep(.55,.95,wa+wb); if(wa<.002) continue;
  vec3 a=uSnodi[i*3], c=uSnodi[i*3+1], b=uSnodi[i*3+2], p=(bindMatrix*vec4(riposo_,1.)).xyz; mat4 A=getBoneMatrix(uQuali[i].x);
  if(i<2){ vec3 x,p0=p; float g=torce(p,i,x), ws=clamp(wa+wb,0.,1.), ks=smoothstep(.01,.16,ws)*mix(1.-smoothstep(.07,.16,length(p0-uSnodi[i*3])),1.,smoothstep(.35,.85,ws)); // lontano dal perno la stoffa resta al busto
     if(abs(g)>.001){ vec3 t=a+attorno(p-a,x,g); transformed+=mat3(bindMatrixInverse)*(mat3(A)*(t-p))*wa; p=t; } // solo la parte di stoffa che segue il braccio
    if(ks>.001&&ws<.999){ // la spalla: mediando clavicola e braccio la manica alzata si strozzava; così gira attorno al suo perno e resta piena
      mat4 C=getBoneMatrix(i==0?uClav.x:uClav.y); float sc=length(C[0].xyz), sa=length(A[0].xyz);
      vec4 qc=qDa(mat3(C[0].xyz,C[1].xyz,C[2].xyz)/sc), qo=qPer(qDa(mat3(A[0].xyz,A[1].xyz,A[2].xyz)/sa),vec4(x*sin(g*.5),cos(g*.5))); if(dot(qc,qo)<0.) qo=-qo;
      float wo=mix(ws,smoothstep(.05,.95,ws),.55); vec3 m=mix((C*vec4(a,1.)).xyz,(A*vec4(a,1.)).xyz,wo);
      transformed=mix(transformed,(bindMatrixInverse*vec4(m+qGira(normalize(mix(qc,qo,wo)),p0-a)*sa,1.)).xyz,ks); }
  }
  k*=smoothstep(0.,.1,wb/(wa+wb)); if(k<.001) continue; // entra piano: se no la stoffa fa i denti
  mat4 B=getBoneMatrix(uQuali[i].y); float s=length(A[0].xyz);
  vec4 qa=qDa(mat3(A[0].xyz,A[1].xyz,A[2].xyz)/s), qb=qDa(mat3(B[0].xyz,B[1].xyz,B[2].xyz)/s); if(dot(qa,qb)<0.) qb=-qb;
  float w=wb/(wa+wb); w=mix(w,smoothstep(.08,.92,w),.7); vec4 q=normalize(mix(qa,qb,w));
  vec3 e1=qGira(qa,normalize(c-a)), e2=qGira(qb,normalize(b-c)), f=e1-e2; float piegato=length(f); f/=max(piegato,1e-4); piegato=smoothstep(.25,1.6,piegato);
  vec3 d=qGira(q,p-c); float r=length(d), lungo=dot(p-c,normalize(b-a)), vicino=exp(-lungo*lungo/(i<2?.0030:.0040)), fuori=dot(d/max(r,1e-4),f);
  d+=f*piegato*vicino*pow(max(0.,fuori),i<2?1.7:2.6)*(i<2?.0085:.017);          // la punta del gomito, la rotula
  d-=f*piegato*vicino*max(0.,-fuori)*(i<2?-.006:-.008);               // dentro la piega la stoffa si ammucchia, non sparisce
  vec3 h=cross(e1,e2); float hl=length(h); if(hl>.05) d+=h/hl*dot(d,h/hl)*piegato*vicino*.09; // e si allarga di lato
  vec3 m=mix((A*vec4(c,1.)).xyz,(B*vec4(c,1.)).xyz,w);
  transformed=mix(transformed,(bindMatrixInverse*vec4(m+d*s,1.)).xyz,k);
}
`
/** Mette i giunti in un vertex shader di three che ha già le ossa. */
export function snoda(q, G) {
  Object.assign(q.uniforms, G)
  q.vertexShader = q.vertexShader.replace('#include <skinning_pars_vertex>', '#include <skinning_pars_vertex>\n' + TESTA)
    .replace('#include <skinnormal_vertex>', 'torciNormale(position,objectNormal);\n#include <skinnormal_vertex>')
    .replace('#include <skinning_vertex>', 'vec3 riposo_=transformed;\n#include <skinning_vertex>\n' + CORPO + ORLO_GAMBALE + '\n// giacca\n')
}
/** L'ombra della stessa maglia, se no sui gomiti piegati cade quella vecchia. */
export function ombraSnodata(G) {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide })
  m.onBeforeCompile = (q) => { snoda(q, G); if (!q.vertexShader.includes('vec3 objectNormal')) q.vertexShader = q.vertexShader.replace('torciNormale(position,objectNormal);', '') }
  m.customProgramCacheKey = () => 'tutaOmbra'; return m
}
/** Di quanto il braccio deve girare su se stesso alla spalla: dalla rotazione voluta dal gomito (pieno) a quella della spalla (dritto), attorno all'asse. */
export function torsione(pieno, dritto, asse, prima) {
  const q = pieno.clone().invert().multiply(dritto); let a = 2 * Math.atan2(q.x * asse.x + q.y * asse.y + q.z * asse.z, q.w); a -= 2 * Math.PI * Math.round((a - prima) / (2 * Math.PI)); return Math.abs(a) > 4 ? a - 2 * Math.PI * Math.sign(a) : a
}
