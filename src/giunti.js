// Gomiti e ginocchia veri. Mediando due ossa la stoffa dentro la piega si schiaccia (a 130° resta metà del braccio) e la torsione
// strozza la manica. Qui i vertici attorno all'articolazione le girano intorno tenendo la loro distanza, il gomito e la rotula sporgono
// quando pieghi, e il braccio si torce poco alla volta dalla spalla al gomito. Vale per la tuta (atleta.js) e per la sua ombra.
import * as THREE from 'three'
import { ORLO_GAMBALE } from './orlo-gambale.js'
import { ombraSarto } from './giacca-sarto.js'

/** Ordine delle ossa in tuta.json: braccio 6-7 e 11-10+1, gamba 13-14 e 15-16. */
const COPPIE = [['L_UpperArm', 'L_Forearm', 'L_Hand'], ['R_UpperArm', 'R_Forearm', 'R_Hand'], ['L_Thigh', 'L_Calf', 'L_Foot'], ['R_Thigh', 'R_Calf', 'R_Foot']]

/** Da chiamare con lo scheletro a riposo, nel momento in cui la maglia viene cucita. */
export function giunti(B, ossa) {
  const p = [], quali = []
  for (const [a, b, c] of COPPIE) { for (const n of [a, b, c]) p.push(B[n].getWorldPosition(new THREE.Vector3())); quali.push(new THREE.Vector2(ossa.indexOf(a), ossa.indexOf(b))) }
  return { uOrlo: { value: Array.from({ length: 6 }, () => new THREE.Vector3()) }, uSnodi: { value: p }, uQuali: { value: quali }, uTorci: { value: new THREE.Vector2() }, uGom: { value: new THREE.Vector2() }, uAlza: { value: new THREE.Vector4() }, uClav: { value: new THREE.Vector2(ossa.indexOf('L_Clavicle'), ossa.indexOf('R_Clavicle')) } }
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

// La manica non è un tubo: tondo della spalla, incavo sotto, avambraccio pieno e polso stretto; sopra, la stoffa vera. Al gomito piegato si
// ammucchia a fisarmonica, sul guanto si appoggia in due o tre giri, sotto l'ascella tira. Tutto in rilievo, così si vede anche nel contorno.
varying float vRil; float ril_=0.; // le sole pieghe, in metri: nei solchi arriva meno luce
float gob_(float x,float w){ x/=w; return exp(-x*x); }
float grinza_(float x){ x=.5+.5*sin(x); return x*x*x-.3125; } // una piega di stoffa: cresta stretta e valle larga, non un'onda
float rilievo(vec3 p,int i,out vec3 n){
  vec3 a=uSnodi[i*3], c=uSnodi[i*3+1], b=uSnodi[i*3+2], k=normalize(c-a), h=normalize(b-c); float t=dot(p-a,k), u=dot(p-c,h), q=smoothstep(-.035,.035,u); // metri, dalla spalla e dal gomito
  vec3 r=mix(p-a-k*t,p-c-h*u,q); float l=length(r); n=r/max(l,1e-4); float fuori=smoothstep(-.35,.8,n.y), g=i==0?uGom.x:uGom.y, al=i==0?uAlza.x:uAlza.y;
  vec3 dentro=normalize(h-k*dot(h,k)); float inc=dot(n,dentro), giro=atan(n.z,n.y), s=t<.285?t-.285:u, seme=float(i)*2.3; // inc: 1 nell'incavo del gomito, −1 sulla punta
  // Una linea sola dalla spalla al polso: la maglia di sopra è stretta alla spalla (3,7 cm) e larga a metà braccio (5,8), al contrario di un braccio vero.
  // Il deltoide la riempie e poi cala sempre, senza strozzarsi alla cucitura: prima si stringeva e si riallargava, e il braccio faceva una S.
  float su=.0225*(1.-.55*smoothstep(.45,.9,al))*exp(-max(t,0.)/.095)*smoothstep(-.07,.012,t)*fuori+.0025*gob_(t-.150,.07)*(1.-fuori);
  float giu=.0025*gob_(u-.055,.055)-.0110*smoothstep(.06,.235,u), d=mix(su,giu,q), forma=d;
  float storta=.9*sin(giro*2.+seme)+.5*sin(giro*3.-seme*1.7);
  d+=g*.0085*grinza_(s*175.+1.57+storta*.6)*gob_(s,.055)*smoothstep(-.25,.75,inc);                              // l'incavo a fisarmonica
  d+=g*.0080*grinza_(s*(110.+60.*inc)+storta)*gob_(s,.085)*(1.-inc*inc)*smoothstep(-.75,-.1,inc);                                   // i fianchi, a ventaglio
  d+=(1.-.95*gob_(t-.205,.05)*fuori)*.0036*grinza_(t*84.+giro*2.6+storta*1.3)*smoothstep(.10,.17,t)*(1.-smoothstep(.0,.05,u)*.4)*(.35+.65*smoothstep(-.6,.6,sin(giro+seme+t*9.)));           // la stoffa molle lungo il braccio
  d+=.0062*(.45+.55*sin(u*190.+storta*.8))*gob_(u-.172,.040);                                            // appoggiata sul guanto
  d+=smoothstep(.3,.9,al)*(.0062*sin(t*104.+storta*1.4+.8*sin(giro*2.3+seme))+.0022*sin(t*217.-storta*2.))*gob_(t+.005,.085)*smoothstep(-.1,.7,n.y)+(1.-al)*.0062*grinza_(t*88.+giro*2.2+storta)*gob_(t-.10,.05)*(1.-fuori); // spalla: su si arriccia, giù cade
  ril_=d-forma; return d; }
float quantoBraccio(int i,out vec3 p,vec3 v){ p=(bindMatrix*vec4(v,1.)).xyz; float w=smoothstep(.10,.80,pesoDi(uQuali[i].x)+pesoDi(uQuali[i].y)); return w; }
vec3 formaBraccio(vec3 v){ for(int i=0;i<2;i++){ vec3 p,n; float w=quantoBraccio(i,p,v); if(w>.001){ float d=rilievo(p,i,n); vRil=ril_*w; return mat3(bindMatrixInverse)*(n*d*w); } } vRil=0.; return vec3(0.); }
void formaNormale(vec3 v,inout vec3 nn){ for(int i=0;i<2;i++){ vec3 p,n,m; float w=quantoBraccio(i,p,v); if(w<.001) continue;
  vec3 e1=normalize(cross(nn,abs(nn.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))), e2=cross(nn,e1); float E=.0025, d=rilievo(p,i,n); nn=normalize(nn-w*(e1*(rilievo(p+e1*E,i,m)-d)+e2*(rilievo(p+e2*E,i,m)-d))/E); } }
`
const CORPO = `
for(int i=0;i<4;i++){
  float wa=pesoDi(uQuali[i].x), wb=pesoDi(uQuali[i].y), k=smoothstep(.55,.95,wa+wb); if(wa<.002) continue;
  vec3 a=uSnodi[i*3], c=uSnodi[i*3+1], b=uSnodi[i*3+2], p=(bindMatrix*vec4(riposo_,1.)).xyz; mat4 A=getBoneMatrix(uQuali[i].x);
  if(i<2){ vec3 x,p0=p; float g=torce(p,i,x), ws=clamp(wa+wb,0.,1.), ks=smoothstep(.01,.16,ws)*mix(1.-smoothstep(.07,.16,length(p0-uSnodi[i*3])),1.,smoothstep(.35,.85,ws)); // lontano dal perno la stoffa resta al busto
     if(abs(g)>.001){ vec3 t=a+attorno(p-a,x,g); transformed+=mat3(bindMatrixInverse)*(mat3(A)*(t-p))*wa; p=t; } // solo la parte di stoffa che segue il braccio
    if(ws<.999){ // la spalla: mediando clavicola e braccio la manica alzata si strozzava; così gira attorno al suo perno e resta piena
      mat4 C=getBoneMatrix(i==0?uClav.x:uClav.y); float sc=length(C[0].xyz), sa=length(A[0].xyz);
      vec4 qc=qDa(mat3(C[0].xyz,C[1].xyz,C[2].xyz)/sc), qo=qPer(qDa(mat3(A[0].xyz,A[1].xyz,A[2].xyz)/sa),vec4(x*sin(g*.5),cos(g*.5))); if(dot(qc,qo)<0.) qo=-qo;
      if(ks>.001){ float wo=mix(ws,smoothstep(.05,.95,ws),.55); vec3 m=mix((C*vec4(a,1.)).xyz,(A*vec4(a,1.)).xyz,wo);
        transformed=mix(transformed,(bindMatrixInverse*vec4(m+qGira(normalize(mix(qc,qo,wo)),p0-a)*sa,1.)).xyz,ks); }
      vec3 r0=p0-a; float t0=dot(r0,x); r0-=x*t0; float d0=length(r0), su0=clamp(length(qGira(qc,x)-qGira(qo,x))*.8,0.,1.);
      // alzando il braccio il fianco resta al petto, con le sole ossa del busto: se no la stoffa tira una vela dalla vita al gomito
      float fianco=smoothstep(.054,.104,d0)*(1.-smoothstep(-.055,-.005,r0.y))*(1.-smoothstep(.17,.23,t0)*smoothstep(.25,.6,ws))*smoothstep(.12,.6,su0);
      if(fianco>.001){ vec4 fermo=vec4(0.); float peso=0., cl=i==0?uClav.x:uClav.y; for(int j=0;j<4;j++){ float o=skinIndex[j], z=skinWeight[j]; if(z>0.&&abs(o-uQuali[i].x)>.5&&abs(o-uQuali[i].y)>.5&&abs(o-cl)>.5){ fermo+=getBoneMatrix(o)*vec4(p0,1.)*z; peso+=z; } }
        transformed=mix(transformed,(bindMatrixInverse*vec4(peso>.02?fermo.xyz/peso:(C*vec4(a,1.)).xyz+qGira(qc,p0-a)*sc,1.)).xyz,fianco); }
      // fra collo e manica clavicola e braccio alzato fanno un angolo, e lì la stoffa cadeva in una conca. La spalla vera è piena (trapezio e
      // deltoide si accorciano): al posto dell'angolo si segue la curva che lo smussa, solo dal lato dove si chiude.
      vec3 Pj=(A*vec4(a,1.)).xyz, Pn=(C*vec4(a-vec3(i==0?.135:-.135,-.022,0.),1.)).xyz, Po=(A*vec4(a+x*.135,1.)).xyz, conca=Pn+Po-2.*Pj;
      float cl_=length(conca), uu=clamp(t0<0.?.5+t0/.27:.5+t0/.27,0.,1.); uu=min(uu,1.-uu); vec3 ora=normalize((bindMatrix*vec4(transformed,1.)).xyz-mix(Pj,mix(Pn,Po,step(0.,t0)),1.-2.*uu)+vec3(1e-5));
      float alto_=smoothstep(-.35,.5,dot(ora,conca/max(cl_,1e-4)))*su0*(1.-fianco);
      transformed+=mat3(bindMatrixInverse)*conca*(3.4*uu*uu*alto_*smoothstep(0.,.20,ws));
      transformed+=mat3(bindMatrixInverse)*mat3(C)*vec3(0.,.023,0.)*mix(1.55*exp(-pow((t0-.02)/.065,2.)),exp(-pow((t0+.052)/.080,2.)),su0)*smoothstep(-.050,.022,p0.y-a.y)*smoothstep(0.,.10,ws); // a braccio giù riempie la valle sulla cucitura, a braccio alzato è il trapezio che si accorcia
      float colmo=exp(-pow((t0-mix(.045,-.02,su0))/.075,2.))*smoothstep(-.2,.75,r0.y/max(d0,1e-4))*smoothstep(.02,.05,d0)*su0*(1.-fianco); // il tondo del deltoide
      transformed+=mat3(bindMatrixInverse)*(qGira(normalize(mix(qc,qo,.5)),r0/max(d0,1e-4))*sa)*colmo*mix(.021,.009,smoothstep(.15,.6,su0)); }
  }
  k*=smoothstep(0.,.1,wb/(wa+wb)); if(k<.001) continue; // entra piano: se no la stoffa fa i denti
  mat4 B=getBoneMatrix(uQuali[i].y); float s=length(A[0].xyz);
  vec4 qa=qDa(mat3(A[0].xyz,A[1].xyz,A[2].xyz)/s), qb=qDa(mat3(B[0].xyz,B[1].xyz,B[2].xyz)/s); if(dot(qa,qb)<0.) qb=-qb;
  float w=wb/(wa+wb); w=mix(w,smoothstep(.08,.92,w),.7); vec4 q=normalize(mix(qa,qb,w));
  vec3 e1=qGira(qa,normalize(c-a)), e2=qGira(qb,normalize(b-c)), f=e1-e2; float piegato=length(f); f/=max(piegato,1e-4); piegato=smoothstep(.25,1.6,piegato);
  vec3 d=qGira(q,p-c); float r=length(d), lungo=dot(p-c,normalize(b-a)), vicino=exp(-lungo*lungo/(i<2?.0030:.0040)), fuori=dot(d/max(r,1e-4),f);
  d+=f*piegato*vicino*(i<2?pow(max(0.,fuori),3.)*.0150*exp(-lungo*lungo/.0016):pow(max(0.,fuori),2.6)*.017);          // la punta del gomito, la rotula
  d-=f*piegato*vicino*max(0.,-fuori)*(i<2?-.006:-.008);               // dentro la piega la stoffa si ammucchia, non sparisce
  vec3 h=cross(e1,e2); float hl=length(h); if(hl>.05) d+=h/hl*dot(d,h/hl)*piegato*vicino*(i<2?-.10:.09); // il ginocchio si allarga di lato, il gomito è osso: più stretto
  vec3 m=mix((A*vec4(c,1.)).xyz,(B*vec4(c,1.)).xyz,w);
  transformed=mix(transformed,(bindMatrixInverse*vec4(m+d*s,1.)).xyz,k);
}
`
/** Mette i giunti in un vertex shader di three che ha già le ossa. */
export function snoda(q, G) {
  Object.assign(q.uniforms, G)
  // atleta.js dà alla tuta gli stessi uGom e uAlza che muove a ogni quadro (stanno in G: servono anche all'ombra)
  q.vertexShader = q.vertexShader.replace('#include <skinning_pars_vertex>', '#include <skinning_pars_vertex>\n' + TESTA)
    .replace('#include <skinnormal_vertex>', 'formaNormale(position,objectNormal); torciNormale(position,objectNormal);\n#include <skinnormal_vertex>')
    .replace('#include <skinning_vertex>', 'transformed+=formaBraccio(transformed); vec3 riposo_=transformed;\n#include <skinning_vertex>\n' + CORPO + ORLO_GAMBALE + '\n// giacca\n')
}
/** L'ombra della stessa maglia, se no sui gomiti piegati cade quella vecchia. */
export function ombraSnodata(G, sarto) {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide })
  m.onBeforeCompile = (q) => { snoda(q, G); q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nuniform vec2 uGom; uniform vec4 uAlza;'); if (!q.vertexShader.includes('vec3 objectNormal')) q.vertexShader = q.vertexShader.replace('formaNormale(position,objectNormal); torciNormale(position,objectNormal);', '') }
  m.customProgramCacheKey = () => 'tutaOmbra'; if (sarto) { const f = m.onBeforeCompile; m.onBeforeCompile = (q) => { f(q); ombraSarto(q, sarto) } } return m
}
/** Di quanto il braccio deve girare su se stesso alla spalla: dalla rotazione voluta dal gomito (pieno) a quella della spalla (dritto), attorno all'asse. */
export function torsione(pieno, dritto, asse, prima) {
  const q = pieno.clone().invert().multiply(dritto); let a = 2 * Math.atan2(q.x * asse.x + q.y * asse.y + q.z * asse.z, q.w); a -= 2 * Math.PI * Math.round((a - prima) / (2 * Math.PI)); return Math.abs(a) > 4 ? a - 2 * Math.PI * Math.sign(a) : a
}
